import { describe, expect, it } from "vitest";
import {
  coerceTechStackRows,
  formatTechStackSummary,
  groupTechStackByCategory,
  validateTechStack,
} from "@/lib/tech-stack";

describe("tech stack validation and helpers", () => {
  it("validates, normalizes defaults, and deduplicates tech stack entries", () => {
    const res = validateTechStack([
      { name: " React ", category: "FRONTEND" },
      { name: "react", category: "frontend" },
      { name: "Next.js", category: "frontend" },
      { name: "TypeScript", category: "language" },
      { name: "Custom Lib" },
    ]);

    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.data).toEqual([
      { name: "React", category: "frontend" },
      { name: "Next.js", category: "frontend" },
      { name: "TypeScript", category: "language" },
      { name: "Custom Lib", category: "other" },
    ]);
  });

  it("rejects non-arrays, unknown categories, empty names, and Secret Guard matches", () => {
    expect(validateTechStack("react").ok).toBe(false);
    expect(
      validateTechStack([{ name: "React", category: "magic" }]).ok,
    ).toBe(false);
    expect(validateTechStack([{ name: "   ", category: "frontend" }]).ok).toBe(
      false,
    );

    const secretTag = ["sk", "live", "abcdefghijklmnop1234"].join("_");
    const blocked = validateTechStack([
      { name: secretTag, category: "backend" },
    ]);
    expect(blocked.ok).toBe(false);
    if (!blocked.ok) {
      expect(blocked.error).toContain("Secret detected");
    }
  });

  it("groups and formats stored jsonb rows safely", () => {
    const coerced = coerceTechStackRows([
      { name: "Hono", category: "backend" },
      { name: "React", category: "frontend" },
      { name: "Bad", category: "invalid_layer" },
      null,
    ]);

    expect(coerced).toEqual([
      { name: "Hono", category: "backend" },
      { name: "React", category: "frontend" },
      { name: "Bad", category: "other" },
    ]);

    const grouped = groupTechStackByCategory(coerced);
    expect(grouped.map((g) => g.category)).toEqual([
      "frontend",
      "backend",
      "other",
    ]);
    expect(formatTechStackSummary(coerced)).toBe("Hono, React, Bad");
  });
});
