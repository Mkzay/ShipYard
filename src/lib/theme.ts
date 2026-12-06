export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export const THEME_STORAGE_KEY = "shipyard-theme";
export const THEME_CHANGE_EVENT = "shipyard-theme-change";

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === "light" || value === "dark" || value === "system";
}

export function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "light";
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

/**
 * Resolves a stored preference into an actual theme.
 * Defaults to "light" unless the user explicitly chooses "dark" or "system".
 */
export function resolveTheme(pref: ThemePreference): ResolvedTheme {
  if (pref === "dark") return "dark";
  if (pref === "system") return getSystemTheme();
  return "light";
}

export function getStoredThemePreference(): ThemePreference {
  if (typeof window === "undefined") {
    return "light";
  }
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemePreference(raw) ? raw : "light";
  } catch {
    return "light";
  }
}

function syncThemeColorMeta(resolved: ResolvedTheme) {
  if (typeof document === "undefined") return;
  const color = resolved === "dark" ? "#0E1724" : "#F6F1E7";
  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"]',
  );
  if (meta) {
    meta.content = color;
  }
}

export function applyThemePreference(pref: ThemePreference): ResolvedTheme {
  const resolved = resolveTheme(pref);
  if (typeof document !== "undefined") {
    const root = document.documentElement;
    root.dataset.theme = resolved;
    root.dataset.themePreference = pref;
    root.style.colorScheme = resolved;
    syncThemeColorMeta(resolved);
  }
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, pref);
    } catch {
      // Ignore storage quota / private mode failures.
    }
    window.dispatchEvent(
      new CustomEvent(THEME_CHANGE_EVENT, {
        detail: { preference: pref, resolved },
      }),
    );
  }
  return resolved;
}

export function subscribeToThemeChanges(
  callback: (state: { preference: ThemePreference; resolved: ResolvedTheme }) => void,
): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const notify = () => {
    const preference = getStoredThemePreference();
    const resolved = resolveTheme(preference);
    callback({ preference, resolved });
  };

  const media =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-color-scheme: dark)")
      : null;

  const onMediaChange = () => {
    if (getStoredThemePreference() === "system") {
      applyThemePreference("system");
    }
  };

  window.addEventListener(THEME_CHANGE_EVENT, notify);
  window.addEventListener("storage", notify);
  media?.addEventListener("change", onMediaChange);

  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, notify);
    window.removeEventListener("storage", notify);
    media?.removeEventListener("change", onMediaChange);
  };
}

/**
 * Synchronous pre-paint initialization script injected into <head> to eliminate theme flash.
 * Always defaults to "light" unless "dark" or "system" (matching OS dark) was explicitly saved.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var k="${THEME_STORAGE_KEY}";var p=localStorage.getItem(k);if(p!=="dark"&&p!=="system"){p="light";}var r=p==="dark"?"dark":(p==="system"&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");var e=document.documentElement;e.dataset.theme=r;e.dataset.themePreference=p;e.style.colorScheme=r;var m=document.querySelector('meta[name="theme-color"]');if(m){m.setAttribute("content",r==="dark"?"#0E1724":"#F6F1E7");}}catch(_){document.documentElement.dataset.theme="light";document.documentElement.style.colorScheme="light";}})();`;
