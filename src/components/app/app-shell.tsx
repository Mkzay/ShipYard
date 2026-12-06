import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate, useRouter } from "@tanstack/react-router";
import {
  ArrowLeft,
  CalendarBlank,
  CaretLeft,
  CaretRight,
  FolderSimple,
  GearSix,
  MagnifyingGlass,
  Plus,
  ShareNetwork,
  SignOut,
  SquaresFour,
  TerminalWindow,
  UserCircle,
  X,
} from "@phosphor-icons/react";
import { authClient } from "@/lib/auth-client";
import type { SessionUser } from "@/lib/auth.functions";
import { recordRouteVisit } from "@/lib/nav-history";
import { CommandSearchModal } from "@/components/app/command-search";
import { ShipYardMark } from "@/components/app/shipyard-logo";
import { PortalOverlay } from "@/components/ui/portal-overlay";
import { ThemeToggle } from "@/components/ui/theme-toggle";

interface AppShellProps {
  user: SessionUser;
  children: ReactNode;
}

const WORKSPACE_NAV_ITEMS = [
  { to: "/dashboard" as const, label: "Overview", icon: SquaresFour },
  { to: "/projects" as const, label: "Projects", icon: FolderSimple },
  { to: "/services" as const, label: "Services", icon: ShareNetwork },
  { to: "/dates" as const, label: "Dates", icon: CalendarBlank },
];

const SECONDARY_NAV_ITEMS = [
  { to: "/agent" as const, label: "Agent Sync", icon: TerminalWindow, badge: "MCP" },
  { to: "/settings" as const, label: "Settings", icon: GearSix },
];

const MOBILE_DOCK_ITEMS = [
  { to: "/dashboard" as const, label: "Overview", icon: SquaresFour },
  { to: "/projects" as const, label: "Projects", icon: FolderSimple },
  { to: "/services" as const, label: "Services", icon: ShareNetwork },
  { to: "/dates" as const, label: "Dates", icon: CalendarBlank },
  { to: "/agent" as const, label: "Agent", icon: TerminalWindow },
];

