import { createServerFn } from "@tanstack/react-start";
import { asc, countDistinct, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { importantDates, projects, services, stackEntries } from "@/db/schema";
import { authMiddleware } from "@/lib/auth.functions";
import { getTodayInLagos } from "@/lib/dates.validation";
import { coerceTechStackRows } from "@/lib/tech-stack";
import type { WorkspaceSearchIndex } from "@/lib/search";

export const getWorkspaceSearchIndexFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<WorkspaceSearchIndex> => {
    const db = getDb();

    const [projectRows, serviceRows, dateRows] = await Promise.all([
      db
        .select({
          id: projects.id,
          name: projects.name,
          description: projects.description,
          status: projects.status,
          category: projects.category,
          techStack: projects.techStack,
        })
        .from(projects)
        .where(eq(projects.userId, context.user.id))
        .orderBy(desc(projects.updatedAt)),
      db
        .select({
          id: services.id,
          name: services.name,
          kind: services.kind,
          notes: services.notes,
          projectCount: countDistinct(stackEntries.projectId),
        })
        .from(services)
        .leftJoin(stackEntries, eq(stackEntries.serviceId, services.id))
        .where(eq(services.userId, context.user.id))
        .groupBy(services.id)
        .orderBy(desc(countDistinct(stackEntries.projectId)), asc(services.name)),
      db
        .select({
          id: importantDates.id,
          date: importantDates.date,
          type: importantDates.type,
          note: importantDates.note,
          projectName: projects.name,
          serviceName: services.name,
        })
        .from(importantDates)
        .leftJoin(projects, eq(importantDates.projectId, projects.id))
        .leftJoin(services, eq(importantDates.serviceId, services.id))
        .where(eq(importantDates.userId, context.user.id))
        .orderBy(asc(importantDates.date), asc(importantDates.createdAt)),
    ]);

    return {
      projects: projectRows.map((p) => ({
        id: p.id,
        name: p.name,
        description: p.description,
        status: p.status,
        category: p.category,
        techStack: coerceTechStackRows(p.techStack),
      })),
      services: serviceRows.map((s) => ({
        id: s.id,
        name: s.name,
        kind: s.kind,
        notes: s.notes,
        projectCount: Number(s.projectCount),
      })),
      dates: dateRows.map((d) => ({
        id: d.id,
        date: d.date,
        type: d.type,
        note: d.note,
        projectName: d.projectName ?? null,
        serviceName: d.serviceName ?? null,
      })),
      todayLagos: getTodayInLagos(),
    };
  });
