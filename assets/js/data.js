/* ============================================================
 * data.js — PROTOTYPE data store (client-side only).
 * Per the platform spec §0.2 / §16 this is NOT production data:
 * it stands in for the (still OPEN-07) backend API. Every value
 * is illustrative and lives in localStorage only.
 * ============================================================ */
(function () {
  const U = (name, color) => "https://i.pravatar.cc/80?u=" + encodeURIComponent(name);

  const DB = {
    meta: { version: "1.0-prototype", seededAt: "2026-11-22" },

    /* ---------------- Identity & access (§8.1) ---------------- */
    users: [
      { id: "u1", role: "STUDENT", name: "Rahim Uddin", email: "rahim@example.com", phone: "01711000001", password: "demo1234",
        profile: { board: "Dhaka", school: "Notre Dame College", hscYear: "2026", district: "Dhaka", leaderboard: "name" },
        xp: 2400, streak: 6, active: true, createdAt: "2026-09-01" },
      { id: "u2", role: "STUDENT", name: "Sadia Islam", email: "sadia@example.com", phone: "01711000002", password: "demo1234",
        profile: { board: "Chattogram", school: "Chittagong College", hscYear: "2026", district: "Chattogram", leaderboard: "nickname", nickname: "CoderGirl" },
        xp: 3120, streak: 12, active: true, createdAt: "2026-08-21" },
      /* brand-new account: no enrollment, no payment — demonstrates the empty dashboard */
      { id: "u11", role: "STUDENT", name: "Tania Rahman", email: "tania@example.com", phone: "01711000011", password: "demo1234",
        profile: { board: "Sylhet", school: "Holy Cross College", hscYear: "2026", district: "Sylhet", leaderboard: "name" },
        xp: 0, streak: 0, active: true, createdAt: "2026-11-22" },
      { id: "t1", role: "TEACHER", name: "Sharmeen Akter", email: "sharmeen@academy.edu", phone: "01711000010", password: "demo1234",
        profile: { title: "ICT Instructor", courses: ["c1"] }, active: true, createdAt: "2026-07-01" },
      { id: "m1", role: "MODERATOR", name: "Mahmud Hasan", email: "mahmud@academy.edu", phone: "01711000020", password: "demo1234",
        profile: { title: "Course Moderator" }, active: true, createdAt: "2026-07-01" },
      { id: "a1", role: "SUPER_ADMIN", name: "Super Admin", email: "admin@academy.edu", phone: "01711000030", password: "demo1234",
        profile: { title: "Platform Owner" }, active: true, createdAt: "2026-06-01" }
    ],

    roles: ["STUDENT", "TEACHER", "MODERATOR", "SUPER_ADMIN"],
    permissions: {
      STUDENT: ["course.view", "lesson.view", "practice.attempt", "exam.attempt", "forum.post", "profile.edit"],
      TEACHER: ["teacher.dashboard", "content.manage", "questionbank.manage", "exam.manage", "cq.evaluate", "forum.moderate"],
      MODERATOR: ["moderator.dashboard", "batch.manage", "support.manage", "payment.review"],
      SUPER_ADMIN: ["*"]
    },

    /* ---------------- Academic structure (§8.2) ---------------- */
    courses: [
      { id: "c1", title: "HSC ICT — Complete Course", code: "HSC-ICT", level: "HSC", price: 1490, duration: "3 months",
        instructor: "Sharmeen Akter", language: "Bangla + English", status: "published", rating: 4.8, students: 412,
        tagline: "সম্পূর্ণ সিলেবাস — রেকর্ডেড ক্লাস, নোট, পরীক্ষা ও সাপোর্ট।",
        description: "A structured three-month guided program covering the full HSC ICT syllabus with recorded lessons, topic notes, weekly exams, CQ evaluation and live doubt classes." },
      { id: "c2", title: "HSC ICT — Crash Batch", code: "HSC-CRASH", level: "HSC", price: 990, duration: "6 weeks",
        instructor: "Sharmeen Akter", language: "Bangla", status: "published", rating: 4.6, students: 138,
        tagline: "পরীক্ষার আগে দ্রুত রিভিশন।",
        description: "Fast-track revision batch focusing on high-weight chapters, past-board questions and exam technique." },
      { id: "c3", title: "HSC ICT — English Medium", code: "HSC-ICT-EN", level: "HSC", price: 1290, duration: "3 months", banner: "english",
        instructor: "Sharmeen Akter", language: "English", status: "published", rating: 4.7, students: 186,
        tagline: "ইংরেজিতে এইচএসসি আইসিটির সম্পূর্ণ সিলেবাস — নোট, পরীক্ষা ও সাপোর্ট。",
        description: "A three-month English-medium program covering the full HSC ICT syllabus, with recorded lessons, English notes, weekly exams and live doubt classes." },
      { id: "c4", title: "SSC ICT — Complete Course", code: "SSC-ICT", level: "SSC", price: 790, duration: "2 months", banner: "ssc",
        instructor: "Sharmeen Akter", language: "Bangla", status: "published", rating: 4.9, students: 524,
        tagline: "এসএসসি আইসিটি সহজ করে — অধ্যায়ভিত্তিক ক্লাস, নোট ও এমসিকিউ অনুশীলন。",
        description: "A two-month foundation course covering the SSC ICT syllabus chapter by chapter with recorded lessons, notes and MCQ practice." },
      { id: "c5", title: "Programming with C — HSC", code: "HSC-PROG", level: "HSC", price: 1190, duration: "8 weeks", banner: "programming",
        instructor: "Sharmeen Akter", language: "Bangla + English", status: "published", rating: 4.8, students: 243,
        tagline: "শূন্য থেকে সি প্রোগ্রামিং — বোর্ড স্টাইলের সমস্যা সমাধানসহ。",
        description: "An eight-week programming course that builds C skills from basics to board-style problem solving, flowcharts and code traces." },
      { id: "c6", title: "Admission ICT — Crash Preparation", code: "ADM-ICT", level: "Admission", price: 690, duration: "4 weeks", banner: "target",
        instructor: "Sharmeen Akter", language: "Bangla", status: "published", rating: 4.5, students: 97,
        tagline: "ভর্তি পরীক্ষার আইসিটি প্রশ্নের জন্য দ্রুত এমসিকিউ প্রস্তুতি。",
        description: "A four-week crash course focused on admission-test ICT MCQs: number systems, logic gates, HTML and databases with timed practice." }
    ],

    batches: [
      { id: "b1", courseId: "c1", name: "Batch 2026–27 · Morning", start: "2026-12-01", end: "2027-02-28", seats: 150, enrolled: 132, price: 1490, status: "open" },
      { id: "b2", courseId: "c1", name: "Batch 2026–27 · Evening", start: "2026-12-15", end: "2027-03-14", seats: 150, enrolled: 144, price: 1490, status: "open" },
      { id: "b3", courseId: "c2", name: "Crash · Nov 2026", start: "2026-11-25", end: "2027-01-06", seats: 200, enrolled: 138, price: 990, status: "running" },
      { id: "b4", courseId: "c3", name: "HSC ICT · English Medium", start: "2027-01-01", end: "2027-03-31", seats: 120, enrolled: 84, price: 1290, status: "open" },
      { id: "b5", courseId: "c4", name: "SSC ICT · Complete Course", start: "2027-01-05", end: "2027-03-04", seats: 160, enrolled: 128, price: 790, status: "open" },
      { id: "b6", courseId: "c5", name: "HSC · Programming with C", start: "2027-01-08", end: "2027-03-04", seats: 100, enrolled: 92, price: 1190, status: "open" },
      { id: "b7", courseId: "c6", name: "Admission ICT · Crash Batch", start: "2027-01-15", end: "2027-02-11", seats: 150, enrolled: 63, price: 690, status: "open" }
    ],

    chapters: [
      { id: "ch1", courseId: "c1", n: 1, title: "ICT: World and Bangladesh", lessons: 6, status: "published" },
      { id: "ch2", courseId: "c1", n: 2, title: "Communication Systems", lessons: 7, status: "published" },
      { id: "ch3", courseId: "c1", n: 3, title: "Number System & Digital Devices", lessons: 9, status: "published" },
      { id: "ch4", courseId: "c1", n: 4, title: "Web Design and HTML", lessons: 8, status: "published" },
      { id: "ch5", courseId: "c1", n: 5, title: "Programming Language", lessons: 10, status: "draft" },
      { id: "ch6", courseId: "c1", n: 6, title: "Database Management", lessons: 8, status: "draft" },
      { id: "ch7", courseId: "c3", n: 1, title: "Information and Communication Technology", lessons: 6, status: "published" },
      { id: "ch8", courseId: "c3", n: 2, title: "Number Systems and Logic Gates", lessons: 8, status: "published" },
      { id: "ch9", courseId: "c3", n: 3, title: "Introduction to Programming", lessons: 7, status: "published" },
      { id: "ch10", courseId: "c4", n: 1, title: "Information and Communication Technology", lessons: 5, status: "published" },
      { id: "ch11", courseId: "c4", n: 2, title: "Computer Hardware and Software", lessons: 6, status: "published" },
      { id: "ch12", courseId: "c4", n: 3, title: "Programming and Problem Solving", lessons: 6, status: "published" },
      { id: "ch13", courseId: "c5", n: 1, title: "Getting Started with C", lessons: 6, status: "published" },
      { id: "ch14", courseId: "c5", n: 2, title: "Loops and Logic Building", lessons: 7, status: "published" },
      { id: "ch15", courseId: "c5", n: 3, title: "Functions and Problem Solving", lessons: 7, status: "published" },
      { id: "ch16", courseId: "c6", n: 1, title: "MCQ Fast Revision: Number Systems", lessons: 4, status: "published" },
      { id: "ch17", courseId: "c6", n: 2, title: "MCQ Fast Revision: HTML and Database", lessons: 4, status: "published" }
    ],

    lessons: [
      { id: "l1", chapterId: "ch3", courseId: "c1", n: 1, title: "Introduction to Number System", minutes: 12, status: "published", video: "YT_UNLISTED_1", resources: ["pdf"] },
      { id: "l2", chapterId: "ch3", courseId: "c1", n: 2, title: "Decimal Number System", minutes: 18, status: "published", video: "YT_UNLISTED_2", resources: ["pdf"] },
      { id: "l3", chapterId: "ch3", courseId: "c1", n: 3, title: "Binary Number System", minutes: 22, status: "published", video: "YT_UNLISTED_3", resources: ["pdf"] },
      { id: "l4", chapterId: "ch3", courseId: "c1", n: 4, title: "Octal and Hexadecimal", minutes: 25, status: "published", video: "YT_UNLISTED_4", resources: ["pdf"] },
      { id: "l5", chapterId: "ch3", courseId: "c1", n: 5, title: "Number Conversion", minutes: 30, status: "published", video: "YT_UNLISTED_5", resources: ["pdf"] },
      { id: "l6", chapterId: "ch3", courseId: "c1", n: 6, title: "Binary Arithmetic", minutes: 20, status: "draft", video: "YT_UNLISTED_6", resources: [] }
    ],

    /* ---------------- Questions & practice (§8.4) ---------------- */
    questions: [
      { id: "q1", type: "MCQ", chapterId: "ch3", lessonId: "l1", difficulty: "easy", board: "2019", text: "Which of the following is a high-level language?",
        options: ["Python", "Assembly", "Machine Code", "HTML"], correct: 0, explanation: "Python is a high-level programming language." },
      { id: "q2", type: "MCQ", chapterId: "ch3", lessonId: "l3", difficulty: "easy", board: "2021", text: "What is the base of the binary number system?",
        options: ["8", "2", "10", "16"], correct: 1, explanation: "Binary uses base 2 — digits 0 and 1." },
      { id: "q3", type: "MCQ", chapterId: "ch3", lessonId: "l5", difficulty: "medium", board: "2020", text: "What is the decimal value of (1010)₂?",
        options: ["8", "10", "12", "14"], correct: 1, explanation: "1×2³ + 0×2² + 1×2¹ + 0×2⁰ = 10." },
      { id: "q4", type: "MCQ", chapterId: "ch3", lessonId: "l3", difficulty: "medium", board: "2022", text: "Which gate outputs 1 only when both inputs are 1?",
        options: ["OR", "AND", "NOT", "NOR"], correct: 1, explanation: "An AND gate is true only when all inputs are true." },
      { id: "q5", type: "MCQ", chapterId: "ch3", lessonId: "l3", difficulty: "hard", board: "2018", text: "The 2's complement of (1010)₂ is:", options: ["0101", "0110", "1010", "1101"], correct: 1, explanation: "1's complement is 0101; adding 1 gives 0110." },
      { id: "q6", type: "MCQ", chapterId: "ch3", lessonId: "l4", difficulty: "medium", board: "2023", text: "What is (17)₈ in decimal?", options: ["15", "17", "14", "7"], correct: 0, explanation: "1×8 + 7×1 = 15." },
      { id: "q7", type: "MCQ", chapterId: "ch3", lessonId: "l5", difficulty: "easy", board: "2023", text: "What is decimal 13 in binary?", options: ["1101", "1011", "1110", "1001"], correct: 0, explanation: "13 = 8 + 4 + 1, so the bits for 8, 4 and 1 are on: 1101." },
      { id: "q8", type: "MCQ", chapterId: "ch3", lessonId: "l4", difficulty: "medium", board: "2024", text: "What is (FF)₁₆ in decimal?", options: ["255", "256", "240", "15"], correct: 0, explanation: "15×16 + 15 = 255." },
      { id: "q9", type: "MCQ", chapterId: "ch3", lessonId: "l4", difficulty: "easy", board: "2021", text: "How many symbols does the hexadecimal system use?", options: ["16", "8", "10", "15"], correct: 0, explanation: "0–9 and A–F make 16 symbols." },
      { id: "q10", type: "MCQ", chapterId: "ch3", lessonId: "l3", difficulty: "easy", board: "2022", text: "What is 1 + 1 in binary?", options: ["10", "2", "11", "1"], correct: 0, explanation: "1 + 1 = 2, written 10 in binary: write 0, carry 1." },
      { id: "q11", type: "MCQ", chapterId: "ch3", lessonId: "l4", difficulty: "easy", board: "2019", text: "Which digit is never used in the octal system?", options: ["8", "7", "0", "5"], correct: 0, explanation: "Octal has base 8, so it only uses 0 to 7." },
      { id: "q12", type: "MCQ", chapterId: "ch3", lessonId: "l2", difficulty: "easy", board: "2020", text: "What is the base of the decimal number system?", options: ["10", "2", "8", "16"], correct: 0, explanation: "Decimal uses ten digits, 0 to 9." },
      { id: "q13", type: "MCQ", chapterId: "ch3", lessonId: "l3", difficulty: "hard", board: "2023", text: "1011 + 0110 = ?", options: ["10001", "10101", "1101", "10011"], correct: 0, explanation: "11 + 6 = 17, and 17 in binary is 10001." },
      { id: "q14", type: "MCQ", chapterId: "ch3", lessonId: "l1", difficulty: "easy", board: "2022", text: "In a positional number system, a digit's value depends on its…", options: ["position", "colour", "size", "sign"], correct: 0, explanation: "Each place is worth a power of the base." }
    ],
    cqQuestions: [
      { id: "cq1", chapterId: "ch3", lessonId: "l5", marks: 10, stem: "রাফি একটি কম্পিউটারে (101101)₂ এবং (25)₁₀ দুটি সংখ্যা ব্যবহার করল।",
        parts: [
          { k: "ক", text: "সংখ্যা পদ্ধতি কী?", marks: 1, model: "নির্দিষ্ট প্রতীক ও নিয়মে সংখ্যা প্রকাশের পদ্ধতিকে সংখ্যা পদ্ধতি বলে।" },
          { k: "খ", text: "বাইনারিকে কম্পিউটারের ভাষা বলা হয় কেন?", marks: 2, model: "কম্পিউটার ০ ও ১ দিয়ে তথ্য প্রক্রিয়াকরণ করে।" },
          { k: "গ", text: "(101101)₂ কে দশমিকে রূপান্তর কর।", marks: 3, model: "(101101)₂ = 32+8+4+1 = (45)₁₀।" },
          { k: "ঘ", text: "সংখ্যা দুটির যোগফল বাইনারিতে নির্ণয় কর।", marks: 4, model: "45 + 25 = 70 = (1000110)₂।" }
        ]
      },
      { id: "cq2", chapterId: "ch3", lessonId: "l3", marks: 10, stem: "নীলা ৪ বিটে দুটি সংখ্যা লিখল: (1011)₂ এবং (0110)₂। শিক্ষক বললেন বিয়োগ না করে যোগ করে উত্তর বের করতে।",
        parts: [
          { k: "ক", text: "বিট কী?", marks: 1, model: "বিট হলো ডেটার ক্ষুদ্রতম একক, একটি বাইনারি অঙ্ক 0 বা 1।" },
          { k: "খ", text: "কম্পিউটার কেন ২-এর পরিপূরক ব্যবহার করে?", marks: 2, model: "এতে শূন্যের একটিই রূপ থাকে এবং বিয়োগকে যোগে রূপান্তর করা যায়।" },
          { k: "গ", text: "(0110)₂-এর ২-এর পরিপূরক নির্ণয় কর।", marks: 3, model: "বিট উল্টে 1001, তারপর 1 যোগ করে 1010।" },
          { k: "ঘ", text: "২-এর পরিপূরক পদ্ধতিতে (1011)₂ − (0110)₂ নির্ণয় কর।", marks: 4, model: "1011 + 1010 = 1 0101; বাড়তি carry বাদ দিলে 0101 = 5। মিলিয়ে দেখি: ১১ − ৬ = ৫।" }
        ]
      }
    ],

    /* ---------------- Exams & evaluation (§8.5) ---------------- */
    /* weekly windows are set relative to today by seedExams() below; qids = MCQ part, cqId = Part 2 */
    exams: [
      { id: "ex4", kind: "weekly", courseId: "c1", batchId: "b1", title: "Week 05 · Octal, hex & binary sums", chapters: ["ch3"],
        qids: ["q2", "q6", "q8", "q9", "q10", "q11", "q13", "q14", "q4", "q5"], cqId: "cq2", mcqMins: 10, cqMins: 25, mcqMarks: 10, cqMarks: 10,
        mcq: 10, cq: 1, marks: 20, duration: 35, windowFrom: "", windowTo: "", status: "scheduled" },
      { id: "ex1", kind: "weekly", courseId: "c1", batchId: "b1", title: "Week 04 · Number conversions", chapters: ["ch3"],
        qids: ["q3", "q7", "q12", "q1", "q2", "q6", "q8", "q10", "q11", "q14"], cqId: "cq2", mcqMins: 10, cqMins: 25, mcqMarks: 10, cqMarks: 10,
        mcq: 10, cq: 1, marks: 20, duration: 35, windowFrom: "", windowTo: "", status: "published" },
      { id: "ex2", kind: "weekly", courseId: "c1", batchId: "b1", title: "Week 03 · Binary basics", chapters: ["ch3"],
        qids: ["q1", "q2", "q3", "q4", "q5", "q7", "q9", "q10", "q12", "q13"], cqId: "cq1", mcqMins: 10, cqMins: 25, mcqMarks: 10, cqMarks: 10,
        mcq: 10, cq: 1, marks: 20, duration: 35, windowFrom: "", windowTo: "", status: "published" },
      { id: "ex3", kind: "demo", courseId: "c1", chapterId: "ch3", title: "Chapter 3 · Demo Exam", sets: ["A", "B", "C"],
        qids: ["q1", "q2", "q3", "q4", "q5", "q6", "q7", "q8", "q9", "q10"], cqId: null, mcqMins: 10, mcqMarks: 10, cqMarks: 0,
        mcq: 10, cq: 0, marks: 10, duration: 10, status: "published" }
    ],
    /* state: MCQ_GRADED (CQ not sent) → CQ_PENDING → CQ_IN_PROGRESS → AWAITING_APPROVAL → PUBLISHED */
    results: [
      { id: "r1", studentId: "u1", examId: "ex2", practice: false, answers: { q1: 0, q2: 1, q3: 2, q4: 1, q5: 1, q7: 0, q9: null, q10: 0, q12: 0, q13: 1 },
        cqParts: [1, 2, 3, 1], comment: "Good conversion in (গ). In (ঘ) you made both numbers 4 bits, so the sum overflowed. Use 6 bits for both numbers, then drop the final carry.",
        state: "PUBLISHED", prevDelta: 15, markedBy: "Sharmeen Akter", approvedBy: "Super Admin" },
      { id: "r2", studentId: "u1", examId: "ex1", practice: false, answers: { q3: 1, q7: 0, q12: 0, q1: 0, q2: 0, q6: 0, q8: 0, q10: 0, q11: null, q14: 0 },
        cqParts: null, comment: "", state: "CQ_PENDING" }
    ],
    cqScripts: [
      { id: "s0", examId: "ex2", studentId: "u1", resultId: "r1", pages: [], pageCount: 2, status: "evaluated", assignedTo: "t1", marks: [1, 2, 3, 1], evaluatedBy: "Sharmeen Akter",
        comment: "Good conversion in (গ). In (ঘ) you made both numbers 4 bits, so the sum overflowed. Use 6 bits for both numbers, then drop the final carry." },
      { id: "s1", examId: "ex1", studentId: "u1", resultId: "r2", pages: [], pageCount: 3, status: "pending", assignedTo: "t1" },
      { id: "s2", examId: "ex1", studentId: "u7", resultId: null, pages: [], pageCount: 2, status: "pending", assignedTo: "t1" },
      { id: "s3", examId: "ex1", studentId: "u8", resultId: null, pages: [], pageCount: 4, status: "in_progress", assignedTo: "t1" }
    ],

    /* ---------------- Commerce (§8.3) ---------------- */
    enrollments: [
      { id: "e1", studentId: "u1", courseId: "c1", batchId: "b1", status: "active", progress: 42, access: { content: true, practice: true, demo: true, weekly: true, forum: true, leaderboard: true }, enrolledAt: "2026-11-16" }
    ],
    payments: [
      /* online payments through the (simulated) SSLCommerz gateway — status: INITIATED · PENDING · CONFIRMED · FAILED · REFUND_REQUESTED · REFUNDED */
      { id: "p1", orderNo: "ICTG-26-162242", studentId: "u1", courseId: "c1", batchId: "b1", gateway: "SSLCommerz", method: "bkash", listPrice: 1490, discount: 0, coupon: null, amount: 1490, trxId: "SSL2611162242", status: "CONFIRMED", reason: "", submittedAt: "2026-11-16T22:42", verifiedBy: "SSLCommerz", verifiedAt: "2026-11-16T22:43", refund: null },
      { id: "p2", orderNo: "ICTG-26-221012", studentId: "u2", courseId: "c1", batchId: "b1", gateway: "SSLCommerz", method: "nagad", listPrice: 1490, discount: 0, coupon: null, amount: 1490, trxId: "SSL2611221012", status: "PENDING", reason: "", submittedAt: "2026-11-22T10:12", verifiedBy: null, verifiedAt: null, refund: null },
      { id: "p3", orderNo: "ICTG-26-152105", studentId: "u1", courseId: "c1", batchId: "b2", gateway: "SSLCommerz", method: "rocket", listPrice: 1490, discount: 0, coupon: null, amount: 1490, trxId: "SSL2611152105", status: "FAILED", reason: "declined", submittedAt: "2026-11-15T21:05", verifiedBy: null, verifiedAt: null, refund: null }
    ],
    coupons: [
      { id: "cp1", code: "ICT100", type: "fixed", value: 100, expiry: "2026-12-31", limit: 500, used: 132, perUser: 1, active: true },
      { id: "cp2", code: "EARLY15", type: "percent", value: 15, expiry: "2026-11-30", limit: 200, used: 44, perUser: 1, active: true }
    ],

    /* ---------------- Engagement (§8.6) ---------------- */
    leaderboard: [
      { studentId: "u2", name: "Sadia Islam", nickname: "CoderGirl", score: 98, weekly: 98, demo: 95, activity: 96, rank: 1, prev: 2 },
      { studentId: "u7", name: "Tanvir Hasan", nickname: null, score: 94, weekly: 94, demo: 92, activity: 90, rank: 2, prev: 1 },
      { studentId: "u8", name: "Nusrat Jahan", nickname: null, score: 91, weekly: 90, demo: 93, activity: 88, rank: 3, prev: 3 },
      { studentId: "u9", name: "Mehedi Hasan", nickname: null, score: 89, weekly: 88, demo: 90, activity: 86, rank: 4, prev: 5 },
      { studentId: "u10", name: "Ayesha Akter", nickname: null, score: 87, weekly: 86, demo: 88, activity: 84, rank: 5, prev: 4 },
      { studentId: "u1", name: "Rahim Uddin", nickname: null, score: 82, weekly: 82, demo: 80, activity: 78, rank: 8, prev: 11 }
    ],
    liveClasses: [
      { id: "lc1", courseId: "c1", title: "Number system problem solving", chapter: "ch3", date: "2026-11-26T20:30", duration: 60, instructor: "Sharmeen Akter", status: "upcoming", recordingUrl: null },
      { id: "lc2", courseId: "c1", title: "Binary to decimal conversion", chapter: "ch3", date: "2026-11-12T20:30", duration: 48, instructor: "Sharmeen Akter", status: "recorded", recordingUrl: "YT_LIVE_REC_1" }
    ],
    threads: [
      { id: "th1", courseId: "c1", chapterId: "ch3", lessonId: "l5", title: "How do I convert (7B)₁₆ into decimal?", body: "I understand place values but I'm confused about the letter B.", author: "Sadia Islam", authorId: "u2", time: "2h ago", replies: 3, solved: true, status: "answered", reported: false },
      { id: "th2", courseId: "c1", chapterId: "ch3", lessonId: null, title: "Explain 1's complement and 2's complement?", body: "When do we use each one?", author: "Rahim Uddin", authorId: "u1", time: "Yesterday", replies: 2, solved: false, status: "waiting", reported: false },
      { id: "th3", courseId: "c1", chapterId: "ch2", lessonId: null, title: "Difference between LAN and WAN?", body: "", author: "Sami Ahmed", authorId: "u4", time: "1d ago", replies: 1, solved: true, status: "answered", reported: false }
    ],
    threadReplies: [
      { id: "tr1", threadId: "th1", author: "Sharmeen Akter", role: "TEACHER", official: true, text: "In hexadecimal, A=10, B=11 … F=15. So (7B)₁₆ = 7×16¹ + 11×16⁰ = 112 + 11 = 123.", time: "1h ago" },
      { id: "tr2", threadId: "th1", author: "Tanvir Hasan", role: "STUDENT", official: false, text: "Think of B as 11, then multiply by 16⁰.", time: "40m ago" },
      { id: "tr3", threadId: "th1", author: "Sharmeen Akter", role: "TEACHER", official: true, text: "Quick check: (A5)16 = 10×16 + 5 = 165. Try a few yourself.", time: "25m ago" },
      { id: "tr4", threadId: "th2", author: "Sharmeen Akter", role: "TEACHER", official: true, text: "1's complement flips every bit (0↔1). 2's complement = 1's complement + 1, and is used for subtraction in hardware.", time: "6h ago" },
      { id: "tr5", threadId: "th2", author: "Nusrat Jahan", role: "STUDENT", official: false, text: "So for subtraction we add the 2's complement instead of subtracting — right?", time: "3h ago" },
      { id: "tr6", threadId: "th3", author: "Sharmeen Akter", role: "TEACHER", official: true, text: "LAN covers a small area such as a room or building and is usually private; WAN spans cities or countries and is typically public.", time: "1d ago" }
    ],
    notifications: [
      { id: "n1", userId: "u1", type: "exam", title: "Weekly exam reminder", body: "Week 04 exam is Friday at 8 PM.", time: "10m ago", read: false, link: "weekly-exams" },
      { id: "n2", userId: "u1", type: "forum", title: "Your question has been answered", body: "Sharmeen Akter replied to your question.", time: "2h ago", read: false, link: "qa-thread/th2" },
      { id: "n3", userId: "u1", type: "live", title: "Doubt class scheduled", body: "Join Thursday at 8:30 PM.", time: "5h ago", read: true, link: "live" },
      { id: "n4", userId: "u1", type: "payment", title: "Payment confirmed", body: "Your enrollment in HSC ICT is now active.", time: "6d ago", read: true, link: "payments" }
    ],

    /* ---------------- Admin & CMS (§8.7) ---------------- */
    banners: [
      { id: "bn1", title: "Master HSC ICT", subtitle: "Recorded classes, weekly exams and teacher support.", cta: "Enroll now", active: true },
      { id: "bn2", title: "Crash Batch open", subtitle: "6-week fast-track revision before exams.", cta: "Join now", active: true }
    ],
    reviews: [
      { id: "rv1", student: "Nusrat Jahan", rating: 5, text: "The weekly exams and doubt classes made Chapter 3 click for me!", approved: true },
      { id: "rv2", student: "Mehedi Hasan", rating: 5, text: "Clear Bangla explanations and the notes are excellent.", approved: true },
      { id: "rv3", student: "Ayesha Akter", rating: 4, text: "Loved the platform. Would like more practice questions.", approved: false }
    ],
    contacts: [
      { id: "m1", name: "Arif Rahman", email: "arif@example.com", subject: "Payment issue", message: "Paid but access pending.", time: "35m ago", status: "open" },
      { id: "m2", name: "Rumana Khatun", email: "rumana@example.com", subject: "Course info", message: "Is there a Bangla-medium batch?", time: "3h ago", status: "open" }
    ],
    auditLog: [
      { id: "a1", actor: "SSLCommerz", action: "PAYMENT_CONFIRMED", target: "p1 · ৳1490 · SSL2611162242", time: "2026-11-16 22:43", reason: "Gateway success" },
      { id: "a2", actor: "Sharmeen Akter", action: "LESSON_PUBLISHED", target: "l5 · Number Conversion", time: "2026-11-15 18:20", reason: "" },
      { id: "a3", actor: "Super Admin", action: "ROLE_ASSIGNED", target: "m1 → MODERATOR", time: "2026-11-10 09:00", reason: "New moderator onboarding" }
    ],
    schools: ["Notre Dame College", "Chittagong College", "Dhaka College", "Rajshahi College", "Government Science College", "Holy Cross College", "Adamjee Cantonment College"],
    boards: ["Dhaka", "Chattogram", "Rajshahi", "Jashore", "Sylhet", "Barishal", "Cumilla", "Dinajpur", "Mymensingh"],

    settings: {
      siteName: "ICT GOLPO", supportEmail: "support@ictgolpo.com", supportHours: "Sat–Thu, 10:00 AM – 8:00 PM (BST)",
      payments: { gateway: "SSLCommerz", methods: ["bKash", "Nagad", "Rocket", "Card"], refundWindowDays: 7 },
      /* hero countdown target — showcases the running batch enrollment */
      enrollment: { batchId: "b1", closesAt: "2026-11-30T23:59" },
      features: { contentAccessIndefinite: true, postBatchPractice: false, showProvisionalMcq: false },
      xp: { lesson: 20, mcq: 2, demo: 50, weekly: 100, forum: 10 },
      leaderboardWeights: { weekly: 60, demo: 25, activity: 15 }
    },

    /* ---------------- Session-scoped runtime (seeded on login) ---------------- */
    runtime: {
      enrollmentsSeed: [ { studentId: "u1", progress: 42, completedLessons: ["l1", "l2"], lastLesson: "l3" } ],
      practiceAttempts: [],
      examAttempts: []
    }
  };

  /* ---------------- Forum seed metadata ---------------- */
  (function seedForum() {
    const now = Date.now();
    const ago = ms => new Date(now - ms).toISOString();
    const threadMeta = {
      th1: { createdAt: ago(2 * 3600e3), upvotes: 5, solvedReplyId: "tr1" },
      th2: { createdAt: ago(26 * 3600e3), upvotes: 2 },
      th3: { createdAt: ago(30 * 3600e3), upvotes: 7, solvedReplyId: "tr6" }
    };
    DB.threads.forEach(th => {
      const m = threadMeta[th.id] || {};
      th.createdAt = th.createdAt || m.createdAt || ago(3 * 3600e3);
      th.upvotes = th.upvotes || m.upvotes || 0;
      th.votedBy = th.votedBy || [];
      th.reportedBy = th.reportedBy || [];
      th.pinned = !!th.pinned;
      th.locked = !!th.locked;
      th.solvedReplyId = th.solvedReplyId || m.solvedReplyId || null;
    });
    const replyMeta = {
      tr1: 1 * 3600e3, tr2: 40 * 60e3, tr3: 25 * 60e3,
      tr4: 6 * 3600e3, tr5: 3 * 3600e3, tr6: 24 * 3600e3
    };
    DB.threadReplies.forEach(r => {
      r.createdAt = r.createdAt || ago(replyMeta[r.id] || 2 * 3600e3);
      r.parentId = r.parentId || null;
      r.upvotes = r.upvotes || 0;
      r.votedBy = r.votedBy || [];
      r.reportedBy = r.reportedBy || [];
    });
    const nested = DB.threadReplies.find(r => r.id === "tr5");
    if (nested) nested.parentId = "tr4";
    DB.threads.forEach(th => { th.replies = DB.threadReplies.filter(r => r.threadId === th.id).length; });
    /* notification timestamps (relative to now so Today / Earlier grouping works) */
    const ntAgo = { n1: 10 * 60e3, n2: 2 * 3600e3, n3: 5 * 3600e3, n4: 6 * 24 * 3600e3 };
    DB.notifications.forEach(n => { n.createdAt = n.createdAt || ago(ntAgo[n.id] || 3600e3); });
  })();

  /* ---------------- Exam calendar + seeded results (dates relative to today) ---------------- */
  (function seedExams() {
    const pad = n => ("0" + n).slice(-2);
    const iso = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + "T" + pad(d.getHours()) + ":" + pad(d.getMinutes());
    const plus = (d, min) => new Date(d.getTime() + min * 60e3);
    /* the next Friday 8 PM window (or the one running right now) */
    const now = new Date(), next = new Date(now); next.setHours(20, 0, 0, 0);
    next.setDate(next.getDate() + (5 - next.getDay() + 7) % 7);
    if (now.getTime() > next.getTime() + 40 * 60e3) next.setDate(next.getDate() + 7);
    const fri = k => { const d = new Date(next); d.setDate(d.getDate() - 7 * k); return d; };
    const exam = id => DB.exams.find(e => e.id === id);
    [["ex4", 0], ["ex1", 1], ["ex2", 2]].forEach(([id, k]) => { const e = exam(id); e.windowFrom = iso(fri(k)); e.windowTo = iso(plus(fri(k), 40)); });
    /* deterministic batch scores so ranks and class averages stay stable */
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const cohort = (n, mean, spread, max) => Array.from({ length: n }, () => Math.max(0, Math.min(max, Math.round(mean + (rnd() + rnd() + rnd() - 1.5) * spread))));
    DB.exams.forEach(e => { if (e.kind === "weekly") { e.cohort = cohort(141, 13, 9, 20); e.cqScores = cohort(141, 6, 6, 10); } });
    DB.results.forEach(r => {
      const e = exam(r.examId), from = new Date(e.windowFrom);
      r.mcqScore = e.qids.filter(q => r.answers[q] != null && r.answers[q] === (DB.questions.find(x => x.id === q) || {}).correct).length;
      r.mcqTotal = e.mcqMarks; r.cqTotal = e.cqMarks; r.maxTotal = e.mcqMarks + e.cqMarks;
      r.submittedAt = iso(plus(from, 9)); r.cqSubmittedAt = iso(plus(from, 34));
      r.cqScore = r.cqParts ? r.cqParts.reduce((a, b) => a + b, 0) : null;
      if (r.state === "PUBLISHED") {
        r.total = r.mcqScore + r.cqScore; r.takers = e.cohort.length + 1;
        r.rank = 1 + e.cohort.filter(x => x > r.total).length;
        if (r.prevDelta) { r.prevRank = r.rank + r.prevDelta; delete r.prevDelta; }
        r.markedAt = iso(plus(from, 60 * 24)); r.publishedAt = iso(plus(from, 60 * 46));
      } else { r.total = null; r.rank = null; r.takers = null; }
    });
    DB.cqScripts.forEach(sc => { const from = new Date(exam(sc.examId).windowFrom); sc.submittedAt = iso(plus(from, 30 + sc.pageCount * 2));
      if (sc.status === "evaluated") sc.evaluatedAt = iso(plus(from, 60 * 24)); });
  })();

  window.DB = DB;
})();

