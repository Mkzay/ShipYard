import { createFileRoute } from "@tanstack/react-router";
import { buildAgentOpenApiSpec } from "@/lib/agent-sync";

export const Route = createFileRoute("/api/agent/openapi.json")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = new URL(request.url).origin;
        return new Response(JSON.stringify(buildAgentOpenApiSpec(origin), null, 2), {
          status: 200,
          headers: {
            "content-type": "application/json",
            "cache-control": "no-store",
          },
        });
      },
    },
  },
});
