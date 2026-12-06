export interface CalendarCell {
  date: string;
  day: number;
  inCurrentMonth: boolean;
}

export const WEEKDAY_LABELS = [
  "Mo",
  "Tu",
  "We",
  "Th",
  "Fr",
  "Sa",
  "Su",
] as const;

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export const MONTH_SHORT_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const PLAIN_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Formats a 1-indexed calendar date tuple as strict `YYYY-MM-DD`.
 */
export function formatPlainDate(
  year: number,
  month: number,
  day: number,
): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/**
 * Parses and strictly validates a `YYYY-MM-DD` calendar date string.
 * Rejects impossible dates such as `2026-02-29` or `2026-04-31`.
 */
export function parsePlainDate(
  ymd: string | null | undefined,
): { year: number; month: number; day: number } | null {
  if (!ymd) return null;
  const match = PLAIN_DATE_RE.exec(ymd.trim());
  if (!match) return null;

  const [, rawYear, rawMonth, rawDay] = match;
  if (!rawYear || !rawMonth || !rawDay) return null;

  const year = Number.parseInt(rawYear, 10);
  const month = Number.parseInt(rawMonth, 10);
  const day = Number.parseInt(rawDay, 10);
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const probe = new Date(Date.UTC(year, month - 1, day));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() + 1 !== month ||
    probe.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

/**
 * Adds a signed day delta using pure UTC calendar math without local timezone shifts.
 */
export function addDaysToPlainDate(ymd: string, days: number): string {
  const parsed = parsePlainDate(ymd);
  if (!parsed) {
    throw new Error(`Invalid plain date: ${ymd}`);
  }
  const probe = new Date(
    Date.UTC(parsed.year, parsed.month - 1, parsed.day + days),
  );
  return formatPlainDate(
    probe.getUTCFullYear(),
    probe.getUTCMonth() + 1,
    probe.getUTCDate(),
  );
}

/**
 * Adds a signed year delta, clamping Feb 29 to Feb 28 when the target year is not a leap year.
 */
export function addYearsToPlainDate(ymd: string, years: number): string {
  const parsed = parsePlainDate(ymd);
  if (!parsed) {
    throw new Error(`Invalid plain date: ${ymd}`);
  }
  const targetYear = parsed.year + years;
  const maxDayInMonth = new Date(
    Date.UTC(targetYear, parsed.month, 0),
  ).getUTCDate();
  return formatPlainDate(
    targetYear,
    parsed.month,
    Math.min(parsed.day, maxDayInMonth),
  );
}

/**
 * Shifts a 1-indexed `{ year, month }` tuple by `delta` months across year boundaries.
 */
export function shiftMonth(
  year: number,
  month: number,
  delta: number,
): { year: number; month: number } {
  const totalMonths = year * 12 + (month - 1) + delta;
  const nextYear = Math.floor(totalMonths / 12);
  const nextMonthIndex = ((totalMonths % 12) + 12) % 12;
  return {
    year: nextYear,
    month: nextMonthIndex + 1,
  };
}

/**
 * Builds a fixed 42-cell (6x7, Monday-first) month grid so the calendar height stays steady.
 */
export function buildMonthGrid(year: number, month: number): CalendarCell[] {
  const firstOfMonth = new Date(Date.UTC(year, month - 1, 1));
  const sundayFirstDay = firstOfMonth.getUTCDay();
  const leadingOffset = (sundayFirstDay + 6) % 7;

  const gridStart = new Date(Date.UTC(year, month - 1, 1 - leadingOffset));
  const cells: CalendarCell[] = [];

  for (let i = 0; i < 42; i += 1) {
    const cellDate = new Date(
      Date.UTC(
        gridStart.getUTCFullYear(),
        gridStart.getUTCMonth(),
        gridStart.getUTCDate() + i,
      ),
    );
    const cellYear = cellDate.getUTCFullYear();
    const cellMonth = cellDate.getUTCMonth() + 1;
    const cellDay = cellDate.getUTCDate();

    cells.push({
      date: formatPlainDate(cellYear, cellMonth, cellDay),
      day: cellDay,
      inCurrentMonth: cellYear === year && cellMonth === month,
    });
  }

  return cells;
}
