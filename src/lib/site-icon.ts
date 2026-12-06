const PRIVATE_IPV4_PATTERN =
  /^(127\.|10\.|192\.168\.|0\.0\.0\.0$|169\.254\.|172\.(1[6-9]|2\d|3[0-1])\.)/;

/**
 * Extracts a clean public hostname from a user-supplied URL for safe favicon lookup.
 * Returns null for invalid URLs, non-HTTP(S) schemes, localhost, `.local`, and private IPs.
 */
export function extractPublicHostname(
  rawUrl: string | null | undefined,
): string | null {
  if (!rawUrl) {
    return null;
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return null;
  }

  const hostname = parsed.hostname.toLowerCase().replace(/\.$/, "");
  if (!hostname || hostname.length > 253) {
    return null;
  }

  if (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal") ||
    hostname === "::1" ||
    hostname === "[::1]" ||
    PRIVATE_IPV4_PATTERN.test(hostname)
  ) {
    return null;
  }

  if (!hostname.includes(".")) {
    return null;
  }

  return hostname;
}

/**
 * Returns a favicon lookup URL for a public website URL, or null when unavailable.
 */
export function getSiteFaviconUrl(
  rawUrl: string | null | undefined,
  size: 32 | 64 | 128 = 64,
): string | null {
  const hostname = extractPublicHostname(rawUrl);
  if (!hostname) {
    return null;
  }

  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=${size}`;
}
