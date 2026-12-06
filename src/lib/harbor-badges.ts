import type { DateUrgency, ImportantDateType } from "@/lib/dates.validation";
import type { ProjectSize, ProjectStatus } from "@/lib/projects.validation";
import type { ServiceKind } from "@/lib/stack.validation";

export interface BadgeTone {
  pillClass: string;
  dotColor: string;
  barColor?: string;
  tileBg?: string;
  tileText?: string;
}

export const PROJECT_STATUS_BADGE_MAP: Record<ProjectStatus, BadgeTone> = {
  live: {
    pillClass:
      "border-[#10B981]/40 bg-[#10B981]/14 text-[#065F46] dark:border-[#34D399]/35 dark:bg-[#10B981]/20 dark:text-[#6EE7B7]",
    dotColor: "#10B981",
    barColor: "#10B981",
    tileBg: "bg-[#10B981]",
    tileText: "text-white",
  },
  building: {
    pillClass:
      "border-[#F59E0B]/45 bg-[#F2B84B]/24 text-[#784A00] dark:border-[#FBBF24]/35 dark:bg-[#F59E0B]/20 dark:text-[#FCD34D]",
    dotColor: "#F59E0B",
    barColor: "#F2B84B",
    tileBg: "bg-[#F2B84B]",
    tileText: "text-[#4A3300]",
  },
  paused: {
    pillClass:
      "border-[#8B5CF6]/40 bg-[#8B5CF6]/12 text-[#5B21B6] dark:border-[#A78BFA]/35 dark:bg-[#8B5CF6]/20 dark:text-[#C4B5FD]",
    dotColor: "#8B5CF6",
    barColor: "#8B5CF6",
    tileBg: "bg-[#8B5CF6]",
    tileText: "text-white",
  },
  done: {
    pillClass:
      "border-[#0EA5E9]/40 bg-[#0EA5E9]/14 text-[#0369A1] dark:border-[#38BDF8]/35 dark:bg-[#0EA5E9]/20 dark:text-[#7DD3FC]",
    dotColor: "#0EA5E9",
    barColor: "#0EA5E9",
    tileBg: "bg-[#0EA5E9]",
    tileText: "text-white",
  },
  idea: {
    pillClass:
      "border-[#E8604C]/45 bg-[#E8604C]/12 text-[#B93824] dark:border-[#F0725E]/40 dark:bg-[#E8604C]/18 dark:text-[#FDA48D]",
    dotColor: "#E8604C",
    barColor: "rgba(232, 96, 76, 0.52)",
    tileBg: "border-2 border-[#E8604C] bg-[#FFF3DC] dark:bg-[#381F1C]",
    tileText: "text-[#B93824] dark:text-[#FDA48D]",
  },
};

export const PROJECT_SIZE_BADGE_MAP: Record<ProjectSize, BadgeTone> = {
  small: {
    pillClass:
      "border-[#14B8A6]/45 bg-[#14B8A6]/10 text-[#0F766E] dark:border-[#2DD4BF]/35 dark:bg-[#14B8A6]/16 dark:text-[#5EEAD4]",
    dotColor: "#14B8A6",
  },
  medium: {
    pillClass:
      "border-[#3B82F6]/45 bg-[#3B82F6]/10 text-[#1D4ED8] dark:border-[#60A5FA]/35 dark:bg-[#3B82F6]/18 dark:text-[#93C5FD]",
    dotColor: "#3B82F6",
  },
  big: {
    pillClass:
      "border-[#6366F1]/45 bg-[#6366F1]/12 text-[#4338CA] dark:border-[#818CF8]/35 dark:bg-[#6366F1]/20 dark:text-[#A5B4FC]",
    dotColor: "#6366F1",
  },
};

