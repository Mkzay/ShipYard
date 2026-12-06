import { createServerFn } from "@tanstack/react-start";
import { and, asc, count, countDistinct, desc, eq, ne } from "drizzle-orm";
import { getDb, type AppDatabase } from "@/db";
import { importantDates, projects, services, stackEntries } from "@/db/schema";
import { authMiddleware } from "@/lib/auth.functions";
import {
  getTodayInLagos,
  type ImportantDateRecord,
} from "@/lib/dates.validation";
import { normalizeServiceName } from "@/lib/normalize";
import { isValidUuid } from "@/lib/projects.validation";
import {
  STACK_ENTRY_STATES,
  validateStackEntryInput,
  type ServiceKind,
  type ServiceOption,
  type StackEntryInput,
  type StackEntryRecord,
  type StackEntryState,
  type StackEntryValidationField,
} from "@/lib/stack.validation";

function serializeEntry(
  row: typeof stackEntries.$inferSelect,
  service: { id: string; name: string; kind: ServiceKind },
): StackEntryRecord {
  return {
    id: row.id,
    projectId: row.projectId,
    serviceId: service.id,
    serviceName: service.name,
    serviceKind: service.kind,
    layer: row.layer,
    customLayerLabel: row.customLayerLabel ?? null,
    plan: row.plan,
    state: row.state,
    notes: row.notes,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

async function resolveOrCreateService(
  db: AppDatabase,
  userId: string,
  input: {
    serviceId: string | null;
    serviceName: string;
    serviceKind: ServiceKind;
  },
): Promise<ServiceOption> {
  const normalized = normalizeServiceName(input.serviceName);

  if (input.serviceId) {
    const [byId] = await db
      .select({
        id: services.id,
        name: services.name,
        normalizedName: services.normalizedName,
        kind: services.kind,
      })
      .from(services)
      .where(and(eq(services.id, input.serviceId), eq(services.userId, userId)))
      .limit(1);

    if (byId && byId.normalizedName === normalized) {
      return { id: byId.id, name: byId.name, kind: byId.kind };
    }
  }

  const [existing] = await db
    .select({
      id: services.id,
      name: services.name,
      kind: services.kind,
    })
    .from(services)
    .where(
      and(eq(services.userId, userId), eq(services.normalizedName, normalized)),
    )
    .limit(1);

  if (existing) {
    return existing;
  }

  try {
    const [created] = await db
      .insert(services)
      .values({
        userId,
        name: input.serviceName.trim(),
        normalizedName: normalized,
        kind: input.serviceKind,
      })
      .returning({
        id: services.id,
        name: services.name,
        kind: services.kind,
      });

    if (created) {
      return created;
    }
  } catch (err) {
    // Handle unique constraint race by reading the canonical service back.
    const [fallback] = await db
      .select({
        id: services.id,
        name: services.name,
        kind: services.kind,
      })
      .from(services)
      .where(
        and(eq(services.userId, userId), eq(services.normalizedName, normalized)),
      )
      .limit(1);

    if (fallback) {
      return fallback;
    }
    throw err;
  }

  throw new Error("Could not resolve canonical service.");
}

export interface CopySourceProject {
  id: string;
  name: string;
  stackCount: number;
}

export const getProjectStackFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((data: { projectId: string }) => data)
  .handler(
    async ({
      data,
      context,
    }): Promise<{
      entries: StackEntryRecord[];
      services: ServiceOption[];
      serviceUsageCounts: Record<string, number>;
      nextRenewal: ImportantDateRecord | null;
      todayLagos: string;
      copySourceProjects: CopySourceProject[];
    }> => {
      const db = getDb();
      const todayLagos = getTodayInLagos();

      const [allServices, usageRows] = await Promise.all([
        db
          .select({
            id: services.id,
            name: services.name,
            kind: services.kind,
          })
          .from(services)
          .where(eq(services.userId, context.user.id))
          .orderBy(asc(services.name)),
        db
          .select({
            serviceId: stackEntries.serviceId,
            projectCount: countDistinct(stackEntries.projectId),
          })
          .from(stackEntries)
          .innerJoin(projects, eq(stackEntries.projectId, projects.id))
          .where(eq(projects.userId, context.user.id))
          .groupBy(stackEntries.serviceId),
      ]);

      const serviceUsageCounts: Record<string, number> = {};
      for (const item of usageRows) {
        serviceUsageCounts[item.serviceId] = Number(item.projectCount);
      }

      if (!isValidUuid(data.projectId)) {
        return {
          entries: [],
          services: allServices,
          serviceUsageCounts,
          nextRenewal: null,
          todayLagos,
          copySourceProjects: [],
        };
      }

      const [ownedProject] = await db
        .select({ id: projects.id, name: projects.name })
        .from(projects)
        .where(
          and(
            eq(projects.id, data.projectId),
            eq(projects.userId, context.user.id),
          ),
        )
        .limit(1);

      if (!ownedProject) {
        return {
          entries: [],
          services: allServices,
          serviceUsageCounts,
          nextRenewal: null,
          todayLagos,
          copySourceProjects: [],
        };
      }

      const [rows, projectDateRows, sourceRows] = await Promise.all([
        db
          .select({
            entry: stackEntries,
            service: {
              id: services.id,
              name: services.name,
              kind: services.kind,
            },
          })
          .from(stackEntries)
          .innerJoin(services, eq(stackEntries.serviceId, services.id))
          .where(eq(stackEntries.projectId, ownedProject.id))
          .orderBy(asc(stackEntries.createdAt)),
        db
          .select({
            item: importantDates,
            serviceName: services.name,
          })
          .from(importantDates)
          .leftJoin(services, eq(importantDates.serviceId, services.id))
          .where(
            and(
              eq(importantDates.projectId, ownedProject.id),
              eq(importantDates.userId, context.user.id),
            ),
          )
          .orderBy(asc(importantDates.date), asc(importantDates.createdAt)),
        db
          .select({
            id: projects.id,
            name: projects.name,
            stackCount: count(stackEntries.id),
          })
          .from(projects)
          .innerJoin(stackEntries, eq(stackEntries.projectId, projects.id))
          .where(
            and(
              eq(projects.userId, context.user.id),
              ne(projects.id, ownedProject.id),
            ),
          )
          .groupBy(projects.id)
          .orderBy(desc(projects.updatedAt)),
      ]);

      const serializedDates: ImportantDateRecord[] = projectDateRows.map((d) => ({
        id: d.item.id,
        type: d.item.type,
        date: d.item.date,
        note: d.item.note,
        projectId: ownedProject.id,
        projectName: ownedProject.name,
        serviceId: d.item.serviceId ?? null,
        serviceName: d.serviceName ?? null,
        createdAt: d.item.createdAt.toISOString(),
        updatedAt: d.item.updatedAt.toISOString(),
      }));

      const nextRenewal =
        serializedDates.find((d) => d.date >= todayLagos) ??
        serializedDates[0] ??
        null;

      const copySourceProjects: CopySourceProject[] = sourceRows
        .map((r) => ({
          id: r.id,
          name: r.name,
          stackCount: Number(r.stackCount),
        }))
        .filter((r) => r.stackCount > 0);

      return {
        entries: rows.map((r) => serializeEntry(r.entry, r.service)),
        services: allServices,
        serviceUsageCounts,
        nextRenewal,
        todayLagos,
        copySourceProjects,
      };
    },
  );

export const copyProjectStackFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { sourceProjectId: string; targetProjectId: string }) => data)
  .handler(
    async ({
      data,
      context,
    }): Promise<
      { ok: true; copiedCount: number } | { ok: false; error: string }
    > => {
      if (
        !isValidUuid(data.sourceProjectId) ||
        !isValidUuid(data.targetProjectId) ||
        data.sourceProjectId === data.targetProjectId
      ) {
        return { ok: false, error: "Choose a valid source project." };
      }

      const db = getDb();
      const [[sourceProject], [targetProject]] = await Promise.all([
        db
          .select({ id: projects.id })
          .from(projects)
          .where(
            and(
              eq(projects.id, data.sourceProjectId),
              eq(projects.userId, context.user.id),
            ),
          )
          .limit(1),
        db
          .select({ id: projects.id })
          .from(projects)
          .where(
            and(
              eq(projects.id, data.targetProjectId),
              eq(projects.userId, context.user.id),
            ),
          )
          .limit(1),
      ]);

      if (!sourceProject || !targetProject) {
        return { ok: false, error: "Project not found." };
      }

      const sourceEntries = await db
        .select()
        .from(stackEntries)
        .where(eq(stackEntries.projectId, sourceProject.id))
        .orderBy(asc(stackEntries.createdAt));

      if (sourceEntries.length === 0) {
        return { ok: false, error: "Source project has no stack layers yet." };
      }

      await db.insert(stackEntries).values(
        sourceEntries.map((entry) => ({
          projectId: targetProject.id,
          serviceId: entry.serviceId,
          layer: entry.layer,
          customLayerLabel: entry.customLayerLabel,
          plan: entry.plan,
          state: entry.state,
          notes: entry.notes,
        })),
      );

      await db
        .update(projects)
        .set({ updatedAt: new Date() })
        .where(eq(projects.id, targetProject.id));

      return { ok: true, copiedCount: sourceEntries.length };
    },
  );

