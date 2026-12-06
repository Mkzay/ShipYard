import { createServerFn } from "@tanstack/react-start";
import { and, asc, eq } from "drizzle-orm";
import { getDb, type AppDatabase } from "@/db";
import { importantDates, projects, services, stackEntries } from "@/db/schema";
import { authMiddleware } from "@/lib/auth.functions";
import {
  IMPORTANT_DATE_TYPE_LABELS,
  getTodayInLagos,
} from "@/lib/dates.validation";
import { coerceTechStackRows, formatTechStackSummary } from "@/lib/tech-stack";
import {
  SPEC_SEED_PROJECTS,
  normalizeNameKey,
  parseProjectsCsv,
  parseStackCsv,
  serializeCsv,
} from "@/lib/import-export";
import { normalizeServiceName } from "@/lib/normalize";
import type { NormalizedProjectInput } from "@/lib/projects.validation";
import {
  PLAN_TIER_LABELS,
  SERVICE_KIND_LABELS,
  STACK_ENTRY_STATE_LABELS,
  STACK_LAYER_LABELS,
  type PlanTier,
  type ServiceKind,
  type StackEntryState,
  type StackLayer,
} from "@/lib/stack.validation";

async function upsertProjectByName(
  db: AppDatabase,
  userId: string,
  existingByNormName: Map<string, typeof projects.$inferSelect>,
  input: NormalizedProjectInput,
): Promise<{ status: "created" | "updated"; id: string }> {
  const key = normalizeNameKey(input.name);
  const existing = existingByNormName.get(key);

  if (!existing) {
    const [inserted] = await db
      .insert(projects)
      .values({
        userId,
        name: input.name,
        description: input.description,
        status: input.status,
        size: input.size,
        category: input.category,
        liveUrl: input.liveUrl,
        repoUrl: input.repoUrl,
        notes: input.notes,
      })
      .returning();

    if (!inserted) {
      throw new Error(`Could not insert project "${input.name}".`);
    }
    existingByNormName.set(key, inserted);
    return { status: "created", id: inserted.id };
  }

  const mergedDescription = input.description || existing.description;
  const mergedCategory = input.category || existing.category;
  const mergedLiveUrl = input.liveUrl ?? existing.liveUrl;
  const mergedRepoUrl = input.repoUrl ?? existing.repoUrl;
  const mergedNotes = input.notes || existing.notes;

  const [updated] = await db
    .update(projects)
    .set({
      description: mergedDescription,
      status: input.status,
      size: input.size,
      category: mergedCategory,
      liveUrl: mergedLiveUrl,
      repoUrl: mergedRepoUrl,
      notes: mergedNotes,
      updatedAt: new Date(),
    })
    .where(and(eq(projects.id, existing.id), eq(projects.userId, userId)))
    .returning();

  if (updated) {
    existingByNormName.set(key, updated);
  }
  return { status: "updated", id: existing.id };
}

async function upsertServiceByName(
  db: AppDatabase,
  userId: string,
  existingServicesByNorm: Map<string, { id: string; name: string }>,
  name: string,
  kind: ServiceKind,
): Promise<{ status: "created" | "existing"; id: string }> {
  const norm = normalizeServiceName(name);
  const found = existingServicesByNorm.get(norm);
  if (found) {
    return { status: "existing", id: found.id };
  }

  const [inserted] = await db
    .insert(services)
    .values({
      userId,
      name: name.trim(),
      normalizedName: norm,
      kind,
    })
    .returning({ id: services.id, name: services.name });

  if (!inserted) {
    throw new Error(`Could not create service "${name}".`);
  }

  existingServicesByNorm.set(norm, inserted);
  return { status: "created", id: inserted.id };
}

function stackEntryIdentityKey(
  projectId: string,
  serviceId: string,
  layer: StackLayer,
  customLayerLabel: string | null,
  state: StackEntryState,
): string {
  const customNorm =
    layer === "other" ? normalizeNameKey(customLayerLabel ?? "") : "";
  return `${projectId}::${serviceId}::${layer}::${customNorm}::${state}`;
}

