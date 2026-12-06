import { createFileRoute } from "@tanstack/react-router";
import { validateAgentBulkUpsertPayload } from "@/lib/agent-sync";
import {
  authenticateAgentRequest,
  bulkUpsertAgentProjects,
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

export const Route = createFileRoute("/api/agent/projects/bulk-upsert")({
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

        const checked = validateAgentBulkUpsertPayload(rawBody);
        if (!checked.ok) {
          return jsonNoStore(422, { ok: false, error: checked.error });
        }

        if (checked.valid.length === 0) {
          return jsonNoStore(422, {
            ok: false,
            error:
              checked.errors[0]?.error ??
              "No valid projects found in bulk payload.",
            errors: checked.errors,
          });
        }

        const result = await bulkUpsertAgentProjects(auth.userId, rawBody);
        return jsonNoStore(200, result);
      },
    },
  },
});
