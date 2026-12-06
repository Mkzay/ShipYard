import {
  IMPORTANT_DATE_TYPE_LABELS,
  type ImportantDateType,
} from "@/lib/dates.validation";
import {
  DATE_TYPE_BADGE_MAP,
  PROJECT_SIZE_BADGE_MAP,
  PROJECT_STATUS_BADGE_MAP,
  SERVICE_KIND_BADGE_MAP,
  getCategoryBadgeClasses,
} from "@/lib/harbor-badges";
import {
  PROJECT_SIZE_LABELS,
  PROJECT_STATUS_LABELS,
  type ProjectSize,
  type ProjectStatus,
} from "@/lib/projects.validation";
import { SERVICE_KIND_LABELS, type ServiceKind } from "@/lib/stack.validation";

export const HARBOR_STATUS_META = PROJECT_STATUS_BADGE_MAP;

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const meta = PROJECT_STATUS_BADGE_MAP[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-[0.03em] ${meta.pillClass}`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          status === "idea" ? "border-2 bg-transparent" : ""
        }`}
        style={
          status === "idea"
            ? { borderColor: meta.dotColor }
            : { backgroundColor: meta.dotColor }
        }
        aria-hidden="true"
      />
      <span>{PROJECT_STATUS_LABELS[status]}</span>
    </span>
  );
}

export function ProjectSizeBadge({ size }: { size: ProjectSize }) {
  const meta = PROJECT_SIZE_BADGE_MAP[size];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-[0.03em] ${meta.pillClass}`}
    >
      {PROJECT_SIZE_LABELS[size]}
    </span>
  );
}

export function ProjectCategoryBadge({ category }: { category: string }) {
  if (!category.trim()) return null;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getCategoryBadgeClasses(category)}`}
    >
      {category}
    </span>
  );
}

export function ServiceKindBadge({ kind }: { kind: ServiceKind }) {
  const meta = SERVICE_KIND_BADGE_MAP[kind];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${meta.pillClass}`}
    >
      <span
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: meta.dotColor }}
        aria-hidden="true"
      />
      <span>{SERVICE_KIND_LABELS[kind]}</span>
    </span>
  );
}

export function DateTypeBadge({ type }: { type: ImportantDateType }) {
  const meta = DATE_TYPE_BADGE_MAP[type];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${meta.pillClass}`}
    >
      <span
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: meta.dotColor }}
        aria-hidden="true"
      />
      <span>{IMPORTANT_DATE_TYPE_LABELS[type]}</span>
    </span>
  );
}
