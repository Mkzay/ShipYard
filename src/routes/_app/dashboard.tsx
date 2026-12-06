import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowsLeftRight,
  CalendarBlank,
  FolderSimple,
  Plus,
  ShieldCheck,
  Stack,
} from "@phosphor-icons/react";
import { getDashboardSummaryFn } from "@/lib/projects.functions";
import {
  PROJECT_STATUSES,
  PROJECT_STATUS_LABELS,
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

function DashboardPage() {
  const { user } = Route.useRouteContext();
  const summary = Route.useLoaderData();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-forest">
            Signed in as {user.name}
          </p>
          <h2 className="mt-1 font-serif text-2xl font-medium tracking-tight text-ink sm:text-3xl">
            Workspace overview
          </h2>
        </div>

        <Link
          to="/projects"
          search={{ new: true }}
          className="tactile-press inline-flex items-center gap-1.5 self-start rounded-md bg-forest px-4 py-2 text-xs font-medium text-paper hover:bg-forest-hover sm:self-auto"
        >
          <Plus size={14} weight="regular" aria-hidden="true" />
          <span>New project</span>
        </Link>
      </div>

      {/* Live status summary strip */}
      <section aria-label="Project counts by status">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-5">
          {PROJECT_STATUSES.map((status) => (
            <Link
              key={status}
              to="/projects"
              search={{ status }}
              className={`group bg-surface px-4 py-3.5 hover:bg-paper ${
                status === "done" ? "col-span-2 sm:col-span-1" : ""
              }`}
            >
              <p className="text-xs font-medium text-ink-muted group-hover:text-ink">
                {PROJECT_STATUS_LABELS[status]}
              </p>
              <p className="mt-1 font-serif text-2xl font-semibold text-ink tabular-nums">
                {summary.statusCounts[status]}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Main 2-column panels */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-lg border border-border bg-surface p-5 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <FolderSimple
                size={17}
                weight="regular"
                className="text-forest"
                aria-hidden="true"
              />
              <h3 className="text-sm font-semibold text-ink">
                Projects without a stack
              </h3>
            </div>
            <span className="text-xs text-ink-muted tabular-nums">
              {summary.projectsWithoutStack.length}
            </span>
          </div>

          {summary.projectsWithoutStack.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-ink">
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
                    className="tactile-press inline-flex items-center gap-1.5 rounded-md bg-forest px-3.5 py-2 text-xs font-medium text-paper hover:bg-forest-hover"
                  >
                    <Plus size={14} weight="regular" aria-hidden="true" />
                    <span>Add a project</span>
                  </Link>
                  <Link
                    to="/data"
                    className="tactile-press inline-flex items-center gap-1.5 rounded-md border border-border-strong bg-paper px-3.5 py-2 text-xs font-medium text-ink hover:border-ink"
                  >
                    <ArrowsLeftRight size={14} weight="regular" aria-hidden="true" />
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
                  className="flex items-center justify-between gap-3 py-3 hover:bg-paper/60 px-2 -mx-2 rounded-md"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">
                      {project.name}
                    </p>
                    <div className="mt-1 flex items-center gap-1.5">
                      <ProjectStatusBadge status={project.status} />
                      <ProjectSizeBadge size={project.size} />
                      {project.category ? (
                        <span className="text-[11px] text-ink-muted">
                          {project.category}
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <ArrowRight
                    size={15}
                    weight="regular"
                    className="shrink-0 text-ink-muted"
                    aria-hidden="true"
                  />
                </Link>
              ))}
              {summary.projectsWithoutStack.length > 8 ? (
                <div className="pt-3 text-right">
                  <Link
                    to="/projects"
                    className="text-xs font-medium text-forest hover:underline"
                  >
                    View all {summary.projectsWithoutStack.length} projects
                  </Link>
                </div>
              ) : null}
            </div>
          )}
        </section>

        <section className="rounded-lg border border-border bg-surface p-5 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <CalendarBlank
                size={17}
                weight="regular"
                className="text-forest"
                aria-hidden="true"
              />
              <h3 className="text-sm font-semibold text-ink">
                Upcoming dates (Africa/Lagos)
              </h3>
            </div>
            <Link
              to="/dates"
              className="text-xs font-medium text-forest hover:underline tabular-nums"
            >
              {summary.upcomingDates.length > 0 ? "View all" : "0"}
            </Link>
          </div>

          {summary.upcomingDates.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-ink">
                No renewal or review dates
              </p>
              <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-ink-muted">
                Track domain renewals and free-tier review dates here.
              </p>
              <Link
                to="/dates"
                search={{ new: true }}
                className="tactile-press mt-4 inline-flex items-center gap-1.5 rounded-md border border-border-strong bg-paper px-3.5 py-1.5 text-xs font-medium text-ink hover:border-ink"
              >
                <Plus size={14} weight="regular" aria-hidden="true" />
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
                  today: "border-warning/40 bg-warning-soft text-warning",
                  soon: "border-warning/30 bg-warning-soft/70 text-warning",
                  upcoming: "border-border bg-paper text-ink-muted",
                };
                return (
                  <Link
                    key={item.id}
                    to="/dates"
                    className="-mx-2 block rounded-md px-2 py-2.5 hover:bg-paper/60"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-ink tabular-nums">
                        {formatPlainDateLagos(item.date)}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-medium tabular-nums ${badgeStyle[countdown.urgency]}`}
                      >
                        {countdown.label}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs font-medium text-ink">
                      {item.note}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-ink-muted">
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

        <section className="rounded-lg border border-border bg-surface p-5 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Stack
                size={17}
                weight="regular"
                className="text-forest"
                aria-hidden="true"
              />
              <h3 className="text-sm font-semibold text-ink">
                Most-used services
              </h3>
            </div>
            <span className="text-xs text-ink-muted tabular-nums">
              {summary.topServices.length}
            </span>
          </div>

          {summary.topServices.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm font-medium text-ink">
                No service records yet
              </p>
              <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-ink-muted">
                Open any project and add stack layers. Shared providers like
                Neon, Vercel, and Render will rank here automatically.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border pt-1">
              {summary.topServices.map((svc) => (
                <Link
                  key={svc.id}
                  to="/services/$serviceId"
                  params={{ serviceId: svc.id }}
                  className="flex items-center justify-between gap-3 py-2.5 px-2 -mx-2 rounded-md hover:bg-paper/60"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="truncate text-sm font-medium text-ink">
                      {svc.name}
                    </span>
                    <span className="rounded-full border border-border bg-paper px-2 py-0.5 text-[11px] text-ink-muted">
                      {SERVICE_KIND_LABELS[svc.kind]}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 shrink-0 text-xs font-medium text-forest tabular-nums">
                    <span>
                      {svc.projectCount}{" "}
                      {svc.projectCount === 1 ? "project" : "projects"}
                    </span>
                    <ArrowRight size={13} weight="regular" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-lg border border-border bg-surface p-5 lg:col-span-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck
                  size={17}
                  weight="regular"
                  className="text-forest"
                  aria-hidden="true"
                />
                <h3 className="text-sm font-semibold text-ink">
                  Workspace ledger
                </h3>
              </div>
              <span className="rounded-full border border-forest/25 bg-forest-soft px-2 py-0.5 text-[10px] font-medium text-forest">
                Secret Guard active
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 divide-x divide-border rounded-md border border-border bg-paper/70">
              <div className="px-3 py-2.5">
                <p className="text-[11px] font-medium text-ink-muted">
                  Projects
                </p>
                <p className="mt-0.5 font-serif text-xl font-semibold text-ink tabular-nums">
                  {summary.totalProjects}
                </p>
              </div>
              <div className="px-3 py-2.5">
                <p className="text-[11px] font-medium text-ink-muted">
                  Services
                </p>
                <p className="mt-0.5 font-serif text-xl font-semibold text-ink tabular-nums">
                  {summary.totalServices}
                </p>
              </div>
              <div className="px-3 py-2.5">
                <p className="text-[11px] font-medium text-ink-muted">Dates</p>
                <p className="mt-0.5 font-serif text-xl font-semibold text-ink tabular-nums">
                  {summary.totalDates}
                </p>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-ink-muted">
              Secret Guard active — credentials and keys are blocked on every
              form and CSV import.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-border pt-3">
            <Link
              to="/data"
              className="tactile-press inline-flex items-center gap-1.5 rounded-md border border-border-strong bg-paper px-3 py-1.5 text-xs font-medium text-ink hover:border-ink"
            >
              <ArrowsLeftRight size={13} weight="regular" aria-hidden="true" />
              <span>Import / Export</span>
            </Link>
            <Link
              to="/services"
              className="tactile-press inline-flex items-center gap-1.5 rounded-md border border-border-strong bg-paper px-3 py-1.5 text-xs font-medium text-ink hover:border-ink"
            >
              <Stack size={13} weight="regular" aria-hidden="true" />
              <span>Browse services</span>
            </Link>
            <Link
              to="/dates"
              search={{ new: true }}
              className="tactile-press inline-flex items-center gap-1.5 rounded-md border border-border-strong bg-paper px-3 py-1.5 text-xs font-medium text-ink hover:border-ink"
            >
              <Plus size={13} weight="regular" aria-hidden="true" />
              <span>Add date</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
