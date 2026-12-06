import { useEffect, useMemo, useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  CalendarBlank,
  MagnifyingGlass,
  PencilSimple,
  Plus,
  Trash,
} from "@phosphor-icons/react";
import { listImportantDatesFn } from "@/lib/dates.functions";
import {
  IMPORTANT_DATE_TYPES,
  IMPORTANT_DATE_TYPE_LABELS,
  describeDateCountdown,
  formatPlainDateLagos,
  type DateUrgency,
  type ImportantDateRecord,
  type ImportantDateType,
} from "@/lib/dates.validation";
import { DateFormModal } from "@/components/dates/date-form-modal";
import { DeleteDateDialog } from "@/components/dates/delete-date-dialog";

interface DatesSearch {
  new?: boolean;
}

export const Route = createFileRoute("/_app/dates")({
  validateSearch: (search: Record<string, unknown>): DatesSearch => {
    const openNew = search.new === true || search.new === "true";
    return { new: openNew ? true : undefined };
  },
  loader: () => listImportantDatesFn(),
  component: DatesPage,
});

type HorizonFilter = "all" | "overdue" | "next_30";

const URGENCY_STYLES: Record<DateUrgency, string> = {
  overdue: "border-danger/35 bg-danger-soft text-danger",
  today: "border-warning/40 bg-warning-soft text-warning",
  soon: "border-warning/30 bg-warning-soft/70 text-warning",
  upcoming: "border-border bg-paper text-ink-muted",
};