export type StackEntryMutationResult =
  | { ok: true; entry: StackEntryRecord; service: ServiceOption }
  | { ok: false; error: string; field?: StackEntryValidationField };

export const createStackEntryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: StackEntryInput) => data)
  .handler(async ({ data, context }): Promise<StackEntryMutationResult> => {
    const validated = validateStackEntryInput(data);
    if (!validated.ok) {
      return validated;
    }

    const db = getDb();
    const [ownedProject] = await db
      .select({ id: projects.id })
      .from(projects)
      .where(
        and(
          eq(projects.id, validated.data.projectId),
          eq(projects.userId, context.user.id),
        ),
      )
      .limit(1);

    if (!ownedProject) {
      return { ok: false, error: "Project not found." };
    }

    const canonicalService = await resolveOrCreateService(db, context.user.id, {
      serviceId: validated.data.serviceId,
      serviceName: validated.data.serviceName,
      serviceKind: validated.data.serviceKind,
    });

    const [inserted] = await db
      .insert(stackEntries)
      .values({
        projectId: ownedProject.id,
        serviceId: canonicalService.id,
        layer: validated.data.layer,
        customLayerLabel: validated.data.customLayerLabel,
        plan: validated.data.plan,
        state: validated.data.state,
        notes: validated.data.notes,
      })
      .returning();

    if (!inserted) {
      return { ok: false, error: "Could not save stack entry." };
    }

    await db
      .update(projects)
      .set({ updatedAt: new Date() })
      .where(eq(projects.id, ownedProject.id));

    return {
      ok: true,
      entry: serializeEntry(inserted, canonicalService),
      service: canonicalService,
    };
  });

