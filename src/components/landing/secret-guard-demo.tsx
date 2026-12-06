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
      className="border-y border-border bg-surface/75 py-16 md:py-20"
    >
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-8 px-5 md:grid-cols-12 md:px-8">
        <div className="md:col-span-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
            <ShieldCheck size={15} weight="bold" aria-hidden="true" />
            <span>Zero-credentials policy</span>
          </div>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink">
            Safe by default, even when you move fast.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            ShipYard never creates columns for keys or connection strings. Every
            free-text field runs through a built-in secret guard before saving so
            accidental pastes are blocked immediately.
          </p>
        </div>

        <div className="md:col-span-7">
          <div className="surface-card rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor={inputId}
                className="text-sm font-semibold text-ink"
              >
                Try pasting a project note
              </label>
              <div className="flex flex-wrap gap-1.5">
                {SAMPLES.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => setText(sample.value)}
                    className="tactile-press rounded-lg border border-border bg-well px-2.5 py-1 text-xs font-semibold text-ink-muted hover:border-primary/50 hover:text-primary"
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
              className={`mt-3 w-full rounded-xl border bg-well/65 px-3.5 py-2.5 font-mono text-xs text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 ${
                result.blocked
                  ? "border-danger focus:ring-danger/25"
                  : "border-border-strong focus:border-primary focus:ring-primary/20"
              }`}
            />

            <div
              className={`mt-3 flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
                result.blocked
                  ? "border-danger/30 bg-danger-soft/60"
                  : "border-live/30 bg-live-soft/60"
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
                    className="mt-0.5 shrink-0 text-live"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-bold text-live">Safe to save</p>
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
