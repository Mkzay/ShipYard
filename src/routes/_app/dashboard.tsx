import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowsLeftRight,
  CalendarBlank,
  FolderSimple,
  Plus,
  ShieldCheck,
  Stack,
  TerminalWindow,
} from "@phosphor-icons/react";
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
  type DateUrgency,
} from "@/lib/dates.validation";
import { SERVICE_KIND_LABELS } from "@/lib/stack.validation";
import {
  ProjectSizeBadge,
  ProjectStatusBadge,
} from "@/components/projects/project-badges";

export const Route = createFileRoute("/_app/dashboard")({
  loader: () => getDashboardSummaryFn(),
  component: DashboardPage,
});

const STATUS_ACCENT: Record<ProjectStatus, string> = {
  idea: "bg-ink-muted/60",
  building: "bg-primary",
  live: "bg-live",
  paused: "bg-citrus",
  done: "bg-ink",
};

function getUrgencyProgressWidth(daysRemaining: number): string {
  if (daysRemaining <= 0) return "100%";
  if (daysRemaining <= 7) return "88%";
  if (daysRemaining <= 14) return "72%";
  if (daysRemaining <= 30) return "54%";
  return "28%";
}

function DashboardPage() {
  const { user } = Route.useRouteContext();
  const summary = Route.useLoaderData();

  const maxServiceProjects = Math.max(
    1,
    ...summary.topServices.map((s) => s.projectCount),
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header Banner Card (preserves v1 clarity + elevates visual craft) */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-citrus" aria-hidden="true" />
            <span>Signed in as {user.name}</span>
          </div>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Workspace overview
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/agent"
            className="tactile-press inline-flex items-center gap-1.5 rounded-xl border border-border-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:border-primary/60 hover:text-primary"
          >
            <TerminalWindow size={14} weight="bold" className="text-primary" aria-hidden="true" />
            <span>Agent Sync</span>
          </Link>
          <Link
            to="/projects"
            search={{ new: true }}
            className="btn-primary tactile-press inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <Plus size={14} weight="bold" aria-hidden="true" />
            <span>New project</span>
          </Link>
        </div>
      </div>

      {/* Live status summary strip */}
      <section aria-label="Project counts by status">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {PROJECT_STATUSES.map((status) => (
            <Link
              key={status}
              to="/projects"
              search={{ status }}
              className={`surface-card hover-lift group rounded-2xl px-4 py-3.5 hover:border-primary/50 ${
                status === "done" ? "col-span-2 sm:col-span-1" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-ink-muted group-hover:text-ink">
                  {PROJECT_STATUS_LABELS[status]}
                </p>
                <span
                  className={`h-2 w-2 rounded-full ${STATUS_ACCENT[status]}`}
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2 font-display text-2xl font-bold text-ink tabular-nums">
                {summary.statusCounts[status]}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Main 2-column panels */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Projects without a stack */}
        <section className="surface-card rounded-2xl p-5 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-border pb-3.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <FolderSimple size={15} weight="bold" aria-hidden="true" />
              </span>
              <h3 className="font-display text-sm font-bold text-ink">
                Projects without a stack
              </h3>
            </div>
            <span className="rounded-full bg-well px-2.5 py-0.5 font-mono text-xs font-semibold text-ink-muted tabular-nums">
              {summary.projectsWithoutStack.length}
            </span>
          </div>

          {summary.projectsWithoutStack.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-bold text-ink">
                {summary.totalProjects === 0
                  ? "No projects logged yet"
                  : "Every logged project has a stack"}
              </p>
              <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-ink-muted">
                {summary.totalProjects === 0
                  ? "Add your first project to start tracking builds and dependencies."
                  : "All projects in your registry have at least one stack layer attached."}
              </p>
              {summary.totalProjects === 0 ? (
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                  <Link
                    to="/projects"
                    search={{ new: true }}
                    className="btn-primary tactile-press inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
                  >
                    <Plus size={14} weight="bold" aria-hidden="true" />
                    <span>Add a project</span>
                  </Link>
                  <Link
                    to="/settings"
                    search={{ tab: "data" }}
                    className="tactile-press inline-flex items-center gap-1.5 rounded-xl border border-border-strong bg-well px-3.5 py-2 text-xs font-semibold text-ink hover:border-primary/60"
                  >
                    <ArrowsLeftRight size={14} weight="bold" aria-hidden="true" />
                    <span>Import or seed CSV</span>
                  </Link>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="divide-y divide-border pt-1">
              {summary.projectsWithoutStack.slice(0, 8).map((project) => (
                <Link
                  key={project.id}
                  to="/projects/$projectId"
                  params={{ projectId: project.id }}
                  className="-mx-2 flex items-center justify-between gap-3 rounded-xl px-2.5 py-3 transition-colors hover:bg-well/70"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink">
                      {project.name}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <ProjectStatusBadge status={project.status} />
                      <ProjectSizeBadge size={project.size} />
                      {project.category ? (
                        <span className="rounded-md bg-well px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                          {project.category}
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <ArrowRight
                    size={15}
                    weight="bold"
                    className="shrink-0 text-ink-muted"
                    aria-hidden="true"
                  />
                </Link>
              ))}
              {summary.projectsWithoutStack.length > 8 ? (
                <div className="pt-3 text-right">
                  <Link
                    to="/projects"
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    View all {summary.projectsWithoutStack.length} projects
                  </Link>
                </div>
              ) : null}
            </div>
          )}
        </section>

        {/* Upcoming Dates with visual countdown meters */}
        <section className="surface-card rounded-2xl p-5 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-border pb-3.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-citrus-soft text-citrus-ink">
                <CalendarBlank size={15} weight="bold" aria-hidden="true" />
              </span>
              <h3 className="font-display text-sm font-bold text-ink">
                Upcoming dates (Africa/Lagos)
              </h3>
            </div>
            <Link
              to="/dates"
              className="font-mono text-xs font-semibold text-primary hover:underline tabular-nums"
            >
              {summary.upcomingDates.length > 0 ? "View all" : "0"}
            </Link>
          </div>

          {summary.upcomingDates.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-bold text-ink">
                No renewal or review dates
              </p>
              <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-ink-muted">
                Track domain renewals and free-tier review dates here.
              </p>
              <Link
                to="/dates"
                search={{ new: true }}
                className="tactile-press mt-4 inline-flex items-center gap-1.5 rounded-xl border border-border-strong bg-well px-3.5 py-1.5 text-xs font-semibold text-ink hover:border-primary"
              >
                <Plus size={14} weight="bold" aria-hidden="true" />
                <span>Add a date</span>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-border pt-1">
              {summary.upcomingDates.map((item) => {
                const countdown = describeDateCountdown(
                  item.date,
                  summary.todayLagos,
                );
                const badgeStyle: Record<DateUrgency, string> = {
                  overdue: "border-danger/35 bg-danger-soft text-danger",
                  today: "border-citrus/35 bg-citrus-soft text-citrus-ink",
                  soon: "border-warning/35 bg-warning-soft text-warning",
                  upcoming: "border-border bg-well text-ink-muted",
                };
                const barColor: Record<DateUrgency, string> = {
                  overdue: "bg-danger",
                  today: "bg-citrus",
                  soon: "bg-warning",
                  upcoming: "bg-live",
                };
                return (
                  <Link
                    key={item.id}
                    to="/dates"
                    className="-mx-2 block rounded-xl px-2.5 py-3 transition-colors hover:bg-well/70"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-ink tabular-nums">
                        {formatPlainDateLagos(item.date)}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums ${badgeStyle[countdown.urgency]}`}
                      >
                        {countdown.label}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs font-bold text-ink">
                      {item.note}
                    </p>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-well">
                      <div
                        style={{
                          width: getUrgencyProgressWidth(countdown.daysDiff),
                        }}
                        className={`h-full rounded-full ${barColor[countdown.urgency]}`}
                      />
                    </div>
                    <p className="mt-1.5 truncate text-[11px] text-ink-muted">
                      {IMPORTANT_DATE_TYPE_LABELS[item.type]}
                      {item.projectName ? ` · ${item.projectName}` : ""}
                      {item.serviceName ? ` · ${item.serviceName}` : ""}
                    </p>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Most-used services with visual blast-radius share bars */}
        <section className="surface-card rounded-2xl p-5 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-border pb-3.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <Stack size={15} weight="bold" aria-hidden="true" />
              </span>
              <h3 className="font-display text-sm font-bold text-ink">
                Most-used services
              </h3>
            </div>
            <span className="rounded-full bg-well px-2.5 py-0.5 font-mono text-xs font-semibold text-ink-muted tabular-nums">
              {summary.topServices.length}
            </span>
          </div>

          {summary.topServices.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm font-bold text-ink">
                No service records yet
              </p>
              <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-ink-muted">
                Open any project and add stack layers. Shared providers like
                Neon, Vercel, and Render will rank here automatically.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border pt-1">
              {summary.topServices.map((svc) => {
                const widthPct = Math.max(
                  14,
                  Math.round((svc.projectCount / maxServiceProjects) * 100),
                );
                return (
                  <Link
                    key={svc.id}
                    to="/services/$serviceId"
                    params={{ serviceId: svc.id }}
                    className="-mx-2 block rounded-xl px-2.5 py-3 transition-colors hover:bg-well/70"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="truncate text-sm font-bold text-ink">
                          {svc.name}
                        </span>
                        <span className="rounded-full border border-border bg-well px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                          {SERVICE_KIND_LABELS[svc.kind]}
                        </span>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-semibold text-primary tabular-nums">
                        <span>
                          {svc.projectCount}{" "}
                          {svc.projectCount === 1 ? "project" : "projects"}
                        </span>
                        <ArrowRight size={13} weight="bold" aria-hidden="true" />
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-well">
                      <div
                        style={{ width: `${widthPct}%` }}
                        className="h-full rounded-full bg-primary"
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Workspace Ledger Card */}
        <section className="surface-card rounded-2xl p-5 lg:col-span-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between border-b border-border pb-3.5">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-live-soft text-live">
                  <ShieldCheck size={15} weight="bold" aria-hidden="true" />
                </span>
                <h3 className="font-display text-sm font-bold text-ink">
                  Workspace ledger
                </h3>
              </div>
              <span className="rounded-full border border-live/25 bg-live-soft px-2.5 py-0.5 text-[10px] font-bold text-live">
                Secret Guard active
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 divide-x divide-border overflow-hidden rounded-xl border border-border bg-well/75">
              <div className="px-3 py-3">
                <p className="text-[11px] font-semibold text-ink-muted">
                  Projects
                </p>
                <p className="mt-0.5 font-display text-xl font-bold text-ink tabular-nums">
                  {summary.totalProjects}
                </p>
              </div>
              <div className="px-3 py-3">
                <p className="text-[11px] font-semibold text-ink-muted">
                  Services
                </p>
                <p className="mt-0.5 font-display text-xl font-bold text-ink tabular-nums">
                  {summary.totalServices}
                </p>
              </div>
              <div className="px-3 py-3">
                <p className="text-[11px] font-semibold text-ink-muted">Dates</p>
                <p className="mt-0.5 font-display text-xl font-bold text-ink tabular-nums">
                  {summary.totalDates}
                </p>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-ink-muted">
              Secret Guard active — credentials and keys are blocked on every
              form, CSV import, and MCP tool call.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-border pt-3">
            <Link
              to="/settings"
              search={{ tab: "data" }}
              className="tactile-press inline-flex items-center gap-1.5 rounded-xl border border-border-strong bg-well px-3 py-1.5 text-xs font-semibold text-ink hover:border-primary hover:text-primary"
            >
              <ArrowsLeftRight size={13} weight="bold" aria-hidden="true" />
              <span>Import / Export</span>
            </Link>
            <Link
              to="/services"
              className="tactile-press inline-flex items-center gap-1.5 rounded-xl border border-border-strong bg-well px-3 py-1.5 text-xs font-semibold text-ink hover:border-primary hover:text-primary"
            >
              <Stack size={13} weight="bold" aria-hidden="true" />
              <span>Browse services</span>
            </Link>
            <Link
              to="/dates"
              search={{ new: true }}
              className="tactile-press inline-flex items-center gap-1.5 rounded-xl border border-border-strong bg-well px-3 py-1.5 text-xs font-semibold text-ink hover:border-primary hover:text-primary"
            >
              <Plus size={13} weight="bold" aria-hidden="true" />
              <span>Add date</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
