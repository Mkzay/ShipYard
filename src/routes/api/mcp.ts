import { createFileRoute } from "@tanstack/react-router";
import {
  MCP_TOOL_DEFINITIONS,
  authenticateAgentRequest,
  handleMcpJsonRpc,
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

export const Route = createFileRoute("/api/mcp")({
  server: {
    handlers: {
      GET: async () => {
        return jsonNoStore(200, {
          name: "shipyard",
          protocol: "mcp-streamable-http",
          auth: "Authorization: Bearer sy_pat_...",
          tools: MCP_TOOL_DEFINITIONS.map((t) => ({
            name: t.name,
            description: t.description,
          })),
        });
      },
      POST: async ({ request }) => {
        const auth = await authenticateAgentRequest(request);
        if (!auth.ok) {
          return jsonNoStore(auth.status, {
            jsonrpc: "2.0",
            id: null,
            error: { code: -32001, message: auth.error },
          });
        }

        let rawBody: unknown;
        try {
          rawBody = await request.json();
        } catch {
          return jsonNoStore(400, {
            jsonrpc: "2.0",
            id: null,
            error: { code: -32700, message: "Parse error: invalid JSON." },
          });
        }

        const dispatched = await handleMcpJsonRpc(auth.userId, rawBody);
        if (dispatched.body === null) {
          return new Response(null, {
            status: dispatched.status,
            headers: { "cache-control": "no-store" },
          });
        }

        return jsonNoStore(dispatched.status, dispatched.body);
      },
    },
  },
});
