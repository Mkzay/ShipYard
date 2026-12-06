import { useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { getDashboardSummaryFn } from "@/lib/projects.functions";
import {
  PROJECT_STATUS_LABELS,
  type ProjectStatus,
} from "@/lib/projects.validation";
import {
  IMPORTANT_DATE_TYPE_LABELS,
  describeDateCountdown,
  formatPlainDateLagos,
} from "@/lib/dates.validation";
import { HARBOR_STATUS_META } from "@/components/projects/project-badges";
import {
  DashboardFleetIllustration,
  EmptyHarborIllustration,
  LoadingShipIllustration,
  OceanWaveStrip,
} from "@/components/harbor/harbor-illustrations";
import { ServiceGravityGraph } from "@/components/dashboard/service-gravity-graph";

export const Route = createFileRoute("/_app/dashboard")({
  loader: () => getDashboardSummaryFn(),
  pendingComponent: DashboardLoadingSkeleton,
  component: DashboardPage,
});

const FLEET_SEGMENT_ORDER: ProjectStatus[] = [
  "live",
  "building",
  "paused",
  "done",
  "idea",
];

type ProjectFilterTab = "all" | ProjectStatus;

export function DashboardLoadingSkeleton() {
  return (
    <div className="mx-auto max-w-[1180px] space-y-4">
      {/* Sky Banner Skeleton */}
      <div className="relative flex min-h-[196px] flex-col justify-between overflow-hidden rounded-[24px] bg-[var(--sky)] p-6 sm:p-7">
        <div className="relative z-10 max-w-lg space-y-3">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-ink-muted">
            LOADING YOUR FLEET...
          </p>
          <div className="harbor-skeleton animate-harbor-shim h-10 w-64" />
          <div className="harbor-skeleton animate-harbor-shim h-3.5 w-full max-w-md" />
          <div className="flex flex-wrap gap-3 pt-1">
            <div className="harbor-skeleton animate-harbor-shim h-5 w-16" />
            <div className="harbor-skeleton animate-harbor-shim h-5 w-20" />
            <div className="harbor-skeleton animate-harbor-shim h-5 w-20" />
            <div className="harbor-skeleton animate-harbor-shim h-5 w-16" />
          </div>
        </div>
        <LoadingShipIllustration className="pointer-events-none absolute right-0 bottom-0 hidden h-[196px] w-[360px] sm:block" />
      </div>

      {/* Row 1: Gravity + Next Renewal Skeletons */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="harbor-panel rounded-[20px] p-[22px] lg:col-span-7">
          <div className="harbor-skeleton animate-harbor-shim h-5 w-36" />
          <div className="mt-6 flex items-center justify-center py-4">
            <svg viewBox="0 0 320 175" className="h-44 w-full max-w-sm" fill="none" aria-hidden="true">
              <line x1="70" y1="45" x2="160" y2="88" stroke="var(--line-soft)" strokeDasharray="4 4" />
              <line x1="250" y1="45" x2="160" y2="88" stroke="var(--line-soft)" strokeDasharray="4 4" />
              <line x1="55" y1="138" x2="160" y2="88" stroke="var(--line-soft)" strokeDasharray="4 4" />
              <line x1="265" y1="138" x2="160" y2="88" stroke="var(--line-soft)" strokeDasharray="4 4" />
              <line x1="160" y1="152" x2="160" y2="88" stroke="var(--line-soft)" strokeDasharray="4 4" />
              <circle cx="160" cy="88" r="24" fill="var(--tan)" />
              <circle cx="70" cy="45" r="14" fill="var(--tan)" />
              <circle cx="250" cy="45" r="14" fill="var(--tan)" />
              <circle cx="55" cy="138" r="12" fill="var(--tan)" />
              <circle cx="265" cy="138" r="12" fill="var(--tan)" />
              <circle cx="160" cy="152" r="11" fill="var(--tan)" />
            </svg>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-[20px] bg-[var(--navy)] p-[22px] lg:col-span-5">
          <div className="harbor-skeleton-dark animate-harbor-shim h-5 w-32" />
          <div className="mt-6 flex items-center gap-6">
            <svg viewBox="0 0 116 116" className="h-28 w-28 shrink-0 -rotate-90" fill="none" aria-hidden="true">
              <circle cx="58" cy="58" r="44" stroke="rgba(255,253,248,0.18)" strokeWidth="10" />
              <circle
                cx="58"
                cy="58"
                r="44"
                stroke="#F2B84B"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={276}
                strokeDashoffset={195}
              />
            </svg>
            <div className="flex-1 space-y-2.5">
              <div className="harbor-skeleton-dark animate-harbor-shim h-5 w-full max-w-[160px]" />
              <div className="harbor-skeleton-dark animate-harbor-shim h-3.5 w-28" />
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Projects + Services Skeletons */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="harbor-panel space-y-3 rounded-[20px] p-[22px] lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div className="harbor-skeleton animate-harbor-shim h-5 w-28" />
            <div className="harbor-skeleton animate-harbor-shim h-7 w-52" />
          </div>
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="flex items-center justify-between gap-4 py-1.5">
              <div className="flex items-center gap-3">
                <div className="harbor-skeleton animate-harbor-shim h-9 w-9" />
                <div className="space-y-1.5">
                  <div className="harbor-skeleton animate-harbor-shim h-3.5 w-28" />
                  <div className="harbor-skeleton animate-harbor-shim h-2.5 w-16" />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="harbor-skeleton animate-harbor-shim h-5 w-16" />
                <div className="harbor-skeleton animate-harbor-shim h-3.5 w-20" />
              </div>
            </div>
          ))}
        </div>

        <div className="harbor-panel space-y-4 rounded-[20px] p-[22px] lg:col-span-5">
          <div className="harbor-skeleton animate-harbor-shim h-5 w-36" />
          {[92, 68, 52, 42, 34].map((pct) => (
            <div key={pct} className="flex items-center gap-3">
              <div className="harbor-skeleton animate-harbor-shim h-3.5 w-16 shrink-0" />
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-well">
                <div
                  style={{ width: `${pct}%` }}
                  className="harbor-skeleton animate-harbor-shim h-full"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DashboardPage() {
  const { user } = Route.useRouteContext();
  const summary = Route.useLoaderData();
  const [statusFilter, setStatusFilter] = useState<ProjectFilterTab>("all");

  const nextRenewal = useMemo(() => {
    if (summary.upcomingDates.length === 0) return null;
    const futureOrToday = summary.upcomingDates.find(
      (item) => item.date >= summary.todayLagos,
    );
    return futureOrToday ?? summary.upcomingDates[0]!;
  }, [summary.upcomingDates, summary.todayLagos]);

  const filteredProjects = useMemo(() => {
    if (statusFilter === "all") return summary.projects;
    return summary.projects.filter((p) => p.status === statusFilter);
  }, [summary.projects, statusFilter]);

  const maxServiceProjects = Math.max(
    1,
    ...summary.topServices.map((s) => s.projectCount),
  );

  // Empty State ("The harbor is quiet.")
  if (summary.totalProjects === 0) {
    return (
      <div className="mx-auto max-w-[1180px] space-y-5">
        <section className="relative min-h-[300px] overflow-hidden rounded-[24px] bg-[var(--sky)] p-7 sm:p-9">
          <div className="relative z-10 max-w-lg">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--ink-2)]">
              FLEET STATUS · 0 PROJECTS
            </p>
            <h2 className="mt-2 font-display text-4xl font-bold leading-[1.04] tracking-[-0.03em] text-ink sm:text-[46px]">
              The harbor is quiet.
            </h2>
            <p className="mt-3 max-w-[44ch] text-sm leading-[1.55] text-[var(--ink-2)]">
              Nothing logged yet. Add your first project and its stack, and your
              fleet starts to fill in here. No credentials, ever.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/projects"
                search={{ new: true }}
                className="btn-coral tactile-press inline-flex items-center rounded-[12px] px-5 py-3 text-sm font-semibold"
              >
                Log first project
              </Link>
              <Link
                to="/agent"
                className="btn-secondary tactile-press inline-flex items-center rounded-[12px] px-5 py-3 text-sm font-semibold"
              >
                Paste a list of projects
              </Link>
            </div>

            {/* Dashed empty fleet bar */}
            <div
              aria-hidden="true"
              className="mt-8 h-3.5 w-full max-w-md rounded-full border border-dashed border-[var(--line-soft)]"
            />
          </div>

          <EmptyHarborIllustration className="pointer-events-none mt-4 h-[210px] w-full lg:mt-0 lg:absolute lg:right-0 lg:bottom-0 lg:h-[300px] lg:w-[470px]" />
        </section>

        {/* 3-Step Onboarding Strip */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="harbor-panel animate-harbor-up rounded-[20px] p-6">
            <p className="font-display text-3xl font-bold text-[#E8604C]">1</p>
            <h3 className="mt-2 font-display text-[19px] font-bold text-ink">
              Log a project
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-ink-muted">
              Name, status and size. Idea, building, live, paused or done.
            </p>
          </div>
          <div
            className="harbor-panel animate-harbor-up rounded-[20px] p-6"
            style={{ animationDelay: "60ms" }}
          >
            <p className="font-display text-3xl font-bold text-[#3E7CB1]">2</p>
            <h3 className="mt-2 font-display text-[19px] font-bold text-ink">
              Chart its stack
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-ink-muted">
              Host, database, auth, payments. Mark each as actual or planned.
            </p>
          </div>
          <div
            className="harbor-panel animate-harbor-up rounded-[20px] p-6"
            style={{ animationDelay: "120ms" }}
          >
            <p className="font-display text-3xl font-bold text-[#6FA287]">3</p>
            <h3 className="mt-2 font-display text-[19px] font-bold text-ink">
              Watch the fleet
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-ink-muted">
              See which services you lean on, and what renews next.
            </p>
          </div>
        </section>

        {/* Dashed Ghost Panels */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ServiceGravityGraph services={[]} />
          </div>

          <section className="flex flex-col items-center justify-center rounded-[20px] border border-dashed border-border bg-transparent p-8 text-center lg:col-span-5">
            <svg
              viewBox="0 0 64 64"
              className="h-14 w-14"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="32"
                cy="32"
                r="22"
                stroke="var(--line-soft)"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
              <path
                d="M32 20V32L40 37"
                stroke="var(--line-soft)"
                strokeWidth="2"
                strokeDasharray="4 4"
                strokeLinecap="round"
              />
            </svg>
            <h3 className="mt-3 font-display text-[19px] font-bold text-ink">
              No renewals tracked
            </h3>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-ink-muted">
              Domains, plans and trials. Add a date and it counts down.
            </p>
            <Link
              to="/dates"
              search={{ new: true }}
              className="mt-3 font-sans text-xs font-semibold text-[#E8604C] hover:underline"
            >
              Add an important date
            </Link>
          </section>
        </div>
      </div>
    );
  }

  // Renewal Ring Geometry (Next renewal navy card)
  const countdown = nextRenewal
    ? describeDateCountdown(nextRenewal.date, summary.todayLagos)
    : null;
  const ringRadius = 48;
  const ringCircumference = Math.round(2 * Math.PI * ringRadius);
  const ratio = countdown
    ? Math.max(0.08, Math.min(1, 1 - Math.max(0, countdown.daysDiff) / 365))
    : 0;
  const ringOffset = Math.round(ringCircumference * (1 - ratio));

  const filterTabs: Array<{ key: ProjectFilterTab; label: string; count: number }> = [
    { key: "all", label: "All", count: summary.totalProjects },
    { key: "live", label: "Live", count: summary.statusCounts.live },
    { key: "building", label: "Building", count: summary.statusCounts.building },
    { key: "paused", label: "Paused", count: summary.statusCounts.paused },
    { key: "done", label: "Done", count: summary.statusCounts.done },
    ...(summary.statusCounts.idea > 0
      ? [
          {
            key: "idea" as const,
            label: "Idea",
            count: summary.statusCounts.idea,
          },
        ]
      : []),
  ];

  return (
    <div className="mx-auto max-w-[1180px] space-y-4">
      {/* Harbor Banner */}
      <section className="relative min-h-[196px] overflow-hidden rounded-[24px] bg-[var(--sky)] p-6 sm:px-8 sm:py-7">
        <div className="relative z-10 max-w-xl">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--ink-2)]">
            {summary.lagosDateLabel}
          </p>
          <h2 className="mt-1.5 font-display text-3xl font-bold tracking-[-0.02em] text-ink sm:text-[38px] sm:leading-[1.1]">
            {summary.lagosGreeting}, {user.name}.
          </h2>

          <div className="mt-5 flex items-baseline justify-between gap-4">
            <span className="font-display text-base font-bold text-ink">
              Fleet status
            </span>
            <span className="font-mono text-xs text-[var(--ink-2)]">
              {summary.totalProjects}{" "}
              {summary.totalProjects === 1 ? "project" : "projects"}
            </span>
          </div>

          {/* 14px Fleet Status Segmented Bar */}
          <div
            role="img"
            aria-label={`Fleet status breakdown: ${summary.statusCounts.live} live, ${summary.statusCounts.building} building, ${summary.statusCounts.paused} paused, ${summary.statusCounts.done} done, ${summary.statusCounts.idea} idea.`}
            className="mt-2 flex h-[14px] w-full items-stretch gap-[3px] overflow-hidden rounded-full bg-white/40"
          >
            {FLEET_SEGMENT_ORDER.map((status, idx) => {
              const count = summary.statusCounts[status];
              if (count <= 0) return null;
              return (
                <Link
                  key={status}
                  to="/projects"
                  search={{ status }}
                  title={`${count} ${PROJECT_STATUS_LABELS[status]}`}
                  style={{
                    flexGrow: count,
                    backgroundColor: HARBOR_STATUS_META[status].barColor,
                    animationDelay: `${idx * 90}ms`,
                  }}
                  className="animate-harbor-grow block h-full min-w-[10px] rounded-full transition-opacity hover:opacity-85"
                />
              );
            })}
          </div>

          {/* Status Counts Row */}
          <div className="mt-3 flex flex-wrap items-baseline gap-x-5 gap-y-1.5">
            {FLEET_SEGMENT_ORDER.map((status) => (
              <Link
                key={status}
                to="/projects"
                search={{ status }}
                className="inline-flex items-baseline gap-1.5 transition-opacity hover:opacity-75"
              >
                <span className="font-display text-[19px] font-bold text-ink tabular-nums">
                  {summary.statusCounts[status]}
                </span>
                <span className="text-xs font-medium text-[var(--ink-2)]">
                  {PROJECT_STATUS_LABELS[status]}
                </span>
              </Link>
            ))}
          </div>
        </div>

        <DashboardFleetIllustration className="pointer-events-none mt-4 h-[160px] w-full lg:mt-0 lg:absolute lg:right-0 lg:bottom-0 lg:h-[196px] lg:w-[410px]" />
      </section>

      {/* Middle Bento Row: 7 + 5 */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ServiceGravityGraph services={summary.topServices} />
        </div>

        {/* Next Renewal Navy Card */}
        <section className="relative flex min-h-[250px] flex-col justify-between overflow-hidden rounded-[20px] bg-[var(--navy)] p-[22px] text-[#FFFDF8] lg:col-span-5">
          <div className="relative z-10 flex items-center justify-between gap-2">
            <h3 className="font-display text-[20px] font-bold text-[#FFFDF8]">
              Next renewal
            </h3>
            <Link
              to="/dates"
              className="font-mono text-[11px] text-[#C9D6E6] hover:text-[#FFFDF8]"
            >
              View dates
            </Link>
          </div>

          {nextRenewal && countdown ? (
            <Link
              to="/dates"
              className="relative z-10 my-auto flex items-center gap-6 py-4 group"
            >
              <div
                role="img"
                aria-label={`Next renewal ${countdown.label}`}
                className="relative flex h-[130px] w-[130px] shrink-0 items-center justify-center"
              >
                <svg
                  viewBox="0 0 130 130"
                  className="h-full w-full -rotate-90"
                  fill="none"
                >
                  <circle
                    cx="65"
                    cy="65"
                    r={ringRadius}
                    stroke="rgba(255, 253, 248, 0.18)"
                    strokeWidth="10"
                  />
                  <circle
                    cx="65"
                    cy="65"
                    r={ringRadius}
                    stroke={
                      countdown.urgency === "overdue" ? "#E8604C" : "#F2B84B"
                    }
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    style={
                      {
                        "--ring-circumference": ringCircumference,
                        "--ring-offset": ringOffset,
                      } as React.CSSProperties
                    }
                    className="animate-harbor-ring"
                  />
                </svg>
                <span className="absolute font-display text-[28px] font-bold text-[#FFFDF8] tabular-nums">
                  {countdown.daysDiff < 0
                    ? `-${Math.abs(countdown.daysDiff)}d`
                    : `${countdown.daysDiff}d`}
                </span>
              </div>

              <div className="min-w-0 space-y-1">
                <p className="truncate font-display text-xl font-bold text-[#FFFDF8] group-hover:text-[#F2B84B] transition-colors">
                  {nextRenewal.note}
                </p>
                <p className="text-xs text-[#C9D6E6]">
                  {IMPORTANT_DATE_TYPE_LABELS[nextRenewal.type]}
                  {nextRenewal.projectName
                    ? ` · ${nextRenewal.projectName}`
                    : ""}
                </p>
                <p className="font-mono text-xs text-[#C9D6E6]/90">
                  {formatPlainDateLagos(nextRenewal.date)}
                </p>
              </div>
            </Link>
          ) : (
            <div className="relative z-10 my-auto py-6 text-center">
              <p className="font-display text-lg font-bold text-[#FFFDF8]">
                No renewals tracked
              </p>
              <p className="mt-1 text-xs text-[#C9D6E6]">
                Track domain expiries and free-tier reviews here.
              </p>
              <Link
                to="/dates"
                search={{ new: true }}
                className="mt-3 inline-flex font-mono text-xs font-medium text-[#F2B84B] hover:underline"
              >
                Add an important date
              </Link>
            </div>
          )}

          <OceanWaveStrip
            height={28}
            baseColor="#2F6699"
            className="absolute inset-x-0 bottom-0 opacity-85"
          />
        </section>
      </div>

      {/* Bottom Bento Row: 7 + 5 */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Inline Filterable Projects List */}
        <section className="harbor-panel animate-harbor-up rounded-[20px] p-[22px] lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-[20px] font-bold text-ink">
              Projects
            </h3>

            <div
              role="tablist"
              aria-label="Filter projects by status"
              className="flex flex-wrap items-center gap-1"
            >
              {filterTabs.map((tab) => {
                const active = statusFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setStatusFilter(tab.key)}
                    className={`rounded-[9px] px-3 py-1.5 text-[13px] font-semibold transition-colors ${
                      active
                        ? "bg-[var(--navy)] text-[#FFFDF8]"
                        : "bg-transparent text-[var(--ink-2)] hover:bg-[#F1EADB] dark:hover:bg-well"
                    }`}
                  >
                    {tab.label}{" "}
                    <span className="font-mono text-[11px] opacity-85">
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="py-10 text-center">
              <p className="font-display text-base font-bold text-ink">
                No projects match this filter
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Switch tabs or add a new project to populate this list.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-border/50">
              {filteredProjects.slice(0, 6).map((project) => {
                const meta = HARBOR_STATUS_META[project.status];
                const stackText =
                  project.stackPreview.length > 0
                    ? project.stackPreview.join(", ")
                    : "No stack logged";

                return (
                  <Link
                    key={project.id}
                    to="/projects/$projectId"
                    params={{ projectId: project.id }}
                    className="grid grid-cols-[36px_minmax(0,1fr)_auto] items-center gap-3.5 rounded-[12px] px-3 py-2.5 transition-all duration-200 hover:bg-canvas hover:translate-x-1 sm:grid-cols-[36px_1.4fr_84px_1fr_98px]"
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] font-display text-sm font-bold ${meta.tileBg} ${meta.tileText}`}
                    >
                      {project.name.trim().charAt(0).toUpperCase() || "S"}
                    </span>

                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-semibold text-ink">
                        {project.name}
                      </p>
                      <p className="truncate font-mono text-[11px] text-ink-muted">
                        {project.category || "Project"}
                      </p>
                    </div>

                    <div className="hidden justify-center sm:flex">
                      <span className="rounded-full border border-border px-2.5 py-0.5 font-mono text-[11px] text-ink-muted">
                        {project.size}
                      </span>
                    </div>

                    <p className="hidden truncate font-sans text-xs text-ink-muted sm:block">
                      {stackText}
                    </p>

                    <div className="flex items-center justify-end gap-1.5">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          project.status === "idea"
                            ? "border-2 bg-transparent"
                            : ""
                        }`}
                        style={
                          project.status === "idea"
                            ? { borderColor: meta.dotColor }
                            : { backgroundColor: meta.dotColor }
                        }
                        aria-hidden="true"
                      />
                      <span className="font-mono text-[11px] text-ink-muted">
                        {project.status}
                      </span>
                    </div>
                  </Link>
                );
              })}

              {filteredProjects.length > 6 ? (
                <div className="pt-3 text-right">
                  <Link
                    to="/projects"
                    search={
                      statusFilter === "all" ? {} : { status: statusFilter }
                    }
                    className="font-mono text-xs font-medium text-[#E8604C] hover:underline"
                  >
                    View all {filteredProjects.length} projects
                  </Link>
                </div>
              ) : null}
            </div>
          )}
        </section>

        {/* Most Used Services (top 7) */}
        <section
          className="harbor-panel animate-harbor-up rounded-[20px] p-[22px] lg:col-span-5"
          style={{ animationDelay: "70ms" }}
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-[20px] font-bold text-ink">
              Most used services
            </h3>
            <span className="font-mono text-[11px] text-ink-muted">top 7</span>
          </div>

          {summary.topServices.length === 0 ? (
            <div className="py-10 text-center">
              <p className="font-display text-base font-bold text-ink">
                No services logged yet
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Shared services across your builds rank here automatically.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-3.5">
              {summary.topServices.slice(0, 7).map((svc, idx) => {
                const widthPct = Math.max(
                  14,
                  Math.round((svc.projectCount / maxServiceProjects) * 100),
                );
                return (
                  <Link
                    key={svc.id}
                    to="/services/$serviceId"
                    params={{ serviceId: svc.id }}
                    className="grid grid-cols-[92px_minmax(0,1fr)_28px] items-center gap-3 rounded-[8px] py-0.5 transition-transform duration-150 hover:translate-x-1"
                  >
                    <span className="truncate text-[13px] font-medium text-ink">
                      {svc.name}
                    </span>
                    <div className="h-[9px] w-full overflow-hidden rounded-full bg-well">
                      <div
                        style={{
                          width: `${widthPct}%`,
                          background:
                            "linear-gradient(90deg, #3E7CB1, #6FA287)",
                          animationDelay: `${idx * 80}ms`,
                        }}
                        className="animate-harbor-grow h-full rounded-full"
                      />
                    </div>
                    <span className="text-right font-mono text-xs text-ink-muted tabular-nums">
                      {svc.projectCount}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
