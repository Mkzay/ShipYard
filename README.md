<div align="center">

<img src="public/og-card.png" alt="ShipYard" width="720" />

# ShipYard

**A calm ledger for everything you build: what each project runs on, who shares a provider, and what expires next. No credentials stored, ever.**

[Live app](https://shipyard.mkzay.workers.dev) · [Roadmap](docs/ROADMAP.md) · [Design system](docs/DESIGN_SYSTEM.md)

</div>

---

## Why ShipYard

After a few projects, the questions start piling up. Which projects are on Neon? Which domain renews next month? Did I ever move that app off the free tier? The answers end up scattered across dashboards, Notion boards and memory.

ShipYard keeps them in one place:

- **Projects** with a status, a size and a category.
- **A stack map per project**, with services on each layer and a planned vs. actual view.
- **A reverse lookup per service**, so you can see the blast radius before you change or cancel anything.
- **A renewal radar** for domains and plan reviews, in your timezone.
- **Agent sync**, so your coding assistant logs the stack as it builds.

It is built around one rule: it tracks *what* you use, never the keys to it. **Secret Guard** blocks credentials before they reach the database.

## Features

| | |
|---|---|
| **Projects ledger** | Track work as `idea`, `building`, `live`, `paused` or `done`. Filter by status, size and category, with live counts and pagination. |
| **Stack builder** | Attach services across 13 layers (frontend framework, hosts, database, auth, payments, AI, email, monitoring, DNS, analytics and more). Mark each as `free` or `paid`, and `planned` or `actual`. |
| **Per-layer tech tags** | Log languages, frameworks and libraries per project across 9 groups. They are searchable and included in exports. |
| **Services and blast radius** | Open any provider (Neon, Cloudflare Workers, Vercel, Resend...) to see every dependent project and layer. Deleting a service in use is blocked. |
| **Important dates** | Domain expiries and plan reviews, sorted and displayed in `Africa/Lagos`. Upcoming ones surface on the dashboard. |
| **Quick search** | `Ctrl+K` / `⌘K` jumps across projects, vendors, dates and actions. |
| **Secret Guard** | Client and server checks on every write block API keys, JWTs, PEM blocks, `.env` lines, high-entropy tokens and credential-bearing URIs. |
| **Import and export** | Idempotent Notion CSV import, a starter seed, and full CSV backups. |
| **Agent sync** | Scoped tokens, a remote MCP server, a REST API with an OpenAPI 3.1 spec, and a paste-JSON flow for chat assistants. |

## Agent sync

Let an AI agent keep ShipYard up to date as you ship. Create a personal token on the `/agent` page (tokens look like `sy_pat_...` and only a SHA-256 hash is stored). Then connect in whichever way suits your tool.

**MCP (Streamable HTTP)** at `POST /api/mcp`, authenticated with `Authorization: Bearer sy_pat_...`. It exposes 14 tools:

`list_projects` · `upsert_project_stack` · `bulk_upsert_projects` · `update_project` · `delete_project` · `update_stack_entry` · `delete_stack_entry` · `list_services` · `update_service` · `delete_service` · `list_important_dates` · `add_important_date` · `update_important_date` · `delete_important_date`

**REST + OpenAPI** under `/api/agent/*`, with the spec at `/api/agent/openapi.json` (handy for Custom GPT Actions). Upserts are idempotent, and service names are normalized so you never end up with both "Neon" and "neon".

**No API access?** Copy the export prompt from `/agent` into ChatGPT, Claude or Gemini, then paste the JSON it returns. ShipYard shows a dry-run Secret Guard preview before a bulk upsert.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | [TanStack Start](https://tanstack.com/start) (React 19, TanStack Router, Vite 8), TypeScript 5.9 |
| Hosting | Cloudflare Workers via `@cloudflare/vite-plugin` and Wrangler, with Workers logs and traces on |
| Database | Neon serverless Postgres over HTTP, with Drizzle ORM and Drizzle Kit |
| Auth | Better Auth (email and password). Every table is scoped by `user_id`. |
| UI | Tailwind CSS v4, Phosphor Icons, Motion, Fontsource (Fraunces, DM Sans, DM Mono) |
| Testing | Vitest |
| Tooling | pnpm, tsx |

## Getting started

You need Node.js, pnpm and a [Neon](https://neon.tech) Postgres database.

```bash
pnpm install
cp .dev.vars.example .dev.vars   # then fill in the values below
pnpm db:push                     # push the Drizzle schema to Neon
pnpm seed:owner                  # create your owner account
pnpm dev
```

| Variable | Notes |
|---|---|
| `DATABASE_URL` | Neon Postgres connection string |
| `BETTER_AUTH_SECRET` | 32+ random characters. Required in production. |
| `BETTER_AUTH_URL` | Base URL of the app, e.g. `http://localhost:3000` |
| `BETTER_AUTH_TRUSTED_ORIGINS` | Optional comma-separated extra origins (custom domain, previews) |
| `ALLOW_SIGNUPS` | `false` locks the app to existing accounts. See the note below. |
| `OWNER_NAME`, `OWNER_EMAIL`, `OWNER_PASSWORD` | Used by `pnpm seed:owner` |

> **About signups:** if `ALLOW_SIGNUPS` is unset, signups are **open**. `wrangler.jsonc` currently sets it to `"true"`, so anyone can create their own isolated workspace. For a private single-owner deployment, change it to `"false"` before you deploy.

### Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Start the dev server |
| `pnpm build` / `pnpm preview` | Production build and local preview |
| `pnpm test` | Run the Vitest suite |
| `pnpm typecheck` | Type-check with `tsc --noEmit` |
| `pnpm db:push` / `db:generate` / `db:studio` | Drizzle schema push, migrations, and studio |
| `pnpm seed:owner` | Create or update the owner account |
| `pnpm deploy` | Build and deploy to Cloudflare Workers |

## Deploying to Cloudflare Workers

1. Set the secrets (never commit them):
   ```bash
   pnpm exec wrangler secret put DATABASE_URL
   pnpm exec wrangler secret put BETTER_AUTH_SECRET
   pnpm exec wrangler secret put BETTER_AUTH_URL
   ```
2. Deploy with `pnpm deploy`.
3. Check `GET /api/health`. It should return `{"ok":true,"service":"shipyard","dbConfigured":true,...}` and never exposes secrets.

For automatic deploys, connect the repo under **Workers & Pages → shipyard → Settings → Build**, with `main` as the production branch, `pnpm build` as the build command and `pnpm exec wrangler deploy` as the deploy command.

## Project structure

```
src/
  routes/        File-based routes: app pages, auth, /api/agent/*, /api/mcp, /api/health
  components/    UI grouped by feature (projects, stack, services, dates, landing...)
  lib/           Server functions, validation, Secret Guard, search, agent sync, tests
  db/            Drizzle schema (app + auth) and the owner seed script
docs/            ROADMAP.md and DESIGN_SYSTEM.md
```

## Docs

- [Roadmap and locked decisions](docs/ROADMAP.md)
- [Design system ("Harbor Control")](docs/DESIGN_SYSTEM.md)

## Author

Built by [Mkzay](https://github.com/Mkzay) · [mkzay.me](https://mkzay.me)