export const SERVICE_KIND_BADGE_MAP: Record<ServiceKind, BadgeTone> = {
  host: {
    pillClass:
      "border-[#E8604C]/40 bg-[#E8604C]/12 text-[#B53B28] dark:border-[#F0725E]/35 dark:bg-[#E8604C]/18 dark:text-[#FDA48D]",
    dotColor: "#E8604C",
  },
  database: {
    pillClass:
      "border-[#10B981]/40 bg-[#10B981]/12 text-[#065F46] dark:border-[#34D399]/35 dark:bg-[#10B981]/18 dark:text-[#6EE7B7]",
    dotColor: "#10B981",
  },
  auth: {
    pillClass:
      "border-[#6366F1]/40 bg-[#6366F1]/12 text-[#4338CA] dark:border-[#818CF8]/35 dark:bg-[#6366F1]/20 dark:text-[#A5B4FC]",
    dotColor: "#6366F1",
  },
  payments: {
    pillClass:
      "border-[#F59E0B]/45 bg-[#F59E0B]/16 text-[#92400E] dark:border-[#FBBF24]/35 dark:bg-[#F59E0B]/20 dark:text-[#FCD34D]",
    dotColor: "#F59E0B",
  },
  ai: {
    pillClass:
      "border-[#A855F7]/40 bg-[#A855F7]/12 text-[#6B21A8] dark:border-[#C084FC]/35 dark:bg-[#A855F7]/20 dark:text-[#D8B4FE]",
    dotColor: "#A855F7",
  },
  email: {
    pillClass:
      "border-[#0EA5E9]/40 bg-[#0EA5E9]/12 text-[#0369A1] dark:border-[#38BDF8]/35 dark:bg-[#0EA5E9]/18 dark:text-[#7DD3FC]",
    dotColor: "#0EA5E9",
  },
  monitoring: {
    pillClass:
      "border-[#14B8A6]/40 bg-[#14B8A6]/12 text-[#0F766E] dark:border-[#2DD4BF]/35 dark:bg-[#14B8A6]/18 dark:text-[#5EEAD4]",
    dotColor: "#14B8A6",
  },
  domain: {
    pillClass:
      "border-[#F43F5E]/40 bg-[#F43F5E]/12 text-[#BE123C] dark:border-[#FB7185]/35 dark:bg-[#F43F5E]/18 dark:text-[#FDA4AF]",
    dotColor: "#F43F5E",
  },
  other: {
    pillClass:
      "border-[#D97706]/35 bg-[#D97706]/12 text-[#92400E] dark:border-[#FBBF24]/30 dark:bg-[#D97706]/18 dark:text-[#FCD34D]",
    dotColor: "#D97706",
  },
};

export const DATE_TYPE_BADGE_MAP: Record<ImportantDateType, BadgeTone> = {
  domain_expiry: {
    pillClass:
      "border-[#F43F5E]/40 bg-[#F43F5E]/12 text-[#BE123C] dark:border-[#FB7185]/35 dark:bg-[#F43F5E]/18 dark:text-[#FDA4AF]",
    dotColor: "#F43F5E",
  },
  plan_review: {
    pillClass:
      "border-[#8B5CF6]/40 bg-[#8B5CF6]/12 text-[#5B21B6] dark:border-[#A78BFA]/35 dark:bg-[#8B5CF6]/18 dark:text-[#C4B5FD]",
    dotColor: "#8B5CF6",
  },
  other: {
    pillClass:
      "border-[#14B8A6]/40 bg-[#14B8A6]/12 text-[#0F766E] dark:border-[#2DD4BF]/35 dark:bg-[#14B8A6]/18 dark:text-[#5EEAD4]",
    dotColor: "#14B8A6",
  },
};

export const DATE_URGENCY_BADGE_MAP: Record<DateUrgency, string> = {
  overdue:
    "border-[#EF4444]/40 bg-[#EF4444]/14 text-[#B91C1C] dark:border-[#F87171]/40 dark:bg-[#EF4444]/20 dark:text-[#FCA5A5]",
  today:
    "border-[#E8604C]/45 bg-[#E8604C]/16 text-[#B53B28] dark:border-[#F0725E]/40 dark:bg-[#E8604C]/22 dark:text-[#FDA48D]",
  soon:
    "border-[#F59E0B]/45 bg-[#F59E0B]/16 text-[#92400E] dark:border-[#FBBF24]/35 dark:bg-[#F59E0B]/20 dark:text-[#FCD34D]",
  upcoming:
    "border-[#10B981]/35 bg-[#10B981]/12 text-[#065F46] dark:border-[#34D399]/30 dark:bg-[#10B981]/18 dark:text-[#6EE7B7]",
};

