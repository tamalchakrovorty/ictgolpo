# Domain model & API contract (draft)

> **Status: PROPOSED.** Stack-independent. Implements the conceptual model in spec §8. The front-end's `assets/js/data.js` is a 1:1 stand-in for these resources, so swapping it for real HTTP calls requires no UI changes.

## Conventions

- REST, JSON, versioned base `…/api/v1`.
- Auth: secure session cookie (or short-lived bearer + refresh). **Every** endpoint enforces role + resource ownership server-side (§3.6).
- Money: integer minor units (poisha), never float (§8.8).
- Timestamps: UTC ISO-8601. Server time is authoritative for exams (§6.4).
- List endpoints: cursor pagination `?limit=&cursor=`; filtering `?chapter=&status=`.
- Errors: `{ "error": { "code": "DUPLICATE_TRX", "message": "…", "fields": {} } }`.
- Idempotency: payment submission and exam submission accept `Idempotency-Key`.
- Soft delete / archival for records where history matters.

## Entities (from §8)

**Identity:** `User, Role, Permission, UserRole, StudentProfile, StaffProfile, Session, NotificationPreference`
**Academic:** `Course, Batch, CourseChapter, Lesson, Topic, LessonResource, Enrollment, LearningProgress, Bookmark, PersonalNote`
**Payments:** `PaymentOrder, PaymentSubmission, PaymentVerification, Coupon, CouponRedemption, PaymentReceipt` *(no refund tables in v1)*
**Practice/Exams:** `Question, QuestionOption, QuestionTag, PracticeAttempt, PracticeAnswer, ModelAnswer, Exam, ExamSection, ExamQuestion, ExamAttempt, ExamAnswer, CQScript, EvaluationAssignment, CQMark, EvaluationDraft, Result, ResultApproval`
**Engagement:** `LeaderboardSnapshot, XPTransaction, StudyStreak, LiveClass, LiveClassDoubt, ForumThread, ForumReply, ForumReport, Notification, EmailDelivery`
**Admin:** `Announcement, SitePage, Banner, Review, ContactMessage, AuditLog, SystemSetting, SchoolInstitution, EducationBoard`

Key fields:
- `Enrollment.status` and `PaymentOrder.status` are **separate** (§8.8). Enrollment: `pending|active|removed`.
- `PaymentSubmission.trxId` is **unique** (duplicate blocking, ENR-05).
- `Result.state`: `NOT_STARTED → IN_PROGRESS → SUBMITTED → MCQ_GRADED → CQ_PENDING → CQ_IN_PROGRESS → EVALUATION_COMPLETE → AWAITING_APPROVAL → PUBLISHED` — a validated state machine; **no transition may publish before approval** (§5.10).
- `AuditLog { actorId, action, targetType, targetId, reason, at, meta }`.

## Endpoints (representative)

### Auth / profile
```
POST   /auth/register            POST /auth/login        POST /auth/logout
POST   /auth/verify-email        POST /auth/password/reset/request
POST   /auth/password/reset      GET  /auth/session
GET    /me                       PATCH /me               PATCH /me/preferences
```
> Email verification is required (AUTH-02). **Phone OTP / SMS is OPEN-08 — not implemented.**

### Catalog & enrollment
```
GET    /courses                  GET  /courses/{id}      GET /courses/{id}/preview
GET    /courses/{id}/batches
POST   /enrollments              GET  /me/enrollments
POST   /payments/orders                       # → PENDING, returns instructions
POST   /payments/orders/{id}/submission       # { method, sender, trxId, screenshot }
GET    /me/payments
POST   /coupons/validate                      # { code, courseId, batchId }
GET    /payments/orders/{id}/receipt          # confirmed only (ENR-09)
```
Payment approval:
```
GET    /admin/payments?status=PENDING
POST   /admin/payments/{id}/approve   { reason }     # authorizes enrollment + notifications
POST   /admin/payments/{id}/reject    { reason }
```

### Learning
```
GET    /courses/{id}/chapters    GET /chapters/{id}
GET    /chapters/{id}/lessons    GET /lessons/{id}
GET    /lessons/{id}/resources   GET /lessons/{id}/video   # signed, time-limited
POST   /lessons/{id}/progress    { positionSec, playedPct } # complete at >=90% (LRN-05)
POST   /lessons/{id}/bookmark    POST /lessons/{id}/notes
```
> Videos are YouTube-unlisted + privacy-enhanced; the raw URL is never returned (LRN-02).

### Practice & exams
```
GET    /practice/questions?chapter=&difficulty=&board=
POST   /practice/attempts
GET    /exams?kind=weekly|demo    GET /exams/{id}
POST   /exams/{id}/attempts        # server records start time (AUTH via time)
POST   /exam-attempts/{id}/answer  # autosave
POST   /exam-attempts/{id}/submit  # idempotent; prevents duplicates (EXAM-…)
GET    /exam-attempts/{id}
POST   /exam-attempts/{id}/cq-scripts      # multipart, private storage
```

### Evaluation & results
```
GET    /teacher/evaluations
GET    /evaluations/{id}/script?page=      # signed, private
POST   /evaluations/{id}/draft
POST   /evaluations/{id}/submit            # → EVALUATION_COMPLETE
POST   /results/{id}/approve { reason }    # authorised role → PUBLISHED (audited)
GET    /me/results     GET /results/{id}   # 404 until PUBLISHED
```

### Engagement
```
GET    /leaderboard?scope=board|school|batch|week
GET    /me/score-profile
GET    /live-classes        POST /live-classes/{id}/doubts
GET    /forum/threads       POST /forum/threads
GET    /forum/threads/{id}  POST /forum/threads/{id}/replies
POST   /forum/replies/{id}/official   POST /forum/reports
GET    /notifications       POST /notifications/read
```

### Admin / CMS
```
GET/POST/PATCH  /admin/users   /admin/staff   /admin/roles
GET/POST/PATCH  /admin/courses /admin/batches /admin/coupons
GET/PATCH       /admin/settings               # feature flags for OPEN items
GET             /admin/cms/banners|reviews|pages
GET             /admin/reports/*              GET /audit-logs
```

## Non-goals (v1, spec §15)

Auto payment gateway · card processing · SMS/OTP/SMS-marketing · DRM video · native apps · Examiner role/anonymous queue · refund workflow · certificates.
