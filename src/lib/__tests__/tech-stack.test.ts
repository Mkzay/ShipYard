import { describe, expect, it } from "vitest";
import {
  TECH_CATALOG,
  coerceTechStackRows,
  formatTechStackSummary,
  getGroupedQuickPicksForAspect,
  getTechStackCategoryLabel,
  groupTechStackByCategory,
  normalizeTechCategory,
  searchTechCatalog,
  validateTechStack,
} from "@/lib/tech-stack";

describe("tech stack catalog & type-ahead search", () => {
  it("contains a rich catalog covering frameworks, styling, languages, deployment, and databases", () => {
    const names = new Set(TECH_CATALOG.map((item) => item.name));
    expect(TECH_CATALOG.length).toBeGreaterThanOrEqual(100);
    for (const expected of [
      "React",
      "Next.js",
      "TypeScript",
      "JavaScript",
      "Tailwind CSS",
      "Emotion CSS",
      "Material UI",
      "Express",
      "Node.js",
      "Python",
      "MongoDB",
      "Vercel",
      "Cloudflare Pages",
    ]) {
      expect(names.has(expected)).toBe(true);
    }
  });

  it("matches prefixes, aliases, and ranks aspect-relevant items cleanly", () => {
    const nextMatches = searchTechCatalog("Next", "frontend");
    expect(nextMatches[0]?.name).toBe("Next.js");

    const muiMatches = searchTechCatalog("mui", "frontend");
    expect(muiMatches[0]?.name).toBe("Material UI");

    const emotionMatches = searchTechCatalog("emotion", "frontend");
    expect(emotionMatches[0]?.name).toBe("Emotion CSS");

    const twMatches = searchTechCatalog("tw", "frontend");
    expect(twMatches[0]?.name).toBe("Tailwind CSS");

    const mongoMatches = searchTechCatalog("mongo", "database");
    expect(mongoMatches[0]?.name).toBe("MongoDB");

    // Excludes technologies already staged for the active aspect
    const filtered = searchTechCatalog("Next", "frontend", new Set(["next.js"]));
    expect(filtered.some((item) => item.name === "Next.js")).toBe(false);
  });

  it("returns cohesive sub-grouped quick picks for primary aspects", () => {
    const frontendGroups = getGroupedQuickPicksForAspect("frontend");
    const groupNames = frontendGroups.map((g) => g.group);
    expect(groupNames).toEqual(
      expect.arrayContaining([
        "Frameworks & State",
        "Styling & UI",
        "Languages",
        "Deployment",
      ]),
    );

    const dbGroups = getGroupedQuickPicksForAspect("database");
    expect(dbGroups.map((g) => g.group)).toEqual(
      expect.arrayContaining(["Databases", "ORMs & Clients"]),
    );
  });
});

describe("tech stack validation, custom categories, and helpers", () => {
  it("normalizes built-in keys/labels and supports custom categories", () => {
    expect(normalizeTechCategory("FRONTEND")).toEqual({
      ok: true,
      category: "frontend",
    });
    expect(normalizeTechCategory("Database & ORM")).toEqual({
      ok: true,
      category: "database",
    });
    expect(normalizeTechCategory("Chrome Extension")).toEqual({
      ok: true,
      category: "Chrome Extension",
    });
    expect(getTechStackCategoryLabel("Chrome Extension")).toBe(
      "Chrome Extension",
    );
    expect(getTechStackCategoryLabel("backend")).toBe("Backend & API");
  });

  it("validates, normalizes defaults, and deduplicates tech stack entries across built-in and custom categories", () => {
    const res = validateTechStack([
      { name: " React ", category: "FRONTEND" },
      { name: "react", category: "frontend" },
      { name: "Next.js", category: "frontend" },
      { name: "TypeScript", category: "language" },
      { name: "Manifest V3", category: "Chrome Extension" },
      { name: "manifest v3", category: "chrome extension" },
      { name: "Custom Lib" },
    ]);

    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.data).toEqual([
      { name: "React", category: "frontend" },
      { name: "Next.js", category: "frontend" },
      { name: "TypeScript", category: "language" },
      { name: "Manifest V3", category: "Chrome Extension" },
      { name: "Custom Lib", category: "other" },
    ]);
  });

  it("rejects non-arrays, empty names, overly long categories, and Secret Guard matches in names or custom categories", () => {
    expect(validateTechStack("react").ok).toBe(false);
    expect(validateTechStack([{ name: "   ", category: "frontend" }]).ok).toBe(
      false,
    );
    expect(
      validateTechStack([
        {
          name: "Custom",
          category: "A".repeat(41),
        },
      ]).ok,
    ).toBe(false);

    const secretTag = ["sk", "live", "abcdefghijklmnop1234"].join("_");
    const blockedName = validateTechStack([
      { name: secretTag, category: "backend" },
    ]);
    expect(blockedName.ok).toBe(false);

    const blockedCategory = validateTechStack([
      { name: "React", category: secretTag },
    ]);
    expect(blockedCategory.ok).toBe(false);
  });

  it("coerces stored jsonb rows, groups built-in before custom alphabetically, and formats summaries", () => {
    const coerced = coerceTechStackRows([
      { name: "Manifest V3", category: "Chrome Extension" },
      { name: "Hono", category: "backend" },
      { name: "React", category: "Frontend" },
      { name: "Solidity", category: "Smart Contracts" },
      null,
    ]);

    expect(coerced).toEqual([
      { name: "Manifest V3", category: "Chrome Extension" },
      { name: "Hono", category: "backend" },
      { name: "React", category: "frontend" },
      { name: "Solidity", category: "Smart Contracts" },
    ]);

    const grouped = groupTechStackByCategory(coerced);
    expect(grouped.map((g) => g.category)).toEqual([
      "frontend",
      "backend",
      "Chrome Extension",
      "Smart Contracts",
    ]);
    expect(formatTechStackSummary(coerced)).toBe(
      "Manifest V3, Hono, React, Solidity",
    );
  });
});
