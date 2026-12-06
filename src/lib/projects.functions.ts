import { createServerFn } from "@tanstack/react-start";
import { and, asc, count, countDistinct, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { importantDates, projects, services, stackEntries } from "@/db/schema";
import { authMiddleware } from "@/lib/auth.functions";
import {
  getTodayInLagos,
  type ImportantDateRecord,
} from "@/lib/dates.validation";
import { getLagosGreetingAndDate } from "@/lib/harbor-layers";
import {
  PROJECT_STATUSES,
  isValidUuid,
  validateProjectInput,
  type ProjectInput,
  type ProjectRecord,
  type ProjectSize,
  type ProjectStatus,
  type ProjectValidationField,
} from "@/lib/projects.validation";
import type { ServiceKind } from "@/lib/stack.validation";
import {
  coerceTechStackRows,
  validateTechStack,
  type TechStackItem,
} from "@/lib/tech-stack";

function serializeProject(
  row: typeof projects.$inferSelect,
  stackCount: number,
): ProjectRecord {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    status: row.status,
    size: row.size,
    category: row.category,
    liveUrl: row.liveUrl ?? null,
    repoUrl: row.repoUrl ?? null,
    notes: row.notes,
    techStack: coerceTechStackRows(row.techStack),
    stackCount,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export const listProjectsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const db = getDb();
    const rows = await db
      .select({
        project: projects,
        stackCount: count(stackEntries.id),
      })
      .from(projects)
      .leftJoin(stackEntries, eq(stackEntries.projectId, projects.id))
      .where(eq(projects.userId, context.user.id))
      .groupBy(projects.id)
      .orderBy(desc(projects.updatedAt));

    const serialized = rows.map((r) =>
      serializeProject(r.project, Number(r.stackCount)),
    );

    const categories = Array.from(
      new Set(
        serialized
          .map((p) => p.category.trim())
          .filter((c) => c.length > 0),
      ),
    ).sort((a, b) => a.localeCompare(b));

    return {
      projects: serialized,
      categories,
    };
  });

export const getProjectByIdFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((data: { id: string }) => data)
  .handler(async ({ data, context }): Promise<ProjectRecord | null> => {
    if (!isValidUuid(data.id)) {
      return null;
    }

    const db = getDb();
    const rows = await db
      .select({
        project: projects,
        stackCount: count(stackEntries.id),
      })
      .from(projects)
      .leftJoin(stackEntries, eq(stackEntries.projectId, projects.id))
      .where(
        and(eq(projects.id, data.id), eq(projects.userId, context.user.id)),
      )
      .groupBy(projects.id)
      .limit(1);

    const row = rows[0];
    if (!row) {
      return null;
    }

    return serializeProject(row.project, Number(row.stackCount));
  });

export interface DashboardProjectRow {
  id: string;
  name: string;
  status: ProjectStatus;
  size: ProjectSize;
  category: string;
  liveUrl: string | null;
  stackCount: number;
  stackPreview: string[];
}

export interface DashboardSummary {
  statusCounts: Record<ProjectStatus, number>;
  totalProjects: number;
  totalServices: number;
  totalDates: number;
  projects: DashboardProjectRow[];
  projectsWithoutStack: Array<{
    id: string;
    name: string;
    status: ProjectStatus;
    size: ProjectSize;
    category: string;
  }>;
  topServices: Array<{
    id: string;
    name: string;
    kind: ServiceKind;
    projectCount: number;
  }>;
  upcomingDates: ImportantDateRecord[];
  todayLagos: string;
  lagosGreeting: string;
  lagosDateLabel: string;
}

