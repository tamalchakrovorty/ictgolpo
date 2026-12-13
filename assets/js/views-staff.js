/* ============================================================
 * views-staff.js — Teacher (§4.3), Moderator (§4.4), Super Admin (§4.5/§5.17)
 * ============================================================ */
(function () {
  const V = App.Views, t = k => window.t(k), ic = App.icon, num = window.n_;
  const me = () => App.state.user || DB.users[2];

  function tool(icon, title, description, route) {
    return '<a class="staff-tool" href="#/' + route + '">' + App.tile(icon) +
      '<span><b>' + title + '</b><small>' + description + '</small></span>' + ic("chevronRight") + '</a>';
  }
  const stamp = iso => iso ? I18N.date(iso) + " · " + I18N.time(new Date(iso)) : "—";

  /* ============================ TEACHER ============================ */
  V.teacher = function () {
    return App.pageHead(t("d.hello") + ", " + me().name.split(" ")[0], t("t.dashboard")) +
      '<div class="stat-grid">' +
      App.stat(t("staff.assigned"), num(248), t("staff.rise"), "up") +
      App.stat(t("staff.active"), num(2), "HSC ICT") +
      App.stat(t("staff.pending"), num(18), t("staff.attention")) +
      App.stat(t("staff.classes"), num(3), t("staff.next")) +
      '</div>' +
      '<div class="section-head"><h2>' + t("staff.tools") + '</h2></div>' +
      '<div class="grid grid-3">' +
      tool("layers", t("staff.batches"), t("staff.rosterSub"), "assigned-courses") +
      tool("video", t("staff.materials"), t("staff.materialsSub"), "content-manager") +
      tool("message", t("staff.questions"), t("staff.questionCount"), "forum-inbox") +
      tool("edit", t("staff.assess"), t("staff.assessSub"), "exam-manager") +
      tool("users", t("staff.performance"), t("staff.performanceSub"), "student-progress") +
      tool("clipboard", t("staff.bank"), t("staff.bankSub"), "question-bank") +
      '</div>' +
      '<div class="grid grid-2 mt"><div class="card p"><div class="between"><h3>' + t("staff.scripts") + '</h3><span class="badge red">' + num(23) + '</span></div>' +
      '<p class="small mt">' + t("staff.private") + '</p><button class="btn btn-primary" onclick="App.go(\'evaluation\')">' + t("t.eval") + ' ' + ic("arrowRight") + '</button></div>' +
      '<div class="card p"><h3>' + t("staff.recent") + '</h3>' + [[t("staff.week"), t("staff.submitted")], [t("staff.set4"), t("staff.attempts")]].map(x => '<div class="li mt-s"><span class="tile sm">' + ic("file") + '</span><div class="grow"><div class="li-t">' + x[0] + '</div><div class="li-s">' + x[1] + '</div></div></div>').join("") + '</div></div>';
  };

  V["assigned-courses"] = function () {
    const c = App.course("c1");
    return App.pageHead(t("t.courses"), t("staff.assignedSub")) +
      '<div class="grid grid-2">' + DB.batches.filter(b => b.courseId === "c1").map(b => '<div class="card p"><div class="between"><b>' + I18N.field(b, "name") + '</b>' + App.badgeFor(b.status) + '</div>' +
        '<p class="small mt-s">' + num(b.enrolled) + ' ' + t("c.students") + ' · ' + I18N.date(b.start) + ' → ' + I18N.date(b.end) + '</p>' +
        '<div class="progress thin mt-s"><i style="width:' + Math.round(b.enrolled / b.seats * 100) + '%"></i></div>' +
        '<div class="row mt-s"><button class="btn btn-outline btn-sm" onclick="App.toast(window.t(\'staff.openedRoster\'))">' + t("staff.roster") + '</button><button class="btn btn-soft btn-sm" onclick="App.go(\'student-progress\')">' + t("staff.progress") + '</button></div></div>').join("") + '</div>' +
      '<div class="section-head"><h2>' + I18N.field(c) + '</h2><button class="btn btn-primary btn-sm" onclick="App.go(\'content-manager\')">' + ic("plus") + t("staff.addLesson") + '</button></div>' +
      '<div class="table-wrap"><table class="data"><thead><tr><th>' + t("staff.chapter") + '</th><th>' + t("staff.lessons") + '</th><th>' + t("staff.status") + '</th><th></th></tr></thead><tbody>' +
      App.chaptersOf("c1").map(ch => '<tr><td>' + num(ch.n) + '. ' + I18N.field(ch) + '</td><td>' + num(ch.lessons) + '</td><td>' + App.badgeFor(ch.status) + '</td><td><button class="btn btn-outline btn-sm" onclick="App.go(\'content-manager\')">' + t("staff.manage") + '</button></td></tr>').join("") +
      '</tbody></table></div>';
  };

  V["content-manager"] = function () {
    return App.pageHead(t("t.content"), t("staff.lessonSub")) +
      '<div class="grid grid-2 editor-grid">' +
      '<div class="card p pad-l"><h3>' + t("staff.editor") + '</h3>' +
      '<div class="field mt"><label class="label" for="staff-field-1">' + t("staff.chapter") + '</label><select id="staff-field-1" class="select">' + App.chaptersOf("c1").map(c => '<option>' + I18N.field(c) + '</option>').join("") + '</select></div>' +
      '<div class="field"><label class="label" for="staff-field-2">' + t("staff.lessonTitle") + '</label><input id="staff-field-2" class="input" placeholder="' + t("staff.lessonExample") + '"></div>' +
      '<div class="field"><label class="label" for="staff-field-3">' + t("staff.url") + '</label><input id="staff-field-3" class="input" placeholder="https://youtu.be/…"><div class="tiny muted mt-s">' + ic("info") + ' ' + t("staff.privateUrl") + '</div></div>' +
      '<div class="field"><label class="label">' + t("staff.notes") + '</label><div class="upload">' + ic("upload") + '<div class="small mt-s">' + t("staff.drop") + '</div></div></div>' +
      '<div class="row"><button class="btn btn-outline" onclick="App.toast(window.t(\'staff.saved\'))">' + t("staff.draft") + '</button><button class="btn btn-primary" onclick="App.toast(window.t(\'staff.published\'))">' + t("staff.publish") + '</button></div></div>' +
      '<div class="card p"><div class="between"><h3>' + t("staff.publishedList") + '</h3><span class="badge green">' + num(12) + ' ' + t("staff.live") + '</span></div>' +
      '<div class="list mt-s">' + DB.lessons.map(l => '<div class="li">' + App.tile("play", "sm") + '<div class="grow"><div class="li-t">' + I18N.field(l) + '</div><div class="li-s">' + App.badgeFor(l.status) + ' · ' + num(l.minutes) + ' ' + t("staff.minute") + '</div></div>' +
        '<button class="btn btn-outline btn-sm" onclick="App.toast(window.t(\'staff.editorOpen\'))">' + t("a.edit") + '</button></div>').join("") + '</div></div></div>';
  };

  V["notes-manager"] = function () {
    return App.pageHead(t("t.notes"), t("staff.notesSub")) +
      '<div class="grid grid-2"><div class="card p pad-l"><h3>' + t("staff.addResource") + '</h3>' +
      '<div class="field mt"><label class="label" for="staff-field-4">' + t("staff.title") + '</label><input id="staff-field-4" class="input" placeholder="' + t("staff.noteTitle") + '"></div>' +
      '<div class="field"><label class="label" for="staff-field-5">' + t("staff.type") + '</label><select id="staff-field-5" class="select"><option>' + t("staff.pdf") + '</option><option>' + t("staff.image") + '</option><option>' + t("staff.formula") + '</option></select></div>' +
      '<div class="upload">' + ic("upload") + '<div class="small mt-s">' + t("staff.upload") + '</div></div>' +
      '<button class="btn btn-primary mt" onclick="App.toast(window.t(\'staff.resourceSaved\'))">' + t("staff.saveResource") + '</button></div>' +
      '<div class="card p"><h3>' + t("staff.library") + '</h3><div class="list mt-s">' +
      ["Binary basics.pdf", "Logic gates sheet.pdf", "Exam formula list.pdf"].map(x => '<div class="li">' + App.tile("file", "sm") + '<div class="grow"><div class="li-t">' + x + '</div><div class="li-s">' + t("staff.size") + '</div></div><button class="btn btn-outline btn-sm" onclick="App.toast(window.t(\'staff.copied\'))">' + t("staff.link") + '</button></div>').join("") + '</div></div></div>';
  };

  V["question-bank"] = function () {
    return App.pageHead(t("t.qbank"), t("staff.bankDesc"),
      '<button class="btn btn-outline btn-sm" onclick="App.toast(window.t(\'staff.csvOpen\'))">' + ic("upload") + t("staff.csv") + '</button>' +
      '<button class="btn btn-primary btn-sm" onclick="App.staff.addQuestion()">' + ic("plus") + t("staff.newQ") + '</button>') +
      '<div class="row wrap mb"><span class="chip on">' + t("staff.all") + '</span><span class="chip">MCQ</span><span class="chip">CQ</span><span class="chip">' + t("staff.ch3") + '</span><span class="chip">' + t("staff.boardYears") + '</span></div>' +
      '<div class="table-wrap"><table class="data"><thead><tr><th>' + t("staff.question") + '</th><th>' + t("staff.type") + '</th><th>' + t("staff.chapter") + '</th><th>' + t("staff.difficulty") + '</th><th>' + t("staff.board") + '</th></tr></thead><tbody>' +
      DB.questions.map(I18N.question).map(q => '<tr><td>' + q.text + '</td><td><span class="badge blue">' + q.type + '</span></td><td>' + I18N.field(App.chapter(q.chapterId)) + '</td>' +
        '<td><span class="badge ' + (q.difficulty === "easy" ? "green" : q.difficulty === "medium" ? "amber" : "red") + '">' + t("cl.d_" + q.difficulty) + '</span></td><td>' + (q.board ? num(q.board) : "—") + '</td></tr>').join("") +
      '</tbody></table></div>';
  };

  V["demo-builder"] = function () {
    return App.pageHead(t("t.demo"), t("staff.rotation")) +
      '<div class="grid grid-3">' + ["A", "B", "C"].map(s => '<div class="card p"><div class="between"><b>' + t("staff.set") + ' ' + s + '</b><span class="badge blue">' + num(20) + ' ' + t("staff.count") + '</span></div>' +
        '<p class="small mt-s">' + t("staff.attempt") + ' ' + num("ABC".indexOf(s) + 1) + '.</p><div class="progress thin mt-s"><i style="width:' + (s === "A" ? 100 : s === "B" ? 60 : 20) + '%"></i></div>' +
        '<button class="btn btn-outline btn-sm mt-s" onclick="App.toast(window.t(\'staff.set\') + \' ' + s + ' · \' + window.t(\'staff.opened\'))">' + t("a.edit") + '</button></div>').join("") + '</div>' +
      '<div class="notice mt">' + ic("info") + ' ' + t("staff.best") + '</div>';
  };

  V["exam-manager"] = function () {
    return App.pageHead(t("t.exams"), t("staff.examsSub"),
      '<button class="btn btn-primary btn-sm" onclick="App.staff.newExam()">' + ic("plus") + t("staff.newExam") + '</button>') +
      '<div class="table-wrap"><table class="data"><thead><tr><th>' + t("staff.exam") + '</th><th>' + t("staff.chapters") + '</th><th>' + t("staff.marks") + '</th><th>' + t("staff.window") + '</th><th>' + t("staff.status") + '</th></tr></thead><tbody>' +
      DB.exams.filter(e => e.kind === "weekly").map(e => '<tr><td>' + I18N.field(e) + '</td><td>' + num(e.mcq) + ' MCQ · ' + num(e.cq) + ' CQ</td><td>' + num(e.marks) + '</td>' +
        '<td>' + stamp(e.windowFrom) + '</td><td>' + App.badgeFor(e.status) + '</td></tr>').join("") + '</tbody></table></div>' +
      '<div class="notice mt">' + ic("alert") + ' ' + t("staff.auditExam") + '</div>';
  };

  V["student-progress"] = function () {
    return App.pageHead(t("t.progress"), t("staff.progressSub")) +
      '<div class="stat-grid">' + App.stat(t("staff.avg"), num("78.4%")) + App.stat(t("staff.participation"), num("86%")) + App.stat(t("staff.risk"), num(14), t("staff.attention"), "down") + App.stat(t("staff.resolved"), num("92%"), "", "up") + '</div>' +
      '<div class="section-head"><h2>' + t("staff.need") + '</h2></div>' +
      '<div class="table-wrap"><table class="data"><thead><tr><th>' + t("staff.student") + '</th><th>' + t("staff.average") + '</th><th>' + t("staff.weak") + '</th><th>' + t("staff.attendance") + '</th><th></th></tr></thead><tbody>' +
      [["Arif Rahman", num("42%"), t("staff.numbers"), num("68%")], ["Nusrat Jahan", num("48%"), t("staff.convert"), num("74%")], ["Mehedi Hasan", num("88%"), "—", num("95%")]].map(r => '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td>' +
        '<td><button class="btn btn-outline btn-sm" onclick="App.toast(window.t(\'staff.profile\'))">' + t("staff.view") + '</button></td></tr>').join("") + '</tbody></table></div>';
  };

  V["live-scheduler"] = function () {
    return App.pageHead(t("t.live"), t("staff.liveSub"),
      '<button class="btn btn-primary btn-sm" onclick="App.staff.newLive()">' + ic("plus") + t("staff.scheduleClass") + '</button>') +
      '<div class="list">' + DB.liveClasses.map(l => '<div class="li"><span class="tile ' + (l.status === "upcoming" ? "purple" : "slate") + '">' + ic("video") + '</span>' +
        '<div class="grow"><div class="li-t">' + I18N.field(l) + '</div><div class="li-s">' + stamp(l.date) + ' · ' + l.instructor + '</div></div>' + App.badgeFor(l.status) + '</div>').join("") + '</div>';
  };

  V["forum-inbox"] = function () {
    return App.pageHead(t("t.forum"), t("staff.forumSub")) +
      '<div class="list">' + DB.threads.map(th => '<div class="li clickable" onclick="App.go(\'qa-thread/' + th.id + '\')"><span class="tile ' + (th.status === "waiting" ? "amber" : "") + '">' + ic("message") + '</span>' +
        '<div class="grow"><div class="li-t">' + I18N.field(th) + '</div><div class="li-s">' + th.author + ' · ' + App.forumAgo(th.createdAt, th.time) + '</div></div>' +
        '<span class="badge ' + (th.status === "answered" ? "green" : "amber") + '">' + t("st." + th.status) + '</span></div>').join("") + '</div>';
  };

  /* ============================ MODERATOR ============================ */
  V.moderator = function () {
    return App.pageHead(t("m.dashboard"), t("staff.opsSub")) +
      '<div class="stat-grid">' + App.stat(t("staff.activeBatches"), num(6)) + App.stat(t("staff.pendingEnroll"), num(12), t("staff.reviewNeeded"), "") + App.stat(t("staff.tickets"), num(9)) + App.stat(t("staff.reviews"), num(5)) + '</div>' +
      '<div class="section-head"><h2>' + t("staff.ops") + '</h2></div>' +
      '<div class="grid grid-3">' +
      tool("layers", t("m.batches"), t("staff.capacity"), "batch-management") +
      tool("card", t("staff.payments"), t("staff.transactions"), "payment-queue") +
      tool("help", t("m.support"), t("staff.quality"), "help-desk") + '</div>' +
      '<div class="notice warn mt">' + ic("alert") + ' ' + t("staff.approval") + '</div>';
  };
  V["batch-management"] = function () {
    return App.pageHead(t("m.batches"), t("staff.batchSub")) +
      '<div class="grid grid-2">' + DB.batches.map(b => '<div class="card p"><div class="between"><b>' + I18N.field(b, "name") + '</b>' + App.badgeFor(b.status) + '</div>' +
        '<div class="between small mt-s"><span class="muted">' + t("staff.seats") + '</span><b>' + num(b.enrolled) + ' / ' + num(b.seats) + '</b></div>' +
        '<div class="progress thin mt-s"><i style="width:' + Math.round(b.enrolled / b.seats * 100) + '%"></i></div>' +
        '<div class="between small mt-s"><span class="muted">' + t("staff.period") + '</span><b>' + I18N.date(b.start) + ' → ' + I18N.date(b.end) + '</b></div>' +
        '<button class="btn btn-outline btn-block btn-sm mt" onclick="App.toast(window.t(\'staff.batchOpen\'))">' + t("a.edit") + '</button></div>').join("") + '</div>' +
      '<div class="notice mt">' + ic("info") + ' ' + t("staff.assign") + '</div>';
  };
  V["help-desk"] = function () {
    return App.pageHead(t("m.support"), t("staff.helpSub")) +
      '<div class="grid grid-2" style="align-items:start"><div class="card p"><div class="between"><h3>' + t("staff.tickets") + '</h3><span class="badge red">' + num(9) + ' ' + t("staff.open") + '</span></div>' +
      '<div class="list mt-s">' + [[t("staff.deducted"), t("staff.time1")], [t("staff.video"), t("staff.time2")]].map(x => '<div class="li">' + App.tile("help", "sm", "amber") + '<div class="grow"><div class="li-t">' + x[0] + '</div><div class="li-s">' + x[1] + '</div></div><button class="btn btn-outline btn-sm" onclick="App.toast(window.t(\'staff.ticketResolved\'))">' + t("staff.resolve") + '</button></div>').join("") + '</div></div>' +
      '<div class="card p"><h3>' + t("staff.reports") + '</h3><div class="list mt-s">' +
      [[t("staff.reported"), t("staff.inaccurate")], [t("staff.broken"), t("staff.communication")]].map(x => '<div class="li">' + App.tile("flag", "sm", "red") + '<div class="grow"><div class="li-t">' + x[0] + '</div><div class="li-s">' + x[1] + '</div></div><button class="btn btn-outline btn-sm" onclick="App.toast(window.t(\'staff.reviewed\'))">' + t("staff.review") + '</button></div>').join("") + '</div></div></div>';
  };

  /* ============================ SUPER ADMIN ============================ */
  V.admin = function () {
    return App.pageHead(t("a.dashboard"), t("staff.control")) +
      '<div class="stat-grid">' +
      App.stat(t("staff.users"), num(3842), num("↑ 8.2%"), "up") + App.stat(t("staff.activeStudents"), num(3410)) +
      App.stat(t("staff.revenue"), t("staff.amount"), t("staff.term"), "up") + App.stat(t("staff.pendingPay"), num(DB.payments.filter(p => p.status === "PENDING").length), t("staff.needsReview"), "") +
      App.stat(t("staff.activeBatches"), num(6)) + App.stat(t("staff.completion"), num("72%")) + App.stat(t("staff.participation"), num("86%")) + App.stat(t("staff.issues"), num(21), "", "down") +
      '</div>' +
      '<div class="section-head"><h2>' + t("staff.admin") + '</h2></div>' +
      '<div class="grid grid-3">' +
      tool("users", t("a.users"), t("staff.accounts"), "user-management") +
      tool("shield", t("a.staff"), t("staff.inviteSub"), "staff-management") +
      tool("book", t("a.courses"), t("staff.pricing"), "course-management") +
      tool("card", t("a.payments"), t("staff.reconcile"), "admin-payments") +
      tool("tag", t("a.coupons"), t("staff.discounts"), "coupons") +
      tool("grid", t("a.cms"), t("staff.public"), "cms") +
      tool("chart", t("a.reports"), t("staff.analytics"), "reports") +
      tool("file", t("a.exams"), t("staff.oversight"), "exam-oversight") +
      tool("eye2", t("a.audit"), t("staff.history"), "audit-log") + '</div>';
  };
  V["user-management"] = function () {
    return App.pageHead(t("a.users"), t("staff.allUsers"),
      '<button class="btn btn-outline btn-sm" onclick="App.toast(window.t(\'staff.exported\'))">' + ic("download") + t("a.export") + '</button>' +
      '<button class="btn btn-primary btn-sm" onclick="App.staff.invite()">' + ic("plus") + t("staff.invite") + '</button>') +
      '<div class="row wrap mb"><span class="chip on">' + t("staff.all") + '</span><span class="chip">' + t("staff.students") + '</span><span class="chip">' + t("staff.teachers") + '</span><span class="chip">' + t("staff.moderators") + '</span><span class="chip">' + t("staff.suspended") + '</span></div>' +
      '<div class="table-wrap"><table class="data"><thead><tr><th>' + t("staff.name") + '</th><th>' + t("staff.email") + '</th><th>' + t("staff.role") + '</th><th>' + t("staff.status") + '</th><th>' + t("staff.joined") + '</th><th></th></tr></thead><tbody>' +
      DB.users.map(u => '<tr><td><b>' + u.name + '</b></td><td>' + u.email + '</td><td><span class="badge ' + roleTone(u.role) + '">' + t("role." + u.role) + '</span></td>' +
        '<td>' + (u.active ? '<span class="badge green">' + t("staff.activeState") + '</span>' : '<span class="badge red">' + t("staff.suspended") + '</span>') + '</td><td>' + num(u.createdAt) + '</td>' +
        '<td><button class="btn btn-outline btn-sm" onclick="App.staff.toggleUser(\'' + u.id + '\')">' + (u.active ? t("staff.suspend") : t("staff.reactivate")) + '</button></td></tr>').join("") +
      '</tbody></table></div>' +
      '<div class="notice mt">' + ic("shield") + ' ' + t("staff.auditUser") + '</div>';
  };
  V["staff-management"] = function () {
    return App.pageHead(t("a.staff"), t("staff.permissions")) +
      '<div class="grid grid-2" style="align-items:start"><div class="card p pad-l"><h3>' + t("staff.inviteStaff") + '</h3>' +
      '<div class="field mt"><label class="label" for="st-name">' + t("staff.fullName") + '</label><input class="input" id="st-name"></div>' +
      '<div class="field"><label class="label" for="st-email">' + t("staff.email") + '</label><input class="input" id="st-email"></div>' +
      '<div class="field"><label class="label" for="st-role">' + t("staff.role") + '</label><select class="select" id="st-role"><option value="TEACHER">' + t("role.TEACHER") + '</option><option value="MODERATOR">' + t("role.MODERATOR") + '</option><option value="SUPER_ADMIN">' + t("role.SUPER_ADMIN") + '</option></select></div>' +
      '<button class="btn btn-primary" onclick="App.staff.inviteStaff()">' + t("staff.sendInvite") + '</button></div>' +
      '<div class="card p"><h3>' + t("staff.staffAccounts") + '</h3><div class="list mt-s">' + DB.users.filter(u => u.role !== "STUDENT").map(u => '<div class="li"><span class="avatar blue" style="width:32px;height:32px;font-size:12px">' + u.name[0] + '</span>' +
        '<div class="grow"><div class="li-t">' + u.name + '</div><div class="li-s">' + u.email + ' · ' + t("role." + u.role) + '</div></div>' + App.badgeFor("active") + '</div>').join("") + '</div></div></div>';
  };
  V["course-management"] = function () {
    return App.pageHead(t("a.courses"), t("staff.config")) +
      '<div class="grid grid-2" style="align-items:start"><div class="card p pad-l"><h3>' + t("staff.courseName") + '</h3>' +
      '<div class="field mt"><label class="label" for="staff-field-6">' + t("staff.courseTitle") + '</label><input id="staff-field-6" class="input" value="' + t("staff.courseName") + '"></div>' +
      '<div class="grid grid-2"><div class="field"><label class="label" for="staff-field-7">' + t("staff.price") + '</label><input id="staff-field-7" class="input" value="1490"></div>' +
      '<div class="field"><label class="label" for="staff-field-8">' + t("staff.duration") + '</label><input id="staff-field-8" class="input" value="' + I18N.field(App.course("c1"), "duration") + '"></div></div>' +
      '<div class="field"><label class="label" for="staff-field-9">' + t("staff.enrollStatus") + '</label><select id="staff-field-9" class="select"><option>' + t("staff.open") + '</option><option>' + t("staff.closed") + '</option><option>' + t("staff.soon") + '</option></select></div>' +
      '<button class="btn btn-primary" onclick="App.toast(window.t(\'staff.configSaved\'))">' + t("staff.saveConfig") + '</button></div>' +
      '<div class="card p"><h3>' + t("staff.batchList") + '</h3><div class="list mt-s">' + DB.batches.map(b => '<div class="li"><span class="tile sm">' + ic("layers") + '</span><div class="grow"><div class="li-t">' + I18N.field(b, "name") + '</div><div class="li-s">' + num(b.enrolled) + '/' + num(b.seats) + ' · ৳' + num(b.price) + '</div></div>' + App.badgeFor(b.status) + '</div>').join("") + '</div></div></div>';
  };
  V.enrollments = function () {
    return App.pageHead(t("a.enroll"), t("staff.enrollments")) +
      '<div class="table-wrap"><table class="data"><thead><tr><th>' + t("staff.student") + '</th><th>' + t("staff.course") + '</th><th>' + t("staff.batch") + '</th><th>' + t("staff.status") + '</th><th>' + t("staff.enrolled") + '</th></tr></thead><tbody>' +
      [["Rahim Uddin", t("staff.shortCourse"), t("staff.morning"), "active", "2026-11-16"], ["Sadia Islam", t("staff.shortCourse"), t("staff.morning"), "pending", "2026-11-22"]].map(r => '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + App.badgeFor(r[3]) + '</td><td>' + num(r[4]) + '</td></tr>').join("") + '</tbody></table></div>';
  };
  V.coupons = function () {
    return App.pageHead(t("a.coupons"), t("staff.promo"),
      '<button class="btn btn-primary btn-sm" onclick="App.toast(window.t(\'staff.couponOpen\'))">' + ic("plus") + t("staff.coupon") + '</button>') +
      '<div class="table-wrap"><table class="data"><thead><tr><th>' + t("staff.code") + '</th><th>' + t("staff.type") + '</th><th>' + t("staff.value") + '</th><th>' + t("staff.used") + '</th><th>' + t("staff.expiry") + '</th><th>' + t("staff.status") + '</th></tr></thead><tbody>' +
      DB.coupons.map(c => '<tr><td><b>' + c.code + '</b></td><td>' + t("staff." + c.type) + '</td><td>' + (c.type === "fixed" ? "৳" + num(c.value) : num(c.value) + "%") + '</td>' +
        '<td>' + num(c.used) + ' / ' + num(c.limit) + '</td><td>' + num(c.expiry) + '</td><td>' + (c.active ? '<span class="badge green">' + t("staff.activeState") + '</span>' : '<span class="badge gray">' + t("staff.off") + '</span>') + '</td></tr>').join("") + '</tbody></table></div>';
  };
  V.cms = function () {
    return App.pageHead(t("a.cms"), t("staff.cms"),
      '<button class="btn btn-primary btn-sm" onclick="App.toast(window.t(\'staff.banner\'))">' + ic("plus") + t("staff.banner") + '</button>') +
      '<div class="section-head"><h2>' + t("staff.homeBanners") + '</h2></div><div class="grid grid-2">' +
      DB.banners.map(b => '<div class="card p"><div class="between"><b>' + I18N.field(b) + '</b>' + (b.active ? '<span class="badge green">' + t("staff.live") + '</span>' : '<span class="badge gray">' + t("staff.off") + '</span>') + '</div><p class="small mt-s">' + I18N.field(b, "subtitle") + '</p><button class="btn btn-outline btn-sm" onclick="App.toast(window.t(\'staff.bannerEdit\'))">' + t("a.edit") + '</button></div>').join("") + '</div>' +
      '<div class="section-head"><h2>' + t("staff.studentReviews") + '</h2><span class="badge amber">' + num(DB.reviews.filter(r => !r.approved).length) + " " + t("staff.pendingReview") + '</span></div><div class="list">' +
      DB.reviews.map(r => '<div class="li"><span class="tile amber">' + ic("star") + '</span><div class="grow"><div class="li-t">' + r.student + ' · ' + "★".repeat(r.rating) + '</div><div class="li-s">' + I18N.field(r, "text") + '</div></div>' +
        (r.approved ? '<span class="badge green">' + t("staff.approved") + '</span>' : '<button class="btn btn-primary btn-sm" onclick="App.staff.approveReview(\'' + r.id + '\')">' + t("a.approve") + '</button>') + '</div>').join("") + '</div>';
  };
  V.reports = function () {
    const trend = [40, 55, 48, 70, 62, 78];
    return App.pageHead(t("a.reports"), t("staff.reportsSub")) +
      '<div class="stat-grid">' + App.stat(t("staff.completion"), num("72%")) + App.stat(t("staff.weekly"), num(2906)) + App.stat(t("staff.watch"), t("staff.hours")) + App.stat(t("staff.completeExam"), num("86%")) + '</div>' +
      '<div class="card p mt"><h3>' + t("staff.trend") + '</h3><div class="bar-chart mt">' + trend.map((v, i) => '<div class="b"><small>' + num(v) + 'K</small><i style="height:' + v + '%"></i><small>' + new Date(2026, 6 + i, 1).toLocaleString(I18N.getLang(), { month: "short" }) + '</small></div>').join("") + '</div></div>' +
      '<div class="section-head"><h2>' + t("staff.controls") + '</h2></div>' +
      '<div class="list">' + [[t("staff.maintenance"), t("staff.pause")], [t("staff.notifications"), t("staff.templates")], [t("staff.security"), t("staff.session")]].map(x => '<div class="li">' + App.tile("settings", "sm") + '<div class="grow"><div class="li-t">' + x[0] + '</div><div class="li-s">' + x[1] + '</div></div><button class="btn btn-outline btn-sm" onclick="App.toast(window.t(\'staff.opened\'))">' + t("staff.manage") + '</button></div>').join("") + '</div>';
  };
  V["platform-settings"] = function () {
    const s = DB.settings;
    return App.pageHead(t("a.settings"), t("staff.configure")) +
      '<div class="grid grid-2" style="align-items:start"><div class="card p pad-l"><h3>' + t("staff.site") + '</h3>' +
      '<div class="field mt"><label class="label" for="staff-field-10">' + t("staff.siteName") + '</label><input id="staff-field-10" class="input" value="' + s.siteName + '"></div>' +
      '<div class="field"><label class="label" for="staff-field-11">' + t("staff.supportEmail") + '</label><input id="staff-field-11" class="input" value="' + s.supportEmail + '"></div>' +
      '<div class="field"><label class="label" for="staff-field-12">' + t("staff.supportHours") + '</label><input id="staff-field-12" class="input" value="' + I18N.hours(s.supportHours) + '"></div>' +
      '<button class="btn btn-primary" onclick="App.toast(window.t(\'staff.settingsSaved\'))">' + t("a.save") + '</button></div>' +
      '<div class="card p pad-l"><h3>' + t("staff.flags") + '</h3>' +
      flag(t("staff.indefinite"), s.features.contentAccessIndefinite, t("staff.approved")) +
      flag(t("staff.post"), s.features.postBatchPractice, "OPEN-03") +
      flag(t("staff.provisional"), s.features.showProvisionalMcq, "OPEN-05") +
      '<div class="divider"></div><h3>' + t("staff.xp") + '</h3><div class="row wrap mt-s">' +
      Object.entries(s.xp).map(([k, v]) => '<span class="pill">' + (k === "mcq" ? "MCQ" : t("staff." + (k === "weekly" ? "weeklyExam" : k))) + ' +' + num(v) + ' XP</span>').join("") + '</div>' +
      '<div class="mt-s small muted">' + t("staff.weights") + ': ' + ["weekly", "demo", "activity"].map(k => t("staff." + (k === "weekly" ? "weeklyExam" : k)) + ' ' + num(s.leaderboardWeights[k]) + '%').join(' · ') + '</div></div></div>';
    function flag(label, on, note) { return '<div class="between mt"><div><b class="small">' + label + '</b><div class="tiny muted">' + note + '</div></div>' +
      '<span class="badge ' + (on ? "green" : "gray") + '">' + (on ? t("staff.on") : t("staff.off")) + '</span></div>'; }
  };
  V["audit-log"] = function () {
    return App.pageHead(t("a.audit"), t("staff.history"),
      '<button class="btn btn-outline btn-sm" onclick="App.toast(window.t(\'staff.auditExport\'))">' + ic("download") + t("a.export") + '</button>') +
      '<div class="table-wrap"><table class="data"><thead><tr><th>' + t("staff.actor") + '</th><th>' + t("staff.action") + '</th><th>' + t("staff.target") + '</th><th>' + t("staff.time") + '</th><th>' + t("staff.reason") + '</th></tr></thead><tbody>' +
      DB.auditLog.map(a => '<tr><td><b>' + a.actor + '</b></td><td><span class="badge blue">' + a.action + '</span></td><td>' + a.target + '</td><td>' + num(a.time) + '</td><td>' + (a.reason || "—") + '</td></tr>').join("") +
      '</tbody></table></div>';
  };

  function roleTone(r) { return { STUDENT: "blue", TEACHER: "purple", MODERATOR: "amber", SUPER_ADMIN: "green" }[r] || "gray"; }

  /* ============================ staff actions ============================ */
  App.staff = {
    toggleUser(id) { const u = DB.users.find(x => x.id === id); if (!u) return; u.active = !u.active; App.toast(u.name + ": " + t(u.active ? "staff.activeState" : "staff.suspended")); App.render(); },
    invite() { App.modal({ title: t("staff.inviteUser"), body: '<div class="field"><label class="label" for="staff-field-13">' + t("staff.email") + '</label><input id="staff-field-13" class="input" placeholder="name@example.com"></div><div class="field"><label class="label" for="staff-field-14">' + t("staff.role") + '</label><select id="staff-field-14" class="select"><option value="STUDENT">' + t("role.STUDENT") + '</option><option value="TEACHER">' + t("role.TEACHER") + '</option><option value="MODERATOR">' + t("role.MODERATOR") + '</option></select></div>', footer: '<button class="btn btn-primary" onclick="App.closeModal();App.toast(window.t(\'staff.sent\'))">' + t("staff.send") + '</button>' }); },
    inviteStaff() {
      const name = (document.getElementById("st-name") || {}).value || "New Staff";
      const email = (document.getElementById("st-email") || {}).value || "staff@academy.edu";
      const role = (document.getElementById("st-role") || {}).value || "TEACHER";
      DB.users.push({ id: "u" + Date.now(), role, name, email, phone: "", password: "demo1234", profile: { title: role }, active: true, xp: 0, streak: 0, createdAt: new Date().toISOString().slice(0, 10) });
      DB.auditLog.unshift({ id: "a" + Date.now(), actor: me().name, action: "STAFF_INVITED", target: email + " → " + role, time: new Date().toISOString().slice(0, 16).replace("T", " "), reason: "Invitation" });
      App.toast(t("staff.sent") + ": " + email); App.render();
    },
    addQuestion() { App.modal({ title: t("staff.newQ"), body: '<div class="field"><label class="label" for="staff-field-15">' + t("staff.type") + '</label><select id="staff-field-15" class="select"><option>MCQ</option><option>CQ</option></select></div><div class="field"><label class="label" for="staff-field-16">' + t("staff.question") + '</label><textarea id="staff-field-16" class="textarea"></textarea></div><div class="field"><label class="label" for="staff-field-17">' + t("staff.options") + '</label><textarea id="staff-field-17" class="textarea"></textarea></div><div class="field"><label class="label" for="staff-field-18">' + t("staff.explanation") + '</label><input id="staff-field-18" class="input"></div>', footer: '<button class="btn btn-outline" onclick="App.closeModal()">' + t("a.cancel") + '</button><button class="btn btn-primary" onclick="App.closeModal();App.toast(window.t(\'staff.savedQ\'))">' + t("a.save") + '</button>' }); },
    newExam() { App.modal({ title: t("staff.newWeekly"), body: '<div class="field"><label class="label" for="staff-field-19">' + t("staff.title") + '</label><input id="staff-field-19" class="input" placeholder="' + t("staff.example") + '"></div><div class="grid grid-2"><div class="field"><label class="label" for="staff-field-20">MCQ</label><input id="staff-field-20" class="input" value="30"></div><div class="field"><label class="label" for="staff-field-21">CQ</label><input id="staff-field-21" class="input" value="5"></div></div><div class="field"><label class="label" for="staff-field-22">' + t("staff.opens") + '</label><input id="staff-field-22" class="input" type="datetime-local"></div>', footer: '<button class="btn btn-primary" onclick="App.closeModal();App.toast(window.t(\'staff.scheduled\'))">' + t("staff.schedule") + '</button>' }); },
    newLive() { App.modal({ title: t("staff.newLive"), body: '<div class="field"><label class="label" for="staff-field-23">' + t("staff.title") + '</label><input id="staff-field-23" class="input"></div><div class="field"><label class="label" for="staff-field-24">' + t("staff.datetime") + '</label><input id="staff-field-24" class="input" type="datetime-local"></div><div class="field"><label class="label" for="staff-field-25">' + t("staff.youtube") + '</label><input id="staff-field-25" class="input" placeholder="https://youtu.be/live…"></div>', footer: '<button class="btn btn-primary" onclick="App.closeModal();App.toast(window.t(\'staff.scheduledLive\'))">' + t("staff.schedule") + '</button>' }); },
    approveReview(id) { const r = DB.reviews.find(x => x.id === id); if (r) { r.approved = true; App.toast(t("staff.approvedReview")); App.render(); } }
  };
})();

