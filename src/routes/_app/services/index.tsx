import { useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowSquareOut,
  ArrowsLeftRight,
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
import { SERVICE_KIND_BADGE_MAP } from "@/lib/harbor-badges";
import { ServiceKindBadge } from "@/components/projects/project-badges";
import { ServiceFormModal } from "@/components/services/service-form-modal";
import { DeleteServiceDialog } from "@/components/services/delete-service-dialog";
import { CustomSelect } from "@/components/ui/custom-select";
import { SearchInput } from "@/components/ui/search-input";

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
    <div className="mx-auto max-w-[1180px] space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs font-medium text-ink-muted tabular-nums">
            {services.length} canonical{" "}
            {services.length === 1 ? "service" : "services"}
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Services &amp; Dependencies
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingService(null);
            setModalOpen(true);
          }}
          className="btn-coral tactile-press inline-flex items-center gap-1.5 self-start rounded-[12px] px-4 py-2.5 text-sm font-semibold sm:self-auto"
        >
          <Plus size={16} weight="bold" aria-hidden="true" />
          <span>New service</span>
        </button>
      </div>

      {/* Filters & search */}
      <div className="harbor-panel flex flex-col gap-3 rounded-[20px] p-3.5 lg:flex-row lg:items-center lg:justify-between">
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
            className={`tactile-press inline-flex items-center gap-1.5 rounded-[9px] px-3 py-1.5 text-xs font-semibold ${
              kindFilter === "all"
                ? "bg-[var(--navy)] text-[#FFFDF8]"
                : "text-[var(--ink-2)] hover:bg-[#F1EADB] dark:hover:bg-well"
            }`}
          >
            <span>All</span>
            <span className="tabular-nums opacity-80">{services.length}</span>
          </button>

          {activeKinds.map((kind) => {
            const active = kindFilter === kind;
            const kindMeta = SERVICE_KIND_BADGE_MAP[kind];
            return (
              <button
                key={kind}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setKindFilter(kind)}
                className={`tactile-press inline-flex items-center gap-1.5 rounded-[9px] px-3 py-1.5 text-xs font-semibold ${
                  active
                    ? "bg-[var(--navy)] text-[#FFFDF8]"
                    : "text-[var(--ink-2)] hover:bg-[#F1EADB] dark:hover:bg-well"
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: kindMeta.dotColor }}
                  aria-hidden="true"
                />
                <span>{SERVICE_KIND_LABELS[kind]}</span>
                <span className="tabular-nums opacity-80">
                  {kindCounts.get(kind) ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search Neon, Paystack, Render..."
            ariaLabel="Search services"
            className="sm:w-56"
          />

          <CustomSelect
            size="sm"
            ariaLabel="Filter by usage"
            value={usageFilter}
            onChange={(val) => setUsageFilter(val as UsageFilter)}
            className="sm:w-44"
            options={[
              { value: "all", label: "All usage" },
              { value: "in_use", label: "In use" },
              { value: "unused", label: "Unused (0 projects)" },
            ]}
          />
        </div>
      </div>

      {/* Empty states or services table */}
      {services.length === 0 ? (
        <div className="harbor-panel rounded-[20px] p-10 text-center">
          <div className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-primary-soft text-primary">
            <Stack size={20} weight="regular" aria-hidden="true" />
          </div>
          <h3 className="mt-4 font-display text-xl font-bold text-ink">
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
              className="btn-coral tactile-press inline-flex items-center gap-1.5 rounded-[12px] px-4 py-2 text-sm font-semibold"
            >
              <Plus size={16} weight="bold" aria-hidden="true" />
              <span>Add a service</span>
            </button>
            <Link
              to="/settings"
              search={{ tab: "data" }}
              className="tactile-press inline-flex items-center gap-1.5 rounded-xl border border-border-strong bg-well px-4 py-2 text-sm font-semibold text-ink hover:border-primary/60"
            >
              <ArrowsLeftRight size={16} weight="bold" aria-hidden="true" />
              <span>Import from CSV</span>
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
        <div className="surface-card overflow-hidden rounded-2xl">
          <div className="hidden grid-cols-12 gap-3 border-b border-border bg-well/80 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.08em] text-ink-muted md:grid">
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
                    <ServiceKindBadge kind={svc.kind} />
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
                    className="tactile-press inline-flex items-center gap-1 rounded-xl border border-border bg-well px-2.5 py-1.5 text-xs font-semibold text-ink-muted hover:border-primary/50 hover:text-primary"
                  >
                    <PencilSimple size={13} weight="bold" aria-hidden="true" />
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
                    className="tactile-press inline-flex items-center rounded-xl border border-border bg-well p-1.5 text-ink-muted hover:border-danger/40 hover:bg-danger-soft hover:text-danger"
                  >
                    <Trash size={14} weight="bold" aria-hidden="true" />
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
