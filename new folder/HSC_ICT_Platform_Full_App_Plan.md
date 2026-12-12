# HSC ICT Learning Platform — Product & Engineering Plan

> **Document type:** AI-agent implementation brief / consolidated product plan  
> **Plan version:** 1.1  
> **Status:** Approved product direction with explicitly marked open decisions  
> **Primary market:** Bangladesh  
> **Product:** Responsive web-based HSC ICT learning platform  
> **Primary reference UI:** `hsc_ict_student_app_enhanced(1).html`  
> **Requirements reference:** `DOC-20261117-WA0024.pdf` — Functional Requirements Specification v1.0, 17 November 2026  
> **Last consolidated:** 22 November 2026

---

## 0. Instructions for AI coding agents

Read this document before changing or generating application code.

### 0.1 Source-of-truth rules

Use this priority order:

1. **Explicit decisions in this document** are the current approved product direction.
2. The uploaded HTML prototype is the primary visual and interaction reference. It is a front-end demonstration, not a production implementation.
3. The FRS PDF supplies detailed functional requirements where they do not conflict with approved decisions.
4. Items marked **OPEN**, **PROPOSED**, or **LATER** must not be silently treated as approved.
5. If two requirements conflict and this document does not resolve them, stop and ask for clarification or isolate the behavior behind a configurable setting. Do not invent business policy.

### 0.2 Agent implementation rules

- Do not implement the entire platform in one giant change. Work in phases and keep each phase testable.
- Inspect the existing repository and prototype before proposing a rewrite.
- Preserve the established visual language and navigation patterns unless the product owner approves a redesign.
- Build reusable components, explicit domain models, migrations, API contracts and automated tests.
- Enforce authorization on the server for every protected operation. Hiding a button is not security.
- Do not use mock data or simulated success flows in production paths.
- Do not collect real payments, passwords or student information through the static prototype.
- Never expose secrets, payment credentials, private file URLs or raw private storage paths to the browser.
- Use database-backed state for all business-critical information.
- Keep audit records for sensitive administrative and assessment actions.
- Prefer clear, maintainable and correct implementations over clever shortcuts.
- Before coding an unresolved rule, document the assumption and request approval.

### 0.3 Status labels

- **APPROVED** — confirmed by the product owner.
- **FRS REQUIREMENT** — specified in the requirements PDF and retained unless overridden.
- **PROPOSED** — sensible implementation proposal that still needs approval.
- **OPEN** — unresolved; do not hard-code a business decision.
- **LATER** — explicitly outside the initial release or deferred.

---

## 1. Product overview

Build a mobile-friendly, responsive web platform for selling and delivering HSC ICT courses to students in Bangladesh.

The platform provides:

- Public website and course catalog.
- Student registration, login and profiles.
- Fixed course batches and manual payment verification.
- Recorded lessons, topic-wise notes and practice.
- Chapter-based demo exams and weekly central exams.
- CQ handwritten-script upload and teacher evaluation.
- Student progress, score profiles and leaderboards.
- Weekly live doubt-solving classes.
- Chapter-wise student Q&A forum.
- In-app and email notifications.
- Teacher, Moderator and Super Admin workspaces.
- Bangla/English interface and light/dark themes.
- Analytics, content management and administrative controls.

### 1.1 Product goals

1. Let a student discover a course, enroll and begin learning through a simple mobile-friendly flow.
2. Deliver organized recorded lessons and supporting study materials.
3. Encourage regular practice and study through exams, progress tracking and gamification.
4. Conduct weekly exams and publish final results only after CQ evaluation and approval.
5. Provide teacher support through live doubt classes and a chapter-wise forum.
6. Give the platform owner operational control over users, courses, batches, payments, content and analytics.
7. Keep the platform extensible for future SSC and other courses without requiring a complete redesign.

### 1.2 Target scale

The FRS target is approximately 100–1,000 students during the first year. The system must be designed and tested for exam-time traffic and answer-script uploads, not just ordinary page browsing.

### 1.3 Platform scope

**APPROVED for v1**
- Responsive web application.
- Public site, authentication and course catalog.
- Manual bKash/Nagad payment submission and approval.
- Student learning area and practice.
- Demo and weekly examinations.
- CQ script evaluation workflow.
- Leaderboards and gamification.
- Embedded live classes.
- Forum and moderation.
- In-app and email notifications.
- Student, Teacher, Moderator and Super Admin workspaces.
- Analytics and administrative tools.
- Bangla and English.
- Light and dark themes.

**LATER / OUT OF SCOPE for v1**
- Native Android and iOS applications.
- Automatic payment gateway integration.
- DRM video hosting.
- SMS marketing and SMS notifications.
- Multi-teacher marketplace with revenue sharing.
- Certificates.
- Refund request and refund approval management workflow.

**Important:** A static Refund Policy page remains in v1. Refund management functionality does not.

---

## 2. Approved product decisions

| Area | Approved decision |
|---|---|
| Application | Responsive web application; mobile-first |
| UI reference | Keep the HTML prototype as the main UI/interaction reference |
| Roles | Student, Teacher, Moderator, Super Admin |
| Payments | Manual bKash/Nagad; student submits TrxID; authorized Admin approves/rejects |
| Refund management | Excluded from v1; add later |
| Refund policy page | Keep a static policy page; owner supplies final wording |
| Learning content access | Lessons and notes remain available indefinitely after enrollment |
| Exam results | Final results only after CQ evaluation and approval |
| Backend technology | Not decided; compare candidate architectures before development |
| Video | YouTube unlisted embedded player; use privacy-enhanced embedding |
| Live doubt classes | YouTube Live embedded in the platform |
| Notifications | In-app + email only |
| Language | Bangla + English |
| Theme | Light + dark |
| Delivery | Staged releases, quality-first, beta batch before full launch |
| Course structure | Fixed batches; standard course duration is three months |
| Future expansion | Allow future SSC and other course levels |

### 2.1 Role naming

Use these exact application role names in v1:

- `STUDENT`
- `TEACHER`
- `MODERATOR`
- `SUPER_ADMIN`

