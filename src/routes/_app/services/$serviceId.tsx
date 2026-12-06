import { useMemo, useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  ArrowSquareOut,
  PencilSimple,
  Trash,
} from "@phosphor-icons/react";
import { getServiceDetailFn } from "@/lib/services.functions";
import {
  PLAN_TIER_LABELS,
  SERVICE_KIND_LABELS,
  STACK_ENTRY_STATE_LABELS,
  getStackLayerDisplayLabel,
  type StackEntryState,
} from "@/lib/stack.validation";
import {
  ProjectSizeBadge,
  ProjectStatusBadge,
} from "@/components/projects/project-badges";
import { ServiceFormModal } from "@/components/services/service-form-modal";
import { DeleteServiceDialog } from "@/components/services/delete-service-dialog";

export const Route = createFileRoute("/_app/services/$serviceId")({
  loader: ({ params }) => getServiceDetailFn({ data: { id: params.serviceId } }),
  component: ServiceDetailPage,
});

type StateFilter = "all" | StackEntryState;

function ServiceDetailPage() {
  const service = Route.useLoaderData();
  const navigate = useNavigate();

  const [stateFilter, setStateFilter] = useState<StateFilter>("all");
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const actualCount = useMemo(
    () =>
      service ? service.dependents.filter((d) => d.state === "actual").length : 0,
    [service],
  );
  const plannedCount = useMemo(
    () =>
      service
        ? service.dependents.filter((d) => d.state === "planned").length
        : 0,
    [service],
  );

  const visibleDependents = useMemo(() => {
    if (!service) return [];
    if (stateFilter === "all") return service.dependents;
    return service.dependents.filter((d) => d.state === stateFilter);
  }, [service, stateFilter]);

  if (!service) {
    return (
      <div className="mx-auto max-w-2xl rounded-lg border border-border bg-surface p-8 text-center">
        <h2 className="font-serif text-xl font-medium text-ink">
          Service not found
        </h2>
        <p className="mt-2 text-sm text-ink-muted">
          This service may have been deleted or does not belong to your
          workspace.
        </p>
        <Link
          to="/services"
          className="tactile-press mt-5 inline-flex items-center gap-1.5 rounded-md bg-forest px-4 py-2 text-sm font-medium text-paper hover:bg-forest-hover"
        >
          <ArrowLeft size={15} weight="regular" aria-hidden="true" />
          <span>Back to services</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/services"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink"
        >
          <ArrowLeft size={14} weight="regular" aria-hidden="true" />
          <span>All services</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="tactile-press inline-flex items-center gap-1.5 rounded-md border border-border-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:border-ink"
          >
            <PencilSimple size={14} weight="regular" aria-hidden="true" />
            <span>Edit service</span>
          </button>
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="tactile-press inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-danger hover:border-danger/40 hover:bg-danger-soft"
          >
            <Trash size={14} weight="regular" aria-hidden="true" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Header & blast-radius summary */}
      <section className="rounded-lg border border-border bg-surface p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full border border-forest/25 bg-forest-soft px-2.5 py-0.5 text-[11px] font-medium text-forest">
            {SERVICE_KIND_LABELS[service.kind]}
          </span>
          {service.websiteUrl ? (
            <a
              href={service.websiteUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-border bg-paper px-2.5 py-0.5 text-[11px] font-medium text-ink-muted hover:border-forest hover:text-forest"
            >
              <span>Vendor site</span>
              <ArrowSquareOut size={12} weight="regular" aria-hidden="true" />
            </a>
          ) : null}
        </div>

        <h2 className="mt-3 font-serif text-2xl font-medium tracking-tight text-ink sm:text-3xl">
          {service.name}
        </h2>

        {service.notes ? (
          <p className="mt-2 max-w-[65ch] whitespace-pre-wrap text-sm leading-relaxed text-ink-muted">
            {service.notes}
          </p>
        ) : null}

        <div className="mt-5 grid grid-cols-3 divide-x divide-border rounded-md border border-border bg-paper/70">
          <div className="px-3 py-2.5 sm:px-4 sm:py-3">
            <p className="text-[11px] font-medium text-ink-muted leading-tight">
              Projects
            </p>
            <p className="mt-0.5 font-serif text-xl font-semibold text-ink tabular-nums">
              {service.projectCount}
            </p>
          </div>
          <div className="px-3 py-2.5 sm:px-4 sm:py-3">
            <p className="text-[11px] font-medium text-ink-muted leading-tight">
              Actual
            </p>
            <p className="mt-0.5 font-serif text-xl font-semibold text-forest tabular-nums">
              {actualCount}
            </p>
          </div>
          <div className="px-3 py-2.5 sm:px-4 sm:py-3">
            <p className="text-[11px] font-medium text-ink-muted leading-tight">
              Planned
            </p>
            <p className="mt-0.5 font-serif text-xl font-semibold text-warning tabular-nums">
              {plannedCount}
            </p>
          </div>
        </div>
      </section>

      {/* Reverse-lookup dependency checklist */}
      <section className="rounded-lg border border-border bg-surface p-6 space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-serif text-lg font-medium text-ink">
              Projects depending on {service.name}
            </h3>
            <p className="mt-0.5 text-xs text-ink-muted">
              Use this checklist when rotating keys, auditing free tiers, or
              replacing a provider.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter dependencies by state"
            className="flex flex-wrap gap-1.5"
          >
            {(
              [
                { id: "all", label: "All", count: service.dependents.length },
                { id: "actual", label: "Actual", count: actualCount },
                { id: "planned", label: "Planned", count: plannedCount },
              ] as const
            ).map((tab) => {
              const active = stateFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStateFilter(tab.id)}
                  className={`tactile-press inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium ${
                    active
                      ? "border-forest bg-forest text-paper"
                      : "border-border bg-paper text-ink-muted hover:border-border-strong hover:text-ink"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="tabular-nums opacity-80">{tab.count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {service.dependents.length === 0 ? (
          <div className="rounded-md border border-dashed border-border-strong bg-paper/40 py-10 text-center">
            <p className="text-sm font-medium text-ink">
              No projects use {service.name} yet
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Open a project and add {service.name} to a stack layer, or delete
              this unused service above.
            </p>
          </div>
        ) : visibleDependents.length === 0 ? (
          <div className="rounded-md border border-border bg-paper/40 py-8 text-center text-xs text-ink-muted">
            No {stateFilter} dependencies for {service.name}.
          </div>
        ) : (
          <div className="overflow-hidden rounded-md border border-border">
            <div className="hidden grid-cols-12 gap-3 border-b border-border bg-surface-muted/50 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted md:grid">
              <div className="col-span-4">Project</div>
              <div className="col-span-3">Layer</div>
              <div className="col-span-2">Project status</div>
              <div className="col-span-2">Plan & State</div>
              <div className="col-span-1 text-right">Open</div>
            </div>

            <div className="divide-y divide-border">
              {visibleDependents.map((dep) => (
                <div
                  key={dep.entryId}
                  className="grid grid-cols-1 gap-3 px-4 py-3.5 hover:bg-paper/50 md:grid-cols-12 md:items-center"
                >
                  <div className="min-w-0 md:col-span-4">
                    <div className="flex items-center gap-2">
                      <Link
                        to="/projects/$projectId"
                        params={{ projectId: dep.projectId }}
                        className="truncate text-sm font-semibold text-ink hover:text-forest hover:underline"
                      >
                        {dep.projectName}
                      </Link>
                      {dep.projectLiveUrl ? (
                        <a
                          href={dep.projectLiveUrl}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Open ${dep.projectName} live site`}
                          className="shrink-0 text-ink-muted hover:text-forest"
                        >
                          <ArrowSquareOut
                            size={13}
                            weight="regular"
                            aria-hidden="true"
                          />
                        </a>
                      ) : null}
                    </div>
                    {dep.entryNotes ? (
                      <p className="mt-0.5 truncate text-xs text-ink-muted">
                        {dep.entryNotes}
                      </p>
                    ) : null}
                  </div>

                  <div className="text-xs font-medium text-ink md:col-span-3">
                    {getStackLayerDisplayLabel(dep.layer, dep.customLayerLabel)}
                  </div>

                  <div className="flex items-center gap-1.5 md:col-span-2">
                    <ProjectStatusBadge status={dep.projectStatus} />
                    <ProjectSizeBadge size={dep.projectSize} />
                  </div>

                  <div className="flex items-center gap-1.5 md:col-span-2">
                    <span className="rounded-full border border-border bg-paper px-2 py-0.5 text-[11px] text-ink-muted">
                      {PLAN_TIER_LABELS[dep.plan]}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                        dep.state === "actual"
                          ? "border-forest/25 bg-forest-soft text-forest"
                          : "border-warning/35 bg-warning-soft text-warning"
                      }`}
                    >
                      {STACK_ENTRY_STATE_LABELS[dep.state]}
                    </span>
                  </div>

                  <div className="md:col-span-1 md:text-right">
                    <Link
                      to="/projects/$projectId"
                      params={{ projectId: dep.projectId }}
                      aria-label={`Open ${dep.projectName}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-forest hover:underline"
                    >
                      <span className="md:sr-only">Open project</span>
                      <ArrowRight
                        size={14}
                        weight="regular"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <ServiceFormModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        service={service}
      />

      <DeleteServiceDialog
        service={deleteOpen ? service : null}
        onClose={() => setDeleteOpen(false)}
        onDeleted={() => {
          void navigate({ to: "/services" });
        }}
      />
    </div>
  );
}
