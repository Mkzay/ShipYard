import type { ComponentType } from "react";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  count?: number;
  icon?: ComponentType<{ size?: number; weight?: "regular" | "bold" | "fill"; "aria-hidden"?: boolean }>;
}

interface SegmentedControlProps<T extends string> {
  ariaLabel: string;
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: "sm" | "md";
  className?: string;
}

/**
 * Tactile segmented pill control used for view toggles, status tabs, and section switchers.
 */
export function SegmentedControl<T extends string>({
  ariaLabel,
  options,
  value,
  onChange,
  size = "sm",
  className = "",
}: SegmentedControlProps<T>) {
  const itemClass = size === "sm" ? "px-2.5 py-1.5 text-xs" : "px-3.5 py-2 text-xs sm:text-sm";

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex flex-wrap items-center gap-1 rounded-xl border border-border bg-well p-1 ${className}`}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        const Icon = opt.icon;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`tactile-press inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg font-semibold ${itemClass} ${
              active
                ? "btn-primary"
                : "text-ink-muted hover:bg-surface/70 hover:text-ink"
            }`}
          >
            {Icon ? (
              <Icon
                size={14}
                weight={active ? "bold" : "regular"}
                aria-hidden={true}
              />
            ) : null}
            <span>{opt.label}</span>
            {opt.count !== undefined ? (
              <span
                className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] tabular-nums ${
                  active
                    ? "bg-white/20 text-on-primary"
                    : "bg-surface text-ink-muted"
                }`}
              >
                {opt.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