async function upsertStackEntry(
  db: AppDatabase,
  existingEntriesByKey: Map<string, typeof stackEntries.$inferSelect>,
  projectId: string,
  serviceId: string,
  row: {
    layer: StackLayer;
    customLayerLabel: string | null;
    plan: PlanTier;
    state: StackEntryState;
    notes: string;
  },
): Promise<"created" | "existing"> {
  const key = stackEntryIdentityKey(
    projectId,
    serviceId,
    row.layer,
    row.customLayerLabel,
    row.state,
  );
  const existing = existingEntriesByKey.get(key);

  if (existing) {
    const nextPlan = row.plan !== "unknown" ? row.plan : existing.plan;
    const nextNotes = row.notes || existing.notes;
    if (nextPlan !== existing.plan || nextNotes !== existing.notes) {
      const [updated] = await db
        .update(stackEntries)
        .set({
          plan: nextPlan,
          notes: nextNotes,
          updatedAt: new Date(),
        })
        .where(eq(stackEntries.id, existing.id))
        .returning();
      if (updated) {
        existingEntriesByKey.set(key, updated);
      }
    }
    return "existing";
  }

  const [inserted] = await db
    .insert(stackEntries)
    .values({
      projectId,
      serviceId,
      layer: row.layer,
      customLayerLabel: row.customLayerLabel,
      plan: row.plan,
      state: row.state,
      notes: row.notes,
    })
    .returning();

  if (inserted) {
    existingEntriesByKey.set(key, inserted);
  }
  return "created";
}

export const importProjectsCsvFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { csvText: string }) => data)
  .handler(async ({ data, context }) => {
    const parsed = parseProjectsCsv(data.csvText);
    if (parsed.valid.length === 0) {
      return {
        ok: true as const,
        created: 0,
        updated: 0,
        errors: parsed.errors,
      };
    }

    const db = getDb();
    const existingRows = await db
      .select()
      .from(projects)
      .where(eq(projects.userId, context.user.id));

    const existingByNorm = new Map<string, typeof projects.$inferSelect>();
    for (const row of existingRows) {
      existingByNorm.set(normalizeNameKey(row.name), row);
    }

    let created = 0;
    let updated = 0;

    for (const row of parsed.valid) {
      const res = await upsertProjectByName(
        db,
        context.user.id,
        existingByNorm,
        row,
      );
      if (res.status === "created") created += 1;
      else updated += 1;
    }

    return {
      ok: true as const,
      created,
      updated,
      errors: parsed.errors,
    };
  });

export const importStackCsvFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { csvText: string }) => data)
  .handler(async ({ data, context }) => {
    const parsed = parseStackCsv(data.csvText);
    if (parsed.valid.length === 0) {
      return {
        ok: true as const,
        createdProjects: 0,
        createdServices: 0,
        createdEntries: 0,
        existingEntries: 0,
        errors: parsed.errors,
      };
    }

    const db = getDb();
    const [existingProjects, existingServices, existingEntries] =
      await Promise.all([
        db
          .select()
          .from(projects)
          .where(eq(projects.userId, context.user.id)),
        db
          .select({ id: services.id, name: services.name, normalizedName: services.normalizedName })
          .from(services)
          .where(eq(services.userId, context.user.id)),
        db
          .select({ entry: stackEntries })
          .from(stackEntries)
          .innerJoin(projects, eq(stackEntries.projectId, projects.id))
          .where(eq(projects.userId, context.user.id)),
      ]);

    const projectByNorm = new Map<string, typeof projects.$inferSelect>();
    for (const p of existingProjects) {
      projectByNorm.set(normalizeNameKey(p.name), p);
    }

    const serviceByNorm = new Map<string, { id: string; name: string }>();
    for (const s of existingServices) {
      serviceByNorm.set(s.normalizedName, { id: s.id, name: s.name });
    }

    const entryByKey = new Map<string, typeof stackEntries.$inferSelect>();
    for (const row of existingEntries) {
      const e = row.entry;
      entryByKey.set(
        stackEntryIdentityKey(
          e.projectId,
          e.serviceId,
          e.layer,
          e.customLayerLabel ?? null,
          e.state,
        ),
        e,
      );
    }

    let createdProjects = 0;
    let createdServices = 0;
    let createdEntries = 0;
    let existingEntriesCount = 0;

    for (const row of parsed.valid) {
      let proj = projectByNorm.get(row.normalizedProjectName);
      if (!proj) {
        const [insertedProj] = await db
          .insert(projects)
          .values({
            userId: context.user.id,
            name: row.projectName,
            status: "idea",
            size: "medium",
          })
          .returning();
        if (!insertedProj) continue;
        projectByNorm.set(row.normalizedProjectName, insertedProj);
        proj = insertedProj;
        createdProjects += 1;
      }

      const svcRes = await upsertServiceByName(
        db,
        context.user.id,
        serviceByNorm,
        row.serviceName,
        row.serviceKind,
      );
      if (svcRes.status === "created") createdServices += 1;

      const entryStatus = await upsertStackEntry(
        db,
        entryByKey,
        proj.id,
        svcRes.id,
        {
          layer: row.layer,
          customLayerLabel: row.customLayerLabel,
          plan: row.plan,
          state: row.state,
          notes: row.notes,
        },
      );

      if (entryStatus === "created") createdEntries += 1;
      else existingEntriesCount += 1;
    }

    return {
      ok: true as const,
      createdProjects,
      createdServices,
      createdEntries,
      existingEntries: existingEntriesCount,
      errors: parsed.errors,
    };
  });

