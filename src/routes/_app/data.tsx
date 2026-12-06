import { useId, useMemo, useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowsLeftRight,
  CheckCircle,
  DownloadSimple,
  Plant,
  UploadSimple,
  WarningCircle,
} from "@phosphor-icons/react";
import {
  SPEC_SEED_PROJECTS,
  parseProjectsCsv,
  parseStackCsv,
} from "@/lib/import-export";
import {
  exportWorkspaceCsvFn,
  importProjectsCsvFn,
  importStackCsvFn,
  seedStarterProjectsFn,
  type ExportTarget,
} from "@/lib/import-export.functions";

export const Route = createFileRoute("/_app/data")({
  component: ImportExportPage,
});

type ImportMode = "projects" | "stack";

function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

function ImportExportPage() {
  const router = useRouter();
  const seedStarter = useServerFn(seedStarterProjectsFn);
  const importProjects = useServerFn(importProjectsCsvFn);
  const importStack = useServerFn(importStackCsvFn);
  const exportCsv = useServerFn(exportWorkspaceCsvFn);

  const fileInputId = useId();
  const textareaId = useId();

  const [seedBusy, setSeedBusy] = useState(false);
  const [seedSummary, setSeedSummary] = useState<string | null>(null);
  const [seedError, setSeedError] = useState<string | null>(null);

  const [importMode, setImportMode] = useState<ImportMode>("projects");
  const [csvText, setCsvText] = useState("");
  const [importBusy, setImportBusy] = useState(false);
  const [importSummary, setImportSummary] = useState<string | null>(null);
  const [importServerError, setImportServerError] = useState<string | null>(
    null,
  );
  const [importRowErrors, setImportRowErrors] = useState<
    Array<{ rowNumber: number; label: string; error: string }>
  >([]);

  const [exportingTarget, setExportingTarget] = useState<ExportTarget | null>(
    null,
  );
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  const preview = useMemo(() => {
    if (!csvText.trim()) {
      return null;
    }
    if (importMode === "projects") {
      const res = parseProjectsCsv(csvText);
      return {
        mode: "projects" as const,
        headers: res.detectedHeaders,
        validCount: res.valid.length,
        errors: res.errors.map((e) => ({
          rowNumber: e.rowNumber,
          label: e.name,
          error: e.error,
        })),
        rows: res.valid.slice(0, 5).map((r) => ({
          primary: r.name,
          secondary: `${r.status} · ${r.size}${r.category ? ` · ${r.category}` : ""}`,
        })),
      };
    }

    const res = parseStackCsv(csvText);
    return {
      mode: "stack" as const,
      headers: res.detectedHeaders,
      validCount: res.valid.length,
      errors: res.errors,
      rows: res.valid.slice(0, 5).map((r) => ({
        primary: `${r.projectName} -> ${r.serviceName}`,
        secondary: `${r.layer}${r.customLayerLabel ? ` (${r.customLayerLabel})` : ""} · ${r.plan} · ${r.state}`,
      })),
    };
  }, [csvText, importMode]);

  async function handleSeedStarter() {
    setSeedBusy(true);
    setSeedSummary(null);
    setSeedError(null);
    try {
      const res = await seedStarter();
      await router.invalidate({ sync: true });
      setSeedSummary(
        `Seeded ${res.createdProjects} new projects (${res.existingProjects} already present), ${res.createdServices} new services, and ${res.createdEntries} new stack entries (${res.existingEntries} already matched).`,
      );
    } catch {
      setSeedError("Could not run starter seed. Try again.");
    } finally {
      setSeedBusy(false);
    }
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setCsvText(text);
    setImportSummary(null);
    setImportServerError(null);
    setImportRowErrors([]);
  }

  async function handleRunImport() {
    if (!csvText.trim()) return;
    setImportBusy(true);
    setImportSummary(null);
    setImportServerError(null);
    setImportRowErrors([]);

    try {
      if (importMode === "projects") {
        const res = await importProjects({ data: { csvText } });
        await router.invalidate({ sync: true });
        setImportSummary(
          `Projects import complete: ${res.created} created, ${res.updated} updated, ${res.errors.length} skipped.`,
        );
        setImportRowErrors(
          res.errors.map((err) => ({
            rowNumber: err.rowNumber,
            label: err.name,
            error: err.error,
          })),
        );
      } else {
        const res = await importStack({ data: { csvText } });
        await router.invalidate({ sync: true });
        setImportSummary(
          `Stack import complete: ${res.createdEntries} stack entries added (${res.existingEntries} already present), ${res.createdProjects} projects created, ${res.createdServices} services created, ${res.errors.length} skipped.`,
        );
        setImportRowErrors(res.errors);
      }
    } catch {
      setImportServerError("Import failed unexpectedly. Check CSV formatting.");
    } finally {
      setImportBusy(false);
    }
  }

  async function handleExport(target: ExportTarget) {
    setExportingTarget(target);
    setExportMessage(null);
    try {
      const res = await exportCsv({ data: { target } });
      downloadTextFile(res.filename, res.csv);
      setExportMessage(
        `Downloaded ${res.filename} (${res.rowCount} ${res.rowCount === 1 ? "row" : "rows"}).`,
      );
    } finally {
      setExportingTarget(null);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <div className="flex items-center gap-2 text-forest">
          <ArrowsLeftRight size={17} weight="regular" aria-hidden="true" />
          <span className="text-xs font-medium">Standalone data tools</span>
        </div>
        <h2 className="mt-1 font-serif text-2xl font-medium tracking-tight text-ink sm:text-3xl">
          Import & Export
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-ink-muted">
          Migrate once from Notion CSV exports, seed the confirmed projects from
          your spec, or download clean CSV backups anytime.
        </p>
      </div>

      {/* Section 1: Spec Starter Seed */}
      <section className="rounded-lg border border-border bg-surface p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Plant size={18} weight="regular" className="text-forest" aria-hidden="true" />
              <h3 className="font-serif text-lg font-medium text-ink">
                Spec starter seed ({SPEC_SEED_PROJECTS.length} known projects)
              </h3>
            </div>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-ink-muted">
              Idempotently populates WishCanvas, Provisions, Wahala, Imposter
              Game, ShipYard, Bookbound, Restaurant Hub, WearTo, HoardIt, Blog
              Site, Buy Me a Coke, EidRecap, and Orbit with confirmed stack
              entries. Safe to run multiple times without creating duplicates.
            </p>
          </div>

          <button
            type="button"
            disabled={seedBusy}
            onClick={handleSeedStarter}
            className="tactile-press inline-flex shrink-0 items-center gap-2 self-start rounded-md bg-forest px-4 py-2 text-sm font-medium text-paper hover:bg-forest-hover disabled:opacity-60 sm:self-auto"
          >
            <Plant size={16} weight="regular" aria-hidden="true" />
            <span>{seedBusy ? "Seeding..." : "Seed starter workspace"}</span>
          </button>
        </div>

        {seedSummary ? (
          <div className="mt-4 flex items-start gap-2 rounded-md border border-forest/25 bg-forest-soft px-3.5 py-2.5 text-xs text-forest">
            <CheckCircle size={16} weight="regular" className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{seedSummary}</span>
          </div>
        ) : null}

        {seedError ? (
          <div role="alert" className="mt-4 flex items-start gap-2 rounded-md border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-xs text-danger">
            <WarningCircle size={16} weight="regular" className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{seedError}</span>
          </div>
        ) : null}
      </section>

      {/* Section 2: Notion & CSV Import */}
      <section className="rounded-lg border border-border bg-surface p-6 space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <UploadSimple size={18} weight="regular" className="text-forest" aria-hidden="true" />
              <h3 className="font-serif text-lg font-medium text-ink">
                Notion & CSV import
              </h3>
            </div>
            <p className="mt-1 text-xs text-ink-muted">
              In Notion, open your Project Board or Tech Stack database, choose{" "}
              <strong className="font-medium text-ink">Export → Markdown & CSV</strong>,
              then upload or paste the CSV below. Matches by name so re-runs stay
              idempotent.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="CSV import target"
            className="flex gap-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={importMode === "projects"}
              onClick={() => {
                setImportMode("projects");
                setImportSummary(null);
                setImportRowErrors([]);
              }}
              className={`tactile-press rounded-md border px-3 py-1.5 text-xs font-medium ${
                importMode === "projects"
                  ? "border-forest bg-forest text-paper"
                  : "border-border bg-paper text-ink-muted hover:text-ink"
              }`}
            >
              Project Board CSV
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={importMode === "stack"}
              onClick={() => {
                setImportMode("stack");
                setImportSummary(null);
                setImportRowErrors([]);
              }}
              className={`tactile-press rounded-md border px-3 py-1.5 text-xs font-medium ${
                importMode === "stack"
                  ? "border-forest bg-forest text-paper"
                  : "border-border bg-paper text-ink-muted hover:text-ink"
              }`}
            >
              Tech Stack CSV
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-dashed border-border-strong bg-paper/60 px-4 py-3">
            <label htmlFor={fileInputId} className="text-xs font-medium text-ink">
              Choose a <code className="font-mono">.csv</code> file from disk
            </label>
            <input
              id={fileInputId}
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileSelect}
              className="w-full max-w-full min-w-0 text-xs text-ink-muted file:mr-3 file:rounded-md file:border file:border-border-strong file:bg-surface file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-ink hover:file:border-ink sm:w-auto"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={textareaId} className="text-xs font-medium text-ink">
              Or paste raw CSV text
            </label>
            <textarea
              id={textareaId}
              rows={6}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder={
                importMode === "projects"
                  ? "Order,Name,Status,Size,Category,Timebox,Next Step,Done Criteria,Ship By\n1,WishCanvas,Active,Big,Consumer,,Confirm domain,,"
                  : "Project,Layer,Service,Plan,State,Notes\nWishCanvas,Database,Neon,Free,Actual,Primary Postgres"
              }
              className="w-full rounded-md border border-border-strong bg-paper px-3.5 py-2.5 font-mono text-xs text-ink placeholder:text-ink-muted/60 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20"
            />
          </div>
        </div>

        {/* Dry-run preview */}
        {preview ? (
          <div className="rounded-md border border-border bg-paper/70 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-ink">
                Dry-run preview: {preview.validCount} ready to import
              </span>
              {preview.errors.length > 0 ? (
                <span className="font-medium text-danger tabular-nums">
                  {preview.errors.length} flagged (will skip)
                </span>
              ) : (
                <span className="text-forest">All rows passed Secret Guard</span>
              )}
            </div>

            {preview.headers.length > 0 ? (
              <p className="text-[11px] text-ink-muted">
                Columns detected: {preview.headers.join(", ")}
              </p>
            ) : null}

            {preview.rows.length > 0 ? (
              <div className="divide-y divide-border rounded border border-border bg-surface">
                {preview.rows.map((r, idx) => (
                  <div
                    key={`${r.primary}-${idx}`}
                    className="flex flex-col justify-between gap-1 px-3 py-2 text-xs sm:flex-row sm:items-center"
                  >
                    <span className="min-w-0 truncate font-medium text-ink">
                      {r.primary}
                    </span>
                    <span className="min-w-0 truncate text-ink-muted">
                      {r.secondary}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}

            {preview.errors.length > 0 ? (
              <div className="space-y-1 rounded border border-danger/30 bg-danger-soft p-3 text-xs text-danger">
                {preview.errors.slice(0, 5).map((err) => (
                  <p key={`${err.rowNumber}-${err.label}`}>
                    Row {err.rowNumber} ({err.label}): {err.error}
                  </p>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={!csvText.trim() || importBusy}
            onClick={() => {
              setCsvText("");
              setImportSummary(null);
              setImportServerError(null);
              setImportRowErrors([]);
            }}
            className="tactile-press rounded-md border border-border-strong bg-paper px-3.5 py-2 text-xs font-medium text-ink hover:border-ink disabled:opacity-50"
          >
            Clear
          </button>

          <button
            type="button"
            disabled={!preview || preview.validCount === 0 || importBusy}
            onClick={handleRunImport}
            className="tactile-press inline-flex items-center gap-2 rounded-md bg-forest px-4 py-2 text-sm font-medium text-paper hover:bg-forest-hover disabled:opacity-60"
          >
            <UploadSimple size={15} weight="regular" aria-hidden="true" />
            <span>{importBusy ? "Importing..." : "Run idempotent import"}</span>
          </button>
        </div>

        {importSummary ? (
          <div className="flex items-start gap-2 rounded-md border border-forest/25 bg-forest-soft px-3.5 py-2.5 text-xs text-forest">
            <CheckCircle size={16} weight="regular" className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{importSummary}</span>
          </div>
        ) : null}

        {importServerError ? (
          <div role="alert" className="flex items-start gap-2 rounded-md border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-xs text-danger">
            <WarningCircle size={16} weight="regular" className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{importServerError}</span>
          </div>
        ) : null}

        {importRowErrors.length > 0 ? (
          <div className="space-y-1 rounded-md border border-danger/30 bg-danger-soft p-3 text-xs text-danger">
            {importRowErrors.map((err) => (
              <p key={`${err.rowNumber}-${err.label}`}>
                Row {err.rowNumber} ({err.label}): {err.error}
              </p>
            ))}
          </div>
        ) : null}
      </section>

      {/* Section 3: CSV Export */}
      <section className="rounded-lg border border-border bg-surface p-6 space-y-4">
        <div className="flex items-center gap-2">
          <DownloadSimple size={18} weight="regular" className="text-forest" aria-hidden="true" />
          <h3 className="font-serif text-lg font-medium text-ink">
            CSV export
          </h3>
        </div>
        <p className="text-xs text-ink-muted">
          Download portable CSV snapshots of your projects, stack entries,
          canonical services, or important dates anytime.
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(
            [
              { target: "projects", label: "Projects CSV" },
              { target: "stack", label: "Stack Entries CSV" },
              { target: "services", label: "Services CSV" },
              { target: "dates", label: "Important Dates CSV" },
            ] as const
          ).map((item) => (
            <button
              key={item.target}
              type="button"
              disabled={exportingTarget !== null}
              onClick={() => handleExport(item.target)}
              className="tactile-press inline-flex items-center justify-center gap-2 rounded-md border border-border-strong bg-paper px-4 py-2.5 text-xs font-medium text-ink hover:border-forest hover:text-forest disabled:opacity-60"
            >
              <DownloadSimple size={15} weight="regular" aria-hidden="true" />
              <span>
                {exportingTarget === item.target
                  ? "Preparing..."
                  : item.label}
              </span>
            </button>
          ))}
        </div>

        {exportMessage ? (
          <p className="text-xs font-medium text-forest">{exportMessage}</p>
        ) : null}
      </section>
    </div>
  );
}
