interface ShipYardMarkProps {
  className?: string;
  size?: number;
  variant?: "badge" | "light" | "dark";
}

/**
 * Flat-fill Harbor Control container ship emblem matching `/favicon.svg`.
 * - `badge`: Navy rounded tile with cream hull & cargo containers (default)
 * - `light`: Floating ship mark tuned for warm cream headers
 * - `dark`: Floating ship mark tuned for deep navy sidebar / banners
 */
export function ShipYardMark({
  className = "",
  size = 28,
  variant = "badge",
}: ShipYardMarkProps) {
  if (variant === "light") {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 40 32"
        width={size}
        height={Math.round((size * 32) / 40)}
        fill="none"
        aria-hidden="true"
        className={className}
      >
        <rect x="8" y="4" width="7" height="6" rx="1" fill="#F2B84B" />
        <rect x="16" y="4" width="7" height="6" rx="1" fill="#E8604C" />
        <rect x="8" y="11" width="7" height="5" rx="1" fill="#6FA287" />
        <rect x="16" y="11" width="7" height="5" rx="1" fill="#3E7CB1" />
        <rect x="24" y="7" width="6" height="9" rx="1" fill="#FFFFFF" stroke="#1F3A5F" strokeWidth="1.2" />
        <rect x="26" y="3" width="2.6" height="4" rx="0.6" fill="#E8604C" />
        <path
          d="M3 16H37L33 24.5C32.4 25.6 31.3 26.2 30 26.2H9.6C8.3 26.2 7.2 25.5 6.7 24.3L3 16Z"
          fill="#1F3A5F"
        />
        <path d="M4.8 20.2H35L33.9 22.5H5.8L4.8 20.2Z" fill="#E8604C" />
      </svg>
    );
  }

  if (variant === "dark") {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 40 32"
        width={size}
        height={Math.round((size * 32) / 40)}
        fill="none"
        aria-hidden="true"
        className={className}
      >
        <rect x="8" y="4" width="7" height="6" rx="1" fill="#F2B84B" />
        <rect x="16" y="4" width="7" height="6" rx="1" fill="#E8604C" />
        <rect x="8" y="11" width="7" height="5" rx="1" fill="#6FA287" />
        <rect x="16" y="11" width="7" height="5" rx="1" fill="#7FB2D8" />
        <rect x="24" y="7" width="6" height="9" rx="1" fill="#FFFDF8" />
        <rect x="26" y="3" width="2.6" height="4" rx="0.6" fill="#E8604C" />
        <path
          d="M3 16H37L33 24.5C32.4 25.6 31.3 26.2 30 26.2H9.6C8.3 26.2 7.2 25.5 6.7 24.3L3 16Z"
          fill="#FFFDF8"
        />
        <path d="M4.8 20.2H35L33.9 22.5H5.8L4.8 20.2Z" fill="#E8604C" />
      </svg>
    );
  }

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
      <rect width="44" height="44" rx="11" fill="#1F3A5F" />
      <rect x="11" y="13" width="7" height="6" rx="1" fill="#F2B84B" />
      <rect x="19" y="13" width="7" height="6" rx="1" fill="#E8604C" />
      <rect x="11" y="20" width="7" height="5" rx="1" fill="#6FA287" />
      <rect x="19" y="20" width="7" height="5" rx="1" fill="#7FB2D8" />
      <rect x="27" y="16" width="5" height="9" rx="1" fill="#FFFDF8" />
      <rect x="28.5" y="12" width="2.5" height="4" rx="0.6" fill="#E8604C" />
      <path
        d="M6 25H38L34.5 32.5C34 33.4 33 34 32 34H11.5C10.4 34 9.4 33.3 9 32.3L6 25Z"
        fill="#FFFDF8"
      />
      <path d="M7.6 29H36.2L35.1 31.3H8.6L7.6 29Z" fill="#E8604C" />
    </svg>
  );
}
