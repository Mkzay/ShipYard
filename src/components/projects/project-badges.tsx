import {
  PROJECT_SIZE_LABELS,
  PROJECT_STATUS_LABELS,
  type ProjectSize,
  type ProjectStatus,
} from "@/lib/projects.validation";

const STATUS_STYLES: Record<ProjectStatus, { pill: string; dot: string }> = {
  idea: {
    pill: "border-border bg-well text-ink-muted",
    dot: "bg-ink-muted/70",
  },
  building: {
    pill: "border-primary/30 bg-primary-soft text-primary",
    dot: "bg-primary",
  },
  live: {
    pill: "border-live/30 bg-live-soft text-live",
    dot: "bg-live",
  },
  paused: {
    pill: "border-citrus/30 bg-citrus-soft text-citrus-ink",
    dot: "bg-citrus",
  },
  done: {
    pill: "border-border-strong bg-surface text-ink",
    dot: "bg-ink",
  },
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const style = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${style.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      <span>{PROJECT_STATUS_LABELS[status]}</span>
    </span>
  );
}

export function ProjectSizeBadge({ size }: { size: ProjectSize }) {
  return (
    <span className="inline-flex items-center rounded-full border border-border bg-well px-2.5 py-0.5 text-[11px] font-medium text-ink-muted">
      {PROJECT_SIZE_LABELS[size]}
    </span>
  );
}