Do not add a separate `EXAMINER` role in the first release unless approved later. The PDF describes an Examiner role, but the product owner selected the HTML prototype's four-role model.

The PDF uses the generic name Admin. In the HTML role model, the highest-privilege role is Super Admin. For this plan, **Super Admin is the platform-level Admin**.

### 2.2 Course access rule

**APPROVED:** Enrolled students retain access to recorded lessons and notes indefinitely.

The FRS contains a revision period and post-batch restrictions. The approved indefinite lesson/note decision overrides any expiry rule for those two content types.

**OPEN:** The product owner has not yet decided whether practice, demo exams, forum posting, weekly exams and leaderboard participation remain available after batch end. Do not infer that all features are available indefinitely just because lessons and notes are.

Recommended configurable access dimensions:

- `content_access`
- `practice_access`
- `demo_exam_access`
- `weekly_exam_access`
- `forum_posting_access`
- `leaderboard_participation`

Keep the policy configurable by batch until the product owner approves exact post-batch rules.

### 2.3 Result publication rule

**APPROVED:** A final result must not be visible to students until CQ evaluation is complete and the result has been approved.

MCQ scores may be calculated internally when submitted, but do not label or expose them as a final result before approval. Whether to show students a provisional MCQ score is **OPEN**.

### 2.4 Manual payment rule

**APPROVED:** No automatic gateway or card processing in v1.

Payment state must be driven by the platform's manual verification workflow. Never show a successful enrollment merely because a browser-side checkout button was clicked.

### 2.5 Backend decision

**OPEN:** Do not treat either the HTML's Django recommendation or the PDF's NestJS architecture as selected.

Evaluate at least:

- Option A: Django + Django REST Framework.
- Option B: Next.js frontend + NestJS backend (Node.js/TypeScript).
- FastAPI may be evaluated as an additional backend alternative if useful.

PostgreSQL is a common candidate in both source plans. Final selection must follow a written comparison covering maintainability, security, team expertise, admin tooling, exam reliability, file uploads, background jobs, deployment and operating cost.

---

## 3. Users, roles and permissions

The following is a **proposed initial permission baseline**, not a fully signed permission matrix. The product owner explicitly said detailed permissions will be modified later.

### 3.1 Student

Students can:

- Register, log in, log out and recover their account.
- Maintain their own profile.
- Browse courses and free previews.
- Submit an enrollment/payment request.
- View their own payment and enrollment status.
- Access lessons and notes for courses they are enrolled in.
- Track learning progress.
- Bookmark lessons and create personal notes.
- Attempt practice questions and eligible exams.
- Upload CQ answer scripts.
- View published results and their own attempt history.
- View leaderboards and manage their public leaderboard identity.
- Join live classes.
- Create forum questions, reply where allowed and report inappropriate content.
- Receive in-app and email notifications.
- Select language and theme preferences.

Students must never access another student's private profile, payment records, answer scripts, unpublished marks or private notes.

### 3.2 Teacher

Teachers can:

- View a teacher dashboard for assigned courses.
- Manage assigned course chapters and lessons.
- Add YouTube unlisted lesson URLs.
- Add notes, images, formulas and PDF resources.
- Manage MCQ and CQ question banks.
- Create chapter demo exam sets.
- Create and schedule weekly exams for assigned courses/batches.
- Review student progress and content statistics for assigned courses.
- Evaluate CQ scripts for assigned courses.
- Save evaluation drafts and submit marks.
- Participate in the forum as a teacher and mark official answers.
- Schedule live doubt-solving classes and add recordings.

Teachers must not automatically receive platform-wide finance or user-management access.

### 3.3 Moderator

The HTML prototype includes a Moderator workspace for:

- Batch management.
- Student support.
- Payment checking/operational assistance.

The exact Moderator permissions are **OPEN**. Until approved:

- Do not grant Super Admin permissions to Moderators.
- Do not allow Moderators to change roles, platform settings or global security configuration.
- Do not allow Moderators to change exam marks or publish final results by default.
- Payment approval authority must be explicitly assigned; do not assume that “checking” a payment means permission to approve it.
- Record all Moderator actions in the audit log.

### 3.4 Super Admin

Super Admin is the platform owner/highest-privilege role.

Expected capabilities:

- Full platform oversight.
- Manage users, students, Teachers and Moderators.
- Assign and revoke staff roles.
- Manage courses, batches, enrollments and content.
- Confirm or reject payments.
- Manage coupons and discounts.
- Manage banners, offers, reviews and public pages.
- View finance, enrollment and platform analytics.
- Configure platform settings.
- Review audit logs.
- Oversee exams and evaluation.
- Approve/publish final results or authorize the relevant Teacher workflow, subject to the final permission matrix.

High-risk actions must require confirmation and an audit record.

### 3.5 Visitor

A Visitor is an unauthenticated user, not a stored staff/student role.

Visitors can:

- Browse public pages and course catalog.
- View approved free previews.
- Read public information and policy pages.
- Register or log in.
- Submit the public contact form.

Visitors cannot access enrolled course content, private student data or staff workspaces.

### 3.6 Permission implementation

- Define roles and permissions centrally.
- Enforce permissions on every backend API and server-side action.
- Use resource ownership and course/batch assignment checks in addition to role checks.
- Never rely on front-end route hiding as authorization.
- Test permissions using separate accounts for all four roles.
- Keep a permission matrix in code/documentation and update it when the owner approves changes.

---

## 4. Application information architecture

### 4.1 Public website

Pages:

- Home
- Courses
- Course details
- Free preview
- About Us
- Contact Us
- Public forum entry (if enabled)
- Login
- Sign up
- Terms and Conditions
- Privacy Policy
- Refund Policy (static)
- Help / FAQ

Home page sections:

- Header with logo, brand name and tagline.
- Search.
- Login / sign up.
- Bangla/English selector.
- Light/dark selector.
- Hero banner with call to action.
- Offers.
- Featured courses.
- Student reviews.
- Footer.

Admin should be able to edit the hero banner, offers and relevant public content.

### 4.2 Student workspace

Pages:

