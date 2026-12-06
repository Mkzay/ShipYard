import { createFileRoute } from "@tanstack/react-router";
import {
  authenticateAgentRequest,
  listAgentServices,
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

export const Route = createFileRoute("/api/agent/services/")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const auth = await authenticateAgentRequest(request);
        if (!auth.ok) {
          return jsonNoStore(auth.status, { ok: false, error: auth.error });
        }

        const services = await listAgentServices(auth.userId);
        return jsonNoStore(200, { ok: true, services });
      },
    },
  },
});
