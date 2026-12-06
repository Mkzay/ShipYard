import { useEffect } from "react";
import {
  useCanGoBack,
  useLocation,
  useNavigate,
  useRouter,
} from "@tanstack/react-router";

export interface RouteHistoryEntry {
  pathname: string;
  searchStr: string;
  label: string;
}

const MAX_HISTORY_ENTRIES = 20;
let routeHistoryStack: RouteHistoryEntry[] = [];

/**
 * Resolves a human-readable Harbor back-breadcrumb label for an internal route pathname.
 */
export function getRouteBackLabel(pathname: string): string {
  const clean = pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  if (clean === "/dashboard") return "Overview";
  if (clean === "/projects") return "Projects";
  if (clean.startsWith("/projects/")) return "Project";
  if (clean === "/services") return "Services";
  if (clean.startsWith("/services/")) return "Service";
  if (clean === "/dates") return "Important Dates";
  if (clean === "/agent") return "Agent Sync";
  if (clean === "/settings") return "Settings";
  if (clean === "/data") return "Data & Import";
  return "Overview";
}

/**
 * Pure stack transition updating filter/search params in place on the same pathname
 * and popping cleanly when navigating back to the previous route.
 */
export function pushRouteHistoryEntry(
  stack: readonly RouteHistoryEntry[],
  entry: RouteHistoryEntry,
): RouteHistoryEntry[] {
  const top = stack[stack.length - 1];
  if (top && top.pathname === entry.pathname) {
    if (top.searchStr === entry.searchStr) {
      return stack as RouteHistoryEntry[];
    }
    return [...stack.slice(0, -1), entry];
  }

  const prev = stack[stack.length - 2];
  if (prev && prev.pathname === entry.pathname) {
    return [...stack.slice(0, -2), entry];
  }

  const next = [...stack, entry];
  return next.length > MAX_HISTORY_ENTRIES
    ? next.slice(next.length - MAX_HISTORY_ENTRIES)
    : next;
}

/**
 * Records a visited app route in the in-memory session breadcrumb stack.
 */
export function recordRouteVisit(pathname: string, searchStr: string): void {
  routeHistoryStack = pushRouteHistoryEntry(routeHistoryStack, {
    pathname,
    searchStr,
    label: getRouteBackLabel(pathname),
  });
}

/**
 * Reads the immediate previous route entry before `currentPathname`, or null if unavailable.
 */
export function getPreviousRouteEntry(
  currentPathname: string,
): RouteHistoryEntry | null {
  for (let i = routeHistoryStack.length - 1; i >= 0; i -= 1) {
    const candidate = routeHistoryStack[i];
    if (candidate && candidate.pathname !== currentPathname) {
      return candidate;
    }
  }
  return null;
}

interface ContextualBackFallback {
  to: "/projects" | "/services" | "/dashboard";
  label: string;
}

/**
 * Returns the dynamic back label and click handler matching where the user came from,
 * falling back to the canonical parent list route on deep links / reloads.
 */
export function useContextualBack(fallback: ContextualBackFallback): {
  label: string;
  goBack: () => void;
} {
  const location = useLocation();
  const router = useRouter();
  const navigate = useNavigate();
  const canGoBack = useCanGoBack();

  useEffect(() => {
    recordRouteVisit(location.pathname, location.searchStr);
  }, [location.pathname, location.searchStr]);

  const prev = getPreviousRouteEntry(location.pathname);

  if (prev && canGoBack) {
    return {
      label: prev.label,
      goBack: () => {
        router.history.back();
      },
    };
  }

  return {
    label: fallback.label,
    goBack: () => {
      void navigate({ to: fallback.to });
    },
  };
}
