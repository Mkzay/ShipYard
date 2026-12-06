import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Plus, WarningCircle } from "@phosphor-icons/react";
import { createStackEntryFn } from "@/lib/stack.functions";
import {
  PLAN_TIERS,
  PLAN_TIER_LABELS,
  STACK_ENTRY_STATES,
  STACK_ENTRY_STATE_LABELS,
  STACK_LAYERS,
  STACK_LAYER_LABELS,
  inferServiceKindFromLayer,
  type PlanTier,
  type ServiceOption,
  type StackEntryRecord,
  type StackEntryState,
  type StackLayer,
} from "@/lib/stack.validation";
import { inspectFieldsForSecrets } from "@/lib/secret-guard";
import { ServiceCombobox } from "@/components/stack/service-combobox";

export interface StackPrefillRequest {
  key: number;
  layer: StackLayer;
  customLayerLabel?: string | null;
  state: StackEntryState;
}

interface QuickAddStackBarProps {
  projectId: string;
  defaultState: StackEntryState;
  entries: StackEntryRecord[];
  services: ServiceOption[];
  prefillRequest?: StackPrefillRequest | null;
}

function findNextSuggestedLayer(
  currentLayer: StackLayer,
  entries: StackEntryRecord[],
  extraUsedLayer?: StackLayer,
): StackLayer {
  const used = new Set(entries.map((e) => e.layer));
  if (extraUsedLayer) used.add(extraUsedLayer);

  const currentIdx = STACK_LAYERS.indexOf(currentLayer);
  for (let offset = 1; offset < STACK_LAYERS.length; offset += 1) {
    const candidate = STACK_LAYERS[(currentIdx + offset) % STACK_LAYERS.length];
    if (candidate && candidate !== "other" && !used.has(candidate)) {
      return candidate;
    }
  }

  return STACK_LAYERS[(currentIdx + 1) % STACK_LAYERS.length] ?? "other";
}

