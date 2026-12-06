import { describe, expect, it } from "vitest";
import {
  buildBaselineUrlPreview,
  getSafeScreenshotFallbackUrl,
  normalizePublicPreviewUrl,
  parseHtmlPreviewMeta,
} from "@/lib/url-preview";

describe("normalizePublicPreviewUrl", () => {
  it("normalizes valid HTTPS deployment URLs and strips hashes", () => {
    expect(normalizePublicPreviewUrl("https://wishcanvas.app/home#top")).toEqual({
      url: "https://wishcanvas.app/home",
      hostname: "wishcanvas.app",
    });
  });

  it("rejects localhost, private IPs, and unsafe protocols", () => {
    expect(normalizePublicPreviewUrl("http://localhost:3000")).toBeNull();
    expect(normalizePublicPreviewUrl("http://192.168.1.25/app")).toBeNull();
    expect(normalizePublicPreviewUrl("javascript:alert(1)")).toBeNull();
    expect(normalizePublicPreviewUrl("not a url")).toBeNull();
  });
});

describe("getSafeScreenshotFallbackUrl", () => {
  it("creates an mshots screenshot URL for public domains", () => {
    expect(getSafeScreenshotFallbackUrl("https://shipyard.mkzay.workers.dev")).toBe(
      "https://s0.wp.com/mshots/v1/https%3A%2F%2Fshipyard.mkzay.workers.dev%2F?w=960&h=540",
    );
  });

  it("returns null for non-public targets", () => {
    expect(getSafeScreenshotFallbackUrl("http://127.0.0.1:8787")).toBeNull();
  });
});

describe("parseHtmlPreviewMeta", () => {
  it("extracts OG tags regardless of attribute order and resolves relative images", () => {
    const html = `
      <!doctype html>
      <html>
        <head>
          <meta content="WishCanvas &amp; Gifts" property="og:title" />
          <meta name="description" content="Fallback description" />
          <meta property="og:description" content="Create keepsakes &quot;together&quot; online." />
          <meta property="og:image" content="/og-card.png" />
          <title>HTML Title</title>
        </head>
      </html>
    `;

    expect(parseHtmlPreviewMeta(html, "https://wishcanvas.app/projects")).toEqual({
      title: "WishCanvas & Gifts",
      description: 'Create keepsakes "together" online.',
      imageUrl: "https://wishcanvas.app/og-card.png",
    });
  });

  it("falls back to <title> and blocks private og:image hosts", () => {
    const html = `
      <html>
        <head>
          <title>Private Guard Check</title>
          <meta property="og:image" content="http://127.0.0.1/secret.png" />
          <meta name="twitter:image" content="https://cdn.example.com/card.jpg" />
        </head>
      </html>
    `;

    expect(parseHtmlPreviewMeta(html, "https://example.com")).toEqual({
      title: "Private Guard Check",
      description: null,
      imageUrl: "https://cdn.example.com/card.jpg",
    });
  });
});

describe("buildBaselineUrlPreview", () => {
  it("populates favicon and screenshot fallback URLs for public links", () => {
    const baseline = buildBaselineUrlPreview("https://wishcanvas.app");
    expect(baseline).not.toBeNull();
    expect(baseline?.hostname).toBe("wishcanvas.app");
    expect(baseline?.faviconUrl).toContain("wishcanvas.app");
    expect(baseline?.screenshotUrl).toContain("s0.wp.com/mshots/v1");
  });
});