- Student Dashboard
- My Courses
- Course Chapters
- Chapter Topics
- Lesson Details / Course Player
- MCQ Practice
- CQ Practice
- Extra Questions
- Demo Exams
- Weekly Exams
- Exam Instructions
- Exam Attempt
- Submission Confirmation
- Results
- Answer Review
- Score Profile
- Leaderboard
- Live Classes
- Forum / Q&A
- Notifications
- Profile and Privacy
- Payment / Enrollment History
- Help and Support

### 4.3 Teacher workspace

Pages:

- Teacher Dashboard
- Assigned Courses
- Chapter and Lesson Manager
- Notes and Resource Manager
- Question Bank
- Demo Exam Set Builder
- Weekly Exam Manager
- Evaluation Queue
- CQ Marking Screen
- Student Progress
- Live Class Scheduler
- Forum Inbox

### 4.4 Moderator workspace

Pages based on current HTML prototype:

- Moderator Dashboard
- Batch Management
- Student Support / Help Desk
- Payment Verification Queue (view/check; approval permission OPEN)

Do not add new privileged workflows until the permission matrix is approved.

### 4.5 Super Admin workspace

Pages:

- Super Admin Dashboard
- Staff Management
- User Management
- Course and Batch Management
- Enrollment Management
- Payments
- Coupons and Discounts
- Site CMS
- Reports and Analytics
- Exam Oversight
- Platform Settings
- Audit Log

**Do not include a Refund Management workspace in v1.**

---

## 5. Functional requirements by module

Priority definitions:
- **MUST** — required for the v1 launch.
- **SHOULD** — desirable for v1 if schedule and resources permit.
- **COULD** — optional or later.

### 5.1 Public website

| ID | Requirement | Priority |
|---|---|---|
| PUB-01 | Home page with hero, offers, featured courses, student reviews and footer | MUST |
| PUB-02 | Responsive sticky header with branding, search, login/sign-up, language and theme controls | MUST |
| PUB-03 | Course catalog and course detail pages with chapters, batch dates, price, instructor, preview and enrollment action | MUST |
| PUB-04 | Search across courses, chapters and topics with suggestions | SHOULD |
| PUB-05 | About and Contact pages; contact form stores message and notifies admin | MUST |
| PUB-06 | Logged-in users are redirected to the correct role dashboard | MUST |
| PUB-07 | Student reviews after enrollment, with admin approval before public display | SHOULD |
| PUB-08 | SEO basics: titles, descriptions, Open Graph, sitemap and clean URLs | SHOULD |

### 5.2 Authentication and profile

| ID | Requirement | Priority |
|---|---|---|
| AUTH-01 | Sign up/login with Google and email/password; phone-based sign-in is subject to OTP decision | MUST |
| AUTH-02 | Email verification | MUST |
| AUTH-03 | Password reset by email link | MUST |
| AUTH-04 | Secure session handling, logout and session expiry | MUST |
| AUTH-05 | Role-based authorization on UI and server APIs | MUST |
| AUTH-06 | Student profile: name, phone, email, photo, board, school/college, HSC year and district | MUST |
| AUTH-07 | School/college selected from a master list; missing institution request is an OPEN implementation detail | SHOULD |
| AUTH-08 | Admin can suspend, reactivate or remove accounts with an audit record | MUST |
| AUTH-09 | Concurrent-session limit (PDF proposes two devices) | SHOULD / proposed |

**OPEN:** Phone sign-in/OTP delivery method. The PDF identifies a client decision on SMS OTP; the approved notification decision excludes SMS notifications but does not automatically resolve authentication OTP. Do not implement SMS OTP without approval. Email verification is required.

### 5.3 Courses, batches, enrollment and payment

A Course has one or more Batches. A Batch includes:

- Name
- Start date
- End date
- Optional seat limit
- Price
- Status: upcoming, open, running or ended

Enrollment workflow:

1. Student selects course and batch.
2. Student applies an eligible coupon if available.
3. Platform shows payment instructions and amount.
4. Student pays manually through bKash or Nagad outside the platform.
5. Student submits sender number, TrxID and optional payment screenshot.
6. Order enters `PENDING`.
7. Authorized Admin verifies the payment.
8. Admin confirms or rejects with a reason.
9. On confirmation, enrollment is activated and student receives in-app and email notifications.
10. On rejection, no course enrollment access is granted.

Payment requirements:

| ID | Requirement | Priority |
|---|---|---|
| ENR-01 | Course/batch records with fixed dates, price, seat limit and status | MUST |
| ENR-02 | Manual bKash/Nagad instructions and student TrxID submission | MUST |
| ENR-03 | Payment states: Pending, Confirmed, Rejected; rejection reason stored | MUST |
| ENR-04 | Enrollment activated only after authorized confirmation | MUST |
| ENR-05 | Duplicate TrxID detection/blocking | MUST |
| ENR-06 | Coupons: percentage/fixed discount, expiry, usage limits, per-user limit and course/batch restrictions | MUST |
| ENR-07 | Free preview lessons and one demo class | MUST |
| ENR-08 | Remove student from batch with reason and audit record | MUST |
| ENR-09 | Downloadable receipt for confirmed payment | COULD |

No automatic gateway, card payment, browser-side simulated success or payment webhook integration in v1.

### 5.4 Student dashboard and profile

Dashboard should show:

- Purchased courses.
- Continue-learning card.
- Overall course progress.
- Upcoming exam.
- Upcoming live class.
- Announcements.
- XP, streak and badges.
- Board and school rank.
- Weekly score trend.
- Study activity/heat map.
- Chapter progress.
- Leaderboard summary.

Profile should support:

- Student personal and education details.
- Profile photo.
- Language preference.
- Theme preference.
- Leaderboard identity preference: real name/photo or private nickname.
- Notification preferences where allowed.

### 5.5 Learning content

Content hierarchy:

`Course → Chapter → Lesson → Topic`

A lesson may contain:

- One recorded video.
- Topic-wise notes.
- Important topics.
- Images and formulas.
- Downloadable PDF notes.
- MCQ practice.
- CQ practice.
- Extra questions.
- Doubt-class information.

Requirements:

