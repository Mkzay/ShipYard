import { useEffect, useId, useRef, useState } from "react";
import { CaretDown, Check } from "@phosphor-icons/react";

export interface SelectOption {
  value: string;
  label: string;
  dotClass?: string;
  hint?: string;
}

interface CustomSelectProps {
  id?: string;
  ariaLabel?: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  size?: "sm" | "md";
  placement?: "bottom" | "top";
  error?: boolean;
  className?: string;
}

/**
 * Accessible custom select control replacing native `<select>` across ShipYard.
 * Renders a sculpted trigger button and animated origin-aware popover listbox.
 */
export function CustomSelect({
  id,
  ariaLabel,
  value,
  onChange,
  options,
  placeholder = "Select an option...",
  disabled = false,
  size = "md",
  placement = "bottom",
  error = false,
  className = "",
}: CustomSelectProps) {
  const generatedId = useId();
  const triggerId = id ?? `${generatedId}-trigger`;
  const listboxId = `${generatedId}-listbox`;

  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);

  const selectedIndex = options.findIndex((opt) => opt.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  useEffect(() => {
    if (!open) return;
    setHighlighted(selectedIndex >= 0 ? selectedIndex : 0);
  }, [open, selectedIndex]);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(e: MouseEvent | TouchEvent) {
      const target = e.target as Node | null;
      if (containerRef.current && target && !containerRef.current.contains(target)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
    };
  }, [open]);

  function selectByIndex(idx: number) {
    const opt = options[idx];
    if (!opt) return;
    onChange(opt.value);
    setOpen(false);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (disabled || options.length === 0) return;

    if (!open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlighted((prev) => (prev + 1) % options.length);
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlighted((prev) => (prev - 1 + options.length) % options.length);
      return;
    }

    if (e.key === "Home") {
      e.preventDefault();
      setHighlighted(0);
      return;
    }

    if (e.key === "End") {
      e.preventDefault();
      setHighlighted(options.length - 1);
      return;
    }

    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      selectByIndex(highlighted);
    }
  }

  const paddingClass = size === "sm" ? "px-3 py-1.5 text-xs" : "px-3.5 py-2 text-sm";

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        id={triggerId}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        className={`tactile-press flex w-full items-center justify-between gap-2 rounded-xl border bg-surface text-left font-medium text-ink focus:outline-none focus:ring-2 disabled:opacity-50 ${paddingClass} ${
          error
            ? "border-danger focus:ring-danger/20"
            : open
              ? "border-primary ring-2 ring-primary/20"
              : "border-border-strong hover:border-primary/60 focus:border-primary focus:ring-primary/20"
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          {selected?.dotClass ? (
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${selected.dotClass}`}
              aria-hidden="true"
            />
          ) : null}
          <span className={`truncate ${selected ? "text-ink" : "text-ink-muted"}`}>
            {selected ? selected.label : placeholder}
          </span>
        </span>
        <CaretDown
          size={size === "sm" ? 13 : 15}
          weight="bold"
          className={`shrink-0 text-ink-muted transition-transform duration-150 ${
            open ? "rotate-180 text-primary" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          id={listboxId}
          role="listbox"
          aria-labelledby={triggerId}
          className={`surface-popover popover-enter absolute left-0 right-0 z-40 max-h-60 min-w-[11rem] overflow-y-auto rounded-xl p-1 ${
            placement === "top" ? "bottom-full mb-1.5" : "top-full mt-1.5"
          }`}
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isActive = idx === highlighted;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setHighlighted(idx)}
                onClick={() => selectByIndex(idx)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                  isSelected
                    ? "bg-primary-soft font-semibold text-primary"
                    : isActive
                      ? "bg-well font-medium text-ink"
                      : "font-medium text-ink hover:bg-well"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  {opt.dotClass ? (
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${opt.dotClass}`}
                      aria-hidden="true"
                    />
                  ) : null}
                  <span className="truncate">{opt.label}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1.5">
                  {opt.hint ? (
                    <span className="text-[11px] font-normal text-ink-muted">
                      {opt.hint}
                    </span>
                  ) : null}
                  {isSelected ? (
                    <Check
                      size={13}
                      weight="bold"
                      className="text-primary"
                      aria-hidden="true"
                    />
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
