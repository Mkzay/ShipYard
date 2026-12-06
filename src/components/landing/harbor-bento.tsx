import { useState } from "react";
import { ArrowDown, Check, LockSimple } from "@phosphor-icons/react";
import { SERVICE_KIND_BADGE_MAP } from "@/lib/harbor-badges";
import type { ServiceKind } from "@/lib/stack.validation";
import {
  LayeredShipHullIllustration,
  OceanWaveStrip,
} from "@/components/harbor/harbor-illustrations";
import {
  ProjectCategoryBadge,
  ProjectSizeBadge,
  ProjectStatusBadge,
  ServiceKindBadge,
} from "@/components/projects/project-badges";

interface DeckInspectData {
  id: string;
  layer: string;
  service: string;
  plan: string;
  state: "actual" | "planned";
  color: string;
  projectsCount: number;
}

const DECK_LAYERS: DeckInspectData[] = [
  {
    id: "Frontend",
    layer: "Frontend host",
    service: "Vercel",
    plan: "free",
    state: "actual",
    color: "#E8604C",
    projectsCount: 7,
  },
  {
    id: "Backend",
    layer: "Backend host",
    service: "Render",
    plan: "free",
    state: "actual",
    color: "#F2B84B",
    projectsCount: 2,
  },
  {
    id: "Database",
    layer: "Database",
    service: "Neon",
    plan: "free",
    state: "actual",
    color: "#10B981",
    projectsCount: 4,
  },
  {
    id: "Hosting & DNS",
    layer: "Domain & DNS",
    service: "Cloudflare",
    plan: "free",
    state: "actual",
    color: "#3E7CB1",
    projectsCount: 3,
  },
];

interface CatalogChipData {
  name: string;
  count: number;
  kind: ServiceKind;
  projects: string[];
}

const CATALOG_DATA: CatalogChipData[] = [
  {
    name: "Vercel",
    count: 7,
    kind: "host",
    projects: ["WishCanvas", "Bookbound", "Provisions", "Shipyard"],
  },
  {
    name: "Neon",
    count: 4,
    kind: "database",
    projects: ["WishCanvas", "Bookbound", "Provisions", "Shipyard"],
  },
  {
    name: "Render",
    count: 2,
    kind: "host",
    projects: ["WishCanvas", "Wahala"],
  },
  {
    name: "Supabase",
    count: 2,
    kind: "database",
    projects: ["EidRecap", "HoardIt"],
  },
  {
    name: "Better Auth",
    count: 2,
    kind: "auth",
    projects: ["Shipyard", "Bookbound"],
  },
  {
    name: "Gemini",
    count: 1,
    kind: "ai",
    projects: ["WishCanvas"],
  },
  {
    name: "Sentry",
    count: 1,
    kind: "monitoring",
    projects: ["WishCanvas"],
  },
  {
    name: "Resend",
    count: 1,
    kind: "email",
    projects: ["WishCanvas"],
  },
  {
    name: "Bachs",
    count: 1,
    kind: "payments",
    projects: ["WishCanvas"],
  },
];

const RENEWAL_SAMPLES = [
  {
    id: "wishcanvas",
    label: "wishcanvas.app",
    kind: "Domain expiry",
    days: 96,
    color: "#F2B84B",
  },
  {
    id: "shipyard",
    label: "shipyard.dev",
    kind: "Domain expiry",
    days: 24,
    color: "#0EA5E9",
  },
  {
    id: "neon-tier",
    label: "Neon free tier",
    kind: "Plan review",
    days: 8,
    color: "#E8604C",
  },
];