| ID | Requirement | Priority |
|---|---|---|
| LRN-01 | Course/chapter/lesson/topic content hierarchy | MUST |
| LRN-02 | YouTube unlisted video embedded using privacy-enhanced player; do not display raw URL | MUST |
| LRN-03 | Remember last playback position | MUST |
| LRN-04 | Playback speed control | MUST |
| LRN-05 | Mark lesson complete at 90% watched | MUST |
| LRN-06 | Rich topic-wise notes with images and formulas, plus downloadable PDF | MUST |
| LRN-07 | Next chapter unlocks after previous chapter completion; Admin can enable open-all | SHOULD |
| LRN-08 | Bookmarks and personal notes on lessons | COULD |

**Approved access rule:** Lesson videos and notes remain accessible indefinitely after enrollment, subject to account/security policy. Do not implement automatic deletion or expiry of lesson/note access at batch end.

The post-batch availability of exams, practice, forum posting and leaderboard is OPEN and must be configurable until approved.

### 5.6 Practice

MCQ practice:

- Questions organized by lesson/chapter.
- Instant right/wrong feedback.
- Explanation shown after answering.
- Attempt history.
- Topic accuracy.
- XP award.

CQ practice:

- Display question stem and four parts.
- Student attempts the question.
- Reveal model answer after attempt.
- Store attempt history where appropriate.

Extra question bank:

- Organized by lesson and chapter.
- Tagged by difficulty.
- Tagged by board exam year.

### 5.7 Chapter demo exams

- Demo exam unlocks when all lessons in a chapter are completed.
- Three question sets per chapter.
- Attempt 1 uses Set A.
- Attempt 2 uses Set B.
- Attempt 3 uses Set C.
- After three attempts, review only, unless Admin enables repeat attempts.
- Timed exam.
- MCQ auto-graded.
- CQ model answer available for self-check.
- Result page shows score, question review and time taken.
- Best attempt counts for leaderboard calculations.

### 5.8 Weekly central exams

- Teacher or authorized Admin creates weekly exam.
- Exam has title, chapters covered, MCQ/CQ sections, marks, batch, opening window, closing window and duration.
- All enrolled students in the batch receive the same question set.
- Students may start any time inside the exam window.
- Server-side timer controls attempt duration.
- One attempt per student.
- MCQ question order and option order shuffled per student.
- MCQ auto-graded on the server.
- CQ answers uploaded as images or PDFs.
- Autosave and reconnect recovery.
- Submit confirmation.
- Duplicate submissions prevented.
- Server, not browser clock, is authoritative.

The PDF's example window is 24 hours and example duration is one hour; actual values should be configurable per exam.

### 5.9 CQ upload and evaluation

CQ upload:

- Accept photographs and PDF answer scripts.
- Validate file type and size.
- Show upload progress.
- Allow preview.
- Allow retry after upload failure.
- Use chunked/resumable upload where technically appropriate.
- Store files privately.

Evaluation:

- Evaluation queue for Teachers.
- Assign scripts to authorized Teachers.
- Mark question parts separately.
- Script viewer supports zoom and rotate.
- Marking form appears alongside script.
- Teacher can save draft.
- Teacher submits completed evaluation.
- Track evaluation status and deadlines.
- Keep a record of evaluator and timestamps.
- Allow authorized mark override with reason and audit record.

The PDF calls for anonymous Examiner assignment. Since the separate Examiner role is not approved for v1, anonymous evaluation is not assumed. It can be added later if the owner decides it is necessary.

### 5.10 Result publication

Result states should be explicit, for example:

- `NOT_STARTED`
- `IN_PROGRESS`
- `SUBMITTED`
- `MCQ_GRADED`
- `CQ_PENDING`
- `CQ_IN_PROGRESS`
- `EVALUATION_COMPLETE`
- `AWAITING_APPROVAL`
- `PUBLISHED`

Use a state machine or equivalent validated transitions. Do not allow an invalid transition that publishes an incomplete result.

**APPROVED publication rule:**
- All required CQ scripts must be evaluated.
- Evaluation must be complete.
- Result must be approved by an authorized role.
- Only then set the result to `PUBLISHED` and expose the final result to the student.

**OPEN:** Whether to show a provisional MCQ-only score before final publication. Default safe behavior: keep provisional marks hidden from the student until approved.

The FRS proposes a 72-hour result turnaround after the exam window closes. Treat it as a proposed target until the owner confirms it.

### 5.11 Score profile and leaderboard

Student score profile:

- Weekly score trend.
- Demo exam scores.
- Chapter-wise strengths and weaknesses.
- Attempt history.
- Topic accuracy.
- Study progress.

Leaderboard:

- Board rank.
- School rank.
- Weekly rank changes.
- Student identity setting: real name/photo or private nickname.
- Never expose real identity when nickname privacy is selected.

FRS proposed score weighting:

- 60% weekly exam score.
- 25% demo exam score.
- 15% activity score.

Activity may include lesson completion, practice accuracy and helpful forum participation. The weights are configurable in the PDF proposal but require owner confirmation before implementation. Do not hard-code them as final policy.

Tie-breaking proposed in the FRS:
1. Higher weekly score.
2. Earlier completion time.

XP and streak proposals from the FRS may be used as defaults only after product-owner approval. Keep point values configurable.

### 5.12 Live doubt-solving classes

- Teacher schedules weekly class.
- Store title, chapter, date, time and YouTube Live link.
- Embed live stream inside platform.
- Show countdown and live indicator.
- Provide chat link if configured.
- Students may submit doubts in advance with text or image.
- Other students may upvote doubts.
- Teacher adds recording to the relevant chapter after class.
- Send in-app and email reminders.

### 5.13 Forum / Q&A

- Student creates question under a chapter or lesson.
- Question supports title, text and images.
- Teachers reply.
- Teacher reply can be marked as Official Answer.
- Students can reply where permitted.
- Thread can be marked solved.
- Users can report content.
- Moderation tools: hide/delete/report queue.
- Basic profanity filtering.
- Search/filter by chapter, answered/unanswered and recent.
- Notify question author when someone replies.

### 5.14 Notifications

Approved channels: **in-app and email only**.

In-app:
- Bell icon.
- Unread count.
- Notification centre.
- Mark read/unread as appropriate.

