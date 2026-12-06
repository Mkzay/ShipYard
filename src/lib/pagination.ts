export const DEFAULT_PROJECTS_PAGE_SIZE = 10;
export const DEFAULT_PAGE_SIZE = 10;
export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;
export type PageSizeOption = (typeof PAGE_SIZE_OPTIONS)[number];

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
  hasPrev: boolean;
  hasNext: boolean;
}

/**
 * Normalizes a page-size input against the allowed `PAGE_SIZE_OPTIONS`.
 */
export function normalizePageSize(
  raw: unknown,
  fallback: number = DEFAULT_PAGE_SIZE,
): number {
  let parsed: number | null = null;
  if (typeof raw === "number" && Number.isInteger(raw)) {
    parsed = raw;
  } else if (typeof raw === "string" && /^\d+$/.test(raw.trim())) {
    parsed = Number.parseInt(raw.trim(), 10);
  }

  if (parsed !== null && (PAGE_SIZE_OPTIONS as readonly number[]).includes(parsed)) {
    return parsed;
  }
  return fallback;
}

/**
 * Builds a compact pagination button sequence with `"ellipsis"` gaps for larger page counts.
 */
export function buildPageRange(
  currentPage: number,
  totalPages: number,
): Array<number | "ellipsis"> {
  if (totalPages <= 1) return [1];
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }

  const safeCurrent = Math.min(Math.max(1, currentPage), totalPages);
  const pages: Array<number | "ellipsis"> = [1];

  let windowStart = Math.max(2, safeCurrent - 1);
  let windowEnd = Math.min(totalPages - 1, safeCurrent + 1);

  if (safeCurrent <= 3) {
    windowStart = 2;
    windowEnd = 4;
  } else if (safeCurrent >= totalPages - 2) {
    windowStart = totalPages - 3;
    windowEnd = totalPages - 1;
  }

  if (windowStart > 2) {
    pages.push("ellipsis");
  }

  for (let p = windowStart; p <= windowEnd; p += 1) {
    pages.push(p);
  }

  if (windowEnd < totalPages - 1) {
    pages.push("ellipsis");
  }

  pages.push(totalPages);
  return pages;
}

export function paginateItems<T>(
  items: readonly T[],
  requestedPage: number,
  pageSize: number = DEFAULT_PROJECTS_PAGE_SIZE,
): PaginatedResult<T> {
  const safePageSize =
    Number.isFinite(pageSize) && pageSize >= 1 ? Math.floor(pageSize) : 10;
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));

  const parsedPage =
    Number.isFinite(requestedPage) && requestedPage >= 1
      ? Math.floor(requestedPage)
      : 1;
  const page = Math.min(parsedPage, totalPages);

  if (totalItems === 0) {
    return {
      items: [],
      page: 1,
      pageSize: safePageSize,
      totalItems: 0,
      totalPages: 1,
      startIndex: 0,
      endIndex: 0,
      hasPrev: false,
      hasNext: false,
    };
  }

  const offset = (page - 1) * safePageSize;
  const sliced = items.slice(offset, offset + safePageSize);

  return {
    items: sliced,
    page,
    pageSize: safePageSize,
    totalItems,
    totalPages,
    startIndex: offset + 1,
    endIndex: offset + sliced.length,
    hasPrev: page > 1,
    hasNext: page < totalPages,
  };
}
