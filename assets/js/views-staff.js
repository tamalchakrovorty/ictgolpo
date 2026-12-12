/* ============================================================
 * views-staff.js — Teacher (§4.3), Moderator (§4.4), Super Admin (§4.5/§5.17)
 * ============================================================ */
(function () {
  const V = App.Views, t = k => window.t(k), ic = App.icon, num = window.n_;
  const me = () => App.state.user || DB.users[2];

  /* ============================ TEACHER ============================ */
  V.teacher = function () {
    return App.pageHead(t("d.hello") + ", " + me().name.split(" ")[0], t("t.dashboard")) +
      '<div class="stat-grid">' +
      App.stat("Assigned students", num(248), "↑ 12 this week", "up") +
      App.stat("Active courses", num(2), "HSC ICT") +
      App.stat("Pending doubts", num(18), "Needs attention") +
      App.stat("Upcoming classes", num(3), "Next: Thu 8:30 PM") +
      '</div>' +
      '<div class="section-head"><h2>Teaching tools</h2></div>' +
      '<div class="grid grid-3">' +
      tool("layers", "My classes & batches", "View roster, schedules and attendance", "assigned-courses") +
      tool("video", "Lessons & materials", "Manage videos, notes and chapter resources", "content-manager") +
      tool("message", "Student questions", "18 unanswered · 4 flagged", "forum-inbox") +
      tool("edit", "Assessments & results", "Create tests and review submissions", "exam-manager") +
      tool("users", "Student performance", "Progress, weak topics and attendance", "student-progress") +
      tool("clipboard", "Question bank", "MCQ and CQ, CSV import, board tags", "question-bank") +
      '</div>' +
      '<div class="grid grid-2 mt"><div class="card p"><div class="between"><h3>CQ submissions awaiting evaluation</h3><span class="badge red">' + num(23) + '</span></div>' +
      '<p class="small mt">Scripts are stored privately and assigned to you.</p><button class="btn btn-primary" onclick="App.go(\'evaluation\')">' + t("t.eval") + ' ' + ic("arrowRight") + '</button></div>' +
      '<div class="card p"><h3>Recent assessments</h3>' + [["Week 03 · Communication Systems", "214 submissions · avg 76%"], ["Number System · Practice Set 04", "189 attempts · avg 81%"]].map(x => '<div class="li mt-s"><span class="tile sm">' + ic("file") + '</span><div class="grow"><div class="li-t">' + x[0] + '</div><div class="li-s">' + x[1] + '</div></div></div>').join("") + '</div></div>';
    function tool(i, ttl, d, route) { return '<div class="card p hover clickable" onclick="App.go(\'' + route + '\')"><span class="tile">' + ic(i) + '</span><h3 class="mt">' + ttl + '</h3><p class="small">' + d + '</p></div>'; }
  };

  V["assigned-courses"] = function () {
    const c = App.course("c1");
    return App.pageHead(t("t.courses"), "Manage your assigned courses and batches") +
      '<div class="grid grid-2">' + DB.batches.filter(b => b.courseId === "c1").map(b => '<div class="card p"><div class="between"><b>' + b.name + '</b>' + App.badgeFor(b.status) + '</div>' +
        '<p class="small mt-s">' + num(b.enrolled) + ' students · ' + b.start + ' → ' + b.end + '</p>' +
        '<div class="progress thin mt-s"><i style="width:' + Math.round(b.enrolled / b.seats * 100) + '%"></i></div>' +
        '<div class="row mt-s"><button class="btn btn-outline btn-sm" onclick="App.toast(\'Roster opened\')">Student roster</button><button class="btn btn-soft btn-sm" onclick="App.go(\'student-progress\')">Progress</button></div></div>').join("") + '</div>' +
      '<div class="section-head"><h2>' + c.title + '</h2><button class="btn btn-primary btn-sm" onclick="App.go(\'content-manager\')">' + ic("plus") + 'Add lesson</button></div>' +
      '<div class="table-wrap"><table class="data"><thead><tr><th>Chapter</th><th>Lessons</th><th>Status</th><th></th></tr></thead><tbody>' +
      App.chaptersOf("c1").map(ch => '<tr><td>' + num(ch.n) + '. ' + ch.title + '</td><td>' + num(ch.lessons) + '</td><td>' + App.badgeFor(ch.status) + '</td><td><button class="btn btn-outline btn-sm" onclick="App.go(\'content-manager\')">Manage</button></td></tr>').join("") +
      '</tbody></table></div>';
  };

  V["content-manager"] = function () {
    return App.pageHead(t("t.content"), "Add or update lesson videos, notes and files") +
      '<div class="grid" style="grid-template-columns:1.2fr 1fr;align-items:start">' +
      '<div class="card p pad-l"><h3>New / edit lesson</h3>' +
      '<div class="field mt"><label class="label">Chapter</label><select class="select">' + App.chaptersOf("c1").map(c => '<option>' + c.title + '</option>').join("") + '</select></div>' +
      '<div class="field"><label class="label">Lesson title</label><input class="input" placeholder="e.g. Binary to decimal conversion"></div>' +
      '<div class="field"><label class="label">Unlisted YouTube URL</label><input class="input" placeholder="https://youtu.be/…"><div class="tiny muted mt-s">' + ic("info") + ' Stored server-side; the raw URL is never shown to students.</div></div>' +
      '<div class="field"><label class="label">Notes / PDF</label><div class="upload">' + ic("upload") + '<div class="small mt-s">Drag a PDF or click to upload (private storage)</div></div></div>' +
      '<div class="row"><button class="btn btn-outline" onclick="App.toast(\'Saved as draft\')">Save draft</button><button class="btn btn-primary" onclick="App.toast(\'Lesson published to the assigned batch\')">Publish lesson</button></div></div>' +
      '<div class="card p"><div class="between"><h3>Published lessons</h3><span class="badge green">' + num(12) + ' live</span></div>' +
      '<div class="list mt-s">' + DB.lessons.map(l => '<div class="li">' + App.tile("play", "sm") + '<div class="grow"><div class="li-t" style="font-size:12.5px">' + l.title + '</div><div class="li-s">' + App.badgeFor(l.status) + ' · ' + num(l.minutes) + ' min</div></div>' +
        '<button class="btn btn-outline btn-sm" onclick="App.toast(\'Lesson editor opened\')">' + t("a.edit") + '</button></div>').join("") + '</div></div></div>';
  };

  V["notes-manager"] = function () {
    return App.pageHead(t("t.notes"), "Rich topic notes, formulas and downloadable PDFs") +
      '<div class="grid grid-2"><div class="card p pad-l"><h3>Add resource</h3>' +
      '<div class="field mt"><label class="label">Title</label><input class="input" placeholder="Topic notes title"></div>' +
      '<div class="field"><label class="label">Type</label><select class="select"><option>PDF notes</option><option>Image</option><option>Formula sheet</option></select></div>' +
      '<div class="upload">' + ic("upload") + '<div class="small mt-s">Upload to private storage</div></div>' +
      '<button class="btn btn-primary mt" onclick="App.toast(\'Resource saved\')">Save resource</button></div>' +
      '<div class="card p"><h3>Resource library</h3><div class="list mt-s">' +
      ["Binary basics.pdf", "Logic gates sheet.pdf", "Exam formula list.pdf"].map(x => '<div class="li">' + App.tile("file", "sm") + '<div class="grow"><div class="li-t" style="font-size:12.5px">' + x + '</div><div class="li-s">2.1 MB · private</div></div><button class="btn btn-outline btn-sm" onclick="App.toast(\'Signed link copied\')">Link</button></div>').join("") + '</div></div></div>';
  };

  V["question-bank"] = function () {
    return App.pageHead(t("t.qbank"), "MCQ and CQ questions with tags",
      '<button class="btn btn-outline btn-sm" onclick="App.toast(\'CSV import wizard opened\')">' + ic("upload") + 'Import CSV</button>' +
      '<button class="btn btn-primary btn-sm" onclick="App.staff.addQuestion()">' + ic("plus") + 'New question</button>') +
      '<div class="row wrap mb"><span class="chip on">All</span><span class="chip">MCQ</span><span class="chip">CQ</span><span class="chip">Chapter 3</span><span class="chip">Board 2019–22</span></div>' +
      '<div class="table-wrap"><table class="data"><thead><tr><th>Question</th><th>Type</th><th>Chapter</th><th>Difficulty</th><th>Board</th></tr></thead><tbody>' +
      DB.questions.map(q => '<tr><td>' + q.text + '</td><td><span class="badge blue">' + q.type + '</span></td><td>' + (App.chapter(q.chapterId) || {}).title + '</td>' +
        '<td><span class="badge ' + (q.difficulty === "easy" ? "green" : q.difficulty === "medium" ? "amber" : "red") + '">' + q.difficulty + '</span></td><td>' + num(q.board) + '</td></tr>').join("") +
      '</tbody></table></div>';
  };

  V["demo-builder"] = function () {
    return App.pageHead(t("t.demo"), "Three demo sets per chapter (A/B/C rotation)") +
      '<div class="grid grid-3">' + ["A", "B", "C"].map(s => '<div class="card p"><div class="between"><b>Set ' + s + '</b><span class="badge blue">' + num(20) + ' questions</span></div>' +
        '<p class="small mt-s">Used on attempt ' + (s === "A" ? "1" : s === "B" ? "2" : "3") + '.</p><div class="progress thin mt-s"><i style="width:' + (s === "A" ? 100 : s === "B" ? 60 : 20) + '%"></i></div>' +
        '<button class="btn btn-outline btn-sm mt-s" onclick="App.toast(\'Set ' + s + ' editor opened\')">' + t("a.edit") + '</button></div>').join("") + '</div>' +
      '<div class="notice mt">' + ic("info") + ' Best of three attempts counts toward the leaderboard.</div>';
  };

  V["exam-manager"] = function () {
    return App.pageHead(t("t.exams"), "Schedule and publish weekly exams",
      '<button class="btn btn-primary btn-sm" onclick="App.staff.newExam()">' + ic("plus") + 'New exam</button>') +
      '<div class="table-wrap"><table class="data"><thead><tr><th>Exam</th><th>Chapters</th><th>Marks</th><th>Window</th><th>Status</th></tr></thead><tbody>' +
      DB.exams.filter(e => e.kind === "weekly").map(e => '<tr><td>' + e.title + '</td><td>' + num(e.mcq) + ' MCQ · ' + num(e.cq) + ' CQ</td><td>' + num(e.marks) + '</td>' +
        '<td>' + e.windowFrom.replace("T", " ") + '</td><td>' + App.badgeFor(e.status) + '</td></tr>').join("") + '</tbody></table></div>' +
      '<div class="notice mt">' + ic("alert") + ' Publishing an exam and its marks must be audit-logged (spec §5.9).</div>';
  };

  V["student-progress"] = function () {
    return App.pageHead(t("t.progress"), "Marks, progress and topics needing attention") +
      '<div class="stat-grid">' + App.stat("Average score", "78.4%") + App.stat("Exam participation", "86%") + App.stat("At-risk students", num(14), "Needs attention", "down") + App.stat("Questions resolved", "92%", "", "up") + '</div>' +
      '<div class="section-head"><h2>Students needing attention</h2></div>' +
      '<div class="table-wrap"><table class="data"><thead><tr><th>Student</th><th>Average</th><th>Weak topic</th><th>Attendance</th><th></th></tr></thead><tbody>' +
      [["Arif Rahman", "42%", "Number System", "68%"], ["Nusrat Jahan", "48%", "Conversions", "74%"], ["Mehedi Hasan", "88%", "—", "95%"]].map(r => '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td>' +
        '<td><button class="btn btn-outline btn-sm" onclick="App.toast(\'Student profile opened\')">View</button></td></tr>').join("") + '</tbody></table></div>';
  };

  V["live-scheduler"] = function () {
    return App.pageHead(t("t.live"), "Schedule weekly doubt classes and add recordings",
      '<button class="btn btn-primary btn-sm" onclick="App.staff.newLive()">' + ic("plus") + 'Schedule class</button>') +
      '<div class="list">' + DB.liveClasses.map(l => '<div class="li"><span class="tile ' + (l.status === "upcoming" ? "purple" : "slate") + '">' + ic("video") + '</span>' +
        '<div class="grow"><div class="li-t">' + l.title + '</div><div class="li-s">' + l.date.replace("T", " · ") + ' · ' + l.instructor + '</div></div>' + App.badgeFor(l.status) + '</div>').join("") + '</div>';
  };

  V["forum-inbox"] = function () {
    return App.pageHead(t("t.forum"), "Reply to students and mark official answers") +
      '<div class="list">' + DB.threads.map(th => '<div class="li clickable" onclick="App.go(\'qa-thread/' + th.id + '\')"><span class="tile ' + (th.status === "waiting" ? "amber" : "") + '">' + ic("message") + '</span>' +
        '<div class="grow"><div class="li-t">' + th.title + '</div><div class="li-s">' + th.author + ' · ' + App.forumAgo(th.createdAt, th.time) + '</div></div>' +
        '<span class="badge ' + (th.status === "answered" ? "green" : "amber") + '">' + th.status + '</span></div>').join("") + '</div>';
  };

  /* ============================ MODERATOR ============================ */
  V.moderator = function () {
    return App.pageHead(t("m.dashboard"), "Course operations") +
      '<div class="stat-grid">' + App.stat("Active batches", num(6)) + App.stat("Pending enrollments", num(12), "Review needed", "") + App.stat("Support tickets", num(9)) + App.stat("Content reviews", num(5)) + '</div>' +
      '<div class="section-head"><h2>Operations</h2></div>' +
      '<div class="grid grid-3">' +
      mop("layers", t("m.batches"), "Schedules, capacity and access dates", "batch-management") +
      mop("card", "Enrollment & payments", "Review transactions and activate access", "payment-queue") +
      mop("help", t("m.support"), "Tickets, reports and course quality", "help-desk") + '</div>' +
      '<div class="notice warn mt">' + ic("alert") + ' ' + t("m.dashboard") + ': permissions are OPEN (spec §3.3 / OPEN-02). Payment approval defaults to Super Admin.</div>';
    function mop(i, ttl, d, route) { return '<div class="card p hover clickable" onclick="App.go(\'' + route + '\')"><span class="tile amber">' + ic(i) + '</span><h3 class="mt">' + ttl + '</h3><p class="small">' + d + '</p></div>'; }
  };
  V["batch-management"] = function () {
    return App.pageHead(t("m.batches"), "Manage batch dates and seats") +
      '<div class="grid grid-2">' + DB.batches.map(b => '<div class="card p"><div class="between"><b>' + b.name + '</b>' + App.badgeFor(b.status) + '</div>' +
        '<div class="between small mt-s"><span class="muted">Enrolled / capacity</span><b>' + num(b.enrolled) + ' / ' + num(b.seats) + '</b></div>' +
        '<div class="progress thin mt-s"><i style="width:' + Math.round(b.enrolled / b.seats * 100) + '%"></i></div>' +
        '<div class="between small mt-s"><span class="muted">Access period</span><b>' + b.start + ' → ' + b.end + '</b></div>' +
        '<button class="btn btn-outline btn-block btn-sm mt" onclick="App.toast(\'Batch settings opened\')">' + t("a.edit") + '</button></div>').join("") + '</div>' +
      '<div class="notice mt">' + ic("info") + ' After payment approval, assign the student to an available batch. Course access follows the batch period; lessons/notes access is indefinite (spec §2.2).</div>';
  };
  V["help-desk"] = function () {
    return App.pageHead(t("m.support"), "Reply to students and review reported content") +
      '<div class="grid grid-2" style="align-items:start"><div class="card p"><div class="between"><h3>Support tickets</h3><span class="badge red">' + num(9) + ' open</span></div>' +
      '<div class="list mt-s">' + [["Payment deducted, access pending", "#SUP-204 · 35 min"], ["Video lesson not loading", "#SUP-201 · 2h"]].map(x => '<div class="li">' + App.tile("help", "sm", "amber") + '<div class="grow"><div class="li-t" style="font-size:12.5px">' + x[0] + '</div><div class="li-s">' + x[1] + '</div></div><button class="btn btn-outline btn-sm" onclick="App.toast(\'Ticket resolved\')">Resolve</button></div>').join("") + '</div></div>' +
      '<div class="card p"><h3>Content reports</h3><div class="list mt-s">' +
      [["Reported Q&A reply", "Potentially inaccurate · Chapter 04"], ["Broken PDF resource", "Chapter 02 · Communication"]].map(x => '<div class="li">' + App.tile("flag", "sm", "red") + '<div class="grow"><div class="li-t" style="font-size:12.5px">' + x[0] + '</div><div class="li-s">' + x[1] + '</div></div><button class="btn btn-outline btn-sm" onclick="App.toast(\'Report reviewed\')">Review</button></div>').join("") + '</div></div></div>';
  };

  /* ============================ SUPER ADMIN ============================ */
  V.admin = function () {
    return App.pageHead(t("a.dashboard"), "Platform control centre") +
      '<div class="stat-grid">' +
      App.stat("Total users", num(3842), "↑ 8.2%", "up") + App.stat("Active students", num(3410)) +
      App.stat("Gross revenue", "৳8.4L", "This term", "up") + App.stat("Pending payments", num(DB.payments.filter(p => p.status === "PENDING").length), "Needs review", "") +
      App.stat("Active batches", num(6)) + App.stat("Course completion", "72%") + App.stat("Exam participation", "86%") + App.stat("Open issues", num(21), "", "down") +
      '</div>' +
      '<div class="section-head"><h2>Administration</h2></div>' +
      '<div class="grid grid-3">' +
      ad("users", t("a.users"), "Suspend, reactivate or remove accounts", "user-management") +
      ad("shield", t("a.staff"), "Invite staff and assign roles", "staff-management") +
      ad("book", t("a.courses"), "Pricing, structure and access rules", "course-management") +
      ad("card", t("a.payments"), "Revenue and reconciliation", "admin-payments") +
      ad("tag", t("a.coupons"), "Percentage / fixed discounts", "coupons") +
      ad("grid", t("a.cms"), "Banners, offers and public pages", "cms") +
      ad("chart", t("a.reports"), "Analytics and system settings", "reports") +
      ad("file", t("a.exams"), "Oversee exams and approve results", "exam-oversight") +
      ad("eye2", t("a.audit"), "Privileged action history", "audit-log") + '</div>';
    function ad(i, ttl, d, route) { return '<div class="card p hover clickable" onclick="App.go(\'' + route + '\')"><span class="tile purple">' + ic(i) + '</span><h3 class="mt">' + ttl + '</h3><p class="small">' + d + '</p></div>'; }
  };
  V["user-management"] = function () {
    return App.pageHead(t("a.users"), "All platform users",
      '<button class="btn btn-outline btn-sm" onclick="App.toast(\'CSV export prepared\')">' + ic("download") + t("a.export") + '</button>' +
      '<button class="btn btn-primary btn-sm" onclick="App.staff.invite()">' + ic("plus") + 'Invite</button>') +
      '<div class="row wrap mb"><span class="chip on">All</span><span class="chip">Students</span><span class="chip">Teachers</span><span class="chip">Moderators</span><span class="chip">Suspended</span></div>' +
      '<div class="table-wrap"><table class="data"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th></th></tr></thead><tbody>' +
      DB.users.map(u => '<tr><td><b>' + u.name + '</b></td><td>' + u.email + '</td><td><span class="badge ' + roleTone(u.role) + '">' + u.role.replace("_", " ") + '</span></td>' +
        '<td>' + (u.active ? '<span class="badge green">Active</span>' : '<span class="badge red">Suspended</span>') + '</td><td>' + num(u.createdAt) + '</td>' +
        '<td><button class="btn btn-outline btn-sm" onclick="App.staff.toggleUser(\'' + u.id + '\')">' + (u.active ? 'Suspend' : 'Reactivate') + '</button></td></tr>').join("") +
      '</tbody></table></div>' +
      '<div class="notice mt">' + ic("shield") + ' Suspend/reactivate/remove actions are recorded in the audit log (spec AUTH-08).</div>';
  };
  V["staff-management"] = function () {
    return App.pageHead(t("a.staff"), "Invite staff and control permissions") +
      '<div class="grid grid-2" style="align-items:start"><div class="card p pad-l"><h3>Invite staff member</h3>' +
      '<div class="field mt"><label class="label">Full name</label><input class="input" id="st-name"></div>' +
      '<div class="field"><label class="label">Email</label><input class="input" id="st-email"></div>' +
      '<div class="field"><label class="label">Role</label><select class="select" id="st-role"><option>TEACHER</option><option>MODERATOR</option><option>SUPER_ADMIN</option></select></div>' +
      '<button class="btn btn-primary" onclick="App.staff.inviteStaff()">Send invitation</button></div>' +
      '<div class="card p"><h3>Staff accounts</h3><div class="list mt-s">' + DB.users.filter(u => u.role !== "STUDENT").map(u => '<div class="li"><span class="avatar blue" style="width:32px;height:32px;font-size:12px">' + u.name[0] + '</span>' +
        '<div class="grow"><div class="li-t" style="font-size:12.5px">' + u.name + '</div><div class="li-s">' + u.email + ' · ' + u.role.replace("_", " ") + '</div></div>' + App.badgeFor("active") + '</div>').join("") + '</div></div></div>';
  };
  V["course-management"] = function () {
    return App.pageHead(t("a.courses"), "Course, batch and pricing configuration") +
      '<div class="grid grid-2" style="align-items:start"><div class="card p pad-l"><h3>HSC ICT — Complete Course</h3>' +
      '<div class="field mt"><label class="label">Course title</label><input class="input" value="HSC ICT — Complete Course"></div>' +
      '<div class="grid grid-2"><div class="field"><label class="label">Price (৳)</label><input class="input" value="1490"></div>' +
      '<div class="field"><label class="label">Access duration</label><input class="input" value="3 months"></div></div>' +
      '<div class="field"><label class="label">Enrollment status</label><select class="select"><option>Open</option><option>Closed</option><option>Coming soon</option></select></div>' +
      '<button class="btn btn-primary" onclick="App.toast(\'Course configuration saved\')">Save configuration</button></div>' +
      '<div class="card p"><h3>Batches</h3><div class="list mt-s">' + DB.batches.map(b => '<div class="li"><span class="tile sm">' + ic("layers") + '</span><div class="grow"><div class="li-t" style="font-size:12.5px">' + b.name + '</div><div class="li-s">' + num(b.enrolled) + '/' + num(b.seats) + ' · ৳' + num(b.price) + '</div></div>' + App.badgeFor(b.status) + '</div>').join("") + '</div></div></div>';
  };
  V.enrollments = function () {
    return App.pageHead(t("a.enroll"), "All enrollment records") +
      '<div class="table-wrap"><table class="data"><thead><tr><th>Student</th><th>Course</th><th>Batch</th><th>Status</th><th>Enrolled</th></tr></thead><tbody>' +
      [["Rahim Uddin", "HSC ICT — Complete", "Morning", "active", "2026-11-16"], ["Sadia Islam", "HSC ICT — Complete", "Morning", "pending", "2026-11-22"]].map(r => '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + App.badgeFor(r[3]) + '</td><td>' + num(r[4]) + '</td></tr>').join("") + '</tbody></table></div>';
  };
  V.coupons = function () {
    return App.pageHead(t("a.coupons"), "Promo codes and discounts",
      '<button class="btn btn-primary btn-sm" onclick="App.toast(\'New coupon form opened\')">' + ic("plus") + 'New coupon</button>') +
      '<div class="table-wrap"><table class="data"><thead><tr><th>Code</th><th>Type</th><th>Value</th><th>Used</th><th>Expiry</th><th>Status</th></tr></thead><tbody>' +
      DB.coupons.map(c => '<tr><td><b>' + c.code + '</b></td><td>' + c.type + '</td><td>' + (c.type === "fixed" ? "৳" + num(c.value) : num(c.value) + "%") + '</td>' +
        '<td>' + num(c.used) + ' / ' + num(c.limit) + '</td><td>' + num(c.expiry) + '</td><td>' + (c.active ? '<span class="badge green">Active</span>' : '<span class="badge gray">Off</span>') + '</td></tr>').join("") + '</tbody></table></div>';
  };
  V.cms = function () {
    return App.pageHead(t("a.cms"), "Banners, offers, reviews and public pages",
      '<button class="btn btn-primary btn-sm" onclick="App.toast(\'New banner\')">' + ic("plus") + 'New banner</button>') +
      '<div class="section-head"><h2>Home banners</h2></div><div class="grid grid-2">' +
      DB.banners.map(b => '<div class="card p"><div class="between"><b>' + b.title + '</b>' + (b.active ? '<span class="badge green">Live</span>' : '<span class="badge gray">Off</span>') + '</div><p class="small mt-s">' + b.subtitle + '</p><button class="btn btn-outline btn-sm" onclick="App.toast(\'Banner editor\')">' + t("a.edit") + '</button></div>').join("") + '</div>' +
      '<div class="section-head"><h2>Student reviews</h2><span class="badge amber">1 pending approval</span></div><div class="list">' +
      DB.reviews.map(r => '<div class="li"><span class="tile amber">' + ic("star") + '</span><div class="grow"><div class="li-t">' + r.student + ' · ' + "★".repeat(r.rating) + '</div><div class="li-s">' + r.text + '</div></div>' +
        (r.approved ? '<span class="badge green">Approved</span>' : '<button class="btn btn-primary btn-sm" onclick="App.staff.approveReview(\'' + r.id + '\')">' + t("a.approve") + '</button>') + '</div>').join("") + '</div>';
  };
  V.reports = function () {
    const trend = [40, 55, 48, 70, 62, 78];
    return App.pageHead(t("a.reports"), "Platform analytics and system settings") +
      '<div class="stat-grid">' + App.stat("Course completion", "72%") + App.stat("Weekly active", num(2906)) + App.stat("Video watch time", "18.4K h") + App.stat("Exam completion", "86%") + '</div>' +
      '<div class="card p mt"><h3>Revenue trend</h3><div class="bar-chart mt">' + trend.map((v, i) => '<div class="b"><small>' + num(v) + 'K</small><i style="height:' + v + '%"></i><small>' + ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][i] + '</small></div>').join("") + '</div></div>' +
      '<div class="section-head"><h2>System controls</h2></div>' +
      '<div class="list">' + [["Maintenance mode", "Temporarily pause student access"], ["Notification settings", "Email and in-app templates"], ["Security & access policy", "Sessions, password policy, permissions"]].map(x => '<div class="li">' + App.tile("settings", "sm") + '<div class="grow"><div class="li-t">' + x[0] + '</div><div class="li-s">' + x[1] + '</div></div><button class="btn btn-outline btn-sm" onclick="App.toast(\'Opened\')">Manage</button></div>').join("") + '</div>';
  };
  V["platform-settings"] = function () {
    const s = DB.settings;
    return App.pageHead(t("a.settings"), "Configure the platform") +
      '<div class="grid grid-2" style="align-items:start"><div class="card p pad-l"><h3>Site details</h3>' +
      '<div class="field mt"><label class="label">Site name</label><input class="input" value="' + s.siteName + '"></div>' +
      '<div class="field"><label class="label">Support email</label><input class="input" value="' + s.supportEmail + '"></div>' +
      '<div class="field"><label class="label">Support hours</label><input class="input" value="' + s.supportHours + '"></div>' +
      '<button class="btn btn-primary" onclick="App.toast(\'Settings saved\')">' + t("a.save") + '</button></div>' +
      '<div class="card p pad-l"><h3>Feature flags & open decisions</h3>' +
      flag("Indefinite lessons & notes access", s.features.contentAccessIndefinite, "APPROVED §2.2") +
      flag("Post-batch practice / exams", s.features.postBatchPractice, "OPEN-03") +
      flag("Show provisional MCQ score", s.features.showProvisionalMcq, "OPEN-05") +
      '<div class="divider"></div><h3>Gamification</h3><div class="row wrap mt-s">' +
      Object.entries(s.xp).map(([k, v]) => '<span class="pill">' + k + ' +' + num(v) + ' XP</span>').join("") + '</div>' +
      '<div class="mt-s small muted">Leaderboard weights: weekly ' + s.leaderboardWeights.weekly + '% · demo ' + s.leaderboardWeights.demo + '% · activity ' + s.leaderboardWeights.activity + '% (OPEN-09)</div></div></div>';
    function flag(label, on, note) { return '<div class="between mt"><div><b class="small">' + label + '</b><div class="tiny muted">' + note + '</div></div>' +
      '<span class="badge ' + (on ? "green" : "gray") + '">' + (on ? "On" : "Off") + '</span></div>'; }
  };
  V["audit-log"] = function () {
    return App.pageHead(t("a.audit"), "Privileged action history",
      '<button class="btn btn-outline btn-sm" onclick="App.toast(\'Audit CSV exported\')">' + ic("download") + t("a.export") + '</button>') +
      '<div class="table-wrap"><table class="data"><thead><tr><th>Actor</th><th>Action</th><th>Target</th><th>Time</th><th>Reason</th></tr></thead><tbody>' +
      DB.auditLog.map(a => '<tr><td><b>' + a.actor + '</b></td><td><span class="badge blue">' + a.action + '</span></td><td>' + a.target + '</td><td>' + num(a.time) + '</td><td>' + (a.reason || "—") + '</td></tr>').join("") +
      '</tbody></table></div>';
  };

  function roleTone(r) { return { STUDENT: "blue", TEACHER: "purple", MODERATOR: "amber", SUPER_ADMIN: "green" }[r] || "gray"; }

  /* ============================ staff actions ============================ */
  App.staff = {
    toggleUser(id) { const u = DB.users.find(x => x.id === id); if (!u) return; u.active = !u.active; App.toast(u.name + (u.active ? " reactivated" : " suspended")); App.render(); },
    invite() { App.modal({ title: "Invite user", body: '<div class="field"><label class="label">Email</label><input class="input" placeholder="name@example.com"></div><div class="field"><label class="label">Role</label><select class="select"><option>STUDENT</option><option>TEACHER</option><option>MODERATOR</option></select></div>', footer: '<button class="btn btn-primary" onclick="App.closeModal();App.toast(\'Invitation sent\')">Send</button>' }); },
    inviteStaff() {
      const name = (document.getElementById("st-name") || {}).value || "New Staff";
      const email = (document.getElementById("st-email") || {}).value || "staff@academy.edu";
      const role = (document.getElementById("st-role") || {}).value || "TEACHER";
      DB.users.push({ id: "u" + Date.now(), role, name, email, phone: "", password: "demo1234", profile: { title: role }, active: true, xp: 0, streak: 0, createdAt: new Date().toISOString().slice(0, 10) });
      DB.auditLog.unshift({ id: "a" + Date.now(), actor: me().name, action: "STAFF_INVITED", target: email + " → " + role, time: new Date().toISOString().slice(0, 16).replace("T", " "), reason: "Invitation" });
      App.toast("Invitation sent to " + email); App.render();
    },
    addQuestion() { App.modal({ title: "New question", body: '<div class="field"><label class="label">Type</label><select class="select"><option>MCQ</option><option>CQ</option></select></div><div class="field"><label class="label">Question</label><textarea class="textarea"></textarea></div><div class="field"><label class="label">Options (one per line)</label><textarea class="textarea"></textarea></div><div class="field"><label class="label">Explanation</label><input class="input"></div>', footer: '<button class="btn btn-outline" onclick="App.closeModal()">' + t("a.cancel") + '</button><button class="btn btn-primary" onclick="App.closeModal();App.toast(\'Question saved\')">' + t("a.save") + '</button>' }); },
    newExam() { App.modal({ title: "New weekly exam", body: '<div class="field"><label class="label">Title</label><input class="input" placeholder="e.g. Week 05 · Logic Gates"></div><div class="grid grid-2"><div class="field"><label class="label">MCQ</label><input class="input" value="30"></div><div class="field"><label class="label">CQ</label><input class="input" value="5"></div></div><div class="field"><label class="label">Window opens</label><input class="input" type="datetime-local"></div>', footer: '<button class="btn btn-primary" onclick="App.closeModal();App.toast(\'Exam scheduled\')">Schedule</button>' }); },
    newLive() { App.modal({ title: "Schedule live class", body: '<div class="field"><label class="label">Title</label><input class="input"></div><div class="field"><label class="label">Date & time</label><input class="input" type="datetime-local"></div><div class="field"><label class="label">YouTube Live link</label><input class="input" placeholder="https://youtu.be/live…"></div>', footer: '<button class="btn btn-primary" onclick="App.closeModal();App.toast(\'Live class scheduled\')">Schedule</button>' }); },
    approveReview(id) { const r = DB.reviews.find(x => x.id === id); if (r) { r.approved = true; App.toast("Review approved"); App.render(); } }
  };
})();

