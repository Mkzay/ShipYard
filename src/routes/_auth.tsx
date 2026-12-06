import { Link, Outlet, createFileRoute, redirect } from "@tanstack/react-router";
import { ArrowLeft, ShieldCheck } from "@phosphor-icons/react";
import { getSessionFn } from "@/lib/auth.functions";
import { ShipYardMark } from "@/components/app/shipyard-logo";
import { OceanWaveStrip } from "@/components/harbor/harbor-illustrations";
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
      {/* Harbor Control Navy Panel (Desktop) */}
      <aside className="relative hidden lg:flex lg:col-span-5 flex-col justify-between overflow-hidden bg-[#1F3A5F] p-10 text-[#FFFDF8]">
        <div className="relative z-10 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight text-[#FFFDF8]"
          >
            <ShipYardMark size={30} variant="dark" />
            <span>Shipyard</span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#FFFDF8]/20 bg-[#FFFDF8]/10 px-3 py-1.5 text-xs font-semibold text-[#FFFDF8]/90 hover:bg-[#FFFDF8]/20"
          >
            <ArrowLeft size={14} weight="bold" aria-hidden="true" />
            <span>Home</span>
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-5">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#FFFDF8]/14 px-3 py-1 font-mono text-[11px] font-medium text-[#FFFDF8]">
            <span className="h-2 w-2 rounded-full bg-[#E8604C]" aria-hidden="true" />
            <span>HARBOR CONTROL · STACK LEDGER</span>
          </span>
          <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-[#FFFDF8]">
            One warm harbor for every project and service you ship.
          </h1>
          <p className="text-sm leading-relaxed text-[#C9D6E6]">
            Keep planned builds and shipped production stacks organized by
            layer, provider, and renewal date without ever storing a single key
            or password.
          </p>
        </div>

        <div className="relative z-10 mb-6 flex items-start gap-3 rounded-[16px] border border-[#FFFDF8]/15 bg-[#FFFDF8]/10 p-4 text-xs leading-relaxed text-[#FFFDF8]/90">
          <ShieldCheck
            size={18}
            weight="bold"
            className="mt-0.5 shrink-0 text-[#F2B84B]"
            aria-hidden="true"
          />
          <span>
            Zero-credentials policy enforced. API keys, JWTs, and database URIs
            with passwords are blocked on every text field and MCP tool call.
          </span>
        </div>

        <OceanWaveStrip
          height={34}
          baseColor="#2F6699"
          className="absolute inset-x-0 bottom-0 opacity-85"
        />
      </aside>

      {/* Form Column */}
      <div className="lg:col-span-7 flex flex-col min-h-[100dvh]">
        <header className="flex items-center justify-between border-b border-border bg-surface/85 px-5 py-3.5 backdrop-blur-xs lg:border-b-0 lg:bg-transparent lg:px-8 lg:pt-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-display text-lg font-bold tracking-tight text-ink lg:hidden"
          >
            <ShipYardMark size={26} variant="light" />
            <span>Shipyard</span>
          </Link>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-2.5">
            <ThemeToggle compact />
            <Link
              to="/"
              className="inline-flex items-center gap-1 rounded-[10px] border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink lg:hidden"
            >
              <ArrowLeft size={13} weight="bold" aria-hidden="true" />
              <span>Home</span>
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
