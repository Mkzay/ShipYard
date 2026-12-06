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
  variant?: "default" | "sidebar";
}

/**
 * Compact header/sidebar toggle switching directly between Light (default) and Dark mode.
 */
export function ThemeToggle({
  className = "",
  compact = false,
  variant = "default",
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

  const baseTone =
    variant === "sidebar"
      ? "border border-[#FFFDF8]/20 bg-[#FFFDF8]/10 text-[#C9D6E6] hover:bg-[#FFFDF8]/20 hover:text-[#FFFDF8]"
      : "border border-border-strong bg-surface text-ink-muted hover:border-coral hover:text-ink";

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={resolved === "dark" ? "Switch to light theme" : "Switch to dark theme"}
      title={resolved === "dark" ? "Switch to light theme" : "Switch to dark theme"}
      className={`tactile-press inline-flex items-center justify-center gap-1.5 rounded-[10px] text-xs font-semibold ${
        compact ? "h-8 w-8 p-0" : "px-2.5 py-1.5"
      } ${baseTone} ${className}`}
    >
      {resolved === "dark" ? (
        <Sun size={15} weight="bold" className="text-[#F2B84B]" aria-hidden="true" />
      ) : (
        <Moon
          size={15}
          weight="bold"
          className={variant === "sidebar" ? "text-[#C9D6E6]" : "text-primary"}
          aria-hidden="true"
        />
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
    label: "Warm Paper (Default)",
    description: "Harbor Control warm paper canvas with deep navy and signal coral.",
    icon: Sun,
  },
  {
    value: "dark",
    label: "Midnight Harbor",
    description: "Nocturnal navy surfaces with warm cream type and coral signals.",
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
            className={`tactile-press flex flex-col items-start gap-2 rounded-[16px] border p-4 text-left ${
              active
                ? "border-citrus bg-[var(--highlight)] ring-2 ring-citrus/20"
                : "border-border bg-well/60 hover:border-border-strong hover:bg-surface"
            }`}
          >
            <div className="flex w-full items-center justify-between">
              <span
                className={`inline-flex h-8 w-8 items-center justify-center rounded-[10px] ${
                  active
                    ? "btn-coral"
                    : "border border-border bg-surface text-ink-muted"
                }`}
              >
                <Icon size={16} weight="bold" aria-hidden="true" />
              </span>
              {active ? (
                <span className="rounded-full bg-citrus px-2 py-0.5 font-mono text-[10px] font-medium text-white">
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
