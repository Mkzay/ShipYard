import { and, asc, countDistinct, desc, eq, isNull, ne } from "drizzle-orm";
import { getDb, hasDatabaseUrl } from "@/db";
import {
  agentTokens,
  importantDates,
  projects,
  services,
  stackEntries,
} from "@/db/schema";
import {
  hashAgentToken,
  parseBearerToken,
  validateAgentBulkUpsertPayload,
  validateAgentUpsertPayload,
  type BulkValidationError,
  type NormalizedAgentUpsertPayload,
} from "@/lib/agent-sync";
import {
  IMPORTANT_DATE_TYPES,
  validateImportantDateInput,
} from "@/lib/dates.validation";
import { mapFuzzyLayer, normalizeNameKey } from "@/lib/import-export";
import { normalizeServiceName } from "@/lib/normalize";
import {
  PROJECT_SIZES,
  PROJECT_STATUSES,
  isValidUuid,
  validateProjectInput,
} from "@/lib/projects.validation";
import {
  buildServiceDeletionGuard,
  validateServiceInput,
} from "@/lib/services.validation";
import {
  PLAN_TIERS,
  SERVICE_KINDS,
  STACK_ENTRY_STATES,
  STACK_LAYERS,
  validateStackEntryInput,
  type StackLayer,
} from "@/lib/stack.validation";
import {
  TECH_STACK_CATEGORIES,
  coerceTechStackRows,
  validateTechStack,
} from "@/lib/tech-stack";

export type AgentAuthResult =
  | { ok: true; userId: string; tokenId: string; tokenName: string }
  | { ok: false; status: number; error: string };

export async function authenticateAgentRequest(
  request: Request,
): Promise<AgentAuthResult> {
  if (!hasDatabaseUrl()) {
    return { ok: false, status: 503, error: "Database is not configured." };
  }

  const rawToken = parseBearerToken(request.headers.get("authorization"));
  if (!rawToken) {
    return {
      ok: false,
      status: 401,
      error: "Missing or malformed Authorization: Bearer <token> header.",
    };
  }

  const tokenHash = await hashAgentToken(rawToken);
  const db = getDb();

  const rows = await db
    .select({
      id: agentTokens.id,
      userId: agentTokens.userId,
      name: agentTokens.name,
    })
    .from(agentTokens)
    .where(
      and(
        eq(agentTokens.tokenHash, tokenHash),
        isNull(agentTokens.revokedAt),
      ),
    )
    .limit(1);

  const tokenRow = rows[0];
  if (!tokenRow) {
    return {
      ok: false,
      status: 401,
      error: "Invalid or revoked agent token.",
    };
  }

  await db
    .update(agentTokens)
    .set({ lastUsedAt: new Date() })
    .where(eq(agentTokens.id, tokenRow.id));

  return {
    ok: true,
    userId: tokenRow.userId,
    tokenId: tokenRow.id,
    tokenName: tokenRow.name,
  };
}

export async function listAgentProjects(
  userId: string,
  filters?: { q?: string; status?: string },
) {
  const db = getDb();
  const projectRows = await db
    .select()
    .from(projects)
    .where(eq(projects.userId, userId))
    .orderBy(desc(projects.updatedAt));

  const needle = filters?.q?.trim().toLowerCase() ?? "";
  const statusFilter =
    filters?.status &&
    (PROJECT_STATUSES as readonly string[]).includes(filters.status)
      ? filters.status
      : null;

  const filtered = projectRows.filter((p) => {
    if (statusFilter && p.status !== statusFilter) return false;
    if (!needle) return true;
    const techs = coerceTechStackRows(p.techStack);
    return (
      p.name.toLowerCase().includes(needle) ||
      p.description.toLowerCase().includes(needle) ||
      p.category.toLowerCase().includes(needle) ||
      p.notes.toLowerCase().includes(needle) ||
      techs.some(
        (t) =>
          t.name.toLowerCase().includes(needle) ||
          t.category.toLowerCase().includes(needle),
      )
    );
  });

  const entryRows = await db
    .select({
      entryId: stackEntries.id,
      projectId: stackEntries.projectId,
      layer: stackEntries.layer,
      customLayerLabel: stackEntries.customLayerLabel,
      plan: stackEntries.plan,
      state: stackEntries.state,
      notes: stackEntries.notes,
      serviceId: services.id,
      serviceName: services.name,
      serviceKind: services.kind,
    })
    .from(stackEntries)
    .innerJoin(services, eq(stackEntries.serviceId, services.id))
    .innerJoin(projects, eq(stackEntries.projectId, projects.id))
    .where(eq(projects.userId, userId));

  const stackByProject = new Map<
    string,
    Array<{
      entryId: string;
      layer: string;
      customLayerLabel: string | null;
      serviceId: string;
      serviceName: string;
      serviceKind: string;
      plan: string;
      state: string;
      notes: string;
    }>
  >();

  for (const row of entryRows) {
    const bucket = stackByProject.get(row.projectId) ?? [];
    bucket.push({
      entryId: row.entryId,
      layer: row.layer,
      customLayerLabel: row.customLayerLabel ?? null,
      serviceId: row.serviceId,
      serviceName: row.serviceName,
      serviceKind: row.serviceKind,
      plan: row.plan,
      state: row.state,
      notes: row.notes,
    });
    stackByProject.set(row.projectId, bucket);
  }

  return filtered.map((p) => ({
    id: p.id,
    name: p.name,
    description: p.description,
    status: p.status,
    size: p.size,
    category: p.category,
    liveUrl: p.liveUrl ?? null,
    repoUrl: p.repoUrl ?? null,
    notes: p.notes,
    techStack: coerceTechStackRows(p.techStack),
    updatedAt: p.updatedAt.toISOString(),
    stack: stackByProject.get(p.id) ?? [],
  }));
}

export async function listAgentServices(userId: string) {
  const db = getDb();
  const rows = await db
    .select({
      id: services.id,
      name: services.name,
      normalizedName: services.normalizedName,
      kind: services.kind,
      websiteUrl: services.websiteUrl,
      notes: services.notes,
      projectCount: countDistinct(stackEntries.projectId),
    })
    .from(services)
    .leftJoin(stackEntries, eq(stackEntries.serviceId, services.id))
    .where(eq(services.userId, userId))
    .groupBy(services.id)
    .orderBy(desc(countDistinct(stackEntries.projectId)), asc(services.name));

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    kind: r.kind,
    websiteUrl: r.websiteUrl ?? null,
    notes: r.notes,
    projectCount: Number(r.projectCount),
  }));
}

function stackKey(
  layer: StackLayer,
  customLayerLabel: string | null,
  serviceId: string,
  state: string,
): string {
  return `${layer}|${(customLayerLabel ?? "").trim().toLowerCase()}|${serviceId}|${state}`;
}

