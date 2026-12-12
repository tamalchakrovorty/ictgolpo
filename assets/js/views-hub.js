/* ============================================================
 * views-hub.js — Phase 5: student dashboard (not enrolled / enrolled /
 * batch ended), leaderboard (week / overall / most improved, privacy,
 * percentile), live classes (locked join, remind me, coming up, doubts).
 * Every number here comes from DB state — nothing is hard-coded.
 * ============================================================ */
(function () {
  const V = App.Views, ic = App.icon, num = window.n_;
  const t = k => window.t(k);
  const me = () => App.state.user;
  const uid = () => (me() || {}).id;
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => v && v[k] != null ? (typeof v[k] === "number" ? num(v[k]) : esc(v[k])) : m);
  const bn = () => I18N.getLang() === "bn";
  const loc = () => (bn() ? "bn-BD" : "en-GB");
  const D = iso => new Date(String(iso).length <= 10 ? iso + "T00:00" : iso);
  const fmtDate = iso => D(iso).toLocaleDateString(loc(), { day: "numeric", month: "short", year: "numeric" });
  const fmtDay = iso => D(iso).toLocaleDateString(loc(), { weekday: "short", day: "numeric", month: "short" });
  const fmtTime = iso => D(iso).toLocaleTimeString(bn() ? "bn-BD" : "en-US", { hour: "numeric", minute: "2-digit" });
  const nowIso = () => new Date().toISOString();
  const pad = n => ("0" + n).slice(-2);
  const isoLocal = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + "T" + pad(d.getHours()) + ":" + pad(d.getMinutes());

  /* ======================= seed: more live classes, colleges, HSC dates ======================= */
  (function seed() {
    const base = DB.liveClasses.find(l => l.id === "lc1");
    const plusDays = (iso, n) => { const d = D(iso); d.setDate(d.getDate() + n); return isoLocal(d); };
    if (base && !DB.liveClasses.some(l => l.id === "lc3")) {
      DB.liveClasses.push({ id: "lc3", courseId: "c1", title: "Logic gates and Boolean algebra", chapter: "ch3", date: plusDays(base.date, 7), duration: 60, instructor: "Sharmeen Akter", status: "upcoming", recordingUrl: null });
      DB.liveClasses.push({ id: "lc4", courseId: "c1", title: "Network topology: CQ practice", chapter: "ch2", date: plusDays(base.date, 14), duration: 60, instructor: "Sharmeen Akter", status: "upcoming", recordingUrl: null });
      DB.liveClasses.push({ id: "lc5", courseId: "c1", title: "Communication systems recap", chapter: "ch2", date: plusDays(base.date, -21), duration: 52, instructor: "Sharmeen Akter", status: "recorded", recordingUrl: "YT_LIVE_REC_2" });
    }
    /* a class whose time has passed becomes a recording */
    DB.liveClasses.forEach(l => { if (l.status === "upcoming" && D(l.date).getTime() + (l.duration || 60) * 60e3 < Date.now()) { l.status = "recorded"; l.recordingUrl = l.recordingUrl || "YT_LIVE_" + l.id; } });
    const COL = { u2: "Chittagong College", u7: "Dhaka College", u8: "Rajshahi College", u9: "Notre Dame College", u10: "Holy Cross College", u1: "Notre Dame College" };
    DB.leaderboard.forEach(r => { if (!r.college) r.college = COL[r.studentId] || ""; });
    DB.settings.hscDates = DB.settings.hscDates || { "2026": "2026-06-26", "2027": "2027-04-22", "2028": "2028-04-20" };
    DB.users.forEach(u => { if (u.profile && u.profile.leaderboard === "name") u.profile.leaderboard = "full"; });
  })();

  /* ======================= leaderboard model (App.lb) ======================= */
  const W = () => Object.assign({ weekly: 60, demo: 25, activity: 15 }, DB.settings.leaderboardWeights || {});
  const myPublished = u => DB.results.filter(r => r.studentId === u && r.state === "PUBLISHED" && r.maxTotal)
    .sort((a, b) => D((App.exam(b.examId) || {}).windowFrom || b.submittedAt) - D((App.exam(a.examId) || {}).windowFrom || a.submittedAt));
  function rows() {
    const list = DB.leaderboard.map(r => Object.assign({}, r));
    const u = me();
    if (u && u.role === "STUDENT" && App.myEnrollments().length) {
      let mine = list.find(r => r.studentId === u.id);
      if (!mine) { mine = { studentId: u.id, name: u.name, weekly: 0, demo: 0, activity: 0, prev: null }; list.push(mine); }
      const pub = myPublished(u.id);
      const wk = pub.find(r => !r.practice && !r.demo), dm = pub.filter(r => r.demo);
      if (wk) mine.weekly = Math.round(wk.total / wk.maxTotal * 100);
      if (dm.length) mine.demo = Math.max.apply(null, dm.map(r => Math.round(r.total / r.maxTotal * 100)));
      const S = App.cl ? App.cl.stats((App.myEnrollments()[0] || {}).courseId || "c1") : { pct: 0 };
      mine.activity = Math.min(100, Math.round(S.pct * 0.6 + (u.streak || 0) * 4 + Math.min(20, DB.practiceAttempts.filter(a => a.userId === u.id).length * 4)));
      const w = W();
      mine.score = Math.round((mine.weekly * w.weekly + mine.demo * w.demo + mine.activity * w.activity) / (w.weekly + w.demo + w.activity));
      mine.college = (u.profile || {}).school || mine.college || "";
    }
    rank(list, "score");
    return list;
  }
  /* the student's own place comes from their latest weekly exam (same number as the result page);
     the other rows are the batch's top students, ranked by the chosen metric */
  function myExamRank() {
    const u = uid(); if (!u) return null;
    const r = myPublished(u).find(x => !x.practice && !x.demo && x.rank);
    return r ? { rank: r.rank, prev: r.prevRank || null, takers: r.takers } : null;
  }
  function rank(list, key) {
    const real = myExamRank();
    list.sort((a, b) => b[key] - a[key]);
    let pos = 0;
    list.forEach(r => {
      if (r.studentId === uid() && real) { r.rank = Math.max(pos + 1, real.rank); r.prev = real.prev; }
      else r.rank = pos + 1;
      pos = r.rank;
    });
    return list;
  }
  function batchSize() {
    const real = myExamRank();
    if (real && real.takers) return real.takers;
    const en = App.myEnrollments()[0], b = en && DB.batches.find(x => x.id === en.batchId);
    return Math.max(rows().length, b ? b.enrolled : 0);
  }
  function displayName(r) {
    const u = DB.users.find(x => x.id === r.studentId), p = (u && u.profile) || {};
    const pref = p.leaderboard || "full";
    if (pref === "hidden") return t("lb.hiddenName");
    if (pref === "initials") return r.name.split(/\s+/).map(w => w[0] + ".").join(" ");
    if (pref === "nickname" && (p.nickname || r.nickname)) return p.nickname || r.nickname;
    return r.name;
  }
  function myRow() { return rows().find(r => r.studentId === uid()); }
  App.lb = { rows, myRow, displayName, batchSize };
  const move = r => {
    if (r.prev == null) return '<span class="badge gray" title="' + esc(t("lb.new")) + '">' + t("lb.new") + '</span>';
    const d = r.prev - r.rank;
    return d > 0 ? '<span class="badge green" aria-label="' + esc(fill(t("lb.up"), { n: d })) + '">▲ ' + num(d) + '</span>'
      : d < 0 ? '<span class="badge red" aria-label="' + esc(fill(t("lb.down"), { n: -d })) + '">▼ ' + num(-d) + '</span>' : '<span class="badge gray" aria-label="' + esc(t("lb.same")) + '">—</span>';
  };
  const topPct = rank => Math.max(1, Math.ceil(rank / batchSize() * 100));

  /* ======================= shared bits ======================= */
  const nextExam = cids => DB.exams.filter(e => e.kind === "weekly" && cids.indexOf(e.courseId) > -1 && D(e.windowTo) >= Date.now()).sort((a, b) => D(a.windowFrom) - D(b.windowFrom))[0];
  const upcomingLive = cids => DB.liveClasses.filter(l => l.status === "upcoming" && cids.indexOf(l.courseId) > -1).sort((a, b) => D(a.date) - D(b.date));
  const joinOpensAt = l => D(l.date).getTime() - 10 * 60e3;
  const reminded = l => DB.liveReminders.some(x => x.userId === uid() && x.liveId === l.id);
  function hscTarget(u) {
    const dates = DB.settings.hscDates || {}, y = String(((u && u.profile) || {}).hscYear || "");
    const all = Object.keys(dates).sort().map(k => [k, dates[k]]).filter(x => D(x[1]).getTime() > Date.now());
    return all.find(x => x[0] >= y) || all[0] || null;
  }
  function heat(u) {
    const days = {}, key = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
    const mark = iso => { if (!iso) return; const d = new Date(iso); if (!isNaN(d)) days[key(d)] = (days[key(d)] || 0) + 1; };
    DB.lessonProgress.filter(p => p.userId === u).forEach(p => { mark(p.at); if (p.doneAt && p.doneAt !== p.at) mark(p.doneAt); });
    DB.practiceAttempts.filter(a => a.userId === u).forEach(a => mark(a.at));
    DB.results.filter(r => r.studentId === u).forEach(r => mark(r.submittedAt));
    DB.threads.filter(th => th.authorId === u).forEach(th => mark(th.createdAt));
    let h = "", active = 0;
    const today = new Date(); today.setHours(12, 0, 0, 0);
    for (let i = 83; i >= 0; i--) {
      const d = new Date(today); d.setDate(d.getDate() - i);
      const n = days[key(d)] || 0; if (n) active++;
      h += '<i class="' + (n >= 4 ? "l4" : n === 3 ? "l3" : n === 2 ? "l2" : n === 1 ? "l1" : "") + '" title="' + esc(d.toLocaleDateString(loc(), { day: "numeric", month: "short" }) + " · " + n) + '"></i>';
    }
    return { h, active };
  }
  function weekXp(u) {
    const since = Date.now() - 7 * 864e5, xp = DB.settings.xp || {};
    const lessons = DB.lessonProgress.filter(p => p.userId === u && p.done && p.doneAt && new Date(p.doneAt).getTime() > since).length * (xp.lesson || 0);
    const prac = DB.practiceAttempts.filter(a => a.userId === u && new Date(a.at).getTime() > since).reduce((s, a) => s + a.right * (xp.mcq || 0), 0);
    return lessons + prac;
  }
  function liveCardSmall(l) {
    const on = reminded(l), canJoin = Date.now() >= joinOpensAt(l);
    return '<div class="card p"><div class="between"><span class="badge purple">' + t("d.upcomingDoubt") + '</span><span style="color:var(--purple)">' + ic("video") + '</span></div>' +
      '<h3 class="mt">' + esc(l.title) + '</h3><p class="small">' + fmtDay(l.date) + ' · ' + fmtTime(l.date) + ' · ' + esc(l.instructor) + '</p>' +
      '<div class="row wrap" style="gap:8px">' + (canJoin ? '<button class="btn btn-primary btn-sm" onclick="App.live.join(\'' + l.id + '\')">' + t("lv.join") + '</button>'
        : '<button class="btn btn-sm ' + (on ? "btn-primary" : "btn-outline") + '" aria-pressed="' + on + '" onclick="App.live.remind(\'' + l.id + '\')">' + ic(on ? "check" : "bell") + t(on ? "cl.remindOn" : "cl.remind") + '</button>') +
      '<button class="btn btn-ghost btn-sm" onclick="App.go(\'live\')">' + t("s.live") + ' ' + ic("arrowRight") + '</button></div></div>';
  }

  /* ======================= dashboard · mobile =======================
     Structure (no card-in-card):
       1 header band — gradient glass, curved foot: greeting + streak badge + 3 plain numbers
       2 continue strip — frosted glass, tucked under the band's curve
       3 shortcut row — one raised panel, 4 icon buttons (only routes NOT in the bottom nav)
       4 "coming up" — one frosted panel: title row + timeline rows with a round action
       5 text tabs — weak topics | last result, one panel below
     Only the data this layout shows is computed (no heatmap / trend / chapter list). */
  let dshTab = "weak";
  /* entrance animations play when you arrive on the dashboard, not on in-page re-renders
     (e.g. toggling a reminder re-renders the same route) */
  let lastHash = null;
  App.afterRender(function () {
    const root = document.querySelector(".dsh.dsh-intro");
    lastHash = location.hash;
    if (root) countUp(root);
    scrollFx();
  });
  /* ---- scroll effects: hero parallax + reveal-on-scroll (transform/opacity only) ---- */
  let sfxBand = null, sfxRaf = 0, sfxIO = null;
  function parallax() {
    sfxRaf = 0;
    if (!sfxBand || !sfxBand.isConnected) return;
    const sc = sfxBand.closest(".content");
    sfxBand.style.setProperty("--sy", Math.min(400, Math.max(0, sc ? sc.scrollTop : (window.scrollY || 0))).toFixed(1));
  }
  window.addEventListener("scroll", function () { if (sfxBand && !sfxRaf) sfxRaf = requestAnimationFrame(parallax); }, { passive: true, capture: true }); /* capture: in-app scrolling happens in .content */
  function scrollFx() {
    if (sfxIO) { sfxIO.disconnect(); sfxIO = null; }
    sfxBand = null;
    const root = document.querySelector(".dsh");
    if (!root || reduceMotion()) return;
    sfxBand = root.querySelector(".dsh-band"); parallax();
    if (!root.classList.contains("dsh-sr")) return;          /* re-renders show everything at once */
    const items = root.querySelectorAll(".dsh-sr-item");
    if (!("IntersectionObserver" in window)) { items.forEach(e => e.classList.add("in")); return; }
    sfxIO = new IntersectionObserver(function (es) {
      es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); sfxIO.unobserve(en.target); } });
    }, { threshold: 0.2, rootMargin: "0px 0px -12% 0px" });   /* reveal once it clears the bottom nav */
    items.forEach(e => sfxIO.observe(e));
  }
  const reduceMotion = () => { try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
  function countUp(root) {
    if (reduceMotion()) return;
    root.querySelectorAll("[data-count]").forEach(el => {
      const to = +el.getAttribute("data-count") || 0, from = +el.getAttribute("data-from") || 0;
      const pre = el.getAttribute("data-prefix") || "", suf = el.getAttribute("data-suffix") || "";
      const t0 = performance.now() + (+el.getAttribute("data-delay") || 0), dur = +el.getAttribute("data-dur") || 1100;
      if (to === from) return;
      el.textContent = pre + num(from) + suf;
      (function step(now) {
        const k = Math.min(1, Math.max(0, (now - t0) / dur)), e = 1 - Math.pow(1 - k, 3);
        el.textContent = pre + num(Math.round(from + (to - from) * e)) + suf;
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    });
  }
  /* header art — two thin orbits off the top-right corner with a node circling each (decorative) */
  const bandArt = '<svg class="dsh-art" viewBox="0 0 390 230" preserveAspectRatio="xMaxYMin slice" aria-hidden="true" focusable="false">' +
    '<circle class="blob" cx="10" cy="250" r="120"/>' +
    '<circle class="arc" cx="372" cy="-6" r="58"/>' +
    '<circle class="arc" cx="372" cy="-6" r="102"/>' +
    '<circle class="arc dash" cx="372" cy="-6" r="146"/>' +
    '<g class="orbit o1"><circle class="halo" cx="314" cy="-6" r="6"/><circle class="node" cx="314" cy="-6" r="2.6"/></g>' +
    '<g class="orbit o2"><circle class="halo" cx="372" cy="96" r="6"/><circle class="node" cx="372" cy="96" r="2.6"/></g>' +
    '</svg>';
  function mobileDash(u, c, b, cids) {
    const intro = lastHash !== location.hash;
    const S = App.cl.stats(c.id), cur = App.lesson(S.cur);
    const ended = b.end && D(b.end).getTime() + 864e5 < Date.now();
    const hsc = hscTarget(u), mine = myRow();
    const weak = App.learn ? App.learn.weakTopics(u.id, c.id, 3) : [];
    const last = DB.results.filter(r => r.studentId === u.id && !r.practice).sort((a, b2) => new Date(b2.submittedAt || 0) - new Date(a.submittedAt || 0))[0];
    const exam = nextExam(cids), live = upcomingLive(cids)[0];
    const liveNow = live && Date.now() >= joinOpensAt(live);
    const go = r => 'onclick="App.go(\'' + r + '\')"';
    const streak = u.streak || 0;

    /* 1 · header band */
    const hscDays = hsc ? Math.ceil((D(hsc[1]).getTime() - Date.now()) / 864e5) : null;
    /* hero numbers count in on arrival (XP up, rank down towards yours, days up); final value is in the HTML */
    const cnt = (to, from, pre, delay) => ' data-count="' + to + '" data-from="' + from + '" data-prefix="' + (pre || "") + '" data-delay="' + delay + '" data-dur="1300"';
    const num3 = (v, k, route, anim, i) => '<div class="dsh-num" style="--i:' + i + '"' + (route ? ' role="link" tabindex="0" ' + go(route) : '') + '><b' + (anim || '') + '>' + v + '</b><span>' + k + '</span></div>';
    const board = App.lb ? App.lb.batchSize() : 0;
    const head = '<header class="dsh-band">' + bandArt +
      '<div class="dsh-id"><div class="dsh-id-txt"><h1>' + t("d.hello") + ', ' + esc(u.name.split(" ")[0]) + '</h1>' +
        '<p class="dsh-sub">' + (live ? (bn() ? "পরবর্তী লাইভ ক্লাস · " : "Next live class · ") + fmtDay(live.date) + " · " + fmtTime(live.date) : esc(c.title)) + '</p></div>' +
      '<span class="dsh-streak' + (streak ? '' : ' off') + '" title="' + esc(streak ? fill(t("dh.streakLine"), { n: streak }) : t("dh.startStreak")) + '">' +
        '<i aria-hidden="true">🔥</i>' + fill(t("dsh.dayStreak"), { n: streak }) + '</span></div>' +
      '<div class="dsh-nums">' +
        num3(num(u.xp || 0), t("dsh.xp"), null, u.xp ? cnt(u.xp, 0, "", 250) : "", 0) +
        num3(mine ? "#" + num(mine.rank) : "—", t("dsh.rank"), "leaderboard", mine ? cnt(mine.rank, Math.max(mine.rank, board), "#", 400) : "", 1) +
        num3(hscDays != null ? num(hscDays) : "—", hsc ? fill(t("dsh.toHsc"), { y: hsc[0] }) : t("dsh.toHscNone"), null, hscDays ? cnt(hscDays, 0, "", 550) : "", 2) +
      '</div></header>';

    /* 2 · continue strip */
    let where = "";
    if (cur) {
      const ch = App.chapter(cur.chapterId), ls = App.lessonsOf(cur.chapterId).filter(l => l.status === "published").sort((a, b2) => a.n - b2.n);
      where = (ch ? t("cl.ch") + ' ' + num(ch.n) + ' · ' : '') + fill(t("dsh.lessonOf"), { d: ls.indexOf(cur) + 1, n: ls.length });
    }
    const strip = '<button class="dsh-strip" ' + go(cur ? "lesson/" + cur.id : "chapters/" + c.id) + '>' +
      '<span class="dsh-ring" role="img" aria-label="' + esc(fill(t("cl.ringLabel"), { n: S.pct })) + '">' +
        '<svg viewBox="0 0 52 52" aria-hidden="true" focusable="false"><circle class="trk" cx="26" cy="26" r="23"/>' +
        (S.pct ? '<circle class="val" cx="26" cy="26" r="23" pathLength="100" style="--off:' + (100 - S.pct) + '"/>' : '') + '</svg>' +
        '<b data-count="' + S.pct + '" data-suffix="%">' + num(S.pct) + '%</b></span>' +
      '<span class="dsh-strip-txt"><small>' + (cur ? t("d.continue") : t("cl.openCourse")) + '</small><b>' + esc(cur ? cur.title : c.title || "") + '</b>' +
        '<span>' + (where || fill(t("cl.lessonsDone"), { d: S.n.done, n: S.total })) + '</span></span>' +
      '<span class="dsh-play"><span>' + t("cl.continue") + '</span>' + ic("arrowRight") + '</span></button>';

    const endedNote = ended ? '<div class="notice warn dsh-note">' + ic("calendar") + ' <span><b>' + fill(t("dh.endedT"), { date: fmtDate(b.end) }) + '</b> ' +
      '<a class="dsh-link" ' + go("courses") + '>' + t("dh.renew") + '</a></span></div>' : '';

    /* 3 · shortcut row (bottom nav already has Courses / Practice / Exams / Q&A) */
    const lbUp = mine && mine.prev != null && mine.prev > mine.rank ? mine.prev - mine.rank : 0;
    const sc = (i, label, route, badge, tone) => '<button class="dsh-sc" ' + go(route) + '><span class="dsh-sc-ic">' + ic(i) +
      (badge ? '<em class="dsh-badge ' + (tone || '') + '">' + badge + '</em>' : '') + '</span><span>' + label + '</span></button>';
    const navTile = (art, label, route, action, badge) => '<button type="button" class="dsh-sc" ' +
      (action || go(route)) + '><span class="dsh-sc-ic">' + App.art(art) +
      (badge ? '<em class="dsh-badge red">' + badge + '</em>' : '') + '</span><span>' + label + '</span></button>';
    const shortcuts = '<section class="main-menu"><h2>' + (bn() ? "প্রধান মেনু" : "Main menu") + '</h2><nav class="dsh-scs">' +
      navTile("courses",t("bn.courses"),"my-courses") +
      navTile("recordedLesson",bn() ? "লেসন" : "Lessons","chapters/" + c.id) +
      navTile("qa",t("bn.qa"),"qa") + navTile("weeklyExam",t("bn.exams"),"weekly-exams") +
      navTile("liveClass",t("dsh.scLive"),"live",null,liveNow ? t("dsh.liveTag") : "") +
      navTile("questionBank",t("s.qbank"),"qbank") + navTile("results",t("dsh.scResults"),"results") +
      navTile("more",t("md.title"),null,'onclick="App.openDrawer()"' ) + '</nav></section>';
    const chapters = App.chaptersOf(c.id).filter(ch => ch.status === "published");
    const chapterRail = chapters.length ? '<section class="chapter-shelf"><div class="between"><h2>' +
      (bn() ? "তোমার অধ্যায়" : "Your chapters") + '</h2><button class="link" ' + go("chapters/" + c.id) + '>' + t("a.viewAll") +
      '</button></div><div class="shelf-track">' + chapters.map(ch => {
        const lessons = App.lessonsOf(ch.id).filter(l => l.status === "published");
        const open = App.cl.chOpen(ch);
        return '<button class="shelf-book" ' + go(open ? "chapter/" + ch.id : "chapters/" + c.id) + '><small>' +
          t("cl.chapter") + ' ' + num(ch.n) + '</small><b>' + esc(ch.title) + '</b><span>' +
          (open ? num(lessons.length) + " " + t("s.lessons") : t("cl.openCourse")) + '</span></button>';
      }).join("") + '</div></section>' : '';

    /* 4 · coming up */
    const items = [];
    if (exam) {
      const open = Date.now() >= D(exam.windowFrom).getTime() && Date.now() <= D(exam.windowTo).getTime();
      items.push({ at: exam.windowFrom, kind: "exam", label: t("dsh.exam"), title: exam.title,
        act: open ? '<button class="dsh-act on" ' + go("exam/" + exam.id) + '>' + t("dsh.start") + '</button>'
          : '<button class="dsh-act" ' + go("exam/" + exam.id + "/practice") + '>' + t("dsh.practise") + '</button>' });
    }
    if (live) {
      const on = reminded(live);
      items.push({ at: live.date, kind: "live", label: t("dsh.live"), title: live.title,
        act: liveNow ? '<button class="dsh-act on" onclick="App.live.join(\'' + live.id + '\')">' + t("lv.join") + '</button>'
          : '<button class="dsh-act dsh-bell' + (on ? ' on' : '') + '" aria-pressed="' + on + '" aria-label="' + esc(t(on ? "cl.remindOn" : "cl.remind")) + '" onclick="App.live.remind(\'' + live.id + '\')">' + ic(on ? "check" : "bell") + '</button>' });
    }
    items.sort((a, b2) => D(a.at) - D(b2.at));
    const coming = '<section class="dsh-panel glassy"><div class="dsh-ph"><h2>' + t("dsh.upNext") + '</h2>' +
      '<button class="dsh-link" ' + go("weekly-exams") + '>' + t("dsh.all") + ic("chevronRight") + '</button></div>' +
      (items.length ? '<ol class="dsh-time">' + items.map((x, i) => { const d = D(x.at);
        return '<li class="dsh-ev ' + x.kind + '" style="--i:' + i + '"><time class="dsh-day" datetime="' + esc(x.at) + '"><small>' + esc(d.toLocaleDateString(loc(), { weekday: "short" })) + '</small><b>' + num(d.getDate()) + '</b></time>' +
          '<div class="dsh-ev-txt"><span>' + x.label + ' · ' + fmtTime(x.at) + '</span><b>' + esc(x.title) + '</b></div>' + x.act + '</li>'; }).join("") + '</ol>'
        : '<p class="dsh-empty">' + t(ended ? "dh.examsEnded" : "dsh.calm") + '</p>') + '</section>';

    /* 5 · text tabs: weak topics | last result */
    const weakPane = weak.length ? weak.map((s, i) => { const l = App.lesson(s.lid) || {};
        return '<button class="dsh-topic dsh-sr-item" style="--i:' + i + '" ' + go("lesson/" + l.id) + '><span class="dsh-topic-t">' + esc(l.title) + '</span><b>' + num(s.pct) + '%</b>' +
          '<span class="dsh-chev" aria-hidden="true">' + ic("chevronRight") + '</span>' +
          '<i class="dsh-bar"><i class="' + (s.pct < 50 ? "coral" : "amber") + '" style="width:' + s.pct + '%"></i></i></button>'; }).join("")
      : '<p class="dsh-empty">' + t("dh.noWeak") + '</p>';
    let lastPane = '<p class="dsh-empty">' + t("dh.noResult") + '</p>';
    if (last) {
      const ok = last.state === "PUBLISHED", dlt = ok && last.prevRank && last.rank ? last.prevRank - last.rank : 0, e = App.exam(last.examId) || {};
      lastPane = '<button class="dsh-result dsh-sr-item" ' + go("result/" + last.id) + '>' +
        '<span class="dsh-score"><b>' + num(ok ? last.total : last.mcqScore) + '</b><small>/' + num(ok ? last.maxTotal : last.mcqTotal) + '</small></span>' +
        '<span class="dsh-result-t"><b>' + esc(e.title || "") + '</b>' +
          '<span>' + (ok && last.rank ? '#' + num(last.rank) + ' / ' + num(last.takers) + (dlt > 0 ? ' · <em>▲ ' + num(dlt) + '</em>' : '') : t(ok ? "xm.stPublished" : "xm.stAwaiting")) + '</span></span>' +
        '<span class="dsh-chev" aria-hidden="true">' + ic("chevronRight") + '</span></button>';
    }
    const tab = (k, label) => '<button role="tab" id="dsh-tab-' + k + '" aria-controls="dsh-pane-' + k + '" aria-selected="' + (dshTab === k) + '" class="' + (dshTab === k ? "on" : "") + '" onclick="App.dsh.tab(\'' + k + '\')">' + label + '</button>';
    const pane = (k, html) => '<div role="tabpanel" id="dsh-pane-' + k + '" aria-labelledby="dsh-tab-' + k + '"' + (dshTab === k ? '' : ' hidden') + '>' + html + '</div>';
    const tabs = '<section class="dsh-tabbed"><div class="dsh-tabs dsh-sr-item" role="tablist">' + tab("weak", t("dsh.weak")) + tab("last", t("dsh.last")) + '</div>' +
      '<div class="dsh-panel raised">' + pane("weak", weakPane) + pane("last", lastPane) + '</div></section>';

    /* .dsh-fold fills the first screen (topbar → bottom nav); the hero absorbs the spare height,
       so "Weak topics" always starts below the fold */
    return '<div class="dash-page dsh' + (intro ? ' dsh-intro dsh-sr' : '') + '">' +
      '<div class="dsh-fold"><div class="dsh-top">' + head + strip + '</div>' + endedNote + shortcuts + chapterRail + coming + '</div></div>';
  }
  App.dsh = {
    tab(k) {
      dshTab = k === "last" ? "last" : "weak";
      document.querySelectorAll(".dsh-tabs [role=tab]").forEach(b => { const on = b.id === "dsh-tab-" + dshTab; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
      document.querySelectorAll(".dsh [role=tabpanel]").forEach(p => {
        p.hidden = p.id !== "dsh-pane-" + dshTab; p.classList.toggle("dsh-fill", !p.hidden);
        if (!p.hidden) p.querySelectorAll(".dsh-sr-item").forEach(e => e.classList.add("in"));
      });
    }
  };
  /* switching across the tablet breakpoint swaps layouts (mobile dashboard covers ≤1024px) */
  const DASH_MQ = "(max-width:1024px)";
  (function () {
    let wasMobile = window.matchMedia(DASH_MQ).matches;
    window.addEventListener("resize", function () {
      const m = window.matchMedia(DASH_MQ).matches; if (m === wasMobile) return; wasMobile = m;
      if (/^#\/dashboard\b/.test(location.hash) || (!location.hash && App.state.role === "STUDENT")) App.render();
    });
  })();

  /* ======================= dashboard ======================= */
  const origDash = V.dashboard;
  V.dashboard = function () {
    const u = me(), ens = App.myEnrollments();
    if (!u || u.role !== "STUDENT" || !ens.length || !App.cl) return origDash.apply(this, arguments);   /* not enrolled / payment pending states */
    const en = ens[0], c = App.course(en.courseId) || {}, b = DB.batches.find(x => x.id === en.batchId) || {};
    const cids = ens.map(e => e.courseId);
    if (window.matchMedia(DASH_MQ).matches) return mobileDash(u, c, b, cids);
    const S = App.cl.stats(c.id), cur = App.lesson(S.cur);
    const ended = b.end && D(b.end).getTime() + 864e5 < Date.now();
    const exam = nextExam(cids), live = upcomingLive(cids)[0];
    const lbr = rows(), mine = lbr.find(r => r.studentId === u.id);
    const chs = App.chaptersOf(c.id).slice().sort((a, b2) => a.n - b2.n);
    const chDone = chs.filter(ch => { const ls = App.lessonsOf(ch.id).filter(l => l.status === "published"); return ls.length && ls.every(l => App.cl.stateOf(l, S.cur, S.all) === "done"); }).length;
    const best = Math.max(u.bestStreak || 0, u.streak || 0);
    const pub = myPublished(u.id).filter(r => !r.practice);
    const last = DB.results.filter(r => r.studentId === u.id && !r.practice).sort((a, b2) => new Date(b2.submittedAt || 0) - new Date(a.submittedAt || 0))[0];
    const weak = App.learn ? App.learn.weakTopics(u.id, c.id, 3) : [];
    const mis = App.learn ? App.learn.mistakes(u.id, c.id) : [];
    const hsc = hscTarget(u), ht = heat(u.id);

    const head = App.pageHead(t("d.hello") + ", " + esc(u.name.split(" ")[0]) + " 👋", new Date().toLocaleDateString(loc(), { weekday: "long", day: "numeric", month: "long" }));
    const hero = '<div class="glass on-grad pad-l dash-hero" style="background:var(--scrim),radial-gradient(circle at 92% 0,rgba(255,255,255,.20),transparent 45%),var(--grad);color:#fff;margin-bottom:18px;position:relative;overflow:hidden">' +
      '<span class="badge" style="background:rgba(255,255,255,.22);color:#fff">' + esc(b.name || "") + '</span>' +
      '<h2 class="dh-title">' + esc(c.title || "") + '</h2>' +
      '<p class="dh-sub">' + (u.streak ? fill(t("dh.streakLine"), { n: u.streak }) : t("dh.startStreak")) + '</p>' +
      '<div class="dh-prog-wrap"><div class="between small" style="color:#fff"><span>' + fill(t("cl.lessonsDone"), { d: S.n.done, n: S.total }) + '</span><b>' + num(S.pct) + '%</b></div>' +
      '<div class="progress dh-prog"><i style="width:' + S.pct + '%"></i></div></div>' +
      '<button class="btn dh-btn" onclick="App.go(\'' + (cur ? "lesson/" + cur.id : "chapters/" + c.id) + '\')">' + (cur ? t("d.continue") + ' · ' + esc(cur.title) : t("cl.openCourse")) + ' ' + ic("arrowRight") + '</button>' +
      '<span class="hero-trophy" aria-hidden="true">' + ic("trophy") + '</span></div>';
    const endedNote = ended ? '<div class="notice warn mb">' + ic("calendar") + ' <span><b>' + fill(t("dh.endedT"), { date: fmtDate(b.end) }) + '</b> ' + t("dh.endedS") +
      ' <a style="color:var(--b2);font-weight:700;cursor:pointer" onclick="App.go(\'courses\')">' + t("dh.renew") + '</a></span></div>' : '';
    const stats = '<div class="stat-grid">' +
      App.stat(t("d.streak"), num(u.streak || 0) + " 🔥", fill(t("dh.best"), { n: best }), "up") +
      App.stat(t("d.xp"), num(u.xp || 0), fill(t("dh.weekXp"), { n: weekXp(u.id) }), "up") +
      App.stat(t("d.boardRank"), mine ? "#" + num(mine.rank) : "—", mine ? fill(t("lb.topPct"), { n: topPct(mine.rank) }) : t("dh.noRank"), "up") +
      App.stat(t("dh.chapters"), num(chDone) + "/" + num(chs.length), fill(t("dh.chOpen"), { n: chs.filter(App.cl.chOpen).length }), "") + '</div>';

    /* next exam + live */
    const examBox = exam ? (function () {
      const w = { from: D(exam.windowFrom).getTime(), to: D(exam.windowTo).getTime() }, open = Date.now() >= w.from && Date.now() <= w.to;
      return '<div class="card p"><div class="between"><span class="badge amber">' + t("d.upcomingExam") + '</span><span style="color:var(--amber)">' + ic("calendar") + '</span></div>' +
        '<h3 class="mt">' + esc(exam.title) + '</h3><p class="small">' + fill(t("xm.qMix"), { n: exam.qids.length, m: exam.cqId ? 1 : 0 }) + ' · ' + fmtDay(exam.windowFrom) + ' · ' + fmtTime(exam.windowFrom) + '</p>' +
        '<div class="row wrap" style="gap:8px">' + (open ? '<button class="btn btn-primary btn-sm" onclick="App.go(\'exam/' + exam.id + '\')">' + t("ex.start") + '</button>'
          : '<button class="btn btn-outline btn-sm" onclick="App.go(\'exam/' + exam.id + '/practice\')">' + t("xm.practiceTry") + '</button>') +
        '<button class="btn btn-ghost btn-sm" onclick="App.go(\'weekly-exams\')">' + t("s.weekly") + ' ' + ic("arrowRight") + '</button></div></div>';
    })() : '<div class="card p"><span class="badge gray">' + t("d.upcomingExam") + '</span><p class="small mt">' + t(ended ? "dh.examsEnded" : "xm.noNext") + '</p></div>';
    const liveBox = live ? liveCardSmall(live) : '<div class="card p"><span class="badge gray">' + t("d.upcomingDoubt") + '</span><p class="small mt">' + t("cl.noLive") + '</p>' +
      '<button class="btn btn-ghost btn-sm" onclick="App.go(\'live\')">' + t("cl.seeLive") + '</button></div>';

    /* last result */
    let lastBox;
    if (!last) lastBox = '<div class="card p"><h3>' + t("dh.lastResult") + '</h3><p class="small mt-s">' + t("dh.noResult") + '</p><button class="btn btn-outline btn-sm" onclick="App.go(\'weekly-exams\')">' + t("s.weekly") + '</button></div>';
    else {
      const e = App.exam(last.examId) || {}, ok = last.state === "PUBLISHED";
      const d = ok && last.prevRank && last.rank ? last.prevRank - last.rank : null;
      lastBox = '<div class="card p clickable hover" onclick="App.go(\'result/' + last.id + '\')"><div class="between"><h3>' + t("dh.lastResult") + '</h3>' +
        (ok ? '<span class="badge green">' + t("xm.stPublished") + '</span>' : '<span class="badge amber">' + t("xm.stAwaiting") + '</span>') + '</div>' +
        '<div class="small muted mt-s">' + esc(e.title || "") + '</div>' +
        '<div class="row mt-s" style="gap:18px;align-items:flex-end"><div><div style="font-size:30px;font-weight:800;line-height:1;color:var(--b2)">' + num(ok ? last.total : last.mcqScore) +
          '<span class="muted" style="font-size:16px"> / ' + num(ok ? last.maxTotal : last.mcqTotal) + '</span></div><div class="tiny muted">' + t(ok ? "xm.yourScore" : "xm.mcqScore") + '</div></div>' +
        (ok && last.rank ? '<div><b style="font-size:20px">#' + num(last.rank) + '</b> <span class="small muted">/ ' + num(last.takers) + '</span>' +
          (d != null ? ' <span class="badge ' + (d > 0 ? "green" : d < 0 ? "red" : "gray") + '">' + (d > 0 ? "▲ " + num(d) : d < 0 ? "▼ " + num(-d) : "—") + '</span>' : '') + '<div class="tiny muted">' + t("xm.batchRank") + '</div></div>' : '') +
        '</div>' + (!ok ? '<div class="small muted mt-s">' + t("xm.cqSunday") + '</div>' : '') + '</div>';
    }
    /* weak topics */
    const weakBox = '<div class="card p"><h3>' + t("dh.weak") + '</h3>' + (weak.length ? weak.map(s => {
        const l = App.lesson(s.lid);
        return '<div class="between small mt"><a style="cursor:pointer;color:inherit" onclick="App.go(\'lesson/' + l.id + '\')">' + esc(l.title) + '</a><b>' + num(s.pct) + '%</b></div>' +
          '<div class="progress thin mt-s"><i class="' + (s.pct < 50 ? "coral" : "amber") + '" style="width:' + s.pct + '%"></i></div>';
      }).join("") : '<p class="small mt-s">' + t("dh.noWeak") + '</p>') +
      '<div class="row wrap mt" style="gap:8px">' + (mis.length ? '<button class="btn btn-primary btn-sm" onclick="App.pr.start(\'mistakes\')">' + ic("refresh") + fill(t("dh.reviseMistakes"), { n: Math.min(20, mis.length) }) + '</button>' : '') +
      '<button class="btn btn-ghost btn-sm" onclick="App.go(\'practice\')">' + t("s.practice") + '</button></div></div>';
    /* top 3 + my row */
    const top = lbr.slice(0, 3);
    const lbBox = '<div class="card p"><div class="between"><h3>' + t("s.leaderboard") + '</h3><button class="link" onclick="App.go(\'leaderboard\')">' + t("a.seeAll") + ' →</button></div><div class="list mt-s">' +
      top.concat(mine && mine.rank > 3 ? [mine] : []).map(r => '<div class="li" style="' + (r.studentId === u.id ? "border-color:var(--b2);background:rgba(96,143,251,.06)" : "") + '"><b style="width:26px;text-align:center">' + num(r.rank) + '</b>' +
        '<div class="grow"><div class="li-t">' + (r.studentId === u.id ? t("lb.you") + " · " : "") + esc(displayName(r)) + '</div><div class="li-s">' + esc(r.college || "") + '</div></div><b>' + num(r.score) + '%</b>' + move(r) + '</div>').join("") + '</div></div>';
    /* chapter progress */
    const chBox = '<div class="card p"><div class="between"><h3>' + t("dh.chProgress") + '</h3><button class="link" onclick="App.go(\'chapters/' + c.id + '\')">' + t("a.seeAll") + ' →</button></div><div class="list mt-s">' +
      chs.map(ch => {
        const ls = App.lessonsOf(ch.id).filter(l => l.status === "published"), dn = ls.filter(l => App.cl.stateOf(l, S.cur, S.all) === "done").length, open = App.cl.chOpen(ch);
        const pc = ls.length ? Math.round(dn / ls.length * 100) : 0;
        return '<div class="li' + (open ? ' clickable" onclick="App.go(\'chapter/' + ch.id + '\')"' : '" style="opacity:.6"') + '><span class="tile sm ' + (!open ? "slate" : pc === 100 ? "green" : "") + '">' + (open ? num(ch.n) : ic("lock")) + '</span>' +
          '<div class="grow"><div class="li-t">' + esc(ch.title) + '</div>' + (open ? '<div class="progress thin mt-s"><i class="' + (pc === 100 ? "green" : "") + '" style="width:' + pc + '%"></i></div>' : '') +
          '<div class="li-s">' + (open ? fill(t("cl.doneOf"), { d: dn, n: ls.length }) : ch.opensAt ? fill(t("cl.opensOn"), { date: fmtDay(ch.opensAt) }) : t("c.comingSoon")) + '</div></div></div>';
      }).join("") + '</div></div>';
    /* HSC countdown */
    const hscBox = hsc ? (function () {
      const days = Math.ceil((D(hsc[1]).getTime() - Date.now()) / 864e5);
      return '<div class="card p"><div class="between"><h3>' + fill(t("dh.hscT"), { y: hsc[0] }) + '</h3><span class="tile sm amber">' + ic("graduation") + '</span></div>' +
        '<div class="mt-s"><b style="font-size:32px;color:var(--b2)">' + num(days) + '</b> <span class="small muted">' + t("dh.daysLeft") + '</span></div>' +
        '<div class="small muted">' + fill(t("dh.hscOn"), { date: fmtDate(hsc[1]) }) + ' · ' + fill(t("dh.weeksLeft"), { n: Math.floor(days / 7) }) + '</div></div>';
    })() : '';
    /* trend (real weekly results) + heatmap (real activity) */
    const trend = pub.filter(r => !r.demo).slice(0, 6).reverse();
    const trendBox = '<div class="card p"><div class="between"><h3>' + t("d.weeklyTrend") + '</h3><span class="badge blue">' + fill(t("dh.lastN"), { n: trend.length }) + '</span></div>' +
      (trend.length ? '<div class="bar-chart mt">' + trend.map(r => { const v = Math.round(r.total / r.maxTotal * 100), e = App.exam(r.examId) || {};
        return '<div class="b" title="' + esc(e.title || "") + '"><small>' + num(v) + '</small><i style="height:' + Math.max(4, v) + '%"></i><small>' + esc((e.title || "").split(" · ")[0].replace(/^Week\s*/i, "W")) + '</small></div>'; }).join("") + '</div>'
        : '<p class="small muted mt">' + t("dh.noTrend") + '</p>') + '</div>';
    const heatBox = '<div class="card p"><div class="between"><h3>' + t("d.heat") + '</h3><span class="small muted">' + fill(t("dh.activeDays"), { n: ht.active }) + '</span></div><div class="heat mt">' + ht.h + '</div>' +
      '<div class="row small muted mt-s"><span>' + t("dh.less") + '</span><i style="width:11px;height:11px;border-radius:3px;background:var(--surface-3);display:inline-block"></i><i style="width:11px;height:11px;border-radius:3px;background:var(--b2);display:inline-block"></i><span>' + t("dh.more") + '</span></div></div>';
    const quick = (i, label, route) => '<div class="card p hover" style="cursor:pointer;text-align:center" onclick="App.go(\'' + route + '\')"><span class="tile" style="margin:0 auto">' + ic(i) + '</span><div class="small" style="font-weight:700;margin-top:8px">' + label + '</div></div>';

    return '<div class="dash-page">' + head + endedNote + hero + stats +
      '<div class="grid grid-2 mt dash-next">' + examBox + liveBox + '</div>' +
      '<div class="grid grid-2 mt">' + lastBox + weakBox + '</div>' +
      '<div class="quick-actions"><div class="section-head"><h2>' + t("d.quick") + '</h2></div><div class="grid grid-4">' +
        quick("checkCircle", t("s.practice"), "practice") + quick("clipboard", t("s.qbank"), "qbank") + quick("message", t("f.askQuestion"), "qa") + quick("target", t("s.score"), "score") + '</div></div>' +
      '<div class="grid grid-2 mt">' + lbBox + chBox + '</div>' +
      '<div class="grid grid-2 mt dash-charts">' + trendBox + heatBox + '</div>' +
      (hscBox ? '<div class="grid grid-2 mt">' + hscBox + '<div class="card p"><h3>' + t("s.notifications") + '</h3><p class="small mt-s">' + fill(t("dh.unread"), { n: App.unreadCount() }) + '</p><button class="btn btn-outline btn-sm" onclick="App.go(\'notifications\')">' + ic("bell") + t("a.view") + '</button></div></div>' : '') +
      '</div>';
  };

  /* ======================= leaderboard ======================= */
  let lbTab = "week";
  V.leaderboard = function () {
    const u = me(), all = rows(), mine = all.find(r => r.studentId === uid());
    const pref = ((u && u.profile) || {}).leaderboard || "full";
    let list;
    if (lbTab === "week") list = rank(all.map(r => Object.assign({}, r)), "weekly").map(r => Object.assign(r, { pos: r.rank, val: r.weekly }));
    else if (lbTab === "improved") list = all.filter(r => r.prev != null).map(r => Object.assign({}, r, { gain: r.prev - r.rank })).sort((a, b) => b.gain - a.gain).map((r, i) => Object.assign(r, { pos: i + 1, val: r.score }));
    else list = all.map(r => Object.assign({}, r, { pos: r.rank, val: r.score }));
    const me2 = list.find(r => r.studentId === uid());
    const ex = nextExam(App.myEnrollments().map(e => e.courseId));
    const tabs = '<div class="tabs mb" role="tablist">' + [["week", "lb.week"], ["overall", "lb.overall"], ["improved", "lb.improved"]].map(x =>
      '<button role="tab" class="' + (lbTab === x[0] ? "on" : "") + '" aria-selected="' + (lbTab === x[0]) + '" onclick="App.live.lbTab(\'' + x[0] + '\')">' + t(x[1]) + '</button>').join("") + '</div>';
    const band = mine ? '<div class="card p pad-l mb"><div class="between wrap" style="gap:12px"><div><div class="eyebrow">' + t("lb.yourPlace") + '</div>' +
        '<div class="row" style="gap:10px;align-items:baseline"><b style="font-size:30px;color:var(--b2)">#' + num(mine.rank) + '</b><span class="small muted">' + fill(t("lb.ofN"), { n: batchSize() }) + '</span>' + move(mine) + '</div>' +
        '<div class="small mt-s">' + fill(t("lb.band"), { n: topPct(mine.rank) }) + '</div></div>' +
        '<div class="row wrap" style="gap:8px">' + (ex ? '<button class="btn btn-primary btn-sm" onclick="App.go(\'exam/' + ex.id + '/practice\')">' + ic("target") + t("lb.practiseNext") + '</button>' : '') +
        '<button class="btn btn-outline btn-sm" onclick="App.pr.start(\'quick\')">' + t("pr.quickT") + '</button></div></div>' +
        '<div class="progress thin mt"><i style="width:' + Math.max(2, 100 - topPct(mine.rank)) + '%"></i></div></div>'
      : '<div class="notice mb">' + ic("info") + ' ' + t("lb.notIn") + '</div>';
    const podium = r => { if (!r) return ""; const cls = r.pos === 1 ? "first" : r.pos === 2 ? "second" : "third", n = displayName(r);
      return '<div class="p ' + cls + '"><div class="face">' + esc(n.slice(0, 1)) + '</div><b class="small">' + esc(n) + '</b><div class="tiny muted">' + num(r.val) + '%</div>' +
        '<div class="block">' + num(r.pos) + (r.pos === 1 ? " 🏆" : "") + '</div></div>'; };
    const top = list.slice(0, 3);
    const rowHtml = r => { const you = r.studentId === uid();
      return '<tr' + (you ? ' style="background:rgba(96,143,251,.08);font-weight:700"' : '') + '><td><b>' + num(r.pos) + '</b></td><td>' + (you ? t("lb.you") + " · " : "") + esc(displayName(r)) + '</td>' +
        '<td class="small muted">' + esc(r.college || "—") + '</td><td><b>' + num(r.val) + '%</b></td><td>' + (lbTab === "improved" ? '<span class="badge ' + (r.gain > 0 ? "green" : r.gain < 0 ? "red" : "gray") + '">' + (r.gain > 0 ? "▲ " : r.gain < 0 ? "▼ " : "") + num(Math.abs(r.gain)) + '</span>' : move(r)) + '</td></tr>'; };
    return '<div class="lb-page">' + App.pageHead(t("s.leaderboard"), t("lb.sub"), '<button class="btn-outline btn btn-sm" onclick="App.go(\'settings/privacy\')">' + ic("eye") + t("lb.privacy") + '</button>') +
      band + tabs +
      (list.length >= 3 ? '<div class="card"><div class="podium">' + podium(top[1]) + podium(top[0]) + podium(top[2]) + '</div></div>' : '') +
      '<div class="table-wrap mt"><table class="data"><thead><tr><th>#</th><th>' + t("lb.student") + '</th><th>' + t("lb.college") + '</th><th>' + t(lbTab === "week" ? "lb.weekScore" : "lb.score") + '</th><th>' + t("lb.move") + '</th></tr></thead><tbody>' +
        list.map(rowHtml).join("") + '</tbody></table></div>' +
      (me2 ? '' : '') +
      '<div class="notice mt">' + ic("shield") + ' ' + fill(t("lb.yourSetting"), { v: t("lb.opt_" + pref) }) + ' <a style="color:var(--b2);font-weight:700;cursor:pointer" onclick="App.go(\'settings/privacy\')">' + t("a.edit") + '</a></div>' +
      '<p class="small muted mt">' + fill(t("lb.how"), W()) + '</p></div>';
  };

  /* ======================= live classes ======================= */
  V.live = function () {
    const cids = App.myEnrollments().map(e => e.courseId);
    const up = upcomingLive(cids);
    const rec = DB.liveClasses.filter(l => l.status === "recorded" && cids.indexOf(l.courseId) > -1).sort((a, b) => D(b.date) - D(a.date));
    const head = App.pageHead(t("s.live"), t("lv.sub"));
    if (!cids.length) return head + App.empty(t("lv.enrol"), '<button class="btn btn-primary" onclick="App.go(\'courses\')">' + t("d.browseCourses") + '</button>');
    const first = up[0];
    let hero = "";
    if (first) {
      const opens = joinOpensAt(first), canJoin = Date.now() >= opens, on = reminded(first), ch = App.chapter(first.chapter);
      hero = '<div class="card p pad-l mb on-grad" style="background:var(--scrim),radial-gradient(circle at 90% 0,rgba(255,255,255,.2),transparent 45%),var(--grad);color:#fff;border:0;box-shadow:0 18px 40px rgba(35,66,150,.32)">' +
        '<span class="badge" style="background:rgba(255,255,255,.22);color:#fff">' + t(canJoin ? "lv.liveNow" : "lv.upNext") + '</span>' +
        '<h2 style="color:#fff;margin-top:10px">' + esc(first.title) + '</h2>' +
        '<p style="color:rgba(255,255,255,.9)">' + fmtDay(first.date) + ' · ' + fmtTime(first.date) + ' · ' + num(first.duration) + ' ' + t("cl.min") + ' · ' + esc(first.instructor) + (ch ? ' · ' + t("cl.ch") + ' ' + num(ch.n) : '') + '</p>' +
        '<div class="row wrap" style="gap:10px">' +
          (canJoin ? '<button class="btn" style="background:#fff;color:#3563E9" onclick="App.live.join(\'' + first.id + '\')">' + t("lv.join") + ' ' + ic("arrowRight") + '</button>'
            : '<button class="btn" style="background:rgba(255,255,255,.85);color:#3563E9" aria-disabled="true" onclick="App.live.join(\'' + first.id + '\')">' + ic("lock") + fill(t("lv.joinOpens"), { time: fmtDay(first.date) + ', ' + fmtTime(new Date(opens).toISOString()) }) + '</button>') +
          '<button class="btn btn-outline" style="background:rgba(255,255,255,.16);color:#fff;border-color:rgba(255,255,255,.4)" aria-pressed="' + on + '" onclick="App.live.remind(\'' + first.id + '\')">' + ic(on ? "check" : "bell") + t(on ? "cl.remindOn" : "cl.remind") + '</button>' +
          '<button class="btn btn-outline" style="background:rgba(255,255,255,.16);color:#fff;border-color:rgba(255,255,255,.4)" onclick="App.live.doubt(\'' + first.id + '\')">' + ic("message") + t("lv.doubt") + '</button></div>' +
        '<p class="small mt" style="color:rgba(255,255,255,.85)">' + t("lv.joinNote") + '</p></div>';
    } else hero = '<div class="card p pad-l mb">' + App.empty(t("cl.noLive")) + '</div>';
    const coming = up.slice(1);
    return head + hero +
      '<div class="section-head"><h2>' + t("lv.coming") + '</h2></div>' +
      (coming.length ? '<div class="list">' + coming.map(l => { const on = reminded(l);
        return '<div class="li"><span class="tile">' + ic("calendar") + '</span><div class="grow"><div class="li-t">' + esc(l.title) + '</div><div class="li-s">' + fmtDay(l.date) + ' · ' + fmtTime(l.date) + ' · ' + esc(l.instructor) + '</div></div>' +
          '<button class="btn btn-sm ' + (on ? "btn-primary" : "btn-outline") + '" aria-pressed="' + on + '" onclick="App.live.remind(\'' + l.id + '\')">' + ic(on ? "check" : "bell") + t(on ? "cl.remindOn" : "cl.remind") + '</button></div>'; }).join("") + '</div>'
        : '<p class="small muted">' + t("lv.noComing") + '</p>') +
      '<div class="section-head"><h2>' + t("lv.recordings") + '</h2></div>' +
      (rec.length ? '<div class="list">' + rec.map(l => '<div class="li"><span class="tile">' + ic("play") + '</span><div class="grow"><div class="li-t">' + esc(l.title) + '</div><div class="li-s">' + fmtDay(l.date) + ' · ' + num(l.duration) + ' ' + t("cl.min") + '</div></div>' +
        '<button class="btn btn-outline btn-sm" onclick="App.live.watch(\'' + l.id + '\')">' + t("lv.watch") + '</button></div>').join("") + '</div>' : '<p class="small muted">' + t("lv.noRec") + '</p>') +
      '<div class="notice mt">' + ic("info") + ' ' + t("lv.doubtNote") + ' <a style="color:var(--b2);font-weight:700;cursor:pointer" onclick="App.go(\'qa\')">' + t("s.forum") + ' →</a></div>';
  };

  App.live = {
    remind(id) {
      const l = DB.liveClasses.find(x => x.id === id); if (!l) return;
      const i = DB.liveReminders.findIndex(x => x.userId === uid() && x.liveId === id);
      if (i > -1) DB.liveReminders.splice(i, 1);
      else {
        DB.liveReminders.push({ userId: uid(), liveId: id, at: nowIso() });
        App.notify(uid(), "live", "nt.liveRemT", "nt.liveRemB", { title: l.title, when: fmtDay(l.date) + ", " + fmtTime(l.date) }, "live");
      }
      App.dbSave(); App.toast(t(i > -1 ? "cl.remindOff" : "cl.remindSet")); App.render();
    },
    join(id) {
      const l = DB.liveClasses.find(x => x.id === id); if (!l) return;
      if (Date.now() < joinOpensAt(l)) { App.toast(fill(t("lv.joinOpens"), { time: fmtTime(new Date(joinOpensAt(l)).toISOString()) })); return; }
      App.modal({ title: esc(l.title), body: '<div class="video-frame" style="aspect-ratio:16/9;display:grid;place-items:center;color:#fff"><div class="center">' + ic("video") + '<p class="mt-s" style="color:#fff">' + t("lv.roomSim") + '</p></div></div>' +
        '<p class="small mt">' + t("lv.roomNote") + '</p>',
        footer: '<button class="btn btn-outline" onclick="App.closeModal()">' + t("lv.leave") + '</button><button class="btn btn-primary" onclick="App.closeModal();App.live.doubt(\'' + id + '\')">' + t("lv.doubt") + '</button>' });
    },
    watch(id) {
      const l = DB.liveClasses.find(x => x.id === id); if (!l) return;
      App.modal({ title: esc(l.title), body: '<div class="video-frame" style="aspect-ratio:16/9;display:grid;place-items:center;color:#fff"><div class="center">' + ic("play") + '<p class="mt-s" style="color:#fff">' + fill(t("lv.recSim"), { n: l.duration }) + '</p></div></div>' +
        '<p class="small mt">' + fmtDay(l.date) + ' · ' + esc(l.instructor) + '</p>',
        footer: '<button class="btn btn-outline" onclick="App.closeModal()">' + t("a.close") + '</button><button class="btn btn-primary" onclick="App.closeModal();App.live.doubt(\'' + id + '\')">' + t("lv.doubt") + '</button>' });
    },
    doubt(id) {
      const l = DB.liveClasses.find(x => x.id === id);
      if (App.qa && App.qa.ask) App.qa.ask(l ? l.courseId : null, l ? l.chapter : null); else App.go("qa");
    },
    lbTab(k) { lbTab = ["week", "overall", "improved"].indexOf(k) > -1 ? k : "week"; App.render(); }
  };
})();

