# HSC ICT Learning Platform

A responsive, bilingual (বাংলা / English) learning platform for HSC ICT students in Bangladesh, built to the spec in [`HSC_ICT_Platform_Full_App_Plan.md`](./HSC_ICT_Platform_Full_App_Plan.md).

> **Status: front-end implementation.** This delivery covers the complete UI/UX for the public site and all four workspaces using the approved theme (pastel gradient + `#A8D8FE` / `#608FFB`, from `hsc_ict_app.html`). The backend stack is **OPEN-07** and intentionally not chosen here — see [`docs/ADR.md`](docs/ADR.md). All data is a client-side prototype store (see *Prototype vs production*).

---

## Run it

Any static server works. A dev server may already be running:

```bash
cd /www/wwwroot/ictgolpo
python3 -m http.server 3201 --bind 0.0.0.0
# open http://localhost:3201/
```

Open `index.html`. No build step, no dependencies (fonts load from Google Fonts).

### Preview service (auto-starts on reboot)

```bash
bash scripts/preview.sh          # start (idempotent) on :3201
bash scripts/preview.sh status   # is it up?
bash scripts/preview.sh stop     # stop it
PORT=3300 bash scripts/preview.sh
```

A `@reboot` cron entry (`crontab -l`) runs `scripts/preview.sh` 10s after every boot, so the preview comes back on its own after a server restart. Logs: `/tmp/ictgolpo-preview.log`.

### Shareable single-file build

```bash
node build-single.mjs                                  # refresh ict-golpo.html
node build-single.mjs ict-golpo-share-2026-11-23.html   # dated snapshot to send out
```

Inlines CSS, JS and the hero image into one self-contained `.html` that opens from disk with no server — safe to email or host anywhere.

## Demo accounts

Password is `demo1234` for all. On the **Log in** screen you can also click any account to enter instantly.

| Role | Email | Lands on |
|---|---|---|
| Student | `rahim@example.com` | `#/dashboard` |
| Teacher | `sharmeen@academy.edu` | `#/teacher` |
| Moderator | `mahmud@academy.edu` | `#/moderator` |
| Super Admin | `admin@academy.edu` | `#/admin` |

---

## Structure

```
index.html                     app shell (loads the files below)
assets/css/app.css             design system — tokens, components, light/dark
assets/js/data.js              prototype data store (courses, exams, users…)
assets/js/i18n.js              Bangla/English dictionary + numeral helper
assets/js/app.js               core: state, auth, router, shell, components, icons
assets/js/views-public.js      public website + auth
assets/js/views-student.js     student workspace
assets/js/views-staff.js       teacher + moderator + super admin workspaces
assets/js/views-commerce.js    Phase 1: checkout, SSLCommerz gateway (simulated), payments, refunds, staff queue, sign-up/reset codes, notifications
assets/js/views-exams.js       Phase 2: weekly exams, Part 2 CQ upload, results, CQ result, evaluation
assets/js/views-course.js      Phase 3: course page, lesson page, video player
assets/js/views-practice.js    Phase 4: practice hub, practice runner, question bank (App.learn helpers)
assets/js/views-hub.js         Phase 5: dashboard, leaderboard, live classes
assets/js/views-account.js     Phase 6: settings menu + pages, help & reports, More menu, staff help desk
docs/                          Phase-0 planning deliverables
```

**Architecture:** a tiny hash router. Each screen is a function registered on `App.Views[route]` that returns an HTML string; `App.render()` wraps it in the right layout (public / auth / app) based on role. Navigation is `App.go("route/param")`. State persists in `localStorage` (`theme`, `lang`, `session`).

---

## Screens implemented

**Public (§4.1):** Home · Courses · Course details · Free preview · About · Contact · FAQ · Terms · Privacy · Refund (static) · Forum (read) · Log in · Sign up.