export async function upsertAgentProject(
  userId: string,
  payload: NormalizedAgentUpsertPayload,
) {
  const db = getDb();
  const userProjects = await db
    .select()
    .from(projects)
    .where(eq(projects.userId, userId));

  let existing = payload.id
    ? userProjects.find((p) => p.id === payload.id)
    : undefined;
  if (!existing) {
    const targetNameKey = normalizeNameKey(payload.name);
    existing = userProjects.find(
      (p) => normalizeNameKey(p.name) === targetNameKey,
    );
  }

  let projectRecord: typeof projects.$inferSelect;
  let action: "created" | "updated";

  if (!existing) {
    const [inserted] = await db
      .insert(projects)
      .values({
        userId,
        name: payload.name,
        description: payload.description,
        status: payload.status ?? "building",
        size: payload.size ?? "medium",
        category: payload.category,
        liveUrl: payload.liveUrl,
        repoUrl: payload.repoUrl,
        notes: payload.notes,
        techStack: payload.techStack,
      })
      .returning();

    if (!inserted) {
      throw new Error("Could not create project.");
    }
    projectRecord = inserted;
    action = "created";
  } else {
    const [updated] = await db
      .update(projects)
      .set({
        name: payload.name,
        description: payload.hasDescription
          ? payload.description
          : existing.description,
        status: payload.status ?? existing.status,
        size: payload.size ?? existing.size,
        category: payload.hasCategory ? payload.category : existing.category,
        liveUrl: payload.hasLiveUrl ? payload.liveUrl : existing.liveUrl,
        repoUrl: payload.hasRepoUrl ? payload.repoUrl : existing.repoUrl,
        notes: payload.hasNotes ? payload.notes : existing.notes,
        techStack: payload.hasTechStack
          ? payload.techStack
          : existing.techStack,
        updatedAt: new Date(),
      })
      .where(and(eq(projects.id, existing.id), eq(projects.userId, userId)))
      .returning();

    projectRecord = updated ?? existing;
    action = "updated";
  }

  const userServices = await db
    .select()
    .from(services)
    .where(eq(services.userId, userId));

  const servicesByNorm = new Map(
    userServices.map((s) => [s.normalizedName, s]),
  );
  let servicesCreated = 0;

  async function resolveService(
    name: string,
    kind: (typeof SERVICE_KINDS)[number],
  ) {
    const norm = normalizeServiceName(name);
    const found = servicesByNorm.get(norm);
    if (found) return found;

    const [created] = await db
      .insert(services)
      .values({
        userId,
        name: name.trim(),
        normalizedName: norm,
        kind,
      })
      .returning();

    if (!created) {
      throw new Error(`Could not create service "${name}".`);
    }
    servicesByNorm.set(norm, created);
    servicesCreated += 1;
    return created;
  }

  if (payload.replaceStack) {
    await db
      .delete(stackEntries)
      .where(eq(stackEntries.projectId, projectRecord.id));
  }

  const existingEntries = payload.replaceStack
    ? []
    : await db
        .select()
        .from(stackEntries)
        .where(eq(stackEntries.projectId, projectRecord.id));

  const entryMap = new Map(
    existingEntries.map((entry) => [
      stackKey(entry.layer, entry.customLayerLabel, entry.serviceId, entry.state),
      entry,
    ]),
  );

  let stackCreated = 0;
  let stackUpdated = 0;
  let stackUnchanged = 0;

  for (const item of payload.stack) {
    const svc = await resolveService(item.service, item.serviceKind);
    const key = stackKey(item.layer, item.customLayerLabel, svc.id, item.state);
    const matched = entryMap.get(key);

    if (!matched) {
      const [insertedEntry] = await db
        .insert(stackEntries)
        .values({
          projectId: projectRecord.id,
          serviceId: svc.id,
          layer: item.layer,
          customLayerLabel: item.customLayerLabel,
          plan: item.plan,
          state: item.state,
          notes: item.notes,
        })
        .returning();
      if (insertedEntry) {
        entryMap.set(key, insertedEntry);
      }
      stackCreated += 1;
    } else if (
      matched.plan !== item.plan ||
      (item.notes && matched.notes !== item.notes)
    ) {
      const [updatedEntry] = await db
        .update(stackEntries)
        .set({
          plan: item.plan,
          notes: item.notes || matched.notes,
          updatedAt: new Date(),
        })
        .where(eq(stackEntries.id, matched.id))
        .returning();
      if (updatedEntry) {
        entryMap.set(key, updatedEntry);
      }
      stackUpdated += 1;
    } else {
      stackUnchanged += 1;
    }
  }

  let datesCreated = 0;
  if (payload.dates.length > 0) {
    const existingDates = await db
      .select()
      .from(importantDates)
      .where(
        and(
          eq(importantDates.userId, userId),
          eq(importantDates.projectId, projectRecord.id),
        ),
      );

    const existingDateKeys = new Set(
      existingDates.map(
        (d) =>
          `${d.date}|${d.type}|${d.note.trim().toLowerCase().replace(/\s+/g, " ")}`,
      ),
    );

    for (const dateItem of payload.dates) {
      const dedupeKey = `${dateItem.date}|${dateItem.type}|${dateItem.note
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ")}`;
      if (existingDateKeys.has(dedupeKey)) {
        continue;
      }

      let linkedServiceId: string | null = null;
      if (dateItem.service) {
        const svc = await resolveService(
          dateItem.service,
          dateItem.type === "domain_expiry" ? "domain" : "other",
        );
        linkedServiceId = svc.id;
      }

      await db.insert(importantDates).values({
        userId,
        projectId: projectRecord.id,
        serviceId: linkedServiceId,
        type: dateItem.type,
        date: dateItem.date,
        note: dateItem.note,
      });
      existingDateKeys.add(dedupeKey);
      datesCreated += 1;
    }
  }

  return {
    ok: true as const,
    action,
    project: {
      id: projectRecord.id,
      name: projectRecord.name,
      description: projectRecord.description,
      status: projectRecord.status,
      size: projectRecord.size,
      category: projectRecord.category,
      liveUrl: projectRecord.liveUrl ?? null,
      repoUrl: projectRecord.repoUrl ?? null,
      techStack: coerceTechStackRows(projectRecord.techStack),
    },
    stack: {
      created: stackCreated,
      updated: stackUpdated,
      unchanged: stackUnchanged,
      total: entryMap.size,
    },
    servicesCreated,
    datesCreated,
  };
}

export interface BulkUpsertSummary {
  ok: true;
  createdProjects: number;
  updatedProjects: number;
  stackCreated: number;
  stackUpdated: number;
  servicesCreated: number;
  datesCreated: number;
  syncedCount: number;
  errors: BulkValidationError[];
}

export async function bulkUpsertAgentProjects(
  userId: string,
  rawPayload: unknown,
): Promise<BulkUpsertSummary | { ok: false; error: string }> {
  const validated = validateAgentBulkUpsertPayload(rawPayload);
  if (!validated.ok) {
    return { ok: false, error: validated.error };
  }

  let createdProjects = 0;
  let updatedProjects = 0;
  let stackCreated = 0;
  let stackUpdated = 0;
  let servicesCreated = 0;
  let datesCreated = 0;

  for (const entry of validated.valid) {
    const res = await upsertAgentProject(userId, entry.data);
    if (res.action === "created") {
      createdProjects += 1;
    } else {
      updatedProjects += 1;
    }
    stackCreated += res.stack.created;
    stackUpdated += res.stack.updated;
    servicesCreated += res.servicesCreated;
    datesCreated += res.datesCreated;
  }

  return {
    ok: true,
    createdProjects,
    updatedProjects,
    stackCreated,
    stackUpdated,
    servicesCreated,
    datesCreated,
    syncedCount: validated.valid.length,
    errors: validated.errors,
  };
}

