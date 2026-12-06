import { createFileRoute } from "@tanstack/react-router";
import {
  authenticateAgentRequest,
  listAgentProjects,
} from "@/lib/agent-sync.server";

function jsonNoStore(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
    },
  });
}

export const Route = createFileRoute("/api/agent/projects/")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const auth = await authenticateAgentRequest(request);
        if (!auth.ok) {
          return jsonNoStore(auth.status, { ok: false, error: auth.error });
        }

        const url = new URL(request.url);
        const q = url.searchParams.get("q") ?? undefined;
        const status = url.searchParams.get("status") ?? undefined;
        const projects = await listAgentProjects(auth.userId, { q, status });

        return jsonNoStore(200, { ok: true, projects });
      },
    },
  },
});
