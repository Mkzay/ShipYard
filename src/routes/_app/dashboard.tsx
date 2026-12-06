import { useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Plus, TerminalWindow } from "@phosphor-icons/react";
import { getDashboardSummaryFn } from "@/lib/projects.functions";
import {
  PROJECT_STATUSES,
  PROJECT_STATUS_LABELS,
  type ProjectStatus,
} from "@/lib/projects.validation";
import {
  IMPORTANT_DATE_TYPE_LABELS,
  describeDateCountdown,
  formatPlainDateLagos,
} from "@/lib/dates.validation";
import { PROJECT_STATUS_BADGE_MAP } from "@/lib/harbor-badges";
import { ProjectSizeBadge } from "@/components/projects/project-badges";
import { OceanWaveStrip } from "@/components/harbor/harbor-illustrations";
import { ServiceGravityGraph } from "@/components/dashboard/service-gravity-graph";

export const Route = createFileRoute("/_app/dashboard")({
  loader: () => getDashboardSummaryFn(),
  pendingComponent: DashboardLoadingSkeleton,
  component: DashboardPage,
});

type ProjectFilterTab = "all" | ProjectStatus | "no_stack";

export function DashboardLoadingSkeleton() {
  return (
    <div className="mx-auto max-w-[1180px] space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="harbor-skeleton animate-harbor-shim h-6 w-36 rounded-full" />
          <div className="harbor-skeleton animate-harbor-shim h-9 w-56" />
        </div>
        <div className="flex gap-2">
          <div className="harbor-skeleton animate-harbor-shim h-9 w-28" />
          <div className="harbor-skeleton animate-harbor-shim h-9 w-28" />
        </div>
      </div>

      {/* 5 Status Cards Skeleton */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[0, 1, 2, 3, 4].map((idx) => (
          <div key={idx} className="harbor-panel rounded-[20px] p-4 space-y-3">
            <div className="harbor-skeleton animate-harbor-shim h-3.5 w-16" />
            <div className="harbor-skeleton animate-harbor-shim h-8 w-10" />
          </div>
        ))}
      </div>

      {/* Row 1: Service gravity + Next renewal */}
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

      {/* Row 2: Projects + Most used services */}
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
    if (statusFilter === "no_stack") {
      return summary.projects.filter((p) => p.stackCount === 0);
    }
    return summary.projects.filter((p) => p.status === statusFilter);
  }, [summary.projects, statusFilter]);

  const maxServiceProjects = Math.max(
    1,
    ...summary.topServices.map((s) => s.projectCount),
  );

  // Renewal Ring Geometry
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
    ...(summary.projectsWithoutStack.length > 0
      ? [
          {
            key: "no_stack" as const,
            label: "No stack",
            count: summary.projectsWithoutStack.length,
          },
        ]
      : []),
  ];

  return (
    <div className="mx-auto max-w-[1180px] space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 font-mono text-[11px] font-medium text-ink-muted">
            <span className="h-2 w-2 rounded-full bg-[#10B981]" aria-hidden="true" />
            <span>Signed in as {user.name}</span>
          </div>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Workspace overview
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/agent"
            className="btn-tertiary tactile-press inline-flex items-center gap-1.5 rounded-[12px] px-4 py-2 text-xs font-semibold"
          >
            <TerminalWindow size={14} weight="bold" className="text-primary" aria-hidden="true" />
            <span>Agent Sync</span>
          </Link>
          <Link
            to="/projects"
            search={{ new: true }}
            className="btn-coral tactile-press inline-flex items-center gap-1.5 rounded-[12px] px-4 py-2 text-xs font-semibold"
          >
            <Plus size={14} weight="bold" aria-hidden="true" />
            <span>New project</span>
          </Link>
        </div>
      </div>

      {/* Live status summary strip */}
      <section aria-label="Project counts by status">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {PROJECT_STATUSES.map((status) => {
            const meta = PROJECT_STATUS_BADGE_MAP[status];
            return (
              <Link
                key={status}
                to="/projects"
                search={{ status }}
                className={`harbor-panel harbor-panel-interactive group rounded-[20px] px-4 py-3.5 ${
                  status === "done" ? "col-span-2 sm:col-span-1" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-ink-muted group-hover:text-ink">
                    {PROJECT_STATUS_LABELS[status]}
                  </p>
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      status === "idea" ? "border-2 bg-transparent" : ""
                    }`}
                    style={
                      status === "idea"
                        ? { borderColor: meta.dotColor }
                        : { backgroundColor: meta.dotColor }
                    }
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-2 font-display text-3xl font-bold text-ink tabular-nums">
                  {summary.statusCounts[status]}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Middle Row (7 + 5): Service Gravity + Next Renewal */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ServiceGravityGraph
            services={summary.topServices}
            totalProjects={summary.totalProjects}
          />
        </div>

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
                <p className="line-clamp-2 font-display text-xl font-bold leading-snug text-[#FFFDF8] group-hover:text-[#F2B84B] transition-colors">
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

      {/* Bottom Row (7 + 5): Filterable Projects List + Most Used Services (top 7) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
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
                    className={`rounded-[9px] px-2.5 py-1.5 text-[12px] font-semibold transition-colors ${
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

          {summary.totalProjects === 0 ? (
            <div className="py-10 text-center">
              <p className="font-display text-base font-bold text-ink">
                No projects logged yet
              </p>
              <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-ink-muted">
                Add your first project to start tracking builds, stack layers,
                and service dependencies.
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                <Link
                  to="/projects"
                  search={{ new: true }}
                  className="btn-coral tactile-press inline-flex items-center gap-1.5 rounded-[12px] px-3.5 py-2 text-xs font-semibold"
                >
                  <Plus size={14} weight="bold" aria-hidden="true" />
                  <span>Add a project</span>
                </Link>
                <Link
                  to="/settings"
                  search={{ tab: "data" }}
                  className="btn-tertiary tactile-press inline-flex items-center rounded-[12px] px-3.5 py-2 text-xs font-semibold"
                >
                  <span>Import Notion CSV</span>
                </Link>
              </div>
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="py-10 text-center">
              <p className="font-display text-base font-bold text-ink">
                No projects match this filter
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Switch filter tabs or log a new project.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-border/50">
              {filteredProjects.slice(0, 6).map((project) => {
                const meta = PROJECT_STATUS_BADGE_MAP[project.status];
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
                      <ProjectSizeBadge size={project.size} />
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
                      statusFilter === "all" || statusFilter === "no_stack"
                        ? {}
                        : { status: statusFilter }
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
