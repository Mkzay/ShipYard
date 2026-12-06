import type { ReactNode } from "react";
import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRoute,
} from "@tanstack/react-router";
import { ArrowLeft, WarningCircle } from "@phosphor-icons/react";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import { ShipYardMark } from "@/components/app/shipyard-logo";
import appCss from "@/styles/app.css?url";

const SITE_URL = "https://shipyard.mkzay.workers.dev";
const SITE_TITLE = "ShipYard | Track every project and service you ship";
const SITE_DESCRIPTION =
  "A calm project and stack registry to track what every build runs on, what depends on what, and what expires next. Never stores credentials.";
const OG_IMAGE_URL = `${SITE_URL}/og-card.png`;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "viewport",
        content:
          "width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content",
      },
      { name: "theme-color", content: "#F5F7FC" },
      { name: "color-scheme", content: "light dark" },
      { title: SITE_TITLE },
      { name: "description", content: SITE_DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "ShipYard" },
      { property: "og:title", content: SITE_TITLE },
      { property: "og:description", content: SITE_DESCRIPTION },
      { property: "og:image", content: OG_IMAGE_URL },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      {
        property: "og:image:alt",
        content:
          "ShipYard Indigo and Citrus architectural preview showing project systems, dependencies, and status tracking.",
      },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: SITE_TITLE },
      { name: "twitter:description", content: SITE_DESCRIPTION },
      { name: "twitter:image", content: OG_IMAGE_URL },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "stylesheet", href: appCss },
    ],
  }),
  errorComponent: RootErrorPage,
  notFoundComponent: NotFoundPage,
  component: RootComponent,
});

function RootErrorPage({ error }: { error: unknown }) {
  const message =
    error instanceof Error && error.message
      ? error.message
      : "An unexpected error occurred while loading this page.";

  return (
    <div className="blueprint-grid min-h-[100dvh] flex flex-col items-center justify-center bg-canvas px-5 text-center text-ink">
      <div className="surface-card max-w-md rounded-2xl p-8">
        <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-xl bg-danger-soft text-danger">
          <WarningCircle size={22} weight="regular" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-ink">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">{message}</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (typeof window !== "undefined") {
                window.location.reload();
              }
            }}
            className="btn-primary tactile-press inline-flex items-center rounded-xl px-4 py-2 text-sm font-semibold"
          >
            Reload page
          </button>
          <Link
            to="/dashboard"
            className="tactile-press inline-flex items-center gap-1.5 rounded-xl border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-ink hover:border-primary hover:text-primary"
          >
            <ArrowLeft size={15} weight="regular" aria-hidden="true" />
            <span>Back to dashboard</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="blueprint-grid min-h-[100dvh] flex flex-col items-center justify-center bg-canvas px-5 text-center text-ink">
      <div className="surface-card max-w-md rounded-2xl p-8">
        <div className="mx-auto flex justify-center">
          <ShipYardMark size={40} />
        </div>
        <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          404
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink">
          Page not found
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          The route you opened does not exist in this ShipYard workspace.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="btn-primary tactile-press inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold"
          >
            <ArrowLeft size={15} weight="regular" aria-hidden="true" />
            <span>Back to ShipYard</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

function RootComponent() {
  return (
    <RootDocument>
      <Outlet />
    </RootDocument>
  );
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <HeadContent />
      </head>
      <body className="min-h-[100dvh] bg-canvas text-ink font-sans antialiased selection:bg-primary selection:text-on-primary">
        {children}
        <Scripts />
      </body>
    </html>
  );
}