function isNavActive(pathname: string, to: string): boolean {
  if (to === "/settings" && pathname === "/data") return true;
  return pathname === to || pathname.startsWith(`${to}/`);
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SY";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}

const SIDEBAR_STORAGE_KEY = "shipyard-sidebar-collapsed";

export function AppShell({ user, children }: AppShellProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const router = useRouter();

  const [accountSheetOpen, setAccountSheetOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);
  const [pendingTo, setPendingTo] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true") {
        setSidebarCollapsed(true);
      }
    } catch {
      // Ignore storage failures.
    }
  }, []);

  useEffect(() => {
    setPendingTo(null);
    mainRef.current?.scrollTo({ top: 0 });
  }, [location.pathname]);

  useEffect(() => {
    recordRouteVisit(location.pathname, location.searchStr);
  }, [location.pathname, location.searchStr]);

  useEffect(() => {
    let lastResyncAt = Date.now();
    function handleVisibilityChange() {
      if (document.visibilityState !== "visible") return;
      const now = Date.now();
      if (now - lastResyncAt < 4000) return;
      lastResyncAt = now;
      void router.invalidate();
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [router]);

  function toggleSidebar() {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage failures.
      }
      return next;
    });
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setAccountSheetOpen(false);
        setSignOutConfirmOpen(false);
        setSearchOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const pageOwnsPrimaryCta =
    location.pathname === "/dashboard" ||
    location.pathname === "/projects" ||
    location.pathname === "/services" ||
    location.pathname === "/dates";

  function requestSignOut() {
    setAccountSheetOpen(false);
    setSignOutConfirmOpen(true);
  }

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await authClient.signOut();
      setSignOutConfirmOpen(false);
      await router.invalidate();
      await navigate({ to: "/sign-in" });
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="blueprint-grid flex h-[100dvh] flex-col overflow-hidden bg-canvas text-ink md:flex-row">
      {/* Harbor Control Desktop Navy Sidebar (collapsible 232px <-> 76px, locked viewport height) */}
      <aside
        className={`hidden md:flex md:h-full md:shrink-0 md:flex-col md:overflow-hidden bg-[var(--navy)] text-[#FFFDF8] transition-[width,padding] duration-200 ${
          sidebarCollapsed ? "md:w-[76px] p-3" : "md:w-[232px] p-4"
        }`}
      >
        <div
          className={`flex items-center pb-6 pt-1 ${
            sidebarCollapsed ? "flex-col gap-3" : "justify-between px-2"
          }`}
        >
          <Link
            to="/dashboard"
            title="Shipyard"
            aria-label="Shipyard Overview"
            className="inline-flex items-center gap-2.5 font-display text-[22px] font-bold tracking-tight text-[#FFFDF8]"
          >
            <ShipYardMark size={28} variant="dark" />
            {!sidebarCollapsed ? <span>Shipyard</span> : null}
          </Link>

          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Minimize sidebar"}
            title={sidebarCollapsed ? "Expand sidebar" : "Minimize sidebar"}
            className="tactile-press inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] border border-[#FFFDF8]/16 bg-[#FFFDF8]/8 text-[#C9D6E6] hover:bg-[#FFFDF8]/16 hover:text-[#FFFDF8]"
          >
            {sidebarCollapsed ? (
              <CaretRight size={14} weight="bold" aria-hidden="true" />
            ) : (
              <CaretLeft size={14} weight="bold" aria-hidden="true" />
            )}
          </button>
        </div>

        <nav
          aria-label="Workspace navigation"
          className="flex flex-1 flex-col justify-between overflow-y-auto"
        >
          <div className="space-y-1">
            {WORKSPACE_NAV_ITEMS.map(({ to, label, icon: Icon }) => {
              const active = isNavActive(location.pathname, to);
              return (
                <Link
                  key={to}
                  to={to}
                  title={sidebarCollapsed ? label : undefined}
                  aria-label={label}
                  className={`flex items-center rounded-[10px] py-2.5 text-sm font-medium transition-colors ${
                    sidebarCollapsed
                      ? "justify-center px-0"
                      : "gap-2.5 px-3.5"
                  } ${
                    active
                      ? "bg-[#FFFDF8]/16 text-[#FFFDF8]"
                      : "text-[#C9D6E6] hover:bg-[#FFFDF8]/10 hover:text-[#FFFDF8]"
                  }`}
                >
                  <Icon
                    size={18}
                    weight="regular"
                    className={active ? "text-[#F2B84B]" : "text-[#C9D6E6]"}
                    aria-hidden="true"
                  />
                  {!sidebarCollapsed ? <span>{label}</span> : null}
                </Link>
              );
            })}

            <div className="pt-4 mt-4 border-t border-[#FFFDF8]/12 space-y-1">
              {SECONDARY_NAV_ITEMS.map(({ to, label, icon: Icon, badge }) => {
                const active = isNavActive(location.pathname, to);
                return (
                  <Link
                    key={to}
                    to={to}
                    title={sidebarCollapsed ? label : undefined}
                    aria-label={label}
                    className={`flex items-center rounded-[10px] py-2.5 text-sm font-medium transition-colors ${
                      sidebarCollapsed
                        ? "justify-center px-0"
                        : "justify-between gap-2 px-3.5"
                    } ${
                      active
                        ? "bg-[#FFFDF8]/16 text-[#FFFDF8]"
                        : "text-[#C9D6E6] hover:bg-[#FFFDF8]/10 hover:text-[#FFFDF8]"
                    }`}
                  >
                    <span
                      className={`flex items-center ${sidebarCollapsed ? "" : "gap-2.5"}`}
                    >
                      <Icon
                        size={18}
                        weight="regular"
                        className={active ? "text-[#F2B84B]" : "text-[#C9D6E6]"}
                        aria-hidden="true"
                      />
                      {!sidebarCollapsed ? <span>{label}</span> : null}
                    </span>
                    {!sidebarCollapsed && badge ? (
                      <span
                        className={`rounded-[6px] px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                          active
                            ? "bg-[#F2B84B] text-[#4A3300]"
                            : "bg-[#FFFDF8]/12 text-[#F2B84B]"
                        }`}
                      >
                        {badge}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Bottom Harbor Footer: Profile, Theme & Domain */}
        <div className="mt-4 space-y-2.5 border-t border-[#FFFDF8]/12 pt-3">
          {sidebarCollapsed ? (
            <div className="flex flex-col items-center gap-2">
              <Link
                to="/settings"
                search={{ tab: "profile" }}
                title={`${user.name} (Profile & Settings)`}
                aria-label="Profile & Settings"
                className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#E8604C] font-display text-[11px] font-bold text-[#FFFDF8] hover:opacity-90"
              >
                {getInitials(user.name)}
              </Link>
              <ThemeToggle compact variant="sidebar" />
              <button
                type="button"
                onClick={requestSignOut}
                disabled={signingOut}
                aria-label="Sign out"
                title="Sign out"
                className="rounded-lg p-1.5 text-[#C9D6E6]/80 hover:bg-[#FFFDF8]/12 hover:text-[#FFFDF8] disabled:opacity-60"
              >
                <SignOut size={15} weight="bold" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 rounded-[10px] bg-[#FFFDF8]/8 p-2">
                <Link
                  to="/settings"
                  search={{ tab: "profile" }}
                  className="flex min-w-0 flex-1 items-center gap-2 rounded-lg p-0.5 hover:bg-[#FFFDF8]/8"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[#E8604C] font-display text-[11px] font-bold text-[#FFFDF8]">
                    {getInitials(user.name)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-semibold text-[#FFFDF8]">
                      {user.name}
                    </span>
                    <span className="block truncate font-mono text-[10px] text-[#C9D6E6]/75">
                      Profile
                    </span>
                  </span>
                </Link>
                <ThemeToggle compact variant="sidebar" />
              </div>

              <div className="flex items-center justify-between gap-2 px-1">
                <span className="truncate font-mono text-[11px] text-[#C9D6E6]/65">
                  shipyard.mkzay.workers.dev
                </span>
                <button
                  type="button"
                  onClick={requestSignOut}
                  disabled={signingOut}
                  aria-label="Sign out"
                  title="Sign out"
                  className="rounded-lg p-1.5 text-[#C9D6E6]/80 hover:bg-[#FFFDF8]/12 hover:text-[#FFFDF8] disabled:opacity-60"
                >
                  <SignOut size={14} weight="bold" aria-hidden="true" />
                </button>
              </div>
            </>
          )}
        </div>
      </aside>

      {/* Main Fluid Workspace */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="relative min-h-14 shrink-0 border-b border-border/80 bg-canvas/95 pt-[max(0.5rem,env(safe-area-inset-top))] backdrop-blur-md md:h-[68px] md:border-b-0 md:pt-0">
          {pendingTo ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] animate-pulse bg-[var(--coral)] md:hidden"
            />
          ) : null}

          <div className="flex h-12 items-center justify-between gap-3 px-4 sm:px-8 md:h-[68px]">
            {/* Mobile Brand Mark */}
            <div className="flex items-center gap-2 md:hidden">
              <Link
                to="/dashboard"
                className="inline-flex min-h-[44px] items-center gap-2 font-display text-lg font-bold tracking-tight text-ink"
                aria-label="Shipyard Overview"
              >
                <ShipYardMark size={24} variant="light" />
                <span>Shipyard</span>
              </Link>
            </div>

            {/* Concept C Search Trigger (42px height, 1.5px --border-in, Ctrl K chip) */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden h-[42px] w-full max-w-[360px] items-center justify-between gap-3 rounded-[12px] border-[1.5px] border-[var(--border-in)] bg-[var(--card)] px-3.5 text-left transition-colors hover:border-[var(--coral)] md:flex"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <MagnifyingGlass
                  size={15}
                  weight="regular"
                  className="shrink-0 text-[#6B7B8C]"
                  aria-hidden="true"
                />
                <span className="truncate text-[13px] text-[#6B7B8C]">
                  Search projects, services, dates
                </span>
              </span>
              <kbd className="shrink-0 rounded-[6px] border border-border bg-well px-1.5 py-0.5 font-mono text-[11px] text-ink-muted">
                Ctrl K
              </kbd>
            </button>

            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Mobile Quick Search */}
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Open quick search"
                className="tactile-press inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-[12px] border-[1.5px] border-[var(--border-in)] bg-[var(--card)] text-ink-muted hover:border-citrus md:hidden"
              >
                <MagnifyingGlass size={18} weight="bold" aria-hidden="true" />
              </button>

              {!pageOwnsPrimaryCta ? (
                <Link
                  to="/projects"
                  search={{ new: true }}
                  className="btn-coral tactile-press hidden sm:inline-flex h-[42px] items-center gap-1.5 rounded-[12px] px-5 text-sm font-semibold"
                >
                  <Plus size={15} weight="bold" aria-hidden="true" />
                  <span>New project</span>
                </Link>
              ) : null}

              {/* Mobile Theme & Account Trigger */}
              <div className="flex items-center gap-1.5 md:hidden">
                <ThemeToggle
                  compact
                  className="min-h-[44px] min-w-[44px] md:min-h-0 md:min-w-0"
                />
                <button
                  type="button"
                  onClick={() => setAccountSheetOpen(true)}
                  aria-label="Open profile and settings menu"
                  className="tactile-press flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-[12px] bg-[var(--navy)] font-display text-xs font-bold text-[#FFFDF8]"
                >
                  {getInitials(user.name)}
                </button>
              </div>
            </div>
          </div>
        </header>

        <main
          ref={mainRef}
          className="flex-1 overflow-y-auto scroll-contain px-4 pt-3 pb-6 sm:px-8 sm:pt-3 sm:pb-10"
        >
          {children}
        </main>

        {/* Mobile Bottom Tab Bar (edge-to-edge docked inside locked 100dvh column) */}
        <nav
          aria-label="Mobile quick tabs"
          className="shrink-0 border-t border-border bg-[var(--card)]/96 px-1 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] backdrop-blur-md md:hidden"
        >
          <div className="grid grid-cols-5 gap-0.5">
            {MOBILE_DOCK_ITEMS.map(({ to, label, icon: Icon }) => {
              const routeActive = isNavActive(location.pathname, to);
              const visualActive = pendingTo ? pendingTo === to : routeActive;
              return (
                <Link
                  key={to}
                  to={to}
                  onClick={() => {
                    if (!routeActive) setPendingTo(to);
                  }}
                  aria-current={routeActive ? "page" : undefined}
                  className={`relative flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-[10px] px-1 py-1 text-[11px] font-semibold transition-transform active:scale-[0.95] ${
                    visualActive
                      ? "text-[var(--navy)] dark:text-[#FFFDF8]"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {visualActive ? (
                    <span
                      aria-hidden="true"
                      className="absolute top-0.5 h-[2.5px] w-6 rounded-full bg-[var(--coral)]"
                    />
                  ) : null}
                  <Icon
                    size={20}
                    weight={visualActive ? "fill" : "regular"}
                    className={visualActive ? "text-[var(--coral)]" : undefined}
                    aria-hidden="true"
                  />
                  <span className="max-w-full truncate leading-tight">{label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Portaled Mobile Account Sheet */}
      <PortalOverlay open={accountSheetOpen} onClose={() => setAccountSheetOpen(false)}>
        <div className="fixed inset-0 flex items-end justify-center md:hidden">
          <div
            className="fixed inset-0 bg-ink/40 backdrop-blur-[1px]"
            onClick={() => setAccountSheetOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Account and settings menu"
            className="surface-popover relative z-10 max-h-[85dvh] w-full overflow-y-auto scroll-contain rounded-t-[24px] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setAccountSheetOpen(false)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2 font-mono text-xs font-medium text-ink-muted hover:bg-well hover:text-ink"
              >
                <ArrowLeft size={16} weight="bold" aria-hidden="true" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => setAccountSheetOpen(false)}
                aria-label="Close account menu"
                className="flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-ink-muted hover:bg-well hover:text-ink"
              >
                <X size={18} weight="bold" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center gap-3 px-1">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[var(--navy)] font-display text-sm font-bold text-[#FFFDF8]">
                {getInitials(user.name)}
              </span>
              <div className="min-w-0">
                <p className="truncate font-display text-base font-bold text-ink">
                  {user.name}
                </p>
                <p className="truncate font-mono text-xs text-ink-muted">
                  {user.email}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <Link
                to="/settings"
                search={{ tab: "profile" }}
                onClick={() => setAccountSheetOpen(false)}
                className="flex min-h-[44px] items-center gap-2.5 rounded-[12px] border border-border bg-well/70 px-3.5 py-2.5 text-sm font-semibold text-ink"
              >
                <UserCircle size={18} weight="bold" className="text-primary" aria-hidden="true" />
                <span>Profile &amp; Account</span>
              </Link>
              <Link
                to="/settings"
                search={{ tab: "appearance" }}
                onClick={() => setAccountSheetOpen(false)}
                className="flex min-h-[44px] items-center gap-2.5 rounded-[12px] border border-border bg-well/70 px-3.5 py-2.5 text-sm font-semibold text-ink"
              >
                <GearSix size={18} weight="bold" className="text-primary" aria-hidden="true" />
                <span>Appearance &amp; Theme</span>
              </Link>
              <Link
                to="/settings"
                search={{ tab: "data" }}
                onClick={() => setAccountSheetOpen(false)}
                className="flex min-h-[44px] items-center gap-2.5 rounded-[12px] border border-border bg-well/70 px-3.5 py-2.5 text-sm font-semibold text-ink"
              >
                <ShareNetwork size={18} weight="bold" className="text-citrus-ink" aria-hidden="true" />
                <span>Notion Import &amp; CSV Backups</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setAccountSheetOpen(false);
                  void navigate({ to: "/projects", search: { new: true } });
                }}
                className="btn-coral tactile-press flex min-h-[44px] items-center justify-center gap-1.5 rounded-[12px] px-4 py-2.5 text-sm font-semibold"
              >
                <Plus size={15} weight="bold" aria-hidden="true" />
                <span>New project</span>
              </button>
              <button
                type="button"
                onClick={requestSignOut}
                disabled={signingOut}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-[12px] border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-sm font-semibold text-danger disabled:opacity-60"
              >
                <SignOut size={16} weight="bold" aria-hidden="true" />
                <span>{signingOut ? "Signing out..." : "Sign out"}</span>
              </button>
            </div>
          </div>
        </div>
      </PortalOverlay>

      {/* Portaled Sign Out Confirmation Modal */}
      <PortalOverlay
        open={signOutConfirmOpen}
        onClose={() => setSignOutConfirmOpen(false)}
        dismissDisabled={signingOut}
      >
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-ink/40 backdrop-blur-[1px]"
            onClick={() => {
              if (!signingOut) setSignOutConfirmOpen(false);
            }}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="signout-dialog-title"
            className="surface-popover relative z-10 w-full max-w-sm rounded-[20px] p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-ink-muted">
                  Session control
                </p>
                <h2
                  id="signout-dialog-title"
                  className="mt-1 font-display text-xl font-bold text-ink"
                >
                  Sign out of Shipyard?
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSignOutConfirmOpen(false)}
                disabled={signingOut}
                aria-label="Close confirmation"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-ink-muted hover:bg-well hover:text-ink disabled:opacity-60"
              >
                <X size={16} weight="bold" aria-hidden="true" />
              </button>
            </div>

            <p className="text-sm text-ink-muted">
              You are signed in as{" "}
              <span className="font-semibold text-ink">{user.email}</span>. You can
              sign back in at any time.
            </p>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setSignOutConfirmOpen(false)}
                disabled={signingOut}
                className="inline-flex min-h-[44px] items-center justify-center rounded-[12px] border border-border px-4 py-2 text-sm font-semibold text-ink hover:bg-well disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  void handleSignOut();
                }}
                disabled={signingOut}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[12px] bg-[var(--coral)] px-4 py-2 text-sm font-semibold text-[#FFFDF8] hover:opacity-95 disabled:opacity-60"
              >
                <SignOut size={15} weight="bold" aria-hidden="true" />
                <span>{signingOut ? "Signing out..." : "Sign out"}</span>
              </button>
            </div>
          </div>
        </div>
      </PortalOverlay>

      <CommandSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
      />
    </div>
  );
}
