import { describe, expect, it } from "vitest";
import {
  buildServiceDeletionGuard,
  validateServiceInput,
} from "../services.validation";

describe("validateServiceInput", () => {
  it("normalizes name and allows optional fields", () => {
    const res = validateServiceInput({
      name: "  Neon   DB ",
      kind: "database",
      websiteUrl: "https://neon.tech",
      notes: "Free tier auto-suspend",
    });

    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data).toEqual({
        name: "Neon   DB",
        normalizedName: "neon db",
        kind: "database",
        websiteUrl: "https://neon.tech/",
        notes: "Free tier auto-suspend",
      });
    }
  });

  it("rejects empty name, invalid kind, and unsafe URLs", () => {
    const empty = validateServiceInput({
      name: " ",
      kind: "database",
      websiteUrl: "",
      notes: "",
    });
    expect(empty.ok).toBe(false);
    if (!empty.ok) expect(empty.field).toBe("name");

    const badKind = validateServiceInput({
      name: "Vercel",
      kind: "cloud",
      websiteUrl: "",
      notes: "",
    });
    expect(badKind.ok).toBe(false);
    if (!badKind.ok) expect(badKind.field).toBe("kind");

    const badUrl = validateServiceInput({
      name: "Vercel",
      kind: "host",
      websiteUrl: "javascript:alert(1)",
      notes: "",
    });
    expect(badUrl.ok).toBe(false);
    if (!badUrl.ok) expect(badUrl.field).toBe("websiteUrl");
  });

  it("blocks secrets in service name and notes", () => {
    const secretNotes = validateServiceInput({
      name: "Resend",
      kind: "email",
      websiteUrl: "",
      notes: "re_AbCdEfGhIjKlMnOpQrStUvWxYz123456",
    });
    expect(secretNotes.ok).toBe(false);
    if (!secretNotes.ok) expect(secretNotes.field).toBe("notes");
  });
});

describe("buildServiceDeletionGuard", () => {
  it("blocks deleting a service with active stack entries", () => {
    const blocked = buildServiceDeletionGuard("Neon", 3, 2);
    expect(blocked.canDelete).toBe(false);
    if (!blocked.canDelete) {
      expect(blocked.reason).toContain("3 stack entries");
      expect(blocked.reason).toContain("2 projects");
    }
  });

  it("allows deleting an unused service", () => {
    const allowed = buildServiceDeletionGuard("UnusedVendor", 0, 0);
    expect(allowed.canDelete).toBe(true);
  });
});
