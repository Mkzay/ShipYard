import { normalizeServiceName } from "@/lib/normalize";
import { isValidUuid } from "@/lib/projects.validation";
import { inspectFieldsForSecrets } from "@/lib/secret-guard";

export const STACK_LAYERS = [
  "frontend_framework",
  "frontend_host",
  "backend_host",
  "database",
  "auth",
  "payments",
  "ai_provider",
  "email",
  "error_tracking",
  "uptime_monitor",
  "domain_dns",
  "analytics",
  "other",
] as const;

export type StackLayer = (typeof STACK_LAYERS)[number];

export const STACK_LAYER_LABELS: Record<StackLayer, string> = {
  frontend_framework: "Frontend framework",
  frontend_host: "Frontend host",
  backend_host: "Backend host",
  database: "Database",
  auth: "Auth",
  payments: "Payments",
  ai_provider: "AI provider",
  email: "Email",
  error_tracking: "Error tracking",
  uptime_monitor: "Uptime monitor",
  domain_dns: "Domain & DNS",
  analytics: "Analytics",
  other: "Other",
};

export const SERVICE_KINDS = [
  "host",
  "database",
  "auth",
  "payments",
  "ai",
  "email",
  "monitoring",
  "domain",
  "other",
] as const;

export type ServiceKind = (typeof SERVICE_KINDS)[number];

export const SERVICE_KIND_LABELS: Record<ServiceKind, string> = {
  host: "Host",
  database: "Database",
  auth: "Auth",
  payments: "Payments",
  ai: "AI",
  email: "Email",
  monitoring: "Monitoring",
  domain: "Domain",
  other: "Other",
};

export const PLAN_TIERS = ["free", "paid", "unknown"] as const;

export type PlanTier = (typeof PLAN_TIERS)[number];

export const PLAN_TIER_LABELS: Record<PlanTier, string> = {
  free: "Free",
  paid: "Paid",
  unknown: "Unknown",
};

export const STACK_ENTRY_STATES = ["planned", "actual"] as const;

export type StackEntryState = (typeof STACK_ENTRY_STATES)[number];

export const STACK_ENTRY_STATE_LABELS: Record<StackEntryState, string> = {
  planned: "Planned",
  actual: "Actual",
};

export function inferServiceKindFromLayer(layer: StackLayer): ServiceKind {
  switch (layer) {
    case "frontend_host":
    case "backend_host":
      return "host";
    case "database":
      return "database";
    case "auth":
      return "auth";
    case "payments":
      return "payments";
    case "ai_provider":
      return "ai";
    case "email":
      return "email";
    case "error_tracking":
    case "uptime_monitor":
    case "analytics":
      return "monitoring";
    case "domain_dns":
      return "domain";
    case "frontend_framework":
    case "other":
      return "other";
  }
}

export interface ServiceOption {
  id: string;
  name: string;
  kind: ServiceKind;
}

export interface StackEntryRecord {
  id: string;
  projectId: string;
  serviceId: string;
  serviceName: string;
  serviceKind: ServiceKind;
  layer: StackLayer;
  customLayerLabel: string | null;
  plan: PlanTier;
  state: StackEntryState;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface StackEntryInput {
  projectId: string;
  layer: StackLayer;
  customLayerLabel: string;
  serviceName: string;
  serviceId?: string;
  serviceKind?: ServiceKind;
  plan: PlanTier;
  state: StackEntryState;
  notes: string;
}

export interface NormalizedStackEntryInput {
  projectId: string;
  layer: StackLayer;
  customLayerLabel: string | null;
  serviceName: string;
  serviceId: string | null;
  serviceKind: ServiceKind;
  plan: PlanTier;
  state: StackEntryState;
  notes: string;
}

export type StackEntryValidationField = keyof StackEntryInput;

export type StackEntryValidationResult =
  | { ok: true; data: NormalizedStackEntryInput }
  | { ok: false; error: string; field?: StackEntryValidationField };

function asTrimmedString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function getStackLayerDisplayLabel(
  layer: StackLayer,
  customLayerLabel: string | null,
): string {
  if (layer === "other" && customLayerLabel?.trim()) {
    return customLayerLabel.trim();
  }
  return STACK_LAYER_LABELS[layer];
}

export function validateStackEntryInput(
  raw: unknown,
): StackEntryValidationResult {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Stack entry details are required." };
  }

  const record = raw as Record<string, unknown>;
  const projectId = asTrimmedString(record.projectId);
  if (!isValidUuid(projectId)) {
    return { ok: false, field: "projectId", error: "Invalid project ID." };
  }

  const rawLayer = record.layer;
  if (
    typeof rawLayer !== "string" ||
    !(STACK_LAYERS as readonly string[]).includes(rawLayer)
  ) {
    return { ok: false, field: "layer", error: "Select a valid stack layer." };
  }
  const layer = rawLayer as StackLayer;

  const rawCustomLabel = asTrimmedString(record.customLayerLabel);
  let customLayerLabel: string | null = null;
  if (layer === "other") {
    if (!rawCustomLabel) {
      return {
        ok: false,
        field: "customLayerLabel",
        error: "Enter a label when layer is set to Other.",
      };
    }
    if (rawCustomLabel.length > 60) {
      return {
        ok: false,
        field: "customLayerLabel",
        error: "Custom layer label must be 60 characters or fewer.",
      };
    }
    customLayerLabel = rawCustomLabel;
  }

  const serviceName = asTrimmedString(record.serviceName);
  if (!serviceName) {
    return {
      ok: false,
      field: "serviceName",
      error: "Service name is required.",
    };
  }
  if (serviceName.length > 80) {
    return {
      ok: false,
      field: "serviceName",
      error: "Service name must be 80 characters or fewer.",
    };
  }

