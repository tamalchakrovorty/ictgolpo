/* ============================================================
 * views-practice.js — Phase 4: practice hub (stats, quick practice,
 * by topic, mistakes review, board papers, weakest topic, history),
 * practice runner with instant feedback, student question bank.
 * Shared learning-state helpers live on App.learn (used by Phases 5–7).
 * ============================================================ */
(function () {
  const V = App.Views, ic = App.icon, num = window.n_;
  const t = k => window.t(k);
  const me = () => App.state.user;
  const uid = () => (me() || {}).id;
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => v && v[k] != null ? (typeof v[k] === "number" ? num(v[k]) : esc(v[k])) : m);
  const nowIso = () => new Date().toISOString();
  const loc = () => (I18N.getLang() === "bn" ? "bn-BD" : "en-GB");
  const fmtDate = iso => new Date(iso).toLocaleDateString(loc(), { day: "numeric", month: "short" });
  const backBtn = (route, label) => '<button class="btn btn-ghost btn-sm" onclick="App.go(\'' + route + '\')">' + ic("arrowLeft") + label + '</button>';
  const MAX_SET = 20;

  /* ======================= extra seed: more questions + source / board info ======================= */
  (function seedQuestions() {
    const add = q => { if (!DB.questions.some(x => x.id === q.id)) DB.questions.push(Object.assign({ type: "MCQ" }, q)); };
    [
      ["q15", "ch1", "l11", "easy", "Dhaka", "2019", "Who first used the term \"global village\"?", ["Bill Gates", "Marshall McLuhan", "Tim Berners-Lee", "Charles Babbage"], 1, "Marshall McLuhan used the term in the 1960s."],
      ["q16", "ch1", "l12", "medium", "Rajshahi", "2022", "Which technology builds a computer-made 3D world you can move around in?", ["Robotics", "Cryosurgery", "Virtual reality", "Biometrics"], 2, "Virtual reality puts the user inside a simulated 3D world."],
      ["q17", "ch1", "l13", "easy", "Cumilla", "2021", "Cryosurgery destroys diseased tissue using…", ["extreme cold", "laser heat", "radiation", "ultrasound"], 0, "Cryo means cold: liquid nitrogen freezes the tissue."],
      ["q18", "ch1", "l14", "medium", "Jashore", "2023", "Which of these is a biometric method?", ["Password", "PIN", "Smart card", "Fingerprint scan"], 3, "Biometrics uses a body feature, such as a fingerprint."],
      ["q19", "ch1", "l15", "easy", "Sylhet", "2020", "Copying software without the owner's permission is called…", ["Piracy", "Phishing", "Spamming", "Hacking"], 0, "Unauthorised copying of software is software piracy."],
      ["q20", "ch2", "l21", "easy", "Dhaka", "2022", "In which mode can data flow both ways at the same time?", ["Simplex", "Half duplex", "Full duplex", "Broadcast"], 2, "Full duplex sends and receives at the same time, like a phone call."],
      ["q21", "ch2", "l22", "medium", "Chattogram", "2021", "Which cable carries data as light?", ["Coaxial", "Optical fibre", "Twisted pair", "UTP"], 1, "Optical fibre sends light pulses through glass."],
      ["q22", "ch2", "l23", "easy", "Barishal", "2023", "Bluetooth is mainly used to build a…", ["PAN", "WAN", "MAN", "CAN"], 0, "Bluetooth links devices within a few metres: a personal area network."],
      ["q23", "ch2", "l24", "medium", "Dinajpur", "2022", "In which topology is every computer connected to one central device?", ["Bus", "Ring", "Mesh", "Star"], 3, "In a star topology every node connects to a central hub or switch."],
      ["q24", "ch2", "l25", "easy", "Mymensingh", "2023", "Using servers over the internet to store and run things is called…", ["Grid computing", "Cloud computing", "Spooling", "Caching"], 1, "Cloud computing rents storage and processing over the internet."],
      ["q25", "ch2", "l26", "easy", "Rajshahi", "2024", "Which mobile generation first used digital voice?", ["1G", "2G", "3G", "4G"], 1, "1G was analogue; 2G (GSM) brought digital voice and SMS."],
      ["q26", "ch3", "l7", "easy", "Dhaka", "2023", "How many bits does standard ASCII use?", ["7", "8", "16", "4"], 0, "Standard ASCII is a 7-bit code with 128 characters."],
      ["q27", "ch3", "l8", "medium", "Sylhet", "2022", "Which gate is called a universal gate?", ["AND", "OR", "NAND", "XOR"], 2, "Any gate can be built from NAND gates alone (NOR works too)."],
      ["q28", "ch3", "l9", "hard", "Cumilla", "2024", "By De Morgan's theorem, (A + B)' equals…", ["A' + B'", "A' · B'", "A · B", "A + B"], 1, "(A + B)' = A' · B': break the bar and change the sign."],
      ["q29", "ch3", "l2", "medium", null, null, "What is the place value of 5 in 2547?", ["5", "50", "500", "5000"], 2, "5 is in the hundreds place: 5 × 100 = 500."],
      ["q30", "ch3", "l5", "medium", null, null, "(110110)₂ in octal is:", ["54", "66", "36", "63"], 1, "Group in threes: 110 110 = 6 6, so (66)₈."],
      ["q31", "ch2", "l24", "medium", null, null, "Which topology fails completely if the main cable breaks?", ["Bus", "Star", "Mesh", "Tree"], 0, "A bus uses one backbone cable; a break stops the whole network."],
      ["q32", "ch1", "l12", "hard", null, null, "Which field lets a computer learn patterns from data?", ["Machine learning", "Cryosurgery", "Nanotechnology", "Bioinformatics"], 0, "Machine learning is a branch of artificial intelligence."]
    ].forEach(x => add({ id: x[0], chapterId: x[1], lessonId: x[2], difficulty: x[3], boardName: x[4], board: x[5], text: x[6], options: x[7], correct: x[8], explanation: x[9] }));
    /* boards for the original board questions */
    const BN = { q1: "Dhaka", q2: "Rajshahi", q3: "Chattogram", q4: "Dhaka", q5: "Jashore", q6: "Sylhet", q7: "Cumilla", q8: "Dhaka", q9: "Barishal", q10: "Dinajpur", q11: "Mymensingh", q12: "Rajshahi", q13: "Chattogram" };
    DB.questions.forEach(q => {
      if (q.boardName === undefined) q.boardName = BN[q.id] || null;
      if (!q.boardName) q.board = null;
      q.src = q.boardName ? "board" : "golpo";
    });
    const addCq = c => { if (!DB.cqQuestions.some(x => x.id === c.id)) DB.cqQuestions.push(c); };
    addCq({ id: "cq3", chapterId: "ch2", lessonId: "l24", marks: 10, boardName: "Dhaka", board: "2023", stem: "একটি অফিসের ৬টি কম্পিউটার একটি সুইচের সাথে যুক্ত। পরে খরচ কমাতে সেগুলো একটি মূল তারের সাথে যুক্ত করা হলো।",
      parts: [
        { k: "ক", text: "টপোলজি কী?", marks: 1, model: "নেটওয়ার্কের কম্পিউটারগুলো যে নকশায় যুক্ত থাকে তাকে টপোলজি বলে।" },
        { k: "খ", text: "মেশ টপোলজি নির্ভরযোগ্য কেন?", marks: 2, model: "প্রতিটি নোড একাধিক পথে যুক্ত থাকে, তাই একটি লিংক নষ্ট হলেও ডেটা অন্য পথে যায়।" },
        { k: "গ", text: "অফিসে প্রথমে কোন টপোলজি ছিল? ব্যাখ্যা কর।", marks: 3, model: "স্টার টপোলজি, কারণ সব কম্পিউটার একটি কেন্দ্রীয় সুইচে যুক্ত ছিল।" },
        { k: "ঘ", text: "পরিবর্তনের পর নেটওয়ার্কের সুবিধা-অসুবিধা বিশ্লেষণ কর।", marks: 4, model: "বাস টপোলজিতে খরচ কম ও তার কম লাগে, কিন্তু মূল তার নষ্ট হলে পুরো নেটওয়ার্ক বন্ধ হয় এবং সমস্যা খুঁজে পাওয়া কঠিন।" }
      ] });
    addCq({ id: "cq4", chapterId: "ch1", lessonId: "l12", marks: 10, boardName: null, board: null, stem: "রিয়া একটি হেডসেট পরে চাঁদের মাটিতে হাঁটার অভিজ্ঞতা নিল। তার ভাই একটি অ্যাপ ব্যবহার করে যা তার কথা শুনে উত্তর দেয়।",
      parts: [
        { k: "ক", text: "কৃত্রিম বুদ্ধিমত্তা কী?", marks: 1, model: "যন্ত্রকে মানুষের মতো চিন্তা ও সিদ্ধান্ত নেওয়ার ক্ষমতা দেওয়ার প্রযুক্তি।" },
        { k: "খ", text: "ভার্চুয়াল রিয়েলিটি শিক্ষায় কীভাবে কাজে লাগে?", marks: 2, model: "বাস্তবে যাওয়া কঠিন এমন পরিবেশ নিরাপদে দেখা ও অনুশীলন করা যায়।" },
        { k: "গ", text: "রিয়া কোন প্রযুক্তি ব্যবহার করেছে? ব্যাখ্যা কর।", marks: 3, model: "ভার্চুয়াল রিয়েলিটি: কম্পিউটারে তৈরি ত্রিমাত্রিক পরিবেশে সে উপস্থিত থাকার অনুভূতি পেয়েছে।" },
        { k: "ঘ", text: "দুই প্রযুক্তির মধ্যে কোনটি দৈনন্দিন জীবনে বেশি উপযোগী? যুক্তি দাও।", marks: 4, model: "কৃত্রিম বুদ্ধিমত্তা বেশি উপযোগী, কারণ ফোন, অনুবাদ, স্বাস্থ্য ও যাতায়াতে প্রতিদিন ব্যবহৃত হয়।" }
      ] });
    const CB = { cq1: ["Rajshahi", "2022"], cq2: ["Dhaka", "2023"] };
    DB.cqQuestions.forEach(c => {
      if (c.boardName === undefined) { const b = CB[c.id]; c.boardName = b ? b[0] : null; c.board = b ? b[1] : null; }
      c.src = c.boardName ? "board" : "golpo";
    });
    DB.practiceAttempts = DB.practiceAttempts || [];
    DB.practiceFlags = DB.practiceFlags || [];
    DB.inlineAnswers = DB.inlineAnswers || [];
  })();

  /* ======================= learning-state helpers (App.learn) ======================= */
  const Q = id => I18N.question(DB.questions.find(q => q.id === id));
  const lessonOpen = l => !!l && l.status === "published" && !!App.cl && App.cl.chOpen(App.chapter(l.chapterId));
  const coursesForStudent = () => {
    const en = App.myEnrollments().map(e => e.courseId);
    return en.length ? en : DB.courses.filter(c => c.status === "published").map(c => c.id).slice(0, 1);
  };
  function pcourse() {
    const saved = App.store.get("practiceCourse", null);
    if (saved && DB.courses.some(c => c.id === saved)) return saved;
    return coursesForStudent()[0] || "c1";
  }
  const inCourse = (q, cid) => { const ch = App.chapter(q.chapterId); return !!ch && ch.courseId === cid; };
  const openQs = cid => DB.questions.filter(q => q.type === "MCQ" && inCourse(q, cid) && lessonOpen(App.lesson(q.lessonId)));
  /* every answer the student has given: practice runs + exams, oldest first */
  function answersOf(u) {
    u = u || uid();
    const out = [];
    (DB.inlineAnswers || []).filter(a => a.userId === u).forEach(a => {
      const q = Q(a.qid); if (q) out.push({ qid: a.qid, ok: a.choice === q.correct, at: a.at, src: "inline" });
    });
    DB.practiceAttempts.filter(a => a.userId === u).forEach(a => Object.keys(a.answers || {}).forEach(qid => {
      const q = Q(qid); if (q) out.push({ qid, ok: a.answers[qid] === q.correct, at: a.at, src: "practice" });
    }));
    DB.results.filter(r => r.studentId === u).forEach(r => Object.keys(r.answers || {}).forEach(qid => {
      const q = Q(qid), a = r.answers[qid]; if (q && a != null) out.push({ qid, ok: a === q.correct, at: r.submittedAt || "", src: "exam" });
    }));
    return out.sort((a, b) => new Date(a.at || 0) - new Date(b.at || 0));
  }
  /* questions whose latest answer was wrong, plus questions the student flagged */
  function mistakes(u, cid) {
    u = u || uid();
    const last = {};
    answersOf(u).forEach(x => { last[x.qid] = x.ok; });
    const ids = Object.keys(last).filter(k => !last[k]);
    DB.practiceFlags.filter(f => f.userId === u).forEach(f => { if (ids.indexOf(f.qid) < 0) ids.push(f.qid); });
    return ids.filter(id => { const q = Q(id); return q && (!cid || inCourse(q, cid)); });
  }
  /* accuracy per topic (lesson) */
  function topicStats(u, cid) {
    const m = {};
    answersOf(u).forEach(x => {
      const q = Q(x.qid); if (!q || !q.lessonId || (cid && !inCourse(q, cid))) return;
      const s = m[q.lessonId] = m[q.lessonId] || { lid: q.lessonId, r: 0, n: 0 };
      s.n++; if (x.ok) s.r++;
    });
    return Object.keys(m).map(k => Object.assign(m[k], { pct: Math.round(m[k].r / m[k].n * 100) }));
  }
  function weakTopics(u, cid, n) {
    return topicStats(u, cid).filter(s => s.n >= 2 && s.pct < 80 && lessonOpen(App.lesson(s.lid))).sort((a, b) => a.pct - b.pct || b.n - a.n).slice(0, n || 3);
  }
  function overall(u) {
    const a = answersOf(u), r = a.filter(x => x.ok).length;
    return { n: a.length, r, pct: a.length ? Math.round(r / a.length * 100) : null };
  }
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const x = a[i]; a[i] = a[j]; a[j] = x; } return a; };
  App.learn = { answersOf, mistakes, topicStats, weakTopics, overall, openQs, lessonOpen, pcourse };

  /* ======================= practice runner ======================= */
  const attempt = App.attempt("practiceRun"), run = attempt.run, setRun = attempt.setRun;
  /* ============================================================
   * Practice Lab (integrated) — question bank browse → read/practice
   * ============================================================ */
  const QC = id => I18N.question((DB.cqQuestions || []).find(c => c.id === id));
  const anyQ = id => Q(id) || QC(id);
  const isCq = x => !!(x && (x.parts || x.type === "CQ" || x.type === "cq"));
  const typeOf = x => isCq(x) ? "cq" : "mcq";
  const cqOpen = c => !!c && lessonOpen(App.lesson(c.lessonId));
  const mcqPool = cid => DB.questions.filter(q => q.type === "MCQ" && inCourse(q, cid) && lessonOpen(App.lesson(q.lessonId)));
  const cqPool = cid => (DB.cqQuestions || []).filter(c => inCourse(c, cid) && cqOpen(c));
  const poolAll = cid => mcqPool(cid).concat(cqPool(cid));
  const topicNames = x => { const l = App.lesson(x.lessonId); return I18N.field(l); };
  const diffBadge = q => isCq(q) ? '' : '<span class="badge ' + ({ easy: "green", medium: "amber", hard: "red" }[q.difficulty] || "gray") + '">' + t("cl.d_" + (q.difficulty || "easy")) + '</span>';
  const srcBadge = x => x.src === "board" ? '<span class="badge blue">' + t("bd." + x.boardName) + ' ' + num(x.board) + '</span>' : '<span class="badge purple">' + t("pl.srcGolpo") + '</span>';
  const boardQs = (cid, b, y) => openQs(cid).filter(q => q.src === "board" && (!b || q.boardName === b) && (!y || q.board === y));

  const readsArr = () => { DB.questionReads = DB.questionReads || []; return DB.questionReads; };
  const isRead = id => readsArr().some(x => x.userId === uid() && x.id === id);
  function attemptedSet(u) {
    u = u || uid(); const s = {};
    (DB.practiceAttempts || []).filter(a => a.userId === u).forEach(a => {
      Object.keys(a.answers || {}).forEach(k => s[k] = 1);
      Object.keys(a.scores || {}).forEach(k => s[k] = 1);
    });
    (DB.inlineAnswers || []).filter(a => a.userId === u).forEach(a => s[a.qid] = 1);
    return s;
  }
  const savedList = (u) => (DB.practiceFlags || []).filter(f => f.userId === (u || uid())).map(f => f.qid);
  const savedSet = u => { const s = {}; savedList(u).forEach(id => s[id] = 1); return s; };
  const mistakesSet = (u, cid) => { const s = {}; (App.learn ? App.learn.mistakes(u || uid(), cid) : []).forEach(id => s[id] = 1); return s; };

  /* ---------------- list filter state ---------------- */
  const plDefaults = () => ({ type: "all", source: "all", topics: [], boards: [], years: [], status: "all" });
  let pl = plDefaults();
  let plMode = "read";     // read | practice
  let plOpen = false;      // filters panel
  let plSig = "";          // route signature → resets filters on entry
  function ensureList(sig) {
    if (plSig !== sig) { plSig = sig; pl = plDefaults(); plMode = "read"; plOpen = false; }
  }

  const plRow = (icon, title, sub, action, extra) => '<button type="button" class="pl-row"' + (action ? ' onclick="' + action + '"' : '') + '>' +
    '<span class="pl-ic">' + App.art(icon) + '</span><span class="pl-row-t"><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>' +
    (extra || '') + '<span class="pl-chev" aria-hidden="true">' + ic("chevronRight") + '</span></button>';
  const plTile = (icon, title, sub, action, extra, dim) => '<button type="button" class="pl-tile' + (dim ? ' is-dim' : '') + '"' + (action ? ' onclick="' + action + '"' : '') + '>' +
    '<span class="pl-tile-top"><span class="pl-tile-ic">' + App.art(icon) + '</span>' + (extra || '') + '</span>' +
    '<span class="pl-tile-t"><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span></button>';
  const plTag = label => '<span class="tag pl-tag">' + esc(label) + '</span>';

  /* ======================= practice home ======================= */
  /* book illustration (from the practice mock) */
  const PL_BOOK = '<svg class="pl-book" viewBox="0 0 190 145" role="img" aria-label="Open book">' +
    '<path d="M14 43 60 15q9-5 19-1l34 12q10-4 19-1l43 14-12 91-49-10q-11-2-20 3l-40-9-48-13z" fill="#b9d2ff" opacity=".48"/>' +
    '<path d="M18 39q31-19 60-10 10 3 14 10v84q-13-13-30-13-23-1-50 10z" fill="#fff" stroke="#174c9e" stroke-width="5" stroke-linejoin="round"/>' +
    '<path d="M92 39q14-13 34-12 20 0 41 8l-10 85q-23-10-43-7-14 2-22 10z" fill="#fbfcff" stroke="#174c9e" stroke-width="5" stroke-linejoin="round"/>' +
    '<path d="M92 40v82M35 43q20-8 40-1M31 59q21-8 43-1M29 75q21-7 44 0M28 91q22-6 45 2M110 44q21-8 42-3M109 60q22-8 42-3M107 76q22-7 41-2M105 92q21-6 40-1" fill="none" stroke="#8db4ef" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="m10 26-10-9m25-4-4-12m19 13 2-13" stroke="#367bd8" stroke-width="6" stroke-linecap="round" fill="none"/></svg>';
  const studyCard = (tone, icon, title, sub, route) => '<button type="button" class="pl-study ' + tone + '" onclick="App.go(\'' + route + '\')">' +
    '<span class="pl-study-ic">' + icon + '</span>' +
    '<span class="pl-study-t"><b>' + title + '</b><span>' + sub + '</span></span>' +
    '<span class="pl-study-ar" aria-hidden="true">' + ic("chevronRight") + '</span></button>';

  V.practice = function (p) {
    if ((p || [])[0] === "progress") return progressView();
    const r = run(), resume = r && !r.done ? '<button type="button" class="pl-resume" onclick="App.go(\'practice-run\')">' + ic("play") +
      '<span><b>' + t("pl.continueH") + '</b><small>' + fill(t("pl.continueSub"), { i: num(r.i + 1), n: num(r.qids.length) }) + '</small></span>' + ic("arrowRight") + '</button>' : '';
    return '<div class="pl-page">' +
      '<section class="pl-hero"><div class="pl-hero-copy"><h1>' + t("pl.title") + '</h1><p>' + t("pl.sub") + '</p></div></section>' +
      resume +
      '<h2 class="pl-section-title">' + t("pl.studyH") + '</h2>' +
      '<div class="pl-study-list">' +
        studyCard("blue", App.art("questionBank"), t("pl.bankT"), t("pl.bankS"), "qbank") +
        studyCard("purple", App.art("weeklyExam"), t("pl.boardT"), t("pl.boardS"), "qbank/boards") +
        studyCard("green", App.art("notesPractice"), t("pl.revisionT"), t("pl.revisionS"), "qbank/revision") +
      '</div>' +
      '<aside class="pl-notice"><span><b>' + t("pl.note") + '</b> ' + t("pl.rankNote") + '</span></aside>' +
      '</div>';
  };

  /* ======================= question bank … browse ======================= */
  V.qbank = function (p) {
    p = p || [];
    if (!p.length) return bankBrowse();
    if (p[0] === "boards") return boardBrowse();
    if (p[0] === "revision") return revisionBrowse();
    if (p[0] === "syllabus") return questionList(p, { base: {}, back: "qbank", title: t("pl.fullSyllabus"), sub: t("pl.fullSyllabusS") });
    if (p[0] === "chapter") { const ch = App.chapter(p[1]); return questionList(p, { base: { chapter: p[1] }, back: "qbank", title: ch ? I18N.field(ch) : t("pl.bankT"), sub: ch ? fill(t("pl.chapterLabel"), { n: ch.n }) : "" }); }
    if (p[0] === "board") return questionList(p, { base: { board: p[1] }, back: "qbank/boards", title: (t("bd." + p[1]) || p[1]), sub: t("pl.boardT") });
    if (p[0] === "status") { const map = { mistakes: "pl.mistakes", bookmarked: "pl.bookmarks", unattempted: "pl.unattempted" }; return questionList(p, { base: { status: p[1] }, back: "qbank/revision", title: t(map[p[1]] || "pl.bankT"), sub: t("pl.revisionS") }); }
    return bankBrowse();
  };
  /* legacy #/cq → a CQ-only full-syllabus list */
  V.cq = function () { return questionList(["cq"], { base: {}, back: "practice", title: t("pl.cqBank"), sub: "", type: "cq" }); };

  function bankBrowse() {
    const cid = pcourse(), all = poolAll(cid);
    const chs = App.chaptersOf(cid).slice().sort((a, b) => a.n - b.n);
    const full = plRow("practiceBook", t("pl.fullSyllabus"), fill(t("pl.nQ"), { n: all.length }), "App.go('qbank/syllabus')");
    const tiles = chs.map(ch => {
      const n = all.filter(x => x.chapterId === ch.id).length, open = App.cl && App.cl.chOpen(ch);
      const action = open && n ? "App.go('qbank/chapter/" + ch.id + "')" : "App.toast(window.t('" + (open ? "pr.noQs" : "c.comingSoon") + "'))";
      return plTile(open ? "practiceChapter" : "lockedContent", esc(I18N.field(ch)),
        fill(t("pl.chapterLabel"), { n: ch.n }) + " · " + num(ch.lessons) + " " + t("s.lessons"),
        action, '<span class="badge ' + (open && n ? "blue" : "gray") + '">' + fill(t("pl.nQ"), { n }) + '</span>', !(open && n));
    }).join("");
    return '<div class="pl-center-head">' + App.pageHead(t("pl.bankT"), t("pl.bankHeadSub")) + '</div>' +
      '<div class="stack">' + full + (tiles ? '<div class="pl-grid">' + tiles + '</div>' : '') + '</div>';
  }

  function boardBrowse() {
    const cid = pcourse(), bq = poolAll(cid).filter(x => x.src === "board");
    const boards = [...new Set(bq.map(x => x.boardName).filter(Boolean))].sort();
    const tiles = boards.map(b => plTile("practiceBoard", t("bd." + b), "",
      "App.go('qbank/board/" + encodeURIComponent(b) + "')",
      '<span class="badge blue">' + fill(t("pl.nQ"), { n: bq.filter(x => x.boardName === b).length }) + '</span>')).join("");
    return '<div class="pl-center-head">' + App.pageHead(t("pl.boardT"), t("pl.boardHeadSub")) + '</div>' +
      (tiles ? '<div class="pl-grid">' + tiles + '</div>' : App.empty(t("pr.noQs")));
  }

  function revisionBrowse() {
    const u = uid(), cid = pcourse(), att = attemptedSet(u), sav = savedList(u), mis = App.learn ? App.learn.mistakes(u, cid) : [];
    const un = poolAll(cid).filter(x => !att[x.id]).length;
    return '<div class="pl-center-head">' + App.pageHead(t("pl.revisionT"), t("pl.revisionHeadSub")) + '</div>' +
      '<div class="pl-grid">' +
      plTile("notesPractice", t("pl.mistakes"), t("pl.mistakesS"), "App.go('qbank/status/mistakes')", '<span class="badge red">' + num(mis.length) + '</span>') +
      plTile("practiceArchive", t("pl.bookmarks"), t("pl.bookmarksS"), "App.go('qbank/status/bookmarked')", '<span class="badge amber">' + num(sav.length) + '</span>') +
      plTile("questionBank", t("pl.unattempted"), t("pl.unattemptedS"), "App.go('qbank/status/unattempted')", '<span class="badge gray">' + num(un) + '</span>') +
      '</div>';
  }

  /* ======================= question list ======================= */
  function questionList(p, ctx) {
    const sig = (p || []).join("/");
    ensureList(sig);
    if (ctx.type) pl.type = ctx.type;
    const cid = pcourse(), u = uid();
    const attSet = attemptedSet(u), savSet = savedSet(u), misSet = mistakesSet(u, cid);
    const full = poolAll(cid);
    const inScope = x => (!ctx.base.chapter || x.chapterId === ctx.base.chapter) && (!ctx.base.board || x.boardName === ctx.base.board);
    function passes(x) {
      if (pl.type !== "all" && typeOf(x) !== pl.type) return false;
      if (pl.source !== "all" && x.src !== pl.source) return false;
      if (!inScope(x)) return false;
      if (pl.topics.length && pl.topics.indexOf(topicNames(x)) < 0) return false;
      if (pl.boards.length && pl.boards.indexOf(x.boardName) < 0) return false;
      if (pl.years.length && pl.years.indexOf(String(x.board)) < 0) return false;
      const st = ctx.base.status || pl.status;
      if (st === "unattempted" && attSet[x.id]) return false;
      if (st === "mistakes" && !misSet[x.id]) return false;
      if (st === "bookmarked" && !savSet[x.id]) return false;
      return true;
    }
    const list = full.filter(passes);
    const topics = [...new Set(full.filter(inScope).map(topicNames).filter(Boolean))].sort();
    const boards = [...new Set(full.filter(inScope).map(x => x.boardName).filter(Boolean))].sort();
    const years = [...new Set(full.filter(inScope).map(x => x.board).filter(Boolean))].sort().reverse();

    const seg = (items, cur, fn) => '<div class="pl-seg" role="group">' + items.map(x =>
      '<button type="button" class="' + (cur === x[0] ? "on" : "") + '" aria-pressed="' + (cur === x[0]) + '" onclick="' + fn + '(\'' + x[0] + '\')">' + x[1] + '</button>').join("") + '</div>';
    const tags = [];
    if (ctx.base.chapter) tags.push(I18N.field(App.chapter(ctx.base.chapter)));
    if (ctx.base.board) tags.push(t("bd." + ctx.base.board));
    if (ctx.base.status) tags.push(t(ctx.base.status === "bookmarked" ? "pl.bookmarks" : "pl." + ctx.base.status));
    pl.topics.forEach(x => tags.push(x));
    pl.boards.forEach(x => tags.push(t("bd." + x)));
    pl.years.forEach(x => tags.push(num(x)));
    if (pl.source !== "all") tags.push(t(pl.source === "board" ? "pl.srcBoard" : "pl.srcGolpo"));

    const tools = '<div class="card p pl-tools">' +
      '<div class="between wrap" style="gap:10px"><div class="pl-segs">' +
        seg([["read", t("pl.modeRead")], ["practice", t("pl.modePractice")]], plMode, "App.pl.mode") +
        seg([["all", t("pl.all")], ["mcq", t("pl.plMcq")], ["cq", t("pl.plCq")]], pl.type, "App.pl.type") + '</div>' +
        '<button class="btn btn-outline btn-sm" aria-expanded="' + plOpen + '" onclick="App.pl.toggleFilter()">' + ic("filter") + t("pl.filters") + (tags.length ? " (" + num(tags.length) + ")" : "") + '</button></div>' +
      (tags.length ? '<div class="pl-tags">' + tags.map(plTag).join("") + '<button class="btn btn-ghost btn-sm" onclick="App.pl.clear()">' + ic("close") + t("pl.clear") + '</button></div>' : '') +
      (plOpen ? filterPanel(topics, boards, years) : '') + '</div>';

    const count = '<div class="section-head" style="margin-bottom:8px"><h2>' + fill(t("pl.nQ"), { n: list.length }) + '</h2>' +
      '<span class="small muted">' + (plMode === "read" ? fill(t("pl.readList"), { n: list.filter(x => isRead(x.id)).length }) : fill(t("pl.attemptedList"), { n: list.filter(x => attSet[x.id]).length })) + '</span></div>';
    const answered = list.filter(x => inlineAnswer(x.id)).length;
    const hint = plMode === "practice" && list.length ? '<div class="pl-practice-note"><p class="small muted pl-hint">' + ic("info") + ' ' + t("pl.tapHint") + '</p>' +
      (answered ? '<button class="btn btn-outline btn-sm" onclick="App.pl.reset(\'' + list.map(x => x.id).join(",") + '\')">' + ic("refresh") + t("pl.reset") + '</button>' : '') + '</div>' : '';
    const cards = list.length ? list.map(questionCard).join("") : App.empty(t("pl.noMatch"), '<button class="btn btn-outline mt" onclick="App.pl.clear()">' + t("pl.clear") + '</button>');

    return backBtn(ctx.back, t("p.backPractice")) + App.pageHead(esc(ctx.title), ctx.sub) + tools + count + hint +
      '<div class="stack">' + cards + '</div>';
  }

  function filterPanel(topics, boards, years) {
    const chips = (key, values, label) => values.length ? '<div class="field"><label class="label">' + label + '</label><div class="row wrap" style="gap:6px">' +
      values.map(v => '<button type="button" class="chip' + (pl[key].indexOf(v) > -1 ? " on" : "") + '" aria-pressed="' + (pl[key].indexOf(v) > -1) + '" onclick="App.pl.toggle(\'' + key + '\',this.dataset.v)" data-v="' + esc(v) + '">' + esc(pl[key] === undefined ? v : v) + '</button>').join("") + '</div></div>' : "";
    return '<div class="pl-filters">' +
      '<div class="field"><label class="label">' + t("pl.source") + '</label><div class="row wrap" style="gap:6px">' +
        [["all", t("pl.srcAll")], ["board", t("pl.srcBoard")], ["golpo", t("pl.srcGolpo")]].map(x =>
          '<button type="button" class="chip' + (pl.source === x[0] ? " on" : "") + '" aria-pressed="' + (pl.source === x[0]) + '" onclick="App.pl.set(\'source\',\'' + x[0] + '\')">' + x[1] + '</button>').join("") + '</div></div>' +
      chips("topics", topics, t("pl.topics")) +
      chips("years", years, t("pl.years")) +
      '<div class="field"><label class="label">' + t("pl.boards") + '</label><div class="row wrap" style="gap:6px">' +
        boards.map(b => '<button type="button" class="chip' + (pl.boards.indexOf(b) > -1 ? " on" : "") + '" aria-pressed="' + (pl.boards.indexOf(b) > -1) + '" onclick="App.pl.toggle(\'boards\',\'' + b + '\')">' + t("bd." + b) + '</button>').join("") + '</div></div>' +
      '<div class="field"><label class="label">' + t("pl.status") + '</label><div class="row wrap" style="gap:6px">' +
        [["all", t("pl.stAll")], ["unattempted", t("pl.stUnattempted")], ["mistakes", t("pl.stMistakes")], ["bookmarked", t("pl.stBookmarked")]].map(x =>
          '<button type="button" class="chip' + (pl.status === x[0] ? " on" : "") + '" aria-pressed="' + (pl.status === x[0]) + '" onclick="App.pl.set(\'status\',\'' + x[0] + '\')">' + x[1] + '</button>').join("") + '</div></div>' +
      '<button class="btn btn-soft btn-sm" onclick="App.pl.toggleFilter()">' + t("pl.applyFilters") + '</button></div>';
  }

  const inlineAnswer = id => (DB.inlineAnswers || []).find(a => a.userId === uid() && a.qid === id) || null;
  function questionCard(record) {
    const x = I18N.question(record);
    const cq = isCq(x), read = plMode === "read";
    const saved = savedSet()[x.id], readIt = isRead(x.id), ls = App.lesson(x.lessonId);
    return '<article class="card p pl-card">' +
      '<div class="between" style="gap:8px"><span class="badge ' + (cq ? "blue" : "purple") + '">' + t(cq ? "pl.plCq" : "pl.plMcq") + '</span>' +
        '<button class="btn-icon' + (saved ? " on" : "") + '" aria-label="' + t("pl.saveAria") + '" aria-pressed="' + saved + '" onclick="App.pr.flag(\'' + x.id + '\')">' + ic("bookmark") + '</button></div>' +
      '<p class="pl-meta">' + esc(topicNames(x)) + ' · ' + (x.src === "board" ? fill(t("pl.boardFrom"), { board: t("bd." + x.boardName) + " " + num(x.board) }) : t("pl.srcGolpo")) + '</p>' +
      '<h3 class="pl-q">' + esc(cq ? x.stem : x.text) + '</h3>' +
      (cq ? cqRead(x, read) : read ? mcqRead(x, true) : mcqPractice(x)) +
      '<div class="row wrap mt-s" style="gap:8px">' +
        (read
          ? '<button class="btn ' + (readIt ? "btn-soft" : "btn-outline") + ' btn-sm" aria-pressed="' + readIt + '" onclick="App.pl.markRead(\'' + x.id + '\')">' + ic(readIt ? "check" : "eye") + t(readIt ? "pl.readDone" : "pl.markRead") + '</button>'
          : cq ? '<button class="btn btn-primary btn-sm" onclick="App.pr.start(\'ids\',\'' + x.id + '\')">' + ic("play") + t("pl.practiceThis") + '</button>' : '') +
        (ls ? '<button class="btn btn-ghost btn-sm" onclick="App.go(\'lesson/' + ls.id + '\')">' + ic("book") + t("xm.lesson") + '</button>' : '') +
      '</div></article>';
  }
  function mcqRead(x, read) {
    return '<div class="pl-opts">' + x.options.map((o, j) => '<div class="pl-opt' + (read && j === x.correct ? " correct" : "") + '">' +
      '<span class="key">' + "ABCD"[j] + '</span><span class="grow">' + esc(o) + '</span>' + (read && j === x.correct ? ic("check") : '') + '</div>').join("") + '</div>' +
      (read ? '<div class="notice ok small mt-s"><b>' + t("pl.explanation") + '</b> ' + esc(x.explanation || "") + '</div>' : '');
  }
  function mcqPractice(x) {
    const a = inlineAnswer(x.id), done = !!a, right = done && a.choice === x.correct;
    return '<div class="pl-opts pl-opts-pick">' + x.options.map((o, j) => {
      const picked = done && a.choice === j, ok = done && j === x.correct, bad = done && picked && !right;
      return '<button type="button" class="pl-opt pl-pick' + (ok ? " correct" : "") + (bad ? " wrong" : "") + (done ? " done" : "") + '"' +
        (done ? ' aria-pressed="' + picked + '" disabled' : ' onclick="App.pl.answer(\'' + x.id + '\',' + j + ')"') + '>' +
        '<span class="key">' + "ABCD"[j] + '</span><span class="grow">' + esc(o) + '</span>' +
        (ok ? ic("check") : bad ? ic("close") : '') + '</button>';
    }).join("") + '</div>' +
      (done ? '<div class="notice ' + (right ? "ok" : "err") + ' small mt-s" role="status"><b>' + t(right ? "pl.correct" : "pl.incorrect") + '</b> ' +
        (x.explanation ? esc(x.explanation) : '') + '</div>' : '');
  }
  function cqRead(x, read) {
    return '<div class="stack mt-s">' + x.parts.map(pt => '<div class="cq-part"><b>' + esc(pt.k) + '</b><div class="grow">' + esc(pt.text) +
      '<div class="tiny muted">' + num(pt.marks) + ' ' + t("p.marks") + '</div>' +
      (read ? '<div class="notice ok small mt-s">' + esc(pt.model) + '</div>' : '') + '</div></div>').join("") + '</div>';
  }

  /* ======================= runner (MCQ + CQ) ======================= */
  function runTitle(r) {
    const [, arg, year] = (r.key || "").split(":");
    if (r.kind === "topic" && arg) return t("pr.topicT").replace("{topic}", I18N.field(App.lesson(arg)));
    if (r.kind === "board") return fill(t("pr.boardT"), {
      board: arg ? t("bd." + arg) : t("pb.allBoards"), year: year ? num(year) : t("pb.allYears")
    });
    const key = { quick: "pr.quickT", mistakes: "pr.mistakesT", qbank: "pr.qbT", set: "pl.setT" }[r.kind];
    return key ? t(key) : r.title;
  }
  function start(qids, title, kind, key) {
    qids = qids.filter(anyQ).slice(0, MAX_SET);
    if (!qids.length) { App.toast(t("pr.noQs")); return; }
    setRun({ title, kind, key: key || kind, qids, i: 0, ans: {}, notes: {}, scores: {}, reveal: {}, at: nowIso(), done: false });
    App.go("practice-run");
  }

  V["practice-run"] = function () {
    const r = run();
    const back = backBtn("practice", t("p.backPractice"));
    if (!r) return back + App.empty(t("pr.noRun"), '<button class="btn btn-primary" onclick="App.go(\'practice\')">' + t("s.practice") + '</button>');
    if (r.done) return back + summary(r);
    const id = r.qids[r.i], mcq = Q(id), cq = mcq ? null : QC(id);
    if (!mcq && !cq) { r.i = Math.min(r.i + 1, r.qids.length - 1); setRun(r); return back; }
    const last = r.i === r.qids.length - 1, flagged = savedSet()[id];
    return back + App.pageHead(esc(runTitle(r)), t("pr.notCount")) +
      '<div class="between mb-s"><b>' + t("ex.question") + ' ' + num(r.i + 1) + ' / ' + num(r.qids.length) + '</b>' +
        '<button class="btn-icon' + (flagged ? " on" : "") + '" aria-pressed="' + flagged + '" aria-label="' + t("pl.saveAria") + '" onclick="App.pr.flag(\'' + id + '\')">' + ic("bookmark") + '</button></div>' +
      '<div class="progress mb"><i style="width:' + Math.round(r.i / r.qids.length * 100) + '%"></i></div>' +
      (mcq ? mcqCard(r, mcq, last) : cqCard(r, cq, last)) +
      '<div class="row wrap mt" style="gap:8px"><button class="btn btn-ghost btn-sm" onclick="App.pr.skip()">' + t("pl.skip") + '</button>' +
        '<button class="btn btn-ghost btn-sm ml-auto" onclick="App.pr.quit()">' + t("pr.quit") + '</button></div>';
  };

  function mcqCard(r, q, last) {
    const a = r.ans[q.id], done = a != null, ls = App.lesson(q.lessonId);
    return '<div class="card p pad-l">' +
      '<div class="between wrap" style="gap:8px"><span class="small muted">' + esc(I18N.field(ls)) + '</span><span class="row" style="gap:6px">' + diffBadge(q) + srcBadge(q) + '</span></div>' +
      '<h2 class="mt-s">' + esc(q.text) + '</h2>' +
      '<div class="stack mt" role="group">' + q.options.map((o, j) => '<div class="opt' + (done ? " disabled" + (j === q.correct ? " right" : j === a ? " wrong" : "") : "") + '" role="button" tabindex="' + (done ? -1 : 0) + '"' +
        (done ? ' aria-disabled="true"' : ' onclick="App.pr.pick(' + j + ')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();App.pr.pick(' + j + ')}"') + '>' +
        '<span class="key">' + "ABCD"[j] + '</span>' + esc(o) + '</div>').join("") + '</div>' +
      (done ? '<div class="notice mt ' + (a === q.correct ? "ok" : "err") + '" role="status"><b>' + t(a === q.correct ? "pl.correct" : "pl.incorrect") + '</b> ' + esc(q.explanation) + '</div>' : '') +
      '<button class="btn btn-primary ml-auto mt" onclick="App.pr.next()">' + t(last ? "pr.finish" : "a.next") + ' ' + ic("arrowRight") + '</button></div>';
  }
  function cqCard(r, c, last) {
    const revealed = !!r.reveal[c.id], notes = r.notes[c.id] || {}, scores = r.scores[c.id] || {};
    const part = (pt, i) => '<div class="part"><strong>' + esc(pt.text) + ' · ' + num(pt.marks) + ' ' + t("p.marks") + '</strong>' +
      '<textarea class="textarea" rows="3" placeholder="' + esc(t("pl.writeAnswer")) + '" oninput="App.pr.note(' + i + ',this.value)">' + esc(notes[i] || "") + '</textarea>' +
      (revealed ? '<div class="notice ok small mt-s"><b>' + t("pl.model") + '</b> ' + esc(pt.model) + '</div>' +
        '<label class="pl-score">' + t("pl.selfScore") + ' <select class="select" onchange="App.pr.score(' + i + ',this.value)">' +
        Array.from({ length: pt.marks + 1 }, (_, n) => '<option' + (scores[i] === n ? " selected" : "") + '>' + n + '</option>').join("") + '</select></label>' : '') + '</div>';
    return '<div class="card p pad-l"><div class="between"><span class="badge blue">' + t("pl.plCq") + ' · ' + num(c.marks) + ' ' + t("p.marks") + '</span><span class="tiny muted">' + esc(I18N.field(App.chapter(c.chapterId))) + '</span></div>' +
      '<p class="mt" style="color:var(--ink-2);font-size:14.5px">' + esc(c.stem) + '</p>' +
      '<div class="stack mt">' + c.parts.map(part).join("") + '</div>' +
      (revealed
        ? '<button class="btn btn-primary ml-auto mt" onclick="App.pr.next()">' + t(last ? "pr.finish" : "a.next") + ' ' + ic("arrowRight") + '</button>'
        : '<button class="btn btn-primary ml-auto mt" onclick="App.pr.reveal()">' + t("pl.reveal") + '</button>') + '</div>';
  }

  function summary(r) {
    const qs = r.qids.map(anyQ).filter(Boolean);
    const mcq = qs.filter(q => !isCq(q));
    const right = mcq.filter(q => r.ans[q.id] === q.correct).length;
    const wrong = mcq.filter(q => r.ans[q.id] != null && r.ans[q.id] !== q.correct);
    const pct = mcq.length ? Math.round(right / mcq.length * 100) : 0;
    return App.pageHead(t("pr.doneT"), esc(runTitle(r))) +
      '<div class="card p pad-l"><div class="between wrap" style="gap:14px"><div><div class="small muted">' + t("p.score") + '</div>' +
        '<div style="font-size:38px;font-weight:800;line-height:1;color:var(--b2)">' + num(right) + '<span class="muted" style="font-size:20px"> / ' + num(mcq.length) + '</span></div>' +
        '<div class="small muted mt-s">' + fill(t("pr.pct"), { n: pct }) + ' · ' + fill(t("pr.xp"), { n: right * ((DB.settings.xp || {}).mcq || 0) }) + '</div></div>' +
        '<span class="badge gray">' + t("xm.notCounted") + '</span></div>' +
      '<div class="row wrap mt" style="gap:8px"><button class="btn btn-primary" onclick="App.pr.again()">' + ic("refresh") + t("cl.tryAgain") + '</button>' +
        (wrong.length ? '<button class="btn btn-outline" onclick="App.pr.mistakes()">' + t("pr.reviseMistakes") + '</button>' : '') +
        '<button class="btn btn-ghost" onclick="App.pr.close()">' + t("p.backPractice") + '</button></div></div>' +
      (wrong.length ? '<div class="section-head"><h2>' + t("pr.toReview") + '</h2></div><div class="stack">' + wrong.map(q => {
        const ls = App.lesson(q.lessonId), a = r.ans[q.id];
        return '<div class="card p"><p style="font-weight:700">' + esc(q.text) + '</p><div class="small mt-s"><span class="badge red">' + t("p.wrong") + '</span> ' +
          esc(a != null ? q.options[a] : "—") + ' · <b>' + t("pr.answer") + ':</b> ' + esc(q.options[q.correct]) + '</div><div class="notice small mt-s">' + esc(q.explanation) +
          (ls ? ' <a style="color:var(--b2);font-weight:700;cursor:pointer" onclick="App.go(\'lesson/' + ls.id + '\')">' + t("xm.lesson") + ': ' + esc(I18N.field(ls)) + ' →</a>' : '') + '</div></div>';
      }).join("") + '</div>' : '<div class="notice ok mt">' + ic("checkCircle") + ' ' + t("xm.allRight") + '</div>');
  }

  App.pr = {
    start(kind, arg) {
      const cid = pcourse(), u = uid();
      if (kind === "quick") return start(shuffle(openQs(cid)).slice(0, 10).map(q => q.id), t("pr.quickT"), "quick");
      if (kind === "topic") { const l = App.lesson(arg); return start(openQs(cid).filter(q => q.lessonId === arg).map(q => q.id), fill(t("pr.topicT"), { topic: I18N.field(l) }), "topic", "topic:" + arg); }
      if (kind === "mistakes") return start(mistakes(u, cid), t("pr.mistakesT"), "mistakes");
      if (kind === "board") { const b = (document.getElementById("pb-board") || {}).value || "", y = (document.getElementById("pb-year") || {}).value || ""; return start(boardQs(cid, b, y).map(q => q.id), fill(t("pr.boardT"), { board: b ? t("bd." + b) : t("pb.allBoards"), year: y ? num(y) : t("pb.allYears") }), "board", "board:" + b + ":" + y); }
      if (kind === "ids") return start(String(arg || "").split(",").filter(Boolean), t("pr.qbT"), "qbank");
      if (kind === "set") return start(String(arg || "").split(",").filter(Boolean), t("pl.setT"), "set");
    },
    pick(j) { const r = run(); if (!r || r.done) return; const qid = r.qids[r.i]; if (r.ans[qid] != null) return; r.ans[qid] = j; setRun(r); App.render(); },
    note(i, v) { const r = run(); if (!r) return; const id = r.qids[r.i]; r.notes[id] = r.notes[id] || {}; r.notes[id][i] = v; setRun(r); },
    score(i, v) { const r = run(); if (!r) return; const id = r.qids[r.i]; r.scores[id] = r.scores[id] || {}; r.scores[id][i] = +v; setRun(r); },
    reveal() { const r = run(); if (!r) return; r.reveal[r.qids[r.i]] = true; setRun(r); App.render(); },
    next() {
      const r = run(); if (!r) return;
      const id = r.qids[r.i], mcq = Q(id), cq = mcq ? null : QC(id);
      if (mcq && r.ans[id] == null) { App.toast(t("pr.pickFirst")); return; }
      if (cq && !r.reveal[id]) { App.toast(t("pl.revealFirst")); return; }
      if (cq) r.ans[id] = "seen";
      if (r.i < r.qids.length - 1) { r.i++; setRun(r); App.render(); return; }
      this.finish();
    },
    skip() { const r = run(); if (!r) return; if (r.i < r.qids.length - 1) { r.i++; setRun(r); App.render(); } else this.finish(); },
    finish() {
      const r = run(); if (!r || r.done) return;
      const u = me();
      const mcqRight = r.qids.filter(id => Q(id) && r.ans[id] === Q(id).correct).length;
      DB.practiceAttempts.unshift({ id: "pa" + Date.now(), userId: uid(), kind: r.kind, key: r.key, title: r.title, qids: r.qids, answers: r.ans, notes: r.notes, scores: r.scores, right: mcqRight, total: r.qids.length, at: nowIso() });
      if (u) u.xp = (u.xp || 0) + mcqRight * ((DB.settings.xp || {}).mcq || 0);
      DB.practiceFlags = DB.practiceFlags.filter(f => !(f.userId === uid() && r.ans[f.qid] != null && Q(f.qid) && r.ans[f.qid] === Q(f.qid).correct));
      r.done = true; setRun(r); App.dbSave(); App.render();
    },
    flag(qid) {
      const i = DB.practiceFlags.findIndex(f => f.userId === uid() && f.qid === qid);
      if (i > -1) DB.practiceFlags.splice(i, 1); else DB.practiceFlags.push({ userId: uid(), qid, at: nowIso() });
      App.dbSave(); App.toast(t(i > -1 ? "pl.unsaved" : "pl.savedToast")); App.render();
    },
    again() { const r = run(); if (!r) return; start(shuffle(r.qids), r.title, r.kind, r.key); },
    mistakes() { const r = run(); if (!r) return; start(r.qids.filter(id => Q(id) && r.ans[id] !== Q(id).correct), t("pr.mistakesT"), "mistakes"); },
    retry(id) { const a = DB.practiceAttempts.find(x => x.id === id); if (a) start(shuffle(a.qids), a.title, a.kind, a.key); },
    quit() { App.confirm(t("pr.quitQ"), () => { setRun(null); App.go("practice"); }, { title: t("pr.quit"), yes: t("pr.quit") }); },
    close() { setRun(null); App.go("practice"); }
  };

  /* ======================= progress ======================= */
  function progressView() {
    const u = uid(), cid = pcourse();
    const ov = App.learn ? App.learn.overall(u) : { pct: null, n: 0, r: 0 };
    const att = attemptedSet(u);
    const byType = ["mcq", "cq"].map(tp => {
      const set = DB.questions.concat(DB.cqQuestions || []).filter(x => inCourse(x, cid) && typeOf(x) === tp);
      const n = set.filter(x => att[x.id]).length;
      return '<div class="card p"><h3>' + t(tp === "mcq" ? "pl.plMcq" : "pl.plCq") + '</h3>' +
        '<p class="small">' + fill(t("pl.answeredOf"), { a: n, t: set.length }) + '</p>' +
        '<div class="progress mt-s"><i style="width:' + (set.length ? Math.round(n / set.length * 100) : 0) + '%"></i></div></div>';
    }).join("");
    const chs = App.chaptersOf(cid).slice().sort((a, b) => a.n - b.n);
    const cov = chs.map(ch => { const set = poolAll(cid).filter(x => x.chapterId === ch.id); const n = set.filter(x => att[x.id]).length;
      return '<div class="card p"><div class="between"><strong>' + esc(I18N.field(ch)) + '</strong><span class="small muted">' + fill(t("pl.answeredOf"), { a: n, t: set.length }) + '</span></div>' +
        '<div class="progress mt-s"><i style="width:' + (set.length ? Math.round(n / set.length * 100) : 0) + '%"></i></div></div>'; }).join("");
    const hist = (DB.practiceAttempts || []).filter(a => a.userId === u).slice(0, 8);
    const history = hist.length ? '<div class="list">' + hist.map(a =>
      '<div class="li"><span class="tile sm">' + ic("checkCircle") + '</span><div class="grow"><div class="li-t">' + esc(runTitle(a)) + '</div>' +
      '<div class="li-s">' + App.forumAgo(a.at) + ' · ' + fill(t("pl.rightOf"), { r: a.right, n: a.total }) + '</div></div></div>').join("") + '</div>'
      : '<p class="small muted">' + t("pl.noHistory") + '</p>';
    return backBtn("practice", t("p.backPractice")) + App.pageHead(t("pl.progressT"), t("pl.progressSub")) +
      '<div class="stat-grid">' + App.stat(t("pl.attempted"), num(Object.keys(att).length), t("pl.allTime")) +
        App.stat(t("p.accuracy"), ov.pct == null ? "—" : num(ov.pct) + "%", fill(t("pr.rightOf"), { r: ov.r, n: ov.n }), ov.pct != null && ov.pct >= 70 ? "up" : "") + '</div>' +
      '<div class="section-head"><h2>' + t("pl.byType") + '</h2></div><div class="grid grid-2">' + byType + '</div>' +
      '<div class="section-head"><h2>' + t("pl.chapterCoverage") + '</h2></div><div class="grid grid-2">' + cov + '</div>' +
      '<div class="section-head"><h2>' + t("pl.history") + '</h2></div>' + history;
  }

  App.pl = {
    mode(v) { plMode = v === "practice" ? "practice" : "read"; App.render(); },
    type(v) { pl.type = ["mcq", "cq"].indexOf(v) > -1 ? v : "all"; App.render(); },
    set(key, v) { pl[key] = v; App.render(); },
    toggle(key, v) { const a = pl[key], i = a.indexOf(v); if (i > -1) a.splice(i, 1); else a.push(v); App.render(); },
    toggleFilter() { plOpen = !plOpen; App.render(); },
    clear() { pl = plDefaults(); plOpen = false; App.render(); },
    reset(csv) {
      const ids = String(csv).split(","), mine = (DB.inlineAnswers || []).filter(a => a.userId === uid() && ids.indexOf(a.qid) > -1);
      if (!mine.length) return;
      App.confirm(fill(t("pl.resetQ"), { n: mine.length }), () => {
        DB.inlineAnswers = DB.inlineAnswers.filter(a => !(a.userId === uid() && ids.indexOf(a.qid) > -1));
        App.dbSave(); App.toast(t("pl.resetDone")); App.render();
      }, { title: t("pl.reset"), yes: t("pl.reset"), danger: true });
    },
    answer(qid, choice) {
      const q = Q(qid);
      if (!q || inlineAnswer(qid)) return;
      DB.inlineAnswers.push({ userId: uid(), qid, choice: +choice, at: nowIso() });
      const u = me();
      if (u && +choice === q.correct) u.xp = (u.xp || 0) + ((DB.settings.xp || {}).mcq || 0);
      App.dbSave(); App.render();
    },
    markRead(id) {
      const a = readsArr(), i = a.findIndex(x => x.userId === uid() && x.id === id);
      if (i > -1) a.splice(i, 1); else a.push({ userId: uid(), id, at: nowIso() });
      App.dbSave(); App.render();
    }
  };
})();