**Student (§4.2):** Dashboard · My Courses · Course Chapters · Chapter topics · Lesson/player · MCQ practice · CQ practice · Extra questions · Demo exams · Weekly exams · Exam instructions · Exam attempt (server-style timer, navigator, flags, autosave-notice) · Submission confirmation · Results · Answer review · Score profile · Leaderboard (with nickname privacy) · Live classes · Q&A forum + thread · Notifications · Profile & privacy · Payment history · Help/support · Checkout (batch, promo code, SSLCommerz-style gateway) · Question bank · Settings (profile, password, delete account, notifications, video, display, privacy, about) · Help (FAQ, contact, report a problem) · More menu.

**Teacher (§4.3):** Dashboard · Assigned courses · Lesson manager · Notes/resources · Question bank (+CSV import UI) · Demo set builder · Weekly exam manager · Evaluation queue + CQ marking screen · Student progress · Live scheduler · Forum inbox.

**Moderator (§4.4):** Dashboard · Batch management · Help desk · Payment verification queue.

**Super Admin (§4.5):** Dashboard · User management · Staff management · Course & batch config · Enrollments · Payments · Coupons · Site CMS · Reports & analytics · Exam oversight (+ result approval) · Platform settings (feature flags / OPEN items) · Audit log.

---

## Design system

- **Palette:** primary gradient `linear-gradient(135deg,#A8D8FE,#608FFB)` over a soft pastel environment (mint → ivory → peach) with blue radial glows.
- **Surfaces:** white cards with soft layered shadows; glass topbar/sidebar (`backdrop-filter`).
- **Type:** Plus Jakarta Sans + Noto Sans Bengali, tight tracking.
- **Components:** buttons, chips/badges, tiles, progress bars & rings, tabs, forms, tables, modals, toasts, podium, Q&A, chat, heatmap, exam navigator.
- **Responsive:** glass sidebar on desktop → hamburger + bottom nav on mobile.
- **Light + dark** themes; **Bangla + English**; both persist across reloads (spec §7.4).

---

## Mapping to the spec

- Roles use the exact v1 names: `STUDENT`, `TEACHER`, `MODERATOR`, `SUPER_ADMIN` (§2.1).
- Manual **bKash/Nagad** checkout with TrxID submission, duplicate-TrxID block, and a **pending → confirmed/rejected** flow that only activates enrollment on approval (§2.4, ENR‑01…05).
- **No refund-management workspace** in v1; a static Refund Policy page is kept (§15).
- Results are **stateful** (`CQ_PENDING`, `CQ_IN_PROGRESS`, `AWAITING_APPROVAL`, `PUBLISHED`) and only publish after approval (§2.3, §5.10).
- Lessons/notes access is framed as **indefinite** (§2.2).
- Privileged actions (payment approval, result publication, staff changes, mark overrides) capture a **reason** and write to the **audit log** (§3.4, §10).
- Post-batch access, provisional MCQ visibility, leaderboard weighting and XP values are surfaced as **configurable / OPEN** in Platform Settings rather than hard-coded.

See [`docs/IMPLEMENTATION_GAP.md`](docs/IMPLEMENTATION_GAP.md) for the requirement-by-requirement status.

---

## Prototype vs production

Per spec §0.2 and §16, this is a **UI reference implementation**. It is safe because:

- No real payments, passwords, OTPs or student data are collected.
- All records are illustrative and stored **only in the browser** (`data.js` + `localStorage`).
- Actions that would hit a backend (payment approval, publishing, uploads, notifications) are simulated and clearly labelled.

To make it production, a backend (per the approved ADR) must replace the `data.js` store: real auth + server-side authorization on every route, a PostgreSQL schema, private file storage for scripts/PDFs, a background worker for email/reminders, and signed video playback.

## OPEN items carried forward

Backend framework (OPEN-07) · Moderator payment-approval authority (OPEN-02) · post-batch access (OPEN-03) · provisional MCQ visibility (OPEN-05) · leaderboard weighting & XP (OPEN-09/10) · school master list + EIIN source (OPEN-13) · final policy copy (OPEN-12). Full register: spec §14.
