import { normalizeServiceName } from "@/lib/normalize";
import {
  validateProjectInput,
  type NormalizedProjectInput,
  type ProjectSize,
  type ProjectStatus,
} from "@/lib/projects.validation";
import { inspectFieldsForSecrets } from "@/lib/secret-guard";
import {
  PLAN_TIERS,
  SERVICE_KINDS,
  STACK_ENTRY_STATES,
  STACK_LAYERS,
  STACK_LAYER_LABELS,
  inferServiceKindFromLayer,
  type PlanTier,
  type ServiceKind,
  type StackEntryState,
  type StackLayer,
} from "@/lib/stack.validation";

export function normalizeNameKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * Strip trailing Notion relation URLs appended during CSV export, e.g.:
 * "Neon (https://www.notion.so/Neon-123456)" -> "Neon"
 */
export function cleanNotionCellValue(raw: string): string {
  return raw
    .trim()
    .replace(
      /\s*\(https?:\/\/(?:www\.)?(?:notion\.so|app\.notion\.com)\/[^)]*\)\s*$/i,
      "",
    )
    .trim();
}

export function parseCsv(text: string): string[][] {
  const input = text.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i]!;

    if (inQuotes) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\r") {
      if (input[i + 1] === "\n") {
        i += 1;
      }
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (ch === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows.filter((r) => r.some((c) => c.trim().length > 0));
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const normalized = value === null || value === undefined ? "" : String(value);
  if (
    normalized.includes(",") ||
    normalized.includes('"') ||
    normalized.includes("\n") ||
    normalized.includes("\r")
  ) {
    return `"${normalized.replace(/"/g, '""')}"`;
  }
  return normalized;
}

export function serializeCsv(
  headers: string[],
  rows: Array<Array<string | number | null | undefined>>,
): string {
  const lines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ];
  return lines.join("\r\n");
}

export function mapNotionStatus(raw: string): ProjectStatus {
  const norm = raw.trim().toLowerCase();
  if (norm === "live" || norm === "shipped" || norm === "launched") {
    return "live";
  }
  if (norm === "active" || norm === "building" || norm === "in progress") {
    return "building";
  }
  if (norm === "parked" || norm === "paused" || norm === "on hold") {
    return "paused";
  }
  if (norm === "done" || norm === "completed") {
    return "done";
  }
  return "idea";
}

export function mapNotionSize(raw: string): ProjectSize {
  const norm = raw.trim().toLowerCase();
  if (norm === "small" || norm === "s") {
    return "small";
  }
  if (norm === "big" || norm === "large" || norm === "l") {
    return "big";
  }
  return "medium";
}

const LAYER_ALIAS_MAP: Record<string, StackLayer> = {
  "frontend framework": "frontend_framework",
  frontend_framework: "frontend_framework",
  "frontend host": "frontend_host",
  frontend_host: "frontend_host",
  frontend: "frontend_host",
  "backend host": "backend_host",
  backend_host: "backend_host",
  backend: "backend_host",
  database: "database",
  db: "database",
  auth: "auth",
  payments: "payments",
  payment: "payments",
  "ai provider": "ai_provider",
  ai_provider: "ai_provider",
  ai: "ai_provider",
  email: "email",
  "error tracking": "error_tracking",
  error_tracking: "error_tracking",
  errors: "error_tracking",
  "uptime monitor": "uptime_monitor",
  uptime_monitor: "uptime_monitor",
  uptime: "uptime_monitor",
  "domain and dns": "domain_dns",
  "domain & dns": "domain_dns",
  domain_dns: "domain_dns",
  domain: "domain_dns",
  dns: "domain_dns",
  analytics: "analytics",
};

