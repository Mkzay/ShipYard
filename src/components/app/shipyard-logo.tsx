import { useId } from "react";

interface ShipYardMarkProps {
  className?: string;
  size?: number;
}

/**
 * Dimensional ShipYard brand emblem matching `/favicon.svg`.
 * Renders an Indigo bevel container with layered modular decks, hull sweep, and a Citrus signal beacon.
 */
export function ShipYardMark({ className = "", size = 28 }: ShipYardMarkProps) {
  const gradId = useId();

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 44 44"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="0"
          y1="0"
          x2="44"
          y2="44"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#4A47E5" />
          <stop offset="100%" stopColor="#28259B" />
        </linearGradient>
      </defs>
      <rect width="44" height="44" rx="12" fill={`url(#${gradId})`} />
      <rect
        x="1.5"
        y="1.5"
        width="41"
        height="41"
        rx="10.5"
        stroke="#FFFFFF"
        strokeOpacity="0.24"
        strokeWidth="1"
      />
      <path d="M11 19L22 12.5L33 19L22 25.5L11 19Z" fill="#FFFFFF" />
      <path
        d="M11 24.5L22 31L33 24.5"
        stroke="#FFFFFF"
        strokeOpacity="0.9"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.5 29.5L22 34L29.5 29.5"
        stroke="#F26419"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="32.5"
        cy="11.5"
        r="4.5"
        fill="#F26419"
        stroke="#28259B"
        strokeWidth="1.6"
      />
    </svg>
  );
}
