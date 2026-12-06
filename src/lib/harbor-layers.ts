import { getTodayInLagos } from "@/lib/dates.validation";
import type { StackLayer } from "@/lib/stack.validation";

export const HARBOR_LAYER_COLORS: Record<StackLayer, string> = {
  domain_dns: "#6B7C8F",
  frontend_host: "#E8604C",
  frontend_framework: "#E8604C",
  backend_host: "#F2B84B",
  database: "#6FA287",
  ai_provider: "#8E7CC3",
  email: "#3E7CB1",
  payments: "#1F3A5F",
  error_tracking: "#C46B6B",
  uptime_monitor: "#4FA6A0",
  auth: "#5B95C4",
  analytics: "#D68C45",
  other: "#6B7C8F",
};

export function getHarborLayerColor(layer: StackLayer): string {
  return HARBOR_LAYER_COLORS[layer] ?? "#6B7C8F";
}

export function slugifyProjectName(name: string): string {
  const slug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "project";
}

/**
 * Server-safe greeting + date string computed in Africa/Lagos so SSR and client never mismatch.
 */
export function getLagosGreetingAndDate(now: Date = new Date()): {
  greeting: string;
  dateLabel: string;
  todayYmd: string;
} {
  const todayYmd = getTodayInLagos(now);

  const hourStr = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    hour: "2-digit",
    hour12: false,
  }).format(now);
  const hour = Number(hourStr);

  const greeting =
    hour >= 5 && hour < 12
      ? "Good morning"
      : hour >= 12 && hour < 17
        ? "Good afternoon"
        : "Good evening";

  const weekday = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Lagos",
    weekday: "long",
  }).format(now);
  const day = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    day: "numeric",
  }).format(now);
  const month = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Lagos",
    month: "long",
  }).format(now);

  return {
    greeting,
    dateLabel: `${weekday}, ${day} ${month}`.toUpperCase(),
    todayYmd,
  };
}