export function mapFuzzyLayer(raw: string): {
  layer: StackLayer;
  customLayerLabel: string;
} {
  const cleaned = cleanNotionCellValue(raw);
  const norm = cleaned.toLowerCase().replace(/\s+/g, " ");

  if (!norm || norm === "other") {
    return { layer: "other", customLayerLabel: "" };
  }

  if ((STACK_LAYERS as readonly string[]).includes(norm)) {
    return { layer: norm as StackLayer, customLayerLabel: "" };
  }

  for (const [layerKey, label] of Object.entries(STACK_LAYER_LABELS)) {
    if (label.toLowerCase() === norm) {
      return { layer: layerKey as StackLayer, customLayerLabel: "" };
    }
  }

  const aliased = LAYER_ALIAS_MAP[norm];
  if (aliased) {
    return { layer: aliased, customLayerLabel: "" };
  }

  return { layer: "other", customLayerLabel: cleaned.slice(0, 60) };
}

function mapPlanTier(raw: string): PlanTier {
  const norm = raw.trim().toLowerCase();
  if ((PLAN_TIERS as readonly string[]).includes(norm)) {
    return norm as PlanTier;
  }
  if (norm.includes("free") || norm === "hobby") return "free";
  if (norm.includes("paid") || norm === "pro") return "paid";
  return "unknown";
}

function mapStackState(raw: string): StackEntryState {
  const norm = raw.trim().toLowerCase();
  if ((STACK_ENTRY_STATES as readonly string[]).includes(norm)) {
    return norm as StackEntryState;
  }
  if (norm === "planned" || norm === "plan" || norm === "idea") {
    return "planned";
  }
  return "actual";
}

function mapServiceKind(raw: string, layer: StackLayer): ServiceKind {
  const norm = raw.trim().toLowerCase();
  if ((SERVICE_KINDS as readonly string[]).includes(norm)) {
    return norm as ServiceKind;
  }
  return inferServiceKindFromLayer(layer);
}

function buildHeaderIndex(headerRow: string[]): Map<string, number> {
  const map = new Map<string, number>();
  headerRow.forEach((cell, idx) => {
    const key = cell.trim().toLowerCase().replace(/\s+/g, " ");
    if (key && !map.has(key)) {
      map.set(key, idx);
    }
  });
  return map;
}

function getCell(
  row: string[],
  headers: Map<string, number>,
  aliases: string[],
): string {
  for (const alias of aliases) {
    const idx = headers.get(alias);
    if (idx !== undefined) {
      return row[idx] ?? "";
    }
  }
  return "";
}

