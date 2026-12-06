import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate, useRouter } from "@tanstack/react-router";
import {
  ArrowsLeftRight,
  CalendarBlank,
  FolderSimple,
  List,
  MagnifyingGlass,
  SignOut,
  SquaresFour,
  Stack,
  TerminalWindow,
  X,
} from "@phosphor-icons/react";
import { authClient } from "@/lib/auth-client";
import type { SessionUser } from "@/lib/auth.functions";
import { CommandSearchModal } from "@/components/app/command-search";
import { ShipYardMark } from "@/components/app/shipyard-logo";

interface AppShellProps {
  user: SessionUser;
  children: ReactNode;
}

const NAV_ITEMS = [
  { to: "/dashboard" as const, label: "Dashboard", icon: SquaresFour },
  { to: "/projects" as const, label: "Projects", icon: FolderSimple },
  { to: "/services" as const, label: "Services", icon: Stack },
  { to: "/dates" as const, label: "Dates", icon: CalendarBlank },
  { to: "/data" as const, label: "Import / Export", icon: ArrowsLeftRight },
  { to: "/agent" as const, label: "Agent Sync", icon: TerminalWindow },
];

const MOBILE_TAB_ITEMS = [
  { to: "/dashboard" as const, label: "Overview", icon: SquaresFour },
  { to: "/projects" as const, label: "Projects", icon: FolderSimple },
  { to: "/services" as const, label: "Services", icon: Stack },
  { to: "/dates" as const, label: "Dates", icon: CalendarBlank },
];

const ROUTE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/projects": "Projects",
  "/services": "Services",
  "/dates": "Important Dates",
  "/data": "Import & Export",
  "/agent": "Agent Sync",
};

function isNavActive(pathname: string, to: string): boolean {
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function AppShell({ user, children }: AppShellProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const router = useRouter();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setMobileNavOpen(false);
        setSearchOpen((prev) => !prev);
        return;
      }
      if (e.key === "Escape" && mobileNavOpen) {
        setMobileNavOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileNavOpen]);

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
    <div className="min-h-[100dvh] flex bg-paper text-ink">
      {/* Desktop persistent sidebar */}
      <aside className="hidden md:flex md:w-60 md:shrink-0 md:flex-col border-r border-border bg-surface">
        <div className="flex h-14 items-center justify-between border-b border-border px-5">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2.5 font-serif text-xl font-semibold tracking-tight text-ink"
          >
            <ShipYardMark size={26} />
            <span>ShipYard</span>
          </Link>
        </div>

        <nav
          aria-label="Workspace navigation"
          className="flex-1 space-y-1 px-3 py-4"
        >
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const active = isNavActive(location.pathname, to);
            return (
              <Link
                key={to}
                to={to}
                className={`tactile-press flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium ${
                  active
                    ? "bg-forest text-paper"
                    : "text-ink-muted hover:bg-surface-muted hover:text-ink"
                }`}
              >
                <Icon size={17} weight="regular" aria-hidden="true" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-border p-3">
          <div className="rounded-md bg-paper px-3 py-2.5">
            <p className="truncate text-xs font-semibold text-ink">
              {user.name}
            </p>
            <p className="truncate text-[11px] text-ink-muted">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="tactile-press mt-2 flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs font-medium text-ink-muted hover:bg-surface-muted hover:text-ink disabled:opacity-60"
          >
            <SignOut size={15} weight="regular" aria-hidden="true" />
            <span>{signingOut ? "Signing out..." : "Sign out"}</span>
          </button>
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileNavOpen ? (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div
            className="fixed inset-0 bg-ink/30"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="safe-top safe-bottom relative z-10 flex w-64 max-w-[80vw] flex-col overflow-y-auto overscroll-contain border-r border-border bg-surface">
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4">
              <span className="inline-flex items-center gap-2 font-serif text-lg font-semibold text-ink">
                <ShipYardMark size={24} />
                <span>ShipYard</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-md p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink"
              >
                <X size={18} weight="regular" aria-hidden="true" />
              </button>
            </div>
            <nav
              aria-label="Mobile navigation"
              className="flex-1 space-y-1 px-3 py-4"
            >
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
                const active = isNavActive(location.pathname, to);
                return (
                  <Link
                    key={to}
                    to={to}
                    onClick={() => setMobileNavOpen(false)}
                    className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium ${
                      active
                        ? "bg-forest text-paper"
                        : "text-ink-muted hover:bg-surface-muted hover:text-ink"
                    }`}
                  >
                    <Icon size={17} weight="regular" aria-hidden="true" />
                    <span>{label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="border-t border-border p-3">
              <p className="truncate px-2 text-xs font-semibold text-ink">
                {user.name}
              </p>
              <p className="truncate px-2 text-[11px] text-ink-muted">
                {user.email}
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className="mt-2 flex w-full items-center gap-2 rounded-md px-2 py-2 text-xs font-medium text-ink-muted hover:bg-surface-muted hover:text-ink"
              >
                <SignOut size={15} weight="regular" aria-hidden="true" />
                <span>{signingOut ? "Signing out..." : "Sign out"}</span>
              </button>
            </div>
          </aside>
        </div>
      ) : null}

      {/* Main workspace column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="safe-top sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between border-b border-border bg-surface/90 px-4 backdrop-blur-xs sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="tactile-press rounded-md p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink md:hidden"
            >
              <List size={20} weight="regular" aria-hidden="true" />
            </button>
            <h1 className="truncate font-serif text-lg font-medium tracking-tight text-ink">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open quick search"
              className="tactile-press inline-flex items-center justify-center rounded-md border border-border bg-paper p-2 text-ink-muted hover:border-border-strong hover:text-ink sm:hidden"
            >
              <MagnifyingGlass size={16} weight="regular" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="tactile-press hidden sm:flex items-center gap-2 rounded-md border border-border bg-paper px-3 py-1.5 text-xs text-ink-muted hover:border-border-strong hover:text-ink"
            >
              <MagnifyingGlass size={14} weight="regular" aria-hidden="true" />
              <span>Search projects, services, dates...</span>
              <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 text-[10px] font-medium text-ink-muted">
                Ctrl K
              </kbd>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 pb-24 sm:p-6 sm:pb-24 md:pb-8 lg:p-8">
          {children}
        </main>
      </div>

      {/* Mobile bottom tab navigation */}
      <nav
        aria-label="Mobile quick tabs"
        className="safe-bottom fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-border bg-surface/95 backdrop-blur-xs md:hidden"
      >
        {MOBILE_TAB_ITEMS.map(({ to, label, icon: Icon }) => {
          const active = isNavActive(location.pathname, to);
          return (
            <Link
              key={to}
              to={to}
              className={`tactile-press flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] font-medium ${
                active ? "text-forest" : "text-ink-muted hover:text-ink"
              }`}
            >
              <Icon
                size={19}
                weight={active ? "fill" : "regular"}
                aria-hidden="true"
              />
              <span className="truncate">{label}</span>
            </Link>
          );
        })}
      </nav>

      <CommandSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
      />
    </div>
  );
}
