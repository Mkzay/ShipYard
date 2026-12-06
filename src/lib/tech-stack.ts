import { inspectForSecrets } from "@/lib/secret-guard";

export const TECH_STACK_CATEGORIES = [
  "frontend",
  "backend",
  "database",
  "mobile",
  "styling",
  "language",
  "infra",
  "testing",
  "other",
] as const;

export type TechStackCategory = (typeof TECH_STACK_CATEGORIES)[number];

export const TECH_STACK_CATEGORY_LABELS: Record<TechStackCategory, string> = {
  frontend: "Frontend",
  backend: "Backend",
  database: "Database & ORM",
  mobile: "Mobile",
  styling: "Styling & UI",
  language: "Language",
  infra: "Runtime & Infra",
  testing: "Testing",
  other: "Other",
};

export const TECH_STACK_SUGGESTIONS: Record<TechStackCategory, readonly string[]> = {
  frontend: [
    "React",
    "Next.js",
    "TanStack Start",
    "TanStack Router",
    "Vue",
    "Svelte",
    "Astro",
    "Vite",
  ],
  backend: [
    "Node.js",
    "Hono",
    "Express",
    "FastAPI",
    "Django",
    "Go",
    "tRPC",
  ],
  database: [
    "PostgreSQL",
    "Drizzle ORM",
    "Prisma",
    "SQLite",
    "Redis",
    "MongoDB",
  ],
  mobile: ["React Native", "Expo", "SwiftUI", "Flutter"],
  styling: ["Tailwind CSS", "shadcn/ui", "Radix UI", "CSS Modules"],
  language: ["TypeScript", "JavaScript", "Python", "Go", "Rust", "SQL"],
  infra: ["Cloudflare Workers", "Docker", "Vercel", "GitHub Actions"],
  testing: ["Vitest", "Playwright", "Jest", "Testing Library"],
  other: ["Zod", "Better Auth", "WebSockets", "GraphQL"],
};

export interface TechStackItem {
  name: string;
  category: TechStackCategory;
}

export const MAX_TECH_STACK_ITEMS = 40;
export const MAX_TECH_NAME_LENGTH = 48;

export function isTechStackCategory(value: unknown): value is TechStackCategory {
  return (
    typeof value === "string" &&
    (TECH_STACK_CATEGORIES as readonly string[]).includes(value)
  );
}

/**
 * Validates and normalizes an array of per-layer technology tags.
 * Enforces category validity, length limits, case-insensitive deduplication, and Secret Guard checks.
 */
export function validateTechStack(
  raw: unknown,
): { ok: true; data: TechStackItem[] } | { ok: false; error: string } {
  if (raw === undefined || raw === null) {
    return { ok: true, data: [] };
  }

  if (!Array.isArray(raw)) {
    return {
      ok: false,
      error: "techStack must be an array of { name, category } items.",
    };
  }

  if (raw.length > MAX_TECH_STACK_ITEMS) {
    return {
      ok: false,
      error: `A project can track at most ${MAX_TECH_STACK_ITEMS} technologies.`,
    };
  }

  const seen = new Set<string>();
  const normalized: TechStackItem[] = [];

  for (let i = 0; i < raw.length; i += 1) {
    const entry = raw[i];
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      return {
        ok: false,
        error: `techStack[${i}] must be an object with name and category.`,
      };
    }

    const record = entry as Record<string, unknown>;
    const rawName = typeof record.name === "string" ? record.name.trim() : "";
    if (!rawName) {
      return {
        ok: false,
        error: `techStack[${i}].name cannot be empty.`,
      };
    }

    if (rawName.length > MAX_TECH_NAME_LENGTH) {
      return {
        ok: false,
        error: `Technology name "${rawName.slice(0, 20)}..." must be ${MAX_TECH_NAME_LENGTH} characters or less.`,
      };
    }

    const secretCheck = inspectForSecrets(rawName);
    if (secretCheck.blocked) {
      return {
        ok: false,
        error: `Secret detected in technology tag "${rawName}": ${secretCheck.reason}. Remove any tokens or keys.`,
      };
    }

    let category: TechStackCategory = "other";
    if (record.category !== undefined && record.category !== null && record.category !== "") {
      const rawCat =
        typeof record.category === "string"
          ? record.category.trim().toLowerCase()
          : "";
      if (!isTechStackCategory(rawCat)) {
        return {
          ok: false,
          error: `Unsupported techStack category "${String(record.category)}". Allowed: ${TECH_STACK_CATEGORIES.join(", ")}.`,
        };
      }
      category = rawCat;
    }

    const dedupeKey = `${category}::${rawName.toLowerCase()}`;
    if (seen.has(dedupeKey)) {
      continue;
    }
    seen.add(dedupeKey);

    normalized.push({
      name: rawName,
      category,
    });
  }

  return { ok: true, data: normalized };
}

/**
 * Safely coerces stored `jsonb` techStack values into typed `TechStackItem[]`.
 */
export function coerceTechStackRows(raw: unknown): TechStackItem[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const items: TechStackItem[] = [];
  const seen = new Set<string>();
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const record = entry as Record<string, unknown>;
    const name = typeof record.name === "string" ? record.name.trim() : "";
    if (!name) continue;
    const category = isTechStackCategory(record.category)
      ? record.category
      : "other";
    const key = `${category}::${name.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    items.push({ name, category });
  }
  return items;
}

export function groupTechStackByCategory(
  items: TechStackItem[],
): Array<{
  category: TechStackCategory;
  label: string;
  items: TechStackItem[];
}> {
  const buckets = new Map<TechStackCategory, TechStackItem[]>();
  for (const cat of TECH_STACK_CATEGORIES) {
    buckets.set(cat, []);
  }
  for (const item of items) {
    buckets.get(item.category)?.push(item);
  }

  return TECH_STACK_CATEGORIES.map((category) => ({
    category,
    label: TECH_STACK_CATEGORY_LABELS[category],
    items: buckets.get(category) ?? [],
  })).filter((group) => group.items.length > 0);
}

export function formatTechStackSummary(items: TechStackItem[]): string {
  return items.map((item) => item.name).join(", ");
}
