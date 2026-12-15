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
  const preference = key => App.store.get(App.personalKey(key), null);
  const remember = (key, id) => App.store.set(App.personalKey(key), id);
  App.study = {
    enrollments() {
      const last = preference("lastStudied");
      const unique = new Map(App.myEnrollments().filter(e => App.course(e.courseId)).map(e => [e.courseId, e]));
      return [...unique.values()].sort((a, b) => Number(b.courseId === last) - Number(a.courseId === last));
    },
    studied(id) {
      if (preference("lastStudied") !== id) remember("lastStudied", id);
    },
    current() {
      if (!uid()) return null;
      const list = this.enrollments(), saved = preference("studyCourse");
      return list.some(e => e.courseId === saved) ? saved : list[0]?.courseId;
    },
    select(id) {
      if (!this.enrollments().some(e => e.courseId === id)) return false;
      remember("studyCourse", id);
      return true;
    },
    choose(id) {
      if (!this.select(id)) return;
      App.closeSheet(true);
      App.render();
      document.querySelector(".study-picker")?.focus({ preventScroll: true });
    },
    picker(button) {
      if (button.nextElementSibling) return this.dismiss();
      const list = this.enrollments(), id = this.current(), mobile = matchMedia("(max-width:639px)").matches;
      const options = list.map(e => {
        const c = App.course(e.courseId), stats = App.cl.stats(c.id), title = I18N.field(c);
        const progress = stats.n.done || stats.n.watching || DB.lessonProgress.some(p => p.userId === uid() && p.lessonId === stats.cur && p.pos > 0)
          ? fill(t("study.progress"), { n: stats.pct }) : t("rs.NOT_STARTED");
        return `<button type="button" class="course-choice" value="${esc(c.id)}" data-search="${esc([title,c.title,c.code].join(" "))}"
          aria-pressed="${id === c.id}" onclick="App.study.choose(this.value)">
          ${App.courseBanner(c, e.batchId)}<span><b>${esc(title)}</b><small>${progress}</small></span>${id === c.id ? ic("check") : ""}</button>`;
      }).join("");
      const search = list.length < 5 ? "" : `<label class="study-search">${ic("search")}<input type="search" aria-label="${t("p.searchCourse")}"
        placeholder="${t("p.searchCourse")}" oninput="App.study.filter(this)"></label>`;
      const panel = `<div class="course-choices" role="group" aria-label="${t("study.switch")}" onkeydown="App.study.keys(event)">
        <div class="between"><h2>${t("study.switch")}</h2><button class="btn-icon" aria-label="${t("a.close")}" onclick="App.study.dismiss(true)">${ic("close")}</button></div>
        ${search}<div class="course-options">${options}<p class="muted" role="status" hidden>${t("p.noCoursesFound")}</p></div></div>`;
      if (mobile) return App.openSheet(panel, t("study.switch"));
      button.insertAdjacentHTML("afterend", panel);
      button.setAttribute("aria-expanded", "true");
      document.addEventListener("pointerdown", dismissOutside);
      document.addEventListener("focusin", dismissOutside);
      const menu = button.nextElementSibling;
      (menu.querySelector("input") || menu.querySelector('[aria-pressed=true]')).focus();
    },
    filter(input) {
      const menu = input.closest(".course-choices"), term = input.value.trim().toLowerCase();
      menu.querySelectorAll(".course-choice").forEach(el => el.hidden = !el.dataset.search.toLowerCase().includes(term));
      menu.querySelector("p").hidden = !!menu.querySelector(".course-choice:not([hidden])");
    },
    dismiss(restore = false) {
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("focusin", dismissOutside);
      const menu = document.querySelector(".study-switch .course-choices");
      if (!menu) {
        if (restore) App.closeSheet();
        return;
      }
      const trigger = menu.previousElementSibling;
      trigger.setAttribute("aria-expanded", "false");
      menu.remove();
      if (restore) trigger.focus();
    },
    keys(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        return this.dismiss(true);
      }
      if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
      const rows = [...event.currentTarget.querySelectorAll(".course-choice:not([hidden])")];
      if (!rows.length) return;
      event.preventDefault();
      const i = rows.indexOf(event.target);
      const next = event.key === "ArrowDown" ? i + 1 : i <= 0 ? rows.length - 1 : i - 1;
      rows[next % rows.length].focus();
    },
    head(key) {
      const list = this.enrollments(), id = this.current();
      const title = id && esc(I18N.field(App.course(id)));
      const picker = list.length < 2 ? "" : `<div class="study-switch"><button class="study-picker" aria-label="${t("study.switch")}: ${title}"
        aria-expanded="false" onclick="App.study.picker(this)"><span aria-hidden="true">${App.art("courses")}</span><b>${title}</b>${ic("chevronDown")}</button></div>`;
      return `<header class="study-head"><h1>${t(key)}</h1>${picker}</header>`;
    },
    empty() {
      return App.empty(t("cl.noEnrol"), `<button class="btn btn-primary" onclick="App.go('courses')">${t("cl.browse")}</button>`);
    },
    tabs(items, active) {
      return `<div class="study-tabs" role="group">${items.map(([route, key]) =>
        `<button aria-pressed="${route === active}" onclick="App.go('${route}')">${t(key)}</button>`).join("")}</div>`;
    }
  };
  function dismissOutside(event) {
    if (!event.target.closest(".study-switch")) App.study.dismiss();
  }
  App.afterRender(() => App.study.dismiss());
  const pcourse = () => App.study.current();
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
  /* Bookmarks are independent of the latest answer. */
  function mistakes(u, cid) {
    u = u || uid();
    const last = {};
    answersOf(u).forEach(x => { last[x.qid] = x.ok; });
    const ids = Object.keys(last).filter(k => !last[k]);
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
  function overall(u, cid) {
    const a = answersOf(u).filter(x => !cid || inCourse(Q(x.qid), cid)), r = a.filter(x => x.ok).length;
    return { n: a.length, r, pct: a.length ? Math.round(r / a.length * 100) : null };
  }
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const x = a[i]; a[i] = a[j]; a[j] = x; } return a; };
  App.learn = { answersOf, mistakes, topicStats, weakTopics, overall, openQs, lessonOpen, pcourse };

  /* ======================= practice runner ======================= */
  const attempt = () => App.attempt("practiceRun:" + pcourse());
  const setRun = value => attempt().setRun(value);
  function run() {
    const current = attempt().run();
    if (current) return current;
    const legacy = App.attempt("practiceRun"), old = legacy.run();
    if (!old || !old.qids.some(id => anyQ(id) && inCourse(anyQ(id), pcourse()))) return null;
    setRun(old);
    legacy.setRun(null);
    return old;
  }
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
    answersOf(u).forEach(a => s[a.qid] = 1);
    (DB.practiceAttempts || []).filter(a => a.userId === u).forEach(a => {
      Object.keys(a.scores || {}).forEach(k => s[k] = 1);
    });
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
  let plSig = "";
  const lists = new Map();
  function ensureList(sig) {
    if (plSig === sig) return;
    if (plSig) lists.set(plSig, { pl, plMode, plOpen });
    plSig = sig;
    ({ pl, plMode, plOpen } = lists.get(sig) || { pl: plDefaults(), plMode: "read", plOpen: false });
  }

  const plTag = label => '<span class="tag pl-tag">' + esc(label) + '</span>';

  /* ======================= practice home ======================= */
  function studyRow(icon, label, count, route, sub = "", enabled = true) {
    return `<button class="study-row" ${enabled ? `onclick="App.go('${esc(route)}')"` : "disabled"}>
      <span class="study-icon">${icon}</span><span class="grow"><b>${esc(label)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</span>
      <strong>${num(count)}</strong>${ic(enabled ? "chevronRight" : "lock")}</button>`;
  }
  function revision() {
    const cid = pcourse(), saved = savedSet(), wrong = mistakesSet(uid(), cid), tried = attemptedSet();
    const rows = [
      ["mistakes", "alert", "pl.mistakes", id => wrong[id]],
      ["bookmarked", "bookmark", "pl.bookmarks", id => saved[id]],
      ["unattempted", "clock", "pl.unattempted", id => !tried[id]]
    ];
    const all = poolAll(cid);
    return `<div class="study-group">${rows.map(([status, icon, key, test]) =>
      studyRow(ic(icon), t(key), all.filter(q => test(q.id)).length, "qbank/status/" + status)).join("")}</div>`;
  }
  V.practice = function (p = []) {
    const cid = pcourse();
    if (!cid) return App.study.head("s.practice") + App.study.empty();
    if (p[0] === "progress") return progressView();
    const r = run(), resume = r && !r.done, n = Math.min(10, openQs(cid).length);
    const tile = (route, art, key, sub) => `<button class="study-tile" onclick="App.go('${route}')">
      <span>${App.art(art)}</span><b>${t(key)}</b><small>${t(sub)}</small>${ic("chevronRight")}</button>`;
    return `<div class="study-page">${App.study.head("s.practice")}
      <section class="study-quick"><div><h2>${t(resume ? "pl.continueH" : "pr.quickT")}</h2>
        <p>${resume ? fill(t("pl.continueSub"), { i: r.i + 1, n: r.qids.length }) : n ? fill(t("study.mixed"), { n }) : t("pr.noQs")}</p></div>
        ${resume || n ? `<button class="btn" onclick="${resume ? "App.go('practice-run')" : "App.pr.start('quick')"}">${ic("play")}${t(resume ? "pl.resume" : "pl.startSet")}</button>` : ""}
      </section>
      <div class="study-practice"><div class="study-tiles">
        ${tile("qbank", "questionBank", "c.chapters", "pl.bankS")}
        ${tile("qbank/boards", "weeklyExam", "pl.boardT", "pl.boardS")}
      </div><section><div class="between"><h2>${t("pl.revisionT")}</h2>
        <button class="btn btn-ghost" onclick="App.go('practice/progress')">${t("pl.progressT")}${ic("arrowRight")}</button></div>
        ${revision()}</section></div>
      <p class="small muted">${t("pl.rankNote")}</p></div>`;
  };

  /* Question bank: keep the input mounted while typing, including during Bangla IME composition. */
  const queries = new Map();
  const queryKey = () => uid() + ":" + pcourse() + ":" + location.hash;
  App.searchBank = value => {
    queries.set(queryKey(), value);
    document.querySelector("#bank-results").innerHTML = bankResults(document.querySelector("#bank-results").dataset.tab, value);
  };
  function bankResults(tab, value) {
    const cid = pcourse(), all = poolAll(cid), term = value.trim().toLowerCase();
    if (term || tab === "saved") {
      const saved = savedSet();
      const matches = all.filter(q => {
        if (tab === "saved" && !saved[q.id]) return false;
        if (tab === "boards" && q.src !== "board") return false;
        const x = I18N.question(q);
        return [x.text, x.stem, topicNames(q), I18N.field(App.chapter(q.chapterId)), ...(x.parts || []).map(p => p.text)]
          .join(" ").toLowerCase().includes(term);
      });
      return matches.length ? `<div class="stack">${matches.map(questionCard).join("")}</div>` : App.empty(t(term ? "study.none" : "study.empty"));
    }
    if (tab === "boards") {
      const boards = all.filter(q => q.src === "board" && q.boardName);
      const names = [...new Set(boards.map(q => q.boardName))].sort();
      return names.length ? `<div class="study-group">${names.map(b => studyRow(ic("book"), t("bd." + b),
        boards.filter(q => q.boardName === b).length, "qbank/board/" + encodeURIComponent(b))).join("")}</div>` : App.empty(t("pr.noQs"));
    }
    const chapters = App.chaptersOf(cid).sort((a, b) => a.n - b.n);
    if (!all.length && !chapters.length) return App.empty(t("pr.noQs"));
    return `<div class="study-group study-full">${studyRow(ic("book"), t("pl.fullSyllabus"), all.length, "qbank/syllabus", t("pl.fullSyllabusS"), !!all.length)}</div>
      <div class="study-group">${chapters.map(ch => {
        const n = all.filter(q => q.chapterId === ch.id).length;
        return studyRow(num(ch.n), I18N.field(ch), n, "qbank/chapter/" + ch.id, !n ? t("c.comingSoon") : "", !!n);
      }).join("")}</div>`;
  }
  V.qbank = function (p = []) {
    if (!pcourse()) return App.study.head("s.qbank") + App.study.empty();
    if (p[0] === "revision") return `<div class="study-page">${App.study.head("pl.revisionT")}${revision()}</div>`;
    if (p[0] === "syllabus") return questionList(p, { base: {}, back: "qbank", title: t("pl.fullSyllabus"), sub: t("pl.fullSyllabusS") });
    if (p[0] === "chapter") { const ch = App.chapter(p[1]); return questionList(p, { base: { chapter: p[1] }, back: "qbank", title: ch ? I18N.field(ch) : t("pl.bankT"), sub: ch ? fill(t("pl.chapterLabel"), { n: ch.n }) : "" }); }
    if (p[0] === "board") return questionList(p, { base: { board: p[1] }, back: "qbank/boards", title: t("bd." + p[1]), sub: t("pl.boardT") });
    if (p[0] === "status") { const map = { mistakes: "pl.mistakes", bookmarked: "pl.bookmarks", unattempted: "pl.unattempted" }; return questionList(p, { base: { status: p[1] }, back: "practice", title: t(map[p[1]] || "pl.bankT"), sub: t("pl.revisionS") }); }
    const tab = p[0] || "", value = queries.get(queryKey()) || "";
    ensureList(queryKey());
    const tabs = App.study.tabs([["qbank", "c.chapters"], ["qbank/boards", "pl.boards"], ["qbank/saved", "pl.saved"]], tab ? "qbank/" + tab : "qbank");
    return `<div class="study-page study-bank">${App.study.head("s.qbank")}
      <label class="study-search">${ic("search")}<input type="search" placeholder="${t("study.search")}" aria-label="${t("study.search")}" value="${esc(value)}" oninput="App.searchBank(this.value)"></label>
      ${tabs}<div id="bank-results" data-tab="${esc(tab)}">${bankResults(tab, value)}</div></div>`;
  };
  V.cq = function () { return questionList(["cq"], { base: {}, back: "practice", title: t("pl.cqBank"), sub: "", type: "cq" }); };

  const bankPositions = new Map();
  let desktopBank;
  window.addEventListener("scroll", () => {
    if (desktopBank) bankPositions.set(desktopBank, window.scrollY);
  }, { passive: true });
  App.afterRender(() => {
    desktopBank = null;
    const main = document.querySelector('[data-view="qbank"] .content');
    if (!main || !uid()) return;
    const key = queryKey();
    if (matchMedia("(min-width:1025px)").matches) {
      desktopBank = key;
      main.dataset.scrollTop = bankPositions.get(key) || 0;
      return;
    }
    main.scrollTop = bankPositions.get(key) || 0;
    main.addEventListener("scroll", () => bankPositions.set(key, main.scrollTop), { passive: true });
  });

  /* ======================= question list ======================= */
  function questionList(p, ctx) {
    const sig = [uid(), pcourse(), ...p].join("/");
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
    const emptyStatus = ctx.base.status && tags.length === 1 && pl.type === "all";
    const cards = list.length ? list.map(questionCard).join("") : emptyStatus ?
      App.empty(t(ctx.base.status === "bookmarked" ? "study.empty" : "study.none"), `<button class="btn btn-outline" onclick="App.go('qbank')">${t("s.qbank")}</button>`) :
      App.empty(t("pl.noMatch"), '<button class="btn btn-outline mt" onclick="App.pl.clear()">' + t("pl.clear") + '</button>');

    return backBtn(ctx.back, t(ctx.back === "practice" ? "s.practice" : "s.qbank")) + App.pageHead(esc(ctx.title), ctx.sub) + tools + count + hint +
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
    const saved = !!savedSet()[x.id], readIt = isRead(x.id), ls = App.lesson(x.lessonId);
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
    const pending = run();
    if (pending && !pending.done) return App.go("practice-run");
    const available = new Set(poolAll(pcourse()).map(x => x.id));
    qids = qids.filter(id => available.has(id)).slice(0, MAX_SET);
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
    const ov = overall(u, cid);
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
    const hist = (DB.practiceAttempts || []).filter(a => a.userId === u && (a.qids || Object.keys(a.answers || {})).some(id => anyQ(id) && inCourse(anyQ(id), cid))).slice(0, 8);
    const history = hist.length ? '<div class="list">' + hist.map(a =>
      '<div class="li"><span class="tile sm">' + ic("checkCircle") + '</span><div class="grow"><div class="li-t">' + esc(runTitle(a)) + '</div>' +
      '<div class="li-s">' + App.forumAgo(a.at) + ' · ' + fill(t("pl.rightOf"), { r: a.right, n: a.total }) + '</div></div></div>').join("") + '</div>'
      : '<p class="small muted">' + t("pl.noHistory") + '</p>';
    return backBtn("practice", t("p.backPractice")) + App.pageHead(t("pl.progressT"), t("pl.progressSub")) +
      '<div class="stat-grid">' + App.stat(t("pl.attempted"), num(poolAll(cid).filter(x => att[x.id]).length), t("pl.allTime")) +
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
