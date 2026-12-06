import { describe, expect, it } from "vitest";
import {
  getRouteBackLabel,
  pushRouteHistoryEntry,
  type RouteHistoryEntry,
} from "@/lib/nav-history";

describe("getRouteBackLabel", () => {
  it("maps Shipyard routes to clear Harbor labels", () => {
    expect(getRouteBackLabel("/dashboard")).toBe("Overview");
    expect(getRouteBackLabel("/projects")).toBe("Projects");
    expect(getRouteBackLabel("/projects/")).toBe("Projects");
    expect(getRouteBackLabel("/projects/123")).toBe("Project");
    expect(getRouteBackLabel("/services")).toBe("Services");
    expect(getRouteBackLabel("/services/abc")).toBe("Service");
    expect(getRouteBackLabel("/dates")).toBe("Important Dates");
  });
});

describe("pushRouteHistoryEntry", () => {
  it("keeps updated filter/page params in place without duplicating entries", () => {
    let stack: RouteHistoryEntry[] = [];
    stack = pushRouteHistoryEntry(stack, {
      pathname: "/projects",
      searchStr: "",
      label: "Projects",
    });
    stack = pushRouteHistoryEntry(stack, {
      pathname: "/projects",
      searchStr: "?page=2",
      label: "Projects",
    });
    stack = pushRouteHistoryEntry(stack, {
      pathname: "/projects/p1",
      searchStr: "",
      label: "Project",
    });

    expect(stack).toHaveLength(2);
    expect(stack[0]).toEqual({
      pathname: "/projects",
      searchStr: "?page=2",
      label: "Projects",
    });
  });

  it("tracks origin across overview -> detail and pops cleanly on back", () => {
    let stack: RouteHistoryEntry[] = [];
    stack = pushRouteHistoryEntry(stack, {
      pathname: "/dashboard",
      searchStr: "",
      label: "Overview",
    });
    stack = pushRouteHistoryEntry(stack, {
      pathname: "/projects/p1",
      searchStr: "",
      label: "Project",
    });
    expect(stack.map((s) => s.label)).toEqual(["Overview", "Project"]);

    stack = pushRouteHistoryEntry(stack, {
      pathname: "/dashboard",
      searchStr: "",
      label: "Overview",
    });
    expect(stack.map((s) => s.label)).toEqual(["Overview"]);
  });
});
