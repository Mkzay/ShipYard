import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { tanstackStartCookies } from "better-auth/tanstack-start";
import { getDb } from "@/db";
import * as schema from "@/db/schema";

export function isSignUpAllowed(
  raw: string | undefined = process.env.ALLOW_SIGNUPS,
): boolean {
  const normalized = raw?.trim().replace(/^["']|["']$/g, "").toLowerCase();
  if (!normalized) {
    return true;
  }
  return normalized !== "false" && normalized !== "0" && normalized !== "no";
}

function resolveAuthSecret(): string {
  const secret = process.env.BETTER_AUTH_SECRET?.trim();
  if (secret) {
    return secret;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "BETTER_AUTH_SECRET is required in production. Set it as a Cloudflare Worker secret.",
    );
  }
  return "dev-only-shipyard-fallback-secret-change-me";
}

export function resolveTrustedOrigins(
  baseURL: string,
  extraCsv?: string,
  nodeEnv: string | undefined = process.env.NODE_ENV,
): string[] {
  const origins = new Set<string>();
  const trimmedBase = baseURL.trim();
  if (trimmedBase) {
    origins.add(trimmedBase);
  }

  if (extraCsv) {
    for (const part of extraCsv.split(",")) {
      const origin = part.trim();
      if (origin) {
        origins.add(origin);
      }
    }
  }

  if (nodeEnv !== "production") {
    origins.add("http://localhost:3000");
    origins.add("http://localhost:5173");
  }

  return Array.from(origins);
}

export function getAuth() {
  const baseURL = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  const trustedOrigins = resolveTrustedOrigins(
    baseURL,
    process.env.BETTER_AUTH_TRUSTED_ORIGINS,
  );

  return betterAuth({
    database: drizzleAdapter(getDb(), {
      provider: "pg",
      schema,
    }),
    emailAndPassword: {
      enabled: true,
      disableSignUp: !isSignUpAllowed(),
      minPasswordLength: 8,
    },
    plugins: [tanstackStartCookies()],
    secret: resolveAuthSecret(),
    baseURL,
    trustedOrigins,
  });
}
