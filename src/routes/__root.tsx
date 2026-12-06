import type { ReactNode } from "react";
import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRoute,
} from "@tanstack/react-router";
import { ArrowLeft, ArrowClockwise } from "@phosphor-icons/react";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import { ShipYardMark } from "@/components/app/shipyard-logo";
import { StormHarborIllustration } from "@/components/harbor/harbor-illustrations";
import appCss from "@/styles/app.css?url";

const SITE_URL = "https://shipyard.mkzay.workers.dev";
const SITE_TITLE = "Shipyard | Your whole stack, on one screen.";
const SITE_DESCRIPTION =
  "Track every project you build, the services under each one, and the dates you cannot afford to miss. Zero credentials stored.";
const OG_IMAGE_URL = `${SITE_URL}/og-card.png?v=harbor-c`;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "viewport",
        content:
          "width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content",
      },
      { name: "theme-color", content: "#F6F1E7" },
      { name: "color-scheme", content: "light dark" },
      { title: SITE_TITLE },
      { name: "description", content: SITE_DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: SITE_URL },
      { property: "og:site_name", content: "Shipyard" },
      { property: "og:title", content: SITE_TITLE },
      { property: "og:description", content: SITE_DESCRIPTION },
      { property: "og:image", content: OG_IMAGE_URL },
      { property: "og:image:type", content: "image/png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      {
        property: "og:image:alt",
        content:
          "Shipyard Harbor Control preview showing warm paper typography, WishCanvas stack map nodes, and container ship panorama.",
      },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: SITE_TITLE },
      { name: "twitter:description", content: SITE_DESCRIPTION },
      { name: "twitter:image", content: OG_IMAGE_URL },
      {
        name: "twitter:image:alt",
        content:
          "Shipyard Harbor Control preview showing warm paper typography, WishCanvas stack map nodes, and container ship panorama.",
      },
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
      <div className="harbor-panel max-w-lg w-full overflow-hidden rounded-[20px]">
        <StormHarborIllustration />
        <div className="p-8">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-citrus-ink">
            Harbor alert
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink">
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
              className="btn-coral tactile-press inline-flex items-center gap-1.5 rounded-[12px] px-5 py-2.5 text-sm font-semibold"
            >
              <ArrowClockwise size={15} weight="bold" aria-hidden="true" />
              <span>Retry</span>
            </button>
            <Link
              to="/dashboard"
              className="btn-tertiary tactile-press inline-flex items-center gap-1.5 rounded-[12px] px-4 py-2.5 text-sm font-semibold"
            >
              <ArrowLeft size={15} weight="regular" aria-hidden="true" />
              <span>Back to overview</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="blueprint-grid min-h-[100dvh] flex flex-col items-center justify-center bg-canvas px-5 text-center text-ink">
      <div className="harbor-panel max-w-md rounded-[20px] p-8">
        <div className="mx-auto flex justify-center">
          <ShipYardMark size={44} />
        </div>
        <p className="mt-4 font-mono text-xs font-medium uppercase tracking-[0.12em] text-citrus-ink">
          404
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink">
          Berth not found
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          The route you opened does not exist in this Shipyard workspace.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="btn-coral tactile-press inline-flex items-center gap-2 rounded-[12px] px-5 py-2.5 text-sm font-semibold"
          >
            <ArrowLeft size={15} weight="regular" aria-hidden="true" />
            <span>Back to Shipyard</span>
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
      <body className="min-h-[100dvh] bg-canvas text-ink font-sans antialiased selection:bg-[var(--coral)] selection:text-white">
        {children}
        <Scripts />
      </body>
    </html>
  );
}
