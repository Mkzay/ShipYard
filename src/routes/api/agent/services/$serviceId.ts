import { createFileRoute } from "@tanstack/react-router";
import {
  authenticateAgentRequest,
  deleteAgentService,
  updateAgentService,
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

export const Route = createFileRoute("/api/agent/services/$serviceId")({
  server: {
    handlers: {
      PATCH: async ({ request, params }) => {
        const auth = await authenticateAgentRequest(request);
        if (!auth.ok) {
          return jsonNoStore(auth.status, { ok: false, error: auth.error });
        }

        let rawBody: unknown;
        try {
          rawBody = await request.json();
        } catch {
          return jsonNoStore(400, {
            ok: false,
            error: "Request body must be valid JSON.",
          });
        }

        const res = await updateAgentService(
          auth.userId,
          { id: params.serviceId },
          rawBody,
        );
        if (!res.ok) {
          return jsonNoStore(res.status, {
            ok: false,
            field: "field" in res ? (res.field ?? null) : null,
            error: res.error,
          });
        }

        return jsonNoStore(200, res);
      },
      DELETE: async ({ request, params }) => {
        const auth = await authenticateAgentRequest(request);
        if (!auth.ok) {
          return jsonNoStore(auth.status, { ok: false, error: auth.error });
        }

        const res = await deleteAgentService(auth.userId, {
          id: params.serviceId,
        });
        if (!res.ok) {
          return jsonNoStore(res.status, { ok: false, error: res.error });
        }

        return jsonNoStore(200, res);
      },
    },
  },
});
