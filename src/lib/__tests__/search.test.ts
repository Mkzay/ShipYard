import { describe, expect, it } from "vitest";
import { filterSearchIndex, type WorkspaceSearchIndex } from "@/lib/search";

const SAMPLE_INDEX: WorkspaceSearchIndex = {
  todayLagos: "2026-12-06",
  projects: [
    {
      id: "p1",
      name: "WishCanvas",
      description: "AI gifting & wishlist board",
      status: "live",
      category: "Consumer",
      techStack: [
        { name: "TanStack Start", category: "frontend" },
        { name: "TypeScript", category: "language" },
      ],
    },
    {
      id: "p2",
      name: "NeonNotes",
      description: "Lightweight markdown notes",
      status: "building",
      category: "Productivity",
    },
    {
      id: "p3",
      name: "My Wishbox",
      description: "Wishlist companion experiment",
      status: "idea",
      category: "Consumer",
    },
    {
      id: "p4",
      name: "Wahala",
      description: "Incident status feed",
      status: "live",
      category: "Ops",
    },
    {
      id: "p5",
      name: "Orbit",
      description: "Developer portfolio",
      status: "done",
      category: "Personal",
    },
  ],
  services: [
    {
      id: "s1",
      name: "Neon",
      kind: "database",
      notes: "Serverless Postgres",
      projectCount: 4,
    },
    {
      id: "s2",
      name: "Cloudflare Workers",
      kind: "host",
      notes: "Edge runtime",
      projectCount: 2,
    },
    {
      id: "s3",
      name: "Paystack",
      kind: "payments",
      notes: "NGN checkout",
      projectCount: 3,
    },
    {
      id: "s4",
      name: "Resend",
      kind: "email",
      notes: "Transactional email",
      projectCount: 2,
    },
    {
      id: "s5",
      name: "PostHog",
      kind: "monitoring",
      notes: "Analytics",
      projectCount: 1,
    },
  ],
  dates: [
    {
      id: "d1",
      date: "2026-12-10",
      type: "domain_expiry",
      note: "Renew wishcanvas.com domain",
      projectName: "WishCanvas",
      serviceName: "Cloudflare Workers",
    },
    {
      id: "d2",
      date: "2026-12-20",
      type: "plan_review",
      note: "Audit Neon free tier storage",
      projectName: null,
      serviceName: "Neon",
    },
    {
      id: "d3",
      date: "2027-01-05",
      type: "other",
      note: "Verify Paystack settlement schedule",
      projectName: "Wahala",
      serviceName: "Paystack",
    },
    {
      id: "d4",
      date: "2027-02-01",
      type: "domain_expiry",
      note: "Renew orbit.dev domain",
      projectName: "Orbit",
      serviceName: null,
    },
  ],
};

describe("filterSearchIndex", () => {
  it("returns bounded overview slices when query is blank", () => {
    const res = filterSearchIndex(SAMPLE_INDEX, "   ");
    expect(res.projects).toHaveLength(4);
    expect(res.services).toHaveLength(4);
    expect(res.dates).toHaveLength(3);
  });

  it("ranks prefix matches ahead of substring matches for projects and services", () => {
    const projectRes = filterSearchIndex(SAMPLE_INDEX, "wish");
    expect(projectRes.projects.map((p) => p.name)).toEqual([
      "WishCanvas",
      "My Wishbox",
    ]);

    const neonRes = filterSearchIndex(SAMPLE_INDEX, "neon");
    expect(neonRes.projects.map((p) => p.name)).toEqual(["NeonNotes"]);
    expect(neonRes.services.map((s) => s.name)).toEqual(["Neon"]);
    expect(neonRes.dates.map((d) => d.id)).toEqual(["d2"]);
  });

  it("matches projects by category and status and services by kind or notes", () => {
    const liveProjects = filterSearchIndex(SAMPLE_INDEX, "live");
    expect(liveProjects.projects.map((p) => p.name)).toEqual([
      "Wahala",
      "WishCanvas",
    ]);

    const byTechTag = filterSearchIndex(SAMPLE_INDEX, "tanstack");
    expect(byTechTag.projects.map((p) => p.name)).toEqual(["WishCanvas"]);

    const paymentServices = filterSearchIndex(SAMPLE_INDEX, "ngn checkout");
    expect(paymentServices.services.map((s) => s.name)).toEqual(["Paystack"]);
  });

  it("matches dates by note, date string, project name, and service name", () => {
    const byProject = filterSearchIndex(SAMPLE_INDEX, "wahala");
    expect(byProject.dates.map((d) => d.id)).toEqual(["d3"]);

    const byDateStr = filterSearchIndex(SAMPLE_INDEX, "2027-01");
    expect(byDateStr.dates.map((d) => d.id)).toEqual(["d3"]);
  });

  it("returns empty arrays when nothing matches", () => {
    const res = filterSearchIndex(SAMPLE_INDEX, "zzz-nonexistent-query");
    expect(res.projects).toEqual([]);
    expect(res.services).toEqual([]);
    expect(res.dates).toEqual([]);
  });
});
