import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { buildPageRange, PAGE_SIZE_OPTIONS } from "@/lib/pagination";
import { CustomSelect } from "@/components/ui/custom-select";

interface PaginationBarProps {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
  hasPrev: boolean;
  hasNext: boolean;
  itemLabel: string;
  onPageChange: (nextPage: number) => void;
  onPageSizeChange: (nextPageSize: number) => void;
  pageSizeOptions?: readonly number[];
  ariaLabel?: string;
}

/**
 * Smoothly scrolls the active app `<main>` container (or window fallback) to top.
 */
export function scrollWorkspaceToTop() {
  if (typeof document === "undefined") return;
  const main = document.querySelector("main");
  if (main && main.scrollTop > 0) {
    main.scrollTo({ top: 0, behavior: "smooth" });
  } else if (typeof window !== "undefined") {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

/**
 * Harbor Control pagination footer combining item range summary,
 * configurable rows-per-page selector (`10`, `20`, `50`, `100`), and compact page controls.
 */
export function PaginationBar({
  page,
  pageSize,
  totalItems,
  totalPages,
  startIndex,
  endIndex,
  hasPrev,
  hasNext,
  itemLabel,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = PAGE_SIZE_OPTIONS,
  ariaLabel = "Pagination",
}: PaginationBarProps) {
  if (totalItems === 0) {
    return null;
  }

  const pageRange = buildPageRange(page, totalPages);

  return (
    <nav
      aria-label={ariaLabel}
      className="harbor-panel flex flex-col gap-3 rounded-[20px] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-start">
        <p className="font-mono text-xs text-ink-muted tabular-nums">
          Showing {startIndex}-{endIndex} of {totalItems} {itemLabel}
        </p>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.04em] text-ink-muted">
            Show
          </span>
          <CustomSelect
            size="sm"
            placement="top"
            ariaLabel={`Items per page for ${itemLabel}`}
            value={String(pageSize)}
            onChange={(val) => {
              const parsed = Number.parseInt(val, 10);
              if (Number.isInteger(parsed) && parsed >= 1) {
                onPageSizeChange(parsed);
              }
            }}
            className="w-[118px]"
            options={pageSizeOptions.map((size) => ({
              value: String(size),
              label: `${size} / page`,
            }))}
          />
        </div>
      </div>

      {totalPages > 1 ? (
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={() => onPageChange(page - 1)}
            className="tactile-press inline-flex min-h-[34px] items-center gap-1 rounded-[10px] border border-border bg-well px-2.5 py-1 text-xs font-semibold text-ink hover:border-primary/50 disabled:opacity-45"
          >
            <CaretLeft size={13} weight="bold" aria-hidden="true" />
            <span>Prev</span>
          </button>

          {pageRange.map((entry, idx) =>
            entry === "ellipsis" ? (
              <span
                key={`ellipsis-${idx}`}
                aria-hidden="true"
                className="px-1 font-mono text-xs text-ink-muted"
              >
                ...
              </span>
            ) : (
              <button
                key={entry}
                type="button"
                aria-current={entry === page ? "page" : undefined}
                onClick={() => onPageChange(entry)}
                className={`tactile-press min-h-[34px] min-w-[34px] rounded-[10px] border px-2 py-1 font-mono text-xs font-semibold tabular-nums ${
                  entry === page
                    ? "border-transparent bg-[var(--navy)] text-[#FFFDF8]"
                    : "border-border bg-well text-ink-muted hover:border-border-strong hover:text-ink"
                }`}
              >
                {entry}
              </button>
            ),
          )}

          <button
            type="button"
            disabled={!hasNext}
            onClick={() => onPageChange(page + 1)}
            className="tactile-press inline-flex min-h-[34px] items-center gap-1 rounded-[10px] border border-border bg-well px-2.5 py-1 text-xs font-semibold text-ink hover:border-primary/50 disabled:opacity-45"
          >
            <span>Next</span>
            <CaretRight size={13} weight="bold" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </nav>
  );
}
