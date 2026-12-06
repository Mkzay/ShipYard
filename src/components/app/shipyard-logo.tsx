interface ShipYardMarkProps {
  className?: string;
  size?: number;
}

/**
 * Geometric ShipYard brand emblem matching `/favicon.svg`.
 * Renders an editorial harbor gantry & vessel hull mark in forest ink and parchment.
 */
export function ShipYardMark({ className = "", size = 28 }: ShipYardMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="32" height="32" rx="8" fill="#1C4532" />
      <rect
        x="2.25"
        y="2.25"
        width="27.5"
        height="27.5"
        rx="6"
        stroke="#F7F5F0"
        strokeOpacity="0.16"
        strokeWidth="1"
      />
      <path
        d="M8.5 11.5H23.5M12 11.5V20.5M20 11.5V20.5"
        stroke="#F7F5F0"
        strokeOpacity="0.45"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M16 7.5L22.5 13.5L16 17.5L9.5 13.5L16 7.5Z"
        fill="#F7F5F0"
      />
      <path
        d="M7.5 19.25L16 24.5L24.5 19.25"
        stroke="#E8DFD1"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="13" r="1.65" fill="#1C4532" />
    </svg>
  );
}
