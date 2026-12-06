import { createServerFn } from "@tanstack/react-start";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { user } from "@/db/schema";
import { authMiddleware } from "@/lib/auth.functions";
import { inspectForSecrets } from "@/lib/secret-guard";

export type UpdateDisplayNameResult =
  | { ok: true; name: string }
  | { ok: false; error: string };

export const updateDisplayNameFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { name: string }) => data)
  .handler(async ({ data, context }): Promise<UpdateDisplayNameResult> => {
    const trimmed = typeof data.name === "string" ? data.name.trim() : "";
    if (trimmed.length < 2 || trimmed.length > 80) {
      return {
        ok: false,
        error: "Display name must be between 2 and 80 characters.",
      };
    }

    const secretCheck = inspectForSecrets(trimmed);
    if (secretCheck.blocked) {
      return {
        ok: false,
        error:
          secretCheck.reason ?? "Remove any keys or tokens from display name.",
      };
    }

    const db = getDb();
    const [updated] = await db
      .update(user)
      .set({
        name: trimmed,
        updatedAt: new Date(),
      })
      .where(eq(user.id, context.user.id))
      .returning({ name: user.name });

    if (!updated) {
      return { ok: false, error: "Could not update profile name." };
    }

    return { ok: true, name: updated.name };
  });
