# ShipYard Design System & UX Architecture

A visual and interaction system built for **Indigo & Citrus Systems Craft**: approachable yet crisp, light-first by default, dark-ready with true nocturnal indigo layering, and free of generic browser form chrome.

---

## 1. Visual Direction & Materiality

- **Core Aesthetic:** Architectural Systems Workspace — sunlit slate-blue paper in daylight, nocturnal midnight indigo at night, tactile beveled surfaces with hairline specular top edges, and zero decorative blur clutter.
- **No Unrefined Generic Controls:** Native `<select>`, unstyled search inputs, and bare `<datalist>` menus are prohibited in favor of `CustomSelect`, `SearchInput`, `SegmentedControl`, and searchable combobox popovers in `src/components/ui/*`.
- **Motion Discipline:** Fast `140–180ms` `cubic-bezier(0.23, 1, 0.32, 1)` ease-out curves for tactile press feedback (`scale(0.97)` on `:active`) and origin-aware popovers; instant zero-delay open/close for high-frequency keyboard actions (`Ctrl+K` quick search); full `prefers-reduced-motion` support.

---

## 2. Color System & Contrast Calibration

All foreground/background pairings are verified at **>= 4.5:1 (WCAG AA)** for body copy and **>= 3.0:1** for large display headings.

### Light Mode (Default)

| Token | Hex | Role | Contrast Check |
| --- | --- | --- | --- |
| `--sy-canvas` | `#F5F7FC` | App background canvas | Base |
| `--sy-surface` | `#FFFFFF` | Elevated cards, modals, sidebar | Base |
| `--sy-well` | `#ECEFF8` | Recessed panels, input wells, table headers | Subtle step |
| `--sy-border` | `#D7DFEF` | Hairline dividers and card outlines | Structural |
| `--sy-border-strong` | `#B2C0DF` | Interactive triggers, input borders, focus prep | Interactive |
| `--sy-ink` | `#0F1329` | Primary headings & body copy | **16.8:1** on Canvas |
| `--sy-ink-muted` | `#4A5278` | Secondary labels & metadata | **7.1:1** on Surface |
| `--sy-primary` | `#3E3BD1` | Primary brand Indigo actions, active tabs | **7.2:1** w/ `#FFFFFF` |
| `--sy-primary-hover` | `#302DB3` | Hover/pressed state for primary CTAs | **9.1:1** w/ `#FFFFFF` |
| `--sy-primary-soft` | `#EDEDFE` | Selected state washes & aspect pills | **6.5:1** w/ `--sy-primary` |
| `--sy-citrus` | `#E85A14` | Signal beacons, urgency bars, accent calls | Decorative / large |
| `--sy-citrus-ink` | `#B23B05` | Readable Citrus copy on soft pills | **5.4:1** on `--sy-citrus-soft` |
| `--sy-citrus-soft` | `#FFF1E8` | Citrus badge & alert background | Soft wash |
| `--sy-live` | `#0A7C52` | Live production & healthy status text | **4.9:1** on `--sy-live-soft` |
| `--sy-live-soft` | `#E5F7EF` | Healthy status pill background | Soft wash |
| `--sy-warning` | `#945808` | Review/warning text | **5.2:1** on `--sy-warning-soft` |
| `--sy-warning-soft` | `#FEF4E2` | Warning pill background | Soft wash |
| `--sy-danger` | `#B82534` | Destructive actions & Secret Guard blocks | **5.5:1** on `--sy-danger-soft` |
| `--sy-danger-soft` | `#FDECEF` | Destructive alert background | Soft wash |

### Complementary Dark Mode (`:root[data-theme="dark"]`)

