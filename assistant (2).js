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
      errName: "اكتب اسمك بالحروف الأول",
      errPhone: "الرقم شكله مش مظبوط. اكتبه بالأرقام زي 01012345678.",
      back: "رجوع",
    },
    en: {
      title: "Ahmed's assistant",
      status: "Online · replies within 24 hours",
      ph: "Type here…",
      note: "Your details go to Ahmed only. Nobody else sees them.",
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
    return { step: "start", type: null, answers: [], name: "", phone: "", details: "", submitted: false, greeted: false };
  }
  function save() {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(S));
    } catch (e) {}
  }

  /* ===== 6. عناصر الواجهة ===== */
  let panel, msgs, form, input, launch, chipsWrap;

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
    const st = el("span", null, t().status);
    who.append(nm, st);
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

    const note = el("p", "pa-note", t().note);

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

  function bubble(text, who) {
    const m = el("p", "pa-msg " + (who || "bot"));
    m.innerHTML = text;
    msgs.appendChild(m);
    scrollDown();
    return m;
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
          setTimeout(() => {
            ty.remove();
            (Array.isArray(lines) ? lines : [lines]).forEach((ln) => bubble(ln));
            resolve();
          }, delay == null ? 520 : delay);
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
    const i = S.answers.length;
    if (i >= qs.length) {
      S.step = "show";
      save();
      return runStep();
    }
    const q = qs[i];
    busy = true;
    say(q.q).then(() => {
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

  /* ===== 9. استقبال كلام المستخدم ===== */
  function onUserText(text) {
    bubble(escapeHtml(text), "user");
    const intent = detect(text);
    if (intent && S.step !== "done") {
      replyIntent(intent);
      return;
    }
    const st = S.step;
    if (st === "name") {
      if (text.replace(/[^\p{L}\s]/gu, "").trim().length < 2) return say(t().errName);
      S.name = text.slice(0, 60);
      S.step = "phone";
      save();
      return say(t().askPhone).then(() => {
        stepPhone();
        input.focus();
      });
    }
    if (st === "phone") {
      const digits = text.replace(/[^\d+]/g, "");
      if (digits.replace(/\D/g, "").length < 9) return say(t().errPhone);
      S.phone = text.slice(0, 24);
      S.step = "details";
      save();
      return say(t().askDetails).then(() => {
        stepDetails();
        input.focus();
      });
    }
    if (st === "details") {
      S.details = text.slice(0, 500);
      S.step = "review";
      save();
      return runStep();
    }
    if (st === "done") {
      return say(lang === "ar" ? "تمام، أحمد هيوصله طلبك. لو عندك حاجة تانية اسألني." : "Got it. Ahmed has your request. Ask me anything else.");
    }
    // أي خطوة تانية: نرجّعه للسؤال
    say(t().help).then(() => runStep());
  }

  function detect(text) {
    const s = text.toLowerCase();
    const has = (...w) => w.some((x) => s.includes(x));
    if (has("بكام", "السعر", "سعر", "كام", "price", "cost", "how much")) return "price";
    if (has("مدة", "امتى", "متى", "تسليم", "وقت", "how long", "delivery", "time")) return "time";
    if (has("دفع", "مقدم", "فودافون", "انستاباي", "إنستاباي", "تحويل", "pay", "deposit", "instapay")) return "pay";
    if (has("تعديل", "تعديلات", "تغيير", "revision", "changes")) return "rev";
    if (has("انجليزي", "إنجليزي", "لغتين", "english", "bilingual")) return "lang";
    if (has("صيانة", "دعم", "متابعة", "support", "maintenance")) return "support";
    if (has("أعمال", "اعمال", "شغل", "بورتفوليو", "work", "portfolio", "examples")) return "works";
    if (has("واتساب", "whatsapp", "رقم", "تكلم", "اتكلم", "call")) return "wa";
    if (has("مين احمد", "مين أحمد", "who is", "about ahmed")) return "who";
    if (has("شكرا", "شكرًا", "تمام", "اوك", "أوك", "thanks", "ok", "okay")) return "thanks";
    if (has("السلام", "اهلا", "أهلا", "هاي", "hello", "hi ")) return "hi";
    return null;
  }

  function replyIntent(kind) {
    const ar = lang === "ar";
    if (kind === "price") {
      if (!S.type) {
        return say(ar ? "السعر بيعتمد على نوع الشغل. تبدأ من 2,500 ج لصفحة اللاندنج، 6,500 ج للمتجر، و15,000 ج للنظام. عايز نبني إيه؟" : "It depends on the type. From EGP 2,500 for a landing page, 6,500 for a store, 15,000 for a system. What do you want to build?").then(() => runStep());
      }
      return say(priceLine() + (PRICE[S.type] && PRICE[S.type].custom ? "" : "\n" + t().priceNote)).then(() => {
        if (chipsWrap.hidden) runStep();
      });
    }
    if (kind === "time") {
      const p = PRICE[S.type] || PRICE.landing;
      return say(t().daysLabel(p.days[lang]) + (ar ? " من أول الموافقة على العرض." : " from approving the quote."));
    }
    if (kind === "pay") {
      return say(
        ar
          ? "الدفع 50% مقدم والباقي عند التسليم، بإنستاباي أو فودافون كاش أو تحويل بنكي. وبره مصر باي بال أو بايونير بعد ما نتفق."
          : "50% up front and the rest on delivery, by InstaPay, Vodafone Cash or bank transfer. Outside Egypt: PayPal or Payoneer, agreed first."
      );
    }
    if (kind === "rev") {
      return say(ar ? "فيه جولتين تعديل مجانيين على الشغل المتفق عليه، وأي تعديلات بعد كده بالاتفاق." : "Two free revision rounds on the agreed work; anything after that is agreed separately.");
    }
    if (kind === "lang") {
      return say(ar ? "أيوه، كل حاجة بتتعمل عربي وإنجليزي من الأول (مش ترجمة ملزوقة)، والاتجاه بيتظبط RTL." : "Yes, everything is built Arabic and English from the start (not a translation layer), with proper RTL.");
    }
    if (kind === "support") {
      return say(ar ? "الصيانة 150 ج/ساعة (أقل من ساعة بيتحسب ساعة)، أو ضمن باقة شهرية من 500 ج/شهر. التعديلين الأولين بعد التسليم مجانيين." : "Support is EGP 150/hour (1-hour minimum), or inside a monthly plan from EGP 500. The first two revisions after handover are free.");
    }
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
      return say(ar ? "العفو. لو عايز نكمّل، اختار نوع الشغل من تحت." : "Anytime. Pick the type of work below if you want to continue.").then(() => {
        if (chipsWrap.hidden) runStep();
      });
    }
    if (kind === "hi") {
      return say(ar ? "أهلاً بيك، عايز نبني إيه؟" : "Hey, what would you like to build?").then(() => {
        if (chipsWrap.hidden) runStep();
      });
    }
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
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
