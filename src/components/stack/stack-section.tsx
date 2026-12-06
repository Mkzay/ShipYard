import { useMemo, useState } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  Check,
  GitDiff,
  PencilSimple,
  Plus,
  Stack,
  Trash,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import {
  deleteStackEntryFn,
  flipStackEntryStateFn,
  updateStackEntryFn,
} from "@/lib/stack.functions";
import {
  PLAN_TIERS,
  PLAN_TIER_LABELS,
  SERVICE_KIND_LABELS,
  STACK_ENTRY_STATES,
  STACK_ENTRY_STATE_LABELS,
  STACK_LAYERS,
  STACK_LAYER_LABELS,
  buildPlannedVsActualDiff,
  getStackLayerDisplayLabel,
  inferServiceKindFromLayer,
  type LayerDiffStatus,
  type PlanTier,
  type ServiceOption,
  type StackEntryRecord,
  type StackEntryState,
  type StackLayer,
} from "@/lib/stack.validation";
import type { ProjectRecord } from "@/lib/projects.validation";
import { inspectFieldsForSecrets } from "@/lib/secret-guard";
import {
  QuickAddStackBar,
  type StackPrefillRequest,
} from "@/components/stack/quick-add-stack-bar";
import { ServiceCombobox } from "@/components/stack/service-combobox";

type StackViewTab = "all" | "actual" | "planned" | "diff";

interface StackSectionProps {
  project: ProjectRecord;
  entries: StackEntryRecord[];
  services: ServiceOption[];
}

const DIFF_STATUS_STYLES: Record<
  LayerDiffStatus,
  { label: string; className: string }
> = {
  matched: {
    label: "Matched plan",
    className: "border-forest/25 bg-forest-soft text-forest",
  },
  drifted: {
    label: "Drifted",
    className: "border-warning/35 bg-warning-soft text-warning",
  },
  planned_only: {
    label: "Planned only",
    className: "border-border-strong bg-surface-muted text-ink-muted",
  },
  unplanned: {
    label: "Added in build",
    className: "border-border-strong bg-paper text-ink",
  },
};

