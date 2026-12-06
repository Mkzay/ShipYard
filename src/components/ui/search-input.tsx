import type { RefObject } from "react";
import { MagnifyingGlass, X } from "@phosphor-icons/react";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  shortcut?: string;
  size?: "sm" | "md";
  disabled?: boolean;
  className?: string;
  inputRef?: RefObject<HTMLInputElement | null>;
  onFocus?: () => void;
  onBlur?: () => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
}

/**
 * Custom sculpted search bar replacing bare browser search inputs.
 */
export function SearchInput({
  value,
  onChange,
  placeholder = "Search...",
  ariaLabel = "Search",
  shortcut,
  size = "sm",
  disabled = false,
  className = "",
  inputRef,
  onFocus,
  onBlur,
  onKeyDown,
}: SearchInputProps) {
  const heightPadding = size === "sm" ? "py-1.5 pl-8 pr-2.5 text-xs" : "py-2 pl-9 pr-3 text-sm";

  return (
    <div className={`relative flex items-center ${className}`}>
      <MagnifyingGlass
        size={size === "sm" ? 14 : 16}
        weight="bold"
        className="pointer-events-none absolute left-3 text-primary/80"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        type="text"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        onFocus={onFocus}
        onBlur={onBlur}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        aria-label={ariaLabel}
        autoComplete="off"
        spellCheck={false}
        className={`w-full rounded-xl border border-border-strong bg-surface text-ink placeholder:text-ink-muted/75 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 ${heightPadding} ${
          value ? "pr-8" : shortcut ? "pr-14" : ""
        }`}
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="tactile-press absolute right-2 rounded-lg p-1 text-ink-muted hover:bg-well hover:text-ink"
        >
          <X size={12} weight="bold" aria-hidden="true" />
        </button>
      ) : shortcut ? (
        <kbd className="pointer-events-none absolute right-2.5 rounded-md border border-border bg-well px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-muted">
          {shortcut}
        </kbd>
      ) : null}
    </div>
  );
}
