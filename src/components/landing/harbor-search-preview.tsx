import { useState } from "react";
import { MagnifyingGlass } from "@phosphor-icons/react";

interface PreviewEntry {
  kind: "SERVICE" | "PROJECT";
  name: string;
  meta: string;
}

const PREVIEW_CATALOG: PreviewEntry[] = [
  { kind: "SERVICE", name: "Neon", meta: "database · 4 projects" },
  { kind: "SERVICE", name: "Next.js", meta: "frontend · 3 projects" },
  { kind: "PROJECT", name: "Provisions", meta: "done · uses Neon" },
  { kind: "SERVICE", name: "Vercel", meta: "host · 7 projects" },
  { kind: "SERVICE", name: "Better Auth", meta: "auth · 2 projects" },
  { kind: "SERVICE", name: "Render", meta: "host · 2 projects" },
  { kind: "PROJECT", name: "WishCanvas", meta: "live · Vercel, Neon, Gemini" },
  { kind: "PROJECT", name: "Bookbound", meta: "live · Next.js, Neon" },
  { kind: "SERVICE", name: "Supabase", meta: "database · 2 projects" },
];

export function HarborSearchPreview() {
  const [query, setQuery] = useState("ne");
  const trimmed = query.trim().toLowerCase();

  const matches = (
    trimmed
      ? PREVIEW_CATALOG.filter(
          (item) =>
            item.name.toLowerCase().includes(trimmed) ||
            item.meta.toLowerCase().includes(trimmed) ||
            item.kind.toLowerCase().includes(trimmed),
        )
      : PREVIEW_CATALOG
  ).slice(0, 4);

  return (
    <div className="mx-auto w-full max-w-[460px] rounded-[18px] border-[1.5px] border-[var(--border-in)] bg-[var(--card)] shadow-[0_24px_48px_-22px_rgba(31,58,95,0.22)]">
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <MagnifyingGlass
            size={15}
            weight="regular"
            className="shrink-0 text-[#6B7B8C]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Try live stack search preview"
            placeholder="Try typing vercel, neon, or wish..."
            className="w-full bg-transparent text-sm font-medium text-ink placeholder:text-[#6B7B8C] focus:outline-none"
          />
        </div>
        <kbd className="shrink-0 rounded-[6px] border border-border bg-well px-1.5 py-0.5 font-mono text-[11px] text-ink-muted">
          Ctrl K
        </kbd>
      </div>

      <div className="divide-y divide-border/70 px-2 py-1.5">
        {matches.length === 0 ? (
          <div className="px-3 py-4 text-center font-mono text-xs text-ink-muted">
            No sample entries match "{query}". Clear to inspect all.
          </div>
        ) : (
          matches.map((row) => (
            <div
              key={`${row.kind}-${row.name}`}
              className="flex items-center justify-between gap-3 rounded-[10px] px-3 py-2 text-left transition-colors hover:bg-[var(--paper)]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`w-[58px] shrink-0 font-mono text-[10px] font-medium uppercase tracking-[0.04em] ${
                    row.kind === "SERVICE"
                      ? "text-[#3E7CB1]"
                      : "text-[#B53B28]"
                  }`}
                >
                  {row.kind}
                </span>
                <span className="truncate font-sans text-sm font-semibold text-ink">
                  {row.name}
                </span>
              </div>
              <span className="shrink-0 font-mono text-[11px] text-ink-muted">
                {row.meta}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
