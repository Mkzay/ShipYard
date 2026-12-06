import { describe, expect, it } from "vitest";
import {
  describeDateCountdown,
  diffPlainDates,
  formatPlainDateLagos,
  getTodayInLagos,
  isValidPlainDate,
  validateImportantDateInput,
} from "../dates.validation";

const PROJECT_ID = "550e8400-e29b-41d4-a716-446655440000";
const SERVICE_ID = "660e8400-e29b-41d4-a716-446655440000";

describe("plain date utilities (Africa/Lagos)", () => {
  it("validates real calendar dates and rejects impossible dates", () => {
    expect(isValidPlainDate("2026-12-06")).toBe(true);
    expect(isValidPlainDate("2024-02-29")).toBe(true);
    expect(isValidPlainDate("2026-02-29")).toBe(false);
    expect(isValidPlainDate("2026-13-01")).toBe(false);
    expect(isValidPlainDate("2026-12-06T10:00:00Z")).toBe(false);
  });

  it("computes today in Africa/Lagos across UTC midnight boundary", () => {
    // 23:30 UTC on Dec 6 is 00:30 WAT on Dec 7 in Africa/Lagos (UTC+1).
    const utcLateNight = new Date("2026-12-06T23:30:00.000Z");
    expect(getTodayInLagos(utcLateNight)).toBe("2026-12-07");
  });

  it("calculates day diffs, Lagos formatting, and countdown labels", () => {
    expect(diffPlainDates("2026-12-14", "2026-12-06")).toBe(8);
    expect(formatPlainDateLagos("2026-12-14")).toContain("Dec 2026");

    expect(describeDateCountdown("2026-12-04", "2026-12-06")).toEqual({
      urgency: "overdue",
      daysDiff: -2,
      label: "2 days overdue",
    });
    expect(describeDateCountdown("2026-12-06", "2026-12-06").urgency).toBe(
      "today",
    );
    expect(describeDateCountdown("2026-12-14", "2026-12-06").urgency).toBe(
      "soon",
    );
    expect(describeDateCountdown("2027-01-20", "2026-12-06").urgency).toBe(
      "upcoming",
    );
  });
});

describe("validateImportantDateInput", () => {
  it("accepts valid full and minimal inputs", () => {
    const full = validateImportantDateInput({
      type: "domain_expiry",
      date: "2026-12-14",
      note: "wishcanvas.app domain renewal",
      projectId: PROJECT_ID,
      serviceId: SERVICE_ID,
    });
    expect(full.ok).toBe(true);

    const minimal = validateImportantDateInput({
      type: "plan_review",
      date: "2026-12-28",
      note: "Check Render free-tier hours",
      projectId: "",
      serviceId: "",
    });
    expect(minimal.ok).toBe(true);
    if (minimal.ok) {
      expect(minimal.data.projectId).toBeNull();
      expect(minimal.data.serviceId).toBeNull();
    }
  });

  it("rejects missing note, invalid date, and secret leaks in note", () => {
    const noNote = validateImportantDateInput({
      type: "other",
      date: "2026-12-14",
      note: " ",
      projectId: "",
      serviceId: "",
    });
    expect(noNote.ok).toBe(false);
    if (!noNote.ok) expect(noNote.field).toBe("note");

    const badDate = validateImportantDateInput({
      type: "domain_expiry",
      date: "2026-02-30",
      note: "Invalid day",
      projectId: "",
      serviceId: "",
    });
    expect(badDate.ok).toBe(false);
    if (!badDate.ok) expect(badDate.field).toBe("date");

    const secretNote = validateImportantDateInput({
      type: "plan_review",
      date: "2026-12-20",
      note: `Rotate ${["sk", "live", "51N9xExampleKeyValue987654321"].join("_")}`,
      projectId: "",
      serviceId: "",
    });
    expect(secretNote.ok).toBe(false);
    if (!secretNote.ok) expect(secretNote.field).toBe("note");
  });
});
