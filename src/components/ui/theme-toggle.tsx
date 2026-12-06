import { useEffect, useState } from "react";
import { Desktop, Moon, Sun } from "@phosphor-icons/react";
import {
  applyThemePreference,
  getStoredThemePreference,
  resolveTheme,
  subscribeToThemeChanges,
  type ResolvedTheme,
  type ThemePreference,
} from "@/lib/theme";

interface ThemeToggleProps {
  className?: string;
  compact?: boolean;
}

/**
 * Compact header/sidebar toggle switching directly between Light (default) and Dark mode.
 */
export function ThemeToggle({
  className = "",
  compact = false,
}: ThemeToggleProps) {
  const [resolved, setResolved] = useState<ResolvedTheme>("light");

  useEffect(() => {
    setResolved(resolveTheme(getStoredThemePreference()));
    return subscribeToThemeChanges((state) => {
      setResolved(state.resolved);
    });
  }, []);

  function handleToggle() {
    const next: ThemePreference = resolved === "dark" ? "light" : "dark";
    setResolved(applyThemePreference(next));
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={resolved === "dark" ? "Switch to light theme" : "Switch to dark theme"}
      title={resolved === "dark" ? "Switch to light theme" : "Switch to dark theme"}
      className={`tactile-press inline-flex items-center justify-center gap-1.5 rounded-xl border border-border-strong bg-surface text-xs font-semibold text-ink-muted hover:border-primary/60 hover:text-ink ${
        compact ? "h-8 w-8 p-0" : "px-2.5 py-1.5"
      } ${className}`}
    >
      {resolved === "dark" ? (
        <Sun size={15} weight="bold" className="text-citrus" aria-hidden="true" />
      ) : (
        <Moon size={15} weight="bold" className="text-primary" aria-hidden="true" />
      )}
      {!compact ? (
        <span>{resolved === "dark" ? "Light" : "Dark"}</span>
      ) : null}
    </button>
  );
}

const THEME_MODES: Array<{
  value: ThemePreference;
  label: string;
  description: string;
  icon: typeof Sun;
}> = [
  {
    value: "light",
    label: "Light (Default)",
    description: "Sunlit slate-blue paper canvas with Indigo & Citrus accents.",
    icon: Sun,
  },
  {
    value: "dark",
    label: "Dark",
    description: "Midnight indigo surfaces with luminous periwinkle & warm citrus.",
    icon: Moon,
  },
  {
    value: "system",
    label: "Match System",
    description: "Follows your OS light or dark appearance automatically.",
    icon: Desktop,
  },
];

/**
 * Full 3-option appearance selector for `/settings?tab=appearance`.
 */
export function ThemeSelector() {
  const [preference, setPreference] = useState<ThemePreference>("light");

  useEffect(() => {
    setPreference(getStoredThemePreference());
    return subscribeToThemeChanges((state) => {
      setPreference(state.preference);
    });
  }, []);

  function selectPreference(next: ThemePreference) {
    setPreference(next);
    applyThemePreference(next);
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {THEME_MODES.map(({ value, label, description, icon: Icon }) => {
        const active = preference === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => selectPreference(value)}
            aria-pressed={active}
            className={`tactile-press flex flex-col items-start gap-2 rounded-2xl border p-4 text-left ${
              active
                ? "border-primary bg-primary-soft/60 ring-2 ring-primary/20"
                : "border-border bg-well hover:border-border-strong hover:bg-surface"
            }`}
          >
            <div className="flex w-full items-center justify-between">
              <span
                className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${
                  active
                    ? "btn-primary"
                    : "border border-border bg-surface text-ink-muted"
                }`}
              >
                <Icon size={16} weight="bold" aria-hidden="true" />
              </span>
              {active ? (
                <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-on-primary">
                  Active
                </span>
              ) : null}
            </div>
            <div>
              <p className="font-display text-sm font-bold text-ink">{label}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                {description}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