export const seedStarterProjectsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const db = getDb();
    const [existingProjects, existingServices, existingEntries] =
      await Promise.all([
        db
          .select()
          .from(projects)
          .where(eq(projects.userId, context.user.id)),
        db
          .select({ id: services.id, name: services.name, normalizedName: services.normalizedName })
          .from(services)
          .where(eq(services.userId, context.user.id)),
        db
          .select({ entry: stackEntries })
          .from(stackEntries)
          .innerJoin(projects, eq(stackEntries.projectId, projects.id))
          .where(eq(projects.userId, context.user.id)),
      ]);

    const projectByNorm = new Map<string, typeof projects.$inferSelect>();
    for (const p of existingProjects) {
      projectByNorm.set(normalizeNameKey(p.name), p);
    }

    const serviceByNorm = new Map<string, { id: string; name: string }>();
    for (const s of existingServices) {
      serviceByNorm.set(s.normalizedName, { id: s.id, name: s.name });
    }

    const entryByKey = new Map<string, typeof stackEntries.$inferSelect>();
    for (const row of existingEntries) {
      const e = row.entry;
      entryByKey.set(
        stackEntryIdentityKey(
          e.projectId,
          e.serviceId,
          e.layer,
          e.customLayerLabel ?? null,
          e.state,
        ),
        e,
      );
    }

    let createdProjects = 0;
    let existingProjectsCount = 0;
    let createdServices = 0;
    let createdEntries = 0;
    let existingEntriesCount = 0;

    for (const seed of SPEC_SEED_PROJECTS) {
      const key = normalizeNameKey(seed.name);
      let projectId: string;
      const existingProj = projectByNorm.get(key);
      if (existingProj) {
        projectId = existingProj.id;
        existingProjectsCount += 1;
      } else {
        const res = await upsertProjectByName(
          db,
          context.user.id,
          projectByNorm,
          {
            name: seed.name,
            description: seed.description,
            status: seed.status,
            size: seed.size,
            category: seed.category,
            liveUrl: seed.liveUrl ?? null,
            repoUrl: null,
            notes: seed.notes,
          },
        );
        projectId = res.id;
        createdProjects += 1;
      }

      for (const item of seed.stack) {
        const svcRes = await upsertServiceByName(
          db,
          context.user.id,
          serviceByNorm,
          item.serviceName,
          item.serviceKind,
        );
        if (svcRes.status === "created") createdServices += 1;

        const entryStatus = await upsertStackEntry(
          db,
          entryByKey,
          projectId,
          svcRes.id,
          {
            layer: item.layer,
            customLayerLabel:
              item.layer === "other" ? (item.customLayerLabel ?? "General") : null,
            plan: item.plan,
            state: item.state,
            notes: item.notes,
          },
        );
        if (entryStatus === "created") createdEntries += 1;
        else existingEntriesCount += 1;
      }
    }

    return {
      ok: true as const,
      createdProjects,
      existingProjects: existingProjectsCount,
      createdServices,
      createdEntries,
      existingEntries: existingEntriesCount,
    };
  });

