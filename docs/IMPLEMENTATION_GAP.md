# Implementation gap list

> **Scope of this delivery:** complete **front-end** (UI/UX) for the public site and all four workspaces, in the approved theme. Backend is **not** implemented (OPEN-07). Status meanings: **UI ✅** = screen/interaction built; **API ➖** = needs the backend (not present); **N/A** = excluded in v1.

## Public website (§5.1)

| ID | Requirement | Status |
|---|---|---|
| PUB-01 | Home: hero, offers, featured courses, reviews, footer | UI ✅ |
| PUB-02 | Sticky header with branding, search, login/signup, language + theme | UI ✅ |
| PUB-03 | Course catalog + detail (chapters, batch dates, price, instructor, preview, enroll) | UI ✅ |
| PUB-04 | Search with suggestions | UI 🟡 (filter chips; live search API ➖) |
| PUB-05 | About + Contact (form stores message + notifies admin) | UI ✅ / API ➖ |
| PUB-06 | Logged-in redirect to correct dashboard | UI ✅ |
| PUB-07 | Reviews with admin approval | UI ✅ / API ➖ |
| PUB-08 | SEO (titles, OG, sitemap, clean URLs) | 🟡 title+meta only; sitemap/OG ➖ |

## Authentication & profile (§5.2)

| ID | Requirement | Status |
|---|---|---|
| AUTH-01 | Google + email/password sign-up/login | UI ✅ / API ➖ |
| AUTH-02 | Email verification | UI ✅ / API ➖ |
| AUTH-03 | Password reset by email link | UI ✅ / API ➖ |
| AUTH-04 | Secure sessions, logout, expiry | UI ✅ (client session) / API ➖ |
| AUTH-05 | Role-based authz on UI **and** server | UI ✅ / server ➖ |
| AUTH-06 | Student profile fields | UI ✅ |
| AUTH-07 | School/college master list | UI ✅ (static list) / data source **OPEN-13** |
| AUTH-08 | Admin suspend/reactivate/remove + audit | UI ✅ / API ➖ |
| AUTH-09 | Concurrent-session limit | ➖ (open) |

## Enrollment & payment (§5.3)

| ID | Requirement | Status |
|---|---|---|
| ENR-01 | Course/batch records | UI ✅ |
| ENR-02 | Manual bKash/Nagad instructions + TrxID submission | UI ✅ |
| ENR-03 | Pending/Confirmed/Rejected + reason | UI ✅ |
| ENR-04 | Enrollment activates only on confirmation | UI ✅ (flow) / API ➖ |
| ENR-05 | Duplicate TrxID detection | UI ✅ (client check) / API ➖ |
| ENR-06 | Coupons (%, fixed, expiry, limits) | UI 🟡 (validate + display) |
| ENR-07 | Free preview + one demo class | UI ✅ |
| ENR-08 | Remove student from batch + audit | UI ✅ / API ➖ |
| ENR-09 | Downloadable receipt | UI ✅ (button) / API ➖ |

## Learning content (§5.5)

| ID | Requirement | Status |
|---|---|---|
| LRN-01 | Course→Chapter→Lesson→Topic hierarchy | UI ✅ |
| LRN-02 | Unlisted YouTube privacy-enhanced embed; no raw URL shown | UI ✅ (placeholder + note) |
| LRN-03 | Remember playback position | UI ✅ |
| LRN-04 | Playback speed control | UI ✅ |
| LRN-05 | Mark complete at 90% | UI ✅ |
| LRN-06 | Rich notes + downloadable PDF | UI ✅ |
| LRN-07 | Chapter unlock rule / open-all flag | UI ✅ |
| LRN-08 | Bookmarks + personal notes | UI 🟡 |

## Practice, exams, evaluation, results (§5.6–5.10)

| ID | Requirement | Status |
|---|---|---|
| Practice | MCQ (instant feedback, explanation, history, accuracy, XP) | UI ✅ |
| Practice | CQ (stem, parts, model answer) | UI ✅ |
| Practice | Extra question bank (difficulty, board year) | UI ✅ |
| Demo exams | 3 sets A/B/C rotation, review-only after | UI ✅ |
| Weekly exams | Scheduling, window, duration, one attempt | UI ✅ |
| Exam | Server-authoritative timer, navigator, flags, autosave notice | UI ✅ (client timer) / server ➖ |
| CQ upload | Type/size validation, preview, retry, private storage | UI ✅ / storage ➖ |
| Evaluation | Queue, script viewer, per-part marks, draft, submit | UI ✅ |
| Mark override | Reason + audit | UI ✅ / API ➖ |
| Results | State machine incl. `CQ_PENDING`, `AWAITING_APPROVAL`, `PUBLISHED` | UI ✅ |
| Results | Publish only after approval; approved-by recorded | UI ✅ / server rule ➖ |

## Engagement (§5.11–5.14)

| ID | Requirement | Status |
|---|---|---|
| Score profile | Trend, strengths, focus areas, history | UI ✅ |
| Leaderboard | Podium, ranks, nickname privacy | UI ✅ |
| Live classes | Schedule, join, recordings, doubts | UI ✅ |
| Forum | Threads, replies, official answer, report, solved | UI ✅ |
| Notifications | In-app centre, unread, mark read | UI ✅ / email ➖ |

## Staff & admin (§5.15–5.17)

| ID | Requirement | Status |
|---|---|---|
| Teacher | Dashboard, courses, lesson/notes manager, question bank, demo builder, exam manager, evaluation, progress, live scheduler, forum inbox | UI ✅ |
| Moderator | Dashboard, batch management, help desk, payment queue | UI ✅ |
| Super Admin | Dashboard, users, staff, courses/batches, enrollments, payments, coupons, CMS, reports, exam oversight, settings, audit log | UI ✅ |

## Cross-cutting

| Area | Status |
|---|---|
| Bangla + English, persisted | UI ✅ |
| Light + dark theme, persisted | UI ✅ |
| Responsive mobile-first (bottom nav) + desktop (glass sidebar) | UI ✅ |
| Accessibility basics (focus rings, labels, semantic headings, reduced-motion) | 🟡 partial; full WCAG 2.1 AA audit ➖ |
| Audit logging | UI ✅ / persistent store ➖ |
| Security (HTTPS, hashing, CSRF, rate limit, signed URLs) | ➖ (backend) |
| Backups / monitoring / CI-CD / load tests | ➖ (ops) |

## Explicit non-goals (v1, §15) — not built

Refund management workflow · automatic gateway/card · SMS/OTP/SMS-marketing · DRM video · native apps · Examiner role + anonymous queue · multi-teacher marketplace · certificates. *(A static Refund Policy page **is** included.)*

## What must happen before production

1. Approve the backend stack (ADR / OPEN-07) and implement the API in `docs/API_CONTRACT.md`.
2. Replace `assets/js/data.js` with API calls; enforce authorization server-side.
3. Private object storage + signed URLs for PDFs and CQ scripts.
4. Server-authoritative exam timer, idempotent submissions, autosave persistence.
5. Real email delivery + background jobs (reminders, leaderboard recalculation).
6. Getfinal policy copy and the school master list (OPEN-12/13); confirm the remaining OPEN items.
