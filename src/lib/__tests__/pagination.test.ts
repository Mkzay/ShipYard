import { describe, expect, it } from "vitest";
import {
  DEFAULT_PROJECTS_PAGE_SIZE,
  buildPageRange,
  normalizePageSize,
  paginateItems,
} from "@/lib/pagination";

describe("paginateItems", () => {
  it("slices page 1 and page 2 with accurate item bounds", () => {
    const data = Array.from({ length: 13 }, (_, idx) => `project-${idx + 1}`);

    const page1 = paginateItems(data, 1, DEFAULT_PROJECTS_PAGE_SIZE);
    expect(page1.items).toHaveLength(10);
    expect(page1.items[0]).toBe("project-1");
    expect(page1.items[9]).toBe("project-10");
    expect(page1.page).toBe(1);
    expect(page1.totalPages).toBe(2);
    expect(page1.startIndex).toBe(1);
    expect(page1.endIndex).toBe(10);
    expect(page1.hasPrev).toBe(false);
    expect(page1.hasNext).toBe(true);

    const page2 = paginateItems(data, 2, DEFAULT_PROJECTS_PAGE_SIZE);
    expect(page2.items).toEqual(["project-11", "project-12", "project-13"]);
    expect(page2.page).toBe(2);
    expect(page2.startIndex).toBe(11);
    expect(page2.endIndex).toBe(13);
    expect(page2.hasPrev).toBe(true);
    expect(page2.hasNext).toBe(false);
  });

  it("clamps invalid or out-of-range page numbers safely", () => {
    const data = ["a", "b", "c", "d", "e"];

    const tooLow = paginateItems(data, 0, 2);
    expect(tooLow.page).toBe(1);
    expect(tooLow.items).toEqual(["a", "b"]);

    const negative = paginateItems(data, -3, 2);
    expect(negative.page).toBe(1);

    const tooHigh = paginateItems(data, 99, 2);
    expect(tooHigh.page).toBe(3);
    expect(tooHigh.totalPages).toBe(3);
    expect(tooHigh.items).toEqual(["e"]);
    expect(tooHigh.startIndex).toBe(5);
    expect(tooHigh.endIndex).toBe(5);

    const nanPage = paginateItems(data, Number.NaN, 2);
    expect(nanPage.page).toBe(1);
  });

  it("handles exact multiples and empty arrays cleanly", () => {
    const exact = paginateItems(["a", "b", "c", "d"], 2, 2);
    expect(exact.totalPages).toBe(2);
    expect(exact.items).toEqual(["c", "d"]);
    expect(exact.hasNext).toBe(false);

    const empty = paginateItems([], 2, 10);
    expect(empty).toEqual({
      items: [],
      page: 1,
      pageSize: 10,
      totalItems: 0,
      totalPages: 1,
      startIndex: 0,
      endIndex: 0,
      hasPrev: false,
      hasNext: false,
    });
  });
});

describe("normalizePageSize", () => {
  it("accepts allowed preset numbers and strings, falling back cleanly", () => {
    expect(normalizePageSize(20)).toBe(20);
    expect(normalizePageSize("50")).toBe(50);
    expect(normalizePageSize(" 100 ")).toBe(100);
    expect(normalizePageSize("15")).toBe(10);
    expect(normalizePageSize(undefined, 20)).toBe(20);
    expect(normalizePageSize("abc")).toBe(10);
  });
});

describe("buildPageRange", () => {
  it("returns every page number when totalPages <= 7", () => {
    expect(buildPageRange(1, 1)).toEqual([1]);
    expect(buildPageRange(3, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(buildPageRange(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("inserts ellipsis cleanly for large page counts across start, middle, and end", () => {
    expect(buildPageRange(2, 12)).toEqual([1, 2, 3, 4, "ellipsis", 12]);
    expect(buildPageRange(6, 12)).toEqual([1, "ellipsis", 5, 6, 7, "ellipsis", 12]);
    expect(buildPageRange(11, 12)).toEqual([1, "ellipsis", 9, 10, 11, 12]);
  });
});
