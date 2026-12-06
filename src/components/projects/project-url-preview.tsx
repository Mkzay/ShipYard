import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowSquareOut, Globe } from "@phosphor-icons/react";
import { ProjectSiteIcon } from "@/components/projects/project-site-icon";
import {
  buildBaselineUrlPreview,
  normalizePublicPreviewUrl,
  type UrlPreviewData,
} from "@/lib/url-preview";
import { getUrlPreviewFn } from "@/lib/url-preview.functions";

interface ProjectUrlPreviewProps {
  url: string | null | undefined;
  name: string;
  variant?: "card" | "detail" | "compact";
  className?: string;
}

type ImageStage = "og" | "screenshot" | "fallback";

const previewCache = new Map<string, UrlPreviewData>();
const inFlightCache = new Map<string, Promise<UrlPreviewData | null>>();

function getInitialStage(preview: UrlPreviewData | null): ImageStage {
  if (preview?.imageUrl) return "og";
  if (preview?.screenshotUrl) return "screenshot";
  return "fallback";
}

/**
 * Displays a live URL preview card for public deployed project URLs using
 * Open Graph metadata with an automatic screenshot fallback and Harbor card fallback.
 */
export function ProjectUrlPreview({
  url,
  name,
  variant = "card",
  className = "",
}: ProjectUrlPreviewProps) {
  const fetchPreview = useServerFn(getUrlPreviewFn);
  const normalized = normalizePublicPreviewUrl(url);
  const targetUrl = normalized?.url ?? null;

  const [preview, setPreview] = useState<UrlPreviewData | null>(() =>
    targetUrl ? (previewCache.get(targetUrl) ?? null) : null,
  );
  const [loading, setLoading] = useState<boolean>(() =>
    Boolean(targetUrl && !previewCache.has(targetUrl)),
  );
  const [imgStage, setImgStage] = useState<ImageStage>(() =>
    getInitialStage(targetUrl ? (previewCache.get(targetUrl) ?? null) : null),
  );
  const [imgLoaded, setImgLoaded] = useState(false);

  useEffect(() => {
    if (!targetUrl) {
      setPreview(null);
      setLoading(false);
      setImgStage("fallback");
      setImgLoaded(false);
      return;
    }

    const cached = previewCache.get(targetUrl);
    if (cached) {
      setPreview(cached);
      setLoading(false);
      setImgStage(getInitialStage(cached));
      setImgLoaded(false);
      return;
    }

    let cancelled = false;
    setPreview(buildBaselineUrlPreview(targetUrl));
    setLoading(true);
    setImgLoaded(false);

    let pending = inFlightCache.get(targetUrl);
    if (!pending) {
      pending = fetchPreview({ data: { url: targetUrl } })
        .then((res) => {
          if (res.ok) {
            previewCache.set(targetUrl, res.preview);
            return res.preview;
          }
          return null;
        })
        .catch(() => null)
        .finally(() => {
          inFlightCache.delete(targetUrl);
        });
      inFlightCache.set(targetUrl, pending);
    }

    void pending.then((resolved) => {
      if (cancelled) return;
      const nextPreview = resolved ?? buildBaselineUrlPreview(targetUrl);
      if (resolved) {
        previewCache.set(targetUrl, resolved);
      }
      setPreview(nextPreview);
      setImgStage(getInitialStage(nextPreview));
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [targetUrl, fetchPreview]);

  if (!normalized) {
    return null;
  }

  const effectivePreview = preview ?? buildBaselineUrlPreview(normalized.url);
  const displayTitle = effectivePreview?.title || name;
  const displayDescription = effectivePreview?.description ?? null;
  const activeImgSrc =
    imgStage === "og" && effectivePreview?.imageUrl
      ? effectivePreview.imageUrl
      : imgStage === "screenshot" && effectivePreview?.screenshotUrl
        ? effectivePreview.screenshotUrl
        : null;

  function advanceImageStage() {
    setImgLoaded(false);
    setImgStage((prev) => {
      if (prev === "og" && effectivePreview?.screenshotUrl) {
        return "screenshot";
      }
      return "fallback";
    });
  }

  if (variant === "compact") {
    return (
      <div
        className={`flex items-center gap-3 rounded-[12px] border border-border bg-well/65 p-2.5 ${className}`}
      >
        <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-[8px] border border-border bg-[var(--map-bg)]">
          {loading ? (
            <div className="harbor-skeleton h-full w-full" aria-hidden="true" />
          ) : activeImgSrc ? (
            <>
              {!imgLoaded ? (
                <div className="harbor-skeleton absolute inset-0" aria-hidden="true" />
              ) : null}
              <img
                src={activeImgSrc}
                alt={`${name} preview`}
                loading="lazy"
                referrerPolicy="no-referrer"
                onLoad={() => setImgLoaded(true)}
                onError={advanceImageStage}
                className={`h-full w-full object-cover object-top transition-opacity duration-200 ${
                  imgLoaded ? "opacity-100" : "opacity-0"
                }`}
              />
            </>
          ) : (
            <div className="flex h-full w-full items-center justify-center text-ink-muted">
              <ProjectSiteIcon url={normalized.url} name={name} size="sm" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <ProjectSiteIcon url={normalized.url} name={name} size="sm" />
            <p className="truncate text-xs font-semibold text-ink">
              {displayTitle}
            </p>
          </div>
          <p className="mt-0.5 truncate font-mono text-[10px] text-ink-muted">
            {normalized.hostname}
          </p>
        </div>

        <a
          href={normalized.url}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open ${name} in a new tab`}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-[var(--card)] text-ink-muted hover:border-primary hover:text-primary"
        >
          <ArrowSquareOut size={14} weight="bold" aria-hidden="true" />
        </a>
      </div>
    );
  }

  if (variant === "detail") {
    return (
      <section className={`harbor-panel rounded-[20px] p-4 sm:p-5 ${className}`}>
        <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-[360px_1fr]">
          <a
            href={normalized.url}
            target="_blank"
            rel="noreferrer"
            className="group block overflow-hidden rounded-[14px] border border-border bg-[var(--map-bg)] transition-colors hover:border-[var(--coral)]"
          >
            <div className="flex items-center justify-between gap-2 border-b border-border/80 bg-well/75 px-3 py-2">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full bg-[var(--sage)]"
                />
                <ProjectSiteIcon url={normalized.url} name={name} size="sm" />
                <span className="truncate font-mono text-[11px] text-ink-muted">
                  {normalized.hostname}
                </span>
              </div>
              <ArrowSquareOut
                size={13}
                weight="bold"
                className="shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--coral)]"
                aria-hidden="true"
              />
            </div>

            <div className="relative aspect-[16/10] w-full overflow-hidden bg-paper">
              {loading ? (
                <div className="harbor-skeleton h-full w-full" aria-hidden="true" />
              ) : activeImgSrc ? (
                <>
                  {!imgLoaded ? (
                    <div className="harbor-skeleton absolute inset-0" aria-hidden="true" />
                  ) : null}
                  <img
                    src={activeImgSrc}
                    alt={`${name} live deployment preview`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onLoad={() => setImgLoaded(true)}
                    onError={advanceImageStage}
                    className={`h-full w-full object-cover object-top transition-opacity duration-300 ${
                      imgLoaded ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </>
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 px-5 text-center">
                  <ProjectSiteIcon url={normalized.url} name={name} size="lg" />
                  <p className="line-clamp-1 font-display text-base font-bold text-ink">
                    {displayTitle}
                  </p>
                  <p className="font-mono text-[11px] text-ink-muted">
                    {normalized.hostname}
                  </p>
                </div>
              )}
            </div>
          </a>

          <div className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-well px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-ink-muted">
                <Globe size={12} weight="bold" aria-hidden="true" />
                <span>Live Deployment Preview</span>
              </span>
              <span className="truncate font-mono text-xs text-ink-muted">
                {normalized.hostname}
              </span>
            </div>

            <div>
              <h3 className="font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
                {displayTitle}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-2)]">
                {displayDescription ??
                  "Deployed application linked cleanly to this project workspace."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={normalized.url}
                target="_blank"
                rel="noreferrer"
                className="btn-navy tactile-press inline-flex items-center gap-1.5 rounded-[12px] px-4 py-2 text-xs font-semibold"
              >
                <span>Open live deployment</span>
                <ArrowSquareOut size={14} weight="bold" aria-hidden="true" />
              </a>
              <span className="max-w-full truncate rounded-[8px] border border-border bg-well/70 px-2.5 py-1.5 font-mono text-[11px] text-ink-muted">
                {normalized.url}
              </span>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <a
      href={normalized.url}
      target="_blank"
      rel="noreferrer"
      className={`group block overflow-hidden rounded-[14px] border border-border bg-[var(--map-bg)] transition-colors hover:border-[var(--coral)] ${className}`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/80 bg-well/75 px-3 py-1.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--sage)]"
          />
          <ProjectSiteIcon url={normalized.url} name={name} size="sm" />
          <span className="truncate font-mono text-[10px] font-medium text-ink-muted">
            {normalized.hostname}
          </span>
        </div>
        <ArrowSquareOut
          size={12}
          weight="bold"
          className="shrink-0 text-ink-muted transition-colors group-hover:text-[var(--coral)]"
          aria-hidden="true"
        />
      </div>

      <div className="relative h-36 w-full overflow-hidden bg-paper">
        {loading ? (
          <div className="harbor-skeleton h-full w-full" aria-hidden="true" />
        ) : activeImgSrc ? (
          <>
            {!imgLoaded ? (
              <div className="harbor-skeleton absolute inset-0" aria-hidden="true" />
            ) : null}
            <img
              src={activeImgSrc}
              alt={`${name} live site preview`}
              loading="lazy"
              referrerPolicy="no-referrer"
              onLoad={() => setImgLoaded(true)}
              onError={advanceImageStage}
              className={`h-full w-full object-cover object-top transition-all duration-300 group-hover:scale-[1.01] ${
                imgLoaded ? "opacity-100" : "opacity-0"
              }`}
            />
          </>
        ) : (
          <div className="flex h-full w-full flex-col justify-between p-3.5">
            <div className="flex items-start gap-2.5">
              <ProjectSiteIcon url={normalized.url} name={name} size="md" />
              <div className="min-w-0">
                <p className="line-clamp-1 font-display text-sm font-bold text-ink">
                  {displayTitle}
                </p>
                <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-ink-muted">
                  {displayDescription ?? `Hosted at ${normalized.hostname}`}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 font-mono text-[10px] font-medium text-primary">
              <span>Visit deployment</span>
              <ArrowSquareOut size={11} weight="bold" aria-hidden="true" />
            </span>
          </div>
        )}
      </div>
    </a>
  );
}
