import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate, useRouter } from "@tanstack/react-router";
import {
  CalendarBlank,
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
import { CommandSearchModal } from "@/components/app/command-search";
import { ShipYardMark } from "@/components/app/shipyard-logo";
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

  const pageOwnsPrimaryCta =
    location.pathname === "/projects" ||
    location.pathname === "/services" ||
    location.pathname === "/dates";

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
      {/* Harbor Control Desktop Navy Sidebar (232px, sticky full viewport) */}
      <aside className="hidden md:sticky md:top-0 md:flex md:h-[100dvh] md:w-[232px] md:shrink-0 md:self-start md:flex-col md:overflow-hidden bg-[var(--navy)] p-4 text-[#FFFDF8]">
        <div className="flex items-center px-2 pt-1 pb-6">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2.5 font-display text-[22px] font-bold tracking-tight text-[#FFFDF8]"
          >
            <ShipYardMark size={28} variant="dark" />
            <span>Shipyard</span>
          </Link>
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
                  className={`flex items-center gap-2.5 rounded-[10px] px-3.5 py-2.5 text-sm font-medium transition-colors ${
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
                  <span>{label}</span>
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
                    className={`flex items-center justify-between gap-2 rounded-[10px] px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-[#FFFDF8]/16 text-[#FFFDF8]"
                        : "text-[#C9D6E6] hover:bg-[#FFFDF8]/10 hover:text-[#FFFDF8]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon
                        size={18}
                        weight="regular"
                        className={active ? "text-[#F2B84B]" : "text-[#C9D6E6]"}
                        aria-hidden="true"
                      />
                      <span>{label}</span>
                    </span>
                    {badge ? (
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
              onClick={handleSignOut}
              disabled={signingOut}
              aria-label="Sign out"
              title="Sign out"
              className="rounded-lg p-1.5 text-[#C9D6E6]/80 hover:bg-[#FFFDF8]/12 hover:text-[#FFFDF8] disabled:opacity-60"
            >
              <SignOut size={14} weight="bold" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Fluid Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="safe-top sticky top-0 z-20 flex h-[68px] shrink-0 items-center justify-between gap-3 bg-canvas/92 px-4 backdrop-blur-md sm:px-8">
          {/* Mobile Brand Mark */}
          <div className="flex items-center gap-2 md:hidden">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 font-display text-lg font-bold tracking-tight text-ink"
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

          <div className="flex items-center gap-2">
            {/* Mobile Quick Search */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open quick search"
              className="tactile-press inline-flex h-9 w-9 items-center justify-center rounded-[10px] border-[1.5px] border-[var(--border-in)] bg-[var(--card)] text-ink-muted hover:border-citrus md:hidden"
            >
              <MagnifyingGlass size={16} weight="bold" aria-hidden="true" />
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
              <ThemeToggle compact />
              <button
                type="button"
                onClick={() => setAccountSheetOpen(true)}
                aria-label="Open profile and settings menu"
                className="tactile-press flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--navy)] font-display text-xs font-bold text-[#FFFDF8]"
              >
                {getInitials(user.name)}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 pt-2 pb-24 sm:px-8 sm:pt-3 sm:pb-12">
          {children}
        </main>
      </div>

      {/* Mobile Account Sheet */}
      {accountSheetOpen ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center md:hidden">
          <div
            className="fixed inset-0 bg-ink/40 backdrop-blur-[1px]"
            onClick={() => setAccountSheetOpen(false)}
            aria-hidden="true"
          />
          <div className="surface-popover safe-bottom relative z-10 w-full rounded-t-[24px] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[var(--navy)] font-display text-sm font-bold text-[#FFFDF8]">
                  {getInitials(user.name)}
                </span>
                <div>
                  <p className="font-display text-base font-bold text-ink">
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
                className="flex items-center gap-2.5 rounded-[12px] border border-border bg-well/70 px-3.5 py-2.5 text-sm font-semibold text-ink"
              >
                <UserCircle size={17} weight="bold" className="text-primary" aria-hidden="true" />
                <span>Profile &amp; Account</span>
              </Link>
              <Link
                to="/settings"
                search={{ tab: "appearance" }}
                onClick={() => setAccountSheetOpen(false)}
                className="flex items-center gap-2.5 rounded-[12px] border border-border bg-well/70 px-3.5 py-2.5 text-sm font-semibold text-ink"
              >
                <GearSix size={17} weight="bold" className="text-primary" aria-hidden="true" />
                <span>Appearance &amp; Theme</span>
              </Link>
              <Link
                to="/settings"
                search={{ tab: "data" }}
                onClick={() => setAccountSheetOpen(false)}
                className="flex items-center gap-2.5 rounded-[12px] border border-border bg-well/70 px-3.5 py-2.5 text-sm font-semibold text-ink"
              >
                <ShareNetwork size={17} weight="bold" className="text-citrus-ink" aria-hidden="true" />
                <span>Notion Import &amp; CSV Backups</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setAccountSheetOpen(false);
                  void navigate({ to: "/projects", search: { new: true } });
                }}
                className="btn-coral tactile-press flex items-center justify-center gap-1.5 rounded-[12px] px-4 py-2.5 text-sm font-semibold"
              >
                <Plus size={15} weight="bold" aria-hidden="true" />
                <span>New project</span>
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className="flex items-center justify-center gap-2 rounded-[12px] border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-sm font-semibold text-danger disabled:opacity-60"
              >
                <SignOut size={16} weight="bold" aria-hidden="true" />
                <span>{signingOut ? "Signing out..." : "Sign out"}</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile quick tabs"
        className="safe-bottom pointer-events-none fixed inset-x-0 bottom-0 z-30 px-3 pb-2 md:hidden"
      >
        <div className="surface-popover pointer-events-auto grid grid-cols-5 gap-1 rounded-[18px] p-1.5">
          {MOBILE_DOCK_ITEMS.map(({ to, label, icon: Icon }) => {
            const active = isNavActive(location.pathname, to);
            return (
              <Link
                key={to}
                to={to}
                className={`tactile-press flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-[12px] px-1 py-1 text-[11px] font-semibold ${
                  active
                    ? "bg-[var(--navy)] text-[#FFFDF8]"
                    : "text-ink-muted hover:bg-well hover:text-ink"
                }`}
              >
                <Icon
                  size={18}
                  weight="regular"
                  className={active ? "text-[#F2B84B]" : undefined}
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
