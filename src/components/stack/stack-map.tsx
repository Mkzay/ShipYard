import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Copy, Plus, WarningCircle, X } from "@phosphor-icons/react";
import {
  copyProjectStackFn,
  type CopySourceProject,
} from "@/lib/stack.functions";
import {
  PLAN_TIER_LABELS,
  STACK_ENTRY_STATE_LABELS,
  getStackLayerDisplayLabel,
  type StackEntryRecord,
  type StackLayer,
} from "@/lib/stack.validation";
import { getHarborLayerColor } from "@/lib/harbor-layers";
import { ServiceKindBadge } from "@/components/projects/project-badges";
import { PortalOverlay } from "@/components/ui/portal-overlay";
import {
  GhostShipHullIllustration,
  LayerFlagIcon,
  LayeredShipHullIllustration,
  OceanWaveStrip,
} from "@/components/harbor/harbor-illustrations";

interface StackMapProps {
  projectId: string;
  projectName: string;
  entries: StackEntryRecord[];
  serviceUsageCounts: Record<string, number>;
  copySourceProjects: CopySourceProject[];
  onAddFirstLayer: () => void;
  onEditEntry: (entry: StackEntryRecord) => void;
}

const COLUMN_LAYERS: StackLayer[][] = [
  ["domain_dns"],
  ["frontend_host", "frontend_framework"],
  ["backend_host", "uptime_monitor"],
  [
    "database",
    "auth",
    "ai_provider",
    "email",
    "payments",
    "error_tracking",
    "analytics",
    "other",
  ],
];

interface ConnectorSegment {
  key: string;
  d: string;
}

