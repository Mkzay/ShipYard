# ShipYard

A calm project, tech-stack, dependency, and expiry-date ledger built to track what every project runs on, which projects share a provider, and what expires next — without ever storing credentials.

**Live Production App:** https://shipyard.mkzay.workers.dev

---

## Features

- **Projects Ledger & Pagination** — Track ideas, active builds, live apps, paused experiments, and shipped tools (`idea`, `building`, `live`, `paused`, `done`) with live status counts, category filters, and pagination (`/projects`).
- **Planned vs. Actual Stack Builder** — Attach services across canonical layers (`frontend_framework`, `frontend_host`, `backend_host`, `database`, `auth`, `payments`, `ai_provider`, `email`, `error_tracking`, `uptime_monitor`, `domain_dns`, `analytics`, `other`), track `free` vs `paid` tiers, and diff your original plan against what you actually shipped.
- **Canonical Services & Blast Radius** — Click any shared provider (Neon, Cloudflare Workers, Paystack, Resend, Vercel, Render, etc.) to inspect every dependent project and layer, with delete protection whenever a service is in use (`/services`).
- **Important Dates (`Africa/Lagos`)** — Track domain renewals and free-tier plan review dates formatted and sorted chronologically in `Africa/Lagos` (`/dates`), with upcoming alerts surfaced on `/dashboard`.
- **Global Quick Search (`Ctrl+K` / `⌘K`)** — Instant keyboard navigation across all projects, stack vendors, dates, and quick actions.
- **Secret Guard (Zero Credentials Stored)** — Client + server inspection on every project, service, stack layer, date, CSV import, and agent API request blocks API keys, JWTs, PEM blocks, `.env` secrets, high-entropy tokens, and credential-bearing URIs before anything touches Postgres.
- **Notion CSV Import & Backup Exports** — One-time idempotent migration from Notion Project Board and Tech Stack CSV exports, a 13-project starter seed, and full CSV backup downloads (`/data`).
- **AI & Chat Agent Direct Sync (`/agent`)** — Sync projects directly from coding or chat assistants:
  - **Scoped Personal Agent Tokens** (`sy_pat_...`, stored strictly as one-way SHA-256 hashes).
  - **Remote MCP Server** (`POST /api/mcp`) exposing 14 full-CRUD tools across projects, stack entries, services, and dates (`list_projects`, `upsert_project_stack`, `bulk_upsert_projects`, `update_project`, `delete_project`, `update_stack_entry`, `delete_stack_entry`, `list_services`, `update_service`, `delete_service`, `list_important_dates`, `add_important_date`, `update_important_date`, `delete_important_date`).
  - **REST API & OpenAPI 3.1 Spec** (`/api/agent/projects`, `/api/agent/projects/:projectId`, `/api/agent/stack/:entryId`, `/api/agent/services`, `/api/agent/services/:serviceId`, `/api/agent/dates`, `/api/agent/dates/:dateId`, `/api/agent/projects/upsert`, `/api/agent/projects/bulk-upsert`, and `/api/agent/openapi.json`).
  - **Chat Agent (No-API) Sync** — Copy a ready-made portfolio export prompt into ChatGPT, Claude, or Gemini, then paste its JSON reply for dry-run Secret Guard preview + bulk upsert.

---

## Tech Stack

- **Framework:** TanStack Start + React 19 + TypeScript
- **Runtime / Edge Hosting:** Cloudflare Workers (`@cloudflare/vite-plugin`, `wrangler`)
- **Database & ORM:** Neon Postgres (`@neondatabase/serverless`) + Drizzle ORM
- **Auth:** Better Auth (`emailAndPassword`, `ALLOW_SIGNUPS="false"` single-owner lock, `user_id`-scoped schema)
- **Design System & Icons:** Tailwind CSS v4 (Indigo & Citrus tokens, Light default + Dark mode, `Bricolage Grotesque` + `Plus Jakarta Sans` + `JetBrains Mono`) + `@phosphor-icons/react`
- **Testing:** Vitest

---

## Routes & API Endpoints

