import { normalizeServiceName } from "@/lib/normalize";
import type { ProjectSize, ProjectStatus } from "@/lib/projects.validation";
import { inspectFieldsForSecrets } from "@/lib/secret-guard";
import {
  SERVICE_KINDS,
  type PlanTier,
  type ServiceKind,
  type StackEntryState,
  type StackLayer,
} from "@/lib/stack.validation";

export interface ServiceInput {
  name: string;
  kind: ServiceKind;
  websiteUrl: string;
  notes: string;
}

export interface NormalizedServiceInput {
  name: string;
  normalizedName: string;
  kind: ServiceKind;
  websiteUrl: string | null;
  notes: string;
}

export interface ServiceSummaryRecord {
  id: string;
  name: string;
  kind: ServiceKind;
  websiteUrl: string | null;
  notes: string;
  projectCount: number;
  entryCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceDependentRecord {
  entryId: string;
  projectId: string;
  projectName: string;
  projectStatus: ProjectStatus;
  projectSize: ProjectSize;
  projectLiveUrl: string | null;
  layer: StackLayer;
  customLayerLabel: string | null;
  plan: PlanTier;
  state: StackEntryState;
  entryNotes: string;
}

export interface ServiceDetailRecord extends ServiceSummaryRecord {
  dependents: ServiceDependentRecord[];
}

export type ServiceValidationField = keyof ServiceInput;

export type ServiceValidationResult =
  | { ok: true; data: NormalizedServiceInput }
  | { ok: false; error: string; field?: ServiceValidationField };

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

export function validateServiceInput(raw: unknown): ServiceValidationResult {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Service details are required." };
  }

  const record = raw as Record<string, unknown>;
  const name = asTrimmedString(record.name);
  const rawKind =
    record.kind === undefined || record.kind === "" ? "other" : record.kind;
  const rawWebsiteUrl = asTrimmedString(record.websiteUrl);
  const notes = asTrimmedString(record.notes);

  if (!name) {
    return { ok: false, field: "name", error: "Service name is required." };
  }
  if (name.length > 80) {
    return {
      ok: false,
      field: "name",
      error: "Service name must be 80 characters or fewer.",
    };
  }

  if (
    typeof rawKind !== "string" ||
    !(SERVICE_KINDS as readonly string[]).includes(rawKind)
  ) {
    return { ok: false, field: "kind", error: "Select a valid service kind." };
  }

  if (notes.length > 2000) {
    return {
      ok: false,
      field: "notes",
      error: "Notes must be 2000 characters or fewer.",
    };
  }

  const secretCheck = inspectFieldsForSecrets<ServiceValidationField>({
    name,
    kind: String(rawKind),
    websiteUrl: rawWebsiteUrl,
    notes,
  });

  if (secretCheck.blocked) {
    return {
      ok: false,
      field: secretCheck.field,
      error: secretCheck.reason,
    };
  }

  const websiteParsed = parseHttpUrl(rawWebsiteUrl);
  if (!websiteParsed.ok) {
    return { ok: false, field: "websiteUrl", error: websiteParsed.error };
  }

  return {
    ok: true,
    data: {
      name,
      normalizedName: normalizeServiceName(name),
      kind: rawKind as ServiceKind,
      websiteUrl: websiteParsed.value,
      notes,
    },
  };
}

export type ServiceDeletionGuardResult =
  | { canDelete: true }
  | { canDelete: false; reason: string };

export function buildServiceDeletionGuard(
  serviceName: string,
  entryCount: number,
  projectCount: number,
): ServiceDeletionGuardResult {
  if (entryCount > 0) {
    const projectLabel = projectCount === 1 ? "project" : "projects";
    const entryLabel = entryCount === 1 ? "stack entry" : "stack entries";
    return {
      canDelete: false,
      reason: `Cannot delete "${serviceName}" while ${entryCount} ${entryLabel} across ${projectCount} ${projectLabel} depend on it. Remove or reassign those stack entries first.`,
    };
  }

  return { canDelete: true };
}
