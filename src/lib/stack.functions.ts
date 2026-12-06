import { createServerFn } from "@tanstack/react-start";
import { and, asc, eq } from "drizzle-orm";
import { getDb, type AppDatabase } from "@/db";
import { projects, services, stackEntries } from "@/db/schema";
import { authMiddleware } from "@/lib/auth.functions";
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

export const getProjectStackFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((data: { projectId: string }) => data)
  .handler(
    async ({
      data,
      context,
    }): Promise<{ entries: StackEntryRecord[]; services: ServiceOption[] }> => {
      const db = getDb();

      const allServices = await db
        .select({
          id: services.id,
          name: services.name,
          kind: services.kind,
        })
        .from(services)
        .where(eq(services.userId, context.user.id))
        .orderBy(asc(services.name));

      if (!isValidUuid(data.projectId)) {
        return { entries: [], services: allServices };
      }

      const [ownedProject] = await db
        .select({ id: projects.id })
        .from(projects)
        .where(
          and(
            eq(projects.id, data.projectId),
            eq(projects.userId, context.user.id),
          ),
        )
        .limit(1);

      if (!ownedProject) {
        return { entries: [], services: allServices };
      }

      const rows = await db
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
        .orderBy(asc(stackEntries.createdAt));

      return {
        entries: rows.map((r) => serializeEntry(r.entry, r.service)),
        services: allServices,
      };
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
