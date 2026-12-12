/* ============================================================
 * views-exams.js — Phase 2: weekly exams (locked / open / practice run),
 * MCQ part with resume after a dropped connection, Part 2 CQ photo upload,
 * results with rank movement + solutions + by-topic scores, CQ result,
 * staff CQ evaluation feeding the result, result approval
 * ============================================================ */
(function () {
  const V = App.Views, ic = App.icon, num = window.n_;
  const t = k => window.t(k);
  const me = () => App.state.user;
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const val = id => ((document.getElementById(id) || {}).value || "");
  const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => v && v[k] != null ? (typeof v[k] === "number" ? num(v[k]) : esc(v[k])) : m);
  const loc = () => (I18N.getLang() === "bn" ? "bn-BD" : "en-GB");
  const nowIso = () => new Date().toISOString();
  const D = iso => new Date(String(iso).length <= 10 ? iso + "T00:00" : iso);
  const fmtDay = iso => D(iso).toLocaleDateString(loc(), { weekday: "long" });
  const fmtTime = iso => D(iso).toLocaleTimeString(I18N.getLang() === "bn" ? "bn-BD" : "en-US", { hour: "numeric", minute: "2-digit" });
  const fmtDate = iso => D(iso).toLocaleDateString(loc(), { weekday: "short", day: "numeric", month: "short" });
  const fmtDT = iso => D(iso).toLocaleDateString(loc(), { day: "numeric", month: "short" }) + " · " + fmtTime(iso);
  const mmss = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return num(("0" + Math.floor(s / 60)).slice(-2) + ":" + ("0" + (s % 60)).slice(-2)); };
  const backBtn = (route, label) => '<button class="btn btn-ghost btn-sm" onclick="App.go(\'' + route + '\')">' + ic("arrowLeft") + label + '</button>';

  const Q = id => DB.questions.find(q => q.id === id) || {};
  const CQ = id => DB.cqQuestions.find(c => c.id === id);
  const examOf = id => DB.exams.find(e => e.id === id);
  const maxOf = e => (e.mcqMarks || 0) + (e.cqMarks || 0);
  const lessonTitle = id => (App.lesson(id) || {}).title || "";
  const nameOf = id => (DB.users.find(u => u.id === id) || DB.leaderboard.find(l => l.studentId === id) || { name: t("q.student") }).name;
  const byTimeDesc = (a, b) => new Date(b.submittedAt || 0) - new Date(a.submittedAt || 0);
  const myResults = () => DB.results.filter(r => me() && r.studentId === me().id).sort(byTimeDesc);
  const myResult = (eid, practice) => myResults().find(r => r.examId === eid && !!r.practice === !!practice);
  const scriptOf = r => DB.cqScripts.find(s => s.resultId === r.id);
  const enrolledIn = cid => App.myEnrollments().some(e => e.courseId === cid);
  function examWindow(e) {
    const from = D(e.windowFrom).getTime(), to = D(e.windowTo).getTime(), now = Date.now();
    return { from, to, open: now >= from && now <= to, before: now < from, after: now > to };
  }
  const STATE = { MCQ_GRADED: ["xm.stCqTodo", "amber"], CQ_PENDING: ["xm.stAwaiting", "amber"], CQ_IN_PROGRESS: ["xm.stMarking", "blue"],
    AWAITING_APPROVAL: ["xm.stApproval", "purple"], PUBLISHED: ["xm.stPublished", "green"] };
  const stateBadge = r => { const s = STATE[r.state] || STATE.CQ_PENDING; return '<span class="badge ' + s[1] + '">' + t(s[0]) + '</span>'; };
  const kindLabel = r => r.demo ? t("s.demo") : r.practice ? t("xm.practiceRun") : t("xm.weekly");

  /* ---------- in-progress attempt (kept on the device so a dropped connection can resume) ---------- */
  const RUN = "examRun";
  const run = () => App.store.get(RUN, null);
  const setRun = r => { if (r) App.store.set(RUN, r); else App.store.del(RUN); };

  /* ---------- publishing a result: total, rank against the batch, movement since the last exam ---------- */
  function publish(r, actor) {
    const e = examOf(r.examId);
    r.total = (r.mcqScore || 0) + (r.cqScore || 0);
    r.maxTotal = maxOf(e);
    r.state = "PUBLISHED"; r.publishedAt = nowIso(); r.approvedBy = actor || (me() || {}).name || "";
    if (!r.practice && e.kind === "weekly") {
      const others = e.cohort || [];
      r.takers = others.length + 1;
      r.rank = 1 + others.filter(x => x > r.total).length;
      const prev = DB.results.filter(x => x.id !== r.id && x.studentId === r.studentId && !x.practice && x.state === "PUBLISHED" && x.rank &&
        examOf(x.examId) && D(examOf(x.examId).windowFrom) < D(e.windowFrom)).sort((a, b) => D(examOf(b.examId).windowFrom) - D(examOf(a.examId).windowFrom))[0];
      if (prev) { r.prevRank = prev.rank; r.prevExamId = prev.examId; }
    }
    App.notify(r.studentId, "result", "nt.resultT", "nt.resultB", { exam: e.title, n: r.total, m: r.maxTotal }, "result/" + r.id);
  }
  App.exams = { publish };

  /* ======================= weekly exams list ======================= */
  V["weekly-exams"] = function () {
    const head = '<div class="pl-center-head mc-band">' + App.pageHead(t("s.weekly"), t("xm.sub")) + '</div>';
    const courses = App.myEnrollments().map(e => e.courseId);
    const list = DB.exams.filter(e => e.kind === "weekly" && courses.indexOf(e.courseId) > -1);
    if (!list.length) return '<div class="wk-page">' + head + '<div class="empty">' + ic("calendar") + '<h3>' + t(courses.length ? "xm.noneCourse" : "xm.enrollFirst") + '</h3>' +
      '<p class="small">' + t(courses.length ? "xm.noneCourseSub" : "xm.enrollFirstSub") + '</p><div class="row wrap mt" style="justify-content:center;gap:10px">' +
      (courses.length ? '<button class="btn btn-primary" onclick="App.go(\'demo-exams\')">' + t("s.demo") + '</button>'
        : '<button class="btn btn-primary" onclick="App.go(\'courses\')">' + t("d.browseCourses") + '</button>') + '</div></div></div>';
    const next = list.filter(e => D(e.windowTo) >= Date.now()).sort((a, b) => D(a.windowFrom) - D(b.windowFrom))[0];
    const past = list.filter(e => D(e.windowTo) < Date.now()).sort((a, b) => D(b.windowFrom) - D(a.windowFrom));
    const r = run();

    let nextCard = "";
    if (next) {
      const w = examWindow(next), res = myResult(next.id, false), days = Math.ceil((w.from - Date.now()) / 864e5);
      const topics = [...new Set(next.qids.map(q => Q(q).lessonId).filter(Boolean))].map(lessonTitle).join(", ");
      const badge = w.open ? '<span class="badge red">● ' + t("xm.openNow") + '</span>'
        : '<span class="badge amber">' + (days <= 0 ? t("xm.today") : days === 1 ? t("xm.tomorrow") : fill(t("xm.inDays"), { n: days })) + '</span>';
      let main;
      if (res) main = '<button class="btn btn-primary" onclick="App.go(\'result/' + res.id + '\')">' + t("xm.viewResult") + ' ' + ic("arrowRight") + '</button>';
      else if (r && r.examId === next.id && !r.practice) main = '<button class="btn btn-primary" onclick="App.go(\'exam/' + next.id + '\')">' + ic("refresh") + t("xm.resume") + '</button>';
      else if (w.open) main = '<button class="btn btn-primary" onclick="App.go(\'exam/' + next.id + '\')">' + t("ex.start") + ' ' + ic("arrowRight") + '</button>';
      else main = '<button class="btn btn-soft" aria-disabled="true" onclick="App.ex.locked(\'' + next.id + '\')">' +
        ic("lock") + fill(t("xm.opensAt"), { day: fmtDay(next.windowFrom), time: fmtTime(next.windowFrom) }) + '</button>';
      nextCard = '<div class="card p pad-l exam-overview wk-card"><div class="between"><div class="eyebrow">' + t("xm.next") + '</div>' + badge + '</div>' +
        '<h2 class="mt-s">' + esc(next.title) + '</h2>' +
        '<p class="wk-next-meta">' + fmtDate(next.windowFrom) + ' · ' + fmtTime(next.windowFrom) + ' · ' +
          fill(t("xm.qMix"), { n: next.qids.length, m: next.cqId ? 1 : 0 }) + ' · ' +
          fill(t("xm.timeMix"), { n: next.mcqMins, m: next.cqMins || 0 }) + '</p>' +
        '<p class="small mt-s">' + fill(t("xm.covers"), { topics }) + '</p>' +
        '<div class="row wrap mt" style="gap:10px">' + main +
          (res ? '' : '<button class="btn btn-outline" onclick="App.go(\'exam/' + next.id + '/practice\')">' + t("xm.practiceTry") + '</button>') + '</div>' +
        (!res && !w.open ? '<p class="tiny muted mt-s">' + t("xm.practiceNote") + '</p>' : '') + '</div>';
    }
    const rules = '<div class="card p pad-l wk-card"><h3>' + t("xm.rules") + '</h3><div class="stack mt-s small">' +
      ["xm.r1", "xm.r2", "xm.r3", "xm.r4", "xm.r5"].map(k => '<div class="row" style="align-items:flex-start"><span style="color:var(--green)">' + ic("check") + '</span><span>' + t(k) + '</span></div>').join("") + '</div></div>';

    const rows = past.map(e => {
      const res = myResult(e.id, false), pub = res && res.state === "PUBLISHED";
      const move = pub ? moveBadge(res) : "";
      const meta = fmtDate(e.windowFrom) +
        (pub ? ' · ' + num(res.total) + ' / ' + num(res.maxTotal) + (res.rank ? ' · ' + t("xm.rank") + ' ' + num(res.rank) + ' / ' + num(res.takers) : '') : '');
      const end = '<span class="wk-row-end">' + (pub ? move : res ? stateBadge(res) : '<span class="badge gray">' + t("xm.missed") + '</span>') +
        (res ? '<span class="pl-chev" aria-hidden="true">' + ic("chevronRight") + '</span>' : '') + '</span>';
      const inner = '<span class="pl-row-t"><b>' + esc(e.title) + '</b><small>' + meta + '</small></span>' + end;
      return res
        ? '<button type="button" class="pl-row wk-row" onclick="App.go(\'result/' + res.id + '\')">' + inner + '</button>'
        : '<div class="pl-row wk-row is-dim">' + inner + '</div>';
    }).join("");
    const practice = myResults().filter(x => x.practice && !x.demo);
    return '<div class="wk-page">' + head +
      '<div class="wk-top">' + (nextCard || '<div class="card p pad-l wk-card">' + App.empty(t("xm.noNext")) + '</div>') + rules + '</div>' +
      '<button type="button" class="pl-row wk-lb" onclick="App.go(\'leaderboard\')"><span class="pl-ic">' + ic("trophy") + '</span>' +
        '<span class="pl-row-t"><b>' + t("s.leaderboard") + '</b><small>' + t("xm.lbSub") + '</small></span>' +
        '<span class="pl-chev" aria-hidden="true">' + ic("chevronRight") + '</span></button>' +
      '<div class="section-head"><h2>' + t("xm.past") + '</h2></div>' +
      (past.length ? '<div class="wk-rows">' + rows + '</div>' : App.empty(t("xm.noPast"))) +
      (practice.length ? '<div class="section-head"><h2>' + t("xm.practiceRuns") + '</h2></div><div class="list wk-practice">' + practice.map(resultRow).join("") + '</div>' : '') +
      '</div>';
  };
  function moveBadge(r) {
    if (!r.prevRank || !r.rank) return "";
    const d = r.prevRank - r.rank;
    return d > 0 ? '<span class="badge green">▲ ' + num(d) + '</span>' : d < 0 ? '<span class="badge red">▼ ' + num(-d) + '</span>' : '<span class="badge gray">—</span>';
  }

  /* ======================= exam: intro, take, part 2 ======================= */
  V.exam = function (p) {
    const e = examOf(p[0]);
    if (!e) return backBtn("weekly-exams", t("s.weekly")) + App.empty(t("xm.notFound"), '<button class="btn btn-primary" onclick="App.go(\'weekly-exams\')">' + t("s.weekly") + '</button>');
    if (p[1] === "part2") return part2(e, p[2]);
    const r = run();
    if (r && r.examId === e.id) return take(e, r);
    return intro(e, p[1] === "practice" || e.kind === "demo");
  };
  function intro(e, practice) {
    const demo = e.kind === "demo";
    const back = backBtn(demo ? "demo-exams" : "weekly-exams", t(demo ? "s.demo" : "s.weekly"));
    let head = App.pageHead(t("ex.instruction"), esc(e.title) + (practice && !demo ? ' · ' + t("xm.practiceRun") : ''));
    if (!demo && !enrolledIn(e.courseId)) return back + head + '<div class="empty">' + ic("lock") + '<h3>' + t("xm.enrollFirst") + '</h3>' +
      '<button class="btn btn-primary mt" onclick="App.go(\'course/' + e.courseId + '\')">' + t("c.enrollNow") + '</button></div>';
    const other = run();
    if (other && other.examId !== e.id) { const oe = examOf(other.examId) || {}; return back + head + '<div class="card p pad-l"><h3>' + t("xm.otherRunning") + '</h3><p class="small mt-s">' + esc(oe.title || "") + '</p>' +
      '<button class="btn btn-primary mt" onclick="App.go(\'exam/' + other.examId + '\')">' + ic("refresh") + t("xm.resume") + '</button></div>'; }
    if (demo) {
      const sets = e.sets || ["A", "B", "C"], tries = myResults().filter(x => x.examId === e.id);
      if (tries.length >= sets.length) return back + head + '<div class="card p pad-l"><h3>' + t("dm.reviewOnly") + '</h3><div class="row wrap mt" style="gap:10px">' +
        '<button class="btn btn-primary" onclick="App.go(\'demo-exams\')">' + t("s.demo") + '</button><button class="btn btn-outline" onclick="App.go(\'result/' + tries[0].id + '\')">' + t("a.review") + '</button></div></div>';
      head += '<div class="notice mb">' + ic("info") + ' ' + t("dm.set").replace("{n}", sets[tries.length]) + ' · ' + t("dm.bestCounts") + '</div>';
    }
    const w = examWindow(e), res = myResult(e.id, false);
    if (!practice && res) return back + head + '<div class="card p pad-l"><div class="row" style="gap:14px"><span class="tile green">' + ic("check") + '</span><div class="grow"><h3>' + t("xm.taken") + '</h3>' +
      '<p class="small mt-s">' + t("xm.takenSub") + '</p></div></div><div class="row wrap mt" style="gap:10px"><button class="btn btn-primary" onclick="App.go(\'result/' + res.id + '\')">' + t("xm.viewResult") + '</button>' +
      '<button class="btn btn-outline" onclick="App.go(\'exam/' + e.id + '/practice\')">' + t("xm.practiceTry") + '</button></div></div>';
    if (!practice && !w.open) return back + head + '<div class="card p pad-l"><div class="row" style="gap:14px"><span class="tile amber">' + ic("lock") + '</span><div class="grow"><h3>' +
      fill(t(w.before ? "xm.opensAt" : "xm.closed"), { day: fmtDay(e.windowFrom), time: fmtTime(e.windowFrom) }) + '</h3><p class="small mt-s">' + t(w.before ? "xm.lockedSub" : "xm.closedSub") + '</p></div></div>' +
      '<div class="row wrap mt" style="gap:10px"><button class="btn btn-primary" onclick="App.go(\'exam/' + e.id + '/practice\')">' + t("xm.practiceTry") + '</button>' +
      '<button class="btn btn-outline" onclick="App.go(\'weekly-exams\')">' + t("s.weekly") + '</button></div></div>';
    const rules = ["xm.r1", "xm.r2", "xm.r3"].concat(e.cqId ? ["xm.r4"] : []).concat(practice ? ["xm.rPractice"] : ["xm.r5"]);
    return back + head +
      '<div class="grid grid-4 mb">' + App.stat(t("xm.questions"), fill(t("xm.qMix"), { n: e.qids.length, m: e.cqId ? 1 : 0 })) +
        App.stat(t("xm.time"), fill(t("xm.timeMix"), { n: e.mcqMins, m: e.cqMins || 0 })) + App.stat(t("xm.marks"), num(maxOf(e))) +
        App.stat(t("xm.attempts"), practice ? t("xm.unlimited") : num(1)) + '</div>' +
      '<div class="grid grid-2" style="align-items:start"><div class="card p pad-l"><h3>' + t("xm.rules") + '</h3><div class="stack mt-s small">' +
        rules.map(k => '<div class="row" style="align-items:flex-start"><span style="color:var(--green)">' + ic("check") + '</span><span>' + t(k) + '</span></div>').join("") + '</div>' +
        '<div class="notice warn mt">' + ic("alert") + ' ' + t("xm.noChange") + '</div>' +
        '<button class="btn btn-primary btn-lg btn-block mt" onclick="App.ex.start(\'' + e.id + '\',' + (practice ? "true" : "false") + ')">' + t("ex.start") + ' ' + ic("arrowRight") + '</button></div>' +
      '<div class="card p pad-l"><h3>' + t(e.cqId ? "xm.twoParts" : "xm.onePart") + '</h3><div class="list mt-s">' +
        '<div class="li"><span class="tile sm">' + num(1) + '</span><div class="grow"><div class="li-t">' + t("xm.part1") + '</div><div class="li-s">' + fill(t("xm.part1Sub"), { n: e.qids.length, m: e.mcqMins }) + '</div></div></div>' +
        (e.cqId ? '<div class="li"><span class="tile sm">' + num(2) + '</span><div class="grow"><div class="li-t">' + t("xm.part2") + '</div><div class="li-s">' + fill(t("xm.part2Sub"), { n: e.cqMins }) + '</div></div></div>' : '') +
        '</div>' + (practice ? '<div class="notice mt">' + ic("info") + ' ' + t("xm.practiceNote") + '</div>' : '<div class="notice mt">' + ic("info") + ' ' + fill(t("xm.window"), { from: fmtTime(e.windowFrom), to: fmtTime(e.windowTo) }) + '</div>') +
      '</div></div>';
  }
  function take(e, r) {
    const left = r.endsAt - Date.now();
    if (left <= 0) { setTimeout(() => App.ex.submit(true), 0); return '<div class="empty">' + ic("clock") + '<h3>' + t("xm.timeUp") + '</h3></div>'; }
    const total = e.qids.length, answered = Object.keys(r.answers).filter(k => r.answers[k] != null).length;
    const q = Q(e.qids[r.cur]), last = r.cur === total - 1;
    return '<div class="between wrap mb" style="gap:10px"><span class="badge ' + (r.practice ? "gray" : "red") + '">' + (r.practice ? kindLabel({ practice: 1, demo: e.kind === "demo" }) : '● ' + t("xm.live")) + '</span>' +
        '<span class="timer-pill' + (left < 60000 ? " warn" : "") + '" id="ex-timer" role="timer" aria-label="' + esc(t("ex.timeLeft")) + '">' + ic("clock") + '<span>' + mmss(left) + '</span></span></div>' +
      '<h1 class="page-title">' + esc(e.title) + '</h1>' + (e.cqId ? '<div class="page-sub">' + t("xm.part1") + ' · ' + t("xm.thenCq") + '</div>' : '') +
      '<div class="between mt mb-s"><b>' + t("ex.question") + ' ' + num(r.cur + 1) + ' <span class="muted">/ ' + num(total) + '</span></b><span class="small muted">' + fill(t("xm.answeredN"), { n: answered, m: total }) + '</span></div>' +
      '<div class="progress mb"><i style="width:' + Math.round(answered / total * 100) + '%"></i></div>' +
      '<div class="grid" style="grid-template-columns:1.6fr 1fr;align-items:start">' +
      '<div class="card p pad-l"><span class="badge blue">MCQ</span><h2 class="mt">' + esc(q.text) + '</h2>' +
        '<div class="stack mt">' + (q.options || []).map((o, i) => '<div class="opt' + (r.answers[r.cur] === i ? " sel" : "") + '" role="button" tabindex="0" aria-pressed="' + (r.answers[r.cur] === i) +
          '" onclick="App.ex.pick(' + i + ')" onkeydown="if(event.key===\'Enter\')App.ex.pick(' + i + ')"><span class="key">' + "ABCD"[i] + '</span>' + esc(o) + '</div>').join("") + '</div>' +
        '<div class="row wrap mt" style="gap:8px"><button class="btn btn-outline" aria-pressed="' + !!r.flagged[r.cur] + '" onclick="App.ex.flag()">' + ic("flag") + t(r.flagged[r.cur] ? "xm.flagged" : "ex.flag") + '</button>' +
          '<button class="btn btn-outline ml-auto"' + (r.cur === 0 ? " disabled" : "") + ' onclick="App.ex.jump(' + (r.cur - 1) + ')">' + t("a.back") + '</button>' +
          (last ? '<button class="btn btn-primary" onclick="App.ex.confirmSubmit()">' + t("ex.submit") + '</button>'
            : '<button class="btn btn-primary" onclick="App.ex.jump(' + (r.cur + 1) + ')">' + t("a.next") + ' ' + ic("arrowRight") + '</button>') + '</div></div>' +
      '<div><div class="card p"><h3>' + t("xm.sheet") + '</h3><div class="qnav mt-s">' + e.qids.map((_, i) =>
          '<button class="' + (r.answers[i] != null ? "answered " : "") + (r.flagged[i] ? "flagged " : "") + (i === r.cur ? "current" : "") + '" aria-label="' + esc(t("ex.question")) + ' ' + (i + 1) + '" onclick="App.ex.jump(' + i + ')">' + num(i + 1) + '</button>').join("") +
        '</div><div class="small muted mt-s">' + t("xm.legend") + '</div></div>' +
        '<button class="btn btn-danger btn-block mt" onclick="App.ex.confirmSubmit()">' + t("ex.submit") + '</button>' +
        '<div class="notice mt small">' + ic("shield") + ' ' + t("xm.autosave") + '</div></div></div>';
  }

  /* Part 2: write the CQ on paper, upload photos of each page */
  const up = { rid: null, pages: [] };
  function pageThumbs(pages, editable, sid) {
    return '<div class="pg-grid mt">' + pages.map((p, i) => '<figure><img src="' + p.url + '" alt="' + esc(t("xm.page")) + ' ' + (i + 1) + '" tabindex="0" onclick="' +
      (editable ? 'App.ex.viewPage(' + i + ')' : 'App.ex.viewScript(\'' + sid + '\',' + i + ')') + '">' +
      '<figcaption>' + t("xm.page") + ' ' + num(i + 1) + (p.kb ? ' · ' + num(p.kb) + ' KB' : '') + '</figcaption>' +
      (editable ? '<div class="pg-tools">' + (i ? '<button type="button" class="qa-link" onclick="App.ex.movePage(' + i + ',-1)" aria-label="' + esc(t("xm.moveUp")) + '">↑</button>' : '') +
        (i < pages.length - 1 ? '<button type="button" class="qa-link" onclick="App.ex.movePage(' + i + ',1)" aria-label="' + esc(t("xm.moveDown")) + '">↓</button>' : '') +
        '<button type="button" class="qa-link" style="color:var(--red)" onclick="App.ex.removePage(' + i + ')">' + t("co.remove") + '</button></div>' : '') +
      '</figure>').join("") + '</div>';
  }
  function cqSheet(cq) {
    return '<div class="card p pad-l"><div class="between"><span class="badge blue">' + t("p.cqWord") + ' · ' + num(cq.marks) + ' ' + t("p.marks") + '</span>' +
      '<span class="tiny muted">' + esc(lessonTitle(cq.lessonId)) + '</span></div>' +
      '<div class="eyebrow mt">' + t("xm.stem") + '</div><p class="mt-s" style="color:var(--ink-2);font-size:14.5px">' + esc(cq.stem) + '</p>' +
      '<div class="stack mt">' + cq.parts.map(pt => '<div class="cq-part"><b>' + pt.k + '</b><div class="grow">' + esc(pt.text) + '<div class="tiny muted">' + num(pt.marks) + ' ' + t(pt.marks === 1 ? "xm.mark1" : "p.marks") + '</div></div></div>').join("") + '</div></div>';
  }
  function part2(e, rid) {
    const res = DB.results.find(x => x.id === rid && me() && x.studentId === me().id);
    const cq = e.cqId && CQ(e.cqId);
    if (!res || !cq) return backBtn("results", t("s.results")) + App.empty(t("xm.noResult"), '<button class="btn btn-primary" onclick="App.go(\'results\')">' + t("s.results") + '</button>');
    const steps = '<div class="row wrap mb" style="gap:8px"><span class="badge green">' + ic("check") + ' ' + t("xm.part1") + '</span><span class="badge ' + (scriptOf(res) ? "green" : "blue") + '">' +
      (scriptOf(res) ? ic("check") + ' ' : '') + t("xm.part2") + '</span></div>';
    const s = scriptOf(res);
    if (s) return steps + App.pageHead(t("xm.cqSentT"), esc(e.title)) +
      '<div class="card p pad-l" style="max-width:820px"><div class="row" style="gap:14px;align-items:flex-start"><span class="tile green lg">' + ic("check") + '</span><div class="grow"><h3>' +
        fill(t("xm.cqSentSub"), { n: (s.pages || []).length || s.pageCount || 0 }) + '</h3><p class="small mt-s">' + t(res.practice ? "xm.cqTutor" : "xm.cqSunday") + '</p></div></div>' +
        ((s.pages || []).length ? pageThumbs(s.pages, false, s.id) : '') +
        '<div class="row wrap mt" style="gap:10px"><button class="btn btn-primary" onclick="App.go(\'result/' + res.id + '\')">' + t("xm.seeMcq") + '</button>' +
        '<button class="btn btn-outline" onclick="App.go(\'weekly-exams\')">' + t("s.weekly") + '</button></div></div>';
    if (!res.cqStartedAt) { res.cqStartedAt = Date.now(); App.dbSave(); }
    if (up.rid !== res.id) { up.rid = res.id; up.pages = []; }
    const end = res.cqStartedAt + (e.cqMins || 25) * 60000, left = end - Date.now();
    const answered = Object.keys(res.answers).filter(k => res.answers[k] != null).length;
    return steps +
      '<div class="between wrap" style="gap:10px"><div><h1 class="page-title">' + t("xm.part2") + '</h1><div class="page-sub">' + esc(e.title) + '</div></div>' +
        '<span class="timer-pill' + (left < 120000 ? " warn" : "") + '" id="cq-timer" data-end="' + end + '" role="timer" aria-label="' + esc(t("ex.timeLeft")) + '">' + ic("clock") + '<span>' + mmss(left) + '</span></span></div>' +
      '<div class="notice ok mt">' + ic("check") + ' ' + fill(t("xm.mcqLocked"), { n: answered, m: e.qids.length }) + '</div>' +
      '<div class="grid mt" style="grid-template-columns:1.2fr 1fr;align-items:start">' + cqSheet(cq) +
      '<div class="card p pad-l"><h3>' + t("xm.uploadT") + '</h3><ol class="small muted mt-s" style="margin:0;padding-left:18px;display:grid;gap:3px">' +
          '<li>' + t("xm.up1") + '</li><li>' + t("xm.up2") + '</li><li>' + t("xm.up3") + '</li></ol>' +
        '<div class="row wrap mt" style="gap:8px">' +
          '<input id="cq-cam" type="file" accept="image/*" capture="environment" class="vh" data-cqfile><label class="btn btn-primary btn-sm" for="cq-cam">' + ic("upload") + t("xm.takePhoto") + '</label>' +
          '<input id="cq-gal" type="file" accept="image/*" multiple class="vh" data-cqfile><label class="btn btn-outline btn-sm" for="cq-gal">' + t("xm.gallery") + '</label>' +
          '<button class="btn btn-ghost btn-sm" onclick="App.ex.samplePage()">' + t("xm.samplePage") + '</button></div>' +
        '<div class="notice err small mt-s" id="cq-err" role="alert" hidden></div>' +
        (up.pages.length ? pageThumbs(up.pages, true) : '<div class="upload mt">' + ic("upload") + '<div class="small mt-s">' + t("xm.noPages") + '</div></div>') +
        '<button class="btn btn-primary btn-block btn-lg mt"' + (up.pages.length ? '' : ' disabled') + ' onclick="App.ex.confirmCq(\'' + res.id + '\')">' + ic("send") +
          (up.pages.length ? fill(t("xm.submitPages"), { n: up.pages.length }) : t("xm.submitCq")) + '</button>' +
        '<p class="tiny muted mt-s">' + t("xm.smaller") + '</p>' +
        '<p class="small center mt">' + '<a style="color:var(--b2);font-weight:700;cursor:pointer" onclick="App.go(\'result/' + res.id + '\')">' + t("xm.skipCq") + '</a></p></div></div>';
  }
  /* shrink a photo so six pages stay light on data and storage */
  function shrink(file) {
    return new Promise(function (ok, bad) {
      const fr = new FileReader();
      fr.onerror = bad;
      fr.onload = function () {
        const img = new Image();
        img.onerror = bad;
        img.onload = function () {
          const k = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement("canvas");
          c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          const url = c.toDataURL("image/jpeg", 0.6);
          ok({ url, kb: Math.max(1, Math.round(url.length * 0.75 / 1024)) });
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }
  /* a lined "handwritten" page for demos and for seeded scripts that have no photos */
  const sampleCache = {};
  function samplePageURL(name, n, lines) {
    const key = name + "|" + n; if (sampleCache[key]) return sampleCache[key];
    const c = document.createElement("canvas"); c.width = 600; c.height = 800;
    const x = c.getContext("2d");
    x.fillStyle = "#fffdf6"; x.fillRect(0, 0, 600, 800);
    x.strokeStyle = "#c9d4ee"; for (let y = 80; y < 800; y += 34) { x.beginPath(); x.moveTo(30, y); x.lineTo(570, y); x.stroke(); }
    x.strokeStyle = "#e7a0a0"; x.beginPath(); x.moveTo(70, 0); x.lineTo(70, 800); x.stroke();
    x.fillStyle = "#1d2f7a"; x.font = "italic 25px serif";
    const L = [name + "  ·  Page " + n].concat(lines || (n % 2 ? ["(গ) 45 ÷ 2 = 22 r1", "     22 ÷ 2 = 11 r0", "     11 ÷ 2 = 5  r1", "      5 ÷ 2 = 2  r1",
      "      2 ÷ 2 = 1  r0", "      1 ÷ 2 = 0  r1", "  ∴ (45)₁₀ = (101101)₂"] : ["(ঘ) 0110 → 1001 + 1", "      = 1010", "  1011 + 1010 = 1 0101", "  drop the carry", "  ∴ 0101 = 5", "  check: 11 − 6 = 5"]));
    L.forEach((s, i) => x.fillText(s, 84, 70 + i * 54));
    return (sampleCache[key] = c.toDataURL("image/jpeg", 0.7));
  }
  const pagesOf = s => (s.pages && s.pages.length) ? s.pages
    : Array.from({ length: s.pageCount || 1 }, (_, i) => ({ url: samplePageURL(nameOf(s.studentId), i + 1) }));

  App.ex = {
    start(id, practice) {
      const e = examOf(id); if (!e) return;
      setRun({ examId: id, practice: !!practice, startedAt: Date.now(), endsAt: Date.now() + e.mcqMins * 60000, answers: {}, flagged: {}, cur: 0 });
      App.toast(t("xm.started")); App.go("exam/" + id);
    },
    pick(i) { const r = run(); if (!r) return; r.answers[r.cur] = i; setRun(r); App.render(); },
    flag() { const r = run(); if (!r) return; r.flagged[r.cur] = !r.flagged[r.cur]; setRun(r); App.render(); },
    jump(i) { const r = run(); if (!r) return; const e = examOf(r.examId); if (i < 0 || i >= e.qids.length) return; r.cur = i; setRun(r); App.render(); },
    confirmSubmit() {
      const r = run(); if (!r) return; const e = examOf(r.examId);
      const n = Object.keys(r.answers).filter(k => r.answers[k] != null).length, m = e.qids.length;
      App.confirm(fill(t("xm.submitQ"), { n, m }) + (n < m ? ' ' + fill(t("xm.blank"), { n: m - n }) : ''), () => App.ex.submit(false),
        { title: t("ex.submitConfirm"), yes: t("ex.submit"), danger: true, note: t("xm.noChange") });
    },
    submit(auto) {
      const r = run(); if (!r) return;
      clearInterval(App._exT);
      const e = examOf(r.examId), u = me();
      const answers = {}; e.qids.forEach((qid, i) => { answers[qid] = r.answers[i] != null ? r.answers[i] : null; });
      const mcqScore = Math.round(e.qids.filter((qid, i) => r.answers[i] === Q(qid).correct).length * (e.mcqMarks / e.qids.length));
      if (r.practice && e.kind !== "demo") {   /* a new practice run replaces the previous one (demo attempts are kept: one per set) */
        const old = DB.results.filter(x => x.studentId === u.id && x.examId === e.id && x.practice).map(x => x.id);
        DB.results = DB.results.filter(x => old.indexOf(x.id) < 0);
        DB.cqScripts = DB.cqScripts.filter(s => old.indexOf(s.resultId) < 0);
      }
      const res = { id: "r" + Date.now(), studentId: u.id, examId: e.id, practice: r.practice, demo: e.kind === "demo", answers, mcqScore, mcqTotal: e.mcqMarks,
        cqScore: null, cqTotal: e.cqMarks || 0, cqParts: null, comment: "", total: null, maxTotal: maxOf(e), state: e.cqId ? "MCQ_GRADED" : "PUBLISHED",
        rank: null, prevRank: null, takers: null, submittedAt: nowIso(), publishedAt: null, timeTakenMs: Date.now() - r.startedAt, flagged: Object.keys(r.flagged).filter(k => r.flagged[k]).length };
      if (!e.cqId) { res.total = mcqScore; res.publishedAt = nowIso(); }
      DB.results.push(res); setRun(null); App.dbSave();
      App.toast(t(auto ? "xm.autoSubmitted" : "xm.submitted"));
      App.go(e.cqId ? "exam/" + e.id + "/part2/" + res.id : "result/" + res.id);
    },
    async addFiles(files) {
      const err = document.getElementById("cq-err"); let msg = "";
      for (const f of files) {
        if (up.pages.length >= 6) { msg = t("xm.max6"); break; }
        if (!/^image\//.test(f.type)) { msg = t("xm.onlyPhotos"); continue; }
        try { up.pages.push(await shrink(f)); } catch (e) { msg = t("xm.readFail"); }
      }
      App.render();
      if (msg) { const e2 = document.getElementById("cq-err"); if (e2) { e2.textContent = msg; e2.hidden = false; } } else if (err) err.hidden = true;
    },
    samplePage() {
      if (up.pages.length >= 6) { App.toast(t("xm.max6")); return; }
      const n = up.pages.length + 1;
      up.pages.push({ url: samplePageURL(me().name, n), kb: 84 });
      App.render();
    },
    movePage(i, d) { const j = i + d; if (j < 0 || j >= up.pages.length) return; const tmp = up.pages[i]; up.pages[i] = up.pages[j]; up.pages[j] = tmp; App.render(); },
    removePage(i) { up.pages.splice(i, 1); App.render(); },
    locked(id) { const e = examOf(id); if (e) App.toast(fill(t("xm.opensToast"), { day: fmtDay(e.windowFrom), time: fmtTime(e.windowFrom) })); },
    viewPage(i) {
      const pg = up.pages[i]; if (!pg) return;
      App.modal({ title: t("xm.page") + ' ' + num(i + 1), body: '<img src="' + pg.url + '" alt="" style="width:100%;border-radius:var(--r-sm);border:1px solid var(--line)">',
        footer: '<button class="btn btn-outline" onclick="App.closeModal()">' + t("a.close") + '</button>' });
    },
    confirmCq(rid) {
      if (!up.pages.length) { App.toast(t("xm.addOne")); return; }
      App.confirm(fill(t("xm.cqConfirm"), { n: up.pages.length }), () => App.ex.submitCq(rid), { title: t("xm.submitCq"), yes: t("a.submit") });
    },
    submitCq(rid) {
      const res = DB.results.find(x => x.id === rid); if (!res || scriptOf(res)) return;
      const e = examOf(res.examId);
      DB.cqScripts.push({ id: "s" + Date.now(), examId: e.id, studentId: res.studentId, resultId: res.id, practice: !!res.practice,
        pages: up.pages.slice(), pageCount: up.pages.length, status: "pending", assignedTo: "t1", submittedAt: nowIso() });
      res.state = "CQ_PENDING"; res.cqSubmittedAt = nowIso();
      App.notify(res.studentId, "result", "nt.cqSubT", res.practice ? "nt.cqSubPracB" : "nt.cqSubB", { exam: e.title }, "result/" + res.id);
      up.rid = null; up.pages = [];
      App.dbSave(); App.toast(t("xm.cqSent")); App.render();
    }
  };
  /* photo inputs (camera / gallery) */
  document.addEventListener("change", function (e) {
    if (e.target && e.target.matches && e.target.matches("[data-cqfile]")) { App.ex.addFiles(Array.prototype.slice.call(e.target.files || [])); e.target.value = ""; }
  });
  /* live timers for the MCQ part and the CQ part */
  App.afterRender(function () {
    clearInterval(App._exT); clearInterval(App._cqT);
    if (document.getElementById("ex-timer")) {
      App._exT = setInterval(function () {
        const r = run(), el = document.getElementById("ex-timer");
        if (!r || !el) { clearInterval(App._exT); return; }
        const left = r.endsAt - Date.now();
        el.querySelector("span").textContent = mmss(left); el.classList.toggle("warn", left < 60000);
        if (left <= 0) { clearInterval(App._exT); App.ex.submit(true); }
      }, 1000);
    }
    const cq = document.getElementById("cq-timer");
    if (cq) {
      let warned = false;
      App._cqT = setInterval(function () {
        const el = document.getElementById("cq-timer"); if (!el) { clearInterval(App._cqT); return; }
        const left = Number(el.getAttribute("data-end")) - Date.now();
        el.querySelector("span").textContent = mmss(left); el.classList.toggle("warn", left < 120000);
        if (left <= 0 && !warned) { warned = true; clearInterval(App._cqT); App.toast(t("xm.cqTimeUp")); }
      }, 1000);
    }
  });

  /* ======================= results ======================= */
  function resultRow(r) {
    const e = examOf(r.examId) || { title: "" }, pub = r.state === "PUBLISHED";
    return '<div class="li clickable" onclick="App.go(\'result/' + r.id + '\')"><span class="tile ' + (pub ? "green" : "amber") + '">' + ic(pub ? "check" : "clock") + '</span>' +
      '<div class="grow"><div class="li-t">' + esc(e.title) + '</div><div class="li-s">' + kindLabel(r) + ' · ' + fmtDate(r.submittedAt) +
        (pub ? '' : ' · ' + t((STATE[r.state] || STATE.CQ_PENDING)[0])) + '</div></div>' +
      (pub ? '<b style="font-size:17px;white-space:nowrap">' + num(r.total) + ' <span class="small muted">/ ' + num(r.maxTotal) + '</span></b>' : stateBadge(r)) + '</div>';
  }
  V.results = function () {
    const mine = myResults();
    return App.pageHead(t("s.results"), t("xm.resultsSub"), '<button class="btn btn-outline btn-sm" onclick="App.go(\'weekly-exams\')">' + ic("calendar") + t("s.weekly") + '</button>') +
      (mine.length ? '<div class="list">' + mine.map(resultRow).join("") + '</div>'
        : App.empty(t("xm.noResults"), '<button class="btn btn-primary" onclick="App.go(\'weekly-exams\')">' + t("s.weekly") + '</button>')) +
      '<div class="notice mt">' + ic("info") + ' ' + t("xm.finalNote") + '</div>';
  };

  let solFilter = "wrong";
  V.review = function (p) { solFilter = "all"; return V.result([p[0]]); };
  V.result = function (p) {
    const r = DB.results.find(x => x.id === p[0] && me() && x.studentId === me().id);
    if (!r) return backBtn("results", t("s.results")) + App.empty(t("xm.noResult"), '<button class="btn btn-primary" onclick="App.go(\'results\')">' + t("s.results") + '</button>');
    if (p[1] === "cq") return cqResult(r);
    const e = examOf(r.examId), pub = r.state === "PUBLISHED";
    const items = e.qids.map((qid, i) => { const q = Q(qid), a = r.answers[qid]; return { i, q, a, st: a == null ? "s" : a === q.correct ? "r" : "w" }; });
    const cnt = k => items.filter(x => x.st === k).length;
    const head = backBtn("results", t("s.results")) + App.pageHead(esc(e.title), kindLabel(r) + ' · ' + fmtDT(r.submittedAt),
      (!r.practice && e.kind === "weekly" ? '<button class="btn btn-outline btn-sm" onclick="App.go(\'leaderboard\')">' + ic("trophy") + t("s.leaderboard") + '</button>' : ''));

    /* score + rank */
    let rankBox;
    if (r.practice) rankBox = '<span class="badge gray">' + t("xm.notCounted") + '</span>';
    else if (pub && r.rank) {
      const d = r.prevRank ? r.prevRank - r.rank : null, pe = r.prevExamId ? examOf(r.prevExamId) : null;
      rankBox = '<div class="small muted">' + t("xm.batchRank") + '</div><div style="font-size:26px;font-weight:800;line-height:1.1">' + num(r.rank) + ' <span class="small muted">/ ' + num(r.takers) + '</span></div>' +
        (d == null ? '' : '<span class="badge ' + (d > 0 ? "green" : d < 0 ? "red" : "gray") + ' mt-s">' + (d > 0 ? "▲ " : d < 0 ? "▼ " : "") +
          fill(t(d === 0 ? (pe ? "xm.sameRank" : "xm.sameRankLast") : (pe ? "xm.moved" : "xm.movedLast")), { n: Math.abs(d), exam: pe ? pe.title.split(" · ")[0] : "" }) + '</span>');
    } else rankBox = stateBadge(r) + '<div class="tiny muted mt-s">' + t("xm.rankLater") + '</div>';
    const score = '<div class="card p pad-l"><div class="grid" style="grid-template-columns:auto 1fr auto;gap:22px;align-items:center">' +
      '<div><div class="small muted">' + t(pub ? "xm.yourScore" : "xm.mcqScore") + '</div><div style="font-size:38px;font-weight:800;letter-spacing:-1px;line-height:1;color:var(--b2)">' +
        num(pub ? r.total : r.mcqScore) + '<span class="muted" style="font-size:20px"> / ' + num(pub ? r.maxTotal : r.mcqTotal) + '</span></div>' +
        (pub && e.cqId ? '<div class="tiny muted mt-s">MCQ ' + num(r.mcqScore) + ' + CQ ' + num(r.cqScore) + '</div>' : '') + '</div>' +
      '<div><div class="ans-dots">' + items.map(x => '<span class="' + x.st + '" title="' + (x.i + 1) + '"></span>').join("") + '</div>' +
        '<div class="small muted mt-s">' + fill(t("xm.rws"), { n: cnt("r"), m: cnt("w"), k: cnt("s") }) + '</div></div>' +
      '<div style="text-align:right">' + rankBox + '</div></div></div>';

    /* CQ part */
    let cqBox = "";
    if (e.cqId) {
      const s = scriptOf(r);
      let inner;
      if (r.state === "MCQ_GRADED") inner = '<div class="notice warn">' + t("xm.cqNotDone") + '</div><button class="btn btn-primary mt" onclick="App.go(\'exam/' + e.id + '/part2/' + r.id + '\')">' + t("xm.doCq") + '</button>';
      else if (pub && r.cqScore != null) inner = '<div class="between"><div><div class="small muted">' + t("xm.cqMarks") + '</div><b style="font-size:22px">' + num(r.cqScore) + ' / ' + num(r.cqTotal) + '</b></div>' +
        '<button class="btn btn-primary" onclick="App.go(\'result/' + r.id + '/cq\')">' + t("xm.seeCq") + ' ' + ic("arrowRight") + '</button></div>';
      else inner = '<div class="notice">' + ic("clock") + ' ' + t(r.state === "AWAITING_APPROVAL" ? "xm.cqApproval" : r.practice ? "xm.cqTutor" : "xm.cqSunday") + '</div>' +
        (s ? '<div class="small muted mt-s">' + fill(t("xm.cqSentSub"), { n: (s.pages || []).length || s.pageCount || 0 }) + '</div>' : '');
      cqBox = '<div class="card p pad-l mt"><div class="between"><h3>' + t("xm.part2") + '</h3>' + stateBadge(r) + '</div><div class="mt-s">' + inner + '</div></div>';
    }

    /* by topic (lesson) */
    const topics = {};
    items.forEach(x => { const k = x.q.lessonId || "—"; topics[k] = topics[k] || { r: 0, n: 0 }; topics[k].n++; if (x.st === "r") topics[k].r++; });
    const tRows = Object.keys(topics).map(k => ({ k, r: topics[k].r, n: topics[k].n })).sort((a, b) => a.r / a.n - b.r / b.n);
    const weak = tRows.find(x => x.r < x.n && x.k !== "—");
    const byTopic = '<div class="card p pad-l"><h3>' + t("xm.byTopic") + '</h3>' + tRows.map(x => '<div class="between small mt"><span>' + esc(lessonTitle(x.k) || "—") + '</span><b>' + num(x.r) + '/' + num(x.n) + '</b></div>' +
      '<div class="progress thin mt-s"><i class="' + (x.r / x.n < .5 ? "coral" : x.r === x.n ? "green" : "") + '" style="width:' + Math.round(x.r / x.n * 100) + '%"></i></div>').join("") +
      (weak ? '<button class="btn btn-outline btn-block btn-sm mt" onclick="App.go(\'lesson/' + weak.k + '\')">' + ic("book") + fill(t("xm.revise"), { topic: lessonTitle(weak.k) }) + '</button>'
        : '<div class="notice ok mt small">' + t("xm.allRight") + '</div>') + '</div>';

    /* solutions */
    const show = items.filter(x => solFilter === "all" || (solFilter === "wrong" ? x.st === "w" : x.st === "s"));
    const sols = '<div class="between wrap" style="gap:10px"><h2 style="font-size:17px">' + t("xm.solutions") + '</h2><div class="tabs">' +
        [["wrong", "xm.fWrong", cnt("w")], ["skip", "xm.fSkip", cnt("s")], ["all", "xm.fAll", items.length]].map(f =>
          '<button class="' + (solFilter === f[0] ? "on" : "") + '" onclick="App.ex.sol(\'' + f[0] + '\')">' + t(f[1]) + ' <span class="qa-chip-n">' + num(f[2]) + '</span></button>').join("") + '</div></div>' +
      (show.length ? '<div class="stack mt">' + show.map(x => '<div class="card p"><div class="between"><b>' + t("ex.question") + ' ' + num(x.i + 1) + '</b>' +
          '<span class="badge ' + ({ r: "green", w: "red", s: "gray" }[x.st]) + '">' + t({ r: "p.correct", w: "p.wrong", s: "p.skipped" }[x.st]) + '</span></div>' +
          '<p class="mt-s" style="color:var(--ink);font-weight:700">' + esc(x.q.text) + '</p>' +
          '<div class="stack mt-s">' + (x.q.options || []).map((o, j) => '<div class="opt disabled' + (j === x.q.correct ? " right" : j === x.a ? " wrong" : "") + '"><span class="key">' + "ABCD"[j] + '</span>' + esc(o) + '</div>').join("") + '</div>' +
          '<div class="notice mt-s small"><b>' + t("p.explanation") + ':</b> ' + esc(x.q.explanation || "") +
            (x.q.lessonId ? ' <a style="color:var(--b2);font-weight:700;cursor:pointer" onclick="App.go(\'lesson/' + x.q.lessonId + '\')">' + t("xm.lesson") + ': ' + esc(lessonTitle(x.q.lessonId)) + ' →</a>' : '') + '</div></div>').join("") + '</div>'
        : '<div class="empty" style="padding:26px">' + ic("checkCircle") + '<h3>' + t("xm.nothingHere") + '</h3></div>');

    return head + score + cqBox +
      '<div class="grid mt" style="grid-template-columns:1.5fr 1fr;align-items:start"><div>' + sols + '</div>' + byTopic + '</div>';
  };
  function cqResult(r) {
    const e = examOf(r.examId), cq = CQ(e.cqId), s = scriptOf(r);
    const back = backBtn("result/" + r.id, t("xm.backResult"));
    if (!cq || r.state !== "PUBLISHED" || r.cqScore == null) return back + App.pageHead(t("xm.cqResultT"), esc(e.title)) +
      '<div class="card p pad-l"><div class="row" style="gap:14px"><span class="tile amber">' + ic("clock") + '</span><div class="grow"><h3>' + t("xm.notMarked") + '</h3><p class="small mt-s">' +
      t(r.state === "MCQ_GRADED" ? "xm.cqNotDone" : r.state === "AWAITING_APPROVAL" ? "xm.cqApproval" : "xm.cqSunday") + '</p></div></div></div>';
    const avgArr = e.cqScores || [], avg = avgArr.length ? avgArr.reduce((a, b) => a + b, 0) / avgArr.length : null;
    const parts = r.cqParts || [];
    return back + App.pageHead(t("xm.cqResultT"), esc(e.title) + (r.markedBy ? ' · ' + fill(t("xm.markedBy"), { name: r.markedBy }) : '')) +
      '<div class="grid" style="grid-template-columns:1.4fr 1fr;align-items:start"><div class="stack">' +
      '<div class="card p pad-l"><div class="between wrap" style="gap:10px"><div><div class="small muted">' + t("xm.yourMarks") + '</div>' +
        '<div style="font-size:36px;font-weight:800;line-height:1;color:var(--b2)">' + num(r.cqScore) + '<span class="muted" style="font-size:20px"> / ' + num(r.cqTotal) + '</span></div></div>' +
        (avg != null && !r.practice ? '<span class="badge teal">' + fill(t("xm.classAvg"), { n: avg.toFixed(1) }) + '</span>' : '') + '</div>' +
        cq.parts.map((pt, i) => { const got = parts[i] || 0; return '<div class="between small mt"><span><b>' + pt.k + '.</b> ' + esc(pt.text) + '</span><b style="white-space:nowrap">' + num(got) + '/' + num(pt.marks) + '</b></div>' +
          '<div class="progress thin mt-s"><i class="' + (got / pt.marks < .5 ? "coral" : got === pt.marks ? "green" : "") + '" style="width:' + Math.round(got / pt.marks * 100) + '%"></i></div>'; }).join("") + '</div>' +
      '<div class="card p pad-l"><h3>' + t("xm.comment") + '</h3><p class="mt-s" style="color:var(--ink-2)">' + esc(r.comment || t("xm.noComment")) + '</p>' +
        (cq.lessonId ? '<button class="btn btn-outline btn-sm mt" onclick="App.go(\'lesson/' + cq.lessonId + '\')">' + ic("book") + fill(t("xm.revise"), { topic: lessonTitle(cq.lessonId) }) + '</button>' : '') + '</div>' +
      '<details class="card p pad-l"><summary style="cursor:pointer;font-weight:800">' + t("xm.modelAns") + '</summary>' + cq.parts.map(pt => '<div class="cq-part mt-s"><b>' + pt.k + '</b><div class="grow small">' + esc(pt.model) + '</div></div>').join("") + '</details>' +
      '</div><div class="card p pad-l"><h3>' + t("xm.yourPages") + '</h3>' + (s ? pageThumbs(pagesOf(s), false, s.id) : '<p class="small">—</p>') + '</div></div>';
  }
  App.ex.sol = function (f) { solFilter = ["wrong", "skip", "all"].indexOf(f) > -1 ? f : "wrong"; App.render(); };
  App.ex.viewScript = function (sid, i) {
    const s = DB.cqScripts.find(x => x.id === sid); if (!s) return; const pg = pagesOf(s)[i]; if (!pg) return;
    App.modal({ title: t("xm.page") + ' ' + num(i + 1), body: '<img src="' + pg.url + '" alt="" style="width:100%;border-radius:var(--r-sm);border:1px solid var(--line)">',
      footer: '<button class="btn btn-outline" onclick="App.closeModal()">' + t("a.close") + '</button>' });
  };

  /* ======================= staff: CQ evaluation ======================= */
  const ev = { id: null, page: 0, zoom: 1, rot: 0 };
  const evStatus = s => ({ pending: ["ev.pending", "amber"], in_progress: ["ev.inProgress", "blue"], evaluated: ["ev.done", "green"] }[s.status] || ["ev.pending", "amber"]);
  V.evaluation = function (p) {
    if (p[0]) return evalScript(p[0]);
    const order = { pending: 0, in_progress: 1, evaluated: 2 };
    const list = DB.cqScripts.slice().sort((a, b) => (order[a.status] - order[b.status]) || (new Date(a.submittedAt) - new Date(b.submittedAt)));
    const today = new Date().toDateString();
    return App.pageHead(t("t.eval"), t("ev.sub")) +
      '<div class="stat-grid">' + App.stat(t("ev.pending"), num(list.filter(s => s.status === "pending").length)) + App.stat(t("ev.inProgress"), num(list.filter(s => s.status === "in_progress").length)) +
        App.stat(t("ev.today"), num(list.filter(s => s.evaluatedAt && new Date(s.evaluatedAt).toDateString() === today).length)) + App.stat(t("ev.deadline"), t("ev.sunday")) + '</div>' +
      (list.length ? '<div class="list mt">' + list.map(s => {
        const e = examOf(s.examId) || {}, st = evStatus(s);
        return '<div class="li clickable" onclick="App.go(\'evaluation/' + s.id + '\')"><span class="tile ' + st[1] + '">' + ic(s.status === "evaluated" ? "check" : "file") + '</span>' +
          '<div class="grow"><div class="li-t">' + esc(nameOf(s.studentId)) + (s.practice ? ' <span class="badge gray">' + t("xm.practiceRun") + '</span>' : '') + '</div>' +
          '<div class="li-s">' + esc(e.title || s.examId) + ' · ' + fill(t("ev.pages"), { n: (s.pages || []).length || s.pageCount || 0 }) + ' · ' + fmtDT(s.submittedAt) + '</div></div>' +
          (s.status === "evaluated" ? '<b>' + num((s.marks || []).reduce((a, b) => a + b, 0)) + '</b>' : '') + '<span class="badge ' + st[1] + '">' + t(st[0]) + '</span></div>';
      }).join("") + '</div>' : App.empty(t("ev.none")));
  };
  function evalScript(id) {
    const s = DB.cqScripts.find(x => x.id === id);
    if (!s) return backBtn("evaluation", t("t.eval")) + App.empty(t("ev.notFound"));
    if (ev.id !== s.id) { ev.id = s.id; ev.page = 0; ev.zoom = 1; ev.rot = 0; }
    const r = s.resultId ? DB.results.find(x => x.id === s.resultId) : null;
    if (s.status === "pending") { s.status = "in_progress"; if (r && r.state === "CQ_PENDING") r.state = "CQ_IN_PROGRESS"; App.dbSave(); }
    const e = examOf(s.examId) || {}, cq = CQ(e.cqId) || DB.cqQuestions[0], pages = pagesOf(s), pg = pages[Math.min(ev.page, pages.length - 1)];
    const marks = s.marks || s.draft || [];
    return backBtn("evaluation", t("t.eval")) + App.pageHead(fill(t("ev.marking"), { name: nameOf(s.studentId) }), esc(e.title || "") + ' · ' + fmtDT(s.submittedAt) +
        (s.practice ? ' · ' + t("xm.practiceRun") : '')) +
      '<div class="grid" style="grid-template-columns:1.3fr 1fr;align-items:start">' +
      '<div class="card p"><div style="overflow:hidden;border-radius:var(--r);background:var(--surface-3);display:grid;place-items:center;min-height:320px">' +
        '<img src="' + pg.url + '" alt="' + esc(t("xm.page")) + ' ' + (ev.page + 1) + '" style="max-width:100%;transform:scale(' + ev.zoom + ') rotate(' + ev.rot + 'deg);transition:transform .2s"></div>' +
        '<div class="row wrap mt-s" style="gap:6px"><button class="btn btn-outline btn-sm" onclick="App.ev.view(\'zoom\',1)">' + ic("plus") + t("ev.zoomIn") + '</button>' +
          '<button class="btn btn-outline btn-sm" onclick="App.ev.view(\'zoom\',-1)">' + t("ev.zoomOut") + '</button><button class="btn btn-outline btn-sm" onclick="App.ev.view(\'rot\',1)">' + ic("refresh") + t("ev.rotate") + '</button>' +
          '<span class="ml-auto row" style="gap:6px"><button class="btn btn-ghost btn-sm"' + (ev.page ? '' : ' disabled') + ' onclick="App.ev.view(\'page\',-1)">‹</button><span class="small muted">' +
          fill(t("ev.pageOf"), { n: ev.page + 1, m: pages.length }) + '</span><button class="btn btn-ghost btn-sm"' + (ev.page < pages.length - 1 ? '' : ' disabled') + ' onclick="App.ev.view(\'page\',1)">›</button></span></div>' +
        '<details class="mt"><summary class="small" style="cursor:pointer;font-weight:700">' + t("xm.stem") + ' · ' + t("xm.modelAns") + '</summary><p class="small mt-s">' + esc(cq.stem) + '</p>' +
          cq.parts.map(pt => '<div class="cq-part mt-s"><b>' + pt.k + '</b><div class="grow small">' + esc(pt.text) + '<div class="tiny muted mt-s">' + esc(pt.model) + '</div></div></div>').join("") + '</details></div>' +
      '<div class="card p pad-l"><h3>' + t("ev.marks") + '</h3>' + cq.parts.map((pt, i) => '<div class="field mt"><label class="label" for="mk-' + i + '"><b>' + pt.k + '</b> ' + esc(pt.text) + ' <span class="muted">(' + fill(t("ev.outOf"), { n: pt.marks }) + ')</span></label>' +
          '<input class="input" type="number" inputmode="numeric" min="0" max="' + pt.marks + '" step="1" id="mk-' + i + '" value="' + (marks[i] != null ? marks[i] : "") + '" oninput="App.ev.sum()"></div>').join("") +
        '<div class="between mt"><b>' + t("ev.total") + '</b><b id="mk-sum">' + num(marks.reduce((a, b) => a + (+b || 0), 0)) + ' / ' + num(cq.parts.reduce((a, p) => a + p.marks, 0)) + '</b></div>' +
        '<div class="field mt"><label class="label" for="ev-comment">' + t("ev.feedback") + '</label><textarea class="textarea" id="ev-comment" placeholder="' + esc(t("ev.feedbackPh")) + '">' + esc(s.comment || s.draftComment || "") + '</textarea></div>' +
        '<div class="row wrap" style="gap:8px"><button class="btn btn-outline" onclick="App.ev.draft(\'' + s.id + '\')">' + t("ev.saveDraft") + '</button>' +
          '<button class="btn btn-primary ml-auto" onclick="App.ev.submit(\'' + s.id + '\')">' + t(s.status === "evaluated" ? "ev.update" : "ev.submit") + '</button></div>' +
        '<div class="notice warn mt small">' + ic("alert") + ' ' + t(s.practice ? "ev.notePractice" : "ev.note") + '</div></div></div>';
  }
  function readMarks(s) {
    const cq = CQ((examOf(s.examId) || {}).cqId) || DB.cqQuestions[0];
    const out = [];
    for (let i = 0; i < cq.parts.length; i++) {
      const raw = val("mk-" + i).trim(), n = Number(raw), max = cq.parts[i].marks;
      if (raw === "" || !isFinite(n) || n < 0 || n > max || Math.round(n) !== n) return { error: fill(t("ev.badMark"), { k: cq.parts[i].k, n: max }), i };
      out.push(n);
    }
    return { marks: out };
  }
  App.ev = {
    view(k, d) {
      if (k === "zoom") ev.zoom = Math.max(1, Math.min(2.5, ev.zoom + d * 0.25));
      else if (k === "rot") ev.rot = (ev.rot + 90 * d) % 360;
      else if (k === "page") ev.page = Math.max(0, ev.page + d);
      App.render();
    },
    sum() {
      let sum = 0; document.querySelectorAll("[id^=mk-]").forEach(x => { if (x.id !== "mk-sum") sum += Number(x.value) || 0; });
      const el = document.getElementById("mk-sum"); if (el) el.textContent = el.textContent.replace(/^[^/]+/, num(sum) + " ");
    },
    draft(id) {
      const s = DB.cqScripts.find(x => x.id === id); if (!s) return;
      const cq = CQ((examOf(s.examId) || {}).cqId) || DB.cqQuestions[0];
      s.draft = cq.parts.map((_, i) => { const v = val("mk-" + i).trim(); return v === "" ? null : Number(v); });
      s.draftComment = val("ev-comment"); App.dbSave(); App.toast(t("ev.drafted"));
    },
    submit(id) {
      const s = DB.cqScripts.find(x => x.id === id); if (!s) return;
      const m = readMarks(s);
      if (m.error) { App.toast(m.error); const el = document.getElementById("mk-" + m.i); if (el) el.focus(); return; }
      const sum = m.marks.reduce((a, b) => a + b, 0), who = (me() || {}).name || "Teacher";
      s.marks = m.marks; s.comment = val("ev-comment").trim(); s.status = "evaluated"; s.evaluatedBy = who; s.evaluatedAt = nowIso(); delete s.draft; delete s.draftComment;
      const r = s.resultId ? DB.results.find(x => x.id === s.resultId) : null;
      if (r) {
        r.cqParts = m.marks; r.cqScore = sum; r.comment = s.comment; r.markedBy = who; r.markedAt = nowIso();
        if (r.practice) publish(r, who); else r.state = "AWAITING_APPROVAL";
      }
      App.audit("CQ_EVALUATED", s.id + " · " + nameOf(s.studentId) + " · " + sum, s.practice ? "Practice run" : "Weekly exam", who);
      App.dbSave(); App.toast(t(r && !r.practice ? "ev.sentApproval" : "ev.saved")); App.go("evaluation");
    }
  };

  /* ======================= admin: approve results ======================= */
  App.staff.approveResult = function (id) {
    const r = DB.results.find(x => x.id === id); if (!r) return;
    if (r.state !== "AWAITING_APPROVAL") { App.toast(t("ev.markFirst")); return; }
    App.confirm(t("ev.approveQ"), function () {
      publish(r, (me() || {}).name);
      App.audit("RESULT_PUBLISHED", r.id + " · " + nameOf(r.studentId) + " · " + r.total + "/" + r.maxTotal, "Approved");
      App.dbSave(); App.toast(t("ev.published")); App.render();
    }, { title: t("ev.approveT"), note: t("ev.approveNote") });
  };
  V["exam-oversight"] = function () {
    const pending = DB.results.filter(r => r.state !== "PUBLISHED" && !r.practice);
    const ready = pending.filter(r => r.state === "AWAITING_APPROVAL").length;
    return App.pageHead(t("a.exams"), t("ev.oversightSub")) +
      '<div class="stat-grid">' + App.stat(t("ev.published2"), num(DB.results.filter(r => r.state === "PUBLISHED" && !r.practice).length)) +
        App.stat(t("ev.ready"), num(ready)) + App.stat(t("ev.awaitingMarking"), num(DB.cqScripts.filter(s => s.status !== "evaluated").length)) +
        App.stat(t("xm.weekly"), num(DB.exams.filter(e => e.kind === "weekly").length)) + '</div>' +
      '<div class="section-head"><h2>' + t("ev.awaitingT") + '</h2></div>' +
      (pending.length ? '<div class="list">' + pending.map(r => '<div class="li"><span class="tile ' + (r.state === "AWAITING_APPROVAL" ? "purple" : "amber") + '">' + ic("clock") + '</span>' +
        '<div class="grow"><div class="li-t">' + esc((examOf(r.examId) || {}).title || "") + ' · ' + esc(nameOf(r.studentId)) + '</div>' +
        '<div class="li-s">MCQ ' + num(r.mcqScore) + '/' + num(r.mcqTotal) + (r.cqScore != null ? ' · CQ ' + num(r.cqScore) + '/' + num(r.cqTotal) : '') + '</div></div>' + stateBadge(r) +
        (r.state === "AWAITING_APPROVAL" ? '<button class="btn btn-primary btn-sm" onclick="App.staff.approveResult(\'' + r.id + '\')">' + t("ev.approveT") + '</button>'
          : '<button class="btn btn-outline btn-sm" onclick="App.go(\'evaluation\')">' + t("t.eval") + '</button>') + '</div>').join("") + '</div>' : App.empty(t("ev.noneAwaiting"))) +
      '<div class="notice warn mt">' + ic("alert") + ' ' + t("ev.rule") + '</div>';
  };
})();

