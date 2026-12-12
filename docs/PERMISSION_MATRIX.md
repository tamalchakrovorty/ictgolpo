# Permission matrix (draft)

> **Status: PROPOSED — needs approval (spec §3, OPEN-01 / OPEN-02).**
> This is the baseline the front-end reflects. It is **not** a signed matrix. Every permission must be enforced **server-side**; hiding a button is not authorization (§3.6).

Legend: ✅ allowed · 🟡 conditional (assigned scope / explicit grant) · ➖ not allowed · ❓ OPEN

## Roles

`STUDENT` · `TEACHER` · `MODERATOR` · `SUPER_ADMIN` (exact v1 names, §2.1). No separate `EXAMINER` role in v1.

## Public / unauthenticated (Visitor)

| Capability | Visitor |
|---|---|
| Browse public pages & catalog, read policy pages | ✅ |
| View approved free previews | ✅ |
| Register / log in / submit contact form | ✅ |
| Access enrolled content, private data, staff workspaces | ➖ |

## Matrix

| Capability | Student | Teacher | Moderator | Super Admin |
|---|---|---|---|---|
| Manage own profile / preferences | ✅ | ✅ | ✅ | ✅ |
| Browse catalog & previews | ✅ | ✅ | ✅ | ✅ |
| Submit enrollment + payment (TrxID) | ✅ | ➖ | ➖ | ➖ |
| View own payment/enrollment status | ✅ | ➖ | ➖ | ➖ |
| Verify / approve / reject payments | ➖ | ➖ | ❓ **OPEN-02** | ✅ |
| Access lessons & notes (enrolled) | ✅ | 🟡 assigned | ➖ | ✅ |
| Track progress / bookmarks / notes | ✅ | ➖ | ➖ | ✅ |
| Attempt practice, demo & weekly exams | ✅ | ➖ | ➖ | ✅ |
| Upload CQ scripts | ✅ | ➖ | ➖ | ➖ |
| Evaluate CQ scripts / submit marks | ➖ | 🟡 assigned | ➖ | ✅ |
| Override marks (with reason) | ➖ | ❓ | ➖ | ✅ |
| Approve / publish final results | ➖ | 🟡 if granted | ➖ | ✅ |
| View own results / attempt history | ✅ | ➖ | ➖ | ✅ |
| Forum: post question / reply | ✅ | ✅ | ✅ | ✅ |
| Forum: mark official answer | ➖ | ✅ | 🟡 | ✅ |
| Forum: moderate / hide / delete / report queue | ➖ | 🟡 own courses | ✅ | ✅ |
| Manage batches (dates, seats, access) | ➖ | ➖ | ✅ | ✅ |
| Manage courses / chapters / lessons / resources | ➖ | 🟡 assigned | ➖ | ✅ |
| Manage question bank / demo & weekly exams | ➖ | 🟡 assigned | ➖ | ✅ |
| Schedule live classes | ➖ | ✅ | ➖ | ✅ |
| Student support / help desk | ➖ | 🟡 | ✅ | ✅ |
| Manage users / students | ➖ | ➖ | ➖ | ✅ |
| Invite staff / change roles | ➖ | ➖ | ➖ | ✅ |
| Coupons & discounts | ➖ | ➖ | ➖ | ✅ |
| Site CMS (banners/offers/reviews/pages) | ➖ | ➖ | ➖ | ✅ |
| Finance & analytics | ➖ | ➖ | ➖ | ✅ |
| Platform settings / feature flags | ➖ | ➖ | ➖ | ✅ |
| Audit log | ➖ | ➖ | ➖ | ✅ |
| Refund management | ➖ | ➖ | ➖ | ➖ *(excluded in v1, §15)* |

## Rules enforced in this prototype's UI

- Teachers see only tools relevant to assigned courses (teacher sidebar contains no finance/user management).
- Moderators see batch/support/payment-*review* only; payment **approval** defaults to Super Admin (OPEN-02) — the prototype labels approval authority as OPEN.
- High-risk actions (payment approval, result publication, staff role changes, mark overrides) open a **confirmation** and write an **audit-log** entry with actor, action, target, time and reason (§3.4, §10).
- Students cannot reach teacher/moderator/admin routes — the router redirects unauthenticated users to `#/login`.

## Still to decide (do not assume)

- **OPEN-01** full matrix approval.
- **OPEN-02** whether Moderators may *approve* payments or only *prepare/check* them.
- **OPEN-11** whether anonymous CQ marking is required without an Examiner role.
