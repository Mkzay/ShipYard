import { createFileRoute } from "@tanstack/react-router";
import { hasDatabaseUrl } from "@/db";
import { getAuth } from "@/lib/auth";

function unconfiguredResponse(): Response {
  return new Response(
    JSON.stringify({
      message:
        "Database is not configured yet. Add DATABASE_URL to .dev.vars before signing in.",
    }),
    {
      status: 503,
      headers: { "content-type": "application/json" },
    },
  );
}

export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        if (!hasDatabaseUrl()) {
          return unconfiguredResponse();
        }
        return getAuth().handler(request);
      },
      POST: async ({ request }) => {
        if (!hasDatabaseUrl()) {
          return unconfiguredResponse();
        }
        return getAuth().handler(request);
      },
    },
  },
});
