import {
  IMPORTANT_DATE_TYPES,
  isValidPlainDate,
  type ImportantDateType,
} from "@/lib/dates.validation";
import { mapFuzzyLayer } from "@/lib/import-export";
import {
  PROJECT_SIZES,
  PROJECT_STATUSES,
  isValidUuid,
  type ProjectSize,
  type ProjectStatus,
} from "@/lib/projects.validation";
import { inspectFieldsForSecrets } from "@/lib/secret-guard";
import {
  PLAN_TIERS,
  SERVICE_KINDS,
  STACK_ENTRY_STATES,
  STACK_LAYERS,
  inferServiceKindFromLayer,
  type PlanTier,
  type ServiceKind,
  type StackEntryState,
  type StackLayer,
} from "@/lib/stack.validation";
import {
  TECH_STACK_CATEGORIES,
  validateTechStack,
  type TechStackItem,
} from "@/lib/tech-stack";

export const AGENT_TOKEN_PREFIX = "sy_pat_";

export interface AgentTokenRecord {
  id: string;
  name: string;
  tokenPrefix: string;
  lastUsedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
}

export interface NormalizedAgentStackEntry {
  layer: StackLayer;
  customLayerLabel: string | null;
  service: string;
  serviceKind: ServiceKind;
  plan: PlanTier;
  state: StackEntryState;
  notes: string;
}

export interface NormalizedAgentDateEntry {
  type: ImportantDateType;
  date: string;
  note: string;
  service: string | null;
}

export interface NormalizedAgentUpsertPayload {
  id?: string;
  name: string;
  hasDescription: boolean;
  description: string;
  status?: ProjectStatus;
  size?: ProjectSize;
  hasCategory: boolean;
  category: string;
  hasLiveUrl: boolean;
  liveUrl: string | null;
  hasRepoUrl: boolean;
  repoUrl: string | null;
  hasNotes: boolean;
  notes: string;
  hasTechStack: boolean;
  techStack: TechStackItem[];
  replaceStack: boolean;
  stack: NormalizedAgentStackEntry[];
  dates: NormalizedAgentDateEntry[];
}

export type AgentUpsertValidationResult =
  | { ok: true; data: NormalizedAgentUpsertPayload }
  | { ok: false; error: string; field?: string };

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export function generateRawAgentToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return `${AGENT_TOKEN_PREFIX}${bytesToBase64Url(bytes)}`;
}

export function extractTokenPrefix(rawToken: string): string {
  const trimmed = rawToken.trim();
  return `${trimmed.slice(0, 14)}...`;
}

