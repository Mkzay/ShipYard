import { createServerFn } from "@tanstack/react-start";
import { and, desc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db";
import { agentTokens } from "@/db/schema";
import { authMiddleware } from "@/lib/auth.functions";
import {
  extractTokenPrefix,
  generateRawAgentToken,
  hashAgentToken,
  parseAgentJsonText,
  validateTokenName,
  type AgentTokenRecord,
  type BulkValidationError,
} from "@/lib/agent-sync";
import { bulkUpsertAgentProjects } from "@/lib/agent-sync.server";
import { isValidUuid } from "@/lib/projects.validation";

function serializeAgentToken(
  row: typeof agentTokens.$inferSelect,
): AgentTokenRecord {
  return {
    id: row.id,
    name: row.name,
    tokenPrefix: row.tokenPrefix,
    lastUsedAt: row.lastUsedAt ? row.lastUsedAt.toISOString() : null,
    revokedAt: row.revokedAt ? row.revokedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  };
}

export const listAgentTokensFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<{ tokens: AgentTokenRecord[] }> => {
    const db = getDb();
    const rows = await db
      .select()
      .from(agentTokens)
      .where(eq(agentTokens.userId, context.user.id))
      .orderBy(desc(agentTokens.createdAt));

    return {
      tokens: rows.map(serializeAgentToken),
    };
  });

export const createAgentTokenFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { name: string }) => data)
  .handler(
    async ({
      data,
      context,
    }): Promise<
      | { ok: true; rawToken: string; token: AgentTokenRecord }
      | { ok: false; error: string }
    > => {
      const validated = validateTokenName(data?.name);
      if (!validated.ok) {
        return { ok: false, error: validated.error };
      }

      const rawToken = generateRawAgentToken();
      const tokenHash = await hashAgentToken(rawToken);
      const tokenPrefix = extractTokenPrefix(rawToken);

      const db = getDb();
      const [inserted] = await db
        .insert(agentTokens)
        .values({
          userId: context.user.id,
          name: validated.name,
          tokenPrefix,
          tokenHash,
        })
        .returning();

      if (!inserted) {
        return { ok: false, error: "Could not create agent token." };
      }

      return {
        ok: true,
        rawToken,
        token: serializeAgentToken(inserted),
      };
    },
  );

export const revokeAgentTokenFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { id: string }) => data)
  .handler(
    async ({
      data,
      context,
    }): Promise<{ ok: true } | { ok: false; error: string }> => {
      if (!isValidUuid(data?.id)) {
        return { ok: false, error: "Invalid token ID." };
      }

      const db = getDb();
      const [revoked] = await db
        .update(agentTokens)
        .set({ revokedAt: new Date() })
        .where(
          and(
            eq(agentTokens.id, data.id),
            eq(agentTokens.userId, context.user.id),
            isNull(agentTokens.revokedAt),
          ),
        )
        .returning({ id: agentTokens.id });

      if (!revoked) {
        return { ok: false, error: "Token not found or already revoked." };
      }

      return { ok: true };
    },
  );

export const bulkSyncAgentJsonFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { jsonText: string }) => data)
  .handler(
    async ({
      data,
      context,
    }): Promise<
      | {
          ok: true;
          createdProjects: number;
          updatedProjects: number;
          stackCreated: number;
          stackUpdated: number;
          servicesCreated: number;
          datesCreated: number;
          syncedCount: number;
          errors: BulkValidationError[];
        }
      | { ok: false; error: string }
    > => {
      const parsed = parseAgentJsonText(data?.jsonText ?? "");
      if (!parsed.ok) {
        return { ok: false, error: parsed.error };
      }

      return bulkUpsertAgentProjects(context.user.id, parsed.value);
    },
  );
