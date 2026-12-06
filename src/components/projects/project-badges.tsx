import {
  PROJECT_SIZE_LABELS,
  PROJECT_STATUS_LABELS,
  type ProjectSize,
  type ProjectStatus,
} from "@/lib/projects.validation";

const STATUS_STYLES: Record<ProjectStatus, string> = {
  idea: "border-border bg-surface-muted text-ink-muted",
  building: "border-warning/30 bg-warning-soft text-warning",
  live: "border-forest/25 bg-forest-soft text-forest",
  paused: "border-border-strong bg-paper text-ink-muted",
  done: "border-ink/20 bg-ink/5 text-ink",
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${STATUS_STYLES[status]}`}
    >
      {PROJECT_STATUS_LABELS[status]}
    </span>
  );
}

export function ProjectSizeBadge({ size }: { size: ProjectSize }) {
  return (
    <span className="inline-flex items-center rounded-full border border-border bg-paper px-2 py-0.5 text-[11px] text-ink-muted">
      {PROJECT_SIZE_LABELS[size]}
    </span>
  );
}
