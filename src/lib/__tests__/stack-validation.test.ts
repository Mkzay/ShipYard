import { describe, expect, it } from "vitest";
import {
  buildPlannedVsActualDiff,
  inferServiceKindFromLayer,
  validateStackEntryInput,
  type StackEntryRecord,
} from "../stack.validation";

const PROJECT_ID = "550e8400-e29b-41d4-a716-446655440000";

function makeEntry(
  overrides: Partial<StackEntryRecord>,
): StackEntryRecord {
  return {
    id: "660e8400-e29b-41d4-a716-446655440000",
    projectId: PROJECT_ID,
    serviceId: "770e8400-e29b-41d4-a716-446655440000",
    serviceName: "Neon",
    serviceKind: "database",
    layer: "database",
    customLayerLabel: null,
    plan: "free",
    state: "actual",
    notes: "",
    createdAt: "2026-12-02T10:00:00.000Z",
    updatedAt: "2026-12-02T10:00:00.000Z",
    ...overrides,
  };
}

describe("validateStackEntryInput", () => {
  it("accepts a standard layer entry and infers service kind", () => {
    const res = validateStackEntryInput({
      projectId: PROJECT_ID,
      layer: "database",
      customLayerLabel: "",
      serviceName: "  Neon  ",
      plan: "free",
      state: "actual",
      notes: "Primary Postgres cluster",
    });

    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.serviceName).toBe("Neon");
      expect(res.data.serviceKind).toBe("database");
      expect(res.data.customLayerLabel).toBeNull();
    }
  });

  it("requires customLayerLabel when layer is other", () => {
    const missing = validateStackEntryInput({
      projectId: PROJECT_ID,
      layer: "other",
      customLayerLabel: "   ",
      serviceName: "Cloudflare R2",
      plan: "free",
      state: "planned",
      notes: "",
    });
    expect(missing.ok).toBe(false);
    if (!missing.ok) expect(missing.field).toBe("customLayerLabel");

    const valid = validateStackEntryInput({
      projectId: PROJECT_ID,
      layer: "other",
      customLayerLabel: "Object storage",
      serviceName: "Cloudflare R2",
      plan: "free",
      state: "planned",
      notes: "",
    });
    expect(valid.ok).toBe(true);
    if (valid.ok) {
      expect(valid.data.customLayerLabel).toBe("Object storage");
    }
  });

  it("blocks secrets in stack notes and service names", () => {
    const secretNote = validateStackEntryInput({
      projectId: PROJECT_ID,
      layer: "database",
      customLayerLabel: "",
      serviceName: "Neon",
      plan: "free",
      state: "actual",
      notes: "postgres://admin:supersecret@ep-cool.neon.tech/shipyard",
    });
    expect(secretNote.ok).toBe(false);
    if (!secretNote.ok) expect(secretNote.field).toBe("notes");

    const secretService = validateStackEntryInput({
      projectId: PROJECT_ID,
      layer: "payments",
      customLayerLabel: "",
      serviceName: ["sk", "live", "51N9xExampleKeyValue987654321"].join("_"),
      plan: "paid",
      state: "actual",
      notes: "",
    });
    expect(secretService.ok).toBe(false);
    if (!secretService.ok) expect(secretService.field).toBe("serviceName");
  });
});

describe("inferServiceKindFromLayer", () => {
  it("maps stack layers to canonical service kinds", () => {
    expect(inferServiceKindFromLayer("frontend_host")).toBe("host");
    expect(inferServiceKindFromLayer("backend_host")).toBe("host");
    expect(inferServiceKindFromLayer("database")).toBe("database");
    expect(inferServiceKindFromLayer("payments")).toBe("payments");
    expect(inferServiceKindFromLayer("ai_provider")).toBe("ai");
    expect(inferServiceKindFromLayer("uptime_monitor")).toBe("monitoring");
    expect(inferServiceKindFromLayer("domain_dns")).toBe("domain");
  });
});

describe("buildPlannedVsActualDiff", () => {
  it("classifies matched, drifted, planned_only, and unplanned layers", () => {
    const entries: StackEntryRecord[] = [
      // Matched database
      makeEntry({
        id: "1",
        layer: "database",
        serviceName: "Neon",
        state: "planned",
      }),
      makeEntry({
        id: "2",
        layer: "database",
        serviceName: "neon",
        state: "actual",
      }),
      // Drifted payments (Paystack -> Bachs)
      makeEntry({
        id: "3",
        layer: "payments",
        serviceName: "Paystack",
        state: "planned",
      }),
      makeEntry({
        id: "4",
        layer: "payments",
        serviceName: "Bachs",
        state: "actual",
      }),
      // Planned only AI
      makeEntry({
        id: "5",
        layer: "ai_provider",
        serviceName: "Gemini",
        state: "planned",
      }),
      // Unplanned uptime monitor
      makeEntry({
        id: "6",
        layer: "uptime_monitor",
        serviceName: "Uptime.io",
        state: "actual",
      }),
      // Distinct custom "other" layers stay separate
      makeEntry({
        id: "7",
        layer: "other",
        customLayerLabel: "Object storage",
        serviceName: "Cloudflare R2",
        state: "planned",
      }),
      makeEntry({
        id: "8",
        layer: "other",
        customLayerLabel: "Realtime pub/sub",
        serviceName: "Socket.IO",
        state: "actual",
      }),
    ];

    const diff = buildPlannedVsActualDiff(entries);

    expect(diff.counts).toEqual({
      matched: 1,
      drifted: 1,
      plannedOnly: 2,
      unplanned: 2,
    });
    expect(diff.rows.find((r) => r.layer === "database")?.status).toBe(
      "matched",
    );
    expect(diff.rows.find((r) => r.layer === "payments")?.status).toBe(
      "drifted",
    );
    expect(diff.rows.find((r) => r.layer === "ai_provider")?.status).toBe(
      "planned_only",
    );
    expect(diff.rows.find((r) => r.layer === "uptime_monitor")?.status).toBe(
      "unplanned",
    );
    expect(diff.rows.filter((r) => r.layer === "other")).toHaveLength(2);
  });
});
