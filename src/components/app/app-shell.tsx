import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate, useRouter } from "@tanstack/react-router";
import {
  CalendarBlank,
  FolderSimple,
  GearSix,
  MagnifyingGlass,
  Plus,
  SignOut,
  SquaresFour,
  Stack,
  TerminalWindow,
  UserCircle,
  X,
} from "@phosphor-icons/react";
import { authClient } from "@/lib/auth-client";
import type { SessionUser } from "@/lib/auth.functions";
import { CommandSearchModal } from "@/components/app/command-search";
import { ShipYardMark } from "@/components/app/shipyard-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";

interface AppShellProps {
  user: SessionUser;
  children: ReactNode;
}

const WORKSPACE_NAV_ITEMS = [
  { to: "/dashboard" as const, label: "Dashboard", icon: SquaresFour },
  { to: "/projects" as const, label: "Projects", icon: FolderSimple },
  { to: "/services" as const, label: "Services", icon: Stack },
  { to: "/dates" as const, label: "Dates", icon: CalendarBlank },
];

const CONNECT_NAV_ITEMS = [
  { to: "/agent" as const, label: "Agent Sync", icon: TerminalWindow, badge: "MCP" },
  { to: "/settings" as const, label: "Settings", icon: GearSix },
];

const MOBILE_DOCK_ITEMS = [
  { to: "/dashboard" as const, label: "Home", icon: SquaresFour },
  { to: "/projects" as const, label: "Projects", icon: FolderSimple },
  { to: "/services" as const, label: "Services", icon: Stack },
  { to: "/dates" as const, label: "Dates", icon: CalendarBlank },
  { to: "/agent" as const, label: "Agent", icon: TerminalWindow },
];

const ROUTE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/projects": "Projects",
  "/services": "Services",
  "/dates": "Important Dates",
  "/data": "Import & Export",
  "/agent": "Agent Sync",
  "/settings": "Profile & Settings",
};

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

