import { describe, expect, it } from "vitest";
import {
  AGENT_TOKEN_PREFIX,
  buildAgentOpenApiSpec,
  buildAgentSetupPrompt,
  buildChatAgentPortfolioPrompt,
  buildCurlUpsertSnippet,
  buildMcpConfigSnippet,
  extractTokenPrefix,
  generateRawAgentToken,
  hashAgentToken,
  parseAgentJsonText,
  parseBearerToken,
  validateAgentBulkUpsertPayload,
  validateAgentUpsertPayload,
  validateTokenName,
} from "@/lib/agent-sync";
import { handleMcpJsonRpc } from "@/lib/agent-sync.server";
import { inspectForSecrets } from "@/lib/secret-guard";

describe("agent token helpers & Secret Guard", () => {
  it("generates sy_pat_ tokens, extracts safe prefix, hashes deterministically, and blocks them in Secret Guard", async () => {
    const raw = generateRawAgentToken();
    expect(raw.startsWith(AGENT_TOKEN_PREFIX)).toBe(true);
    expect(raw.length).toBeGreaterThan(30);

    const prefix = extractTokenPrefix(raw);
    expect(prefix.startsWith("sy_pat_")).toBe(true);
    expect(prefix.endsWith("...")).toBe(true);

    const hashA = await hashAgentToken(raw);
    const hashB = await hashAgentToken(raw);
    expect(hashA).toBe(hashB);
    expect(hashA).toMatch(/^[0-9a-f]{64}$/);
    expect(hashA).not.toBe(raw);

    expect(parseBearerToken(`Bearer ${raw}`)).toBe(raw);
    expect(parseBearerToken("Basic abc")).toBeNull();
    expect(parseBearerToken(null)).toBeNull();

    const secretCheck = inspectForSecrets(`sync with ${raw}`);
    expect(secretCheck.blocked).toBe(true);
    expect(secretCheck.matchType).toBe("known_api_key_prefix");
  });

  it("validates token names and blocks credential strings", () => {
    expect(validateTokenName("Antigravity")).toEqual({
      ok: true,
      name: "Antigravity",
    });
    expect(validateTokenName("   ").ok).toBe(false);
    expect(
      validateTokenName(["sk", "live", "abcdefghijklmnop1234"].join("_")).ok,
    ).toBe(false);
  });
});

describe("validateAgentUpsertPayload", () => {
  it("normalizes valid project, fuzzy stack layers, and dates", () => {
    const res = validateAgentUpsertPayload({
      name: "ShipYard",
      status: "live",
      size: "big",
      description: "Project and stack ledger",
      liveUrl: "https://shipyard.mkzay.workers.dev",
      techStack: [
        { name: "React", category: "frontend" },
        { name: "TypeScript", category: "language" },
      ],
      stack: [
        {
          layer: "Frontend",
          service: "Cloudflare Workers",
          plan: "free",
          state: "actual",
        },
        {
          layer: "database",
          service: "Neon",
          plan: "free",
        },
      ],
      dates: [
        {
          type: "domain_expiry",
          date: "2027-01-15",
          note: "Renew shipyard domain",
          service: "Cloudflare",
        },
      ],
    });

    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.data.name).toBe("ShipYard");
    expect(res.data.hasTechStack).toBe(true);
    expect(res.data.techStack).toEqual([
      { name: "React", category: "frontend" },
      { name: "TypeScript", category: "language" },
    ]);
    expect(res.data.stack[0]?.layer).toBe("frontend_host");
    expect(res.data.stack[0]?.serviceKind).toBe("host");
    expect(res.data.stack[1]?.state).toBe("actual");
    expect(res.data.dates[0]?.type).toBe("domain_expiry");
  });

  it("rejects missing name, invalid URLs, and Secret Guard violations across project, stack, and dates", () => {
    const badTechSecret = validateAgentUpsertPayload({
      name: "BadTech",
      techStack: [
        {
          name: ["sk", "live", "abcdefghijklmnop1234"].join("_"),
          category: "backend",
        },
      ],
    });
    expect(badTechSecret.ok).toBe(false);

    expect(validateAgentUpsertPayload({ status: "live" }).ok).toBe(false);

    const badUrl = validateAgentUpsertPayload({
      name: "BadURL",
      liveUrl: "ftp://example.com",
    });
    expect(badUrl.ok).toBe(false);

    const badProjectNotes = validateAgentUpsertPayload({
      name: "LeakedNotes",
      notes: "DATABASE_URL=postgres://user:secretpass@host.neon.tech/db",
    });
    expect(badProjectNotes.ok).toBe(false);

    const badStackNotes = validateAgentUpsertPayload({
      name: "LeakedStack",
      stack: [
        {
          layer: "email",
          service: "Resend",
          notes: "Using re_1234567890abcdef12345",
        },
      ],
    });
    expect(badStackNotes.ok).toBe(false);

    const badDateNote = validateAgentUpsertPayload({
      name: "LeakedDate",
      dates: [
        {
          date: "2027-03-01",
          note: `Rotate ${["sk", "live", "abcdefghijklmnopqrstuv"].join("_")}`,
        },
      ],
    });
    expect(badDateNote.ok).toBe(false);
  });
});

