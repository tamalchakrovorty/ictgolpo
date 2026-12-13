/* ============================================================
 * views-commerce.js — Phase 1: checkout + simulated SSLCommerz gateway,
 * payment results, payment history + refunds, staff payment queue,
 * code-based sign-up / password reset, notifications
 * ============================================================ */
(function () {
  const V = App.Views, ic = App.icon, num = window.n_;
  const t = k => window.t(k);
  const me = () => App.state.user;
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const val = id => ((document.getElementById(id) || {}).value || "");
  const tk = n => "৳" + num(Number(n || 0).toLocaleString("en-IN"));
  const toAscii = s => String(s || "").replace(/[০-৯]/g, d => "০১২৩৪৫৬৭৮৯".indexOf(d));
  const nowIso = () => new Date().toISOString();
  const today = () => { const d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
  /* fill "{name}" placeholders; amounts become ৳ figures, numbers follow the language */
  const fill = (s, vars) => String(s).replace(/\{(\w+)\}/g, (m, k) => vars && vars[k] != null
    ? (k === "amount" ? tk(vars[k]) : (k === "n" || typeof vars[k] === "number") ? num(vars[k]) : esc(vars[k])) : m);
  function when(iso, dateOnly) {
    if (!iso) return "—";
    const d = new Date(String(iso).length <= 10 ? iso + "T00:00" : iso);
    if (isNaN(d)) return String(iso);
    const o = dateOnly ? { day: "numeric", month: "short", year: "numeric" }
      : { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" };
    return d.toLocaleString(I18N.getLang() === "bn" ? "bn-BD" : "en-GB", o);
  }
  const backBtn = (route, label) => '<button class="btn btn-ghost btn-sm" onclick="App.go(\'' + route + '\')">' + ic("arrowLeft") + label + '</button>';
  const link = (route, label) => '<a style="color:var(--b2);font-weight:700;cursor:pointer" onclick="event.preventDefault();App.go(\'' + route + '\')">' + label + '</a>';
  const courseTitle = p => I18N.field(App.course(p.courseId));
  const userOf = id => DB.users.find(u => u.id === id) || { name: id, email: "" };
  const staffName = () => (me() || {}).name || "Staff";

  /* ======================= notifications + audit ======================= */
  const PREF_OF = { exam: "exam", live: "live", result: "res", forum: "ans" };
  App.notifPrefs = function (u) {
    u = u || me(); if (!u) return {};
    u.notifPrefs = Object.assign({ exam: true, live: true, res: true, ans: true }, u.notifPrefs || {});
    return u.notifPrefs;
  };
  /* titleKey / bodyKey are i18n keys so the message follows the reader's language */
  App.notify = function (userId, type, titleKey, bodyKey, vars, route) {
    const u = DB.users.find(x => x.id === userId);
    const pk = PREF_OF[type];
    if (u && pk && App.notifPrefs(u)[pk] === false) return;
    DB.notifications.unshift({ id: "n" + Date.now() + Math.floor(Math.random() * 1000), userId, type, titleKey, bodyKey,
      vars: vars || {}, link: route || "", createdAt: nowIso(), read: false });
  };
  App.audit = function (action, target, reason, actor) {
    DB.auditLog.unshift({ id: "a" + Date.now() + Math.floor(Math.random() * 1000), actor: actor || staffName(), action, target,
      time: new Date().toISOString().slice(0, 16).replace("T", " "), reason: reason || "—" });
  };
  function ntText(n, f) {
    if (!n[f + "Key"]) return esc(I18N.field(n, f));
    const vars = { ...n.vars };
    for (const [key, records] of Object.entries({ course: DB.courses, lesson: DB.lessons, exam: DB.exams, title: DB.liveClasses, q: DB.threads })) {
      if (!vars[key]) continue;
      const record = records.find(r => [I18N.en, I18N.bn].some(dict => dict["content." + r.id + ".title"] === vars[key]));
      if (record) vars[key] = I18N.field(record);
    }
    return fill(t(n[f + "Key"]), vars);
  }

  /* ======================= enrollment helpers ======================= */
  function bump(bid, d) { const b = DB.batches.find(x => x.id === bid); if (b) b.enrolled = Math.max(0, Math.min(b.seats, b.enrolled + d)); }
  function activeEnrollment(uid, cid) { return DB.enrollments.find(e => e.studentId === uid && e.courseId === cid && (e.status || "active") === "active"); }
  function grantAccess(uid, cid, bid, source) {
    let e = DB.enrollments.find(x => x.studentId === uid && x.courseId === cid);
    if (e) {
      if (e.status !== "active") { e.status = "active"; e.batchId = bid || e.batchId; e.source = source; bump(e.batchId, 1); }
    } else {
      e = { id: "e" + Date.now(), studentId: uid, courseId: cid, batchId: bid, status: "active", progress: 0, source,
        access: { content: true, practice: true, demo: true, weekly: true, forum: true, leaderboard: true }, enrolledAt: today() };
      DB.enrollments.push(e); bump(bid, 1);
    }
    return e;
  }
  function revokeAccess(uid, cid, status) {
    const e = activeEnrollment(uid, cid);
    if (e) { e.status = status || "removed"; bump(e.batchId, -1); }
  }

  /* ======================= payment core ======================= */
  const P = App.pay = {};
  const METHODS = ["bkash", "nagad", "rocket", "card"];
  const M_INFO = { bkash: ["bKash", "#D12053", "b"], nagad: ["Nagad", "#E8590C", "N"], rocket: ["Rocket", "#7B2D8B", "R"] };
  const PAID = ["CONFIRMED", "REFUND_REQUESTED", "REFUNDED"];
  P.methodName = m => { const k = String(m || "").toLowerCase(); if (k === "card") return t("gw.card"); return (M_INFO[k] || [])[0] || m || "—"; };
  P.methodIcon = m => {
    const k = String(m || "").toLowerCase(), i = M_INFO[k];
    return '<span class="pay-mi" style="background:' + (i ? i[1] : "var(--b3)") + '" aria-hidden="true">' + (i ? i[2] : ic("card")) + '</span>';
  };
  P.when = when;
  P.byId = id => DB.payments.find(p => p.id === id);
  P.mine = () => { const u = me(); return u ? DB.payments.filter(p => p.studentId === u.id).sort((a, b) => new Date(b.submittedAt || 0) - new Date(a.submittedAt || 0)) : []; };
  const ST = { INITIATED: ["pay.stInit", "gray"], PENDING: ["pay.stPending", "amber"], CONFIRMED: ["pay.stPaid", "green"], FAILED: ["pay.stFailed", "red"],
    REJECTED: ["pay.stFailed", "red"], REFUND_REQUESTED: ["pay.stRefundReq", "purple"], REFUNDED: ["pay.stRefunded", "blue"] };
  P.statusLabel = p => t((ST[p.status] || ST.PENDING)[0]);
  P.badge = p => '<span class="badge ' + (ST[p.status] || ST.PENDING)[1] + '">' + P.statusLabel(p) + '</span>';
  P.resultRoute = p => "payment/" + (PAID.indexOf(p.status) > -1 ? "success" : (p.status === "FAILED" || p.status === "REJECTED") ? "failed" : "pending") + "/" + p.id;
  const orderNo = () => "ICTG-" + String(new Date().getFullYear()).slice(-2) + "-" + String(Date.now()).slice(-6);
  function failText(p) {
    return p.reason === "cancelled" ? t("pay.failCancelled") : p.reason === "staff" ? fill(t("pay.failStaff"), { reason: p.staffNote || "" }) : t("pay.failDeclined");
  }
  function confirmPayment(p, actor) {
    p.status = "CONFIRMED"; p.verifiedBy = actor; p.verifiedAt = nowIso();
    grantAccess(p.studentId, p.courseId, p.batchId, "payment");
    if (p.coupon) { const cp = DB.coupons.find(c => c.code === p.coupon); if (cp) cp.used = (cp.used || 0) + 1; }
  }

  /* promo codes */
  function couponCheck(code) {
    const cp = DB.coupons.find(c => c.code === code);
    if (!cp || !cp.active) return { ok: false, msg: "co.codeBad" };
    if (cp.expiry && cp.expiry < today()) return { ok: false, msg: "co.codeExpired" };
    if (cp.limit && cp.used >= cp.limit) return { ok: false, msg: "co.codeUsedUp" };
    const used = DB.payments.filter(p => p.studentId === me().id && p.coupon === cp.code && ["CONFIRMED", "REFUND_REQUESTED", "PENDING"].indexOf(p.status) > -1).length;
    if (cp.perUser && used >= cp.perUser) return { ok: false, msg: "co.codeYours" };
    return { ok: true, cp };
  }
  function discountOf(code, price) {
    const cp = DB.coupons.find(c => c.code === code); if (!cp) return 0;
    return Math.min(price, cp.type === "fixed" ? cp.value : Math.round(price * cp.value / 100));
  }

  /* ======================= checkout ======================= */
  let co = { cid: null, bid: null, coupon: null, agree: false };
  App.enroll = function (cid) {
    if (App.state.user) { App.go("checkout/" + cid); return; }
    App.sess.set("next", "checkout/" + cid);
    App.toast(t("co.signinFirst"));
    App.go("login");
  };
  V.checkout = function (p) {
    const c = App.course(p[0]) || DB.courses[0], u = me();
    if (co.cid !== c.id) co = { cid: c.id, bid: null, coupon: null, agree: false };
    const back = backBtn("course/" + c.id, esc(I18N.field(c)));
    const head = App.pageHead(t("co.title") + " · " + esc(I18N.field(c)), t("co.sub"));
    const stateCard = (tone, icon, title, sub, btns) => back + head + '<div class="card p pad-l" style="max-width:760px"><div class="row" style="gap:14px;align-items:flex-start">' +
      '<span class="tile ' + tone + '">' + ic(icon) + '</span><div class="grow"><h3>' + title + '</h3><p class="small mt-s">' + sub + '</p></div></div>' +
      '<div class="row wrap mt" style="gap:10px">' + btns + '</div></div>';
    if (activeEnrollment(u.id, c.id)) return stateCard("green", "check", t("co.already"), t("co.alreadySub"),
      '<button class="btn btn-primary" onclick="App.go(\'chapters/' + c.id + '\')">' + t("co.goCourse") + ' ' + ic("arrowRight") + '</button>' +
      '<button class="btn btn-outline" onclick="App.go(\'payments\')">' + t("s.payments") + '</button>');
    const pend = DB.payments.find(x => x.studentId === u.id && x.courseId === c.id && x.status === "PENDING");
    if (pend) return stateCard("amber", "clock", t("co.pendingT"), t("co.pendingSub"),
      '<button class="btn btn-primary" onclick="App.go(\'payment/pending/' + pend.id + '\')">' + ic("refresh") + t("co.checkStatus") + '</button>' +
      '<button class="btn btn-outline" onclick="App.go(\'payments\')">' + t("s.payments") + '</button>');

    const batches = DB.batches.filter(b => b.courseId === c.id && b.status !== "ended");
    if (!batches.some(b => b.id === co.bid && b.enrolled < b.seats)) { const f = batches.find(b => b.enrolled < b.seats); co.bid = f ? f.id : null; }
    const b = DB.batches.find(x => x.id === co.bid);
    const price = b ? b.price : c.price;
    if (co.coupon && !couponCheck(co.coupon).ok) co.coupon = null;
    const disc = co.coupon ? discountOf(co.coupon, price) : 0, total = Math.max(0, price - disc);

    const bRow = x => {
      const left = Math.max(0, x.seats - x.enrolled), full = left === 0, on = x.id === co.bid;
      return '<button type="button" class="radio-card' + (on ? " on" : "") + (full ? " off" : "") + '" style="text-align:left;font:inherit;color:inherit;width:100%"' +
        (full ? ' disabled' : ' onclick="App.co.batch(\'' + x.id + '\')"') + ' aria-pressed="' + on + '">' +
        '<div class="between"><b>' + esc(I18N.field(x, "name")) + '</b>' + (full ? '<span class="badge gray">' + t("co.full") + '</span>'
          : '<span class="badge ' + (x.status === "running" ? "blue" : "green") + '">' + t(x.status === "running" ? "b.running" : "st.open") + '</span>') + '</div>' +
        '<div class="small muted mt-s">' + when(x.start, true) + ' → ' + when(x.end, true) + '</div>' +
        '<div class="between small mt-s"><span>' + fill(t("co.seatsLeftN"), { n: left }) + '</span><b>' + tk(x.price) + '</b></div></button>';
    };
    const left = '<div class="stack">' +
      '<div class="card p pad-l"><div class="eyebrow">' + t("co.step") + ' ' + num(1) + '</div><h3>' + t("co.chooseBatch") + '</h3>' +
        (batches.length ? '<div class="stack mt">' + batches.map(bRow).join("") + '</div>' : '<div class="notice warn mt">' + t("co.noBatch") + '</div>') + '</div>' +
      '<div class="card p pad-l"><div class="eyebrow">' + t("co.step") + ' ' + num(2) + '</div><h3>' + t("co.howPay") + '</h3>' +
        '<p class="small">' + t("co.howPaySub") + '</p>' +
        '<div class="pay-methods mt">' + METHODS.map(m => '<div class="pay-m">' + P.methodIcon(m) + '<span>' + P.methodName(m) + '</span></div>').join("") + '</div>' +
        '<div class="mt">' + ["co.safe1", "co.safe2", "co.safe3"].map(k => '<div class="row-ok">' + ic("check") + t(k) + '</div>').join("") + '</div></div>' +
      '<div class="card p pad-l"><div class="eyebrow">' + t("co.step") + ' ' + num(3) + '</div><h3>' + t("co.next") + '</h3>' +
        '<div class="list mt">' + ["co.n1", "co.n2", "co.n3"].map((k, i) => '<div class="li"><span class="tile sm">' + num(i + 1) + '</span><div class="li-t">' + t(k) + '</div></div>').join("") + '</div></div>' +
      '</div>';
    const summary = '<div class="card p pad-l"><h3>' + t("co.summary") + '</h3>' +
      '<div class="between small mt"><span class="muted">' + t("c.course") + '</span><b style="text-align:right;max-width:62%">' + esc(I18N.field(c)) + '</b></div>' +
      '<div class="between small mt-s"><span class="muted">' + t("c.batch") + '</span><b style="text-align:right;max-width:62%">' + (b ? esc(I18N.field(b, "name")) : "—") + '</b></div>' +
      '<div class="between small mt-s"><span class="muted">' + t("co.fee") + '</span><b>' + tk(price) + '</b></div>' +
      (disc ? '<div class="between small mt-s"><span class="muted">' + t("co.discount") + ' · ' + esc(co.coupon) + '</span><b style="color:var(--green)">−' + tk(disc) + '</b></div>' : '') +
      '<div class="divider"></div><div class="between"><b>' + t("co.total") + '</b><b style="font-size:22px">' + tk(total) + '</b></div>' +
      (co.coupon
        ? '<div class="notice ok mt small between"><span>' + fill(t("co.codeApplied"), { code: co.coupon }) + '</span><button type="button" class="qa-link" onclick="App.co.removeCoupon()">' + t("co.remove") + '</button></div>'
        : '<div class="field mt"><label class="label" for="co-coupon">' + t("e.coupon") + '</label><div class="row"><input class="input" id="co-coupon" placeholder="ICT100" autocomplete="off" onkeydown="if(event.key===\'Enter\')App.co.applyCoupon()">' +
          '<button class="btn btn-outline btn-sm" onclick="App.co.applyCoupon()">' + t("a.apply") + '</button></div></div>') +
      '<label class="check mt"><input type="checkbox" id="co-agree"' + (co.agree ? " checked" : "") + ' onchange="App.co.agree(this.checked)"><span>' +
        t("co.agreeA") + ' ' + link("terms", t("ft.terms")) + ' ' + t("co.and") + ' ' + link("refund", t("ft.refund")) + t("co.agreeB") + '</span></label>' +
      '<div class="notice err small mt-s" id="co-agree-err" role="alert" hidden>' + t("co.needAgree") + '</div>' +
      '<button class="btn btn-primary btn-block btn-lg mt"' + (b ? "" : " disabled") + ' onclick="App.co.pay(\'' + c.id + '\')">' + ic("lock") + ' ' + t("co.pay") + ' ' + tk(total) + '</button>' +
      '<p class="tiny muted center mt-s">' + t("co.demoNote") + '</p></div>';
    return back + head + '<div class="grid checkout-grid">' + left + '<div class="co-side">' + summary + '</div></div>';
  };
  App.co = {
    batch(id) { co.bid = id; App.render(); },
    agree(v) { co.agree = !!v; const e = document.getElementById("co-agree-err"); if (e && v) e.hidden = true; },
    applyCoupon() {
      const code = val("co-coupon").trim().toUpperCase();
      if (!code) { App.toast(t("co.codeEmpty")); return; }
      const r = couponCheck(code);
      if (!r.ok) { App.toast(t(r.msg)); return; }
      co.coupon = r.cp.code; App.toast(t("co.codeOk")); App.render();
    },
    removeCoupon() { co.coupon = null; App.render(); },
    pay(cid) {
      if (!co.agree) {
        const e = document.getElementById("co-agree-err"); if (e) e.hidden = false;
        const cb = document.getElementById("co-agree"); if (cb) cb.focus();
        App.toast(t("co.needAgree")); return;
      }
      const c = App.course(cid), b = DB.batches.find(x => x.id === co.bid);
      if (!c || !b || b.enrolled >= b.seats) { App.toast(t("co.noSeat")); return; }
      const disc = co.coupon ? discountOf(co.coupon, b.price) : 0;
      const rec = { id: "p" + Date.now(), orderNo: orderNo(), studentId: me().id, courseId: cid, batchId: b.id, gateway: "SSLCommerz",
        method: null, listPrice: b.price, discount: disc, coupon: co.coupon, amount: Math.max(0, b.price - disc), trxId: null,
        status: "INITIATED", reason: "", submittedAt: nowIso(), verifiedBy: null, verifiedAt: null, refund: null };
      DB.payments.unshift(rec); App.dbSave();
      co = { cid: null, bid: null, coupon: null, agree: false };
      App.go("gateway/" + rec.id);
    }
  };

  /* ======================= simulated SSLCommerz gateway ======================= */
  let gw = { id: null, m: "bkash", busy: false };
  function gwShell(inner) {
    return '<div class="card" style="overflow:hidden;padding:0;margin-top:14px">' + inner + '</div>' +
      '<p class="tiny muted center mt">' + t("pay.processedBy") + '</p>';
  }
  V.gateway = function (p) {
    const pay = P.byId(p[0]);
    if (!pay || pay.studentId !== me().id) return gwShell('<div class="pad-l center"><span class="tile red lg" style="margin:0 auto">' + ic("alert") + '</span>' +
      '<h2 class="mt">' + t("gw.notFound") + '</h2><button class="btn btn-primary mt" onclick="App.go(\'payments\')">' + t("s.payments") + '</button></div>');
    if (pay.status !== "INITIATED") return gwShell('<div class="pad-l center"><span class="tile lg" style="margin:0 auto">' + ic("info") + '</span>' +
      '<h2 class="mt">' + t("gw.done") + '</h2><button class="btn btn-primary mt" onclick="App.go(\'' + P.resultRoute(pay) + '\')">' + t("gw.seeResult") + '</button></div>');
    if (gw.id !== pay.id) gw = { id: pay.id, m: "bkash", busy: false };
    const mName = P.methodName(gw.m);
    return gwShell(
      '<div class="pad-l gw-head"><div class="between"><div class="row" style="gap:10px"><span class="tile" style="background:rgba(255,255,255,.2);color:#fff">' + ic("shield") + '</span>' +
        '<div><b>SSLCommerz</b><div class="tiny">' + t("gw.secure") + '</div></div></div>' + ic("lock") + '</div>' +
        '<div class="gw-line"></div>' +
        '<div class="between small"><span>' + t("gw.merchant") + '</span><b>' + t("brand.name") + '</b></div>' +
        '<div class="between small mt-s"><span>' + t("gw.order") + '</span><b class="mono">' + esc(pay.orderNo) + '</b></div>' +
        '<div class="between mt-s" style="align-items:flex-end"><span class="small" style="max-width:60%">' + esc(courseTitle(pay)) + '</span><b style="font-size:24px">' + tk(pay.amount) + '</b></div></div>' +
      '<div class="pad-l"><div class="label" id="gw-lbl">' + t("gw.choose") + '</div>' +
        '<div class="pay-methods" role="radiogroup" aria-labelledby="gw-lbl">' + METHODS.map(m => '<button type="button" class="pay-m' + (m === gw.m ? " on" : "") + '" role="radio" aria-checked="' + (m === gw.m) +
          '" onclick="App.gw.method(\'' + m + '\')">' + P.methodIcon(m) + '<span>' + P.methodName(m) + '</span></button>').join("") + '</div>' +
        '<div class="notice mt small">' + (gw.m === "card" ? t("gw.cardHint") : fill(t("gw.walletHint"), { amount: pay.amount, method: mName })) + '</div>' +
        '<button class="btn btn-primary btn-block btn-lg mt" onclick="App.gw.finish(\'success\')">' + ic("lock") + ' ' + fill(t("gw.payWith"), { amount: pay.amount, method: mName }) + '</button>' +
        '<div class="notice warn mt small">' + t("gw.demo") + '<div class="row wrap mt-s" style="gap:8px">' +
          '<button class="btn btn-outline btn-sm" onclick="App.gw.finish(\'failed\')">' + t("gw.simFail") + '</button>' +
          '<button class="btn btn-outline btn-sm" onclick="App.gw.finish(\'pending\')">' + t("gw.simPend") + '</button></div></div>' +
        '<button class="btn btn-ghost btn-block mt-s" onclick="App.gw.cancel()">' + t("gw.cancel") + '</button></div>');
  };
  App.gw = {
    method(m) { if (METHODS.indexOf(m) > -1) { gw.m = m; App.render(); } },
    finish(outcome) {
      const pay = P.byId(gw.id);
      if (!pay || pay.status !== "INITIATED" || gw.busy) return;
      gw.busy = true;
      pay.method = gw.m; pay.trxId = "SSL" + String(Date.now()).slice(-10); pay.submittedAt = nowIso();
      const vars = { course: courseTitle(pay), amount: pay.amount };
      App.toast(t("gw.processing"));
      setTimeout(function () {
        gw.busy = false;
        if (outcome === "success") {
          confirmPayment(pay, "SSLCommerz");
          App.audit("PAYMENT_CONFIRMED", pay.id + " · ৳" + pay.amount + " · " + pay.trxId, "Gateway success", "SSLCommerz");
          App.notify(pay.studentId, "payment", "nt.paidT", "nt.paidB", vars, "payment/success/" + pay.id);
        } else if (outcome === "failed") {
          pay.status = "FAILED"; pay.reason = "declined";
          App.notify(pay.studentId, "payment", "nt.failT", "nt.failB", vars, "payment/failed/" + pay.id);
        } else {
          pay.status = "PENDING";
          App.notify(pay.studentId, "payment", "nt.pendT", "nt.pendB", vars, "payment/pending/" + pay.id);
        }
        App.dbSave();
        App.go(P.resultRoute(pay));
      }, 700);
    },
    cancel() {
      const pay = P.byId(gw.id);
      if (!pay || pay.status !== "INITIATED") { App.go("payments"); return; }
      pay.status = "FAILED"; pay.reason = "cancelled"; pay.submittedAt = nowIso();
      App.dbSave(); App.go("payment/failed/" + pay.id);
    }
  };

  /* ======================= payment result pages ======================= */
  function factRows(rows) {
    return '<div class="rc-rows">' + rows.map(r => '<div class="rc-row"><span>' + r[0] + '</span><b' + (r[2] ? ' class="mono"' : '') + '>' + esc(r[1]) + '</b></div>').join("") + '</div>';
  }
  V.payment = function (p) {
    const kind0 = ["success", "failed", "pending"].indexOf(p[0]) > -1 ? p[0] : "success";
    let pay = p[1] ? P.byId(p[1]) : null;
    if (pay && pay.studentId !== me().id) pay = null;
    if (!pay) {
      const want = { success: PAID, failed: ["FAILED", "REJECTED"], pending: ["PENDING", "INITIATED"] }[kind0];
      pay = P.mine().find(x => want.indexOf(x.status) > -1);
    }
    if (!pay) return backBtn("payments", t("s.payments")) + App.pageHead(t("s.payments")) +
      App.empty(t("pay.none"), '<button class="btn btn-primary" onclick="App.go(\'courses\')">' + t("d.browseCourses") + '</button>');
    const c = App.course(pay.courseId) || {}, b = DB.batches.find(x => x.id === pay.batchId) || {}, st = pay.status;
    const kind = PAID.indexOf(st) > -1 ? "success" : (st === "FAILED" || st === "REJECTED") ? "failed" : st === "INITIATED" ? "init" : "pending";
    const tone = { success: "green", failed: "red", pending: "amber", init: "slate" }[kind];
    const icn = { success: "check", failed: "x", pending: "clock", init: "card" }[kind];
    const title = t({ success: "pay.okT", failed: "pay.failT", pending: "pay.pendT", init: "pay.initT" }[kind]);
    const sub = kind === "success" ? fill(t("pay.okSub"), { course: I18N.field(c) }) : kind === "pending" ? t("pay.pendSub")
      : kind === "init" ? t("pay.initSub") : failText(pay) + " " + t("pay.failSub");
    let btns = "";
    if (kind === "success") btns = (st !== "REFUNDED" ? '<button class="btn btn-primary" onclick="App.go(\'chapters/' + pay.courseId + '\')">' + t("co.goCourse") + ' ' + ic("arrowRight") + '</button>' : '') +
      '<button class="btn btn-outline" onclick="App.pay.receipt(\'' + pay.id + '\')">' + ic("download") + t("pay.downloadR") + '</button>' +
      '<button class="btn btn-ghost" onclick="App.go(\'payments\')">' + t("s.payments") + '</button>';
    else if (kind === "failed") btns = '<button class="btn btn-primary" onclick="App.go(\'checkout/' + pay.courseId + '\')">' + ic("refresh") + t("pay.tryAgain") + '</button>' +
      '<button class="btn btn-outline" onclick="App.go(\'course/' + pay.courseId + '\')">' + t("pay.backCourse") + '</button>';
    else if (kind === "pending") btns = '<button class="btn btn-primary" onclick="App.pay.check(\'' + pay.id + '\')">' + ic("refresh") + t("pay.checkAgain") + '</button>' +
      '<button class="btn btn-outline" onclick="App.go(\'support\')">' + ic("help") + t("pay.contact") + '</button>';
    else btns = '<button class="btn btn-primary" onclick="App.go(\'gateway/' + pay.id + '\')">' + t("pay.continue") + ' ' + ic("arrowRight") + '</button>' +
      '<button class="btn btn-outline" onclick="App.pay.abandon(\'' + pay.id + '\')">' + t("pay.abandon") + '</button>';
    return '<div style="max-width:760px"><div class="card p pad-l"><div class="row" style="gap:16px;align-items:flex-start">' +
      '<span class="tile ' + tone + ' lg">' + ic(icn) + '</span><div class="grow"><div class="between wrap" style="gap:8px"><h1 class="page-title">' + title + '</h1>' + P.badge(pay) + '</div>' +
      '<p class="mt-s">' + sub + '</p></div></div><div class="divider"></div>' +
      factRows([[t("e.amount"), tk(pay.amount)], [t("e.method"), P.methodName(pay.method)], [t("e.trx"), pay.trxId || "—", 1], [t("pay.order"), pay.orderNo || pay.id, 1],
        [t("c.course"), I18N.field(c) || ""], [t("c.batch"), I18N.field(b, "name") || "—"], [t("pay.date"), when(pay.verifiedAt || pay.submittedAt)]]) +
      (kind === "pending" ? '<div class="notice warn mt small">' + t("pay.pend24") + '</div>' : '') +
      '<div class="row wrap mt" style="gap:10px">' + btns + '</div></div></div>';
  };
  P.check = function (id) {
    const p = P.byId(id); if (!p) { App.go("payments"); return; }
    if (p.status === "PENDING") { App.toast(t("pay.stillPending")); App.render(); return; }
    App.go(P.resultRoute(p));
  };
  P.abandon = function (id) {
    const p = P.byId(id); if (!p || p.status !== "INITIATED") return;
    p.status = "FAILED"; p.reason = "cancelled"; App.dbSave(); App.go("payment/failed/" + p.id);
  };

  /* ======================= receipt ======================= */
  function receiptRows(p) {
    const c = App.course(p.courseId) || {}, b = DB.batches.find(x => x.id === p.batchId) || {};
    return [[t("pay.order"), p.orderNo || p.id, 1], [t("c.course"), I18N.field(c) || ""], [t("c.batch"), I18N.field(b, "name") || "—"], [t("co.fee"), tk(p.listPrice || p.amount)]]
      .concat(p.discount ? [[t("co.discount") + (p.coupon ? " · " + p.coupon : ""), "−" + tk(p.discount)]] : [])
      .concat([[t("pay.total"), tk(p.amount)], [t("e.method"), P.methodName(p.method)], [t("e.trx"), p.trxId || "—", 1],
        [t("pay.date"), when(p.verifiedAt || p.submittedAt)], [t("pay.status"), P.statusLabel(p)]]);
  }
  P.receipt = function (id) {
    const p = P.byId(id); if (!p) return;
    const u = userOf(p.studentId);
    App.modal({
      title: t("pay.receipt"),
      body: '<div class="between"><div><b>' + t("brand.name") + '</b><div class="tiny muted">' + t("pay.receiptSub") + '</div></div>' + P.badge(p) + '</div>' +
        '<div class="divider"></div><div class="tiny muted">' + t("pay.billedTo") + '</div><b>' + esc(u.name) + '</b><div class="tiny muted">' + esc(u.email) + '</div>' +
        '<div class="divider"></div>' + factRows(receiptRows(p)) +
        '<div class="notice mt small">' + t("pay.processedBy") + '</div>',
      footer: '<button class="btn btn-outline" onclick="App.closeModal()">' + t("a.close") + '</button>' +
        '<button class="btn btn-primary" onclick="App.pay.download(\'' + p.id + '\')">' + ic("download") + t("a.download") + '</button>'
    });
  };
  P.download = function (id) {
    const p = P.byId(id); if (!p) return;
    const u = userOf(p.studentId);
    const rows = receiptRows(p).map(r => '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td></tr>').join("");
    const html = '<!doctype html><html lang="' + I18N.getLang() + '"><head><meta charset="utf-8"><title>' + esc(t("pay.receipt") + " " + (p.orderNo || p.id)) + '</title>' +
      '<style>body{font-family:system-ui,"Noto Sans Bengali",sans-serif;max-width:560px;margin:40px auto;padding:0 20px;color:#12233D}h1{font-size:22px;margin:0}' +
      'table{width:100%;border-collapse:collapse;margin-top:16px}td{padding:9px 0;border-bottom:1px solid #E4EBF6;font-size:14px}td:last-child{text-align:right;font-weight:700}' +
      'small{color:#5C6E85}</style></head><body><h1>' + esc(t("brand.name")) + '</h1><small>' + esc(t("pay.receiptSub")) + '</small>' +
      '<p><small>' + esc(t("pay.billedTo")) + '</small><br><b>' + esc(u.name) + '</b><br><small>' + esc(u.email) + '</small></p><table>' + rows + '</table>' +
      '<p><small>' + esc(t("pay.processedBy")) + '</small></p></body></html>';
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    a.download = "ICT-GOLPO-receipt-" + (p.orderNo || p.id) + ".html";
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
    App.toast(t("pay.downloaded"));
  };

  /* ======================= payment history + refunds ======================= */
  function refundBlock(p) {
    const r = p.refund; if (!r || r.status === "CANCELLED") return "";
    const step = (state, ttl, sub) => '<div class="li"><span class="tile sm ' + ({ done: "green", now: "amber", bad: "red" }[state] || "slate") + '">' +
      ic({ done: "check", now: "clock", bad: "x" }[state] || "lock") + '</span><div class="grow"><div class="li-t">' + ttl + '</div><div class="li-s">' + sub + '</div></div></div>';
    const method = { method: P.methodName(p.method) };
    return '<div class="list-box mt"><div class="list-box-head"><b class="small">' + t("rf.status") + '</b></div>' +
      step("done", t("rf.sent"), when(r.requestedAt) + " · " + esc(t("rf.r" + ((r.reason || 0) + 1))) + (r.note ? " · " + esc(r.note) : "")) +
      (r.status === "REQUESTED" ? step("now", t("rf.review"), t("rf.reviewS")) + step("next", t("rf.back"), fill(t("rf.backS"), method))
        : r.status === "APPROVED" ? step("done", t("rf.approved"), when(r.decidedAt)) + step("done", t("rf.back"), fill(t("rf.backDone"), method))
        : step("bad", t("rf.rejected"), esc(r.staffNote || ""))) + '</div>';
  }
  function payCard(p) {
    const c = App.course(p.courseId) || {}, b = DB.batches.find(x => x.id === p.batchId) || {};
    const canRefund = p.status === "CONFIRMED" && (!p.refund || ["REJECTED", "CANCELLED"].indexOf(p.refund.status) > -1);
    const btn = (cls, onclick, label, icon) => '<button class="btn ' + cls + ' btn-sm" onclick="' + onclick + '">' + (icon ? ic(icon) : "") + label + '</button>';
    let acts = "";
    if (PAID.indexOf(p.status) > -1) acts += btn("btn-outline", "App.pay.receipt('" + p.id + "')", t("pay.downloadR"), "download");
    if (canRefund) acts += btn("btn-ghost", "App.pay.refundForm('" + p.id + "')", t("pay.reqRefund"), "refresh");
    if (p.status === "REFUND_REQUESTED") acts += btn("btn-ghost", "App.pay.cancelRefund('" + p.id + "')", t("pay.cancelRefund"), "x");
    if (p.status === "PENDING") acts += btn("btn-primary", "App.go('payment/pending/" + p.id + "')", t("co.checkStatus"), "refresh");
    if (p.status === "FAILED" || p.status === "REJECTED") acts += btn("btn-primary", "App.go('checkout/" + p.courseId + "')", t("pay.tryAgain"), "refresh");
    if (p.status === "INITIATED") acts += btn("btn-primary", "App.go('gateway/" + p.id + "')", t("pay.continue"), "arrowRight") + btn("btn-ghost", "App.pay.abandon('" + p.id + "')", t("pay.abandon"), "x");
    const fact = (k, v, mono) => '<div class="between"><span class="muted">' + k + '</span><b' + (mono ? ' class="mono"' : '') + ' style="text-align:right">' + esc(v) + '</b></div>';
    return '<div class="card p"><div class="between" style="align-items:flex-start;gap:12px"><div class="row" style="gap:12px;align-items:flex-start;min-width:0">' +
      P.methodIcon(p.method) + '<div style="min-width:0"><div class="li-t">' + esc(I18N.field(c)) + '</div><div class="li-s">' + esc(I18N.field(b, "name")) + '</div></div></div>' + P.badge(p) + '</div>' +
      '<div class="grid grid-2 mt small" style="gap:6px 18px">' + fact(t("e.amount"), tk(p.amount)) + fact(t("e.method"), P.methodName(p.method)) +
        fact(t("e.trx"), p.trxId || "—", 1) + fact(t("pay.order"), p.orderNo || p.id, 1) + fact(t("pay.date"), when(p.submittedAt)) +
        (p.discount ? fact(t("co.discount"), "−" + tk(p.discount)) : '') + '</div>' +
      ((p.status === "FAILED" || p.status === "REJECTED") ? '<div class="notice err small mt">' + failText(p) + '</div>' : '') +
      refundBlock(p) +
      (acts ? '<div class="row wrap mt" style="gap:8px">' + acts + '</div>' : '') + '</div>';
  }
  V.payments = function () {
    const list = P.mine();
    const head = App.pageHead(t("s.payments"), t("pay.histSub"), '<button class="btn btn-outline btn-sm" onclick="App.go(\'refund\')">' + ic("file") + t("pay.refundPolicy") + '</button>');
    if (!list.length) return head + App.empty(t("pay.none"), '<button class="btn btn-primary" onclick="App.go(\'courses\')">' + t("d.browseCourses") + '</button>');
    return head + '<div class="list">' + list.map(payCard).join("") + '</div>' + '<div class="notice mt">' + ic("shield") + ' ' + t("pay.keepSafe") + '</div>';
  };
  P.refundForm = function (id) {
    const p = P.byId(id); if (!p) return;
    const b = DB.batches.find(x => x.id === p.batchId);
    let late = "";
    if (b && b.start) {
      const end = new Date(b.start + "T00:00"); end.setDate(end.getDate() + 7);
      if (Date.now() > end.getTime()) late = '<div class="notice warn mt small">' + fill(t("rf.late"), { date: when(end.toISOString(), true) }) + '</div>';
    }
    App.modal({
      title: t("rf.title"),
      body: '<div class="small muted">' + esc(courseTitle(p)) + ' · ' + tk(p.amount) + '</div>' +
        '<div class="field mt"><label class="label" for="rf-r">' + t("rf.reason") + '</label><select class="select" id="rf-r"><option value="">' + t("rf.choose") + '</option>' +
          [0, 1, 2, 3].map(i => '<option value="' + i + '">' + t("rf.r" + (i + 1)) + '</option>').join("") + '</select></div>' +
        '<div class="field"><label class="label" for="rf-n">' + t("rf.note") + '</label><textarea class="textarea" id="rf-n" style="min-height:80px"></textarea></div>' +
        '<div class="notice small">' + t("rf.window") + ' ' + t("rf.access") + '</div>' + late,
      footer: '<button class="btn btn-outline" onclick="App.closeModal()">' + t("a.cancel") + '</button>' +
        '<button class="btn btn-primary" onclick="App.pay.sendRefund(\'' + p.id + '\')">' + t("rf.send") + '</button>'
    });
  };
  P.sendRefund = function (id) {
    const p = P.byId(id); if (!p || p.status !== "CONFIRMED") return;
    const r = val("rf-r");
    if (r === "") { App.toast(t("rf.needReason")); return; }
    p.refund = { status: "REQUESTED", reason: +r, note: val("rf-n").trim(), requestedAt: nowIso() };
    p.status = "REFUND_REQUESTED";
    App.audit("REFUND_REQUESTED", p.id + " · ৳" + p.amount, t("rf.r" + (+r + 1)), me().name);
    App.notify(p.studentId, "payment", "nt.refundReqT", "nt.refundReqB", { course: courseTitle(p) }, "payments");
    App.dbSave(); App.closeModal(); App.toast(t("rf.sentToast")); App.render();
  };
  P.cancelRefund = function (id) {
    App.confirm(t("pay.cancelRefundQ"), function () {
      const p = P.byId(id); if (!p || p.status !== "REFUND_REQUESTED") return;
      p.status = "CONFIRMED"; p.refund.status = "CANCELLED";
      App.audit("REFUND_CANCELLED", p.id + " · ৳" + p.amount, "By student", me().name);
      App.notify(p.studentId, "payment", "nt.refundCancelT", "nt.refundCancelB", { course: courseTitle(p) }, "payments");
      App.dbSave(); App.toast(t("pay.refundCancelled")); App.render();
    }, { title: t("pay.cancelRefund") });
  };

  /* refund policy page (public) */
  V.refund = function () {
    const sec = [1, 2, 3, 4, 5].map(i => '<h3' + (i > 1 ? ' class="mt-l"' : '') + '>' + t("rf.pT" + i) + '</h3><p>' + t("rf.p" + i) + '</p>').join("");
    return '<div class="pub-wrap" style="padding-top:24px;max-width:820px">' + App.pageHead(t("ft.refund")) +
      '<div class="card p pad-l">' + sec +
      (App.state.user && App.state.user.role === "STUDENT" ? '<button class="btn btn-primary mt" onclick="App.go(\'payments\')">' + t("rf.goHistory") + ' ' + ic("arrowRight") + '</button>' : '') +
      '<div class="notice mt">' + t("rf.sample") + '</div></div></div>';
  };

  /* ======================= staff: payment queue ======================= */
  let qTab = "pending";
  function payFacts(p) {
    const b = DB.batches.find(x => x.id === p.batchId) || {};
    return '<div class="grid grid-2 mt small" style="gap:6px 18px">' +
      [[t("c.course"), courseTitle(p)], [t("c.batch"), I18N.field(b, "name") || "—"], [t("e.method"), P.methodName(p.method)], [t("e.amount"), tk(p.amount)],
        [t("e.trx"), p.trxId || "—"], [t("pay.date"), when(p.submittedAt)]].map(r =>
        '<div class="between"><span class="muted">' + r[0] + '</span><b style="text-align:right">' + esc(r[1]) + '</b></div>').join("") + '</div>';
  }
  function qCard(p, actions, extra) {
    const u = userOf(p.studentId);
    return '<div class="card p"><div class="between"><div><b>' + esc(u.name) + '</b><div class="tiny muted">' + esc(u.email) + '</div></div>' + P.badge(p) + '</div>' +
      payFacts(p) + (extra || "") + '<div class="row mt">' + actions + '</div></div>';
  }
  function refundInfo(p) {
    const r = p.refund || {}, b = DB.batches.find(x => x.id === p.batchId);
    return '<div class="notice warn mt small"><b>' + t("rf.reason") + ':</b> ' + esc(t("rf.r" + ((r.reason || 0) + 1))) +
      (r.note ? '<br><b>' + t("q.note") + ':</b> ' + esc(r.note) : '') +
      '<br><b>' + t("q.reqAt") + ':</b> ' + when(r.requestedAt) + (b && b.start ? ' · <b>' + t("q.batchStart") + ':</b> ' + when(b.start, true) : '') + '</div>';
  }
  function accessPane() {
    const students = DB.users.filter(u => u.role === "STUDENT");
    const rows = DB.enrollments.slice().reverse();
    const stBadge = e => (e.status || "active") === "active" ? '<span class="badge green">' + t("st.active") + '</span>'
      : e.status === "refunded" ? '<span class="badge blue">' + t("pay.stRefunded") + '</span>' : '<span class="badge gray">' + t("q.removed") + '</span>';
    return '<div class="card p pad-l"><h3>' + t("q.grantT") + '</h3><p class="small">' + t("q.grantSub") + '</p>' +
      '<div class="grid grid-2 mt" style="gap:12px"><div class="field"><label class="label" for="ga-user">' + t("q.student") + '</label><select class="select" id="ga-user">' +
        students.map(u => '<option value="' + esc(u.id) + '">' + esc(u.name) + ' · ' + esc(u.email) + '</option>').join("") + '</select></div>' +
      '<div class="field"><label class="label" for="ga-batch">' + t("c.batch") + '</label><select class="select" id="ga-batch">' +
        DB.batches.map(b => '<option value="' + b.id + '">' + esc(((App.course(b.courseId) || {}).code || "") + ' · ' + I18N.field(b, "name")) + '</option>').join("") + '</select></div></div>' +
      '<div class="field"><label class="label" for="ga-reason">' + t("q.reasonInternal") + '</label><input class="input" id="ga-reason" placeholder="' + esc(t("q.grantPh")) + '"></div>' +
      '<button class="btn btn-primary" onclick="App.q.grant()">' + ic("plus") + t("q.grant") + '</button></div>' +
      '<div class="section-head"><h2>' + t("q.access") + '</h2></div>' +
      (rows.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>' + t("q.student") + '</th><th>' + t("c.course") + '</th><th>' + t("c.batch") + '</th><th>' + t("q.source") +
        '</th><th>' + t("pay.status") + '</th><th></th></tr></thead><tbody>' + rows.map(e => '<tr><td><b>' + esc(userOf(e.studentId).name) + '</b></td><td>' + esc(I18N.field(App.course(e.courseId))) +
        '</td><td>' + esc(I18N.field(DB.batches.find(b => b.id === e.batchId), "name") || "—") + '</td><td>' + t(e.source === "manual" ? "q.srcManual" : "q.srcPayment") + '</td><td>' + stBadge(e) + '</td><td>' +
        ((e.status || "active") === "active" ? '<button class="btn btn-outline btn-sm" onclick="App.q.remove(\'' + e.id + '\')">' + t("q.remove") + '</button>'
          : '<button class="btn btn-soft btn-sm" onclick="App.q.restore(\'' + e.id + '\')">' + t("q.restore") + '</button>') + '</td></tr>').join("") + '</tbody></table></div>'
        : App.empty(t("q.noEnroll")));
  }
  function staffQueue() {
    const pend = DB.payments.filter(p => p.status === "PENDING"), refs = DB.payments.filter(p => p.status === "REFUND_REQUESTED");
    const tabs = [["pending", "q.tPending", pend.length], ["refunds", "q.tRefunds", refs.length], ["all", "q.tAll", null], ["access", "q.tAccess", null]];
    let body;
    if (qTab === "pending") body = pend.length ? '<div class="list">' + pend.map(p => qCard(p,
      '<button class="btn btn-outline" onclick="App.q.rejectPay(\'' + p.id + '\')">' + t("a.reject") + '</button>' +
      '<button class="btn btn-primary ml-auto" onclick="App.q.approvePay(\'' + p.id + '\')">' + ic("check") + t("a.approve") + '</button>')).join("") + '</div>' : App.empty(t("q.noPending"));
    else if (qTab === "refunds") body = refs.length ? '<div class="list">' + refs.map(p => qCard(p,
      '<button class="btn btn-outline" onclick="App.q.rejectRefund(\'' + p.id + '\')">' + t("q.rejectRefund") + '</button>' +
      '<button class="btn btn-danger ml-auto" onclick="App.q.approveRefund(\'' + p.id + '\')">' + ic("check") + t("q.approveRefund") + '</button>', refundInfo(p))).join("") + '</div>' : App.empty(t("q.noRefunds"));
    else if (qTab === "all") body = DB.payments.length ? '<div class="table-wrap"><table class="data"><thead><tr><th>' + t("q.student") + '</th><th>' + t("c.course") + '</th><th>' + t("e.amount") +
      '</th><th>' + t("e.method") + '</th><th>' + t("e.trx") + '</th><th>' + t("pay.date") + '</th><th>' + t("pay.status") + '</th></tr></thead><tbody>' +
      DB.payments.slice().sort((a, b) => new Date(b.submittedAt || 0) - new Date(a.submittedAt || 0)).map(p => '<tr><td><b>' + esc(userOf(p.studentId).name) + '</b></td><td>' + esc(courseTitle(p)) +
        '</td><td>' + tk(p.amount) + '</td><td>' + esc(P.methodName(p.method)) + '</td><td class="mono">' + esc(p.trxId || "—") + '</td><td>' + when(p.submittedAt) + '</td><td>' + P.badge(p) + '</td></tr>').join("") +
      '</tbody></table></div>' : App.empty(t("pay.none"));
    else body = accessPane();
    return App.pageHead(t("m.payments"), t("q.sub")) +
      '<div class="tabs mb">' + tabs.map(x => '<button class="' + (qTab === x[0] ? "on" : "") + '" onclick="App.q.tab(\'' + x[0] + '\')">' + t(x[1]) +
        (x[2] != null ? ' <span class="qa-chip-n">' + num(x[2]) + '</span>' : '') + '</button>').join("") + '</div>' +
      body + '<div class="notice mt">' + ic("shield") + ' ' + t("q.footNote") + '</div>';
  }
  V["payment-queue"] = V["admin-payments"] = staffQueue;

  /* a confirm dialog with a required reason (shared with the student) */
  function reasonModal(title, msg, yes, onOk, danger) {
    window.__reasonOk = function () {
      const r = val("q-reason").trim();
      if (!r) { App.toast(t("q.needReason")); return; }
      App.closeModal(); onOk(r);
    };
    App.modal({
      title, size: "sm",
      body: '<p>' + msg + '</p><div class="field mt"><label class="label" for="q-reason">' + t("q.reason") + '</label><textarea class="textarea" id="q-reason" style="min-height:80px"></textarea></div>' +
        '<div class="notice warn">' + t("q.auditNote") + '</div>',
      footer: '<button class="btn btn-outline" onclick="App.closeModal()">' + t("a.cancel") + '</button>' +
        '<button class="btn ' + (danger ? "btn-danger" : "btn-primary") + '" onclick="window.__reasonOk()">' + yes + '</button>'
    });
  }
  const done = msg => { App.dbSave(); App.toast(msg); App.render(); };
  App.q = {
    tab(k) { qTab = ["pending", "refunds", "all", "access"].indexOf(k) > -1 ? k : "pending"; App.render(); },
    approvePay(id) {
      const p = P.byId(id); if (!p || p.status !== "PENDING") return;
      App.confirm(fill(t("q.approvePayQ"), { amount: p.amount, name: userOf(p.studentId).name }), function () {
        confirmPayment(p, staffName());
        App.audit("PAYMENT_CONFIRMED", p.id + " · ৳" + p.amount + " · " + (p.trxId || ""), t("q.byStaff"));
        App.notify(p.studentId, "payment", "nt.paidT", "nt.paidB", { course: courseTitle(p), amount: p.amount }, "payment/success/" + p.id);
        done(t("q.approved"));
      }, { title: t("q.verifyT"), note: t("q.auditNote") });
    },
    rejectPay(id) {
      const p = P.byId(id); if (!p || p.status !== "PENDING") return;
      reasonModal(t("q.rejectPayT"), fill(t("q.rejectPayQ"), { name: userOf(p.studentId).name }), t("a.reject"), function (r) {
        p.status = "FAILED"; p.reason = "staff"; p.staffNote = r; p.verifiedBy = staffName(); p.verifiedAt = nowIso();
        App.audit("PAYMENT_REJECTED", p.id + " · ৳" + p.amount + " · " + (p.trxId || ""), r);
        App.notify(p.studentId, "payment", "nt.payRejT", "nt.payRejB", { course: courseTitle(p), reason: r }, "payment/failed/" + p.id);
        done(t("q.rejected"));
      }, true);
    },
    approveRefund(id) {
      const p = P.byId(id); if (!p || p.status !== "REFUND_REQUESTED") return;
      App.confirm(fill(t("q.approveRefundQ"), { amount: p.amount, name: userOf(p.studentId).name }), function () {
        p.status = "REFUNDED"; p.refund.status = "APPROVED"; p.refund.decidedBy = staffName(); p.refund.decidedAt = nowIso();
        revokeAccess(p.studentId, p.courseId, "refunded");
        App.audit("REFUND_APPROVED", p.id + " · ৳" + p.amount, t("rf.r" + ((p.refund.reason || 0) + 1)));
        App.notify(p.studentId, "payment", "nt.refundOkT", "nt.refundOkB", { course: courseTitle(p), amount: p.amount }, "payments");
        done(t("q.refunded"));
      }, { title: t("q.approveRefundT"), note: t("q.auditNote"), danger: true, yes: t("q.approveRefund") });
    },
    rejectRefund(id) {
      const p = P.byId(id); if (!p || p.status !== "REFUND_REQUESTED") return;
      reasonModal(t("q.rejectRefundT"), fill(t("q.rejectRefundQ"), { name: userOf(p.studentId).name }), t("q.rejectRefund"), function (r) {
        p.status = "CONFIRMED"; p.refund.status = "REJECTED"; p.refund.staffNote = r; p.refund.decidedBy = staffName(); p.refund.decidedAt = nowIso();
        App.audit("REFUND_REJECTED", p.id + " · ৳" + p.amount, r);
        App.notify(p.studentId, "payment", "nt.refundNoT", "nt.refundNoB", { course: courseTitle(p), reason: r }, "payments");
        done(t("q.refundRejected"));
      });
    },
    grant() {
      const uid = val("ga-user"), b = DB.batches.find(x => x.id === val("ga-batch")), why = val("ga-reason").trim();
      if (!uid || !b) return;
      if (!why) { App.toast(t("q.needReason")); const el = document.getElementById("ga-reason"); if (el) el.focus(); return; }
      if (activeEnrollment(uid, b.courseId)) { App.toast(t("q.already")); return; }
      const name = userOf(uid).name, course = I18N.field(App.course(b.courseId));
      App.confirm(fill(t("q.grantQ"), { name, course }), function () {
        grantAccess(uid, b.courseId, b.id, "manual");
        App.audit("ACCESS_GRANTED", name + " → " + course + " · " + b.name, why);
        App.notify(uid, "payment", "nt.accessT", "nt.accessB", { course }, "chapters/" + b.courseId);
        done(t("q.granted"));
      }, { title: t("q.grantT"), note: t("q.auditNote") });
    },
    remove(eid) {
      const e = DB.enrollments.find(x => x.id === eid); if (!e) return;
      const name = userOf(e.studentId).name, course = I18N.field(App.course(e.courseId));
      reasonModal(t("q.remove"), fill(t("q.removeQ"), { name, course }), t("q.remove"), function (r) {
        revokeAccess(e.studentId, e.courseId, "removed");
        App.audit("ACCESS_REMOVED", name + " → " + course, r);
        App.notify(e.studentId, "payment", "nt.accessOffT", "nt.accessOffB", { course, reason: r }, "support");
        done(t("q.removedToast"));
      }, true);
    },
    restore(eid) {
      const e = DB.enrollments.find(x => x.id === eid); if (!e) return;
      const name = userOf(e.studentId).name, course = I18N.field(App.course(e.courseId));
      App.confirm(fill(t("q.restoreQ"), { name, course }), function () {
        grantAccess(e.studentId, e.courseId, e.batchId, "manual");
        App.audit("ACCESS_GRANTED", name + " → " + course, t("q.restored"));
        App.notify(e.studentId, "payment", "nt.accessT", "nt.accessB", { course }, "chapters/" + e.courseId);
        done(t("q.restored"));
      }, { title: t("q.restore"), note: t("q.auditNote") });
    }
  };

  /* ======================= auth: sign-up code, forgot / otp / reset / done ======================= */
  const FLOW = "authFlow", DONE = "authDone";
  const flow = () => App.sess.get(FLOW, null);
  const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const phoneOk = v => /^01[3-9]\d{8}$/.test(v);
  const mask = s => s.indexOf("@") > -1 ? s.split("@")[0].slice(0, 2) + "•••@" + s.split("@")[1] : s.slice(0, 3) + "•••••" + s.slice(-3);
  const authCard = App.authCard;
  const field = (id, label, attrs, hint) => '<div class="field"><label class="label" for="' + id + '">' + label + '</label><input class="input" id="' + id + '" ' + (attrs || "") + '>' +
    (hint ? '<div class="tiny muted mt-s">' + hint + '</div>' : '') + '</div>';
  function bad(id, key) { App.toast(t(key)); const el = document.getElementById(id); if (el) el.focus(); return false; }

  V.signup = function () {
    const opt = arr => arr.map(x => '<option value="' + esc(x) + '">' + esc(arr === DB.boards ? t("bd." + x) : arr === DB.schools ? x : num(x)) + '</option>').join("");
    return authCard(t("auth.signup"), t("su.sub"),
      field("su-name", t("auth.name"), 'autocomplete="name"') +
      field("su-email", t("auth.email"), 'type="email" autocomplete="email" placeholder="you@example.com"') +
      field("su-phone", t("auth.phone"), 'inputmode="tel" autocomplete="tel-national" placeholder="01XXXXXXXXX" maxlength="11"') +
      '<div class="grid grid-2"><div class="field"><label class="label" for="su-board">' + t("su.board") + '</label><select class="select" id="su-board">' + opt(DB.boards) + '</select></div>' +
      '<div class="field"><label class="label" for="su-year">' + t("su.year") + '</label><select class="select" id="su-year">' + opt(["2026", "2027", "2028"]) + ' </select></div></div>' +
      '<div class="field"><label class="label" for="su-school">' + t("su.school") + '</label><select class="select" id="su-school">' + opt(DB.schools) + '</select></div>' +
      field("su-pass", t("auth.password"), 'type="password" autocomplete="new-password"', t("su.passHint")) +
      '<label class="check"><input type="checkbox" id="su-agree"><span>' + t("co.agreeA") + ' ' + link("terms", t("ft.terms")) + ' ' + t("co.and") + ' ' + link("privacy", t("ft.privacy")) + t("co.agreeB") + '</span></label>' +
      '<button class="btn btn-primary btn-block btn-lg mt" onclick="App.auth.signup()">' + t("su.sendCode") + '</button>' +
      '<button class="btn btn-outline btn-block mt-s" onclick="App.toast(window.t(\'auth.googleNote\'))">' + t("auth.google") + '</button>' +
      '<p class="small center mt">' + t("auth.haveAccount") + ' ' + link("login", t("nav.login")) + '</p>', t("su.step"));
  };
  V.forgot = function () {
    return authCard(t("fg.title"), t("fg.sub"),
      field("fg-id", t("fg.id"), 'autocomplete="username" placeholder="you@example.com · 01XXXXXXXXX" onkeydown="if(event.key===\'Enter\')App.auth.forgot()"') +
      '<button class="btn btn-primary btn-block btn-lg" onclick="App.auth.forgot()">' + t("su.sendCode") + '</button>' +
      '<div class="notice mt small">' + t("fg.changed") + ' ' + link("contact", t("nav.contact")) + '</div>' +
      '<p class="small center mt">' + link("login", t("fg.back")) + '</p>', t("fg.step"));
  };
  V.otp = function () {
    const f = flow();
    if (!f) return authCard(t("otp.noFlowT"), t("otp.noFlowS"),
      '<button class="btn btn-primary btn-block" onclick="App.go(\'signup\')">' + t("auth.signup") + '</button>' +
      '<button class="btn btn-outline btn-block mt-s" onclick="App.go(\'forgot\')">' + t("auth.forgot") + '</button>' +
      '<p class="small center mt">' + link("login", t("fg.back")) + '</p>');
    return authCard(t("otp.title"), fill(t("otp.sub"), { target: mask(f.target) }),
      '<div class="label" id="otp-lbl">' + t("otp.label") + '</div>' +
      '<div class="otp-row" id="otp-box" role="group" aria-labelledby="otp-lbl">' + [1, 2, 3, 4, 5, 6].map(i =>
        '<input inputmode="numeric" maxlength="6" aria-label="' + esc(t("otp.digit")) + ' ' + i + '" autocomplete="' + (i === 1 ? "one-time-code" : "off") + '">').join("") + '</div>' +
      '<div class="notice err small mt-s" id="otp-err" role="alert" hidden>' + t("otp.wrong") + '</div>' +
      '<div class="between mt"><span class="small muted" id="otp-timer"></span><button type="button" class="btn btn-ghost btn-sm" id="otp-resend" onclick="App.auth.resend()">' + t("otp.resend") + '</button></div>' +
      '<button class="btn btn-primary btn-block btn-lg mt" onclick="App.auth.verify()">' + t("otp.verify") + '</button>' +
      '<div class="notice mt small">' + t("otp.demo") + '</div>' +
      '<p class="small center mt">' + link(f.flow === "signup" ? "signup" : "forgot", t("otp.change")) + '</p>', t(f.flow === "signup" ? "otp.stepSu" : "otp.stepRs"));
  };
  V.reset = function () {
    const f = flow();
    if (!f || f.flow !== "reset" || !f.verified) return authCard(t("rs.title"), t("rs.noFlowS"),
      '<button class="btn btn-primary btn-block" onclick="App.go(\'forgot\')">' + t("auth.forgot") + '</button>' +
      '<p class="small center mt">' + link("login", t("fg.back")) + '</p>');
    return authCard(t("rs.title"), t("rs.sub"),
      field("rs-pass", t("rs.new"), 'type="password" autocomplete="new-password"', t("su.passHint")) +
      field("rs-pass2", t("rs.again"), 'type="password" autocomplete="new-password" onkeydown="if(event.key===\'Enter\')App.auth.reset()"') +
      '<label class="check"><input type="checkbox" checked> ' + t("rs.signout") + '</label>' +
      '<button class="btn btn-primary btn-block btn-lg mt" onclick="App.auth.reset()">' + t("rs.save") + '</button>', t("rs.step"));
  };
  V.done = function () {
    const d = App.sess.get(DONE, null) || {};
    const shell = (tone, icon, badge, title, sub, btns) => '<div class="card pad-l mt-l center" style="padding:30px 24px;text-align:center">' +
      '<span class="tile ' + tone + ' lg" style="margin:0 auto">' + ic(icon) + '</span>' + (badge ? '<div class="mt"><span class="badge green">' + badge + '</span></div>' : '') +
      '<h1 style="font-size:24px;margin-top:12px">' + title + '</h1><p class="mt-s">' + sub + '</p>' + btns + '</div>';
    if (d.flow === "signup") {
      const next = d.next || "course/c1";
      return shell("green", "graduation", t("done.readyBadge"), t("done.readyT"), t("done.readySub"),
        '<button class="btn btn-primary btn-block btn-lg mt" onclick="App.go(\'' + next + '\')">' + t(next.indexOf("checkout") === 0 ? "done.toCheckout" : "done.toCourse") + ' ' + ic("arrowRight") + '</button>' +
        '<button class="btn btn-outline btn-block mt-s" onclick="App.go(\'dashboard\')">' + t("done.toDash") + '</button>');
    }
    if (d.flow === "reset") return shell("green", "check", "", t("done.pwT"), t("done.pwSub"),
      App.state.user ? '<button class="btn btn-primary btn-block btn-lg mt" onclick="App.go(App.dashRoute())">' + t("nav.dashboard") + '</button>'
        : '<button class="btn btn-primary btn-block btn-lg mt" onclick="App.go(\'login\')">' + t("done.login") + '</button>');
    return shell("", "info", "", t("done.noneT"), t("done.noneS"),
      '<button class="btn btn-primary btn-block mt" onclick="App.go(\'' + (App.state.user ? App.dashRoute() : "login") + '\')">' + t(App.state.user ? "nav.dashboard" : "nav.login") + '</button>');
  };
  App.auth = {
    signup() {
      const name = val("su-name").trim(), email = val("su-email").trim().toLowerCase(), phone = toAscii(val("su-phone")).replace(/\D/g, ""), pass = val("su-pass");
      if (name.length < 2) return bad("su-name", "su.needName");
      if (!emailOk(email)) return bad("su-email", "su.needEmail");
      if (DB.users.some(u => u.email.toLowerCase() === email)) return bad("su-email", "su.emailTaken");
      if (!phoneOk(phone)) return bad("su-phone", "su.needPhone");
      if (pass.length < 8) return bad("su-pass", "su.needPass");
      if (!(document.getElementById("su-agree") || {}).checked) return bad("su-agree", "su.needAgree");
      App.sess.set(FLOW, { flow: "signup", target: email, sentAt: Date.now(),
        data: { name, email, phone, pass, board: val("su-board"), hscYear: val("su-year"), school: val("su-school") } });
      App.toast(t("otp.sent")); App.go("otp");
    },
    forgot() {
      const raw = val("fg-id").trim(), id = raw.indexOf("@") > -1 ? raw.toLowerCase() : toAscii(raw).replace(/\D/g, "");
      if (!emailOk(id) && !phoneOk(id)) return bad("fg-id", "fg.bad");
      const u = DB.users.find(x => x.email.toLowerCase() === id || x.phone === id);
      if (!u) return bad("fg-id", "fg.notFound");
      App.sess.set(FLOW, { flow: "reset", target: id, uid: u.id, sentAt: Date.now() });
      App.toast(t("otp.sent")); App.go("otp");
    },
    code() { return Array.prototype.map.call(document.querySelectorAll("#otp-box input"), x => toAscii(x.value)).join(""); },
    tick() {
      const el = document.getElementById("otp-timer"), btn = document.getElementById("otp-resend");
      if (!el) { clearInterval(App._otpT); return; }
      const f = flow(), left = f ? Math.max(0, Math.ceil(60 - (Date.now() - (f.sentAt || 0)) / 1000)) : 0;
      el.textContent = left > 0 ? fill(t("otp.resendIn"), { n: left }) : "";
      if (btn) btn.disabled = left > 0;
    },
    resend() {
      const f = flow(); if (!f || Date.now() - (f.sentAt || 0) < 60000) return;
      f.sentAt = Date.now(); App.sess.set(FLOW, f);
      document.querySelectorAll("#otp-box input").forEach(x => { x.value = ""; x.classList.remove("filled"); });
      App.auth.tick(); App.toast(t("otp.sent"));
    },
    verify() {
      const code = App.auth.code();
      if (code.length < 6) { App.toast(t("otp.need6")); return; }
      const err = document.getElementById("otp-err");
      if (code === "000000") {
        if (err) err.hidden = false;
        const bx = document.querySelectorAll("#otp-box input");
        bx.forEach(x => { x.value = ""; x.classList.remove("filled"); }); if (bx[0]) bx[0].focus();
        return;
      }
      const f = flow(); if (!f || App._otpBusy) return;
      App._otpBusy = true; setTimeout(() => { App._otpBusy = false; }, 500);
      if (f.flow === "signup") {
        const d = f.data;
        const u = { id: "u" + Date.now(), role: "STUDENT", name: d.name, email: d.email, phone: d.phone, password: d.pass,
          profile: { board: d.board, school: d.school, hscYear: d.hscYear, district: "", leaderboard: "name" },
          xp: 0, streak: 0, active: true, createdAt: today() };
        DB.users.push(u);
        App.state.user = u; App.state.role = u.role; App.store.set("session", u.id);
        App.notify(u.id, "account", "nt.welcomeT", "nt.welcomeB", { name: d.name.split(" ")[0] }, "courses");
        App.sess.del(FLOW); App.sess.set(DONE, { flow: "signup", next: App.sess.get("next", null) }); App.sess.del("next");
        App.dbSave(); App.go("done");
      } else {
        f.verified = true; App.sess.set(FLOW, f); App.go("reset");
      }
    },
    reset() {
      const f = flow(); if (!f || !f.verified) { App.go("forgot"); return; }
      const a = val("rs-pass"), b = val("rs-pass2");
      if (a.length < 8) return bad("rs-pass", "su.needPass");
      if (a !== b) return bad("rs-pass2", "rs.noMatch");
      const u = DB.users.find(x => x.id === f.uid); if (!u) { App.go("forgot"); return; }
      u.password = a;
      App.audit("PASSWORD_RESET", u.email, "Self-service reset", u.name);
      App.notify(u.id, "account", "nt.pwT", "nt.pwB", {}, "support");
      App.sess.del(FLOW); App.sess.set(DONE, { flow: "reset" });
      App.dbSave(); App.go("done");
    }
  };
  /* wire the 6 code boxes after each render of #/otp */
  App.afterRender(function () {
    const box = document.getElementById("otp-box");
    if (!box) { clearInterval(App._otpT); return; }
    const bx = Array.prototype.slice.call(box.querySelectorAll("input"));
    const upd = () => {
      bx.forEach(x => x.classList.toggle("filled", !!x.value));
      if (App.auth.code().length === 6) App.auth.verify();
    };
    const put = (from, s) => {
      s = toAscii(s).replace(/\D/g, ""); let i = from;
      for (const ch of s) { if (i > 5) break; bx[i++].value = ch; }
      bx[Math.min(i, 5)].focus(); upd();
    };
    bx.forEach((x, i) => {
      x.addEventListener("input", () => { const v = x.value; x.value = ""; const e = document.getElementById("otp-err"); if (e) e.hidden = true; put(i, v); });
      x.addEventListener("keydown", e => { if (e.key === "Backspace" && !x.value && i) { bx[i - 1].value = ""; bx[i - 1].focus(); upd(); e.preventDefault(); } });
      x.addEventListener("paste", e => { e.preventDefault(); put(0, (e.clipboardData || window.clipboardData).getData("text")); });
      x.addEventListener("focus", () => x.select());
    });
    App.auth.tick(); clearInterval(App._otpT); App._otpT = setInterval(App.auth.tick, 1000);
    setTimeout(() => { if (bx[0]) bx[0].focus(); }, 30);
  });

  /* ======================= notifications ======================= */
  V.notifications = function () {
    const u = me();
    const list = DB.notifications.filter(n => n.userId === u.id).sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    const isToday = n => new Date(n.createdAt || 0).toDateString() === new Date().toDateString();
    const unread = list.filter(n => !n.read).length;
    const icon = { lesson: "book", exam: "calendar", forum: "message", live: "video", payment: "card", result: "chart", account: "user" };
    const row = n => '<div class="li clickable" style="' + (n.read ? "" : "border-color:var(--b2)") + '" role="link" tabindex="0" onclick="App.nt.open(\'' + n.id + '\')" onkeydown="if(event.key===\'Enter\')App.nt.open(\'' + n.id + '\')">' +
      '<span class="tile ' + (n.read ? "slate" : "") + '">' + ic(icon[n.type] || "bell") + '</span>' +
      '<div class="grow"><div class="li-t">' + ntText(n, "title") + '</div><div class="li-s">' + ntText(n, "body") + '</div><div class="tiny muted mt-s">' + App.forumAgo(n.createdAt, I18N.field(n, "time")) + '</div></div>' +
      (!n.read ? '<span class="badge blue">' + t("nt.new") + '</span>' : "") + (n.link ? '<span class="opt-arrow">' + ic("chevronRight") + '</span>' : '') + '</div>';
    const group = (label, arr) => arr.length ? '<div class="section-head"><h2>' + label + '</h2></div><div class="list">' + arr.map(row).join("") + '</div>' : '';
    return App.pageHead(t("s.notifications"), unread ? fill(t("nt.unreadN"), { n: unread }) : t("nt.allRead"),
        (unread ? '<button class="btn btn-outline btn-sm" onclick="App.nt.readAll()">' + ic("check") + t("a.markRead") + '</button>' : '') +
        '<button class="btn btn-outline btn-sm" onclick="App.go(\'notification-settings\')">' + ic("settings") + t("nt.settings") + '</button>') +
      (list.length ? group(t("nt.today"), list.filter(isToday)) + group(t("nt.earlier"), list.filter(n => !isToday(n))) : App.empty(t("nt.none"))) +
      '<p class="small muted mt">' + t("nt.chooseIn") + ' ' + link("notification-settings", t("nt.settings")) + '.</p>';
  };
  V["notification-settings"] = function () {
    const pr = App.notifPrefs();
    const rows = [["exam", "calendar"], ["live", "video"], ["res", "chart"], ["ans", "message"]].map(x =>
      '<div class="li"><span class="tile sm">' + ic(x[1]) + '</span><div class="grow"><div class="li-t">' + t("nt." + x[0]) + '</div><div class="li-s">' + t("nt." + x[0] + "S") + '</div></div>' +
      '<div class="btn-group" role="group" aria-label="' + esc(t("nt." + x[0])) + '"><button class="' + (pr[x[0]] ? "on" : "") + '" aria-pressed="' + !!pr[x[0]] + '" onclick="App.nt.pref(\'' + x[0] + '\',true)">' + t("nt.on") + '</button>' +
      '<button class="' + (!pr[x[0]] ? "on" : "") + '" aria-pressed="' + !pr[x[0]] + '" onclick="App.nt.pref(\'' + x[0] + '\',false)">' + t("nt.off") + '</button></div></div>').join("");
    return backBtn("notifications", t("s.notifications")) + App.pageHead(t("nt.settings"), t("nt.settingsSub")) +
      '<div class="list-box" style="max-width:760px">' + rows +
      '<div class="li"><span class="tile sm green">' + ic("card") + '</span><div class="grow"><div class="li-t">' + t("nt.payT") + '</div><div class="li-s">' + t("nt.payS") + '</div></div><span class="badge gray">' + t("nt.always") + '</span></div></div>' +
      '<div class="notice mt" style="max-width:760px">' + t("nt.channelsNote") + '</div>';
  };
  App.nt = {
    open(id) {
      const n = DB.notifications.find(x => x.id === id); if (!n) return;
      n.read = true; App.dbSave();
      if (n.link) App.go(n.link); else App.render();
    },
    readAll() { const u = me(); DB.notifications.forEach(n => { if (n.userId === u.id) n.read = true; }); App.dbSave(); App.toast(t("nt.allMarked")); App.render(); },
    pref(k, v) { App.notifPrefs()[k] = !!v; App.dbSave(); App.toast(t("nt.saved")); App.render(); }
  };
})();

