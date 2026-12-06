import { createFileRoute } from "@tanstack/react-router";
import {
  addAgentImportantDate,
  authenticateAgentRequest,
  listAgentImportantDates,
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

export const Route = createFileRoute("/api/agent/dates/")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const auth = await authenticateAgentRequest(request);
        if (!auth.ok) {
          return jsonNoStore(auth.status, { ok: false, error: auth.error });
        }

        const dates = await listAgentImportantDates(auth.userId);
        return jsonNoStore(200, { ok: true, dates });
      },
      POST: async ({ request }) => {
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

        const res = await addAgentImportantDate(auth.userId, rawBody);
        if (!res.ok) {
          return jsonNoStore(422, { ok: false, error: res.error });
        }

        return jsonNoStore(200, res);
      },
    },
  },
});
