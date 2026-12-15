/* ============================================================
 * app.js — core runtime: state, auth, router, shell, components
 * ============================================================ */
(function () {
  const App = window.App = {};
  App.Views = {};

  /* ---------------------- Icons ---------------------- */
  const P = {
    home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
    book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',
    play:'<path d="m6 4 14 8-14 8z"/>',
    check:'<path d="M20 6 9 17l-5-5"/>',
    checkCircle:'<path d="M9 11l3 3 8-8"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
    chart:'<path d="M4 20V10M12 20V4M20 20v-7"/>',
    trophy:'<path d="M8 21h8M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
    users:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.4 3-5.5 7-5.5s7 2.1 7 5.5"/><path d="M17 5a3.5 3.5 0 0 1 0 6.5M22 20c0-2.6-1.6-4.4-4-5.2"/>',
    bell:'<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1A1.6 1.6 0 0 0 7 19.4a1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 3 15a1.6 1.6 0 0 0-1.5-1H1a2 2 0 1 1 0-4h.1A1.6 1.6 0 0 0 3 9a1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 8 4.7 1.6 1.6 0 0 0 9 3.2V3a2 2 0 1 1 4 0v.1A1.6 1.6 0 0 0 15 4.7a1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.6 1.6 0 0 0 19.3 9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>',
    logout:'<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5M5 12h11"/>',
    search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
    list:'<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
    close:'<path d="M6 6l12 12M18 6 6 18"/>',
    arrowRight:'<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowLeft:'<path d="M19 12H5M11 18l-6-6 6-6"/>',
    chevronRight:'<path d="m9 6 6 6-6 6"/>',
    chevronDown:'<path d="m6 9 6 6 6-6"/>',
    calendar:'<rect x="3" y="4.5" width="18" height="16.5" rx="3"/><path d="M8 2.5v4M16 2.5v4M3 10h18"/>',
    clock:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
    download:'<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
    upload:'<path d="M12 21V9M7 14l5-5 5 5M5 3h14"/>',
    flag:'<path d="M4 21V4h12l-1 4h5l-2 6 2 6H4"/>',
    lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    filter:'<path d="M3 5h18l-7 8v6l-4-2v-4z"/>',
    edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    trash:'<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
    eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
    star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17.8 6.6 20l1-6.1L3.2 9.5l6.1-.9z"/>',
    thumbsUp:'<path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88z"/>',
    message:'<path d="M21 11.5a8 8 0 0 1-11.6 7.2L4 20l1.3-5A8 8 0 1 1 21 11.5z"/>',
    shield:'<path d="M12 3 4 6v6c0 5 3.4 8 8 9 4.6-1 8-4 8-9V6z"/>',
    card:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20"/>',
    tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="7.5" r="1.4"/>',
    file:'<path d="M6 2h9l5 5v15H6z"/><path d="M15 2v5h5"/>',
    refresh:'<path d="M21 12a9 9 0 1 1-3-6.7M21 4v5h-5"/>',
    target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    zap:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    graduation:'<path d="M2 8.3 12 3.8l10 4.5-10 4.5z"/><path d="M6 10.6V16c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-5.4"/>',
    layers:'<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
    video:'<rect x="2" y="5" width="14" height="14" rx="3"/><path d="m16 10 6-3v10l-6-3z"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    alert:'<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    more:'<circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    award:'<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8"/>',
    globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18z"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/>',
    moon:'<path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    translate:'<path d="M4 5h10M9 3v2c0 5-2.5 8-6 9"/><path d="M6 9c0 3 3 6 7 6"/><path d="m13 21 4-10 4 10M14.5 17h5"/>',
    heart:'<path d="M12 20s-7-4.3-9.2-8.2A4.6 4.6 0 0 1 12 6a4.6 4.6 0 0 1 9.2 5.8C19 15.7 12 20 12 20z"/>',
    bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',
    send:'<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
    x:'<path d="M6 6l12 12M18 6 6 18"/>',
    eye2:'<path d="M9 3H5a2 2 0 0 0-2 2v4M15 3h4a2 2 0 0 1 2 2v4M9 21H5a2 2 0 0 1-2-2v-4M15 21h4a2 2 0 0 0 2-2v-4"/>',
    phone:'<path d="M5 3h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
    mail:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="m3 7 9 6 9-6"/>',
    mapPin:'<path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/>',
    clipboard:'<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h4"/>',
    sliders:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h10M18 18h2"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="16" cy="18" r="2"/>',
    logIn:'<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5M15 12H3"/>',
    help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.4v.3M12 17h.01"/>'
  };
  App.icon = function (name, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + (P[name] || P.info) + '</svg>';
  };
  // Labelled destinations, course artwork and prominent status messages.
  App.art = name => '<svg class="golpo-art" aria-hidden="true" focusable="false" viewBox="0 0 64 64"><use href="#i-' + name + '"/></svg>';
  const ic = App.icon;

  /* ---------------------- Store ---------------------- */
  const NS = "ictgolpo.";
  // Keep failed writes readable in this tab. A failed delete masks the stale disk copy.
  const pending = new Map();
  function updateDeviceStatus() {
    const banner = document.getElementById("device-status");
    if (!banner) return;
    const message = pending.size ? t("x.storage") : navigator.onLine ? "" : t("x.offline");
    banner.hidden = !message;
    banner.querySelector("span").textContent = message;
    const retry = banner.querySelector("button");
    retry.hidden = !pending.size;
    retry.textContent = t("cl.tryAgain");
  }
  function persist(key, value) {
    try {
      if (value === undefined) localStorage.removeItem(NS + key);
      else localStorage.setItem(NS + key, JSON.stringify(value));
      if (pending.delete(key)) updateDeviceStatus();
      return true;
    } catch {
      pending.set(key, value);
      updateDeviceStatus();
      return false;
    }
  }
  App.store = {
    get(k, d) {
      if (pending.has(k)) return pending.get(k) ?? d;
      try { const v = localStorage.getItem(NS + k); return v == null ? d : JSON.parse(v); } catch { return d; }
    },
    set: persist,
    del(k) { return persist(k, undefined); }
  };
  App.personalKey = key => "user:" + App.state.user.id + ":" + key;
  App.attempt = function (name) {
    return {
      run: () => App.state.user ? App.store.get(App.personalKey(name), null) : null,
      setRun: value => value ? App.store.set(App.personalKey(name), value) : App.store.del(App.personalKey(name))
    };
  };
  App.draft = function (field, scope, extra) {
    if (!field || !App.state.user) return;
    const key = App.personalKey("draft:" + scope);
    const saved = App.store.get(key, null);
    const status = document.createElement("small");
    status.className = "draft-status";
    status.setAttribute("role", "status");
    field.after(status);
    if (saved) {
      field.value = saved.text;
      status.textContent = t(pending.has(key) ? "x.storage" : "x.draft");
    }
    field.saveDraft = () => {
      const data = { text: field.value, ...extra?.() };
      const empty = !data.text && !data.title;
      const ok = empty ? App.store.del(key) : App.store.set(key, data);
      status.textContent = !ok ? t("x.storage") : empty ? "" : t("x.draft");
    };
    field.addEventListener("input", field.saveDraft);
    field.clearDraft = () => App.store.del(key);
    return saved;
  };
  /* sessionStorage twin (cleared when the tab closes) */
  App.sess = {
    get(k, d) { try { const v = sessionStorage.getItem(NS + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { sessionStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { sessionStorage.removeItem(NS + k); } catch (e) {} }
  };

  /* ---------------------- State ---------------------- */
  App.state = {
    theme: App.store.get("theme", "light"),
    user: null,
    role: null
  };
  function restore() {
    const uid = App.store.get("session", null);
    if (uid) { const u = DB.users.find(x => x.id === uid); if (u && u.active !== false) { App.state.user = u; App.state.role = u.role; } }
  }

  /* ---------------------- Forum persistence ---------------------- */
  const FORUM_KEY = "forumData", FORUM_VERSION = 2;
  App.forumNormalize = function () {
    if (!Array.isArray(DB.threadReplies)) DB.threadReplies = [];
    DB.threads.forEach(th => {
      th.courseId = th.courseId || "c1";
      th.votedBy = Array.isArray(th.votedBy) ? th.votedBy : [];
      th.reportedBy = Array.isArray(th.reportedBy) ? th.reportedBy : [];
      th.upvotes = Number(th.upvotes) || 0;
      th.pinned = !!th.pinned;
      th.locked = !!th.locked;
      th.solvedReplyId = th.solvedReplyId || null;
      if (!th.createdAt) th.createdAt = new Date().toISOString();
      th.replies = DB.threadReplies.filter(r => r.threadId === th.id).length;
    });
    DB.threadReplies.forEach(r => {
      r.parentId = r.parentId || null;
      r.votedBy = Array.isArray(r.votedBy) ? r.votedBy : [];
      r.reportedBy = Array.isArray(r.reportedBy) ? r.reportedBy : [];
      r.upvotes = Number(r.upvotes) || 0;
      if (!r.createdAt) r.createdAt = new Date().toISOString();
    });
  };
  App.forumLoad = function () {
    let saved = null;
    try { saved = App.store.get(FORUM_KEY, null); } catch (e) {}
    if (saved && saved.v === FORUM_VERSION && Array.isArray(saved.threads) && Array.isArray(saved.replies)) {
      DB.threads = saved.threads;
      DB.threadReplies = saved.replies;
    }
    App.forumNormalize();
  };
  App.forumSave = function () {
    App.forumNormalize();
    return App.store.set(FORUM_KEY, { v: FORUM_VERSION, threads: DB.threads, replies: DB.threadReplies });
  };
  App.forumAgo = function (iso, fallback) {
    if (!iso) return fallback || "";
    const t0 = new Date(iso).getTime();
    if (isNaN(t0)) return fallback || "";
    const mins = Math.max(0, Math.floor((Date.now() - t0) / 60000));
    const hrs = Math.floor(mins / 60), days = Math.floor(hrs / 24);
    const n = window.n_ || String;
    if (window.I18N && window.I18N.getLang() === "bn") {
      if (mins < 1) return window.t("f.agoNow");
      if (mins < 60) return n(mins) + " " + window.t("f.minAgo");
      if (hrs < 24) return n(hrs) + " " + window.t("f.hrAgo");
      if (days === 1) return window.t("f.yesterday");
      if (days < 7) return n(days) + " " + window.t("f.dayAgo");
      return new Date(t0).toLocaleDateString("bn-BD", { day: "numeric", month: "short" });
    }
    if (mins < 1) return "just now";
    if (mins < 60) return mins + "m ago";
    if (hrs < 24) return hrs + "h ago";
    if (days === 1) return "Yesterday";
    if (days < 7) return days + "d ago";
    return new Date(t0).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  };

  /* ---------------------- Commerce / account persistence ---------------------- */
  /* users, enrollments, payments, notifications, audit log, coupons and batch seats survive a reload */
  const DB_KEY = "dbState", DB_VERSION = 1;
  const DB_KEYS = ["users", "enrollments", "payments", "notifications", "auditLog", "coupons", "batches", "results", "cqScripts", "lessonProgress", "lessonRatings", "contentReports", "lessonBookmarks", "liveReminders",
    "practiceAttempts", "practiceFlags", "inlineAnswers", "questionReads", "supportReports", "leaderboard", "liveClasses"];
  App.dbLoad = function () {
    let saved = null;
    try { saved = App.store.get(DB_KEY, null); } catch (e) {}
    if (saved && saved.v === DB_VERSION) DB_KEYS.forEach(k => { if (Array.isArray(saved[k])) DB[k] = saved[k]; });
  };
  App.dbSave = function () {
    const o = { v: DB_VERSION };
    DB_KEYS.forEach(k => { o[k] = DB[k]; });
    return App.store.set(DB_KEY, o);
  };
  App.unreadCount = function () {
    const u = App.state.user;
    return u ? DB.notifications.filter(n => n.userId === u.id && !n.read).length : 0;
  };

  /* ---------------------- Theme ---------------------- */
  App.setTheme = function (th) {
    App.state.theme = (th === "dark") ? "dark" : "light";
    App.store.set("theme", App.state.theme);
    document.documentElement.setAttribute("data-theme", App.state.theme);
  };
  App.toggleTheme = function () { App.setTheme(App.state.theme === "dark" ? "light" : "dark"); App.render(); };

  /* ---------------------- i18n ---------------------- */
  App.t = function (k, f) { return window.t(k, f); };
  /* One toggle drives the native i18n dictionary for all interface text. */
  App.setLang = function (l) {
    window.I18N.setLang(l);
    App.render();
  };
  const t = (k, f) => window.t(k, f);

  /* ---------------------- Toast / modal ---------------------- */
  App.toast = function (msg) {
    let wrap = document.querySelector(".toast-wrap");
    if (!wrap) { wrap = document.createElement("div"); wrap.className = "toast-wrap"; wrap.setAttribute("role", "status"); document.body.appendChild(wrap); }
    const el = document.createElement("div"); el.className = "toast"; el.textContent = msg; wrap.appendChild(el);
    requestAnimationFrame(() => el.classList.add("show"));
    setTimeout(() => { el.classList.remove("show"); setTimeout(() => el.remove(), 300); }, 2400);
  };
  let modalOpener;
  App.modal = function (opts) {
    const back = document.getElementById("app-modal");
    if (!back.classList.contains("show")) modalOpener = document.activeElement;
    back.innerHTML =
      '<div class="modal ' + (opts.size || "") + '" role="dialog" aria-modal="true" aria-labelledby="modal-title">' +
      '<div class="modal-head"><h3 id="modal-title">' + (opts.title || t("a.confirm")) + '</h3>' +
      '<button class="btn-icon" onclick="App.closeModal()" aria-label="' + t("a.close") + '">' + ic('close') + '</button></div>' +
      '<div class="modal-body">' + (opts.body || "") + '</div>' +
      (opts.footer ? '<div class="modal-foot">' + opts.footer + '</div>' : '') +
      '</div>';
    back.classList.add("show");
    document.getElementById("root").inert = true;
    back.querySelector("button").focus();
  };
  App.closeModal = function () {
    const back = document.getElementById("app-modal");
    if (!back.classList.contains("show")) return;
    back.classList.remove("show");
    document.getElementById("root").inert = false;
    if (modalOpener?.isConnected) modalOpener.focus({ preventScroll: true });
    modalOpener = null;
  };

  /* ---------------------- Bottom sheet (mobile) ----------------------
     App.openSheet(html, label) slides a sheet up from the bottom; App.setSheet(html) swaps its content in place.
     Closes on backdrop tap, Escape, swipe-down or any navigation. Focus is trapped inside and returned on close. */
  let sheetOpener = null;
  function sheetEls() {
    let bd = document.getElementById("app-sheet-bd"), sh = document.getElementById("app-sheet");
    if (!sh) {
      bd = document.createElement("div"); bd.id = "app-sheet-bd"; bd.className = "sheet-bd"; bd.onclick = function () { App.closeSheet(); };
      sh = document.createElement("div"); sh.id = "app-sheet"; sh.className = "sheet"; sh.setAttribute("role", "dialog"); sh.setAttribute("aria-modal", "true"); sh.setAttribute("aria-hidden", "true");
      sh.innerHTML = '<div class="sheet-grip" aria-hidden="true"></div><div class="sheet-body" id="app-sheet-body"></div>';
      document.body.appendChild(bd); document.body.appendChild(sh);
      sheetSwipe(sh);
    }
    return { bd, sh, body: document.getElementById("app-sheet-body") };
  }
  App.openSheet = function (html, label) {
    const e = sheetEls();
    sheetOpener = document.activeElement;
    e.body.innerHTML = html; e.body.scrollTop = 0;
    e.sh.inert = false;
    e.sh.setAttribute("aria-label", label || t("md.title")); e.sh.setAttribute("aria-hidden", "false"); e.sh.style.transform = "";
    void e.sh.offsetWidth;
    e.bd.classList.add("show"); e.sh.classList.add("show"); document.body.classList.add("sheet-open");
    setTimeout(function () { const f = e.sh.querySelector(".sheet-focus") || e.sh.querySelector("button"); if (f) f.focus(); }, 80);
  };
  App.setSheet = function (html) {
    const e = sheetEls(), active = document.activeElement && document.activeElement.getAttribute("data-k");
    e.body.innerHTML = html;
    const back = active && e.sh.querySelector('[data-k="' + active + '"]'); if (back) back.focus();
  };
  App.closeSheet = function (navigating) {
    const sh = document.getElementById("app-sheet"), bd = document.getElementById("app-sheet-bd");
    if (!sh || !sh.classList.contains("show")) return;
    sh.inert = true;
    sh.classList.remove("show"); bd.classList.remove("show"); sh.setAttribute("aria-hidden", "true"); sh.style.transform = "";
    document.body.classList.remove("sheet-open");
    if (!navigating && sheetOpener && sheetOpener.isConnected) sheetOpener.focus();
    sheetOpener = null;
  };
  App.sheetGo = function (route) { App.closeSheet(true); App.go(route); };
  window.addEventListener("hashchange", function () { App.closeSheet(true); });
  document.addEventListener("keydown", function (e) {
    const sh = document.getElementById("app-sheet");
    if (!sh || !sh.classList.contains("show")) return;
    if (e.key === "Escape") { e.preventDefault(); App.closeSheet(); return; }
    if (e.key !== "Tab") return;
    const f = Array.prototype.filter.call(sh.querySelectorAll('button:not([disabled]),select,input,[tabindex]:not([tabindex="-1"])'), el => el.offsetParent !== null);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });
  function sheetSwipe(sh) {
    let y0 = null, dy = 0;
    sh.addEventListener("touchstart", function (e) {
      const body = document.getElementById("app-sheet-body");
      if (body && body.scrollTop > 0 && !e.target.closest(".sheet-grip,.sheet-head")) { y0 = null; return; }
      y0 = e.touches[0].clientY; dy = 0;
    }, { passive: true });
    sh.addEventListener("touchmove", function (e) {
      if (y0 == null) return;
      dy = e.touches[0].clientY - y0;
      if (dy > 0) { sh.style.transition = "none"; sh.style.transform = "translateY(" + dy + "px)"; }
    }, { passive: true });
    sh.addEventListener("touchend", function () {
      if (y0 == null) return;
      sh.style.transition = "";
      if (dy > 90) App.closeSheet(); else sh.style.transform = "";
      y0 = null;
    });
  }
  App.confirm = function (msg, onYes, opts) {
    opts = opts || {};
    window.__confirmyes = function () { App.closeModal(); onYes && onYes(); };
    App.modal({
      title: opts.title || t("a.confirm"), size: "sm",
      body: '<p>' + msg + '</p>' + (opts.note ? '<div class="notice warn mt">' + opts.note + '</div>' : ''),
      footer: '<button class="btn btn-outline" onclick="App.closeModal()">' + t("a.cancel") + '</button>' +
              '<button class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + '" onclick="window.__confirmyes()">' + (opts.yes || t("a.confirm")) + '</button>'
    });
  };

  /* ---------------------- Router ---------------------- */
  function parseHash() {
    const h = (location.hash || "").replace(/^#\/?/, "");
    return h.split("/").filter(Boolean);
  }
  App.go = function (path) {
    if (!path) path = "home";
    if (("" + path).startsWith("#")) path = path.slice(1);
    const target = "#/" + ("" + path).replace(/^\//, "");
    // Let hashchange reset scroll after rendering, so the outgoing page never jumps.
    if (location.hash === target) {
      App.render(); /* no hashchange fires for the same address */
      window.scrollTo({ top: 0, behavior: "instant" });
    } else {
      location.hash = target;
    }
    App._last = location.hash;
  };
  App.back = function () { history.length > 1 ? history.back() : App.go("home"); };

  const PUBLIC = ["home", "courses", "course", "about", "contact", "faq", "terms", "privacy", "refund", "login", "signup", "preview",
    "forgot", "otp", "reset", "done"];
  /* public pages that borrow the signed-in shell once a user is known: same content, right chrome */
  const SHARED = ["courses", "course", "preview"];
  /* full-screen card layout: auth steps + the simulated payment gateway */
  const AUTH_ROUTES = ["login", "signup", "forgot", "otp", "reset", "done"];
  function isPublicRoute(r) { return PUBLIC.indexOf(r) !== -1; }

  /* ---------------------- Landing / mobile welcome ---------------------- */
  const MOBILE_Q = "(max-width:900px)";
  App.isMobile = function () {
    try { return window.matchMedia(MOBILE_Q).matches; } catch (e) { return window.innerWidth <= 900; }
  };
  App.dashRoute = function () {
    const r = App.state.role;
    return r === "TEACHER" ? "teacher" : r === "MODERATOR" ? "moderator" : r === "SUPER_ADMIN" ? "admin" : "dashboard";
  };
  /* "welcomed" lives in sessionStorage so the welcome screen is per-session, not permanent */
  App.seenWelcome = function () { return App.sess.get("welcomed", false) === true; };
  App.markWelcome = function () { App.sess.set("welcomed", true); };
  App.clearWelcome = function () { App.sess.del("welcomed"); };
  /* where an un-forced visit should land */
  App.landing = function () {
    if (App.state.user) return App.dashRoute();
    return (App.isMobile() && !App.seenWelcome()) ? "welcome" : "home";
  };
  /* Get Started on the welcome screen */
  App.startWelcome = function () { App.markWelcome(); App.go("home"); };

  /* ---------------------- Home hero countdown (display only) ---------------------- */
  App.stopCountdown = function () {
    if (App._hdTimer) { clearInterval(App._hdTimer); App._hdTimer = null; }
  };
  App.startCountdown = function () {
    App.stopCountdown();
    const host = document.querySelector(".hero-count");
    if (!host) return;
    const raw = host.getAttribute("data-target") || "";
    const end = raw ? new Date(raw.replace(" ", "T")).getTime() : NaN;
    if (!isFinite(end)) return;
    const nn = window.n_ || String;
    const label = host.querySelector(".hero-count-label");
    function paint() {
      const ms = end - Date.now();
      const closed = !(ms > 0);
      const s = isFinite(ms) ? Math.max(0, Math.floor(ms / 1000)) : 0;
      const vals = { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
      Object.keys(vals).forEach(function (k) {
        const el = document.querySelector('.hero-count b[data-cd="' + k + '"]');
        if (el) el.textContent = nn(("0" + vals[k]).slice(-2));
      });
      if (label) label.textContent = t(closed ? "b.closed" : "b.enrollCloses");
      if (closed) { App.stopCountdown(); App.render(); }
    }
    App._hdTimer = setInterval(paint, 1000);
    paint();
  };

  /* ---------------------- Course page sticky CTA (mobile) ---------------------- */
  App.courseTab = function(name) {
    const tabs = [...document.querySelectorAll(".course-switch [role=tab]")];
    if (!tabs.some(tab=>tab.dataset.tab===name)) return;
    const bar = tabs[0].parentElement;
    const sections = bar.parentElement;
    const pinned = sections.getBoundingClientRect().top < parseFloat(getComputedStyle(bar).top);
    tabs.forEach(tab=>{
      const active=tab.dataset.tab===name;
      tab.setAttribute("aria-selected",String(active)); tab.tabIndex=active?0:-1;
      document.getElementById(tab.getAttribute("aria-controls")).hidden=!active;
    });
    // Start the new panel below the sticky tabs, even after reading a long panel.
    if (pinned) sections.scrollIntoView({block:"start",behavior:"instant"});
  };
  App.courseTabKey = function(event) {
    const tabs=[...event.currentTarget.parentElement.children], i=tabs.indexOf(event.currentTarget);
    const next={ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1}[event.key];
    if(next===undefined)return;
    event.preventDefault();App.courseTab(tabs[next].dataset.tab);tabs[next].focus();
  };
  App.stopCourseCta = function () {
    if (App._ctaOnScroll) {
      (App._ctaScroller || window).removeEventListener("scroll", App._ctaOnScroll);
      window.removeEventListener("resize", App._ctaOnScroll);
      App._ctaOnScroll = null; App._ctaScroller = null;
    }
  };
  App.startCourseCta = function () {
    App.stopCourseCta();
    const bar = document.getElementById("course-cta");
    const anchor = document.querySelector(".mobile-purchase");
    const footer = document.querySelector(".pub-footer");
    if (!bar || !anchor) return;
    const update = function () {
      if (!bar.isConnected || !anchor.isConnected) return;
      const r = anchor.getBoundingClientRect();
      const inView = r.bottom > 70 && r.top < window.innerHeight;
      const overFooter = footer && footer.getBoundingClientRect().top < window.innerHeight;
      bar.classList.toggle("show", !inView && !overFooter);
    };
    let ticking = false;
    const onScroll = function () {
      update();                       /* immediate — cheap rect read + class toggle */
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { ticking = false; update(); });
    };
    App._ctaOnScroll = onScroll;
    App._ctaScroller = document.querySelector(".content") || window; /* in-app pages scroll .content; public pages scroll the document */
    App._ctaScroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
  };

  /* ---------------------- Home sliders (auto-advance) ---------------------- */
  /* Featured batches coverflow (phones): the reference discrete-state slider
     transplanted — center card flat/large, side cards turn away in 3D and
     fade back; click a side card, arrows, swipe, arrow keys or dots move;
     it loops. layout() writes final transforms on state change only.
     Adaptations for batch cards (links, variable height): uniform item
     height fitted in fitHeight(), center-card tap still opens the course,
     and a swipe-then-click is suppressed so a swipe never navigates. */
  function initCoverflow(el) {
    const track = el.querySelector(".cf-track") || el;
    const kids = Array.prototype.slice.call(track.children);
    if (kids.length < 2) return;
    const n = kids.length;
    const mq = window.matchMedia("(max-width:760px)");
    const rec = { id: null, resume: null, fallback: null, cleanup: null };
    App._sliders.push(rec);
    const DEPTH = 140, ANGLE = 42, SHOW = 1;
    let cur = 0, startX = null, suppressUntil = 0;

    const controls = el.nextElementSibling && el.nextElementSibling.classList.contains("coverflow-controls")
      ? el.nextElementSibling : null;
    const dotsBox = controls ? controls.querySelector(".coverflow-dots") : null;
    const dots = kids.map(function (kid, i) {
      const b = document.createElement("button");
      const name = kid.querySelector(".bc-name");
      b.type = "button"; b.className = "cf-dot";
      b.setAttribute("aria-label", name ? name.textContent.trim() : String(i + 1));
      b.addEventListener("click", function () { startAuto(); go(i); });
      if (dotsBox) dotsBox.appendChild(b);
      return b;
    });

    function fitHeight() {
      if (!mq.matches) return;
      kids.forEach(function (k) { k.style.height = ""; });
      let h = 0;
      kids.forEach(function (k) { h = Math.max(h, k.offsetHeight); });
      if (!h) return;
      kids.forEach(function (k) { k.style.height = h + "px"; });
      el.style.height = (h + 54) + "px"; /* top 34 + bottom room */
    }
    function clearAll() {
      kids.forEach(function (k) {
        k.style.transform = ""; k.style.opacity = ""; k.style.zIndex = "";
        k.style.pointerEvents = ""; k.style.height = ""; k.style.transition = "";
        k.classList.remove("cf-active");
        k.removeAttribute("aria-hidden"); k.removeAttribute("tabindex"); k.removeAttribute("draggable");
      });
      el.style.height = "";
      dots.forEach(function (d) { d.classList.remove("cf-on"); d.removeAttribute("aria-current"); });
    }
    function layout() {
      if (!el.isConnected) return;
      if (!mq.matches) { clearAll(); return; }
      const step = Math.min(150, el.clientWidth * 0.28);
      kids.forEach(function (kid, k) {
        let o = ((k - cur) % n + n) % n;
        if (o > n / 2) o -= n;
        const a = Math.abs(o);
        const turn = o === 0 ? 0 : (o > 0 ? -ANGLE : ANGLE);
        kid.style.transform = "translateX(" + (o * step) + "px) translateZ(" + (-a * DEPTH) + "px) rotateY(" + turn + "deg)";
        kid.style.opacity = a > SHOW ? "0" : String(1 - a * 0.50);
        kid.style.zIndex = String(10 - a);
        kid.style.pointerEvents = a > SHOW ? "none" : "auto";
        kid.classList.toggle("cf-active", a === 0);
        kid.setAttribute("aria-hidden", a === 0 ? "false" : "true");
        if (a === 0) kid.removeAttribute("tabindex"); else kid.setAttribute("tabindex", "-1");
      });
      dots.forEach(function (d, k) {
        d.classList.toggle("cf-on", k === cur);
        if (k === cur) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current");
      });
    }
    function go(i) { cur = ((i % n) + n) % n; layout(); }

    /* Auto-slide: advance every 5s while idle on mobile; any pointer/key/
       button/dot interaction restarts the 5s clock. Off for reduced motion. */
    const reducedCf = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    let autoTimer = null;
    const stopAuto = function () { if (autoTimer) { clearInterval(autoTimer); autoTimer = null; } };
    const startAuto = function () {
      stopAuto();
      if (reducedCf || !mq.matches) return;
      autoTimer = setInterval(function () {
        if (!el.isConnected || document.hidden || !mq.matches) return;
        go(cur + 1);
      }, 5000);
    };

    const prevBtn = controls ? controls.querySelector(".cf-prev") : null;
    const nextBtn = controls ? controls.querySelector(".cf-next") : null;
    const onPrev = function () { startAuto(); go(cur - 1); };
    const onNext = function () { startAuto(); go(cur + 1); };
    if (prevBtn) prevBtn.addEventListener("click", onPrev);
    if (nextBtn) nextBtn.addEventListener("click", onNext);

    const kidOf = function (e) {
      const kid = e.target.closest ? e.target.closest(".batch-card") : null;
      return kid ? kids.indexOf(kid) : -1;
    };
    const onClick = function (e) {
      if (Date.now() < suppressUntil) { e.preventDefault(); suppressUntil = 0; return; }
      if (!mq.matches) return;
      const i = kidOf(e);
      if (i > -1 && i !== cur) { e.preventDefault(); go(i); }
    };
    const onKeyDown = function (e) {
      if (!mq.matches) return;
      startAuto();
      if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); }
    };
    const onPointerDown = function (e) { if (e.button === undefined || e.button === 0) startX = e.clientX; startAuto(); };
    const onPointerUp = function (e) {
      if (startX === null) return;
      const dx = e.clientX - startX;
      startX = null;
      if (dx < -40) { suppressUntil = Date.now() + 600; go(cur + 1); }
      else if (dx > 40) { suppressUntil = Date.now() + 600; go(cur - 1); }
    };
    const onPointerCancel = function () { startX = null; };
    const onResize = function () { fitHeight(); layout(); };
    const onMq = function () { if (mq.matches) startAuto(); else stopAuto(); fitHeight(); layout(); };
    el.addEventListener("click", onClick);
    el.addEventListener("keydown", onKeyDown);
    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointerup", onPointerUp);
    el.addEventListener("pointercancel", onPointerCancel);
    window.addEventListener("resize", onResize);
    if (mq.addEventListener) mq.addEventListener("change", onMq); else if (mq.addListener) mq.addListener(onMq);

    rec.cleanup = function () {
      el.removeEventListener("click", onClick);
      el.removeEventListener("keydown", onKeyDown);
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointerup", onPointerUp);
      el.removeEventListener("pointercancel", onPointerCancel);
      window.removeEventListener("resize", onResize);
      if (mq.removeEventListener) mq.removeEventListener("change", onMq); else if (mq.removeListener) mq.removeListener(onMq);
      if (prevBtn) prevBtn.removeEventListener("click", onPrev);
      if (nextBtn) nextBtn.removeEventListener("click", onNext);
      stopAuto();
      clearAll();
    };

    kids.forEach(function (k) { k.style.transition = "none"; k.setAttribute("draggable", "false"); });
    fitHeight();
    layout();
    startAuto();
    requestAnimationFrame(function () {
      if (el.isConnected) kids.forEach(function (k) { k.style.transition = ""; });
    });
  }
  /* What students say card deck (phones): the reference deck slider
     transplanted — the top card flies off on swipe/tap/Next/ArrowRight and
     the cards behind move forward; Previous brings the last card back from
     the left; it loops. layout() writes final transforms on state change
     only. Adaptations for review cards: uniform height fitted in
     fitHeight(), behind-cards get aria-hidden, count uses localized digits. */
  function initDeck(el) {
    const deck = el.querySelector(".deck");
    if (!deck) return;
    const cards = Array.prototype.slice.call(deck.children);
    if (cards.length < 2) return;
    const mq = window.matchMedia("(max-width:760px)");
    const rec = { id: null, resume: null, fallback: null, cleanup: null, deckTimer: null };
    App._sliders.push(rec);
    const num = window.n_ || function (x) { return String(x); };
    const controls = el.querySelector(".deck-controls");
    const count = controls ? controls.querySelector(".deck-count") : null;
    const VISIBLE = 3, OFFSET_Y = 16, SHRINK = 0.06, FLY_X = 300, TURN = 14, DURATION = 450;
    let order = cards.slice();
    let busy = false, startX = null;

    function fitHeight() {
      if (!mq.matches) return;
      cards.forEach(function (c) { c.style.height = ""; });
      let h = 0;
      cards.forEach(function (c) { h = Math.max(h, c.offsetHeight); });
      if (!h) return;
      cards.forEach(function (c) { c.style.height = h + "px"; });
      deck.style.height = (h + (VISIBLE - 1) * OFFSET_Y + 16) + "px";
    }
    function clearAll() {
      clearTimeout(rec.deckTimer);
      cards.forEach(function (c) {
        c.style.transform = ""; c.style.opacity = ""; c.style.zIndex = "";
        c.style.height = ""; c.style.transition = "";
        c.removeAttribute("aria-hidden");
      });
      deck.style.height = "";
      if (count) count.textContent = "";
    }
    function layout() {
      if (!el.isConnected) return;
      if (!mq.matches) { clearAll(); return; }
      order.forEach(function (card, k) {
        card.style.zIndex = String(10 - k);
        if (k < VISIBLE) {
          card.style.transform = "translateY(" + (k * OFFSET_Y) + "px) scale(" + (1 - k * SHRINK) + ")";
          card.style.opacity = "1";
        } else {
          card.style.transform = "translateY(" + (VISIBLE * OFFSET_Y) + "px) scale(" + (1 - VISIBLE * SHRINK) + ")";
          card.style.opacity = "0";
        }
        if (k >= VISIBLE) card.setAttribute("aria-hidden", "true"); else card.removeAttribute("aria-hidden");
      });
      if (count) count.textContent = num(cards.indexOf(order[0]) + 1) + " / " + num(cards.length);
    }
    function next() {
      if (busy || !mq.matches) return;
      busy = true;
      const top = order.shift();
      layout();                                   /* others move forward */
      top.style.zIndex = "30";                    /* fly off above everything */
      top.style.transform = "translateX(" + FLY_X + "px) rotate(" + TURN + "deg)";
      top.style.opacity = "0";
      rec.deckTimer = setTimeout(function () {
        if (!el.isConnected) return;
        top.style.transition = "none";            /* jump to the back without animating */
        order.push(top);
        layout();
        void top.offsetWidth;                     /* force reflow */
        top.style.transition = "";
        busy = false;
      }, DURATION);
    }
    function prev() {
      if (busy || !mq.matches) return;
      busy = true;
      const back = order.pop();
      back.style.transition = "none";             /* start off-screen on the left */
      back.style.transform = "translateX(" + (-FLY_X) + "px) rotate(" + (-TURN) + "deg)";
      back.style.opacity = "0";
      order.unshift(back);
      void back.offsetWidth;
      back.style.transition = "";
      layout();                                   /* fly in, others move back */
      back.style.zIndex = "30";
      rec.deckTimer = setTimeout(function () { if (el.isConnected) layout(); busy = false; }, DURATION);
    }

    /* Auto-slide: advance every 7s while idle on mobile; any pointer/key
       interaction restarts the 7s clock. Off for reduced motion / desktop. */
    const reducedDeck = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    let autoTimer = null;
    const stopAuto = function () { if (autoTimer) { clearInterval(autoTimer); autoTimer = null; } };
    const startAuto = function () {
      stopAuto();
      if (reducedDeck || !mq.matches) return;
      autoTimer = setInterval(function () {
        if (!el.isConnected || document.hidden || !mq.matches || busy) return;
        next();
      }, 7000);
    };
    const onPointerDown = function (e) { if (e.button === undefined || e.button === 0) startX = e.clientX; startAuto(); };
    const onPointerUp = function (e) {
      if (startX === null) return;
      const dx = e.clientX - startX;
      startX = null;
      if (!mq.matches) return;
      if (dx > 40) prev();                        /* swipe right: previous */
      else next();                                /* swipe left or tap: next */
    };
    const onPointerCancel = function () { startX = null; };
    const onKeyDown = function (e) {
      if (!mq.matches) return;
      startAuto();
      if (e.key === "ArrowRight") { e.preventDefault(); next(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
    };
    const onResize = function () { fitHeight(); if (!busy) layout(); };
    const onMq = function () { if (mq.matches) startAuto(); else stopAuto(); fitHeight(); layout(); };
    deck.addEventListener("pointerdown", onPointerDown);
    deck.addEventListener("pointerup", onPointerUp);
    deck.addEventListener("pointercancel", onPointerCancel);
    deck.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    if (mq.addEventListener) mq.addEventListener("change", onMq); else if (mq.addListener) mq.addListener(onMq);

    rec.cleanup = function () {
      deck.removeEventListener("pointerdown", onPointerDown);
      deck.removeEventListener("pointerup", onPointerUp);
      deck.removeEventListener("pointercancel", onPointerCancel);
      deck.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
      if (mq.removeEventListener) mq.removeEventListener("change", onMq); else if (mq.removeListener) mq.removeListener(onMq);
      stopAuto();
      clearAll();
    };

    cards.forEach(function (c) { c.style.transition = "none"; });
    fitHeight();
    layout();
    startAuto();
    requestAnimationFrame(function () {
      if (el.isConnected) cards.forEach(function (c) { c.style.transition = ""; });
    });
  }
  App.stopSliders = function () {
    (App._sliders || []).forEach(function (s) { clearInterval(s.id); clearTimeout(s.resume); clearTimeout(s.fallback); if (s.cleanup) s.cleanup(); });
    App._sliders = [];
  };
  App.startSliders = function () {
    App.stopSliders();
    const reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const cfMQ = window.matchMedia("(max-width:760px)");
    document.querySelectorAll(".course-slider.coverflow").forEach(function (el) { initCoverflow(el, reduced); }); /* active ≤760px; mq listener toggles */
    document.querySelectorAll(".review-slider.deck-slider").forEach(function (el) { initDeck(el); }); /* active ≤760px; mq listener toggles */
    if (reduced) return;
    document.querySelectorAll(".course-slider, .review-slider, .crs-slider, .shelf-track").forEach(function (el) {
      const isSlider = function () { return el.scrollWidth > el.clientWidth + 4; };
      if (!isSlider()) return;                       /* desktop grid — not a slider */
      if (el.classList.contains("coverflow")) return; /* handled by initCoverflow */
      if (el.classList.contains("deck-slider") && cfMQ.matches) return; /* handled by initDeck */
      const rec = { id: null, resume: null, fallback: null };
      App._sliders.push(rec);
      const run = function () {
        clearInterval(rec.id);
        rec.id = setInterval(function () {
          if (!el.isConnected) { clearInterval(rec.id); return; }
          const kids = el.children;
          if (document.hidden || el.matches(":focus-within") || !kids.length || !isSlider()) return;
          const base = el.getBoundingClientRect().left;
          let best = 0, min = Infinity;
          for (let k = 0; k < kids.length; k++) {
            const d = Math.abs(kids[k].getBoundingClientRect().left - base);
            if (d < min) { min = d; best = k; }
          }
          if (el.scrollLeft >= el.scrollWidth - el.clientWidth - 1) best = kids.length - 1; /* fully scrolled to the end */
          const next = (best + 1) % kids.length;
          const from = el.scrollLeft;
          const target = kids[next].getBoundingClientRect().left - base + from;
          if (Math.abs(target - from) < 2) return;
          el.scrollTo({ left: target, behavior: "smooth" });
          /* if smooth scrolling didn't take (unsupported/reduced), jump instead */
          clearTimeout(rec.fallback);
          rec.fallback = setTimeout(function () {
            if (el.isConnected && Math.abs(el.scrollLeft - from) < 2) el.scrollLeft = target;
          }, 600);
        }, 3500);
      };
      const pause = function () {
        clearInterval(rec.id);
        clearTimeout(rec.resume);
        clearTimeout(rec.fallback);
        rec.resume = setTimeout(run, 7000);           /* resume a while after the user stops swiping */
      };
      ["pointerdown", "touchstart", "wheel", "keydown"].forEach(function (ev) {
        el.addEventListener(ev, pause, { passive: true });
      });
      run();
    });
  };

  /* ---------------------- Nav configs ---------------------- */
  const NAV = {
    STUDENT: [
      { g: "Learn" },
      { k: "dashboard", icon: "home", l: "s.dashboard" },
      { k: "my-courses", icon: "book", l: "s.myCourses" },
      { k: "courses", icon: "grid", l: "nav.explore" },
      { k: "practice", icon: "checkCircle", l: "s.practice" },
      { k: "qbank", icon: "clipboard", l: "s.qbank" },
      { k: "demo-exams", icon: "file", l: "s.demo" },
      { k: "weekly-exams", icon: "calendar", l: "s.weekly" },
      { g: "Progress" },
      { k: "results", icon: "chart", l: "s.results" },
      { k: "score", icon: "target", l: "s.score" },
      { k: "leaderboard", icon: "trophy", l: "s.leaderboard" },
      { g: "Community" },
      { k: "live", icon: "video", l: "s.live" },
      { k: "qa", icon: "message", l: "s.forum" },
      { k: "notifications", icon: "bell", l: "s.notifications" },
      { g: "Account" },
      { k: "payments", icon: "card", l: "s.payments" },
      { k: "profile", icon: "settings", l: "st.settings" },
      { k: "support", icon: "help", l: "s.support" }
    ],
    TEACHER: [
      { g: "Teaching" },
      { k: "teacher", icon: "home", l: "t.dashboard" },
      { k: "assigned-courses", icon: "book", l: "t.courses" },
      { k: "content-manager", icon: "layers", l: "t.content" },
      { k: "notes-manager", icon: "file", l: "t.notes" },
      { g: "Assessment" },
      { k: "question-bank", icon: "clipboard", l: "t.qbank" },
      { k: "demo-builder", icon: "grid", l: "t.demo" },
      { k: "exam-manager", icon: "calendar", l: "t.exams" },
      { k: "evaluation", icon: "edit", l: "t.eval" },
      { g: "Students" },
      { k: "student-progress", icon: "users", l: "t.progress" },
      { k: "live-scheduler", icon: "video", l: "t.live" },
      { k: "forum-inbox", icon: "message", l: "t.forum" }
    ],
    MODERATOR: [
      { g: "Operations" },
      { k: "moderator", icon: "home", l: "m.dashboard" },
      { k: "batch-management", icon: "layers", l: "m.batches" },
      { k: "help-desk", icon: "help", l: "m.support" },
      { k: "payment-queue", icon: "card", l: "m.payments" }
    ],
    SUPER_ADMIN: [
      { g: "Overview" },
      { k: "admin", icon: "home", l: "a.dashboard" },
      { g: "Management" },
      { k: "user-management", icon: "users", l: "a.users" },
      { k: "staff-management", icon: "shield", l: "a.staff" },
      { k: "course-management", icon: "book", l: "a.courses" },
      { k: "enrollments", icon: "graduation", l: "a.enroll" },
      { k: "admin-payments", icon: "card", l: "a.payments" },
      { k: "coupons", icon: "tag", l: "a.coupons" },
      { g: "Content & Insight" },
      { k: "cms", icon: "grid", l: "a.cms" },
      { k: "reports", icon: "chart", l: "a.reports" },
      { k: "exam-oversight", icon: "file", l: "a.exams" },
      { k: "platform-settings", icon: "settings", l: "a.settings" },
      { k: "audit-log", icon: "eye2", l: "a.audit" }
    ]
  };
  App.NAV = NAV;

  /* ---------------------- Layout components ---------------------- */
  function brand(small) {
    return '<img class="brand-lockup' + (small ? ' sm' : '') + '" src="assets/ict-golpo.svg" width="340" height="96" alt="ICT গল্প">' +
      '<img class="brand-symbol" src="assets/favicon.svg" width="34" height="34" alt="ICT গল্প">';
  }
  function userMenu() {
    const u = App.state.user;
    return '<div class="relative tb-user">' +
      '<button class="row" id="avatar-btn" style="gap:9px;border:0;background:none;cursor:pointer" onclick="App.avatarTap(event)"' +
        ' aria-label="' + (u ? u.name : t("nav.profile")) + '" aria-haspopup="menu" aria-controls="userdd">' +
      '<span class="avatar">' + (u ? u.name[0] : "?") + '</span>' +
      '<span class="hide" style="display:none"></span></button>' +
      '<div class="dropdown" id="userdd">' +
      '<div style="padding:8px 12px"><b style="font-size:13.5px">' + (u ? u.name : "") + '</b><div class="tiny muted">' + (u ? u.email : "") + '</div>' +
      '<span class="badge blue" style="margin-top:6px">' + (u ? t("role." + u.role) : "") + '</span></div><div class="divider" style="margin:6px 0"></div>' +
      '<button onclick="App.openSettings()">' + ic("user") + t("nav.profile") + '</button>' +
      '<button onclick="App.go(\'notifications\')">' + ic("bell") + t("s.notifications") + '</button>' +
      '<div class="divider" style="margin:6px 0"></div>' +
      '<button onclick="App.logout()">' + ic("logout") + t("nav.logout") + '</button>' +
      '</div></div>';
  }
  App.toggleDD = function (e) { e.stopPropagation(); const d = document.getElementById("userdd"); if (d) d.classList.toggle("show"); };
  document.addEventListener("click", () => { const d = document.getElementById("userdd"); if (d) d.classList.remove("show"); });

  function topbar(title) {
    const unread = App.unreadCount();
    return '<header class="topbar">' +
      '<a class="brand topbar-brand" href="#/' + App.dashRoute() + '" aria-label="' + t("brand.name") + '">' + brand(true) + '</a>' +
      '<button class="btn-icon rail-toggle" onclick="App.toggleRail(this)" aria-controls="workspace-nav" aria-expanded="' + !compactRail + '" aria-label="' + t("x.sidebar") + '">' + ic("menu") + '</button>' +
      '<button class="btn-icon menu-btn" id="menu-btn" onclick="App.toggleSidebar()" aria-label="' + t("md.open") + '" aria-expanded="false" aria-controls="m-drawer">' + ic("menu") + '</button>' +
      '<strong class="workspace-title">' + title + '</strong>' +
      '<div class="grow"></div>' +
      '<button class="btn-icon tb-pref" title="' + t("x.language") + '" onclick="App.setLang(I18N.getLang()===\'bn\'?\'en\':\'bn\')" aria-label="' + t("x.language") + '">' + ic("translate") + '<span class="lang-badge">' + (I18N.getLang()==='bn'?'EN':'বাং') + '</span></button>' +
      '<button class="btn-icon tb-pref" title="' + t("x.theme") + '" onclick="App.toggleTheme()" aria-label="' + t("x.theme") + '">' + ic(App.state.theme === "dark" ? "sun" : "moon") + '</button>' +
      '<button class="btn-icon relative" title="' + t("s.notifications") + '" onclick="App.go(\'notifications\')" aria-label="' + t("s.notifications") + (unread ? " · " + unread : "") + '">' + ic("bell") +
        (unread ? '<span class="nt-dot">' + window.n_(unread > 9 ? "9+" : unread) + '</span>' : '') + '</button>' +
      userMenu() + '</header>';
  }
  /* ---------------------- Mobile menu drawer (≤960px, all roles) ---------------------- */
  /* pages that belong to a menu item, so the item stays highlighted on its sub-pages */
  const PARENT = { chapters: "my-courses", chapter: "my-courses", lesson: "my-courses", "practice-run": "practice", "practice-set": "practice", extra: "practice", cq: "practice",
    course: "courses", preview: "courses",
    exam: "weekly-exams", result: "results", review: "results", "qa-thread": "qa", "notification-settings": "notifications", settings: "profile", help: "support",
    payment: "payments", checkout: "payments", gateway: "payments" };
  App.navKey = function (route) { return PARENT[route] || route; };
  /* live counts shown next to menu items */
  function navCounts(role) {
    const u = App.state.user, c = {}; if (!u) return c;
    c.notifications = App.unreadCount();
    if (role === "STUDENT") {
      c.qa = DB.threads.filter(th => th.authorId === u.id && !(th.status === "answered" || th.solvedReplyId)).length;
      c.payments = DB.payments.filter(p => p.studentId === u.id && (p.status === "PENDING" || p.status === "REFUND_REQUESTED")).length;
      c.support = (DB.supportReports || []).filter(r => r.userId === u.id && r.status !== "resolved" && r.reply).length;
    } else {
      const payQ = DB.payments.filter(p => p.status === "PENDING" || p.status === "REFUND_REQUESTED").length;
      c["payment-queue"] = c["admin-payments"] = payQ;
      c["help-desk"] = (DB.supportReports || []).filter(r => r.status !== "resolved").length;
      c.evaluation = (DB.cqScripts || []).filter(s => s.status !== "evaluated" && (role !== "TEACHER" || s.assignedTo === u.id)).length;
      c["forum-inbox"] = DB.threads.filter(th => !(th.status === "answered" || th.solvedReplyId)).length;
    }
    return c;
  }
  function drawer(role, route) {
    const u = App.state.user; if (!u) return "";
    const key = App.navKey(route), counts = navCounts(role), n = window.n_;
    const bnLang = I18N.getLang() === "bn", dark = App.state.theme === "dark";
    const prefs = '<div class="md-prefs">' +
      pref(ic("translate"), t("x.language"), [["en", "English", !bnLang, "App.pref('lang','en')"], ["bn", "বাংলা", bnLang, "App.pref('lang','bn')"]]) +
      pref(ic(dark ? "moon" : "sun"), t("x.theme"), [["light", ic("sun"), !dark, "App.pref('theme','light')", t("x.light")], ["dark", ic("moon"), dark, "App.pref('theme','dark')", t("x.dark")]]) +
      '</div>';
    const logout = '<div class="md-signout"><small>' + fillSigned(u.email || u.name) + '</small>' +
      '<button type="button" class="btn btn-outline btn-block md-logout" onclick="App.closeDrawer(true);App.confirm(window.t(\'st.signoutQ\'),function(){App.logout()},{title:window.t(\'nav.logout\'),yes:window.t(\'nav.logout\')})">' + ic("logout") + t("nav.logout") + '</button></div>';
    const closeBtn = '<button class="btn-icon md-x" onclick="App.closeDrawer()" aria-label="' + t("md.close") + '">' + ic("close") + '</button>';
    const backdrop = '<div class="md-backdrop" id="md-backdrop" onclick="App.closeDrawer()"></div>';
    if (role === "STUDENT") return backdrop + studentDrawer(u, route, key, counts, n, prefs, logout, closeBtn);

    let list = "";
    (NAV[role] || []).forEach(it => {
      if (it.g) { list += '<div class="md-group">' + t("ng." + it.g, it.g) + '</div>'; return; }
      const on = key === it.k, cnt = counts[it.k];
      list += '<button class="md-item' + (on ? " on" : "") + '"' + (on ? ' aria-current="page"' : '') + ' onclick="App.closeDrawer(true);App.go(\'' + it.k + '\')">' + ic(it.icon) +
        '<span class="grow">' + t(it.l) + '</span>' + (cnt ? '<span class="md-count" aria-label="' + n(cnt) + '">' + n(cnt > 99 ? "99+" : cnt) + '</span>' : '') + '</button>';
    });
    return backdrop +
      '<aside class="m-drawer" id="m-drawer" inert role="dialog" aria-modal="true" aria-label="' + t("md.title") + '" aria-hidden="true">' +
        '<div class="md-head"><button class="md-user" onclick="App.closeDrawer(true);App.go(\'profile\')" aria-label="' + t("nav.profile") + '">' +
          '<span class="avatar">' + (u.name || "?")[0] + '</span><span class="md-who"><b>' + u.name + '</b><small>' + u.email + '</small><small class="md-sub">' + t("role." + u.role) + '</small></span></button>' +
          closeBtn + '</div>' +
        '<nav class="md-list" aria-label="' + t("md.title") + '">' + list + '</nav>' +
        '<div class="md-foot">' + prefs +
          '<button class="md-item" onclick="App.closeDrawer(true);App.go(\'profile\')">' + ic("settings") + '<span class="grow">' + t("st.settings") + '</span></button>' +
          logout + '</div></aside>';
  }
  /* student drawer: two panels in one sheet — "main" (destinations not in the bottom nav) and "settings"
     (the Settings page merged in). Flat rows on the glass, no cards. */
  const SETTINGS_ROUTES = ["profile", "settings", "notification-settings"];
  function studentDrawer(u, route, key, counts, n, prefs, logout, closeBtn) {
    const en = App.myEnrollments()[0], b = en && DB.batches.find(x => x.id === en.batchId), c = en && App.course(en.courseId);
    const sub = c ? (c.code || c.title) + (b ? " · " + I18N.field(b, "name") : "") : t("md.noCourse");
    const hash = String(location.hash || "").replace(/^#\/?/, "");
    /* ☰ always opens the main menu; the Settings panel opens only when asked for (Settings row, header,
       avatar → Profile, "← Settings" on settings pages). On a settings page the Settings row is highlighted. */
    const panel = "main", onSettingsPage = SETTINGS_ROUTES.indexOf(route) > -1;
    const go = k => 'onclick="App.closeDrawer(true);App.go(\'' + k + '\')"';
    const badge = k => counts[k] ? '<span class="md-count" aria-label="' + n(counts[k]) + '">' + n(counts[k] > 99 ? "99+" : counts[k]) + '</span>' : '';
    const row = (k, icon, label, o) => { o = o || {}; const on = o.on != null ? o.on : key === k;
      return '<button class="md-item' + (on ? " on" : "") + (o.cls ? " " + o.cls : "") + '"' + (on ? ' aria-current="page"' : '') + ' ' + (o.click || go(k)) + '>' + ic(icon) +
        '<span class="grow">' + label + '</span>' + (o.val ? '<span class="md-val">' + o.val + '</span>' : '') + badge(k) +
        (o.chev ? '<span class="md-chev" aria-hidden="true">' + ic("chevronRight") + '</span>' : '') + '</button>'; };
    const grp = l => '<div class="md-group">' + l + '</div>';
    const at = h => hash === h;
    const vp = Object.assign({ q: "480" }, App.store.get("videoPrefs", {}) || {});
    const lbPref = ((u.profile || {}).leaderboard) || "full";
    const toSettings = 'onclick="App.drawerPanel(\'settings\')" aria-haspopup="true"';

    const main = grp(t("md.gProgress")) +
        row("results", "chart", t("s.results")) + row("leaderboard", "trophy", t("s.leaderboard")) + row("score", "target", t("s.score")) +
      grp(t("md.gMore")) +
        row("live", "video", t("s.live")) + row("demo-exams", "file", t("s.demo")) +
      grp(t("ng.Account")) +
        row("payments", "card", t("s.payments")) +
        row("", "user", t("md.profSet"), { on: onSettingsPage, click: toSettings, chev: true }) +
        row("support", "help", t("s.support"));
    const set = grp(t("md.gProfile")) +
        row("settings/profile", "user", t("st.editProfile"), { on: at("settings/profile") }) +
        row("settings/password", "lock", t("st.password"), { on: at("settings/password") }) +
      grp(t("st.gPrefs")) +
        row("notification-settings", "bell", t("nt.settings"), { on: route === "notification-settings" }) +
        row("settings/video", "video", t("st.video"), { on: at("settings/video"), val: vp.q === "a" ? t("vp.audioShort") : n(vp.q) + "p" }) +
        row("settings/display", "sliders", t("md.textSize"), { on: at("settings/display"), val: t("st.ts_" + App.store.get("textSize", "m")) }) +
        row("settings/privacy", "eye", t("lb.privacy"), { on: at("settings/privacy"), val: t("lb.opt_" + lbPref) }) +
      grp(t("md.gAbout")) +
        row("settings/policies", "file", t("st.policies"), { on: at("settings/policies") }) +
        row("settings/about", "info", t("st.about"), { on: at("settings/about") });

    return '<aside class="m-drawer md-2p" id="m-drawer" inert role="dialog" aria-modal="true" aria-label="' + t("md.title") + '" aria-hidden="true" data-panel="' + panel + '" data-initial="' + panel + '">' +
      '<div class="md-panels">' +
        '<section class="md-panel md-p-main"' + (panel === "main" ? '' : ' inert') + '>' +
          '<div class="md-head"><button class="md-user" ' + toSettings + ' aria-label="' + t("md.profSet") + '">' +
            '<span class="avatar">' + (u.name || "?")[0] + '</span><span class="md-who"><b>' + u.name + '</b><small class="md-sub">' + sub + '</small></span></button>' + closeBtn + '</div>' +
          '<nav class="md-list" aria-label="' + t("md.title") + '">' + main + '</nav>' +
          '<div class="md-foot">' + prefs + logout + '</div>' +
        '</section>' +
        '<section class="md-panel md-p-set" aria-label="' + t("md.profSet") + '"' + (panel === "settings" ? '' : ' inert') + '>' +
          '<div class="md-head md-head-set"><button class="btn-icon md-back" onclick="App.drawerPanel(\'main\')" aria-label="' + t("md.back") + '">' + ic("arrowLeft") + '</button>' +
            '<h2 class="md-title">' + t("md.profSet") + '</h2>' + closeBtn + '</div>' +
          '<nav class="md-list" aria-label="' + t("md.profSet") + '">' + profileBlock(u) + set + '</nav>' +
          '<div class="md-foot">' + row("settings/delete", "trash", t("st.delete"), { on: at("settings/delete"), cls: "md-out" }) + '</div>' +
        '</section>' +
      '</div></aside>';
  }
  /* the student's profile, shown at the top of the Profile & settings panel (flat — no card) */
  function profileBlock(u) {
    const p = u.profile || {}, n = window.n_, esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, "");
    const done = DB.lessonProgress.filter(x => x.userId === u.id && x.done).length;
    const mine = DB.results.filter(r => r.studentId === u.id && !r.practice);
    const pub = mine.filter(r => r.state === "PUBLISHED" && r.maxTotal);
    const avg = pub.length ? Math.round(pub.reduce((a, r) => a + r.total / r.maxTotal * 100, 0) / pub.length) : null;
    const line2 = [p.school, p.hscYear ? "HSC " + n(p.hscYear) : ""].filter(Boolean).join(" · ");
    return '<div class="md-profile">' +
        '<span class="avatar md-pav" aria-hidden="true">' + esc((u.name || "?")[0]) + '</span>' +
        '<div class="md-pinfo"><b>' + esc(u.name) + '</b><small>' + esc(u.email) + (u.phone ? ' · ' + esc(u.phone) : '') + '</small>' +
          (line2 ? '<small>' + esc(line2) + '</small>' : '') + '</div></div>' +
      '<div class="md-pstats">' +
        '<div><b>' + n(done) + '</b><span>' + t("st.lessonsDone") + '</span></div>' +
        '<div><b>' + n(mine.length) + '</b><span>' + t("st.exams") + '</span></div>' +
        '<div><b>' + (avg == null ? "—" : n(avg) + "%") + '</b><span>' + t("st.avg") + '</span></div></div>';
  }
  /* switch the student drawer between its two panels */
  App.drawerPanel = function (name, noFocus) {
    const d = document.getElementById("m-drawer");
    if (!d || !d.classList.contains("md-2p")) return;
    name = name === "settings" ? "settings" : "main";
    d.setAttribute("data-panel", name);
    const main = d.querySelector(".md-p-main"), set = d.querySelector(".md-p-set");
    if (main) main.inert = name !== "main";
    if (set) set.inert = name !== "settings";
    if (!noFocus) setTimeout(function () {
      const f = name === "settings" ? set && set.querySelector(".md-back") : main && main.querySelector(".md-list [aria-haspopup]");
      if (f) f.focus();
    }, 40);
  };
  /* "Profile / Settings" entry points: the drawer's Settings panel on phones, the Settings page elsewhere */
  /* phones (student): avatar → Profile & settings panel; elsewhere the account dropdown */
  App.avatarTap = function (e) {
    const d = document.getElementById("m-drawer");
    if (window.innerWidth <= 960 && d && d.classList.contains("md-2p")) { e.stopPropagation(); App.openDrawer("settings"); }
    else App.toggleDD(e);
  };
  App.openSettings = function () {
    const d = document.getElementById("m-drawer");
    if (window.innerWidth <= 960 && d && d.classList.contains("md-2p")) App.openDrawer("settings");
    else App.go("profile");
  };
  const fillSigned = who => t("md.signedAs").replace("{who}", String(who).replace(/[&<>"']/g, ""));
  function pref(icon, label, opts) {
    return '<div class="md-pref"><span class="md-pref-l">' + icon + '<span>' + label + '</span></span>' +
      '<div class="md-seg" role="group" aria-label="' + label + '">' + opts.map(o =>
        '<button type="button" aria-pressed="' + o[2] + '" class="' + (o[2] ? "on" : "") + '"' + (o[4] ? ' aria-label="' + o[4] + '"' : '') +
        ' onclick="' + o[3] + '">' + o[1] + '</button>').join("") + '</div></div>';
  }
  /* change language/theme from the drawer and keep the drawer open (no slide-in replay) */
  App.pref = function (kind, v) {
    if (kind === "lang") { if (I18N.getLang() === v) return; window.I18N.setLang(v); }
    else { if (App.state.theme === v) return; App.setTheme(v); }
    const d0 = document.getElementById("m-drawer"), panel = d0 && d0.getAttribute("data-panel");
    App.render();
    const d = document.getElementById("m-drawer"), b = document.getElementById("md-backdrop");
    if (d) { d.style.transition = "none"; if (b) b.style.transition = "none"; App.openDrawer(panel); void d.offsetWidth; d.style.transition = ""; if (b) b.style.transition = ""; }
  };
  const FOCUSABLE = 'button:not([disabled]),a[href],input,select,textarea,[tabindex]:not([tabindex="-1"])';
  App.openDrawer = function (panel) {
    const d = document.getElementById("m-drawer"), b = document.getElementById("md-backdrop"), btn = document.getElementById("menu-btn");
    if (!d) return;
    if (d.classList.contains("md-2p")) App.drawerPanel(panel || d.getAttribute("data-initial"), true);
    d.classList.add("show"); if (b) b.classList.add("show");
    d.inert = false;
    d.setAttribute("aria-hidden", "false"); d.style.transform = "";
    if (btn) btn.setAttribute("aria-expanded", "true");
    document.body.classList.add("md-open");
    const live = d.querySelector(".md-panel:not([inert])") || d;
    const cur = live.querySelector(".md-item.on");
    if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: "nearest" });
    setTimeout(() => { const x = live.querySelector(".md-x"); if (x) x.focus(); }, 60);
  };
  /* navigating = true when an item was chosen: skip returning focus to the button */
  App.closeDrawer = function (navigating) {
    const d = document.getElementById("m-drawer"), b = document.getElementById("md-backdrop"), btn = document.getElementById("menu-btn");
    if (!d || !d.classList.contains("show")) return;
    d.classList.remove("show"); if (b) b.classList.remove("show");
    d.inert = true;
    d.setAttribute("aria-hidden", "true"); d.style.transform = "";
    if (btn) { btn.setAttribute("aria-expanded", "false"); if (!navigating) btn.focus(); }
    document.body.classList.remove("md-open");
  };
  App.toggleSidebar = function () {
    const d = document.getElementById("m-drawer");
    if (d && d.classList.contains("show")) App.closeDrawer(); else App.openDrawer();
  };
  /* keyboard: Escape closes, Tab stays inside the open drawer */
  document.addEventListener("keydown", function (e) {
    const d = document.getElementById("m-drawer");
    if (!d || !d.classList.contains("show")) return;
    if (e.key === "Escape") { e.preventDefault(); App.closeDrawer(); return; }
    if (e.key !== "Tab") return;
    const f = Array.prototype.filter.call(d.querySelectorAll(FOCUSABLE), el => el.offsetParent !== null && !el.closest("[inert]"));
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  /* swipe right to close (the drawer comes in from the right) */
  (function () {
    let x0 = null, y0 = 0, dx = 0, el = null, t0 = 0, vx = 0, lastX = 0, lastT = 0;
    const bd = () => document.getElementById("md-backdrop");
    document.addEventListener("touchstart", function (e) {
      el = e.target.closest && e.target.closest(".m-drawer.show");
      if (!el) { x0 = null; return; }
      x0 = lastX = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; vx = 0; t0 = lastT = Date.now();
    }, { passive: true });
    document.addEventListener("touchmove", function (e) {
      if (x0 == null || !el) return;
      const x = e.touches[0].clientX, now = Date.now();
      dx = x - x0;
      if (Math.abs(e.touches[0].clientY - y0) > Math.abs(dx)) return;     /* vertical scroll wins */
      if (now > lastT) { vx = (x - lastX) / (now - lastT); lastX = x; lastT = now; }
      if (dx > 0) {
        el.style.transition = "none"; el.style.transform = "translate3d(" + dx + "px,0,0)";
        const b = bd(); if (b) { b.style.transition = "none"; b.style.opacity = String(Math.max(0, 1 - dx / el.offsetWidth)); }
      }
    }, { passive: true });
    document.addEventListener("touchend", function () {
      if (x0 == null || !el) return;
      el.style.transition = "";
      const b = bd(); if (b) { b.style.transition = ""; b.style.opacity = ""; }
      if (dx > 20 && vx > 0.45) dx = 999;                                   /* a quick flick closes */
      if (dx > 70 && el.getAttribute("data-panel") === "settings") { el.style.transform = ""; App.drawerPanel("main"); }   /* swipe = back */
      else if (dx > 70) App.closeDrawer(); else el.style.transform = "";
      x0 = null; el = null;
    });
  })();
  /* closing on resize to desktop, and the body lock never outlives a render */
  window.addEventListener("resize", function () { if (window.innerWidth > 1024) App.closeDrawer(true); });

  let compactRail = App.store.get("compactRail", false);
  App.toggleRail = function (button) {
    compactRail = !compactRail;
    button.closest(".shell").classList.toggle("compact-rail", compactRail);
    button.setAttribute("aria-expanded", String(!compactRail));
    App.store.set("compactRail", compactRail);
  };
  function sidebar(role, route) {
    const items = NAV[role] || [];
    let html = '<nav id="workspace-nav" class="sidebar" aria-label="' + t("md.tabs") + '"><a class="brand" href="#/' + App.dashRoute() + '" aria-label="' + t("brand.name") + '">' + brand() + '</a>';
    items.forEach(it => {
      if (it.g) { html += '<div class="nav-group">' + t("ng." + it.g, it.g) + '</div>'; return; }
      const on = App.navKey(route) === it.k;
      const label = t(it.l);
      html += '<a class="nav' + (on ? ' on" aria-current="page' : '') + '" href="#/' + it.k + '" title="' + label + '" aria-label="' + label + '">' + ic(it.icon) + '<span>' + label + '</span></a>';
    });
    html += '</nav>';
    return html;
  }

  const SHORT = {
    teacher: "bn.home", "assigned-courses": "bn.courses", "content-manager": "bn.lessons", "notes-manager": "bn.notes",
    moderator: "bn.home", "batch-management": "bn.batches", "help-desk": "bn.support", "payment-queue": "bn.payments",
    admin: "bn.home", "user-management": "bn.users", "staff-management": "bn.staff", "course-management": "bn.courses"
  };
  function bnBtn(it, route) {
    const active = route === it.k;
    return '<button class="bn' + (active ? ' on" aria-current="page' : '') +
      '" onclick="App.go(\'' + it.k + '\')">' + ic(it.icon) + '<span>' + t(SHORT[it.k] || it.l) + '</span></button>';
  }
  function bottomNav(role, route) {
    const primary = (NAV[role] || []).filter(i => !i.g).slice(0, 4);
    if (role === "STUDENT") {
      /* Home · Courses · Practice · Exams · Q&A — everything else is in the ☰ menu */
      const pick = [["dashboard", "home", "bn.home", ["dashboard"]], ["my-courses", "book", "bn.courses", ["my-courses", "courses", "course", "chapters", "chapter", "lesson"]],
        ["practice", "checkCircle", "bn.practice", ["practice", "practice-run", "practice-set", "qbank", "cq", "extra"]],
        ["weekly-exams", "calendar", "bn.exams", ["weekly-exams", "exam", "demo-exams", "result"]], ["qa", "message", "bn.qa", ["qa", "qa-thread"]]];
      const qaOpen = navCounts(role).qa || 0;
      return '<nav class="bottom-nav student-dock" aria-label="' + t("md.tabs") + '">' + pick.map(p => {
        const on = p[3].indexOf(route) > -1;
        const badge = p[0] === "qa" && qaOpen ? '<span class="nt-dot" aria-hidden="true">' + window.n_(qaOpen > 9 ? "9+" : qaOpen) + '</span>' : "";
        return '<button class="bn ' + (on ? "on" : "") + '"' + (on ? ' aria-current="page"' : '') + ' onclick="App.go(\'' + p[0] + '\')"' + (badge ? ' aria-label="' + t(p[2]) + ' · ' + window.n_(qaOpen) + '"' : '') + '>' + '<span class="bn-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-' + ({home:"home",book:"find",checkCircle:"practice",calendar:"trophy",message:"chat"}[p[1]]) + '"/></svg>' + badge + '</span><span>' + t(p[2]) + '</span></button>';
      }).join("") + '</nav>';
    }
    return '<nav class="bottom-nav" aria-label="' + t("md.tabs") + '">' + primary.map(it => bnBtn(it, route)).join("") + '</nav>';
  }

  App.attrRoute = route => String(route).replace(/[^a-z0-9-]/gi, "");
  function appLayout(route, body) {
    const role = App.state.role;
    const current = NAV[role]?.find(it => it.k === App.navKey(route));
    return '<div class="shell' + (compactRail ? ' compact-rail' : '') + '" data-role="' + role + '" data-view="' + App.attrRoute(route) + '">' + sidebar(role, route) +
      '<div class="main">' + topbar(current ? t(current.l) : t("brand.short")) + '<main class="content">' + body + '</main></div>' +
      bottomNav(role, route) + drawer(role, route) + '</div>';
  }

  function publicLayout(route, body) {
    const authed = !!App.state.user;
    const u = App.state.user;
    const links = [["home", "nav.home"], ["courses", "nav.courses"], ["about", "nav.about"], ["contact", "nav.contact"]];
    const active = route === "course" ? "courses" : route;
    return '<header class="pub-header"><div class="inner">' +
      '<a class="brand" href="#/home" aria-label="' + t("brand.name") + '">' + brand(true) + '</a>' +
      '<nav class="pub-nav">' + links.map(([key, label]) => '<a href="#/' + key + '"' +
        (active === key ? ' aria-current="page"' : '') + '>' + t(label) + '</a>').join("") + '</nav>' +
      '<div class="row pub-head-actions">' +
      (authed
        ? '<button class="btn btn-primary btn-sm pub-get-started" onclick="App.go(\'dashboard\')">' + t("nav.dashboard") + '</button>'
        : '<button class="btn btn-primary btn-sm pub-get-started" onclick="App.go(\'signup\')">' + t("w.getStarted") + '</button>') +
      '<button class="btn-icon pub-lang" title="' + t("x.language") + '" onclick="App.setLang(I18N.getLang()===\'bn\'?\'en\':\'bn\')" aria-label="' + t("x.language") + '">' + ic("translate") + '<span class="lang-badge">' + (I18N.getLang()==='bn'?'EN':'বাং') + '</span></button>' +
      '<button class="btn-icon pub-theme" onclick="App.toggleTheme()" title="' + t("x.theme") + '" aria-label="' + t("x.theme") + '">' + ic(App.state.theme === "dark" ? "sun" : "moon") + '</button>' +
      (authed
        ? '<div class="relative"><button class="avatar-btn" onclick="App.toggleDD(event)" aria-label="' + t("nav.dashboard") + '">' + u.name[0] + '</button>' +
          '<div class="dropdown" id="userdd">' +
          '<div style="padding:8px 12px"><b style="font-size:13.5px">' + u.name + '</b><div class="tiny muted">' + u.email + '</div></div>' +
          '<div class="divider" style="margin:6px 0"></div>' +
          '<button onclick="App.go(\'dashboard\')">' + ic("home") + t("nav.dashboard") + '</button>' +
          '<button onclick="App.go(\'profile\')">' + ic("user") + t("nav.profile") + '</button>' +
          '<div class="divider" style="margin:6px 0"></div>' +
          '<button onclick="App.logout()">' + ic("logout") + t("nav.logout") + '</button>' +
          '</div></div>'
        : '<button class="btn btn-ghost btn-sm pub-auth" onclick="App.go(\'login\')">' + t("nav.login") + '</button>' +
          '<button class="btn btn-primary btn-sm pub-auth" onclick="App.go(\'signup\')">' + t("nav.signup") + '</button>') +
      '<button class="btn-icon pub-burger" aria-expanded="false" aria-controls="pub-drawer" onclick="App.togglePubDrawer()" aria-label="' + t("md.title") + '">' + ic("menu") + '</button>' +
      '</div></div></header>' +
      pubDrawer(route, authed) +
      '<main>' + body + '</main>' + publicFooter(["courses", "about", "contact", "faq"].includes(active));
  }
  function drawerThemeLabel() {
    return ic(App.state.theme === "dark" ? "moon" : "sun") + t("x.theme") +
      '<span>' + t(App.state.theme === "dark" ? "x.dark" : "x.light") + '</span>';
  }
  App.toggleDrawerTheme = function (button) {
    App.setTheme(App.state.theme === "dark" ? "light" : "dark");
    button.innerHTML = drawerThemeLabel();
    document.querySelector(".pub-theme").innerHTML = ic(App.state.theme === "dark" ? "sun" : "moon");
  };
  function pubDrawer(route, authed) {
    const links = [
      ["home", "nav.home", "home"], ["courses", "nav.courses", "book"],
      ["about", "nav.about", "info"], ["contact", "nav.contact", "mail"], ["faq", "nav.faq", "help"]
    ];
    return '<div class="pub-backdrop" id="pub-backdrop" onclick="App.togglePubDrawer()"></div>' +
      '<aside class="pub-drawer" id="pub-drawer" inert role="dialog" aria-modal="true" aria-label="' + t("md.title") + '">' +
      '<div class="between mb">' +
      '<a class="brand" style="display:flex;align-items:center;gap:10px;cursor:pointer" href="#/home">' + brand(true) + '</a>' +
      '<button class="btn-icon" onclick="App.togglePubDrawer()" aria-label="' + t("a.close") + '">' + ic("close") + '</button></div>' +
      '<nav class="drawer-nav">' + links.map(l =>
        '<a class="' + (route === l[0] ? "on" : "") + '" href="#/' + l[0] + '">' + ic(l[2]) + t(l[1]) + '</a>').join("") + '</nav>' +
      '<button class="drawer-theme mt-s" onclick="App.toggleDrawerTheme(this)">' + drawerThemeLabel() + '</button>' +
      '<div class="divider"></div>' +
      (authed
        ? '<button class="btn btn-primary btn-block" onclick="App.go(\'dashboard\')">' + ic("home") + t("nav.dashboard") + '</button>' +
          '<button class="btn btn-outline btn-block mt-s" onclick="App.go(\'profile\')">' + ic("user") + t("nav.profile") + '</button>' +
          '<button class="btn btn-ghost btn-block mt-s" onclick="App.logout()">' + ic("logout") + t("nav.logout") + '</button>'
        : '<button class="btn btn-primary btn-block" onclick="App.go(\'login\')">' + ic("logIn") + t("nav.login") + '</button>' +
          '<button class="btn btn-outline btn-block mt-s" onclick="App.go(\'signup\')">' + ic("user") + t("nav.signup") + '</button>') +
      '</aside>';
  }
  App.togglePubDrawer = function () {
    const d = document.getElementById("pub-drawer"), b = document.getElementById("pub-backdrop");
    if (!d || !d.inert) return App.closePubDrawer();
    d.inert = false;
    d.classList.add("show");
    b.classList.add("show");
    document.querySelector(".pub-burger").setAttribute("aria-expanded", "true");
    d.querySelector("button").focus({ preventScroll: true });
  };
  App.closePubDrawer = function () {
    const d = document.getElementById("pub-drawer"), b = document.getElementById("pub-backdrop");
    if (!d || d.inert) return;
    d.inert = true;
    d.classList.remove("show");
    b.classList.remove("show");
    const opener = document.querySelector(".pub-burger");
    opener.setAttribute("aria-expanded", "false");
    opener.focus({ preventScroll: true });
  };
  window.addEventListener("resize", () => {
    if (App.isMobile()) return;
    App.closePubDrawer();
    if (document.querySelector(".lesson-drawer.show")) App.student.closeLessonDrawer();
    if (location.hash === "#/welcome") location.replace("#/home");
  });
  document.addEventListener("click", e => {
    if (e.target.closest(".pub-drawer a[href]")) App.closePubDrawer();
  });
  // The topmost dialog owns Escape and Tab, even when opened from another panel.
  document.addEventListener("keydown", e => {
    if (e.key !== "Tab" && e.key !== "Escape") return;
    const dialog = document.querySelector("#app-modal.show") ||
      document.querySelector(".pub-drawer.show,.lesson-drawer.show");
    if (!dialog) return;
    if (e.key === "Escape") {
      e.stopPropagation();
      e.preventDefault();
      if (dialog.id === "app-modal") App.closeModal();
      else if (dialog.id === "lesson-drawer") App.student.closeLessonDrawer();
      else App.closePubDrawer();
      return;
    }
    const controls = [...dialog.querySelectorAll(FOCUSABLE)].filter(el =>
      el.getClientRects().length && !el.closest("[inert]") && !el.disabled);
    const first = controls[0], last = controls.at(-1);
    if (first && (!dialog.contains(document.activeElement) || document.activeElement === (e.shiftKey ? first : last))) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
  }, true);
  App.backToTop = function () {
    document.querySelector(".pub-header .brand").focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  App.paymentLogos = {
    bkash: '<img src="assets/img/payments/bkash.png" alt="bKash">',
    nagad: '<img src="assets/img/payments/nagad.png" alt="Nagad">',
    rocket: '<img src="assets/img/payments/rocket.png" alt="Rocket">',
    card: '<img src="assets/img/payments/visa.png" alt="Visa"><img src="assets/img/payments/master.png" alt="Mastercard">'
  };
  function publicFooter(compact) {
    const s = DB.settings || {}, pay = s.payments || {};
    const links = items => items.map(([route, key]) => '<a href="#/' + route + '">' + t(key) + '</a>').join("");
    const explore = links([["home", "nav.home"], ["courses", "nav.courses"], ["about", "nav.about"]]);
    const help = links([["faq", "nav.faq"], ["contact", "nav.contact"]]);
    const policies = links([["privacy", "ft.privacy"], ["terms", "ft.terms"], ["refund", "ft.refund"]]);
    const group = (title, items) => '<details><summary>' + t(title) + ic("chevronDown") + '</summary>' + items + '</details>';
    const methods = pay.gateway === "SSLCommerz" ? '<div class="foot-pay">' +
      '<img src="assets/sslcommerz.png" width="448" height="86" alt="SSLCommerz">' +
      '<span class="foot-logos">' + Object.values(App.paymentLogos).join("") + '</span></div>' : '';
    return '<footer class="pub-footer' + (compact ? ' catalog-footer' : '') + '">' +
      '<svg class="foot-wave" viewBox="0 0 1440 64" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
      '<path fill="var(--foot-bg)" stroke="var(--wave-edge)" vector-effect="non-scaling-stroke" ' +
      'd="M-8 14C420 92 905 -34 1448 28V72H-8Z"/></svg>' +
      '<div class="inner"><div class="foot-grid">' +
      '<div class="foot-contact"><a class="foot-brand" href="#/home">' + brand() + '</a>' +
      (s.supportEmail ? '<a href="mailto:' + s.supportEmail + '">' + ic("mail") + s.supportEmail + '</a>' : '') +
      (s.supportHours ? '<div class="foot-hours">' + ic("clock") + I18N.hours(s.supportHours) + '</div>' : '') + '</div>' +
      '<div class="foot-col"><h2>' + t("ft.explore") + '</h2>' + explore + '</div>' +
      '<div class="foot-col"><h2>' + t("ft.support") + '</h2>' + help + '</div>' +
      '<div class="foot-col"><h2>' + t("ft.policies") + '</h2>' + policies + '</div>' +
      '<div class="foot-folds">' + group("ft.explore", explore) + group("ft.support", help) + group("ft.policies", policies) + '</div>' +
      '<button type="button" class="foot-top" aria-label="' + t("ft.top") + '" title="' + t("ft.top") + '" onclick="App.backToTop()">' + ic("arrowRight") + '</button></div>' +
      '<div class="foot-bottom"><div class="foot-copy">© ' + window.n_(new Date().getFullYear()) + ' ' + t("brand.name") + '</div>' + methods +
      '</div></div></footer>';
  }

  function authLayout(route, body) {
    return '<div class="auth-shell">' +
      '<div class="row auth-bar">' +
      '<a class="brand" style="display:flex;align-items:center;gap:10px;cursor:pointer" href="#/home">' + brand(true) + '</a>' +
      '<div class="row" style="gap:8px">' +
      '<button class="btn-icon" title="' + t("x.language") + '" onclick="App.setLang(I18N.getLang()===\'bn\'?\'en\':\'bn\')" aria-label="' + t("x.language") + '">' + ic("translate") + '<span class="lang-badge">' + (I18N.getLang()==='bn'?'EN':'বাং') + '</span></button>' +
      '<button class="btn-icon" title="' + t("x.theme") + '" onclick="App.toggleTheme()">' + ic(App.state.theme === "dark" ? "sun" : "moon") + '</button>' +
      '</div></div>' +
      '<div class="grow auth-body">' +
      '<div class="auth-panel">' + body + '</div></div></div>';
  }

  /* ---------------------- Render ---------------------- */
  /* post-render hooks: run after #root is replaced (size-dependent layout, etc.) */
  App._postRender = [];
  App.afterRender = function (fn) { App._postRender.push(fn); };

  App.render = function () {
    App.stopCountdown();
    App.stopSliders();
    App.stopCourseCta();
    const parts = parseHash();
    const route = parts[0] || "home";
    const params = parts.slice(1);

    /* ---- auth-based routing ---- */
    if (App.state.user) {
      /* signed-in users never see the welcome screen or the public homepage */
      if (route === "welcome" || route === "home") { location.replace("#/" + App.dashRoute()); return; }
    } else if (route === "home" && App.isMobile() && !App.seenWelcome()) {
      /* signed-out mobile visitors get the welcome screen first */
      location.replace("#/welcome"); return;
    }

    /* the forum is a student-only area — old public links go to Q&A or login */
    if (route === "forum") { location.replace("#/" + (App.state.user ? "qa" : "login")); return; }

    if (!App.Views[route]) { show(notFound(route)); return; }

    /* ---- mobile welcome screen (full-screen, no chrome) ---- */
    if (route === "welcome") {
      if (App.isMobile()) { show(App.Views.welcome()); return; }
      location.replace("#/home"); return;
    }

    /* signed-out visitors on a private page log in first, then land back on it */
    if (!isPublicRoute(route) && !App.state.user) { App.sess.set("next", parts.join("/")); location.replace("#/login"); return; }

    const body = App.Views[route](params) || "";
    if (AUTH_ROUTES.indexOf(route) !== -1 || route === "gateway") { show(authLayout(route, body)); return; }
    /* catalog + course details live in the student shell when signed in */
    if (isPublicRoute(route) && !(App.state.user && SHARED.indexOf(route) !== -1)) {
      show(publicLayout(route, body));
      if (route === "home") { App.startCountdown(); App.startSliders(); }
      if (route === "course") App.startCourseCta();
      return;
    }
    if (!App.state.user) { location.hash = "/login"; return; }
    show(appLayout(route, body));
    if (route === "dashboard") App.startSliders();   /* auto-slide the chapter shelf */
  };
  let renderedHash;
  function show(html) {
    document.body.classList.remove("md-open", "lesson-drawer-open");
    const root = document.getElementById("root");
    const samePage = renderedHash === location.hash;
    const top = samePage && root.querySelector(".shell:not([data-view=exam],[data-view=practice-run]) .content")?.scrollTop;
    renderedHash = location.hash;
    root.innerHTML = html;
    updateDeviceStatus();
    const main = root.querySelector("main");
    if (main) {
      main.tabIndex = -1;
      const skip = document.createElement("button");
      skip.className = "skip-content";
      skip.textContent = t("x.skipContent");
      skip.onclick = () => main.focus();
      root.prepend(skip);
      if (top) main.scrollTop = top;
    }
    const heading = root.querySelector("h1")?.textContent.trim();
    document.title = heading ? heading + " · " + t("brand.name") : t("brand.name");
    document.documentElement.setAttribute("data-theme", App.state.theme);
    App._postRender.forEach(function (fn) { try { fn(); } catch (e) {} });
  }
  function notFound(route) {
    return '<div class="empty" style="padding:80px 20px">' + ic("alert") +
      '<h2>' + t("z.nfT") + '</h2><p>' + t("z.nfS") + '</p>' +
      '<button class="btn btn-primary" onclick="App.go(App.landing())">' + t(App.state.user ? "nav.dashboard" : "nav.home") + '</button></div>';
  }

  /* ---------------------- Auth ---------------------- */
  App.login = function (role, id) {
    const u = id ? DB.users.find(x => x.id === id) : DB.users.find(x => x.role === role);
    if (!u) return;
    if (u.active === false) { App.toast(t("auth.inactive")); return; }
    App.state.user = u; App.state.role = u.role; App.store.set("session", u.id);
    App.toast(t("d.hello") + ", " + u.name + "!");
    const next = App.sess.get("next", null); App.sess.del("next");
    App.go(next && u.role === "STUDENT" ? next : u.role === "STUDENT" ? "dashboard" : u.role === "TEACHER" ? "teacher" : u.role === "MODERATOR" ? "moderator" : "admin");
  };
  App.fieldError = function (id, key) {
    const field = document.getElementById(id);
    if (!field) return App.toast(t(key));
    const errorId = id + "-feedback";
    if (!document.getElementById(errorId)) {
      const error = document.createElement("div");
      error.id = errorId;
      error.className = "field-feedback";
      error.setAttribute("role", "alert");
      const previous = field.getAttribute("aria-describedby") || "";
      field.setAttribute("aria-describedby", (previous + " " + errorId).trim());
      field.setAttribute("aria-invalid", "true");
      (field.closest(".field,.check") || field).after(error);
      field.addEventListener("input", () => {
        field.removeAttribute("aria-invalid");
        if (previous) field.setAttribute("aria-describedby", previous);
        else field.removeAttribute("aria-describedby");
        error.remove();
      }, { once: true });
    }
    document.getElementById(errorId).textContent = t(key);
    field.focus();
  };
  App.loginEmail = function (email, pass) {
    const u = DB.users.find(x => x.email.toLowerCase() === (email || "").trim().toLowerCase());
    if (!u || u.password !== pass) return App.fieldError("lg-email", "auth.invalid");
    if (u.active === false) return App.fieldError("lg-email", "auth.inactive");
    App.login(u.role, u.id);
  };
  App.logout = function () { App.state.user = null; App.state.role = null; App.store.del("session"); App.clearWelcome(); App.toast(t("nav.logout")); App.go(App.landing()); };
  App.me = function () { return App.state.user; };

  /* ---------------------- Shared renderers ---------------------- */
  App.pageHead = function (title, sub, actions, actionsClass) {
    return '<div class="workspace-heading between wrap mb" style="gap:14px"><div>' +
      '<h1 class="page-title">' + title + '</h1>' + (sub ? '<div class="page-sub">' + sub + '</div>' : '') + '</div>' +
      (actions ? '<div class="row wrap ' + (actionsClass || '') + '">' + actions + '</div>' : '') + '</div>';
  };
  App.stat = function (k, v, d, tone) {
    return '<div class="stat"><div class="k">' + k + '</div><div class="v">' + v + '</div>' +
      (d ? '<div class="d ' + (tone || "") + '">' + d + '</div>' : '') + '</div>';
  };
  App.tile = function (icon, tone, cls) { return '<span class="tile ' + (tone || "") + ' ' + (cls || "") + '">' + ic(icon) + '</span>'; };
  App.empty = function (msg, action) {
    return '<div class="empty">' + App.art("emptyState") + '<h3>' + (msg || t("z.empty")) + '</h3>' +
      (action ? '<div class="mt">' + action + '</div>' : '') + '</div>';
  };
  App.badgeFor = function (status) {
    const map = {
      CONFIRMED: "green", PENDING: "amber", REJECTED: "red", published: "green", draft: "gray", active: "green", locked: "amber",
      open: "green", running: "blue", upcoming: "amber", recorded: "purple", done: "green", answered: "green", waiting: "amber",
      PUBLISHED: "green", CQ_PENDING: "amber", CQ_IN_PROGRESS: "blue", AWAITING_APPROVAL: "purple", MCQ_GRADED: "blue", appr: "green"
    };
    const key = { active: t("st.active"), locked: t("st.locked"), open: t("st.open"), upcoming: t("st.upcoming"), draft: t("st.draft"), published: t("st.published") }[status];
    return '<span class="badge ' + (map[status] || "gray") + '">' + (key || t("st." + String(status).toLowerCase(), status)) + '</span>';
  };

  /* simple query helpers */
  App.course = id => DB.courses.find(c => c.id === id);
  App.chapter = id => DB.chapters.find(c => c.id === id);
  App.lesson = id => DB.lessons.find(c => c.id === id);
  App.payment = id => DB.payments.find(c => c.id === id);
  App.exam = id => DB.exams.find(c => c.id === id);
  App.result = id => DB.results.find(c => c.id === id);
  App.thread = id => DB.threads.find(c => c.id === id);
  /* only active access counts (refunded / removed enrollments stay in history) */
  App.myEnrollments = () => DB.enrollments.filter(e => e.studentId === (App.state.user && App.state.user.id) && (e.status || "active") === "active");
  App.chaptersOf = cid => DB.chapters.filter(c => c.courseId === cid);
  App.lessonsOf = chid => DB.lessons.filter(l => l.chapterId === chid);

  /* ---------------------- Export for view modules ---------------------- */
  App.t2 = t; App.ic = ic;

  /* ---------------------- Init ---------------------- */
  App.init = function () {
    const banner = document.createElement("div");
    banner.id = "device-status";
    banner.hidden = true;
    banner.innerHTML = '<span role="status"></span><button type="button" class="btn btn-outline btn-sm"></button>';
    banner.querySelector("button").onclick = () => {
      pending.forEach((value, key) => persist(key, value));
      document.querySelectorAll(".draft-status").forEach(el => {
        if (!pending.size && el.textContent) el.textContent = t("x.draft");
      });
    };
    document.body.appendChild(banner);
    window.addEventListener("offline", updateDeviceStatus);
    window.addEventListener("online", updateDeviceStatus);
    document.documentElement.setAttribute("data-theme", App.state.theme);
    document.documentElement.setAttribute("lang", I18N.getLang());
    document.documentElement.setAttribute("data-lang", I18N.getLang());
    App.dbLoad();
    restore();
    App.forumLoad();
    window.addEventListener("hashchange", () => {
      App.closeModal();
      App.render();
      const top = Number(document.querySelector("main[data-scroll-top]")?.dataset.scrollTop || 0);
      window.scrollTo({ top, behavior: "instant" });
    });
    if (!location.hash) history.replaceState(null, "", "#/" + App.landing());
    App._last = location.hash;
    App.render();
    // persist analytics-ish counters not needed in prototype
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", App.init);
  else App.init();
})();

