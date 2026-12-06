import { useEffect, useId, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { WarningCircle, X } from "@phosphor-icons/react";
import {
  createImportantDateFn,
  updateImportantDateFn,
} from "@/lib/dates.functions";
import {
  IMPORTANT_DATE_TYPES,
  IMPORTANT_DATE_TYPE_LABELS,
  type ImportantDateInput,
  type ImportantDateRecord,
  type ImportantDateType,
} from "@/lib/dates.validation";
import { inspectForSecrets } from "@/lib/secret-guard";

interface DateFormModalProps {
  open: boolean;
  onClose: () => void;
  item?: ImportantDateRecord | null;
  todayLagos: string;
  projects: Array<{ id: string; name: string }>;
  services: Array<{ id: string; name: string }>;
}

function toFormState(
  todayLagos: string,
  item?: ImportantDateRecord | null,
): ImportantDateInput {
  if (!item) {
    return {
      type: "domain_expiry",
      date: todayLagos,
      note: "",
      projectId: "",
      serviceId: "",
    };
  }
  return {
    type: item.type,
    date: item.date,
    note: item.note,
    projectId: item.projectId ?? "",
    serviceId: item.serviceId ?? "",
  };
}

export function DateFormModal({
  open,
  onClose,
  item,
  todayLagos,
  projects,
  services,
}: DateFormModalProps) {
  const router = useRouter();
  const createDate = useServerFn(createImportantDateFn);
  const updateDate = useServerFn(updateImportantDateFn);
  const baseId = useId();

  const [form, setForm] = useState<ImportantDateInput>(() =>
    toFormState(todayLagos, item),
  );
  const [error, setError] = useState<string | null>(null);
  const [errorField, setErrorField] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(toFormState(todayLagos, item));
      setError(null);
      setErrorField(null);
    }
  }, [open, todayLagos, item]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !submitting) {
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const isEditing = Boolean(item);
  const noteGuard = inspectForSecrets(form.note);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setErrorField(null);
    setSubmitting(true);

    try {
      const res = item
        ? await updateDate({ data: { id: item.id, input: form } })
        : await createDate({ data: form });

      if (!res.ok) {
        setError(res.error);
        setErrorField(res.field ?? null);
        setSubmitting(false);
        return;
      }

      await router.invalidate({ sync: true });
      setSubmitting(false);
      onClose();
    } catch {
      setError("Could not save important date. Try again.");
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${baseId}-title`}
    >
      <div
        className="fixed inset-0 bg-ink/35 backdrop-blur-[1px]"
        onClick={() => {
          if (!submitting) onClose();
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-h-[90dvh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-lg border border-border bg-surface shadow-[0_24px_60px_-20px_rgba(13,13,11,0.3)]">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2
            id={`${baseId}-title`}
            className="font-serif text-xl font-medium tracking-tight text-ink"
          >
            {isEditing ? "Edit important date" : "Add important date"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="rounded-md p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink"
          >
            <X size={18} weight="regular" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={`${baseId}-type`}
                className="text-sm font-medium text-ink"
              >
                Type
              </label>
              <select
                id={`${baseId}-type`}
                value={form.type}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    type: e.target.value as ImportantDateType,
                  }))
                }
                className="w-full rounded-md border border-border-strong bg-paper px-3 py-2 text-sm text-ink focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20"
              >
                {IMPORTANT_DATE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {IMPORTANT_DATE_TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={`${baseId}-date`}
                className="text-sm font-medium text-ink"
              >
                Date (Africa/Lagos)
              </label>
              <input
                id={`${baseId}-date`}
                type="date"
                required
                value={form.date}
                onChange={(e) =>
                  setForm((f) => ({ ...f, date: e.target.value }))
                }
                className={`w-full rounded-md border bg-paper px-3 py-2 text-sm text-ink tabular-nums focus:outline-none focus:ring-2 ${
                  errorField === "date"
                    ? "border-danger focus:ring-danger/20"
                    : "border-border-strong focus:border-forest focus:ring-forest/20"
                }`}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor={`${baseId}-note`}
                className="text-sm font-medium text-ink"
              >
                Reminder note
              </label>
              <span className="text-[11px] text-ink-muted">No secrets</span>
            </div>
            <input
              id={`${baseId}-note`}
              type="text"
              required
              autoFocus
              value={form.note}
              onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
              placeholder="e.g. wishcanvas.app domain renewal or Neon compute check"
              className={`w-full rounded-md border bg-paper px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 ${
                noteGuard.blocked || errorField === "note"
                  ? "border-danger focus:ring-danger/20"
                  : "border-border-strong focus:border-forest focus:ring-forest/20"
              }`}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={`${baseId}-project`}
                className="text-sm font-medium text-ink"
              >
                Linked project (optional)
              </label>
              <select
                id={`${baseId}-project`}
                value={form.projectId}
                onChange={(e) =>
                  setForm((f) => ({ ...f, projectId: e.target.value }))
                }
                className="w-full rounded-md border border-border-strong bg-paper px-3 py-2 text-sm text-ink focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20"
              >
                <option value="">None</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={`${baseId}-service`}
                className="text-sm font-medium text-ink"
              >
                Linked service (optional)
              </label>
              <select
                id={`${baseId}-service`}
                value={form.serviceId}
                onChange={(e) =>
                  setForm((f) => ({ ...f, serviceId: e.target.value }))
                }
                className="w-full rounded-md border border-border-strong bg-paper px-3 py-2 text-sm text-ink focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20"
              >
                <option value="">None</option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {noteGuard.blocked || error ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-xs leading-relaxed text-danger"
            >
              <WarningCircle
                size={16}
                weight="regular"
                className="mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <span>{noteGuard.blocked ? noteGuard.reason : error}</span>
            </div>
          ) : null}

          <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="tactile-press rounded-md border border-border-strong bg-paper px-4 py-2 text-sm font-medium text-ink hover:border-ink disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || noteGuard.blocked}
              className="tactile-press rounded-md bg-forest px-4 py-2 text-sm font-medium text-paper hover:bg-forest-hover disabled:opacity-60"
            >
              {submitting
                ? "Saving..."
                : isEditing
                  ? "Save changes"
                  : "Save date"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
