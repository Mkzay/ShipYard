import { Link, Outlet, createFileRoute, redirect } from "@tanstack/react-router";
import { ArrowLeft, ShieldCheck } from "@phosphor-icons/react";
import { getSessionFn } from "@/lib/auth.functions";

export const Route = createFileRoute("/_auth")({
  beforeLoad: async () => {
    const authState = await getSessionFn();
    if (authState.session) {
      throw redirect({ to: "/dashboard" });
    }
    return authState;
  },
  component: AuthLayout,
});

function AuthLayout() {
  return (
    <div className="min-h-[100dvh] grid grid-cols-1 lg:grid-cols-12 bg-paper text-ink">
      {/* Editorial Forest Panel (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-forest p-10 text-paper">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="font-serif text-2xl font-semibold tracking-tight text-paper"
          >
            ShipYard
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-paper/80 hover:text-paper"
          >
            <ArrowLeft size={14} weight="regular" aria-hidden="true" />
            <span>Back to overview</span>
          </Link>
        </div>

        <div className="max-w-md space-y-5">
          <h1 className="font-serif text-3xl font-medium leading-tight tracking-tight text-paper">
            One calm ledger for every service your projects depend on.
          </h1>
          <p className="text-sm leading-relaxed text-paper/80">
            Keep planned builds and shipped production stacks organized by
            layer, provider, and renewal date without ever storing a single key
            or password.
          </p>
        </div>

        <div className="flex items-start gap-3 rounded-lg border border-paper/15 bg-paper/10 p-4 text-xs leading-relaxed text-paper/85">
          <ShieldCheck
            size={18}
            weight="regular"
            className="mt-0.5 shrink-0 text-forest-soft"
            aria-hidden="true"
          />
          <span>
            Zero-credentials policy enforced. API keys, JWTs, and database URIs
            with passwords are blocked on every text field.
          </span>
        </div>
      </aside>

      {/* Form Column */}
      <div className="lg:col-span-7 flex flex-col min-h-[100dvh]">
        <header className="flex items-center justify-between border-b border-border px-5 py-4 lg:hidden">
          <Link
            to="/"
            className="font-serif text-xl font-semibold tracking-tight text-ink"
          >
            ShipYard
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink"
          >
            <ArrowLeft size={14} weight="regular" aria-hidden="true" />
            <span>Overview</span>
          </Link>
        </header>

        <main className="flex flex-1 items-center justify-center px-5 py-12 sm:px-8">
          <div className="w-full max-w-md">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