export async function addAgentImportantDate(userId: string, rawInput: unknown) {
  if (!rawInput || typeof rawInput !== "object" || Array.isArray(rawInput)) {
    return { ok: false as const, error: "Date input must be a JSON object." };
  }

  const record = rawInput as Record<string, unknown>;
  const db = getDb();

  let resolvedProjectId = "";
  if (typeof record.projectId === "string" && record.projectId.trim()) {
    resolvedProjectId = record.projectId.trim();
    if (!isValidUuid(resolvedProjectId)) {
      return { ok: false as const, error: "Invalid projectId UUID." };
    }
    const found = await db
      .select({ id: projects.id })
      .from(projects)
      .where(
        and(eq(projects.id, resolvedProjectId), eq(projects.userId, userId)),
      )
      .limit(1);
    if (found.length === 0) {
      return { ok: false as const, error: "Linked project not found." };
    }
  } else if (
    typeof record.projectName === "string" &&
    record.projectName.trim()
  ) {
    const needle = normalizeNameKey(record.projectName);
    const allProjects = await db
      .select({ id: projects.id, name: projects.name })
      .from(projects)
      .where(eq(projects.userId, userId));
    const matched = allProjects.find((p) => normalizeNameKey(p.name) === needle);
    if (!matched) {
      return {
        ok: false as const,
        error: `Project "${record.projectName.trim()}" was not found.`,
      };
    }
    resolvedProjectId = matched.id;
  }

  let resolvedServiceId = "";
  if (typeof record.serviceId === "string" && record.serviceId.trim()) {
    resolvedServiceId = record.serviceId.trim();
    if (!isValidUuid(resolvedServiceId)) {
      return { ok: false as const, error: "Invalid serviceId UUID." };
    }
    const found = await db
      .select({ id: services.id })
      .from(services)
      .where(
        and(eq(services.id, resolvedServiceId), eq(services.userId, userId)),
      )
      .limit(1);
    if (found.length === 0) {
      return { ok: false as const, error: "Linked service not found." };
    }
  } else if (
    typeof record.serviceName === "string" &&
    record.serviceName.trim()
  ) {
    const norm = normalizeServiceName(record.serviceName);
    const found = await db
      .select({ id: services.id })
      .from(services)
      .where(
        and(eq(services.userId, userId), eq(services.normalizedName, norm)),
      )
      .limit(1);
    if (!found[0]) {
      return {
        ok: false as const,
        error: `Service "${record.serviceName.trim()}" was not found.`,
      };
    }
    resolvedServiceId = found[0].id;
  }

  const validated = validateImportantDateInput({
    type: record.type,
    date: record.date,
    note: record.note,
    projectId: resolvedProjectId,
    serviceId: resolvedServiceId,
  });

  if (!validated.ok) {
    return { ok: false as const, error: validated.error };
  }

  const [created] = await db
    .insert(importantDates)
    .values({
      userId,
      type: validated.data.type,
      date: validated.data.date,
      note: validated.data.note,
      projectId: validated.data.projectId,
      serviceId: validated.data.serviceId,
    })
    .returning();

  if (!created) {
    return { ok: false as const, error: "Could not save important date." };
  }

  return {
    ok: true as const,
    date: {
      id: created.id,
      type: created.type,
      date: created.date,
      note: created.note,
      projectId: created.projectId ?? null,
      serviceId: created.serviceId ?? null,
    },
  };
}

async function resolveProjectForUser(
  userId: string,
  target: { id?: string; name?: string },
) {
  if (target.id?.trim()) {
    if (!isValidUuid(target.id)) {
      return { ok: false as const, status: 422, error: "Invalid project ID." };
    }
    const db = getDb();
    const rows = await db
      .select()
      .from(projects)
      .where(
        and(eq(projects.id, target.id.trim()), eq(projects.userId, userId)),
      )
      .limit(1);
    if (!rows[0]) {
      return { ok: false as const, status: 404, error: "Project not found." };
    }
    return { ok: true as const, project: rows[0] };
  }

  if (target.name?.trim()) {
    const targetKey = normalizeNameKey(target.name);
    const db = getDb();
    const rows = await db
      .select()
      .from(projects)
      .where(eq(projects.userId, userId));
    const matched = rows.find((p) => normalizeNameKey(p.name) === targetKey);
    if (!matched) {
      return {
        ok: false as const,
        status: 404,
        error: `Project "${target.name.trim()}" not found.`,
      };
    }
    return { ok: true as const, project: matched };
  }

  return {
    ok: false as const,
    status: 422,
    error: "Provide a project id or currentName.",
  };
}

export async function getAgentProject(userId: string, projectId: string) {
  if (!isValidUuid(projectId)) {
    return null;
  }

  const db = getDb();
  const projectRows = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, projectId.trim()), eq(projects.userId, userId)))
    .limit(1);

  const projectRow = projectRows[0];
  if (!projectRow) {
    return null;
  }

  const entryRows = await db
    .select({
      entryId: stackEntries.id,
      layer: stackEntries.layer,
      customLayerLabel: stackEntries.customLayerLabel,
      plan: stackEntries.plan,
      state: stackEntries.state,
      notes: stackEntries.notes,
      serviceId: services.id,
      serviceName: services.name,
      serviceKind: services.kind,
    })
    .from(stackEntries)
    .innerJoin(services, eq(stackEntries.serviceId, services.id))
    .where(eq(stackEntries.projectId, projectRow.id));

  return {
    id: projectRow.id,
    name: projectRow.name,
    description: projectRow.description,
    status: projectRow.status,
    size: projectRow.size,
    category: projectRow.category,
    liveUrl: projectRow.liveUrl ?? null,
    repoUrl: projectRow.repoUrl ?? null,
    notes: projectRow.notes,
    techStack: coerceTechStackRows(projectRow.techStack),
    updatedAt: projectRow.updatedAt.toISOString(),
    stack: entryRows.map((row) => ({
      entryId: row.entryId,
      layer: row.layer,
      customLayerLabel: row.customLayerLabel ?? null,
      serviceId: row.serviceId,
      serviceName: row.serviceName,
      serviceKind: row.serviceKind,
      plan: row.plan,
      state: row.state,
      notes: row.notes,
    })),
  };
}

