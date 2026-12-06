import { useEffect, useId, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { WarningCircle, X } from "@phosphor-icons/react";
import { createServiceFn, updateServiceFn } from "@/lib/services.functions";
import type {
  ServiceInput,
  ServiceSummaryRecord,
} from "@/lib/services.validation";
import {
  SERVICE_KINDS,
  SERVICE_KIND_LABELS,
  type ServiceKind,
} from "@/lib/stack.validation";
import { inspectFieldsForSecrets } from "@/lib/secret-guard";

interface ServiceFormModalProps {
  open: boolean;
  onClose: () => void;
  service?: ServiceSummaryRecord | null;
  onSaved?: (service: ServiceSummaryRecord) => void;
}

const EMPTY_FORM: ServiceInput = {
  name: "",
  kind: "other",
  websiteUrl: "",
  notes: "",
};

function toFormState(service?: ServiceSummaryRecord | null): ServiceInput {
  if (!service) return EMPTY_FORM;
  return {
    name: service.name,
    kind: service.kind,
    websiteUrl: service.websiteUrl ?? "",
    notes: service.notes,
  };
}

export function ServiceFormModal({
  open,
  onClose,
  service,
  onSaved,
}: ServiceFormModalProps) {
  const router = useRouter();
  const createService = useServerFn(createServiceFn);
  const updateService = useServerFn(updateServiceFn);
  const baseId = useId();

  const [form, setForm] = useState<ServiceInput>(() => toFormState(service));
  const [error, setError] = useState<string | null>(null);
  const [errorField, setErrorField] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(toFormState(service));
      setError(null);
      setErrorField(null);
    }
  }, [open, service]);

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

  const isEditing = Boolean(service);
  const secretCheck = inspectFieldsForSecrets({
    name: form.name,
    websiteUrl: form.websiteUrl,
    notes: form.notes,
  });
  const clientBlockedReason = secretCheck.blocked ? secretCheck.reason : null;
  const activeErrorField = secretCheck.blocked
    ? secretCheck.field
    : errorField;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setErrorField(null);
    setSubmitting(true);

    try {
      const res = service
        ? await updateService({ data: { id: service.id, input: form } })
        : await createService({ data: form });

      if (!res.ok) {
        setError(res.error);
        setErrorField(res.field ?? null);
        setSubmitting(false);
        return;
      }

      await router.invalidate({ sync: true });
      setSubmitting(false);
      onSaved?.(res.service);
      onClose();
    } catch {
      setError("Could not save service right now. Try again.");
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
            {isEditing ? `Edit ${service?.name}` : "New service"}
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="flex flex-col gap-1.5 sm:col-span-7">
              <label
                htmlFor={`${baseId}-name`}
                className="text-sm font-medium text-ink"
              >
                Service name
              </label>
              <input
                id={`${baseId}-name`}
                type="text"
                required
                autoFocus
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="e.g. Neon, Vercel, Paystack"
                className={`w-full rounded-md border bg-paper px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 ${
                  activeErrorField === "name"
                    ? "border-danger focus:ring-danger/20"
                    : "border-border-strong focus:border-forest focus:ring-forest/20"
                }`}
              />
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-5">
              <label
                htmlFor={`${baseId}-kind`}
                className="text-sm font-medium text-ink"
              >
                Kind
              </label>
              <select
                id={`${baseId}-kind`}
                value={form.kind}
                onChange={(e) =>
                  setForm((f) => ({ ...f, kind: e.target.value as ServiceKind }))
                }
                className="w-full rounded-md border border-border-strong bg-paper px-3 py-2 text-sm text-ink focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20"
              >
                {SERVICE_KINDS.map((kind) => (
                  <option key={kind} value={kind}>
                    {SERVICE_KIND_LABELS[kind]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`${baseId}-website`}
              className="text-sm font-medium text-ink"
            >
              Website URL
            </label>
            <input
              id={`${baseId}-website`}
              type="url"
              value={form.websiteUrl}
              onChange={(e) =>
                setForm((f) => ({ ...f, websiteUrl: e.target.value }))
              }
              placeholder="https://neon.tech"
              className={`w-full rounded-md border bg-paper px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 ${
                activeErrorField === "websiteUrl"
                  ? "border-danger focus:ring-danger/20"
                  : "border-border-strong focus:border-forest focus:ring-forest/20"
              }`}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor={`${baseId}-notes`}
                className="text-sm font-medium text-ink"
              >
                Notes
              </label>
              <span className="text-[11px] text-ink-muted">
                No API keys or credentials
              </span>
            </div>
            <textarea
              id={`${baseId}-notes`}
              rows={3}
              value={form.notes}
              onChange={(e) =>
                setForm((f) => ({ ...f, notes: e.target.value }))
              }
              placeholder="Free-tier quirks, billing region, or migration notes..."
              className={`w-full rounded-md border bg-paper px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 ${
                activeErrorField === "notes"
                  ? "border-danger focus:ring-danger/20"
                  : "border-border-strong focus:border-forest focus:ring-forest/20"
              }`}
            />
          </div>

          {clientBlockedReason || error ? (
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
              <span>{clientBlockedReason ?? error}</span>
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
              disabled={submitting || Boolean(clientBlockedReason)}
              className="tactile-press rounded-md bg-forest px-4 py-2 text-sm font-medium text-paper hover:bg-forest-hover disabled:opacity-60"
            >
              {submitting
                ? "Saving..."
                : isEditing
                  ? "Save changes"
                  : "Create service"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