export async function hashAgentToken(rawToken: string): Promise<string> {
  const encoded = new TextEncoder().encode(rawToken.trim());
  const digest = await crypto.subtle.digest("SHA-256", encoded);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function parseBearerToken(authHeader: string | null): string | null {
  if (!authHeader) return null;
  const match = /^Bearer\s+(\S+)$/i.exec(authHeader.trim());
  if (!match) return null;
  const token = match[1]?.trim() ?? "";
  return token.length > 0 ? token : null;
}

export function validateTokenName(
  raw: unknown,
): { ok: true; name: string } | { ok: false; error: string } {
  const name = typeof raw === "string" ? raw.trim() : "";
  if (!name) {
    return {
      ok: false,
      error: "Give this token a short name (e.g. Antigravity, Claude Code).",
    };
  }
  if (name.length > 60) {
    return {
      ok: false,
      error: "Token name must be 60 characters or fewer.",
    };
  }
  const secretCheck = inspectFieldsForSecrets({ name });
  if (secretCheck.blocked) {
    return { ok: false, error: secretCheck.reason };
  }
  return { ok: true, name };
}

function parseOptionalHttpUrl(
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

function asTrimmedString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function validateAgentUpsertPayload(
  raw: unknown,
): AgentUpsertValidationResult {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, error: "Request payload must be a JSON object." };
  }

  const record = raw as Record<string, unknown>;

  let id: string | undefined;
  if (record.id !== undefined && record.id !== null && record.id !== "") {
    if (!isValidUuid(record.id)) {
      return { ok: false, field: "id", error: "Invalid project id UUID." };
    }
    id = record.id.trim();
  }

  const name = asTrimmedString(record.name);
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

  const hasDescription = record.description !== undefined;
  const description = asTrimmedString(record.description);
  if (description.length > 300) {
    return {
      ok: false,
      field: "description",
      error: "Description must be 300 characters or fewer.",
    };
  }

  let status: ProjectStatus | undefined;
  if (
    record.status !== undefined &&
    record.status !== null &&
    record.status !== ""
  ) {
    const rawStatus = asTrimmedString(record.status).toLowerCase();
    if (!(PROJECT_STATUSES as readonly string[]).includes(rawStatus)) {
      return {
        ok: false,
        field: "status",
        error: `Status must be one of: ${PROJECT_STATUSES.join(", ")}.`,
      };
    }
    status = rawStatus as ProjectStatus;
  }

  let size: ProjectSize | undefined;
  if (record.size !== undefined && record.size !== null && record.size !== "") {
    const rawSize = asTrimmedString(record.size).toLowerCase();
    if (!(PROJECT_SIZES as readonly string[]).includes(rawSize)) {
      return {
        ok: false,
        field: "size",
        error: `Size must be one of: ${PROJECT_SIZES.join(", ")}.`,
      };
    }
    size = rawSize as ProjectSize;
  }

  const hasCategory = record.category !== undefined;
  const category = asTrimmedString(record.category);
  if (category.length > 80) {
    return {
      ok: false,
      field: "category",
      error: "Category must be 80 characters or fewer.",
    };
  }

  const hasLiveUrl = record.liveUrl !== undefined;
  const liveUrlParsed = parseOptionalHttpUrl(asTrimmedString(record.liveUrl));
  if (!liveUrlParsed.ok) {
    return { ok: false, field: "liveUrl", error: liveUrlParsed.error };
  }

  const hasRepoUrl = record.repoUrl !== undefined;
  const repoUrlParsed = parseOptionalHttpUrl(asTrimmedString(record.repoUrl));
  if (!repoUrlParsed.ok) {
    return { ok: false, field: "repoUrl", error: repoUrlParsed.error };
  }

  const hasNotes = record.notes !== undefined;
  const notes = asTrimmedString(record.notes);
  if (notes.length > 4000) {
    return {
      ok: false,
      field: "notes",
      error: "Notes must be 4000 characters or fewer.",
    };
  }

  const projectSecrets = inspectFieldsForSecrets({
    name,
    description,
    category,
    liveUrl: liveUrlParsed.value ?? "",
    repoUrl: repoUrlParsed.value ?? "",
    notes,
  });
  if (projectSecrets.blocked) {
    return {
      ok: false,
      field: projectSecrets.field,
      error: projectSecrets.reason,
    };
  }

  const hasTechStack = record.techStack !== undefined;
  let techStack: TechStackItem[] = [];
  if (hasTechStack) {
    const techCheck = validateTechStack(record.techStack);
    if (!techCheck.ok) {
      return {
        ok: false,
        field: "techStack",
        error: techCheck.error,
      };
    }
    techStack = techCheck.data;
  }

  const replaceStack = record.replaceStack === true;

  const stack: NormalizedAgentStackEntry[] = [];
  if (record.stack !== undefined) {
    if (!Array.isArray(record.stack)) {
      return {
        ok: false,
        field: "stack",
        error: "stack must be an array of stack entries.",
      };
    }
    if (record.stack.length > 50) {
      return {
        ok: false,
        field: "stack",
        error: "stack cannot contain more than 50 entries in one request.",
      };
    }

    for (let i = 0; i < record.stack.length; i += 1) {
      const item = record.stack[i];
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        return {
          ok: false,
          field: `stack[${i}]`,
          error: `stack[${i}] must be an object.`,
        };
      }
      const row = item as Record<string, unknown>;
      const rawLayer = asTrimmedString(row.layer);
      const rawCustomLabel = asTrimmedString(row.customLayerLabel);
      const serviceName = asTrimmedString(row.service);
      const rawKind = asTrimmedString(row.serviceKind).toLowerCase();
      const rawPlan = asTrimmedString(row.plan).toLowerCase() || "unknown";
      const rawState = asTrimmedString(row.state).toLowerCase() || "actual";
      const entryNotes = asTrimmedString(row.notes);

      if (!rawLayer) {
        return {
          ok: false,
          field: `stack[${i}].layer`,
          error: `stack[${i}].layer is required.`,
        };
      }
      if (!serviceName) {
        return {
          ok: false,
          field: `stack[${i}].service`,
          error: `stack[${i}].service is required.`,
        };
      }
      if (serviceName.length > 100) {
        return {
          ok: false,
          field: `stack[${i}].service`,
          error: `stack[${i}].service must be 100 characters or fewer.`,
        };
      }
      if (entryNotes.length > 500) {
        return {
          ok: false,
          field: `stack[${i}].notes`,
          error: `stack[${i}].notes must be 500 characters or fewer.`,
        };
      }
      if (!(PLAN_TIERS as readonly string[]).includes(rawPlan)) {
        return {
          ok: false,
          field: `stack[${i}].plan`,
          error: `stack[${i}].plan must be free, paid, or unknown.`,
        };
      }
      if (!(STACK_ENTRY_STATES as readonly string[]).includes(rawState)) {
        return {
          ok: false,
          field: `stack[${i}].state`,
          error: `stack[${i}].state must be planned or actual.`,
        };
      }

      let layer: StackLayer;
      let customLayerLabel: string | null = null;
      if ((STACK_LAYERS as readonly string[]).includes(rawLayer)) {
        layer = rawLayer as StackLayer;
        if (layer === "other" && rawCustomLabel) {
          customLayerLabel = rawCustomLabel.slice(0, 60);
        }
      } else {
        const mapped = mapFuzzyLayer(rawLayer);
        layer = mapped.layer;
        if (layer === "other") {
          customLayerLabel = (rawCustomLabel || mapped.customLayerLabel).slice(
            0,
            60,
          );
          if (!customLayerLabel) customLayerLabel = null;
        }
      }

      let serviceKind: ServiceKind;
      if (!rawKind) {
        serviceKind = inferServiceKindFromLayer(layer);
      } else if ((SERVICE_KINDS as readonly string[]).includes(rawKind)) {
        serviceKind = rawKind as ServiceKind;
      } else {
        return {
          ok: false,
          field: `stack[${i}].serviceKind`,
          error: `stack[${i}].serviceKind must be one of: ${SERVICE_KINDS.join(", ")}.`,
        };
      }

      const rowSecrets = inspectFieldsForSecrets({
        service: serviceName,
        customLayerLabel: customLayerLabel ?? "",
        notes: entryNotes,
      });
      if (rowSecrets.blocked) {
        return {
          ok: false,
          field: `stack[${i}].${rowSecrets.field}`,
          error: rowSecrets.reason,
        };
      }

      stack.push({
        layer,
        customLayerLabel,
        service: serviceName,
        serviceKind,
        plan: rawPlan as PlanTier,
        state: rawState as StackEntryState,
        notes: entryNotes,
      });
    }
  }

  const dates: NormalizedAgentDateEntry[] = [];
  if (record.dates !== undefined) {
    if (!Array.isArray(record.dates)) {
      return {
        ok: false,
        field: "dates",
        error: "dates must be an array of important date entries.",
      };
    }
    if (record.dates.length > 20) {
      return {
        ok: false,
        field: "dates",
        error: "dates cannot contain more than 20 entries in one request.",
      };
    }

    for (let i = 0; i < record.dates.length; i += 1) {
      const item = record.dates[i];
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        return {
          ok: false,
          field: `dates[${i}]`,
          error: `dates[${i}] must be an object.`,
        };
      }
      const row = item as Record<string, unknown>;
      const rawType = asTrimmedString(row.type).toLowerCase() || "other";
      const dateStr = asTrimmedString(row.date);
      const dateNote = asTrimmedString(row.note);
      const service = asTrimmedString(row.service) || null;

      if (!(IMPORTANT_DATE_TYPES as readonly string[]).includes(rawType)) {
        return {
          ok: false,
          field: `dates[${i}].type`,
          error: `dates[${i}].type must be domain_expiry, plan_review, or other.`,
        };
      }
      if (!isValidPlainDate(dateStr)) {
        return {
          ok: false,
          field: `dates[${i}].date`,
          error: `dates[${i}].date must be a valid YYYY-MM-DD calendar date.`,
        };
      }
      if (!dateNote || dateNote.length > 240) {
        return {
          ok: false,
          field: `dates[${i}].note`,
          error: `dates[${i}].note is required and must be 240 characters or fewer.`,
        };
      }

      const dateSecrets = inspectFieldsForSecrets({
        note: dateNote,
        service: service ?? "",
      });
      if (dateSecrets.blocked) {
        return {
          ok: false,
          field: `dates[${i}].${dateSecrets.field}`,
          error: dateSecrets.reason,
        };
      }

      dates.push({
        type: rawType as ImportantDateType,
        date: dateStr,
        note: dateNote,
        service,
      });
    }
  }

  return {
    ok: true,
    data: {
      id,
      name,
      hasDescription,
      description,
      status,
      size,
      hasCategory,
      category,
      hasLiveUrl,
      liveUrl: liveUrlParsed.value,
      hasRepoUrl,
      repoUrl: repoUrlParsed.value,
      hasNotes,
      notes,
      hasTechStack,
      techStack,
      replaceStack,
      stack,
      dates,
    },
  };
}

