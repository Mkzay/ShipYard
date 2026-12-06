import { useId, useMemo, useRef, useState, type RefObject } from "react";
import { Plus } from "@phosphor-icons/react";
import { normalizeServiceName } from "@/lib/normalize";
import {
  SERVICE_KIND_LABELS,
  type ServiceKind,
  type ServiceOption,
} from "@/lib/stack.validation";

interface ServiceComboboxProps {
  services: ServiceOption[];
  value: string;
  serviceId?: string;
  inferredKind: ServiceKind;
  onChange: (next: { serviceName: string; serviceId?: string }) => void;
  placeholder?: string;
  inputRef?: RefObject<HTMLInputElement | null>;
  disabled?: boolean;
  hasError?: boolean;
  label?: string;
  compact?: boolean;
}

export function ServiceCombobox({
  services,
  value,
  serviceId,
  inferredKind,
  onChange,
  placeholder = "e.g. Neon, Vercel, Render",
  inputRef: externalRef,
  disabled = false,
  hasError = false,
  label = "Service",
  compact = false,
}: ServiceComboboxProps) {
  const inputId = useId();
  const listboxId = useId();
  const internalRef = useRef<HTMLInputElement>(null);
  const inputRef = externalRef ?? internalRef;

  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const normalizedQuery = normalizeServiceName(value);

  const matches = useMemo(() => {
    if (!normalizedQuery) {
      return services.slice(0, 8);
    }
    return services
      .filter((svc) =>
        normalizeServiceName(svc.name).includes(normalizedQuery),
      )
      .slice(0, 8);
  }, [services, normalizedQuery]);

  const exactMatch = useMemo(
    () =>
      services.find(
        (svc) => normalizeServiceName(svc.name) === normalizedQuery,
      ) ?? null,
    [services, normalizedQuery],
  );

  const showCreateOption = Boolean(value.trim()) && !exactMatch;
  const totalOptions = matches.length + (showCreateOption ? 1 : 0);

  function selectService(svc: ServiceOption) {
    onChange({ serviceName: svc.name, serviceId: svc.id });
    setOpen(false);
  }

  function selectCreateNew() {
    onChange({ serviceName: value.trim(), serviceId: undefined });
    setOpen(false);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      setOpen(true);
      setHighlightedIndex(0);
      return;
    }

    if (!open || totalOptions === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % totalOptions);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + totalOptions) % totalOptions);
    } else if (e.key === "Enter" && open) {
      // If user highlighted a suggestion in the dropdown, select it without submitting prematurely.
      if (highlightedIndex < matches.length) {
        const picked = matches[highlightedIndex];
        if (picked && normalizeServiceName(picked.name) !== normalizedQuery) {
          e.preventDefault();
          selectService(picked);
        }
      } else if (showCreateOption) {
        setOpen(false);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    }
  }

  return (
    <div className="relative flex flex-col gap-1.5">
      {!compact ? (
        <label htmlFor={inputId} className="text-xs font-medium text-ink">
          {label}
        </label>
      ) : null}

      <input
        ref={inputRef}
        id={inputId}
        type="text"
        role="combobox"
        aria-label={compact ? label : undefined}
        aria-expanded={open}
        aria-controls={listboxId}
        aria-autocomplete="list"
        autoComplete="off"
        disabled={disabled}
        value={value}
        placeholder={placeholder}
        onFocus={() => {
          setOpen(true);
          setHighlightedIndex(0);
        }}
        onBlur={() => {
          // Delay closing slightly so mousedown/click on option fires first.
          window.setTimeout(() => setOpen(false), 120);
        }}
        onChange={(e) => {
          const nextText = e.target.value;
          const nextNorm = normalizeServiceName(nextText);
          const matched = services.find(
            (svc) => normalizeServiceName(svc.name) === nextNorm,
          );
          onChange({
            serviceName: nextText,
            serviceId: matched ? matched.id : undefined,
          });
          setOpen(true);
          setHighlightedIndex(0);
        }}
        onKeyDown={handleKeyDown}
        className={`w-full rounded-md border bg-paper px-3 py-1.5 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 ${
          hasError
            ? "border-danger focus:ring-danger/20"
            : "border-border-strong focus:border-forest focus:ring-forest/20"
        }`}
      />

      {serviceId ? (
        <span className="sr-only">Linked to canonical service</span>
      ) : null}

      {open && totalOptions > 0 ? (
        <ul
          id={listboxId}
          role="listbox"
          className="absolute left-0 right-0 top-full z-30 mt-1 max-h-56 overflow-y-auto rounded-md border border-border-strong bg-surface py-1 shadow-[0_12px_28px_-12px_rgba(13,13,11,0.22)]"
        >
          {matches.map((svc, idx) => {
            const highlighted = idx === highlightedIndex;
            return (
              <li key={svc.id} role="option" aria-selected={highlighted}>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectService(svc);
                  }}
                  className={`flex w-full items-center justify-between px-3 py-1.5 text-left text-xs ${
                    highlighted
                      ? "bg-forest-soft text-forest"
                      : "text-ink hover:bg-paper"
                  }`}
                >
                  <span className="font-medium">{svc.name}</span>
                  <span className="text-[11px] text-ink-muted">
                    {SERVICE_KIND_LABELS[svc.kind]}
                  </span>
                </button>
              </li>
            );
          })}

          {showCreateOption ? (
            <li
              role="option"
              aria-selected={highlightedIndex === matches.length}
            >
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  selectCreateNew();
                }}
                className={`flex w-full items-center justify-between border-t border-border px-3 py-1.5 text-left text-xs ${
                  highlightedIndex === matches.length
                    ? "bg-forest-soft text-forest"
                    : "text-forest hover:bg-paper"
                }`}
              >
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Plus size={13} weight="regular" aria-hidden="true" />
                  <span>Create "{value.trim()}"</span>
                </span>
                <span className="text-[11px] text-ink-muted">
                  {SERVICE_KIND_LABELS[inferredKind]}
                </span>
              </button>
            </li>
          ) : null}
        </ul>
      ) : null}
    </div>
  );
}
