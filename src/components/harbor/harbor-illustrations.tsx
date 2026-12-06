/**
 * Flat-fill Harbor Control ("Concept C") SVG scene vocabulary.
 * Strictly flat fills (no gradients/strokes in scenes) using only brand tokens + --sky + #B7D3DD distant hills.
 */

interface OceanWaveStripProps {
  className?: string;
  height?: number;
  baseColor?: string;
}

export function OceanWaveStrip({
  className = "",
  height = 36,
  baseColor = "var(--navy)",
}: OceanWaveStripProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none w-full overflow-hidden select-none ${className}`}
      style={{ height }}
    >
      <svg
        viewBox="0 0 1200 44"
        preserveAspectRatio="none"
        className="h-full w-full"
        fill="none"
      >
        {/* Back wave (sea-light at 0.7 opacity) */}
        <g className="animate-wave-back">
          <path
            d="M0 14 Q30 4 60 14 T120 14 T180 14 T240 14 T300 14 T360 14 T420 14 T480 14 T540 14 T600 14 T660 14 T720 14 T780 14 T840 14 T900 14 T960 14 T1020 14 T1080 14 T1140 14 T1200 14 T1260 14 T1320 14 V44 H0 Z"
            fill="var(--sea-light)"
            fillOpacity="0.7"
          />
        </g>
        {/* Front wave (navy) */}
        <g className="animate-wave-front">
          <path
            d="M0 24 Q30 14 60 24 T120 24 T180 24 T240 24 T300 24 T360 24 T420 24 T480 24 T540 24 T600 24 T660 24 T720 24 T780 24 T840 24 T900 24 T960 24 T1020 24 T1080 24 T1140 24 T1200 24 T1260 24 T1320 24 V44 H0 Z"
            fill={baseColor}
          />
        </g>
      </svg>
    </div>
  );
}

/**
 * Reusable flat-fill container ship SVG group.
 */
function ContainerShipSvgGroup({
  x = 0,
  y = 0,
  scale = 1,
  bobClass = "animate-ship-bob",
}: {
  x?: number;
  y?: number;
  scale?: number;
  bobClass?: string;
}) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <g className={bobClass}>
        {/* Cargo containers row 2 (top) */}
        <rect x="26" y="4" width="22" height="14" rx="2" fill="#E8604C" />
        <rect x="52" y="4" width="22" height="14" rx="2" fill="#F2B84B" />
        <rect x="78" y="4" width="20" height="14" rx="2" fill="#6FA287" />
        {/* Cargo containers row 1 (lower) */}
        <rect x="18" y="20" width="22" height="14" rx="2" fill="#3E7CB1" />
        <rect x="44" y="20" width="22" height="14" rx="2" fill="#F2B84B" />
        <rect x="70" y="20" width="22" height="14" rx="2" fill="#E8604C" />
        <rect x="96" y="20" width="16" height="14" rx="2" fill="#7FB2D8" />
        {/* Cream bridge tower + funnel */}
        <rect x="118" y="10" width="20" height="24" rx="2" fill="#FFFDF8" />
        <rect x="122" y="15" width="5" height="5" rx="1" fill="#3E7CB1" />
        <rect x="129" y="15" width="5" height="5" rx="1" fill="#3E7CB1" />
        <rect x="125" y="1" width="7" height="9" rx="1.5" fill="#E8604C" />
        {/* Navy hull + coral stripe */}
        <path d="M0 34H152L141 53H12L0 34Z" fill="#1F3A5F" />
        <path d="M5.5 43H146.5L143.5 47H8.5L5.5 43Z" fill="#E8604C" />
      </g>
    </g>
  );
}

export function LandingHarborScene({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative w-full overflow-hidden select-none ${className}`}
    >
      <svg
        viewBox="0 0 1440 210"
        preserveAspectRatio="xMidYMax slice"
        className="block h-[155px] w-full sm:h-[195px] md:h-[210px]"
        fill="none"
      >
        {/* Distant low hills */}
        <path
          d="M0 156 Q220 120 460 150 T940 146 T1440 150 V210 H0 Z"
          fill="var(--hills)"
          fillOpacity="0.6"
        />

        {/* Sun */}
        <circle cx="1175" cy="68" r="32" fill="#F2B84B" />

        {/* Soft drifting clouds */}
        <g className="animate-cloud-drift">
          <rect x="260" y="74" width="68" height="20" rx="10" fill="#FFFDF8" />
          <rect x="278" y="64" width="38" height="16" rx="8" fill="#FFFDF8" />
          <rect x="920" y="54" width="64" height="18" rx="9" fill="#FFFDF8" />
          <rect x="936" y="45" width="34" height="14" rx="7" fill="#FFFDF8" />
        </g>

        {/* Left Lighthouse & animated Sun beam */}
        <g transform="translate(115, 34)">
          <polygon
            points="38,16 -70,0 -70,42 38,24"
            fill="#F2B84B"
            className="animate-lighthouse-beam"
          />
          <rect x="26" y="114" width="38" height="16" rx="2" fill="#1F3A5F" />
          <path d="M32 30H58L63 114H27L32 30Z" fill="#FFFDF8" />
          <path d="M29.5 76H60.5L61.5 92H28.5L29.5 76Z" fill="#E8604C" />
          <rect x="33" y="14" width="24" height="14" rx="2" fill="#1F3A5F" />
          <circle cx="45" cy="21" r="4" fill="#F2B84B" />
          <path d="M31 14L45 2L59 14H31Z" fill="#E8604C" />
        </g>

        {/* Center Sailing Container Ship */}
        <ContainerShipSvgGroup x={644} y={108} scale={1.15} />

        {/* Right Dock Pier & Harbor Crane */}
        <g transform="translate(1310, 44)">
          <rect x="65" y="12" width="12" height="114" rx="2" fill="#1F3A5F" />
          <rect x="10" y="18" width="90" height="8" rx="2" fill="#E8604C" />
          <rect x="28" y="26" width="3" height="28" fill="#1F3A5F" />
          <rect x="0" y="114" width="130" height="14" rx="2" fill="#1F3A5F" />
        </g>

        {/* Layered Ocean Waves (Back wave sea-light, Front wave sea-deep) */}
        <g className="animate-wave-back">
          <path
            d="M0 164 Q45 148 90 164 T180 164 T270 164 T360 164 T450 164 T540 164 T630 164 T720 164 T810 164 T900 164 T990 164 T1080 164 T1170 164 T1260 164 T1350 164 T1440 164 T1530 164 T1620 164 V210 H0 Z"
            fill="var(--sea-light)"
            fillOpacity="0.72"
          />
        </g>
        <g className="animate-wave-front">
          <path
            d="M0 176 Q45 162 90 176 T180 176 T270 176 T360 176 T450 176 T540 176 T630 176 T720 176 T810 176 T900 176 T990 176 T1080 176 T1170 176 T1260 176 T1350 176 T1440 176 T1530 176 T1620 176 V210 H0 Z"
            fill="var(--sea-deep)"
          />
        </g>
      </svg>
    </div>
  );
}