function normalizeOrigin(origin: string): string {
  const trimmed = origin.trim().replace(/\/+$/, "");
  return trimmed || "https://shipyard.mkzay.workers.dev";
}

export function parseAgentJsonText(
  rawText: string,
): { ok: true; value: unknown } | { ok: false; error: string } {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { ok: false, error: "Paste the JSON block produced by your AI assistant." };
  }

  let cleaned = trimmed;
  const fenced = /^```(?:json)?\s*\r?\n([\s\S]*?)\r?\n?```$/i.exec(trimmed);
  if (fenced && fenced[1] !== undefined) {
    cleaned = fenced[1].trim();
  }

  try {
    return { ok: true, value: JSON.parse(cleaned) };
  } catch {
    return {
      ok: false,
      error: "Could not parse JSON. Copy the JSON block cleanly and try again.",
    };
  }
}

export interface BulkValidationError {
  index: number;
  name: string;
  field?: string;
  error: string;
}

export type BulkAgentValidationResult =
  | {
      ok: true;
      valid: Array<{ index: number; data: NormalizedAgentUpsertPayload }>;
      errors: BulkValidationError[];
    }
  | { ok: false; error: string };

export function validateAgentBulkUpsertPayload(
  raw: unknown,
): BulkAgentValidationResult {
  const items = Array.isArray(raw)
    ? raw
    : raw && typeof raw === "object" && Array.isArray((raw as Record<string, unknown>).projects)
      ? ((raw as Record<string, unknown>).projects as unknown[])
      : null;

  if (!items) {
    return {
      ok: false,
      error: 'Payload must be an array of projects or { "projects": [...] }.',
    };
  }

  if (items.length === 0) {
    return {
      ok: false,
      error: "Provide at least one project to sync.",
    };
  }

  if (items.length > 50) {
    return {
      ok: false,
      error: "Cannot bulk sync more than 50 projects in a single request.",
    };
  }

  const valid: Array<{ index: number; data: NormalizedAgentUpsertPayload }> = [];
  const errors: BulkValidationError[] = [];

  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    const fallbackName =
      item && typeof item === "object" && !Array.isArray(item)
        ? asTrimmedString((item as Record<string, unknown>).name) || `Project #${i + 1}`
        : `Project #${i + 1}`;

    const res = validateAgentUpsertPayload(item);
    if (!res.ok) {
      errors.push({
        index: i,
        name: fallbackName,
        field: res.field,
        error: res.error,
      });
    } else {
      valid.push({ index: i, data: res.data });
    }
  }

  return { ok: true, valid, errors };
}

