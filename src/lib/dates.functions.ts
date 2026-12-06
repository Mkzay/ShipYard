import { createServerFn } from "@tanstack/react-start";
import { and, asc, eq } from "drizzle-orm";
import { getDb, type AppDatabase } from "@/db";
import { importantDates, projects, services } from "@/db/schema";
import { authMiddleware } from "@/lib/auth.functions";
import { isValidUuid } from "@/lib/projects.validation";
import {
  getTodayInLagos,
  validateImportantDateInput,
  type ImportantDateInput,
  type ImportantDateRecord,
  type ImportantDateValidationField,
} from "@/lib/dates.validation";

function serializeDateRecord(
  row: typeof importantDates.$inferSelect,
  projectName: string | null,
  serviceName: string | null,
): ImportantDateRecord {
  return {
    id: row.id,
    type: row.type,
    date: row.date,
    note: row.note,
    projectId: row.projectId ?? null,
    projectName,
    serviceId: row.serviceId ?? null,
    serviceName,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

async function resolveLinkedOwnership(
  db: AppDatabase,
  userId: string,
  projectId: string | null,
  serviceId: string | null,
): Promise<
  | { ok: true; projectName: string | null; serviceName: string | null }
  | { ok: false; field: ImportantDateValidationField; error: string }
> {
  let projectName: string | null = null;
  if (projectId) {
    const [proj] = await db
      .select({ id: projects.id, name: projects.name })
      .from(projects)
      .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
      .limit(1);
    if (!proj) {
      return {
        ok: false,
        field: "projectId",
        error: "Selected project was not found.",
      };
    }
    projectName = proj.name;
  }

  let serviceName: string | null = null;
  if (serviceId) {
    const [svc] = await db
      .select({ id: services.id, name: services.name })
      .from(services)
      .where(and(eq(services.id, serviceId), eq(services.userId, userId)))
      .limit(1);
    if (!svc) {
      return {
        ok: false,
        field: "serviceId",
        error: "Selected service was not found.",
      };
    }
    serviceName = svc.name;
  }

  return { ok: true, projectName, serviceName };
}

export interface DatesListResult {
  dates: ImportantDateRecord[];
  projects: Array<{ id: string; name: string }>;
  services: Array<{ id: string; name: string }>;
  todayLagos: string;
}

export const listImportantDatesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<DatesListResult> => {
    const db = getDb();
    const [dateRows, projectOptions, serviceOptions] = await Promise.all([
      db
        .select({
          item: importantDates,
          projectName: projects.name,
          serviceName: services.name,
        })
        .from(importantDates)
        .leftJoin(projects, eq(importantDates.projectId, projects.id))
        .leftJoin(services, eq(importantDates.serviceId, services.id))
        .where(eq(importantDates.userId, context.user.id))
        .orderBy(asc(importantDates.date), asc(importantDates.createdAt)),
      db
        .select({ id: projects.id, name: projects.name })
        .from(projects)
        .where(eq(projects.userId, context.user.id))
        .orderBy(asc(projects.name)),
      db
        .select({ id: services.id, name: services.name })
        .from(services)
        .where(eq(services.userId, context.user.id))
        .orderBy(asc(services.name)),
    ]);

    return {
      dates: dateRows.map((r) =>
        serializeDateRecord(
          r.item,
          r.projectName ?? null,
          r.serviceName ?? null,
        ),
      ),
      projects: projectOptions,
      services: serviceOptions,
      todayLagos: getTodayInLagos(),
    };
  });

export type ImportantDateMutationResult =
  | { ok: true; item: ImportantDateRecord }
  | { ok: false; error: string; field?: ImportantDateValidationField };

export const createImportantDateFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: ImportantDateInput) => data)
  .handler(async ({ data, context }): Promise<ImportantDateMutationResult> => {
    const validated = validateImportantDateInput(data);
    if (!validated.ok) {
      return validated;
    }

    const db = getDb();
    const ownership = await resolveLinkedOwnership(
      db,
      context.user.id,
      validated.data.projectId,
      validated.data.serviceId,
    );
    if (!ownership.ok) {
      return ownership;
    }

    const [inserted] = await db
      .insert(importantDates)
      .values({
        userId: context.user.id,
        type: validated.data.type,
        date: validated.data.date,
        note: validated.data.note,
        projectId: validated.data.projectId,
        serviceId: validated.data.serviceId,
      })
      .returning();

    if (!inserted) {
      return { ok: false, error: "Could not save important date." };
    }

    return {
      ok: true,
      item: serializeDateRecord(
        inserted,
        ownership.projectName,
        ownership.serviceName,
      ),
    };
  });

export const updateImportantDateFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { id: string; input: ImportantDateInput }) => data)
  .handler(async ({ data, context }): Promise<ImportantDateMutationResult> => {
    if (!isValidUuid(data.id)) {
      return { ok: false, error: "Invalid date entry ID." };
    }

    const validated = validateImportantDateInput(data.input);
    if (!validated.ok) {
      return validated;
    }

    const db = getDb();
    const ownership = await resolveLinkedOwnership(
      db,
      context.user.id,
      validated.data.projectId,
      validated.data.serviceId,
    );
    if (!ownership.ok) {
      return ownership;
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
      .where(
        and(
          eq(importantDates.id, data.id),
          eq(importantDates.userId, context.user.id),
        ),
      )
      .returning();

    if (!updated) {
      return { ok: false, error: "Date entry not found." };
    }

    return {
      ok: true,
      item: serializeDateRecord(
        updated,
        ownership.projectName,
        ownership.serviceName,
      ),
    };
  });

export const deleteImportantDateFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { id: string }) => data)
  .handler(
    async ({
      data,
      context,
    }): Promise<{ ok: true } | { ok: false; error: string }> => {
      if (!isValidUuid(data.id)) {
        return { ok: false, error: "Invalid date entry ID." };
      }

      const db = getDb();
      const deleted = await db
        .delete(importantDates)
        .where(
          and(
            eq(importantDates.id, data.id),
            eq(importantDates.userId, context.user.id),
          ),
        )
        .returning({ id: importantDates.id });

      if (deleted.length === 0) {
        return { ok: false, error: "Date entry not found." };
      }

      return { ok: true };
    },
  );
