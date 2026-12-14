/* ============================================================
 * views-public.js — public website (§4.1) + auth
 * ============================================================ */
(function () {
  const V = App.Views, t = k => window.t(k), ic = App.icon;
  const num = window.n_;

  function courseBanner(c, batchId, heading = false) {
    const evening = c.id !== "c2" && batchId === "b2";
    const banner = c.id === "c2" ? "assets/img/courses/crash.svg" :
      evening ? "assets/img/courses/evening.svg" : "assets/img/courses/morning.svg";
    return '<div class="bc-cover' + (evening ? " evening" : c.id === "c2" ? " crash" : "") + '">' +
      '<img src="' + banner + '" width="720" height="288" alt="">' +
      '<div>' + (heading ? '<small>' + courseText(c.code) + '</small><h1>' + courseTitle(c) + '</h1>' :
        '<b>' + courseText(c.code) + '</b><small>' + courseText(I18N.field(c, "duration")) + '</small>') + '</div></div>';
  }

  function courseCard(c) {
    return '<a class="card course-card hover" href="#/course/' + c.id + '">' +
      courseBanner(c) + '<div class="catalog-body">' +
      '<h2>' + courseText(I18N.field(c)) + '</h2><p>' + courseText(I18N.field(c, "tagline")) + '</p>' +
      '<div class="catalog-stats"><span>' + ic("star") + num(c.rating) + ' ' + t("home.rating") + '</span>' +
      '<span>' + ic("users") + num(c.students) + '+ ' + t("c.students") + '</span></div>' +
      '<div class="bc-foot"><b class="bc-price">৳' + num(c.price) + '</b>' +
      '<span class="bc-view">' + t("pub.viewCourse") + ic("arrowRight") + '</span></div></div></a>';
  }

  /* compact card for the home “Featured batches” section */
  const shortDate = iso => I18N.date(iso, false);
  const fmtDate = iso => I18N.date(iso);
  function batchCard(b) {
    const left = Math.max(0, b.seats - b.enrolled);
    const tone = b.status === "running" ? "blue" : left < 10 ? "amber" : "green";
    const pct = Math.min(100, Math.round(b.enrolled / Math.max(1, b.seats) * 100));
    const c = App.course(b.courseId) || {};
    return '<a class="card batch-card hover" href="#/course/' + b.courseId + '">' +
      courseBanner(c, b.id) +
      '<div class="bc-body">' +
      '<h3 class="bc-name">' + courseText(I18N.field(b, "name")) + '</h3>' +
      '<div class="bc-meta"><span class="badge ' + tone + '">' + t(b.status === "running" ? "b.running" : "st.open") + '</span>' +
      '<span>' + t("b.starts") + ' ' + shortDate(b.start) + '</span></div>' +
      '<div class="bc-bar"><div class="progress thin" aria-hidden="true"><i style="width:' + pct + '%"></i></div>' +
      '<div class="bc-bar-foot"><b>' + num(left) + ' ' + t("b.seatsLeft") + '</b>' +
      '<span>' + num(b.enrolled) + '/' + num(b.seats) + ' ' + t("c.seatsFilled") + '</span></div></div>' +
      '<div class="bc-foot"><b class="bc-price">৳' + num(b.price) + '</b><span class="bc-view">' + t("b.view") + ic("arrowRight") + '</span></div>' +
      '</div></a>';
  }

  /* hero countdown — display only (no handlers, not focusable) */
  function cdUnit(k, v, label) {
    return '<span class="unit"><b data-cd="' + k + '">' + num(v) + '</b><i>' + label + '</i></span>';
  }
  function pad2(n) { return ("0" + n).slice(-2); }
  function countdownLeft(iso) {
    let ms = NaN;
    if (iso) { const ts = new Date(String(iso).replace(" ", "T")).getTime(); if (isFinite(ts)) ms = ts - Date.now(); }
    const s = isFinite(ms) ? Math.max(0, Math.floor(ms / 1000)) : 0;
    return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60, closed: !(ms > 0) };
  }
  function heroCountdown(en) {
    const target = (en && en.closesAt) || "";
    const L = countdownLeft(target);
    if (L.closed) return "";
    return '<div class="hero-count" role="timer" aria-live="off" aria-atomic="true" data-target="' + target + '"' +
      ' aria-label="' + t("b.enrollCloses") + '">' +
      '<div class="hero-count-label">' + t(L.closed ? "b.closed" : "b.enrollCloses") + '</div>' +
      '<div class="hero-count-row">' +
      cdUnit("d", pad2(L.d), t("b.days")) + cdUnit("h", pad2(L.h), t("b.hrs")) +
      cdUnit("m", pad2(L.m), t("b.min")) + cdUnit("s", pad2(L.s), t("b.sec")) +
      '</div></div>';
  }

  V.home = function () {
    const en = DB.settings.enrollment || {};
    const enBatch = DB.batches.find(b => b.id === en.batchId) || DB.batches[0];
    const enCourse = App.course(enBatch.courseId) || DB.courses[0];
    const chapters = App.chaptersOf(enCourse.id).length;
    const enrolling = enBatch.status === "open" && enBatch.enrolled < enBatch.seats && !countdownLeft(en.closesAt).closed;
    const cta = t(enrolling ? "home.cta" : "pub.viewCourse");
    const left = Math.max(0, enBatch.seats - enBatch.enrolled);
    const pct = Math.round(enBatch.enrolled / Math.max(1, enBatch.seats) * 100);
    const reviews = DB.reviews.filter(r => r.approved).map(r =>
      '<div class="review"><div class="stars">' + "★".repeat(r.rating) + "☆".repeat(5 - r.rating) + '</div>' +
      '<p class="mt-s" style="color:var(--ink-2)">“' + I18N.field(r, "text") + '”</p><b class="small">— ' + r.student + '</b></div>').join("");
    return '<div class="pub-wrap home-page">' +

      /* hero — copy, illustration and desktop enrollment card */
      '<section class="hero">' +
      '<div class="hero-copy">' +
      '<span class="badge batch-status">' + I18N.field(enBatch, "name") + (enrolling ? " · " + t("st.open") : "") + '</span>' +
      '<h1>' + t("home.hero.t") + '</h1><p>' + t("home.hero.s") + '</p>' +
      (enrolling ? heroCountdown(en) : "") +
      '<div class="row wrap mt-l hero-mobile-actions"><button class="btn btn-lg btn-primary" onclick="App.go(\'course/' + enBatch.courseId + '\')">' + cta + ' ' + ic("arrowRight") + '</button>' +
      '<div class="hero-chip" aria-hidden="true">' + ic("star") + '<b>' + num(enCourse.rating) + '</b>' +
      '<small>' + num(enCourse.students) + '+ ' + t("c.students") + '</small></div>' +
      '</div>' +
      '</div>' +
      '<img class="hero-study" src="assets/ict-study.svg" width="600" height="480" alt="" fetchpriority="high">' +
      '<aside class="hero-side"><div class="enroll-card">' +
      '<div class="ec-intro"><div>' +
      '<div class="ec-head">' + t(enrolling ? "home.enrollingNow" : "pub.batch") + '</div>' +
      '<h2 class="ec-batch">' + courseText(I18N.field(enBatch, "name")) + '</h2></div>' +
      App.art(enCourse.id === "c2" ? "lessons" : "practiceBook") + '</div>' +
      '<div class="ec-row"><b class="ec-price">৳' + num(enBatch.price) + '</b>' +
      '<span class="ec-rating">' + ic("star") + num(enCourse.rating) + ' ' + t("home.rating") + '</span></div>' +
      '<div class="ec-bar" aria-hidden="true"><i style="width:' + Math.min(100, pct) + '%"></i></div>' +
      '<div class="ec-bar-foot"><span>' + num(enBatch.enrolled) + '/' + num(enBatch.seats) + ' ' + t("c.seatsFilled") + '</span>' +
      '<span class="ec-left">' + num(left) + ' ' + t("b.seatsLeft") + '</span></div>' +
      '<button class="btn btn-primary btn-block mt" onclick="App.go(\'course/' + enBatch.courseId + '\')">' + cta + ' ' + ic("arrowRight") + '</button>' +
      '<button class="btn btn-ghost btn-block mt-s" onclick="App.go(\'preview/' + enBatch.courseId + '\')">' + t("c.preview") + ' ' + ic("play") + '</button>' +
      '</div></aside>' +
      '</section>' +

      /* trust strip (desktop only) */
      '<div class="hero-trust">' +
      trust("students", num(enCourse.students) + '+', t("c.students")) +
      trust("rating", num(enCourse.rating), t("home.rating")) +
      trust("practiceChapter", num(chapters), t("c.chapters")) +
      trust("language", I18N.field(enCourse, "language"), t("c.language")) +
      '</div>' +

      '<div class="section-head"><h2>' + t("home.why") + '</h2></div>' +
      '<div class="why-card">' +
      benefitList().map(([art,label]) => why(art,label)).join("") +
      '</div>' +

      '<div class="section-head"><h2>' + t("home.featured") + '</h2><button class="link" onclick="App.go(\'courses\')">' + t("a.viewAll") + ' →</button></div>' +
      '<div class="course-slider">' + DB.batches.map(batchCard).join("") + '</div>' +

      '<div class="section-head"><h2>' + t("home.reviews") + '</h2></div>' +
      '<div class="review-slider" role="region" tabindex="0" aria-label="' + t("home.reviews") + '">' +
      '<div class="review-sum"><div class="rs-avg">' + num(enCourse.rating) + '</div>' +
      '<div class="stars">' + "★".repeat(Math.round(enCourse.rating)) + '</div>' +
      '<div class="rs-count">' + num(enCourse.students) + '+ ' + t("c.students") + '</div>' +
      '<div class="rs-note">' + t("home.basedOn") + '</div></div>' +
      reviews + '</div>' +

      '<div class="spacer" style="height:32px"></div></div>';
    function why(art, ttl) {
      return '<div class="why-cell"><span class="tile sm">' + App.art(art) + '</span><b>' + ttl + '</b></div>';
    }
    function trust(i, v, k) {
      return '<div class="ht-cell"><span class="tile sm">' + App.art(i) + '</span>' +
        '<div class="ht-txt"><b>' + v + '</b><small>' + k + '</small></div></div>';
    }
  };

  V.courses = function (params = []) {
    const filters = ["all", "HSC", "Bangla", "English"];
    const active = filters.includes(params[0]) ? params[0] : "all";
    const courses = DB.courses.filter(c => active === "all" || c.level === active || c.language?.includes(active));
    const chips = filters.map(key =>
        '<a class="chip' + (key === active ? ' on" aria-current="page' : '') + '" href="#/courses' +
        (key === "all" ? "" : "/" + key) + '">' + t("pub.filter." + key) + '</a>').join("");
    return '<div class="pub-wrap catalog">' +
      App.pageHead(t("nav.courses"), t("pub.catalog"), chips, "catalog-filters") +
      (courses.length ? '<div class="grid grid-2">' + courses.map(courseCard).join("") + '</div>' :
        App.empty(null, '<a class="link" href="#/courses">' + t("a.viewAll") + '</a>')) + '</div>';
  };

  const courseCopy = (en, bn) => I18N.getLang() === "bn" ? bn : en;
  const courseText = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const courseNumber = value => new Intl.NumberFormat(I18N.getLang() === "bn" ? "bn-BD" : "en-BD").format(value);
  const courseHref = (route,id) => "#/" + route + "/" + encodeURIComponent(id);
  const courseTitle = c => courseText(I18N.field(c));
  function courseIdentity(c) {
    return '<div class="course-identity"><span class="course-object">' + App.art(c.id === "c2" ? "lessons" : "courses") +
      '</span><div><small>' + courseText(c.code) + '</small><h1>' + courseTitle(c) + '</h1></div></div>';
  }
  function courseActions(c) {
    const enrollment = App.myEnrollments().find(e => e.courseId === c.id);
    const pending = DB.payments.find(p => p.studentId === App.state.user?.id && p.courseId === c.id && p.status === "PENDING");
    if (enrollment) {
      const stats = App.cl.stats(c.id), lesson = App.lesson(stats.cur);
      return { member:true, progress:stats.pct, title:I18N.field(lesson || c),
        label:lesson ? t("d.continue") : t("cl.openCourse"), href:courseHref(lesson ? "lesson" : "chapters", lesson?.id || c.id) };
    }
    if (pending) return {pending:true,title:t("co.pendingT"),label:t("co.checkStatus"),href:"#/payment/pending/"+encodeURIComponent(pending.id)};
    return {label:t("c.enrollNow"),title:"৳"+courseNumber(c.price)};
  }
  function courseActionButton(c,action) {
    if (action.href) return '<a class="btn btn-primary" href="'+action.href+'">'+action.label+' '+ic("arrowRight")+'</a>';
    return '<button class="btn btn-primary" data-course="'+courseText(c.id)+'" onclick="App.enroll(this.dataset.course)">'+action.label+' '+ic("arrowRight")+'</button>';
  }
  const benefitList = () => [
    ["recordedLesson",t("home.w1")],["notesPractice",t("home.w2")],["weeklyExam",t("home.w3")],
    ["liveClass",t("home.w4")],["leaderboard",t("home.w5")],["safeEnrollment",t("home.w6")]
  ];
  V.course = function (p) {
    const c = App.course(p[0]);
    if (!c) return App.empty(courseCopy("Course not found","কোর্স পাওয়া যায়নি"));
    const action = courseActions(c), chapters = App.chaptersOf(c.id);
    const batches = DB.batches.filter(b => b.courseId === c.id && b.status !== "ended");
    const seats = b => Math.max(0,b.seats-b.enrolled);
    const left = batches.reduce((count,b)=>count+seats(b),0);
    const dates = iso => new Date(iso+"T00:00:00").toLocaleDateString(I18N.getLang()==="bn"?"bn-BD":"en-GB",{day:"numeric",month:"short",year:"numeric"});
    const meta = (icon,value) => '<span>'+ic(icon)+courseText(value)+'</span>';
    const time = String(c.duration).replace(/^(\d+) (months?|weeks?)$/,(_,n,unit)=>courseNumber(n)+" "+courseCopy(unit,unit.startsWith("month")?"মাস":"সপ্তাহ"));
    const langs = c.language==="Bangla + English" ? courseCopy(c.language,"বাংলা ও ইংরেজি") : c.language==="Bangla" ? courseCopy(c.language,"বাংলা") : c.language;
    const seatLabel = courseNumber(left)+' '+t("b.seatsLeft");
    const progress = action.member ? '<div class="course-meter"><span>'+courseCopy("Course progress","কোর্সের অগ্রগতি")+'</span><b>'+courseNumber(action.progress)+'%</b><progress value="'+action.progress+'" max="100"></progress></div>' : "";
    const controls = '<div class="course-controls"><div><small>'+ (action.member?t("cl.upNext"):action.pending?t("s.payments"):courseCopy("Course fee","কোর্স ফি"))+
      '</small><b>'+courseText(action.title)+'</b>'+(!action.member&&!action.pending?'<small>'+seatLabel+'</small>':'')+'</div>'+courseActionButton(c,action)+'</div>';
    const sample = !action.member && !action.pending && c.id==="c1" ? '<a class="sample-link" href="'+courseHref("preview",c.id)+'">'+ic("book")+
      courseCopy("Read a sample lesson","নমুনা লেসন পড়ুন")+'</a>' : "";
    const cover = '<article class="course-hero">'+courseBanner(c,null,true)+'<div class="jacket-meta">'+meta("user",c.instructor)+meta("clock",time)+meta("globe",langs)+meta("star",courseNumber(c.rating))+
      meta("users",courseNumber(c.students)+' '+t("c.students"))+'</div>'+progress+'</article>';
    const tabs = [["syllabus",t("c.syllabus")],["details",courseCopy("Details","বিস্তারিত")],["reviews",t("c.reviews")]];
    const tabbar = '<div class="course-switch" role="tablist" aria-label="'+courseCopy("Course sections","কোর্সের বিভাগ")+'">'+tabs.map(([id,title],i)=>
      '<button type="button" role="tab" id="ct-'+id+'" aria-controls="cp-'+id+'" aria-selected="'+(!i)+'" tabindex="'+(i?-1:0)+'" data-tab="'+id+
      '" onclick="App.courseTab(this.dataset.tab)" onkeydown="App.courseTabKey(event)">'+title+'</button>').join("")+'</div>';
    const panel = (id,body) => '<section class="course-pane" role="tabpanel" tabindex="0" id="cp-'+id+'" aria-labelledby="ct-'+id+'"'+(id==="syllabus"?"":" hidden")+'>'+body+'</section>';
    const syllabus = '<h2>'+t("c.syllabus")+' <small>'+courseNumber(chapters.length)+' '+courseCopy("chapters","অধ্যায়")+'</small></h2><ol class="chapter-index">'+chapters.map((ch,i)=>{
      const ready = action.member && ch.status==="published" && App.cl.chOpen(ch);
      const contents='<span class="chapter-index-no">'+courseNumber(i+1)+'</span><div><b>'+courseText(I18N.field(ch))+'</b><small>'+courseNumber(ch.lessons)+' '+t("s.lessons")+'</small></div>'+
        (ch.status!=="published"?'<span class="badge gray">'+t("c.comingSoon")+'</span>':ready?ic("chevronRight"):'');
      return '<li>'+(ready?'<a href="'+courseHref("chapter",ch.id)+'">'+contents+'</a>':'<div>'+contents+'</div>')+'</li>';
    }).join("")+'</ol>';
    const includes=[["recordedLesson",t("home.w1")],["notesPractice",courseCopy("Topic notes & PDFs","বিষয়ভিত্তিক নোট ও পিডিএফ")],["weeklyExam",t("home.w3")],
      ["exams",courseCopy("CQ evaluation","সৃজনশীল প্রশ্নের মূল্যায়ন")],["liveClass",t("home.w4")],["qa",t("bn.qa")]];
    const batchList = batches.map(b => {
      const left = courseNumber(seats(b)) + ' ' + t("b.seatsLeft");
      const filled = courseNumber(b.enrolled) + '/' + courseNumber(b.seats) + ' ' + t("c.seatsFilled");
      return '<li><b>' + courseText(I18N.field(b, "name")) + '</b>' +
        '<small>' + ic("calendar") + '<time datetime="' + b.start + '">' + dates(b.start) + '</time> – ' +
        '<time datetime="' + b.end + '">' + dates(b.end) + '</time></small>' +
        '<div class="batch-capacity"><strong>' + left + '</strong><span>' + filled + '</span></div>' +
        (b.seats > 0 ? '<progress aria-hidden="true" max="' + b.seats + '" value="' + b.enrolled + '"></progress>' : '') + '</li>';
    }).join("");
    const schedule = '<h2>' + courseCopy("Batches","ব্যাচসমূহ") + '</h2>' +
      (batchList ? '<ul class="batch-index">' + batchList + '</ul>' :
        '<p>' + courseCopy("No active batches.","এখন কোনো ব্যাচ চালু নেই।") + '</p>');
    const details = '<div class="course-overview"><h2>' + t("c.about") + '</h2>' +
      '<p>' + courseText(I18N.field(c, "description")) + '</p>' +
      '<h2>' + t("c.included") + '</h2><ul class="includes-grid">' +
      includes.map(([art,label]) => '<li>' + App.art(art) + courseText(label) + '</li>').join("") +
      '</ul></div><div class="course-schedule' + (action.member ? '' : ' in-aside') + '">' + schedule + '</div>';
    const reviews=DB.reviews.filter(r=>r.approved&&(!r.courseId||r.courseId===c.id));
    const feedback='<h2>'+t("c.reviews")+'</h2>'+reviews.map(r=>'<figure class="course-feedback"><span aria-label="'+courseNumber(r.rating)+'/5">'+'★'.repeat(Math.min(5,Math.max(0,r.rating)))+'</span><blockquote>'+courseText(I18N.field(r, "text"))+'</blockquote><figcaption>'+courseText(r.student)+'</figcaption></figure>').join("")+
      (!reviews.length?'<p>'+courseCopy("No reviews yet.","এখনও কোনো রিভিউ নেই।")+'</p>':'');
    return '<div class="pub-wrap course-sheet has-cta"><a class="course-back" href="'+(action.member?'#/my-courses':'#/courses')+'">'+ic("arrowLeft")+' '+(action.member?t("s.myCourses"):t("nav.courses"))+
      '</a><div class="course-columns"><div>'+cover+'<div class="mobile-purchase">'+controls+sample+'</div><div class="course-sections">'+tabbar+panel("syllabus",syllabus)+panel("details",details)+panel("reviews",feedback)+'</div></div>'+
      '<aside class="course-aside">'+controls+sample+(!action.member?schedule:'')+'</aside></div>'+
      '<div class="course-cta" id="course-cta"><div class="cc-info"><b>'+courseText(action.title)+'</b><span>'+(action.member?t("cl.upNext"):action.pending?t("s.payments"):seatLabel)+'</span></div>'+courseActionButton(c,action)+'</div></div>';
  };
  V.preview = function (p) {
    const c=App.course(p[0]); if (!c) return App.empty(courseCopy("Course not found","কোর্স পাওয়া যায়নি"));
    const sample=c.id==="c1" ? '<h2>'+courseCopy("Binary place values","বাইনারি সংখ্যার স্থানীয় মান")+'</h2><p>'+courseCopy("From right to left, each place is worth twice as much as the last. Tap a bit below to see how its value contributes to the decimal total.","ডান থেকে বামে প্রতিটি ঘরের মান আগের ঘরের দ্বিগুণ। দশমিক মান কীভাবে বদলায় দেখতে একটি বিট চাপুন।")+
      '</p><fieldset class="binary-lab"><legend>'+courseCopy("Try it","চেষ্টা করুন")+'</legend><div class="bit-grid">'+[8,4,2,1].map((n,i)=>'<button data-weight="'+n+'" aria-label="'+courseCopy("Place value ","স্থানীয় মান ")+num(n)+'" aria-pressed="'+(i!==1)+'" onclick="App.flipBit(this)"><small>'+num(n)+'</small><b>'+num(i!==1?1:0)+'</b></button>').join("")+'</div><output aria-live="polite">'+num(1011)+'₂ = '+num(11)+'₁₀</output></fieldset>':
      '<p>'+courseCopy("A sample lesson is not available for this course yet.","এই কোর্সের নমুনা লেসন এখনও উপলভ্য নয়।")+'</p>';
    return '<div class="pub-wrap course-sheet sample-reading"><a class="course-back" href="'+courseHref("course",c.id)+'">'+ic("arrowLeft")+t("cl.backCourse")+'</a><article class="course-jacket">'+courseIdentity(c)+'</article>'+sample+'</div>';
  };

  V.about = function () {
    const stats = [["pub.students","3,800+"],["pub.lessons","120+"],["pub.completion","72%"]];
    return '<div class="pub-wrap public-info info-page">' +
      App.pageHead(t("nav.about"), t("pub.who")) +
      '<section class="info-panel about-intro"><div><h2>' + t("pub.about") + '</h2><p>' + t("pub.intro") + '</p>' +
      '<a class="info-link" href="#/courses">' + t("nav.courses") + ic("arrowRight") + '</a></div>' +
      '<img src="assets/ict-study.svg" width="600" height="480" alt=""></section>' +
      '<dl class="about-stats">' + stats.map(([key,value]) => '<div><dt>' + t(key) + '</dt><dd>' + num(value) + '</dd></div>').join("") + '</dl>' +
      '<section class="about-values">' + ic("shield") + '<div><h2>' + t("pub.values") + '</h2><p>' + t("pub.principles") + '</p></div></section></div>';
  };

  function supportPanel(onFaq) {
    const email = courseText(DB.settings.supportEmail);
    const row = (icon, label, value) => '<div>' + ic(icon) + '<div><dt>' + t(label) + '</dt><dd>' + value + '</dd></div></div>';
    return '<aside class="info-panel support-panel"><h2>' + t("pub.support") + '</h2><dl>' +
      (email ? row("mail", "pub.supportEmail", '<a href="mailto:' + email + '">' + email + '</a>') : '') +
      (DB.settings.supportHours ? row("clock", "pub.hours", courseText(I18N.hours(DB.settings.supportHours))) : '') +
      (onFaq ? '' : row("mapPin", "pub.area", t("pub.dhaka"))) + '</dl>' +
      '<a class="info-link" href="#/' + (onFaq ? 'contact' : 'faq') + '">' +
      t(onFaq ? "nav.contact" : "nav.faq") + ic("arrowRight") + '</a></aside>';
  }

  V.contact = function () {
    return '<div class="pub-wrap public-info info-page">' +
      App.pageHead(t("nav.contact"), t("pub.reply")) +
      '<div class="info-layout"><form class="info-panel contact-form" novalidate onsubmit="event.preventDefault(); App.pub.contact(this)">' +
      '<div class="field"><label class="label" for="ct-name">' + t("pub.name") + '</label><input class="input" id="ct-name" name="sender" autocomplete="name" required></div>' +
      '<div class="field"><label class="label" for="ct-email">' + t("pub.email") + '</label><input class="input" type="email" id="ct-email" name="email" autocomplete="email" dir="ltr"></div>' +
      '<div class="field"><label class="label" for="ct-sub">' + t("pub.subject") + '</label><input class="input" id="ct-sub" name="subject"></div>' +
      '<div class="field"><label class="label" for="ct-msg">' + t("pub.message") + '</label><textarea class="textarea" id="ct-msg" name="message" rows="4"></textarea></div>' +
      '<button class="btn btn-primary" type="submit">' + t("a.submit") + ic("send") + '</button></form>' +
      supportPanel(false) + '</div></div>';
  };

  V.faq = function () {
    const qs = [
      [t("pub.access"), t("pub.accessAnswer")],
      [t("pub.format"), t("pub.formatAnswer")],
      [t("pub.pay"), t("pub.payAnswer")],
      [t("pub.ask"), t("pub.askAnswer")],
      [t("pub.results"), t("pub.resultsAnswer")]
    ];
    return '<div class="pub-wrap public-info info-page">' + App.pageHead(t("nav.faq"), t("pub.faq")) +
      '<div class="info-layout"><div class="info-panel faq-list">' +
      qs.map(([question,answer]) => '<details><summary>' + question + ic("chevronDown") + '</summary><p>' + answer + '</p></details>').join("") +
      '</div>' + supportPanel(true) + '</div></div>';
  };

  function policy(title, body) {
    return '<div class="pub-wrap public-info">' + App.pageHead(title) + '<div class="card p pad-l">' + body +
      '<div class="notice mt">' + t("pub.policy") + '</div></div></div>';
  }
  V.terms = () => policy(t("ft.terms"), "<p>" + t("pub.terms0") + "</p><h3>" + t("pub.terms1") + "</h3><p>" + t("pub.terms2") + "</p><h3>" + t("pub.terms3") + "</h3><p>" + t("pub.terms4") + "</p>");
  V.privacy = () => policy(t("ft.privacy"), "<p>" + t("pub.privacy0") + "</p><h3>" + t("pub.privacy1") + "</h3><p>" + t("pub.privacy2") + "</p><h3>" + t("pub.privacy3") + "</h3><p>" + t("pub.privacy4") + "</p>");


  /* ---------------- Mobile welcome (splash) ---------------- */
  V.welcome = function () {
    const chips = [t("w.chip1"), t("w.chip2"), t("w.chip3")];
    const bn = I18N.getLang() === "bn";
    return '<div class="welcome">' +
      '<img class="welcome-img" width="941" height="1672" src="assets/hero-mobile.webp" alt="' + t("brand.name") + '" fetchpriority="high">' +
      '<div class="welcome-glow" aria-hidden="true"></div>' +
      '<header class="welcome-topbar">' +
      '<span class="welcome-logo">' + t("brand.mark1") + '<br>' + t("brand.mark2") + '</span>' +
      '<div class="welcome-tools">' +
      '<button class="wbtn" onclick="App.setLang(I18N.getLang()===\'bn\'?\'en\':\'bn\')" aria-label="' + t("x.language") + '">' +
      ic("translate") + '<span class="lang-badge">' + (bn ? 'EN' : 'বাং') + '</span></button>' +
      '</div></header>' +
      '<div class="welcome-card">' +
      '<span class="welcome-badge">' + ic("graduation") + t("brand.tag") + '</span>' +
      '<h1>' + t("home.hero.t") + '</h1>' +
      '<p>' + t("home.hero.s") + '</p>' +
      '<div class="welcome-chips">' + chips.map(c => '<span>' + ic("check") + c + '</span>').join("") + '</div>' +
      '</div>' +
      '<div class="welcome-foot">' +
      '<button class="welcome-cta" onclick="App.startWelcome()">' + t("w.getStarted") + ic("arrowRight") + '</button>' +
      '<div class="welcome-note">' + t("auth.haveAccount") + ' <a href="#/login">' + t("nav.login") + '</a></div>' +
      '</div></div>';
  };

  /* ---------------- Auth ---------------- */
  App.authCard = function (title, sub, body, kick) {
    return '<main class="auth-form">' + App.art("safeEnrollment") + (kick ? '<div class="eyebrow">' + kick + '</div>' : '') +
      '<h1>' + title + '</h1><p>' + sub + '</p>' + body + '</main>';
  };
  V.login = function () {
    const demo = DB.users.filter(u => u.active !== false).map(u => '<button class="btn btn-outline btn-block mt-s" style="justify-content:space-between" onclick="App.login(\'' + u.role + '\',\'' + u.id + '\')"><span>' + u.name + '</span><span class="badge blue">' + t("role." + u.role) + '</span></button>').join("");
    return App.authCard(t("auth.login"), t("auth.welcomeBack"),
      '<div class="login-fields" onkeydown="if(event.key===\'Enter\' && !event.isComposing && event.target.matches(\'#lg-email,#lg-pass\')){event.preventDefault();this.querySelector(\'button\').click()}">' +
      '<div class="field"><label class="label" for="lg-email">' + t("auth.email") + '</label><input class="input" id="lg-email" name="email" type="email" autocomplete="username" placeholder="you@example.com" value="rahim@example.com"></div>' +
      '<div class="field"><label class="label" for="lg-pass">' + t("auth.password") + '</label><input class="input" id="lg-pass" name="password" autocomplete="current-password" type="password" value="demo1234"></div>' +
      '<div class="between"><label class="check"><input type="checkbox" checked> ' + t("auth.remember") + '</label><a class="small" style="color:var(--action);cursor:pointer" href="#/forgot">' + t("auth.forgot") + '</a></div>' +
      '<button type="button" class="btn btn-primary btn-block btn-lg mt" onclick="App.loginEmail(document.getElementById(\'lg-email\').value,document.getElementById(\'lg-pass\').value)">' + t("auth.login") + '</button></div>' +
      '<button class="btn btn-outline btn-block mt-s" onclick="App.toast(window.t(\'auth.googleNote\'))">' + t("auth.google") + '</button>' +
      '<p class="small center mt">' + t("auth.noAccount") + ' <a style="color:var(--action);font-weight:700;cursor:pointer" href="#/signup">' + t("nav.signup") + '</a></p>' +
      '<div class="divider"></div><details class="demo-accounts"><summary>' + t("auth.demo") + '</summary>' + demo + '</details>');
  };


  /* ---------------- Public actions ---------------- */
  App.pub = {
    contact(form) {
      const { sender, email, subject, message } = form.elements;
      if (!sender.value.trim()) return App.fieldError("ct-name", "pub.enterName");
      if (!email.validity.valid) return App.fieldError("ct-email", "su.needEmail");
      DB.contacts.unshift({ id: "m" + Date.now(), name: sender.value.trim(), email: email.value.trim(), subject: subject.value.trim() || "General", message: message.value.trim(), time: "just now", status: "open" });
      App.toast(t("pub.sent"));
      App.go("home");
    }
  };
})();
