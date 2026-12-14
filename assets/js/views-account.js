/* ============================================================
 * views-account.js — Phase 6: profile menu + settings pages
 * (edit profile, change password, delete account, notifications,
 * video defaults, display / text size, leaderboard privacy, about),
 * Help (searchable FAQ, contact channels, report a problem, my reports),
 * and the mobile "More" menu so every student page is reachable.
 * ============================================================ */
(function () {
  const V = App.Views, ic = App.icon, num = window.n_;
  const t = k => window.t(k);
  const me = () => App.state.user;
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => v && v[k] != null ? (typeof v[k] === "number" ? num(v[k]) : esc(v[k])) : m);
  const val = id => ((document.getElementById(id) || {}).value || "");
  const nowIso = () => new Date().toISOString();
  const loc = () => (I18N.getLang() === "bn" ? "bn-BD" : "en-GB");
  const when = iso => new Date(iso).toLocaleString(loc(), { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  const backBtn = (route, label) => '<button class="btn btn-ghost btn-sm" onclick="App.go(\'' + route + '\')">' + ic("arrowLeft") + label + '</button>';
  const toProfile = () => '<button class="btn btn-ghost btn-sm" onclick="App.openSettings()">' + ic("arrowLeft") + t("st.settings") + '</button>';
  const isStudent = () => !!me() && me().role === "STUDENT";
  const VERSION = "2.0.0";

  /* ======================= seed ======================= */
  DB.supportReports = DB.supportReports || [];
  Object.assign(DB.settings, Object.assign({ supportPhone: "+880 9612-345678", supportWhatsApp: "+880 1711-000099", supportFacebook: "facebook.com/ictgolpo" }, DB.settings));

  /* ======================= text size (applies everywhere) ======================= */
  const applySize = () => document.documentElement.setAttribute("data-textsize", App.store.get("textSize", "m"));
  applySize();
  App.afterRender(applySize);
  App.afterRender(function () {
    if (!App.sess.get("openProfile", false) || !document.querySelector(".dash-page")) return;   /* wait for the dashboard */
    App.sess.del("openProfile");
    if (document.getElementById("m-drawer")) App.openDrawer("settings");
  });

  /* ======================= small UI helpers ======================= */
  const row = (icon, title, sub, onclick, tone, right) => '<div class="li clickable" role="button" tabindex="0" onclick="' + onclick + '" onkeydown="if(event.key===\'Enter\'){' + onclick.replace(/"/g, "&quot;") + '}">' +
    '<span class="tile sm ' + (tone || "") + '">' + ic(icon) + '</span><div class="grow"><div class="li-t">' + title + '</div>' + (sub ? '<div class="li-s">' + sub + '</div>' : '') + '</div>' +
    (right || '<span class="opt-arrow">' + ic("chevronRight") + '</span>') + '</div>';
  const group = (title, rows) => '<div class="section-head"><h2>' + title + '</h2></div><div class="list-box">' + rows.join("") + '</div>';
  const field = (id, label, value, attrs, hint) => '<div class="field"><label class="label" for="' + id + '">' + label + '</label><input class="input" id="' + id + '" value="' + esc(value == null ? "" : value) + '" ' + (attrs || "") + '>' +
    (hint ? '<div class="tiny muted mt-s">' + hint + '</div>' : '') + '<div class="small" id="' + id + '-err" style="color:var(--red)" role="alert" hidden></div></div>';
  const err = (id, msg) => { const e = document.getElementById(id + "-err"); if (e) { e.textContent = msg; e.hidden = !msg; } if (msg) { const x = document.getElementById(id); if (x) x.focus(); } return !!msg; };
  const seg = (k, cur, opts, fn) => '<div class="btn-group" role="group">' + opts.map(o => '<button class="' + (String(cur) === String(o[0]) ? "on" : "") + '" aria-pressed="' + (String(cur) === String(o[0])) + '" onclick="' + fn + '(\'' + k + '\',\'' + o[0] + '\')">' + o[1] + '</button>').join("") + '</div>';
  const prefLine = (title, sub, control) => '<div class="between wrap mt" style="gap:10px"><div><b class="small">' + title + '</b>' + (sub ? '<div class="tiny muted">' + sub + '</div>' : '') + '</div>' + control + '</div>';

  /* ======================= profile = settings menu ======================= */
  V.profile = function () {
    const u = me(); if (!u) return "";
    if (isStudent() && App.isMobile()) { App.sess.set("openProfile", true); location.replace("#/dashboard"); return ""; }
    const p = u.profile || {};
    let statsHtml = "";
    if (isStudent()) {
      const done = DB.lessonProgress.filter(x => x.userId === u.id && x.done).length;
      const pub = DB.results.filter(r => r.studentId === u.id && !r.practice && r.state === "PUBLISHED" && r.maxTotal);
      const avg = pub.length ? Math.round(pub.reduce((a, r) => a + r.total / r.maxTotal * 100, 0) / pub.length) : null;
      statsHtml = '<div class="grid mt" style="grid-template-columns:repeat(3,minmax(0,1fr));gap:10px"><div class="stat"><div class="v">' + num(done) + '</div><div class="k">' + t("st.lessonsDone") + '</div></div>' +
        '<div class="stat"><div class="v">' + num(DB.results.filter(r => r.studentId === u.id && !r.practice).length) + '</div><div class="k">' + t("st.exams") + '</div></div>' +
        '<div class="stat"><div class="v">' + (avg == null ? "—" : num(avg) + "%") + '</div><div class="k">' + t("st.avg") + '</div></div></div>';
    }
    const lbPref = p.leaderboard || "full";
    const card = '<div class="card p pad-l"><div class="row" style="gap:14px"><span class="avatar blue" style="width:64px;height:64px;font-size:26px">' + esc(u.name[0]) + '</span>' +
      '<div class="grow" style="min-width:0"><h3>' + esc(u.name) + '</h3><div class="small muted">' + esc(u.email) + (u.phone ? ' · ' + esc(u.phone) : '') + '</div>' +
      (isStudent() && p.school ? '<div class="small">' + esc(p.school) + (p.hscYear ? ' · HSC ' + num(p.hscYear) : '') + '</div>' : '<span class="badge blue">' + esc(t("role." + u.role)) + '</span>') + '</div>' +
      '<button class="btn btn-outline btn-sm" onclick="App.go(\'settings/profile\')">' + ic("edit") + t("a.edit") + '</button></div>' + statsHtml + '</div>';
    const lang = I18N.getLang() === "bn" ? t("x.bangla") : t("x.english");
    return App.pageHead(t("st.settings"), t("st.sub")) + '<div class="account-groups">' + card + '<div>' +
      group(t("st.gAccount"), [
        row("user", t("st.editProfile"), t("st.editProfileS"), "App.go('settings/profile')"),
        row("lock", t("st.password"), t("st.passwordS"), "App.go('settings/password')"),
        isStudent() ? row("card", t("s.payments"), t("st.paymentsS"), "App.go('payments')") : ""
      ]) +
      group(t("st.gPrefs"), [
        row("bell", t("nt.settings"), t("nt.settingsSub"), "App.go('notification-settings')"),
        isStudent() ? row("video", t("st.video"), fill(t("st.videoS"), { q: vq() }), "App.go('settings/video')") : "",
        row("sliders", t("st.display"), lang + " · " + t(App.state.theme === "dark" ? "x.dark" : "x.light") + " · " + t("st.ts_" + App.store.get("textSize", "m")), "App.go('settings/display')"),
        isStudent() ? row("eye", t("lb.privacy"), t("lb.opt_" + lbPref), "App.go('settings/privacy')") : ""
      ]) +
      '</div><div>' + group(t("st.gHelp"), [
        row("help", t("s.support"), t("st.helpS"), "App.go('support')"),
        row("file", t("st.policies"), t("st.policiesS"), "App.go('settings/policies')"),
        row("info", t("st.about"), fill(t("st.version"), { v: VERSION }), "App.go('settings/about')")
      ]) +
      group(t("st.gDanger"), [
        row("logout", t("nav.logout"), t("st.signoutS"), "App.acct.signout()"),
        isStudent() ? row("trash", '<span style="color:var(--red)">' + t("st.delete") + '</span>', t("st.deleteS"), "App.go('settings/delete')", "red") : ""
      ]) + '</div></div>';
  };
  const vq = () => { const pr = Object.assign({ q: "480", spd: 1 }, App.store.get("videoPrefs", {}) || {}); return (pr.q === "a" ? t("vp.audioShort") : pr.q + "p") + " · " + num(pr.spd) + "×"; };

  /* ======================= settings/* pages ======================= */
  V.settings = function (p) {
    const u = me(), k = p[0] || "";
    const page = PAGES[k];
    if (!page) return toProfile() + App.empty(t("st.notFound"), '<button class="btn btn-primary" onclick="App.go(\'profile\')">' + t("st.settings") + '</button>');
    return '<div class="settings-detail" style="max-width:720px">' + toProfile() + page(u) + '</div>';
  };
  const PAGES = {
    profile(u) {
      const p = u.profile || {}, opt = (arr, cur) => arr.map(x => '<option value="' + esc(x) + '"' + (x === cur ? " selected" : "") + '>' + esc(arr === DB.boards ? t("bd." + x) : arr === DB.schools ? x : num(x)) + '</option>').join("");
      return App.pageHead(t("st.editProfile"), t("st.editProfileS")) + '<div class="card p pad-l">' +
        field("pf-name", t("auth.name"), u.name, 'autocomplete="name"') +
        field("pf-email", t("auth.email"), u.email, 'type="email" autocomplete="email"') +
        field("pf-phone", t("auth.phone"), u.phone, 'inputmode="tel" maxlength="11" placeholder="01XXXXXXXXX"', t("st.phoneHint")) +
        (isStudent() ? '<div class="grid grid-2" style="gap:12px"><div class="field"><label class="label" for="pf-board">' + t("su.board") + '</label><select class="select" id="pf-board">' + opt(DB.boards, p.board) + '</select></div>' +
          '<div class="field"><label class="label" for="pf-year">' + t("su.year") + '</label><select class="select" id="pf-year">' + opt(["2026", "2027", "2028"], p.hscYear) + '</select></div></div>' +
          '<div class="field"><label class="label" for="pf-school">' + t("su.school") + '</label><select class="select" id="pf-school">' + opt(DB.schools, p.school) + '</select></div>' : '') +
        '<div class="row wrap mt" style="gap:8px"><button class="btn btn-primary" onclick="App.acct.saveProfile()">' + t("a.save") + '</button><button class="btn btn-ghost" onclick="App.go(\'profile\')">' + t("a.cancel") + '</button></div></div>';
    },
    password() {
      return App.pageHead(t("st.password"), t("st.passwordS")) + '<div class="card p pad-l">' +
        field("pw-cur", t("st.curPass"), "", 'type="password" autocomplete="current-password"') +
        field("pw-new", t("rs.new"), "", 'type="password" autocomplete="new-password"', t("su.passHint")) +
        field("pw-new2", t("rs.again"), "", 'type="password" autocomplete="new-password" onkeydown="if(event.key===\'Enter\')App.acct.savePassword()"') +
        '<div class="row wrap mt" style="gap:8px"><button class="btn btn-primary" onclick="App.acct.savePassword()">' + t("rs.save") + '</button>' +
        '<button class="btn btn-ghost" onclick="App.go(\'forgot\')">' + t("auth.forgot") + '</button></div></div>';
    },
    "delete"(u) {
      return App.pageHead(t("st.delete"), t("st.deleteS")) + '<div class="card p pad-l">' +
        '<div class="notice err">' + ic("alert") + ' <span>' + t("st.delWarn") + '</span></div>' +
        '<ul class="small mt" style="padding-left:18px;line-height:1.8">' + ["st.del1", "st.del2", "st.del3"].map(k => '<li>' + t(k) + '</li>').join("") + '</ul>' +
        '<label class="check mt"><input type="checkbox" id="dl-ok"> <span>' + t("st.delTick") + '</span></label>' +
        field("dl-word", fill(t("st.delType"), { w: "DELETE" }), "", 'autocomplete="off" autocapitalize="characters" spellcheck="false"') +
        '<div class="row wrap mt" style="gap:8px"><button class="btn btn-danger" onclick="App.acct.deleteAccount()">' + ic("trash") + t("st.delete") + '</button>' +
        '<button class="btn btn-ghost" onclick="App.go(\'profile\')">' + t("a.cancel") + '</button></div>' +
        '<p class="small muted mt">' + fill(t("st.delPay"), { email: DB.settings.supportEmail }) + '</p></div>';
    },
    video() {
      const pr = Object.assign({ q: "480", spd: 1, cc: "off", autonext: true }, App.store.get("videoPrefs", {}) || {});
      return App.pageHead(t("st.video"), t("st.videoSub")) + '<div class="card p pad-l">' +
        prefLine(t("vp.quality"), t("st.qualityS"), seg("q", pr.q, [["a", t("vp.audioShort")], ["240", "240p"], ["480", "480p"], ["720", "720p"]], "App.acct.video")) +
        prefLine(t("vp.speed"), "", seg("spd", pr.spd, [[0.75, num(0.75) + "×"], [1, t("vp.normal")], [1.25, num(1.25) + "×"], [1.5, num(1.5) + "×"], [2, num(2) + "×"]], "App.acct.video")) +
        prefLine(t("vp.captions"), "", seg("cc", pr.cc, [["off", t("vp.off")], ["bn", "বাংলা"], ["en", "English"]], "App.acct.video")) +
        prefLine(t("vp.autonext"), t("st.autonextS"), seg("autonext", String(!!pr.autonext), [["true", t("nt.on")], ["false", t("nt.off")]], "App.acct.video")) +
        '<div class="notice mt">' + ic("info") + ' ' + t("vp.defaultsNote") + '</div></div>';
    },
    display() {
      const ts = App.store.get("textSize", "m");
      return App.pageHead(t("st.display"), t("st.displaySub")) + '<div class="card p pad-l">' +
        prefLine(t("x.language"), t("st.langS"), '<div class="btn-group"><button class="' + (I18N.getLang() === "bn" ? "on" : "") + '" aria-pressed="' + (I18N.getLang() === "bn") + '" onclick="App.setLang(\'bn\')">' + t("x.bangla") + '</button><button class="' + (I18N.getLang() === "en" ? "on" : "") + '" aria-pressed="' + (I18N.getLang() === "en") + '" onclick="App.setLang(\'en\')">' + t("x.english") + '</button></div>') +
        prefLine(t("x.theme"), t("st.themeS"), '<div class="btn-group"><button class="' + (App.state.theme === "light" ? "on" : "") + '" aria-pressed="' + (App.state.theme === "light") + '" onclick="App.setTheme(\'light\');App.render()">' + t("x.light") + '</button><button class="' + (App.state.theme === "dark" ? "on" : "") + '" aria-pressed="' + (App.state.theme === "dark") + '" onclick="App.setTheme(\'dark\');App.render()">' + t("x.dark") + '</button></div>') +
        prefLine(t("st.textSize"), t("st.textSizeS"), seg("ts", ts, [["s", t("st.ts_s")], ["m", t("st.ts_m")], ["l", t("st.ts_l")]], "App.acct.size")) +
        '<div class="card p mt" style="background:var(--surface-2,transparent)"><b>' + t("st.preview") + '</b><p class="small mt-s">' + t("st.previewText") + '</p></div></div>';
    },
    privacy(u) {
      const p = u.profile || {}, cur = p.leaderboard || "full";
      const r = App.lb && App.lb.myRow();
      const sample = o => o === "hidden" ? t("lb.hiddenName") : o === "initials" ? u.name.split(/\s+/).map(w => w[0] + ".").join(" ") : o === "nickname" ? (p.nickname || t("lb.noNick")) : u.name;
      return App.pageHead(t("lb.privacy"), t("lb.privacySub")) + '<div class="card p pad-l"><fieldset style="border:0;padding:0;margin:0"><legend class="label">' + t("lb.showAs") + '</legend><div class="stack mt-s">' +
        ["full", "initials", "nickname", "hidden"].map(o => '<label class="li clickable" style="cursor:pointer"><input type="radio" name="lb-opt" value="' + o + '"' + (cur === o ? " checked" : "") + ' onchange="App.acct.lb(this.value)">' +
          '<div class="grow"><div class="li-t">' + t("lb.opt_" + o) + '</div><div class="li-s">' + fill(t("lb.seenAs"), { name: sample(o) }) + '</div></div></label>').join("") + '</div></fieldset>' +
        (cur === "nickname" ? field("lb-nick", t("lb.nick"), p.nickname || "", 'maxlength="20" onchange="App.acct.nick(this.value)"', t("lb.nickHint")) : '') +
        '<div class="notice mt">' + ic("shield") + ' ' + t("lb.privacyNote") + '</div>' +
        (r ? '<button class="btn btn-outline btn-sm mt" onclick="App.go(\'leaderboard\')">' + ic("trophy") + t("s.leaderboard") + '</button>' : '') + '</div>';
    },
    policies() {
      return App.pageHead(t("st.policies"), t("st.policiesS")) + '<div class="list-box">' +
        row("file", t("ft.terms"), "", "App.go('terms')") + row("shield", t("ft.privacy"), "", "App.go('privacy')") + row("refresh", t("ft.refund"), "", "App.go('refund')") + '</div>';
    },
    about() {
      return App.pageHead(t("st.about"), "") + '<div class="card p pad-l center"><span class="logo" style="margin:0 auto">' + t("brand.mark1") + '<br>' + t("brand.mark2") + '</span>' +
        '<h3 class="mt">' + t("brand.name") + '</h3><p class="small muted">' + fill(t("st.version"), { v: VERSION }) + ' · ' + t("st.build") + '</p>' +
        '<p class="small mt">' + t("st.aboutText") + '</p>' +
        '<div class="row wrap mt" style="gap:8px;justify-content:center"><button class="btn btn-outline btn-sm" onclick="App.go(\'settings/policies\')">' + t("st.policies") + '</button>' +
        '<button class="btn btn-outline btn-sm" onclick="App.go(\'support\')">' + t("s.support") + '</button></div>' +
        '<p class="tiny muted mt">© ' + new Date().getFullYear() + ' ' + t("brand.name") + '</p></div>';
    }
  };

  /* ======================= notification settings (topics + channels) ======================= */
  V["notification-settings"] = function () {
    const u = me(), pr = App.notifPrefs();
    const ch = u.notifChannels = Object.assign({ app: true, sms: false, wa: false }, u.notifChannels || {});
    const topics = [["exam", "calendar"], ["live", "video"], ["res", "chart"], ["ans", "message"]].map(x =>
      '<div class="li"><span class="tile sm">' + ic(x[1]) + '</span><div class="grow"><div class="li-t">' + t("nt." + x[0]) + '</div><div class="li-s">' + t("nt." + x[0] + "S") + '</div></div>' +
      '<div class="btn-group" role="group" aria-label="' + esc(t("nt." + x[0])) + '"><button class="' + (pr[x[0]] ? "on" : "") + '" aria-pressed="' + !!pr[x[0]] + '" onclick="App.nt.pref(\'' + x[0] + '\',true)">' + t("nt.on") + '</button>' +
      '<button class="' + (!pr[x[0]] ? "on" : "") + '" aria-pressed="' + !pr[x[0]] + '" onclick="App.nt.pref(\'' + x[0] + '\',false)">' + t("nt.off") + '</button></div></div>').join("");
    const chans = [["app", "bell", "nt.chApp", "nt.chAppS"], ["sms", "phone", "nt.chSms", "nt.chSmsS"], ["wa", "message", "nt.chWa", "nt.chWaS"]].map(x =>
      '<div class="li"><span class="tile sm teal">' + ic(x[1]) + '</span><div class="grow"><div class="li-t">' + t(x[2]) + '</div><div class="li-s">' + fill(t(x[3]), { phone: u.phone || "—" }) + '</div></div>' +
      '<div class="btn-group" role="group" aria-label="' + esc(t(x[2])) + '"><button class="' + (ch[x[0]] ? "on" : "") + '" aria-pressed="' + !!ch[x[0]] + '" onclick="App.acct.channel(\'' + x[0] + '\',true)">' + t("nt.on") + '</button>' +
      '<button class="' + (!ch[x[0]] ? "on" : "") + '" aria-pressed="' + !ch[x[0]] + '" onclick="App.acct.channel(\'' + x[0] + '\',false)">' + t("nt.off") + '</button></div></div>').join("");
    return '<div class="row wrap" style="gap:6px">' + toProfile() + backBtn("notifications", t("s.notifications")) + '</div>' + App.pageHead(t("nt.settings"), t("nt.settingsSub")) +
      '<div class="notification-groups"><div><div class="section-head"><h2>' + t("nt.whatH") + '</h2></div><div class="list-box">' + topics +
      '<div class="li"><span class="tile sm green">' + ic("card") + '</span><div class="grow"><div class="li-t">' + t("nt.payT") + '</div><div class="li-s">' + t("nt.payS") + '</div></div><span class="badge gray">' + t("nt.always") + '</span></div></div>' +
      '</div><div><div class="section-head"><h2>' + t("nt.howH") + '</h2></div><div class="list-box">' + chans + '</div>' +
      '<div class="notice mt">' + t("nt.channelsNote") + '</div></div></div>';
  };

  /* ======================= help ======================= */
  const FAQ_CATS = ["account", "payment", "lessons", "exams", "app"];
  const FAQ = { account: 3, payment: 3, lessons: 3, exams: 3, app: 2 };
  let helpCat = "all";
  const STATUS = { open: ["hp.stOpen", "amber"], progress: ["hp.stProgress", "blue"], resolved: ["hp.stResolved", "green"] };
  V.support = function () {
    const u = me();
    const faqs = FAQ_CATS.reduce((a, c) => a.concat(Array.from({ length: FAQ[c] }, (x, i) => ({ c, q: t("faq." + c + (i + 1) + "q"), a: t("faq." + c + (i + 1) + "a") }))), []);
    const mine = DB.supportReports.filter(r => r.userId === (u || {}).id).sort((a, b) => new Date(b.at) - new Date(a.at));
    const s = DB.settings;
    const chan = (icon, title, sub, href) => '<a class="li clickable" style="text-decoration:none;color:inherit" href="' + href + '"' + (/^http/.test(href) ? ' target="_blank" rel="noopener"' : '') + '><span class="tile sm teal">' + ic(icon) + '</span><div class="grow"><div class="li-t">' + title + '</div><div class="li-s">' + esc(sub) + '</div></div><span class="opt-arrow">' + ic("chevronRight") + '</span></a>';
    return App.pageHead(t("s.support"), t("hp.sub")) +
      '<div class="grid split-view" id="help-lay"><div>' +
      '<div class="card p pad-l"><div class="field" style="margin:0"><label class="label" for="hp-q">' + t("hp.search") + '</label><input class="input" id="hp-q" type="search" placeholder="' + esc(t("hp.searchPh")) + '" oninput="App.acct.faq(this.value)"></div>' +
        '<div class="row wrap mt" style="gap:6px" role="group" aria-label="' + esc(t("hp.cats")) + '">' + ["all"].concat(FAQ_CATS).map(c => '<button class="chip' + (helpCat === c ? " on" : "") + '" aria-pressed="' + (helpCat === c) + '" onclick="App.acct.cat(\'' + c + '\')">' + t("hp.c_" + c) + '</button>').join("") + '</div>' +
        '<div class="stack mt" id="faq-list">' + faqs.map(f => '<details class="card p faq-item" data-cat="' + f.c + '" data-s="' + esc((f.q + " " + f.a).toLowerCase()) + '"' + (helpCat === "all" || helpCat === f.c ? "" : " hidden") + '>' +
          '<summary style="cursor:pointer;font-weight:700">' + esc(f.q) + '</summary><p class="small mt-s">' + esc(f.a) + '</p></details>').join("") + '</div>' +
        '<div class="empty" id="faq-empty" style="padding:20px" hidden>' + ic("search") + '<h3>' + t("hp.noFaq") + '</h3><p class="small">' + t("hp.noFaqS") + '</p></div></div>' +
      '<div class="card p pad-l mt" id="report"><h3>' + t("hp.report") + '</h3><p class="small">' + t("hp.reportS") + '</p>' +
        '<div class="field mt"><label class="label" for="hp-type">' + t("hp.type") + '</label><select class="select" id="hp-type">' + ["payment", "video", "exam", "account", "app", "other"].map(k => '<option value="' + k + '">' + t("hp.t_" + k) + '</option>').join("") + '</select></div>' +
        '<div class="field"><label class="label" for="hp-text">' + t("hp.desc") + '</label><textarea class="textarea" id="hp-text" rows="4" placeholder="' + esc(t("hp.descPh")) + '"></textarea><div class="small" id="hp-text-err" style="color:var(--red)" role="alert" hidden></div></div>' +
        '<button class="btn btn-primary" onclick="App.acct.report()">' + ic("send") + t("hp.send") + '</button></div>' +
      '<div class="section-head"><h2>' + t("hp.mine") + '</h2></div>' +
      (mine.length ? '<div class="list">' + mine.map(r => { const st = STATUS[r.status] || STATUS.open;
        return '<div class="li" style="flex-direction:column;align-items:stretch;gap:6px"><div class="between wrap" style="gap:8px"><b>' + t("hp.t_" + r.type) + ' · <span class="mono small">' + esc(r.ref) + '</span></b><span class="badge ' + st[1] + '">' + t(st[0]) + '</span></div>' +
          '<div class="small">' + esc(r.text) + '</div><div class="tiny muted">' + when(r.at) + '</div>' +
          (r.reply ? '<div class="notice ok small"><b>' + fill(t("hp.replyFrom"), { name: r.replyBy || t("s.support") }) + '</b><br>' + esc(r.reply) + '</div>' : '') +
          (r.status !== "resolved" ? '<div><button class="btn btn-ghost btn-sm" onclick="App.acct.closeReport(\'' + r.id + '\')">' + t("hp.closeMine") + '</button></div>' : '') + '</div>'; }).join("") + '</div>'
        : '<p class="small muted">' + t("hp.noMine") + '</p>') +
      '</div><div>' +
      '<div class="card p"><h3>' + t("hp.contact") + '</h3><div class="list mt-s">' +
        chan("phone", t("hp.call"), s.supportPhone, "tel:" + String(s.supportPhone).replace(/[^\d+]/g, "")) +
        chan("message", t("hp.wa"), s.supportWhatsApp, "https://wa.me/" + String(s.supportWhatsApp).replace(/\D/g, "")) +
        chan("mail", t("hp.email"), s.supportEmail, "mailto:" + s.supportEmail) +
        chan("globe", t("hp.fb"), s.supportFacebook, "https://" + s.supportFacebook) + '</div>' +
        '<div class="small muted mt">' + ic("clock") + ' ' + esc(I18N.hours(s.supportHours)) + '</div></div>' +
      '<div class="card p mt"><h3>' + t("hp.quick") + '</h3><div class="list mt-s">' +
        row("card", t("hp.qPay"), t("hp.qPayS"), "App.go('payments')") +
        row("chart", t("hp.qRes"), t("hp.qResS"), "App.go('results')") +
        row("message", t("hp.qAsk"), t("hp.qAskS"), "App.go('qa')") + '</div></div>' +
      '</div></div>';
  };
  V.help = V.support;

  /* ======================= More (fallback page) =======================
   Not linked anywhere any more (the ☰ menu drawer replaced it); kept so old #/more links still work. */
  const MORE = [
    ["mo.learn", [["my-courses", "book", "s.myCourses"], ["practice", "checkCircle", "s.practice"], ["qbank", "clipboard", "s.qbank"], ["demo-exams", "file", "s.demo"], ["weekly-exams", "calendar", "s.weekly"]]],
    ["mo.progress", [["results", "chart", "s.results"], ["score", "target", "s.score"], ["leaderboard", "trophy", "s.leaderboard"]]],
    ["mo.community", [["live", "video", "s.live"], ["qa", "message", "s.forum"], ["notifications", "bell", "s.notifications"]]],
    ["mo.account", [["payments", "card", "s.payments"], ["profile", "settings", "st.settings"], ["support", "help", "s.support"]]]
  ];
  App.MORE_ROUTES = MORE.reduce((a, g) => a.concat(g[1].map(x => x[0])), []).concat(["settings", "notification-settings", "help", "result", "review", "qa-thread", "payment"]);
  V.more = function () {
    const u = me(), unread = App.unreadCount();
    return App.pageHead(t("mo.title"), u ? esc(u.name) : "") + MORE.map(g => '<div class="section-head"><h2>' + t(g[0]) + '</h2></div><div class="list-box">' +
      g[1].map(x => row(x[1], t(x[2]), "", "App.go('" + x[0] + "')", "", x[0] === "notifications" && unread ? '<span class="badge red">' + num(unread) + '</span>' : null)).join("") + '</div>').join("") +
      '<div class="list-box mt">' + row("logout", t("nav.logout"), "", "App.acct.signout()") + '</div>';
  };

  /* ======================= actions ======================= */
  App.acct = {
    saveProfile() {
      const u = me(); if (!u) return;
      const name = val("pf-name").trim(), email = val("pf-email").trim(), phone = val("pf-phone").replace(/[^\d]/g, "");
      if (err("pf-name", name.length < 2 ? t("st.eName") : "")) return;
      if (err("pf-email", !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? t("st.eEmail") : DB.users.some(x => x.id !== u.id && x.email.toLowerCase() === email.toLowerCase()) ? t("st.eEmailUsed") : "")) return;
      if (err("pf-phone", phone && !/^01\d{9}$/.test(phone) ? t("st.ePhone") : "")) return;
      u.name = name; u.email = email; u.phone = phone;
      if (isStudent()) {
        u.profile = u.profile || {};
        u.profile.board = val("pf-board") || u.profile.board; u.profile.school = val("pf-school") || u.profile.school; u.profile.hscYear = val("pf-year") || u.profile.hscYear;
        const lr = DB.leaderboard.find(r => r.studentId === u.id); if (lr) { lr.name = name; lr.college = u.profile.school; }
      }
      App.dbSave(); App.toast(t("st.saved")); App.go("profile");
    },
    savePassword() {
      const u = me(); if (!u) return;
      const cur = val("pw-cur"), a = val("pw-new"), b = val("pw-new2");
      if (err("pw-cur", cur !== u.password ? t("st.eCur") : "")) return;
      if (err("pw-new", a.length < 8 ? t("st.eLen") : a === cur ? t("st.eSame") : "")) return;
      if (err("pw-new2", a !== b ? t("st.eMatch") : "")) return;
      u.password = a;
      App.notify(u.id, "account", "nt.pwT", "nt.pwB", {}, "settings/password");
      App.audit("PASSWORD_CHANGED", u.id + " · " + u.email, "Changed in settings", u.name);
      App.dbSave(); App.toast(t("st.pwSaved")); App.go("profile");
    },
    deleteAccount() {
      const u = me(); if (!u) return;
      const ok = (document.getElementById("dl-ok") || {}).checked;
      if (!ok) { App.toast(t("st.eTick")); const c = document.getElementById("dl-ok"); if (c) c.focus(); return; }
      if (err("dl-word", val("dl-word").trim() !== "DELETE" ? fill(t("st.eWord"), { w: "DELETE" }) : "")) return;
      App.confirm(t("st.delQ"), function () {
        u.active = false; u.deletedAt = nowIso();
        DB.enrollments.forEach(e => { if (e.studentId === u.id && (e.status || "active") === "active") e.status = "removed"; });
        App.audit("ACCOUNT_DELETED", u.id + " · " + u.email, "Deleted by the student", u.name);
        App.dbSave();
        App.state.user = null; App.state.role = null; App.store.del("session");
        App.toast(t("st.deleted")); App.go("home");
      }, { title: t("st.delete"), yes: t("st.delete"), danger: true, note: t("st.delWarn") });
    },
    signout() { App.confirm(t("st.signoutQ"), () => App.logout(), { title: t("nav.logout"), yes: t("nav.logout") }); },
    video(k, v) {
      const pr = Object.assign({ q: "480", spd: 1, cc: "off", autonext: true }, App.store.get("videoPrefs", {}) || {});
      pr[k] = k === "spd" ? Number(v) : k === "autonext" ? v === "true" : v;
      App.store.set("videoPrefs", pr); App.toast(t("st.saved")); App.render();
    },
    size(k, v) { App.store.set("textSize", ["s", "m", "l"].indexOf(v) > -1 ? v : "m"); applySize(); App.toast(t("st.saved")); App.render(); },
    lb(v) { const u = me(); u.profile = u.profile || {}; u.profile.leaderboard = v; App.dbSave(); App.toast(t("lb.saved")); App.render(); },
    nick(v) { const u = me(); u.profile = u.profile || {}; u.profile.nickname = String(v || "").trim().slice(0, 20); const lr = DB.leaderboard.find(r => r.studentId === u.id); if (lr) lr.nickname = u.profile.nickname; App.dbSave(); App.toast(t("lb.saved")); },
    channel(k, v) {
      const u = me(); u.notifChannels = Object.assign({ app: true, sms: false, wa: false }, u.notifChannels || {});
      if (v && (k === "sms" || k === "wa") && !u.phone) { App.toast(t("nt.needPhone")); return; }
      u.notifChannels[k] = !!v; App.dbSave(); App.toast(t("nt.saved")); App.render();
    },
    cat(c) { helpCat = c; App.render(); },
    faq(q) {
      const term = String(q || "").trim().toLowerCase(); let shown = 0;
      document.querySelectorAll("#faq-list .faq-item").forEach(el => {
        const hit = (!term || el.dataset.s.indexOf(term) > -1) && (term || helpCat === "all" || el.dataset.cat === helpCat);
        el.hidden = !hit; if (hit) { shown++; if (term) el.open = true; }
      });
      const e = document.getElementById("faq-empty"); if (e) e.hidden = shown > 0;
    },
    report() {
      const u = me(); if (!u) return;
      const type = val("hp-type") || "other", text = val("hp-text").trim();
      if (err("hp-text", text.length < 10 ? t("hp.eShort") : "")) return;
      const ref = "SUP-" + String(Date.now()).slice(-5);
      const r = { id: "sr" + Date.now(), ref, userId: u.id, type, text, status: "open", at: nowIso(), reply: "" };
      DB.supportReports.unshift(r);
      App.audit("SUPPORT_REPORT", ref + " · " + type, text.slice(0, 80), u.name);
      DB.users.filter(x => x.role === "MODERATOR").forEach(m => App.notify(m.id, "account", "nt.repT", "nt.repB", { name: u.name, ref }, "help-desk"));
      App.notify(u.id, "account", "nt.repMineT", "nt.repMineB", { ref }, "support");
      App.dbSave(); App.toast(fill(t("hp.sent"), { ref })); App.render();
      setTimeout(() => { const x = document.getElementById("report"); if (x) x.scrollIntoView({ behavior: "smooth" }); }, 50);
    },
    closeReport(id) {
      const r = DB.supportReports.find(x => x.id === id); if (!r) return;
      App.confirm(t("hp.closeQ"), function () { r.status = "resolved"; r.closedBySelf = true; App.dbSave(); App.toast(t("hp.closed")); App.render(); }, { title: t("hp.closeMine") });
    }
  };

  /* ======================= staff help desk: real student reports ======================= */
  V["help-desk"] = function () {
    const open = DB.supportReports.filter(r => r.status !== "resolved");
    const done = DB.supportReports.filter(r => r.status === "resolved").slice(0, 8);
    const cr = (DB.contentReports || []).filter(r => r.status === "open");
    const userOf = id => DB.users.find(u => u.id === id) || { name: id, email: "" };
    const ticket = r => { const st = STATUS[r.status] || STATUS.open, u = userOf(r.userId);
      return '<div class="card p mt-s"><div class="between wrap" style="gap:8px"><b>' + esc(u.name) + ' · <span class="mono small">' + esc(r.ref) + '</span></b><span class="badge ' + st[1] + '">' + t(st[0]) + '</span></div>' +
        '<div class="tiny muted">' + t("hp.t_" + r.type) + ' · ' + when(r.at) + ' · ' + esc(u.email) + '</div><p class="small mt-s">' + esc(r.text) + '</p>' +
        (r.reply ? '<div class="notice ok small mt-s">' + esc(r.reply) + '</div>' : '') +
        (r.status !== "resolved" ? '<div class="field mt-s"><textarea class="textarea" id="hd-' + r.id + '" rows="2" placeholder="' + esc(t("hd.replyPh")) + '"></textarea></div>' +
          '<div class="row wrap" style="gap:8px">' + (r.status === "open" ? '<button class="btn btn-outline btn-sm" onclick="App.acct.hd(\'' + r.id + '\',\'progress\')">' + t("hd.take") + '</button>' : '') +
          '<button class="btn btn-primary btn-sm" onclick="App.acct.hd(\'' + r.id + '\',\'resolved\')">' + t("hd.resolve") + '</button></div>' : '') + '</div>'; };
    return App.pageHead(t("m.support"), t("hd.sub")) +
      '<div class="grid grid-2" style="align-items:start"><div><div class="between"><h3>' + t("hd.tickets") + '</h3><span class="badge ' + (open.length ? "red" : "green") + '">' + fill(t("hd.open"), { n: open.length }) + '</span></div>' +
        (open.length ? open.map(ticket).join("") : '<div class="card p mt-s">' + App.empty(t("hd.none")) + '</div>') +
        (done.length ? '<div class="section-head"><h2>' + t("hd.resolved") + '</h2></div>' + done.map(ticket).join("") : '') + '</div>' +
      '<div><div class="between"><h3>' + t("hd.content") + '</h3><span class="badge ' + (cr.length ? "amber" : "green") + '">' + fill(t("hd.open"), { n: cr.length }) + '</span></div>' +
        (cr.length ? cr.map(r => { const l = App.lesson(r.lessonId), u = userOf(r.userId);
          return '<div class="card p mt-s"><div class="between"><b>' + esc(l ? l.title : r.lessonId) + '</b><span class="badge gray">' + esc(r.type) + '</span></div><div class="tiny muted">' + esc(u.name) + ' · ' + when(r.at) + (r.questionId ? ' · ' + esc(r.questionId) : '') + '</div>' +
            '<p class="small mt-s">' + esc(r.text) + '</p><button class="btn btn-outline btn-sm mt-s" onclick="App.acct.crDone(\'' + r.id + '\')">' + t("hd.resolve") + '</button></div>'; }).join("")
          : '<div class="card p mt-s">' + App.empty(t("hd.noneContent")) + '</div>') + '</div></div>';
  };
  App.acct.hd = function (id, status) {
    const r = DB.supportReports.find(x => x.id === id); if (!r) return;
    const reply = val("hd-" + id).trim();
    if (status === "resolved" && !reply && !r.reply) { App.toast(t("hd.needReply")); const x = document.getElementById("hd-" + id); if (x) x.focus(); return; }
    if (reply) { r.reply = reply; r.replyBy = (me() || {}).name; }
    r.status = status; r.updatedAt = nowIso();
    App.audit(status === "resolved" ? "SUPPORT_RESOLVED" : "SUPPORT_TAKEN", r.ref, reply || "—");
    App.notify(r.userId, "account", status === "resolved" ? "nt.repDoneT" : "nt.repTakenT", status === "resolved" ? "nt.repDoneB" : "nt.repTakenB", { ref: r.ref }, "support");
    App.dbSave(); App.toast(t("st.saved")); App.render();
  };
  App.acct.crDone = function (id) {
    const r = (DB.contentReports || []).find(x => x.id === id); if (!r) return;
    r.status = "resolved"; App.audit("CONTENT_REPORT_RESOLVED", r.lessonId + (r.questionId ? " · " + r.questionId : ""), r.text.slice(0, 60));
    App.notify(r.userId, "lesson", "nt.crDoneT", "nt.crDoneB", { lesson: (App.lesson(r.lessonId) || {}).title || "" }, r.lessonId ? "lesson/" + r.lessonId : "");
    App.dbSave(); App.toast(t("st.saved")); App.render();
  };
})();

