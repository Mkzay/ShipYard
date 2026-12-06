import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ArrowRight, ArrowsLeftRight, CalendarBlank, FolderSimple, GearSix, MagnifyingGlass, Plus, SquaresFour, Stack, TerminalWindow, X } from "@phosphor-icons/react";
import { PortalOverlay } from "@/components/ui/portal-overlay";
import {
  describeDateCountdown,
  formatPlainDateLagos,
  IMPORTANT_DATE_TYPE_LABELS,
} from "@/lib/dates.validation";
import { PROJECT_STATUS_LABELS } from "@/lib/projects.validation";
import {
  filterSearchIndex,
  type SearchResultItem,
  type WorkspaceSearchIndex,
} from "@/lib/search";
import { getWorkspaceSearchIndexFn } from "@/lib/search.functions";
import { SERVICE_KIND_LABELS } from "@/lib/stack.validation";

interface CommandSearchModalProps {
  open: boolean;
  onClose: () => void;
}

const QUICK_ACTIONS: Array<Extract<SearchResultItem, { kind: "action" }>> = [
  {
    kind: "action",
    id: "new-project",
    label: "New project",
    hint: "Create a project entry",
    to: "/projects",
    search: { new: true },
  },
  {
    kind: "action",
    id: "new-date",
    label: "Add important date",
    hint: "Track a domain renewal or plan review",
    to: "/dates",
    search: { new: true },
  },
  {
    kind: "action",
    id: "data-tools",
    label: "Import / Export CSV",
    hint: "Import Notion CSV or export workspace backups",
    to: "/settings",
    search: { tab: "data" },
  },
  {
    kind: "action",
    id: "settings",
    label: "Profile & Settings",
    hint: "Theme preference, account profile, and backups",
    to: "/settings",
  },
  {
    kind: "action",
    id: "dashboard",
    label: "Open Dashboard",
    hint: "Workspace overview",
    to: "/dashboard",
  },
  {
    kind: "action",
    id: "services",
    label: "View all services",
    hint: "Reverse-lookup service dependencies",
    to: "/services",
  },
  {
    kind: "action",
    id: "agent-sync",
    label: "Agent Sync & Tokens",
    hint: "Connect AI coding agents via MCP or HTTP API",
    to: "/agent",
  },
];

