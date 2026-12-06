import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "@phosphor-icons/react";
import { getSessionFn } from "@/lib/auth.functions";
import { StackInspectorPreview } from "@/components/landing/stack-inspector-preview";
import { QuestionsBento } from "@/components/landing/questions-bento";
import { SecretGuardDemo } from "@/components/landing/secret-guard-demo";
import { ShipYardMark } from "@/components/app/shipyard-logo";

export const Route = createFileRoute("/")({
  loader: () => getSessionFn(),
  component: LandingPage,
});

function LandingPage() {
  const { session } = Route.useLoaderData();
  const isSignedIn = Boolean(session);

  return (
    <div className="min-h-[100dvh] bg-paper text-ink">
      {/* Single-line navigation bar (<= 80px) */}
      <header className="border-b border-border/80 bg-paper/95 backdrop-blur-xs sticky top-0 z-30">
        <div className="mx-auto flex h-[68px] w-full max-w-6xl items-center justify-between px-5 md:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 font-serif text-xl font-semibold tracking-tight text-ink"
          >
            <ShipYardMark size={26} />
            <span>ShipYard</span>
          </Link>

          <nav
            aria-label="Primary"
            className="flex items-center gap-6 text-sm font-medium"
          >
            <a
              href="#capabilities"
              className="hidden text-ink-muted hover:text-ink sm:inline"
            >
              Capabilities
            </a>
            <a
              href="#security"
              className="hidden text-ink-muted hover:text-ink sm:inline"
            >
              Security
            </a>
            <Link
              to={isSignedIn ? "/dashboard" : "/sign-in"}
              className="tactile-press inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-forest px-4 py-2 text-sm font-medium text-paper hover:bg-forest-hover"
            >
              <span>{isSignedIn ? "Open workspace" : "Sign in"}</span>
              <ArrowRight size={15} weight="regular" aria-hidden="true" />
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* Asymmetric Split Hero fitting cleanly within initial viewport */}
        <section className="mx-auto flex w-full max-w-6xl flex-col justify-center px-5 pt-10 pb-14 md:min-h-[calc(100svh-68px)] md:px-8 md:pt-12 md:pb-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-forest">
                Stack registry
              </p>

              <h1 className="mt-4 font-serif text-4xl font-medium tracking-tight text-ink sm:text-5xl lg:text-[3.35rem] leading-[1.08]">
                Know what every{" "}
                <em className="italic font-normal text-forest inline-block leading-[1.12] pb-1">
                  project
                </em>{" "}
                runs on.
              </h1>

              <p className="mt-4 max-w-[44ch] text-base leading-relaxed text-ink-muted">
                Log the stack behind every build, trace shared vendor
                dependencies, and spot upcoming renewals before anything breaks.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to={isSignedIn ? "/dashboard" : "/sign-in"}
                  className="tactile-press inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-forest px-5 py-2.5 text-sm font-medium text-paper hover:bg-forest-hover"
                >
                  <span>{isSignedIn ? "Open workspace" : "Sign in"}</span>
                  <ArrowRight size={16} weight="regular" aria-hidden="true" />
                </Link>
                <a
                  href="#capabilities"
                  className="tactile-press inline-flex items-center whitespace-nowrap rounded-md border border-border-strong bg-surface px-4 py-2.5 text-sm font-medium text-ink hover:border-ink"
                >
                  See how it works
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

        {/* Closing band */}
        <section className="mx-auto w-full max-w-6xl px-5 py-16 md:px-8 md:py-20">
          <div className="flex flex-col items-start justify-between gap-6 rounded-lg border border-border bg-surface p-8 md:flex-row md:items-center md:p-10">
            <div className="max-w-xl">
              <h2 className="font-serif text-2xl font-medium tracking-tight text-ink md:text-3xl">
                Replace scattered chats and memory with one calm ledger.
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Built for planned ideas and live production systems alike. Log a
                full stack in under a minute.
              </p>
            </div>
            <Link
              to={isSignedIn ? "/dashboard" : "/sign-in"}
              className="tactile-press inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md bg-forest px-5 py-2.5 text-sm font-medium text-paper hover:bg-forest-hover"
            >
              <span>{isSignedIn ? "Open workspace" : "Sign in"}</span>
              <ArrowRight size={16} weight="regular" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-3 px-5 text-xs text-ink-muted sm:flex-row sm:items-center md:px-8">
          <span className="inline-flex items-center gap-2 font-serif text-sm font-semibold text-ink">
            <ShipYardMark size={20} />
            <span>ShipYard</span>
          </span>
          <span>
            Standalone stack and dependency ledger. Zero credentials stored.
          </span>
        </div>
      </footer>
    </div>
  );
}
