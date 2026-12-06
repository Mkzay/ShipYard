import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, LockSimple } from "@phosphor-icons/react";
import { getSessionFn } from "@/lib/auth.functions";
import { ShipYardMark } from "@/components/app/shipyard-logo";
import {
  LandingHarborScene,
  LayeredShipHullIllustration,
  OceanWaveStrip,
} from "@/components/harbor/harbor-illustrations";
import { HarborSearchPreview } from "@/components/landing/harbor-search-preview";
import { SecretGuardDemo } from "@/components/landing/secret-guard-demo";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export const Route = createFileRoute("/")({
  loader: () => getSessionFn(),
  component: LandingPage,
});

const ORBITAL_NODES: Array<{
  name: string;
  dotColor: string;
  posClass: string;
  lineCoords: { x1: number; y1: number; x2: number; y2: number };
}> = [
  {
    name: "Vercel",
    dotColor: "#E8604C",
    posClass: "top-[10%] left-[8%] xl:left-[12%]",
    lineCoords: { x1: 180, y1: 72, x2: 560, y2: 195 },
  },
  {
    name: "Next.js",
    dotColor: "#1F3A5F",
    posClass: "top-[2%] left-[27%] xl:left-[30%]",
    lineCoords: { x1: 390, y1: 28, x2: 580, y2: 180 },
  },
  {
    name: "Gemini",
    dotColor: "#8E7CC3",
    posClass: "top-[2%] right-[24%] xl:right-[28%]",
    lineCoords: { x1: 860, y1: 28, x2: 660, y2: 180 },
  },
  {
    name: "Supabase",
    dotColor: "#6FA287",
    posClass: "top-[13%] right-[6%] xl:right-[10%]",
    lineCoords: { x1: 1050, y1: 86, x2: 680, y2: 195 },
  },
  {
    name: "Better Auth",
    dotColor: "#3E7CB1",
    posClass: "top-[42%] left-[3%] xl:left-[7%]",
    lineCoords: { x1: 120, y1: 210, x2: 540, y2: 225 },
  },
  {
    name: "Sentry",
    dotColor: "#C46B6B",
    posClass: "top-[44%] right-[3%] xl:right-[7%]",
    lineCoords: { x1: 1090, y1: 215, x2: 700, y2: 225 },
  },
  {
    name: "Neon",
    dotColor: "#6FA287",
    posClass: "top-[64%] left-[12%] xl:left-[16%]",
    lineCoords: { x1: 220, y1: 315, x2: 560, y2: 245 },
  },
  {
    name: "Render",
    dotColor: "#F2B84B",
    posClass: "top-[65%] right-[12%] xl:right-[16%]",
    lineCoords: { x1: 990, y1: 320, x2: 680, y2: 245 },
  },
];

const TICKER_ITEMS = [
  { name: "WishCanvas", status: "LIVE", color: "#6FA287" },
  { name: "Bookbound", status: "LIVE", color: "#6FA287" },
  { name: "Who's the Imposter", status: "LIVE", color: "#6FA287" },
  { name: "EidRecap", status: "BUILDING", color: "#F2B84B" },
  { name: "Visual Flow", status: "BUILDING", color: "#F2B84B" },
  { name: "Provisions", status: "IDEA", color: "#E8604C", hollow: true },
  { name: "AmeriCare Portal", status: "DONE", color: "#7FB2D8" },
];

const CATALOG_CHIPS = [
  "Vercel 7",
  "Neon 4",
  "Next.js 3",
  "Render 2",
  "Supabase 2",
  "Better Auth 2",
  "Gemini 1",
  "Sentry 1",
  "Resend 1",
];