| Token | Hex | Role | Contrast Check |
| --- | --- | --- | --- |
| `--sy-canvas` | `#090C18` | Deep midnight indigo canvas | Base |
| `--sy-surface` | `#121629` | Elevated dark card / sidebar surface | Base |
| `--sy-well` | `#1B213D` | Recessed input well / table header | Subtle step |
| `--sy-border` | `#293257` | Architectural grid & card borders | Structural |
| `--sy-border-strong` | `#3D497A` | Interactive borders | Interactive |
| `--sy-ink` | `#F3F5FF` | Primary bright text | **16.5:1** on Canvas |
| `--sy-ink-muted` | `#A2ACDA` | Muted metadata & descriptions | **7.4:1** on Surface |
| `--sy-primary` | `#747CFF` | Luminous Indigo actions & rings | **6.1:1** w/ `#090C18` |
| `--sy-primary-hover` | `#8D94FF` | Hover state for dark primary actions | **7.5:1** w/ `#090C18` |
| `--sy-primary-soft` | `#222854` | Active dark wash | **5.1:1** w/ `#A5ACFF` |
| `--sy-on-primary` | `#090C18` | Text inside dark bright Indigo fills | **6.1:1** on `#747CFF` |
| `--sy-citrus` | `#FF8540` | Warm luminous citrus signal accents | Accent / bar |
| `--sy-citrus-ink` | `#FFA470` | Citrus text inside dark soft pills | **7.1:1** on `--sy-citrus-soft` |
| `--sy-citrus-soft` | `#382016` | Dark citrus wash | Soft wash |
| `--sy-live` | `#34D399` | Live emerald indicator | **9.6:1** on `#103227` |
| `--sy-live-soft` | `#103227` | Live pill wash | Soft wash |

---

## 3. Typography System

All fonts are self-hosted via `@fontsource/*` with zero external CDN dependencies:

1. **Display & Headings — `Bricolage Grotesque`** (`500`, `600`, `700`, `800`)
   - Tight tracking (`-0.025em` to `-0.03em`) gives headlines and card titles expressive character without corporate stiffness.
2. **UI, Forms & Body Copy — `Plus Jakarta Sans`** (`400`, `500`, `600`, `700`)
   - Open apertures and clear hierarchy across forms, badges, navigation, and mobile viewports.
3. **Metadata, URLs, Dates & Keys — `JetBrains Mono`** (`400`, `500`, `600`)
   - Used for token prefixes (`sy_pat_...`), plain dates (`YYYY-MM-DD`), URL hosts, keyboard caps (`Ctrl K`), and `tabular-nums` counters.

---

## 4. Brand Mark & Assets

- **Logo (`ShipYardMark` in `src/components/app/shipyard-logo.tsx` & `public/favicon.svg`)**: Dimensional rounded-square Indigo gradient vessel housing (`#3E3BD1` → `#272496`) with specular highlight border, crisp modular decks, harbor hull sweep, and a Citrus (`#F26419`) signal beacon.
- **Social Link Preview (`public/og-card.png`)**: `1200×630` Indigo & Citrus architectural preview card served via `og:image` and `twitter:image`.
- **Site Favicons**: `<ProjectSiteIcon>` safely resolves public hostnames from each project's `liveUrl` and falls back cleanly to a Phosphor `Globe` icon.

---

## 5. UX & Information Architecture

### Desktop Navigation (2-Tier Sidebar + Top Command Bar)
1. **Workspace (Primary Daily Navigation)**
   - `Dashboard` (`/dashboard`)
   - `Projects` (`/projects`)
   - `Services` (`/services`)
   - `Dates` (`/dates`)
2. **Connect & System (Secondary Navigation)**
   - `Agent Sync` (`/agent`) — marked with an `MCP` pill so coding & chat agent sync remains 1 click away without crowding daily workflow.
   - `Settings` (`/settings`) — unified Profile & Account, Appearance (Light / Dark / System), and Data & Backups (Notion import, starter seed, CSV exports). `/data` remains accessible for backwards-compatibility.
3. **Profile Footer Card**
   - Displays avatar initials, owner display name, and email; clicking navigates straight to `/settings?tab=profile`, alongside a compact Light/Dark quick toggle and Sign Out action.

### Mobile Navigation (No Redundant Left Drawer)
- **Top Header**: Brand mark + current view title + Quick Search button + quick Light/Dark toggle + clickable **Account Avatar** opening a clean bottom sheet for Profile, Agent Sync, Settings & Data, and Sign Out.
- **Floating Bottom Dock**: Safe-area-aware bottom dock with 5 primary destinations (`Overview`, `Projects`, `Services`, `Dates`, `Agent`).
