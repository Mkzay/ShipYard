import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, ShieldCheck } from "@phosphor-icons/react";
import { getSessionFn } from "@/lib/auth.functions";
import { StackInspectorPreview } from "@/components/landing/stack-inspector-preview";
import { QuestionsBento } from "@/components/landing/questions-bento";
import { SecretGuardDemo } from "@/components/landing/secret-guard-demo";
import { ShipYardMark } from "@/components/app/shipyard-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export const Route = createFileRoute("/")({
  loader: () => getSessionFn(),
  component: LandingPage,
});

function LandingPage() {
  const { session } = Route.useLoaderData();
  const isSignedIn = Boolean(session);

  return (
    <div className="blueprint-grid min-h-[100dvh] bg-canvas text-ink">
      {/* Single-line navigation bar (<= 80px) */}
      <header className="sticky top-0 z-30 border-b border-border/85 bg-canvas/88 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] w-full max-w-6xl items-center justify-between gap-4 px-5 md:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight text-ink"
          >
            <ShipYardMark size={28} />
            <span>ShipYard</span>
          </Link>

          <nav
            aria-label="Primary"
            className="flex items-center gap-3 sm:gap-5 text-sm font-medium"
          >
            <a
              href="#capabilities"
              className="hidden text-ink-muted transition-colors hover:text-ink sm:inline"
            >
              Capabilities
            </a>
            <a
              href="#security"
              className="hidden text-ink-muted transition-colors hover:text-ink sm:inline"
            >
              Security
            </a>
            <ThemeToggle compact />
            <Link
              to={isSignedIn ? "/dashboard" : "/sign-in"}
              className="btn-primary tactile-press inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold"
            >
              <span>{isSignedIn ? "Open workspace" : "Sign in"}</span>
              <ArrowRight size={15} weight="bold" aria-hidden="true" />
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* Asymmetric Systems Hero fitting cleanly within initial viewport */}
        <section className="mx-auto flex w-full max-w-6xl flex-col justify-center px-5 pt-10 pb-14 md:min-h-[calc(100svh-68px)] md:px-8 md:pt-12 md:pb-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-citrus/25 bg-citrus-soft px-3 py-1 text-xs font-semibold text-citrus-ink">
                <span className="h-1.5 w-1.5 rounded-full bg-citrus" aria-hidden="true" />
                <span>Systems &amp; Stack Registry · Zero credentials</span>
              </div>

              <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl lg:text-[3.35rem] leading-[1.06]">
                Know what every{" "}
                <span className="text-primary">system</span> you ship runs on.
              </h1>

              <p className="mt-4 max-w-[46ch] text-base leading-relaxed text-ink-muted">
                Map project frameworks, hosted services, and renewal dates in one
                architectural workspace — trace vendor dependencies before anything
                breaks.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to={isSignedIn ? "/dashboard" : "/sign-in"}
                  className="btn-primary tactile-press inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-5 py-2.5 text-sm font-semibold"
                >
                  <span>{isSignedIn ? "Open workspace" : "Sign in"}</span>
                  <ArrowRight size={16} weight="bold" aria-hidden="true" />
                </Link>
                <a
                  href="#security"
                  className="tactile-press inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-border-strong bg-surface px-4 py-2.5 text-sm font-semibold text-ink hover:border-primary/60 hover:text-primary"
                >
                  <ShieldCheck size={16} weight="bold" className="text-primary" aria-hidden="true" />
                  <span>Inspect Secret Guard</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <StackInspectorPreview />
            </div>
          </div>
        </section>

        <QuestionsBento />
        <SecretGuardDemo />

        {/* Closing Action Band */}
        <section className="mx-auto w-full max-w-6xl px-5 py-16 md:px-8 md:py-20">
          <div className="relative overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-br from-[#272496] via-[#3E3BD1] to-[#4A47E5] p-8 text-white shadow-[0_24px_54px_-24px_rgba(62,59,209,0.55)] md:flex md:items-center md:justify-between md:gap-8 md:p-10">
            <div className="max-w-xl">
              <span className="inline-flex items-center rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold text-white">
                Built for daily engineering clarity
              </span>
              <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-white md:text-3xl">
                Replace scattered chats and memory with one calm systems ledger.
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/80">
                Built for planned ideas, active builds, and live production
                apps. Log technologies, vendors, and MCP agent sync in under a
                minute.
              </p>
            </div>
            <Link
              to={isSignedIn ? "/dashboard" : "/sign-in"}
              className="btn-citrus tactile-press mt-6 inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-5 py-3 text-sm font-semibold md:mt-0"
            >
              <span>{isSignedIn ? "Open workspace" : "Sign in"}</span>
              <ArrowRight size={16} weight="bold" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-surface/65 py-8">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-3 px-5 text-xs text-ink-muted sm:flex-row sm:items-center md:px-8">
          <span className="inline-flex items-center gap-2 font-display text-sm font-bold text-ink">
            <ShipYardMark size={22} />
            <span>ShipYard</span>
          </span>
          <span>
            Standalone stack and dependency registry. Zero credentials stored.
          </span>
        </div>
      </footer>
    </div>
  );
}