function DatesPage() {
  const { dates, projects, services, todayLagos } = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });

  const [typeFilter, setTypeFilter] = useState<ImportantDateType | "all">(
    "all",
  );
  const [horizonFilter, setHorizonFilter] = useState<HorizonFilter>("all");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(Boolean(search.new));
  const [editingItem, setEditingItem] = useState<ImportantDateRecord | null>(
    null,
  );
  const [deletingItem, setDeletingItem] = useState<ImportantDateRecord | null>(
    null,
  );

  useEffect(() => {
    if (search.new) {
      setEditingItem(null);
      setModalOpen(true);
    }
  }, [search.new]);

  const typeCounts = useMemo(() => {
    const counts: Record<ImportantDateType, number> = {
      domain_expiry: 0,
      plan_review: 0,
      other: 0,
    };
    for (const item of dates) {
      counts[item.type] += 1;
    }
    return counts;
  }, [dates]);

  const filteredDates = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return dates.filter((item) => {
      if (typeFilter !== "all" && item.type !== typeFilter) return false;
      const countdown = describeDateCountdown(item.date, todayLagos);
      if (horizonFilter === "overdue" && countdown.daysDiff >= 0) return false;
      if (
        horizonFilter === "next_30" &&
        (countdown.daysDiff < 0 || countdown.daysDiff > 30)
      ) {
        return false;
      }
      if (!needle) return true;
      return (
        item.note.toLowerCase().includes(needle) ||
        item.date.includes(needle) ||
        (item.projectName?.toLowerCase().includes(needle) ?? false) ||
        (item.serviceName?.toLowerCase().includes(needle) ?? false)
      );
    });
  }, [dates, typeFilter, horizonFilter, query, todayLagos]);

  function closeModal() {
    setModalOpen(false);
    setEditingItem(null);
    if (search.new) {
      void navigate({
        search: () => ({ new: undefined }),
        replace: true,
      });
    }
  }

  function resetFilters() {
    setTypeFilter("all");
    setHorizonFilter("all");
    setQuery("");
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-ink-muted tabular-nums">
            {dates.length} {dates.length === 1 ? "date" : "dates"} tracked ·
            Today in Lagos: {formatPlainDateLagos(todayLagos)}
          </p>
          <h2 className="mt-1 font-serif text-2xl font-medium tracking-tight text-ink sm:text-3xl">
            Important Dates
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingItem(null);
            setModalOpen(true);
          }}
          className="tactile-press inline-flex items-center gap-1.5 self-start rounded-md bg-forest px-4 py-2 text-sm font-medium text-paper hover:bg-forest-hover sm:self-auto"
        >
          <Plus size={16} weight="regular" aria-hidden="true" />
          <span>Add date</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter dates by type"
          className="flex flex-wrap gap-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={typeFilter === "all"}
            onClick={() => setTypeFilter("all")}
            className={`tactile-press inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium ${
              typeFilter === "all"
                ? "border-forest bg-forest text-paper"
                : "border-border bg-paper text-ink-muted hover:border-border-strong hover:text-ink"
            }`}
          >
            <span>All</span>
            <span className="tabular-nums opacity-80">{dates.length}</span>
          </button>

          {IMPORTANT_DATE_TYPES.map((t) => {
            const active = typeFilter === t;
            return (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTypeFilter(t)}
                className={`tactile-press inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium ${
                  active
                    ? "border-forest bg-forest text-paper"
                    : "border-border bg-paper text-ink-muted hover:border-border-strong hover:text-ink"
                }`}
              >
                <span>{IMPORTANT_DATE_TYPE_LABELS[t]}</span>
                <span className="tabular-nums opacity-80">
                  {typeCounts[t]}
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
              placeholder="Search note, project, service..."
              aria-label="Search dates"
              className="w-full rounded-md border border-border-strong bg-paper py-1.5 pl-8 pr-3 text-xs text-ink placeholder:text-ink-muted/70 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20 sm:w-56"
            />
          </div>

          <select
            value={horizonFilter}
            onChange={(e) => setHorizonFilter(e.target.value as HorizonFilter)}
            aria-label="Filter by timeframe"
            className="rounded-md border border-border-strong bg-paper px-2.5 py-1.5 text-xs text-ink focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20"
          >
            <option value="all">All dates</option>
            <option value="next_30">Next 30 days</option>
            <option value="overdue">Overdue</option>
          </select>
        </div>
      </div>

      {/* Empty states or chronological list */}
      {dates.length === 0 ? (
        <div className="rounded-lg border border-border bg-surface p-10 text-center">
          <div className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-md bg-forest-soft text-forest">
            <CalendarBlank size={20} weight="regular" aria-hidden="true" />
          </div>
          <h3 className="mt-4 font-serif text-xl font-medium text-ink">
            No important dates logged yet
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-muted">
            Log domain expiry dates and free-tier plan review reminders so
            nothing catches you off guard.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setEditingItem(null);
                setModalOpen(true);
              }}
              className="tactile-press inline-flex items-center gap-1.5 rounded-md bg-forest px-4 py-2 text-sm font-medium text-paper hover:bg-forest-hover"
            >
              <Plus size={16} weight="regular" aria-hidden="true" />
              <span>Add your first date</span>
            </button>
          </div>
        </div>
      ) : filteredDates.length === 0 ? (
        <div className="rounded-lg border border-border bg-surface p-8 text-center">
          <p className="text-sm font-medium text-ink">
            No dates match your current filters
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs text-ink-muted">
            {query.trim()
              ? `No reminders matched "${query.trim()}" with the selected filters.`
              : "No reminders match the selected type and timeframe."}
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
            <div className="col-span-3">Date & Countdown</div>
            <div className="col-span-2">Type</div>
            <div className="col-span-5">Reminder & Links</div>
            <div className="col-span-2 text-right">Actions</div>
          </div>

          <div className="divide-y divide-border">
            {filteredDates.map((item) => {
              const countdown = describeDateCountdown(item.date, todayLagos);
              return (
                <div
                  key={item.id}
                  className="grid grid-cols-1 gap-3 px-4 py-3.5 hover:bg-paper/60 md:grid-cols-12 md:items-center"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 md:col-span-5 md:grid md:grid-cols-5 md:items-center">
                    <div className="md:col-span-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-ink tabular-nums">
                          {formatPlainDateLagos(item.date)}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-medium tabular-nums ${
                            URGENCY_STYLES[countdown.urgency]
                          }`}
                        >
                          {countdown.label}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-ink-muted tabular-nums">
                        {item.date}
                      </p>
                    </div>

                    <div className="md:col-span-2">
                      <span className="inline-flex items-center rounded-full border border-border bg-paper px-2.5 py-0.5 text-[11px] text-ink-muted">
                        {IMPORTANT_DATE_TYPE_LABELS[item.type]}
                      </span>
                    </div>
                  </div>

                  <div className="min-w-0 md:col-span-5">
                    <p className="text-sm font-medium text-ink break-words">
                      {item.note}
                    </p>
                    {item.projectId || item.serviceId ? (
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                        {item.projectId && item.projectName ? (
                          <Link
                            to="/projects/$projectId"
                            params={{ projectId: item.projectId }}
                            className="font-medium text-forest hover:underline"
                          >
                            Project: {item.projectName}
                          </Link>
                        ) : null}
                        {item.serviceId && item.serviceName ? (
                          <Link
                            to="/services/$serviceId"
                            params={{ serviceId: item.serviceId }}
                            className="font-medium text-ink-muted hover:text-forest hover:underline"
                          >
                            Service: {item.serviceName}
                          </Link>
                        ) : null}
                      </div>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-1.5 md:col-span-2 md:justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingItem(item);
                        setModalOpen(true);
                      }}
                      aria-label={`Edit reminder ${item.note}`}
                      className="tactile-press inline-flex items-center gap-1 rounded-md border border-border bg-paper px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:border-border-strong hover:text-ink"
                    >
                      <PencilSimple
                        size={13}
                        weight="regular"
                        aria-hidden="true"
                      />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingItem(item)}
                      aria-label={`Delete reminder ${item.note}`}
                      className="tactile-press inline-flex items-center rounded-md border border-border bg-paper p-1.5 text-ink-muted hover:border-danger/40 hover:bg-danger-soft hover:text-danger"
                    >
                      <Trash size={14} weight="regular" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <DateFormModal
        open={modalOpen}
        onClose={closeModal}
        item={editingItem}
        todayLagos={todayLagos}
        projects={projects}
        services={services}
      />

      <DeleteDateDialog
        item={deletingItem}
        onClose={() => setDeletingItem(null)}
      />
    </div>
  );
}