export function DashboardFleetIllustration({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 430 196"
        className="h-full w-full"
        preserveAspectRatio="xMidYMax slice"
        fill="none"
      >
        {/* Distant hills */}
        <path
          d="M0 144 Q110 118 220 142 T430 138 V196 H0 Z"
          fill="var(--hills)"
        />
        {/* Sun */}
        <circle cx="268" cy="60" r="24" fill="#F2B84B" />
        {/* Cloud */}
        <g className="animate-cloud-drift">
          <rect x="88" y="42" width="54" height="16" rx="8" fill="#FFFDF8" />
          <rect x="102" y="34" width="28" height="12" rx="6" fill="#FFFDF8" />
        </g>

        {/* Container Ship */}
        <ContainerShipSvgGroup x={56} y={96} scale={0.98} />

        {/* Right Lighthouse */}
        <g transform="translate(362, 54)">
          <polygon
            points="8,14 -38,6 -38,28 8,20"
            fill="#F2B84B"
            className="animate-lighthouse-beam"
          />
          <path d="M12 22H28L32 90H8L12 22Z" fill="#FFFDF8" />
          <path d="M10 60H30L30.8 72H9.2L10 60Z" fill="#E8604C" />
          <rect x="13" y="10" width="14" height="10" rx="1.5" fill="#1F3A5F" />
          <circle cx="20" cy="15" r="2.8" fill="#F2B84B" />
          <path d="M11 10L20 2L29 10H11Z" fill="#E8604C" />
        </g>

        {/* Back & Front Waves */}
        <g className="animate-wave-back">
          <path
            d="M0 146 Q25 135 50 146 T100 146 T150 146 T200 146 T250 146 T300 146 T350 146 T400 146 T450 146 T500 146 T550 146 V196 H0 Z"
            fill="var(--sea-light)"
            fillOpacity="0.72"
          />
        </g>
        <g className="animate-wave-front">
          <path
            d="M0 158 Q25 148 50 158 T100 158 T150 158 T200 158 T250 158 T300 158 T350 158 T400 158 T450 158 T500 158 T550 158 V196 H0 Z"
            fill="var(--sea-deep)"
          />
        </g>
      </svg>
    </div>
  );
}