Email event types:
- Payment confirmed/rejected.
- Exam reminder.
- Result published.
- Live class reminder.
- Forum reply.
- New batch announcement.

Students may choose optional email categories, except essential account and payment emails which should remain enabled.

Do not implement SMS notifications or SMS marketing in v1.

### 5.15 Teacher panel

- Teacher dashboard.
- Pending CQ evaluations.
- Upcoming exams and classes.
- Unanswered forum questions.
- Content statistics.
- Create chapter syllabus.
- Add lessons with validated YouTube unlisted URL.
- Upload notes, images and PDFs.
- MCQ/CQ question bank.
- CSV/Excel bulk question import (FRS requirement).
- Build three demo sets per chapter.
- Schedule weekly exams and live classes.
- Evaluate CQ scripts.
- Reply in forum.
- Draft/publish content workflow so unfinished content is hidden from students (SHOULD).

### 5.16 Moderator panel

Implement only the HTML prototype's current operational scope until permissions are approved:

- Batch operations.
- Student support/help desk.
- Payment verification queue visibility/checking if approved.

Do not invent additional powers. All changes must be permission-checked and audit-logged.

### 5.17 Super Admin panel

- Platform summary dashboard.
- Revenue and enrollment metrics.
- Active student and teacher counts.
- Pending payments.
- User and staff management.
- Course and batch management.
- Payment confirmation/rejection.
- Coupon management.
- Site CMS: banners, offers, reviews and pages.
- Finance and analytics.
- Exam oversight.
- Platform settings.
- Audit log.
- No refund management workflow in v1.

---

## 6. Business rules and calculations

The following are from the FRS and should be treated as proposed defaults where noted.

### 6.1 Enrollment

- Enrollment becomes active only after payment is confirmed by authorized Admin.
- Rejected payment does not grant course access.
- Duplicate TrxID must be blocked and flagged.
- Payment confirmation triggers enrollment activation and notification.
- Coupon usage is counted on confirmed orders.
- One coupon per order.
- Coupon discount cannot exceed course price.

### 6.2 Course and batch

- Standard course duration: three months.
- Batches have explicit start/end dates.
- Lesson and note access is indefinite after enrollment (approved override).
- Other post-batch feature access remains configurable/open.
- Admin can remove student from batch with reason; effect on indefinite lesson/note access after removal is **OPEN** and must be clarified. Do not silently equate batch removal with deletion of paid content entitlement.

### 6.3 Demo exams

- Attempt 1 = Set A.
- Attempt 2 = Set B.
- Attempt 3 = Set C.
- Fourth attempt = review only by default, unless Admin enables repeat attempts.
- Best attempt counts for leaderboard.

### 6.4 Weekly exams

- Student may start inside configured exam window.
- Allowed duration is the configured duration or remaining exam-window time, whichever is shorter (FRS rule).
- Server-side time is authoritative.
- One attempt per student.
- MCQ order/options are shuffled per student.
- MCQ scoring is server-side.

### 6.5 Results

- Do not publish until all required scripts are evaluated and approval is complete.
- Teacher/Admin override requires reason and audit log.
- Published result updates leaderboard.
- Proposed leaderboard update target: within five minutes of publication.

### 6.6 XP and streaks

The FRS proposes:
- Lesson completion: +20 XP.
- MCQ correct: +2 XP.
- Demo exam: +50 scaled by score.
- Weekly exam: +100 scaled by score.
- Accepted forum answer: +10 XP.
- A day counts toward streak when student completes at least one lesson or practice set.
- Streak resets after a missed day.

These are **PROPOSED** values; store as configurable rules, not scattered constants.

### 6.7 Leaderboard

FRS proposed:
- 60% weekly exam.
- 25% demo exam.
- 15% activity.

Weights, activity normalization, privacy behavior and tie-breaking must be covered by tests after the owner approves the formula.

---

## 7. UI/UX requirements

### 7.1 Overall design direction

- Use the supplied HTML prototype as the primary UI reference.
- Mobile-first, responsive layout.
- Modern, minimal, clear and student-friendly.
- Avoid unnecessary visual complexity and excessive decorative effects.
- Maintain clear hierarchy and readable typography.
- Keep important actions obvious.
- Provide consistent spacing, cards, buttons, tabs, forms and navigation.
- Use the established brand colors from the approved prototype/design reference.
- Do not redesign the product's visual identity without approval.

### 7.2 Student experience

- Common actions should be reachable with minimal navigation.
- Dashboard should prioritize continue learning, course progress, next exam and next live class.
- Lesson player should keep notes/practice easy to reach.
- Exam interface must prioritize readability, timer visibility and clear submission state.
- Payment instructions must be unambiguous and safe.
- Show pending/confirmed/rejected states clearly.

### 7.3 Responsive behavior

- Support small mobile screens first.
- Adapt dashboard cards and navigation to mobile.
- Tables should become mobile-friendly lists/cards or scroll safely.
- Forms and exam controls must remain usable on touch screens.
- Avoid relying on hover-only interactions.

### 7.4 Language and theme

- Full Bangla and English interface.
- Bangla/English toggle.
- Light/dark toggle.
- Persist preferences across visits.
- No untranslated strings in production screens.
- Bangla numerals support where required.
- Theme switching must preserve contrast and readable states.

### 7.5 Accessibility

The FRS references WCAG 2.1 AA. Treat this as a target:
- Keyboard-accessible controls.
- Visible focus.
- Semantic headings and labels.
- Sufficient contrast in both themes.
- Accessible form errors.
- Text alternatives for meaningful images.
- Do not communicate status by color alone.

---

## 8. Data model — conceptual starting point

This is a proposed domain model, not a final physical schema. The selected backend/database architecture may change implementation details.

### 8.1 Identity and access

- `User`
- `Role`
- `Permission`
- `UserRole` (if users can have multiple roles; otherwise role field/relationship)
- `StudentProfile`
- `StaffProfile`
- `Session`
- `NotificationPreference`

### 8.2 Academic structure

- `Course`
- `Batch`
- `CourseChapter`
- `Lesson`
- `Topic`
- `LessonResource`
- `Enrollment`
- `LearningProgress`
- `Bookmark`
- `PersonalNote`

