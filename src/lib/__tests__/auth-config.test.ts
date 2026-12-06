import { describe, expect, it } from "vitest";
import { isSignUpAllowed, resolveTrustedOrigins } from "@/lib/auth";

describe("isSignUpAllowed", () => {
  it("defaults to open multi-user signups unless explicitly disabled", () => {
    expect(isSignUpAllowed(undefined)).toBe(true);
    expect(isSignUpAllowed("")).toBe(true);
    expect(isSignUpAllowed("true")).toBe(true);
    expect(isSignUpAllowed('"true"')).toBe(true);
    expect(isSignUpAllowed("false")).toBe(false);
    expect(isSignUpAllowed('"false"')).toBe(false);
    expect(isSignUpAllowed("FALSE")).toBe(false);
    expect(isSignUpAllowed("0")).toBe(false);
  });
});

describe("resolveTrustedOrigins", () => {
  it("returns only the primary base URL in production when no extra origins are configured", () => {
    expect(
      resolveTrustedOrigins("https://shipyard.example.com", "", "production"),
    ).toEqual(["https://shipyard.example.com"]);
  });

  it("merges comma-separated trusted origins, trims whitespace, and deduplicates", () => {
    expect(
      resolveTrustedOrigins(
        "https://shipyard.example.com",
        " https://shipyard.workers.dev , https://shipyard.example.com, ,https://preview.shipyard.workers.dev ",
        "production",
      ),
    ).toEqual([
      "https://shipyard.example.com",
      "https://shipyard.workers.dev",
      "https://preview.shipyard.workers.dev",
    ]);
  });

  it("includes local development origins outside production", () => {
    expect(
      resolveTrustedOrigins("http://localhost:5173", undefined, "development"),
    ).toEqual(["http://localhost:5173", "http://localhost:3000"]);
  });
});
