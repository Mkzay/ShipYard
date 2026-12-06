import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import {
  addDaysToPlainDate,
  addYearsToPlainDate,
  buildMonthGrid,
  MONTH_NAMES,
  MONTH_SHORT_NAMES,
  parsePlainDate,
  shiftMonth,
  WEEKDAY_LABELS,
} from "@/lib/calendar";
import { formatPlainDateLagos } from "@/lib/dates.validation";

interface HarborCalendarIconProps {
  active?: boolean;
  size?: number;
  className?: string;
}

/**
 * Custom geometric Harbor Control date-picker emblem with nautical binding rings
 * and a coral target pip replacing the generic browser date glyph.
 */
export function HarborCalendarIcon({
  active = false,
  size = 18,
  className = "",
}: HarborCalendarIconProps) {
  const accent = active ? "#E8604C" : "currentColor";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Binding posts */}
      <path
        d="M6.5 2.25V5M13.5 2.25V5"
        stroke={accent}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      {/* Calendar body frame */}
      <rect
        x="2.5"
        y="3.75"
        width="15"
        height="13.75"
        rx="3.25"
        fill="var(--card)"
        stroke={accent}
        strokeWidth="1.5"
      />
      {/* Top header band */}
      <path
        d="M2.5 7.25C2.5 5.317 4.067 3.75 6 3.75H14C15.933 3.75 17.5 5.317 17.5 7.25V8.1H2.5V7.25Z"
        fill={active ? "#E8604C" : "var(--navy)"}
      />
      {/* 3x2 day matrix with coral renewal beacon dot */}
      <circle cx="6.25" cy="11.2" r="1.05" fill="var(--ink-muted)" fillOpacity="0.45" />
      <circle cx="10" cy="11.2" r="1.05" fill="var(--ink-muted)" fillOpacity="0.45" />
      <circle cx="13.75" cy="11.2" r="1.25" fill="#E8604C" />
      <circle cx="6.25" cy="14.4" r="1.05" fill="var(--ink-muted)" fillOpacity="0.45" />
      <circle cx="10" cy="14.4" r="1.05" fill="var(--ink-muted)" fillOpacity="0.45" />
      <circle cx="13.75" cy="14.4" r="1.05" fill="var(--ink-muted)" fillOpacity="0.45" />
    </svg>
  );
}

interface CustomDatePickerProps {
  id?: string;
  ariaLabel?: string;
  value: string;
  onChange: (value: string) => void;
  todayLagos: string;
  placeholder?: string;
  disabled?: boolean;
  error?: boolean;
  className?: string;
}

const POPOVER_WIDTH = 304;
const POPOVER_ESTIMATED_HEIGHT = 356;

/**
 * Custom Harbor Control calendar date picker replacing native `<input type="date">`.
 * Portals its calendar panel to `document.body` at z-[80] so it is never clipped inside
 * scrollable modal dialogs and provides fast month/year switching plus renewal quick presets.
 */
