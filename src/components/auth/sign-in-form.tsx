import { useId, useState } from "react";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { Eye, EyeSlash, WarningCircle } from "@phosphor-icons/react";
import { authClient } from "@/lib/auth-client";

interface SignInFormProps {
  dbConfigured: boolean;
  signUpAllowed: boolean;
}

export function SignInForm({ dbConfigured, signUpAllowed }: SignInFormProps) {
  const emailId = useId();
  const passwordId = useId();
  const navigate = useNavigate();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!dbConfigured) {
      setError(
        "Database is not configured yet. Add DATABASE_URL to .dev.vars, run pnpm db:push and pnpm seed:owner, then try again.",
      );
      return;
    }

    if (!email.trim() || !password) {
      setError("Enter both your email address and password.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (result.error) {
        if (result.error.status >= 500) {
          setError(
            "Server error while signing in. Confirm your database schema is pushed and try again.",
          );
        } else {
          setError(result.error.message ?? "Invalid email or password.");
        }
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
          Sign in to Shipyard
        </h2>
        <p className="mt-1.5 text-sm text-ink-muted">
          Access your project stack registry and service dependency map.
        </p>
      </div>

      {!dbConfigured ? (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-warning/30 bg-warning-soft px-3.5 py-3 text-xs leading-relaxed text-warning">
          <WarningCircle
            size={16}
            weight="regular"
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <span>
            Local database not connected yet. Configure{" "}
            <code className="font-mono font-semibold">DATABASE_URL</code> in{" "}
            <code className="font-mono font-semibold">.dev.vars</code> and run{" "}
            <code className="font-mono font-semibold">pnpm db:push</code> +{" "}
            <code className="font-mono font-semibold">pnpm seed:owner</code>.
          </span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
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
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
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
        </div>

        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-xs leading-relaxed text-danger"
          >
            <WarningCircle
              size={16}
              weight="bold"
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
          {submitting ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <div className="mt-6 border-t border-border pt-4 text-xs text-ink-muted">
        {signUpAllowed ? (
          <span>
            New to Shipyard?{" "}
            <Link to="/sign-up" className="font-semibold text-primary hover:underline">
              Create your workspace
            </Link>
          </span>
        ) : (
          <span>
            Private workspace mode.{" "}
            <Link to="/sign-up" className="font-semibold text-primary hover:underline">
              About account access
            </Link>
          </span>
        )}
      </div>
    </div>
  );
}
