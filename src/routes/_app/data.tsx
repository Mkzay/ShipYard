import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowsLeftRight, GearSix } from "@phosphor-icons/react";
import { DataManagementPanel } from "@/components/data/data-management-panel";

export const Route = createFileRoute("/_app/data")({
  component: ImportExportPage,
});

function ImportExportPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
            <ArrowsLeftRight size={14} weight="bold" aria-hidden="true" />
            <span>Standalone data tools</span>
          </div>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Import &amp; Export
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-ink-muted">
            Migrate once from Notion CSV exports, seed confirmed spec projects,
            or download CSV backups anytime.
          </p>
        </div>

        <Link
          to="/settings"
          search={{ tab: "profile" }}
          className="tactile-press inline-flex items-center gap-1.5 self-start rounded-xl border border-border-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:border-primary hover:text-primary sm:self-auto"
        >
          <GearSix size={14} weight="bold" aria-hidden="true" />
          <span>Open Settings Hub</span>
        </Link>
      </div>

      <DataManagementPanel />
    </div>
  );
}