export type ExportTarget = "projects" | "stack" | "services" | "dates";

export const exportWorkspaceCsvFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((data: { target: ExportTarget }) => data)
  .handler(
    async ({
      data,
      context,
    }): Promise<{ filename: string; csv: string; rowCount: number }> => {
      const db = getDb();
      const stamp = getTodayInLagos();

      if (data.target === "projects") {
        const rows = await db
          .select()
          .from(projects)
          .where(eq(projects.userId, context.user.id))
          .orderBy(asc(projects.name));

        const csv = serializeCsv(
          [
            "Name",
            "Description",
            "Status",
            "Size",
            "Category",
            "Tech Stack",
            "Live URL",
            "Repo URL",
            "Notes",
          ],
          rows.map((p) => [
            p.name,
            p.description,
            p.status,
            p.size,
            p.category,
            formatTechStackSummary(coerceTechStackRows(p.techStack)),
            p.liveUrl ?? "",
            p.repoUrl ?? "",
            p.notes,
          ]),
        );

        return {
          filename: `shipyard-projects-${stamp}.csv`,
          csv,
          rowCount: rows.length,
        };
      }

      if (data.target === "stack") {
        const rows = await db
          .select({
            projectName: projects.name,
            layer: stackEntries.layer,
            customLayerLabel: stackEntries.customLayerLabel,
            serviceName: services.name,
            kind: services.kind,
            plan: stackEntries.plan,
            state: stackEntries.state,
            notes: stackEntries.notes,
          })
          .from(stackEntries)
          .innerJoin(projects, eq(stackEntries.projectId, projects.id))
          .innerJoin(services, eq(stackEntries.serviceId, services.id))
          .where(eq(projects.userId, context.user.id))
          .orderBy(asc(projects.name), asc(stackEntries.layer));

        const csv = serializeCsv(
          [
            "Project",
            "Layer",
            "Custom Layer",
            "Service",
            "Kind",
            "Plan",
            "State",
            "Notes",
          ],
          rows.map((r) => [
            r.projectName,
            STACK_LAYER_LABELS[r.layer],
            r.customLayerLabel ?? "",
            r.serviceName,
            SERVICE_KIND_LABELS[r.kind],
            PLAN_TIER_LABELS[r.plan],
            STACK_ENTRY_STATE_LABELS[r.state],
            r.notes,
          ]),
        );

        return {
          filename: `shipyard-stack-${stamp}.csv`,
          csv,
          rowCount: rows.length,
        };
      }

      if (data.target === "services") {
        const rows = await db
          .select()
          .from(services)
          .where(eq(services.userId, context.user.id))
          .orderBy(asc(services.name));

        const csv = serializeCsv(
          ["Name", "Kind", "Website URL", "Notes"],
          rows.map((s) => [
            s.name,
            SERVICE_KIND_LABELS[s.kind],
            s.websiteUrl ?? "",
            s.notes,
          ]),
        );

        return {
          filename: `shipyard-services-${stamp}.csv`,
          csv,
          rowCount: rows.length,
        };
      }

      const dateRows = await db
        .select({
          item: importantDates,
          projectName: projects.name,
          serviceName: services.name,
        })
        .from(importantDates)
        .leftJoin(projects, eq(importantDates.projectId, projects.id))
        .leftJoin(services, eq(importantDates.serviceId, services.id))
        .where(eq(importantDates.userId, context.user.id))
        .orderBy(asc(importantDates.date));

      const csv = serializeCsv(
        ["Date", "Type", "Note", "Project", "Service"],
        dateRows.map((d) => [
          d.item.date,
          IMPORTANT_DATE_TYPE_LABELS[d.item.type],
          d.item.note,
          d.projectName ?? "",
          d.serviceName ?? "",
        ]),
      );

      return {
        filename: `shipyard-dates-${stamp}.csv`,
        csv,
        rowCount: dateRows.length,
      };
    },
  );