export function buildAgentSetupPrompt(
  origin: string,
  token?: string,
): string {
  const baseUrl = normalizeOrigin(origin);
  const authToken = token?.trim() || "$SHIPYARD_TOKEN";

  return [
    "Use my ShipYard ledger to create, read, edit, or clean up any projects we build, discuss, or track.",
    "",
    `1. ShipYard URL: ${baseUrl}`,
    `2. Auth Header: Authorization: Bearer ${authToken}`,
    `3. Prefer the ShipYard MCP server (${baseUrl}/api/mcp) if connected:`,
    "   - Call list_services / list_projects / list_important_dates first so you reuse existing IDs and canonical service names.",
    "   - Create or sync: upsert_project_stack, bulk_upsert_projects, or add_important_date.",
    "   - Edit or delete: update_project / delete_project, update_stack_entry / delete_stack_entry, update_service / delete_service, update_important_date / delete_important_date (deleting a service is blocked while projects still depend on it).",
    `4. HTTP fallback (if no MCP client is attached): POST ${baseUrl}/api/agent/projects/upsert (or /bulk-upsert), PATCH/DELETE /api/agent/projects/:id, /api/agent/stack/:entryId, /api/agent/services/:id, and /api/agent/dates/:id.`,
    "5. Detection & Safety Rules:",
    "   - Record frameworks, languages, ORMs, and libraries in techStack (e.g. [{ name: \"Next.js\", category: \"frontend\" }, { name: \"TypeScript\", category: \"language\" }, { name: \"Hono\", category: \"backend\" }]).",
    "   - Gather external service/provider names (e.g. Neon, Cloudflare Workers, Vercel, Paystack, Resend, Better Auth, Sentry, PostHog) in stack.",
    "   - NEVER include API keys, connection strings, passwords, JWTs, or secret tokens (ShipYard Secret Guard blocks and rejects any payload containing credentials).",
  ].join("\n");
}