| Route | Purpose |
| --- | --- |
| `/` | Public overview & interactive Secret Guard check |
| `/sign-in`, `/sign-up` | Owner authentication |
| `/dashboard` | Live status strip, projects without a stack, upcoming dates, top services, ledger |
| `/projects`, `/projects/$projectId` | Visual Cards / Ledger views, live-URL site icons, Per-Layer Tech Stack builder & Planned vs Actual stacks |
| `/services`, `/services/$serviceId` | Canonical providers & reverse-lookup dependency table |
| `/dates` | Chronological expiry & plan review reminders (`Africa/Lagos`) |
| `/settings`, `/data` | Profile & Account management, Light/Dark Appearance settings, Notion CSV import, starter seed & CSV exports |
| `/agent` | Personal agent tokens, Agent Setup Prompt, Chat Agent Paste-JSON sync, MCP/OpenAPI snippets |
| `/api/health` | Health & DB configuration readiness probe (exposes zero secrets) |
| `/api/mcp` | Streamable HTTP MCP endpoint (`Authorization: Bearer sy_pat_...`) |
| `/api/agent/openapi.json` | OpenAPI 3.1 spec for Custom GPT Actions & automation |
| `/api/agent/projects`, `/api/agent/projects/$projectId` | List, get, edit (`PATCH`), or delete (`DELETE`) scoped projects |
| `/api/agent/projects/upsert`, `/api/agent/projects/bulk-upsert` | Idempotent create/update for 1 or up to 50 projects |
| `/api/agent/stack/$entryId` | Edit (`PATCH`) or delete (`DELETE`) a project stack entry |
| `/api/agent/services`, `/api/agent/services/$serviceId` | List, edit (`PATCH`), or delete (`DELETE`, in-use guarded) services |
| `/api/agent/dates`, `/api/agent/dates/$dateId` | List, add, edit (`PATCH`), or delete (`DELETE`) important dates |

---

## Local Development

1. Install dependencies:
   ```bash
   pnpm install
   ```
2. Copy `.dev.vars.example` to `.dev.vars` and fill in your Neon Postgres URL, auth secret, and owner credentials:
   - `DATABASE_URL`
   - `BETTER_AUTH_SECRET` (32+ random characters)
   - `BETTER_AUTH_URL="http://localhost:5173"`
   - `BETTER_AUTH_TRUSTED_ORIGINS=""` (optional comma-separated extra origins)
   - `ALLOW_SIGNUPS="false"`
   - `OWNER_NAME`, `OWNER_EMAIL`, `OWNER_PASSWORD`
3. Push the Drizzle schema to Neon and seed your owner account:
   ```bash
   pnpm db:push
   pnpm seed:owner
   ```
4. Start the local dev server:
   ```bash
   pnpm dev
   ```
5. Run checks before deploying:
   ```bash
   pnpm test
   pnpm typecheck
   pnpm build
   ```

---

## Cloudflare Workers Deployment & GitHub Auto-Deploy

### Required Worker Secrets
Provision secrets cleanly with Wrangler (never commit them in `wrangler.jsonc` or git):
```bash
pnpm exec wrangler secret put DATABASE_URL
pnpm exec wrangler secret put BETTER_AUTH_SECRET
pnpm exec wrangler secret put BETTER_AUTH_URL
```
`ALLOW_SIGNUPS="false"` is already locked in `wrangler.jsonc`.

### Manual Deploy
```bash
pnpm deploy
```
Then confirm `GET /api/health` returns `{"ok":true,"service":"shipyard","dbConfigured":true,...}`.

### Enable Automatic Deploys from GitHub `main`
In the **Cloudflare Dashboard** → **Workers & Pages** → **`shipyard`** → **Settings** → **Build** (**Workers Builds**):
- **Repository:** `Mkzay/ShipYard`
- **Production branch:** `main`
- **Build command:** `pnpm build`
- **Deploy command:** `pnpm exec wrangler deploy`

---

## Design System & Roadmap
- Architecture tokens, color combinations, typography, and UX/IA standards are documented in [docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md).
- Post-v1 milestones and v2 backlog are tracked in [docs/ROADMAP.md](./docs/ROADMAP.md).
