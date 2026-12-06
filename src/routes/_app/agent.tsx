import { useEffect, useId, useMemo, useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { copyTextSafe } from "@/lib/clipboard";
import { useServerFn } from "@tanstack/react-start";
import {
  Check,
  CheckCircle,
  Copy,
  Key,
  Plus,
  ShieldCheck,
  TerminalWindow,
  UploadSimple,
  WarningCircle,
} from "@phosphor-icons/react";
import {
  buildAgentSetupPrompt,
  buildChatAgentPortfolioPrompt,
  buildCurlUpsertSnippet,
  buildMcpConfigSnippet,
  parseAgentJsonText,
  validateAgentBulkUpsertPayload,
  type BulkValidationError,
} from "@/lib/agent-sync";
import {
  bulkSyncAgentJsonFn,
  createAgentTokenFn,
  listAgentTokensFn,
  revokeAgentTokenFn,
} from "@/lib/agent-tokens.functions";

export const Route = createFileRoute("/_app/agent")({
  loader: () => listAgentTokensFn(),
  component: AgentSyncPage,
});

type CopyTarget = "token" | "prompt" | "chatPrompt" | "mcp" | "curl" | "openapi";
type SnippetTab = "mcp" | "curl" | "openapi";

function formatShortTimestamp(iso: string | null): string {
  if (!iso) return "Never used";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Lagos",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(dt);
}

function AgentSyncPage() {
  const { tokens } = Route.useLoaderData();
  const router = useRouter();
  const createToken = useServerFn(createAgentTokenFn);
  const revokeToken = useServerFn(revokeAgentTokenFn);
  const bulkSyncJson = useServerFn(bulkSyncAgentJsonFn);
  const nameInputId = useId();
  const chatJsonTextareaId = useId();

  const [origin, setOrigin] = useState("https://shipyard.mkzay.workers.dev");
  const [tokenName, setTokenName] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [freshRawToken, setFreshRawToken] = useState<string | null>(null);
  const [embedTokenInSnippets, setEmbedTokenInSnippets] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<CopyTarget | null>(null);
  const [snippetTab, setSnippetTab] = useState<SnippetTab>("mcp");

  const [chatJsonText, setChatJsonText] = useState("");
  const [chatSyncBusy, setChatSyncBusy] = useState(false);
  const [chatSyncSummary, setChatSyncSummary] = useState<string | null>(null);
  const [chatSyncError, setChatSyncError] = useState<string | null>(null);
  const [chatRowErrors, setChatRowErrors] = useState<BulkValidationError[]>([]);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.origin) {
      setOrigin(window.location.origin);
    }
  }, []);

  const snippetToken =
    embedTokenInSnippets && freshRawToken ? freshRawToken : undefined;

  const setupPrompt = useMemo(
    () => buildAgentSetupPrompt(origin, snippetToken),
    [origin, snippetToken],
  );
  const chatPortfolioPrompt = useMemo(() => buildChatAgentPortfolioPrompt(), []);
  const mcpConfig = useMemo(
    () => buildMcpConfigSnippet(origin, snippetToken),
    [origin, snippetToken],
  );
  const curlSnippet = useMemo(
    () => buildCurlUpsertSnippet(origin, snippetToken),
    [origin, snippetToken],
  );
  const openApiUrl = `${origin.replace(/\/+$/, "")}/api/agent/openapi.json`;

  const chatPreview = useMemo(() => {
    if (!chatJsonText.trim()) return null;
    const parsed = parseAgentJsonText(chatJsonText);
    if (!parsed.ok) {
      return { ok: false as const, error: parsed.error };
    }
    const checked = validateAgentBulkUpsertPayload(parsed.value);
    if (!checked.ok) {
      return { ok: false as const, error: checked.error };
    }
    const totalLayers = checked.valid.reduce(
      (sum, item) => sum + item.data.stack.length,
      0,
    );
    return {
      ok: true as const,
      validCount: checked.valid.length,
      totalLayers,
      items: checked.valid.slice(0, 6).map((item) => ({
        name: item.data.name,
        status: item.data.status ?? "building",
        layers: item.data.stack.length,
      })),
      errors: checked.errors,
    };
  }, [chatJsonText]);

  async function handleChatSync() {
    if (!chatJsonText.trim()) return;
    setChatSyncBusy(true);
    setChatSyncSummary(null);
    setChatSyncError(null);
    setChatRowErrors([]);
    try {
      const res = await bulkSyncJson({ data: { jsonText: chatJsonText } });
      if (!res.ok) {
        setChatSyncError(res.error);
        return;
      }
      await router.invalidate({ sync: true });
      setChatSyncSummary(
        `Synced ${res.syncedCount} ${res.syncedCount === 1 ? "project" : "projects"} (${res.createdProjects} created, ${res.updatedProjects} updated), ${res.stackCreated + res.stackUpdated} stack layers updated, ${res.servicesCreated} new services, ${res.datesCreated} dates added.`,
      );
      setChatRowErrors(res.errors);
    } catch {
      setChatSyncError("Could not sync JSON payload. Check formatting and try again.");
    } finally {
      setChatSyncBusy(false);
    }
  }

  async function handleCopy(target: CopyTarget, value: string) {
    const ok = await copyTextSafe(value);
    if (ok) {
      setCopiedKey(target);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === target ? null : current));
      }, 2000);
    } else {
      setActionError("Clipboard copy failed. Select and copy manually.");
    }
  }

  async function handleCreateToken(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCreateError(null);
    setActionError(null);
    setCreating(true);
    try {
      const res = await createToken({ data: { name: tokenName } });
      if (!res.ok) {
        setCreateError(res.error);
        setCreating(false);
        return;
      }
      setFreshRawToken(res.rawToken);
      setTokenName("");
      await router.invalidate({ sync: true });
    } catch {
      setCreateError("Could not generate token. Try again.");
    } finally {
      setCreating(false);
    }
  }

  async function handleRevoke(id: string) {
    setRevokingId(id);
    setActionError(null);
    try {
      const res = await revokeToken({ data: { id } });
      if (!res.ok) {
        setActionError(res.error);
        return;
      }
      await router.invalidate({ sync: true });
    } catch {
      setActionError("Could not revoke token. Try again.");
    } finally {
      setRevokingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <div className="flex items-center gap-2 text-forest">
          <TerminalWindow size={17} weight="regular" aria-hidden="true" />
          <span className="text-xs font-medium">Direct AI coding integration</span>
        </div>
        <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Agent Sync
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-ink-muted">
          Let Antigravity, Claude Code, Codex, or Cursor create and update your
          projects and stacks directly as you ship, with Secret Guard blocking
          any accidental credentials.
        </p>
      </div>

      {/* Section 1: Agent Setup Prompt */}
      <section className="harbor-panel rounded-[20px] p-6 space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div>
            <h3 className="font-display text-lg font-bold text-ink">
              Copy-paste Agent Setup Prompt
            </h3>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-ink-muted">
              Paste this prompt into your coding agent&apos;s instructions,{" "}
              <code className="font-mono">AGENTS.md</code>, or chat so it knows
              your ShipYard endpoint, MCP tools, and zero-credentials rules.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleCopy("prompt", setupPrompt)}
            className="tactile-press inline-flex shrink-0 items-center gap-1.5 self-start rounded-md bg-forest px-3.5 py-2 text-xs font-medium text-paper hover:bg-forest-hover sm:self-auto"
          >
            {copiedKey === "prompt" ? (
              <>
                <Check size={14} weight="regular" aria-hidden="true" />
                <span>Prompt copied</span>
              </>
            ) : (
              <>
                <Copy size={14} weight="regular" aria-hidden="true" />
                <span>Copy setup prompt</span>
              </>
            )}
          </button>
        </div>

        {freshRawToken ? (
          <label className="inline-flex items-center gap-2 text-xs text-ink-muted">
            <input
              type="checkbox"
              checked={embedTokenInSnippets}
              onChange={(e) => setEmbedTokenInSnippets(e.target.checked)}
              className="h-4 w-4 rounded border-border-strong text-forest focus:ring-forest"
            />
            <span>
              Embed my newly generated token into the prompt & snippets below
              (only available right now)
            </span>
          </label>
        ) : null}

        <pre className="overflow-x-auto whitespace-pre-wrap rounded-md border border-border bg-paper p-4 font-mono text-xs leading-relaxed text-ink">
          {setupPrompt}
        </pre>
      </section>

      {/* Section 2: Chat Agent (No-API) Sync */}
      <section className="rounded-lg border border-border bg-surface p-6 space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div>
            <h3 className="font-display text-lg font-bold text-ink">
              Chat Agent Sync (ChatGPT, Claude, Gemini, no API needed)
            </h3>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-ink-muted">
              Already have a conversation with an AI that knows your past
              projects? Copy this prompt there, then paste its JSON reply below
              to sync everything in one pass.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleCopy("chatPrompt", chatPortfolioPrompt)}
            className="tactile-press inline-flex shrink-0 items-center gap-1.5 self-start rounded-md border border-border-strong bg-paper px-3.5 py-2 text-xs font-medium text-ink hover:border-ink sm:self-auto"
          >
            {copiedKey === "chatPrompt" ? (
              <>
                <Check size={14} weight="regular" aria-hidden="true" />
                <span>Chat prompt copied</span>
              </>
            ) : (
              <>
                <Copy size={14} weight="regular" aria-hidden="true" />
                <span>Copy chat prompt</span>
              </>
            )}
          </button>
        </div>

        <details className="rounded-md border border-border bg-paper/60 p-3.5">
          <summary className="cursor-pointer text-xs font-medium text-ink">
            Preview portfolio export prompt
          </summary>
          <pre className="mt-3 overflow-x-auto whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-ink-muted">
            {chatPortfolioPrompt}
          </pre>
        </details>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={chatJsonTextareaId}
            className="text-xs font-medium text-ink"
          >
            Paste JSON from your chat assistant
          </label>
          <textarea
            id={chatJsonTextareaId}
            rows={6}
            value={chatJsonText}
            onChange={(e) => {
              setChatJsonText(e.target.value);
              setChatSyncSummary(null);
              setChatSyncError(null);
              setChatRowErrors([]);
            }}
            placeholder='{"projects":[{"name":"Imposter Game","status":"live","stack":[{"layer":"frontend_host","service":"Cloudflare Pages","plan":"free","state":"actual"}]}]}'
            className="w-full rounded-md border border-border-strong bg-paper px-3.5 py-2.5 font-mono text-xs text-ink placeholder:text-ink-muted/60 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20"
          />
        </div>

        {chatPreview ? (
          chatPreview.ok ? (
            <div className="rounded-md border border-border bg-paper/70 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-ink tabular-nums">
                  Preview: {chatPreview.validCount} projects ready (
                  {chatPreview.totalLayers} stack layers)
                </span>
                {chatPreview.errors.length > 0 ? (
                  <span className="font-medium text-danger tabular-nums">
                    {chatPreview.errors.length} flagged (will skip)
                  </span>
                ) : (
                  <span className="text-forest">Passed Secret Guard</span>
                )}
              </div>

              {chatPreview.items.length > 0 ? (
                <div className="divide-y divide-border rounded border border-border bg-surface">
                  {chatPreview.items.map((item, idx) => (
                    <div
                      key={`${item.name}-${idx}`}
                      className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                    >
                      <span className="min-w-0 truncate font-medium text-ink">
                        {item.name}
                      </span>
                      <span className="shrink-0 text-ink-muted tabular-nums">
                        {item.status} · {item.layers}{" "}
                        {item.layers === 1 ? "layer" : "layers"}
                      </span>
                    </div>
                  ))}
                </div>
              ) : null}

              {chatPreview.errors.length > 0 ? (
                <div className="space-y-1 rounded border border-danger/30 bg-danger-soft p-3 text-xs text-danger">
                  {chatPreview.errors.slice(0, 5).map((err) => (
                    <p key={`${err.index}-${err.name}`}>
                      Project #{err.index + 1} ({err.name}): {err.error}
                    </p>
                  ))}
                </div>
              ) : null}
            </div>
          ) : (
            <div
              role="alert"
              className="rounded-md border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-xs text-danger"
            >
              {chatPreview.error}
            </div>
          )
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={!chatJsonText.trim() || chatSyncBusy}
            onClick={() => {
              setChatJsonText("");
              setChatSyncSummary(null);
              setChatSyncError(null);
              setChatRowErrors([]);
            }}
            className="tactile-press rounded-md border border-border-strong bg-paper px-3.5 py-2 text-xs font-medium text-ink hover:border-ink disabled:opacity-50"
          >
            Clear
          </button>

          <button
            type="button"
            disabled={
              !chatPreview ||
              !chatPreview.ok ||
              chatPreview.validCount === 0 ||
              chatSyncBusy
            }
            onClick={() => void handleChatSync()}
            className="tactile-press inline-flex items-center gap-2 rounded-md bg-forest px-4 py-2 text-sm font-medium text-paper hover:bg-forest-hover disabled:opacity-60"
          >
            <UploadSimple size={15} weight="regular" aria-hidden="true" />
            <span>
              {chatSyncBusy ? "Syncing..." : "Sync projects to ShipYard"}
            </span>
          </button>
        </div>

        {chatSyncSummary ? (
          <div className="flex items-start gap-2 rounded-md border border-forest/25 bg-forest-soft px-3.5 py-2.5 text-xs text-forest">
            <CheckCircle
              size={16}
              weight="regular"
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <span>{chatSyncSummary}</span>
          </div>
        ) : null}

        {chatSyncError ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-md border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-xs text-danger"
          >
            <WarningCircle
              size={16}
              weight="regular"
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <span>{chatSyncError}</span>
          </div>
        ) : null}

        {chatRowErrors.length > 0 ? (
          <div className="space-y-1 rounded-md border border-danger/30 bg-danger-soft p-3 text-xs text-danger">
            {chatRowErrors.map((err) => (
              <p key={`${err.index}-${err.name}`}>
                Project #{err.index + 1} ({err.name}): {err.error}
              </p>
            ))}
          </div>
        ) : null}
      </section>

      {/* Section 3: Personal Agent Tokens */}
      <section className="rounded-lg border border-border bg-surface p-6 space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Key size={18} weight="regular" className="text-forest" aria-hidden="true" />
              <h3 className="font-serif text-lg font-medium text-ink">
                Personal Agent Tokens
              </h3>
            </div>
            <p className="mt-1 text-xs text-ink-muted">
              Tokens are stored as one-way SHA-256 hashes only and scoped to
              your workspace. Revoke any token at any time.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-forest/25 bg-forest-soft px-2.5 py-1 text-[11px] font-medium text-forest sm:self-auto">
            <ShieldCheck size={14} weight="regular" aria-hidden="true" />
            <span>SHA-256 hashed</span>
          </span>
        </div>

        <form
          onSubmit={handleCreateToken}
          className="flex flex-col gap-2.5 sm:flex-row sm:items-end"
          noValidate
        >
          <div className="flex flex-1 flex-col gap-1.5">
            <label
              htmlFor={nameInputId}
              className="text-xs font-medium text-ink"
            >
              Token label
            </label>
            <input
              id={nameInputId}
              type="text"
              value={tokenName}
              onChange={(e) => setTokenName(e.target.value)}
              placeholder="e.g. Antigravity, Claude Code, Cursor"
              className="w-full rounded-md border border-border-strong bg-paper px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20"
            />
          </div>
          <button
            type="submit"
            disabled={creating}
            className="tactile-press inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md bg-forest px-4 py-2 text-sm font-medium text-paper hover:bg-forest-hover disabled:opacity-60"
          >
            <Plus size={16} weight="regular" aria-hidden="true" />
            <span>{creating ? "Generating..." : "Generate token"}</span>
          </button>
        </form>

        {createError ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-md border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-xs text-danger"
          >
            <WarningCircle
              size={16}
              weight="regular"
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <span>{createError}</span>
          </div>
        ) : null}

        {freshRawToken ? (
          <div className="rounded-md border border-forest/30 bg-forest-soft/60 p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-forest">
                Copy your new token now. It will not be shown again
              </p>
              <button
                type="button"
                onClick={() => void handleCopy("token", freshRawToken)}
                className="tactile-press inline-flex items-center gap-1.5 rounded-md border border-forest/30 bg-surface px-3 py-1 text-xs font-medium text-forest hover:border-forest"
              >
                {copiedKey === "token" ? (
                  <>
                    <Check size={13} weight="regular" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={13} weight="regular" aria-hidden="true" />
                    <span>Copy token</span>
                  </>
                )}
              </button>
            </div>
            <code className="block overflow-x-auto rounded border border-border bg-surface px-3 py-2 font-mono text-xs text-ink">
              {freshRawToken}
            </code>
          </div>
        ) : null}

        {actionError ? (
          <p role="alert" className="text-xs text-danger">
            {actionError}
          </p>
        ) : null}

        {tokens.length === 0 ? (
          <div className="rounded-md border border-dashed border-border-strong bg-paper/50 p-6 text-center text-xs text-ink-muted">
            No agent tokens yet. Generate one above to connect your AI coding
            agents.
          </div>
        ) : (
          <div className="divide-y divide-border overflow-hidden rounded-md border border-border">
            {tokens.map((t) => {
              const revoked = Boolean(t.revokedAt);
              return (
                <div
                  key={t.id}
                  className="flex flex-col justify-between gap-3 bg-paper/40 px-4 py-3 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-ink">
                        {t.name}
                      </span>
                      <code className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[11px] text-ink-muted">
                        {t.tokenPrefix}
                      </code>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                          revoked
                            ? "border-border bg-surface-muted text-ink-muted"
                            : "border-forest/25 bg-forest-soft text-forest"
                        }`}
                      >
                        {revoked ? "Revoked" : "Active"}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-ink-muted">
                      Created {formatShortTimestamp(t.createdAt)} · Last used:{" "}
                      {formatShortTimestamp(t.lastUsedAt)}
                    </p>
                  </div>

                  {!revoked ? (
                    <button
                      type="button"
                      disabled={revokingId === t.id}
                      onClick={() => void handleRevoke(t.id)}
                      className="tactile-press self-start rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-danger hover:border-danger/40 hover:bg-danger-soft disabled:opacity-60 sm:self-auto"
                    >
                      {revokingId === t.id ? "Revoking..." : "Revoke"}
                    </button>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 3: MCP & HTTP Endpoint Reference */}
      <section className="rounded-lg border border-border bg-surface p-6 space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-serif text-lg font-medium text-ink">
              MCP Server & HTTP API
            </h3>
            <p className="mt-1 text-xs text-ink-muted">
              Connect via Streamable HTTP MCP (<code className="font-mono">/api/mcp</code>) or call the REST endpoints directly.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Agent connection snippet"
            className="flex flex-wrap gap-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={snippetTab === "mcp"}
              onClick={() => setSnippetTab("mcp")}
              className={`tactile-press rounded-md border px-3 py-1.5 text-xs font-medium ${
                snippetTab === "mcp"
                  ? "border-forest bg-forest text-paper"
                  : "border-border bg-paper text-ink-muted hover:text-ink"
              }`}
            >
              MCP Config
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={snippetTab === "openapi"}
              onClick={() => setSnippetTab("openapi")}
              className={`tactile-press rounded-md border px-3 py-1.5 text-xs font-medium ${
                snippetTab === "openapi"
                  ? "border-forest bg-forest text-paper"
                  : "border-border bg-paper text-ink-muted hover:text-ink"
              }`}
            >
              Custom GPT / OpenAPI
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={snippetTab === "curl"}
              onClick={() => setSnippetTab("curl")}
              className={`tactile-press rounded-md border px-3 py-1.5 text-xs font-medium ${
                snippetTab === "curl"
                  ? "border-forest bg-forest text-paper"
                  : "border-border bg-paper text-ink-muted hover:text-ink"
              }`}
            >
              HTTP Upsert (curl)
            </button>
          </div>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() =>
              void handleCopy(
                snippetTab,
                snippetTab === "mcp"
                  ? mcpConfig
                  : snippetTab === "openapi"
                    ? openApiUrl
                    : curlSnippet,
              )
            }
            className="tactile-press absolute right-3 top-3 inline-flex items-center gap-1 rounded border border-border-strong bg-surface px-2.5 py-1 text-[11px] font-medium text-ink hover:border-ink"
          >
            {copiedKey === snippetTab ? (
              <>
                <Check size={12} weight="regular" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy size={12} weight="regular" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>

          {snippetTab === "openapi" ? (
            <div className="rounded-md border border-border bg-paper p-4 pr-20 space-y-2 text-xs text-ink">
              <p className="font-mono text-xs font-semibold text-ink break-all">
                {openApiUrl}
              </p>
              <p className="text-ink-muted">
                Import this OpenAPI 3.1 URL into ChatGPT Custom GPT Actions (or
                n8n / Make) with{" "}
                <strong className="font-medium text-ink">
                  Authentication: API Key → Bearer
                </strong>{" "}
                using your <code className="font-mono">sy_pat_...</code> token.
              </p>
            </div>
          ) : (
            <pre className="overflow-x-auto rounded-md border border-border bg-paper p-4 pr-20 font-mono text-xs leading-relaxed text-ink">
              {snippetTab === "mcp" ? mcpConfig : curlSnippet}
            </pre>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2 text-xs text-ink-muted sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-md border border-border bg-paper/50 p-3">
            <p className="font-mono text-[11px] font-semibold text-ink">
              Projects CRUD
            </p>
            <p className="mt-1 font-mono text-[10px] text-ink-muted">
              GET/POST /api/agent/projects(/upsert, /bulk-upsert)
            </p>
            <p className="mt-0.5 font-mono text-[10px] text-ink-muted">
              GET/PATCH/DELETE /api/agent/projects/:id
            </p>
          </div>
          <div className="rounded-md border border-border bg-paper/50 p-3">
            <p className="font-mono text-[11px] font-semibold text-ink">
              Stack Layers
            </p>
            <p className="mt-1 font-mono text-[10px] text-ink-muted">
              PATCH /api/agent/stack/:entryId
            </p>
            <p className="mt-0.5 font-mono text-[10px] text-ink-muted">
              DELETE /api/agent/stack/:entryId
            </p>
          </div>
          <div className="rounded-md border border-border bg-paper/50 p-3">
            <p className="font-mono text-[11px] font-semibold text-ink">
              Services CRUD
            </p>
            <p className="mt-1 font-mono text-[10px] text-ink-muted">
              GET /api/agent/services
            </p>
            <p className="mt-0.5 font-mono text-[10px] text-ink-muted">
              PATCH/DELETE /api/agent/services/:id
            </p>
          </div>
          <div className="rounded-md border border-border bg-paper/50 p-3">
            <p className="font-mono text-[11px] font-semibold text-ink">
              Important Dates
            </p>
            <p className="mt-1 font-mono text-[10px] text-ink-muted">
              GET/POST /api/agent/dates
            </p>
            <p className="mt-0.5 font-mono text-[10px] text-ink-muted">
              PATCH/DELETE /api/agent/dates/:id
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
