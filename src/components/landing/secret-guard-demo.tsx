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
      className="border-y border-border bg-surface/80 py-16 md:py-20"
    >
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-8 px-5 md:grid-cols-12 md:px-8">
        <div className="md:col-span-5">
          <div className="inline-flex items-center gap-2 text-sm font-medium text-forest">
            <ShieldCheck size={18} weight="regular" aria-hidden="true" />
            <span>Zero-credentials rule</span>
          </div>
          <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-ink">
            Safe by default, even when you move fast.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            ShipYard never creates columns for keys or connection strings. Every
            free-text field runs through a built-in secret guard before saving so
            accidental pastes are blocked immediately.
          </p>
        </div>

        <div className="md:col-span-7">
          <div className="rounded-lg border border-border bg-paper p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor={inputId}
                className="text-sm font-medium text-ink"
              >
                Try pasting a project note
              </label>
              <div className="flex flex-wrap gap-1.5">
                {SAMPLES.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => setText(sample.value)}
                    className="tactile-press rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-medium text-ink-muted hover:border-border-strong hover:text-ink"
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
              className={`mt-2 w-full rounded-md border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 ${
                result.blocked
                  ? "border-danger focus:ring-danger/25"
                  : "border-border-strong focus:border-forest focus:ring-forest/20"
              }`}
            />

            <div className="mt-3 flex items-start gap-2.5 rounded-md px-3 py-2 text-xs leading-relaxed border bg-surface">
              {result.blocked ? (
                <>
                  <WarningCircle
                    size={16}
                    weight="regular"
                    className="mt-0.5 shrink-0 text-danger"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-danger">
                      Save blocked ({result.matchType?.replace(/_/g, " ")})
                    </p>
                    <p className="text-ink-muted">{result.reason}</p>
                  </div>
                </>
              ) : (
                <>
                  <CheckCircle
                    size={16}
                    weight="regular"
                    className="mt-0.5 shrink-0 text-forest"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-forest">Safe to save</p>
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