export const updateStackEntryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { id: string; input: StackEntryInput }) => data)
  .handler(async ({ data, context }): Promise<StackEntryMutationResult> => {
    if (!isValidUuid(data.id)) {
      return { ok: false, error: "Invalid stack entry ID." };
    }

    const validated = validateStackEntryInput(data.input);
    if (!validated.ok) {
      return validated;
    }

    const db = getDb();
    const [existing] = await db
      .select({
        id: stackEntries.id,
        projectId: stackEntries.projectId,
      })
      .from(stackEntries)
      .innerJoin(projects, eq(stackEntries.projectId, projects.id))
      .where(
        and(
          eq(stackEntries.id, data.id),
          eq(projects.id, validated.data.projectId),
          eq(projects.userId, context.user.id),
        ),
      )
      .limit(1);

    if (!existing) {
      return { ok: false, error: "Stack entry not found." };
    }

    const canonicalService = await resolveOrCreateService(db, context.user.id, {
      serviceId: validated.data.serviceId,
      serviceName: validated.data.serviceName,
      serviceKind: validated.data.serviceKind,
    });

    const [updated] = await db
      .update(stackEntries)
      .set({
        serviceId: canonicalService.id,
        layer: validated.data.layer,
        customLayerLabel: validated.data.customLayerLabel,
        plan: validated.data.plan,
        state: validated.data.state,
        notes: validated.data.notes,
        updatedAt: new Date(),
      })
      .where(eq(stackEntries.id, existing.id))
      .returning();

    if (!updated) {
      return { ok: false, error: "Could not update stack entry." };
    }

    await db
      .update(projects)
      .set({ updatedAt: new Date() })
      .where(eq(projects.id, existing.projectId));

    return {
      ok: true,
      entry: serializeEntry(updated, canonicalService),
      service: canonicalService,
    };
  });