export function HarborBento() {
  const [selectedDeckId, setSelectedDeckId] = useState<string>("Frontend");
  const [selectedServiceName, setSelectedServiceName] = useState<string>("Neon");
  const [selectedRenewalId, setSelectedRenewalId] =
    useState<string>("wishcanvas");
  const [stepChecked, setStepChecked] = useState(false);

  const activeDeck =
    DECK_LAYERS.find((d) => d.id === selectedDeckId) ?? DECK_LAYERS[0]!;
  const activeService =
    CATALOG_DATA.find((s) => s.name === selectedServiceName) ?? CATALOG_DATA[1]!;
  const activeRenewal =
    RENEWAL_SAMPLES.find((r) => r.id === selectedRenewalId) ??
    RENEWAL_SAMPLES[0]!;

  const ringRadius = 38;
  const ringCirc = Math.round(2 * Math.PI * ringRadius);
  const ringRatio = Math.max(0.14, Math.min(1, 1 - activeRenewal.days / 130));
  const ringOffset = Math.round(ringCirc * (1 - ringRatio));

  return (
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

      {/* Top Bento Row (7 + 5) */}
      <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Card 1: Interactive Stack Map Deck Inspector */}
        <div className="harbor-panel flex flex-col justify-between rounded-[20px] p-6 sm:p-7 lg:col-span-7">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div>
              <h3 className="font-display text-[21px] font-bold text-ink">
                Stack map
              </h3>
              <p className="mt-1.5 max-w-[42ch] text-sm leading-[1.55] text-[var(--ink-2)]">
                Inspect any project deck by deck with plan tiers, deployment
                state, and cross-project dependency counts.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {DECK_LAYERS.map((deck) => {
                const active = deck.id === activeDeck.id;
                return (
                  <button
                    key={deck.id}
                    type="button"
                    onClick={() => setSelectedDeckId(deck.id)}
                    className={`rounded-[8px] border px-2.5 py-1 font-mono text-[10px] font-medium transition-colors ${
                      active
                        ? "border-transparent bg-[var(--navy)] text-[#FFFDF8]"
                        : "border-border bg-canvas text-ink-muted hover:border-border-strong hover:text-ink"
                    }`}
                  >
                    {deck.id}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="harbor-dot-grid mt-6 grid grid-cols-1 items-center gap-5 rounded-[16px] border border-border p-5 sm:grid-cols-[auto_minmax(0,1fr)]">
            <div className="flex justify-center">
              <LayeredShipHullIllustration
                activeDeck={activeDeck.id}
                onSelectDeck={setSelectedDeckId}
              />
            </div>

            <div
              key={activeDeck.id}
              className="animate-harbor-swap relative overflow-hidden rounded-[14px] border-2 border-[var(--coral)] bg-[var(--highlight)] py-4 pr-4 pl-6 shadow-[0_12px_28px_-18px_rgba(31,58,95,0.25)]"
            >
              <span
                aria-hidden="true"
                style={{ backgroundColor: activeDeck.color }}
                className="absolute inset-y-0 left-0 w-[7px]"
              />
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-ink-muted">
                {activeDeck.layer}
              </p>
              <p className="mt-0.5 font-display text-2xl font-bold text-ink">
                {activeDeck.service}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <span className="rounded-[6px] border border-border bg-[var(--card)] px-2 py-0.5 font-mono text-[10px] text-ink-muted">
                  plan: {activeDeck.plan}
                </span>
                <span className="inline-flex items-center gap-1 rounded-[6px] border border-[#10B981]/40 bg-[#10B981]/14 px-2 py-0.5 font-mono text-[10px] font-medium text-[#065F46] dark:text-[#6EE7B7]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                  <span>{activeDeck.state}</span>
                </span>
              </div>
              <p className="mt-3 font-mono text-[11px] text-[var(--ink-2)]">
                Shared by{" "}
                <strong className="font-bold text-ink">
                  {activeDeck.projectsCount}
                </strong>{" "}
                projects
              </p>
            </div>
          </div>
        </div>

        {/* Card 2: Interactive One Service Catalog + Blast Radius */}
        <div
          id="catalog"
          className="harbor-panel flex flex-col justify-between rounded-[20px] p-6 sm:p-7 lg:col-span-5"
        >
          <div>
            <h3 className="font-display text-[21px] font-bold text-ink">
              One service catalog
            </h3>
            <p className="mt-1.5 text-sm leading-[1.55] text-[var(--ink-2)]">
              Exact canonical names across every build. Click a provider to
              trace its dependent projects.
            </p>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {CATALOG_DATA.map((chip) => {
              const active = chip.name === activeService.name;
              const kindTone = SERVICE_KIND_BADGE_MAP[chip.kind];
              return (
                <button
                  key={chip.name}
                  type="button"
                  onClick={() => setSelectedServiceName(chip.name)}
                  className={`tactile-press inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-medium ${
                    active
                      ? "border-transparent bg-[var(--navy)] text-[#FFFDF8] shadow-xs"
                      : `${kindTone.pillClass} hover:opacity-85`
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: kindTone.dotColor }}
                    aria-hidden="true"
                  />
                  <span>{chip.name}</span>
                  <span className="opacity-80">{chip.count}</span>
                </button>
              );
            })}
          </div>

          <div
            key={activeService.name}
            className="animate-harbor-swap mt-5 rounded-[14px] border border-border bg-canvas/75 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-base font-bold text-ink">
                {activeService.name}
              </span>
              <ServiceKindBadge kind={activeService.kind} />
            </div>
            <p className="mt-2 font-mono text-[11px] text-ink-muted">
              Used by:{" "}
              <span className="font-medium text-ink">
                {activeService.projects.join(" · ")}
                {activeService.count > activeService.projects.length
                  ? ` +${activeService.count - activeService.projects.length} more`
                  : ""}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Bento Row (4 + 4 + 4) */}
      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
        {/* Card 3: Interactive Deep-Navy Renewal Radar */}
        <div className="relative flex flex-col justify-between overflow-hidden rounded-[20px] bg-[var(--navy)] p-6 text-[#FFFDF8]">
          <div className="relative z-10">
            <h3 className="font-display text-[19px] font-bold text-[#FFFDF8]">
              Renewal radar
            </h3>
            <p className="mt-1 text-sm text-[#C9D6E6]">
              Domains and plan reviews, counted down in Africa/Lagos.
            </p>
          </div>

          <div className="relative z-10 my-5 flex items-center gap-4">
            <div
              role="img"
              aria-label={`${activeRenewal.days} days until ${activeRenewal.label}`}
              className="relative flex h-[96px] w-[96px] shrink-0 items-center justify-center"
            >
              <svg
                viewBox="0 0 96 96"
                className="h-full w-full -rotate-90"
                fill="none"
              >
                <circle
                  cx="48"
                  cy="48"
                  r={ringRadius}
                  stroke="rgba(255,253,248,0.18)"
                  strokeWidth="8"
                />
                <circle
                  cx="48"
                  cy="48"
                  r={ringRadius}
                  stroke={activeRenewal.color}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringOffset}
                  className="transition-all duration-300"
                />
              </svg>
              <span className="absolute font-display text-2xl font-bold text-[#FFFDF8] tabular-nums">
                {activeRenewal.days}d
              </span>
            </div>

            <div className="flex flex-1 flex-col gap-1.5">
              {RENEWAL_SAMPLES.map((item) => {
                const active = item.id === activeRenewal.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedRenewalId(item.id)}
                    className={`flex items-center justify-between gap-2 rounded-[9px] px-2.5 py-1.5 text-left text-xs transition-colors ${
                      active
                        ? "bg-[#FFFDF8]/18 text-[#FFFDF8]"
                        : "text-[#C9D6E6] hover:bg-[#FFFDF8]/10 hover:text-[#FFFDF8]"
                    }`}
                  >
                    <span className="truncate font-semibold">{item.label}</span>
                    <span
                      className="font-mono text-[11px] font-medium tabular-nums"
                      style={{ color: item.color }}
                    >
                      {item.days}d
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <OceanWaveStrip
            height={26}
            baseColor="#2F6699"
            className="absolute inset-x-0 bottom-0 opacity-85"
          />
        </div>

        {/* Card 4: Richly Tagged Timeboxed Notes */}
        <div className="harbor-panel flex flex-col justify-between rounded-[20px] p-6">
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <ProjectStatusBadge status="building" />
              <ProjectSizeBadge size="small" />
              <ProjectCategoryBadge category="AI / Agent" />
            </div>
            <h3 className="mt-3 font-display text-[19px] font-bold text-ink">
              Timeboxed notes
            </h3>
            <p className="mt-1 text-sm text-[var(--ink-2)]">
              Scope, deadline, and next concrete step on every project.
            </p>
          </div>

          <div className="mt-5 rounded-[12px] border border-border bg-canvas p-4 border-l-[3px] border-l-[#F2B84B] space-y-2">
            <div className="font-mono text-xs leading-relaxed text-ink">
              <p>Timebox: 1 weekend</p>
              <p className={stepChecked ? "line-through opacity-60" : ""}>
                Next step: Verify webhook
              </p>
              <p>Demo: ready on staging</p>
            </div>

            <button
              type="button"
              onClick={() => setStepChecked((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-[8px] border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors ${
                stepChecked
                  ? "border-[#10B981]/40 bg-[#10B981]/14 text-[#065F46] dark:text-[#6EE7B7]"
                  : "border-border bg-surface text-ink-muted hover:border-border-strong hover:text-ink"
              }`}
            >
              <Check size={12} weight="bold" aria-hidden="true" />
              <span>{stepChecked ? "Webhook verified" : "Mark step complete"}</span>
            </button>
          </div>
        </div>

        {/* Card 5: Zero Credentials Guarantee */}
        <div className="harbor-panel flex flex-col justify-between rounded-[20px] p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-[19px] font-bold text-ink">
                Zero credentials
              </h3>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-[12px] bg-[var(--navy)] text-[#FFFDF8]">
                <LockSimple size={18} weight="fill" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-1.5 text-sm text-[var(--ink-2)]">
              Shipyard tracks providers and plans, never the keys behind them.
            </p>
          </div>

          <div className="mt-5 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              <span className="rounded-full border border-[#EF4444]/35 bg-[#EF4444]/12 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
                API keys blocked
              </span>
              <span className="rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/14 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#92400E] dark:text-[#FCD34D]">
                JWTs blocked
              </span>
              <span className="rounded-full border border-[#8B5CF6]/35 bg-[#8B5CF6]/12 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#5B21B6] dark:text-[#C4B5FD]">
                DB URIs blocked
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-border pt-3">
              <span className="font-mono text-[11px] text-ink-muted">
                14 MCP tools guarded
              </span>
              <a
                href="#security"
                className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[#E8604C] hover:underline"
              >
                <span>Test live</span>
                <ArrowDown size={12} weight="bold" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
