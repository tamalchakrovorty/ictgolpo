# ADR-0001 — Backend architecture selection

- **Status:** Proposed — **pending product-owner approval** (spec §9, OPEN-07)
- **Date:** 2026-11-22
- **Deciders:** Product owner + engineering
- **Related:** `HSC_ICT_Platform_Full_App_Plan.md` §2.5, §9, §14 (OPEN-07)

> This ADR evaluates the candidates required by the plan. It does **not** lock in a stack; the front-end delivery is backend-agnostic and talks to a thin data layer that a REST API can replace 1:1.

## Context

The platform is a mobile-first, bilingual learning product targeting ~100–1,000 students in year one, with exam-time traffic spikes and large CQ answer-script uploads. It needs authentication, role-based authorization, background jobs (email, reminders, leaderboard recalculation), private file storage, and reliable server-authoritative exam timers.

## Candidates

### Option A — Django + Django REST Framework
The prototype's original recommendation. Built-in auth, permissions, admin, ORM and migrations; a mature Django Admin gives the Super Admin CRUD surface quickly.

### Option B — Next.js + NestJS (Node/TypeScript)
The FRS PDF proposal: Next.js/React + Tailwind + shadcn/ui + Recharts + i18n; NestJS REST API; PostgreSQL; Redis; MinIO; Nginx; Docker Compose; Prometheus/Grafana.

### Option C — FastAPI (optional)
Lighter, API-first. Only worth it with a concrete reason; adds a separate admin surface.

## Evaluation against the criteria in §9.4

| Criterion | A · Django/DRF | B · Next/NestJS | Notes |
|---|---|---|---|
| Team experience | — | — | *Team must confirm.* |
| Security & auth maturity | High | High | Django ships hardened auth + permissions; NestJS requires assembling Passport/guards. |
| Admin-panel build effort | **Low** (Django Admin) | High (build from scratch or use a template) | Biggest differentiator for a small team. |
| Exam reliability / server timer | Strong | Strong | Both fine; timer lives in the API either way. |
| Autosave & concurrent submissions | Strong | Strong | Idempotent upserts + DB constraints. |
| Large CQ uploads | Good (chunked uploads) | Good (MinIO multipart) | Prefer S3-compatible storage in both. |
| Background jobs | Celery | BullMQ | Both mature. |
| Search/analytics/leaderboard | Postgres + indexes | Postgres + Redis | Add Redis caching once needed. |
| i18n | gettext / django-modeltranslation | next-intl | B has nicer front-end i18n DX; A needs work for a React SPA. |
| Testing & maintainability | Strong (pytest) | Strong (Jest) | Tie. |
| Self-hosted deploy/backups | Simple (Gunicorn/Nginx, pg_dump) | More moving parts (Compose) | A is lighter to operate. |
| Operating cost / support effort | Lower | Higher | A favours a small team. |

## Recommendation

**Option A (Django + DRF + PostgreSQL)** is recommended **when** the team is comfortable with Python or neutral, primarily because Django Admin and built-in auth/permissions minimise the Super-Admin build effort and the operational surface for a small team.

**However** if the team is strongest in TypeScript/React, **Option B** is the better long-term fit for a single-language codebase and richer front-end i18n — accept the extra admin-panel and DevOps work.

**This decision is not final.** Per spec §2.5 and OPEN-07 it requires a written sign-off before production backend code is written. FastAPI (Option C) is not recommended unless a concrete constraint favours it.

## Consequences (common to any choice)

- PostgreSQL is the common candidate; Redis is added for cache/queues when needed.
- Private object storage with signed, expiring URLs for PDFs and CQ scripts.
- Server-authoritative exam timing; idempotent, duplicate-safe submissions.
- The current `assets/js/data.js` prototype store is replaced by API calls without UI changes.
- Environments: development / staging / production; automated tests + rollback-capable deploy.

## Decision

**PENDING.** Sign below to approve a stack.

- [ ] Approve Option A (Django + DRF)
- [ ] Approve Option B (Next.js + NestJS)
- [ ] Approve Option C (FastAPI)
- [ ] Defer
