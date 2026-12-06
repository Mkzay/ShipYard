import { createServerFn } from "@tanstack/react-start";
import { and, asc, count, countDistinct, desc, eq, ne } from "drizzle-orm";
import { getDb } from "@/db";
import { projects, services, stackEntries } from "@/db/schema";
import { authMiddleware } from "@/lib/auth.functions";
import { isValidUuid } from "@/lib/projects.validation";
import {
  buildServiceDeletionGuard,
  validateServiceInput,
  type ServiceDetailRecord,
  type ServiceInput,
  type ServiceSummaryRecord,
  type ServiceValidationField,
} from "@/lib/services.validation";

function serializeServiceSummary(
  row: typeof services.$inferSelect,
  projectCount: number,
  entryCount: number,
): ServiceSummaryRecord {
  return {
    id: row.id,
    name: row.name,
    kind: row.kind,
    websiteUrl: row.websiteUrl ?? null,
    notes: row.notes,
    projectCount,
    entryCount,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export const listServicesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<{ services: ServiceSummaryRecord[] }> => {
    const db = getDb();
    const rows = await db
      .select({
        service: services,
        projectCount: countDistinct(stackEntries.projectId),
        entryCount: count(stackEntries.id),
      })
      .from(services)
      .leftJoin(stackEntries, eq(stackEntries.serviceId, services.id))
      .where(eq(services.userId, context.user.id))
      .groupBy(services.id)
      .orderBy(desc(countDistinct(stackEntries.projectId)), asc(services.name));

    return {
      services: rows.map((r) =>
        serializeServiceSummary(
          r.service,
          Number(r.projectCount),
          Number(r.entryCount),
        ),
      ),
    };
  });

export const getServiceDetailFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((data: { id: string }) => data)
  .handler(async ({ data, context }): Promise<ServiceDetailRecord | null> => {
    if (!isValidUuid(data.id)) {
      return null;
    }

    const db = getDb();
    const [svc] = await db
      .select()
      .from(services)
      .where(
        and(eq(services.id, data.id), eq(services.userId, context.user.id)),
      )
      .limit(1);

    if (!svc) {
      return null;
    }

    const dependentRows = await db
      .select({
        entryId: stackEntries.id,
        projectId: projects.id,
        projectName: projects.name,
        projectStatus: projects.status,
        projectSize: projects.size,
        projectLiveUrl: projects.liveUrl,
        layer: stackEntries.layer,
        customLayerLabel: stackEntries.customLayerLabel,
        plan: stackEntries.plan,
        state: stackEntries.state,
        entryNotes: stackEntries.notes,
      })
      .from(stackEntries)
      .innerJoin(projects, eq(stackEntries.projectId, projects.id))
      .where(
        and(
          eq(stackEntries.serviceId, svc.id),
          eq(projects.userId, context.user.id),
        ),
      )
      .orderBy(asc(projects.name), asc(stackEntries.createdAt));

    const distinctProjectIds = new Set(dependentRows.map((d) => d.projectId));

    return {
      ...serializeServiceSummary(
        svc,
        distinctProjectIds.size,
        dependentRows.length,
      ),
      dependents: dependentRows.map((d) => ({
        entryId: d.entryId,
        projectId: d.projectId,
        projectName: d.projectName,
        projectStatus: d.projectStatus,
        projectSize: d.projectSize,
        projectLiveUrl: d.projectLiveUrl ?? null,
        layer: d.layer,
        customLayerLabel: d.customLayerLabel ?? null,
        plan: d.plan,
        state: d.state,
        entryNotes: d.entryNotes,
      })),
    };
  });

export type ServiceMutationResult =
  | { ok: true; service: ServiceSummaryRecord }
  | { ok: false; error: string; field?: ServiceValidationField };

export const createServiceFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: ServiceInput) => data)
  .handler(async ({ data, context }): Promise<ServiceMutationResult> => {
    const validated = validateServiceInput(data);
    if (!validated.ok) {
      return validated;
    }

    const db = getDb();
    const [existing] = await db
      .select({ id: services.id, name: services.name })
      .from(services)
      .where(
        and(
          eq(services.userId, context.user.id),
          eq(services.normalizedName, validated.data.normalizedName),
        ),
      )
      .limit(1);

    if (existing) {
      return {
        ok: false,
        field: "name",
        error: `A service named "${existing.name}" already exists.`,
      };
    }

    const [inserted] = await db
      .insert(services)
      .values({
        userId: context.user.id,
        name: validated.data.name,
        normalizedName: validated.data.normalizedName,
        kind: validated.data.kind,
        websiteUrl: validated.data.websiteUrl,
        notes: validated.data.notes,
      })
      .returning();

    if (!inserted) {
      return { ok: false, error: "Could not create service." };
    }

    return {
      ok: true,
      service: serializeServiceSummary(inserted, 0, 0),
    };
  });

export const updateServiceFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { id: string; input: ServiceInput }) => data)
  .handler(async ({ data, context }): Promise<ServiceMutationResult> => {
    if (!isValidUuid(data.id)) {
      return { ok: false, error: "Invalid service ID." };
    }

    const validated = validateServiceInput(data.input);
    if (!validated.ok) {
      return validated;
    }

    const db = getDb();
    const [duplicate] = await db
      .select({ id: services.id, name: services.name })
      .from(services)
      .where(
        and(
          eq(services.userId, context.user.id),
          eq(services.normalizedName, validated.data.normalizedName),
          ne(services.id, data.id),
        ),
      )
      .limit(1);

    if (duplicate) {
      return {
        ok: false,
        field: "name",
        error: `Another service named "${duplicate.name}" already exists.`,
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
      .where(
        and(eq(services.id, data.id), eq(services.userId, context.user.id)),
      )
      .returning();

    if (!updated) {
      return { ok: false, error: "Service not found." };
    }

    const [counts] = await db
      .select({
        projectCount: countDistinct(stackEntries.projectId),
        entryCount: count(stackEntries.id),
      })
      .from(stackEntries)
      .where(eq(stackEntries.serviceId, updated.id));

    return {
      ok: true,
      service: serializeServiceSummary(
        updated,
        Number(counts?.projectCount ?? 0),
        Number(counts?.entryCount ?? 0),
      ),
    };
  });

export const deleteServiceFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { id: string }) => data)
  .handler(
    async ({
      data,
      context,
    }): Promise<{ ok: true } | { ok: false; error: string }> => {
      if (!isValidUuid(data.id)) {
        return { ok: false, error: "Invalid service ID." };
      }

      const db = getDb();
      const [svc] = await db
        .select({ id: services.id, name: services.name })
        .from(services)
        .where(
          and(eq(services.id, data.id), eq(services.userId, context.user.id)),
        )
        .limit(1);

      if (!svc) {
        return { ok: false, error: "Service not found." };
      }

      const [counts] = await db
        .select({
          projectCount: countDistinct(stackEntries.projectId),
          entryCount: count(stackEntries.id),
        })
        .from(stackEntries)
        .where(eq(stackEntries.serviceId, svc.id));

      const guard = buildServiceDeletionGuard(
        svc.name,
        Number(counts?.entryCount ?? 0),
        Number(counts?.projectCount ?? 0),
      );
      if (!guard.canDelete) {
        return { ok: false, error: guard.reason };
      }

      try {
        await db
          .delete(services)
          .where(
            and(eq(services.id, svc.id), eq(services.userId, context.user.id)),
          );
      } catch {
        return {
          ok: false,
          error: `Cannot delete "${svc.name}" because stack entries still reference it.`,
        };
      }

      return { ok: true };
    },
  );
