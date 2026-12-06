import { describe, expect, it } from "vitest";
import {
  SPEC_SEED_PROJECTS,
  cleanNotionCellValue,
  mapFuzzyLayer,
  mapNotionSize,
  mapNotionStatus,
  normalizeNameKey,
  parseCsv,
  parseProjectsCsv,
  parseStackCsv,
  serializeCsv,
} from "../import-export";
import { validateProjectInput } from "../projects.validation";
import { inspectForSecrets } from "../secret-guard";

describe("parseCsv & serializeCsv", () => {
  it("handles BOM, CRLF, quoted commas, escaped quotes, and multiline notes", () => {
    const csv =
      '\uFEFFName,Notes\r\n"WishCanvas","Line 1, ""quoted""\nLine 2"\r\nProvisions,Clean note\r\n';
    const parsed = parseCsv(csv);
    expect(parsed).toEqual([
      ["Name", "Notes"],
      ["WishCanvas", 'Line 1, "quoted"\nLine 2'],
      ["Provisions", "Clean note"],
    ]);

    const reserialized = serializeCsv(parsed[0]!, parsed.slice(1));
    expect(parseCsv(reserialized)).toEqual(parsed);
  });
});

describe("Notion cell cleaning & mappers", () => {
  it("strips Notion relation URLs and maps statuses, sizes, and fuzzy layers", () => {
    expect(
      cleanNotionCellValue(
        "Neon (https://www.notion.so/Neon-8c075119613f42d591cd2011a028383f)",
      ),
    ).toBe("Neon");
    expect(mapNotionStatus("Active")).toBe("building");
    expect(mapNotionStatus("Parked")).toBe("paused");
    expect(mapNotionStatus("Done")).toBe("done");
    expect(mapNotionSize("Large")).toBe("big");
    expect(mapNotionSize("S")).toBe("small");

    expect(mapFuzzyLayer("DB")).toEqual({
      layer: "database",
      customLayerLabel: "",
    });
    expect(mapFuzzyLayer("Domain and DNS")).toEqual({
      layer: "domain_dns",
      customLayerLabel: "",
    });
    expect(mapFuzzyLayer("Queue Broker")).toEqual({
      layer: "other",
      customLayerLabel: "Queue Broker",
    });
  });
});

describe("parseProjectsCsv", () => {
  it("maps Notion Project Board columns and blocks rows with secrets", () => {
    const csv = [
      "Order,Name,Status,Size,Category,Timebox,Next Step,Done Criteria,Ship By",
      "1,WishCanvas,Live,Big,Consumer,4w,Verify Bachs,Checkout works,2026-12-10",
      "2,EidRecap,Active,Small,Consumer,1w,Build UI,Deployed,2026-12-20",
      `3,BadProject,Parked,Medium,Utility,,${["sk", "live", "51N9xExampleKeyValue987654321"].join("_")},`,
    ].join("\n");

    const result = parseProjectsCsv(csv);
    expect(result.valid).toHaveLength(2);
    expect(result.valid[0]?.name).toBe("WishCanvas");
    expect(result.valid[0]?.status).toBe("live");
    expect(result.valid[0]?.size).toBe("big");
    expect(result.valid[0]?.notes).toContain("Next step: Verify Bachs");
    expect(result.valid[1]?.status).toBe("building");

    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]?.rowNumber).toBe(4);
    expect(result.errors[0]?.name).toBe("BadProject");
  });
});

describe("parseStackCsv", () => {
  it("parses tech stack rows, strips Notion URLs, and blocks secrets", () => {
    const csv = [
      "Project,Layer,Service,Plan,State,Notes",
      "WishCanvas (https://app.notion.com/p/wishcanvas),DB,Neon (https://www.notion.so/neon),Free,Actual,Primary Postgres",
      "Wahala,Realtime,Socket.IO,Free,Actual,Realtime transport",
      "BadProj,Email,Resend,Free,Actual,re_AbCdEfGhIjKlMnOpQrStUvWxYz123456",
    ].join("\n");

    const result = parseStackCsv(csv);
    expect(result.valid).toHaveLength(2);
    expect(result.valid[0]?.projectName).toBe("WishCanvas");
    expect(result.valid[0]?.serviceName).toBe("Neon");
    expect(result.valid[0]?.layer).toBe("database");
    expect(result.valid[1]?.layer).toBe("other");
    expect(result.valid[1]?.customLayerLabel).toBe("Realtime");

    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]?.rowNumber).toBe(4);
  });
});

describe("SPEC_SEED_PROJECTS integrity", () => {
  it("has unique normalized project names and passes validation + Secret Guard", () => {
    const seen = new Set<string>();
    for (const seed of SPEC_SEED_PROJECTS) {
      const key = normalizeNameKey(seed.name);
      expect(seen.has(key), `Duplicate seed project: ${seed.name}`).toBe(false);
      seen.add(key);

      const validated = validateProjectInput({
        name: seed.name,
        description: seed.description,
        status: seed.status,
        size: seed.size,
        category: seed.category,
        liveUrl: seed.liveUrl ?? "",
        repoUrl: "",
        notes: seed.notes,
      });
      expect(validated.ok, `Invalid seed project ${seed.name}`).toBe(true);

      for (const item of seed.stack) {
        expect(inspectForSecrets(item.serviceName).blocked).toBe(false);
        expect(inspectForSecrets(item.notes).blocked).toBe(false);
      }
    }
  });
});
