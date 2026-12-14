/* ============================================================
 * views-course.js — Phase 3: course page and lesson page.
 * Course page: progress ring, Continue, All / To do / Done filter,
 * chapter notes PDF, "Opens on <date>" for locked chapters, lesson
 * status (done, current, skipped, locked, minutes watched).
 * Lesson page: player with seek, speed, quality, captions, full screen,
 * autoplay next; Notes / Practice (instant feedback) / Questions /
 * Resources tabs; "Was this lesson clear?"; live-class card;
 * report a mistake; Previous / Next.
 * ============================================================ */
(function () {
  const V = App.Views, ic = App.icon, num = window.n_;
  const t = k => window.t(k);
  const me = () => App.state.user;
  const uid = () => (me() || {}).id;
  const isStudent = () => !!me() && me().role === "STUDENT";
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => v && v[k] != null ? (typeof v[k] === "number" ? num(v[k]) : esc(v[k])) : m);
  const bn = () => I18N.getLang() === "bn";
  const loc = () => (bn() ? "bn-BD" : "en-GB");
  const nowIso = () => new Date().toISOString();
  const D = iso => new Date(String(iso).length <= 10 ? iso + "T00:00" : iso);
  const fmtDate = iso => D(iso).toLocaleDateString(loc(), { day: "numeric", month: "short" });
  const fmtTime = iso => I18N.time(D(iso));
  const fmtDay = iso => D(iso).toLocaleDateString(loc(), { weekday: "short", day: "numeric", month: "short" });
  const clock = s => { s = Math.max(0, Math.floor(s)); return num(Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2)); };
  const backBtn = (route, label) => '<button class="btn btn-ghost btn-sm" onclick="App.go(\'' + route + '\')">' + ic("arrowLeft") + esc(label) + '</button>';
  const svg = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const I = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
    fs: svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
    fsx: svg('<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>'),
    cc: svg('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 10.5a2 2 0 1 0 0 3M17 10.5a2 2 0 1 0 0 3"/>'),
    skip: svg('<path d="M5 5l9 7-9 7zM19 5v14"/>')
  };

  /* ======================= course structure ======================= */
  const addDays = n => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  (function seedCourse() {
    const add = (chapterId, list) => list.forEach((x, i) => {
      if (DB.lessons.some(l => l.id === x[0])) return;
      DB.lessons.push({ id: x[0], chapterId, courseId: "c1", n: x[3] || i + 1, title: x[1], minutes: x[2], status: "published", video: "YT_UNLISTED_" + x[0], resources: ["pdf"] });
    });
    add("ch1", [["l11", "Global village and ICT", 14], ["l12", "Virtual reality and artificial intelligence", 16], ["l13", "Robotics, cryosurgery and space exploration", 15],
      ["l14", "Biometrics, bioinformatics and genetic engineering", 18], ["l15", "ICT ethics and its effect on society", 12]]);
    add("ch2", [["l21", "Data communication and transmission modes", 17], ["l22", "Transmission media: cable and fibre", 15], ["l23", "Wireless: Wi-Fi, Bluetooth, WiMAX, mobile", 19],
      ["l24", "Network topology", 16], ["l25", "Cloud computing", 13], ["l26", "Mobile generations: 1G to 5G", 14]]);
    add("ch3", [["l7", "Codes: BCD, ASCII and Unicode", 16, 7], ["l8", "Logic gates", 20, 8], ["l9", "Boolean algebra and De Morgan's theorem", 22, 9]]);
    add("ch4", [["l41", "Websites and how the web works", 12], ["l42", "HTML page structure", 16], ["l43", "Text, lists and links", 15], ["l44", "Images and tables", 17], ["l45", "Publishing a website", 11]]);
    add("ch5", [["l51", "Languages and translators", 13], ["l52", "Algorithms and flowcharts", 18], ["l53", "C basics: data types and variables", 17],
      ["l54", "Operators, input and output", 16], ["l55", "Conditions and loops", 21], ["l56", "Arrays and functions", 19]]);
    add("ch6", [["l61", "What a database is", 12], ["l62", "Tables, fields and keys", 16], ["l63", "Relationships between tables", 15], ["l64", "SQL queries", 19], ["l65", "Sorting, indexing and security", 14]]);
    /* chapters 4-6 open later in the batch */
    const opens = { ch4: 9, ch5: 23, ch6: 44 };
    DB.chapters.forEach(ch => {
      if (opens[ch.id] != null && !ch.opensAt) ch.opensAt = addDays(opens[ch.id]);
      ch.lessons = DB.lessons.filter(l => l.chapterId === ch.id).length || ch.lessons;
      if (!ch.pdf) ch.pdf = true;
    });
    /* weekly live doubt class: the next Thursday, 9 PM */
    const live = DB.liveClasses.find(l => l.id === "lc1");
    if (live && new Date(live.date) < new Date()) {
      const d = new Date(); d.setHours(21, 0, 0, 0);
      d.setDate(d.getDate() + ((4 - d.getDay() + 7) % 7 || (new Date().getHours() >= 22 ? 7 : 0)));
      const p = n => ("0" + n).slice(-2);
      live.date = d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "T21:00";
    }
    /* per-student learning state (saved in localStorage with the rest of the DB) */
    const ago = h => new Date(Date.now() - h * 3600e3).toISOString();
    const done = (id, h) => ({ userId: "u1", lessonId: id, pos: 0, done: true, doneAt: ago(h), at: ago(h), xp: true });
    DB.lessonProgress = DB.lessonProgress || [
      done("l11", 300), done("l12", 290), done("l13", 280), done("l14", 270), done("l15", 260),
      done("l21", 200), done("l22", 190), done("l23", 180), done("l24", 170), done("l26", 150),
      done("l1", 70), done("l2", 50),
      { userId: "u1", lessonId: "l3", pos: 360, done: false, at: ago(20) }
    ];
    DB.lessonRatings = DB.lessonRatings || [];
    DB.contentReports = DB.contentReports || [];
    DB.lessonBookmarks = DB.lessonBookmarks || [];
    DB.liveReminders = DB.liveReminders || [];
  })();

  /* lesson notes (both languages) */
  const NOTES = {
    l1: {
      en: '<h3>What a number system is</h3><p>A number system is a way to write numbers with a fixed set of symbols. The number of symbols is the <b>base</b>.</p>' +
        '<p>In a <b>positional</b> system, the value of a digit depends on its place. Each place is worth a power of the base.</p>' +
        '<div class="notice">Example: in 345, the 3 is worth 3 × 10² = 300.</div>' +
        '<h3>The four systems in HSC ICT</h3><p>Binary (base 2), octal (base 8), decimal (base 10) and hexadecimal (base 16).</p>',
      bn: '<h3>সংখ্যা পদ্ধতি কী</h3><p>নির্দিষ্ট কিছু প্রতীক দিয়ে সংখ্যা লেখার নিয়মকে সংখ্যা পদ্ধতি বলে। প্রতীকের সংখ্যাকে বলে <b>ভিত্তি</b>।</p>' +
        '<p><b>স্থানীয় মান</b> পদ্ধতিতে একটি অঙ্কের মান তার অবস্থানের ওপর নির্ভর করে। প্রতিটি ঘরের মান ভিত্তির একটি ঘাত।</p>' +
        '<div class="notice">উদাহরণ: 345-এ 3-এর মান 3 × 10² = 300।</div>' +
        '<h3>এইচএসসি আইসিটির চারটি পদ্ধতি</h3><p>বাইনারি (ভিত্তি ২), অক্টাল (ভিত্তি ৮), দশমিক (ভিত্তি ১০) ও হেক্সাডেসিমাল (ভিত্তি ১৬)।</p>'
    },
    l2: {
      en: '<h3>Decimal: base 10</h3><p>Decimal uses ten digits, 0 to 9. Places are worth 1, 10, 100, 1000 and so on.</p>' +
        '<div class="notice">Example: (472)₁₀ = 4 × 10² + 7 × 10¹ + 2 × 10⁰.</div>' +
        '<h3>Fractions</h3><p>Digits after the point are worth 10⁻¹, 10⁻², and so on.</p>',
      bn: '<h3>দশমিক: ভিত্তি ১০</h3><p>দশমিক পদ্ধতিতে ০ থেকে ৯ পর্যন্ত দশটি অঙ্ক। ঘরগুলোর মান ১, ১০, ১০০, ১০০০ এভাবে বাড়ে।</p>' +
        '<div class="notice">উদাহরণ: (472)₁₀ = 4 × 10² + 7 × 10¹ + 2 × 10⁰।</div>' +
        '<h3>ভগ্নাংশ</h3><p>দশমিক বিন্দুর পরের অঙ্কগুলোর মান 10⁻¹, 10⁻² এভাবে।</p>'
    },
    l3: {
      en: '<h3>Binary: base 2</h3><p>Binary uses only 0 and 1. Each place is worth a power of 2: 1, 2, 4, 8, 16…</p>' +
        '<div class="notice">Example: (1011)₂ = 1 × 2³ + 0 × 2² + 1 × 2¹ + 1 × 2⁰ = (11)₁₀</div>' +
        '<h3>Binary addition</h3><p>0 + 0 = 0, 0 + 1 = 1, 1 + 1 = 10 (write 0, carry 1), 1 + 1 + 1 = 11.</p>' +
        '<p><b>Board exam tip:</b> CQ (c) often asks for subtraction with 2\'s complement. Write every step and check the answer in decimal.</p>',
      bn: '<h3>বাইনারি: ভিত্তি ২</h3><p>বাইনারিতে শুধু 0 আর 1। প্রতিটি ঘরের মান 2-এর ঘাত: 1, 2, 4, 8, 16…</p>' +
        '<div class="notice">উদাহরণ: (1011)₂ = 1 × 2³ + 0 × 2² + 1 × 2¹ + 1 × 2⁰ = (11)₁₀</div>' +
        '<h3>বাইনারি যোগ</h3><p>0 + 0 = 0, 0 + 1 = 1, 1 + 1 = 10 (0 লিখুন, হাতে 1), 1 + 1 + 1 = 11।</p>' +
        '<p><b>বোর্ড পরীক্ষার টিপ:</b> CQ-এর (গ) অংশে প্রায়ই ২-এর পরিপূরক দিয়ে বিয়োগ করতে বলে। সব ধাপ লিখুন, উত্তর দশমিকে মিলিয়ে নিন।</p>'
    },
    l4: {
      en: '<h3>Octal: base 8</h3><p>Octal uses 0 to 7. One octal digit stands for exactly three bits.</p>' +
        '<h3>Hexadecimal: base 16</h3><p>Hex uses 0 to 9 and A to F (A = 10 … F = 15). One hex digit stands for four bits.</p>' +
        '<div class="notice">Example: (7B)₁₆ = 7 × 16 + 11 = (123)₁₀</div>',
      bn: '<h3>অক্টাল: ভিত্তি ৮</h3><p>অক্টালে 0 থেকে 7। একটি অক্টাল অঙ্ক ঠিক তিনটি বিটের সমান।</p>' +
        '<h3>হেক্সাডেসিমাল: ভিত্তি ১৬</h3><p>হেক্সে 0–9 এবং A–F (A = 10 … F = 15)। একটি হেক্স অঙ্ক চারটি বিটের সমান।</p>' +
        '<div class="notice">উদাহরণ: (7B)₁₆ = 7 × 16 + 11 = (123)₁₀</div>'
    },
    l5: {
      en: '<h3>Decimal to another base</h3><p>Divide by the base again and again. Write the remainders from bottom to top.</p>' +
        '<div class="notice">Example: 13 ÷ 2 gives remainders 1, 0, 1, 1, so (13)₁₀ = (1101)₂</div>' +
        '<h3>Binary to octal or hex</h3><p>Group the bits in threes (octal) or fours (hex) from the right, then write one digit for each group.</p>',
      bn: '<h3>দশমিক থেকে অন্য ভিত্তিতে</h3><p>বারবার ভিত্তি দিয়ে ভাগ করুন। ভাগশেষগুলো নিচ থেকে ওপরে লিখুন।</p>' +
        '<div class="notice">উদাহরণ: 13 ÷ 2 করলে ভাগশেষ 1, 0, 1, 1, তাই (13)₁₀ = (1101)₂</div>' +
        '<h3>বাইনারি থেকে অক্টাল বা হেক্সে</h3><p>ডান দিক থেকে তিনটি (অক্টাল) বা চারটি (হেক্স) করে বিট ভাগ করুন, প্রতিটি দলের জন্য একটি অঙ্ক লিখুন।</p>'
    }
  };
  const CAPS = [
    ["Let's start with today's topic.", "চলুন, আজকের টপিক দিয়ে শুরু করি।"],
    ["Write this rule in your notebook.", "এই নিয়মটি খাতায় লিখে রাখুন।"],
    ["Now look at the example on the board.", "এবার বোর্ডের উদাহরণটি দেখুন।"],
    ["Try the next one yourself, then check.", "পরেরটি নিজে করে দেখুন, তারপর মিলিয়ে নিন।"],
    ["This type of question often comes in the board exam.", "এ ধরনের প্রশ্ন বোর্ড পরীক্ষায় প্রায়ই আসে।"]
  ];

  /* ======================= state helpers ======================= */
  const chaptersOf = cid => DB.chapters.filter(c => c.courseId === cid).slice().sort((a, b) => a.n - b.n);
  const lessonsOf = chid => DB.lessons.filter(l => l.chapterId === chid).slice().sort((a, b) => a.n - b.n);
  const courseLessons = cid => chaptersOf(cid).reduce((a, ch) => a.concat(lessonsOf(ch.id)), []);
  const chOpen = ch => !!ch && ch.status === "published" && (!ch.opensAt || D(ch.opensAt).getTime() <= Date.now());
  const chLockText = ch => ch.opensAt ? fill(t("cl.opensOn"), { date: fmtDate(ch.opensAt) }) : t("c.comingSoon");
  const lessonOpen = l => !!l && l.status === "published" && chOpen(App.chapter(l.chapterId));
  const prog = (lid, u) => DB.lessonProgress.find(p => p.userId === (u || uid()) && p.lessonId === lid);
  function progRec(lid) {
    let p = prog(lid);
    if (!p) { p = { userId: uid(), lessonId: lid, pos: 0, done: false, at: nowIso() }; DB.lessonProgress.push(p); }
    return p;
  }
  /* the lesson to continue: the last one opened and not finished, else the first one not done */
  function curId(cid, u) {
    const open = courseLessons(cid).filter(lessonOpen);
    const started = open.map(l => prog(l.id, u)).filter(p => p && !p.done).sort((a, b) => new Date(b.at) - new Date(a.at));
    if (started[0]) return started[0].lessonId;
    const next = open.find(l => !(prog(l.id, u) || {}).done);
    return next ? next.id : null;
  }
  /* done · current · watching · skipped · locked · todo */
  function stateOf(l, cur, all, u) {
    if (!lessonOpen(l)) return "locked";
    const p = prog(l.id, u) || {};
    if (p.done) return "done";
    if (l.id === cur) return "current";
    if (p.pos > 0) return "watching";
    const i = all.indexOf(l);
    if (all.slice(i + 1).some(x => (prog(x.id, u) || {}).done)) return "skipped";
    return "todo";
  }
  function stats(cid, u) {
    const all = courseLessons(cid).filter(l => l.status === "published"), cur = curId(cid, u);
    const n = { done: 0, current: 0, watching: 0, skipped: 0, locked: 0, todo: 0 };
    all.forEach(l => { n[stateOf(l, cur, all, u)]++; });
    const total = all.length;
    return { all, cur, n, total, pct: total ? Math.round(n.done / total * 100) : 0, togo: total - n.done - n.current - n.watching - n.skipped };
  }
  function syncEnroll(cid) {
    DB.enrollments.forEach(e => {
      if (cid && e.courseId !== cid) return;
      if (!courseLessons(e.courseId).length) return;
      e.progress = stats(e.courseId, e.studentId).pct;
    });
  }
  const ordered = cid => courseLessons(cid).filter(lessonOpen);
  const enrolledIn = cid => App.myEnrollments().some(e => e.courseId === cid);
  const lessonQs = l => DB.questions.filter(q => q.lessonId === l.id && q.type === "MCQ").slice(0, 5).map(I18N.question);
  const lessonCq = l => I18N.question(DB.cqQuestions.find(c => c.lessonId === l.id));
  const threadsOf = l => DB.threads.filter(th => th.lessonId === l.id).sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  const teacherOf = cid => { const c = App.course(cid) || {}; return DB.users.find(u => u.role === "TEACHER" && u.name === c.instructor) || DB.users.find(u => u.role === "TEACHER"); };
  const nextLive = cid => DB.liveClasses.filter(x => x.courseId === cid && x.status === "upcoming" && new Date(x.date).getTime() + (x.duration || 60) * 60e3 > Date.now())
    .sort((a, b) => new Date(a.date) - new Date(b.date))[0];
  const minLeft = (l, p) => Math.max(0, Math.round(l.minutes - (p.pos || 0) / 60));
  function metaOf(l, st) {
    const p = prog(l.id) || {};
    if (st === "locked") return num(l.minutes) + " " + t("cl.min");
    if ((st === "current" || st === "watching") && p.pos > 0) return fill(t("cl.watched"), { n: Math.floor(p.pos / 60), m: l.minutes });
    const q = lessonQs(l).length;
    if (App.isMobile()) return num(l.minutes) + " " + t("cl.min") + (q ? " · " + num(q) + " MCQ" : "");   /* phones: lean meta */
    return num(l.minutes) + " " + t("cl.minVideo") + " · " + t("cl.notes") + (q ? " · " + num(q) + " MCQ" : "");
  }
  const ST_UI = {
    done: ["green", "check", "cl.stDone"], current: ["", "play", "cl.stCurrent"], watching: ["", "play", "cl.stWatching"],
    skipped: ["amber", "skip", "cl.stSkipped"], locked: ["slate", "lock", "cl.stLocked"], todo: ["", "", ""]
  };
  function lessonRow(l, st, opts) {
    opts = opts || {};
    const u = ST_UI[st], lk = st === "locked";
    const tileIc = u[1] === "skip" ? I.skip : u[1] ? ic(u[1]) : num(l.n);
    const badge = st === "done" ? (App.isMobile() ? '' : '<span class="badge green">' + t("cl.stDone") + '</span>')   /* the ✓ circle already says it */
      : st === "current" ? '<span class="badge blue">' + t("cl.continue") + '</span>'
      : st === "watching" ? '<span class="badge blue">' + t("cl.stWatching") + '</span>'
      : st === "skipped" ? '<span class="badge amber">' + t("cl.stSkipped") + '</span>'
      : lk ? '<span class="badge gray">' + ic("lock") + '</span>' : '';
    return '<div class="li cl-row' + (lk ? " lk" : " clickable") + (opts.here ? " here" : "") + '"' +
      (lk ? ' aria-disabled="true"' : ' role="link" tabindex="0" onclick="App.go(\'lesson/' + l.id + '\')" onkeydown="if(event.key===\'Enter\')App.go(\'lesson/' + l.id + '\')"') +
      (opts.here ? ' aria-current="page"' : '') + ' data-st="' + st + '">' +
      '<span class="tile sm ' + u[0] + '">' + tileIc + '</span>' +
      '<div class="grow"><div class="li-t">' + esc(I18N.field(l)) + '</div><div class="li-s">' + metaOf(l, st) + '</div></div>' +
      (opts.compact ? "" : badge) + '</div>';
  }

  /* ======================= chapter notes PDF ======================= */
  const ascii = s => String(s).replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
    .replace(/[₀-₉]/g, c => String.fromCharCode(c.charCodeAt(0) - 8320 + 48)).replace(/[⁰¹²³⁴-⁹]/g, c => "^" + "0123456789"["⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)])
    .replace(/⁻/g, "^-").replace(/×/g, "x").replace(/÷/g, "/").replace(/[−–—]/g, "-").replace(/…/g, "...").replace(/·/g, "-").replace(/[’‘]/g, "'")
    .replace(/[^\x20-\x7e]/g, "").replace(/\s+/g, " ").trim();
  function makePdf(lines) {
    const pages = []; let cur = [], y = 790;
    const wrap = (s, n) => { const out = []; let line = ""; s.split(" ").forEach(w => { if ((line + " " + w).trim().length > n) { out.push(line); line = w; } else line = (line + " " + w).trim(); }); if (line) out.push(line); return out; };
    lines.forEach(L => {
      const size = L.size || 11, gap = L.gap || 0;
      y -= gap;
      wrap(ascii(L.text), Math.floor(1000 / size)).forEach(w => {
        if (y < 60) { pages.push(cur); cur = []; y = 790; }
        cur.push({ w, size, bold: !!L.bold, y }); y -= size * 1.45;
      });
    });
    pages.push(cur);
    const objs = [];
    objs[1] = "<< /Type /Catalog /Pages 2 0 R >>";
    objs[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
    objs[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>";
    const kids = [];
    pages.forEach((pg, i) => {
      const pid = 5 + i * 2, cid = pid + 1;
      const stream = pg.map(x => "BT /" + (x.bold ? "F2" : "F1") + " " + x.size + " Tf 56 " + x.y.toFixed(1) + " Td (" + x.w.replace(/[\\()]/g, "\\$&") + ") Tj ET").join("\n") +
        "\nBT /F1 8 Tf 56 32 Td (ICT GOLPO - page " + (i + 1) + " of " + pages.length + ") Tj ET";
      objs[pid] = "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents " + cid + " 0 R >>";
      objs[cid] = "<< /Length " + stream.length + " >>\nstream\n" + stream + "\nendstream";
      kids.push(pid + " 0 R");
    });
    objs[2] = "<< /Type /Pages /Kids [" + kids.join(" ") + "] /Count " + pages.length + " >>";
    return serializePdf(objs);
  }
  function serializePdf(objs) {
    let out = "%PDF-1.4\n"; const off = [];
    for (let i = 1; i < objs.length; i++) { off[i] = out.length; out += i + " 0 obj\n" + objs[i] + "\nendobj\n"; }
    const x = out.length;
    out += "xref\n0 " + objs.length + "\n0000000000 65535 f \n" + off.slice(1).map(o => ("000000000" + o).slice(-10) + " 00000 n \n").join("");
    out += "trailer\n<< /Size " + objs.length + " /Root 1 0 R >>\nstartxref\n" + x + "\n%%EOF";
    return out;
  }

  // PDF's standard Helvetica cannot shape Bengali conjuncts. Render with the
  // browser's local Bengali font, one A4 page at a time, at 144 dpi.
  async function bengaliPdf(lines) {
    await Promise.all([400, 700].map(weight => document.fonts.load(weight + ' 16px "Noto Sans Bengali"', "প্রশ্ন")));
    const canvas = document.createElement("canvas");
    canvas.width = 1190;
    canvas.height = 1684;
    const ctx = canvas.getContext("2d");
    ctx.scale(2, 2);
    const objects = [null, "<< /Type /Catalog /Pages 2 0 R >>", null], kids = [];
    let y;
    function clear() {
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, 595, 842);
      ctx.fillStyle = "#172038";
      y = 56;
    }
    function finish() {
      ctx.save();
      ctx.font = '10px "Noto Sans Bengali", sans-serif';
      ctx.fillText("ICT GOLPO · " + num(kids.length + 1), 50, 810);
      ctx.restore();
      const jpeg = atob(canvas.toDataURL("image/jpeg", .94).split(",")[1]);
      const id = objects.length, draw = "q 595 0 0 842 0 0 cm /PageImage Do Q";
      kids.push(id + " 0 R");
      objects.push(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /PageImage ${id + 2} 0 R >> >> /Contents ${id + 1} 0 R >>`,
        `<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`,
        `<< /Type /XObject /Subtype /Image /Width 1190 /Height 1684 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n${jpeg}\nendstream`
      );
    }
    clear();
    for (const { text, size, bold, gap } of lines) {
      ctx.font = `${bold ? 700 : 400} ${size}px "Noto Sans Bengali", sans-serif`;
      y += gap || 0;
      const write = line => {
        if (y + size > 785) { finish(); clear(); }
        ctx.fillText(line, 50, y, 495);
        y += size * 1.65;
      };
      let line = "";
      for (const word of text.split(/\s+/)) {
        if (line && ctx.measureText(line + " " + word).width > 495) { write(line); line = ""; }
        line += (line ? " " : "") + word;
      }
      if (line) write(line);
    }
    finish();
    objects[2] = `<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${kids.length} >>`;
    return Uint8Array.from(serializePdf(objects), c => c.charCodeAt(0));
  }

  /* ======================= course page ======================= */
  /* the chosen tab survives a refresh (session); in To do / Done every chapter starts open and the user can
     collapse single chapters (clShut) without leaving the tab */
  const FILTERS = ["all", "todo", "done"];
  let clFilter = FILTERS.indexOf(App.sess.get("clFilter", "all")) > -1 ? App.sess.get("clFilter", "all") : "all";
  let clOpenSet = null, clCourse = null, clJust = null, clShut = {};
  /* premium skin hooks (mobile CSS only): .crs wrapper, .crs-intro on arrival (not on in-page re-renders) */
  let crsLast = null;
  App.afterRender(function () { crsLast = location.hash; });
  App.afterRender(function () {
    const field = document.getElementById("lq-text"), m = /^#\/lesson\/(.+)/.exec(location.hash);
    if (field && m) App.draft(field, "lesson:" + m[1], () => ({ lessonId: m[1] }));
  });
  const crs = html => '<div class="crs' + (crsLast !== location.hash ? ' crs-intro' : '') + '">' + html + '</div>';
  function chHead(ch, ls, st, open) {
    const lk = !chOpen(ch), done = ls.filter(l => st[l.id] === "done").length, all = done === ls.length && ls.length;
    if (App.isMobile()) {
      const tile = lk ? '<span class="tile sm slate">' + ic("lock") + '</span>' : all ? '<span class="tile sm green">' + ic("check") + '</span>' : '<span class="tile sm">' + num(ch.n) + '</span>';
      const dots = '<span class="cl-mini" aria-hidden="true">' + ls.map(l => '<i class="' + ({ done: "d", current: "c", watching: "c", skipped: "sk" }[st[l.id]] || "") + '"></i>').join("") + '</span>';
      const body = '<span class="grow"><span class="cl-cht">' + t("cl.chapter") + ' ' + num(ch.n) + ' · ' + esc(I18N.field(ch)) + '</span>' +
        '<span class="cl-chs">' + (lk ? '<span class="cl-when">' + ic("calendar") + chLockText(ch) + '</span>' : dots + '<b class="cl-frac">' + num(done) + '/' + num(ls.length) + '</b>') + '</span></span>';
      return lk ? '<div class="acc-h cl-lockhead" aria-disabled="true">' + tile + body + '</div>'
        : '<button class="acc-h" aria-expanded="' + open + '" aria-controls="acc-' + ch.id + '" onclick="App.cl.toggle(\'' + ch.id + '\')">' + tile + body + '<span class="cl-chev">' + ic("chevronDown") + '</span></button>';
    }
    const tile = lk ? '<span class="tile sm slate">' + ic("lock") + '</span>' : all ? '<span class="tile sm green">' + ic("check") + '</span>' : '<span class="tile sm">' + num(ch.n) + '</span>';
    const dots = '<span class="cl-mini" aria-hidden="true">' + ls.map(l => '<i class="' + ({ done: "d", current: "c", watching: "c", skipped: "sk" }[st[l.id]] || "") + '"></i>').join("") + '</span>';
    return '<button class="acc-h" aria-expanded="' + open + '" aria-controls="acc-' + ch.id + '" onclick="App.cl.toggle(\'' + ch.id + '\')">' + tile +
      '<span class="grow"><span class="cl-cht">' + t("cl.chapter") + ' ' + num(ch.n) + ' · ' + esc(I18N.field(ch)) + '</span>' +
      '<span class="cl-chs">' + (lk ? '<span class="badge amber">' + ic("calendar") + chLockText(ch) + '</span>' : dots + fill(t("cl.doneOf"), { d: done, n: ls.length })) + '</span></span>' +
      '<span class="cl-chev">' + ic("chevronDown") + '</span></button>';
  }
  V.chapters = function (p) {
    const en = App.myEnrollments();
    const cid = p[0] || (en[0] && en[0].courseId) || "c1";
    const c = App.course(cid);
    if (!c) return backBtn("my-courses", t("s.myCourses")) + App.empty(t("cl.noCourse"), '<button class="btn btn-primary" onclick="App.go(\'my-courses\')">' + t("s.myCourses") + '</button>');
    if (isStudent() && !enrolledIn(cid)) return backBtn("my-courses", t("s.myCourses")) +
      App.empty(t("cl.notEnrolled"), '<button class="btn btn-primary" onclick="App.go(\'course/' + cid + '\')">' + t("cl.seeCourse") + '</button>');
    const chs = chaptersOf(cid);
    if (!chs.length) return backBtn("my-courses", t("s.myCourses")) + App.pageHead(esc(I18N.field(c)), "") + App.empty(t("cl.noLessonsYet"));
    const S = stats(cid), st = {};
    S.all.forEach(l => { st[l.id] = stateOf(l, S.cur, S.all); });
    courseLessons(cid).filter(l => l.status !== "published").forEach(l => { st[l.id] = "locked"; });
    if (clCourse !== cid || !clOpenSet) {
      clCourse = cid; clOpenSet = {};
      if (!App.isMobile()) { const cl = App.lesson(S.cur); clOpenSet[cl ? cl.chapterId : (chs.find(chOpen) || chs[0]).id] = true; }   /* phones: all collapsed */
    }
    const cnt = { all: S.all.length, todo: S.all.filter(l => st[l.id] !== "done" && st[l.id] !== "locked").length, done: S.n.done };
    const show = s => clFilter === "all" || (clFilter === "done" ? s === "done" : s !== "done" && s !== "locked");
    const batch = DB.batches.find(b => b.id === (en.find(e => e.courseId === cid) || {}).batchId);
    const curL = App.lesson(S.cur), curCh = curL && App.chapter(curL.chapterId);
    const curP = curL && prog(curL.id);

    const side = '<div class="card p pad-l cl-prog">' +
      '<div class="row" style="gap:16px;flex-wrap:nowrap"><div class="ring" style="--p:' + S.pct + '" role="img" aria-label="' + esc(fill(t("cl.ringLabel"), { n: S.pct })) + '"><div><b>' + num(S.pct) + '%</b><span>' + t("cl.doneWord") + '</span></div></div>' +
      '<div style="min-width:0"><div class="eyebrow">' + t("cl.yourProgress") + '</div>' +
      '<div class="cl-big">' + fill(t("cl.lessonsDone"), { d: S.n.done, n: S.total }) + '</div>' +
      '<div class="cl-pills">' +
        (S.n.current + S.n.watching ? '<span class="badge blue">' + num(S.n.current + S.n.watching) + ' ' + t("cl.pWatching") + '</span>' : '') +
        (S.n.skipped ? '<span class="badge amber">' + num(S.n.skipped) + ' ' + t("cl.pSkipped") + '</span>' : '') +
        (S.togo > 0 ? '<span class="badge gray">' + num(S.togo) + ' ' + t("cl.pToGo") + '</span>' : '') + '</div></div></div>' +
      (curL ? '<button class="cl-cont mt" onclick="App.go(\'lesson/' + curL.id + '\')"><span class="pl">' + I.play + '</span><span class="grow">' +
          '<small>' + (curP && curP.pos > 0 ? t("cl.continueWhere") : t("cl.nextLesson")) + ' · ' + t("cl.ch") + ' ' + num(curCh.n) + '.' + num(curL.n) + '</small>' +
          '<b>' + esc(I18N.field(curL)) + '</b>' + (curP && curP.pos > 0 ? '<small>' + fill(t("cl.minLeft"), { n: minLeft(curL, curP) }) + '</small>' : '') + '</span>' + ic("chevronRight") + '</button>'
        : '<div class="notice ok mt">' + ic("checkCircle") + ' ' + t("cl.allDone") + '</div>') +
      (curCh ? '<button class="btn btn-outline btn-block btn-sm mt" onclick="App.cl.pdf(\'' + curCh.id + '\')">' + ic("download") + fill(t("cl.pdfCh"), { n: curCh.n }) + '</button>' : '') +
      '<div class="small muted mt-s">' + (batch ? esc(I18N.field(batch, "name")) + ' · ' : '') + t("cl.accessNote") + '</div></div>';

    const list = chs.map(ch => {
      const ls = lessonsOf(ch.id), rows = ls.filter(l => show(st[l.id]));
      if (!rows.length) return "";
      const open = (clFilter === "all" ? !!clOpenSet[ch.id] : !clShut[ch.id]) && !(App.isMobile() && !chOpen(ch));
      return '<div class="accordion cl-acc' + (open ? " open" : "") + (open && clJust === ch.id ? " just" : "") + (chOpen(ch) ? "" : " lk") + '">' + chHead(ch, ls, st, open) +
        '<div class="acc-b" id="acc-' + ch.id + '"><div class="list">' + rows.map(l => lessonRow(l, st[l.id])).join("") + '</div>' +
        (chOpen(ch) ? (App.isMobile()
          ? '<div class="cl-actions cl-links"><button class="cl-link" onclick="App.cl.pdf(\'' + ch.id + '\')">' + ic("download") + t("cl.pdf") + '</button>' +
            '<button class="cl-link" onclick="App.go(\'chapter/' + ch.id + '\')">' + t("cl.openChapter") + ic("arrowRight") + '</button></div>'
          : '<div class="cl-actions"><button class="btn btn-outline btn-sm" onclick="App.cl.pdf(\'' + ch.id + '\')">' + ic("download") + t("cl.pdf") + '</button>' +
          '<button class="btn btn-ghost btn-sm" onclick="App.go(\'chapter/' + ch.id + '\')">' + t("cl.openChapter") + ' ' + ic("arrowRight") + '</button></div>')
          : '<div class="notice mt">' + ic("calendar") + ' ' + fill(t("cl.lockedNote"), { when: chLockText(ch) }) + '</div>') +
        '</div></div>';
    }).join("");

    clJust = null;
    return crs(backBtn("my-courses", t("s.myCourses")) +
      App.pageHead(esc(I18N.field(c)), App.isMobile()
        /* phones: no hero card — progress lives in the subtitle; Continue + notes are in the open chapter */
        ? (batch ? esc(I18N.field(batch, "name")) + ' · ' : '') + fill(t("cl.lessonsDone"), { d: S.n.done, n: S.total }) + ' · <b class="cl-subpct">' + num(S.pct) + '%</b>'
        : batch ? esc(I18N.field(batch, "name")) + ' · ' + fill(t("cl.chCount"), { n: chs.length }) : fill(t("cl.chCount"), { n: chs.length })) +
      '<div class="cl-layout">' + (App.isMobile() ? '' : '<aside class="cl-side">' + side + '</aside>') + '<div>' +
      '<div class="row wrap" role="group" aria-label="' + esc(t("cl.show")) + '" style="gap:8px">' +
      [["all", "cl.fAll"], ["todo", "cl.fTodo"], ["done", "cl.fDone"]].map(x => '<button class="chip' + (clFilter === x[0] ? " on" : "") + '" aria-pressed="' + (clFilter === x[0]) + '" onclick="App.cl.filter(\'' + x[0] + '\')">' + t(x[1]) + ' · ' + num(cnt[x[0]]) + '</button>').join("") + '</div>' +
      '<div class="mt">' + (list || App.empty(t(clFilter === "done" ? "cl.noneDone" : "cl.noneTodo"))) + '</div></div></div>');
  };

  /* ======================= single chapter ======================= */
  V.chapter = function (p) {
    const ch = App.chapter(p[0]);
    if (!ch) return backBtn("my-courses", t("s.myCourses")) + App.empty(t("cl.noChapter"));
    if (isStudent() && !enrolledIn(ch.courseId)) return backBtn("my-courses", t("s.myCourses")) +
      App.empty(t("cl.notEnrolled"), '<button class="btn btn-primary" onclick="App.go(\'course/' + ch.courseId + '\')">' + t("cl.seeCourse") + '</button>');
    const S = stats(ch.courseId), ls = lessonsOf(ch.id);
    const st = {}; ls.forEach(l => { st[l.id] = l.status === "published" ? stateOf(l, S.cur, S.all) : "locked"; });
    const done = ls.filter(l => st[l.id] === "done").length, pc = ls.length ? Math.round(done / ls.length * 100) : 0;
    const mins = ls.reduce((a, l) => a + l.minutes, 0);
    const first = ls.find(l => st[l.id] !== "done" && st[l.id] !== "locked");
    return crs(backBtn("chapters/" + ch.courseId, t("cl.backCourse")) +
      App.pageHead(t("cl.chapter") + ' ' + num(ch.n) + ' · ' + esc(I18N.field(ch)), fill(t("cl.chSub"), { n: ls.length, h: Math.floor(mins / 60), m: mins % 60 })) +
      (chOpen(ch)
        ? '<div class="card p"><div class="between"><b>' + t("cl.chProgress") + '</b><b style="color:var(--b2)">' + num(pc) + '%</b></div><div class="progress mt-s"><i style="width:' + pc + '%"></i></div>' +
          '<div class="small muted mt-s">' + fill(t("cl.doneOf"), { d: done, n: ls.length }) + '</div></div>'
        : '<div class="notice warn">' + ic("calendar") + ' ' + fill(t("cl.lockedNote"), { when: chLockText(ch) }) + '</div>') +
      '<div class="list mt">' + ls.map(l => lessonRow(l, st[l.id])).join("") + '</div>' +
      (chOpen(ch) ? '<div class="row wrap mt" style="gap:10px">' +
        (first ? '<button class="btn btn-primary" onclick="App.go(\'lesson/' + first.id + '\')">' + ic("play") + t(S.cur === first.id ? "cl.continue" : "cl.start") + '</button>' : '') +
        '<button class="btn btn-outline" onclick="App.cl.pdf(\'' + ch.id + '\')">' + ic("download") + t("cl.pdf") + '</button>' +
        '<button class="btn btn-outline" onclick="App.go(\'practice\')">' + ic("checkCircle") + t("s.mcq") + '</button>' +
        '<button class="btn btn-ghost" onclick="App.go(\'demo-exams\')">' + t("s.demo") + '</button></div>' : ''));
  };

  /* ======================= my courses ======================= */
  V["my-courses"] = function () {
    const en = App.myEnrollments();
    const rows = en.map(e => {
      const c = App.course(e.courseId); if (!c) return "";
      const has = courseLessons(c.id).length;
      const S = has ? stats(c.id) : null;
      const pc = S ? S.pct : (e.progress || 0);
      return '<button type="button" class="mc-row mc-hero" onclick="App.go(\'chapters/' + c.id + '\')">' +
        '<span class="mc-cover">' + App.art(c.id === "c1" ? "courses" : "lessons") + '</span>' +
        '<span class="mc-hero-main">' +
        '<span class="mc-row-top"><b>' + esc(I18N.field(c)) + '</b><span class="mc-tag2">' + t("st.active") + '</span></span>' +
        '<span class="mc-meta">' + (has ? fill(t("cl.lessonsDone"), { d: S.n.done, n: S.total }) : t("cl.noLessonsYet")) + '</span>' +
        '<span class="mc-bar-row"><span class="mc-bar"><i style="width:' + pc + '%"></i></span><b class="mc-pct">' + num(pc) + '%</b></span>' +
        '</span>' +
        '<span class="mc-chev" aria-hidden="true">' + ic("chevronRight") + '</span>' +
        '</button>';
    }).join("");
    return crs('<div class="mc-page">' +
      '<div class="pl-center-head mc-band"><h1>' + t("s.myCourses") + '</h1><p class="mc-sub">' + t("cl.myCoursesSub") + '</p></div>' +
      (rows ? '<div class="mc-list">' + rows + '</div>' : App.empty(t("cl.noEnrol"), '<button class="btn btn-primary" onclick="App.go(\'courses\')">' + t("cl.browse") + '</button>')) +
      '<div class="mc-section"><h2>' + t("cl.explore") + '</h2><button class="mc-link" onclick="App.go(\'courses\')">' + t("a.viewAll") + '</button></div>' +
      exploreSlider() +
      '</div>');
  };

  /* explore suggestions (phones): auto-advancing slider of banner cards; your own course is tagged "Enrolled" */
  function exploreSlider() {
    const list = DB.courses.filter(c => c.status === "published");
    const slide = (c, i) => { const mine = enrolledIn(c.id);
      return '<div class="card crs-slide clickable" role="group" aria-roledescription="slide" aria-label="' + esc((i + 1) + " / " + list.length + " · " + I18N.field(c)) + '" tabindex="0" ' +
        'onclick="App.go(\'' + (mine ? 'chapters/' : 'course/') + c.id + '\')" onkeydown="if(event.key===\'Enter\')this.click()">' +
        '<div class="crs-ban">' + App.art(c.id === "c1" ? "courses" : "lessons") + '' +
          '<span class="crs-ban-tag">' + esc(c.duration) + '</span></div>' +
        '<div class="crs-slide-b"><h3>' + esc(I18N.field(c)) + '</h3><p class="small">' + esc(I18N.field(c, "tagline")) + '</p>' +
          '<div class="crs-slide-f"><span class="crs-rate">' + ic("star") + num(c.rating) + ' · ' + num(c.students) + '+ ' + t("c.students") + '</span>' +
          (mine ? '<span class="crs-mine">' + ic("check") + t("cl.enrolledTag") + '</span>' : '<b class="crs-price">৳' + num(c.price) + '</b>') + '</div></div></div>'; };
    return '<div class="crs-slider" aria-roledescription="carousel" aria-label="' + esc(t("cl.explore")) + '">' + list.map(slide).join("") + '</div>' +
      (list.length > 1 ? '<div class="crs-dots" aria-hidden="true">' + list.map((c, i) => '<i class="' + (i ? '' : 'on') + '"></i>').join("") + '</div>' : '');
  }
  /* dots follow the slider; auto-advance reuses the home slider engine */
  App.afterRender(function () {
    const el = document.querySelector(".crs-slider"); if (!el) return;
    const dots = document.querySelectorAll(".crs-dots i");
    let raf = 0;
    el.addEventListener("scroll", function () {
      if (raf) return;
      raf = requestAnimationFrame(function () { raf = 0;
        const kids = el.children, base = el.getBoundingClientRect().left; let best = 0, min = Infinity;
        for (let k = 0; k < kids.length; k++) { const d = Math.abs(kids[k].getBoundingClientRect().left - base - 0); if (d < min) { min = d; best = k; } }
        if (el.scrollLeft >= el.scrollWidth - el.clientWidth - 1) best = kids.length - 1; /* fully scrolled to the end */
        dots.forEach((d, i) => d.classList.toggle("on", i === best));
      });
    }, { passive: true });
    App.startSliders();
  });

  /* ======================= lesson page ======================= */
  const VP_KEY = "videoPrefs";
  const prefs = () => Object.assign({ q: "480", spd: 1, cc: "off", autonext: true }, App.store.get(VP_KEY, {}) || {});
  const QMB = { a: 0.07, "240": 0.26, "480": 0.55, "720": 1.1 };
  const qLabel = q => q === "a" ? t("vp.audio") : q === "720" ? "720p HD" : q + "p";
  let VP = null;           /* live player state for the open lesson */
  let LT = {};             /* open tab per lesson */
  let LQ = { lid: null, ans: {} }, CQopen = false;

  function capText(lid, pos, L, cc) {
    const i = Math.min(CAPS.length - 1, Math.floor(pos / Math.max(1, L) * CAPS.length));
    return CAPS[i][cc === "bn" ? 1 : 0];
  }
  function ctlHtml() {
    const pr = prefs(), on = VP && VP.on, fsOn = !!(document.fullscreenElement || document.querySelector(".vp.vp-fs"));
    const L = VP ? VP.L : 0, pos = VP ? VP.pos : 0;
    return '<button id="vp-tg" onclick="App.vp.toggle()" aria-label="' + esc(t(on ? "vp.pause" : "vp.play")) + '">' + (on ? I.pause : I.play) + '</button>' +
      '<div class="vp-seek" id="vp-seek" role="slider" tabindex="0" aria-label="' + esc(t("vp.position")) + '" aria-valuemin="0" aria-valuemax="' + Math.round(L) + '" aria-valuenow="' + Math.round(pos) + '" aria-valuetext="' + esc(clock(pos) + " / " + clock(L)) + '"' +
        ' onclick="App.vp.seekClick(event)" onkeydown="App.vp.seekKey(event)"><i id="vp-bar" style="width:' + (L ? pos / L * 100 : 0) + '%"></i></div>' +
      '<span class="vp-tm" id="vp-tm">' + clock(pos) + ' / ' + clock(L) + '</span>' +
      '<button onclick="App.vp.ccCycle()" aria-pressed="' + (pr.cc !== "off") + '" aria-label="' + esc(t("vp.captions") + ": " + ccLabel(pr.cc)) + '" class="' + (pr.cc !== "off" ? "on" : "") + '">' + I.cc + '</button>' +
      '<button class="vp-q" onclick="App.vp.menu()" aria-haspopup="true" aria-expanded="' + !!(VP && VP.menu) + '" aria-label="' + esc(t("vp.settings")) + '">' + ic("settings") + '<span>' + (pr.q === "a" ? t("vp.audioShort") : pr.q + "p") + (pr.spd !== 1 ? " · " + num(pr.spd) + "×" : "") + '</span></button>' +
      '<button onclick="App.vp.fs()" aria-label="' + esc(t(fsOn ? "vp.fsExit" : "vp.fs")) + '">' + (fsOn ? I.fsx : I.fs) + '</button>';
  }
  const ccLabel = cc => cc === "off" ? t("vp.off") : cc === "bn" ? "বাংলা" : "English";
  function menuHtml() {
    const pr = prefs(), L = VP ? VP.L : 0;
    const seg = (k, opts) => '<div class="vp-seg" role="group">' + opts.map(o => '<button aria-pressed="' + (String(pr[k]) === String(o[0])) + '" onclick="App.vp.set(\'' + k + '\',\'' + o[0] + '\')">' + o[1] + '</button>').join("") + '</div>';
    return '<div class="between"><b>' + t("vp.settings") + '</b><button class="vp-x" onclick="App.vp.menu(false)" aria-label="' + esc(t("a.close")) + '">' + ic("close") + '</button></div>' +
      '<h4>' + t("vp.speed") + '</h4>' + seg("spd", [[0.75, num(0.75) + "×"], [1, t("vp.normal")], [1.25, num(1.25) + "×"], [1.5, num(1.5) + "×"], [2, num(2) + "×"]]) +
      '<h4>' + t("vp.quality") + '</h4>' + seg("q", [["a", t("vp.audioShort")], ["240", "240p"], ["480", "480p"], ["720", "720p"]]) +
      '<small>' + fill(t("vp.dataUse"), { q: qLabel(pr.q), mb: Math.max(1, Math.round(QMB[pr.q] * L / 60)) }) + '</small>' +
      '<h4>' + t("vp.captions") + '</h4>' + seg("cc", [["off", t("vp.off")], ["bn", "বাংলা"], ["en", "English"]]) +
      '<button class="vp-sw" role="switch" aria-checked="' + !!pr.autonext + '" onclick="App.vp.set(\'autonext\',' + !pr.autonext + ')"><span>' + t("vp.autonext") + '</span><span class="k" aria-hidden="true"></span></button>' +
      '<small>' + t("vp.defaultsNote") + '</small>';
  }
  function playerHtml(l, ch) {
    const pr = prefs(), p = prog(l.id) || {}, L = l.minutes * 60;
    let pos = VP && VP.lid === l.id ? VP.pos : (p.pos || 0); if (pos >= L - 1) pos = 0;
    VP = { lid: l.id, L, pos, on: false, menu: false, saved: pos, nextIn: 0 };
    return '<div class="video-frame vp' + (pr.q === "a" ? " audio" : "") + '" id="vp" data-lid="' + l.id + '">' +
      '<span class="vp-board">' + t("cl.ch") + ' ' + num(ch.n) + '.' + num(l.n) + '</span>' +
      '<button class="playbtn" onclick="App.vp.toggle()" aria-label="' + esc(t("vp.play")) + '">' + I.play + '</button>' +
      '<span class="vp-aud">' + t("vp.audioOnly") + '</span>' +
      '<p class="vp-cap" id="vp-cap"' + (pr.cc === "off" ? " hidden" : "") + '>' + esc(capText(l.id, pos, L, pr.cc)) + '</p>' +
      '<div class="vp-ctl" id="vp-ctl">' + ctlHtml() + '</div>' +
      '<div class="vp-menu" id="vp-menu" hidden></div>' +
      '<div class="vp-next" id="vp-next" hidden></div></div>';
  }
  function navCard(l, dir) {
    if (!l) return '<span></span>';
    return '<button class="card p hover cl-nb' + (dir === "next" ? " next" : "") + '" onclick="App.go(\'lesson/' + l.id + '\')">' +
      '<small>' + (dir === "next" ? t("cl.nextL") + " ›" : "‹ " + t("cl.prevL")) + '</small><b>' + esc(I18N.field(l)) + '</b></button>';
  }
  function pracHtml(l) {
    const qs = lessonQs(l), cq = lessonCq(l);
    if (LQ.lid !== l.id) LQ = { lid: l.id, ans: {} };
    let h = '';
    if (qs.length) {
      h += '<div class="small muted mb">' + t("cl.pracNote") + '</div>' + qs.map((q, i) => {
        const a = LQ.ans[q.id], done = a != null;
        return '<div class="card p cl-q" id="lq-' + q.id + '"><div class="between"><span class="small muted"><b>' + fill(t("cl.qOf"), { i: i + 1, n: qs.length }) + '</b></span>' +
          '<span class="badge ' + ({ easy: "green", medium: "amber", hard: "red" }[q.difficulty] || "gray") + '">' + t("cl.d_" + (q.difficulty || "easy")) + '</span></div>' +
          '<div class="li-t mt-s" style="font-size:14.5px">' + esc(q.text) + '</div>' +
          '<div class="stack mt-s">' + q.options.map((o, j) => '<div class="opt' + (done ? " disabled" + (j === q.correct ? " right" : j === a ? " wrong" : "") : "") + '" role="button" tabindex="' + (done ? -1 : 0) + '"' +
            (done ? ' aria-disabled="true"' : ' onclick="App.cl.answer(\'' + q.id + '\',' + j + ')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();App.cl.answer(\'' + q.id + '\',' + j + ')}"') + '>' +
            '<span class="key">' + "ABCD"[j] + '</span>' + esc(o) + '</div>').join("") + '</div>' +
          (done ? '<div class="notice mt-s ' + (a === q.correct ? "ok" : "err") + '" role="status"><b>' + t(a === q.correct ? "cl.right" : "cl.notQuite") + '</b> ' + esc(q.explanation) + '</div>' : '') +
          '<button class="link small mt-s" onclick="App.cl.report(\'' + l.id + '\',\'' + q.id + '\')">' + ic("flag") + t("cl.reportQ") + '</button></div>';
      }).join("");
      const answered = qs.filter(q => LQ.ans[q.id] != null);
      if (answered.length === qs.length) {
        const right = qs.filter(q => LQ.ans[q.id] === q.correct).length;
        h += '<div class="card p between wrap" style="gap:10px"><b style="font-size:20px;color:var(--b2)">' + fill(t("cl.score"), { r: right, n: qs.length }) + '</b>' +
          '<button class="btn btn-outline btn-sm" onclick="App.cl.retry()">' + ic("refresh") + t("cl.tryAgain") + '</button></div>';
      }
    } else h += '<div class="notice">' + ic("info") + ' ' + t("cl.noPrac") + '</div>';
    if (cq) h += '<div class="card p mt"><div class="between"><h3>' + t("cl.cqTitle") + '</h3><span class="badge blue">' + num(cq.marks) + ' ' + t("p.marks") + '</span></div>' +
      '<p class="small mt-s">' + esc(cq.stem) + '</p><div class="stack mt-s">' + cq.parts.map(pt => '<div class="cq-part"><b>' + pt.k + '</b><div class="grow">' + esc(pt.text) +
        (CQopen ? '<div class="notice ok mt-s small">' + esc(pt.model) + '</div>' : '') + '</div></div>').join("") + '</div>' +
      '<button class="btn btn-outline btn-sm mt" aria-expanded="' + CQopen + '" onclick="App.cl.cqToggle()">' + t(CQopen ? "cl.hideModel" : "cl.showModel") + '</button></div>';
    h += '<div class="row wrap mt" style="gap:8px"><button class="btn btn-outline btn-sm" onclick="App.go(\'practice\')">' + ic("target") + t("cl.morePrac") + '</button></div>';
    return h;
  }
  function qHtml(l) {
    const ths = threadsOf(l), live = nextLive(l.courseId);
    const form = '<div class="card p"><label class="label" for="lq-text">' + t("cl.askLabel") + '</label>' +
      '<textarea class="textarea" id="lq-text" rows="3" placeholder="' + esc(t("cl.askPh")) + '"></textarea>' +
      '<div class="between wrap mt-s" style="gap:10px"><span class="small muted">' + (live ? fill(t("cl.askHint"), { when: fmtDay(live.date) + ", " + fmtTime(live.date) }) : t("cl.askHint2")) + '</span>' +
      '<button class="btn btn-primary btn-sm" onclick="App.cl.ask(\'' + l.id + '\')">' + ic("send") + t("cl.send") + '</button></div></div>';
    const list = ths.length ? '<div class="list mt">' + ths.map(th => {
      const ans = DB.threadReplies.filter(r => r.threadId === th.id && r.official).slice(-1)[0];
      const mine = th.authorId === uid();
      return '<a class="li clickable" style="align-items:flex-start;flex-direction:column;gap:6px" href="#/qa-thread/' + th.id + '">' +
        '<div class="between" style="width:100%"><span class="small muted"><b>' + (mine ? t("cl.you") : esc(th.author)) + '</b> · ' + esc(App.forumAgo(th.createdAt, th.time)) + '</span>' +
        '<span class="badge ' + (ans ? "green" : "amber") + '">' + t(ans ? "cl.answered" : "cl.waiting") + '</span></div>' +
        '<div class="li-t">' + esc(I18N.field(th)) + '</div>' +
        (ans ? '<div class="notice ok small" style="width:100%"><b>' + fill(t("cl.tutorAns"), { name: ans.author }) + '</b><br>' + esc(I18N.field(ans, "text")) + '</div>'
          : '<div class="small muted">' + t("cl.waitingNote") + '</div>') + '</a>';
    }).join("") + '</div>' : '<p class="muted mt">' + t("cl.noQs") + '</p>';
    return form + list;
  }
  function resHtml(l, ch) {
    return '<div class="list">' +
      '<div class="li">' + App.tile("file", "sm") + '<div class="grow"><div class="li-t">' + fill(t("cl.pdfName"), { n: ch.n }) + '</div><div class="li-s">PDF · ' + fill(t("cl.pdfSub"), { n: lessonsOf(ch.id).length }) + '</div></div>' +
        '<button class="btn btn-outline btn-sm" onclick="App.cl.pdf(\'' + ch.id + '\')">' + ic("download") + t("a.download") + '</button></div>' +
      '<div class="li">' + App.tile("clipboard", "sm") + '<div class="grow"><div class="li-t">' + t("cl.qbank") + '</div><div class="li-s">' + t("cl.qbankSub") + '</div></div>' +
        '<button class="btn btn-ghost btn-sm" onclick="App.go(\'practice\')">' + t("cl.open") + '</button></div></div>';
  }
  function rateHtml(l) {
    const r = DB.lessonRatings.find(x => x.userId === uid() && x.lessonId === l.id) || {};
    const O = [["clear", "cl.rClear", "😀"], ["part", "cl.rPart", "😐"], ["no", "cl.rNo", "😕"]];
    return '<div class="card p mt" id="rate-box"><div class="between wrap" style="gap:8px"><h3 id="rt-h">' + t("cl.rateQ") + '</h3>' +
      (r.sent ? '<span class="badge green">' + t("cl.rateThanks") + '</span>' : '') + '</div>' +
      '<div class="btn-group mt-s" role="group" aria-labelledby="rt-h">' + O.map(o => '<button class="' + (r.v === o[0] ? "on" : "") + '" aria-pressed="' + (r.v === o[0]) + '" onclick="App.cl.rate(\'' + l.id + '\',\'' + o[0] + '\')"><span aria-hidden="true">' + o[2] + '</span> ' + t(o[1]) + '</button>').join("") + '</div>' +
      (r.v && r.v !== "clear" && !r.sent ? '<div class="field mt"><label class="label" for="rt-text">' + t("cl.hardQ") + '</label>' +
        '<textarea class="textarea" id="rt-text" rows="3" placeholder="' + esc(t("cl.hardPh")) + '"></textarea>' +
        '<button class="btn btn-primary btn-sm mt-s" onclick="App.cl.rateSend(\'' + l.id + '\')">' + t("cl.sendTeacher") + '</button>' +
        (r.v === "no" ? '<div class="small muted mt-s">' + t("cl.askLive") + '</div>' : '') + '</div>' : '') + '</div>';
  }
  function liveCard(l) {
    const live = nextLive(l.courseId);
    if (!live) return '<div class="card p mt"><h3>' + t("cl.liveT") + '</h3><p class="small muted mt-s">' + t("cl.noLive") + '</p>' +
      '<button class="btn btn-outline btn-block btn-sm mt" onclick="App.go(\'live\')">' + t("cl.seeLive") + '</button></div>';
    const on = DB.liveReminders.some(x => x.userId === uid() && x.liveId === live.id);
    return '<div class="card p mt cl-live"><div class="between"><span class="badge purple">' + ic("video") + t("cl.liveT") + '</span></div>' +
      '<div class="li-t mt-s">' + esc(I18N.field(live)) + '</div><div class="small muted">' + fmtDay(live.date) + ' · ' + fmtTime(live.date) + ' · ' + esc(live.instructor) + '</div>' +
      '<div class="row wrap mt" style="gap:8px"><button class="btn btn-sm ' + (on ? "btn-primary" : "btn-outline") + '" aria-pressed="' + on + '" onclick="App.cl.remind(\'' + live.id + '\')">' + ic(on ? "check" : "bell") + t(on ? "cl.remindOn" : "cl.remind") + '</button>' +
      '<button class="btn btn-ghost btn-sm" onclick="App.cl.tab(\'q\',true)">' + ic("message") + t("cl.askQ") + '</button></div></div>';
  }
  function lockedLesson(l, ch) {
    return backBtn("chapters/" + l.courseId, t("cl.backCourse")) +
      App.pageHead(esc(I18N.field(l)), t("cl.chapter") + ' ' + num(ch.n) + ' · ' + esc(I18N.field(ch))) +
      '<div class="card p pad-l" style="max-width:640px"><span class="tile lg">' + App.art("lockedContent") + '</span><h3 class="mt">' + t("cl.lockedT") + '</h3>' +
      '<p class="muted mt-s">' + (l.status !== "published" ? t("cl.lockedDraft") : fill(t("cl.lockedNote"), { when: chLockText(ch) })) + '</p>' +
      '<div class="row wrap mt" style="gap:8px"><button class="btn btn-primary" onclick="App.go(\'chapters/' + l.courseId + '\')">' + t("cl.backCourse") + '</button></div></div>';
  }

  V.lesson = function (p) {
    const l = App.lesson(p[0]);
    if (!l) return backBtn("my-courses", t("s.myCourses")) + App.empty(t("cl.noLesson"), '<button class="btn btn-primary" onclick="App.go(\'my-courses\')">' + t("s.myCourses") + '</button>');
    const ch = App.chapter(l.chapterId);
    if (isStudent() && !enrolledIn(l.courseId)) return backBtn("my-courses", t("s.myCourses")) +
      App.empty(t("cl.notEnrolled"), '<button class="btn btn-primary" onclick="App.go(\'course/' + l.courseId + '\')">' + t("cl.seeCourse") + '</button>');
    if (!lessonOpen(l)) { VP = null; return lockedLesson(l, ch); }
    const S = stats(l.courseId), order = ordered(l.courseId), ix = order.indexOf(l);
    const prev = order[ix - 1], next = order[ix + 1];
    const st = {}; lessonsOf(ch.id).forEach(x => { st[x.id] = x.status === "published" ? stateOf(x, S.cur, S.all) : "locked"; });
    const rows = lessonsOf(ch.id).map(x => lessonRow(x, st[x.id], { here: x.id === l.id, compact: true })).join("");
    const pr = prog(l.id) || {}, done = !!pr.done;
    const bm = DB.lessonBookmarks.some(b => b.userId === uid() && b.lessonId === l.id);
    const tab = LT[l.id] || "n", nq = threadsOf(l).length, qn = lessonQs(l).length;
    const note = NOTES[l.id] ? NOTES[l.id][bn() ? "bn" : "en"] : '<div class="notice">' + ic("info") + ' ' + t("cl.notesSoon") + '</div>' +
      '<button class="btn btn-outline btn-sm mt" onclick="App.cl.pdf(\'' + ch.id + '\')">' + ic("download") + t("cl.pdf") + '</button>';
    const placeValues = l.id === "l3" ? '<fieldset class="binary-lab"><legend>' + (bn() ? "স্থানীয় মান" : "Place values") +
      '</legend><p>' + (bn() ? "মান দেখতে বিট পরিবর্তন করো।" : "Tap a bit to change its value.") + '</p><div class="bit-grid">' +
      [8,4,2,1].map((v,i) => '<button type="button" data-weight="' + v + '" aria-label="' + (bn() ? "স্থানীয় মান " : "Place value ") + num(v) +
        '" aria-pressed="' + (i !== 1) + '" onclick="App.flipBit(this)"><small>' + num(v) + '</small><b>' + num(i === 1 ? 0 : 1) + '</b></button>').join("") +
      '</div><output aria-live="polite">' + num(1011) + '₂ = ' + num(11) + '₁₀</output></fieldset>' : "";
    const tabBtn = (k, label) => '<button role="tab" id="lt-' + k + '" class="' + (tab === k ? "on" : "") + '" aria-selected="' + (tab === k) + '" aria-controls="lp-' + k + '" onclick="App.cl.tab(\'' + k + '\')">' + label + '</button>';
    return backBtn("chapters/" + l.courseId, t("cl.backCourse")) +
      '<div class="between mt-s"><div class="eyebrow">' + t("cl.chapter") + ' ' + num(ch.n) + ' · ' + t("s.lesson") + ' ' + num(l.n) + ' · ' + num(l.minutes) + ' ' + t("cl.min") + '</div>' +
        '<div class="row lesson-head-actions" style="gap:8px">' +
          '<button class="btn-icon' + (bm ? " on" : "") + '" id="bm-btn" onclick="App.cl.bookmark(\'' + l.id + '\')" aria-pressed="' + bm + '" aria-label="' + esc(t(bm ? "cl.bmOn" : "cl.bm")) + '" title="' + esc(t(bm ? "cl.bmOn" : "cl.bm")) + '">' + ic("bookmark") + '</button>' +
          '<button class="btn-icon lesson-list-btn" onclick="App.student.toggleLessonDrawer()" aria-label="' + esc(t("s.lessonList")) + '" aria-expanded="false" aria-controls="lesson-drawer">' + ic("list") + '</button>' +
        '</div></div>' +
      '<h1 class="page-title mt-s">' + esc(I18N.field(l)) + '</h1>' +
      '<div class="grid lesson-grid split-view" style="--split:1.6fr">' +
      '<div>' + playerHtml(l, ch) +
        '<div class="between wrap mt" style="gap:10px"><span class="small muted">' + num(l.minutes) + ' ' + t("cl.minVideo") + ' · ' + t("cl.notes") + (qn ? ' · ' + num(qn) + ' MCQ' : '') + '</span>' +
        '<button class="btn btn-sm ' + (done ? "btn-primary" : "btn-outline") + '" id="done-btn" aria-pressed="' + done + '" onclick="App.cl.done(\'' + l.id + '\')">' + ic("check") + t(done ? "cl.stDone" : "cl.markDone") + '</button></div>' +
        '<div class="notice mt">' + ic("info") + ' ' + t("cl.resumeNote") + '</div>' +
        '<div class="tabs mt" role="tablist">' + tabBtn("n", t("cl.notes")) + tabBtn("p", t("cl.practice")) +
          tabBtn("q", t("cl.questions") + (nq ? ' <span class="badge gray">' + num(nq) + '</span>' : '')) + tabBtn("r", t("cl.resources")) + '</div>' +
        '<div id="lp-n" class="card p mt cl-notes" role="tabpanel" aria-labelledby="lt-n"' + (tab === "n" ? "" : " hidden") + '>' + placeValues + note +
          '<button class="link small mt" onclick="App.cl.report(\'' + l.id + '\')">' + ic("flag") + t("cl.reportL") + '</button></div>' +
        '<div id="lp-p" class="mt" role="tabpanel" aria-labelledby="lt-p"' + (tab === "p" ? "" : " hidden") + '>' + pracHtml(l) + '</div>' +
        '<div id="lp-q" class="mt" role="tabpanel" aria-labelledby="lt-q"' + (tab === "q" ? "" : " hidden") + '>' + qHtml(l) + '</div>' +
        '<div id="lp-r" class="card p mt" role="tabpanel" aria-labelledby="lt-r"' + (tab === "r" ? "" : " hidden") + '>' + resHtml(l, ch) + '</div>' +
        rateHtml(l) +
        '<nav class="cl-nav" aria-label="' + esc(t("cl.lessonsNav")) + '">' + navCard(prev, "prev") + navCard(next, "next") + '</nav>' +
      '</div>' +
      '<div class="lesson-side"><div class="card p lesson-list-card"><div class="between"><h3>' + t("cl.chapter") + ' ' + num(ch.n) + '</h3>' +
        '<button class="link small" onclick="App.go(\'chapter/' + ch.id + '\')">' + t("cl.openChapter") + '</button></div><div class="list mt-s">' + rows + '</div></div>' +
        liveCard(l) + '</div>' +
      '</div>' +
      '<div class="lesson-backdrop" id="lesson-backdrop" onclick="App.student.closeLessonDrawer()"></div>' +
      '<aside class="lesson-drawer" id="lesson-drawer" inert role="dialog" aria-modal="true" aria-label="' + esc(t("s.lessonList")) + '">' +
        '<div class="lesson-drawer-head"><b>' + t("cl.chapter") + ' ' + num(ch.n) + ' · ' + esc(I18N.field(ch)) + '</b>' +
          '<button class="btn-icon" onclick="App.student.closeLessonDrawer()" aria-label="' + esc(t("a.close")) + '">' + ic("close") + '</button></div>' +
        '<div class="list lesson-drawer-list">' + rows + '</div></aside>';
  };

  /* ======================= actions ======================= */
  function save() { syncEnroll(); App.dbSave(); }
  function setDone(lid, on, auto) {
    const p = progRec(lid);
    if (!!p.done === on) return;
    p.done = on; p.at = nowIso();
    if (on) {
      p.doneAt = nowIso();
      if (!p.xp) { p.xp = true; const u = me(); if (u) u.xp = (u.xp || 0) + ((DB.settings.xp || {}).lesson || 0); }
    }
    save();
    if (auto) App.toast(t("cl.autoDone"));
  }
  App.flipBit = function(button) {
    const box = button.closest(".binary-lab");
    const on = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(on));
    button.querySelector("b").textContent = num(Number(on));
    const bits = Array.from(box.querySelectorAll("button"), b => Number(b.getAttribute("aria-pressed") === "true"));
    box.querySelector("output").textContent = bits.map(v => num(v)).join("") + "₂ = " + num(parseInt(bits.join(""),2)) + "₁₀";
  };
  App.cl = {
    stats, stateOf, curId, courseLessons, chOpen,
    filter(f) {
      clFilter = FILTERS.indexOf(f) > -1 ? f : "all"; App.sess.set("clFilter", clFilter);
      clShut = {}; clJust = null; App.render();
    },
    toggle(id) {
      if (clFilter !== "all") {                         /* To do / Done: collapse or expand this chapter, stay on the tab */
        clShut[id] = !clShut[id]; clJust = clShut[id] ? null : id; App.render(); return;
      }
      const was = !!clOpenSet[id];
      if (App.isMobile()) clOpenSet = {};               /* phones: one chapter open at a time */
      clOpenSet[id] = !was;
      clJust = clOpenSet[id] ? id : null;
      App.render();
    },
    async pdf(chid) {
      const ch = App.chapter(chid); if (!ch) return;
      const c = App.course(ch.courseId) || {};
      const bengali = bn();
      const lines = [{ text: "ICT GOLPO", size: 10, bold: true }, { text: I18N.field(c), size: 10 },
        { text: t("cl.chapter") + " " + num(ch.n) + ": " + I18N.field(ch), size: 18, bold: true, gap: 14 },
        { text: t("cl.notes"), size: 12, gap: 2 }];
      lessonsOf(chid).forEach(l => {
        lines.push({ text: t("s.lesson") + " " + num(l.n) + ". " + I18N.field(l) + " (" + num(l.minutes) + " " + t("cl.min") + ")", size: 13, bold: true, gap: 16 });
        const n = NOTES[l.id];
        if (n) {
          const content = document.createElement("div");
          content.innerHTML = n[bengali ? "bn" : "en"];
          for (const block of content.children) lines.push({ text: block.textContent, size: 11, gap: 3 });
        } else lines.push({ text: t("cl.pdfPending"), size: 11, gap: 3 });
        DB.questions.filter(q => q.lessonId === l.id).slice(0, 2).map(I18N.question).forEach((q, i) => {
          lines.push({ text: t("cl.practice") + " " + num(i + 1) + ": " + q.text + "  " + t("pr.answer") + ": " + q.options[q.correct] + ". " + q.explanation, size: 10, gap: 3 });
        });
      });
      const blob = new Blob([bengali ? await bengaliPdf(lines) : makePdf(lines)], { type: "application/pdf" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = "ICT-GOLPO-Chapter-" + ch.n + "-notes.pdf";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      App.toast(t("cl.pdfDone"));
    },
    tab(k, focus) {
      const l = VP && App.lesson(VP.lid); if (!l) return;
      LT[l.id] = k;
      ["n", "p", "q", "r"].forEach(x => {
        const b = document.getElementById("lt-" + x), pn = document.getElementById("lp-" + x);
        if (b) { b.classList.toggle("on", x === k); b.setAttribute("aria-selected", String(x === k)); }
        if (pn) pn.hidden = x !== k;
      });
      if (focus) { const tx = document.getElementById("lq-text"); const tb = document.getElementById("lt-" + k);
        if (tb) tb.scrollIntoView({ behavior: "smooth", block: "center" }); if (tx) setTimeout(() => tx.focus(), 300); }
    },
    answer(qid, j) {
      if (LQ.ans[qid] != null) return;
      LQ.ans[qid] = j;
      const l = App.lesson(LQ.lid), box = document.getElementById("lp-p");
      if (box && l) box.innerHTML = pracHtml(l);
    },
    retry() { LQ.ans = {}; const l = App.lesson(LQ.lid), box = document.getElementById("lp-p"); if (box && l) box.innerHTML = pracHtml(l); },
    cqToggle() { CQopen = !CQopen; const l = App.lesson(LQ.lid), box = document.getElementById("lp-p"); if (box && l) box.innerHTML = pracHtml(l); },
    ask(lid) {
      const el = document.getElementById("lq-text"), text = el ? el.value.trim() : "";
      if (!text) { App.toast(t("cl.askEmpty")); if (el) el.focus(); return; }
      const l = App.lesson(lid), u = me(); if (!l || !u) return;
      const first = text.split(/\n/)[0];
      const title = first.length > 120 ? first.slice(0, 117) + "…" : first;
      DB.threads.unshift({ id: "th" + Date.now(), courseId: l.courseId, chapterId: l.chapterId, lessonId: l.id, title, body: text === title ? "" : text,
        author: u.name, authorId: u.id, createdAt: nowIso(), time: t("f.justNow"), replies: 0, upvotes: 0, votedBy: [], reportedBy: [],
        pinned: false, locked: false, solvedReplyId: null, solved: false, status: "waiting", reported: false });
      App.store.del(App.personalKey("draft:lesson:" + l.id));
      App.forumSave();
      const tch = teacherOf(l.courseId);
      if (tch) { App.notify(tch.id, "forum", "nt.lqT", "nt.lqB", { name: u.name, lesson: l.title }, "forum-inbox"); App.dbSave(); }
      App.toast(t("cl.asked"));
      const box = document.getElementById("lp-q"); if (box) box.innerHTML = qHtml(l);
      const tb = document.getElementById("lt-q"); if (tb) tb.innerHTML = t("cl.questions") + ' <span class="badge gray">' + num(threadsOf(l).length) + '</span>';
    },
    rate(lid, v) {
      let r = DB.lessonRatings.find(x => x.userId === uid() && x.lessonId === lid);
      if (!r) { r = { id: "lr" + Date.now(), userId: uid(), lessonId: lid }; DB.lessonRatings.push(r); }
      r.v = v; r.at = nowIso(); r.sent = v === "clear"; r.text = "";
      App.dbSave();
      const box = document.getElementById("rate-box"), l = App.lesson(lid);
      if (box && l) { box.outerHTML = rateHtml(l); const tx = document.getElementById("rt-text"); if (tx) tx.focus(); }
      if (v === "clear") App.toast(t("cl.rateThanks"));
    },
    rateSend(lid) {
      const r = DB.lessonRatings.find(x => x.userId === uid() && x.lessonId === lid); if (!r) return;
      r.text = ((document.getElementById("rt-text") || {}).value || "").trim(); r.sent = true; r.at = nowIso();
      const l = App.lesson(lid), tch = l && teacherOf(l.courseId);
      if (tch) App.notify(tch.id, "lesson", "nt.rateT", "nt.rateB", { name: me().name, lesson: l.title, v: t(r.v === "no" ? "cl.rNo" : "cl.rPart") }, "lesson/" + lid);
      App.dbSave(); App.toast(t("cl.rateThanks"));
      const box = document.getElementById("rate-box"); if (box && l) box.outerHTML = rateHtml(l);
    },
    report(lid, qid) {
      const q = qid && I18N.question(DB.questions.find(x => x.id === qid));
      const types = qid ? [["answer", "cl.rtAnswer"], ["question", "cl.rtQuestion"], ["typo", "cl.rtTypo"], ["other", "cl.rtOther"]]
        : [["notes", "cl.rtNotes"], ["video", "cl.rtVideo"], ["typo", "cl.rtTypo"], ["other", "cl.rtOther"]];
      App.modal({
        title: t("cl.reportT"), size: "sm",
        body: '<p class="small muted">' + (q ? fill(t("cl.reportAboutQ"), { q: q.text }) : fill(t("cl.reportAboutL"), { l: I18N.field(App.lesson(lid)) })) + ' ' + t("cl.reportCheck") + '</p>' +
          '<fieldset class="mt" style="border:0;padding:0;margin:0"><legend class="label">' + t("cl.reportType") + '</legend><div class="stack mt-s">' +
          types.map((x, i) => '<label class="row" style="gap:8px;cursor:pointer"><input type="radio" name="rp-type" value="' + x[0] + '"' + (i === 0 ? " checked" : "") + '> ' + t(x[1]) + '</label>').join("") + '</div></fieldset>' +
          '<div class="field mt"><label class="label" for="rp-text">' + t("cl.reportWhat") + '</label><textarea class="textarea" id="rp-text" rows="3" placeholder="' + esc(t("cl.reportPh")) + '"></textarea>' +
          '<div class="small" id="rp-err" style="color:var(--red)" hidden>' + t("cl.reportErr") + '</div></div>',
        footer: '<button class="btn btn-outline" onclick="App.closeModal()">' + t("a.cancel") + '</button>' +
          '<button class="btn btn-primary" onclick="App.cl.sendReport(\'' + lid + '\',\'' + (qid || "") + '\')">' + t("cl.reportSend") + '</button>'
      });
      setTimeout(() => { const x = document.getElementById("rp-text"); if (x) x.focus(); }, 50);
    },
    sendReport(lid, qid) {
      const text = ((document.getElementById("rp-text") || {}).value || "").trim();
      const type = (document.querySelector('input[name="rp-type"]:checked') || {}).value || "other";
      if (text.length < 5) { const e = document.getElementById("rp-err"); if (e) e.hidden = false; const x = document.getElementById("rp-text"); if (x) x.focus(); return; }
      const l = App.lesson(lid), u = me();
      DB.contentReports.unshift({ id: "cr" + Date.now(), userId: u.id, lessonId: lid, questionId: qid || null, type, text, status: "open", at: nowIso() });
      App.audit("Content report: " + type, (qid ? "Question " + qid + " · " : "") + (l ? l.title : lid), text, u.name);
      const tch = l && teacherOf(l.courseId);
      if (tch) App.notify(tch.id, "lesson", "nt.reportT", "nt.reportB", { name: u.name, lesson: l.title }, "lesson/" + lid);
      App.dbSave(); App.closeModal(); App.toast(t("cl.reportThanks"));
    },
    remind(liveId) {
      const i = DB.liveReminders.findIndex(x => x.userId === uid() && x.liveId === liveId);
      if (i > -1) DB.liveReminders.splice(i, 1); else DB.liveReminders.push({ userId: uid(), liveId, at: nowIso() });
      App.dbSave(); App.toast(t(i > -1 ? "cl.remindOff" : "cl.remindSet"));
      const l = VP && App.lesson(VP.lid), card = document.querySelector(".lesson-side .cl-live");
      if (card && l) card.outerHTML = liveCard(l); else App.render();
    },
    bookmark(lid) {
      const i = DB.lessonBookmarks.findIndex(b => b.userId === uid() && b.lessonId === lid);
      if (i > -1) DB.lessonBookmarks.splice(i, 1); else DB.lessonBookmarks.push({ userId: uid(), lessonId: lid, at: nowIso() });
      App.dbSave();
      const on = i < 0, b = document.getElementById("bm-btn");
      if (b) { b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); b.setAttribute("aria-label", t(on ? "cl.bmOn" : "cl.bm")); b.title = t(on ? "cl.bmOn" : "cl.bm"); }
      App.toast(t(on ? "cl.bmAdded" : "cl.bmRemoved"));
    },
    done(lid) {
      const p = prog(lid); const on = !(p && p.done);
      if (VP && VP.lid === lid) savePos();
      setDone(lid, on);
      App.toast(t(on ? "cl.markedDone" : "cl.markedUndone"));
      App.render();
    }
  };

  /* ======================= player ======================= */
  function el(id) { return document.getElementById(id); }
  function paint() {
    if (!VP) return;
    const bar = el("vp-bar"), tm = el("vp-tm"), sk = el("vp-seek"), cap = el("vp-cap"), pr = prefs();
    if (bar) bar.style.width = (VP.pos / VP.L * 100) + "%";
    if (tm) tm.textContent = clock(VP.pos) + " / " + clock(VP.L);
    if (sk) { sk.setAttribute("aria-valuenow", Math.round(VP.pos)); sk.setAttribute("aria-valuetext", clock(VP.pos) + " / " + clock(VP.L)); }
    if (cap) { cap.hidden = pr.cc === "off"; cap.textContent = capText(VP.lid, VP.pos, VP.L, pr.cc); }
  }
  function paintCtl() {
    const c = el("vp-ctl"), f = el("vp"); if (!c || !f || !VP) return;
    const focusAct = document.activeElement && c.contains(document.activeElement) ? [].indexOf.call(c.children, document.activeElement) : -1;
    c.innerHTML = ctlHtml();
    if (focusAct > -1 && c.children[focusAct]) c.children[focusAct].focus();
    f.classList.toggle("playing", VP.on);
    f.classList.toggle("audio", prefs().q === "a");
    const m = el("vp-menu"); if (m) { m.hidden = !VP.menu; if (VP.menu) m.innerHTML = menuHtml(); }
    paint();
  }
  function savePos(force) {
    if (!VP || !me()) return;
    const p = progRec(VP.lid);
    p.pos = Math.round(VP.pos); p.at = nowIso(); VP.saved = VP.pos;
    if (!p.done && VP.pos >= VP.L * 0.9) { setDone(VP.lid, true, true); const b = el("done-btn"); if (b) { b.className = "btn btn-sm btn-primary"; b.setAttribute("aria-pressed", "true"); b.innerHTML = ic("check") + t("cl.stDone"); } return; }
    if (force !== false) save();
  }
  function stopTimer() { clearInterval(App._vpT); App._vpT = null; }
  function tick() {
    if (!VP || !VP.on) return;
    if (!el("vp")) { stopTimer(); return; }
    VP.pos = Math.min(VP.L, VP.pos + 0.5 * prefs().spd);
    paint();
    if (VP.pos - VP.saved >= 5) savePos();
    if (VP.pos >= VP.L) ended();
  }
  function ended() {
    VP.on = false; stopTimer(); savePos(); paintCtl();
    const l = App.lesson(VP.lid), order = l ? ordered(l.courseId) : [], nx = order[order.indexOf(l) + 1];
    const box = el("vp-next"); if (!box) return;
    if (nx && prefs().autonext) {
      VP.nextIn = 5;
      const draw = () => { box.innerHTML = '<div><small>' + t("cl.nextL") + '</small><div class="li-t" style="color:#fff;font-size:16px;margin:4px 0 10px">' + esc(I18N.field(nx)) + '</div>' +
        '<div class="small" aria-live="polite">' + fill(t("vp.nextIn"), { n: VP.nextIn }) + '</div><div class="row mt-s" style="gap:8px;justify-content:center">' +
        '<button class="btn btn-primary btn-sm" onclick="App.vp.nextNow()">' + t("vp.playNow") + '</button><button class="btn btn-outline btn-sm" onclick="App.vp.cancelNext()">' + t("a.cancel") + '</button></div></div>'; };
      draw(); box.hidden = false;
      App._vpN = setInterval(() => {
        if (!el("vp-next")) { clearInterval(App._vpN); return; }
        VP.nextIn--; if (VP.nextIn <= 0) { clearInterval(App._vpN); App.go("lesson/" + nx.id); } else draw();
      }, 1000);
    } else {
      box.innerHTML = '<div>' + ic("checkCircle") + '<div class="li-t" style="color:#fff;margin-top:6px">' + t("vp.finished") + '</div>' +
        (nx ? '<button class="btn btn-primary btn-sm mt-s" onclick="App.go(\'lesson/' + nx.id + '\')">' + t("cl.nextL") + '</button>' : '') +
        '<button class="btn btn-outline btn-sm mt-s" onclick="App.vp.replay()">' + t("vp.replay") + '</button></div>';
      box.hidden = false;
    }
  }
  App.vp = {
    toggle() {
      if (!VP) return;
      const box = el("vp-next"); if (box && !box.hidden) return;
      if (VP.pos >= VP.L) VP.pos = 0;
      VP.on = !VP.on;
      stopTimer();
      if (VP.on) App._vpT = setInterval(tick, 500); else savePos();
      paintCtl();
    },
    seekTo(sec) { if (!VP) return; VP.pos = Math.max(0, Math.min(VP.L, sec)); paint(); savePos(); if (VP.pos >= VP.L && VP.on) ended(); },
    seekClick(e) { const s = el("vp-seek"); if (!s || !VP) return; const r = s.getBoundingClientRect(); App.vp.seekTo((e.clientX - r.left) / r.width * VP.L); },
    seekKey(e) {
      if (!VP) return;
      const k = e.key, step = { ArrowRight: 10, ArrowUp: 10, ArrowLeft: -10, ArrowDown: -10, PageUp: 60, PageDown: -60 }[k];
      if (step != null) { e.preventDefault(); App.vp.seekTo(VP.pos + step); }
      else if (k === "Home") { e.preventDefault(); App.vp.seekTo(0); }
      else if (k === "End") { e.preventDefault(); App.vp.seekTo(VP.L - 1); }
      else if (k === " " || k === "k") { e.preventDefault(); App.vp.toggle(); }
    },
    menu(open) { if (!VP) return; VP.menu = open == null ? !VP.menu : !!open; paintCtl(); if (VP.menu) { const b = document.querySelector("#vp-menu .vp-seg button"); if (b) b.focus(); } },
    set(k, v) {
      const pr = prefs();
      pr[k] = k === "spd" ? Number(v) : k === "autonext" ? (v === true || v === "true") : v;
      App.store.set(VP_KEY, pr);
      paintCtl();
      App.toast(k === "q" ? fill(t("vp.qSet"), { q: qLabel(pr.q) }) : k === "spd" ? fill(t("vp.spdSet"), { n: pr.spd }) : k === "cc" ? t("vp.captions") + ": " + ccLabel(pr.cc) : t(pr.autonext ? "vp.autoOn" : "vp.autoOff"));
    },
    ccCycle() { const pr = prefs(); App.vp.set("cc", pr.cc === "off" ? (bn() ? "bn" : "en") : pr.cc === "bn" ? "en" : "off"); },
    fs() {
      const f = el("vp"); if (!f) return;
      if (document.fullscreenElement) { document.exitFullscreen(); return; }
      if (f.classList.contains("vp-fs")) { f.classList.remove("vp-fs"); document.body.style.overflow = ""; paintCtl(); return; }
      const fallback = () => { f.classList.add("vp-fs"); document.body.style.overflow = "hidden"; paintCtl(); };
      try { const r = f.requestFullscreen && f.requestFullscreen(); if (r && r.catch) r.then(paintCtl).catch(fallback); else if (!r) fallback(); } catch (e) { fallback(); }
    },
    nextNow() { clearInterval(App._vpN); const l = App.lesson(VP.lid), o = ordered(l.courseId), nx = o[o.indexOf(l) + 1]; if (nx) App.go("lesson/" + nx.id); },
    cancelNext() { clearInterval(App._vpN); const b = el("vp-next"); if (b) b.hidden = true; },
    replay() { const b = el("vp-next"); if (b) b.hidden = true; VP.pos = 0; App.vp.toggle(); },
    state: () => VP
  };
  document.addEventListener("fullscreenchange", paintCtl);
  document.addEventListener("keydown", e => { if (e.key === "Escape") { const f = document.querySelector(".vp.vp-fs"); if (f) { f.classList.remove("vp-fs"); document.body.style.overflow = ""; paintCtl(); } else if (VP && VP.menu) App.vp.menu(false); } });
  window.addEventListener("pagehide", () => { if (VP && el("vp")) savePos(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && VP && el("vp")) { if (VP.on) App.vp.toggle(); else savePos(); } });

  /* each render: keep the last lesson's position, then start fresh */
  let lastVP = null;
  App.afterRender(function () {
    stopTimer(); clearInterval(App._vpN);
    const f = el("vp");
    if (lastVP && (!f || f.dataset.lid !== lastVP.lid)) {
      const p = prog(lastVP.lid);
      if (p && Math.round(lastVP.pos) !== p.pos && !p.done) { p.pos = Math.round(lastVP.pos); App.dbSave(); }
      document.body.style.overflow = "";
    }
    if (f && VP) {
      const p = progRec(VP.lid); p.at = nowIso(); syncEnroll(); App.dbSave();   /* opening a lesson makes it the one to continue */
      lastVP = VP;
    } else lastVP = null;
  });

  /* staff replies to a student's question notify the student */
  if (App.qa && App.qa.reply) {
    const orig = App.qa.reply;
    App.qa.reply = function (tid) {
      const before = DB.threadReplies.length;
      orig.apply(this, arguments);
      const th = App.thread && App.thread(tid), r = DB.threadReplies[DB.threadReplies.length - 1];
      if (DB.threadReplies.length > before && th && r && r.official && th.authorId && th.authorId !== uid()) {
        App.notify(th.authorId, "forum", "nt.ansT", "nt.ansB", { name: r.author, q: th.title }, "qa-thread/" + th.id); App.dbSave();
      }
    };
  }
  /* enrollment progress follows real lesson state */
  const origLoad = App.dbLoad;
  App.dbLoad = function () { const r = origLoad.apply(this, arguments); syncEnroll(); return r; };
})();

