import { useEffect, useMemo, useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  CalendarBlank,
  PencilSimple,
  Plus,
  Trash,
} from "@phosphor-icons/react";
import { listImportantDatesFn } from "@/lib/dates.functions";
import { DEFAULT_PAGE_SIZE, paginateItems } from "@/lib/pagination";
import {
  IMPORTANT_DATE_TYPES,
  IMPORTANT_DATE_TYPE_LABELS,
  describeDateCountdown,
  formatPlainDateLagos,
  type DateUrgency,
  type ImportantDateRecord,
  type ImportantDateType,
} from "@/lib/dates.validation";
import {
  DATE_TYPE_BADGE_MAP,
  DATE_URGENCY_BADGE_MAP,
} from "@/lib/harbor-badges";
import { DateTypeBadge } from "@/components/projects/project-badges";
import { DateFormModal } from "@/components/dates/date-form-modal";
import { DeleteDateDialog } from "@/components/dates/delete-date-dialog";
import { CustomSelect } from "@/components/ui/custom-select";
import {
  PaginationBar,
  scrollWorkspaceToTop,
} from "@/components/ui/pagination-bar";
import { SearchInput } from "@/components/ui/search-input";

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

const URGENCY_STYLES: Record<DateUrgency, string> = DATE_URGENCY_BADGE_MAP;

function DatesPage() {
  const { dates, projects, services, todayLagos } = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });

  const [typeFilter, setTypeFilter] = useState<ImportantDateType | "all">(
    "all",
  );
  const [horizonFilter, setHorizonFilter] = useState<HorizonFilter>("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(DEFAULT_PAGE_SIZE);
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

  const pagination = useMemo(
    () => paginateItems(filteredDates, page, pageSize),
    [filteredDates, page, pageSize],
  );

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
    setPage(1);
  }

  return (
    <div className="mx-auto max-w-[1180px] space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs font-medium text-ink-muted tabular-nums">
            {dates.length} {dates.length === 1 ? "date" : "dates"} tracked ·
            Today in Lagos: {formatPlainDateLagos(todayLagos)}
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Important Dates
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingItem(null);
            setModalOpen(true);
          }}
          className="btn-coral tactile-press inline-flex items-center gap-1.5 self-start rounded-[12px] px-4 py-2.5 text-sm font-semibold sm:self-auto"
        >
          <Plus size={16} weight="bold" aria-hidden="true" />
          <span>Add date</span>
        </button>
      </div>

      {/* Filters */}
      <div className="harbor-panel flex flex-col gap-3 rounded-[20px] p-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter dates by type"
          className="flex flex-wrap gap-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={typeFilter === "all"}
            onClick={() => {
              setTypeFilter("all");
              setPage(1);
            }}
            className={`tactile-press inline-flex items-center gap-1.5 rounded-[9px] px-3 py-1.5 text-xs font-semibold ${
              typeFilter === "all"
                ? "bg-[var(--navy)] text-[#FFFDF8]"
                : "text-[var(--ink-2)] hover:bg-[#F1EADB] dark:hover:bg-well"
            }`}
          >
            <span>All</span>
            <span className="tabular-nums opacity-80">{dates.length}</span>
          </button>

          {IMPORTANT_DATE_TYPES.map((t) => {
            const active = typeFilter === t;
            const typeMeta = DATE_TYPE_BADGE_MAP[t];
            return (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setTypeFilter(t);
                  setPage(1);
                }}
                className={`tactile-press inline-flex items-center gap-1.5 rounded-[9px] px-3 py-1.5 text-xs font-semibold ${
                  active
                    ? "bg-[var(--navy)] text-[#FFFDF8]"
                    : "text-[var(--ink-2)] hover:bg-[#F1EADB] dark:hover:bg-well"
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: typeMeta.dotColor }}
                  aria-hidden="true"
                />
                <span>{IMPORTANT_DATE_TYPE_LABELS[t]}</span>
                <span className="tabular-nums opacity-80">
                  {typeCounts[t]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <SearchInput
            value={query}
            onChange={(val) => {
              setQuery(val);
              setPage(1);
            }}
            placeholder="Search note, project, service..."
            ariaLabel="Search dates"
            className="sm:w-56"
          />

          <CustomSelect
            size="sm"
            ariaLabel="Filter by timeframe"
            value={horizonFilter}
            onChange={(val) => {
              setHorizonFilter(val as HorizonFilter);
              setPage(1);
            }}
            className="sm:w-40"
            options={[
              { value: "all", label: "All dates" },
              { value: "next_30", label: "Next 30 days" },
              { value: "overdue", label: "Overdue" },
            ]}
          />
        </div>
      </div>

      {/* Empty states or chronological list */}
      {dates.length === 0 ? (
        <div className="harbor-panel rounded-[20px] p-10 text-center">
          <div className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-primary-soft text-primary">
            <CalendarBlank size={20} weight="regular" aria-hidden="true" />
          </div>
          <h3 className="mt-4 font-display text-xl font-bold text-ink">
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
              className="btn-coral tactile-press inline-flex items-center gap-1.5 rounded-[12px] px-4 py-2 text-sm font-semibold"
            >
              <Plus size={16} weight="bold" aria-hidden="true" />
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
        <div className="surface-card overflow-hidden rounded-2xl">
          <div className="hidden grid-cols-12 gap-3 border-b border-border bg-well/80 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.08em] text-ink-muted md:grid">
            <div className="col-span-3">Date & Countdown</div>
            <div className="col-span-2">Type</div>
            <div className="col-span-5">Reminder & Links</div>
            <div className="col-span-2 text-right">Actions</div>
          </div>

          <div className="divide-y divide-border">
            {pagination.items.map((item) => {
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
                      <DateTypeBadge type={item.type} />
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
                      className="tactile-press inline-flex items-center gap-1 rounded-xl border border-border bg-well px-2.5 py-1.5 text-xs font-semibold text-ink-muted hover:border-primary/50 hover:text-primary"
                    >
                      <PencilSimple
                        size={13}
                        weight="bold"
                        aria-hidden="true"
                      />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingItem(item)}
                      aria-label={`Delete reminder ${item.note}`}
                      className="tactile-press inline-flex items-center rounded-xl border border-border bg-well p-1.5 text-ink-muted hover:border-danger/40 hover:bg-danger-soft hover:text-danger"
                    >
                      <Trash size={14} weight="bold" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <PaginationBar
        page={pagination.page}
        pageSize={pagination.pageSize}
        totalItems={pagination.totalItems}
        totalPages={pagination.totalPages}
        startIndex={pagination.startIndex}
        endIndex={pagination.endIndex}
        hasPrev={pagination.hasPrev}
        hasNext={pagination.hasNext}
        itemLabel="dates"
        ariaLabel="Dates pagination"
        onPageChange={(nextPage) => {
          setPage(nextPage);
          scrollWorkspaceToTop();
        }}
        onPageSizeChange={(nextSize) => {
          setPageSize(nextSize);
          setPage(1);
          scrollWorkspaceToTop();
        }}
      />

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