export function parseProjectsCsv(csvText: string): {
  valid: NormalizedProjectInput[];
  errors: Array<{ rowNumber: number; name: string; error: string }>;
  detectedHeaders: string[];
} {
  const table = parseCsv(csvText);
  if (table.length === 0) {
    return {
      valid: [],
      errors: [],
      detectedHeaders: [],
    };
  }

  const detectedHeaders = table[0]!.map((h) => h.trim()).filter(Boolean);
  if (table.length < 2) {
    return {
      valid: [],
      errors: [
        {
          rowNumber: 1,
          name: "",
          error: "CSV must include a header row and at least one project row.",
        },
      ],
      detectedHeaders,
    };
  }

  const headers = buildHeaderIndex(table[0]!);
  const valid: NormalizedProjectInput[] = [];
  const errors: Array<{ rowNumber: number; name: string; error: string }> = [];

  for (let i = 1; i < table.length; i += 1) {
    const row = table[i]!;
    const rowNumber = i + 1;

    const rawName = cleanNotionCellValue(
      getCell(row, headers, ["name", "project", "project name", "title"]),
    );
    const rawDescription = cleanNotionCellValue(
      getCell(row, headers, ["description", "one-line description", "summary"]),
    );
    const rawStatus = cleanNotionCellValue(
      getCell(row, headers, ["status"]),
    );
    const rawSize = cleanNotionCellValue(getCell(row, headers, ["size"]));
    const rawCategory = cleanNotionCellValue(
      getCell(row, headers, ["category", "type"]),
    );
    const rawLiveUrl = cleanNotionCellValue(
      getCell(row, headers, ["live url", "live_url", "url", "website"]),
    );
    const rawRepoUrl = cleanNotionCellValue(
      getCell(row, headers, ["repo url", "repo_url", "repository", "github"]),
    );
    const rawNotes = getCell(row, headers, ["notes", "note"]).trim();

    const extraNotes: string[] = [];
    const order = cleanNotionCellValue(getCell(row, headers, ["order"]));
    const timebox = cleanNotionCellValue(getCell(row, headers, ["timebox"]));
    const nextStep = cleanNotionCellValue(getCell(row, headers, ["next step"]));
    const doneCriteria = cleanNotionCellValue(
      getCell(row, headers, ["done criteria"]),
    );
    const shipBy = cleanNotionCellValue(getCell(row, headers, ["ship by"]));

    if (order) extraNotes.push(`Order: ${order}`);
    if (timebox) extraNotes.push(`Timebox: ${timebox}`);
    if (shipBy) extraNotes.push(`Ship by: ${shipBy}`);
    if (nextStep) extraNotes.push(`Next step: ${nextStep}`);
    if (doneCriteria) extraNotes.push(`Done criteria: ${doneCriteria}`);

    const combinedNotes = [rawNotes, ...extraNotes].filter(Boolean).join("\n");

    const validated = validateProjectInput({
      name: rawName,
      description: rawDescription,
      status: mapNotionStatus(rawStatus),
      size: mapNotionSize(rawSize),
      category: rawCategory,
      liveUrl: rawLiveUrl,
      repoUrl: rawRepoUrl,
      notes: combinedNotes,
    });

    if (!validated.ok) {
      errors.push({
        rowNumber,
        name: rawName || `Row ${rowNumber}`,
        error: validated.error,
      });
      continue;
    }

    valid.push(validated.data);
  }

  return { valid, errors, detectedHeaders };
}

export interface ParsedStackImportRow {
  projectName: string;
  normalizedProjectName: string;
  serviceName: string;
  normalizedServiceName: string;
  serviceKind: ServiceKind;
  layer: StackLayer;
  customLayerLabel: string | null;
  plan: PlanTier;
  state: StackEntryState;
  notes: string;
}

export function parseStackCsv(csvText: string): {
  valid: ParsedStackImportRow[];
  errors: Array<{ rowNumber: number; label: string; error: string }>;
  detectedHeaders: string[];
} {
  const table = parseCsv(csvText);
  if (table.length === 0) {
    return {
      valid: [],
      errors: [],
      detectedHeaders: [],
    };
  }

  const detectedHeaders = table[0]!.map((h) => h.trim()).filter(Boolean);
  if (table.length < 2) {
    return {
      valid: [],
      errors: [
        {
          rowNumber: 1,
          label: "",
          error: "CSV must include a header row and at least one stack row.",
        },
      ],
      detectedHeaders,
    };
  }

  const headers = buildHeaderIndex(table[0]!);
  const valid: ParsedStackImportRow[] = [];
  const errors: Array<{ rowNumber: number; label: string; error: string }> = [];

  for (let i = 1; i < table.length; i += 1) {
    const row = table[i]!;
    const rowNumber = i + 1;

    const projectName = cleanNotionCellValue(
      getCell(row, headers, ["project", "project name", "project board"]),
    );
    const serviceName = cleanNotionCellValue(
      getCell(row, headers, ["service", "service name", "tool", "provider"]),
    );
    const rawLayer = getCell(row, headers, ["layer"]);
    const rawCustomLayer = cleanNotionCellValue(
      getCell(row, headers, ["custom layer", "custom_layer", "custom layer label"]),
    );
    const rawKind = cleanNotionCellValue(getCell(row, headers, ["kind"]));
    const rawPlan = cleanNotionCellValue(
      getCell(row, headers, ["plan", "tier", "plan or tier"]),
    );
    const rawState = cleanNotionCellValue(
      getCell(row, headers, ["state", "status"]),
    );
    const notes = getCell(row, headers, ["notes", "note"]).trim();

    if (!projectName) {
      errors.push({
        rowNumber,
        label: serviceName || `Row ${rowNumber}`,
        error: "Project name is required.",
      });
      continue;
    }

    if (!serviceName) {
      errors.push({
        rowNumber,
        label: projectName,
        error: "Service name is required.",
      });
      continue;
    }

    const mapped = mapFuzzyLayer(rawLayer);
    const customLayerLabel =
      mapped.layer === "other"
        ? (rawCustomLayer || mapped.customLayerLabel || "General").slice(0, 60)
        : null;

    const secretCheck = inspectFieldsForSecrets({
      projectName,
      serviceName,
      customLayerLabel: customLayerLabel ?? "",
      notes,
    });

    if (secretCheck.blocked) {
      errors.push({
        rowNumber,
        label: `${projectName} / ${serviceName}`,
        error: secretCheck.reason,
      });
      continue;
    }

    valid.push({
      projectName,
      normalizedProjectName: normalizeNameKey(projectName),
      serviceName,
      normalizedServiceName: normalizeServiceName(serviceName),
      serviceKind: mapServiceKind(rawKind, mapped.layer),
      layer: mapped.layer,
      customLayerLabel,
      plan: mapPlanTier(rawPlan),
      state: mapStackState(rawState),
      notes: notes.slice(0, 1000),
    });
  }

  return { valid, errors, detectedHeaders };
}