export async function updateAgentProject(
  userId: string,
  target: { id?: string; currentName?: string },
  rawPatch: unknown,
) {
  if (!rawPatch || typeof rawPatch !== "object" || Array.isArray(rawPatch)) {
    return {
      ok: false as const,
      status: 400,
      error: "Update payload must be a JSON object.",
    };
  }

  const found = await resolveProjectForUser(userId, {
    id: target.id,
    name: target.currentName,
  });
  if (!found.ok) {
    return found;
  }

  const existing = found.project;
  const patch = rawPatch as Record<string, unknown>;

  const mergedInput = {
    name: patch.name !== undefined ? patch.name : existing.name,
    description:
      patch.description !== undefined
        ? patch.description
        : existing.description,
    status: patch.status !== undefined ? patch.status : existing.status,
    size: patch.size !== undefined ? patch.size : existing.size,
    category:
      patch.category !== undefined ? patch.category : existing.category,
    liveUrl:
      patch.liveUrl !== undefined
        ? (patch.liveUrl ?? "")
        : (existing.liveUrl ?? ""),
    repoUrl:
      patch.repoUrl !== undefined
        ? (patch.repoUrl ?? "")
        : (existing.repoUrl ?? ""),
    notes: patch.notes !== undefined ? patch.notes : existing.notes,
  };

  const validated = validateProjectInput(mergedInput);
  if (!validated.ok) {
    return {
      ok: false as const,
      status: 422,
      field: validated.field,
      error: validated.error,
    };
  }

  let nextTechStack = coerceTechStackRows(existing.techStack);
  if (patch.techStack !== undefined) {
    const techValidated = validateTechStack(patch.techStack);
    if (!techValidated.ok) {
      return {
        ok: false as const,
        status: 422,
        field: "techStack",
        error: techValidated.error,
      };
    }
    nextTechStack = techValidated.data;
  }

  const db = getDb();
  const [updated] = await db
    .update(projects)
    .set({
      name: validated.data.name,
      description: validated.data.description,
      status: validated.data.status,
      size: validated.data.size,
      category: validated.data.category,
      liveUrl: validated.data.liveUrl,
      repoUrl: validated.data.repoUrl,
      notes: validated.data.notes,
      techStack: nextTechStack,
      updatedAt: new Date(),
    })
    .where(and(eq(projects.id, existing.id), eq(projects.userId, userId)))
    .returning();

  if (!updated) {
    return { ok: false as const, status: 404, error: "Project not found." };
  }

  return {
    ok: true as const,
    project: {
      id: updated.id,
      name: updated.name,
      description: updated.description,
      status: updated.status,
      size: updated.size,
      category: updated.category,
      liveUrl: updated.liveUrl ?? null,
      repoUrl: updated.repoUrl ?? null,
      notes: updated.notes,
      techStack: coerceTechStackRows(updated.techStack),
      updatedAt: updated.updatedAt.toISOString(),
    },
  };
}

export async function deleteAgentProject(
  userId: string,
  target: { id?: string; name?: string },
) {
  const found = await resolveProjectForUser(userId, target);
  if (!found.ok) {
    return found;
  }

  const db = getDb();
  const [deleted] = await db
    .delete(projects)
    .where(and(eq(projects.id, found.project.id), eq(projects.userId, userId)))
    .returning({ id: projects.id, name: projects.name });

  if (!deleted) {
    return { ok: false as const, status: 404, error: "Project not found." };
  }

  return {
    ok: true as const,
    deleted: { id: deleted.id, name: deleted.name },
  };
}

export async function updateAgentStackEntry(
  userId: string,
  entryId: string,
  rawPatch: unknown,
) {
  if (!isValidUuid(entryId)) {
    return { ok: false as const, status: 422, error: "Invalid stack entry ID." };
  }
  if (!rawPatch || typeof rawPatch !== "object" || Array.isArray(rawPatch)) {
    return {
      ok: false as const,
      status: 400,
      error: "Update payload must be a JSON object.",
    };
  }

  const db = getDb();
  const rows = await db
    .select({
      entry: stackEntries,
      serviceName: services.name,
      serviceKind: services.kind,
    })
    .from(stackEntries)
    .innerJoin(projects, eq(stackEntries.projectId, projects.id))
    .innerJoin(services, eq(stackEntries.serviceId, services.id))
    .where(and(eq(stackEntries.id, entryId.trim()), eq(projects.userId, userId)))
    .limit(1);

  const existingRow = rows[0];
  if (!existingRow) {
    return { ok: false as const, status: 404, error: "Stack entry not found." };
  }

  const patch = rawPatch as Record<string, unknown>;
  let resolvedLayer: unknown =
    patch.layer !== undefined ? patch.layer : existingRow.entry.layer;
  let resolvedCustomLabel: unknown =
    patch.customLayerLabel !== undefined
      ? (patch.customLayerLabel ?? "")
      : (existingRow.entry.customLayerLabel ?? "");

  if (
    typeof resolvedLayer === "string" &&
    !(STACK_LAYERS as readonly string[]).includes(resolvedLayer.trim())
  ) {
    const mapped = mapFuzzyLayer(resolvedLayer);
    resolvedLayer = mapped.layer;
    if (
      mapped.layer === "other" &&
      (typeof resolvedCustomLabel !== "string" || !resolvedCustomLabel.trim())
    ) {
      resolvedCustomLabel = mapped.customLayerLabel;
    }
  }

  const rawService =
    patch.serviceName !== undefined
      ? patch.serviceName
      : patch.service !== undefined
        ? patch.service
        : existingRow.serviceName;

  const validated = validateStackEntryInput({
    projectId: existingRow.entry.projectId,
    layer: resolvedLayer,
    customLayerLabel: resolvedCustomLabel,
    serviceName: rawService,
    serviceKind:
      patch.serviceKind !== undefined
        ? patch.serviceKind
        : existingRow.serviceKind,
    plan: patch.plan !== undefined ? patch.plan : existingRow.entry.plan,
    state: patch.state !== undefined ? patch.state : existingRow.entry.state,
    notes: patch.notes !== undefined ? patch.notes : existingRow.entry.notes,
  });

  if (!validated.ok) {
    return {
      ok: false as const,
      status: 422,
      field: validated.field,
      error: validated.error,
    };
  }

  const normalizedService = normalizeServiceName(validated.data.serviceName);
  const existingServiceRows = await db
    .select()
    .from(services)
    .where(
      and(
        eq(services.userId, userId),
        eq(services.normalizedName, normalizedService),
      ),
    )
    .limit(1);

  let serviceRecord = existingServiceRows[0];
  if (!serviceRecord) {
    const [insertedService] = await db
      .insert(services)
      .values({
        userId,
        name: validated.data.serviceName,
        normalizedName: normalizedService,
        kind: validated.data.serviceKind,
      })
      .returning();
    if (!insertedService) {
      return {
        ok: false as const,
        status: 500,
        error: "Could not create canonical service.",
      };
    }
    serviceRecord = insertedService;
  }

  const [updated] = await db
    .update(stackEntries)
    .set({
      serviceId: serviceRecord.id,
      layer: validated.data.layer,
      customLayerLabel: validated.data.customLayerLabel,
      plan: validated.data.plan,
      state: validated.data.state,
      notes: validated.data.notes,
      updatedAt: new Date(),
    })
    .where(eq(stackEntries.id, existingRow.entry.id))
    .returning();

  if (!updated) {
    return { ok: false as const, status: 404, error: "Stack entry not found." };
  }

  return {
    ok: true as const,
    entry: {
      entryId: updated.id,
      projectId: updated.projectId,
      layer: updated.layer,
      customLayerLabel: updated.customLayerLabel ?? null,
      serviceId: serviceRecord.id,
      serviceName: serviceRecord.name,
      serviceKind: serviceRecord.kind,
      plan: updated.plan,
      state: updated.state,
      notes: updated.notes,
    },
  };
}