export function EmptyHarborIllustration({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 470 300"
        className="h-full w-full"
        preserveAspectRatio="xMidYMax slice"
        fill="none"
      >
        {/* Distant hills */}
        <path
          d="M0 218 Q130 185 260 214 T470 208 V300 H0 Z"
          fill="var(--hills)"
        />
        {/* Sun */}
        <circle cx="268" cy="108" r="26" fill="#F2B84B" />
        {/* Cloud */}
        <g className="animate-cloud-drift">
          <rect x="116" y="138" width="54" height="16" rx="8" fill="#FFFDF8" />
          <rect x="128" y="130" width="28" height="12" rx="6" fill="#FFFDF8" />
        </g>

        {/* Crane lifting dashed ghost container */}
        <g transform="translate(26, 98)">
          <rect x="28" y="34" width="6" height="84" fill="#1F3A5F" />
          <rect x="28" y="34" width="106" height="6" rx="2" fill="#1F3A5F" />
          <g className="animate-crane-lift">
            <line
              x1="106"
              y1="40"
              x2="106"
              y2="68"
              stroke="#4B5A6B"
              strokeWidth="2"
            />
            <rect
              x="88"
              y="68"
              width="36"
              height="24"
              rx="4"
              stroke="var(--line-soft)"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
          </g>
          {/* Pier deck */}
          <rect x="0" y="114" width="144" height="10" rx="2" fill="#8C7355" />
          <rect x="20" y="124" width="6" height="22" fill="#6F5A40" />
          <rect x="112" y="124" width="6" height="22" fill="#6F5A40" />
        </g>

        {/* Ghost dashed ship hull silhouette */}
        <path
          d="M-30 222H128L120 236H-22L-30 222Z"
          stroke="var(--line-soft)"
          strokeWidth="2"
          strokeDasharray="5 5"
        />

        {/* Right Lighthouse */}
        <g transform="translate(384, 126)">
          <polygon
            points="10,16 -44,6 -44,30 10,22"
            fill="#F2B84B"
            className="animate-lighthouse-beam"
          />
          <path d="M12 24H30L35 96H7L12 24Z" fill="#FFFDF8" />
          <path d="M9.5 64H32.5L33.5 76H8.5L9.5 64Z" fill="#E8604C" />
          <rect x="13" y="11" width="16" height="11" rx="1.5" fill="#1F3A5F" />
          <circle cx="21" cy="16.5" r="3" fill="#F2B84B" />
          <path d="M11 11L21 2L31 11H11Z" fill="#E8604C" />
        </g>

        {/* Waves */}
        <g className="animate-wave-back">
          <path
            d="M0 226 Q28 214 56 226 T112 226 T168 226 T224 226 T280 226 T336 226 T392 226 T448 226 T504 226 T560 226 V300 H0 Z"
            fill="var(--sea-light)"
            fillOpacity="0.72"
          />
        </g>
        <g className="animate-wave-front">
          <path
            d="M0 238 Q28 228 56 238 T112 238 T168 238 T224 238 T280 238 T336 238 T392 238 T448 238 T504 238 T560 238 V300 H0 Z"
            fill="var(--sea-deep)"
          />
        </g>
      </svg>
    </div>
  );
}

export function LoadingShipIllustration({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 380 196"
        className="h-full w-full"
        preserveAspectRatio="xMidYMax slice"
        fill="none"
      >
        <circle cx="258" cy="58" r="24" fill="#F2B84B" />
        <g className="animate-cloud-drift">
          <rect x="86" y="42" width="52" height="15" rx="7.5" fill="#FFFDF8" />
          <rect x="100" y="34" width="26" height="11" rx="5.5" fill="#FFFDF8" />
        </g>

        <g className="animate-ship-sail">
          <ContainerShipSvgGroup
            x={30}
            y={98}
            scale={0.95}
            bobClass="animate-ship-bob-fast"
          />
        </g>

        <g className="animate-wave-back">
          <path
            d="M0 144 Q25 133 50 144 T100 144 T150 144 T200 144 T250 144 T300 144 T350 144 T400 144 T450 144 T500 144 V196 H0 Z"
            fill="var(--sea-light)"
            fillOpacity="0.72"
          />
        </g>
        <g className="animate-wave-front">
          <path
            d="M0 156 Q25 146 50 156 T100 156 T150 156 T200 156 T250 156 T300 156 T350 156 T400 156 T450 156 T500 156 V196 H0 Z"
            fill="var(--sea-deep)"
          />
        </g>
      </svg>
    </div>
  );
}

