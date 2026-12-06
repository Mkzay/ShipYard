import {
  CalendarCheck,
  GitDiff,
  Stack,
} from "@phosphor-icons/react";

const SAMPLE_LAYERS = [
  { layer: "Frontend host", service: "Vercel", tier: "Free", state: "Actual" },
  { layer: "Backend host", service: "Render", tier: "Free", state: "Actual" },
  { layer: "Database", service: "Neon", tier: "Free", state: "Actual" },
  { layer: "Payments", service: "Bachs", tier: "Paid", state: "Actual" },
  { layer: "Uptime monitor", service: "Uptime.io", tier: "Free", state: "Actual" },
];

const UPCOMING_DATES = [
  { date: "2026-12-14", label: "wishcanvas.app domain renewal", kind: "Domain expiry" },
  { date: "2026-12-28", label: "Render free-tier spin review", kind: "Plan review" },
  { date: "2027-01-10", label: "Neon compute quota check", kind: "Plan review" },
];

export function QuestionsBento() {
  return (
    <section
      id="capabilities"
      className="mx-auto w-full max-w-6xl px-5 py-16 md:px-8 md:py-24"
    >
      <div className="max-w-2xl">
        <h2 className="font-serif text-3xl font-medium tracking-tight text-ink md:text-4xl">
          Three answers in seconds, without opening five dashboards.
        </h2>
        <p className="mt-3 text-base leading-relaxed text-ink-muted">
          Every build starts with clean records for the layers you actually ship,
          the vendors you rely on, and the dates that sneak up on free tiers.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-12">
        {/* Cell 1: Elevated paper surface */}
        <article className="rounded-lg border border-border bg-surface p-6 md:col-span-7">
          <div className="flex items-center gap-2 text-forest">
            <Stack size={18} weight="regular" aria-hidden="true" />
            <h3 className="text-base font-semibold text-ink">
              What is this project running on?
            </h3>
          </div>
          <p className="mt-2 max-w-[54ch] text-sm leading-relaxed text-ink-muted">
            Log each layer once: frontend, backend, database, auth, payments, AI,
            email, monitoring, and DNS. Track planned choices before you build and
            compare against what actually shipped.
          </p>

          <div className="mt-5 divide-y divide-border rounded-md border border-border bg-paper/70">
            {SAMPLE_LAYERS.map((row) => (
              <div
                key={row.layer}
                className="grid grid-cols-12 items-center gap-2 px-3.5 py-2 text-xs"
              >
                <span className="col-span-5 text-ink-muted">{row.layer}</span>
                <span className="col-span-4 font-medium text-ink">
                  {row.service}
                </span>
                <span className="col-span-3 text-right text-ink-muted">
                  {row.tier} · {row.state}
                </span>
              </div>
            ))}
          </div>
        </article>

        {/* Cell 2: Deep forest accent surface */}
        <article className="flex flex-col justify-between rounded-lg bg-forest p-6 text-paper md:col-span-5">
          <div>
            <div className="flex items-center gap-2 text-forest-soft">
              <GitDiff size={18} weight="regular" aria-hidden="true" />
              <h3 className="text-base font-semibold text-paper">
                Which projects break if a vendor goes down?
              </h3>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-paper/80">
              One canonical record per service prevents duplicates like Neon and
              Neon DB. Open any provider to turn an account hold or outage into a
              clear migration checklist.
            </p>
          </div>

          <div className="mt-6 space-y-2 rounded-md border border-paper/15 bg-paper/10 p-3.5 text-xs">
            <div className="flex items-center justify-between text-paper/75">
              <span>Paystack outage check</span>
              <span className="tabular-nums font-medium text-paper">2 linked</span>
            </div>
            <div className="border-t border-paper/15 pt-2 text-paper/90">
              WishCanvas (Payments, Actual)
            </div>
            <div className="text-paper/80">
              Buy Me a Coke (Payments, Planned)
            </div>
          </div>
        </article>

        {/* Cell 3: Warm muted surface, full width span for exact 3-cell bento rhythm */}
        <article className="rounded-lg border border-border bg-surface-muted p-6 md:col-span-12">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
            <div className="md:col-span-5">
              <div className="flex items-center gap-2 text-forest">
                <CalendarCheck size={18} weight="regular" aria-hidden="true" />
                <h3 className="text-base font-semibold text-ink">
                  What expires or needs a plan review next?
                </h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Store domain renewals and free-tier checkup dates as plain
                calendar dates formatted for Africa/Lagos, sorted from soonest to
                latest right on your dashboard.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 md:col-span-7">
              {UPCOMING_DATES.map((item) => (
                <div
                  key={item.date}
                  className="rounded-md border border-border bg-surface p-3.5"
                >
                  <p className="text-xs font-medium text-forest tabular-nums">
                    {item.date}
                  </p>
                  <p className="mt-1 text-sm font-medium text-ink">
                    {item.label}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">{item.kind}</p>
                </div>
              ))}
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
