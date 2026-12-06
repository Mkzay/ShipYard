import { describe, expect, it } from "vitest";
import { getTableColumns } from "drizzle-orm";
import {
  importantDates,
  projects,
  services,
  stackEntries,
} from "@/db/schema/app";

const FORBIDDEN_COLUMN_SUBSTRINGS = [
  "secret",
  "password",
  "apikey",
  "api_key",
  "token",
  "credential",
  "connection_string",
];

describe("v1 app schema guardrails", () => {
  it("contains all required v1 app tables without credential columns", () => {
    const tables = [
      { name: "projects", table: projects },
      { name: "services", table: services },
      { name: "stack_entries", table: stackEntries },
      { name: "important_dates", table: importantDates },
    ];

    for (const { name, table } of tables) {
      const cols = Object.keys(getTableColumns(table));
      expect(cols.length, `${name} should define columns`).toBeGreaterThan(0);

      for (const col of cols) {
        const lowered = col.toLowerCase();
        for (const forbidden of FORBIDDEN_COLUMN_SUBSTRINGS) {
          expect(
            lowered.includes(forbidden),
            `${name}.${col} must not store credentials`,
          ).toBe(false);
        }
      }
    }
  });
});