### 8.3 Payments

- `PaymentOrder`
- `PaymentSubmission`
- `PaymentVerification`
- `Coupon`
- `CouponRedemption`
- `PaymentReceipt`

Do not create refund workflow tables in v1 unless needed for future-compatible design. Do not expose a Refund Management feature.

### 8.4 Questions and practice

- `Question`
- `QuestionOption`
- `QuestionTag`
- `PracticeAttempt`
- `PracticeAnswer`
- `ModelAnswer`

Questions should support MCQ and CQ structures, explanations, chapter/lesson associations, difficulty and board exam year tags.

### 8.5 Exams and evaluation

- `Exam`
- `ExamSection`
- `ExamQuestion`
- `ExamAttempt`
- `ExamAnswer`
- `CQScript`
- `EvaluationAssignment` (Teacher assignment in v1)
- `CQMark`
- `EvaluationDraft`
- `Result`
- `ResultApproval`

Use explicit state transitions and immutable/auditable submission records where appropriate.

### 8.6 Engagement and communication

- `LeaderboardSnapshot`
- `XPTransaction`
- `StudyStreak`
- `LiveClass`
- `LiveClassDoubt`
- `ForumThread`
- `ForumReply`
- `ForumReport`
- `Notification`
- `EmailDelivery`

### 8.7 Administration and governance

- `Announcement`
- `SitePage`
- `Banner`
- `Review`
- `ContactMessage`
- `AuditLog`
- `SystemSetting`
- `SchoolInstitution`
- `EducationBoard`

### 8.8 Data design principles

- Use stable primary keys.
- Add foreign keys and appropriate indexes.
- Store timestamps consistently.
- Keep money as decimal/integer minor units, never floating point.
- Store payment status separately from enrollment status.
- Preserve historical payment and exam records.
- Record actor, action, target, timestamp and reason for privileged changes.
- Use soft deletion or archival where history must be retained.
- Do not store passwords, payment PINs or OTP values in plain text.
- Minimize collection of student personal information.

---

## 9. Backend architecture evaluation

No stack is approved yet. Before implementation, produce a short architecture decision record (ADR).

### 9.1 Candidate A — Django + Django REST Framework

The HTML prototype recommends Django + DRF because of built-in authentication, admin tools, permissions, validation and structured APIs. PostgreSQL is proposed as the database.

Evaluate:
- Admin CRUD and content management speed.
- Authentication and permission model.
- API design and validation.
- Background job support.
- File upload handling.
- Exam timer and autosave implementation.
- Team familiarity and long-term maintenance.
- Deployment and monitoring.

### 9.2 Candidate B — Next.js + NestJS

The PDF specifies:
- Frontend: Next.js/React, Tailwind CSS, shadcn/ui, Recharts and i18n.
- Backend API: NestJS (Node.js/TypeScript), REST endpoints and background workers.
- Database: PostgreSQL.
- Cache/queues: Redis.
- File storage: MinIO (S3-compatible), private buckets and signed URLs.
- Reverse proxy: Nginx with SSL, compression and rate limits.
- Packaging: Docker Compose.
- Monitoring: uptime checks, Prometheus/Grafana or equivalent.
- Backups: nightly database dump and MinIO sync to a second location.

Evaluate:
- TypeScript consistency across frontend/backend.
- Admin panel development effort.
- Authentication/authorization.
- Background jobs and queues.
- File upload and private storage.
- Team experience.
- Deployment and maintenance burden.

### 9.3 FastAPI alternative

The HTML mentions FastAPI as a viable lighter API-first alternative. Evaluate only if the team has a concrete reason to prefer it over Django or NestJS. Do not add architectural complexity without benefit.

### 9.4 Architecture decision criteria

Score each candidate against:

1. Team experience.
2. Security and authorization maturity.
3. Admin-panel development effort.
4. Exam reliability and server-side timer design.
5. Autosave and concurrent submissions.
6. Large CQ file upload handling.
7. Background jobs and email delivery.
8. Search, analytics and leaderboard performance.
9. Internationalization.
10. Testing and maintainability.
11. Self-hosted deployment and backups.
12. Operating cost and expected support effort.

Document the winner and trade-offs before writing production backend code.

### 9.5 Common technical capabilities

Regardless of stack, the platform needs:
- PostgreSQL or an equivalent approved relational database.
- Background worker/queue for email, reminders, leaderboard recalculation and file processing.
- Private file storage for notes, student uploads and answer scripts.
- Secure session management.
- API rate limiting.
- Server-side validation.
- Structured logs and audit logs.
- Backups and restore tests.
- Development, staging and production environments.
- Automated tests and rollback-capable deployment.

### 9.6 Video integration

Use YouTube unlisted videos embedded in the lesson page with the privacy-enhanced player. Do not store video files on the platform server in v1. Do not display the raw video URL in the UI.

Unlisted videos are not DRM-protected. Treat link-sharing risk as a known limitation. Optional watermarking or protected hosting can be considered later.

---

## 10. Security, privacy and reliability

Production requirements:

- HTTPS everywhere.
- Passwords hashed with a modern password-hashing algorithm.
- Secure cookies and session expiry.
- Server-side role and resource authorization.
- CSRF protection where applicable.
- XSS and injection prevention.
- Rate limiting and abuse protection.
- Validate all user input on the server.
- Validate uploaded file type, size and ownership.
- Keep answer scripts in private storage.
- Use expiring/signed links for private files.
- Never expose storage credentials or permanent private file paths.
- Protect payment and account workflows against replay and duplicate submissions.
- Audit sensitive administrative actions.
- Do not log passwords, OTPs, payment PINs or secrets.
- Minimize personal data collection.
- Define retention and deletion policies.
- Back up database and files to a separate location.
- Test restoration, not only backup creation.
- Monitor uptime, errors, queue failures and storage.
- Keep dependencies patched.
- Separate local development, staging and production.
- Store secrets outside source control.

### 10.1 Reliability and performance

