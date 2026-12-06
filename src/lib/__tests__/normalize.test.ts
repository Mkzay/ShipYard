import { describe, expect, it } from "vitest";
import { normalizeServiceName } from "../normalize";

describe("normalizeServiceName", () => {
  it("trims, lowercases, and collapses extra spaces", () => {
    expect(normalizeServiceName("  Neon   DB ")).toBe("neon db");
    expect(normalizeServiceName("Vercel")).toBe("vercel");
    expect(normalizeServiceName("BETTER  Auth")).toBe("better auth");
  });
});
