import {
  CalendarCheck,
  Code,
  GitDiff,
  Stack,
  TerminalWindow,
} from "@phosphor-icons/react";

const SAMPLE_LAYERS = [
  { layer: "Frontend host", service: "Vercel", tier: "Free", state: "Actual" },
  { layer: "Backend host", service: "Render", tier: "Free", state: "Actual" },
  { layer: "Database", service: "Neon", tier: "Free", state: "Actual" },
  { layer: "Payments", service: "Bachs", tier: "Paid", state: "Actual" },
  { layer: "Uptime monitor", service: "Uptime.io", tier: "Free", state: "Actual" },
];

const UPCOMING_DATES = [
  {
    date: "2026-12-14",
    label: "wishcanvas.app domain renewal",
    kind: "Domain expiry",
    countdown: "8d left",
    progress: 85,
    urgent: true,
  },
  {
    date: "2026-12-28",
    label: "Render free-tier spin review",
    kind: "Plan review",
    countdown: "22d left",
    progress: 55,
    urgent: false,
  },
  {
    date: "2027-01-10",
    label: "Neon compute quota check",
    kind: "Plan review",
    countdown: "35d left",
    progress: 32,
    urgent: false,
  },
];

export function QuestionsBento() {
  return (
    <section
      id="capabilities"
      className="mx-auto w-full max-w-6xl px-5 py-16 md:px-8 md:py-24"
    >
      <div className="max-w-2xl">
        <span className="inline-flex items-center rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
          Architecture Ledger
        </span>
        <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
          Three answers in seconds, without opening five dashboards.
        </h2>
        <p className="mt-3 text-base leading-relaxed text-ink-muted">
          Every build starts with clean records for the technologies you write,
          the vendors you rely on, and the dates that sneak up on free tiers.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-12">
        {/* Cell 1: Project Architecture Card */}
        <article className="surface-card rounded-2xl p-6 md:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-primary">
              <Stack size={18} weight="bold" aria-hidden="true" />
              <h3 className="font-display text-base font-bold text-ink">
                What is this project running on?
              </h3>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-well px-2.5 py-0.5 text-[11px] font-semibold text-ink-muted">
              <Code size={12} weight="bold" aria-hidden="true" />
              <span>Tech + Vendors</span>
            </span>
          </div>
          <p className="mt-2 max-w-[54ch] text-sm leading-relaxed text-ink-muted">
            Track both exact technologies per aspect (React, Next.js, Tailwind,
            Express, MongoDB) and vendor services across planned vs. shipped states.
          </p>

          <div className="mt-5 divide-y divide-border overflow-hidden rounded-xl border border-border bg-well/70">
            {SAMPLE_LAYERS.map((row) => (
              <div
                key={row.layer}
                className="grid grid-cols-12 items-center gap-2 px-3.5 py-2.5 text-xs"
              >
                <span className="col-span-5 font-medium text-ink-muted">
                  {row.layer}
                </span>
                <span className="col-span-4 font-bold text-ink">
                  {row.service}
                </span>
                <span className="col-span-3 text-right font-mono text-[11px] text-ink-muted">
                  {row.tier} · {row.state}
                </span>
              </div>
            ))}
          </div>
        </article>

        {/* Cell 2: Deep Indigo Blast Radius Surface */}
        <article className="flex flex-col justify-between rounded-2xl border border-primary/25 bg-gradient-to-br from-[#272496] to-[#3E3BD1] p-6 text-white shadow-[0_20px_44px_-22px_rgba(62,59,209,0.55)] md:col-span-5">
          <div>
            <div className="flex items-center gap-2 text-white/90">
              <GitDiff size={18} weight="bold" aria-hidden="true" />
              <h3 className="font-display text-base font-bold text-white">
                Which projects break if a vendor goes down?
              </h3>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-white/80">
              One canonical record per service prevents duplicates like Neon and
              Neon DB. Open any provider to turn an outage or account hold into a
              clear migration checklist.
            </p>
          </div>

          <div className="mt-6 space-y-2 rounded-xl border border-white/15 bg-white/10 p-4 text-xs backdrop-blur-xs">
            <div className="flex items-center justify-between text-white/80">
              <span className="font-semibold">Paystack blast radius</span>
              <span className="rounded-full bg-[#F26419] px-2 py-0.5 font-mono text-[11px] font-bold text-white tabular-nums">
                2 linked
              </span>
            </div>
            <div className="border-t border-white/15 pt-2 font-medium text-white">
              WishCanvas (Payments · Actual)
            </div>
            <div className="text-white/80">
              Buy Me a Coke (Payments · Planned)
            </div>
          </div>
        </article>

        {/* Cell 3: Important Dates & Expiry Meters */}
        <article className="surface-card rounded-2xl p-6 md:col-span-12">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
            <div className="md:col-span-5">
              <div className="flex items-center gap-2 text-citrus-ink">
                <CalendarCheck size={18} weight="bold" aria-hidden="true" />
                <h3 className="font-display text-base font-bold text-ink">
                  What expires or needs a plan review next?
                </h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Store domain renewals and free-tier checkup dates as plain
                calendar dates formatted in{" "}
                <code className="rounded bg-well px-1.5 py-0.5 font-mono text-xs text-ink">
                  Africa/Lagos
                </code>
                , or sync projects automatically from Claude &amp; Codex via MCP.
              </p>
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-well px-3 py-1 text-xs font-semibold text-ink-muted">
                <TerminalWindow size={13} weight="bold" className="text-primary" aria-hidden="true" />
                <span>Includes Remote MCP + OpenAPI Agent Sync</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 md:col-span-7">
              {UPCOMING_DATES.map((item) => (
                <div
                  key={item.date}
                  className="flex flex-col justify-between rounded-xl border border-border bg-well/75 p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-ink-muted tabular-nums">
                        {item.date}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          item.urgent
                            ? "bg-citrus-soft text-citrus-ink"
                            : "bg-live-soft text-live"
                        }`}
                      >
                        {item.countdown}
                      </span>
                    </div>
                    <p className="mt-2 text-xs font-bold text-ink">
                      {item.label}
                    </p>
                  </div>
                  <div className="mt-3">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface">
                      <div
                        style={{ width: `${item.progress}%` }}
                        className={`h-full rounded-full ${
                          item.urgent ? "bg-citrus" : "bg-live"
                        }`}
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] font-medium text-ink-muted">
                      {item.kind}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
