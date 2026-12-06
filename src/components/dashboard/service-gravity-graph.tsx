import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import type { DashboardSummary } from "@/lib/projects.functions";
import { SERVICE_KIND_BADGE_MAP } from "@/lib/harbor-badges";
import { SERVICE_KIND_LABELS } from "@/lib/stack.validation";
import { OceanWaveStrip } from "@/components/harbor/harbor-illustrations";

type TopService = DashboardSummary["topServices"][number];

interface ServiceGravityGraphProps {
  services: TopService[];
  totalProjects?: number;
}

interface TopologyCable {
  id: string;
  d: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
}

export function ServiceGravityGraph({
  services,
  totalProjects = 0,
}: ServiceGravityGraphProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const hubRef = useRef<HTMLAnchorElement | null>(null);
  const nodeRefs = useRef<Map<string, HTMLAnchorElement>>(new Map());
  const [cables, setCables] = useState<TopologyCable[]>([]);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });

  const hub = services[0] ?? null;
  const satellites = useMemo(() => services.slice(1, 7), [services]);

  const leftLane = useMemo(
    () => satellites.filter((_, idx) => idx % 2 === 0),
    [satellites],
  );
  const rightLane = useMemo(
    () => satellites.filter((_, idx) => idx % 2 === 1),
    [satellites],
  );

  const inspectedService = useMemo(() => {
    if (!hoveredId) return null;
    return services.find((s) => s.id === hoveredId) ?? null;
  }, [hoveredId, services]);

  useLayoutEffect(() => {
    function recomputeCables() {
      const canvas = canvasRef.current;
      const hubEl = hubRef.current;
      if (!canvas || !hubEl) {
        setCables([]);
        return;
      }

      const cRect = canvas.getBoundingClientRect();
      if (cRect.width === 0 || cRect.height === 0) return;
      setCanvasSize({ width: cRect.width, height: cRect.height });

      const hRect = hubEl.getBoundingClientRect();
      const next: TopologyCable[] = [];

      for (const svc of satellites) {
        const nodeEl = nodeRefs.current.get(svc.id);
        if (!nodeEl) continue;

        const nRect = nodeEl.getBoundingClientRect();
        const isLeft = nRect.right <= hRect.left + 8;

        const x1 = isLeft ? hRect.left - cRect.left : hRect.right - cRect.left;
        const y1 = hRect.top + hRect.height / 2 - cRect.top;
        const x2 = isLeft ? nRect.right - cRect.left : nRect.left - cRect.left;
        const y2 = nRect.top + nRect.height / 2 - cRect.top;
        const midX = (x1 + x2) / 2;

        next.push({
          id: svc.id,
          d: `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`,
          x1,
          y1,
          x2,
          y2,
          color: SERVICE_KIND_BADGE_MAP[svc.kind].dotColor,
        });
      }

      setCables(next);
    }

    recomputeCables();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => recomputeCables());
    if (canvasRef.current) ro.observe(canvasRef.current);
    return () => ro.disconnect();
  }, [satellites]);

  if (!hub) {
    return (
      <section className="flex flex-col items-center justify-center rounded-[20px] border border-dashed border-border bg-transparent p-8 text-center">
        <svg
          viewBox="0 0 120 72"
          className="h-14 w-auto"
          fill="none"
          aria-hidden="true"
        >
          <line
            x1="22"
            y1="20"
            x2="60"
            y2="36"
            stroke="var(--line-soft)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <line
            x1="98"
            y1="16"
            x2="60"
            y2="36"
            stroke="var(--line-soft)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <line
            x1="28"
            y1="56"
            x2="60"
            y2="36"
            stroke="var(--line-soft)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <line
            x1="92"
            y1="56"
            x2="60"
            y2="36"
            stroke="var(--line-soft)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <rect
            x="45"
            y="26"
            width="30"
            height="20"
            rx="5"
            stroke="var(--line-soft)"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <rect
            x="10"
            y="14"
            width="20"
            height="12"
            rx="3"
            stroke="var(--line-soft)"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <rect
            x="90"
            y="10"
            width="20"
            height="12"
            rx="3"
            stroke="var(--line-soft)"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
        </svg>
        <h3 className="mt-3 font-display text-[19px] font-bold text-ink">
          Service gravity appears here
        </h3>
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink-muted">
          Log a stack on any project and your shared infrastructure renders here
          as a live harbor topology.
        </p>
      </section>
    );
  }

  const maxCount = Math.max(1, hub.projectCount);
  const hubSharePct =
    totalProjects > 0
      ? Math.min(100, Math.round((hub.projectCount / totalProjects) * 100))
      : null;

  const summaryAria = `Harbor service topology led by ${hub.name} across ${hub.projectCount} projects${
    satellites.length > 0
      ? `, linked with ${satellites
          .map((s) => `${s.name} (${s.projectCount})`)
          .join(", ")}`
      : ""
  }.`;

  function renderSatelliteCard(svc: TopService, refEnabled: boolean) {
    const tone = SERVICE_KIND_BADGE_MAP[svc.kind];
    const isActive = hoveredId === svc.id;
    const loadPct = Math.max(
      18,
      Math.min(100, Math.round((svc.projectCount / maxCount) * 100)),
    );

    return (
      <Link
        key={svc.id}
        ref={
          refEnabled
            ? (el) => {
                if (el) nodeRefs.current.set(svc.id, el);
                else nodeRefs.current.delete(svc.id);
              }
            : undefined
        }
        to="/services/$serviceId"
        params={{ serviceId: svc.id }}
        onMouseEnter={() => setHoveredId(svc.id)}
        onMouseLeave={() => setHoveredId(null)}
        onFocus={() => setHoveredId(svc.id)}
        onBlur={() => setHoveredId(null)}
        className={`relative flex flex-col justify-between overflow-hidden rounded-[12px] border-[1.5px] bg-[var(--card)] py-2.5 pr-3 pl-4 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--coral)] ${
          isActive
            ? "-translate-y-0.5 border-[var(--coral)] shadow-[0_10px_22px_-12px_rgba(31,58,95,0.28)]"
            : "border-border hover:-translate-y-0.5 hover:border-border-strong hover:shadow-xs"
        }`}
      >
        <span
          aria-hidden="true"
          style={{ backgroundColor: tone.dotColor }}
          className="absolute inset-y-0 left-0 w-[5px]"
        />
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate font-mono text-[9px] font-medium uppercase tracking-[0.05em] text-ink-muted">
              {SERVICE_KIND_LABELS[svc.kind]}
            </p>
            <p className="truncate text-[13px] font-bold leading-snug text-ink">
              {svc.name}
            </p>
          </div>
          <span
            className={`shrink-0 rounded-[6px] border px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${tone.pillClass}`}
          >
            {svc.projectCount}
          </span>
        </div>

        {/* Mini capacity bar */}
        <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-well">
          <div
            style={{ width: `${loadPct}%`, backgroundColor: tone.dotColor }}
            className="h-full rounded-full opacity-80"
          />
        </div>
      </Link>
    );
  }

  const hubTone = SERVICE_KIND_BADGE_MAP[hub.kind];

  return (
    <section
      role="region"
      aria-label={summaryAria}
      className="harbor-panel animate-harbor-up flex flex-col justify-between overflow-hidden rounded-[20px]"
    >
      {/* Header Telemetry Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <h3 className="font-display text-[20px] font-bold tracking-tight text-ink">
            Service gravity
          </h3>
          <span className="rounded-full border border-border bg-canvas px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-ink-muted">
            Harbor topology
          </span>
        </div>

        <p className="font-mono text-[11px] text-ink-muted">
          {inspectedService ? (
            <>
              <span className="font-semibold text-ink">
                {inspectedService.name}
              </span>{" "}
              · {SERVICE_KIND_LABELS[inspectedService.kind]} ·{" "}
              {inspectedService.projectCount}{" "}
              {inspectedService.projectCount === 1 ? "project" : "projects"}
            </>
          ) : (
            `${services.length} core services · click a berth to trace`
          )}
        </p>
      </div>

      {/* Interactive Systems Harbor Topology Canvas */}
      <div
        ref={canvasRef}
        className="harbor-dot-grid relative flex-1 overflow-hidden px-4 pt-5 pb-9 sm:px-5"
      >
        {/* Subtle Harbor Radar Concentric Rings behind Flagship Hub */}
        <svg
          aria-hidden="true"
          viewBox="0 0 400 240"
          className="pointer-events-none absolute inset-0 m-auto h-[230px] w-[390px] opacity-55"
          fill="none"
        >
          <circle
            cx="200"
            cy="120"
            r="68"
            stroke="var(--line-soft)"
            strokeWidth="1"
            strokeDasharray="3 5"
          />
          <circle
            cx="200"
            cy="120"
            r="112"
            stroke="var(--line-soft)"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
        </svg>

        {/* Desktop/Tablet 3-Column Topology + Measured Bezier Signal Cables */}
        {cables.length > 0 && canvasSize.width > 0 ? (
          <svg
            aria-hidden="true"
            width={canvasSize.width}
            height={canvasSize.height}
            className="pointer-events-none absolute inset-0 hidden sm:block"
            fill="none"
          >
            {cables.map((cable) => {
              const isHighlighted = hoveredId === cable.id;
              const dimmed = Boolean(hoveredId) && !isHighlighted && hoveredId !== hub.id;
              return (
                <g key={cable.id} opacity={dimmed ? 0.35 : 1}>
                  <path
                    d={cable.d}
                    stroke={isHighlighted ? cable.color : "var(--line-soft)"}
                    strokeWidth={isHighlighted ? 2.2 : 1.5}
                    className={isHighlighted ? "" : "animate-harbor-dash"}
                  />
                  <circle
                    cx={cable.x2}
                    cy={cable.y2}
                    r="3.2"
                    fill="var(--card)"
                    stroke={isHighlighted ? cable.color : "var(--line-soft)"}
                    strokeWidth="1.6"
                  />
                </g>
              );
            })}
          </svg>
        ) : null}

        {/* Desktop 3-Column Docking Grid */}
        <div
          className={`relative z-10 hidden sm:grid items-center gap-5 ${
            satellites.length === 0
              ? "grid-cols-1 max-w-xs mx-auto py-8"
              : rightLane.length === 0
                ? "grid-cols-[minmax(0,1fr)_minmax(175px,205px)]"
                : "grid-cols-[minmax(0,1fr)_minmax(165px,196px)_minmax(0,1fr)]"
          }`}
        >
          {/* Left Berth Column */}
          {leftLane.length > 0 ? (
            <div className="flex flex-col gap-3">
              {leftLane.map((svc) => renderSatelliteCard(svc, true))}
            </div>
          ) : null}

          {/* Center Flagship Hub Berth */}
          <Link
            ref={hubRef}
            to="/services/$serviceId"
            params={{ serviceId: hub.id }}
            onMouseEnter={() => setHoveredId(hub.id)}
            onMouseLeave={() => setHoveredId(null)}
            onFocus={() => setHoveredId(hub.id)}
            onBlur={() => setHoveredId(null)}
            className="group relative flex flex-col items-center justify-center rounded-[16px] border-2 border-[var(--coral)] bg-[var(--highlight)] px-4 py-4 text-center shadow-[0_0_0_5px_rgba(232,96,76,0.12)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-14px_rgba(232,96,76,0.35)] focus:outline-none focus:ring-2 focus:ring-[var(--coral)]"
          >
            {/* Miniature Cargo Container Deck Strip (Shipyard homage) */}
            <div
              aria-hidden="true"
              className="mb-2.5 flex items-center gap-1"
            >
              <span className="h-2 w-4 rounded-[2px] bg-[#E8604C]" />
              <span className="h-2 w-4 rounded-[2px] bg-[#F2B84B]" />
              <span className="h-2 w-4 rounded-[2px] bg-[#10B981]" />
              <span className="h-2 w-4 rounded-[2px] bg-[#3E7CB1]" />
            </div>

            <span className="font-mono text-[9px] font-medium uppercase tracking-[0.06em] text-[var(--coral-ink)]">
              Flagship berth · {SERVICE_KIND_LABELS[hub.kind]}
            </span>

            <span className="mt-1 font-display text-xl font-bold leading-tight text-ink">
              {hub.name}
            </span>

            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
              <span
                className={`rounded-full border px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${hubTone.pillClass}`}
              >
                {hub.projectCount}{" "}
                {hub.projectCount === 1 ? "project" : "projects"}
              </span>
              {hubSharePct !== null ? (
                <span className="font-mono text-[10px] text-ink-muted tabular-nums">
                  {hubSharePct}% fleet
                </span>
              ) : null}
            </div>
          </Link>

          {/* Right Berth Column */}
          {rightLane.length > 0 ? (
            <div className="flex flex-col gap-3">
              {rightLane.map((svc) => renderSatelliteCard(svc, true))}
            </div>
          ) : null}
        </div>

        {/* Mobile Stacked Topology */}
        <div className="relative z-10 space-y-3 sm:hidden">
          <Link
            to="/services/$serviceId"
            params={{ serviceId: hub.id }}
            className="flex flex-col items-center rounded-[16px] border-2 border-[var(--coral)] bg-[var(--highlight)] p-4 text-center"
          >
            <div aria-hidden="true" className="mb-2 flex items-center gap-1">
              <span className="h-2 w-4 rounded-[2px] bg-[#E8604C]" />
              <span className="h-2 w-4 rounded-[2px] bg-[#F2B84B]" />
              <span className="h-2 w-4 rounded-[2px] bg-[#10B981]" />
              <span className="h-2 w-4 rounded-[2px] bg-[#3E7CB1]" />
            </div>
            <span className="font-mono text-[9px] font-medium uppercase tracking-[0.06em] text-[var(--coral-ink)]">
              Flagship berth · {SERVICE_KIND_LABELS[hub.kind]}
            </span>
            <span className="mt-1 font-display text-lg font-bold text-ink">
              {hub.name}
            </span>
            <span className="mt-1.5 font-mono text-xs font-semibold text-ink-muted">
              {hub.projectCount}{" "}
              {hub.projectCount === 1 ? "project" : "projects"}
              {hubSharePct !== null ? ` · ${hubSharePct}% fleet` : ""}
            </span>
          </Link>

          {satellites.length > 0 ? (
            <div className="grid grid-cols-2 gap-2.5">
              {satellites.map((svc) => renderSatelliteCard(svc, false))}
            </div>
          ) : null}
        </div>

        {/* Subtle Maritime Waterline */}
        <OceanWaveStrip
          height={22}
          baseColor="var(--navy)"
          className="absolute inset-x-0 bottom-0 opacity-90"
        />
      </div>
    </section>
  );
}
