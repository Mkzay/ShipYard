import type { ReactNode } from "react";
import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRoute,
} from "@tanstack/react-router";
import { ArrowLeft, WarningCircle } from "@phosphor-icons/react";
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
      { name: "theme-color", content: "#F7F5F0" },
      { name: "color-scheme", content: "light" },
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
          "ShipYard editorial preview showing project stack layers, dependencies, and status tracking.",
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
    <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-paper px-5 text-center text-ink">
      <div className="max-w-md rounded-lg border border-border bg-surface p-8">
        <div className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-md bg-danger-soft text-danger">
          <WarningCircle size={20} weight="regular" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-serif text-2xl font-medium tracking-tight text-ink">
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
            className="tactile-press inline-flex items-center rounded-md bg-forest px-4 py-2 text-sm font-medium text-paper hover:bg-forest-hover"
          >
            Reload page
          </button>
          <Link
            to="/dashboard"
            className="tactile-press inline-flex items-center gap-1.5 rounded-md border border-border-strong bg-paper px-4 py-2 text-sm font-medium text-ink hover:border-ink"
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
    <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-paper px-5 text-center text-ink">
      <div className="max-w-md rounded-lg border border-border bg-surface p-8">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-forest">
          404
        </p>
        <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-ink">
          Page not found
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          The route you opened does not exist in this ShipYard workspace.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="tactile-press inline-flex items-center gap-2 rounded-md bg-forest px-4 py-2 text-sm font-medium text-paper hover:bg-forest-hover"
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
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="min-h-[100dvh] bg-paper text-ink font-sans antialiased selection:bg-forest selection:text-paper">
        {children}
        <Scripts />
      </body>
    </html>
  );
}