export async function deleteAgentStackEntry(userId: string, entryId: string) {
  if (!isValidUuid(entryId)) {
    return { ok: false as const, status: 422, error: "Invalid stack entry ID." };
  }

  const db = getDb();
  const rows = await db
    .select({
      entryId: stackEntries.id,
      projectId: stackEntries.projectId,
    })
    .from(stackEntries)
    .innerJoin(projects, eq(stackEntries.projectId, projects.id))
    .where(and(eq(stackEntries.id, entryId.trim()), eq(projects.userId, userId)))
    .limit(1);

  const match = rows[0];
  if (!match) {
    return { ok: false as const, status: 404, error: "Stack entry not found." };
  }

  await db.delete(stackEntries).where(eq(stackEntries.id, match.entryId));

  return {
    ok: true as const,
    deleted: { entryId: match.entryId, projectId: match.projectId },
  };
}

async function resolveServiceForUser(
  userId: string,
  target: { id?: string; name?: string },
) {
  if (target.id?.trim()) {
    if (!isValidUuid(target.id)) {
      return { ok: false as const, status: 422, error: "Invalid service ID." };
    }
    const db = getDb();
    const rows = await db
      .select()
      .from(services)
      .where(
        and(eq(services.id, target.id.trim()), eq(services.userId, userId)),
      )
      .limit(1);
    if (!rows[0]) {
      return { ok: false as const, status: 404, error: "Service not found." };
    }
    return { ok: true as const, service: rows[0] };
  }

  if (target.name?.trim()) {
    const norm = normalizeServiceName(target.name);
    const db = getDb();
    const rows = await db
      .select()
      .from(services)
      .where(and(eq(services.userId, userId), eq(services.normalizedName, norm)))
      .limit(1);
    if (!rows[0]) {
      return {
        ok: false as const,
        status: 404,
        error: `Service "${target.name.trim()}" not found.`,
      };
    }
    return { ok: true as const, service: rows[0] };
  }

  return {
    ok: false as const,
    status: 422,
    error: "Provide a service id or currentName.",
  };
}

export async function updateAgentService(
  userId: string,
  target: { id?: string; currentName?: string },
  rawPatch: unknown,
) {
  if (!rawPatch || typeof rawPatch !== "object" || Array.isArray(rawPatch)) {
    return {
      ok: false as const,
      status: 400,
      error: "Update payload must be a JSON object.",
    };
  }

  const found = await resolveServiceForUser(userId, {
    id: target.id,
    name: target.currentName,
  });
  if (!found.ok) {
    return found;
  }

  const existing = found.service;
  const patch = rawPatch as Record<string, unknown>;

  const validated = validateServiceInput({
    name: patch.name !== undefined ? patch.name : existing.name,
    kind: patch.kind !== undefined ? patch.kind : existing.kind,
    websiteUrl:
      patch.websiteUrl !== undefined
        ? (patch.websiteUrl ?? "")
        : (existing.websiteUrl ?? ""),
    notes: patch.notes !== undefined ? patch.notes : existing.notes,
  });

  if (!validated.ok) {
    return {
      ok: false as const,
      status: 422,
      field: validated.field,
      error: validated.error,
    };
  }

  const db = getDb();
  const conflict = await db
    .select({ id: services.id, name: services.name })
    .from(services)
    .where(
      and(
        eq(services.userId, userId),
        eq(services.normalizedName, validated.data.normalizedName),
        ne(services.id, existing.id),
      ),
    )
    .limit(1);

  if (conflict[0]) {
    return {
      ok: false as const,
      status: 409,
      field: "name",
      error: `Another canonical service named "${conflict[0].name}" already exists.`,
    };
  }

  const [updated] = await db
    .update(services)
    .set({
      name: validated.data.name,
      normalizedName: validated.data.normalizedName,
      kind: validated.data.kind,
      websiteUrl: validated.data.websiteUrl,
      notes: validated.data.notes,
      updatedAt: new Date(),
    })
    .where(and(eq(services.id, existing.id), eq(services.userId, userId)))
    .returning();

  if (!updated) {
    return { ok: false as const, status: 404, error: "Service not found." };
  }

  return {
    ok: true as const,
    service: {
      id: updated.id,
      name: updated.name,
      kind: updated.kind,
      websiteUrl: updated.websiteUrl ?? null,
      notes: updated.notes,
      updatedAt: updated.updatedAt.toISOString(),
    },
  };
}

export async function deleteAgentService(
  userId: string,
  target: { id?: string; name?: string },
) {
  const found = await resolveServiceForUser(userId, target);
  if (!found.ok) {
    return found;
  }

  const db = getDb();
  const usageRows = await db
    .select({ projectId: stackEntries.projectId })
    .from(stackEntries)
    .where(eq(stackEntries.serviceId, found.service.id));

  const entryCount = usageRows.length;
  const projectCount = new Set(usageRows.map((r) => r.projectId)).size;
  const guard = buildServiceDeletionGuard(
    found.service.name,
    entryCount,
    projectCount,
  );

  if (!guard.canDelete) {
    return { ok: false as const, status: 409, error: guard.reason };
  }

  const [deleted] = await db
    .delete(services)
    .where(and(eq(services.id, found.service.id), eq(services.userId, userId)))
    .returning({ id: services.id, name: services.name });

  if (!deleted) {
    return { ok: false as const, status: 404, error: "Service not found." };
  }

  return {
    ok: true as const,
    deleted: { id: deleted.id, name: deleted.name },
  };
}

export async function listAgentImportantDates(userId: string) {
  const db = getDb();
  const rows = await db
    .select({
      item: importantDates,
      projectName: projects.name,
      serviceName: services.name,
    })
    .from(importantDates)
    .leftJoin(projects, eq(importantDates.projectId, projects.id))
    .leftJoin(services, eq(importantDates.serviceId, services.id))
    .where(eq(importantDates.userId, userId))
    .orderBy(asc(importantDates.date), asc(importantDates.createdAt));

  return rows.map((row) => ({
    id: row.item.id,
    type: row.item.type,
    date: row.item.date,
    note: row.item.note,
    projectId: row.item.projectId ?? null,
    projectName: row.projectName ?? null,
    serviceId: row.item.serviceId ?? null,
    serviceName: row.serviceName ?? null,
  }));
}