export function buildChatAgentPortfolioPrompt(): string {
  return [
    "Export everything you know about my projects, their tech stacks, and any domain/plan renewal dates into a single ShipYard JSON block matching this exact format:",
    "",
    "```json",
    "{",
    '  "projects": [',
    "    {",
    '      "name": "Project Name",',
    '      "status": "idea | building | live | paused | done",',
    '      "size": "small | medium | big",',
    '      "category": "Optional short category",',
    '      "description": "One-line summary",',
    '      "liveUrl": "https://optional-live-url.com",',
    '      "repoUrl": "https://optional-repo-url.com",',
    '      "notes": "Optional architectural context (NO secrets)",',
    '      "techStack": [',
    '        { "name": "Next.js", "category": "frontend" },',
    '        { "name": "TypeScript", "category": "language" },',
    '        { "name": "PostgreSQL", "category": "database" }',
    "      ],",
    '      "stack": [',
    '        { "layer": "frontend_host", "service": "Cloudflare Workers", "plan": "free", "state": "actual" },',
    '        { "layer": "database", "service": "Neon", "plan": "free", "state": "actual" }',
    "      ],",
    '      "dates": [',
    '        { "type": "domain_expiry", "date": "2027-01-15", "note": "Renew domain", "service": "Cloudflare" }',
    "      ]",
    "    }",
    "  ]",
    "}",
    "```",
    "",
    `Built-in techStack categories (or supply any custom category name): ${TECH_STACK_CATEGORIES.join(", ")}.`,
    "Allowed layer values: frontend_framework, frontend_host, backend_host, database, auth, payments, ai_provider, email, error_tracking, uptime_monitor, domain_dns, analytics, other.",
    "STRICT SECURITY RULE: NEVER include API keys, passwords, JWTs, database connection strings, or .env secrets anywhere in notes or URLs.",
  ].join("\n");
}

