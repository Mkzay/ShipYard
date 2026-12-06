import { useNavigate } from "@tanstack/react-router";
import type { DashboardSummary } from "@/lib/projects.functions";

interface ServiceGravityGraphProps {
  services: DashboardSummary["topServices"];
}

const SATELLITE_SLOTS: Array<{
  x: number;
  y: number;
  labelDx: number;
  labelDy: number;
  anchor: "middle" | "start" | "end";
}> = [
  { x: 270, y: 46, labelDx: 0, labelDy: -30, anchor: "middle" },
  { x: 432, y: 78, labelDx: 0, labelDy: 38, anchor: "middle" },
  { x: 108, y: 78, labelDx: 0, labelDy: 38, anchor: "middle" },
  { x: 432, y: 194, labelDx: 0, labelDy: 38, anchor: "middle" },
  { x: 108, y: 194, labelDx: 0, labelDy: 38, anchor: "middle" },
  { x: 270, y: 222, labelDx: 0, labelDy: 38, anchor: "middle" },
];

export function ServiceGravityGraph({ services }: ServiceGravityGraphProps) {
  const navigate = useNavigate();

  if (services.length === 0) {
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
          <circle
            cx="60"
            cy="36"
            r="11"
            stroke="var(--line-soft)"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <circle
            cx="22"
            cy="20"
            r="6"
            stroke="var(--line-soft)"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <circle
            cx="98"
            cy="16"
            r="6"
            stroke="var(--line-soft)"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <circle
            cx="28"
            cy="56"
            r="6"
            stroke="var(--line-soft)"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <circle
            cx="92"
            cy="56"
            r="6"
            stroke="var(--line-soft)"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
        </svg>
        <h3 className="mt-3 font-display text-[19px] font-bold text-ink">
          Service gravity appears here
        </h3>
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink-muted">
          Log a stack on any project and your most used services show up as a
          connected gravity map.
        </p>
      </section>
    );
  }

  const hub = services[0]!;
  const satellites = services.slice(1, 7);
  const cx = 270;
  const cy = 136;

  const summaryAria = `Service gravity graph led by ${hub.name} in ${hub.projectCount} projects${
    satellites.length > 0
      ? `, connected to ${satellites
          .map((s) => `${s.name} (${s.projectCount})`)
          .join(", ")}`
      : ""
  }.`;

  return (
    <section className="harbor-panel harbor-panel-interactive animate-harbor-up rounded-[20px] p-[22px]">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-[20px] font-bold tracking-tight text-ink">
          Service gravity
        </h3>
        <span className="font-mono text-[11px] text-ink-muted">
          by projects using it
        </span>
      </div>

      <div className="mt-3">
        <svg
          role="img"
          aria-label={summaryAria}
          viewBox="0 0 540 278"
          className="h-auto w-full max-h-[255px]"
          fill="none"
        >
          {/* Dashed animated spokes */}
          {satellites.map((svc, idx) => {
            const pos = SATELLITE_SLOTS[idx]!;
            return (
              <line
                key={`line-${svc.id}`}
                x1={cx}
                y1={cy}
                x2={pos.x}
                y2={pos.y}
                stroke="var(--line-soft)"
                strokeWidth="1.5"
                className="animate-harbor-dash"
              />
            );
          })}

          {/* Satellite nodes (click target buttons inside SVG) */}
          {satellites.map((svc, idx) => {
            const pos = SATELLITE_SLOTS[idx]!;
            const displayName =
              svc.name.length > 14 ? `${svc.name.slice(0, 13)}...` : svc.name;
            return (
              <g
                key={svc.id}
                role="button"
                tabIndex={0}
                aria-label={`${svc.name}, used by ${svc.projectCount} projects`}
                onClick={() =>
                  void navigate({
                    to: "/services/$serviceId",
                    params: { serviceId: svc.id },
                  })
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    void navigate({
                      to: "/services/$serviceId",
                      params: { serviceId: svc.id },
                    });
                  }
                }}
                className="cursor-pointer focus:outline-none group"
              >
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r="22"
                  fill="var(--card)"
                  stroke="#3E7CB1"
                  strokeWidth="2.2"
                  className="transition-transform duration-200 group-hover:scale-105 group-focus:stroke-[#E8604C]"
                  style={{ transformOrigin: `${pos.x}px ${pos.y}px` }}
                />
                <text
                  x={pos.x}
                  y={pos.y + 5}
                  textAnchor="middle"
                  fill="#3E7CB1"
                  fontSize="13"
                  fontWeight="600"
                  className="font-mono"
                >
                  {svc.projectCount}
                </text>
                <text
                  x={pos.x + pos.labelDx}
                  y={pos.y + pos.labelDy}
                  textAnchor={pos.anchor}
                  fill="var(--ink)"
                  fontSize="11"
                  fontWeight="500"
                  className="font-mono"
                >
                  {displayName}
                </text>
              </g>
            );
          })}

          {/* Center Hub Node (Coral stroke + --highlight fill) */}
          <g
            role="button"
            tabIndex={0}
            aria-label={`${hub.name}, top service used by ${hub.projectCount} projects`}
            onClick={() =>
              void navigate({
                to: "/services/$serviceId",
                params: { serviceId: hub.id },
              })
            }
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                void navigate({
                  to: "/services/$serviceId",
                  params: { serviceId: hub.id },
                });
              }
            }}
            className="cursor-pointer animate-node-pulse focus:outline-none group"
          >
            <circle
              cx={cx}
              cy={cy}
              r="38"
              fill="var(--highlight)"
              stroke="#E8604C"
              strokeWidth="2.8"
            />
            <text
              x={cx}
              y={cy - 2}
              textAnchor="middle"
              fill="var(--ink)"
              fontSize="12"
              fontWeight="700"
              className="font-display"
            >
              {hub.name.length > 11 ? `${hub.name.slice(0, 10)}...` : hub.name}
            </text>
            <text
              x={cx}
              y={cy + 16}
              textAnchor="middle"
              fill="#E8604C"
              fontSize="12"
              fontWeight="600"
              className="font-mono"
            >
              {hub.projectCount}
            </text>
          </g>
        </svg>
      </div>
    </section>
  );
}
