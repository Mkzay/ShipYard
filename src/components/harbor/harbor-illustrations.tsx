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
  className = "",
}: {
  variant?: "desktop" | "compact";
  className?: string;
}) {
  if (variant === "compact") {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none select-none overflow-hidden ${className}`}
      >
        <svg
          viewBox="0 0 360 130"
          className="block h-[112px] w-full sm:h-[128px]"
          preserveAspectRatio="xMidYMax slice"
          fill="none"
        >
          <path
            d="M0 92 Q90 70 190 88 T360 84 V130 H0 Z"
            fill="var(--hills)"
          />
          <circle cx="298" cy="34" r="16" fill="#F2B84B" />
          <g className="animate-cloud-drift">
            <rect x="116" y="24" width="44" height="12" rx="6" fill="#FFFDF8" />
            <rect x="128" y="18" width="22" height="10" rx="5" fill="#FFFDF8" />
          </g>
          {/* Compact Lighthouse */}
          <g transform="translate(26, 26)">
            <polygon
              points="14,12 -30,2 -30,24 14,17"
              fill="#F2B84B"
              className="animate-lighthouse-beam"
            />
            <path d="M12 18H26L30 72H8L12 18Z" fill="#FFFDF8" />
            <path d="M10 46H28L28.8 56H9.2L10 46Z" fill="#E8604C" />
            <rect x="13" y="8" width="12" height="9" rx="1.5" fill="#1F3A5F" />
            <circle cx="19" cy="12.5" r="2.4" fill="#F2B84B" />
            <path d="M11 8L19 1L27 8H11Z" fill="#E8604C" />
          </g>
          <ContainerShipSvgGroup x={144} y={50} scale={0.78} />
          <g className="animate-wave-back">
            <path
              d="M0 94 Q24 85 48 94 T96 94 T144 94 T192 94 T240 94 T288 94 T336 94 T384 94 T432 94 T480 94 V130 H0 Z"
              fill="var(--sea-light)"
              fillOpacity="0.72"
            />
          </g>
          <g className="animate-wave-front">
            <path
              d="M0 103 Q24 95 48 103 T96 103 T144 103 T192 103 T240 103 T288 103 T336 103 T384 103 T432 103 T480 103 V130 H0 Z"
              fill="var(--sea-deep)"
            />
          </g>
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
        viewBox="0 0 460 190"
        className="block h-[168px] w-full xl:h-[190px]"
        preserveAspectRatio="xMidYMax slice"
        fill="none"
      >
        <path
          d="M0 134 Q115 104 240 130 T460 126 V190 H0 Z"
          fill="var(--hills)"
        />
        <circle cx="380" cy="48" r="22" fill="#F2B84B" />
        <g className="animate-cloud-drift">
          <rect x="132" y="34" width="54" height="15" rx="7.5" fill="#FFFDF8" />
          <rect x="146" y="26" width="28" height="11" rx="5.5" fill="#FFFDF8" />
          <rect x="278" y="48" width="42" height="12" rx="6" fill="#FFFDF8" />
        </g>

        {/* Left Lighthouse */}
        <g transform="translate(34, 34)">
          <polygon
            points="16,14 -38,2 -38,28 16,20"
            fill="#F2B84B"
            className="animate-lighthouse-beam"
          />
          <rect x="10" y="96" width="32" height="14" rx="2" fill="#1F3A5F" />
          <path d="M14 22H34L38 96H10L14 22Z" fill="#FFFDF8" />
          <path d="M12 62H36L37 74H11L12 62Z" fill="#E8604C" />
          <rect x="15" y="10" width="18" height="11" rx="1.5" fill="#1F3A5F" />
          <circle cx="24" cy="15.5" r="3" fill="#F2B84B" />
          <path d="M13 10L24 1L35 10H13Z" fill="#E8604C" />
        </g>

        {/* Center Sailing Container Ship */}
        <ContainerShipSvgGroup x={148} y={84} scale={1.04} />

        {/* Right Dock Pier Silhouette */}
        <g transform="translate(392, 62)">
          <rect x="34" y="6" width="7" height="72" rx="1.5" fill="#1F3A5F" />
          <rect x="4" y="10" width="52" height="5" rx="1.5" fill="#E8604C" />
          <rect x="16" y="15" width="2" height="18" fill="#1F3A5F" />
          <rect x="0" y="72" width="68" height="10" rx="1.5" fill="#1F3A5F" />
        </g>

        {/* Ocean Wave Layers */}
        <g className="animate-wave-back">
          <path
            d="M0 140 Q28 128 56 140 T112 140 T168 140 T224 140 T280 140 T336 140 T392 140 T448 140 T504 140 T560 140 V190 H0 Z"
            fill="var(--sea-light)"
            fillOpacity="0.72"
          />
        </g>
        <g className="animate-wave-front">
          <path
            d="M0 152 Q28 142 56 152 T112 152 T168 152 T224 152 T280 152 T336 152 T392 152 T448 152 T504 152 T560 152 V190 H0 Z"
            fill="var(--sea-deep)"
          />
        </g>
      </svg>
    </div>
  );
}