export function CustomDatePicker({
  id,
  ariaLabel,
  value,
  onChange,
  todayLagos,
  placeholder = "Choose a date...",
  disabled = false,
  error = false,
  className = "",
}: CustomDatePickerProps) {
  const generatedId = useId();
  const triggerId = id ?? `${generatedId}-date-trigger`;
  const dialogId = `${generatedId}-date-popover`;

  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"days" | "months">("days");

  const resolvedAnchor =
    parsePlainDate(value) ?? parsePlainDate(todayLagos) ?? { year: 2026, month: 12, day: 1 };
  const [viewCursor, setViewCursor] = useState<{ year: number; month: number }>({
    year: resolvedAnchor.year,
    month: resolvedAnchor.month,
  });

  const [coords, setCoords] = useState<{ top: number; left: number; width: number }>({
    top: 0,
    left: 0,
    width: POPOVER_WIDTH,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const updatePopoverPosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el || typeof window === "undefined") return;

    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(Math.max(rect.width, POPOVER_WIDTH), vw - 24);

    let left = rect.left;
    if (left + width > vw - 12) {
      left = Math.max(12, vw - width - 12);
    }
    if (left < 12) {
      left = 12;
    }

    const spaceBelow = vh - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    let top = rect.bottom + 8;
    if (spaceBelow < POPOVER_ESTIMATED_HEIGHT && spaceAbove > spaceBelow) {
      top = Math.max(12, rect.top - POPOVER_ESTIMATED_HEIGHT - 8);
    } else if (top + POPOVER_ESTIMATED_HEIGHT > vh - 12) {
      top = Math.max(12, vh - POPOVER_ESTIMATED_HEIGHT - 12);
    }

    setCoords({ top, left, width });
  }, []);

  function openCalendar() {
    if (disabled) return;
    const anchor =
      parsePlainDate(value) ?? parsePlainDate(todayLagos) ?? { year: 2026, month: 12, day: 1 };
    setViewCursor({ year: anchor.year, month: anchor.month });
    setViewMode("days");
    updatePopoverPosition();
    setOpen(true);
  }

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(e: MouseEvent | TouchEvent) {
      const target = e.target as Node | null;
      if (!target) return;
      if (triggerRef.current?.contains(target)) return;
      if (popoverRef.current?.contains(target)) return;
      setOpen(false);
    }

    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
      }
    }

    function handleViewportChange() {
      updatePopoverPosition();
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    window.addEventListener("keydown", handleEscape, true);
    window.addEventListener("resize", handleViewportChange);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      window.removeEventListener("keydown", handleEscape, true);
      window.removeEventListener("resize", handleViewportChange);
    };
  }, [open, updatePopoverPosition]);

  function selectDate(nextDate: string) {
    onChange(nextDate);
    setOpen(false);
  }

  const parsedValue = parsePlainDate(value);
  const displayLabel = parsedValue ? formatPlainDateLagos(value) : placeholder;
  const cells = buildMonthGrid(viewCursor.year, viewCursor.month);
  const currentMonthLabel = `${MONTH_NAMES[viewCursor.month - 1]} ${viewCursor.year}`;

  const safeToday = parsePlainDate(todayLagos) ? todayLagos : "2026-12-06";
  const presets = [
    { label: "Today", date: safeToday },
    { label: "+30d", date: addDaysToPlainDate(safeToday, 30) },
    { label: "+90d", date: addDaysToPlainDate(safeToday, 90) },
    { label: "+1y", date: addYearsToPlainDate(safeToday, 1) },
  ];

  return (
    <div className={`relative ${className}`}>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        onClick={() => (open ? setOpen(false) : openCalendar())}
        className={`tactile-press flex w-full items-center justify-between gap-2 rounded-xl border bg-surface px-3.5 py-2 text-left text-sm font-medium text-ink focus:outline-none focus:ring-2 disabled:opacity-50 ${
          error
            ? "border-danger focus:ring-danger/20"
            : open
              ? "border-[var(--coral)] ring-2 ring-[var(--coral)]/20"
              : "border-border-strong hover:border-primary/60 focus:border-primary focus:ring-primary/20"
        }`}
      >
        <span
          className={`min-w-0 truncate whitespace-nowrap tabular-nums ${
            parsedValue ? "text-ink" : "text-ink-muted"
          }`}
        >
          {displayLabel}
        </span>

        <HarborCalendarIcon
          active={open}
          size={18}
          className={`shrink-0 transition-colors ${
            open
              ? "text-[var(--coral)]"
              : "text-[var(--navy)] dark:text-[#C9D6E6]"
          }`}
        />
      </button>

      {mounted && open
        ? createPortal(
            <div
              ref={popoverRef}
              id={dialogId}
              role="dialog"
              aria-label="Choose date"
              style={{ top: coords.top, left: coords.left, width: coords.width }}
              className="surface-popover popover-enter fixed z-[80] rounded-[18px] p-3.5"
            >
              {/* Popover Month/Year Header */}
              <div className="flex items-center justify-between gap-2 pb-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setViewMode((prev) => (prev === "days" ? "months" : "days"))
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-well/70 px-2.5 py-1 font-display text-sm font-bold text-ink hover:border-[var(--coral)]/60"
                >
                  <span>
                    {viewMode === "days"
                      ? currentMonthLabel
                      : `${viewCursor.year}`}
                  </span>
                </button>

                {parsedValue ? (
                  <span className="rounded-md border border-border bg-well/65 px-1.5 py-0.5 font-mono text-[10px] font-medium text-ink-muted tabular-nums">
                    {value}
                  </span>
                ) : null}

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={
                      viewMode === "days" ? "Previous month" : "Previous year"
                    }
                    onClick={() =>
                      setViewCursor((prev) =>
                        viewMode === "days"
                          ? shiftMonth(prev.year, prev.month, -1)
                          : { year: prev.year - 1, month: prev.month },
                      )
                    }
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-well/60 text-ink-muted hover:border-primary/50 hover:text-ink"
                  >
                    <CaretLeft size={14} weight="bold" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={
                      viewMode === "days" ? "Next month" : "Next year"
                    }
                    onClick={() =>
                      setViewCursor((prev) =>
                        viewMode === "days"
                          ? shiftMonth(prev.year, prev.month, 1)
                          : { year: prev.year + 1, month: prev.month },
                      )
                    }
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-well/60 text-ink-muted hover:border-primary/50 hover:text-ink"
                  >
                    <CaretRight size={14} weight="bold" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {viewMode === "months" ? (
                <div className="grid grid-cols-3 gap-1.5 py-1.5">
                  {MONTH_SHORT_NAMES.map((shortName, idx) => {
                    const monthNumber = idx + 1;
                    const isActiveMonth = monthNumber === viewCursor.month;
                    return (
                      <button
                        key={shortName}
                        type="button"
                        onClick={() => {
                          setViewCursor((prev) => ({
                            year: prev.year,
                            month: monthNumber,
                          }));
                          setViewMode("days");
                        }}
                        className={`rounded-lg px-2 py-2.5 font-mono text-xs font-medium transition-colors ${
                          isActiveMonth
                            ? "bg-[var(--navy)] text-[#FFFDF8]"
                            : "bg-well/55 text-ink hover:bg-well"
                        }`}
                      >
                        {shortName}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <>
                  {/* Weekday Labels */}
                  <div className="grid grid-cols-7 gap-1 pb-1 text-center">
                    {WEEKDAY_LABELS.map((wd) => (
                      <span
                        key={wd}
                        className="py-1 font-mono text-[10px] font-medium uppercase tracking-[0.04em] text-ink-muted"
                      >
                        {wd}
                      </span>
                    ))}
                  </div>

                  {/* Fixed 6x7 Calendar Matrix */}
                  <div className="grid grid-cols-7 gap-1">
                    {cells.map((cell) => {
                      const isSelected = cell.date === value;
                      const isToday = cell.date === safeToday;
                      return (
                        <button
                          key={cell.date}
                          type="button"
                          onClick={() => selectDate(cell.date)}
                          aria-label={formatPlainDateLagos(cell.date)}
                          aria-pressed={isSelected}
                          className={`relative flex h-9 w-full items-center justify-center rounded-lg font-mono text-xs tabular-nums transition-colors ${
                            isSelected
                              ? "bg-[var(--navy)] font-semibold text-[#FFFDF8] ring-2 ring-[var(--coral)]/45"
                              : isToday
                                ? "border border-[var(--coral)]/60 bg-[var(--highlight)] font-semibold text-ink"
                                : cell.inCurrentMonth
                                  ? "text-ink hover:bg-well"
                                  : "text-ink-muted/45 hover:bg-well hover:text-ink"
                          }`}
                        >
                          <span>{cell.day}</span>
                          {isSelected ? (
                            <span
                              aria-hidden="true"
                              className="absolute bottom-1 h-1 w-1 rounded-full bg-[var(--coral)]"
                            />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {/* Quick Horizon Presets */}
              <div className="mt-3 flex items-center justify-between gap-1.5 border-t border-border pt-2.5">
                {presets.map((preset) => {
                  const isActivePreset = value === preset.date;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        const parsed = parsePlainDate(preset.date);
                        if (parsed) {
                          setViewCursor({ year: parsed.year, month: parsed.month });
                        }
                        selectDate(preset.date);
                      }}
                      className={`flex-1 rounded-lg border px-2 py-1 font-mono text-[11px] font-medium transition-colors ${
                        isActivePreset
                          ? "border-[var(--coral)] bg-[var(--highlight)] text-ink"
                          : "border-border bg-well/65 text-ink-muted hover:border-primary/45 hover:text-ink"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
