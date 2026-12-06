import { isValidUuid } from "@/lib/projects.validation";
import { inspectFieldsForSecrets } from "@/lib/secret-guard";

export const IMPORTANT_DATE_TYPES = [
  "domain_expiry",
  "plan_review",
  "other",
] as const;

export type ImportantDateType = (typeof IMPORTANT_DATE_TYPES)[number];

export const IMPORTANT_DATE_TYPE_LABELS: Record<ImportantDateType, string> = {
  domain_expiry: "Domain expiry",
  plan_review: "Plan review",
  other: "Other",
};

export interface ImportantDateInput {
  type: ImportantDateType;
  date: string;
  note: string;
  projectId: string;
  serviceId: string;
}

export interface NormalizedImportantDateInput {
  type: ImportantDateType;
  date: string;
  note: string;
  projectId: string | null;
  serviceId: string | null;
}

export interface ImportantDateRecord {
  id: string;
  type: ImportantDateType;
  date: string;
  note: string;
  projectId: string | null;
  projectName: string | null;
  serviceId: string | null;
  serviceName: string | null;
  createdAt: string;
  updatedAt: string;
}

export type ImportantDateValidationField = keyof ImportantDateInput;

export type ImportantDateValidationResult =
  | { ok: true; data: NormalizedImportantDateInput }
  | { ok: false; error: string; field?: ImportantDateValidationField };

const PLAIN_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

function parsePlainDateParts(
  ymd: string,
): { year: number; month: number; day: number } | null {
  const match = PLAIN_DATE_REGEX.exec(ymd);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return null;
  }

  const utc = new Date(Date.UTC(year, month - 1, day));
  if (
    utc.getUTCFullYear() !== year ||
    utc.getUTCMonth() !== month - 1 ||
    utc.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

export function isValidPlainDate(value: unknown): value is string {
  if (typeof value !== "string") return false;
  return parsePlainDateParts(value.trim()) !== null;
}

export function getTodayInLagos(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function diffPlainDates(targetYmd: string, todayYmd: string): number {
  const target = parsePlainDateParts(targetYmd);
  const today = parsePlainDateParts(todayYmd);
  if (!target || !today) {
    return 0;
  }

  const targetMs = Date.UTC(target.year, target.month - 1, target.day);
  const todayMs = Date.UTC(today.year, today.month - 1, today.day);
  return Math.round((targetMs - todayMs) / 86_400_000);
}

export function formatPlainDateLagos(ymd: string): string {
  const parts = parsePlainDateParts(ymd);
  if (!parts) return ymd;

  // Use noon UTC so Africa/Lagos (UTC+1) stays cleanly on the exact same calendar day.
  const noonUtc = new Date(Date.UTC(parts.year, parts.month - 1, parts.day, 12));
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(noonUtc);
}

export type DateUrgency = "overdue" | "today" | "soon" | "upcoming";

export function describeDateCountdown(
  targetYmd: string,
  todayYmd: string,
): { urgency: DateUrgency; daysDiff: number; label: string } {
  const daysDiff = diffPlainDates(targetYmd, todayYmd);

  if (daysDiff < 0) {
    const overdueDays = Math.abs(daysDiff);
    return {
      urgency: "overdue",
      daysDiff,
      label:
        overdueDays === 1
          ? "1 day overdue"
          : `${overdueDays} days overdue`,
    };
  }

  if (daysDiff === 0) {
    return {
      urgency: "today",
      daysDiff,
      label: "Today",
    };
  }

  if (daysDiff === 1) {
    return {
      urgency: "soon",
      daysDiff,
      label: "Tomorrow",
    };
  }

  if (daysDiff <= 14) {
    return {
      urgency: "soon",
      daysDiff,
      label: `In ${daysDiff} days`,
    };
  }

  return {
    urgency: "upcoming",
    daysDiff,
    label: `In ${daysDiff} days`,
  };
}

function asTrimmedString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function validateImportantDateInput(
  raw: unknown,
): ImportantDateValidationResult {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Date details are required." };
  }

  const record = raw as Record<string, unknown>;
  const rawType =
    record.type === undefined || record.type === "" ? "other" : record.type;
  const date = asTrimmedString(record.date);
  const note = asTrimmedString(record.note);
  const rawProjectId = asTrimmedString(record.projectId);
  const rawServiceId = asTrimmedString(record.serviceId);

  if (
    typeof rawType !== "string" ||
    !(IMPORTANT_DATE_TYPES as readonly string[]).includes(rawType)
  ) {
    return { ok: false, field: "type", error: "Select a valid date type." };
  }

  if (!isValidPlainDate(date)) {
    return {
      ok: false,
      field: "date",
      error: "Enter a valid calendar date (YYYY-MM-DD).",
    };
  }

  if (!note) {
    return {
      ok: false,
      field: "note",
      error: "Add a short reminder note (e.g. wishcanvas.app renewal).",
    };
  }
  if (note.length > 500) {
    return {
      ok: false,
      field: "note",
      error: "Note must be 500 characters or fewer.",
    };
  }

  const secretCheck = inspectFieldsForSecrets({ note });
  if (secretCheck.blocked) {
    return {
      ok: false,
      field: secretCheck.field,
      error: secretCheck.reason,
    };
  }

  let projectId: string | null = null;
  if (rawProjectId) {
    if (!isValidUuid(rawProjectId)) {
      return {
        ok: false,
        field: "projectId",
        error: "Select a valid project.",
      };
    }
    projectId = rawProjectId;
  }

  let serviceId: string | null = null;
  if (rawServiceId) {
    if (!isValidUuid(rawServiceId)) {
      return {
        ok: false,
        field: "serviceId",
        error: "Select a valid service.",
      };
    }
    serviceId = rawServiceId;
  }

  return {
    ok: true,
    data: {
      type: rawType as ImportantDateType,
      date,
      note,
      projectId,
      serviceId,
    },
  };
}