export async function updateAgentImportantDate(
  userId: string,
  dateId: string,
  rawPatch: unknown,
) {
  if (!isValidUuid(dateId)) {
    return { ok: false as const, status: 422, error: "Invalid date ID." };
  }
  if (!rawPatch || typeof rawPatch !== "object" || Array.isArray(rawPatch)) {
    return {
      ok: false as const,
      status: 400,
      error: "Update payload must be a JSON object.",
    };
  }

  const db = getDb();
  const existingRows = await db
    .select()
    .from(importantDates)
    .where(
      and(
        eq(importantDates.id, dateId.trim()),
        eq(importantDates.userId, userId),
      ),
    )
    .limit(1);

  const existing = existingRows[0];
  if (!existing) {
    return {
      ok: false as const,
      status: 404,
      error: "Important date not found.",
    };
  }

  const patch = rawPatch as Record<string, unknown>;

  let resolvedProjectId = existing.projectId ?? "";
  if (patch.projectId !== undefined) {
    if (patch.projectId === null || patch.projectId === "") {
      resolvedProjectId = "";
    } else if (typeof patch.projectId === "string" && isValidUuid(patch.projectId)) {
      const checkProj = await db
        .select({ id: projects.id })
        .from(projects)
        .where(
          and(
            eq(projects.id, patch.projectId.trim()),
            eq(projects.userId, userId),
          ),
        )
        .limit(1);
      if (!checkProj[0]) {
        return {
          ok: false as const,
          status: 404,
          error: "Linked project not found.",
        };
      }
      resolvedProjectId = checkProj[0].id;
    } else {
      return { ok: false as const, status: 422, error: "Invalid projectId UUID." };
    }
  } else if (typeof patch.projectName === "string") {
    const trimmedName = patch.projectName.trim();
    if (!trimmedName) {
      resolvedProjectId = "";
    } else {
      const needle = normalizeNameKey(trimmedName);
      const userProjects = await db
        .select({ id: projects.id, name: projects.name })
        .from(projects)
        .where(eq(projects.userId, userId));
      const matched = userProjects.find((p) => normalizeNameKey(p.name) === needle);
      if (!matched) {
        return {
          ok: false as const,
          status: 404,
          error: `Project "${trimmedName}" not found.`,
        };
      }
      resolvedProjectId = matched.id;
    }
  }

  let resolvedServiceId = existing.serviceId ?? "";
  if (patch.serviceId !== undefined) {
    if (patch.serviceId === null || patch.serviceId === "") {
      resolvedServiceId = "";
    } else if (typeof patch.serviceId === "string" && isValidUuid(patch.serviceId)) {
      const checkSvc = await db
        .select({ id: services.id })
        .from(services)
        .where(
          and(
            eq(services.id, patch.serviceId.trim()),
            eq(services.userId, userId),
          ),
        )
        .limit(1);
      if (!checkSvc[0]) {
        return {
          ok: false as const,
          status: 404,
          error: "Linked service not found.",
        };
      }
      resolvedServiceId = checkSvc[0].id;
    } else {
      return { ok: false as const, status: 422, error: "Invalid serviceId UUID." };
    }
  } else if (typeof patch.serviceName === "string") {
    const trimmedSvc = patch.serviceName.trim();
    if (!trimmedSvc) {
      resolvedServiceId = "";
    } else {
      const norm = normalizeServiceName(trimmedSvc);
      const matched = await db
        .select({ id: services.id })
        .from(services)
        .where(and(eq(services.userId, userId), eq(services.normalizedName, norm)))
        .limit(1);
      if (!matched[0]) {
        return {
          ok: false as const,
          status: 404,
          error: `Service "${trimmedSvc}" not found.`,
        };
      }
      resolvedServiceId = matched[0].id;
    }
  }

  const validated = validateImportantDateInput({
    type: patch.type !== undefined ? patch.type : existing.type,
    date: patch.date !== undefined ? patch.date : existing.date,
    note: patch.note !== undefined ? patch.note : existing.note,
    projectId: resolvedProjectId,
    serviceId: resolvedServiceId,
  });

  if (!validated.ok) {
    return {
      ok: false as const,
      status: 422,
      field: validated.field,
      error: validated.error,
    };
  }

  const [updated] = await db
    .update(importantDates)
    .set({
      type: validated.data.type,
      date: validated.data.date,
      note: validated.data.note,
      projectId: validated.data.projectId,
      serviceId: validated.data.serviceId,
      updatedAt: new Date(),
    })
    .where(and(eq(importantDates.id, existing.id), eq(importantDates.userId, userId)))
    .returning();

  if (!updated) {
    return {
      ok: false as const,
      status: 404,
      error: "Important date not found.",
    };
  }

  return {
    ok: true as const,
    date: {
      id: updated.id,
      type: updated.type,
      date: updated.date,
      note: updated.note,
      projectId: updated.projectId ?? null,
      serviceId: updated.serviceId ?? null,
    },
  };
}

export async function deleteAgentImportantDate(userId: string, dateId: string) {
  if (!isValidUuid(dateId)) {
    return { ok: false as const, status: 422, error: "Invalid date ID." };
  }

  const db = getDb();
  const [deleted] = await db
    .delete(importantDates)
    .where(
      and(
        eq(importantDates.id, dateId.trim()),
        eq(importantDates.userId, userId),
      ),
    )
    .returning({ id: importantDates.id });

  if (!deleted) {
    return {
      ok: false as const,
      status: 404,
      error: "Important date not found.",
    };
  }

  return {
    ok: true as const,
    deleted: { id: deleted.id },
  };
}