export const flipStackEntryStateFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { id: string; state: StackEntryState }) => data)
  .handler(
    async ({
      data,
      context,
    }): Promise<
      { ok: true; entry: StackEntryRecord } | { ok: false; error: string }
    > => {
      if (!isValidUuid(data.id)) {
        return { ok: false, error: "Invalid stack entry ID." };
      }

      if (
        typeof data.state !== "string" ||
        !(STACK_ENTRY_STATES as readonly string[]).includes(data.state)
      ) {
        return { ok: false, error: "Invalid stack entry state." };
      }

      const db = getDb();
      const [existing] = await db
        .select({
          entry: stackEntries,
          service: {
            id: services.id,
            name: services.name,
            kind: services.kind,
          },
        })
        .from(stackEntries)
        .innerJoin(projects, eq(stackEntries.projectId, projects.id))
        .innerJoin(services, eq(stackEntries.serviceId, services.id))
        .where(
          and(
            eq(stackEntries.id, data.id),
            eq(projects.userId, context.user.id),
          ),
        )
        .limit(1);

      if (!existing) {
        return { ok: false, error: "Stack entry not found." };
      }

      const [updated] = await db
        .update(stackEntries)
        .set({
          state: data.state,
          updatedAt: new Date(),
        })
        .where(eq(stackEntries.id, existing.entry.id))
        .returning();

      if (!updated) {
        return { ok: false, error: "Could not update stack entry state." };
      }

      await db
        .update(projects)
        .set({ updatedAt: new Date() })
        .where(eq(projects.id, existing.entry.projectId));

      return {
        ok: true,
        entry: serializeEntry(updated, existing.service),
      };
    },
  );

export const deleteStackEntryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { id: string }) => data)
  .handler(
    async ({
      data,
      context,
    }): Promise<{ ok: true } | { ok: false; error: string }> => {
      if (!isValidUuid(data.id)) {
        return { ok: false, error: "Invalid stack entry ID." };
      }

      const db = getDb();
      const [existing] = await db
        .select({
          id: stackEntries.id,
          projectId: stackEntries.projectId,
        })
        .from(stackEntries)
        .innerJoin(projects, eq(stackEntries.projectId, projects.id))
        .where(
          and(
            eq(stackEntries.id, data.id),
            eq(projects.userId, context.user.id),
          ),
        )
        .limit(1);

      if (!existing) {
        return { ok: false, error: "Stack entry not found." };
      }

      await db.delete(stackEntries).where(eq(stackEntries.id, existing.id));

      await db
        .update(projects)
        .set({ updatedAt: new Date() })
        .where(eq(projects.id, existing.projectId));

      return { ok: true };
    },
  );