export function MiniShipTileIllustration({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative h-full w-full overflow-hidden rounded-[20px] bg-[var(--sky)] select-none ${className}`}
    >
      <svg
        viewBox="0 0 260 110"
        className="h-full w-full"
        preserveAspectRatio="xMidYMax slice"
        fill="none"
      >
        <path
          d="M0 80 Q65 62 130 78 T260 76 V110 H0 Z"
          fill="var(--hills)"
        />
        <circle cx="218" cy="28" r="14" fill="#F2B84B" />
        <ContainerShipSvgGroup x={50} y={32} scale={0.78} />
        <g className="animate-wave-back">
          <path
            d="M0 80 Q22 72 44 80 T88 80 T132 80 T176 80 T220 80 T264 80 T308 80 T352 80 V110 H0 Z"
            fill="var(--sea-light)"
            fillOpacity="0.72"
          />
        </g>
        <g className="animate-wave-front">
          <path
            d="M0 88 Q22 81 44 88 T88 88 T132 88 T176 88 T220 88 T264 88 T308 88 T352 88 V110 H0 Z"
            fill="var(--sea-deep)"
          />
        </g>
      </svg>
    </div>
  );
}

export function LayeredShipHullIllustration({
  activeDeck,
  onSelectDeck,
  compact = false,
}: {
  activeDeck?: string | null;
  onSelectDeck?: (deck: string) => void;
  compact?: boolean;
}) {
  const decks = [
    {
      id: "Frontend",
      color: "#E8604C",
      d: "M12 52 H178 L173 67 H17 Z",
      dotX: 158,
      dotY: 59.5,
    },
    {
      id: "Backend",
      color: "#F2B84B",
      d: "M17 67 H173 L168 82 H22 Z",
      dotX: 153,
      dotY: 74.5,
    },
    {
      id: "Database",
      color: "#6FA287",
      d: "M22 82 H168 L163 97 H27 Z",
      dotX: 148,
      dotY: 89.5,
    },
    {
      id: "Hosting & DNS",
      color: "#3E7CB1",
      d: "M27 97 H163 L157 112 H33 Z",
      dotX: 143,
      dotY: 104.5,
    },
  ];

  return (
    <svg
      viewBox="0 0 190 120"
      className={compact ? "h-20 w-auto" : "h-36 w-auto"}
      fill="none"
      aria-hidden={onSelectDeck ? undefined : "true"}
    >
      {/* Cabin box + mast + coral pennant */}
      <rect
        x="72"
        y="32"
        width="46"
        height="20"
        rx="2"
        fill="#FFFDF8"
        stroke="var(--border)"
        strokeWidth="1.5"
      />
      <rect x="93" y="8" width="2.5" height="24" fill="#1F3A5F" />
      <path d="M95.5 9L119 16L95.5 23V9Z" fill="#E8604C" />

      {decks.map((deck) => {
        const isActive = activeDeck === deck.id;
        return (
          <g
            key={deck.id}
            onClick={onSelectDeck ? () => onSelectDeck(deck.id) : undefined}
            onMouseEnter={onSelectDeck ? () => onSelectDeck(deck.id) : undefined}
            className={onSelectDeck ? "cursor-pointer transition-opacity" : ""}
            opacity={activeDeck && !isActive ? 0.72 : 1}
          >
            <path d={deck.d} fill={deck.color} />
            <circle cx={deck.dotX} cy={deck.dotY} r="3" fill="#FFFDF8" />
          </g>
        );
      })}
    </svg>
  );
}

export function GhostShipHullIllustration({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 220 90"
      className={`pointer-events-none select-none ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="52"
        y="8"
        width="32"
        height="20"
        rx="3"
        stroke="var(--line-soft)"
        strokeWidth="2"
        strokeDasharray="4 4"
      />
      <rect
        x="92"
        y="8"
        width="32"
        height="20"
        rx="3"
        stroke="var(--line-soft)"
        strokeWidth="2"
        strokeDasharray="4 4"
      />
      <rect
        x="132"
        y="8"
        width="32"
        height="20"
        rx="3"
        stroke="var(--line-soft)"
        strokeWidth="2"
        strokeDasharray="4 4"
      />
      <path
        d="M22 36H198L178 78H42L22 36Z"
        stroke="var(--line-soft)"
        strokeWidth="2"
        strokeDasharray="5 5"
      />
    </svg>
  );
}