export function StackMap({
  projectId,
  projectName,
  entries,
  serviceUsageCounts,
  copySourceProjects,
  onAddFirstLayer,
  onEditEntry,
}: StackMapProps) {
  const router = useRouter();
  const copyStack = useServerFn(copyProjectStackFn);

  const [selectedId, setSelectedId] = useState<string | null>(
    entries[0]?.id ?? null,
  );
  const [copyModalOpen, setCopyModalOpen] = useState(false);
  const [copyingId, setCopyingId] = useState<string | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [connectors, setConnectors] = useState<ConnectorSegment[]>([]);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (entries.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!selectedId || !entries.some((e) => e.id === selectedId)) {
      setSelectedId(entries[0]!.id);
    }
  }, [entries, selectedId]);

  const populatedColumns = useMemo(() => {
    const cols: StackEntryRecord[][] = COLUMN_LAYERS.map((layerList) =>
      entries
        .filter((e) => layerList.includes(e.layer))
        .sort((a, b) => {
          const idxA = layerList.indexOf(a.layer);
          const idxB = layerList.indexOf(b.layer);
          return idxA - idxB;
        }),
    ).filter((col) => col.length > 0);
    return cols;
  }, [entries]);

  const orderedEntries = useMemo(
    () => populatedColumns.flat(),
    [populatedColumns],
  );

  const selectedEntry = useMemo(
    () =>
      orderedEntries.find((e) => e.id === selectedId) ??
      orderedEntries[0] ??
      null,
    [orderedEntries, selectedId],
  );

  // Measure actual button centers in the desktop flow grid to draw clean dashed bezier lines
  useLayoutEffect(() => {
    function recomputeLines() {
      const container = canvasRef.current;
      if (!container || populatedColumns.length <= 1) {
        setConnectors([]);
        return;
      }

      const rect = container.getBoundingClientRect();
      setCanvasSize({ width: rect.width, height: rect.height });

      const next: ConnectorSegment[] = [];
      for (let c = 0; c < populatedColumns.length - 1; c += 1) {
        const leftCol = populatedColumns[c]!;
        const rightCol = populatedColumns[c + 1]!;
        const anchorLeft = leftCol[0]!;
        const leftEl = nodeRefs.current.get(anchorLeft.id);
        if (!leftEl) continue;

        const lRect = leftEl.getBoundingClientRect();
        const x1 = lRect.right - rect.left;
        const y1 = lRect.top + lRect.height / 2 - rect.top;

        for (const rightEntry of rightCol) {
          const rightEl = nodeRefs.current.get(rightEntry.id);
          if (!rightEl) continue;
          const rRect = rightEl.getBoundingClientRect();
          const x2 = rRect.left - rect.left;
          const y2 = rRect.top + rRect.height / 2 - rect.top;
          const midX = (x1 + x2) / 2;
          next.push({
            key: `${anchorLeft.id}-${rightEntry.id}`,
            d: `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`,
          });
        }
      }
      setConnectors(next);
    }

    recomputeLines();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => recomputeLines());
    if (canvasRef.current) ro.observe(canvasRef.current);
    return () => ro.disconnect();
  }, [populatedColumns]);

  function handleNodeKeyDown(
    e: KeyboardEvent<HTMLButtonElement>,
    entryId: string,
  ) {
    if (
      e.key !== "ArrowRight" &&
      e.key !== "ArrowLeft" &&
      e.key !== "ArrowDown" &&
      e.key !== "ArrowUp"
    ) {
      return;
    }

    e.preventDefault();
    const currentIdx = orderedEntries.findIndex((item) => item.id === entryId);
    if (currentIdx === -1 || orderedEntries.length === 0) return;

    const delta = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
    const nextIdx =
      (currentIdx + delta + orderedEntries.length) % orderedEntries.length;
    const nextEntry = orderedEntries[nextIdx]!;
    setSelectedId(nextEntry.id);
    nodeRefs.current.get(nextEntry.id)?.focus();
  }

  async function handleCopyFromProject(sourceProjectId: string) {
    setCopyError(null);
    setCopyingId(sourceProjectId);
    try {
      const res = await copyStack({
        data: { sourceProjectId, targetProjectId: projectId },
      });
      if (!res.ok) {
        setCopyError(res.error);
        setCopyingId(null);
        return;
      }
      setCopyingId(null);
      setCopyModalOpen(false);
      await router.invalidate({ sync: true });
    } catch {
      setCopyError("Could not copy stack entries.");
      setCopyingId(null);
    }
  }

  // Empty State ("No hull to build on yet.")
  if (entries.length === 0) {
    return (
      <>
        <section className="harbor-panel overflow-hidden rounded-[20px]">
          <div className="flex items-center justify-between border-b border-border px-6 py-4">
            <h3 className="font-display text-[20px] font-bold text-ink">
              Stack map
            </h3>
            <span className="font-mono text-xs text-ink-muted">0 layers</span>
          </div>

          <div className="harbor-dot-grid relative flex min-h-[340px] flex-col items-center justify-center overflow-hidden px-6 pt-10 pb-16 text-center">
            {/* Ghost dashed placeholders on desktop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 top-1/2 hidden -translate-y-1/2 items-center justify-between md:flex"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-16 w-40 items-center justify-center rounded-[14px] border-[1.5px] border-dashed border-[var(--line-soft)] font-mono text-[11px] uppercase tracking-[0.05em] text-ink-muted">
                  HOST
                </div>
                <div className="h-[1px] w-16 border-t border-dashed border-[var(--line-soft)]" />
              </div>
              <div className="flex items-center gap-3">
                <div className="h-[1px] w-16 border-t border-dashed border-[var(--line-soft)]" />
                <div className="flex flex-col gap-3">
                  {["AUTH", "DATABASE", "PAYMENTS"].map((label) => (
                    <div
                      key={label}
                      className="flex h-14 w-40 items-center justify-center rounded-[14px] border-[1.5px] border-dashed border-[var(--line-soft)] font-mono text-[11px] uppercase tracking-[0.05em] text-ink-muted"
                    >
                      {label}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="relative z-10 max-w-md space-y-3">
              <h4 className="font-display text-[28px] font-bold tracking-[-0.02em] text-ink sm:text-[32px]">
                No hull to build on yet.
              </h4>
              <p className="text-sm leading-relaxed text-[var(--ink-2)]">
                Add the first layer of {projectName}&apos;s stack. Start with
                where it runs, then the database, auth and payments.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onAddFirstLayer}
                  className="btn-coral tactile-press inline-flex items-center gap-1.5 rounded-[12px] px-5 py-2.5 text-sm font-semibold"
                >
                  <Plus size={15} weight="bold" aria-hidden="true" />
                  <span>Add first layer</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCopyModalOpen(true)}
                  className="btn-tertiary tactile-press inline-flex items-center gap-1.5 rounded-[12px] px-4 py-2.5 text-sm font-semibold"
                >
                  <Copy size={15} weight="regular" aria-hidden="true" />
                  <span>Copy stack from another project</span>
                </button>
              </div>

              <div className="flex justify-center pt-3">
                <GhostShipHullIllustration className="h-16 w-auto" />
              </div>
            </div>

            <OceanWaveStrip
              height={32}
              baseColor="var(--navy)"
              className="absolute inset-x-0 bottom-0"
            />
          </div>
        </section>

        {/* Copy Stack Modal */}
        <PortalOverlay
          open={copyModalOpen}
          onClose={() => setCopyModalOpen(false)}
          dismissDisabled={copyingId !== null}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 flex items-center justify-center p-4"
          >
            <div
              className="fixed inset-0 bg-ink/40 backdrop-blur-[1px]"
              onClick={() => {
                if (copyingId === null) setCopyModalOpen(false);
              }}
              aria-hidden="true"
            />
            <div className="surface-popover popover-enter relative z-10 w-full max-w-md rounded-[20px] p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="font-display text-xl font-bold text-ink">
                    Copy stack from another project
                  </h4>
                  <p className="mt-1 text-xs text-ink-muted">
                    Clone existing service layers into {projectName}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCopyModalOpen(false)}
                  disabled={copyingId !== null}
                  aria-label="Close modal"
                  className="min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center rounded-lg p-1 text-ink-muted hover:bg-well hover:text-ink"
                >
                  <X size={16} weight="bold" aria-hidden="true" />
                </button>
              </div>

              {copyError ? (
                <div
                  role="alert"
                  className="mt-3 flex items-center gap-2 rounded-[10px] border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-danger"
                >
                  <WarningCircle size={15} weight="bold" aria-hidden="true" />
                  <span>{copyError}</span>
                </div>
              ) : null}

              <div className="mt-4 max-h-64 space-y-2 overflow-y-auto scroll-contain">
                {copySourceProjects.length === 0 ? (
                  <p className="rounded-[12px] border border-dashed border-border px-4 py-6 text-center text-xs text-ink-muted">
                    No other projects have stack layers yet. Use &ldquo;Add
                    first layer&rdquo; below to start.
                  </p>
                ) : (
                  copySourceProjects.map((source) => (
                    <button
                      key={source.id}
                      type="button"
                      disabled={copyingId !== null}
                      onClick={() => void handleCopyFromProject(source.id)}
                      className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-[12px] border border-border bg-canvas px-4 py-3 text-left transition-colors hover:border-citrus hover:bg-[var(--highlight)] disabled:opacity-60"
                    >
                      <span className="truncate font-semibold text-sm text-ink">
                        {source.name}
                      </span>
                      <span className="shrink-0 font-mono text-xs text-ink-muted">
                        {copyingId === source.id
                          ? "Copying..."
                          : `${source.stackCount} ${source.stackCount === 1 ? "layer" : "layers"}`}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        </PortalOverlay>
      </>
    );
  }

  const selectedLayerColor = selectedEntry
    ? getHarborLayerColor(selectedEntry.layer)
    : "#E8604C";
  const selectedUsageTotal = selectedEntry
    ? (serviceUsageCounts[selectedEntry.serviceId] ?? 1)
    : 1;
  const otherProjectsCount = Math.max(0, selectedUsageTotal - 1);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,816px)_minmax(0,1fr)]">
      {/* Left Interactive Stack Map */}
      <section className="harbor-panel overflow-hidden rounded-[20px]">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h3 className="font-display text-[20px] font-bold text-ink">
            Stack map
          </h3>
          <span className="font-mono text-[11px] text-ink-muted">
            click a node
          </span>
        </div>

        {/* Desktop Interactive Dot-Grid Flow */}
        <div
          ref={canvasRef}
          role="region"
          aria-label={`Visual stack map for ${projectName} with ${entries.length} layers`}
          className="harbor-dot-grid relative hidden min-h-[340px] flex-col justify-center overflow-x-auto px-6 pt-8 pb-16 md:flex"
        >
          {/* SVG Dashed Connectors */}
          {connectors.length > 0 && canvasSize.width > 0 ? (
            <svg
              aria-hidden="true"
              width={canvasSize.width}
              height={canvasSize.height}
              className="pointer-events-none absolute inset-0"
              fill="none"
            >
              {connectors.map((line) => (
                <path
                  key={line.key}
                  d={line.d}
                  stroke="var(--line-soft)"
                  strokeWidth="1.5"
                  className="animate-harbor-dash"
                />
              ))}
            </svg>
          ) : null}

          <div
            className="relative z-10 grid items-center gap-8"
            style={{
              gridTemplateColumns: `repeat(${populatedColumns.length}, minmax(160px, 1fr))`,
            }}
          >
            {populatedColumns.map((col, colIdx) => (
              <div key={colIdx} className="flex flex-col gap-3.5">
                {col.map((entry) => {
                  const isSelected = selectedEntry?.id === entry.id;
                  const stripeColor = getHarborLayerColor(entry.layer);
                  const orderIndex = orderedEntries.findIndex(
                    (o) => o.id === entry.id,
                  );

                  return (
                    <button
                      key={entry.id}
                      ref={(el) => {
                        if (el) nodeRefs.current.set(entry.id, el);
                        else nodeRefs.current.delete(entry.id);
                      }}
                      type="button"
                      onClick={() => setSelectedId(entry.id)}
                      onKeyDown={(e) => handleNodeKeyDown(e, entry.id)}
                      aria-pressed={isSelected}
                      style={{ animationDelay: `${orderIndex * 60}ms` }}
                      className={`animate-harbor-node relative flex min-h-[64px] w-full flex-col justify-center overflow-hidden rounded-[14px] py-2.5 pr-3 pl-5 text-left transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--coral)] ${
                        isSelected
                          ? "border-2 border-[var(--coral)] bg-[var(--highlight)] shadow-[0_0_0_4px_rgba(232,96,76,0.16)]"
                          : "border-[1.5px] border-border bg-[var(--card)] hover:-translate-y-[3px] hover:shadow-[0_10px_22px_-12px_rgba(31,58,95,0.28)]"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        style={{ backgroundColor: stripeColor }}
                        className="absolute inset-y-0 left-0 w-[7px]"
                      />
                      <span className="truncate font-mono text-[10px] font-medium uppercase tracking-[0.04em] text-ink-muted">
                        {getStackLayerDisplayLabel(
                          entry.layer,
                          entry.customLayerLabel,
                        )}
                      </span>
                      <span className="mt-0.5 truncate font-display text-[17px] font-bold leading-tight text-ink">
                        {entry.serviceName}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <OceanWaveStrip
            height={30}
            baseColor="var(--navy)"
            className="absolute inset-x-0 bottom-0"
          />
        </div>

        {/* Mobile Vertical Deck List + Ship Cross-Section Header (Concept C Gap #3) */}
        <div className="harbor-dot-grid space-y-4 p-4 md:hidden">
          <div className="flex flex-col items-center rounded-[14px] border border-border bg-[var(--card)]/90 px-4 py-3 text-center">
            <LayeredShipHullIllustration compact />
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.05em] text-ink-muted">
              {entries.length} deck {entries.length === 1 ? "layer" : "layers"}{" "}
              on {projectName}
            </p>
          </div>

          <div className="space-y-2">
            {orderedEntries.map((entry) => {
              const isSelected = selectedEntry?.id === entry.id;
              const stripeColor = getHarborLayerColor(entry.layer);
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setSelectedId(entry.id)}
                  onKeyDown={(e) => handleNodeKeyDown(e, entry.id)}
                  aria-pressed={isSelected}
                  className={`relative flex w-full items-center justify-between gap-3 overflow-hidden rounded-[14px] py-3 pr-3.5 pl-5 text-left transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--coral)] ${
                    isSelected
                      ? "border-2 border-[var(--coral)] bg-[var(--highlight)]"
                      : "border-[1.5px] border-border bg-[var(--card)]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: stripeColor }}
                    className="absolute inset-y-0 left-0 w-[7px]"
                  />
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-[0.04em] text-ink-muted">
                      {getStackLayerDisplayLabel(
                        entry.layer,
                        entry.customLayerLabel,
                      )}
                    </p>
                    <p className="truncate font-display text-base font-bold text-ink">
                      {entry.serviceName}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-[6px] border border-border bg-canvas px-2 py-0.5 font-mono text-[10px] text-ink-muted">
                    {PLAN_TIER_LABELS[entry.plan].toLowerCase()}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Right Selected-Layer Inspector */}
      {selectedEntry ? (
        <aside className="harbor-panel flex flex-col justify-between rounded-[20px] p-6">
          <div key={selectedEntry.id} className="animate-harbor-swap space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--coral)]">
                  Selected layer
                </p>
                <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.04em] text-ink-muted">
                  {getStackLayerDisplayLabel(
                    selectedEntry.layer,
                    selectedEntry.customLayerLabel,
                  )}
                </p>
              </div>
              <LayerFlagIcon color={selectedLayerColor} />
            </div>

            <h4 className="font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-[34px]">
              {selectedEntry.serviceName}
            </h4>

            <div className="flex flex-wrap items-center gap-1.5">
              <ServiceKindBadge kind={selectedEntry.serviceKind} />
              <span className="rounded-[6px] border border-border bg-canvas px-2.5 py-1 font-mono text-[11px] text-ink-muted">
                plan: {PLAN_TIER_LABELS[selectedEntry.plan].toLowerCase()}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-[6px] border px-2.5 py-1 font-mono text-[11px] font-medium ${
                  selectedEntry.state === "actual"
                    ? "border-[#6FA287]/40 bg-[var(--sage-tint)] text-[var(--sage-ink)]"
                    : "border-[#F2B84B]/50 bg-[var(--highlight)] text-[#4A3300]"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    selectedEntry.state === "actual"
                      ? "bg-[#6FA287]"
                      : "bg-[#F2B84B]"
                  }`}
                  aria-hidden="true"
                />
                <span>
                  {STACK_ENTRY_STATE_LABELS[selectedEntry.state].toLowerCase()}
                </span>
              </span>
            </div>

            {selectedEntry.notes ? (
              <div
                style={{ borderLeftColor: selectedLayerColor }}
                className="border-l-[3px] pl-3 text-sm leading-relaxed text-[var(--ink-2)]"
              >
                {selectedEntry.notes}
              </div>
            ) : (
              <p className="text-xs italic text-ink-muted">
                No layer notes logged yet.
              </p>
            )}

            <div className="border-t border-border pt-4">
              <Link
                to="/services/$serviceId"
                params={{ serviceId: selectedEntry.serviceId }}
                className="inline-flex items-baseline gap-2 text-sm text-[var(--ink-2)] hover:text-ink"
              >
                <span className="font-display text-[22px] font-bold text-ink tabular-nums">
                  {otherProjectsCount}
                </span>
                <span>
                  other {otherProjectsCount === 1 ? "project uses" : "projects use"}{" "}
                  this service
                </span>
              </Link>
            </div>
          </div>

          <div className="mt-6">
            <button
              type="button"
              onClick={() => onEditEntry(selectedEntry)}
              className="btn-tertiary tactile-press inline-flex items-center rounded-[12px] px-4 py-2 text-xs font-semibold"
            >
              Edit entry
            </button>
          </div>
        </aside>
      ) : null}
    </div>
  );
}
