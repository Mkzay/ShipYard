import { useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowSquareOut,
  ArrowsLeftRight,
  MagnifyingGlass,
  PencilSimple,
  Plus,
  Stack,
  Trash,
} from "@phosphor-icons/react";
import { listServicesFn } from "@/lib/services.functions";
import type { ServiceSummaryRecord } from "@/lib/services.validation";
import {
  SERVICE_KINDS,
  SERVICE_KIND_LABELS,
  type ServiceKind,
} from "@/lib/stack.validation";
import { ServiceFormModal } from "@/components/services/service-form-modal";
import { DeleteServiceDialog } from "@/components/services/delete-service-dialog";

export const Route = createFileRoute("/_app/services/")({
  loader: () => listServicesFn(),
  component: ServicesPage,
});

type UsageFilter = "all" | "in_use" | "unused";

function ServicesPage() {
  const { services } = Route.useLoaderData();

  const [kindFilter, setKindFilter] = useState<ServiceKind | "all">("all");
  const [usageFilter, setUsageFilter] = useState<UsageFilter>("all");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] =
    useState<ServiceSummaryRecord | null>(null);
  const [deletingService, setDeletingService] =
    useState<ServiceSummaryRecord | null>(null);

  const kindCounts = useMemo(() => {
    const counts = new Map<ServiceKind, number>();
    for (const kind of SERVICE_KINDS) {
      counts.set(kind, 0);
    }
    for (const svc of services) {
      counts.set(svc.kind, (counts.get(svc.kind) ?? 0) + 1);
    }
    return counts;
  }, [services]);

  const activeKinds = useMemo(
    () => SERVICE_KINDS.filter((kind) => (kindCounts.get(kind) ?? 0) > 0),
    [kindCounts],
  );

  const filteredServices = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return services.filter((svc) => {
      if (kindFilter !== "all" && svc.kind !== kindFilter) return false;
      if (usageFilter === "in_use" && svc.projectCount === 0) return false;
      if (usageFilter === "unused" && svc.projectCount > 0) return false;
      if (!needle) return true;
      return (
        svc.name.toLowerCase().includes(needle) ||
        SERVICE_KIND_LABELS[svc.kind].toLowerCase().includes(needle) ||
        svc.notes.toLowerCase().includes(needle)
      );
    });
  }, [services, kindFilter, usageFilter, query]);

  function resetFilters() {
    setKindFilter("all");
    setUsageFilter("all");
    setQuery("");
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-ink-muted tabular-nums">
            {services.length} canonical{" "}
            {services.length === 1 ? "service" : "services"}
          </p>
          <h2 className="mt-1 font-serif text-2xl font-medium tracking-tight text-ink sm:text-3xl">
            Services & Dependencies
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingService(null);
            setModalOpen(true);
          }}
          className="tactile-press inline-flex items-center gap-1.5 self-start rounded-md bg-forest px-4 py-2 text-sm font-medium text-paper hover:bg-forest-hover sm:self-auto"
        >
          <Plus size={16} weight="regular" aria-hidden="true" />
          <span>New service</span>
        </button>
      </div>

      {/* Filters & search */}
      <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter services by kind"
          className="flex flex-wrap gap-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={kindFilter === "all"}
            onClick={() => setKindFilter("all")}
            className={`tactile-press inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium ${
              kindFilter === "all"
                ? "border-forest bg-forest text-paper"
                : "border-border bg-paper text-ink-muted hover:border-border-strong hover:text-ink"
            }`}
          >
            <span>All</span>
            <span className="tabular-nums opacity-80">{services.length}</span>
          </button>

          {activeKinds.map((kind) => {
            const active = kindFilter === kind;
            return (
              <button
                key={kind}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setKindFilter(kind)}
                className={`tactile-press inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium ${
                  active
                    ? "border-forest bg-forest text-paper"
                    : "border-border bg-paper text-ink-muted hover:border-border-strong hover:text-ink"
                }`}
              >
                <span>{SERVICE_KIND_LABELS[kind]}</span>
                <span className="tabular-nums opacity-80">
                  {kindCounts.get(kind) ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative">
            <MagnifyingGlass
              size={15}
              weight="regular"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Neon, Paystack, Render..."
              aria-label="Search services"
              className="w-full rounded-md border border-border-strong bg-paper py-1.5 pl-8 pr-3 text-xs text-ink placeholder:text-ink-muted/70 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20 sm:w-56"
            />
          </div>

          <select
            value={usageFilter}
            onChange={(e) => setUsageFilter(e.target.value as UsageFilter)}
            aria-label="Filter by usage"
            className="rounded-md border border-border-strong bg-paper px-2.5 py-1.5 text-xs text-ink focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20"
          >
            <option value="all">All usage</option>
            <option value="in_use">In use</option>
            <option value="unused">Unused (0 projects)</option>
          </select>
        </div>
      </div>

      {/* Empty states or services table */}
      {services.length === 0 ? (
        <div className="rounded-lg border border-border bg-surface p-10 text-center">
          <div className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-md bg-forest-soft text-forest">
            <Stack size={20} weight="regular" aria-hidden="true" />
          </div>
          <h3 className="mt-4 font-serif text-xl font-medium text-ink">
            No services recorded yet
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-muted">
            Services are created automatically as you log project stacks, or you
            can pre-register canonical providers here.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setEditingService(null);
                setModalOpen(true);
              }}
              className="tactile-press inline-flex items-center gap-1.5 rounded-md bg-forest px-4 py-2 text-sm font-medium text-paper hover:bg-forest-hover"
            >
              <Plus size={16} weight="regular" aria-hidden="true" />
              <span>Add a service</span>
            </button>
            <Link
              to="/data"
              className="tactile-press inline-flex items-center gap-1.5 rounded-md border border-border-strong bg-paper px-4 py-2 text-sm font-medium text-ink hover:border-ink"
            >
              <ArrowsLeftRight size={16} weight="regular" aria-hidden="true" />
              <span>Import or seed CSV</span>
            </Link>
          </div>
        </div>
      ) : filteredServices.length === 0 ? (
        <div className="rounded-lg border border-border bg-surface p-8 text-center">
          <p className="text-sm font-medium text-ink">
            No services match your filters
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs text-ink-muted">
            {query.trim()
              ? `No providers matched "${query.trim()}" with the selected filters.`
              : "No providers match the selected kind and usage filters."}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="tactile-press mt-3 rounded-md border border-border-strong bg-paper px-3.5 py-1.5 text-xs font-medium text-ink hover:border-ink"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-surface">
          <div className="hidden grid-cols-12 gap-3 border-b border-border bg-surface-muted/50 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted md:grid">
            <div className="col-span-5">Service</div>
            <div className="col-span-2">Kind</div>
            <div className="col-span-3">Dependent projects</div>
            <div className="col-span-2 text-right">Actions</div>
          </div>

          <div className="divide-y divide-border">
            {filteredServices.map((svc) => (
              <div
                key={svc.id}
                className="grid grid-cols-1 gap-3 px-4 py-3.5 hover:bg-paper/60 md:grid-cols-12 md:items-center"
              >
                <div className="min-w-0 md:col-span-5">
                  <div className="flex items-center gap-2">
                    <Link
                      to="/services/$serviceId"
                      params={{ serviceId: svc.id }}
                      className="truncate text-sm font-semibold text-ink hover:text-forest hover:underline"
                    >
                      {svc.name}
                    </Link>
                    {svc.websiteUrl ? (
                      <a
                        href={svc.websiteUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Open ${svc.name} website`}
                        title={`Open ${svc.name} website`}
                        className="shrink-0 text-ink-muted hover:text-forest"
                      >
                        <ArrowSquareOut
                          size={14}
                          weight="regular"
                          aria-hidden="true"
                        />
                      </a>
                    ) : null}
                  </div>
                  {svc.notes ? (
                    <p className="mt-0.5 truncate text-xs text-ink-muted">
                      {svc.notes}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 md:col-span-5 md:grid md:grid-cols-5 md:items-center">
                  <div className="md:col-span-2">
                    <span className="inline-flex items-center rounded-full border border-border bg-paper px-2.5 py-0.5 text-[11px] text-ink-muted">
                      {SERVICE_KIND_LABELS[svc.kind]}
                    </span>
                  </div>

                  <div className="md:col-span-3">
                    <Link
                      to="/services/$serviceId"
                      params={{ serviceId: svc.id }}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-forest hover:underline tabular-nums"
                    >
                      <span>
                        {svc.projectCount}{" "}
                        {svc.projectCount === 1 ? "project" : "projects"}
                      </span>
                      <span className="text-ink-muted">
                        ({svc.entryCount}{" "}
                        {svc.entryCount === 1 ? "layer" : "layers"})
                      </span>
                      <ArrowRight size={13} weight="regular" aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 md:col-span-2 md:justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingService(svc);
                      setModalOpen(true);
                    }}
                    aria-label={`Edit ${svc.name}`}
                    className="tactile-press inline-flex items-center gap-1 rounded-md border border-border bg-paper px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-border-strong hover:text-ink"
                  >
                    <PencilSimple size={13} weight="regular" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingService(svc)}
                    aria-label={`Delete ${svc.name}`}
                    title={
                      svc.entryCount > 0
                        ? "In use by existing stack entries"
                        : `Delete ${svc.name}`
                    }
                    className="tactile-press inline-flex items-center rounded-md border border-border bg-paper p-1.5 text-ink-muted hover:border-danger/40 hover:bg-danger-soft hover:text-danger"
                  >
                    <Trash size={14} weight="regular" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ServiceFormModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingService(null);
        }}
        service={editingService}
      />

      <DeleteServiceDialog
        service={deletingService}
        onClose={() => setDeletingService(null)}
      />
    </div>
  );
}
