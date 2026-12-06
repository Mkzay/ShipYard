import { describe, expect, it } from "vitest";
import { extractPublicHostname, getSiteFaviconUrl } from "@/lib/site-icon";

describe("site icon resolution", () => {
  it("extracts public hostnames cleanly", () => {
    expect(extractPublicHostname("https://shipyard.mkzay.workers.dev/projects")).toBe(
      "shipyard.mkzay.workers.dev",
    );
    expect(extractPublicHostname("http://Example.COM.")).toBe("example.com");
  });

  it("rejects empty, invalid, non-http(s), localhost, and private IP addresses", () => {
    expect(extractPublicHostname(null)).toBeNull();
    expect(extractPublicHostname("")).toBeNull();
    expect(extractPublicHostname("not-a-url")).toBeNull();
    expect(extractPublicHostname("ftp://example.com")).toBeNull();
    expect(extractPublicHostname("http://localhost:3000")).toBeNull();
    expect(extractPublicHostname("http://app.localhost:8080")).toBeNull();
    expect(extractPublicHostname("http://127.0.0.1:8787")).toBeNull();
    expect(extractPublicHostname("http://192.168.1.42")).toBeNull();
    expect(extractPublicHostname("http://10.0.0.5")).toBeNull();
    expect(extractPublicHostname("http://172.16.0.1")).toBeNull();
    expect(extractPublicHostname("http://mybox.local")).toBeNull();
  });

  it("builds Google favicon proxy URLs only for public hostnames", () => {
    expect(getSiteFaviconUrl("https://vercel.com/dashboard", 64)).toBe(
      "https://www.google.com/s2/favicons?domain=vercel.com&sz=64",
    );
    expect(getSiteFaviconUrl("http://localhost:3000")).toBeNull();
  });
});
