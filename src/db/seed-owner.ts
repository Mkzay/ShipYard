import { config } from "dotenv";
import { eq } from "drizzle-orm";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { getDb, hasDatabaseUrl } from "./index";
import * as schema from "./schema";

config({ path: ".dev.vars" });
config({ path: ".env.local" });
config({ path: ".env" });

async function main() {
  if (!hasDatabaseUrl()) {
    console.error("Missing DATABASE_URL in .dev.vars or .env");
    process.exit(1);
  }

  const name = process.env.OWNER_NAME?.trim();
  const email = process.env.OWNER_EMAIL?.trim().toLowerCase();
  const password = process.env.OWNER_PASSWORD;

  if (!name || !email || !password) {
    console.error(
      "Missing OWNER_NAME, OWNER_EMAIL, or OWNER_PASSWORD in .dev.vars or .env",
    );
    process.exit(1);
  }

  if (password.length < 8) {
    console.error("OWNER_PASSWORD must be at least 8 characters long.");
    process.exit(1);
  }

  const db = getDb();
  const existing = await db
    .select({ id: schema.user.id, email: schema.user.email })
    .from(schema.user)
    .where(eq(schema.user.email, email))
    .limit(1);

  if (existing.length > 0) {
    console.log(`Owner account already exists for ${email}. Nothing to do.`);
    process.exit(0);
  }

  const seedAuth = betterAuth({
    database: drizzleAdapter(db, {
      provider: "pg",
      schema,
    }),
    emailAndPassword: {
      enabled: true,
      disableSignUp: false,
      minPasswordLength: 8,
    },
    secret:
      process.env.BETTER_AUTH_SECRET?.trim() ??
      "seed-script-secret-placeholder-change-me",
    baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
  });

  await seedAuth.api.signUpEmail({
    body: {
      name,
      email,
      password,
    },
  });

  console.log(`Seeded ShipYard owner account for ${email}.`);
}

main().catch((err) => {
  console.error("Failed to seed owner account:", err);
  process.exit(1);
});
