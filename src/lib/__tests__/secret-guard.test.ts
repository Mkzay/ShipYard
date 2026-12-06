import { describe, expect, it } from "vitest";
import { inspectFieldsForSecrets, inspectForSecrets } from "../secret-guard";

describe("inspectForSecrets", () => {
  it("blocks known API keys across providers", () => {
    const samples = [
      `Using ${["sk", "live", "51N9xExampleKeyValue987654321"].join("_")}`,
      `pk_live_${"51N9xExamplePublicKey987654"}`,
      `re_${"AbCdEfGhIjKlMnOpQrStUvWxYz123456"}`,
      `AIza${"SyD1234567890abcdefghijklmnopqr"}`,
      `sk-or-v1-${"a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6"}`,
      `sk-ant-api03-${"abcdefghijklmnopqrstuvwxyz123456"}`,
      `npg_${"AbC123dEf456gHi789"}`,
      `sntrys_${"eyJpYXQiOjE3MDAwMDAwMDB9abcdef"}`,
      `github_pat_${"11ABCDEFG0123456789_abcdefghijklmnop"}`,
      `FLWSECK_TEST-${"1234567890abcdef1234567890-X"}`,
    ];

    for (const sample of samples) {
      const result = inspectForSecrets(sample);
      expect(result.blocked, `Expected block for ${sample}`).toBe(true);
      expect(result.matchType).toBe("known_api_key_prefix");
    }
  });

  it("blocks connection strings, basic-auth URLs, and secret query parameters", () => {
    expect(
      inspectForSecrets(
        "postgres://admin:supersecret@ep-cool.us-east-2.aws.neon.tech/shipyard",
      ).matchType,
    ).toBe("connection_string");

    expect(
      inspectForSecrets("redis://:cachepass123@redis.internal:6379").matchType,
    ).toBe("connection_string");

    expect(
      inspectForSecrets("https://deploy:secretpass@registry.example.com/v2")
        .matchType,
    ).toBe("connection_string");

    expect(
      inspectForSecrets(
        "Webhook URL: https://api.example.com/hook?api_key=real_secret_value_123",
      ).matchType,
    ).toBe("url_secret_param");
  });

  it("blocks JWTs, private key headers, Bearer headers, env secret pastes, and random tokens", () => {
    expect(
      inspectForSecrets(
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U",
      ).matchType,
    ).toBe("jwt_token");

    expect(inspectForSecrets("-----BEGIN RSA PRIVATE KEY-----").matchType).toBe(
      "private_key_block",
    );

    expect(
      inspectForSecrets(
        "Authorization: Bearer AbCdEfGhIjKlMnOpQrStUvWxYz1234567890",
      ).matchType,
    ).toBe("bearer_header");

    expect(
      inspectForSecrets("RESEND_API_KEY=real_prod_value_9876543210").matchType,
    ).toBe("env_secret_assignment");

    expect(
      inspectForSecrets("Token: aB9xK2mP7qR4vW8zC3nL6yH1jD5tG0fS8uE2wQ9")
        .matchType,
    ).toBe("high_entropy_token");
  });

  it("avoids false positives on harmless long strings, URLs, slugs, UUIDs, and prose", () => {
    const allowedSamples = [
      "Neon free tier in eu-central-1, Vercel hosting, Resend transactional email.",
      "Switched WishCanvas primary checkout from Paystack to Bachs after account hold.",
      "Notion source: https://app.notion.com/p/8c075119613f42d591cd2011a028383f",
      "Docs at https://developers.cloudflare.com/workers/framework-guides/web-apps/tanstack-start/",
      "Project ID 550e8400-e29b-41d4-a716-446655440000 migrated smoothly",
      "Branch shipyard-tanstack-start-cloudflare-workers-migration-2026",
      "Migration create_projects_stack_entries_migration_2026_12_06",
      "Set BETTER_AUTH_SECRET in Cloudflare Workers dashboard before deploy.",
      'BETTER_AUTH_SECRET="replace-with-32-plus-char-random-secret"',
    ];

    for (const sample of allowedSamples) {
      const result = inspectForSecrets(sample);
      expect(result.blocked, `Unexpected block on: ${sample}`).toBe(false);
    }
  });
});

describe("inspectFieldsForSecrets", () => {
  it("reports the exact offending field when multiple fields are checked", () => {
    const clean = inspectFieldsForSecrets({
      name: "WishCanvas",
      description: "Wishlist builder",
      notes: "Vercel + Render + Neon",
    });
    expect(clean.blocked).toBe(false);
    expect(clean.field).toBeNull();

    const blocked = inspectFieldsForSecrets({
      name: "WishCanvas",
      description: "Wishlist builder",
      notes: `Oops pasted ${["sk", "live", "51N9xExampleKeyValue987654321"].join("_")}`,
    });
    expect(blocked.blocked).toBe(true);
    expect(blocked.field).toBe("notes");
  });
});