export function CommandSearchModal({
  open,
  onClose,
}: CommandSearchModalProps) {
  const navigate = useNavigate();
  const fetchSearchIndex = useServerFn(getWorkspaceSearchIndexFn);
  const titleId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [index, setIndex] = useState<WorkspaceSearchIndex | null>(null);

  useEffect(() => {
    if (!open) return;

    setQuery("");
    setActiveIndex(0);
    setLoadError(null);
    setLoading(true);

    let cancelled = false;
    void fetchSearchIndex()
      .then((res) => {
        if (!cancelled) {
          setIndex(res);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError("Could not load workspace index.");
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, fetchSearchIndex]);

  useEffect(() => {
    if (!open) return;
    // Focus without animation delay for keyboard-initiated quick search.
    inputRef.current?.focus();
  }, [open]);

  const filteredSections = useMemo(() => {
    if (!index) {
      return { projects: [], services: [], dates: [] };
    }
    return filterSearchIndex(index, query);
  }, [index, query]);

  const filteredActions = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) {
      return QUICK_ACTIONS.slice(0, 3);
    }
    return QUICK_ACTIONS.filter(
      (action) =>
        action.label.toLowerCase().includes(needle) ||
        action.hint.toLowerCase().includes(needle),
    );
  }, [query]);

  const flatItems = useMemo<SearchResultItem[]>(() => {
    const list: SearchResultItem[] = [];
    for (const p of filteredSections.projects) {
      list.push({ kind: "project", item: p });
    }
    for (const s of filteredSections.services) {
      list.push({ kind: "service", item: s });
    }
    for (const d of filteredSections.dates) {
      list.push({ kind: "date", item: d });
    }
    for (const a of filteredActions) {
      list.push(a);
    }
    return list;
  }, [filteredSections, filteredActions]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, flatItems.length]);

  function activateItem(entry: SearchResultItem) {
    onClose();
    if (entry.kind === "project") {
      void navigate({
        to: "/projects/$projectId",
        params: { projectId: entry.item.id },
      });
      return;
    }
    if (entry.kind === "service") {
      void navigate({
        to: "/services/$serviceId",
        params: { serviceId: entry.item.id },
      });
      return;
    }
    if (entry.kind === "date") {
      void navigate({ to: "/dates" });
      return;
    }
    if (entry.to === "/projects") {
      void navigate({
        to: "/projects",
        search: entry.search,
      });
      return;
    }
    if (entry.to === "/dates") {
      void navigate({
        to: "/dates",
        search: entry.search,
      });
      return;
    }
    if (entry.to === "/settings") {
      void navigate({
        to: "/settings",
        search: entry.search?.tab ? { tab: entry.search.tab } : undefined,
      });
      return;
    }
    void navigate({ to: entry.to });
  }

  useEffect(() => {
    if (!open) return;

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "ArrowDown") {
        if (flatItems.length === 0) return;
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % flatItems.length);
        return;
      }
      if (e.key === "ArrowUp") {
        if (flatItems.length === 0) return;
        e.preventDefault();
        setActiveIndex(
          (prev) => (prev - 1 + flatItems.length) % flatItems.length,
        );
        return;
      }
      if (e.key === "Enter") {
        const selected = flatItems[activeIndex];
        if (selected) {
          e.preventDefault();
          activateItem(selected);
        }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  if (!open) return null;

  let cursor = 0;

  return (
    <PortalOverlay open={open} onClose={onClose}>
      <div
        className="fixed inset-0 flex flex-col sm:items-center sm:justify-start sm:p-4 sm:pt-[12dvh]"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div
          className="fixed inset-0 hidden bg-ink/35 backdrop-blur-[1px] sm:block"
          onClick={onClose}
          aria-hidden="true"
        />

        <div className="surface-popover relative z-10 flex h-full w-full flex-col overflow-hidden bg-surface sm:h-auto sm:max-h-[78dvh] sm:max-w-xl sm:rounded-2xl">
          <h2 id={titleId} className="sr-only">
            Quick search across projects, services, and dates
          </h2>

          {/* Instant search bar (16px font on mobile prevents iOS zoom, min-h-[44px] Back button) */}
          <div className="flex shrink-0 items-center gap-2.5 border-b border-border bg-surface px-3.5 pt-[max(0.875rem,env(safe-area-inset-top))] pb-3 sm:px-4 sm:py-3.5">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back"
              className="inline-flex min-h-[44px] items-center gap-1 rounded-xl px-2 text-xs font-semibold text-ink-muted hover:bg-well hover:text-ink sm:hidden"
            >
              <ArrowLeft size={16} weight="bold" aria-hidden="true" />
              <span>Back</span>
            </button>
            <MagnifyingGlass
              size={18}
              weight="bold"
              className="hidden shrink-0 text-primary sm:block"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects, tech, services, dates..."
              aria-label="Quick search"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="search"
              className="min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-ink-muted/70 focus:outline-none sm:text-sm"
            />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear quick search"
              className="rounded-lg p-1 text-ink-muted hover:bg-well hover:text-ink"
            >
              <X size={14} weight="bold" aria-hidden="true" />
            </button>
          ) : null}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick search"
            className="rounded-lg border border-border bg-well px-2 py-1 font-mono text-[10px] font-semibold text-ink-muted hover:text-ink"
          >
            Esc
          </button>
        </div>

        {/* Scrollable results list */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-2">
          {loadError ? (
            <div className="p-4 text-center text-xs text-danger">
              {loadError}
            </div>
          ) : loading && !index ? (
            <div className="p-6 text-center text-xs text-ink-muted">
              Loading workspace index...
            </div>
          ) : flatItems.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-sm font-medium text-ink">
                No matching projects, services, or dates
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Try another keyword or clear your search to browse quick
                actions.
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="tactile-press rounded-md border border-border-strong bg-paper px-3 py-1.5 text-xs font-medium text-ink hover:border-ink"
                >
                  Clear search
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    void navigate({ to: "/projects", search: { new: true } });
                  }}
                  className="tactile-press inline-flex items-center gap-1 rounded-md bg-forest px-3 py-1.5 text-xs font-medium text-paper hover:bg-forest-hover"
                >
                  <Plus size={13} weight="regular" aria-hidden="true" />
                  <span>New project</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSections.projects.length > 0 ? (
                <div>
                  <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                    Projects
                  </p>
                  <div className="space-y-0.5">
                    {filteredSections.projects.map((p) => {
                      const idx = cursor++;
                      const isActive = idx === activeIndex;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() =>
                            activateItem({ kind: "project", item: p })
                          }
                          className={`flex w-full items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left text-xs ${
                            isActive
                              ? "bg-forest-soft text-ink"
                              : "text-ink hover:bg-paper"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <FolderSimple
                              size={16}
                              weight="regular"
                              className="shrink-0 text-forest"
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-ink">
                                {p.name}
                              </p>
                              {p.category || p.description || (p.techStack && p.techStack.length > 0) ? (
                                <p className="truncate text-[11px] text-ink-muted">
                                  {p.category ? `${p.category} · ` : ""}
                                  {p.description ||
                                    p.techStack
                                      ?.slice(0, 4)
                                      .map((t) => t.name)
                                      .join(", ")}
                                </p>
                              ) : null}
                            </div>
                          </div>
                          <span className="shrink-0 rounded-full border border-border bg-paper px-2 py-0.5 text-[10px] font-medium text-ink-muted">
                            {PROJECT_STATUS_LABELS[p.status]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {filteredSections.services.length > 0 ? (
                <div>
                  <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                    Services
                  </p>
                  <div className="space-y-0.5">
                    {filteredSections.services.map((s) => {
                      const idx = cursor++;
                      const isActive = idx === activeIndex;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() =>
                            activateItem({ kind: "service", item: s })
                          }
                          className={`flex w-full items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left text-xs ${
                            isActive
                              ? "bg-forest-soft text-ink"
                              : "text-ink hover:bg-paper"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <Stack
                              size={16}
                              weight="regular"
                              className="shrink-0 text-forest"
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-ink">
                                {s.name}
                              </p>
                              <p className="truncate text-[11px] text-ink-muted">
                                {SERVICE_KIND_LABELS[s.kind]}
                                {s.notes ? ` · ${s.notes}` : ""}
                              </p>
                            </div>
                          </div>
                          <span className="shrink-0 text-[11px] font-medium text-forest tabular-nums">
                            {s.projectCount}{" "}
                            {s.projectCount === 1 ? "project" : "projects"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {filteredSections.dates.length > 0 && index ? (
                <div>
                  <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                    Important dates
                  </p>
                  <div className="space-y-0.5">
                    {filteredSections.dates.map((d) => {
                      const idx = cursor++;
                      const isActive = idx === activeIndex;
                      const countdown = describeDateCountdown(
                        d.date,
                        index.todayLagos,
                      );
                      return (
                        <button
                          key={d.id}
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() =>
                            activateItem({ kind: "date", item: d })
                          }
                          className={`flex w-full items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left text-xs ${
                            isActive
                              ? "bg-forest-soft text-ink"
                              : "text-ink hover:bg-paper"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <CalendarBlank
                              size={16}
                              weight="regular"
                              className="shrink-0 text-forest"
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-ink">
                                {d.note}
                              </p>
                              <p className="truncate text-[11px] text-ink-muted">
                                {formatPlainDateLagos(d.date)} ·{" "}
                                {IMPORTANT_DATE_TYPE_LABELS[d.type]}
                                {d.projectName ? ` · ${d.projectName}` : ""}
                                {d.serviceName ? ` · ${d.serviceName}` : ""}
                              </p>
                            </div>
                          </div>
                          <span className="shrink-0 rounded-full border border-border bg-paper px-2 py-0.5 text-[10px] font-medium text-ink-muted tabular-nums">
                            {countdown.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {filteredActions.length > 0 ? (
                <div>
                  <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                    Quick actions
                  </p>
                  <div className="space-y-0.5">
                    {filteredActions.map((action) => {
                      const idx = cursor++;
                      const isActive = idx === activeIndex;
                      const ActionIcon =
                        action.id === "data-tools"
                          ? ArrowsLeftRight
                          : action.id === "settings"
                            ? GearSix
                            : action.id === "agent-sync"
                              ? TerminalWindow
                              : action.id === "dashboard"
                                ? SquaresFour
                                : action.id === "services"
                                  ? Stack
                                  : Plus;
                      return (
                        <button
                          key={action.id}
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => activateItem(action)}
                          className={`flex w-full items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left text-xs ${
                            isActive
                              ? "bg-forest-soft text-ink"
                              : "text-ink hover:bg-paper"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <ActionIcon
                              size={16}
                              weight="regular"
                              className="shrink-0 text-forest"
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-ink">
                                {action.label}
                              </p>
                              <p className="truncate text-[11px] text-ink-muted">
                                {action.hint}
                              </p>
                            </div>
                          </div>
                          <ArrowRight
                            size={14}
                            weight="regular"
                            className="shrink-0 text-ink-muted"
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </div>

        {/* Keyboard footer */}
        <div className="hidden items-center justify-between border-t border-border bg-canvas/70 px-4 py-2 text-[11px] text-ink-muted sm:flex">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Open</span>
          </div>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
    </PortalOverlay>
  );
}
