import { describe, expect, it } from "vitest";
import { isValidUuid, validateProjectInput } from "../projects.validation";

describe("validateProjectInput", () => {
  it("accepts minimal valid project input with defaults", () => {
    const res = validateProjectInput({ name: "  WishCanvas  " });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data).toEqual({
        name: "WishCanvas",
        description: "",
        status: "idea",
        size: "medium",
        category: "",
        liveUrl: null,
        repoUrl: null,
        notes: "",
      });
    }
  });

  it("accepts full project details with valid https URLs", () => {
    const res = validateProjectInput({
      name: "Provisions",
      description: "Daily meal planning companion",
      status: "live",
      size: "big",
      category: "Consumer",
      liveUrl: "https://provisions.example.com",
      repoUrl: "https://github.com/mkzay/provisions",
      notes: "Runs on Neon Postgres + Vercel",
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.status).toBe("live");
      expect(res.data.size).toBe("big");
      expect(res.data.liveUrl).toBe("https://provisions.example.com/");
    }
  });

  it("rejects empty or overly long project names", () => {
    const empty = validateProjectInput({ name: "   " });
    expect(empty.ok).toBe(false);
    if (!empty.ok) expect(empty.field).toBe("name");

    const tooLong = validateProjectInput({ name: "a".repeat(121) });
    expect(tooLong.ok).toBe(false);
    if (!tooLong.ok) expect(tooLong.field).toBe("name");
  });

  it("rejects invalid status or size values", () => {
    const badStatus = validateProjectInput({ name: "App", status: "shipped" });
    expect(badStatus.ok).toBe(false);
    if (!badStatus.ok) expect(badStatus.field).toBe("status");

    const badSize = validateProjectInput({ name: "App", size: "xl" });
    expect(badSize.ok).toBe(false);
    if (!badSize.ok) expect(badSize.field).toBe("size");
  });

  it("rejects malformed or non-http URLs", () => {
    const invalid = validateProjectInput({
      name: "App",
      liveUrl: "not-a-url",
    });
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) expect(invalid.field).toBe("liveUrl");

    const xss = validateProjectInput({
      name: "App",
      repoUrl: "javascript:alert(1)",
    });
    expect(xss.ok).toBe(false);
    if (!xss.ok) expect(xss.field).toBe("repoUrl");
  });

  it("blocks secrets in notes and description via Secret Guard", () => {
    const secretNote = validateProjectInput({
      name: "App",
      notes: `Key is ${["sk", "live", "51N9xExampleKeyValue987654321"].join("_")}`,
    });
    expect(secretNote.ok).toBe(false);
    if (!secretNote.ok) expect(secretNote.field).toBe("notes");

    const secretDesc = validateProjectInput({
      name: "App",
      description: "postgres://admin:supersecret@ep-cool.neon.tech/shipyard",
    });
    expect(secretDesc.ok).toBe(false);
    if (!secretDesc.ok) expect(secretDesc.field).toBe("description");
  });
});

describe("isValidUuid", () => {
  it("validates UUID strings", () => {
    expect(isValidUuid("550e8400-e29b-41d4-a716-446655440000")).toBe(true);
    expect(isValidUuid("not-a-uuid")).toBe(false);
    expect(isValidUuid("")).toBe(false);
  });
});
