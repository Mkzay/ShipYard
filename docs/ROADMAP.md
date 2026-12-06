# ShipYard Roadmap & Locked Decisions

## Locked Stack & Decisions
- **Framework**: TanStack Start (React 19, TypeScript)
- **Hosting / Runtime**: Cloudflare Workers (`@cloudflare/vite-plugin`, `wrangler`)
- **Database & ORM**: Neon Postgres (`@neondatabase/serverless` HTTP client) + Drizzle ORM
- **Auth**: Better Auth (`emailAndPassword`, `ALLOW_SIGNUPS="false"` for single-owner v1, `user_id`-scoped schema ready for multi-user)
- **Styling & Icons**: Tailwind CSS v4 (`#F7F5F0` paper, `#0D0D0B` ink, `#1C4532` forest green, `Playfair Display` + `DM Sans`) + `@phosphor-icons/react`
- **Status Vocabulary**: `idea`, `building`, `live`, `paused`, `done`
- **Notion Strategy**: One-time idempotent import + CSV fallback (standalone at runtime)

---

## Build Order

1. **Step 1 — Scaffold, Auth, Schema, Landing + Dashboard Shell** *(Complete)*
   - Public landing page (`/`), split-screen auth (`/sign-in`, `/sign-up`), protected app shell (`/dashboard`), Drizzle v1 schema, Secret Guard, Better Auth + owner seed.
2. **Step 2 — Projects CRUD** *(Complete)*
   - Add, edit, delete, search, and filter projects by status, size, and category.
3. **Step 3 — Canonical Services & Stack Entries (Planned vs Actual)** *(Complete)*
   - Autocomplete service picker, layer entries, plan tier, planned vs actual state, and planned-vs-actual diff view.
4. **Step 4 — Services Reverse-Lookup View** *(Complete)*
   - Click any service (e.g. Neon, Paystack, Render) to list every dependent project and layer, with delete protection when in use.
5. **Step 5 — Important Dates & Upcoming Dashboard Feed** *(Complete)*
   - Domain expiry & plan review plain dates formatted in `Africa/Lagos`, sorted on the dashboard.
6. **Step 6 — Secret Guard Enforcement Across All Mutations** *(Complete)*
   - Server + client rejection on every free-text field when credentials, tokens, or password-bearing URIs are detected.
7. **Step 7 — Notion Import, Starter Seed & CSV Export** *(Complete)*
   - Idempotent import from Project Board + Tech Stack exports, starter seed, and CSV export.
8. **Step 8 — Global Quick Search, Polish, Empty States & Mobile Layout** *(Complete — PWA skipped per user preference)*
   - `Ctrl+K` / `⌘K` workspace quick search, mobile bottom tab bar, safe-area + coarse-pointer polish, error boundary, empty states, Projects pagination, and dashboard ledger card.
9. **Step 9 — Seed Real Data & Live Usage Week** *(Deployed — Live at https://shipyard.mkzay.workers.dev)*
   - Hardened `BETTER_AUTH_TRUSTED_ORIGINS` + Workers `ALLOW_SIGNUPS="false"`, `/api/health` readiness endpoint, deployment & live-usage runbook (`README.md`), deployed to `https://shipyard.mkzay.workers.dev`.

---

## Post-v1 / Later: Brand, Social Preview & Project Site Icons

- **Custom Brand Favicon**: Design a bespoke ShipYard favicon aligned with the warm paper (`#F7F5F0`) and forest green (`#1C4532`) visual system.
- **Social / Link Preview with Logo**: Add Open Graph and Twitter card metadata plus a branded link-preview image featuring the ShipYard logo so shared URLs render cleanly.
- **Project Live-URL Site Icons & Preview**: Automatically resolve and display the website favicon/icon (with a clean fallback) for projects that have a `liveUrl` pasted.

---

## Post-v1 / Later: Technology & Framework Stack Tagging

- **Per-Layer Tech Stack Tags**: Allow users to record the exact technologies used per layer alongside hosted services (e.g. React, Next.js, TanStack Start, TypeScript for frontend; Node, Drizzle, FastAPI, Go for backend; CSS/tooling, state/data libraries, etc.).

---

## AI Agent Direct Project Sync *(Implemented — `/agent`, `/api/agent/*`, `/api/mcp`)*

**Goal:** Allow a user's AI coding agent (Antigravity, Claude Code, Codex, Cursor, etc.) to directly create or update a project and its stack entries in their ShipYard account right as it builds or ships code.

### Planned Design
- **Scoped Personal Agent Tokens (`agent_tokens` table)**:
  - Users can generate and revoke named tokens inside Settings (stored **SHA-256 hashed only** — raw token shown once on creation; never stores third-party service credentials).
- **Idempotent HTTP + MCP Interface**:
  - `POST /api/agent/projects/upsert` (Bearer token auth scoped to `user_id`), accepting project metadata + layer/service entries (auto-normalizing service names so agents never create `"Neon"` vs `"neon"` duplicates).
  - Optional lightweight MCP endpoint (`/api/mcp`) exposing `upsert_project_stack` and `list_services` tools for agent clients.
- **Secret Guard Enforcement**:
  - Every agent-submitted field passes through `inspectForSecrets()` on the server so an agent cannot accidentally push `.env` API keys, JWTs, or database passwords into ShipYard notes.
