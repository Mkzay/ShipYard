import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  Database,
  HardDrives,
  CreditCard,
  Sparkle,
  Browsers,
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
  { kind: string; projects: SampleDependency[] }
> = {
  Neon: {
    kind: "Database",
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
        note: "Next.js App Router + installable PWA",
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

  return (
    <div className="rounded-lg border border-border bg-surface shadow-[0_14px_40px_-20px_rgba(28,69,50,0.16)] overflow-hidden">
      <div className="flex items-center justify-between border-b border-border bg-surface-muted/60 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-ink">Service dependency lookup</span>
        </div>
        <span className="rounded-full border border-border bg-paper px-2.5 py-0.5 text-[11px] font-medium text-ink-muted">
          Sample workspace
        </span>
      </div>

      <div className="border-b border-border px-4 py-3">
        <div
          role="tablist"
          aria-label="Sample services"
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
                className={`tactile-press inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium border ${
                  isActive
                    ? "bg-forest text-paper border-forest"
                    : "bg-paper text-ink-muted border-border hover:border-border-strong hover:text-ink"
                }`}
              >
                <Icon size={14} weight="regular" aria-hidden="true" />
                <span>{id}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-4">
        <div className="mb-3 flex items-baseline justify-between">
          <div>
            <p className="text-sm font-semibold text-ink">{selected}</p>
            <p className="text-xs text-ink-muted">{active.kind}</p>
          </div>
          <p className="text-xs font-medium text-forest tabular-nums">
            {active.projects.length}{" "}
            {active.projects.length === 1 ? "project" : "projects"} affected
          </p>
        </div>

        <div className="divide-y divide-border rounded-md border border-border bg-paper/50">
          {active.projects.map((item, idx) => (
            <motion.div
              key={`${selected}-${item.project}`}
              initial={reduceMotion ? false : { opacity: 0, transform: "translateY(4px)" }}
              animate={{ opacity: 1, transform: "translateY(0px)" }}
              transition={{
                duration: 0.18,
                delay: reduceMotion ? 0 : idx * 0.035,
                ease: [0.23, 1, 0.32, 1],
              }}
              className="flex items-start justify-between gap-3 px-3.5 py-2.5"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-ink">
                    {item.project}
                  </span>
                  <span className="rounded-full bg-forest-soft px-2 py-0.5 text-[11px] font-medium text-forest">
                    {item.layer}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-ink-muted">
                  {item.note}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
                <span className="rounded-full border border-border bg-surface px-2 py-0.5 text-[11px] text-ink-muted">
                  {item.plan}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                    item.state === "Actual"
                      ? "bg-surface-muted text-ink"
                      : "bg-warning-soft text-warning"
                  }`}
                >
                  {item.state}
                </span>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-ink-muted">
          <span>Zero credentials stored</span>
          <span className="inline-flex items-center gap-1 font-medium text-forest">
            Filter across every build
            <ArrowUpRight size={13} weight="regular" aria-hidden="true" />
          </span>
        </div>
      </div>
    </div>
  );
}