export function AppShell({ user, children }: AppShellProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const router = useRouter();

  const [accountSheetOpen, setAccountSheetOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setAccountSheetOpen(false);
        setSearchOpen((prev) => !prev);
        return;
      }
      if (e.key === "Escape" && accountSheetOpen) {
        setAccountSheetOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [accountSheetOpen]);

  const pageTitle = location.pathname.startsWith("/projects/")
    ? "Project Details"
    : location.pathname.startsWith("/services/")
      ? "Service Dependencies"
      : (ROUTE_TITLES[location.pathname] ?? "ShipYard");

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await authClient.signOut();
      await router.invalidate();
      await navigate({ to: "/sign-in" });
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="blueprint-grid min-h-[100dvh] flex bg-canvas text-ink">
      {/* Desktop 2-Tier Architectural Sidebar */}
      <aside className="hidden md:flex md:w-64 md:shrink-0 md:flex-col border-r border-border bg-surface">
        <div className="flex h-16 items-center justify-between border-b border-border px-5">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight text-ink"
          >
            <ShipYardMark size={28} />
            <span>ShipYard</span>
          </Link>
        </div>

        <nav
          aria-label="Workspace navigation"
          className="flex-1 space-y-6 overflow-y-auto px-3 py-5"
        >
          {/* Tier 1: Core Workspace */}
          <div>
            <p className="px-3 text-[11px] font-bold uppercase tracking-[0.09em] text-ink-muted">
              Workspace
            </p>
            <div className="mt-2 space-y-1">
              {WORKSPACE_NAV_ITEMS.map(({ to, label, icon: Icon }) => {
                const active = isNavActive(location.pathname, to);
                return (
                  <Link
                    key={to}
                    to={to}
                    className={`tactile-press flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold ${
                      active
                        ? "btn-primary"
                        : "text-ink-muted hover:bg-well hover:text-ink"
                    }`}
                  >
                    <Icon
                      size={17}
                      weight={active ? "bold" : "regular"}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Tier 2: Connect & System */}
          <div className="border-t border-border pt-4">
            <p className="px-3 text-[11px] font-bold uppercase tracking-[0.09em] text-ink-muted">
              Connect &amp; System
            </p>
            <div className="mt-2 space-y-1">
              {CONNECT_NAV_ITEMS.map(({ to, label, icon: Icon, badge }) => {
                const active = isNavActive(location.pathname, to);
                return (
                  <Link
                    key={to}
                    to={to}
                    className={`tactile-press flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm font-semibold ${
                      active
                        ? "btn-primary"
                        : "text-ink-muted hover:bg-well hover:text-ink"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon
                        size={17}
                        weight={active ? "bold" : "regular"}
                        aria-hidden="true"
                      />
                      <span>{label}</span>
                    </span>
                    {badge ? (
                      <span
                        className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                          active
                            ? "bg-white/20 text-on-primary"
                            : "bg-citrus-soft text-citrus-ink"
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

        {/* Clickable Profile & Theme Card Footer */}
        <div className="border-t border-border p-3 space-y-2">
          <div className="flex items-center gap-2 rounded-2xl border border-border bg-well/75 p-2">
            <Link
              to="/settings"
              search={{ tab: "profile" }}
              className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl p-1 hover:bg-surface/70"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#3E3BD1] to-[#E85A14] font-display text-xs font-bold text-white">
                {getInitials(user.name)}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-bold text-ink">
                  {user.name}
                </span>
                <span className="block truncate text-[11px] text-ink-muted">
                  Profile &amp; Settings
                </span>
              </span>
            </Link>
            <ThemeToggle compact />
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="tactile-press flex w-full items-center justify-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold text-ink-muted hover:bg-danger-soft hover:text-danger disabled:opacity-60"
          >
            <SignOut size={14} weight="bold" aria-hidden="true" />
            <span>{signingOut ? "Signing out..." : "Sign out"}</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="safe-top sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-surface/88 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <Link
              to="/dashboard"
              className="shrink-0 md:hidden"
              aria-label="ShipYard Dashboard"
            >
              <ShipYardMark size={26} />
            </Link>
            <h1 className="truncate font-display text-lg font-bold tracking-tight text-ink">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Search */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open quick search"
              className="tactile-press inline-flex items-center justify-center rounded-xl border border-border-strong bg-well p-2 text-ink-muted hover:border-primary/60 hover:text-ink sm:hidden"
            >
              <MagnifyingGlass size={16} weight="bold" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="tactile-press hidden sm:flex items-center gap-2.5 rounded-xl border border-border-strong bg-well/80 px-3 py-1.5 text-xs text-ink-muted hover:border-primary/60 hover:bg-surface hover:text-ink"
            >
              <MagnifyingGlass
                size={14}
                weight="bold"
                className="text-primary"
                aria-hidden="true"
              />
              <span>Search projects, tech, services...</span>
              <kbd className="rounded-md border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-muted">
                Ctrl K
              </kbd>
            </button>

            <Link
              to="/projects"
              search={{ new: true }}
              className="btn-citrus tactile-press hidden sm:inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold"
            >
              <Plus size={14} weight="bold" aria-hidden="true" />
              <span>New project</span>
            </Link>

            {/* Mobile quick theme toggle + Account Sheet Trigger */}
            <div className="flex items-center gap-1.5 md:hidden">
              <ThemeToggle compact />
              <button
                type="button"
                onClick={() => setAccountSheetOpen(true)}
                aria-label="Open profile and settings menu"
                className="tactile-press flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#3E3BD1] to-[#E85A14] font-display text-xs font-bold text-white"
              >
                {getInitials(user.name)}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 pb-24 sm:p-6 sm:pb-24 md:pb-8 lg:p-8">
          {children}
        </main>
      </div>

      {/* Mobile Account & Quick Menu Sheet (replaces awkward left hamburger drawer) */}
      {accountSheetOpen ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center md:hidden">
          <div
            className="fixed inset-0 bg-ink/40 backdrop-blur-[1px]"
            onClick={() => setAccountSheetOpen(false)}
            aria-hidden="true"
          />
          <div className="surface-popover safe-bottom relative z-10 w-full rounded-t-3xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#3E3BD1] to-[#E85A14] font-display text-sm font-bold text-white">
                  {getInitials(user.name)}
                </span>
                <div>
                  <p className="font-display text-sm font-bold text-ink">
                    {user.name}
                  </p>
                  <p className="font-mono text-xs text-ink-muted">
                    {user.email}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAccountSheetOpen(false)}
                aria-label="Close account menu"
                className="rounded-xl p-1.5 text-ink-muted hover:bg-well hover:text-ink"
              >
                <X size={18} weight="bold" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <Link
                to="/settings"
                search={{ tab: "profile" }}
                onClick={() => setAccountSheetOpen(false)}
                className="flex items-center gap-2.5 rounded-xl border border-border bg-well px-3.5 py-2.5 text-sm font-semibold text-ink"
              >
                <UserCircle size={17} weight="bold" className="text-primary" aria-hidden="true" />
                <span>Profile &amp; Account</span>
              </Link>
              <Link
                to="/settings"
                search={{ tab: "appearance" }}
                onClick={() => setAccountSheetOpen(false)}
                className="flex items-center gap-2.5 rounded-xl border border-border bg-well px-3.5 py-2.5 text-sm font-semibold text-ink"
              >
                <GearSix size={17} weight="bold" className="text-primary" aria-hidden="true" />
                <span>Appearance &amp; Theme</span>
              </Link>
              <Link
                to="/settings"
                search={{ tab: "data" }}
                onClick={() => setAccountSheetOpen(false)}
                className="flex items-center gap-2.5 rounded-xl border border-border bg-well px-3.5 py-2.5 text-sm font-semibold text-ink"
              >
                <Stack size={17} weight="bold" className="text-citrus-ink" aria-hidden="true" />
                <span>Notion Import &amp; CSV Backups</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setAccountSheetOpen(false);
                  void navigate({ to: "/projects", search: { new: true } });
                }}
                className="btn-citrus tactile-press flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold"
              >
                <Plus size={15} weight="bold" aria-hidden="true" />
                <span>New project</span>
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className="flex items-center justify-center gap-2 rounded-xl border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-sm font-semibold text-danger disabled:opacity-60"
              >
                <SignOut size={16} weight="bold" aria-hidden="true" />
                <span>{signingOut ? "Signing out..." : "Sign out"}</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Mobile Floating Dock */}
      <nav
        aria-label="Mobile quick tabs"
        className="safe-bottom pointer-events-none fixed inset-x-0 bottom-0 z-30 px-3 pb-2 md:hidden"
      >
        <div className="surface-popover pointer-events-auto grid grid-cols-5 gap-1 rounded-2xl p-1.5">
          {MOBILE_DOCK_ITEMS.map(({ to, label, icon: Icon }) => {
            const active = isNavActive(location.pathname, to);
            return (
              <Link
                key={to}
                to={to}
                className={`tactile-press flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[11px] font-semibold ${
                  active
                    ? "btn-primary"
                    : "text-ink-muted hover:bg-well hover:text-ink"
                }`}
              >
                <Icon
                  size={18}
                  weight={active ? "bold" : "regular"}
                  aria-hidden="true"
                />
                <span className="truncate">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <CommandSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
      />
    </div>
  );
}
