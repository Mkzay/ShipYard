import { Link, Outlet, createFileRoute, redirect } from "@tanstack/react-router";
import { ArrowLeft, ShieldCheck } from "@phosphor-icons/react";
import { getSessionFn } from "@/lib/auth.functions";
import { ShipYardMark } from "@/components/app/shipyard-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";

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
    <div className="blueprint-grid min-h-[100dvh] grid grid-cols-1 lg:grid-cols-12 bg-canvas text-ink">
      {/* Architectural Indigo Brand Panel (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-gradient-to-br from-[#211E8A] via-[#3431B8] to-[#4A47E5] p-10 text-white">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight text-white"
          >
            <ShipYardMark size={32} />
            <span>ShipYard</span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/90 hover:bg-white/20"
          >
            <ArrowLeft size={14} weight="bold" aria-hidden="true" />
            <span>Overview</span>
          </Link>
        </div>

        <div className="max-w-md space-y-5">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF8540]" aria-hidden="true" />
            <span>Systems &amp; Stack Registry</span>
          </span>
          <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-white">
            One calm workspace for every system and service you ship.
          </h1>
          <p className="text-sm leading-relaxed text-white/80">
            Keep planned builds and shipped production stacks organized by
            aspect, technology, provider, and renewal date without ever storing a
            single key or password.
          </p>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 text-xs leading-relaxed text-white/90 backdrop-blur-xs">
          <ShieldCheck
            size={18}
            weight="bold"
            className="mt-0.5 shrink-0 text-[#FFA470]"
            aria-hidden="true"
          />
          <span>
            Zero-credentials policy enforced. API keys, JWTs, and database URIs
            with passwords are blocked on every text field and MCP tool call.
          </span>
        </div>
      </aside>

      {/* Form Column */}
      <div className="lg:col-span-7 flex flex-col min-h-[100dvh]">
        <header className="flex items-center justify-between border-b border-border bg-surface/85 px-5 py-3.5 backdrop-blur-xs lg:border-b-0 lg:bg-transparent lg:px-8 lg:pt-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-display text-lg font-bold tracking-tight text-ink lg:hidden"
          >
            <ShipYardMark size={26} />
            <span>ShipYard</span>
          </Link>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-2.5">
            <ThemeToggle compact />
            <Link
              to="/"
              className="inline-flex items-center gap-1 rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink lg:hidden"
            >
              <ArrowLeft size={13} weight="bold" aria-hidden="true" />
              <span>Overview</span>
            </Link>
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-md">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
