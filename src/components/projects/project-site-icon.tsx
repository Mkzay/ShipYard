import { useState } from "react";
import { Globe } from "@phosphor-icons/react";
import { getSiteFaviconUrl } from "@/lib/site-icon";

interface ProjectSiteIconProps {
  url: string | null | undefined;
  name: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES: Record<
  NonNullable<ProjectSiteIconProps["size"]>,
  { box: string; img: string; icon: number; faviconPx: 32 | 64 | 128 }
> = {
  sm: { box: "h-6 w-6 rounded-md", img: "h-3.5 w-3.5 rounded-[3px]", icon: 13, faviconPx: 32 },
  md: { box: "h-8 w-8 rounded-lg", img: "h-5 w-5 rounded-[4px]", icon: 16, faviconPx: 64 },
  lg: { box: "h-10 w-10 rounded-xl", img: "h-6 w-6 rounded-md", icon: 19, faviconPx: 64 },
};

/**
 * Displays a website favicon for a project's live URL, falling back cleanly to a subtle globe icon.
 */
export function ProjectSiteIcon({
  url,
  name,
  size = "md",
  className = "",
}: ProjectSiteIconProps) {
  const spec = SIZE_CLASSES[size];
  const faviconUrl = getSiteFaviconUrl(url, spec.faviconPx);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(faviconUrl) && failedSrc !== faviconUrl;

  return (
    <span
      title={faviconUrl ? `${name} site icon` : `${name} (no live site icon)`}
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden border border-border bg-paper text-ink-muted ${spec.box} ${className}`}
    >
      {showImage && faviconUrl ? (
        <img
          src={faviconUrl}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(faviconUrl)}
          className={`object-contain ${spec.img}`}
        />
      ) : (
        <Globe size={spec.icon} weight="regular" aria-hidden="true" />
      )}
    </span>
  );
}
