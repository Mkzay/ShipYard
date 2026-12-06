import type { ProjectStatus } from "@/lib/projects.validation";
import type { ServiceKind } from "@/lib/stack.validation";
import type { ImportantDateType } from "@/lib/dates.validation";
import { getTechStackCategoryLabel, type TechStackItem } from "@/lib/tech-stack";

export interface SearchProjectItem {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  category: string;
  techStack?: TechStackItem[];
}

export interface SearchServiceItem {
  id: string;
  name: string;
  kind: ServiceKind;
  notes: string;
  projectCount: number;
}

export interface SearchDateItem {
  id: string;
  date: string;
  type: ImportantDateType;
  note: string;
  projectName: string | null;
  serviceName: string | null;
}

export interface WorkspaceSearchIndex {
  projects: SearchProjectItem[];
  services: SearchServiceItem[];
  dates: SearchDateItem[];
  todayLagos: string;
}

export type SearchResultItem =
  | { kind: "project"; item: SearchProjectItem }
  | { kind: "service"; item: SearchServiceItem }
  | { kind: "date"; item: SearchDateItem }
  | {
      kind: "action";
      id: string;
      label: string;
      hint: string;
      to: "/dashboard" | "/projects" | "/services" | "/dates" | "/data" | "/agent" | "/settings";
      search?: { new?: true; tab?: "profile" | "appearance" | "data" };
    };

export interface FilteredSearchSections {
  projects: SearchProjectItem[];
  services: SearchServiceItem[];
  dates: SearchDateItem[];
}

function rankByNamePrefix<T extends { name: string }>(
  items: T[],
  needle: string,
): T[] {
  return [...items].sort((a, b) => {
    const aStarts = a.name.toLowerCase().startsWith(needle) ? 0 : 1;
    const bStarts = b.name.toLowerCase().startsWith(needle) ? 0 : 1;
    if (aStarts !== bStarts) {
      return aStarts - bStarts;
    }
    return a.name.localeCompare(b.name);
  });
}

export function filterSearchIndex(
  index: WorkspaceSearchIndex,
  rawQuery: string,
): FilteredSearchSections {
  const needle = rawQuery.trim().toLowerCase();

  if (!needle) {
    return {
      projects: index.projects.slice(0, 4),
      services: index.services.slice(0, 4),
      dates: index.dates.slice(0, 3),
    };
  }

  const matchedProjects = rankByNamePrefix(
    index.projects.filter(
      (p) =>
        p.name.toLowerCase().includes(needle) ||
        p.category.toLowerCase().includes(needle) ||
        p.description.toLowerCase().includes(needle) ||
        p.status.toLowerCase().includes(needle) ||
        (p.techStack ?? []).some(
          (t) =>
            t.name.toLowerCase().includes(needle) ||
            t.category.toLowerCase().includes(needle) ||
            getTechStackCategoryLabel(t.category).toLowerCase().includes(needle),
        ),
    ),
    needle,
  ).slice(0, 6);

  const matchedServices = rankByNamePrefix(
    index.services.filter(
      (s) =>
        s.name.toLowerCase().includes(needle) ||
        s.kind.toLowerCase().includes(needle) ||
        s.notes.toLowerCase().includes(needle),
    ),
    needle,
  ).slice(0, 6);

  const matchedDates = index.dates
    .filter(
      (d) =>
        d.note.toLowerCase().includes(needle) ||
        d.date.toLowerCase().includes(needle) ||
        d.type.toLowerCase().includes(needle) ||
        (d.projectName?.toLowerCase().includes(needle) ?? false) ||
        (d.serviceName?.toLowerCase().includes(needle) ?? false),
    )
    .slice(0, 6);

  return {
    projects: matchedProjects,
    services: matchedServices,
    dates: matchedDates,
  };
}