export function buildAgentOpenApiSpec(origin: string) {
  const baseUrl = normalizeOrigin(origin);

  return {
    openapi: "3.1.0",
    info: {
      title: "ShipYard Agent Sync API",
      version: "1.0.0",
      description:
        "Scoped project, stack, and important-date sync endpoints for ShipYard. Never send credentials or secrets.",
    },
    servers: [{ url: baseUrl }],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: "http",
          scheme: "bearer",
          description: "Personal ShipYard agent token (sy_pat_...)",
        },
      },
      schemas: {
        StackEntryInput: {
          type: "object",
          required: ["layer", "service"],
          properties: {
            layer: { type: "string", enum: [...STACK_LAYERS] },
            customLayerLabel: { type: "string" },
            service: { type: "string" },
            serviceKind: { type: "string", enum: [...SERVICE_KINDS] },
            plan: { type: "string", enum: [...PLAN_TIERS] },
            state: { type: "string", enum: [...STACK_ENTRY_STATES] },
            notes: { type: "string" },
          },
        },
        TechStackItem: {
          type: "object",
          required: ["name"],
          properties: {
            name: { type: "string" },
            category: {
              type: "string",
              description: `Built-in aspect (${TECH_STACK_CATEGORIES.join(", ")}) or custom category name.`,
            },
          },
        },
        DateEntryInput: {
          type: "object",
          required: ["date", "note"],
          properties: {
            type: { type: "string", enum: [...IMPORTANT_DATE_TYPES] },
            date: { type: "string", description: "YYYY-MM-DD" },
            note: { type: "string" },
            service: { type: "string" },
          },
        },
        ProjectUpsertInput: {
          type: "object",
          required: ["name"],
          properties: {
            id: { type: "string" },
            name: { type: "string" },
            description: { type: "string" },
            status: { type: "string", enum: [...PROJECT_STATUSES] },
            size: { type: "string", enum: [...PROJECT_SIZES] },
            category: { type: "string" },
            liveUrl: { type: "string" },
            repoUrl: { type: "string" },
            notes: { type: "string" },
            techStack: {
              type: "array",
              items: { $ref: "#/components/schemas/TechStackItem" },
            },
            replaceStack: { type: "boolean" },
            stack: {
              type: "array",
              items: { $ref: "#/components/schemas/StackEntryInput" },
            },
            dates: {
              type: "array",
              items: { $ref: "#/components/schemas/DateEntryInput" },
            },
          },
        },
      },
    },
    security: [{ BearerAuth: [] }],
    paths: {
      "/api/agent/projects": {
        get: {
          operationId: "listProjects",
          summary: "List projects and logged stacks in ShipYard",
          parameters: [
            {
              name: "q",
              in: "query",
              required: false,
              schema: { type: "string" },
            },
            {
              name: "status",
              in: "query",
              required: false,
              schema: { type: "string", enum: [...PROJECT_STATUSES] },
            },
          ],
          responses: {
            "200": { description: "Projects list" },
            "401": { description: "Unauthorized" },
          },
        },
      },
      "/api/agent/services": {
        get: {
          operationId: "listServices",
          summary: "List canonical vendor/cloud services",
          responses: {
            "200": { description: "Services list" },
            "401": { description: "Unauthorized" },
          },
        },
      },
      "/api/agent/projects/upsert": {
        post: {
          operationId: "upsertProject",
          summary: "Idempotently create or update one project and its stack",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ProjectUpsertInput" },
              },
            },
          },
          responses: {
            "200": { description: "Project synced" },
            "422": { description: "Validation or Secret Guard error" },
          },
        },
      },
      "/api/agent/projects/bulk-upsert": {
        post: {
          operationId: "bulkUpsertProjects",
          summary: "Idempotently create or update up to 50 projects at once",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["projects"],
                  properties: {
                    projects: {
                      type: "array",
                      items: {
                        $ref: "#/components/schemas/ProjectUpsertInput",
                      },
                    },
                  },
                },
              },
            },
          },
          responses: {
            "200": { description: "Bulk sync summary" },
            "422": { description: "Validation or Secret Guard error" },
          },
        },
      },
      "/api/agent/projects/{projectId}": {
        get: {
          operationId: "getProject",
          summary: "Get a single project and its stack entry IDs",
          parameters: [
            {
              name: "projectId",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          responses: {
            "200": { description: "Project details" },
            "404": { description: "Project not found" },
          },
        },
        patch: {
          operationId: "updateProject",
          summary: "Edit an existing project's metadata",
          parameters: [
            {
              name: "projectId",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { type: "object" },
              },
            },
          },
          responses: {
            "200": { description: "Project updated" },
            "404": { description: "Project not found" },
            "422": { description: "Validation or Secret Guard error" },
          },
        },
        delete: {
          operationId: "deleteProject",
          summary: "Delete a project and its stack entries",
          parameters: [
            {
              name: "projectId",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          responses: {
            "200": { description: "Project deleted" },
            "404": { description: "Project not found" },
          },
        },
      },
      "/api/agent/stack/{entryId}": {
        patch: {
          operationId: "updateStackEntry",
          summary: "Edit a specific stack entry on a project",
          parameters: [
            {
              name: "entryId",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { type: "object" },
              },
            },
          },
          responses: {
            "200": { description: "Stack entry updated" },
            "404": { description: "Stack entry not found" },
            "422": { description: "Validation or Secret Guard error" },
          },
        },
        delete: {
          operationId: "deleteStackEntry",
          summary: "Remove a stack entry from a project",
          parameters: [
            {
              name: "entryId",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          responses: {
            "200": { description: "Stack entry deleted" },
            "404": { description: "Stack entry not found" },
          },
        },
      },
      "/api/agent/services/{serviceId}": {
        patch: {
          operationId: "updateService",
          summary: "Edit a canonical service",
          parameters: [
            {
              name: "serviceId",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { type: "object" },
              },
            },
          },
          responses: {
            "200": { description: "Service updated" },
            "404": { description: "Service not found" },
            "409": { description: "Duplicate canonical service name" },
            "422": { description: "Validation or Secret Guard error" },
          },
        },
        delete: {
          operationId: "deleteService",
          summary: "Delete an unused canonical service (blocked if in use)",
          parameters: [
            {
              name: "serviceId",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          responses: {
            "200": { description: "Service deleted" },
            "404": { description: "Service not found" },
            "409": { description: "Service still used by stack entries" },
          },
        },
      },
      "/api/agent/dates": {
        get: {
          operationId: "listImportantDates",
          summary: "List tracked important dates",
          responses: {
            "200": { description: "Dates list" },
            "401": { description: "Unauthorized" },
          },
        },
        post: {
          operationId: "addImportantDate",
          summary: "Add an important date reminder",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/DateEntryInput" },
              },
            },
          },
          responses: {
            "200": { description: "Date added" },
            "422": { description: "Validation or Secret Guard error" },
          },
        },
      },
      "/api/agent/dates/{dateId}": {
        patch: {
          operationId: "updateImportantDate",
          summary: "Edit an important date reminder",
          parameters: [
            {
              name: "dateId",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { type: "object" },
              },
            },
          },
          responses: {
            "200": { description: "Date updated" },
            "404": { description: "Date not found" },
            "422": { description: "Validation or Secret Guard error" },
          },
        },
        delete: {
          operationId: "deleteImportantDate",
          summary: "Delete an important date reminder",
          parameters: [
            {
              name: "dateId",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          responses: {
            "200": { description: "Date deleted" },
            "404": { description: "Date not found" },
          },
        },
      },
    },
  };
}

