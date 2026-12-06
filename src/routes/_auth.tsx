import { Link, Outlet, createFileRoute, redirect, useLocation } from "@tanstack/react-router";
import { ArrowLeft, ShieldCheck } from "@phosphor-icons/react";
import { getSessionFn } from "@/lib/auth.functions";
import { ShipYardMark } from "@/components/app/shipyard-logo";
import { AuthHarborIllustration } from "@/components/harbor/harbor-illustrations";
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
  const location = useLocation();
  const authMode = location.pathname.includes("/sign-up") ? "sign-up" : "sign-in";

  return (
    <div className="blueprint-grid min-h-[100dvh] grid grid-cols-1 lg:grid-cols-12 bg-canvas text-ink">
      {/* Harbor Control Navy Panel (Desktop Left, Sticky Full Viewport) */}
      <aside className="relative hidden lg:sticky lg:top-0 lg:flex lg:h-[100dvh] lg:col-span-5 flex-col justify-between gap-6 overflow-hidden bg-[#1F3A5F] p-8 xl:p-10 text-[#FFFDF8]">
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

        <div className="relative z-10 space-y-5">
          <div className="max-w-md space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FFFDF8]/14 px-3 py-1 font-mono text-[11px] font-medium text-[#FFFDF8]">
              <span className="h-2 w-2 rounded-full bg-[#E8604C]" aria-hidden="true" />
              <span>HARBOR CONTROL · STACK LEDGER</span>
            </span>
            <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-[#FFFDF8]">
              One warm harbor for every project and service you ship.
            </h1>
            <p className="text-sm leading-relaxed text-[#C9D6E6]">
              Keep planned builds and shipped production stacks organized by
              layer, provider, and renewal date without ever storing a single
              key or password.
            </p>
          </div>

          {/* Framed Harbor Control Blueprint Drafting Card (Distinct per Sign-In / Sign-Up) */}
          <div className="overflow-hidden rounded-[20px] border border-[#FFFDF8]/18 bg-[#132640] shadow-[0_20px_44px_-22px_rgba(10,20,36,0.65)]">
            <AuthHarborIllustration variant="desktop" mode={authMode} />
          </div>
        </div>

        <div className="relative z-10 flex items-start gap-3 rounded-[16px] border border-[#FFFDF8]/15 bg-[#FFFDF8]/10 p-4 text-xs leading-relaxed text-[#FFFDF8]/90">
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
      </aside>

      {/* Form Column (+ Mobile / Tablet Harbor Illustration Card) */}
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

        <main className="flex flex-1 items-center justify-center px-5 py-6 sm:px-8 sm:py-8">
          <div className="w-full max-w-md space-y-4">
            {/* Mobile & Tablet Blueprint Drafting Banner */}
            <div className="overflow-hidden rounded-[20px] border border-[#1F3A5F]/20 bg-[#132640] text-[#FFFDF8] lg:hidden">
              <div className="px-5 pt-4 pb-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-[#C9D6E6]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E8604C]" aria-hidden="true" />
                  <span>
                    {authMode === "sign-up"
                      ? "New workspace · Isolated ledger"
                      : "Harbor blueprint · Zero credentials"}
                  </span>
                </span>
                <p className="mt-1 font-display text-lg font-bold leading-snug tracking-tight text-[#FFFDF8]">
                  {authMode === "sign-up"
                    ? "Provision your project & stack ledger."
                    : "Your whole stack, mapped by layer."}
                </p>
              </div>
              <AuthHarborIllustration variant="compact" mode={authMode} />
            </div>

            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
