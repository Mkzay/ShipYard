import { describe, expect, it } from "vitest";
import {
  addDaysToPlainDate,
  addYearsToPlainDate,
  buildMonthGrid,
  formatPlainDate,
  parsePlainDate,
  shiftMonth,
} from "@/lib/calendar";

describe("parsePlainDate", () => {
  it("parses valid calendar dates including leap days", () => {
    expect(parsePlainDate("2027-03-12")).toEqual({
      year: 2027,
      month: 3,
      day: 12,
    });
    expect(parsePlainDate("2028-02-29")).toEqual({
      year: 2028,
      month: 2,
      day: 29,
    });
  });

  it("rejects impossible calendar dates and malformed strings", () => {
    expect(parsePlainDate("2026-02-29")).toBeNull();
    expect(parsePlainDate("2026-04-31")).toBeNull();
    expect(parsePlainDate("12/03/2027")).toBeNull();
    expect(parsePlainDate("")).toBeNull();
  });
});

describe("formatPlainDate", () => {
  it("formats zero-padded YYYY-MM-DD dates", () => {
    expect(formatPlainDate(2026, 3, 7)).toBe("2026-03-07");
  });
});

describe("addDaysToPlainDate and addYearsToPlainDate", () => {
  it("adds days across month and year boundaries without timezone drift", () => {
    expect(addDaysToPlainDate("2026-12-20", 30)).toBe("2027-01-19");
    expect(addDaysToPlainDate("2027-03-01", -1)).toBe("2027-02-28");
  });

  it("adds years and clamps Feb 29 on non-leap target years", () => {
    expect(addYearsToPlainDate("2026-12-06", 1)).toBe("2027-12-06");
    expect(addYearsToPlainDate("2028-02-29", 1)).toBe("2029-02-28");
  });
});

describe("shiftMonth", () => {
  it("shifts across December/January year boundaries cleanly", () => {
    expect(shiftMonth(2026, 12, 1)).toEqual({ year: 2027, month: 1 });
    expect(shiftMonth(2027, 1, -1)).toEqual({ year: 2026, month: 12 });
    expect(shiftMonth(2026, 12, -14)).toEqual({ year: 2025, month: 10 });
  });
});

describe("buildMonthGrid", () => {
  it("returns 42 Monday-first cells and marks March 1, 2027 as Monday", () => {
    const grid = buildMonthGrid(2027, 3);
    expect(grid).toHaveLength(42);
    expect(grid[0]).toEqual({
      date: "2027-03-01",
      day: 1,
      inCurrentMonth: true,
    });
    expect(grid[30]).toEqual({
      date: "2027-03-31",
      day: 31,
      inCurrentMonth: true,
    });
    expect(grid[31]).toEqual({
      date: "2027-04-01",
      day: 1,
      inCurrentMonth: false,
    });
  });

  it("includes leading days from the previous month when the 1st is not Monday", () => {
    const grid = buildMonthGrid(2026, 12); // Dec 1, 2026 is Tuesday
    expect(grid).toHaveLength(42);
    expect(grid[0]).toEqual({
      date: "2026-11-30",
      day: 30,
      inCurrentMonth: false,
    });
    expect(grid[1]).toEqual({
      date: "2026-12-01",
      day: 1,
      inCurrentMonth: true,
    });
  });
});