describe("prompt & config builders", () => {
  it("builds setup prompt, MCP JSON, and curl snippet for the target origin", () => {
    const prompt = buildAgentSetupPrompt("https://shipyard.mkzay.workers.dev");
    expect(prompt).toContain("https://shipyard.mkzay.workers.dev/api/mcp");
    expect(prompt).toContain(
      "https://shipyard.mkzay.workers.dev/api/agent/projects/upsert",
    );
    expect(prompt).toContain("NEVER include API keys");
    expect(prompt).toContain("bulk_upsert_projects");

    const mcp = buildMcpConfigSnippet(
      "https://shipyard.mkzay.workers.dev",
      "sy_pat_demo123",
    );
    expect(mcp).toContain("https://shipyard.mkzay.workers.dev/api/mcp");
    expect(mcp).toContain("Bearer sy_pat_demo123");

    const curl = buildCurlUpsertSnippet("https://shipyard.mkzay.workers.dev");
    expect(curl).toContain(
      "https://shipyard.mkzay.workers.dev/api/agent/projects/upsert",
    );

    const chatPrompt = buildChatAgentPortfolioPrompt();
    expect(chatPrompt).toContain('"projects"');
    expect(chatPrompt).toContain("STRICT SECURITY RULE");

    const openApi = buildAgentOpenApiSpec("https://shipyard.mkzay.workers.dev");
    expect(openApi.openapi).toBe("3.1.0");
    expect(openApi.servers[0]?.url).toBe("https://shipyard.mkzay.workers.dev");
    expect(Object.keys(openApi.paths)).toEqual([
      "/api/agent/projects",
      "/api/agent/services",
      "/api/agent/projects/upsert",
      "/api/agent/projects/bulk-upsert",
      "/api/agent/projects/{projectId}",
      "/api/agent/stack/{entryId}",
      "/api/agent/services/{serviceId}",
      "/api/agent/dates",
      "/api/agent/dates/{dateId}",
    ]);
    expect(openApi.components.securitySchemes.BearerAuth.scheme).toBe("bearer");
  });
});

