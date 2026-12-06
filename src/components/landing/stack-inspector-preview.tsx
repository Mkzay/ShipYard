import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Browsers,
  CreditCard,
  Database,
  HardDrives,
  Sparkle,
} from "@phosphor-icons/react";

type ServiceTab = "Neon" | "Vercel" | "Render" | "Paystack" | "Gemini";

interface SampleDependency {
  project: string;
  status: "Live" | "Building";
  layer: string;
  plan: "Free" | "Paid";
  state: "Actual" | "Planned";
  note: string;
}

const SERVICE_DATA: Record<
  ServiceTab,
  { kind: string; role: string; projects: SampleDependency[] }
> = {
  Neon: {
    kind: "Database",
    role: "Serverless Postgres",
    projects: [
      {
        project: "WishCanvas",
        status: "Live",
        layer: "Database",
        plan: "Free",
        state: "Actual",
        note: "Primary Postgres cluster, auto-suspend enabled",
      },
      {
        project: "Provisions",
        status: "Live",
        layer: "Database",
        plan: "Free",
        state: "Actual",
        note: "Neon Postgres via plain SQL queries",
      },
      {
        project: "Bookbound",
        status: "Building",
        layer: "Database",
        plan: "Free",
        state: "Planned",
        note: "Drizzle schema ready for launch",
      },
    ],
  },
  Vercel: {
    kind: "Frontend host",
    role: "Edge & SSR Runtime",
    projects: [
      {
        project: "WishCanvas",
        status: "Live",
        layer: "Frontend host",
        plan: "Free",
        state: "Actual",
        note: "Production web client on wishcanvas.app",
      },
      {
        project: "Provisions",
        status: "Live",
        layer: "Frontend host",
        plan: "Free",
        state: "Actual",
        note: "Next.js App Router + installable web app",
      },
      {
        project: "Wahala",
        status: "Live",
        layer: "Frontend host",
        plan: "Free",
        state: "Actual",
        note: "Vite React + Socket.IO client bundle",
      },
    ],
  },
  Render: {
    kind: "Backend host",
    role: "Managed Node Services",
    projects: [
      {
        project: "WishCanvas",
        status: "Live",
        layer: "Backend host",
        plan: "Free",
        state: "Actual",
        note: "Kept warm via Uptime.io ping monitor",
      },
      {
        project: "Wahala",
        status: "Live",
        layer: "Backend host",
        plan: "Free",
        state: "Actual",
        note: "Node, Express, and Socket.IO server",
      },
    ],
  },
  Paystack: {
    kind: "Payments",
    role: "Checkout & Transfers",
    projects: [
      {
        project: "WishCanvas",
        status: "Live",
        layer: "Payments",
        plan: "Paid",
        state: "Actual",
        note: "Migrated primary checkout to Bachs after account hold",
      },
      {
        project: "Buy Me a Coke",
        status: "Building",
        layer: "Payments",
        plan: "Free",
        state: "Planned",
        note: "Evaluating direct bank payout fallback",
      },
    ],
  },
  Gemini: {
    kind: "AI provider",
    role: "Generative Inference",
    projects: [
      {
        project: "WishCanvas",
        status: "Live",
        layer: "AI provider",
        plan: "Free",
        state: "Actual",
        note: "Gift suggestion prompts on free quota tier",
      },
      {
        project: "Provisions",
        status: "Live",
        layer: "AI provider",
        plan: "Free",
        state: "Actual",
        note: "Gemini 2.5 Flash routed via OpenRouter",
      },
    ],
  },
};

const TABS: { id: ServiceTab; icon: typeof Database }[] = [
  { id: "Neon", icon: Database },
  { id: "Vercel", icon: Browsers },
  { id: "Render", icon: HardDrives },
  { id: "Paystack", icon: CreditCard },
  { id: "Gemini", icon: Sparkle },
];

export function StackInspectorPreview() {
  const [selected, setSelected] = useState<ServiceTab>("Neon");
  const reduceMotion = useReducedMotion();
  const active = SERVICE_DATA[selected];
  const activeTabSpec = TABS.find((t) => t.id === selected)!;
  const ActiveIcon = activeTabSpec.icon;

  return (
    <div className="surface-card overflow-hidden rounded-2xl">
      {/* System Blueprint Header Bar */}
      <div className="flex items-center justify-between border-b border-border bg-well/80 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-live" aria-hidden="true" />
          <span className="text-xs font-semibold text-ink">
            Dependency Topology Explorer
          </span>
        </div>
        <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 font-mono text-[11px] font-medium text-ink-muted">
          Blast-radius view
        </span>
      </div>

      {/* Service Node Selector Strip */}
      <div className="border-b border-border bg-surface px-4 py-3">
        <div
          role="tablist"
          aria-label="Inspect service dependencies"
          className="flex flex-wrap gap-1.5"
        >
          {TABS.map(({ id, icon: Icon }) => {
            const isActive = selected === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelected(id)}
                className={`tactile-press inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                  isActive
                    ? "btn-primary border-transparent"
                    : "border-border bg-well text-ink-muted hover:border-border-strong hover:text-ink"
                }`}
              >
                <Icon
                  size={14}
                  weight={isActive ? "bold" : "regular"}
                  aria-hidden="true"
                />
                <span>{id}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Connected Node Hub + Dependent Projects */}
      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/25 bg-primary-soft/55 px-3.5 py-2.5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-on-primary">
              <ActiveIcon size={16} weight="bold" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-sm font-bold text-ink">
                {selected}
              </p>
              <p className="text-[11px] text-ink-muted">
                {active.kind} · {active.role}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ArrowRight
              size={14}
              weight="bold"
              className="text-primary"
              aria-hidden="true"
            />
            <span className="rounded-full bg-surface px-2.5 py-0.5 font-mono text-xs font-semibold text-primary tabular-nums border border-primary/20">
              {active.projects.length}{" "}
              {active.projects.length === 1 ? "project" : "projects"} linked
            </span>
          </div>
        </div>

        {/* Linked System Nodes */}
        <div className="relative mt-3 space-y-2 pl-4 before:absolute before:bottom-4 before:left-1.5 before:top-2 before:w-px before:bg-border-strong">
          {active.projects.map((item, idx) => (
            <motion.div
              key={`${selected}-${item.project}`}
              initial={
                reduceMotion ? false : { opacity: 0, transform: "translateY(4px)" }
              }
              animate={{ opacity: 1, transform: "translateY(0px)" }}
              transition={{
                duration: 0.16,
                delay: reduceMotion ? 0 : idx * 0.03,
                ease: [0.23, 1, 0.32, 1],
              }}
              className="relative flex items-start justify-between gap-3 rounded-xl border border-border bg-well/70 px-3.5 py-2.5 before:absolute before:-left-[13px] before:top-4 before:h-2 before:w-2 before:rounded-full before:border before:border-primary before:bg-surface"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-ink">
                    {item.project}
                  </span>
                  <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary">
                    {item.layer}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-ink-muted">
                  {item.note}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
                <span className="rounded-full border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                  {item.plan}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    item.state === "Actual"
                      ? "bg-live-soft text-live"
                      : "bg-citrus-soft text-citrus-ink"
                  }`}
                >
                  {item.state}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