export function StackSection({
  project,
  entries,
  services,
}: StackSectionProps) {
  const router = useRouter();
  const flipState = useServerFn(flipStackEntryStateFn);
  const updateEntry = useServerFn(updateStackEntryFn);
  const deleteEntry = useServerFn(deleteStackEntryFn);

  const [activeTab, setActiveTab] = useState<StackViewTab>("all");
  const [prefillRequest, setPrefillRequest] =
    useState<StackPrefillRequest | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLayer, setEditLayer] = useState<StackLayer>("database");
  const [editCustomLabel, setEditCustomLabel] = useState("");
  const [editServiceName, setEditServiceName] = useState("");
  const [editServiceId, setEditServiceId] = useState<string | undefined>(
    undefined,
  );
  const [editPlan, setEditPlan] = useState<PlanTier>("unknown");
  const [editState, setEditState] = useState<StackEntryState>("actual");
  const [editNotes, setEditNotes] = useState("");
  const [editError, setEditError] = useState<string | null>(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyEntryId, setBusyEntryId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const actualCount = useMemo(
    () => entries.filter((e) => e.state === "actual").length,
    [entries],
  );
  const plannedCount = useMemo(
    () => entries.filter((e) => e.state === "planned").length,
    [entries],
  );

  const visibleEntries = useMemo(() => {
    const layerOrder = new Map<StackLayer, number>(
      STACK_LAYERS.map((l, idx) => [l, idx]),
    );
    const filtered =
      activeTab === "actual"
        ? entries.filter((e) => e.state === "actual")
        : activeTab === "planned"
          ? entries.filter((e) => e.state === "planned")
          : entries;

    return [...filtered].sort((a, b) => {
      const orderA = layerOrder.get(a.layer) ?? 999;
      const orderB = layerOrder.get(b.layer) ?? 999;
      if (orderA !== orderB) return orderA - orderB;
      return a.createdAt.localeCompare(b.createdAt);
    });
  }, [entries, activeTab]);

  const diff = useMemo(() => buildPlannedVsActualDiff(entries), [entries]);

  function startEditing(entry: StackEntryRecord) {
    setEditingId(entry.id);
    setEditLayer(entry.layer);
    setEditCustomLabel(entry.customLayerLabel ?? "");
    setEditServiceName(entry.serviceName);
    setEditServiceId(entry.serviceId);
    setEditPlan(entry.plan);
    setEditState(entry.state);
    setEditNotes(entry.notes);
    setEditError(null);
    setConfirmDeleteId(null);
  }

  async function saveEdit(entryId: string) {
    setEditError(null);
    setBusyEntryId(entryId);
    try {
      const res = await updateEntry({
        data: {
          id: entryId,
          input: {
            projectId: project.id,
            layer: editLayer,
            customLayerLabel: editCustomLabel,
            serviceName: editServiceName,
            serviceId: editServiceId,
            serviceKind: inferServiceKindFromLayer(editLayer),
            plan: editPlan,
            state: editState,
            notes: editNotes,
          },
        },
      });
      if (!res.ok) {
        setEditError(res.error);
        setBusyEntryId(null);
        return;
      }
      await router.invalidate({ sync: true });
      setEditingId(null);
      setBusyEntryId(null);
    } catch {
      setEditError("Could not update stack entry.");
      setBusyEntryId(null);
    }
  }

  async function handleFlipState(entry: StackEntryRecord, next: StackEntryState) {
    setActionError(null);
    setBusyEntryId(entry.id);
    try {
      const res = await flipState({ data: { id: entry.id, state: next } });
      if (!res.ok) {
        setActionError(res.error);
        setBusyEntryId(null);
        return;
      }
      await router.invalidate({ sync: true });
      setBusyEntryId(null);
    } catch {
      setActionError("Could not update stack entry state.");
      setBusyEntryId(null);
    }
  }

  async function handleDelete(entryId: string) {
    setActionError(null);
    setBusyEntryId(entryId);
    try {
      const res = await deleteEntry({ data: { id: entryId } });
      if (!res.ok) {
        setActionError(res.error);
        setBusyEntryId(null);
        return;
      }
      await router.invalidate({ sync: true });
      setConfirmDeleteId(null);
      setBusyEntryId(null);
    } catch {
      setActionError("Could not delete stack entry.");
      setBusyEntryId(null);
    }
  }

  const defaultAddState: StackEntryState =
    project.status === "idea" ? "planned" : "actual";

  return (
    <section className="rounded-lg border border-border bg-surface p-6 space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Stack
              size={18}
              weight="regular"
              className="text-forest"
              aria-hidden="true"
            />
            <h3 className="font-serif text-xl font-medium tracking-tight text-ink">
              Tech stack
            </h3>
          </div>
          <p className="mt-1 text-xs text-ink-muted">
            Log each layer in seconds. Existing services autocomplete to keep
            cross-project dependencies unified.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Stack view mode"
          className="flex flex-wrap gap-1.5"
        >
          {(
            [
              { id: "all", label: "All", count: entries.length },
              { id: "actual", label: "Actual", count: actualCount },
              { id: "planned", label: "Planned", count: plannedCount },
              { id: "diff", label: "Planned vs Actual", count: diff.rows.length },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`tactile-press inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium ${
                  active
                    ? "border-forest bg-forest text-paper"
                    : "border-border bg-paper text-ink-muted hover:border-border-strong hover:text-ink"
                }`}
              >
                {tab.id === "diff" ? (
                  <GitDiff size={13} weight="regular" aria-hidden="true" />
                ) : null}
                <span>{tab.label}</span>
                <span className="tabular-nums opacity-80">{tab.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <QuickAddStackBar
        projectId={project.id}
        defaultState={defaultAddState}
        entries={entries}
        services={services}
        prefillRequest={prefillRequest}
      />

      {actionError ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-danger"
        >
          <WarningCircle
            size={15}
            weight="regular"
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <span>{actionError}</span>
        </div>
      ) : null}

      {entries.length === 0 ? (
        <div className="rounded-md border border-dashed border-border-strong bg-paper/40 py-10 text-center">
          <p className="text-sm font-medium text-ink">
            No stack layers logged yet
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs text-ink-muted">
            Use the quick-add bar above. Each layer you save advances
            automatically so you can log a full stack in under a minute.
          </p>
        </div>
      ) : activeTab === "diff" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="rounded-full border border-forest/25 bg-forest-soft px-2.5 py-0.5 font-medium text-forest tabular-nums">
              {diff.counts.matched} matched
            </span>
            <span className="rounded-full border border-warning/35 bg-warning-soft px-2.5 py-0.5 font-medium text-warning tabular-nums">
              {diff.counts.drifted} drifted
            </span>
            <span className="rounded-full border border-border-strong bg-surface-muted px-2.5 py-0.5 font-medium text-ink-muted tabular-nums">
              {diff.counts.plannedOnly} planned only
            </span>
            <span className="rounded-full border border-border-strong bg-paper px-2.5 py-0.5 font-medium text-ink tabular-nums">
              {diff.counts.unplanned} added in build
            </span>
          </div>

          <div className="divide-y divide-border overflow-hidden rounded-md border border-border">
            <div className="hidden grid-cols-12 gap-3 bg-surface-muted/50 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted md:grid">
              <div className="col-span-3">Layer</div>
              <div className="col-span-3">Planned</div>
              <div className="col-span-3">Actual</div>
              <div className="col-span-3 text-right">Status</div>
            </div>

            {diff.rows.map((row) => {
              const badge = DIFF_STATUS_STYLES[row.status];
              return (
                <div
                  key={row.key}
                  className="grid grid-cols-1 gap-3 px-4 py-3 md:grid-cols-12 md:items-center"
                >
                  <div className="md:col-span-3">
                    <p className="text-xs font-semibold text-ink">
                      {row.layerLabel}
                    </p>
                  </div>

                  <div className="md:col-span-3">
                    {row.planned.length === 0 ? (
                      <span className="text-xs text-ink-muted">None</span>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {row.planned.map((item) => (
                          <span
                            key={item.id}
                            className="inline-flex items-center gap-1 rounded-md border border-border bg-paper px-2 py-0.5 text-xs text-ink"
                          >
                            <span className="font-medium">
                              {item.serviceName}
                            </span>
                            <span className="text-[10px] text-ink-muted">
                              ({PLAN_TIER_LABELS[item.plan]})
                            </span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="md:col-span-3">
                    {row.actual.length === 0 ? (
                      <span className="text-xs text-ink-muted">Not shipped</span>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {row.actual.map((item) => (
                          <span
                            key={item.id}
                            className="inline-flex items-center gap-1 rounded-md border border-forest/25 bg-forest-soft/60 px-2 py-0.5 text-xs text-ink"
                          >
                            <span className="font-medium">
                              {item.serviceName}
                            </span>
                            <span className="text-[10px] text-ink-muted">
                              ({PLAN_TIER_LABELS[item.plan]})
                            </span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 md:col-span-3 md:justify-end">
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                    {row.status === "planned_only" && row.planned[0] ? (
                      <>
                        <button
                          type="button"
                          disabled={busyEntryId === row.planned[0].id}
                          onClick={() =>
                            handleFlipState(row.planned[0]!, "actual")
                          }
                          className="tactile-press inline-flex items-center gap-1 rounded-md border border-border bg-paper px-2 py-0.5 text-[11px] font-medium text-forest hover:border-forest"
                        >
                          <Check size={12} weight="regular" aria-hidden="true" />
                          <span>Mark actual</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPrefillRequest({
                              key: Date.now(),
                              layer: row.layer,
                              customLayerLabel: row.customLayerLabel,
                              state: "actual",
                            });
                          }}
                          className="tactile-press inline-flex items-center gap-1 rounded-md border border-border bg-paper px-2 py-0.5 text-[11px] font-medium text-ink-muted hover:border-border-strong hover:text-ink"
                        >
                          <Plus size={12} weight="regular" aria-hidden="true" />
                          <span>Log drift</span>
                        </button>
                      </>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : visibleEntries.length === 0 ? (
        <div className="rounded-md border border-border bg-paper/40 py-8 text-center text-xs text-ink-muted">
          No {activeTab} entries logged yet.
        </div>
      ) : (
        <div className="divide-y divide-border overflow-hidden rounded-md border border-border">
          {visibleEntries.map((entry) => {
            const isEditing = editingId === entry.id;
            const isConfirmingDelete = confirmDeleteId === entry.id;
            const isBusy = busyEntryId === entry.id;

            if (isEditing) {
              const editSecretCheck = inspectFieldsForSecrets({
                serviceName: editServiceName,
                customLayerLabel: editCustomLabel,
                notes: editNotes,
              });
              const editBlocked = editSecretCheck.blocked;
              return (
                <div key={entry.id} className="bg-paper/80 p-4 space-y-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
                    <div className="lg:col-span-3">
                      <select
                        value={editLayer}
                        onChange={(e) =>
                          setEditLayer(e.target.value as StackLayer)
                        }
                        aria-label="Edit layer"
                        className="w-full rounded-md border border-border-strong bg-surface px-3 py-1.5 text-sm text-ink focus:border-forest focus:outline-none"
                      >
                        {STACK_LAYERS.map((l) => (
                          <option key={l} value={l}>
                            {STACK_LAYER_LABELS[l]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="lg:col-span-4">
                      <ServiceCombobox
                        services={services}
                        value={editServiceName}
                        serviceId={editServiceId}
                        inferredKind={inferServiceKindFromLayer(editLayer)}
                        onChange={(next) => {
                          setEditServiceName(next.serviceName);
                          setEditServiceId(next.serviceId);
                        }}
                        hasError={
                          editBlocked &&
                          editSecretCheck.field === "serviceName"
                        }
                        compact
                      />
                    </div>

                    <div className="lg:col-span-2">
                      <select
                        value={editPlan}
                        onChange={(e) =>
                          setEditPlan(e.target.value as PlanTier)
                        }
                        aria-label="Edit plan"
                        className="w-full rounded-md border border-border-strong bg-surface px-2.5 py-1.5 text-sm text-ink focus:border-forest focus:outline-none"
                      >
                        {PLAN_TIERS.map((tier) => (
                          <option key={tier} value={tier}>
                            {PLAN_TIER_LABELS[tier]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="lg:col-span-3">
                      <select
                        value={editState}
                        onChange={(e) =>
                          setEditState(e.target.value as StackEntryState)
                        }
                        aria-label="Edit state"
                        className="w-full rounded-md border border-border-strong bg-surface px-2.5 py-1.5 text-sm text-ink focus:border-forest focus:outline-none"
                      >
                        {STACK_ENTRY_STATES.map((st) => (
                          <option key={st} value={st}>
                            {STACK_ENTRY_STATE_LABELS[st]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                    {editLayer === "other" ? (
                      <div className="sm:col-span-4">
                        <input
                          type="text"
                          value={editCustomLabel}
                          onChange={(e) => setEditCustomLabel(e.target.value)}
                          placeholder="Custom layer name"
                          aria-label="Custom layer name"
                          className={`w-full rounded-md border bg-surface px-3 py-1.5 text-xs text-ink focus:outline-none ${
                            editBlocked &&
                            editSecretCheck.field === "customLayerLabel"
                              ? "border-danger"
                              : "border-border-strong focus:border-forest"
                          }`}
                        />
                      </div>
                    ) : null}
                    <div
                      className={
                        editLayer === "other"
                          ? "sm:col-span-8"
                          : "sm:col-span-12"
                      }
                    >
                      <input
                        type="text"
                        value={editNotes}
                        onChange={(e) => setEditNotes(e.target.value)}
                        placeholder="Notes (no secrets)"
                        aria-label="Notes"
                        className={`w-full rounded-md border bg-surface px-3 py-1.5 text-xs text-ink focus:outline-none ${
                          editBlocked && editSecretCheck.field === "notes"
                            ? "border-danger"
                            : "border-border-strong focus:border-forest"
                        }`}
                      />
                    </div>
                  </div>

                  {editBlocked || editError ? (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-md border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-danger"
                    >
                      <WarningCircle
                        size={15}
                        weight="regular"
                        className="mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        {editBlocked ? editSecretCheck.reason : editError}
                      </span>
                    </div>
                  ) : null}

                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setEditingId(null)}
                      className="tactile-press inline-flex items-center gap-1 rounded-md border border-border-strong bg-surface px-3 py-1 text-xs font-medium text-ink"
                    >
                      <X size={13} weight="regular" aria-hidden="true" />
                      <span>Cancel</span>
                    </button>
                    <button
                      type="button"
                      disabled={isBusy || editBlocked}
                      onClick={() => saveEdit(entry.id)}
                      className="tactile-press inline-flex items-center gap-1 rounded-md bg-forest px-3 py-1 text-xs font-medium text-paper hover:bg-forest-hover disabled:opacity-60"
                    >
                      <Check size={13} weight="regular" aria-hidden="true" />
                      <span>{isBusy ? "Saving..." : "Save"}</span>
                    </button>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={entry.id}
                className="grid grid-cols-1 gap-2 px-4 py-3 hover:bg-paper/50 md:grid-cols-12 md:items-center"
              >
                <div className="md:col-span-3">
                  <p className="text-xs font-medium text-ink-muted">
                    {getStackLayerDisplayLabel(
                      entry.layer,
                      entry.customLayerLabel,
                    )}
                  </p>
                </div>

                <div className="min-w-0 md:col-span-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to="/services/$serviceId"
                      params={{ serviceId: entry.serviceId }}
                      className="text-sm font-semibold text-ink hover:text-forest hover:underline"
                    >
                      {entry.serviceName}
                    </Link>
                    <span className="rounded-full border border-border bg-paper px-2 py-0.5 text-[10px] text-ink-muted">
                      {SERVICE_KIND_LABELS[entry.serviceKind]}
                    </span>
                  </div>
                  {entry.notes ? (
                    <p className="mt-0.5 truncate text-xs text-ink-muted">
                      {entry.notes}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center gap-1.5 md:col-span-2">
                  <span className="rounded-full border border-border bg-paper px-2 py-0.5 text-[11px] text-ink-muted">
                    {PLAN_TIER_LABELS[entry.plan]}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                      entry.state === "actual"
                        ? "border-forest/25 bg-forest-soft text-forest"
                        : "border-warning/35 bg-warning-soft text-warning"
                    }`}
                  >
                    {STACK_ENTRY_STATE_LABELS[entry.state]}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 md:col-span-3 md:justify-end">
                  {entry.state === "planned" && !isConfirmingDelete ? (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleFlipState(entry, "actual")}
                      title="Mark this planned entry as actual"
                      className="tactile-press inline-flex items-center gap-1 rounded-md border border-forest/30 bg-forest-soft px-2 py-1 text-[11px] font-medium text-forest hover:border-forest"
                    >
                      <Check size={12} weight="regular" aria-hidden="true" />
                      <span>Confirm actual</span>
                    </button>
                  ) : null}

                  {isConfirmingDelete ? (
                    <>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDelete(entry.id)}
                        className="tactile-press rounded-md bg-danger px-2.5 py-1 text-[11px] font-medium text-paper"
                      >
                        {isBusy ? "Removing..." : "Confirm"}
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setConfirmDeleteId(null)}
                        className="tactile-press rounded-md border border-border bg-paper px-2 py-1 text-[11px] text-ink-muted"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => startEditing(entry)}
                        aria-label={`Edit ${entry.serviceName}`}
                        className="tactile-press rounded-md border border-border bg-paper p-1.5 text-ink-muted hover:border-border-strong hover:text-ink"
                      >
                        <PencilSimple
                          size={13}
                          weight="regular"
                          aria-hidden="true"
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(entry.id)}
                        aria-label={`Remove ${entry.serviceName}`}
                        className="tactile-press rounded-md border border-border bg-paper p-1.5 text-ink-muted hover:border-danger/40 hover:bg-danger-soft hover:text-danger"
                      >
                        <Trash size={13} weight="regular" aria-hidden="true" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
