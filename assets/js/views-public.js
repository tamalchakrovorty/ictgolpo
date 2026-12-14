/* ============================================================
 * views-public.js — public website (§4.1) + auth
 * ============================================================ */
(function () {
  const V = App.Views, t = k => window.t(k), ic = App.icon;
  const num = window.n_;

  function courseCard(c) {
    return '<a class="card course-card hover" href="#/course/' + c.id + '">' +
      '<div class="cover on-grad ' + (c.id === "c2" ? "teal" : "") + '">' + App.art(c.id==="c2"?"lessons":"courses") + '<b>' + c.code + '</b>' +
      '<span class="badge" style="position:absolute;top:12px;left:12px;background:rgba(255,255,255,.92);color:#12233D;font-weight:800">' + c.level + '</span></div>' +
      '<div class="pad"><div class="between"><span class="badge blue">' + I18N.field(c, "duration") + '</span><span class="small muted">' + ic("star", "svg-inline") + ' ' + num(c.rating) + '</span></div>' +
      '<h3 class="mt-s">' + courseText(I18N.field(c)) + '</h3><p class="small" style="min-height:38px">' + courseText(I18N.field(c, "tagline")) + '</p>' +
      '<div class="between mt-s"><b style="font-size:17px">৳' + num(c.price) + '</b><span class="small muted">' + num(c.students) + '+ ' + t("c.students") + '</span></div></div></a>';
  }

  /* compact card for the home “Featured batches” section */
  const shortDate = iso => I18N.date(iso, false);
  const fmtDate = iso => I18N.date(iso);
  function batchCard(b) {
    const left = Math.max(0, b.seats - b.enrolled);
    const tone = b.status === "running" ? "blue" : left < 10 ? "amber" : "green";
    const pct = Math.min(100, Math.round(b.enrolled / Math.max(1, b.seats) * 100));
    const c = App.course(b.courseId) || {};
    const art = c.id === "c2" ? "lessons" : b.id === "b2" || c.id === "c3" ? "practiceArchive" : "courses";
    return '<a class="card batch-card hover" href="#/course/' + b.courseId + '">' +
      '<div class="bc-cover"><b>' + courseText(c.code) + '</b>' + App.art(art) + '</div>' +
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
      '<p class="mt-s translatable-content" translate="yes" style="color:var(--ink-2)">“' + I18N.field(r, "text") + '”</p><b class="small">— ' + r.student + '</b></div>').join("");
    return '<div class="pub-wrap home-page">' +

      /* hero — copy + desktop enrollment card */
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
    return '<div class="pub-wrap catalog">' +
      App.pageHead(t("nav.courses"), t("pub.catalog")) +
      '<div class="row wrap mb">' + filters.map(key =>
        '<a class="chip' + (key === active ? ' on" aria-current="page' : '') + '" href="#/courses' +
        (key === "all" ? "" : "/" + key) + '">' + t("pub.filter." + key) + '</a>').join("") + '</div>' +
      (courses.length ? '<div class="grid grid-2">' + courses.map(courseCard).join("") + '</div>' : App.empty()) + '</div>';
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
    const cover = '<article class="course-hero course-jacket">'+courseIdentity(c)+'<div class="jacket-meta">'+meta("user",c.instructor)+meta("clock",time)+meta("globe",langs)+meta("star",courseNumber(c.rating))+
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
    const batchList = batches.map(b=>'<li><b>'+courseText(I18N.field(b, "name"))+'</b><small>'+dates(b.start)+' – '+dates(b.end)+'</small><span>'+courseNumber(seats(b))+' '+t("b.seatsLeft")+'</span></li>').join("");
    const details='<h2>'+t("c.included")+'</h2><ul class="includes-grid">'+includes.map(([art,label])=>'<li>'+App.art(art)+courseText(label)+'</li>').join("")+
      '</ul><h2>'+t("c.about")+'</h2><p>'+courseText(I18N.field(c, "description"))+'</p><h2>'+courseCopy("Batches","ব্যাচসমূহ")+'</h2><ul class="batch-index">'+batchList+'</ul>';
    const reviews=DB.reviews.filter(r=>r.approved&&(!r.courseId||r.courseId===c.id));
    const feedback='<h2>'+t("c.reviews")+'</h2>'+reviews.map(r=>'<figure class="course-feedback"><span aria-label="'+courseNumber(r.rating)+'/5">'+'★'.repeat(Math.min(5,Math.max(0,r.rating)))+'</span><blockquote class="translatable-content" translate="yes">'+courseText(I18N.field(r, "text"))+'</blockquote><figcaption>'+courseText(r.student)+'</figcaption></figure>').join("")+
      (!reviews.length?'<p>'+courseCopy("No reviews yet.","এখনও কোনো রিভিউ নেই।")+'</p>':'');
    return '<div class="pub-wrap course-sheet has-cta"><a class="course-back" href="'+(action.member?'#/my-courses':'#/courses')+'">'+ic("arrowLeft")+' '+(action.member?t("s.myCourses"):t("nav.courses"))+
      '</a><div class="course-columns"><div>'+cover+'<div class="mobile-purchase">'+controls+sample+'</div><div class="course-sections">'+tabbar+panel("syllabus",syllabus)+panel("details",details)+panel("reviews",feedback)+'</div></div>'+
      '<aside class="course-aside">'+controls+sample+(!action.member?'<h2>'+courseCopy("Batches","ব্যাচসমূহ")+'</h2><ul class="batch-index">'+batchList+'</ul>':'')+'</aside></div>'+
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
    return '<div class="pub-wrap public-info">' +
      App.pageHead(t("nav.about"), t("pub.who")) +
      '<div class="card p pad-l"><h2>' + t("pub.about") + '</h2>' +
      '<p>' + t("pub.intro") + '</p>' +
      '<div class="grid grid-3 mt">' +
      '<div class="stat"><div class="k">' + t("pub.students") + '</div><div class="v">' + num("3,800+") + '</div></div>' +
      '<div class="stat"><div class="k">' + t("pub.lessons") + '</div><div class="v">' + num("120+") + '</div></div>' +
      '<div class="stat"><div class="k">' + t("pub.completion") + '</div><div class="v">' + num("72%") + '</div></div>' +
      '</div>' +
      '<h3 class="mt-l">' + t("pub.values") + '</h3><p>' + t("pub.principles") + '</p></div></div>';
  };

  V.contact = function () {
    return '<div class="pub-wrap public-info">' +
      App.pageHead(t("nav.contact"), t("pub.reply")) +
      '<div class="grid grid-2" style="align-items:start"><div class="card p pad-l">' +
      '<div class="field"><label class="label" for="ct-name">' + t("pub.name") + '</label><input class="input" id="ct-name" autocomplete="name"></div>' +
      '<div class="field"><label class="label" for="ct-email">' + t("pub.email") + '</label><input class="input" id="ct-email"></div>' +
      '<div class="field"><label class="label" for="ct-sub">' + t("pub.subject") + '</label><input class="input" id="ct-sub"></div>' +
      '<div class="field"><label class="label" for="ct-msg">' + t("pub.message") + '</label><textarea class="textarea" id="ct-msg"></textarea></div>' +
      '<button class="btn btn-primary" onclick="App.pub.contact()">' + t("a.submit") + '</button></div>' +
      '<div class="card p"><h3>' + t("pub.support") + '</h3><div class="list mt"><div class="li">' + App.tile("mail") + '<div><div class="li-t">' + DB.settings.supportEmail + '</div><div class="li-s">' + t("pub.supportEmail") + '</div></div></div>' +
      '<div class="li">' + App.tile("clock") + '<div><div class="li-t">' + I18N.hours(DB.settings.supportHours) + '</div><div class="li-s">' + t("pub.hours") + '</div></div></div>' +
      '<div class="li">' + App.tile("mapPin") + '<div><div class="li-t">' + t("pub.dhaka") + '</div><div class="li-s">' + t("pub.area") + '</div></div></div></div></div></div></div>';
  };

  V.faq = function () {
    const qs = [
      [t("pub.access"), t("pub.accessAnswer")],
      [t("pub.format"), t("pub.formatAnswer")],
      [t("pub.pay"), t("pub.payAnswer")],
      [t("pub.ask"), t("pub.askAnswer")],
      [t("pub.results"), t("pub.resultsAnswer")]
    ];
    return '<div class="pub-wrap public-info">' + App.pageHead(t("nav.faq"), t("pub.faq")) +
      '<div class="stack">' + qs.map((q, i) => '<div class="accordion" id="acc' + i + '"><button class="acc-h" aria-expanded="false" onclick="App.pub.acc(' + i + ')">' + q[0] + '<span>' + ic("chevronDown") + '</span></button><div class="acc-b">' + q[1] + '</div></div>').join("") + '</div></div>';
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
    acc(i) {
      const item = document.getElementById("acc" + i);
      item.querySelector("button").setAttribute("aria-expanded", item.classList.toggle("open"));
    },
    contact() {
      const name = (document.getElementById("ct-name") || {}).value || "";
      if (!name.trim()) return App.fieldError("ct-name", "pub.enterName");
      DB.contacts.unshift({ id: "m" + Date.now(), name, email: (document.getElementById("ct-email") || {}).value || "", subject: (document.getElementById("ct-sub") || {}).value || "General", message: (document.getElementById("ct-msg") || {}).value || "", time: "just now", status: "open" });
      App.toast(t("pub.sent"));
      App.go("home");
    }
  };
})();
