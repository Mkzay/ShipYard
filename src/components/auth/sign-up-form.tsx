import { useId, useState } from "react";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { Eye, EyeSlash, LockSimple, WarningCircle } from "@phosphor-icons/react";
import { authClient } from "@/lib/auth-client";

interface SignUpFormProps {
  dbConfigured: boolean;
  signUpAllowed: boolean;
}

export function SignUpForm({ dbConfigured, signUpAllowed }: SignUpFormProps) {
  const nameId = useId();
  const emailId = useId();
  const passwordId = useId();
  const navigate = useNavigate();
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!signUpAllowed) {
    return (
      <div className="harbor-panel rounded-[20px] p-6 sm:p-8">
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-primary-soft text-primary">
          <LockSimple size={18} weight="bold" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-ink">
          Private workspace
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          Public registration is disabled for this Shipyard instance. The owner
          account is provisioned directly via{" "}
          <code className="rounded bg-well px-1.5 py-0.5 text-xs font-mono text-ink">
            pnpm seed:owner
          </code>{" "}
          and public signups can be enabled later with{" "}
          <code className="rounded bg-well px-1.5 py-0.5 text-xs font-mono text-ink">
            ALLOW_SIGNUPS=true
          </code>
          .
        </p>

        <div className="mt-6">
          <Link
            to="/sign-in"
            className="btn-coral tactile-press inline-flex w-full items-center justify-center rounded-[12px] px-4 py-2.5 text-sm font-semibold"
          >
            Return to sign in
          </Link>
        </div>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!dbConfigured) {
      setError(
        "Database is not configured yet. Add DATABASE_URL to .dev.vars before creating an account.",
      );
      return;
    }

    if (!name.trim() || !email.trim() || password.length < 8) {
      setError(
        "Enter your name, a valid email, and a password of at least 8 characters.",
      );
      return;
    }

    setSubmitting(true);
    try {
      const result = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      if (result.error) {
        setError(result.error.message ?? "Could not create account.");
        setSubmitting(false);
        return;
      }

      await router.invalidate();
      await navigate({ to: "/dashboard" });
    } catch {
      setError("Unable to reach authentication service. Try again shortly.");
      setSubmitting(false);
    }
  }

  return (
    <div className="harbor-panel rounded-[20px] p-6 sm:p-8">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
          Create your Shipyard workspace
        </h2>
        <p className="mt-1.5 text-sm text-ink-muted">
          Create your private Shipyard workspace to track projects, stacks, and
          renewals.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
        <div className="flex flex-col gap-2">
          <label htmlFor={nameId} className="text-sm font-medium text-ink">
            Full name
          </label>
          <input
            id={nameId}
            name="name"
            type="text"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ada Lovelace"
            className="w-full rounded-xl border border-border-strong bg-well/60 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor={emailId} className="text-sm font-medium text-ink">
            Email address
          </label>
          <input
            id={emailId}
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-border-strong bg-well/60 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor={passwordId} className="text-sm font-medium text-ink">
            Password
          </label>
          <div className="relative">
            <input
              id={passwordId}
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="w-full rounded-xl border border-border-strong bg-well/60 py-2.5 pl-3.5 pr-10 text-sm text-ink placeholder:text-ink-muted/70 focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-ink-muted hover:text-ink"
            >
              {showPassword ? (
                <EyeSlash size={17} weight="regular" aria-hidden="true" />
              ) : (
                <Eye size={17} weight="regular" aria-hidden="true" />
              )}
            </button>
          </div>
          <p className="text-xs text-ink-muted">At least 8 characters.</p>
        </div>

        {error ? (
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
            <span>{error}</span>
          </div>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="btn-coral tactile-press w-full rounded-[12px] px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
        >
          {submitting ? "Creating account..." : "Create account"}
        </button>
      </form>

      <div className="mt-6 border-t border-border pt-4 text-xs text-ink-muted">
        Already have an account?{" "}
        <Link to="/sign-in" className="font-semibold text-primary hover:underline">
          Sign in
        </Link>
      </div>
    </div>
  );
}