export const MCP_TOOL_DEFINITIONS = [
  {
    name: "list_projects",
    description:
      "List projects in your ShipYard workspace along with their logged tech stack entries.",
    inputSchema: {
      type: "object",
      properties: {
        q: { type: "string", description: "Optional search keyword." },
        status: {
          type: "string",
          enum: [...PROJECT_STATUSES],
          description: "Optional project status filter.",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "list_services",
    description:
      "List canonical cloud/vendor services in ShipYard so you reuse exact existing service names.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "upsert_project_stack",
    description:
      "Idempotently create or update a project, its stack entries (auto-normalizing service names), and optional important dates. Secret Guard blocks credentials.",
    inputSchema: {
      type: "object",
      required: ["name"],
      properties: {
        id: { type: "string", description: "Optional existing project UUID." },
        name: { type: "string", description: "Project display name." },
        description: { type: "string" },
        status: { type: "string", enum: [...PROJECT_STATUSES] },
        size: { type: "string", enum: ["small", "medium", "big"] },
        category: { type: "string" },
        liveUrl: { type: "string" },
        repoUrl: { type: "string" },
        notes: { type: "string" },
        techStack: {
          type: "array",
          description:
            "Per-layer technologies, languages, frameworks, and libraries (e.g. React, Next.js, TypeScript, Hono, Drizzle ORM).",
          items: {
            type: "object",
            required: ["name"],
            properties: {
              name: { type: "string" },
              category: {
                type: "string",
                description: `Built-in aspect (${TECH_STACK_CATEGORIES.join(", ")}) or any custom category label.`,
              },
            },
          },
        },
        replaceStack: {
          type: "boolean",
          description:
            "Set true to replace existing project stack entries rather than merging additively.",
        },
        stack: {
          type: "array",
          items: {
            type: "object",
            required: ["layer", "service"],
            properties: {
              layer: { type: "string", enum: [...STACK_LAYERS] },
              customLayerLabel: { type: "string" },
              service: { type: "string" },
              serviceKind: { type: "string", enum: [...SERVICE_KINDS] },
              plan: { type: "string", enum: [...PLAN_TIERS] },
              state: { type: "string", enum: [...STACK_ENTRY_STATES] },
              notes: { type: "string" },
            },
          },
        },
        dates: {
          type: "array",
          items: {
            type: "object",
            required: ["date", "note"],
            properties: {
              type: { type: "string", enum: [...IMPORTANT_DATE_TYPES] },
              date: { type: "string", description: "YYYY-MM-DD" },
              note: { type: "string" },
              service: { type: "string" },
            },
          },
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "add_important_date",
    description:
      "Add a domain expiry or plan review date reminder (YYYY-MM-DD, formatted in Africa/Lagos).",
    inputSchema: {
      type: "object",
      required: ["date", "note"],
      properties: {
        type: { type: "string", enum: [...IMPORTANT_DATE_TYPES] },
        date: { type: "string", description: "Calendar date YYYY-MM-DD." },
        note: { type: "string" },
        projectId: { type: "string" },
        projectName: { type: "string" },
        serviceId: { type: "string" },
        serviceName: { type: "string" },
      },
      additionalProperties: false,
    },
  },
  {
    name: "bulk_upsert_projects",
    description:
      "Idempotently create or update up to 50 projects, stacks, and dates in a single call. Useful for syncing a whole portfolio at once.",
    inputSchema: {
      type: "object",
      required: ["projects"],
      properties: {
        projects: {
          type: "array",
          items: { type: "object" },
          description: "Array of project upsert objects.",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "update_project",
    description:
      "Edit an existing project's metadata (name, description, status, size, category, liveUrl, repoUrl, notes) identified by id or currentName.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "Existing project UUID." },
        currentName: {
          type: "string",
          description: "Current project name if id is omitted.",
        },
        name: { type: "string", description: "New project name." },
        description: { type: "string" },
        status: { type: "string", enum: [...PROJECT_STATUSES] },
        size: { type: "string", enum: [...PROJECT_SIZES] },
        category: { type: "string" },
        liveUrl: { type: ["string", "null"] },
        repoUrl: { type: ["string", "null"] },
        notes: { type: "string" },
        techStack: {
          type: "array",
          description: "Replace per-layer technology tags for this project.",
          items: {
            type: "object",
            required: ["name"],
            properties: {
              name: { type: "string" },
              category: {
                type: "string",
                description: `Built-in aspect (${TECH_STACK_CATEGORIES.join(", ")}) or any custom category label.`,
              },
            },
          },
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "delete_project",
    description:
      "Permanently delete a project (and its project stack entries; shared services stay intact) by id or name.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "Project UUID." },
        name: { type: "string", description: "Project name if id is omitted." },
      },
      additionalProperties: false,
    },
  },
  {
    name: "update_stack_entry",
    description:
      "Edit a specific project stack entry (layer, customLayerLabel, service, serviceKind, plan, state, notes) by entryId.",
    inputSchema: {
      type: "object",
      required: ["entryId"],
      properties: {
        entryId: {
          type: "string",
          description: "Stack entry UUID returned by list_projects.",
        },
        layer: { type: "string", enum: [...STACK_LAYERS] },
        customLayerLabel: { type: ["string", "null"] },
        service: { type: "string" },
        serviceKind: { type: "string", enum: [...SERVICE_KINDS] },
        plan: { type: "string", enum: [...PLAN_TIERS] },
        state: { type: "string", enum: [...STACK_ENTRY_STATES] },
        notes: { type: "string" },
      },
      additionalProperties: false,
    },
  },
  {
    name: "delete_stack_entry",
    description: "Remove a stack entry from a project by its entryId.",
    inputSchema: {
      type: "object",
      required: ["entryId"],
      properties: {
        entryId: { type: "string", description: "Stack entry UUID." },
      },
      additionalProperties: false,
    },
  },
  {
    name: "update_service",
    description:
      "Edit a canonical service (rename, change kind, websiteUrl, or notes) by id or currentName.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "Service UUID." },
        currentName: {
          type: "string",
          description: "Current service name if id is omitted.",
        },
        name: { type: "string", description: "New service name." },
        kind: { type: "string", enum: [...SERVICE_KINDS] },
        websiteUrl: { type: ["string", "null"] },
        notes: { type: "string" },
      },
      additionalProperties: false,
    },
  },
  {
    name: "delete_service",
    description:
      "Delete an unused canonical service by id or name. Refuses with an error if any project stack entries still depend on it.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "Service UUID." },
        name: { type: "string", description: "Service name if id is omitted." },
      },
      additionalProperties: false,
    },
  },
  {
    name: "list_important_dates",
    description:
      "List all tracked domain expiry and plan review dates with their IDs and linked project/service names.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "update_important_date",
    description: "Edit an existing important date reminder by dateId.",
    inputSchema: {
      type: "object",
      required: ["dateId"],
      properties: {
        dateId: { type: "string", description: "Important date UUID." },
        type: { type: "string", enum: [...IMPORTANT_DATE_TYPES] },
        date: { type: "string", description: "YYYY-MM-DD" },
        note: { type: "string" },
        projectId: { type: ["string", "null"] },
        projectName: { type: ["string", "null"] },
        serviceId: { type: ["string", "null"] },
        serviceName: { type: ["string", "null"] },
      },
      additionalProperties: false,
    },
  },
  {
    name: "delete_important_date",
    description: "Delete an important date reminder by dateId.",
    inputSchema: {
      type: "object",
      required: ["dateId"],
      properties: {
        dateId: { type: "string", description: "Important date UUID." },
      },
      additionalProperties: false,
    },
  },
] as const;

export interface McpDispatchResponse {
  status: number;
  body: unknown | null;
}

export async function handleMcpJsonRpc(
  userId: string,
  rawBody: unknown,
): Promise<McpDispatchResponse> {
  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return {
      status: 400,
      body: {
        jsonrpc: "2.0",
        id: null,
        error: { code: -32600, message: "Invalid JSON-RPC request object." },
      },
    };
  }

  const req = rawBody as Record<string, unknown>;
  const id =
    req.id === undefined ? null : (req.id as string | number | null);
  const method = typeof req.method === "string" ? req.method : "";

  if (req.jsonrpc !== "2.0" || !method) {
    return {
      status: 400,
      body: {
        jsonrpc: "2.0",
        id,
        error: { code: -32600, message: "Expected jsonrpc '2.0' and method." },
      },
    };
  }

  if (method.startsWith("notifications/")) {
    return { status: 202, body: null };
  }

  if (method === "initialize") {
    return {
      status: 200,
      body: {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: "2025-03-26",
          capabilities: { tools: {} },
          serverInfo: { name: "shipyard", version: "1.0.0" },
        },
      },
    };
  }

  if (method === "ping") {
    return { status: 200, body: { jsonrpc: "2.0", id, result: {} } };
  }

  if (method === "tools/list") {
    return {
      status: 200,
      body: {
        jsonrpc: "2.0",
        id,
        result: { tools: MCP_TOOL_DEFINITIONS },
      },
    };
  }

  if (method === "tools/call") {
    const params =
      req.params && typeof req.params === "object"
        ? (req.params as Record<string, unknown>)
        : {};
    const toolName = typeof params.name === "string" ? params.name : "";
    const args =
      params.arguments && typeof params.arguments === "object"
        ? (params.arguments as Record<string, unknown>)
        : {};

    if (toolName === "list_projects") {
      const projectsList = await listAgentProjects(userId, {
        q: typeof args.q === "string" ? args.q : undefined,
        status: typeof args.status === "string" ? args.status : undefined,
      });
      return {
        status: 200,
        body: {
          jsonrpc: "2.0",
          id,
          result: {
            content: [
              {
                type: "text",
                text: JSON.stringify({ projects: projectsList }, null, 2),
              },
            ],
          },
        },
      };
    }

    if (toolName === "list_services") {
      const servicesList = await listAgentServices(userId);
      return {
        status: 200,
        body: {
          jsonrpc: "2.0",
          id,
          result: {
            content: [
              {
                type: "text",
                text: JSON.stringify({ services: servicesList }, null, 2),
              },
            ],
          },
        },
      };
    }

    if (toolName === "upsert_project_stack") {
      const validated = validateAgentUpsertPayload(args);
      if (!validated.ok) {
        return {
          status: 200,
          body: {
            jsonrpc: "2.0",
            id,
            result: {
              isError: true,
              content: [
                {
                  type: "text",
                  text: JSON.stringify({
                    ok: false,
                    field: validated.field ?? null,
                    error: validated.error,
                  }),
                },
              ],
            },
          },
        };
      }

      const upserted = await upsertAgentProject(userId, validated.data);
      return {
        status: 200,
        body: {
          jsonrpc: "2.0",
          id,
          result: {
            content: [
              { type: "text", text: JSON.stringify(upserted, null, 2) },
            ],
          },
        },
      };
    }

    if (toolName === "add_important_date") {
      const added = await addAgentImportantDate(userId, args);
      return {
        status: 200,
        body: {
          jsonrpc: "2.0",
          id,
          result: {
            isError: !added.ok,
            content: [{ type: "text", text: JSON.stringify(added, null, 2) }],
          },
        },
      };
    }

    if (toolName === "bulk_upsert_projects") {
      const bulkResult = await bulkUpsertAgentProjects(userId, args);
      return {
        status: 200,
        body: {
          jsonrpc: "2.0",
          id,
          result: {
            isError: !bulkResult.ok,
            content: [
              { type: "text", text: JSON.stringify(bulkResult, null, 2) },
            ],
          },
        },
      };
    }

    if (toolName === "update_project") {
      const updated = await updateAgentProject(
        userId,
        {
          id: typeof args.id === "string" ? args.id : undefined,
          currentName:
            typeof args.currentName === "string" ? args.currentName : undefined,
        },
        args,
      );
      return {
        status: 200,
        body: {
          jsonrpc: "2.0",
          id,
          result: {
            isError: !updated.ok,
            content: [{ type: "text", text: JSON.stringify(updated, null, 2) }],
          },
        },
      };
    }

    if (toolName === "delete_project") {
      const deleted = await deleteAgentProject(userId, {
        id: typeof args.id === "string" ? args.id : undefined,
        name: typeof args.name === "string" ? args.name : undefined,
      });
      return {
        status: 200,
        body: {
          jsonrpc: "2.0",
          id,
          result: {
            isError: !deleted.ok,
            content: [{ type: "text", text: JSON.stringify(deleted, null, 2) }],
          },
        },
      };
    }

    if (toolName === "update_stack_entry") {
      const entryId = typeof args.entryId === "string" ? args.entryId : "";
      const updated = await updateAgentStackEntry(userId, entryId, args);
      return {
        status: 200,
        body: {
          jsonrpc: "2.0",
          id,
          result: {
            isError: !updated.ok,
            content: [{ type: "text", text: JSON.stringify(updated, null, 2) }],
          },
        },
      };
    }

    if (toolName === "delete_stack_entry") {
      const entryId = typeof args.entryId === "string" ? args.entryId : "";
      const deleted = await deleteAgentStackEntry(userId, entryId);
      return {
        status: 200,
        body: {
          jsonrpc: "2.0",
          id,
          result: {
            isError: !deleted.ok,
            content: [{ type: "text", text: JSON.stringify(deleted, null, 2) }],
          },
        },
      };
    }

    if (toolName === "update_service") {
      const updated = await updateAgentService(
        userId,
        {
          id: typeof args.id === "string" ? args.id : undefined,
          currentName:
            typeof args.currentName === "string" ? args.currentName : undefined,
        },
        args,
      );
      return {
        status: 200,
        body: {
          jsonrpc: "2.0",
          id,
          result: {
            isError: !updated.ok,
            content: [{ type: "text", text: JSON.stringify(updated, null, 2) }],
          },
        },
      };
    }

    if (toolName === "delete_service") {
      const deleted = await deleteAgentService(userId, {
        id: typeof args.id === "string" ? args.id : undefined,
        name: typeof args.name === "string" ? args.name : undefined,
      });
      return {
        status: 200,
        body: {
          jsonrpc: "2.0",
          id,
          result: {
            isError: !deleted.ok,
            content: [{ type: "text", text: JSON.stringify(deleted, null, 2) }],
          },
        },
      };
    }

    if (toolName === "list_important_dates") {
      const datesList = await listAgentImportantDates(userId);
      return {
        status: 200,
        body: {
          jsonrpc: "2.0",
          id,
          result: {
            content: [
              {
                type: "text",
                text: JSON.stringify({ dates: datesList }, null, 2),
              },
            ],
          },
        },
      };
    }

    if (toolName === "update_important_date") {
      const dateId = typeof args.dateId === "string" ? args.dateId : "";
      const updated = await updateAgentImportantDate(userId, dateId, args);
      return {
        status: 200,
        body: {
          jsonrpc: "2.0",
          id,
          result: {
            isError: !updated.ok,
            content: [{ type: "text", text: JSON.stringify(updated, null, 2) }],
          },
        },
      };
    }

    if (toolName === "delete_important_date") {
      const dateId = typeof args.dateId === "string" ? args.dateId : "";
      const deleted = await deleteAgentImportantDate(userId, dateId);
      return {
        status: 200,
        body: {
          jsonrpc: "2.0",
          id,
          result: {
            isError: !deleted.ok,
            content: [{ type: "text", text: JSON.stringify(deleted, null, 2) }],
          },
        },
      };
    }

    return {
      status: 200,
      body: {
        jsonrpc: "2.0",
        id,
        error: { code: -32602, message: `Unknown tool "${toolName}".` },
      },
    };
  }

  return {
    status: 200,
    body: {
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    },
  };
}