export function LayerFlagIcon({
  color,
  className = "",
}: {
  color: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 46 54"
      width="42"
      height="50"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="6" y="4" width="3.5" height="46" rx="1.75" fill="#1F3A5F" />
      <circle cx="7.75" cy="4" r="3" fill="#1F3A5F" />
      <path d="M9.5 8H42L36 17L42 26H9.5V8Z" fill={color} />
    </svg>
  );
}

/**
 * Desaturated Fog / Storm Harbor scene for Error States (Concept C Section 8).
 */
export function StormHarborIllustration({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative w-full overflow-hidden rounded-t-[20px] bg-[#C8D2DB] select-none ${className}`}
    >
      <svg
        viewBox="0 0 560 150"
        className="block h-[130px] w-full"
        preserveAspectRatio="xMidYMax slice"
        fill="none"
      >
        {/* Fog hills */}
        <path
          d="M0 106 Q140 82 290 104 T560 98 V150 H0 Z"
          fill="#AEBBC7"
        />
        {/* Fog clouds */}
        <g className="animate-cloud-drift">
          <rect x="64" y="28" width="90" height="22" rx="11" fill="#E3E8ED" />
          <rect x="330" y="34" width="110" height="20" rx="10" fill="#DDE4EB" />
        </g>
        {/* Lighthouse with coral warning beam */}
        <g transform="translate(418, 22)">
          <polygon
            points="12,18 -120,2 -120,42 12,26"
            fill="#E8604C"
            fillOpacity="0.48"
            className="animate-lighthouse-beam"
          />
          <path d="M12 24H30L35 96H7L12 24Z" fill="#FFFDF8" />
          <path d="M9.5 60H32.5L33.5 72H8.5L9.5 60Z" fill="#E8604C" />
          <rect x="13" y="11" width="16" height="11" rx="1.5" fill="#1F3A5F" />
          <circle cx="21" cy="16.5" r="3.2" fill="#E8604C" />
          <path d="M11 11L21 2L31 11H11Z" fill="#E8604C" />
        </g>
        {/* Stormy waves */}
        <g className="animate-wave-back">
          <path
            d="M0 112 Q35 100 70 112 T140 112 T210 112 T280 112 T350 112 T420 112 T490 112 T560 112 T630 112 T700 112 V150 H0 Z"
            fill="#6B7C8F"
            fillOpacity="0.7"
          />
        </g>
        <g className="animate-wave-front">
          <path
            d="M0 122 Q35 112 70 122 T140 122 T210 122 T280 122 T350 122 T420 122 T490 122 T560 122 T630 122 T700 122 V150 H0 Z"
            fill="#1F3A5F"
          />
        </g>
      </svg>
    </div>
  );
}

export function AuthHarborIllustration({
  variant = "desktop",
  mode = "sign-in",
  className = "",
}: {
  variant?: "desktop" | "compact";
  mode?: "sign-in" | "sign-up";
  className?: string;
}) {
  const isSignUp = mode === "sign-up";

  if (variant === "compact") {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none select-none overflow-hidden ${className}`}
      >
        <svg
          viewBox="0 0 360 116"
          className="block h-auto w-full"
          preserveAspectRatio="xMidYMid meet"
          fill="none"
        >
          <defs>
            <pattern
              id={`auth-grid-compact-${mode}`}
              width="18"
              height="18"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M18 0H0V18"
                stroke="#CFE3EC"
                strokeOpacity="0.1"
                strokeWidth="1"
              />
            </pattern>
          </defs>

          <rect width="360" height="116" fill="#132640" />
          <rect
            width="360"
            height="116"
            fill={`url(#auth-grid-compact-${mode})`}
          />

          {/* Registration ticks */}
          <path
            d="M14 14V22M14 14H22M346 14V22M346 14H338"
            stroke="#F2B84B"
            strokeOpacity="0.55"
            strokeWidth="1.2"
          />

          {isSignUp ? (
            <>
              {/* Compact Dry-Dock Slipway Gantry + Modular Stack Plates */}
              <g transform="translate(26, 22)">
                <rect x="6" y="4" width="6" height="68" rx="2" fill="#2F6699" />
                <rect x="118" y="4" width="6" height="68" rx="2" fill="#2F6699" />
                <rect x="2" y="4" width="126" height="6" rx="2" fill="#5B95C4" />
                <line
                  x1="65"
                  y1="10"
                  x2="65"
                  y2="28"
                  stroke="#F2B84B"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
                <rect
                  x="26"
                  y="28"
                  width="78"
                  height="11"
                  rx="3.5"
                  fill="#E8604C"
                />
                <rect
                  x="22"
                  y="42"
                  width="86"
                  height="11"
                  rx="3.5"
                  fill="#F2B84B"
                />
                <rect
                  x="18"
                  y="56"
                  width="94"
                  height="11"
                  rx="3.5"
                  fill="#6FA287"
                />
                <rect
                  x="0"
                  y="72"
                  width="130"
                  height="4"
                  rx="2"
                  fill="#CFE3EC"
                  fillOpacity="0.35"
                />
              </g>

              {/* Connected Berth Nodes */}
              <path
                d="M168 58H218M218 58L244 34M218 58L244 58M218 58L244 82"
                stroke="#7FB2D8"
                strokeWidth="1.4"
                className="animate-harbor-dash"
              />
              <circle cx="218" cy="58" r="5" fill="#1F3A5F" stroke="#E8604C" strokeWidth="2" />
              {[
                { y: 34, label: "HOST", color: "#E8604C" },
                { y: 58, label: "DATA", color: "#6FA287" },
                { y: 82, label: "AUTH", color: "#7FB2D8" },
              ].map((node) => (
                <g key={node.label} transform={`translate(248, ${node.y - 10})`}>
                  <rect
                    width="84"
                    height="20"
                    rx="6"
                    fill="#1B3354"
                    stroke={node.color}
                    strokeOpacity="0.7"
                    strokeWidth="1.2"
                  />
                  <circle cx="11" cy="10" r="3" fill={node.color} />
                  <text
                    x="20"
                    y="13"
                    fill="#FFFDF8"
                    fontFamily="ui-monospace, monospace"
                    fontSize="8.5"
                    letterSpacing="0.06em"
                  >
                    {node.label}
                  </text>
                </g>
              ))}
            </>
          ) : (
            <>
              {/* Compact Nautical Compass & Layered Blueprint Stack */}
              <g transform="translate(68, 58)">
                <circle
                  r="34"
                  stroke="#5B95C4"
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                />
                <circle
                  r="22"
                  stroke="#7FB2D8"
                  strokeOpacity="0.65"
                  strokeWidth="1.2"
                />
                <path
                  d="M0 -30L6 0L0 30L-6 0Z"
                  fill="#FFFDF8"
                  fillOpacity="0.16"
                />
                <polygon points="0,-28 5,0 -5,0" fill="#E8604C" />
                <polygon points="0,28 5,0 -5,0" fill="#5B95C4" />
                <circle r="4" fill="#F2B84B" />
              </g>

              <path
                d="M110 58H160"
                stroke="#F2B84B"
                strokeWidth="1.4"
                className="animate-harbor-dash"
              />

              {/* Compact 4-Layer Blueprint Stack Plates */}
              {[
                { y: 20, w: 124, label: "UI LAYER", dot: "#E8604C" },
                { y: 40, w: 138, label: "API HOST", dot: "#F2B84B" },
                { y: 60, w: 152, label: "POSTGRES", dot: "#6FA287" },
                { y: 80, w: 166, label: "ZERO SECRETS", dot: "#7FB2D8" },
              ].map((row) => (
                <g key={row.label} transform={`translate(166, ${row.y})`}>
                  <rect
                    width={row.w}
                    height="15"
                    rx="4"
                    fill="#1B3354"
                    stroke="#5B95C4"
                    strokeOpacity="0.45"
                    strokeWidth="1"
                  />
                  <circle cx="10" cy="7.5" r="2.8" fill={row.dot} />
                  <text
                    x="18"
                    y="10.5"
                    fill="#FFFDF8"
                    fontFamily="ui-monospace, monospace"
                    fontSize="8"
                    letterSpacing="0.06em"
                  >
                    {row.label}
                  </text>
                </g>
              ))}
            </>
          )}
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 460 212"
        className="block h-auto w-full"
        preserveAspectRatio="xMidYMid meet"
        fill="none"
      >
        <defs>
          <pattern
            id={`auth-grid-desktop-${mode}`}
            width="20"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M20 0H0V20"
              stroke="#CFE3EC"
              strokeOpacity="0.1"
              strokeWidth="1"
            />
          </pattern>
        </defs>

        <rect width="460" height="212" fill="#132640" />
        <rect
          width="460"
          height="212"
          fill={`url(#auth-grid-desktop-${mode})`}
        />

        {/* Blueprint Corner Brackets & Monospace Technical Stamps */}
        <path
          d="M16 24V16H24M436 16H444V24M16 188V196H24M436 196H444V188"
          stroke="#F2B84B"
          strokeOpacity="0.55"
          strokeWidth="1.4"
        />
        <text
          x="26"
          y="30"
          fill="#7FB2D8"
          fillOpacity="0.7"
          fontFamily="ui-monospace, monospace"
          fontSize="8.5"
          letterSpacing="0.08em"
        >
          {isSignUp ? "SLIPWAY BLUEPRINT · MULTI-TENANT" : "HARBOR BLUEPRINT · N 06°27'"}
        </text>
        <text
          x="432"
          y="30"
          textAnchor="end"
          fill="#F2B84B"
          fillOpacity="0.75"
          fontFamily="ui-monospace, monospace"
          fontSize="8.5"
          letterSpacing="0.08em"
        >
          0 CREDENTIALS
        </text>

        {isSignUp ? (
          <>
            {/* Left: Precision Dry-Dock Slipway Gantry */}
            <g transform="translate(28, 46)">
              {/* Gantry Frame */}
              <rect x="10" y="10" width="7" height="122" rx="2" fill="#2F6699" />
              <rect x="174" y="10" width="7" height="122" rx="2" fill="#2F6699" />
              <rect x="4" y="8" width="184" height="8" rx="3" fill="#5B95C4" />
              <circle cx="96" cy="12" r="4.5" fill="#F2B84B" />

              {/* Hoist Cables */}
              <line
                x1="70"
                y1="16"
                x2="70"
                y2="46"
                stroke="#F2B84B"
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
              <line
                x1="122"
                y1="16"
                x2="122"
                y2="46"
                stroke="#F2B84B"
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />

              {/* Modular Stack Decks */}
              <g className="animate-crane-lift">
                <rect
                  x="42"
                  y="44"
                  width="108"
                  height="18"
                  rx="5"
                  fill="#E8604C"
                />
                <circle cx="55" cy="53" r="3" fill="#FFFDF8" />
                <text
                  x="64"
                  y="56"
                  fill="#FFFDF8"
                  fontFamily="ui-monospace, monospace"
                  fontSize="8.5"
                  letterSpacing="0.06em"
                >
                  FRONTEND HOST
                </text>
              </g>

              <rect x="34" y="70" width="124" height="18" rx="5" fill="#F2B84B" />
              <circle cx="47" cy="79" r="3" fill="#1F3A5F" />
              <text
                x="56"
                y="82"
                fill="#1F3A5F"
                fontFamily="ui-monospace, monospace"
                fontSize="8.5"
                fontWeight="700"
                letterSpacing="0.06em"
              >
                BACKEND API
              </text>

              <rect x="26" y="94" width="140" height="18" rx="5" fill="#6FA287" />
              <circle cx="39" cy="103" r="3" fill="#FFFDF8" />
              <text
                x="48"
                y="106"
                fill="#FFFDF8"
                fontFamily="ui-monospace, monospace"
                fontSize="8.5"
                letterSpacing="0.06em"
              >
                POSTGRES LEDGER
              </text>

              {/* Berth Rail Base */}
              <rect
                x="0"
                y="126"
                width="192"
                height="6"
                rx="3"
                fill="#CFE3EC"
                fillOpacity="0.28"
              />
              <text
                x="14"
                y="142"
                fill="#7FB2D8"
                fontFamily="ui-monospace, monospace"
                fontSize="7.5"
              >
                BERTH 01
              </text>
              <text
                x="136"
                y="142"
                fill="#7FB2D8"
                fontFamily="ui-monospace, monospace"
                fontSize="7.5"
              >
                ISOLATED TENANT
              </text>
            </g>

            {/* Right: Architectural Vector Fan-Out to Stack Nodes */}
            <path
              d="M226 112H272M272 112L302 68M272 112L302 98M272 112L302 128M272 112L302 158"
              stroke="#7FB2D8"
              strokeOpacity="0.7"
              strokeWidth="1.5"
              className="animate-harbor-dash"
            />
            <circle
              cx="272"
              cy="112"
              r="7"
              fill="#1F3A5F"
              stroke="#E8604C"
              strokeWidth="2.5"
            />

            {[
              { y: 56, name: "DOMAIN & DNS", color: "#7FB2D8" },
              { y: 86, name: "HOSTING STACK", color: "#E8604C" },
              { y: 116, name: "RENEWAL RADAR", color: "#F2B84B" },
              { y: 146, name: "MCP SYNC", color: "#6FA287" },
            ].map((item) => (
              <g key={item.name} transform={`translate(306, ${item.y})`}>
                <rect
                  width="126"
                  height="22"
                  rx="7"
                  fill="#1B3354"
                  stroke={item.color}
                  strokeOpacity="0.65"
                  strokeWidth="1.2"
                />
                <circle cx="12" cy="11" r="3.5" fill={item.color} />
                <text
                  x="22"
                  y="14"
                  fill="#FFFDF8"
                  fontFamily="ui-monospace, monospace"
                  fontSize="8.5"
                  letterSpacing="0.05em"
                >
                  {item.name}
                </text>
              </g>
            ))}
          </>
        ) : (
          <>
            {/* Left: Nautical Compass & Radar Bearing Dial */}
            <g transform="translate(106, 114)">
              <circle
                r="58"
                stroke="#5B95C4"
                strokeOpacity="0.3"
                strokeWidth="1.2"
                strokeDasharray="5 5"
              />
              <circle
                r="42"
                stroke="#7FB2D8"
                strokeOpacity="0.55"
                strokeWidth="1.4"
              />
              <circle
                r="22"
                stroke="#F2B84B"
                strokeOpacity="0.35"
                strokeWidth="1"
              />

              {/* Cardinal Ticks */}
              <path
                d="M0 -64V-54M0 54V64M-64 0H-54M54 0H64"
                stroke="#CFE3EC"
                strokeOpacity="0.6"
                strokeWidth="1.4"
              />

              {/* Compass Star */}
              <polygon points="0,-46 8,0 -8,0" fill="#E8604C" />
              <polygon points="0,46 8,0 -8,0" fill="#3E7CB1" />
              <polygon points="30,0 0,6 0,-6" fill="#FFFDF8" fillOpacity="0.22" />
              <polygon points="-30,0 0,6 0,-6" fill="#FFFDF8" fillOpacity="0.22" />
              <circle r="5.5" fill="#F2B84B" />
              <circle r="2.2" fill="#132640" />
            </g>

            {/* Signal Link from Compass to Stack Architecture Deck */}
            <path
              d="M172 114H222M222 114L242 66M222 114L242 98M222 114L242 130M222 114L242 162"
              stroke="#F2B84B"
              strokeOpacity="0.7"
              strokeWidth="1.5"
              className="animate-harbor-dash"
            />
            <circle cx="222" cy="114" r="5" fill="#F2B84B" />

            {/* Right: Layered Stack Blueprint Plates */}
            {[
              { y: 54, w: 186, tag: "FRONTEND", name: "TanStack · Vercel", dot: "#E8604C" },
              { y: 86, w: 186, tag: "BACKEND", name: "Workers · Hono", dot: "#F2B84B" },
              { y: 118, w: 186, tag: "DATABASE", name: "Neon · Postgres", dot: "#6FA287" },
              { y: 150, w: 186, tag: "GUARD", name: "Secret Check Pass", dot: "#7FB2D8" },
            ].map((plate) => (
              <g key={plate.tag} transform={`translate(246, ${plate.y})`}>
                <rect
                  width={plate.w}
                  height="24"
                  rx="7"
                  fill="#1B3354"
                  stroke="#5B95C4"
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                />
                <rect
                  x="0"
                  y="0"
                  width="5"
                  height="24"
                  rx="2.5"
                  fill={plate.dot}
                />
                <text
                  x="13"
                  y="15"
                  fill="#7FB2D8"
                  fontFamily="ui-monospace, monospace"
                  fontSize="7.5"
                  letterSpacing="0.06em"
                >
                  {plate.tag}
                </text>
                <text
                  x="68"
                  y="15"
                  fill="#FFFDF8"
                  fontFamily="system-ui, sans-serif"
                  fontSize="9.5"
                  fontWeight="600"
                >
                  {plate.name}
                </text>
              </g>
            ))}
          </>
        )}
      </svg>
    </div>
  );
}

