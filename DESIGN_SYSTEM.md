# ICT Golpo · Phase 1

**Calm, clear, familiar.** Dashboard supplies the sky palette and information
panels, Practice the wavy headings and action tiles, and My Courses the content
hierarchy. Extend the variables in `assets/css/app.css` rather than duplicating
the values below in a view.

## Typography

Use `--font` for UI and reading, `--font-code` for code. The local variable
WOFF2 files in `assets/fonts/` come from Fontsource Variable 5.3.1:
[Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans) (Latin),
[Noto Sans Bengali](https://github.com/notofonts/bengali) (Bengali), and
[JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) (Latin).
Each has a bundled SIL OFL license. The single-file build embeds both fonts
and licenses. Bengali and Latin can appear together in either language.

Sizes in CSS pixels, **English / Bangla**, at default user size:

| Variable | Phone ≤600 | Tablet 601–1024 | Desktop ≥1025 |
|---|---|---|---|
| `--text-hero` | 26 / 28 | 34 / 36 | 40–44 / 44 |
| `--text-page` | 22 / 24 | 26 / 28 | 30 / 32 |
| `--text-section` | 18 / 20 | 21 / 23 | 22 / 24 |
| `--text-card` | 15.5 / 17 | 18 / 19 | 17 / 18 |
| `--text-body` | 14 / 16 | 15 / 17 | 16 / 17 |
| `--text-secondary` | 12.5 / 14 | 14 / 15 | 14 / 15 |
| `--text-meta` | 11.5 / 13 | 13.5 / 14 | 13.5 / 14 |
| `--text-button` | 14 / 15 | 15 / 16 | 15 / 16 |
| `--text-reading` | 16 / 18 | 17 / 19 | 18 / 20 |

Use 400–500 for text, 600–700 for labels/actions and 800 for key headings.
Use `--leading` (1.5 / 1.65), `--heading-leading` (1.2 / 1.4) and `--tracking`
instead of imposing tight Latin spacing on Bangla. Allow labels to wrap.

## Colors and surfaces

Reference foreground/background pairs and contrast ratios, rounded:

| Usage | Light | Dark |
|---|---|---|
| `--ink` on `--surface` | #172038 / #FFFFFF · 16.15:1 | #E9EEF9 / #151D30 · 14.45:1 |
| `--muted` on info panel or dark `--surface-3` | #52647A / #D9E9FA · 4.91:1 | #A9BAD2 / #1E2A42 · 7.26:1 |
| `--action` on `--surface-3` | #175D98 / #E4EDF5 · 5.80:1 | #94D0FF / #1E2A42 · 8.69:1 |
| `--band-text` on center of `--band` | #102B48 / #5B97DB · 4.72:1 | #D1E4FD / #23497E · 6.98:1 |
| White on lightest `--action-fill` stop | #FFFFFF / #216DAA · 5.48:1 | Same |

Use `--tile-fill`, `--tile-text`, `--tile-line` for an actionable choice;
`--info-fill`, `--info-line` for summaries. Reserve the wavy band for
section entries. Use the content surface for lessons and tables.

| Rule | Tokens |
|---|---|
| Spacing | `--space-1` through `--space-6` = 4, 8, 12, 16, 20, 24px |
| Corners | `--r-xs`, `--r-sm`, `--r`, `--r-md`, `--r-lg`, `--r-xl` = 8–28px |
| Elevation | `--shadow-xs` fields, `--shadow-sm` cards, `--shadow-lg` overlays |
| Motion | `--dur-1`, `--dur-2`, `--dur-3` = 140, 220, 340ms; `--ease`; respect reduced motion |
| Layout | `--column` 720px; `--workspace` 1240px; lesson paragraphs up to 70ch |

## Shared components

- **Buttons and tabs:** one primary action per group. Use `--touch` for target
  height, `--text-button` for actions, `--action` for active states. Retain
  keyboard focus and disabled semantics.
- **Fields:** visible label, `--r-sm`, `--surface-2`, `--line-2` and `--ring`.
  Pair `aria-invalid` with a specific error message and `aria-describedby`.
- **Cards and badges:** use `--text-card`, `--text-secondary` and `--text-meta`.
  Use labels as well as colors for status. Avoid nested elevated cards.
- **Navigation:** the dock is outside the app scroller. Derive clearance from
  `--nav-h` and `--nav-gap`. Truncate only text, never icon wrappers. Keep
  the desktop sidebar above the tablet breakpoint. On phones (≤600px) the dock
  is seated flush on the bottom edge (rounded top corners, safe-area padding), so
  no content can appear beneath it. Tablets keep the centered floating pill.
- **Modal, sheet and toast:** wrap actions, keep the dismiss control visible,
  reserve `--shadow-lg` for floating layers. Avoid essential information in a toast alone.
- **Tables:** use `.table-wrap` for contained horizontal scrolling. Use
  `--text-meta` for headings, `--text-body` for values.
- **States:** provide the next action in `.empty`, announce loading status
  and offer retry for recoverable errors. Keep the layout stable while loading.

## Translation and migration

Bangla is the product default for first-time visitors; `I18N.getLang()` reads a
saved `lang` choice and otherwise returns `bn`. Keep `index.html`'s `lang` and
static title in Bangla too so the first paint matches.

Use `t(key)` for labels, `I18N.field(record, name)` for localized built-in
fields, `I18N.time(date)` for clock times and `n_()` for display numbers.
Escape dynamic content at the rendering boundary. Keep user input, IDs,
URLs, source code and stored records unchanged. Prefer natural sentences
with named placeholders over assembling translated fragments.

| English | বাংলা |
|---|---|
| Dashboard | ড্যাশবোর্ড |
| My Courses | আমার কোর্স |
| Practice | অনুশীলন |
| Question Bank | প্রশ্নব্যাংক |
| Revision | পুনরালোচনা |
| Weekly Exams | সাপ্তাহিক পরীক্ষা |
| Results | ফলাফল |
| Leaderboard | মেধাতালিকা |
| Q&A | প্রশ্নোত্তর |
| Notifications | বিজ্ঞপ্তি |
| Support | সহায়তা |

Replace per-page title sizes with the corresponding `--text-*` variables,
old pale gradients with tile/info tokens and light blue text links with
`--action`. Preserve intentional compact controls where space is constrained.
Run `node scripts/check-i18n.mjs` or `node build-single.mjs` for key and
placeholder checks. Hardcoded text and computed lookups also need manual
review in both languages during page migration.

## Workspace across devices (Phase 4)

One identity, three arrangements. Illustrations, sky-blue bands, card surfaces
and typography stay the same; only the layout changes.

- **Icons have one job each.** Use 64×64 illustrations (`App.art`) for course
  covers, learning shortcuts, marketing tiles, authentication and prominent
  status or empty states. Always pair them with text. The student dock keeps its
  own raised treatment and 24×24 outline sprite, including the Practice circle.
  Use `ic()` for the sidebar, drawers, staff tools, list rows and inline controls.
  Reuse gradients and shared objects in `index.html`; keep the inline sprite
  under 30 KiB, including definitions and navigation symbols.
- **Wavy hero:** one band implementation everywhere. It is never a card —
  no border, radius or shadow. On desktop the band bleeds to the workspace edges
  even when the sidebar is collapsed (`--band-bleed`).
- **Sidebar:** ≥1025px. Collapsible to an 84px icon rail; the choice persists in
  `compactRail`. The topbar shows the current page title, and the rail toggle
  carries `aria-expanded`. Below 1025px the sidebar is not rendered; the dock owns
  navigation.
- **Dashboard:** the greeting band, progress strip and illustrated shortcut row
  are shared by every width. ≥1025px adds the four figures inside the band, eight
  shortcuts in one row and a 2×2 card grid (next exam, live class, last result,
  overall leaderboard with the student's rank) that fills the viewport height;
  ≥1280px puts the greeting and figures on one row. The desktop band uses
  50px top and 76px bottom padding with a 56px progress-strip overlap. Allow
  natural scrolling when content exceeds the viewport. Phones and tablets
  keep the 4×2 grid and the drawer tile.
- **Practice and exam destinations:** three study cards stay stacked on phones,
  become three columns on desktop. Weekly Exams keeps exactly two cards.
- **Dense pages:** data tables stay in `.table-wrap`, prose stays near 60–75ch,
  and grids fill the workspace instead of staying at mobile card widths.

## Reliability states

- **Drafts:** question, reply and lesson-question drafts are stored per student
  (`App.personalKey`) and restored on reload. Show `.draft-status` under the field
  and clear the draft only after a successful post.
- **Attempts:** practice and exam runs are stored per student under
  `practiceRun` / `examRun`. Never resume another account's attempt on a shared
  device. Offer Resume on the Practice hub.
- **Storage failures:** `App.store.set` returns a boolean. When a write fails,
  keep the value readable in memory, show `#device-status` with a retry action,
  and never claim that work was saved.
- **Offline:** reuse the same banner via `navigator.onLine`; do not block reading.
