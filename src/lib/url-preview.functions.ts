import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth.functions";
import { extractPublicHostname } from "@/lib/site-icon";
import {
  buildBaselineUrlPreview,
  normalizePublicPreviewUrl,
  parseHtmlPreviewMeta,
  type UrlPreviewData,
} from "@/lib/url-preview";

const MAX_HTML_BYTES = 65536;
const FETCH_TIMEOUT_MS = 4500;

export type UrlPreviewResult =
  | { ok: false; error: string }
  | { ok: true; preview: UrlPreviewData };

async function readHtmlSlice(response: Response): Promise<string> {
  if (!response.body) {
    return "";
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: false });
  let bytesRead = 0;
  let html = "";

  try {
    while (bytesRead < MAX_HTML_BYTES) {
      const { value, done } = await reader.read();
      if (done || !value) break;

      const remaining = MAX_HTML_BYTES - bytesRead;
      const chunk = value.byteLength > remaining ? value.subarray(0, remaining) : value;
      bytesRead += chunk.byteLength;
      html += decoder.decode(chunk, { stream: true });

      if (html.toLowerCase().includes("</head>")) {
        break;
      }
    }
    html += decoder.decode();
  } finally {
    try {
      await reader.cancel();
    } catch {
      // Ignore stream cancellation errors.
    }
  }

  return html;
}

export const getUrlPreviewFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((data: { url: string }) => data)
  .handler(async ({ data }): Promise<UrlPreviewResult> => {
    const normalized = normalizePublicPreviewUrl(data.url);
    if (!normalized) {
      return { ok: false, error: "URL must be a public HTTP(S) address." };
    }

    const baseline = buildBaselineUrlPreview(normalized.url);
    if (!baseline) {
      return { ok: false, error: "URL must be a public HTTP(S) address." };
    }

    try {
      const response = await fetch(normalized.url, {
        method: "GET",
        redirect: "follow",
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        headers: {
          "user-agent":
            "ShipYardPreviewBot/1.0 (+https://shipyard.mkzay.workers.dev)",
          accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.1",
        },
      });

      const finalUrl = response.url || normalized.url;
      const finalHostname = extractPublicHostname(finalUrl);
      if (!finalHostname) {
        return { ok: true, preview: baseline };
      }

      const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";
      if (
        !contentType.includes("text/html") &&
        !contentType.includes("application/xhtml+xml")
      ) {
        return { ok: true, preview: baseline };
      }

      const html = await readHtmlSlice(response);
      if (!html) {
        return { ok: true, preview: baseline };
      }

      const meta = parseHtmlPreviewMeta(html, finalUrl);
      return {
        ok: true,
        preview: {
          ...baseline,
          title: meta.title,
          description: meta.description,
          imageUrl: meta.imageUrl,
        },
      };
    } catch {
      return { ok: true, preview: baseline };
    }
  });
