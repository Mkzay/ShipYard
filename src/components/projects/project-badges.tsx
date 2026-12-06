import {
  PROJECT_SIZE_LABELS,
  PROJECT_STATUS_LABELS,
  type ProjectSize,
  type ProjectStatus,
} from "@/lib/projects.validation";

export const HARBOR_STATUS_META: Record<
  ProjectStatus,
  {
    pillClass: string;
    dotClass: string;
    barColor: string;
    tileBg: string;
    tileText: string;
  }
> = {
  live: {
    pillClass: "bg-[#6FA287] text-[#12301F] border-transparent",
    dotClass: "bg-[#6FA287]",
    barColor: "#6FA287",
    tileBg: "bg-[#6FA287]",
    tileText: "text-[#FFFDF8]",
  },
  building: {
    pillClass: "bg-[#F2B84B] text-[#4A3300] border-transparent",
    dotClass: "bg-[#F2B84B]",
    barColor: "#F2B84B",
    tileBg: "bg-[#F2B84B]",
    tileText: "text-[#4A3300]",
  },
  paused: {
    pillClass: "bg-well text-ink border-border",
    dotClass: "bg-[#B9B09E]",
    barColor: "#B9B09E",
    tileBg: "bg-[#B9B09E]",
    tileText: "text-[#1E2A38]",
  },
  done: {
    pillClass: "bg-[#7FB2D8] text-[#122A44] border-transparent",
    dotClass: "bg-[#7FB2D8]",
    barColor: "#7FB2D8",
    tileBg: "bg-[#7FB2D8]",
    tileText: "text-[#122A44]",
  },
  idea: {
    pillClass: "bg-[var(--card)] text-ink border-[var(--coral)]/45",
    dotClass: "border-2 border-[#E8604C] bg-transparent",
    barColor: "rgba(232, 96, 76, 0.45)",
    tileBg: "border-2 border-[#E8604C] bg-[#FFF3DC]",
    tileText: "text-[#B53B28]",
  },
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const meta = HARBOR_STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.03em] ${meta.pillClass}`}
    >
      <span
        className={`h-2 w-2 rounded-full ${status === "idea" ? "border-2 border-[#E8604C] bg-transparent" : status === "live" ? "bg-[#12301F]" : status === "building" ? "bg-[#4A3300]" : "bg-current opacity-75"}`}
        aria-hidden="true"
      />
      <span>{PROJECT_STATUS_LABELS[status]}</span>
    </span>
  );
}

export function ProjectSizeBadge({ size }: { size: ProjectSize }) {
  return (
    <span className="inline-flex items-center rounded-full border-[1.5px] border-[#3E7CB1] bg-transparent px-3 py-0.5 font-mono text-[11px] font-medium uppercase tracking-[0.03em] text-[#2A5C8C] dark:text-[#89BEF0]">
      {PROJECT_SIZE_LABELS[size]}
    </span>
  );
}
