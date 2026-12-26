/* =====================================================
   assistant.js: مساعد أحمد على الموقع
   شات ذكي بقواعد وقرارات (decision tree) — من غير أي LLM
   أو اشتراك مدفوع. بيسأل العميل عايز يبني إيه، يعرضله شغل
   مشابه من أعمال أحمد، يوصّله للسعر التقريبي، وياخد اسمه
   ورقمه وتفاصيله ويبعتهم لجدول الطلبات (Supabase) — ومحدش
   بيشوفهم غير أحمد.
   ===================================================== */
(function () {
  "use strict";

  /* ===== 1. الإعدادات ===== */
  const CFG = {
    wa: "201147729020",
    portrait: "assets/portrait.webp",
    // مكان تخزين طلبات العملاء (Supabase بتاع أحمد). لو فاضي، الشات
    // بيشتغل عادي بس بيحفظ الطلب في المتصفح ويقول للعميل يبعته واتساب.
    leads: {
      url: "https://onyafowdxqsfszzjxqbk.supabase.co",
      key: "sb_publishable_8pKrfP5xe1DRe-Yz_l9Gug_iFe5DnqH",
      table: "portfolio_leads",
    },
    // مسار الذكاء (اختياري): حط هنا رابط الـCloudflare Worker بعد ما تنشره.
    // لو فاضي، الشات بيشتغل بالقواعد بس — مفيش أي كسر.
    llm: {
      url: "https://onyafowdxqsfszzjxqbk.supabase.co/functions/v1/portfolio_assistant",
      timeout: 9000,
      useLeadsKey: true, // لو الدالة محتاجة apikey (سوبابيز) بنبعت نفس مفتاح الموقع
    },
  };

  /* ===== 2. الأسعار المنشورة على الموقع (مفيش أي رقم مخترع هنا) =====
     صفحة الخدمات: لاندنج 2,500 / متجر 6,500 / نظام 15,000 / دعم 150 ج/ساعة
     الباقات الشهرية: 500 / 900 / 1,500 ج  — التعديلين الأولين مجانيين */
  const PRICE = {
    store: { from: 6500, days: { ar: "5–7 أيام", en: "5–7 days" } },
    landing: { from: 2500, days: { ar: "3–5 أيام", en: "3–5 days" } },
    system: { from: 15000, days: { ar: "بتتحدد في العرض", en: "set in the quote" } },
    portfolio: { custom: true, days: { ar: "بيتحدد حسب الحجم", en: "depends on size" } },
    support: { from: 150, hourly: true, days: { ar: "حسب الشغل", en: "depends on the job" } },
    other: { custom: true, days: { ar: "بيتحدد في العرض", en: "set in the quote" } },
  };

  /* ===== 3. أعمال مشابهة لكل نوع (من معرض الأعمال) ===== */
  const BASE = "https://ahmedhassanhamed.github.io/AhmedHassanHamed/";
  const WORKS = {
    store: [
      {
        img: "project-store.webp",
        name: { ar: "متجر شمعة نور", en: "Shamaet Nour Store" },
        tag: { ar: "متجر بلغتين · بحث وسلة · طلب على واتساب", en: "Bilingual store · search, cart, WhatsApp checkout" },
        url: BASE + "Shamaet-Nour-Store/",
      },
      {
        img: "project-abu-hussein.webp",
        name: { ar: "حلواني أبو حسين", en: "Helwany Abu Hussein" },
        tag: { ar: "متجر حلويات · منتجات بأسعارها وسلة", en: "Sweets store · products, prices, cart" },
        url: BASE + "demos/abu-hussein.html",
      },
    ],
    landing: [
      {
        img: "project-eshraq.webp",
        name: { ar: "إشراق للبصريات", en: "Eshraq Optics" },
        tag: { ar: "صفحة واحدة · خدمات ومواعيد وحجز على واتساب", en: "One page · services, hours, WhatsApp booking" },
        url: BASE + "demos/eshraq-optics.html",
      },
      {
        img: "project-abu-hussein.webp",
        name: { ar: "حلواني أبو حسين", en: "Helwany Abu Hussein" },
        tag: { ar: "منتجات بصور وأسعار وطلب مباشر", en: "Products, prices, direct ordering" },
        url: BASE + "demos/abu-hussein.html",
      },
    ],
    system: [
      {
        img: "project-cute-kids.webp",
        name: { ar: "كيوت كيدز: نظام حضانة", en: "Cute Kids: nursery system" },
        tag: { ar: "حضور وغياب · مدفوعات ومتأخرات · تقارير", en: "Attendance · payments · reports" },
        url: BASE + "demos/cute-kids-system.html",
      },
      {
        img: "project-tanwir.webp",
        name: { ar: "تنوير: منصة تخطيط المذاكرة", en: "Tanwir: study-plan platform" },
        tag: { ar: "خطة يوم بيوم بتتظبط لوحدها", en: "A day-by-day plan that adjusts itself" },
        url: BASE + "demos/tanwir/",
      },
    ],
    portfolio: [
      {
        img: "imgs1/og-share.jpg",
        name: { ar: "موقع أحمد نفسه (اللي انت فيه)", en: "Ahmed's own site (the one you're on)" },
        tag: { ar: "صفحات · وضع ليلي · عربي وإنجليزي", en: "Pages · dark mode · Arabic and English" },
        url: BASE,
      },
      {
        img: "project-cv.webp",
        name: { ar: "منشئ السيرة الذاتية", en: "CV Builder" },
        tag: { ar: "7 قوالب · تصدير PDF وWord", en: "7 templates · PDF and Word export" },
        url: BASE + "CV_Builder",
      },
    ],
    support: [
      {
        img: "project-tanwir.webp",
        name: { ar: "تنوير", en: "Tanwir" },
        tag: { ar: "مثال على شغل أحمد اللي بيتابع بعد التسليم", en: "An example of Ahmed's work after handover" },
        url: BASE + "demos/tanwir/",
      },
    ],
    other: [
      {
        img: "project-shabaka.webp",
        name: { ar: "شبكة: منصة كاملة", en: "Shabaka: full platform" },
        tag: { ar: "طلب وعرض ولوحات ودفع · عربي وإنجليزي", en: "Requests, quotes, dashboards, payment · AR/EN" },
        url: BASE + "shabaka/",
      },
      {
        img: "project-cute-kids.webp",
        name: { ar: "كيوت كيدز: نظام حضانة", en: "Cute Kids: nursery system" },
        tag: { ar: "صلاحيات وحضور ومدفوعات وتقارير", en: "Roles, attendance, payments, reports" },
        url: BASE + "demos/cute-kids-system.html",
      },
    ],
  };

  /* ===== 4. النصوص ===== */
  const L = {
    ar: {
      title: "مساعد أحمد",
      status: "أونلاين · الرد في أقل من 24 ساعة",
      ph: "اكتب هنا…",
      note: "بياناتك بتوصل لأحمد بس، مش بتظهر لحد تاني.",
      llmNote: "المحادثة بتتم على مساعد ذكي، فمتبعتش بيانات حساسة (كروت أو باسوردات).",
      restart: "ابدأ من جديد",
      close: "اقفل",
      langBtn: "EN",
      hello:
        "أهلاً، أنا مساعد أحمد. أحمد بيبني مواقع ومتاجر وأنظمة للحضانات والعيادات والمحلات.",
      q1: "عايز نبني إيه؟",
      types: [
        ["store", "متجر أونلاين"],
        ["landing", "صفحة لاندنج"],
        ["system", "نظام إدارة"],
        ["portfolio", "موقع شخصي"],
        ["support", "صيانة وتعديل"],
        ["other", "مش متأكد لسه"],
      ],
      questions: {
        store: [
          {
            key: "product",
            q: "تمام، بتبيع إيه بالظبط؟",
            chips: [
              ["ملابس وأحذية", "ملابس وأحذية"],
              ["أكل وحلويات", "أكل وحلويات"],
              ["مستحضرات تجميل", "مستحضرات تجميل"],
              ["إلكترونيات", "إلكترونيات"],
              ["حاجة تانية", "حاجة تانية"],
            ],
          },
          {
            key: "count",
            q: "كام منتج هتعرض في المتجر تقريبًا؟",
            chips: [
              ["أقل من 10", "أقل من 10"],
              ["من 10 لـ 30", "من 10 لـ 30"],
              ["أكتر من 30", "أكتر من 30"],
            ],
          },
          {
            key: "lang",
            q: "تحب المتجر يبقى بلغتين؟",
            chips: [
              ["عربي بس", "عربي بس"],
              ["عربي وإنجليزي", "عربي وإنجليزي"],
            ],
          },
        ],
        landing: [
          {
            key: "what",
            q: "الصفحة دي بتاعة إيه؟",
            chips: [
              ["خدمة", "خدمة"],
              ["منتج", "منتج"],
              ["حملة إعلانية", "حملة إعلانية"],
              ["حاجة تانية", "حاجة تانية"],
            ],
          },
          {
            key: "need",
            q: "إيه أهم حاجة تحب تبقى فيها؟",
            chips: [
              ["زرار واتساب", "زرار واتساب"],
              ["نموذج طلب", "نموذج طلب"],
              ["أسعار", "أسعار"],
              ["كل ده", "كل ده"],
            ],
          },
        ],
        system: [
          {
            key: "for",
            q: "النظام لمين؟",
            chips: [
              ["حضانة أو مدرسة", "حضانة أو مدرسة"],
              ["عيادة", "عيادة"],
              ["محل أو مخزن", "محل أو مخزن"],
              ["شركة", "شركة"],
            ],
          },
          {
            key: "main",
            q: "أهم حاجة تحب تتابعها فيه؟",
            chips: [
              ["حضور وغياب", "حضور وغياب"],
              ["مدفوعات ومتأخرات", "مدفوعات ومتأخرات"],
              ["تقارير", "تقارير"],
              ["كل ده", "كل ده"],
            ],
          },
        ],
        portfolio: [
          {
            key: "job",
            q: "شغلك إيه؟",
            chips: [
              ["مبرمج أو مصمم", "مبرمج أو مصمم"],
              ["طبيب أو مهندس", "طبيب أو مهندس"],
              ["طالب", "طالب"],
              ["حاجة تانية", "حاجة تانية"],
            ],
          },
          {
            key: "show",
            q: "عايز الموقع يوريهم إيه؟",
            chips: [
              ["أعمالي", "أعمالي"],
              ["سيرتي الذاتية", "سيرتي الذاتية"],
              ["بيانات التواصل", "بيانات التواصل"],
              ["كل ده", "كل ده"],
            ],
          },
        ],
        support: [
          {
            key: "state",
            q: "عندك موقع شغّال ومحتاج حد يظبطه؟",
            chips: [
              ["عندي موقع شغّال", "عندي موقع شغّال"],
              ["لسه هعمله", "لسه هعمله"],
            ],
          },
        ],
        other: [],
      },
      simTitle: "شوف شغل أحمد القريب من اللي بتطلبه:",
      priceTitle: (n) => `التقدير المبدئي: يبدأ من ${n} ج`,
      priceHourly: (n) => `التقدير المبدئي: ${n} ج/ساعة (أقل من ساعة بيتحسب ساعة)`,
      daysLabel: (d) => `المدة التقريبية: ${d}`,
      pricePortfolio:
        "سعر الموقع الشخصي بيتحدد حسب حجمه (عدد الصفحات والمشاريع) — بنتفق عليه في الأول قبل أي شغل.",
      priceCustom:
        "الشغل زي ده (منصة أو نظام مخصص) مفيش له سعر ثابت — أحمد بيقرأ التفاصيل ويبعت عرض مكتوب بالسعر والمدة قبل أي دفع.",
      priceNote:
        "ده سعر البداية بس. السعر النهائي بيتكتب في عرض قبل أي دفع، والتعديلين الأولين مجانيين.",
      planNote: "ولو عايز موقعك يتحدّث بعد التسليم، فيه باقات شهرية تبدأ من 500 ج/شهر.",
      askName: "تحب أحمد يكلمك؟ اكتب اسمك الأول.",
      askPhone: "رقم واتسابك إيه؟ (عشان يرد عليك عليه)",
      askDetails: "آخر حاجة: اكتبلي سطرين عن شغلك أو اللي محتاجه بالظبط.",
      skip: "اختصرها",
      review: "دي خلاصة طلبك:",
      send: "ابعت الطلب",
      edit: "أعدّل البيانات",
      labels: {
        name: "الاسم",
        phone: "الرقم",
        want: "المطلوب",
        answers: "التفاصيل",
        details: "ملاحظات",
      },
      sending: "ببعته…",
      ok: (n, p) =>
        `تم، وصلني طلبك يا ${n}، وأحمد هيرد عليك على ${p} في أقرب وقت (غالبًا في أقل من 24 ساعة).`,
      ok2: "لو مستعجل وعايز تكلمه دلوقتي:",
      fail:
        "معلش، الإرسال المباشر مش شغّال دلوقتي، بس طلبك محفوظ عندك. ابعتُه لأحمد على واتساب بضغطة:",
      waBtn: "ابعت على واتساب",
      copied: "تم النسخ",
      copyBtn: "انسخ الطلب",
      restartMsg: "تمام، نبدأ من الأول. عايز نبني إيه؟",
      help: "تحب نبدأ؟ اختار من اللي تحت.",
      ackType: (label) => `فهمت إنك عايز ${label} — يلا نكمّل.`,
      ackWeak: "فهمت إنك محتاج موقع. أغلب اللي بيقولوا كده بيقصدوا صفحة واحدة (لاندنج) بتركّز على حاجة واحدة، فماشي على كده — ولو تقصد متجر أو نظام أو موقع شخصي، قولي وأنا أغير.",
      ackOther: "فهمت إنك عايز شغل مخصص زي منصة كاملة — يلا نشوف أقرب حاجة ليه.",
      switchTo: (label) => `تمام، نخليها ${label}.`,
      confirm: (label) => `فهمت إنك تقصد ${label} — صح؟`,
      yes: "أيوه، كمّل",
      noOther: "لأ، حاجة تانية",
      typeOther: "مش متأكد لسه",
      typesPrompt: "تحب نبني إيه؟ اختار من اللي تحت:",
      unsureLine: [
        "مفيش مشكلة، مش لازم تحدد دلوقتي.",
        "اللاندنج صفحة واحدة بتركّز على حاجة واحدة، المتجر بيبيع منتجات، النظام بيدير شغل جوه المكان، والموقع الشخصي بيعرض شغلك.",
        "اختار الأقرب ليك:",
      ],
      noUnderstand: "معلش مفهمتش قصدك. اختار من اللي تحت وأنا أكمّل معاك:",
      reviewHint: "اختار «ابعت الطلب» أو «أعدّل البيانات» من تحت.",
      qRetry: " (اختار من اللي تحت، أو اكتب اللي تحبه)",
      gotIt: (v) => `تمام، ${v} — خدتها في الحسبان.`,
      priceAll: "السعر بيعتمد على نوع الشغل: صفحة لاندنج تبدأ من 2,500 ج، متجر 6,500 ج، نظام إدارة 15,000 ج، والموقع الشخصي بيتحدد حسب حجمه.",
      payLine: "الدفع 50% مقدم والباقي عند التسليم، بإنستاباي أو فودافون كاش أو تحويل بنكي. وبره مصر باي بال أو بايونير بعد ما نتفق.",
      revLine: "فيه جولتين تعديل مجانيين على الشغل المتفق عليه، وأي تعديلات بعد كده بالاتفاق.",
      langLine: "أيوه، كل حاجة بتتعمل عربي وإنجليزي من الأول (مش ترجمة ملزوقة)، والاتجاه بيتظبط RTL.",
      supportLine: "الصيانة 150 ج/ساعة (أقل من ساعة بيتحسب ساعة)، أو ضمن باقة شهرية من 500 ج/شهر. التعديلين الأولين بعد التسليم مجانيين.",
      st: { on: "أونلاين · الرد في أقل من 24 ساعة", think: "بيفكر…", type: "بيكتب…" },
      errName: "اكتب اسمك بالحروف الأول",
      errPhone: "الرقم شكله مش مظبوط. اكتبه بالأرقام زي 01012345678.",
      back: "رجوع",
    },
    en: {
      title: "Ahmed's assistant",
      status: "Online · replies within 24 hours",
      ph: "Type here…",
      note: "Your details go to Ahmed only. Nobody else sees them.",
      llmNote: "This chat runs on an AI assistant, so don't send sensitive data (cards or passwords).",
      restart: "Start over",
      close: "Close",
      langBtn: "AR",
      hello:
        "Hi, I'm Ahmed's assistant. Ahmed builds websites, stores and systems for nurseries, clinics and shops.",
      q1: "What would you like to build?",
      types: [
        ["store", "Online store"],
        ["landing", "Landing page"],
        ["system", "Management system"],
        ["portfolio", "Personal site"],
        ["support", "Fix / support"],
        ["other", "Not sure yet"],
      ],
      questions: {
        store: [
          {
            key: "product",
            q: "Nice. What do you sell?",
            chips: [
              ["Clothing", "Clothing"],
              ["Food and sweets", "Food and sweets"],
              ["Beauty products", "Beauty products"],
              ["Electronics", "Electronics"],
              ["Something else", "Something else"],
            ],
          },
          {
            key: "count",
            q: "Roughly how many products will the store show?",
            chips: [
              ["Under 10", "Under 10"],
              ["10 to 30", "10 to 30"],
              ["Over 30", "Over 30"],
            ],
          },
          {
            key: "lang",
            q: "Should the store be bilingual?",
            chips: [
              ["Arabic only", "Arabic only"],
              ["Arabic and English", "Arabic and English"],
            ],
          },
        ],
        landing: [
          {
            key: "what",
            q: "What is the page for?",
            chips: [
              ["A service", "A service"],
              ["A product", "A product"],
              ["An ad campaign", "An ad campaign"],
              ["Something else", "Something else"],
            ],
          },
          {
            key: "need",
            q: "What matters most on it?",
            chips: [
              ["WhatsApp button", "WhatsApp button"],
              ["Order form", "Order form"],
              ["Prices", "Prices"],
              ["All of it", "All of it"],
            ],
          },
        ],
        system: [
          {
            key: "for",
            q: "Who is the system for?",
            chips: [
              ["Nursery or school", "Nursery or school"],
              ["Clinic", "Clinic"],
              ["Shop or store room", "Shop or store room"],
              ["Company", "Company"],
            ],
          },
          {
            key: "main",
            q: "What do you most want to track?",
            chips: [
              ["Attendance", "Attendance"],
              ["Payments and late balances", "Payments and late balances"],
              ["Reports", "Reports"],
              ["All of it", "All of it"],
            ],
          },
        ],
        portfolio: [
          {
            key: "job",
            q: "What do you do?",
            chips: [
              ["Developer or designer", "Developer or designer"],
              ["Doctor or engineer", "Doctor or engineer"],
              ["Student", "Student"],
              ["Something else", "Something else"],
            ],
          },
          {
            key: "show",
            q: "What should the site show?",
            chips: [
              ["My work", "My work"],
              ["My CV", "My CV"],
              ["Contact details", "Contact details"],
              ["All of it", "All of it"],
            ],
          },
        ],
        support: [
          {
            key: "state",
            q: "Do you have a live site that needs fixing?",
            chips: [
              ["I have a live site", "I have a live site"],
              ["Not built yet", "Not built yet"],
            ],
          },
        ],
        other: [],
      },
      simTitle: "Here's Ahmed's work closest to what you need:",
      priceTitle: (n) => `Rough estimate: from EGP ${n}`,
      priceHourly: (n) => `Rough estimate: EGP ${n} per hour (1-hour minimum)`,
      daysLabel: (d) => `Typical delivery: ${d}`,
      pricePortfolio:
        "A personal site is priced by its size (number of pages and projects) — we agree on it up front, before any work.",
      priceCustom:
        "Work like this (a platform or a custom system) has no fixed price — Ahmed reads the details and sends a written quote with price and timeline before any payment.",
      priceNote:
        "That's the starting price. The final price comes in a written quote before any payment, and the first two revision rounds are free.",
      planNote: "If you want the site kept updated after handover, monthly plans start at EGP 500.",
      askName: "Want Ahmed to call you? Write your name first.",
      askPhone: "What's your WhatsApp number? (so he can reply there)",
      askDetails: "Last thing: two lines about your business or exactly what you need.",
      skip: "Skip",
      review: "Here's your request:",
      send: "Send request",
      edit: "Edit details",
      labels: {
        name: "Name",
        phone: "Number",
        want: "Wanted",
        answers: "Details",
        details: "Notes",
      },
      sending: "Sending…",
      ok: (n, p) =>
        `Done. Got it, ${n}. Ahmed will reply on ${p} as soon as he can (usually within 24 hours).`,
      ok2: "If it's urgent, message him now:",
      fail:
        "Sorry, direct sending isn't working right now. Your request is saved on your side. Send it to Ahmed on WhatsApp in one tap:",
      waBtn: "Send on WhatsApp",
      copied: "Copied",
      copyBtn: "Copy request",
      restartMsg: "Okay, starting over. What would you like to build?",
      help: "Shall we start? Pick one below.",
      ackType: (label) => `Got it — you want ${label}. Let's go.`,
      ackWeak: "Got it — you need a website. Most people who say that mean a single page (landing), so I'll go with that — if you meant a store, a system or a personal site, say so and I'll switch.",
      ackOther: "Got it — you want something custom, like a full platform. Let me show the closest work.",
      switchTo: (label) => `Okay, let's make it ${label}.`,
      confirm: (label) => `I read that as ${label} — right?`,
      yes: "Yes, continue",
      noOther: "No, something else",
      typeOther: "Not sure yet",
      typesPrompt: "What would you like to build? Pick one below:",
      unsureLine: [
        "No problem, you don't have to decide now.",
        "A landing page is one page focused on one thing, a store sells products, a system runs the work inside the place, and a personal site shows your work.",
        "Pick the closest:",
      ],
      noUnderstand: "Sorry, I didn't get that. Pick one below and I'll take it from there:",
      reviewHint: "Pick \u201cSend request\u201d or \u201cEdit details\u201d below.",
      qRetry: " (pick below, or type your answer)",
      gotIt: (v) => `Got it — ${v}, noted.`,
      priceAll: "Price depends on the type: a landing page starts at EGP 2,500, a store at 6,500, a management system at 15,000, and a personal site is priced by its size.",
      payLine: "50% up front and the rest on delivery, by InstaPay, Vodafone Cash or bank transfer. Outside Egypt: PayPal or Payoneer, agreed first.",
      revLine: "Two free revision rounds on the agreed work; anything after that is agreed separately.",
      langLine: "Yes, everything is built Arabic and English from the start (not a translation layer), with proper RTL.",
      supportLine: "Support is EGP 150/hour (1-hour minimum), or inside a monthly plan from EGP 500. The first two revisions after handover are free.",
      st: { on: "Online \u00b7 replies within 24 hours", think: "Thinking\u2026", type: "Typing\u2026" },
      errName: "Please write your name first",
      errPhone: "That number doesn't look right. Use digits like 01012345678.",
      back: "Back",
    },
  };

  /* ===== 5. الحالة ===== */
  const KEY = "pa_chat_v1";
  let lang = document.documentElement.lang === "en" ? "en" : "ar";
  const t = () => L[lang];
  let S = loadState();
  let busy = false;

  function loadState() {
    try {
      const raw = sessionStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (s && s.step) return s;
      }
    } catch (e) {}
    return fresh();
  }
  function fresh() {
    return { step: "start", type: null, answers: [], facts: {}, asked: {}, pending: null, history: [], name: "", phone: "", details: "", submitted: false, greeted: false };
  }
  function save() {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(S));
    } catch (e) {}
  }

  /* ===== 6. عناصر الواجهة ===== */
  let panel, msgs, form, input, launch, chipsWrap, statusEl;

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function build() {
    document.body.classList.add("pa-on");

    launch = el("button", "pa-launch");
    launch.type = "button";
    launch.setAttribute("aria-label", t().title);
    launch.innerHTML =
      '<span class="pa-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-3.7-.8L3 21l1.9-5a8.4 8.4 0 0 1-.9-3.8 8.4 8.4 0 0 1 8.5-8.4 8.4 8.4 0 0 1 8.5 8.4Z"/></svg></span>' +
      '<span class="pa-lbl"></span><span class="pa-dot" aria-hidden="true"></span>';
    launch.querySelector(".pa-lbl").textContent = lang === "ar" ? "اسأل عن مشروعك" : "Ask about a project";
    launch.addEventListener("click", () => toggle());
    document.body.appendChild(launch);

    panel = el("section", "pa-panel");
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "false");
    panel.setAttribute("aria-label", t().title);

    const head = el("header", "pa-head");
    const av = el("div", "pa-av");
    const img = el("img");
    img.src = CFG.portrait;
    img.alt = "";
    img.width = 40;
    img.height = 40;
    av.appendChild(img);
    const who = el("div", "pa-who");
    const nm = el("b", null, t().title);
    statusEl = el("span", null, t().status);
    who.append(nm, statusEl);
    const tools = el("div", "pa-x");
    const langBtn = el("button", "pa-ib", t().langBtn);
    langBtn.type = "button";
    langBtn.setAttribute("aria-label", "Switch language");
    langBtn.addEventListener("click", () => {
      lang = lang === "ar" ? "en" : "ar";
      S = fresh();
      save();
      panel.remove();
      launch.remove();
      build();
      openPanel();
      runStep();
    });
    const x = el("button", "pa-ib");
    x.type = "button";
    x.innerHTML =
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    x.setAttribute("aria-label", t().close);
    x.addEventListener("click", () => toggle(false));
    tools.append(langBtn, x);
    head.append(av, who, tools);

    msgs = el("div", "pa-msgs");
    msgs.setAttribute("role", "log");
    msgs.setAttribute("aria-live", "polite");

    chipsWrap = el("div", "pa-chips");
    chipsWrap.hidden = true;

    const note = el("p", "pa-note", llmEnabled() ? t().note + " " + t().llmNote : t().note);

    form = el("form", "pa-form");
    input = el("input");
    input.type = "text";
    input.autocomplete = "off";
    input.placeholder = t().ph;
    input.setAttribute("aria-label", t().ph);
    const send = el("button", "pa-send");
    send.type = "submit";
    send.setAttribute("aria-label", t().send);
    send.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7Z"/></svg>';
    form.append(input, send);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const v = input.value.trim();
      if (!v || busy) return;
      input.value = "";
      onUserText(v);
    });

    panel.append(head, msgs, note, form);
    document.body.appendChild(panel);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !panel.hidden) toggle(false);
    });
  }

  /* ===== 7. رسم الرسايل ===== */
  function scrollDown() {
    msgs.scrollTop = msgs.scrollHeight;
  }

  const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function setStatus(kind) {
    if (!statusEl) return;
    const map = t().st || {};
    statusEl.textContent = map[kind] || t().status;
  }

  /* كتابة الرد حرف حرف (≤ ٧٠٠ مللي) */
  function typeInto(node, html) {
    if (reduceMotion) {
      node.innerHTML = html;
      scrollDown();
      return Promise.resolve();
    }
    const plain = html;
    const total = Math.min(700, Math.max(200, plain.length * 12));
    const tick = 30;
    const per = Math.max(1, Math.ceil(plain.length / (total / tick)));
    let i = 0;
    setStatus("type");
    return new Promise((resolve) => {
      const id = setInterval(() => {
        i += per;
        node.textContent = plain.slice(0, i);
        scrollDown();
        if (i >= plain.length) {
          clearInterval(id);
          node.innerHTML = html;
          setStatus("on");
          scrollDown();
          resolve();
        }
      }, tick);
    });
  }

  function bubble(text, who) {
    const m = el("p", "pa-msg " + (who || "bot"));
    msgs.appendChild(m);
    scrollDown();
    if (who === "user" || reduceMotion) {
      m.innerHTML = text;
      scrollDown();
      return Promise.resolve(m);
    }
    return typeInto(m, text).then(() => m);
  }

  function typing() {
    const ty = el("div", "pa-typing");
    ty.innerHTML = "<i></i><i></i><i></i>";
    msgs.appendChild(ty);
    scrollDown();
    return ty;
  }

  /* طابور: كل ردود البوت بتمشي بالترتيب مهما كتب العميل بسرعة */
  let chain = Promise.resolve();
  function enqueue(fn) {
    chain = chain.then(fn).catch(() => {});
    return chain;
  }

  function say(lines, delay) {
    return enqueue(
      () =>
        new Promise((resolve) => {
          const ty = typing();
          setStatus("think");
          setTimeout(() => {
            ty.remove();
            const arr = Array.isArray(lines) ? lines : [lines];
            (async () => {
              for (let i = 0; i < arr.length; i++) await bubble(arr[i], "bot");
              setStatus("on");
              resolve();
            })();
          }, delay == null ? 520 : Math.min(900, delay));
        })
    );
  }

  function chips(list, onPick) {
    return enqueue(() => chipsNow(list, onPick));
  }

  function chipsNow(list, onPick) {
    chipsWrap.innerHTML = "";
    list.forEach(([id, label]) => {
      const b = el("button", "pa-chip", label);
      b.type = "button";
      b.addEventListener("click", () => {
        chipsWrap.hidden = true;
        chipsWrap.innerHTML = "";
        onPick(id, label);
      });
      chipsWrap.appendChild(b);
    });
    chipsWrap.hidden = false;
    msgs.appendChild(chipsWrap);
    scrollDown();
  }

  function clearChips() {
    chipsWrap.hidden = true;
    chipsWrap.innerHTML = "";
  }

  function card(w) {
    return enqueue(() => cardNow(w));
  }

  function cardNow(w) {
    const a = el("a", "pa-card");
    a.href = w.url;
    a.target = "_blank";
    a.rel = "noopener";
    const im = el("img");
    im.src = w.img;
    im.alt = "";
    im.loading = "lazy";
    im.width = 84;
    im.height = 62;
    const b = el("div", "pa-cb");
    const tt = el("b", null, w.name[lang]);
    const tg = el("small", null, w.tag[lang]);
    b.append(tt, tg);
    const go = el("span", "pa-go", lang === "ar" ? "شوف" : "View");
    a.append(im, b, go);
    msgs.appendChild(a);
    scrollDown();
  }

  function summaryCard() {
    return enqueue(() => summaryCardNow());
  }

  function summaryCardNow() {
    const box = el("div", "pa-sum");
    const dl = el("dl");
    const row = (k, v) => {
      if (!v) return;
      const dt = el("dt", null, k);
      const dd = el("dd", null, v);
      dl.append(dt, dd);
    };
    row(t().labels.name, S.name);
    row(t().labels.phone, S.phone);
    row(t().labels.want, typeLabel(S.type));
    row(t().labels.answers, S.answers.map((a) => a.a).join(" · "));
    row(t().labels.details, S.details);
    box.appendChild(dl);
    msgs.appendChild(box);
    scrollDown();
  }

  function typeLabel(id) {
    const hit = t().types.find((x) => x[0] === id);
    return hit ? hit[1] : "";
  }

  /* ===== 8. الخطوات ===== */
  function runStep() {
    clearChips();
    const st = S.step;
    if (st === "start") return stepStart();
    if (st === "q") return stepQuestion();
    if (st === "show") return stepShow();
    if (st === "name") return stepName();
    if (st === "phone") return stepPhone();
    if (st === "details") return stepDetails();
    if (st === "review") return stepReview();
    if (st === "done") return stepDone();
    return stepStart();
  }

  function stepStart() {
    busy = true;
    const first = !S.greeted;
    S.greeted = true;
    save();
    say(first ? [t().hello, t().q1] : [t().q1]).then(() => {
      busy = false;
      chips(t().types, (id) => pickType(id));
    });
  }

  function pickType(id) {
    S.type = id === "other" ? "other" : id;
    S.answers = [];
    S.step = "q";
    save();
    bubble(typeLabel(id), "user");
    const qs = t().questions[S.type] || [];
    if (!qs.length) {
      S.step = "show";
      save();
      return runStep();
    }
    runStep();
  }

  function stepQuestion() {
    const qs = t().questions[S.type] || [];
    const F = S.facts || {};
    const skipped = [];
    while (S.answers.length < qs.length && F[qs[S.answers.length].key] && !S.answers.some((a) => a.k === qs[S.answers.length].key)) {
      const qk = qs[S.answers.length];
      S.answers.push({ k: qk.key, a: F[qk.key] });
      skipped.push(F[qk.key]);
      save();
    }
    const i = S.answers.length;
    if (i >= qs.length) {
      S.step = "show";
      save();
      return runStep();
    }
    const q = qs[i];
    busy = true;
    let line = q.q;
    S.asked = S.asked || {};
    if (S.asked[line]) line += t().qRetry;
    S.asked[line] = true;
    save();
    const lines = skipped.length ? [t().gotIt(skipped.join(" · ")), line] : [line];
    say(lines).then(() => {
      busy = false;
      chips(q.chips, (id, label) => answer(label));
    });
  }

  function answer(label) {
    bubble(label, "user");
    S.answers.push({ k: (t().questions[S.type] || [])[S.answers.length]?.key || "", a: label });
    save();
    const qs = t().questions[S.type] || [];
    if (S.answers.length >= qs.length) {
      S.step = "show";
      save();
      runStep();
    } else {
      stepQuestion();
    }
  }

  function priceLine() {
    const p = PRICE[S.type] || PRICE.other;
    if (p.custom) return S.type === "portfolio" ? t().pricePortfolio : t().priceCustom;
    return p.hourly ? t().priceHourly(p.from) : t().priceTitle(p.from.toLocaleString("en-US"));
  }

  function stepShow() {
    busy = true;
    const list = WORKS[S.type] || WORKS.other;
    const p = PRICE[S.type] || PRICE.other;
    say(t().simTitle, 420)
      .then(() => {
        list.slice(0, 2).forEach(card);
        const lines = [priceLine(), t().daysLabel(p.days[lang])];
        if (!p.custom) lines.push(t().priceNote);
        return say(lines, 620);
      })
      .then(() => {
        if (S.type === "store" || S.type === "landing" || S.type === "system") {
          return say(t().planNote, 480);
        }
      })
      .then(() => {
        busy = false;
        S.step = "name";
        save();
        return say(t().askName, 420);
      })
      .then(() => {
        input.focus();
      });
  }

  function stepName() {
    input.placeholder = lang === "ar" ? "اسمك" : "Your name";
  }

  function stepPhone() {
    input.placeholder = "01xxxxxxxxx";
    input.inputMode = "tel";
  }

  function stepDetails() {
    input.placeholder = lang === "ar" ? "مثال: محل حلويات في العمرانية، عايز متجر بصور المنتجات والأسعار" : "e.g. a sweets shop, I want a store with photos and prices";
    chips([[lang === "ar" ? "اختصرها" : "Skip", t().skip]], () => {
      S.details = lang === "ar" ? "مفيش تفاصيل إضافية" : "No extra details";
      S.step = "review";
      save();
      runStep();
    });
  }

  function stepReview() {
    busy = true;
    say(t().review, 380).then(() => {
      summaryCard();
      busy = false;
      chips(
        [
          ["send", t().send],
          ["edit", t().edit],
        ],
        (id) => {
          if (id === "send") submit();
          else {
            S.step = "name";
            S.name = "";
            S.phone = "";
            S.details = "";
            save();
            say(t().askName).then(() => {
              stepName();
              input.focus();
            });
          }
        }
      );
    });
  }

  function stepDone() {
    const p = PRICE[S.type] || PRICE.other;
    say([t().ok(S.name, S.phone), t().ok2], 420).then(() => {
      const a = el("a", "pa-chip", t().waBtn);
      a.href = waLink();
      a.target = "_blank";
      a.rel = "noopener";
      a.style.textDecoration = "none";
      a.style.display = "inline-block";
      chipsWrap.innerHTML = "";
      chipsWrap.appendChild(a);
      chipsWrap.hidden = false;
      msgs.appendChild(chipsWrap);
      const r = el("button", "pa-chip", t().restart);
      r.type = "button";
      r.addEventListener("click", () => {
        S = fresh();
        S.greeted = false;
        save();
        msgs.innerHTML = "";
        runStep();
      });
      chipsWrap.appendChild(r);
      scrollDown();
    });
  }

  /* ===== 9. فهم الكلام الحر والرد عليه ===== */
  const TYPE_WORDS = [
    ["portfolio", ["موقع شخصي", "سايت شخصي", "بورتفوليو", "بورتفولیو", "portfolio", "personal site", "personal website", "سيرة ذاتية", "سيرتي الذاتية", "cv", "resume"]],
    ["support", ["تعديل", "أعدل", "اعدل", "أعدّل", "صيانة", "أصلح", "اصلح", "تصليح", "fix", "maintain", "maintenance", "support", "عندي موقع", "موقع موجود", "موقع شغال", "موقع قديم"]],
    ["store", ["متجر", "ستور", "شوب", "store", "shop", "e-commerce", "ecommerce", "سلة", "cart", "طلبات أونلاين", "بيع منتجات"]],
    ["system", ["نظام", "سيستم", "system", "لوحة تحكم", "داشبورد", "dashboard", "إدارة", "ادارة", "حضور", "attendance", "مخزون", "inventory", "crm", "فواتير"]],
    ["other", ["شابكة", "شبكة", "منصة", "platform", "تطبيق", "app"]],
    ["landing", ["لاندنج", "لاندينج", "landing", "صفحة", "صفحه", "page", "موقع", "سايت", "site", "website", "ويب سايت", "web"]],
  ];
  const UNSURE_WORDS = ["مش متأكد", "مش متاكد", "مش متأكدة", "مش عارف", "مش عارفه", "مش عارفة", "محتار", "مش فاهم", "not sure", "dont know", "don't know", "no idea", "no clue"];
  const CATS = [
    ["أكل وحلويات", ["حلويات", "حلواني", "كيك", "مخبوزات", "أكل", "اكل", "مطعم", "طعام", "sweets", "cake", "food", "bakery", "restaurant"]],
    ["ملابس وأحذية", ["ملابس", "هدوم", "أحذية", "احذية", "جزم", "شنط", "clothing", "clothes", "shoes", "bags", "fashion"]],
    ["مستحضرات تجميل", ["مستحضرات", "تجميل", "مكياج", "عطور", "beauty", "makeup", "cosmetics", "perfume"]],
    ["إلكترونيات", ["إلكترونيات", "الكترونيات", "موبايلات", "لابتوب", "electronics", "phones", "laptops"]],
  ];
  const INTENT_WORDS = {
    price: ["بكام", "بكم", "السعر", "سعر", "تكلفة", "كام جنيه", "كام ج", "price", "cost", "how much"],
    time: ["مدة", "امتى", "متى", "تسليم", "وقت", "how long", "delivery", "timeline", "هيخلص", "يخلص"],
    pay: ["دفع", "مقدم", "فودافون", "انستاباي", "إنستاباي", "تحويل", "pay", "deposit", "instapay", "فيزا"],
    rev: ["تعديلات", "تغيير", "revision", "changes"],
    lang: ["انجليزي", "إنجليزي", "لغتين", "english", "bilingual"],
    support: ["صيانة", "دعم", "متابعة", "maintenance"],
    works: ["أعمال", "اعمال", "بورتفوليو", "portfolio", "examples", "معرض أعمال"],
    wa: ["واتساب", "whatsapp", "رقم", "تكلم", "اتكلم", "call"],
    who: ["مين احمد", "مين أحمد", "who is", "about ahmed"],
    thanks: ["شكرا", "شكرًا", "تسلم", "thanks", "thank you", "ok", "okay", "تمام", "اوك", "أوك"],
    hi: ["السلام عليكم", "السلام", "اهلا", "أهلا", "هاي", "hello", "hi", "hey"],
  };

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function detectType(text) {
    const s = " " + text.toLowerCase() + " ";
    if (UNSURE_WORDS.some((w) => s.includes(w))) return { id: "unsure", weak: false };
    for (let i = 0; i < TYPE_WORDS.length; i++) {
      const id = TYPE_WORDS[i][0];
      if (TYPE_WORDS[i][1].some((w) => s.includes(w))) {
        const weak = id === "landing" && !/لاندنج|لاندينج|landing|صفحة|صفحه|page|ويب|website/.test(s);
        return { id: id, weak: weak };
      }
    }
    return null;
  }

  function detectAll(text) {
    const s = " " + text.toLowerCase().trim() + " ";
    const set = new Set();
    Object.keys(INTENT_WORDS).forEach((k) => {
      if (k === "thanks" || k === "hi") return;
      if (INTENT_WORDS[k].some((w) => s.includes(w))) set.add(k);
    });
    const bare = text.trim().toLowerCase().replace(/[!.,؟?\s]+/g, "");
    if (/^(تمام|شكرا|شكرًا|تسلم|اوك|أوك|ok|okay|thanks|thankyou|thankyouverymuch)$/.test(bare)) set.add("thanks");
    if (/^(السلامعليكم|السلام|اهلا|أهلا|هاي|hello|hi|hey)$/.test(bare)) set.add("hi");
    return set;
  }

  function extractFacts(text, F) {
    const s = " " + text.toLowerCase() + " ";
    const has = (arr) => arr.some((w) => s.includes(w));
    if (!F.product) for (let i = 0; i < CATS.length; i++) if (has(CATS[i][1])) { F.product = CATS[i][0]; break; }
    if (!F.lang) {
      if (has(["عربي وإنجليزي", "عربي وانجليزي", "لغتين", "انجليزي", "إنجليزي", "english", "bilingual"])) F.lang = lang === "ar" ? "عربي وإنجليزي" : "Arabic and English";
      else if (has(["عربي بس", "بالعربي", "arabic only"])) F.lang = lang === "ar" ? "عربي بس" : "Arabic only";
    }
    const m = s.match(/(\d{1,4})\s*(منتج|منتجات|صنف|أصناف|product|products)/);
    if (m && !F.count) {
      const n = parseInt(m[1], 10);
      F.count = n < 10 ? (lang === "ar" ? "أقل من 10" : "Under 10") : n <= 30 ? (lang === "ar" ? "من 10 لـ 30" : "10 to 30") : lang === "ar" ? "أكتر من 30" : "Over 30";
    }
    if (!F.for) {
      if (has(["حضانة", "مدرسة", "school", "nursery"])) F.for = lang === "ar" ? "حضانة أو مدرسة" : "Nursery or school";
      else if (has(["عيادة", "clinic"])) F.for = lang === "ar" ? "عيادة" : "Clinic";
      else if (has(["محل", "مخزن", "store room"])) F.for = lang === "ar" ? "محل أو مخزن" : "Shop or store room";
      else if (has(["شركة", "company"])) F.for = lang === "ar" ? "شركة" : "Company";
    }
    const b = s.match(/(\d{3,6})\s*(ج|جنيه|egp|pounds?)/);
    if (b && !F.budget) F.budget = b[1];
    return F;
  }

  function priceAnswers() {
    if (!S.type) return [t().priceAll];
    const p = PRICE[S.type] || PRICE.other;
    return p.custom ? [priceLine()] : [priceLine(), t().priceNote];
  }

  function daysAnswer() {
    const p = PRICE[S.type] || PRICE.landing;
    return t().daysLabel(p.days[lang]) + (lang === "ar" ? " من أول الموافقة على العرض." : " from approving the quote.");
  }

  function quickFacts(intents) {
    const out = [];
    if (intents.has("price")) out.push(priceAnswers()[0]);
    if (intents.has("time")) out.push(daysAnswer());
    return out;
  }

  function startWithType(id, intents, weak) {
    const prev = S.type;
    S.type = id;
    S.answers = [];
    S.step = "q";
    S.pending = null;
    save();
    const label = typeLabel(id);
    const ack = prev && prev !== id ? t().switchTo(label) : weak ? t().ackWeak : id === "other" ? t().ackOther : t().ackType(label);
    const lines = [ack].concat(intents && intents.size ? quickFacts(intents) : []);
    return say(lines).then(() => runStep());
  }

  function confirmType(id) {
    S.pending = id;
    S.step = "confirm";
    save();
    clearChips();
    busy = true;
    return say(t().confirm(id === "other" ? t().typeOther : typeLabel(id))).then(() => {
      busy = false;
      chips(
        [
          ["__yes", t().yes],
          ["__other", t().noOther],
        ],
        (pick) => {
          if (pick === "__other") {
            S.step = "start";
            S.pending = null;
            save();
            return offerTypes(t().typesPrompt);
          }
          startWithType(id, null);
        }
      );
    });
  }

  function offerTypes(msg) {
    clearChips();
    busy = true;
    return say(msg).then(() => {
      busy = false;
      chips(t().types, (id) => pickType(id));
    });
  }

  function reshowChips() {
    if (S.step === "q") {
      const qs = t().questions[S.type] || [];
      const cur = qs[S.answers.length];
      if (cur) return chips(cur.chips, (id, label) => answer(label));
    }
    if (S.step === "start" || S.step === "confirm") return chips(t().types, (id) => pickType(id));
  }

  /* ===== 9ج. مسار الذكاء (اختياري): لو الـWorker متظبط، الكلام غير المفهوم بيروحله ===== */
  function llmEnabled() {
    return !!(CFG.llm && CFG.llm.url);
  }

  function stateBrief() {
    const parts = [];
    if (S.type) parts.push("نوع الشغل: " + typeLabel(S.type));
    if (S.answers && S.answers.length) parts.push("إجابات العميل: " + S.answers.map(function (a) { return a.a; }).join(" · "));
    if (S.facts && S.facts.product) parts.push("المنتج: " + S.facts.product);
    if (S.facts && S.facts.budget) parts.push("الميزانية: " + S.facts.budget);
    return parts.join(" | ");
  }

  function remember(role, content) {
    S.history = (S.history || []).concat([{ role: role, content: String(content).slice(0, 500) }]).slice(-12);
    save();
  }

  function askLLM(text) {
    if (!llmEnabled()) return Promise.resolve(null);
    const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = setTimeout(function () { if (ctl) ctl.abort(); }, CFG.llm.timeout || 6000);
    const messages = (S.history || []).slice(-8).concat([{ role: "user", content: text }]);
    return fetch(CFG.llm.url, {
      method: "POST",
      headers: Object.assign(
        { "Content-Type": "application/json" },
        CFG.llm.headers || {},
        CFG.llm.useLeadsKey && CFG.leads.key
          ? { apikey: CFG.leads.key, Authorization: "Bearer " + CFG.leads.key }
          : {}
      ),
      body: JSON.stringify({ messages: messages, state: stateBrief() }),
      signal: ctl ? ctl.signal : undefined,
    })
      .then(function (r) {
        clearTimeout(timer);
        if (!r.ok) return null;
        return r.json();
      })
      .then(function (d) {
        return d && d.reply ? d : null;
      })
      .catch(function () {
        clearTimeout(timer);
        return null;
      });
  }

  function llmFallback(text, st) {
    if (!llmEnabled()) return st === "start" ? offerTypes(t().noUnderstand) : say(t().help);
    clearChips();
    busy = true;
    return askLLM(text).then(function (res) {
      busy = false;
      if (!res) return st === "start" ? offerTypes(t().noUnderstand) : say(t().help);
      remember("assistant", res.reply);
      return say(escapeHtml(res.reply)).then(function () {
        if (res.type && S.type !== res.type) {
          S.type = res.type;
          S.answers = [];
          S.step = "q";
          save();
        }
        if (res.ready) {
          S.step = "name";
          save();
          return say(t().askName);
        }
        if (res.type) return runStep();
        if (st === "q") return reshowChips();
        return chips(t().types, function (id) { pickType(id); });
      });
    });
  }

  function onUserText(text) {
    bubble(escapeHtml(text), "user");
    remember("user", text);
    const hit = detectType(text);
    const intents = detectAll(text);
    S.facts = extractFacts(text, S.facts || {});
    save();

    if (S.step === "done") {
      return say(lang === "ar" ? "تمام، أحمد هيوصله طلبك. لو عندك حاجة تانية اسألني." : "Got it. Ahmed has your request. Ask me anything else.");
    }

    // جملة طويلة وحرة ومن غير نوع واضح؟ سيبها للمساعد الذكي (لو متظبط)
    const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
    const crispType = hit && hit.id !== "unsure" && !hit.weak;
    if (llmEnabled() && !crispType && !intents.size && wordCount >= 5) {
      return llmFallback(text, S.step === "q" ? "q" : "start");
    }

    if (hit && hit.id === "unsure") return offerTypes(t().unsureLine);

    if (hit && hit.id !== "unsure") {
      const switching = S.type && S.type !== hit.id;
      if (!S.type || switching || S.step === "confirm") {
        return startWithType(hit.id, intents, hit.weak && S.step !== "q");
      }
    }

    if (intents.size) return replyIntents(intents);

    const st = S.step;
    if (st === "q") {
      const qs = t().questions[S.type] || [];
      S.answers.push({ k: (qs[S.answers.length] || {}).key || "", a: text.slice(0, 80) });
      save();
      if (S.answers.length >= qs.length) {
        S.step = "show";
        save();
        return runStep();
      }
      return stepQuestion();
    }
    if (st === "start" || st === "q") return llmFallback(text, st);
    if (st === "review") return say(t().reviewHint);
    if (st === "confirm") return confirmType(S.pending || "landing");
    return say(t().help);
  }

  function detect(text) {
    const set = detectAll(text);
    return set.size ? Array.from(set)[0] : null;
  }

  function replyIntents(set) {
    const lines = [];
    if (set.has("price")) lines.push.apply(lines, priceAnswers());
    if (set.has("time")) lines.push(daysAnswer());
    if (set.has("pay")) lines.push(t().payLine);
    if (set.has("rev")) lines.push(t().revLine);
    if (set.has("lang")) lines.push(t().langLine);
    if (set.has("support")) lines.push(t().supportLine);
    const rest = ["works", "wa", "who", "thanks", "hi"].filter((k) => set.has(k));
    if (lines.length) {
      return say(lines).then(() => {
        if (rest.length) return replyIntent(rest[0]);
        if (set.has("price") && !S.type) return offerTypes(t().typesPrompt);
        reshowChips();
      });
    }
    return replyIntent(rest[0] || "hi");
  }

  function replyIntent(kind) {
    const ar = lang === "ar";
    if (kind === "works") {
      return say(ar ? "دي أعمال حقيقية تقدر تفتحها وتجربها:" : "These are real projects you can open and try:").then(() => {
        (WORKS[S.type] || WORKS.other).slice(0, 2).forEach(card);
      });
    }
    if (kind === "wa") {
      const a = el("a", "pa-chip", ar ? "افتح واتساب" : "Open WhatsApp");
      a.href = waLink();
      a.target = "_blank";
      a.rel = "noopener";
      a.style.textDecoration = "none";
      chipsWrap.innerHTML = "";
      chipsWrap.appendChild(a);
      chipsWrap.hidden = false;
      msgs.appendChild(chipsWrap);
      return say(ar ? "ده رقم أحمد على واتساب: +20 114 772 9020" : "Ahmed's WhatsApp: +20 114 772 9020");
    }
    if (kind === "who") {
      return say(
        ar
          ? "أحمد حسن، مطوّر واجهات أمامية من الجيزة. بيبني صفحات لاندنج ومتاجر وأنظمة إدارة بالعربي والإنجليزي، وبيشتغل مع عملاء على مستقل وخمسات ونفذلي كمان."
          : "Ahmed Hassan, a front-end developer from Giza. He builds landing pages, stores and management systems in Arabic and English, and also works with clients on Mostaql, Khamsat and Nafezly."
      );
    }
    if (kind === "thanks") {
      return say(ar ? "العفو. لو عايز نكمّل، اختار نوع الشغل من تحت." : "Anytime. Pick the type of work below if you want to continue.").then(() => reshowChips());
    }
    if (kind === "hi") {
      return say(ar ? "أهلاً بيك، عايز نبني إيه؟" : "Hey, what would you like to build?").then(() => reshowChips());
    }
    return say(ar ? "تحب نبدأ؟ اختار من اللي تحت." : "Shall we start? Pick one below.");
  }

  /* ===== 10. إرسال الطلب ===== */
  function leadText() {
    const ar = lang === "ar";
    const rows = [
      (ar ? "الاسم: " : "Name: ") + S.name,
      (ar ? "الرقم: " : "Number: ") + S.phone,
      (ar ? "المطلوب: " : "Wanted: ") + typeLabel(S.type),
      (ar ? "التفاصيل: " : "Details: ") + S.answers.map((a) => a.a).join(" · "),
      S.details ? (ar ? "ملاحظات: " : "Notes: ") + S.details : "",
    ].filter(Boolean);
    return rows.join("\n");
  }

  function waLink() {
    const txt = (lang === "ar" ? "طلب من الموقع\n" : "Request from the website\n") + leadText();
    return "https://wa.me/" + CFG.wa + "?text=" + encodeURIComponent(txt);
  }

  async function submit() {
    if (busy || S.submitted) return;
    busy = true;
    clearChips();
    const ty = typing();
    const payload = {
      name: S.name,
      phone: S.phone,
      want: S.type,
      answers: S.answers.map((a) => a.k + ": " + a.a).join(" | "),
      details: S.details,
      lang: lang,
      page: location.pathname,
      source: "portfolio-chat",
      user_agent: (navigator.userAgent || "").slice(0, 180),
    };
    let ok = false;
    if (CFG.leads.url && CFG.leads.key && CFG.leads.table) {
      try {
        const res = await fetch(CFG.leads.url + "/rest/v1/" + CFG.leads.table, {
          method: "POST",
          headers: {
            apikey: CFG.leads.key,
            Authorization: "Bearer " + CFG.leads.key,
            "Content-Type": "application/json",
            Prefer: "return=minimal",
          },
          body: JSON.stringify(payload),
        });
        ok = res.ok;
      } catch (e) {
        ok = false;
      }
    }
    ty.remove();
    if (ok) {
      S.submitted = true;
      S.step = "done";
      save();
      busy = false;
      return stepDone();
    }
    // احتياطي: نخزّن الطلب عند العميل ونقول له يبعته واتساب (بصراحة، من غير ما نقول "تم")
    try {
      const q = JSON.parse(localStorage.getItem("pa_pending") || "[]");
      q.push({ at: new Date().toISOString(), ...payload });
      localStorage.setItem("pa_pending", JSON.stringify(q.slice(-20)));
    } catch (e) {}
    busy = false;
    await say(t().fail, 300);
    const a = el("a", "pa-chip", t().waBtn);
    a.href = waLink();
    a.target = "_blank";
    a.rel = "noopener";
    a.style.textDecoration = "none";
    const c = el("button", "pa-chip", t().copyBtn);
    c.type = "button";
    c.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(leadText());
        c.textContent = t().copied;
      } catch (e) {
        c.textContent = leadText();
      }
    });
    chipsWrap.innerHTML = "";
    chipsWrap.append(a, c);
    chipsWrap.hidden = false;
    msgs.appendChild(chipsWrap);
    scrollDown();
  }

  /* ===== 11. الفتح والقفل ===== */
  function openPanel(pref) {
    if (!panel.hidden) return;
    panel.hidden = false;
    panel.classList.add("pa-in");
    document.body.classList.add("pa-open");
    if (pref && pref.type && pref.type !== "other") {
      S.type = pref.type;
      S.answers = [];
      S.greeted = true;
      S.step = (t().questions[pref.type] || []).length ? "q" : "show";
      save();
      msgs.innerHTML = "";
      const hello = lang === "ar" ? "أهلاً، تمام، خليت اختيارك: " : "Hi, noted, you picked: ";
      bubble(escapeHtml(hello) + "<b>" + typeLabel(pref.type) + "</b>");
      runStep();
    } else if (pref && pref.type === "other") {
      S = fresh();
      S.greeted = true;
      S.step = "start";
      save();
      msgs.innerHTML = "";
      const hello =
        lang === "ar"
          ? "أهلاً، شفت شغل أحمد وحبيت حاجة شبهه. قولي عايز تبني إيه وأنا أوصلك للسعر."
          : "Hi, you liked one of Ahmed's projects. Tell me what you want to build and I'll get you to a price.";
      say(hello).then(() => {
        chips(t().types, (id) => pickType(id));
      });
    } else if (!msgs.childElementCount) {
      if (S.step && S.step !== "start") {
        // استكمال محادثة قديمة في نفس الجلسة
        bubble(lang === "ar" ? "رجعنا نكمل." : "Welcome back.");
        runStep();
      } else {
        runStep();
      }
    }
    setTimeout(() => {
      if (!busy) input.focus();
    }, 60);
  }

  function toggle(force) {
    const show = force == null ? panel.hidden : force;
    if (show) openPanel();
    else {
      panel.hidden = true;
      document.body.classList.remove("pa-open");
      launch.focus();
    }
  }

  /* ===== 12. التشغيل ===== */
  function init() {
    if (!document.body) return;
    build();
    const params = new URLSearchParams(location.search);
    if (params.get("chat") === "1" || location.hash === "#chat") openPanel();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.PortfolioAssistant = {
    open: function (pref) {
      openPanel(pref || {});
    },
    close: function () {
      if (panel) toggle(false);
    },
  };
})();