function LandingPage() {
  const { session } = Route.useLoaderData();
  const isSignedIn = Boolean(session);
  const [hoveredDeck, setHoveredDeck] = useState<string | null>("Frontend");

  return (
    <div className="blueprint-grid min-h-[100dvh] bg-canvas text-ink">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] w-full max-w-[1180px] items-center justify-between gap-4 px-5 md:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 font-display text-[22px] font-bold tracking-tight text-ink"
          >
            <ShipYardMark size={28} variant="light" />
            <span>Shipyard</span>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden sm:flex items-center gap-7 text-sm font-medium text-[var(--ink-2)]"
          >
            <a href="#stack-map" className="transition-colors hover:text-ink">
              Projects
            </a>
            <a href="#catalog" className="transition-colors hover:text-ink">
              Stacks
            </a>
            <a href="#security" className="transition-colors hover:text-ink">
              Dates
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle compact />
            <Link
              to={isSignedIn ? "/dashboard" : "/sign-in"}
              className="btn-coral tactile-press inline-flex items-center gap-1.5 whitespace-nowrap rounded-[12px] px-5 py-2.5 text-sm font-semibold"
            >
              <span>{isSignedIn ? "Open fleet" : "Launch"}</span>
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero with Orbital Nodes & Floating Interactive Search */}
        <section className="relative overflow-hidden pt-8 md:pt-12">
          <div className="relative mx-auto w-full max-w-[1220px] px-5 md:px-8">
            {/* Orbital Service Connectors (Desktop Wide) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 hidden lg:block"
            >
              <svg
                viewBox="0 0 1200 440"
                className="h-full w-full"
                fill="none"
              >
                {ORBITAL_NODES.map((node) => (
                  <line
                    key={node.name}
                    x1={node.lineCoords.x1}
                    y1={node.lineCoords.y1}
                    x2={node.lineCoords.x2}
                    y2={node.lineCoords.y2}
                    stroke="var(--line-soft)"
                    strokeWidth="1.2"
                    className="animate-harbor-dash"
                  />
                ))}
              </svg>
              {ORBITAL_NODES.map((node) => (
                <div
                  key={node.name}
                  className={`absolute inline-flex items-center gap-2 ${node.posClass}`}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border-2 bg-[var(--card)]"
                    style={{ borderColor: node.dotColor }}
                  />
                  <span className="font-mono text-[11px] font-medium text-ink-muted">
                    {node.name}
                  </span>
                </div>
              ))}
            </div>

            {/* Center Hero Stack */}
            <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-[var(--card)] px-3.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-ink-muted shadow-xs">
                <span className="h-2 w-2 rounded-full bg-[#6FA287]" aria-hidden="true" />
                <span>Stack ledger · Zero credentials · MCP ready</span>
              </div>

              <h1 className="mt-6 font-display text-[2.65rem] font-bold leading-[1.03] tracking-[-0.03em] text-ink sm:text-[3.75rem] lg:text-[4.25rem]">
                Your whole stack, on{" "}
                <span className="text-[var(--coral)]">one screen.</span>
              </h1>

              <p className="mt-5 max-w-[46ch] text-base leading-[1.55] text-[var(--ink-2)] sm:text-[17px]">
                Shipyard tracks every project you build, the services under each
                one, and the dates you cannot afford to miss.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to={isSignedIn ? "/dashboard" : "/sign-in"}
                  className="btn-navy tactile-press inline-flex items-center gap-2 rounded-[12px] px-5 py-3 text-sm font-semibold"
                >
                  <span>{isSignedIn ? "Open Shipyard" : "Launch Shipyard"}</span>
                  <ArrowRight size={15} weight="bold" aria-hidden="true" />
                </Link>
                <a
                  href="#stack-map"
                  className="btn-tertiary tactile-press inline-flex items-center gap-2 rounded-[12px] px-5 py-3 text-sm font-semibold"
                >
                  <span>View a stack map</span>
                </a>
              </div>

              <div className="mt-9 w-full">
                <HarborSearchPreview />
              </div>
            </div>
          </div>

          {/* Full-Bleed Harbor Panorama */}
          <div className="-mt-10 sm:-mt-12">
            <LandingHarborScene />
          </div>

          {/* Seamless Duplicated Project Ticker */}
          <div className="overflow-hidden border-y border-border bg-[var(--card)]/70 py-2.5">
            <div className="animate-harbor-ticker flex w-max items-center gap-8 whitespace-nowrap">
              {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
                <span
                  key={`${item.name}-${idx}`}
                  className="inline-flex items-center gap-2 font-mono text-xs text-ink"
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      item.hollow ? "border-2 bg-transparent" : ""
                    }`}
                    style={
                      item.hollow
                        ? { borderColor: item.color }
                        : { backgroundColor: item.color }
                    }
                    aria-hidden="true"
                  />
                  <span className="font-semibold">{item.name}</span>
                  <span className="text-[10px] uppercase tracking-[0.04em] text-ink-muted">
                    {item.status}
                  </span>
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Features Bento Grid */}
        <section
          id="stack-map"
          className="mx-auto w-full max-w-[1180px] px-5 pt-20 pb-6 md:px-8 md:pt-24"
        >
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--coral-ink)]">
            What you get
          </p>
          <h2 className="mt-2 max-w-[18ch] font-display text-3xl font-bold leading-[1.08] tracking-[-0.025em] text-ink sm:text-[2.75rem]">
            Built for a builder with a lot of moving parts.
          </h2>

          {/* Top Row: 2 Bento Cards */}
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="harbor-panel flex flex-col justify-between rounded-[20px] p-6 sm:p-7">
              <div>
                <h3 className="font-display text-[21px] font-bold text-ink">
                  Stack map
                </h3>
                <p className="mt-1.5 max-w-[38ch] text-sm leading-[1.55] text-[var(--ink-2)]">
                  Open any project to see the services it runs on, deck by deck,
                  with plan and state on each.
                </p>
              </div>
              <div className="mt-6 flex flex-col items-center justify-center rounded-[14px] bg-canvas/70 px-4 py-5">
                <LayeredShipHullIllustration
                  activeDeck={hoveredDeck}
                  onSelectDeck={setHoveredDeck}
                />
                <p className="mt-2 font-mono text-[11px] font-medium text-ink-muted">
                  Deck layer:{" "}
                  <span className="font-semibold text-ink">
                    {hoveredDeck ?? "Click a hull layer"}
                  </span>
                </p>
              </div>
            </div>

            <div
              id="catalog"
              className="harbor-panel flex flex-col justify-between rounded-[20px] p-6 sm:p-7"
            >
              <div>
                <h3 className="font-display text-[21px] font-bold text-ink">
                  One service catalog
                </h3>
                <p className="mt-1.5 max-w-[38ch] text-sm leading-[1.55] text-[var(--ink-2)]">
                  Exact names, reused everywhere. See which builds share Neon,
                  Vercel, or Resend at a glance.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {CATALOG_CHIPS.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-[6px] border border-border bg-canvas px-3 py-1.5 font-mono text-xs font-medium text-ink"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Row: 3 Bento Cards */}
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
            {/* Renewal radar */}
            <div className="harbor-panel flex flex-col justify-between rounded-[20px] p-6">
              <div>
                <h3 className="font-display text-[19px] font-bold text-ink">
                  Renewal radar
                </h3>
                <p className="mt-1 text-sm text-[var(--ink-2)]">
                  Domains and plans, counted down.
                </p>
              </div>
              <div className="mt-6 flex justify-center">
                <div
                  role="img"
                  aria-label="96 days until domain renewal"
                  className="relative flex h-[112px] w-[112px] items-center justify-center"
                >
                  <svg viewBox="0 0 112 112" className="h-full w-full -rotate-90">
                    <circle
                      cx="56"
                      cy="56"
                      r="42"
                      fill="none"
                      stroke="var(--tan)"
                      strokeWidth="9"
                    />
                    <circle
                      cx="56"
                      cy="56"
                      r="42"
                      fill="none"
                      stroke="#E8604C"
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeDasharray={264}
                      strokeDashoffset={92}
                    />
                  </svg>
                  <span className="absolute font-display text-2xl font-bold text-ink">
                    96d
                  </span>
                </div>
              </div>
            </div>

            {/* Timeboxed notes */}
            <div className="harbor-panel flex flex-col justify-between rounded-[20px] p-6">
              <div>
                <h3 className="font-display text-[19px] font-bold text-ink">
                  Timeboxed notes
                </h3>
                <p className="mt-1 text-sm text-[var(--ink-2)]">
                  Scope, deadline and next step on every project.
                </p>
              </div>
              <div className="mt-6 rounded-[12px] bg-canvas p-4 border-l-[3px] border-l-[#F2B84B] font-mono text-xs leading-relaxed text-ink">
                <p>Timebox: 1 weekend</p>
                <p>Next step: Verify webhook</p>
                <p>Demo: yes</p>
              </div>
            </div>

            {/* Zero credentials */}
            <div className="harbor-panel flex flex-col justify-between rounded-[20px] p-6">
              <div>
                <h3 className="font-display text-[19px] font-bold text-ink">
                  Zero credentials
                </h3>
                <p className="mt-1 text-sm text-[var(--ink-2)]">
                  Shipyard records what you use, never the keys.
                </p>
              </div>
              <div className="mt-6 flex items-center justify-center py-4">
                <span className="inline-flex h-16 w-16 items-center justify-center rounded-[16px] bg-[#1F3A5F] text-[#FFFDF8]">
                  <LockSimple size={28} weight="fill" aria-hidden="true" />
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Live Secret Guard Verification */}
        <SecretGuardDemo />

        {/* Closing Deep Navy Wave Banner */}
        <section className="mx-auto w-full max-w-[1180px] px-5 pt-10 pb-20 md:px-8">
          <div className="relative overflow-hidden rounded-[24px] bg-[#1F3A5F] px-6 pt-12 pb-16 text-center text-[#FFFDF8] shadow-[0_24px_48px_-24px_rgba(31,58,95,0.45)] sm:px-10 sm:pt-14 sm:pb-20">
            <h2 className="relative z-10 font-display text-3xl font-bold tracking-tight text-[#FFFDF8] sm:text-4xl">
              Know what you have shipped.
            </h2>
            <p className="relative z-10 mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#C9D6E6]">
              Everything you have built and plan to build, in one quiet harbor.
            </p>
            <div className="relative z-10 mt-6">
              <Link
                to={isSignedIn ? "/dashboard" : "/sign-in"}
                className="btn-sun tactile-press inline-flex items-center gap-2 rounded-[12px] px-6 py-3 text-sm font-semibold"
              >
                <span>{isSignedIn ? "Open Shipyard" : "Launch Shipyard"}</span>
                <ArrowRight size={15} weight="bold" aria-hidden="true" />
              </Link>
            </div>
            <OceanWaveStrip
              height={32}
              baseColor="#2F6699"
              className="absolute inset-x-0 bottom-0 opacity-85"
            />
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-surface/60 py-8">
        <div className="mx-auto flex w-full max-w-[1180px] flex-col items-start justify-between gap-3 px-5 sm:flex-row sm:items-center md:px-8">
          <span className="inline-flex items-center gap-2 font-display text-base font-bold text-ink">
            <ShipYardMark size={22} variant="light" />
            <span>Shipyard</span>
          </span>
          <span className="font-mono text-xs text-ink-muted">
            shipyard.mkzay.workers.dev · No credentials stored.
          </span>
        </div>
      </footer>
    </div>
  );
}
