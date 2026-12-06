import { createFileRoute } from "@tanstack/react-router";
import {
  authenticateAgentRequest,
  deleteAgentProject,
  getAgentProject,
  updateAgentProject,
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

export const Route = createFileRoute("/api/agent/projects/$projectId")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const auth = await authenticateAgentRequest(request);
        if (!auth.ok) {
          return jsonNoStore(auth.status, { ok: false, error: auth.error });
        }

        const project = await getAgentProject(auth.userId, params.projectId);
        if (!project) {
          return jsonNoStore(404, { ok: false, error: "Project not found." });
        }

        return jsonNoStore(200, { ok: true, project });
      },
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

        const res = await updateAgentProject(
          auth.userId,
          { id: params.projectId },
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

        const res = await deleteAgentProject(auth.userId, {
          id: params.projectId,
        });
        if (!res.ok) {
          return jsonNoStore(res.status, { ok: false, error: res.error });
        }

        return jsonNoStore(200, res);
      },
    },
  },
});