- Plan for up to 1,000 students in year one.
- Load-test weekly exam start windows.
- Test simultaneous answer-script uploads.
- Use client-side image compression where appropriate.
- Use chunked/resumable uploads where appropriate.
- Ensure exam timer is server-authoritative.
- Ensure autosave does not lose answers on refresh or reconnect.
- Ensure duplicate submissions cannot create duplicate attempts or marks.
- Cache leaderboard/read-heavy data only with clear invalidation rules.
- Avoid exposing stale or unpublished results.

### 10.2 FRS infrastructure starting point

The PDF gives a starting server suggestion of 4 vCPU, 8 GB RAM and 200 GB SSD, with a public static IP and 100 Mbps or better connection. This is a starting estimate, not a guarantee. Validate through load testing and actual file/video traffic estimates.

---

## 11. Third-party services and integrations

### v1

- YouTube unlisted video embedding.
- YouTube Live embedding for doubt classes.
- Email delivery through a configured SMTP provider.
- Google sign-in if selected in the authentication implementation.
- bKash/Nagad manual payment instructions and human verification; no automatic gateway.

### Not in v1

- SMS notification provider.
- Automatic bKash/Nagad gateway.
- Card payment gateway.
- DRM video provider.
- Native mobile push notification infrastructure.

### Open integration decision

Phone-based login may require OTP. The product owner must decide whether OTP uses SMS or whether phone login is deferred/handled through another approved verification method. Do not treat email notifications as a substitute for phone OTP without approval.

---

## 12. Delivery roadmap

Use staged delivery and quality-first development. Dates are not fixed in this plan.

### Phase 0 — Requirements and architecture sign-off

Deliverables:
- Confirm role permission matrix.
- Confirm post-batch access behavior.
- Confirm provisional result visibility.
- Confirm payment approval authority.
- Confirm phone login/OTP approach.
- Confirm leaderboard calculation.
- Compare backend candidates.
- Approve architecture decision record.
- Define database and API contracts.
- Define initial acceptance tests.

**Exit condition:** No unresolved business rule blocks the first implementation phase.

### Phase 1 — Secure foundation

Build:
- Project setup and environments.
- Database migrations.
- Authentication and account recovery.
- Role-based authorization.
- Student and staff profiles.
- Audit log foundation.
- Language and theme preference infrastructure.
- Base responsive layout and navigation.

Exit tests:
- All roles can log in and reach correct workspaces.
- Unauthorized API requests are rejected.
- Account recovery works.
- Preferences persist.
- Audit events are recorded for privileged changes.

### Phase 2 — Public site, courses and enrollment

Build:
- Public home and course catalog.
- Course detail and preview.
- Course/batch management.
- Enrollment request.
- Manual bKash/Nagad instructions.
- TrxID submission.
- Payment verification queue.
- Confirmation/rejection workflow.
- Coupon rules.
- Receipt (if included in v1).

Exit tests:
- Pending payment does not grant course access.
- Confirmed payment activates enrollment.
- Rejected payment does not grant access.
- Duplicate TrxID is blocked.
- Payment action records actor and reason.
- Student sees correct enrollment status.

### Phase 3 — Learning delivery

Build:
- Course/chapter/lesson/topic management.
- YouTube unlisted embedded player.
- Notes and PDF resources.
- Playback position and speed.
- 90% completion tracking.
- Chapter unlock rule.
- Progress dashboard.
- Bookmarks and personal notes if included.

Exit tests:
- Enrolled student can access lessons and notes.
- Non-enrolled student cannot access paid content.
- Playback progress persists.
- Lesson completion follows 90% rule.
- Lesson and note access does not expire after batch end.
- Raw YouTube URL is not exposed in the UI.

### Phase 4 — Practice and exams

Build:
- MCQ practice.
- CQ practice and model answers.
- Extra question bank.
- Demo exams with A/B/C rotation.
- Weekly exam scheduling.
- Server-side timer.
- Per-student MCQ shuffle.
- Autosave and reconnect recovery.
- CQ upload.
- Teacher evaluation queue and marking.
- Approval and final result publication.

Exit tests:
- Exam timing is server-authoritative.
- Student cannot submit more attempts than allowed.
- Duplicate submission is blocked.
- CQ files are private.
- Final result cannot publish before evaluation and approval.
- Mark overrides require authorization, reason and audit record.

### Phase 5 — Engagement and communication

Build:
- Score profile.
- Leaderboards.
- XP and streaks.
- Live class scheduler and embedded stream.
- Advance doubt submission/upvotes if included.
- Forum and moderation.
- In-app notifications.
- Email notifications and preferences.

Exit tests:
- Nickname privacy is respected.
- Leaderboard updates after approved result publication.
- Forum reports reach moderation.
- Email events are delivered or failures are visible.
- No SMS notification is sent.

### Phase 6 — Admin, analytics and production readiness

Build/complete:
- Super Admin dashboard.
- Staff and user management.
- CMS.
- Finance and analytics.
- Settings.
- Audit log.
- Backups and monitoring.
- CI/CD and rollback.
- Security and performance testing.
- Content migration/seed tools.
- Beta batch.

Exit tests:
- Admin can operate core platform without developer intervention.
- Backups restore successfully.
- Exam load tests meet agreed targets.
- Mobile and bilingual QA passes.
- Security review completed.
- Beta feedback resolved before general launch.

---

## 13. Acceptance criteria

The following are minimum examples. Add test cases for every requirement ID.

### 13.1 Enrollment

Given a student submits a payment TrxID:
- The order is `PENDING`.
- No course access is granted yet.
- When an authorized Admin confirms it, enrollment becomes active.
- Student sees the course on the dashboard.
- In-app and email notifications are created.
- Reusing a TrxID is rejected with a clear error.

### 13.2 Course access

Given a confirmed enrollment:
- Student can access assigned lessons and notes.
- Student's playback position is remembered.
- At 90% watched, lesson completion is recorded.
- After batch end, lessons and notes remain accessible indefinitely.
- Access to exams, forum and leaderboard follows the separately approved policy.

### 13.3 Exam

Given a student starts an exam:
- Server records the start time.
- Server controls the deadline.
- Refreshing or closing the browser does not reset the timer.
- Saved answers are restored after reconnect.
- Duplicate submission is rejected or safely treated idempotently.