export function buildMcpConfigSnippet(
  origin: string,
  token?: string,
): string {
  const baseUrl = normalizeOrigin(origin);
  const authToken = token?.trim() || "YOUR_SHIPYARD_AGENT_TOKEN";

  return JSON.stringify(
    {
      mcpServers: {
        shipyard: {
          type: "http",
          url: `${baseUrl}/api/mcp`,
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        },
      },
    },
    null,
    2,
  );
}

export function buildCurlUpsertSnippet(
  origin: string,
  token?: string,
): string {
  const baseUrl = normalizeOrigin(origin);
  const authToken = token?.trim() || "$SHIPYARD_TOKEN";

  return [
    `curl -X POST "${baseUrl}/api/agent/projects/upsert" \\`,
    `  -H "Authorization: Bearer ${authToken}" \\`,
    `  -H "Content-Type: application/json" \\`,
    `  -d '{`,
    `    "name": "My App",`,
    `    "status": "building",`,
    `    "size": "medium",`,
    `    "description": "Concise one-line summary",`,
    `    "liveUrl": "https://myapp.example.com",`,
    `    "stack": [`,
    `      { "layer": "frontend_host", "service": "Cloudflare Workers", "plan": "free", "state": "actual" },`,
    `      { "layer": "database", "service": "Neon", "plan": "free", "state": "actual" },`,
    `      { "layer": "auth", "service": "Better Auth", "plan": "free", "state": "actual" }`,
    `    ]`,
    `  }'`,
  ].join("\n");
}