describe("parseAgentJsonText & validateAgentBulkUpsertPayload", () => {
  it("parses plain or fenced JSON and isolates Secret Guard errors in bulk payloads", () => {
    const fenced = [
      "```json",
      JSON.stringify({
        projects: [
          {
            name: "Imposter Game",
            status: "live",
            stack: [{ layer: "frontend_host", service: "Cloudflare Pages" }],
          },
          {
            name: "Leaked App",
            notes: `TOKEN=${["sk", "live", "abcdefghijklmnopqrstuv"].join("_")}`,
          },
        ],
      }),
      "```",
    ].join("\n");

    const parsed = parseAgentJsonText(fenced);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    const validated = validateAgentBulkUpsertPayload(parsed.value);
    expect(validated.ok).toBe(true);
    if (!validated.ok) return;

    expect(validated.valid).toHaveLength(1);
    expect(validated.valid[0]?.data.name).toBe("Imposter Game");
    expect(validated.errors).toHaveLength(1);
    expect(validated.errors[0]?.name).toBe("Leaked App");

    const bareArray = validateAgentBulkUpsertPayload([{ name: "Orbit" }]);
    expect(bareArray.ok).toBe(true);
    if (bareArray.ok) {
      expect(bareArray.valid[0]?.data.name).toBe("Orbit");
    }

    expect(parseAgentJsonText("{bad json").ok).toBe(false);
  });
});

describe("handleMcpJsonRpc", () => {
  it("handles initialize, notifications, tools/list, unknown method, and validation errors", async () => {
    const init = await handleMcpJsonRpc("user-1", {
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
    });
    expect(init.status).toBe(200);
    expect((init.body as { result: { serverInfo: { name: string } } }).result.serverInfo.name).toBe(
      "shipyard",
    );

    const notify = await handleMcpJsonRpc("user-1", {
      jsonrpc: "2.0",
      method: "notifications/initialized",
    });
    expect(notify.status).toBe(202);
    expect(notify.body).toBeNull();

    const listTools = await handleMcpJsonRpc("user-1", {
      jsonrpc: "2.0",
      id: 2,
      method: "tools/list",
    });
    const tools = (
      listTools.body as { result: { tools: Array<{ name: string }> } }
    ).result.tools.map((t) => t.name);
    expect(tools).toEqual([
      "list_projects",
      "list_services",
      "upsert_project_stack",
      "add_important_date",
      "bulk_upsert_projects",
      "update_project",
      "delete_project",
      "update_stack_entry",
      "delete_stack_entry",
      "update_service",
      "delete_service",
      "list_important_dates",
      "update_important_date",
      "delete_important_date",
    ]);

    for (const [toolName, args] of [
      ["update_project", { id: "not-a-uuid", name: "Test" }],
      ["delete_project", { id: "not-a-uuid" }],
      ["update_stack_entry", { entryId: "not-a-uuid", plan: "paid" }],
      ["delete_stack_entry", { entryId: "not-a-uuid" }],
      ["update_service", { id: "not-a-uuid", name: "Neon" }],
      ["delete_service", { id: "not-a-uuid" }],
      ["update_important_date", { dateId: "not-a-uuid", note: "Updated" }],
      ["delete_important_date", { dateId: "not-a-uuid" }],
    ] as const) {
      const res = await handleMcpJsonRpc("user-1", {
        jsonrpc: "2.0",
        id: `bad-${toolName}`,
        method: "tools/call",
        params: { name: toolName, arguments: args },
      });
      expect(res.status).toBe(200);
      expect(
        (res.body as { result: { isError: boolean } }).result.isError,
      ).toBe(true);
    }

    const invalidToolCall = await handleMcpJsonRpc("user-1", {
      jsonrpc: "2.0",
      id: 3,
      method: "tools/call",
      params: {
        name: "upsert_project_stack",
        arguments: {
          name: "Bad",
          notes: ["ghp", "1234567890abcdefghijklmnop"].join("_"),
        },
      },
    });
    expect(invalidToolCall.status).toBe(200);
    expect(
      (invalidToolCall.body as { result: { isError: boolean } }).result.isError,
    ).toBe(true);

    const unknownMethod = await handleMcpJsonRpc("user-1", {
      jsonrpc: "2.0",
      id: 4,
      method: "tools/nope",
    });
    expect((unknownMethod.body as { error: { code: number } }).error.code).toBe(
      -32601,
    );
  });
});
