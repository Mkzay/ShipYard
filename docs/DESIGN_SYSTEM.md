# ShipYard Design System (Concept C, "Harbor Control")

Harbor Control pairs structured bento grids, labeled deep-navy navigation, `Ctrl K` global search, and interactive stack node maps with a warm paper palette and crisp flat-fill harbor illustrations.

## 1. Core Principles

1. **Systems on warm paper.** Dense, diagrammatic clarity on warm `#F6F1E7` paper and `#FFFDF8` cards.
2. **One accent for action.** Signal Coral (`#E8604C`) owns primary actions and the focal highlight per screen. Deep Nautical Navy (`#1F3A5F`) owns structure.
3. **One illustration moment per screen.** Landing panorama, Dashboard harbor banner, Project detail mini strip + waving flag, Empty states quiet harbor, Error state storm/fog lighthouse.
4. **Motion with purpose.** Dashed connectors flow, waves drift, skeletons shimmer, and all infinite animations respect `@media (prefers-reduced-motion: no-preference)`.
5. **Mono is for metadata.** Labels, counts, statuses, and paths use `DM Mono`. Project/service titles and headings use `Fraunces`. UI body and controls use `DM Sans`.

## 2. Color Tokens

| Token | Light Hex | Role |
|---|---|---|
| `--paper` | `#F6F1E7` | Primary app background |
| `--card` | `#FFFDF8` | Cards, inputs, map nodes |
| `--tan` | `#EFE8D8` | Tracks, skeleton base, subtle fills |
| `--map-bg` | `#FBF7EE` | Stack map dot-grid canvas (`--map-dot: #E3D9C3`) |
| `--sky` | `#CFE3EC` | Harbor banner sky |
| `--highlight` | `#FFF3DC` | Selected stack node & gravity hub fill |
| `--ink` | `#1E2A38` | Primary text |
| `--ink-2` | `#4B5A6B` | Secondary copy |
| `--muted` | `#5B6B7C` | Mono metadata and axis labels |
| `--navy` | `#1F3A5F` | Sidebar, Next renewal dark card, secondary CTAs |
| `--coral` | `#E8604C` | Primary CTA, active highlight, hero keyword accent |
| `--sun` | `#F2B84B` | Building status, renewal arc, lighthouse beam |
| `--sage` | `#6FA287` | Live status (`--sage-tint: #E3EFE8`, `--sage-ink: #24523B`) |
| `--mist` | `#7FB2D8` | Done status |
| `--stone` | `#B9B09E` | Paused bar fill & dot only (never for body text) |

Status badges pair color with explicit uppercase labels. `Idea` status uses a hollow coral ring (`border-2 border-[#E8604C] bg-transparent`).

## 3. Stack Layer Accent Colors

| Layer | Hex |
|---|---|
| Domain and DNS | `#6B7C8F` |
| Frontend host / framework | `#E8604C` |
| Backend host | `#F2B84B` |
| Database | `#6FA287` |
| AI provider | `#8E7CC3` |
| Email | `#3E7CB1` |
| Payments | `#1F3A5F` |
| Error tracking | `#C46B6B` |
| Uptime monitor | `#4FA6A0` |

## 4. Typography

- Display / Serif: `Fraunces` (`500`, `700`)
- UI / Body: `DM Sans` (`400`, `500`, `600`, `700`)
- Metadata / Mono: `DM Mono` (`400`, `500`)

## 5. Accessibility & Controls

- Zero native `<select>` elements; all dropdowns use `CustomSelect`.
- Stack Map nodes render as semantic `<button>` elements supporting Left/Right/Up/Down arrow-key traversal in layer order with a `2px` coral focus ring.
- Data visualizations carry `role="img"` and descriptive `aria-label` strings with live counts.
- No em dashes (`—`) in user-facing product copy.