const PALETTE_SWATCHES = [
  "border-[#3B82F6]/35 bg-[#3B82F6]/10 text-[#1D4ED8] dark:border-[#60A5FA]/30 dark:bg-[#3B82F6]/16 dark:text-[#93C5FD]",
  "border-[#A855F7]/35 bg-[#A855F7]/10 text-[#6B21A8] dark:border-[#C084FC]/30 dark:bg-[#A855F7]/16 dark:text-[#D8B4FE]",
  "border-[#10B981]/35 bg-[#10B981]/10 text-[#065F46] dark:border-[#34D399]/30 dark:bg-[#10B981]/16 dark:text-[#6EE7B7]",
  "border-[#F59E0B]/40 bg-[#F59E0B]/14 text-[#92400E] dark:border-[#FBBF24]/30 dark:bg-[#F59E0B]/18 dark:text-[#FCD34D]",
  "border-[#0EA5E9]/35 bg-[#0EA5E9]/10 text-[#0369A1] dark:border-[#38BDF8]/30 dark:bg-[#0EA5E9]/16 dark:text-[#7DD3FC]",
  "border-[#14B8A6]/35 bg-[#14B8A6]/10 text-[#0F766E] dark:border-[#2DD4BF]/30 dark:bg-[#14B8A6]/16 dark:text-[#5EEAD4]",
  "border-[#F43F5E]/35 bg-[#F43F5E]/10 text-[#BE123C] dark:border-[#FB7185]/30 dark:bg-[#F43F5E]/16 dark:text-[#FDA4AF]",
  "border-[#6366F1]/35 bg-[#6366F1]/10 text-[#4338CA] dark:border-[#818CF8]/30 dark:bg-[#6366F1]/16 dark:text-[#A5B4FC]",
] as const;

const KNOWN_CATEGORY_SWATCH: Record<string, string> = {
  saas: PALETTE_SWATCHES[0],
  "web app": PALETTE_SWATCHES[4],
  "ai / agent": PALETTE_SWATCHES[1],
  fintech: PALETTE_SWATCHES[2],
  payments: PALETTE_SWATCHES[3],
  healthtech: PALETTE_SWATCHES[5],
  edtech: PALETTE_SWATCHES[7],
  game: PALETTE_SWATCHES[6],
  consumer: PALETTE_SWATCHES[6],
  "developer tool": PALETTE_SWATCHES[7],
  cli: PALETTE_SWATCHES[7],
  "api / backend": PALETTE_SWATCHES[3],
  "mobile app": PALETTE_SWATCHES[4],
  "e-commerce": PALETTE_SWATCHES[3],
  marketplace: PALETTE_SWATCHES[3],
  productivity: PALETTE_SWATCHES[5],
  utility: PALETTE_SWATCHES[2],
  "content / media": PALETTE_SWATCHES[1],
  content: PALETTE_SWATCHES[1],
  "creative tools": PALETTE_SWATCHES[1],
  "portfolio / site": PALETTE_SWATCHES[0],
  "open source": PALETTE_SWATCHES[2],
};

const KNOWN_TECH_CATEGORY_SWATCH: Record<string, string> = {
  frontend:
    "border-[#E8604C]/35 bg-[#E8604C]/12 text-[#B53B28] dark:border-[#F0725E]/30 dark:bg-[#E8604C]/18 dark:text-[#FDA48D]",
  backend: PALETTE_SWATCHES[3],
  database: PALETTE_SWATCHES[2],
  deployment: PALETTE_SWATCHES[4],
  auth: PALETTE_SWATCHES[7],
  ai: PALETTE_SWATCHES[1],
  styling: PALETTE_SWATCHES[5],
  mobile: PALETTE_SWATCHES[0],
  testing: PALETTE_SWATCHES[6],
  tooling: PALETTE_SWATCHES[5],
};

function hashSwatch(value: string): string {
  const normalized = value.trim().toLowerCase();
  let hash = 0;
  for (let i = 0; i < normalized.length; i += 1) {
    hash = (hash * 31 + normalized.charCodeAt(i)) >>> 0;
  }
  return PALETTE_SWATCHES[hash % PALETTE_SWATCHES.length]!;
}

export function getCategoryBadgeClasses(category: string): string {
  const key = category.trim().toLowerCase();
  return KNOWN_CATEGORY_SWATCH[key] ?? hashSwatch(key);
}

export function getTechCategoryChipClasses(category: string): string {
  const key = category.trim().toLowerCase();
  return KNOWN_TECH_CATEGORY_SWATCH[key] ?? hashSwatch(key);
}
