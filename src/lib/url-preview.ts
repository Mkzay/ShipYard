import { extractPublicHostname, getSiteFaviconUrl } from "@/lib/site-icon";

export interface UrlPreviewData {
  url: string;
  hostname: string;
  title: string | null;
  description: string | null;
  imageUrl: string | null;
  faviconUrl: string | null;
  screenshotUrl: string | null;
}

const META_TAG_RE = /<meta\b[^>]*>/gi;
const ATTR_RE =
  /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
const TITLE_TAG_RE = /<title\b[^>]*>([\s\S]*?)<\/title>/i;

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&#x27;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&nbsp;/gi, " ");
}

function cleanText(raw: string | null | undefined, maxLength: number): string | null {
  if (!raw) return null;
  const normalized = decodeHtmlEntities(raw).replace(/\s+/g, " ").trim();
  if (!normalized) return null;
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength - 3).trimEnd()}...`;
}

/**
 * Normalizes a user-supplied deployment URL into a canonical public HTTP(S) URL.
 * Rejects localhost, `.local`, private IPv4 ranges, and non-HTTP schemes.
 */
export function normalizePublicPreviewUrl(
  rawUrl: string | null | undefined,
): { url: string; hostname: string } | null {
  const hostname = extractPublicHostname(rawUrl);
  if (!hostname || !rawUrl) {
    return null;
  }

  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    parsed.hash = "";
    return {
      url: parsed.toString(),
      hostname,
    };
  } catch {
    return null;
  }
}

/**
 * Builds an automatic screenshot fallback URL for a validated public deployment URL.
 */
export function getSafeScreenshotFallbackUrl(
  rawUrl: string | null | undefined,
): string | null {
  const normalized = normalizePublicPreviewUrl(rawUrl);
  if (!normalized) {
    return null;
  }
  return `https://s0.wp.com/mshots/v1/${encodeURIComponent(normalized.url)}?w=960&h=540`;
}

function parseTagAttributes(tag: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  ATTR_RE.lastIndex = 0;
  let match: RegExpExecArray | null = ATTR_RE.exec(tag);
  while (match !== null) {
    const key = match[1]?.toLowerCase();
    const val = match[2] ?? match[3] ?? match[4] ?? "";
    if (key) {
      attrs[key] = val;
    }
    match = ATTR_RE.exec(tag);
  }
  return attrs;
}

function resolvePublicAssetUrl(
  candidate: string | null | undefined,
  baseUrl: string,
): string | null {
  if (!candidate) return null;
  const trimmed = decodeHtmlEntities(candidate).trim();
  if (!trimmed) return null;

  try {
    const resolved = new URL(trimmed, baseUrl).toString();
    return extractPublicHostname(resolved) ? resolved : null;
  } catch {
    return null;
  }
}

/**
 * Extracts Open Graph, Twitter Card, and HTML title/description metadata from an HTML head slice.
 */
export function parseHtmlPreviewMeta(
  html: string,
  finalUrl: string,
): {
  title: string | null;
  description: string | null;
  imageUrl: string | null;
} {
  const metaMap = new Map<string, string>();
  META_TAG_RE.lastIndex = 0;
  let match: RegExpExecArray | null = META_TAG_RE.exec(html);
  while (match !== null) {
    const attrs = parseTagAttributes(match[0]);
    const key = (attrs.property ?? attrs.name ?? "").trim().toLowerCase();
    const content = attrs.content?.trim();
    if (key && content && !metaMap.has(key)) {
      metaMap.set(key, content);
    }
    match = META_TAG_RE.exec(html);
  }

  const rawHtmlTitle = html.match(TITLE_TAG_RE)?.[1] ?? null;

  const title = cleanText(
    metaMap.get("og:title") ?? metaMap.get("twitter:title") ?? rawHtmlTitle,
    140,
  );
  const description = cleanText(
    metaMap.get("og:description") ??
      metaMap.get("twitter:description") ??
      metaMap.get("description"),
    220,
  );
  const imageUrl =
    resolvePublicAssetUrl(metaMap.get("og:image"), finalUrl) ??
    resolvePublicAssetUrl(metaMap.get("og:image:secure_url"), finalUrl) ??
    resolvePublicAssetUrl(metaMap.get("twitter:image"), finalUrl) ??
    resolvePublicAssetUrl(metaMap.get("twitter:image:src"), finalUrl);

  return { title, description, imageUrl };
}

/**
 * Constructs a baseline UrlPreviewData object when remote HTML metadata is unavailable.
 */
export function buildBaselineUrlPreview(
  rawUrl: string | null | undefined,
): UrlPreviewData | null {
  const normalized = normalizePublicPreviewUrl(rawUrl);
  if (!normalized) return null;

  return {
    url: normalized.url,
    hostname: normalized.hostname,
    title: null,
    description: null,
    imageUrl: null,
    faviconUrl: getSiteFaviconUrl(normalized.url, 64),
    screenshotUrl: getSafeScreenshotFallbackUrl(normalized.url),
  };
}
