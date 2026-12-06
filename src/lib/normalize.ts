/**
 * Normalize a service name for duplicate-prevention matching ("Neon" vs "neon").
 */
export function normalizeServiceName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}
