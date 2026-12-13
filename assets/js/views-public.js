/* ============================================================
 * views-public.js — public website (§4.1) + auth
 * ============================================================ */
(function () {
  const V = App.Views, t = k => window.t(k), ic = App.icon;
  const num = window.n_;

  function courseCard(c) {
    return '<div class="card course-card hover" onclick="App.go(\'course/' + c.id + '\')">' +
      '<div class="cover on-grad ' + (c.id === "c2" ? "teal" : "") + '">' + App.art(c.id==="c2"?"lessons":"courses") + '<b>' + c.code + '</b>' +
      '<span class="badge" style="position:absolute;top:12px;left:12px;background:rgba(255,255,255,.92);color:#12233D;font-weight:800">' + c.level + '</span></div>' +
      '<div class="pad"><div class="between"><span class="badge blue">' + c.duration + '</span><span class="small muted">' + ic("star", "svg-inline") + ' ' + c.rating + '</span></div>' +
      '<h3 class="mt-s">' + courseText(I18N.field(c)) + '</h3><p class="small" style="min-height:38px">' + courseText(I18N.field(c, "tagline")) + '</p>' +
      '<div class="between mt-s"><b style="font-size:17px">৳' + num(c.price) + '</b><span class="small muted">' + num(c.students) + '+ ' + t("c.students") + '</span></div></div></div>';
  }

  /* compact card for the home “Featured batches” section */
  function shortDate(iso) {
    const d = new Date(iso + "T00:00");
    const m = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return num(("0" + d.getDate()).slice(-2)) + " " + (m[d.getMonth()] || "");
  }
  function fmtDate(iso) {
    const d = new Date(iso + "T00:00");
    const m = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return num(("0" + d.getDate()).slice(-2)) + " " + (m[d.getMonth()] || "") + " " + num(d.getFullYear());
  }
  function batchCard(b) {
    const left = Math.max(0, b.seats - b.enrolled);
    const tone = b.status === "running" ? "blue" : left < 10 ? "amber" : "green";
    const pct = Math.round(b.enrolled / Math.max(1, b.seats) * 100);
    const c = App.course(b.courseId) || {};
    return '<div class="card batch-card hover" onclick="App.go(\'course/' + b.courseId + '\')">' +
      '<div class="bc-cover on-grad' + (b.courseId === "c2" ? " teal" : "") + '">' + App.art(c.id==="c2"?"lessons":"courses") + '<b>' + (c.code || "") + '</b></div>' +
      '<div class="bc-body">' +
      '<div class="between"><span class="badge ' + tone + '">' + t(b.status === "running" ? "b.running" : "st.open") + '</span>' +
      '<b class="bc-price">৳' + num(b.price) + '</b></div>' +
      '<h3 class="bc-name">' + b.name + '</h3>' +
      '<div class="bc-meta">' + t("b.starts") + ' ' + shortDate(b.start) + ' · ' + num(left) + ' ' + t("b.seatsLeft") + '</div>' +
      '<div class="bc-bar"><div class="progress thin"><i style="width:' + pct + '%"></i></div>' +
      '<div class="bc-bar-foot"><span>' + num(b.enrolled) + '/' + num(b.seats) + ' ' + t("c.seatsFilled") + '</span>' +
      '<span class="bc-bar-left">' + num(left) + ' ' + t("b.seatsLeft") + '</span></div></div>' +
      '<div class="bc-foot"><span class="bc-view">' + t("b.view") + ic("arrowRight") + '</span></div>' +
      '</div></div>';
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
    const left = Math.max(0, enBatch.seats - enBatch.enrolled);
    const pct = Math.round(enBatch.enrolled / Math.max(1, enBatch.seats) * 100);
    const reviews = DB.reviews.filter(r => r.approved).map(r =>
      '<div class="review"><div class="stars">' + "★".repeat(r.rating) + "☆".repeat(5 - r.rating) + '</div>' +
      '<p class="mt-s" style="color:var(--ink-2)">“' + r.text + '”</p><b class="small">— ' + r.student + '</b></div>').join("");
    return '<div class="pub-wrap home-page" style="padding-top:24px">' +

      /* hero — copy + desktop enrollment card */
      '<section class="hero">' +
      '<div class="hero-copy">' +
      '<span class="badge" style="background:rgba(255,255,255,.22);color:#fff">' + enBatch.name + ' · ' + t("st.open") + '</span>' +
      '<h1>' + t("home.hero.t") + '</h1><p>' + t("home.hero.s") + '</p>' +
      heroCountdown(en) +
      '<div class="row wrap mt-l" style="gap:12px"><button class="btn btn-lg" style="background:#fff;color:#3563E9" onclick="App.go(\'course/' + enBatch.courseId + '\')">' + t("home.cta") + ' ' + ic("arrowRight") + '</button>' +
      '<div class="hero-chip" aria-hidden="true">' + ic("star") + '<b>' + num(enCourse.rating) + '</b>' +
      '<small>' + num(enCourse.students) + '+ ' + t("c.students") + '</small></div>' +
      '</div>' +
      '</div>' +
      '<aside class="hero-side"><div class="enroll-card glass">' +
      '<div class="ec-head">' + t("home.enrollingNow") + '</div>' +
      '<div class="ec-batch">' + enBatch.name + '</div>' +
      '<div class="ec-row"><b class="ec-price">৳' + num(enBatch.price) + '</b>' +
      '<span class="ec-rating">' + ic("star") + num(enCourse.rating) + ' ' + t("home.rating") + '</span></div>' +
      '<div class="ec-bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="ec-bar-foot"><span>' + num(enBatch.enrolled) + '/' + num(enBatch.seats) + ' ' + t("c.seatsFilled") + '</span>' +
      '<span class="ec-left">' + num(left) + ' ' + t("b.seatsLeft") + '</span></div>' +
      '<button class="btn btn-primary btn-block mt" onclick="App.go(\'course/' + enBatch.courseId + '\')">' + t("home.cta") + ' ' + ic("arrowRight") + '</button>' +
      '<button class="btn btn-ghost btn-block mt-s" onclick="App.go(\'preview/' + enBatch.courseId + '\')">' + t("c.preview") + ' ' + ic("play") + '</button>' +
      '</div></aside>' +
      '</section>' +

      /* trust strip (desktop only) */
      '<div class="hero-trust">' +
      trust("users", num(enCourse.students) + '+', t("c.students")) +
      trust("star", num(enCourse.rating), t("home.rating")) +
      trust("layers", num(chapters), t("c.chapters")) +
      trust("globe", enCourse.language, t("c.language")) +
      '</div>' +

      '<div class="section-head"><h2>' + t("home.why") + '</h2></div>' +
      '<div class="why-card">' +
      benefitList().map(([art,label]) => why(art,label)).join("") +
      '</div>' +

      '<div class="section-head"><h2>' + t("home.featured") + '</h2><button class="link" onclick="App.go(\'courses\')">' + t("a.viewAll") + ' →</button></div>' +
      '<div class="course-slider">' + DB.batches.map(batchCard).join("") + '</div>' +

      '<div class="section-head"><h2>' + t("home.reviews") + '</h2></div>' +
      '<div class="review-slider">' +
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
      return '<div class="ht-cell"><span class="tile sm">' + ic(i) + '</span>' +
        '<div class="ht-txt"><b>' + v + '</b><small>' + k + '</small></div></div>';
    }
  };

  V.courses = function () {
    return '<div class="pub-wrap" style="padding-top:24px">' +
      App.pageHead(t("nav.courses"), "Choose the batch that fits your schedule.") +
      '<div class="row wrap mb" style="gap:8px"><span class="chip on">All</span><span class="chip">HSC</span><span class="chip">Bangla</span><span class="chip">English</span></div>' +
      '<div class="grid grid-2">' + DB.courses.map(courseCard).join("") + '</div></div>';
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
    const batchList = batches.map(b=>'<li><b>'+courseText(b.name)+'</b><small>'+dates(b.start)+' – '+dates(b.end)+'</small><span>'+courseNumber(seats(b))+' '+t("b.seatsLeft")+'</span></li>').join("");
    const details='<h2>'+t("c.included")+'</h2><ul class="includes-grid">'+includes.map(([art,label])=>'<li>'+App.art(art)+courseText(label)+'</li>').join("")+
      '</ul><h2>'+t("c.about")+'</h2><p>'+courseText(c.description)+'</p><h2>'+courseCopy("Batches","ব্যাচসমূহ")+'</h2><ul class="batch-index">'+batchList+'</ul>';
    const reviews=DB.reviews.filter(r=>r.approved&&(!r.courseId||r.courseId===c.id));
    const feedback='<h2>'+t("c.reviews")+'</h2>'+reviews.map(r=>'<figure class="course-feedback"><span aria-label="'+courseNumber(r.rating)+'/5">'+'★'.repeat(Math.min(5,Math.max(0,r.rating)))+'</span><blockquote>'+courseText(r.text)+'</blockquote><figcaption>'+courseText(r.student)+'</figcaption></figure>').join("")+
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
    return '<div class="pub-wrap" style="padding-top:24px;max-width:900px">' +
      App.pageHead(t("nav.about"), "Who we are") +
      '<div class="card p pad-l"><h2>Built for HSC learners in Bangladesh</h2>' +
      '<p>We are a focused learning platform for HSC ICT. Our goal is to make the syllabus approachable through organised lessons, consistent practice and real teacher support.</p>' +
      '<div class="grid grid-3 mt">' +
      '<div class="stat"><div class="k">Students</div><div class="v">3,800+</div></div>' +
      '<div class="stat"><div class="k">Lessons</div><div class="v">120+</div></div>' +
      '<div class="stat"><div class="k">Completion</div><div class="v">72%</div></div>' +
      '</div>' +
      '<h3 class="mt-l">Our values</h3><p>Clarity, fairness and student safety. Payments go through SSLCommerz, and no card details are ever stored on this platform.</p></div></div>';
  };

  V.contact = function () {
    return '<div class="pub-wrap" style="padding-top:24px;max-width:900px">' +
      App.pageHead(t("nav.contact"), "We usually reply within one working day") +
      '<div class="grid grid-2" style="align-items:start"><div class="card p pad-l">' +
      '<div class="field"><label class="label">Full name</label><input class="input" id="ct-name"></div>' +
      '<div class="field"><label class="label">Email</label><input class="input" id="ct-email"></div>' +
      '<div class="field"><label class="label">Subject</label><input class="input" id="ct-sub"></div>' +
      '<div class="field"><label class="label">Message</label><textarea class="textarea" id="ct-msg"></textarea></div>' +
      '<button class="btn btn-primary" onclick="App.pub.contact()">' + t("a.submit") + '</button></div>' +
      '<div class="card p"><h3>Support</h3><div class="list mt"><div class="li">' + App.tile("mail") + '<div><div class="li-t">' + DB.settings.supportEmail + '</div><div class="li-s">Email support</div></div></div>' +
      '<div class="li">' + App.tile("clock") + '<div><div class="li-t">' + DB.settings.supportHours + '</div><div class="li-s">Support hours</div></div></div>' +
      '<div class="li">' + App.tile("mapPin") + '<div><div class="li-t">Dhaka, Bangladesh</div><div class="li-s">Service area</div></div></div></div></div></div></div>';
  };

  V.faq = function () {
    const qs = [
      ["How long do I get access?", "Lessons and notes remain available indefinitely after enrollment. Access to exams, forum and leaderboard after a batch ends is still being finalised."],
      ["Are classes live or recorded?", "Core lessons are recorded. Weekly doubt-solving sessions are live."],
      ["How do I pay?", "Pay online through SSLCommerz with bKash, Nagad, Rocket or a card. Your course opens right after a successful payment."],
      ["Can I ask questions?", "Yes. Post in the chapter-wise Q&A forum and follow teacher replies."],
      ["How are results published?", "Final results are published only after CQ evaluation and approval."]
    ];
    return '<div class="pub-wrap" style="padding-top:24px;max-width:820px">' + App.pageHead(t("nav.faq"), "Common questions") +
      '<div class="stack">' + qs.map((q, i) => '<div class="accordion" id="acc' + i + '"><div class="acc-h" onclick="App.pub.acc(' + i + ')">' + q[0] + '<span>' + ic("chevronDown") + '</span></div><div class="acc-b">' + q[1] + '</div></div>').join("") + '</div></div>';
  };

  function policy(title, body) {
    return '<div class="pub-wrap" style="padding-top:24px;max-width:820px">' + App.pageHead(title) + '<div class="card p pad-l">' + body +
      '<div class="notice mt"><b>Prototype note:</b> final policy wording is supplied and approved by the platform owner before launch (OPEN-12).</div></div></div>';
  }
  V.terms = () => policy(t("ft.terms"), "<p>Course access is provided for the selected batch and stated access period. Content is for personal educational use only.</p><h3>Acceptable use</h3><p>Do not share login credentials or redistribute paid materials.</p><h3>Service availability</h3><p>Schedules and content may be updated with reasonable notice.</p>");
  V.privacy = () => policy(t("ft.privacy"), "<p>We collect only the information needed to create and manage an account, provide course access, record learning progress and respond to support requests.</p><h3>Data use</h3><p>Student data is used only to operate the service. Private account details are never shown publicly.</p><h3>Account safety</h3><p>Use a secure password and contact support if you notice unusual activity.</p>");


  /* ---------------- Mobile welcome (splash) ---------------- */
  V.welcome = function () {
    const chips = [t("w.chip1"), t("w.chip2"), t("w.chip3")];
    const bn = I18N.getLang() === "bn";
    return '<div class="welcome">' +
      '<img class="welcome-img" src="assets/hero-mobile.png" alt="' + t("brand.name") + '" fetchpriority="high">' +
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
      '<div class="welcome-note">' + t("auth.haveAccount") + ' <a onclick="App.go(\'login\')">' + t("nav.login") + '</a></div>' +
      '</div></div>';
  };

  /* ---------------- Auth ---------------- */
  function authCard(title, sub, body) {
    return '<div class="card pad-l mt-l" style="padding:28px 24px"><h1 style="font-size:24px">' + title + '</h1><p>' + sub + '</p>' + body + '</div>';
  }
  V.login = function () {
    const demo = DB.users.filter(u => u.active !== false).map(u => '<button class="btn btn-outline btn-block mt-s" style="justify-content:space-between" onclick="App.login(\'' + u.role + '\',\'' + u.id + '\')"><span>' + u.name + '</span><span class="badge blue">' + u.role.replace("_", " ") + '</span></button>').join("");
    return authCard(t("auth.login"), t("auth.welcomeBack"),
      '<div class="field"><label class="label">' + t("auth.email") + '</label><input class="input" id="lg-email" placeholder="you@example.com" value="rahim@example.com"></div>' +
      '<div class="field"><label class="label">' + t("auth.password") + '</label><input class="input" id="lg-pass" type="password" value="demo1234"></div>' +
      '<div class="between"><label class="check"><input type="checkbox" checked> ' + t("auth.remember") + '</label><a class="small" style="color:var(--b2);cursor:pointer" onclick="App.go(\'forgot\')">' + t("auth.forgot") + '</a></div>' +
      '<button class="btn btn-primary btn-block btn-lg mt" onclick="App.loginEmail(document.getElementById(\'lg-email\').value,document.getElementById(\'lg-pass\').value)">' + t("auth.login") + '</button>' +
      '<button class="btn btn-outline btn-block mt-s" onclick="App.toast(window.t(\'auth.googleNote\'))">' + t("auth.google") + '</button>' +
      '<p class="small center mt">' + t("auth.noAccount") + ' <a style="color:var(--b2);font-weight:700;cursor:pointer" onclick="App.go(\'signup\')">' + t("nav.signup") + '</a></p>' +
      '<div class="divider"></div><div class="tiny muted mb">' + t("auth.demo") + '</div>' + demo);
  };


  /* ---------------- Public actions ---------------- */
  App.pub = {
    acc(i) { document.getElementById("acc" + i).classList.toggle("open"); },
    contact() {
      const name = (document.getElementById("ct-name") || {}).value || "";
      if (!name.trim()) { App.toast("Please enter your name"); return; }
      DB.contacts.unshift({ id: "m" + Date.now(), name, email: (document.getElementById("ct-email") || {}).value || "", subject: (document.getElementById("ct-sub") || {}).value || "General", message: (document.getElementById("ct-msg") || {}).value || "", time: "just now", status: "open" });
      App.toast("Message sent — support will reply by email");
      App.go("home");
    }
  };
})();
