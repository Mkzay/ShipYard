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
import { CustomDatePicker } from "@/components/ui/custom-date-picker";
import { CustomSelect } from "@/components/ui/custom-select";
import { PortalOverlay } from "@/components/ui/portal-overlay";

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
    <PortalOverlay open={open} onClose={onClose} dismissDisabled={submitting}>
    <div
      className="fixed inset-0 flex items-center justify-center p-3 sm:p-4"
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

      <div className="surface-popover relative z-10 max-h-[90dvh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-[20px]">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2
            id={`${baseId}-title`}
            className="font-display text-xl font-bold tracking-tight text-ink"
          >
            {isEditing ? "Edit important date" : "Add important date"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="rounded-xl p-1.5 text-ink-muted hover:bg-well hover:text-ink"
          >
            <X size={18} weight="bold" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={`${baseId}-type`}
                className="text-sm font-semibold text-ink"
              >
                Type
              </label>
              <CustomSelect
                id={`${baseId}-type`}
                value={form.type}
                onChange={(val) =>
                  setForm((f) => ({ ...f, type: val as ImportantDateType }))
                }
                options={IMPORTANT_DATE_TYPES.map((t) => ({
                  value: t,
                  label: IMPORTANT_DATE_TYPE_LABELS[t],
                }))}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={`${baseId}-date`}
                className="text-sm font-semibold text-ink"
              >
                Date (Africa/Lagos)
              </label>
              <CustomDatePicker
                id={`${baseId}-date`}
                value={form.date}
                onChange={(nextDate) =>
                  setForm((f) => ({ ...f, date: nextDate }))
                }
                todayLagos={todayLagos}
                disabled={submitting}
                error={errorField === "date"}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor={`${baseId}-note`}
                className="text-sm font-semibold text-ink"
              >
                Reminder note
              </label>
              <span className="font-mono text-[11px] text-ink-muted">No secrets</span>
            </div>
            <input
              id={`${baseId}-note`}
              type="text"
              required
              autoFocus
              value={form.note}
              onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
              placeholder="e.g. wishcanvas.app domain renewal or Neon compute check"
              className={`w-full rounded-xl border bg-well/60 px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:bg-surface focus:outline-none focus:ring-2 ${
                noteGuard.blocked || errorField === "note"
                  ? "border-danger focus:ring-danger/20"
                  : "border-border-strong focus:border-primary focus:ring-primary/20"
              }`}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={`${baseId}-project`}
                className="text-sm font-semibold text-ink"
              >
                Linked project (optional)
              </label>
              <CustomSelect
                id={`${baseId}-project`}
                value={form.projectId}
                onChange={(val) => setForm((f) => ({ ...f, projectId: val }))}
                options={[
                  { value: "", label: "None" },
                  ...projects.map((p) => ({ value: p.id, label: p.name })),
                ]}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={`${baseId}-service`}
                className="text-sm font-semibold text-ink"
              >
                Linked service (optional)
              </label>
              <CustomSelect
                id={`${baseId}-service`}
                value={form.serviceId}
                onChange={(val) => setForm((f) => ({ ...f, serviceId: val }))}
                options={[
                  { value: "", label: "None" },
                  ...services.map((s) => ({ value: s.id, label: s.name })),
                ]}
              />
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
              className="tactile-press min-h-[42px] rounded-xl border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-ink hover:border-ink disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || noteGuard.blocked}
              className="btn-coral tactile-press min-h-[42px] rounded-xl px-5 py-2 text-sm font-semibold disabled:opacity-60"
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
    </PortalOverlay>
  );
}
