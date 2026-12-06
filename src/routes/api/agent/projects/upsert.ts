import { createFileRoute } from "@tanstack/react-router";
import { validateAgentUpsertPayload } from "@/lib/agent-sync";
import {
  authenticateAgentRequest,
  upsertAgentProject,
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

export const Route = createFileRoute("/api/agent/projects/upsert")({
  server: {
    handlers: {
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

        const validated = validateAgentUpsertPayload(rawBody);
        if (!validated.ok) {
          return jsonNoStore(422, {
            ok: false,
            field: validated.field ?? null,
            error: validated.error,
          });
        }

        const result = await upsertAgentProject(auth.userId, validated.data);
        return jsonNoStore(200, result);
      },
    },
  },
});