export function QuickAddStackBar({
  projectId,
  defaultState,
  entries,
  services,
  prefillRequest,
}: QuickAddStackBarProps) {
  const router = useRouter();
  const createEntry = useServerFn(createStackEntryFn);
  const baseId = useId();
  const serviceInputRef = useRef<HTMLInputElement>(null);

  const [layer, setLayer] = useState<StackLayer>(() =>
    findNextSuggestedLayer("analytics", entries),
  );
  const [customLayerLabel, setCustomLayerLabel] = useState("");
  const [serviceName, setServiceName] = useState("");
  const [serviceId, setServiceId] = useState<string | undefined>(undefined);
  const [plan, setPlan] = useState<PlanTier>("free");
  const [state, setState] = useState<StackEntryState>(defaultState);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorField, setErrorField] = useState<string | null>(null);

  useEffect(() => {
    if (!prefillRequest) return;
    setLayer(prefillRequest.layer);
    setCustomLayerLabel(prefillRequest.customLayerLabel ?? "");
    setState(prefillRequest.state);
    setServiceName("");
    setServiceId(undefined);
    setError(null);
    setErrorField(null);
    window.setTimeout(() => serviceInputRef.current?.focus(), 0);
  }, [prefillRequest]);

  const secretCheck = inspectFieldsForSecrets({
    serviceName,
    customLayerLabel,
    notes,
  });
  const clientSecretError = secretCheck.blocked ? secretCheck.reason : null;
  const activeErrorField = secretCheck.blocked
    ? secretCheck.field
    : errorField;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setErrorField(null);

    if (!serviceName.trim()) {
      setError("Enter or pick a service name.");
      setErrorField("serviceName");
      serviceInputRef.current?.focus();
      return;
    }

    if (layer === "other" && !customLayerLabel.trim()) {
      setError("Enter a custom label when layer is Other.");
      setErrorField("customLayerLabel");
      return;
    }

    setSubmitting(true);
    try {
      const res = await createEntry({
        data: {
          projectId,
          layer,
          customLayerLabel,
          serviceName,
          serviceId,
          serviceKind: inferServiceKindFromLayer(layer),
          plan,
          state,
          notes,
        },
      });

      if (!res.ok) {
        setError(res.error);
        setErrorField(res.field ?? null);
        setSubmitting(false);
        return;
      }

      await router.invalidate({ sync: true });

      const nextLayer = findNextSuggestedLayer(layer, entries, layer);
      setLayer(nextLayer);
      setCustomLayerLabel("");
      setServiceName("");
      setServiceId(undefined);
      setNotes("");
      setSubmitting(false);
      window.setTimeout(() => serviceInputRef.current?.focus(), 0);
    } catch {
      setError("Could not add stack entry. Try again.");
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-border bg-paper/75 p-4"
      noValidate
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
        <div className="flex flex-col gap-1.5 lg:col-span-3">
          <label
            htmlFor={`${baseId}-layer`}
            className="text-xs font-medium text-ink"
          >
            Layer
          </label>
          <select
            id={`${baseId}-layer`}
            value={layer}
            onChange={(e) => {
              const nextLayer = e.target.value as StackLayer;
              setLayer(nextLayer);
              if (nextLayer !== "other") {
                setCustomLayerLabel("");
              }
            }}
            className="w-full rounded-md border border-border-strong bg-paper px-3 py-1.5 text-sm text-ink focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20"
          >
            {STACK_LAYERS.map((item) => (
              <option key={item} value={item}>
                {STACK_LAYER_LABELS[item]}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-3">
          <ServiceCombobox
            services={services}
            value={serviceName}
            serviceId={serviceId}
            inferredKind={inferServiceKindFromLayer(layer)}
            onChange={(next) => {
              setServiceName(next.serviceName);
              setServiceId(next.serviceId);
              if (errorField === "serviceName") {
                setError(null);
                setErrorField(null);
              }
            }}
            inputRef={serviceInputRef}
            disabled={submitting}
            hasError={activeErrorField === "serviceName"}
          />
        </div>

        <div className="flex flex-col gap-1.5 lg:col-span-2">
          <label
            htmlFor={`${baseId}-plan`}
            className="text-xs font-medium text-ink"
          >
            Plan
          </label>
          <select
            id={`${baseId}-plan`}
            value={plan}
            onChange={(e) => setPlan(e.target.value as PlanTier)}
            className="w-full rounded-md border border-border-strong bg-paper px-2.5 py-1.5 text-sm text-ink focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20"
          >
            {PLAN_TIERS.map((tier) => (
              <option key={tier} value={tier}>
                {PLAN_TIER_LABELS[tier]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5 lg:col-span-2">
          <label
            htmlFor={`${baseId}-state`}
            className="text-xs font-medium text-ink"
          >
            State
          </label>
          <select
            id={`${baseId}-state`}
            value={state}
            onChange={(e) => setState(e.target.value as StackEntryState)}
            className="w-full rounded-md border border-border-strong bg-paper px-2.5 py-1.5 text-sm text-ink focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20"
          >
            {STACK_ENTRY_STATES.map((st) => (
              <option key={st} value={st}>
                {STACK_ENTRY_STATE_LABELS[st]}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <button
            type="submit"
            disabled={submitting || Boolean(clientSecretError)}
            className="tactile-press inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-forest px-3.5 py-1.5 text-sm font-medium text-paper hover:bg-forest-hover disabled:opacity-60"
          >
            <Plus size={15} weight="regular" aria-hidden="true" />
            <span>{submitting ? "Adding..." : "Add layer"}</span>
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12">
        {layer === "other" ? (
          <div className="flex flex-col gap-1 sm:col-span-4">
            <label
              htmlFor={`${baseId}-customLayer`}
              className="text-xs font-medium text-ink"
            >
              Custom layer name
            </label>
            <input
              id={`${baseId}-customLayer`}
              type="text"
              value={customLayerLabel}
              onChange={(e) => setCustomLayerLabel(e.target.value)}
              placeholder="e.g. Realtime pub/sub, CDN"
              className={`w-full rounded-md border bg-paper px-3 py-1.5 text-xs text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 ${
                activeErrorField === "customLayerLabel"
                  ? "border-danger focus:ring-danger/20"
                  : "border-border-strong focus:border-forest focus:ring-forest/20"
              }`}
            />
          </div>
        ) : null}

        <div
          className={`flex flex-col gap-1 ${
            layer === "other" ? "sm:col-span-8" : "sm:col-span-12"
          }`}
        >
          <label
            htmlFor={`${baseId}-notes`}
            className="text-xs font-medium text-ink-muted"
          >
            Note (optional, no secrets)
          </label>
          <input
            id={`${baseId}-notes`}
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Free tier, eu-central-1, kept awake via Uptime.io"
            className={`w-full rounded-md border bg-paper px-3 py-1.5 text-xs text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 ${
              activeErrorField === "notes"
                ? "border-danger focus:ring-danger/20"
                : "border-border-strong focus:border-forest focus:ring-forest/20"
            }`}
          />
        </div>
      </div>

      {clientSecretError || error ? (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-md border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-danger"
        >
          <WarningCircle
            size={15}
            weight="regular"
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <span>{clientSecretError ?? error}</span>
        </div>
      ) : null}
    </form>
  );
}
