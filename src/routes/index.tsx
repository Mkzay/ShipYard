import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "@phosphor-icons/react";
import { getSessionFn } from "@/lib/auth.functions";
import { ShipYardMark } from "@/components/app/shipyard-logo";
import {
  LandingHarborScene,
  OceanWaveStrip,
} from "@/components/harbor/harbor-illustrations";
import { HarborBento } from "@/components/landing/harbor-bento";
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
    posClass: "top-[18%] left-[5%] xl:left-[8%]",
    lineCoords: { x1: 135, y1: 98, x2: 545, y2: 210 },
  },
  {
    name: "Next.js",
    dotColor: "#3E7CB1",
    posClass: "top-[1%] left-[17%] xl:left-[20%]",
    lineCoords: { x1: 275, y1: 22, x2: 565, y2: 190 },
  },
  {
    name: "Gemini",
    dotColor: "#A855F7",
    posClass: "top-[1%] right-[16%] xl:right-[19%]",
    lineCoords: { x1: 935, y1: 22, x2: 655, y2: 190 },
  },
  {
    name: "Supabase",
    dotColor: "#10B981",
    posClass: "top-[19%] right-[4%] xl:right-[7%]",
    lineCoords: { x1: 1085, y1: 102, x2: 685, y2: 210 },
  },
  {
    name: "Better Auth",
    dotColor: "#6366F1",
    posClass: "top-[42%] left-[3%] xl:left-[7%]",
    lineCoords: { x1: 120, y1: 210, x2: 540, y2: 225 },
  },
  {
    name: "Sentry",
    dotColor: "#14B8A6",
    posClass: "top-[44%] right-[3%] xl:right-[7%]",
    lineCoords: { x1: 1090, y1: 215, x2: 700, y2: 225 },
  },
  {
    name: "Neon",
    dotColor: "#10B981",
    posClass: "top-[64%] left-[12%] xl:left-[16%]",
    lineCoords: { x1: 220, y1: 315, x2: 560, y2: 245 },
  },
  {
    name: "Render",
    dotColor: "#F59E0B",
    posClass: "top-[65%] right-[12%] xl:right-[16%]",
    lineCoords: { x1: 990, y1: 320, x2: 680, y2: 245 },
  },
];

const TICKER_ITEMS = [
  { name: "WishCanvas", status: "LIVE", color: "#10B981" },
  { name: "Bookbound", status: "LIVE", color: "#10B981" },
  { name: "Who's the Imposter", status: "LIVE", color: "#10B981" },
  { name: "EidRecap", status: "BUILDING", color: "#F59E0B" },
  { name: "Visual Flow", status: "BUILDING", color: "#F59E0B" },
  { name: "Provisions", status: "IDEA", color: "#E8604C", hollow: true },
  { name: "AmeriCare Portal", status: "DONE", color: "#0EA5E9" },
  { name: "HoardIt", status: "PAUSED", color: "#8B5CF6" },
];

function LandingPage() {
  const { session, signUpAllowed } = Route.useLoaderData();
  const isSignedIn = Boolean(session);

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
            {isSignedIn ? (
              <Link
                to="/dashboard"
                className="btn-coral tactile-press inline-flex items-center gap-1.5 whitespace-nowrap rounded-[12px] px-5 py-2.5 text-sm font-semibold"
              >
                <span>Open fleet</span>
              </Link>
            ) : signUpAllowed ? (
              <>
                <Link
                  to="/sign-in"
                  className="hidden sm:inline-flex items-center rounded-[12px] px-3.5 py-2 text-sm font-semibold text-ink hover:bg-well"
                >
                  Sign in
                </Link>
                <Link
                  to="/sign-up"
                  className="btn-coral tactile-press inline-flex items-center gap-1.5 whitespace-nowrap rounded-[12px] px-5 py-2.5 text-sm font-semibold"
                >
                  <span>Get started</span>
                </Link>
              </>
            ) : (
              <Link
                to="/sign-in"
                className="btn-coral tactile-press inline-flex items-center gap-1.5 whitespace-nowrap rounded-[12px] px-5 py-2.5 text-sm font-semibold"
              >
                <span>Launch</span>
              </Link>
            )}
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
            <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center text-center lg:pt-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-[var(--card)] px-3.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-ink-muted shadow-xs">
                <span className="h-2 w-2 rounded-full bg-[#10B981]" aria-hidden="true" />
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
                  to={
                    isSignedIn
                      ? "/dashboard"
                      : signUpAllowed
                        ? "/sign-up"
                        : "/sign-in"
                  }
                  className="btn-navy tactile-press inline-flex items-center gap-2 rounded-[12px] px-5 py-3 text-sm font-semibold"
                >
                  <span>
                    {isSignedIn
                      ? "Open Shipyard"
                      : signUpAllowed
                        ? "Create free workspace"
                        : "Launch Shipyard"}
                  </span>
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

        {/* Interactive Harbor Control Bento Grid */}
        <HarborBento />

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
                to={
                  isSignedIn
                    ? "/dashboard"
                    : signUpAllowed
                      ? "/sign-up"
                      : "/sign-in"
                }
                className="btn-sun tactile-press inline-flex items-center gap-2 rounded-[12px] px-6 py-3 text-sm font-semibold"
              >
                <span>
                  {isSignedIn
                    ? "Open Shipyard"
                    : signUpAllowed
                      ? "Create your workspace"
                      : "Launch Shipyard"}
                </span>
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
