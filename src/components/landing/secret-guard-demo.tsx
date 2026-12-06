import { useId, useState } from "react";
import { CheckCircle, ShieldCheck, WarningCircle } from "@phosphor-icons/react";
import { inspectForSecrets } from "@/lib/secret-guard";

const SYNTHETIC_STRIPE_SAMPLE = [
  "sk",
  "live",
  "51N9xExampleKeyValue987654321",
].join("_");

const SAMPLES = [
  {
    label: "Sample API key",
    value: `Using ${SYNTHETIC_STRIPE_SAMPLE} for checkout`,
  },
  {
    label: "Postgres URI",
    value: "postgres://admin:supersecretpass@ep-cool.neon.tech/shipyard",
  },
  {
    label: "Clean stack note",
    value: "Neon free tier on eu-central-1, Better Auth session cookies",
  },
];

export function SecretGuardDemo() {
  const inputId = useId();
  const [text, setText] = useState(
    "Neon free tier on eu-central-1, Better Auth session cookies",
  );

  const result = inspectForSecrets(text);

  return (
    <section
      id="security"
      className="mx-auto w-full max-w-[1180px] px-5 pt-12 pb-8 md:px-8"
    >
      <div className="harbor-panel grid grid-cols-1 gap-8 rounded-[20px] p-6 md:grid-cols-12 md:p-8">
        <div className="md:col-span-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-[var(--sage-tint)] px-3 py-1 font-mono text-[11px] font-medium text-[var(--sage-ink)]">
            <ShieldCheck size={14} weight="bold" aria-hidden="true" />
            <span>Zero credentials policy</span>
          </div>
          <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Safe by default, even when you move fast.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            Shipyard never creates columns for keys or connection strings. Every
            free-text field runs through a built-in secret guard before saving so
            accidental pastes are blocked immediately.
          </p>
        </div>

        <div className="md:col-span-7">
          <div className="rounded-[16px] border border-border bg-canvas/70 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor={inputId}
                className="text-xs font-semibold text-ink"
              >
                Try pasting a project note
              </label>
              <div className="flex flex-wrap gap-1.5">
                {SAMPLES.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => setText(sample.value)}
                    className="tactile-press rounded-[8px] border border-border bg-surface px-2.5 py-1 font-mono text-[11px] font-medium text-ink-muted hover:border-citrus hover:text-ink"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              id={inputId}
              rows={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Write a stack note or test pasting a secret..."
              className={`mt-3 w-full rounded-[12px] border-[1.5px] bg-surface px-3.5 py-2.5 font-mono text-xs text-ink placeholder:text-ink-muted/70 focus:outline-none ${
                result.blocked
                  ? "border-danger"
                  : "border-[var(--border-in)] focus:border-[var(--coral)]"
              }`}
            />

            <div
              className={`mt-3 flex items-start gap-2.5 rounded-[12px] border px-3.5 py-2.5 text-xs leading-relaxed ${
                result.blocked
                  ? "border-danger/30 bg-danger-soft/75"
                  : "border-[#6FA287]/40 bg-[var(--sage-tint)]/75"
              }`}
            >
              {result.blocked ? (
                <>
                  <WarningCircle
                    size={16}
                    weight="bold"
                    className="mt-0.5 shrink-0 text-danger"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-bold text-danger">
                      Save blocked ({result.matchType?.replace(/_/g, " ")})
                    </p>
                    <p className="text-ink-muted">{result.reason}</p>
                  </div>
                </>
              ) : (
                <>
                  <CheckCircle
                    size={16}
                    weight="bold"
                    className="mt-0.5 shrink-0 text-[var(--sage-ink)]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-bold text-[var(--sage-ink)]">
                      Safe to save
                    </p>
                    <p className="text-ink-muted">
                      No API keys, connection strings, or private tokens found.
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