### 13.4 CQ evaluation and results

Given a student submits CQ scripts:
- Submission is stored privately.
- Evaluation enters the Teacher queue.
- Teacher can inspect scripts and assign marks per question part.
- Teacher can save a draft.
- Evaluation completion changes the result to awaiting approval.
- Final result remains hidden until approval.
- Approval publishes the result and records who approved it.

### 13.5 Permissions

- Student cannot access Teacher, Moderator or Super Admin APIs.
- Teacher can manage only assigned courses.
- Moderator can perform only explicitly assigned operations.
- Super Admin can access platform-wide administration.
- All privileged actions are checked server-side and audited.

### 13.6 Language and theme

- User can switch between Bangla and English.
- All visible interface strings update.
- User can switch between light and dark themes.
- Preferences persist after reload and next login.

### 13.7 Production safety

- No production flow uses hard-coded sample student/payment data.
- No real payment is accepted through a simulated browser success state.
- Private files cannot be accessed by guessing a URL.
- Backup restoration has been tested.
- No unresolved critical security issue remains at launch.

---

## 14. Open decisions register

Do not silently decide these items.

| ID | Decision needed | Current state | Suggested handling |
|---|---|---|---|
| OPEN-01 | Exact permission matrix for Student/Teacher/Moderator/Super Admin | OPEN | Create and approve matrix before backend authorization is finalized |
| OPEN-02 | Can Moderator approve payments or only check/prepare them? | OPEN | Default approval to Super Admin until authorized otherwise |
| OPEN-03 | Post-batch access for practice, demo exams, weekly exams, forum and leaderboard | OPEN | Make configurable; preserve indefinite lessons/notes |
| OPEN-04 | Does removing a student from a batch revoke their paid lesson/note entitlement? | OPEN | Require explicit policy; do not infer |
| OPEN-05 | Show provisional MCQ score before final result approval? | OPEN | Default hidden until final publication |
| OPEN-06 | Confirm 72-hour result turnaround target | PROPOSED in FRS | Obtain owner approval |
| OPEN-07 | Backend framework choice | OPEN | Compare Django/DRF, NestJS and optionally FastAPI |
| OPEN-08 | Phone sign-in and OTP delivery method | OPEN | Do not implement SMS OTP without approval |
| OPEN-09 | Leaderboard 60/25/15 weighting | PROPOSED in FRS | Confirm formula and activity normalization |
| OPEN-10 | XP values and streak rules | PROPOSED in FRS | Make configurable; approve before launch |
| OPEN-11 | Whether anonymous CQ marking is needed without Examiner role | OPEN | Start with Teacher evaluation; revisit if independent marking is needed |
| OPEN-12 | Exact refund policy wording | Client input needed | Keep static page; owner/legal reviewer supplies final copy |
| OPEN-13 | School/college master list and EIIN data source | Client input needed | Confirm supplied list or permission to compile |
| OPEN-14 | Branding assets, course price, batch dates, seat limits and syllabus | Client input needed | Obtain before beta content setup |

---

## 15. Explicit v1 exclusions

Do not build these as v1 features unless the product owner changes scope:

- Refund request submission/approval/payout workflow.
- Automatic bKash/Nagad gateway or card payment.
- SMS notifications or SMS marketing.
- DRM video hosting.
- Native Android/iOS applications.
- Separate Examiner role and anonymous examiner queue.
- Multi-teacher marketplace/revenue sharing.
- Certificates.
- Any feature whose business rule is marked OPEN without an approved decision.

A static Refund Policy page is included even though refund management is excluded.

---

## 16. Prototype migration notes

The HTML prototype contains sample screens, sample records and simulated interactions. It is a UI reference only.

Before production:
- Replace hard-coded sample users, scores, prices, revenue, rankings and exam data with database-backed data.
- Replace toast-only actions with real API calls and proper loading/error/success states.
- Replace simulated payment completion with TrxID submission and manual approval.
- Remove the Refund Management workspace from v1.
- Keep a static Refund Policy page with approved text.
- Remove SMS notification options from v1 notification settings.
- Update course-access messaging so lessons and notes are available indefinitely.
- Update result UI to distinguish pending evaluation, awaiting approval and published.
- Keep four HTML roles; refine permissions from the approved matrix.
- Replace the single backend recommendation with an architecture evaluation step.
- Implement real Bangla/English translations and persistent light/dark mode.
- Ensure every protected route and action is backed by server-side authorization.

Never interpret a visible prototype screen as proof that the feature is implemented, secure or connected to a backend.

---

## 17. First tasks for an AI development agent

When starting work in a repository, follow this order:

1. Inspect the repository structure, existing HTML/CSS/JS and current backend (if any).
2. Report what already exists and what is only a mock/prototype.
3. Identify the framework, dependencies, build commands and test commands.
4. Do not rewrite the UI before comparing it with the supplied HTML reference.
5. Create an implementation gap list against this plan.
6. Create the backend architecture comparison and ADR; do not choose a stack without approval.
7. Draft the permission matrix and highlight OPEN-01/02.
8. Draft the domain model and API contract.
9. Propose a small Phase 1 implementation plan with files to create/change.
10. Wait for approval before making broad architectural changes.

For every implementation task:
- State which requirement IDs it addresses.
- List files changed.
- Explain important design decisions.
- Add/update automated tests.
- Report any unresolved assumption.
- Do not claim a feature is complete unless it is implemented and tested.

---

## 18. Source references

This plan consolidates the product owner's decisions with the following uploaded source documents:

1. **`DOC-20261117-WA0024.pdf`** — Functional Requirements Specification v1.0, dated 17 November 2026. It provides product goals, scope, roles, sitemap, module requirements, business rules, UI/UX, data model, non-functional requirements, architecture, integrations, delivery plan, risks and acceptance criteria.
2. **`hsc_ict_student_app_enhanced(1).html`** — interactive front-end prototype. It provides the current UI/interaction reference and a proposed implementation roadmap. The prototype itself states that its data is not securely stored and its buttons are not connected to real services.

Where the sources conflicted, the explicit product-owner decisions in Section 2 take precedence. Unresolved matters are listed in Section 14 rather than guessed.