export const getDashboardSummaryFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<DashboardSummary> => {
    const db = getDb();
    const lagosNow = getLagosGreetingAndDate();
    const [
      rows,
      stackPreviewRows,
      topServiceRows,
      upcomingDateRows,
      serviceCountRows,
      dateCountRows,
    ] = await Promise.all([
      db
        .select({
          id: projects.id,
          name: projects.name,
          status: projects.status,
          size: projects.size,
          category: projects.category,
          liveUrl: projects.liveUrl,
          stackCount: count(stackEntries.id),
        })
        .from(projects)
        .leftJoin(stackEntries, eq(stackEntries.projectId, projects.id))
        .where(eq(projects.userId, context.user.id))
        .groupBy(projects.id)
        .orderBy(desc(projects.updatedAt)),
      db
        .select({
          projectId: stackEntries.projectId,
          serviceName: services.name,
        })
        .from(stackEntries)
        .innerJoin(services, eq(stackEntries.serviceId, services.id))
        .innerJoin(projects, eq(stackEntries.projectId, projects.id))
        .where(eq(projects.userId, context.user.id))
        .orderBy(asc(stackEntries.createdAt)),
      db
        .select({
          id: services.id,
          name: services.name,
          kind: services.kind,
          projectCount: countDistinct(stackEntries.projectId),
        })
        .from(services)
        .innerJoin(stackEntries, eq(stackEntries.serviceId, services.id))
        .where(eq(services.userId, context.user.id))
        .groupBy(services.id)
        .orderBy(desc(countDistinct(stackEntries.projectId)), asc(services.name))
        .limit(7),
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
        .orderBy(asc(importantDates.date), asc(importantDates.createdAt))
        .limit(8),
      db
        .select({ total: count() })
        .from(services)
        .where(eq(services.userId, context.user.id)),
      db
        .select({ total: count() })
        .from(importantDates)
        .where(eq(importantDates.userId, context.user.id)),
    ]);

    const stackPreviewByProject = new Map<string, string[]>();
    for (const item of stackPreviewRows) {
      const existing = stackPreviewByProject.get(item.projectId) ?? [];
      if (!existing.includes(item.serviceName) && existing.length < 3) {
        existing.push(item.serviceName);
        stackPreviewByProject.set(item.projectId, existing);
      }
    }

    const statusCounts: Record<ProjectStatus, number> = {
      idea: 0,
      building: 0,
      live: 0,
      paused: 0,
      done: 0,
    };

    const projectsWithoutStack: DashboardSummary["projectsWithoutStack"] = [];
    const summaryProjects: DashboardProjectRow[] = [];

    for (const row of rows) {
      if ((PROJECT_STATUSES as readonly string[]).includes(row.status)) {
        statusCounts[row.status] += 1;
      }
      const stackCount = Number(row.stackCount);
      summaryProjects.push({
        id: row.id,
        name: row.name,
        status: row.status,
        size: row.size,
        category: row.category,
        liveUrl: row.liveUrl ?? null,
        stackCount,
        stackPreview: stackPreviewByProject.get(row.id) ?? [],
      });
      if (stackCount === 0) {
        projectsWithoutStack.push({
          id: row.id,
          name: row.name,
          status: row.status,
          size: row.size,
          category: row.category,
        });
      }
    }

    return {
      statusCounts,
      totalProjects: rows.length,
      totalServices: Number(serviceCountRows[0]?.total ?? 0),
      totalDates: Number(dateCountRows[0]?.total ?? 0),
      projects: summaryProjects,
      projectsWithoutStack,
      topServices: topServiceRows.map((s) => ({
        id: s.id,
        name: s.name,
        kind: s.kind,
        projectCount: Number(s.projectCount),
      })),
      upcomingDates: upcomingDateRows.map((d) => ({
        id: d.item.id,
        type: d.item.type,
        date: d.item.date,
        note: d.item.note,
        projectId: d.item.projectId ?? null,
        projectName: d.projectName ?? null,
        serviceId: d.item.serviceId ?? null,
        serviceName: d.serviceName ?? null,
        createdAt: d.item.createdAt.toISOString(),
        updatedAt: d.item.updatedAt.toISOString(),
      })),
      todayLagos: getTodayInLagos(),
      lagosGreeting: lagosNow.greeting,
      lagosDateLabel: lagosNow.dateLabel,
    };
  });

export type ProjectMutationResult =
  | { ok: true; project: ProjectRecord }
  | { ok: false; error: string; field?: ProjectValidationField };

export const createProjectFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: ProjectInput) => data)
  .handler(async ({ data, context }): Promise<ProjectMutationResult> => {
    const validated = validateProjectInput(data);
    if (!validated.ok) {
      return validated;
    }

    const db = getDb();
    const [inserted] = await db
      .insert(projects)
      .values({
        userId: context.user.id,
        name: validated.data.name,
        description: validated.data.description,
        status: validated.data.status,
        size: validated.data.size,
        category: validated.data.category,
        liveUrl: validated.data.liveUrl,
        repoUrl: validated.data.repoUrl,
        notes: validated.data.notes,
      })
      .returning();

    if (!inserted) {
      return { ok: false, error: "Could not save project." };
    }

    return {
      ok: true,
      project: serializeProject(inserted, 0),
    };
  });

export const updateProjectFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { id: string; input: ProjectInput }) => data)
  .handler(async ({ data, context }): Promise<ProjectMutationResult> => {
    if (!isValidUuid(data.id)) {
      return { ok: false, error: "Invalid project ID." };
    }

    const validated = validateProjectInput(data.input);
    if (!validated.ok) {
      return validated;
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
        updatedAt: new Date(),
      })
      .where(
        and(eq(projects.id, data.id), eq(projects.userId, context.user.id)),
      )
      .returning();

    if (!updated) {
      return { ok: false, error: "Project not found." };
    }

    const [countRow] = await db
      .select({ stackCount: count(stackEntries.id) })
      .from(stackEntries)
      .where(eq(stackEntries.projectId, updated.id));

    return {
      ok: true,
      project: serializeProject(updated, Number(countRow?.stackCount ?? 0)),
    };
  });

export const deleteProjectFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { id: string }) => data)
  .handler(
    async ({
      data,
      context,
    }): Promise<{ ok: true } | { ok: false; error: string }> => {
      if (!isValidUuid(data.id)) {
        return { ok: false, error: "Invalid project ID." };
      }

      const db = getDb();
      const deleted = await db
        .delete(projects)
        .where(
          and(eq(projects.id, data.id), eq(projects.userId, context.user.id)),
        )
        .returning({ id: projects.id });

      if (deleted.length === 0) {
        return { ok: false, error: "Project not found." };
      }

      return { ok: true };
    },
  );

export const updateProjectTechStackFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (data: { projectId: string; techStack: TechStackItem[] }) => data,
  )
  .handler(
    async ({
      data,
      context,
    }): Promise<
      { ok: true; techStack: TechStackItem[] } | { ok: false; error: string }
    > => {
      if (!isValidUuid(data.projectId)) {
        return { ok: false, error: "Invalid project ID." };
      }

      const validated = validateTechStack(data.techStack);
      if (!validated.ok) {
        return validated;
      }

      const db = getDb();
      const [updated] = await db
        .update(projects)
        .set({
          techStack: validated.data,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(projects.id, data.projectId),
            eq(projects.userId, context.user.id),
          ),
        )
        .returning({ techStack: projects.techStack });

      if (!updated) {
        return { ok: false, error: "Project not found." };
      }

      return {
        ok: true,
        techStack: coerceTechStackRows(updated.techStack),
      };
    },
  );