export interface SpecSeedStackItem {
  layer: StackLayer;
  customLayerLabel?: string;
  serviceName: string;
  serviceKind: ServiceKind;
  plan: PlanTier;
  state: StackEntryState;
  notes: string;
}

export interface SpecSeedProject {
  name: string;
  description: string;
  status: ProjectStatus;
  size: ProjectSize;
  category: string;
  liveUrl?: string;
  notes: string;
  stack: SpecSeedStackItem[];
}

/**
 * Confirmed starter projects & verified stacks from Sections 2, 7, and 13 of the ShipYard spec.
 */
export const SPEC_SEED_PROJECTS: SpecSeedProject[] = [
  {
    name: "WishCanvas",
    description: "Interactive wishlist and gifting platform.",
    status: "live",
    size: "big",
    category: "Consumer",
    liveUrl: "https://wishcanvas.app",
    notes: "Primary payment processor moved from Paystack to Bachs.",
    stack: [
      {
        layer: "frontend_host",
        serviceName: "Vercel",
        serviceKind: "host",
        plan: "free",
        state: "actual",
        notes: "Frontend web client",
      },
      {
        layer: "backend_host",
        serviceName: "Render",
        serviceKind: "host",
        plan: "free",
        state: "actual",
        notes: "Kept awake via Uptime.io",
      },
      {
        layer: "database",
        serviceName: "Neon",
        serviceKind: "database",
        plan: "free",
        state: "actual",
        notes: "Primary Postgres database",
      },
      {
        layer: "ai_provider",
        serviceName: "Gemini",
        serviceKind: "ai",
        plan: "unknown",
        state: "actual",
        notes: "AI suggestions",
      },
      {
        layer: "uptime_monitor",
        serviceName: "Uptime.io",
        serviceKind: "monitoring",
        plan: "free",
        state: "actual",
        notes: "Keeps Render backend warm",
      },
      {
        layer: "email",
        serviceName: "Resend",
        serviceKind: "email",
        plan: "free",
        state: "actual",
        notes: "Transactional emails",
      },
      {
        layer: "payments",
        serviceName: "Bachs",
        serviceKind: "payments",
        plan: "paid",
        state: "actual",
        notes: "Primary processor after Paystack account hold",
      },
      {
        layer: "error_tracking",
        serviceName: "Sentry",
        serviceKind: "monitoring",
        plan: "free",
        state: "actual",
        notes: "Error tracking",
      },
      {
        layer: "domain_dns",
        serviceName: "wishcanvas.app",
        serviceKind: "domain",
        plan: "paid",
        state: "actual",
        notes: "Primary domain",
      },
    ],
  },
  {
    name: "Provisions",
    description: "Personal workflow tool running on Neon Postgres and installable PWA.",
    status: "building",
    size: "big",
    category: "Utility",
    notes: "Next.js 16 (App Router), React 19, TypeScript, Tailwind 3.4, installable PWA.",
    stack: [
      {
        layer: "frontend_framework",
        serviceName: "Next.js 16",
        serviceKind: "other",
        plan: "free",
        state: "actual",
        notes: "App Router, React 19, TypeScript, Tailwind 3.4",
      },
      {
        layer: "frontend_host",
        serviceName: "Vercel",
        serviceKind: "host",
        plan: "free",
        state: "actual",
        notes: "Installable PWA deployment",
      },
      {
        layer: "auth",
        serviceName: "Auth.js v5",
        serviceKind: "auth",
        plan: "free",
        state: "actual",
        notes: "Single-owner login",
      },
      {
        layer: "database",
        serviceName: "Neon",
        serviceKind: "database",
        plan: "free",
        state: "actual",
        notes: "Neon Postgres via plain SQL",
      },
      {
        layer: "ai_provider",
        serviceName: "OpenRouter",
        serviceKind: "ai",
        plan: "unknown",
        state: "actual",
        notes: "Gemini 2.5 Flash for AI note",
      },
    ],
  },
  {
    name: "Wahala",
    description: "Multiplayer realtime game with Socket.IO client and Express server.",
    status: "live",
    size: "medium",
    category: "Games",
    notes: "Vite React, TypeScript, Tailwind, Zustand, Socket.IO client on Vercel; Node/Express on Render.",
    stack: [
      {
        layer: "frontend_framework",
        serviceName: "Vite React",
        serviceKind: "other",
        plan: "free",
        state: "actual",
        notes: "TypeScript, Tailwind, Zustand",
      },
      {
        layer: "frontend_host",
        serviceName: "Vercel",
        serviceKind: "host",
        plan: "free",
        state: "actual",
        notes: "Frontend static client",
      },
      {
        layer: "backend_host",
        serviceName: "Render",
        serviceKind: "host",
        plan: "free",
        state: "actual",
        notes: "Node, Express, TypeScript",
      },
      {
        layer: "other",
        customLayerLabel: "Realtime",
        serviceName: "Socket.IO",
        serviceKind: "other",
        plan: "free",
        state: "actual",
        notes: "Realtime client and server transport",
      },
    ],
  },
  {
    name: "Imposter Game",
    description: "Realtime multiplayer social deduction game.",
    status: "building",
    size: "medium",
    category: "Games",
    notes: "Listed Active on Project Board as of Dec 1, 2026.",
    stack: [
      {
        layer: "frontend_framework",
        serviceName: "React",
        serviceKind: "other",
        plan: "free",
        state: "actual",
        notes: "React + TypeScript",
      },
      {
        layer: "backend_host",
        serviceName: "Node / Express",
        serviceKind: "host",
        plan: "unknown",
        state: "actual",
        notes: "Node + Express backend",
      },
      {
        layer: "database",
        serviceName: "SurrealDB",
        serviceKind: "database",
        plan: "unknown",
        state: "actual",
        notes: "SurrealDB realtime",
      },
    ],
  },
  {
    name: "ShipYard",
    description: "Project stack, dependency, and expiry ledger without stored credentials.",
    status: "building",
    size: "small",
    category: "Developer Tool",
    notes: "TanStack Start, Cloudflare Workers, Neon Postgres, Drizzle, Better Auth.",
    stack: [
      {
        layer: "frontend_framework",
        serviceName: "TanStack Start",
        serviceKind: "other",
        plan: "free",
        state: "actual",
        notes: "React 19 + Tailwind CSS v4",
      },
      {
        layer: "frontend_host",
        serviceName: "Cloudflare Workers",
        serviceKind: "host",
        plan: "free",
        state: "actual",
        notes: "Full-stack SSR Worker",
      },
      {
        layer: "database",
        serviceName: "Neon",
        serviceKind: "database",
        plan: "free",
        state: "actual",
        notes: "Neon Postgres + Drizzle ORM",
      },
      {
        layer: "auth",
        serviceName: "Better Auth",
        serviceKind: "auth",
        plan: "free",
        state: "actual",
        notes: "Email/password auth",
      },
    ],
  },
  {
    name: "Bookbound",
    description: "Installable PWA book tracking application.",
    status: "building",
    size: "big",
    category: "Consumer",
    notes: "Add live URL and confirmed final stack.",
    stack: [
      {
        layer: "frontend_framework",
        serviceName: "Next.js",
        serviceKind: "other",
        plan: "free",
        state: "planned",
        notes: "Planned App Router build",
      },
      {
        layer: "frontend_host",
        serviceName: "Vercel",
        serviceKind: "host",
        plan: "free",
        state: "planned",
        notes: "Installable PWA",
      },
      {
        layer: "database",
        serviceName: "Neon",
        serviceKind: "database",
        plan: "free",
        state: "planned",
        notes: "Postgres + Drizzle",
      },
      {
        layer: "auth",
        serviceName: "Better Auth",
        serviceKind: "auth",
        plan: "free",
        state: "planned",
        notes: "Chosen in spec",
      },
    ],
  },
  {
    name: "Restaurant Hub",
    description: "Restaurant operations and management application.",
    status: "idea",
    size: "big",
    category: "SaaS",
    notes: "Planned stack from spec.",
    stack: [
      {
        layer: "frontend_framework",
        serviceName: "Next.js",
        serviceKind: "other",
        plan: "free",
        state: "planned",
        notes: "App Router",
      },
      {
        layer: "frontend_host",
        serviceName: "Vercel",
        serviceKind: "host",
        plan: "free",
        state: "planned",
        notes: "Planned host",
      },
      {
        layer: "database",
        serviceName: "Neon",
        serviceKind: "database",
        plan: "free",
        state: "planned",
        notes: "Postgres + Drizzle",
      },
      {
        layer: "auth",
        serviceName: "Better Auth",
        serviceKind: "auth",
        plan: "free",
        state: "planned",
        notes: "Chosen in spec",
      },
    ],
  },
  {
    name: "WearTo",
    description: "Pending seed details from master list.",
    status: "live",
    size: "medium",
    category: "Consumer",
    notes: "Missing details to add later: description, stack, live URL.",
    stack: [],
  },
  {
    name: "HoardIt",
    description: "Saved Content Organizer",
    status: "building",
    size: "medium",
    category: "Utility",
    notes: "Standalone first before Orbit integration. Add stack and live URL later.",
    stack: [],
  },
  {
    name: "Blog Site",
    description: "Personal writing and articles site.",
    status: "live",
    size: "small",
    category: "Content",
    notes: "Missing details to add later: stack, live URL, CMS vs MDX.",
    stack: [],
  },
  {
    name: "Buy Me a Coke",
    description: "Creator tip and support page.",
    status: "building",
    size: "medium",
    category: "Payments",
    notes: "Missing details to add later: stack, live URL, payment provider.",
    stack: [],
  },
  {
    name: "EidRecap",
    description: "Small seasonal recap project on master list.",
    status: "idea",
    size: "small",
    category: "Consumer",
    notes: "Small project on master list.",
    stack: [],
  },
  {
    name: "Orbit",
    description: "Personal second-brain system",
    status: "idea",
    size: "big",
    category: "Productivity",
    notes: "Long-term hub for ShipYard and HoardIt integrations.",
    stack: [],
  },
];
