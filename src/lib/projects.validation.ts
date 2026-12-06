import { inspectFieldsForSecrets } from "@/lib/secret-guard";
import type { TechStackItem } from "@/lib/tech-stack";

export const PROJECT_STATUSES = [
  "idea",
  "building",
  "live",
  "paused",
  "done",
] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const PROJECT_SIZES = ["small", "medium", "big"] as const;

export type ProjectSize = (typeof PROJECT_SIZES)[number];

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  idea: "Idea",
  building: "Building",
  live: "Live",
  paused: "Paused",
  done: "Done",
};

export const PROJECT_SIZE_LABELS: Record<ProjectSize, string> = {
  small: "Small",
  medium: "Medium",
  big: "Big",
};

export const DEFAULT_PROJECT_CATEGORIES = [
  "SaaS",
  "Web App",
  "Mobile App",
  "API / Backend",
  "Developer Tool",
  "CLI",
  "AI / Agent",
  "Browser Extension",
  "E-Commerce",
  "Marketplace",
  "FinTech",
  "HealthTech",
  "EdTech",
  "Productivity",
  "Utility",
  "Content / Media",
  "Portfolio / Site",
  "Open Source",
  "Internal Tool",
  "Game",
  "Hardware / IoT",
  "Automation / Bot",
] as const;

export interface ProjectInput {
  name: string;
  description: string;
  status: ProjectStatus;
  size: ProjectSize;
  category: string;
  liveUrl: string;
  repoUrl: string;
  notes: string;
}

export interface NormalizedProjectInput {
  name: string;
  description: string;
  status: ProjectStatus;
  size: ProjectSize;
  category: string;
  liveUrl: string | null;
  repoUrl: string | null;
  notes: string;
}

export interface ProjectRecord {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  size: ProjectSize;
  category: string;
  liveUrl: string | null;
  repoUrl: string | null;
  notes: string;
  techStack: TechStackItem[];
  stackCount: number;
  createdAt: string;
  updatedAt: string;
}

export type ProjectValidationField = keyof ProjectInput;

export type ProjectValidationResult =
  | { ok: true; data: NormalizedProjectInput }
  | { ok: false; error: string; field?: ProjectValidationField };

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_REGEX.test(value.trim());
}

function asTrimmedString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function parseHttpUrl(
  rawUrl: string,
): { ok: true; value: string | null } | { ok: false; error: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { ok: true, value: null };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      ok: false,
      error: "Enter a valid URL starting with https:// or http://.",
    };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return {
      ok: false,
      error: "Enter a valid URL starting with https:// or http://.",
    };
  }

  return { ok: true, value: parsed.toString() };
}

export function validateProjectInput(raw: unknown): ProjectValidationResult {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Project details are required." };
  }

  const record = raw as Record<string, unknown>;
  const name = asTrimmedString(record.name);
  const description = asTrimmedString(record.description);
  const category = asTrimmedString(record.category);
  const notes = asTrimmedString(record.notes);

  const rawStatus =
    record.status === undefined || record.status === ""
      ? "idea"
      : record.status;
  const rawSize =
    record.size === undefined || record.size === "" ? "medium" : record.size;

  if (!name) {
    return { ok: false, field: "name", error: "Project name is required." };
  }
  if (name.length > 120) {
    return {
      ok: false,
      field: "name",
      error: "Project name must be 120 characters or fewer.",
    };
  }

  if (description.length > 300) {
    return {
      ok: false,
      field: "description",
      error: "One-line description must be 300 characters or fewer.",
    };
  }

  if (
    typeof rawStatus !== "string" ||
    !(PROJECT_STATUSES as readonly string[]).includes(rawStatus)
  ) {
    return {
      ok: false,
      field: "status",
      error: "Select a valid project status.",
    };
  }

  if (
    typeof rawSize !== "string" ||
    !(PROJECT_SIZES as readonly string[]).includes(rawSize)
  ) {
    return {
      ok: false,
      field: "size",
      error: "Select a valid project size.",
    };
  }

  if (category.length > 80) {
    return {
      ok: false,
      field: "category",
      error: "Category must be 80 characters or fewer.",
    };
  }

  if (notes.length > 5000) {
    return {
      ok: false,
      field: "notes",
      error: "Notes must be 5000 characters or fewer.",
    };
  }

  const rawLiveUrl = asTrimmedString(record.liveUrl);
  const rawRepoUrl = asTrimmedString(record.repoUrl);

  const secretCheck = inspectFieldsForSecrets<ProjectValidationField>({
    name,
    description,
    status: String(rawStatus),
    size: String(rawSize),
    category,
    liveUrl: rawLiveUrl,
    repoUrl: rawRepoUrl,
    notes,
  });

  if (secretCheck.blocked) {
    return {
      ok: false,
      field: secretCheck.field,
      error: secretCheck.reason,
    };
  }

  const liveUrlParsed = parseHttpUrl(rawLiveUrl);
  if (!liveUrlParsed.ok) {
    return { ok: false, field: "liveUrl", error: liveUrlParsed.error };
  }

  const repoUrlParsed = parseHttpUrl(rawRepoUrl);
  if (!repoUrlParsed.ok) {
    return { ok: false, field: "repoUrl", error: repoUrlParsed.error };
  }

  return {
    ok: true,
    data: {
      name,
      description,
      status: rawStatus as ProjectStatus,
      size: rawSize as ProjectSize,
      category,
      liveUrl: liveUrlParsed.value,
      repoUrl: repoUrlParsed.value,
      notes,
    },
  };
}