  const rawServiceId = asTrimmedString(record.serviceId);
  let serviceId: string | null = null;
  if (rawServiceId) {
    if (!isValidUuid(rawServiceId)) {
      return {
        ok: false,
        field: "serviceId",
        error: "Invalid service selection.",
      };
    }
    serviceId = rawServiceId;
  }

  const rawServiceKind = record.serviceKind;
  let serviceKind: ServiceKind;
  if (rawServiceKind === undefined || rawServiceKind === "") {
    serviceKind = inferServiceKindFromLayer(layer);
  } else if (
    typeof rawServiceKind === "string" &&
    (SERVICE_KINDS as readonly string[]).includes(rawServiceKind)
  ) {
    serviceKind = rawServiceKind as ServiceKind;
  } else {
    return {
      ok: false,
      field: "serviceKind",
      error: "Select a valid service kind.",
    };
  }

  const rawPlan =
    record.plan === undefined || record.plan === "" ? "unknown" : record.plan;
  if (
    typeof rawPlan !== "string" ||
    !(PLAN_TIERS as readonly string[]).includes(rawPlan)
  ) {
    return { ok: false, field: "plan", error: "Select a valid plan tier." };
  }

  const rawState =
    record.state === undefined || record.state === "" ? "actual" : record.state;
  if (
    typeof rawState !== "string" ||
    !(STACK_ENTRY_STATES as readonly string[]).includes(rawState)
  ) {
    return { ok: false, field: "state", error: "Select a valid entry state." };
  }

  const notes = asTrimmedString(record.notes);
  if (notes.length > 1000) {
    return {
      ok: false,
      field: "notes",
      error: "Notes must be 1000 characters or fewer.",
    };
  }

  const secretCheck = inspectFieldsForSecrets({
    serviceName,
    customLayerLabel: customLayerLabel ?? "",
    notes,
  });

  if (secretCheck.blocked) {
    return {
      ok: false,
      field: secretCheck.field,
      error: secretCheck.reason,
    };
  }

  return {
    ok: true,
    data: {
      projectId,
      layer,
      customLayerLabel,
      serviceName,
      serviceId,
      serviceKind,
      plan: rawPlan as PlanTier,
      state: rawState as StackEntryState,
      notes,
    },
  };
}

export type LayerDiffStatus =
  | "matched"
  | "drifted"
  | "planned_only"
  | "unplanned";

export interface StackDiffRow {
  key: string;
  layer: StackLayer;
  layerLabel: string;
  customLayerLabel: string | null;
  status: LayerDiffStatus;
  planned: StackEntryRecord[];
  actual: StackEntryRecord[];
}

export interface StackDiffSummary {
  rows: StackDiffRow[];
  counts: {
    matched: number;
    drifted: number;
    plannedOnly: number;
    unplanned: number;
  };
}

function normalizedServiceSet(items: StackEntryRecord[]): string[] {
  return Array.from(
    new Set(items.map((item) => normalizeServiceName(item.serviceName))),
  ).sort();
}

export function buildPlannedVsActualDiff(
  entries: StackEntryRecord[],
): StackDiffSummary {
  const groups = new Map<
    string,
    {
      layer: StackLayer;
      customLayerLabel: string | null;
      layerLabel: string;
      planned: StackEntryRecord[];
      actual: StackEntryRecord[];
    }
  >();

  for (const entry of entries) {
    const customNorm = (entry.customLayerLabel ?? "").trim().toLowerCase();
    const key =
      entry.layer === "other" ? `other:${customNorm}` : entry.layer;

    let group = groups.get(key);
    if (!group) {
      group = {
        layer: entry.layer,
        customLayerLabel: entry.customLayerLabel,
        layerLabel: getStackLayerDisplayLabel(
          entry.layer,
          entry.customLayerLabel,
        ),
        planned: [],
        actual: [],
      };
      groups.set(key, group);
    }

    if (entry.state === "planned") {
      group.planned.push(entry);
    } else {
      group.actual.push(entry);
    }
  }

  const layerOrder = new Map<StackLayer, number>(
    STACK_LAYERS.map((l, idx) => [l, idx]),
  );

  const counts = {
    matched: 0,
    drifted: 0,
    plannedOnly: 0,
    unplanned: 0,
  };

  const rows: StackDiffRow[] = Array.from(groups.entries())
    .map(([key, group]) => {
      let status: LayerDiffStatus;
      if (group.planned.length > 0 && group.actual.length > 0) {
        const plannedSet = normalizedServiceSet(group.planned);
        const actualSet = normalizedServiceSet(group.actual);
        const same =
          plannedSet.length === actualSet.length &&
          plannedSet.every((name, idx) => name === actualSet[idx]);
        status = same ? "matched" : "drifted";
        if (same) counts.matched += 1;
        else counts.drifted += 1;
      } else if (group.planned.length > 0) {
        status = "planned_only";
        counts.plannedOnly += 1;
      } else {
        status = "unplanned";
        counts.unplanned += 1;
      }

      return {
        key,
        layer: group.layer,
        layerLabel: group.layerLabel,
        customLayerLabel: group.customLayerLabel,
        status,
        planned: group.planned,
        actual: group.actual,
      };
    })
    .sort((a, b) => {
      const orderA = layerOrder.get(a.layer) ?? 999;
      const orderB = layerOrder.get(b.layer) ?? 999;
      if (orderA !== orderB) return orderA - orderB;
      return a.layerLabel.localeCompare(b.layerLabel);
    });

  return { rows, counts };
}
