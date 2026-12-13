/* ============================================================
 * views-student.js — student workspace (§4.2)
 * ============================================================ */
(function () {
  const V = App.Views, t = k => window.t(k), ic = App.icon, num = window.n_;
  const me = () => App.state.user || DB.users[0];
  const myCourse = () => (App.myEnrollments()[0] || {}).courseId || "c1";
  const pct = (n, d) => Math.round((n / (d || 1)) * 100);
  const fill2 = (str, n) => String(str).replace("{n}", num(n));
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  /* ============================ Dashboard ============================ */
  V.dashboard = function () {
    const u = me(), ens = App.myEnrollments();
    /* enrolled students get the full dashboard from views-hub.js; this covers new / payment-pending accounts */
    if (!ens.length) return '<div class="dash-page">' + newStudentDash(u) + '</div>';
    return '<div class="dash-page">' + dashHead(u) + App.empty(t("cl.openCourse"), '<button class="btn btn-primary" onclick="App.go(\'my-courses\')">' + t("s.myCourses") + '</button>') + '</div>';
  };

  /* ---------------- Dashboard for a student with no enrollment ---------------- */
  function dashHead(u) {
    return App.pageHead(t("d.hello") + ", " + esc(u.name.split(" ")[0]) + " 👋", new Date().toLocaleDateString(I18N.getLang() === "bn" ? "bn-BD" : "en-GB", { weekday: "long", day: "numeric", month: "long" }));
  }
  function heroBand(inner, ico) {
    return '<div class="glass on-grad pad-l dash-hero" style="background:var(--scrim),radial-gradient(circle at 92% 0,rgba(255,255,255,.20),transparent 45%),var(--grad);color:#fff;margin-bottom:18px;position:relative;overflow:hidden">' +
      inner + '<span class="hero-trophy" aria-hidden="true">' + ic(ico || "graduation") + '</span></div>';
  }
  function onGradBtn(label, icon, onclick) {
    return '<button class="btn btn-outline" style="background:rgba(255,255,255,.16);color:#fff;border-color:rgba(255,255,255,.42)" onclick="' + onclick + '">' + label + ' ' + ic(icon) + '</button>';
  }
  function courseTile(c) {
    return '<div class="card p hover clickable" onclick="App.go(\'course/' + c.id + '\')">' +
      '<div class="between"><span class="badge blue">' + c.duration + '</span>' +
      '<span class="small" style="color:var(--amber);font-weight:800">★ ' + c.rating + '</span></div>' +
      '<h3 class="mt">' + I18N.field(c) + '</h3><p class="small">' + I18N.field(c, "tagline") + '</p>' +
      '<div class="between mt"><b>৳' + num(c.price) + '</b>' +
      '<span class="small muted">' + num(c.students) + '+ ' + t("c.students") + '</span></div></div>';
  }
  function perk(i, ttl, sub) {
    return '<div class="card p"><span class="tile">' + ic(i) + '</span>' +
      '<h3 class="mt-s">' + ttl + '</h3><p class="small muted mt-s">' + sub + '</p></div>';
  }
  function howStep(n, ttl, sub) {
    return '<div class="card p"><div class="row" style="gap:11px"><span class="tile sm" style="font-weight:800;font-size:14px;color:var(--b2)">' + num(n) + '</span><b>' + ttl + '</b></div>' +
      '<p class="small muted mt-s">' + sub + '</p></div>';
  }
  function flowStep(state, ttl, sub) {
    const tone = state === "done" ? "green" : state === "now" ? "amber" : "slate";
    const glyph = state === "done" ? ic("check") : state === "now" ? ic("clock") : ic("lock");
    const badge = state === "done" ? App.badgeFor("done")
      : state === "now" ? '<span class="badge amber">' + t("st.pending") + '</span>' : App.badgeFor("locked");
    return '<div class="li"><span class="tile ' + tone + '">' + glyph + '</span>' +
      '<div class="grow"><div class="li-t">' + ttl + '</div><div class="li-s">' + sub + '</div></div>' + badge + '</div>';
  }
  function newStudentDash(u) {
    const mine = DB.payments.filter(p => p.studentId === u.id);
    const pending = mine.find(p => p.status === "PENDING");
    if (pending) return pendingDash(u, pending);
    return emptyDash(u, mine.slice().sort((a, b) => new Date(b.submittedAt || 0) - new Date(a.submittedAt || 0)).find(p => p.status === "FAILED" || p.status === "REJECTED"));
  }

  /* payment submitted, awaiting verification */
  function pendingDash(u, pay) {
    const c = App.course(pay.courseId) || {};
    const chip = (txt, i) => '<span class="badge" style="background:rgba(255,255,255,.18);color:#fff">' + (i ? ic(i) : "") + txt + '</span>';
    return dashHead(u) +
      heroBand(
        '<span class="badge" style="background:rgba(255,255,255,.22);color:#fff">' + ic("clock") + t("d.payReview") + '</span>' +
        '<h2 class="dh-title">' + t("d.payReviewTitle") + '</h2>' +
        '<p class="dh-sub" style="max-width:580px">' + t("d.payReviewSub") + '</p>' +
        '<div class="row wrap" style="gap:8px;margin-bottom:16px">' +
          chip("৳" + num(pay.amount)) + chip(App.pay.methodName(pay.method), "card") + chip(t("e.trx") + " " + pay.trxId) + '</div>' +
        '<div class="row wrap" style="gap:10px">' +
          '<button class="btn" style="background:#fff;color:#3563E9" onclick="App.go(\'payment/pending/' + pay.id + '\')">' + t("d.viewPayment") + ' ' + ic("arrowRight") + '</button>' +
          onGradBtn(t("s.support"), "message", "App.go('contact')") +
        '</div>', "clock") +
      '<div class="grid grid-2">' +
        '<div class="card p"><h3>' + t("d.enrollSteps") + '</h3><div class="list mt">' +
          flowStep("done", t("d.stepAccount"), t("d.stepAccountS")) +
          flowStep("done", t("d.stepPaid"), t("d.stepPaidS")) +
          flowStep("now", t("d.stepVerify"), t("d.stepVerifyS")) +
          flowStep("next", t("d.stepAccess"), t("d.stepAccessS")) +
        '</div></div>' +
        '<div class="card p"><h3>' + t("d.payDetails") + '</h3>' +
          '<div class="between small mt"><span class="muted">' + t("c.course") + '</span><b style="text-align:right;max-width:60%">' + (I18N.field(c) || "") + '</b></div>' +
          '<div class="between small mt-s"><span class="muted">' + t("e.method") + '</span><b>' + App.pay.methodName(pay.method) + '</b></div>' +
          '<div class="between small mt-s"><span class="muted">' + t("e.amount") + '</span><b>৳' + num(pay.amount) + '</b></div>' +
          '<div class="between small mt-s"><span class="muted">' + t("e.trx") + '</span><b>' + pay.trxId + '</b></div>' +
          '<div class="between small mt-s"><span class="muted">' + t("d.paySubmitted") + '</span><b>' + App.pay.when(pay.submittedAt) + '</b></div>' +
          '<div class="divider mt"></div>' +
          '<div class="eyebrow">' + t("d.unlocks") + '</div>' +
          '<div class="mt-s">' + unlock(t("d.perk1")) + unlock(t("d.perk2")) + unlock(t("d.perk3")) + '</div>' +
          '<div class="notice mt">' + ic("shield") + ' ' + t("d.keepTrx") + '</div>' +
        '</div>' +
      '</div>';
  }
  function unlock(txt) {
    return '<div class="row-ok">' + ic("check") + txt + '</div>';
  }

  /* brand-new account, nothing bought yet */
  function emptyDash(u, rejected) {
    const courses = DB.courses.filter(c => c.status === "published");
    return dashHead(u) +
      heroBand(
        '<span class="badge" style="background:rgba(255,255,255,.22);color:#fff">' + t("d.newAccount") + '</span>' +
        '<h2 class="dh-title">' + t("d.welcome") + '</h2>' +
        '<p class="dh-sub" style="max-width:560px">' + t("d.welcomeSub") + '</p>' +
        '<div class="row wrap" style="gap:10px">' +
          '<button class="btn" style="background:#fff;color:#3563E9" onclick="App.go(\'courses\')">' + t("d.browseCourses") + ' ' + ic("arrowRight") + '</button>' +
          onGradBtn(t("d.watchPreview"), "play", "App.go('preview/c1')") +
        '</div>', "graduation") +
      (rejected ? '<div class="notice warn">' + ic("alert") + ' ' + t("d.payRejected") + (rejected.staffNote ? ' — ' + rejected.staffNote : '') + ' <a style="color:var(--b2);font-weight:700;cursor:pointer" href="#/payments">' + t("s.payments") + '</a>' + '</div>' : '') +
      '<div class="section-head"><h2>' + t("d.perks") + '</h2></div>' +
      '<div class="grid grid-3">' +
        perk("video", t("d.perk1"), t("d.perk1s")) +
        perk("file", t("d.perk2"), t("d.perk2s")) +
        perk("message", t("d.perk3"), t("d.perk3s")) +
      '</div>' +
      '<div class="section-head"><h2>' + t("d.available") + '</h2><button class="link" onclick="App.go(\'courses\')">' + t("a.viewAll") + ' →</button></div>' +
      '<div class="grid grid-2">' + courses.map(courseTile).join("") + '</div>' +
      '<div class="section-head"><h2>' + t("d.howEnroll") + '</h2></div>' +
      '<div class="grid grid-3">' +
        howStep(1, t("d.how1"), t("d.how1s")) +
        howStep(2, t("d.how2"), t("d.how2s")) +
        howStep(3, t("d.how3"), t("d.how3s")) +
      '</div>';
  }


  /* ============================ My Courses ============================ */
  /* ============================ Practice hub ============================ */
  let pq = { i: 0, score: 0, answered: false, set: [], key: "" };

  /* ---- course filter (sticky across the practice routes) ---- */
  let practiceCourse = App.store.get("practiceCourse", null);
  function pcourse() {
    if (!practiceCourse || !DB.courses.some(c => c.id === practiceCourse)) {
      const en = App.myEnrollments();
      practiceCourse = (en[0] && en[0].courseId) || (DB.courses[0] || {}).id || null;
    }
    return practiceCourse;
  }
  function setCourse(id) {
    practiceCourse = id;
    try { App.store.set("practiceCourse", id); } catch (e) {}
    pq = { i: 0, score: 0, answered: false, set: [], key: "" };
  }
  const chaptersOf = cid => DB.chapters.filter(c => c.courseId === cid);

  /* which questions belong to a mode (always scoped to the chosen course) */
  const inCourse = q => { const ch = App.chapter(q.chapterId); return !!ch && ch.courseId === pcourse(); };
  const mcqSet = (board, chapter) => DB.questions.filter(q => inCourse(q) &&
    (!board || q.board) && (!chapter || q.chapterId === chapter));
  const cqSet = (chapter) => DB.cqQuestions.filter(c => inCourse(c) && (!chapter || c.chapterId === chapter));
  const countOf = (section, board, chapter) => section === "cq" ? cqSet(chapter).length : mcqSet(board, chapter).length;
  const qCount = n => num(n) + " " + t(n === 1 ? "p.qCountOne" : "p.qCount");

  const MODES = ["chapter", "book", "board-chapter", "board-book"];
  const modeSub = s => t(s === "chapter" ? "p.subChapter" : s === "book" ? "p.subBook"
    : s === "board-chapter" ? "p.subBoardChapter" : "p.subBoardBook");
  const MODE_ICON = { chapter: "layers", book: "book", "board-chapter": "clipboard", "board-book": "award" };
  const MODE_TONE = { chapter: "blue", book: "teal", "board-chapter": "purple", "board-book": "amber" };
  function word(section) { return section === "cq" ? t("p.cqWord") : t("p.mcqWord"); }
  function modeTitle(section, m) {
    const base = { chapter: "p.modeChapter", book: "p.modeBook", "board-chapter": "p.modeBoardChapter", "board-book": "p.modeBoardBook" }[m];
    return t(base) + " " + word(section);
  }
  const isBoard = m => m === "board-chapter" || m === "board-book";
  const isChapter = m => m === "chapter" || m === "board-chapter";

  function modeCard(section, m) {
    const n = countOf(section, isBoard(m), null);
    return '<div class="opt-card card hover" onclick="App.go(\'practice-set/' + section + '/' + m + '\')">' +
      '<span class="tile ' + MODE_TONE[m] + '">' + ic(MODE_ICON[m]) + '</span>' +
      '<div class="grow"><b>' + modeTitle(section, m) + '</b><small>' + modeSub(m) + '</small></div>' +
      '<span class="opt-count">' + qCount(n) + '</span>' +
      '<span class="opt-arrow">' + ic("chevronRight") + '</span></div>';
  }
  function sectionBlock(section) {
    return '<div class="section-head"><h2>' + t(section === "cq" ? "p.cqSection" : "p.mcqSection") + '</h2>' +
      '<span class="small muted">' + t("p.sectionNote") + '</span></div>' +
      '<div class="opt-grid">' + MODES.map(m => modeCard(section, m)).join("") + '</div>';
  }
  /* Searchable course picker shared by the practice screens. */
  function courseFilter() {
    const cur = pcourse(), enrolled = App.myEnrollments().map(e => e.courseId);
    const list = DB.courses.filter(c => c.status === "published");
    const mine = list.filter(c => enrolled.indexOf(c.id) > -1);
    const rest = list.filter(c => enrolled.indexOf(c.id) < 0);
    const esc = value => String(value || "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
    const selected = list.find(c => c.id === cur);
    const group = (courses, label) => courses.length ? '<div class="cf-group"><div class="cf-group-label">' + esc(label) + '</div>' +
      courses.map(c => '<button type="button" class="cf-option" data-course-id="' + esc(c.id) + '" data-search="' + esc(c.title + ' ' + I18N.field(c) + ' ' + (c.code || '')) + '" aria-pressed="' + (c.id === cur) + '" onclick="App.student.pickCourse(this.dataset.courseId)">' +
        '<span>' + esc(I18N.field(c)) + '</span>' + (c.id === cur ? ic("check") : '') + '</button>').join("") + '</div>' : '';
    return '<div class="course-filter">' +
      '<span class="cf-ico" aria-hidden="true">' + ic("book") + '</span>' +
      '<span class="cf-label">' + t("p.course") + '</span>' +
      '<div class="cf-picker">' +
      '<button type="button" id="pc-course" class="cf-trigger" aria-label="' + esc(t("p.course") + ': ' + (selected ? I18N.field(selected) : t("p.course"))) + '" aria-expanded="false" aria-controls="pc-course-panel" onclick="App.student.toggleCourseFilter()" onkeydown="App.student.courseTriggerKey(event)">' +
      '<span>' + esc(selected ? I18N.field(selected) : t("p.course")) + '</span>' + ic("chevronDown") + '</button>' +
      '<div class="cf-panel" id="pc-course-panel" hidden>' +
      '<div class="cf-search">' + ic("search") + '<input id="pc-course-search" type="search" autocomplete="off" aria-label="' + esc(t("p.searchCourse")) + '" placeholder="' + esc(t("p.searchCourse")) + '" oninput="App.student.filterCourses(this.value)"></div>' +
      '<div class="cf-options">' + group(mine, t("p.myCourses")) + group(rest, t(mine.length ? "p.otherCourses" : "p.myCourses")) + '</div>' +
      '<div class="cf-empty" role="status" hidden>' + t("p.noCoursesFound") + '</div></div></div></div>';
  }
  function closeCourseFilter() {
    [["pc-course-panel", "pc-course"]].forEach(pair => {
      const panel = document.getElementById(pair[0]);
      const trigger = document.getElementById(pair[1]);
      if (panel && !panel.hidden) panel.hidden = true;
      if (trigger) { trigger.setAttribute("aria-expanded", "false"); trigger.classList.remove("open"); }
    });
  }

  /* #/practice and #/cq are rendered by views-practice.js; the mode cards below are reused there */

  /* one stop: runner, or the chapter picker when the mode is chapterwise */
  V["practice-set"] = function (p) {
    const section = p[0] === "cq" ? "cq" : "mcq";
    const m = MODES.indexOf(p[1]) > -1 ? p[1] : "book";
    const chapter = p[2] || null;
    if (isChapter(m) && !chapter) return chapterPicker(section, m);
    const board = isBoard(m);
    const key = section + "|" + m + "|" + (chapter || "");
    if (pq.key !== key) pq = { i: 0, score: 0, answered: false, set: section === "cq" ? cqSet(chapter) : mcqSet(board, chapter), key };
    return section === "cq" ? cqRunner(section, m, chapter) : mcqRunner(section, m, chapter);
  };

  const backBar = route => '<button class="btn btn-ghost btn-sm" onclick="App.go(\'' + route + '\')">' + ic("arrowLeft") + t("p.backPractice") + '</button>';

  function chapterPicker(section, m) {
    const chs = chaptersOf(pcourse());
    return backBar("practice") +
      App.pageHead(modeTitle(section, m), t("p.pickChapter"), courseFilter(), "cf-host") +
      (chs.length ? '<div class="list-box">' + chs.map(ch => {
        const n = countOf(section, isBoard(m), ch.id), off = n === 0;
        return '<div class="li ' + (off ? "" : "clickable") + '" style="' + (off ? "opacity:.55" : "") + '" ' +
          (off ? "" : 'onclick="App.go(\'practice-set/' + section + '/' + m + '/' + ch.id + '\')"') + '>' +
          '<span class="tile ' + (off ? "slate" : "") + '">' + num(ch.n) + '</span>' +
          '<div class="grow"><div class="li-t">' + I18N.field(ch) + '</div><div class="li-s">' + num(ch.lessons) + ' ' + t("p.lessons") + '</div></div>' +
          '<span class="badge ' + (off ? "gray" : "blue") + '">' + qCount(n) + '</span>' +
          (off ? "" : '<span class="opt-arrow">' + ic("chevronRight") + '</span>') + '</div>';
      }).join("") + '</div>' : emptySet());
  }

  function emptySet() {
    return '<div class="empty">' + ic("alert") + '<h2>' + t("p.noQuestionsCourse") + '</h2>' +
      '<p class="small">' + t("p.noQuestionsSub") + '</p>' +
      '<button class="btn btn-primary mt" onclick="App.go(\'practice\')">' + t("p.tryAnother") + '</button></div>';
  }

  /* MCQ runner (state kept in `pq`) */
  function mcqRunner(section, m, chapter) {
    const qs = pq.set;
    if (!qs.length) return backBar("practice") + emptySet();
    if (pq.i >= qs.length) pq.i = 0;
    const q = I18N.question(qs[pq.i]); pq.answered = false;
    return backBar("practice") +
      App.pageHead(modeTitle(section, m), I18N.field(App.chapter(chapter)) || t("p.subBook"), courseFilter(), "cf-host") +
      '<div class="between mb-s"><b>' + t("ex.question") + ' ' + num(pq.i + 1) + ' / ' + num(qs.length) + '</b><span class="small muted">' + t("p.score") + ' ' + num(pq.score) + '</span></div>' +
      '<div class="progress mb"><i style="width:' + (pq.i / qs.length * 100) + '%"></i></div>' +
      '<div class="card p pad-l"><h2>' + q.text + '</h2>' +
      '<div class="stack mt" id="pq-opts">' + q.options.map((o, i) =>
        '<div class="opt" data-i="' + i + '" onclick="App.student.answer(' + i + ')"><span class="key">' + "ABCD"[i] + '</span>' + o + '</div>').join("") + '</div>' +
      '<div id="pq-fb" class="notice ok mt" hidden></div>' +
      '<div class="row mt"><button class="btn btn-outline" aria-pressed="' + (DB.practiceFlags || []).some(f => f.userId === me().id && f.qid === q.id) + '" onclick="App.pr.flag(\'' + q.id + '\')">' + ic("flag") + t((DB.practiceFlags || []).some(f => f.userId === me().id && f.qid === q.id) ? "pr.flagged" : "pr.flag") + '</button>' +
      '<button class="btn btn-primary ml-auto" id="pq-next" onclick="App.student.nextQ()">' + t(pq.i === qs.length - 1 ? "pr.finish" : "a.next") + ' ' + ic("arrowRight") + '</button></div></div>' +
      (function () {
        const ov = App.learn ? App.learn.overall(me().id) : { pct: null, n: 0 };
        const recent = App.learn ? App.learn.answersOf(me().id).slice(-10) : [];
        const rp = recent.length ? Math.round(recent.filter(x => x.ok).length / recent.length * 100) : null;
        return '<div class="grid grid-3 mt">' +
          App.stat(t("pr.difficulty"), t("cl.d_" + (q.difficulty || "easy")), q.boardName ? t("bd." + q.boardName) + " " + num(q.board) : t("qb.srcGolpo")) +
          App.stat(t("p.accuracy"), rp == null ? "—" : num(rp) + "%", fill2(t("pr.lastN"), recent.length), rp != null && rp >= 70 ? "up" : "") +
          App.stat("XP", "+" + num(DB.settings.xp.mcq), t("pr.perCorrect"), "up") + '</div>';
      })();
  }

  /* CQ runner — every creative question in the chosen set */
  function cqRunner(section, m, chapter) {
    const set = pq.set;
    if (!set.length) return backBar("practice") + emptySet();
    const head = App.pageHead(modeTitle(section, m), I18N.field(App.chapter(chapter)) || t("p.subBook"), courseFilter(), "cf-host");
    return backBar("practice") + head + set.map(I18N.question).map(cq => {
      const ids = cq.parts.map(pt => cq.id + "-" + pt.k);
      return '<div class="card p pad-l mt">' +
        '<div class="between"><span class="badge blue">' + t("p.cqWord") + ' · ' + num(cq.marks) + ' ' + t("p.marks") + '</span>' +
        '<span class="tiny muted">' + I18N.field(App.chapter(cq.chapterId)) + '</span></div>' +
        '<p class="mt" style="color:var(--ink-2);font-size:14.5px">' + cq.stem + '</p>' +
        '<div class="stack mt">' + cq.parts.map(pt => '<div class="cq-part"><b>' + pt.k + '</b><div class="grow">' + pt.text +
          '<div class="tiny muted">' + num(pt.marks) + ' ' + t("p.marks") + '</div>' +
          '<div class="tiny mt-s muted" id="cq-' + cq.id + '-' + pt.k + '" hidden>' + pt.model + '</div></div></div>').join("") + '</div>' +
        '<div class="row mt"><button class="btn btn-outline" onclick="App.student.toggleModels(' + JSON.stringify(ids).replace(/"/g, "&quot;") + ')">' + t("p.showModel") + '</button>' +
        '<button class="btn btn-primary" onclick="App.student.selfCheck(' + JSON.stringify(ids).replace(/"/g, "&quot;") + ')">' + t("p.selfCheck") + '</button></div></div>';
    }).join("");
  }

  /* ============================ Extra questions ============================ */
  let exDiff = "", exBoard = false;
  V.extra = function () {
    const base = DB.questions.filter(q => inCourse(q));
    const rows = base.filter(q => (!exDiff || q.difficulty === exDiff) && (!exBoard || q.src === "board"));
    const chip = (on, label, n, js) => '<button class="chip' + (on ? " on" : "") + '" aria-pressed="' + on + '" onclick="' + js + '">' + label + ' <span class="qa-chip-n">' + num(n) + '</span></button>';
    return backBar("practice") +
      App.pageHead(t("s.extra"), t("p.extraSub"), courseFilter(), "cf-host") +
      '<div class="row wrap mb" style="gap:6px">' + chip(!exDiff, t("qb.any"), base.filter(q => !exBoard || q.src === "board").length, "App.student.exFilter(\'d\',\'\')") +
        ["easy", "medium", "hard"].map(d => chip(exDiff === d, t("cl.d_" + d), base.filter(q => q.difficulty === d && (!exBoard || q.src === "board")).length, "App.student.exFilter(\'d\',\'" + d + "\')")).join("") +
        chip(exBoard, t("qb.srcBoard"), base.filter(q => q.src === "board" && (!exDiff || q.difficulty === exDiff)).length, "App.student.exFilter(\'b\')") + '</div>' +
      (rows.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>' + t("ex.question") + '</th><th>' + t("cl.chapter") + '</th><th>' + t("pr.difficulty") + '</th><th>' + t("su.board") + '</th></tr></thead><tbody>' +
        rows.map(I18N.question).map(q => '<tr><td>' + esc(q.text) + '</td><td>' + esc(I18N.field(App.chapter(q.chapterId))) + '</td><td><span class="badge ' + (q.difficulty === "easy" ? "green" : q.difficulty === "medium" ? "amber" : "red") + '">' + t("cl.d_" + q.difficulty) + '</span></td><td>' +
          (q.boardName ? t("bd." + q.boardName) + ' ' + num(q.board) : t("qb.srcGolpo")) + '</td></tr>').join("") +
        '</tbody></table></div>' +
        '<div class="row wrap mt" style="gap:8px"><button class="btn btn-primary btn-sm" onclick="App.pr.start(\'ids\',\'' + rows.slice(0, 20).map(q => q.id).join(",") + '\')">' + ic("target") + fill2(t("qb.practise"), Math.min(20, rows.length)) + '</button>' +
        '<button class="btn btn-outline btn-sm" onclick="App.go(\'qbank\')">' + t("s.qbank") + '</button></div>' : emptySet());
  };

  /* ============================ Exams ============================ */
  V["demo-exams"] = function () {
    const demos = DB.exams.filter(e => e.kind === "demo" && App.myEnrollments().some(en => en.courseId === e.courseId));
    const head = App.pageHead(t("s.demo"), t("dm.sub"));
    if (!demos.length) return head + App.empty(t("xm.enrollFirst"), '<button class="btn btn-primary" onclick="App.go(\'courses\')">' + t("d.browseCourses") + '</button>');
    const cards = demos.map(e => {
      const sets = e.sets || ["A", "B", "C"];
      const tries = DB.results.filter(r => r.studentId === me().id && r.examId === e.id).sort((a, b) => new Date(a.submittedAt) - new Date(b.submittedAt));
      const best = tries.length ? Math.max.apply(null, tries.map(r => r.total != null ? r.total : r.mcqScore)) : null;
      const ch = App.chapter(e.chapterId), ls = ch ? App.lessonsOf(ch.id).filter(l => l.status === "published") : [];
      const done = App.cl && ch ? ls.filter(l => { const S = App.cl.stats(ch.courseId); return App.cl.stateOf(l, S.cur, S.all) === "done"; }).length : 0;
      return '<div class="card p"><div class="between"><span class="badge blue">' + t("cl.chapter") + ' ' + num(ch ? ch.n : "") + '</span><span class="small muted">' + fill2(t("dm.attempts"), tries.length) + ' / ' + num(sets.length) + '</span></div>' +
        '<h3 class="mt">' + esc(I18N.field(e)) + '</h3><div class="list mt">' + sets.map((sname, i) => {
          const r = tries[i], next = i === tries.length, lockedSet = i > tries.length;
          const score = r ? num(r.total != null ? r.total : r.mcqScore) + '/' + num(r.maxTotal || e.mcqMarks) : '';
          return '<div class="li">' + App.tile("grid", "sm", r ? "green" : lockedSet ? "slate" : "") + '<div class="grow"><div class="li-t">' + t("dm.set").replace("{n}", sname) + '</div>' +
            '<div class="li-s">' + (r ? t("dm.doneScore").replace("{n}", score) : next ? t("dm.available") : t("dm.unlocksAfter").replace("{n}", sets[i - 1])) + '</div></div>' +
            (r ? '<button class="btn btn-outline btn-sm" onclick="App.go(\'result/' + r.id + '\')">' + t("a.review") + '</button>'
              : next ? '<button class="btn btn-primary btn-sm" onclick="App.go(\'exam/' + e.id + '\')">' + t("dm.start") + '</button>'
              : '<button class="btn btn-outline btn-sm" aria-disabled="true" onclick="App.toast(window.t(\'dm.lockedToast\'))">' + ic("lock") + t("st.locked") + '</button>') + '</div>';
        }).join("") + '</div>' +
        (best != null ? '<div class="small mt-s"><b>' + t("dm.best") + ':</b> ' + num(best) + '/' + num(e.mcqMarks) + '</div>' : '') +
        (tries.length >= sets.length ? '<div class="notice mt-s small">' + t("dm.reviewOnly") + '</div>' : '') +
        (ch ? '<div class="small muted mt-s">' + fill2(t("dm.chapterDone"), done).replace("{m}", num(ls.length)) + '</div>' : '') + '</div>';
    }).join("");
    return head + '<div class="grid grid-2">' + cards +
      '<div class="card p"><h3>' + t("dm.howT") + '</h3><p class="small">' + t("dm.how") + '</p><div class="notice">' + ic("info") + ' ' + t("dm.tip") + '</div></div></div>';
  };
  V.score = function () {
    const u = me();
    const pub = DB.results.filter(r => r.studentId === u.id && !r.practice && r.state === "PUBLISHED" && r.maxTotal)
      .sort((a, b) => new Date((App.exam(a.examId) || {}).windowFrom || a.submittedAt) - new Date((App.exam(b.examId) || {}).windowFrom || b.submittedAt));
    const pcts = pub.map(r => Math.round(r.total / r.maxTotal * 100));
    const avg = pcts.length ? Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length) : null;
    const ranked = pub.filter(r => r.rank), bestR = ranked.length ? ranked.reduce((a, b) => (b.rank < a.rank ? b : a)) : null;
    const ov = App.learn ? App.learn.overall(u.id) : { pct: null, n: 0 };
    const topics = App.learn ? App.learn.topicStats(u.id).filter(x => x.n >= 1) : [];
    const strong = topics.filter(x => x.pct >= 70).sort((a, b) => b.pct - a.pct).slice(0, 4);
    const weak = topics.filter(x => x.pct < 70).sort((a, b) => a.pct - b.pct).slice(0, 4);
    const delta = pcts.length >= 2 ? pcts[pcts.length - 1] - pcts[pcts.length - 2] : null;
    const bar = (x, tone) => { const l = App.lesson(x.lid) || {}; return '<div class="between small mt"><a style="cursor:pointer;color:inherit" onclick="App.go(\'lesson/' + x.lid + '\')">' + esc(I18N.field(l)) + '</a><b>' + num(x.pct) + '%</b></div><div class="progress thin mt-s"><i class="' + tone + '" style="width:' + x.pct + '%"></i></div>'; };
    return App.pageHead(t("s.score"), t("sc.sub")) +
      '<div class="stat-grid">' + App.stat(t("sc.avg"), avg == null ? "—" : num(avg) + "%", delta == null ? t("sc.oneMore") : (delta >= 0 ? "+" : "") + num(delta) + "% " + t("sc.vsLast"), delta != null && delta >= 0 ? "up" : "") +
        App.stat(t("sc.bestRank"), bestR ? "#" + num(bestR.rank) : "—", bestR ? esc((I18N.field(App.exam(bestR.examId))).split(" · ")[0]) : "") +
        App.stat(t("sc.taken"), num(DB.results.filter(r => r.studentId === u.id && !r.practice).length), fill2(t("sc.published"), pub.length)) +
        App.stat(t("p.accuracy"), ov.pct == null ? "—" : num(ov.pct) + "%", fill2(t("sc.answers"), ov.n), ov.pct != null && ov.pct >= 70 ? "up" : "") + '</div>' +
      '<div class="card p mt"><h3>' + t("d.weeklyTrend") + '</h3>' + (pub.length ? '<div class="bar-chart mt">' + pub.slice(-6).map((r, i) => { const v = Math.round(r.total / r.maxTotal * 100);
        return '<div class="b"><small>' + num(v) + '</small><i style="height:' + Math.max(4, v) + '%"></i><small>' + esc((I18N.field(App.exam(r.examId))).split(" · ")[0].replace(/^Week\s*/i, "W")) + '</small></div>'; }).join("") + '</div>'
        : '<p class="small muted mt">' + t("dh.noTrend") + '</p>') + '</div>' +
      '<div class="grid grid-2 mt"><div class="card p"><h3>' + t("sc.strong") + '</h3>' + (strong.length ? strong.map(x => bar(x, "green")).join("") : '<p class="small muted mt-s">' + t("sc.noData") + '</p>') + '</div>' +
      '<div class="card p"><h3>' + t("sc.focus") + '</h3>' + (weak.length ? weak.map(x => bar(x, "amber")).join("") : '<p class="small muted mt-s">' + t("sc.noData") + '</p>') +
        '<div class="row wrap mt" style="gap:8px"><button class="btn btn-primary btn-sm" onclick="App.pr.start(\'mistakes\')">' + t("pr.mistakesT") + '</button><button class="btn btn-ghost btn-sm" onclick="App.go(\'results\')">' + t("s.results") + '</button></div></div></div>';
  };

  /* leaderboard + live classes: views-hub.js */

  /* ============================ Q&A ============================ */
  let qaCourse = App.store.get("qaCourse", null);
  let qaTab = "all";
  let qaSort = "newest";
  let qaChapter = null;
  let qaReplyTo = null;

  const qaEsc = value => String(value == null ? "" : value).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const isStaffRole = role => ["TEACHER", "MODERATOR", "SUPER_ADMIN", "ADMIN"].indexOf(role) > -1;
  const qaStaff = () => isStaffRole(me().role);

  function qaCourses() {
    const enrolled = App.myEnrollments().map(e => e.courseId);
    return DB.courses.filter(c => c.status === "published" && (qaStaff() || enrolled.indexOf(c.id) > -1));
  }
  function qcourse() {
    const list = qaCourses();
    if (!qaCourse || !list.some(c => c.id === qaCourse)) qaCourse = (list[0] || {}).id || null;
    return qaCourse;
  }
  const qaThreads = cid => DB.threads.filter(th => (th.courseId || "c1") === cid);
  const qaReplyCount = tid => DB.threadReplies.filter(r => r.threadId === tid).length;
  const qaRepliesOf = tid => DB.threadReplies.filter(r => r.threadId === tid)
    .sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
  /* build a parent/child tree from reply.parentId; broken links or cycles fall back to roots */
  function qaReplyTree(tid) {
    const all = qaRepliesOf(tid), byId = {};
    all.forEach(r => { byId[r.id] = r; });
    const validParent = id => {
      const r = byId[id];
      if (!r || !r.parentId || !byId[r.parentId] || r.parentId === id) return null;
      return r.parentId;
    };
    const pidMap = {};
    all.forEach(r => {
      let cur = r.id, seen = {}, pid = validParent(r.id);
      while (cur && !seen[cur]) { seen[cur] = 1; cur = validParent(cur); }
      if (cur === r.id) pid = null;                 /* cycle — promote to root */
      pidMap[r.id] = pid;
    });
    const childrenOf = {}, roots = [];
    all.forEach(r => {
      const pid = pidMap[r.id];
      if (pid) (childrenOf[pid] = childrenOf[pid] || []).push(r);
      else roots.push(r);
    });
    return { roots: roots, childrenOf: childrenOf };
  }
  const qaAnswered = th => th.status === "answered" || !!th.solvedReplyId;
  const qaAgo = item => App.forumAgo(item.createdAt, item.time);
  function qaLastAt(th) {
    const stamps = [th.createdAt].concat(qaRepliesOf(th.id).map(r => r.createdAt));
    return Math.max.apply(null, stamps.map(x => new Date(x || 0).getTime()));
  }
  function qaSorted(list) {
    const arr = list.slice();
    const pin = (a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0);
    const newest = (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    if (qaSort === "unanswered") return arr.filter(th => !qaAnswered(th)).sort((a, b) => pin(a, b) || newest(a, b));
    if (qaSort === "active") return arr.sort((a, b) => pin(a, b) || (qaReplyCount(b.id) - qaReplyCount(a.id)) || (qaLastAt(b) - qaLastAt(a)));
    if (qaSort === "liked") return arr.sort((a, b) => pin(a, b) || ((b.upvotes || 0) - (a.upvotes || 0)) || newest(a, b));
    return arr.sort((a, b) => pin(a, b) || newest(a, b));
  }
  function qaFiltered(list) {
    let arr = list;
    if (qaTab === "mine") arr = arr.filter(th => th.authorId === me().id);
    else if (qaTab === "answered") arr = arr.filter(qaAnswered);
    else if (qaTab === "waiting") arr = arr.filter(th => !qaAnswered(th));
    return qaSorted(arr);
  }
  function qaStats(cid) {
    const list = qaThreads(cid);
    return { questions: list.length, replies: list.reduce((n, th) => n + qaReplyCount(th.id), 0) };
  }

  /* course cards — the Q&A "categories" */
  const QA_TONES = ["blue", "teal", "purple", "amber", "green", "slate"];
  function qaCourseCards() {
    const list = qaCourses(), cur = qcourse();
    return '<div class="qa-cats">' + list.map((c, i) => {
      const s = qaStats(c.id);
      return '<a class="card hover qa-cat' + (c.id === cur ? " on" : "") + '" href="#/qa/c/' + c.id + '">' +
        '<div class="row"><span class="tile ' + QA_TONES[i % QA_TONES.length] + '">' + App.art("courses") + '</span>' +
        '<div class="grow"><b>' + qaEsc(I18N.field(c)) + '</b><div class="tiny muted">' + qaEsc(c.code || "") + (c.level ? ' · ' + qaEsc(c.level) : "") + '</div></div>' +
        (c.id === cur ? '<span class="badge blue">' + t("f.selected") + '</span>' : '') + '</div>' +
        '<p class="qa-cat-desc">' + qaEsc(I18N.field(c, "description") || I18N.field(c, "tagline") || "") + '</p>' +
        '<div class="qa-cat-foot"><span>' + ic("message") + ' ' + num(s.questions) + ' ' + t(s.questions === 1 ? "f.questionOne" : "f.questions") + '</span>' +
        '<span>' + ic("send") + ' ' + num(s.replies) + ' ' + t(s.replies === 1 ? "f.replyOne" : "f.replyMany") + '</span>' +
        '<span class="qa-cat-arrow">' + ic("arrowRight") + '</span></div></a>';
    }).join("") + '</div>';
  }

  /* search box — across every enrolled course, or scoped to one course when scopeId is given */
  function qaSearchBox(scopeId) {
    const ph = scopeId ? t("f.searchHere") : t("f.searchAll");
    return '<div class="qa-search"' + (scopeId ? ' data-scope="' + qaEsc(scopeId) + '"' : '') + '>' + ic("search") +
      '<input id="qa-search" type="search" autocomplete="off" placeholder="' + qaEsc(ph) + '" aria-label="' + qaEsc(ph) + '" oninput="App.qa.search(this.value)" onkeydown="App.qa.searchKey(event)">' +
      '<div class="qa-search-panel" id="qa-search-panel" role="listbox" hidden></div></div>';
  }
  function qaSearchHit(th) {
    const ch = App.chapter(th.chapterId);
    return '<button type="button" class="qa-search-hit" onclick="App.qa.openThread(\'' + th.id + '\')">' +
      '<b>' + qaEsc(I18N.field(th)) + '</b><span>' + qaEsc((ch ? I18N.field(ch) + " · " : "") + th.author + " · " + num(qaReplyCount(th.id)) + " " + t("f.replies")) + '</span></button>';
  }

  function qaThreadRow(th) {
    const ch = App.chapter(th.chapterId), ls = th.lessonId ? App.lesson(th.lessonId) : null;
    const n = qaReplyCount(th.id), votes = th.upvotes || 0;
    const status = th.solvedReplyId ? ["f.solved", "green"] : th.status === "answered" ? ["f.answered", "green"] : ["f.waiting", "amber"];
    const snippet = I18N.field(th, "body").replace(/\s+/g, " ").trim();
    return '<a class="li clickable qa-row" href="#/qa-thread/' + th.id + '">' +
      '<span class="tile sm">' + ic("message") + '</span><div class="grow"><div class="li-t qa-row-title">' + qaEsc(I18N.field(th)) +
        (th.pinned ? ' <span class="badge blue">' + t("f.pinned") + '</span>' : '') +
        (th.locked ? ' <span class="badge gray">' + t("f.locked") + '</span>' : '') + '</div>' +
      (ls ? '<div class="mt-s"><span class="badge blue" title="' + qaEsc(t("f.lessonTag")) + '">' + ic("play") + ' ' + qaEsc(t("s.lesson") + " " + num((App.chapter(ls.chapterId) || {}).n || "") + "." + num(ls.n) + " · " + I18N.field(ls)) + '</span></div>' : '') +
      '<div class="li-s">' + qaEsc((ch ? I18N.field(ch) : "") + " · " + th.author + " · " + qaAgo(th)) + '</div>' +
      (snippet ? '<div class="qa-snippet">' + qaEsc(snippet) + '</div>' : '') + '</div>' +
      '<div class="qa-row-side"><span class="badge ' + status[1] + '">' + t(status[0]) + '</span>' +
      '<div class="qa-row-stats"><span title="' + qaEsc(t("f.votes")) + '">' + ic("star") + ' ' + num(votes) + '</span>' +
      '<span title="' + qaEsc(t("f.replies")) + '">' + ic("message") + ' ' + num(n) + '</span></div></div></a>';
  }

  function qaToolbar() {
    const tabs = [["all", "f.tabAll"], ["mine", "f.tabMine"], ["answered", "f.tabAnswered"], ["waiting", "f.tabWaiting"]];
    const sorts = [["newest", "f.sortNewest"], ["active", "f.sortActive"], ["unanswered", "f.sortUnanswered"], ["liked", "f.sortLiked"]];
    return '<div class="qa-toolbar"><div class="tabs">' + tabs.map(pair =>
      '<button class="' + (qaTab === pair[0] ? "on" : "") + '" onclick="App.qa.tab(\'' + pair[0] + '\')">' + t(pair[1]) + '</button>').join("") + '</div>' +
      '<div class="qa-sort-wrap"><span class="qa-sort-label">' + t("f.sort") + '</span>' +
      '<div class="qa-sorts">' + sorts.map(pair =>
        '<button class="chip ' + (qaSort === pair[0] ? "on" : "") + '" onclick="App.qa.sort(\'' + pair[0] + '\')">' + t(pair[1]) + '</button>').join("") + '</div></div>' +
      '<select class="select qa-mobile-sort" aria-label="' + qaEsc(t("f.sort")) + '" onchange="App.qa.sort(this.value)">' +
      sorts.map(pair => '<option value="' + pair[0] + '"' + (qaSort === pair[0] ? ' selected' : '') + '>' + t(pair[1]) + '</option>').join("") + '</select></div>';
  }

  function qaChapterChips(courseId) {
    const chapters = App.chaptersOf(courseId), all = qaThreads(courseId);
    const countOf = cid => all.filter(th => th.chapterId === cid).length;
    return '<div class="qa-chapters"><button class="chip ' + (!qaChapter ? "on" : "") + '" onclick="App.qa.chapter(null)">' + t("f.allChapters") +
      ' <span class="qa-chip-n">' + num(all.length) + '</span></button>' +
      chapters.map(ch => '<button class="chip ' + (qaChapter === ch.id ? "on" : "") + '" onclick="App.qa.chapter(\'' + ch.id + '\')">' +
        num(ch.n) + '. ' + qaEsc(I18N.field(ch)) + ' <span class="qa-chip-n">' + num(countOf(ch.id)) + '</span></button>').join("") + '</div>';
  }

  /* mobile-only searchable chapter picker (reuses the themed cf-* dropdown) */
  function qaChapterPicker(courseId) {
    const chapters = App.chaptersOf(courseId), all = qaThreads(courseId);
    const countOf = cid => all.filter(th => th.chapterId === cid).length;
    const sel = qaChapter ? chapters.find(c => c.id === qaChapter) : null;
    const label = sel ? (num(sel.n) + ". " + I18N.field(sel)) : t("f.allChapters");
    const opt = (id, text, count, on) => '<button type="button" class="cf-option" data-id="' + qaEsc(id) + '" data-search="' + qaEsc(text) + '" aria-pressed="' + on + '" onclick="App.qa.pickChapter(this.dataset.id)">' +
      '<span>' + qaEsc(text) + '</span><span class="qa-chip-n">' + num(count) + '</span>' + (on ? ic("check") : '') + '</button>';
    return '<div class="qa-chapter-picker cf-picker">' +
      '<button type="button" id="qch-trigger" class="cf-trigger" aria-label="' + qaEsc(t("f.chapters") + ': ' + label) + '" aria-expanded="false" aria-controls="qch-panel" onclick="App.qa.toggleChapter()" onkeydown="App.qa.chapterKey(event)">' +
        '<span>' + qaEsc(label) + '</span>' + ic("chevronDown") + '</button>' +
      '<div class="cf-panel" id="qch-panel" hidden>' +
        '<div class="cf-search">' + ic("search") + '<input id="qch-search" type="search" autocomplete="off" aria-label="' + qaEsc(t("f.searchChapters")) + '" placeholder="' + qaEsc(t("f.searchChapters")) + '" oninput="App.qa.filterChapters(this.value)"></div>' +
        '<div class="cf-options"><div class="cf-group">' + opt("", t("f.allChapters"), all.length, !qaChapter) +
          chapters.map(ch => opt(ch.id, num(ch.n) + ". " + I18N.field(ch), countOf(ch.id), qaChapter === ch.id)).join("") + '</div></div>' +
        '<div class="cf-empty" role="status" hidden>' + t("f.noChaptersFound") + '</div>' +
      '</div></div>';
  }
  function closeChapterPicker() {
    const panel = document.getElementById("qch-panel"), trigger = document.getElementById("qch-trigger");
    if (panel && !panel.hidden) panel.hidden = true;
    if (trigger) { trigger.setAttribute("aria-expanded", "false"); trigger.classList.remove("open"); }
  }

  function qaEmpty() {
    const args = qcourse() ? "'" + qcourse() + "', " + (qaChapter ? "'" + qaChapter + "'" : "null") : "";
    const ask = args ? '<button class="btn btn-primary mt" onclick="App.qa.ask(' + args + ')">' + ic("plus") + t("f.askQuestion") + '</button>' : "";
    if (qaSort === "unanswered") return '<div class="empty">' + ic("checkCircle") + '<h3>' + t("f.stUnanswered") + '</h3><p class="small">' + t("f.stUnansweredSub") + '</p></div>';
    if (qaTab === "waiting") return '<div class="empty">' + ic("checkCircle") + '<h3>' + t("f.stUnanswered") + '</h3><p class="small">' + t("f.stUnansweredSub") + '</p></div>';
    if (qaTab === "answered") return '<div class="empty">' + ic("check") + '<h3>' + t("f.stAnswered") + '</h3><p class="small">' + t("f.stAnsweredSub") + '</p></div>';
    if (qaTab === "mine") return '<div class="empty">' + ic("user") + '<h3>' + t("f.stMine") + '</h3><p class="small">' + t("f.stMineSub") + '</p>' + ask + '</div>';
    const chapter = qaChapter ? App.chapter(qaChapter) : null;
    return '<div class="empty">' + ic("message") + '<h3>' + t(chapter ? "f.noChapterThreads" : "f.noCourseThreads") + '</h3>' +
      '<p class="small">' + t(chapter ? "f.noChapterThreadsSub" : "f.noCourseThreadsSub") + '</p>' + ask + '</div>';
  }

  /* course page — one "category" with chapter filters */
  function qaCoursePage(courseId) {
    const course = qaCourses().find(c => c.id === courseId);
    if (!course) {
      return '<div class="qa-page">' +
        '<div class="pl-center-head">' + App.pageHead(t("s.forum"), t("f.askSub")) + '</div>' +
        '<div class="empty">' + ic("info") + '<h3>' + t("f.notEnrolled") + '</h3>' +
        '<button class="btn btn-primary mt" onclick="App.go(\'qa\')">' + t("f.backQa") + '</button></div></div>';
    }
    if (qaCourse !== course.id) { qaCourse = course.id; App.store.set("qaCourse", course.id); }
    if (qaChapter && !App.chaptersOf(course.id).some(c => c.id === qaChapter)) qaChapter = null;
    const stats = qaStats(course.id);
    const scoped = qaChapter ? qaThreads(course.id).filter(th => th.chapterId === qaChapter) : qaThreads(course.id);
    const rows = qaFiltered(scoped);
    const askBtn = '<button class="btn btn-primary btn-sm" onclick="App.qa.ask(\'' + course.id + '\', ' + (qaChapter ? "'" + qaChapter + "'" : "null") + ')">' + ic("plus") + t("f.askQuestion") + '</button>';
    const heading = qaChapter ? I18N.field(App.chapter(qaChapter)) : t("f.allQuestions");
    return '<div class="qa-page">' +
      '<button class="btn btn-ghost btn-sm" onclick="App.go(\'qa\')">' + ic("arrowLeft") + t("f.backQa") + '</button>' +
      '<div class="pl-center-head">' + App.pageHead(qaEsc(I18N.field(course)), num(stats.questions) + ' ' + t(stats.questions === 1 ? "f.questionOne" : "f.questions") + ' · ' +
        num(stats.replies) + ' ' + t(stats.replies === 1 ? "f.replyOne" : "f.replyMany")) + '</div>' +
      '<div class="qa-ask-row">' + askBtn + '</div>' +
      '<div class="section-head"><h2>' + t("f.chapters") + '</h2></div>' +
      '<div class="qa-chapter-head">' + qaChapterChips(course.id) + qaChapterPicker(course.id) + '</div>' +
      qaSearchBox(course.id) +
      '<div class="section-head"><h2>' + qaEsc(heading) + '</h2></div>' + qaToolbar() +
      (rows.length ? '<div class="list">' + rows.map(qaThreadRow).join("") + '</div>' : qaEmpty()) + '</div>';
  }

  V.qa = function (p) {
    if (p && p[0] === "c" && p[1]) return qaCoursePage(p[1]);
    qaChapter = null;
    const list = qaCourses();
    if (!list.length) {
      return '<div class="qa-page">' +
        '<div class="pl-center-head">' + App.pageHead(t("s.forum"), t("f.askSub")) + '</div>' +
        '<div class="empty">' + ic("message") + '<h2>' + t("f.enrolFirst") + '</h2><p class="small">' + t("f.enrolFirstSub") + '</p>' +
        '<button class="btn btn-primary mt" onclick="App.go(\'courses\')">' + t("f.enrolCta") + '</button></div></div>';
    }
    const askBtn = '<button class="btn btn-primary btn-sm" onclick="App.qa.ask()">' + ic("plus") + t("f.askQuestion") + '</button>';
    return '<div class="qa-page">' +
      '<div class="pl-center-head">' + App.pageHead(t("s.forum"), t("f.askSub")) + '</div>' +
      '<div class="qa-ask-row">' + askBtn + '</div>' +
      qaSearchBox() +
      '<div class="section-head"><h2>' + t("p.myCourses") + '</h2></div>' + qaCourseCards() + recentQuestions(list) + '</div>';
  };
  function recentQuestions(courses) {
    const recent = courses.flatMap(c => qaThreads(c.id)).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0,3);
    if (!recent.length) return "";
    return '<div class="section-head"><h2>' + (I18N.getLang()==="bn" ? "সাম্প্রতিক প্রশ্ন" : "Recent questions") +
      '</h2></div><div class="list">' + recent.map(qaThreadRow).join("") + '</div>';
  };

  /* ---------- thread detail ---------- */
  function qaVoteBtn(kind, id, item) {
    const on = (item.votedBy || []).indexOf(me().id) > -1;
    return '<button type="button" class="qa-vote' + (on ? " on" : "") + '" data-vote="' + kind + ':' + id + '" aria-pressed="' + on + '" aria-label="' + qaEsc(t("f.upvote")) + '" onclick="App.qa.vote(\'' + kind + '\',\'' + id + '\',this)">' +
      ic("thumbsUp") + '<span>' + num(item.upvotes || 0) + '</span></button>';
  }

  function qaReplyCard(th, r, canAccept, parent) {
    const accepted = th.solvedReplyId === r.id;
    const reported = (r.reportedBy || []).indexOf(me().id) > -1;
    const canReply = !th.locked || qaStaff();
    const isOp = r.authorId && r.authorId === th.authorId;
    return '<div class="qa-reply' + (accepted ? " qa-accepted" : "") + '">' +
      '<div class="qa-reply-card">' +
        (parent ? '<div class="qa-replyto-label"><span class="qa-replyto-arrow" aria-hidden="true">↳</span>' + t("f.replyTo") + ' <b>@' + qaEsc(parent.author) + '</b></div>' : '') +
        '<div class="qa-reply-head">' +
          '<span class="qa-avatar" aria-hidden="true">' + qaEsc((r.author || "?")[0]) + '</span>' +
          '<span class="qa-reply-name">' + qaEsc(r.author) + '</span>' +
          (isOp ? '<span class="badge blue">OP</span>' : '') +
          (r.role === "TEACHER" ? '<span class="badge green">' + t("f.teacher") + '</span>' : '') +
          (r.official && r.role !== "TEACHER" ? '<span class="badge green">' + t("f.answer") + '</span>' : '') +
          (accepted ? '<span class="badge green qa-accepted-tag">' + ic("check") + ' ' + t("f.accepted") + '</span>' : '') +
          '<span class="qa-reply-time">' + qaAgo(r) + '</span>' +
        '</div>' +
        '<p class="qa-reply-text">' + qaEsc(I18N.field(r, "text")) + '</p>' +
        '<div class="qa-reply-foot">' + qaVoteBtn("reply", r.id, r) +
          '<button type="button" class="qa-link' + (reported ? " reported" : "") + '" data-report="reply:' + r.id + '" onclick="App.qa.report(\'reply\',\'' + r.id + '\',this)">' + ic("flag") + (reported ? t("f.reportDone") : t("f.report")) + '</button>' +
          (canReply ? '<button type="button" class="qa-link" onclick="App.qa.replyTo(\'' + r.id + '\')">' + ic("arrowRight") + t("f.replyBtn") + '</button>' : '') +
          (canAccept ? '<button type="button" class="qa-link qa-mark" onclick="App.qa.accept(\'' + th.id + '\',\'' + r.id + '\')">' + ic("check") + t(accepted ? "f.unmarkAnswer" : "f.markAnswer") + '</button>' : '') +
        '</div>' +
      '</div></div>';
  }

  /* recursive reply tree: each node renders its reply card, then its children with connector lines */
  function qaReplyNode(th, r, tree, canAccept, depth, parent) {
    const kids = tree.childrenOf[r.id] || [];
    return '<div class="qa-reply-node" data-depth="' + depth + '"' + (depth ? ' data-nested="1"' : '') + '>' +
      qaReplyCard(th, r, canAccept, parent) +
      (kids.length ? '<div class="qa-reply-children">' +
        kids.map(k => qaReplyNode(th, k, tree, canAccept, depth + 1, r)).join("") + '</div>' : '') +
      '</div>';
  }

  V["qa-thread"] = function (p) {
    const th = App.thread(p[0]); if (!th) return App.empty(t("f.noThread"));
    qaReplyTo = null;
    const replies = qaRepliesOf(th.id);
    const tree = qaReplyTree(th.id);
    const cid = th.courseId || "c1";
    /* students may only open threads from courses they are enrolled in */
    if (!qaStaff() && !qaCourses().some(c => c.id === cid)) {
      return '<div class="qa-thread-page">' + App.pageHead(t("s.forum"), t("f.askSub")) +
        '<div class="empty">' + ic("lock") + '<h3>' + t("f.notEnrolled") + '</h3>' +
        '<button class="btn btn-primary mt" onclick="App.go(\'qa\')">' + t("f.backQa") + '</button></div></div>';
    }
    const course = App.course(cid), ch = App.chapter(th.chapterId);
    const ls = th.lessonId ? App.lesson(th.lessonId) : null;
    const staff = qaStaff();
    const canAccept = staff || th.authorId === me().id;
    const reported = (th.reportedBy || []).indexOf(me().id) > -1;
    const back = staff ? "forum-inbox" : "qa/c/" + cid;
    const backLabel = staff ? t("t.forum") : t("f.backQa");
    const status = th.solvedReplyId ? ["f.solved", "green"] : th.status === "answered" ? ["f.answered", "green"] : ["f.waiting", "amber"];
    return '<div class="qa-thread-page"><button class="btn btn-ghost btn-sm" onclick="App.go(\'' + back + '\')">' + ic("arrowLeft") + backLabel + '</button>' +
      '<div class="qa-crumb mt-s">' +
        (course ? '<a class="qa-crumb-link" href="#/qa/c/' + cid + '">' + qaEsc(I18N.field(course)) + '</a><span>›</span>' : '') +
        '<span>' + qaEsc(ch ? I18N.field(ch) : "") + '</span>' + (ls ? '<span>›</span><span>' + qaEsc(I18N.field(ls)) + '</span>' : '') + '</div>' +
      '<div class="card p pad-l mt-s qa-thread-card"><div class="between wrap qa-thread-top" style="gap:8px">' +
        '<span class="badge ' + status[1] + '">' + t(status[0]) + '</span>' +
        '<div class="row wrap qa-thread-actions" style="gap:6px">' +
          (th.pinned ? '<span class="badge blue">' + t("f.pinned") + '</span>' : '') +
          (th.locked ? '<span class="badge gray">' + t("f.locked") + '</span>' : '') +
          (staff ? '<button class="btn btn-outline btn-sm" onclick="App.qa.pin(\'' + th.id + '\')">' + ic("bookmark") + t(th.pinned ? "f.unpin" : "f.pin") + '</button>' +
            '<button class="btn btn-outline btn-sm" onclick="App.qa.lock(\'' + th.id + '\')">' + ic("lock") + t(th.locked ? "f.unlock" : "f.lock") + '</button>' : '') +
        '</div></div>' +
        '<h2 class="mt qa-thread-title">' + qaEsc(I18N.field(th)) + '</h2>' +
        (th.body ? '<p class="qa-thread-body">' + qaEsc(I18N.field(th, "body")) + '</p>' : "") +
        '<div class="between wrap qa-post-meta"><div class="row">' +
          '<span class="avatar" style="width:34px;height:34px;font-size:12px">' + qaEsc((th.author || "?")[0]) + '</span>' +
          '<div><b class="small">' + qaEsc(th.author) + '</b><div class="tiny muted">' + qaAgo(th) + '</div></div></div>' +
          '<div class="row wrap" style="gap:10px">' + qaVoteBtn("thread", th.id, th) +
            '<button type="button" class="qa-link' + (reported ? " reported" : "") + '" data-report="thread:' + th.id + '" onclick="App.qa.report(\'thread\',\'' + th.id + '\',this)">' + t(reported ? "f.reportDone" : "f.report") + '</button>' +
          '</div></div></div>' +
      '<div class="qa-replies-head"><h2>' + ic("message") + ' ' + t("f.replies") + ' (' + num(replies.length) + ')</h2></div>' +
      (replies.length ? '<div class="qa-replies">' + tree.roots.map(r => qaReplyNode(th, r, tree, canAccept, 0, null)).join("") + '</div>'
        : '<div class="notice mt">' + ic("message") + ' ' + t("f.beFirst") + '</div>') +
      (th.locked ? '<div class="qa-locked mt">' + ic("lock") + ' ' + t("f.lockedNotice") + (staff ? ' ' + t("f.staffCanReply") : '') + '</div>' : '') +
      ((!th.locked || staff) ? '<div class="card p mt qa-composer"><div class="qa-replyto-chip" id="qa-replyto" hidden>' + t("f.replyTo") + ' <b id="qa-replyto-name"></b>' +
          '<button type="button" onclick="App.qa.cancelReply()" aria-label="' + t("a.cancel") + '">' + ic("close") + '</button></div>' +
          '<label class="label" for="qa-reply">' + t("f.replyBtn") + '</label>' +
          '<textarea class="textarea" id="qa-reply" placeholder="' + t("f.reply") + '"></textarea>' +
          '<div class="row mt-s"><button class="btn btn-primary" onclick="App.qa.reply(\'' + th.id + '\')">' + ic("send") + t("f.replyBtn") + '</button></div></div>' : '') + '</div>';
  };

  /* course → chapter → lesson cascade used by the ask-question modal */
  function qaScopeFields(courseId, chapterId, lessonId) {
    const list = qaCourses();
    const cid = list.some(c => c.id === courseId) ? courseId : (list[0] || {}).id;
    const chapters = cid ? App.chaptersOf(cid) : [];
    const chid = chapters.some(c => c.id === chapterId) ? chapterId : (chapters[0] || {}).id;
    const lessons = chid ? App.lessonsOf(chid) : [];
    const lid = lessons.some(l => l.id === lessonId) ? lessonId : "";
    const opt = (value, label, selected) => '<option value="' + qaEsc(value) + '"' + (selected ? " selected" : "") + '>' + qaEsc(label) + '</option>';
    const courseOpts = list.map(c => opt(c.id, I18N.field(c), c.id === cid)).join("");
    const chapterOpts = chapters.length ? chapters.map(c => opt(c.id, num(c.n) + ". " + I18N.field(c), c.id === chid)).join("")
      : '<option value="">' + t("f.noChapters") + '</option>';
    const lessonOpts = opt("", t("f.wholeChapter"), lid === "") + lessons.map(l => opt(l.id, I18N.field(l), l.id === lid)).join("");
    return '<div class="grid grid-2" style="gap:12px">' +
      '<div class="field"><label class="label" for="nk-course">' + t("f.courseLbl") + '</label><select class="select" id="nk-course" onchange="App.qa.courseChanged()">' + courseOpts + '</select></div>' +
      '<div class="field"><label class="label" for="nk-chapter">' + t("f.chapterLbl") + '</label><select class="select" id="nk-chapter" onchange="App.qa.chapterChanged()">' + chapterOpts + '</select></div></div>' +
      '<div class="field"><label class="label" for="nk-lesson">' + t("f.lessonLbl") + ' <span class="muted" style="font-weight:600">(' + t("f.optional") + ')</span></label>' +
      '<select class="select" id="nk-lesson"' + (lessons.length ? "" : " disabled") + '>' + lessonOpts + '</select></div>';
  }

  /* profile, settings and help: views-account.js */

  /* ============================ Student actions ============================ */
  App.student = {
    play() {
      const frame = document.getElementById("lesson-video");
      if (!frame) return;
      const on = frame.classList.toggle("playing");
      App.toast(on ? "Playing lesson video" : "Paused");
    },
    /* pause any real player + drop the placeholder back to its paused state */
    pauseLessonVideo() {
      document.querySelectorAll("video,audio").forEach(m => { try { if (!m.paused) m.pause(); } catch (e) {} });
      const frame = document.getElementById("lesson-video");
      if (frame) frame.classList.remove("playing");
    },
    /* mobile lesson-list drawer */
    toggleLessonDrawer() {
      const d = document.getElementById("lesson-drawer");
      if (!d) return;
      App.student.setLessonDrawer(!d.classList.contains("show"));
    },
    setLessonDrawer(open) {
      const d = document.getElementById("lesson-drawer"), b = document.getElementById("lesson-backdrop"), btn = document.querySelector(".lesson-list-btn");
      if (!d || open === d.classList.contains("show")) return;
      if (open) App.student.pauseLessonVideo();
      d.inert = !open;
      d.classList.toggle("show", open);
      if (b) b.classList.toggle("show", open);
      if (btn) btn.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("lesson-drawer-open", open);
      (open ? d.querySelector("button") : btn)?.focus({ preventScroll: true });
    },
    closeLessonDrawer() { App.student.setLessonDrawer(false); },
    ltab(btn, id) {
      if (btn) { btn.parentElement.querySelectorAll("button").forEach(b => b.classList.remove("on")); btn.classList.add("on"); }
      ["lp-notes", "lp-mcq", "lp-cq", "lp-res"].forEach(x => { const el = document.getElementById(x); if (el) el.hidden = (x !== id); });
    },
    toggleModels(keys) { keys.forEach(k => { const el = document.getElementById("cq-" + k); if (el) el.hidden = !el.hidden; }); },
    answer(i) {
      if (pq.answered) return; pq.answered = true;
      const q = I18N.question(pq.set[pq.i]);
      document.querySelectorAll("#pq-opts .opt").forEach((o, idx) => {
        o.classList.add("disabled");
        if (idx === q.correct) o.classList.add("right");
        else if (idx === i) o.classList.add("wrong");
      });
      if (i === q.correct) pq.score++;
      const fb = document.getElementById("pq-fb");
      pq.ans = pq.ans || {}; pq.ans[q.id] = i;
      fb.hidden = false; fb.textContent = t(i === q.correct ? "pr.correctMark" : "pr.wrongMark") + " " + q.explanation;
      fb.className = "notice mt " + (i === q.correct ? "ok" : "err");
    },
    nextQ() {
      if (!pq.answered) { App.toast(t("pr.pickFirst")); return; }
      const total = pq.set.length;
      if (pq.i < total - 1) { pq.i++; App.render(); }
      else {
        const sc = pq.score, ans = pq.ans || {};
        if (DB.practiceAttempts && Object.keys(ans).length) {
          const parts = pq.key.split("|"), ch = App.chapter(parts[2]);
          const title = t({ chapter: "p.modeChapter", book: "p.modeBook", "board-chapter": "p.modeBoardChapter", "board-book": "p.modeBoardBook" }[parts[1]] || "p.modeBook") + " " + t("p.mcqWord") + (ch ? " · " + I18N.field(ch) : "");
          DB.practiceAttempts.unshift({ id: "pa" + Date.now(), userId: me().id, kind: "set", key: pq.key, title, qids: Object.keys(ans), answers: ans, right: sc, total: Object.keys(ans).length, at: new Date().toISOString() });
          me().xp = (me().xp || 0) + sc * ((DB.settings.xp || {}).mcq || 0);
          App.dbSave();
        }
        pq = { i: 0, score: 0, answered: false, set: [], key: "" };
        App.toast(t("pr.doneToast").replace("{r}", num(sc)).replace("{n}", num(total))); App.go("practice");
      }
    },
    selfCheck(keys) { keys.forEach(k => { const el = document.getElementById("cq-" + k); if (el) el.hidden = false; }); App.toast(t("p.selfCheckToast")); },
    exFilter(k, v) { if (k === "d") exDiff = v; else exBoard = !exBoard; App.render(); },
    resetPq() { pq = { i: 0, score: 0, answered: false, set: [], key: "" }; },
    /* practice hub: switch the course the modes are scoped to */
    pickCourse(id) {
      setCourse(id);
      closeCourseFilter();
      App.render();
      const c = App.course(id);
      if (c) App.toast(t("p.course") + ": " + I18N.field(c));
    },
    /* searchable themed course dropdown */
    toggleCourseFilter() {
      const panel = document.getElementById("pc-course-panel");
      const trigger = document.getElementById("pc-course");
      if (!panel || !trigger) return;
      const willOpen = panel.hidden;
      panel.hidden = !willOpen;
      trigger.setAttribute("aria-expanded", String(willOpen));
      trigger.classList.toggle("open", willOpen);
      if (willOpen) {
        const input = document.getElementById("pc-course-search");
        if (input) { input.value = ""; App.student.filterCourses(""); setTimeout(() => input.focus(), 0); }
      }
    },
    filterCourses(q) {
      const panel = document.getElementById("pc-course-panel");
      if (!panel) return;
      const term = String(q || "").trim().toLowerCase();
      let shown = 0;
      panel.querySelectorAll(".cf-group").forEach(group => {
        let groupShown = 0;
        group.querySelectorAll(".cf-option").forEach(opt => {
          const hit = !term || (opt.dataset.search || "").toLowerCase().indexOf(term) > -1;
          opt.hidden = !hit;
          if (hit) { shown++; groupShown++; }
        });
        group.hidden = groupShown === 0;
      });
      const empty = panel.querySelector(".cf-empty");
      if (empty) empty.hidden = shown > 0;
    },
    courseTriggerKey(e) {
      const panel = document.getElementById("pc-course-panel");
      if (!panel) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (panel.hidden) App.student.toggleCourseFilter();
        else { const input = document.getElementById("pc-course-search"); if (input) input.focus(); }
        return;
      }
      if (e.key === "Escape" && !panel.hidden) { e.preventDefault(); closeCourseFilter(); }
    },
    setLb(v) { me().profile = me().profile || {}; me().profile.leaderboard = v; App.dbSave(); App.toast(t("lb.saved")); App.render(); },
    courseFilter: () => courseFilter(),
    sectionBlocks: cqFirst => (cqFirst ? ["cq", "mcq"] : ["mcq", "cq"]).map(sectionBlock).join("")
  };

  /* ============================ Q&A actions ============================ */
  App.qa = {
    tab(k) { qaTab = ["all", "mine", "answered", "waiting"].indexOf(k) > -1 ? k : "all"; App.render(); },
    sort(k) { qaSort = ["newest", "active", "unanswered", "liked"].indexOf(k) > -1 ? k : "newest"; App.render(); },
    chapter(id) { qaChapter = id || null; App.render(); },
    /* searchable themed chapter dropdown (mobile) */
    pickChapter(id) {
      closeChapterPicker();
      qaChapter = id || null;
      App.render();
    },
    toggleChapter() {
      const panel = document.getElementById("qch-panel");
      const trigger = document.getElementById("qch-trigger");
      if (!panel || !trigger) return;
      const willOpen = panel.hidden;
      panel.hidden = !willOpen;
      trigger.setAttribute("aria-expanded", String(willOpen));
      trigger.classList.toggle("open", willOpen);
      if (willOpen) {
        const input = document.getElementById("qch-search");
        if (input) { input.value = ""; App.qa.filterChapters(""); setTimeout(() => input.focus(), 0); }
      }
    },
    filterChapters(q) {
      const panel = document.getElementById("qch-panel");
      if (!panel) return;
      const term = String(q || "").trim().toLowerCase();
      let shown = 0;
      panel.querySelectorAll(".cf-group").forEach(group => {
        let groupShown = 0;
        group.querySelectorAll(".cf-option").forEach(opt => {
          const hit = !term || (opt.dataset.search || "").toLowerCase().indexOf(term) > -1;
          opt.hidden = !hit;
          if (hit) { shown++; groupShown++; }
        });
        group.hidden = groupShown === 0;
      });
      const empty = panel.querySelector(".cf-empty");
      if (empty) empty.hidden = shown > 0;
    },
    chapterKey(e) {
      const panel = document.getElementById("qch-panel");
      if (!panel) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (panel.hidden) App.qa.toggleChapter();
        else { const input = document.getElementById("qch-search"); if (input) input.focus(); }
        return;
      }
      if (e.key === "Escape" && !panel.hidden) { e.preventDefault(); closeChapterPicker(); }
    },
    openThread(id) {
      const panel = document.getElementById("qa-search-panel");
      if (panel) { panel.hidden = true; panel.innerHTML = ""; }
      App.go("qa-thread/" + id);
    },
    /* search across enrolled courses, or just the scoped course when the box sets data-scope */
    search(q) {
      const panel = document.getElementById("qa-search-panel");
      if (!panel) return;
      const term = String(q || "").trim().toLowerCase();
      if (!term) { panel.hidden = true; panel.innerHTML = ""; return; }
      const box = document.querySelector(".qa-search[data-scope]");
      const scopeCid = box ? box.dataset.scope : null;
      const cids = scopeCid ? [scopeCid] : qaCourses().map(c => c.id);
      const hits = DB.threads.filter(th => cids.indexOf(th.courseId || "c1") > -1 &&
        (!scopeCid || !qaChapter || th.chapterId === qaChapter) &&
        [th.title, th.body, I18N.field(th), I18N.field(th, "body")].some(v => v && v.toLowerCase().includes(term))).slice(0, 8);
      panel.innerHTML = hits.length ? hits.map(qaSearchHit).join("") : '<div class="qa-search-empty">' + t("f.noSearch") + '</div>';
      panel.hidden = false;
    },
    searchKey(e) {
      if (e.key === "Escape") {
        const panel = document.getElementById("qa-search-panel");
        if (panel) panel.hidden = true;
        e.stopPropagation();
      }
    },
    /* ask-question modal with a course › chapter › lesson cascade */
    ask(courseId, chapterId) {
      const list = qaCourses();
      if (!list.length) { App.toast(t("f.enrolFirst")); return; }
      const cid = (courseId && list.some(c => c.id === courseId)) ? courseId : (qcourse() || list[0].id);
      App.modal({
        title: t("f.askQuestion"),
        body: '<div class="field"><label class="label">' + t("f.titleLbl") + '</label><input class="input" id="nk-title" placeholder="' + qaEsc(t("f.titlePh")) + '"></div>' +
          '<div id="qa-scope">' + qaScopeFields(cid, chapterId || null, null) + '</div>' +
          '<div class="field"><label class="label" for="nk-body">' + t("f.detailsLbl") + '</label><textarea class="textarea" id="nk-body" placeholder="' + qaEsc(t("f.detailsPh")) + '"></textarea></div>' +
          '<div class="upload">' + ic("upload") + '<div class="small mt-s">' + t("f.attach") + '</div></div>',
        footer: '<button class="btn btn-outline" onclick="App.closeModal()">' + t("a.cancel") + '</button>' +
          '<button class="btn btn-primary" onclick="App.qa.postQ()">' + t("f.post") + '</button>'
      });
      const key = App.personalKey("draft:qask"), draft = App.store.get(key, null);
      if (draft) {
        document.getElementById("nk-title").value = draft.title || "";
        document.getElementById("nk-body").value = draft.text || "";
      }
      const box = document.querySelector(".modal"), note = document.createElement("small");
      note.className = "draft-status"; note.setAttribute("role", "status");
      if (draft) note.textContent = t("x.draft");
      box.querySelector(".modal-body").append(note);
      box.addEventListener("input", function () {
        const e = box.querySelector(".field-feedback"); if (e) e.remove();
        const title = document.getElementById("nk-title").value.trim(), text = document.getElementById("nk-body").value;
        const ok = title || text ? App.store.set(key, { title, text, cid }) : App.store.del(key);
        note.textContent = !ok ? t("x.storage") : title || text ? t("x.draft") : "";
      });
    },
    courseChanged() {
      const sel = document.getElementById("nk-course"), box = document.getElementById("qa-scope");
      if (!sel || !box) return;
      box.innerHTML = qaScopeFields(sel.value, null, null);
    },
    chapterChanged() {
      const course = document.getElementById("nk-course"), sel = document.getElementById("nk-chapter"), box = document.getElementById("qa-scope");
      if (!course || !sel || !box) return;
      box.innerHTML = qaScopeFields(course.value, sel.value, null);
    },
    postQ() {
      const val = id => (document.getElementById(id) || {}).value || "";
      const title = val("nk-title").trim();
      const courseId = val("nk-course"), chapterId = val("nk-chapter"), lessonId = val("nk-lesson") || null;
      if (!title) return App.fieldError("nk-title", "f.needTitle");
      if (!courseId) return App.fieldError("nk-course", "f.needCourse");
      if (!chapterId) return App.fieldError("nk-chapter", "f.needChapter");
      const u = me();
      DB.threads.unshift({
        id: "th" + Date.now(), courseId, chapterId, lessonId, title, body: val("nk-body"),
        author: u.name, authorId: u.id, createdAt: new Date().toISOString(), time: t("f.justNow"),
        replies: 0, upvotes: 0, votedBy: [], reportedBy: [],
        pinned: false, locked: false, solvedReplyId: null, solved: false, status: "waiting", reported: false
      });
      qaCourse = courseId; qaTab = "mine"; qaChapter = null; qaSort = "newest";
      try { App.store.set("qaCourse", courseId); } catch (e) {}
      App.store.del(App.personalKey("draft:qask"));
      App.forumSave();
      App.closeModal(); App.toast(t("f.posted")); App.go("qa/c/" + courseId);
    },
    reply(tid) {
      const el = document.getElementById("qa-reply"), text = el ? el.value.trim() : "";
      if (!text) return App.fieldError("qa-reply", "f.replyEmpty");
      const th = App.thread(tid); if (!th) return;
      const u = me(), staff = isStaffRole(u.role);
      if (th.locked && !staff) { App.toast(t("f.lockedNotice")); return; }
      DB.threadReplies.push({
        id: "tr" + Date.now(), threadId: tid, author: u.name, authorId: u.id,
        role: staff ? "TEACHER" : "STUDENT", official: staff, text,
        createdAt: new Date().toISOString(), time: t("f.justNow"),
        parentId: qaReplyTo || null, upvotes: 0, votedBy: [], reportedBy: []
      });
      th.replies = qaReplyCount(tid);
      if (staff && !th.solvedReplyId) th.status = "answered";
      qaReplyTo = null;
      App.store.del(App.personalKey("draft:reply:" + tid));
      App.forumSave();
      App.toast(t("f.replyPosted"));
      App.render();
    },
    replyTo(rid) {
      const r = DB.threadReplies.find(x => x.id === rid); if (!r) return;
      qaReplyTo = rid;
      const chip = document.getElementById("qa-replyto");
      const name = document.getElementById("qa-replyto-name");
      if (name) name.textContent = "@" + r.author;
      if (chip) chip.hidden = false;
      const box = document.getElementById("qa-reply");
      if (box) box.focus();
    },
    cancelReply() {
      qaReplyTo = null;
      const chip = document.getElementById("qa-replyto");
      if (chip) chip.hidden = true;
    },
    vote(kind, id, btn) {
      const item = kind === "thread" ? App.thread(id) : DB.threadReplies.find(r => r.id === id);
      if (!item) return;
      const uid = me().id;
      item.votedBy = Array.isArray(item.votedBy) ? item.votedBy : [];
      const at = item.votedBy.indexOf(uid);
      if (at > -1) { item.votedBy.splice(at, 1); item.upvotes = Math.max(0, (item.upvotes || 0) - 1); }
      else { item.votedBy.push(uid); item.upvotes = (item.upvotes || 0) + 1; }
      if (btn) {
        const on = at < 0;
        btn.classList.toggle("on", on);
        btn.setAttribute("aria-pressed", String(on));
        const span = btn.querySelector("span");
        if (span) span.textContent = num(item.upvotes || 0);
      }
      App.forumSave();
    },
    accept(tid, rid) {
      const th = App.thread(tid); if (!th) return;
      if (th.solvedReplyId === rid) { th.solvedReplyId = null; th.solved = false; App.toast(t("f.unmarkedAnswer")); }
      else { th.solvedReplyId = rid; th.solved = true; th.status = "answered"; App.toast(t("f.markedAnswer")); }
      App.forumSave();
      App.render();
    },
    pin(tid) {
      const th = App.thread(tid); if (!th) return;
      th.pinned = !th.pinned;
      App.toast(t(th.pinned ? "f.pinnedOn" : "f.unpinned"));
      App.forumSave(); App.render();
    },
    lock(tid) {
      const th = App.thread(tid); if (!th) return;
      th.locked = !th.locked;
      App.toast(t(th.locked ? "f.lockedOn" : "f.unlocked"));
      App.forumSave(); App.render();
    },
    report(kind, id, btn) {
      const item = kind === "thread" ? App.thread(id) : DB.threadReplies.find(r => r.id === id);
      if (!item) return;
      item.reportedBy = Array.isArray(item.reportedBy) ? item.reportedBy : [];
      const uid = me().id;
      if (item.reportedBy.indexOf(uid) > -1) { App.toast(t("f.reportDone")); return; }
      item.reportedBy.push(uid);
      if (kind === "thread") item.reported = true;
      if (btn) { btn.classList.add("reported"); btn.textContent = t("f.reportDone"); }
      App.forumSave();
      App.toast(t("f.reported"));
    }
  };

  /* close the course picker and search panel on outside click / Escape */
  document.addEventListener("click", function (e) {
    if (!(e.target.closest && e.target.closest(".cf-picker"))) { closeCourseFilter(); closeChapterPicker(); }
    if (!(e.target.closest && e.target.closest(".qa-search"))) {
      const panel = document.getElementById("qa-search-panel");
      if (panel && !panel.hidden) panel.hidden = true;
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeCourseFilter(); closeChapterPicker(); App.student.closeLessonDrawer(); }
  });

  /* Chapter ring cards: start the conic border exactly at the top-right corner.
     A fixed 45deg only hits the corner on a square card; wide cards need atan(w/h). */
  function syncChapterRings() {
    const cards = document.querySelectorAll(".ch-card");
    for (let i = 0; i < cards.length; i++) {
      const el = cards[i], r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const a = Math.atan2(r.width / 2, r.height / 2) * 180 / Math.PI;
      el.style.setProperty("--a", a.toFixed(2) + "deg");
    }
  }
  App.afterRender(syncChapterRings);
  /* reply drafts stay on this student's device until they post or clear them */
  App.afterRender(function () {
    const field = document.getElementById("qa-reply"), th = /^#\/qa-thread\/(.+)/.exec(location.hash);
    if (field && th) App.draft(field, "reply:" + th[1], () => ({ threadId: th[1] }));
  });
  let _chRingRaf = 0;
  window.addEventListener("resize", function () {
    if (_chRingRaf) cancelAnimationFrame(_chRingRaf);
    _chRingRaf = requestAnimationFrame(function () { _chRingRaf = 0; syncChapterRings(); });
  });
})();

