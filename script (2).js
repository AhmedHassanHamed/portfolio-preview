/* =====================================================
   script.js: المنطق الأساسي للصفحة
   فيه: الترجمات (عربي/إنجليزي) + بيانات المشاريع + اللغة + الثيم + القائمة
   الأسعار والخدمات والنموذج في pricing.js
   ===================================================== */
"use strict";

const NULLEL = new Proxy(function () {}, {
  get: (t, k) => (k === Symbol.toPrimitive ? () => "" : NULLEL),
  set: () => true,
  apply: () => NULLEL,
});
const $ = (s) => document.querySelector(s) || NULLEL;
const root = document.documentElement;
const EMAIL = "ahmed.hassan.dev77@gmail.com";
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const get = (k, d) => {
  try {
    return localStorage.getItem(k) || d;
  } catch (e) {
    return d;
  }
};
const set = (k, v) => {
  try {
    localStorage.setItem(k, v);
  } catch (e) {}
};

/* ===== 1. الترجمات: كل مفتاح له نص إنجليزي (en) وعربي (ar) =====
   الربط: أي عنصر في index.html عليه data-i18n="المفتاح" بياخد النص من هنا.
   نصوص الأسعار والنبذة والنموذج الإضافية في pricing.js */
const T = {
  en: {
    title: "Ahmed Hassan | Front-End Developer",
    skip: "Skip to content",
    brand: "Ahmed Hassan",
    nav1: "Services",
    nav2: "Work",
    nav3: "About",
    nav4: "Contact",
    navHome: "Home",
    expT: "Explore",
    xWork: "Real projects with live demos you can open and try.",
    xSvc: "Services from a starting price, monthly plans, and clear payment methods.",
    xAbout: "Who I am, how I work, and why you can trust me.",
    xMore: "View",
    shKicker: "A project I built",
    shTitle: "Shabaka: a complete platform for delivering programming work",
    shLead:
      "Not a landing page. A working platform with project requests, quotes, client and freelancer dashboards, online payment and a written refund policy. Built from scratch, and it runs in Arabic and English.",
    shF1T: "Structured payment on both sides",
    shF1D:
      "The client pays before work starts, the amount is held until they accept the delivery, then it goes to the freelancer minus the 10% commission charged to the freelancer only.",
    shF2T: "Full dashboards",
    shF2D:
      "A client dashboard to follow their requests, a freelancer profile and portfolio, and an admin panel for the team.",
    shF3T: "Request and quote in the same shape",
    shF3D:
      "The client describes the project, budget and deadline in clear steps, and the freelancer answers in the same structure, so nothing gets lost in chat.",
    shF4T: "Arabic and English from the ground up",
    shF4D:
      "The whole interface switches between Arabic and English in one tap, and it is built RTL from the start rather than an English layout with translated text on top.",
    shTechLabel: "Built with",
    shCta: "See the platform live",
    shS1: "steps to request a project",
    shS2: "commission, freelancer side only",
    shS3: "dashboards: client, freelancer, admin",
    shS4: "full interface in two languages",
    switch: "العربية",
    themeLight: "Switch to light theme",
    themeDark: "Switch to dark theme",
    badge: "Available for freelance work",
    h1: "A small studio that builds websites, stores, and systems that run your business.",
    sub: "Landing pages, WhatsApp-order stores, and management systems for nurseries, clinics, and shops. Arabic and English, mobile first, and a clear price before we start.",
    cta1: "See my work",
    f1: "Complete projects",
    f2: "Languages in every project",
    sTitle: "What I can build for you",
    sLead: "Clear, fast, and easy to use on any screen.",
    wTitle: "Selected work",
    wLead: "Complete projects, each one with a live demo you can open and try. Mockups are labelled as mockups.",
    hWorkT: "Selected work",
    hWorkLead: "A platform, a study planner, a nursery system and real storefronts. Open any of them and try it yourself.",
    hWorkAll: "See all work",
    live: "Live demo",
    probL: "The problem",
    solL: "The solution",
    buy: "Buy on Khamsat",
    aTitle: "About me",
    aTools: "Tools I use",
    cTitle: "Let's work together",
    cText:
      "Have a project in mind? Send me a message and I'll reply within 24 hours.",
    email: "Email",
    khamsat: "Khamsat",
    mostaql: "Mostaql",
    nafezly: "Nafezly",
    copy: "Copy email address",
    copied: "Email copied.",
    copyFail: "Could not copy. The address is ",
    /* ===== الوكالة: الخدمات والباقات والدفع ===== */
    svT: "Services",
    svLead:
      "Each service below is written in order: the problem it solves, the fix, then the price.",
    orderSvc: "Ask about this",
    svNote:
      "These prices are a starting point. The final price is set once I know your details, and it is written in a quote before any payment.",
    s1T: "Landing page",
    s1D: "One page that explains your offer and gets the customer to message you in seconds.",
    s2T: "WhatsApp-order store",
    s2D: "Show your products, the customer picks and orders, and the order reaches you on WhatsApp with the details.",
    s3T: "Management system",
    s3D: "Nurseries, clinics, and shops: records, accounts, reports, and a dashboard for you and your team.",
    s4T: "Maintenance and support",
    s4D: "Site down or looking tired? I fix it, keep an eye on it, and stop problems before they happen.",
    plansT: "Monthly plans",
    plansLead:
      "Once your site is live, a plan keeps it running and up to date without you chasing someone every time. Each plan shows what is included and what is quoted separately.",
    pricesT: "Prices",
    pricesLead:
      "The numbers below are starting points. The final price comes in a written quote before any payment, and the first two revision rounds are free.",
    prLanding: "Landing page from",
    prStore: "Online store from",
    prSystem: "Management system from",
    prSupport: "Fixes and support",
    prCta: "See plans and details",
    prAsk: "Not sure what you need? Ask the assistant",
    prV1: "2,500 EGP",
    prV2: "6,500 EGP",
    prV3: "15,000 EGP",
    prV4: "150 EGP/hr",
    perMo: "/month",
    incL: "What's included",
    extL: "Quoted separately",
    p1T: "Basic",
    p1D: "Your site stays up, and I'm there if something breaks.",
    p1i1: "Fixing bugs",
    p1i2: "Small edits up to one hour a month",
    p1i3: "Hosting and uptime checks",
    p1i4: "A weekly backup",
    p1e1: "Any new feature or page",
    p1e2: "Edits beyond the hour (from 150 EGP/hour)",
    p2T: "Growth",
    p2D: "Your site grows with you, and I improve it every month.",
    p2i1: "Everything in Basic",
    p2i2: "Edits up to 3 hours a month",
    p2i3: "A daily backup",
    p2i4: "Speed work and a short monthly report",
    p2e1: "New features and pages",
    p2e2: "Any ad campaign or content",
    p3T: "Partner",
    p3D: "I work with you like your own tech team, with priority replies.",
    p3i1: "Everything in Growth",
    p3i2: "Edits up to 6 hours a month",
    p3i3: "One small new page each month",
    p3i4: "Priority replies and a monthly call",
    p3e1: "Large features and full design work",
    p3e2: "Managing ads and campaigns",
    plansNote:
      "A plan starts after delivery and can be stopped any time with a month's notice. Pay monthly, or yearly and get two months free.",
    payIP: "InstaPay",
    payVC: "Vodafone Cash",
    payVCd: "I send you the number on WhatsApp when it's time to pay.",
    payBK: "Bank transfer",
    payBKd: "I send you the account details on WhatsApp when it's time to pay.",
    payAskBtn: "Ask for the details",
    payPP: "PayPal / Payoneer",
    payPPd:
      "If you're outside Egypt: message me first, and we agree the method before any transfer.",
    payPPnote:
      "If you're outside Egypt: message me first, and we agree the method before any transfer.",
    payPPBtn: "Message me on WhatsApp",
    payList:
      "InstaPay, Vodafone Cash, or a bank transfer. PayPal and Payoneer for clients outside Egypt, once we agree.",
    payDetails: "See the payment methods",
    howT: "How we work",
    hw1: "You tell me about your business on a short call or on WhatsApp.",
    hw2: "You get a written quote with the price, the timeline, and exactly what's included.",
    hw3: "You pay 50% up front, and the work starts.",
    hw4: "You review the work, ask for your changes, and pay the rest once you accept.",
    chatT: "Let's prepare your message",
    chatLead: "Three quick steps, and you end up with a ready WhatsApp message with your choices.",
    trustNote:
      "Prefer to order through a platform? I have profiles on Khamsat, Mostaql, and Nafezly, and payment goes through the platform.",
    xPlans: "Monthly plans that keep your site running and up to date after delivery.",
    prb: "The problem",
    sol: "The fix",
    val: "What you gain",
    s1P: "Every new customer asks the same three questions: what do you do, how much, and how do I order?",
    s1D: "One page with the offer, the price, and a WhatsApp button, in Arabic and English, built for phones first.",
    s1V: "If each new customer takes 10 minutes of the same questions and you get 10 a week, the page gives you back about an hour and a half every week.",
    s1M: "Delivered in 3 to 5 days",
    s2P: "Orders get lost in WhatsApp, and you can't tell who ordered what, or for how much.",
    s2D: "A store that shows the products with photos and prices; the customer picks and orders, and one complete message reaches you.",
    s2V: "Instead of five messages per order, one message with everything in it. Fewer orders lost, and less time spent checking back.",
    s2M: "Products with photos and prices, plus search and filters for a big catalogue",
    s3P: "The month's payments get lost in paper, closing the books takes two hours, and nobody knows who paid and who didn't.",
    s3D: "One system that records subscriptions, payments, and absences, prints a ready report, and shows each staff member only their part.",
    s3V: "The two-hour paper close becomes a one-minute report, and the money that used to slip through gets collected.",
    s3M: "Nurseries, clinics, and shops",
    s4P: "The site is down or the images are broken, there's nobody to call, and every day down is orders lost.",
    s4D: "I fix the fault, take a backup before touching anything, and keep watching the site afterwards.",
    s4V: "One day down is orders lost without you noticing. Watching it means the fault gets fixed before it stops your business.",
    s4M: "From 150 EGP an hour, or inside a monthly plan",
    p1P: "Something breaks at the worst time and there's nobody to fix it?",
    p2P: "Your site has sat unchanged for a year and isn't growing with the business?",
    p3P: "You need someone who thinks with you, not only someone who executes?",
    freeFirst: "The first month of any plan is free after setup. Setup is paid as normal.",
    foot: "Ahmed Hassan. All rights reserved.",
  },
  ar: {
    title: "أحمد حسن | مطوّر واجهات أمامية",
    skip: "تخطي إلى المحتوى",
    brand: "أحمد حسن",
    nav1: "الخدمات",
    nav2: "الأعمال",
    nav3: "نبذة",
    nav4: "تواصل",
    navHome: "الرئيسية",
    expT: "استكشف الموقع",
    xWork: "مشاريع حقيقية بنسخ تجريبية تقدر تفتحها وتجربها.",
    xSvc: "خدمات بأسعار تبدأ من، وباقات شهرية، وطرق دفع واضحة.",
    xAbout: "مين أنا، وبشتغل إزاي، وليه تثق فيّ.",
    xMore: "عرض",
    shKicker: "مشروع من بنات أفكاري",
    shTitle: "شبكة: منصة كاملة لتنفيذ مشاريع البرمجة",
    shLead:
      "مش صفحة تعريفية. منصة شغّالة فيها طلب المشروع، وعرض السعر، ولوحة تحكم للعميل والمنفذ، ودفع إلكتروني، وسياسة استرداد مكتوبة. بنيتها من الصفر، وبتشتغل عربي وإنجليزي.",
    shF1T: "دفع منظم من الطرفين",
    shF1D:
      "العميل بيدفع قبل بدء التنفيذ، والمبلغ بيفضل محفوظ لحد ما يقبل التسليم، وبعدها بيتحوّل للمنفذ ناقص عمولة ١٠٪ على المنفذ بس.",
    shF2T: "لوحات تحكم كاملة",
    shF2D:
      "لوحة للعميل يتابع فيها طلباته، ولوحة للمنفذ فيها ملفه وأعماله، ولوحة إدارة للفريق.",
    shF3T: "طلب وعرض بنفس الشكل",
    shF3D:
      "العميل بيوصف المشروع وميزانيته وميعاده في خطوات واضحة، والمنفذ بيقدّم عرضه بنفس الترتيب، فمفيش تفاصيل بتضيع في الشات.",
    shF4T: "عربي وإنجليزي من الأساس",
    shF4D:
      "الواجهة كلها بتتبدّل بين العربي والإنجليزي بضغطة، ومبنية RTL من الأول مش ترجمة ملزوقة على تصميم إنجليزي.",
    shTechLabel: "اتبنت بـ",
    shCta: "شوف المنصة لايف",
    shS1: "خطوات لطلب المشروع",
    shS2: "عمولة على المنفذ بس",
    shS3: "لوحات: عميل ومنفذ وإدارة",
    shS4: "واجهة كاملة بلغتين",
    switch: "English",
    themeLight: "التبديل إلى الوضع النهاري",
    themeDark: "التبديل إلى الوضع الليلي",
    badge: "متاح لمشاريع العمل الحر",
    h1: "استوديو صغير بيبني مواقع ومتاجر وأنظمة بتشغّل شغلك.",
    sub: "صفحات لاندنج، متاجر طلبات واتساب، وأنظمة إدارة للحضانات والعيادات والمحلات. عربي وإنجليزي، والموبايل الأول، وسعر واضح قبل ما نبدأ.",
    cta1: "شاهد أعمالي",
    f1: "مشاريع كاملة",
    f2: "لغتان في كل مشروع",
    sTitle: "ماذا أستطيع أن أبني لك",
    sLead: "مواقع واضحة وسريعة وسهلة الاستخدام على أي شاشة.",
    wTitle: "أعمال مختارة",
    wLead: "مشاريع كاملة، كل واحدة بنسخة تجريبية تقدر تفتحها وتجربها. والنماذج مكتوب عليها إنها نماذج.",
    hWorkT: "أعمال مختارة",
    hWorkLead: "منصة، ومنصة تخطيط مذاكرة، ونظام إدارة حضانة، ومتاجر شغّالة. افتح أي واحدة وجرّبها بنفسك.",
    hWorkAll: "شوف كل الأعمال",
    live: "النسخة التجريبية",
    probL: "المشكلة",
    solL: "الحل",
    buy: "اشترِ من خمسات",
    aTitle: "نبذة عني",
    aTools: "الأدوات التي أستخدمها",
    cTitle: "لنعمل معاً",
    cText: "لديك مشروع في ذهنك؟ راسلني وسأرد عليك خلال 24 ساعة.",
    email: "البريد",
    khamsat: "خمسات",
    mostaql: "مستقل",
    nafezly: "نفذلي",
    copy: "نسخ البريد الإلكتروني",
    copied: "تم نسخ البريد.",
    copyFail: "تعذّر النسخ. العنوان هو ",
    /* ===== الوكالة: الخدمات والباقات والدفع ===== */
    svT: "الخدمات",
    svLead:
      "كل خدمة تحت مكتوبة بالترتيب: المشكلة اللي بتحلها، الحل، وبعدها السعر.",
    orderSvc: "اطلب الخدمة",
    svNote:
      "الأسعار دي نقطة بداية. السعر النهائي بيتحدد بعد ما نعرف تفاصيل شغلك، وبيتكتب في عرض قبل أي دفع.",
    s1T: "صفحة لاندنج",
    s1D: "صفحة واحدة بتشرح عرضك وتخلي العميل يكلمك في ثانية.",
    s2T: "متجر طلبات واتساب",
    s2D: "بتعرض منتجاتك، العميل يختار ويطلب، والطلب يوصلك على واتساب جاهز بالتفاصيل.",
    s3T: "سيستم إدارة",
    s3D: "حضانات وعيادات ومحلات: تسجيل، حسابات، تقارير، ولوحة تحكم ليك وللفريق.",
    s4T: "صيانة ودعم",
    s4D: "موقعك واقف أو شكله تعبان؟ بنصلحه، ونتابعه، ونمنع الأعطال قبل ما تحصل.",
    plansT: "باقات الاشتراك الشهري",
    plansLead:
      "بعد ما موقعك يطلع، الباقة بتخليه شغال ومحدّث من غير ما تدور على حد كل مرة. كل باقة مكتوب فيها إيه الداخل، وإيه اللي بفلوس لوحده.",
    pricesT: "الأسعار",
    pricesLead:
      "الأرقام اللي تحت نقطة بداية. السعر النهائي بيتكتب في عرض قبل أي دفع، والتعديلين الأولين مجانيين.",
    prLanding: "صفحة لاندنج من",
    prStore: "متجر أونلاين من",
    prSystem: "نظام إدارة من",
    prSupport: "صيانة وتعديل",
    prCta: "شوف الباقات والتفاصيل",
    prAsk: "مش عارف تختار؟ اسأل المساعد",
    prV1: "2,500 ج",
    prV2: "6,500 ج",
    prV3: "15,000 ج",
    prV4: "150 ج/ساعة",
    perMo: "/شهر",
    incL: "الداخل في الباقة",
    extL: "بفلوس لوحده",
    p1T: "الأساسية",
    p1D: "موقعك شغال وثابت، وإحنا موجودين لو حصل عطل.",
    p1i1: "إصلاح الأعطال",
    p1i2: "تعديلات صغيرة لحد ساعة في الشهر",
    p1i3: "الاستضافة والمتابعة إن الموقع شغال",
    p1i4: "نسخة احتياطية كل أسبوع",
    p1e1: "أي ميزة أو صفحة جديدة",
    p1e2: "تعديلات فوق الساعة (تبدأ من 150 ج/ساعة)",
    p2T: "النمو",
    p2D: "الموقع بيكبر معاك، وبنحسّنه كل شهر.",
    p2i1: "كل اللي في الأساسية",
    p2i2: "تعديلات لحد 3 ساعات في الشهر",
    p2i3: "نسخة احتياطية كل يوم",
    p2i4: "تحسين سرعة وتقرير شهري بسيط",
    p2e1: "الميزات والصفحات الجديدة",
    p2e2: "أي حملة إعلانية أو محتوى",
    p3T: "الشريك",
    p3D: "بنشتغل معاك كأننا فريقك التقني، وبأولوية في الرد.",
    p3i1: "كل اللي في النمو",
    p3i2: "تعديلات لحد 6 ساعات في الشهر",
    p3i3: "صفحة صغيرة جديدة كل شهر",
    p3i4: "أولوية في الرد ومكالمة شهرية",
    p3e1: "الميزات الكبيرة والتصميم الكامل",
    p3e2: "إدارة الإعلانات والحملات",
    plansNote:
      "الاشتراك بيبدأ بعد التسليم، وبيتوقف في أي وقت بإشعار قبل شهر. الدفع شهري، ولو دفعت سنوي بتاخد شهرين هدية.",
    payIP: "إنستاباي",
    payVC: "فودافون كاش",
    payVCd: "بنبعتلك الرقم على واتساب وقت الدفع.",
    payBK: "تحويل بنكي",
    payBKd: "بنبعتلك بيانات الحساب على واتساب وقت الدفع.",
    payAskBtn: "اطلب التفاصيل",
    payPP: "باي بال / بايونير",
    payPPd: "لو انت بره مصر: كلّمني الأول، ونتفق على الطريقة قبل أي تحويل.",
    payPPnote: "لو انت بره مصر: كلّمني الأول، ونتفق على الطريقة قبل أي تحويل.",
    payPPBtn: "كلمني على واتساب",
    payList:
      "إنستاباي، فودافون كاش، أو تحويل بنكي. وباي بال وبايونير للعملاء بره مصر بعد ما نتفق.",
    payDetails: "شوف طرق الدفع والتفاصيل",
    howT: "بنشتغل إزاي",
    hw1: "بتحكيلي عن شغلك في مكالمة قصيرة أو على واتساب.",
    hw2: "بتبعتلك عرض مكتوب فيه السعر والمدة واللي داخل بالظبط.",
    hw3: "بتدفع 50% مقدم، وبعدها الشغل بيبدأ.",
    hw4: "بتشوف الشغل، وبتطلب تعديلاتك، وبعد القبول بتدفع الباقي.",
    chatT: "خلينا نجهّز رسالتك",
    chatLead: "تلات خطوات قصيرة، وفي الآخر رسالة جاهزة على واتساب فيها اختياراتك.",
    trustNote:
      "تحب تطلب من خلال منصة؟ عندي بروفايلات على خمسات ومستقل ونفذلي، والدفع بيتم من خلال المنصة.",
    xPlans: "باقات شهرية بتخلي موقعك شغال ومحدّث بعد التسليم.",
    prb: "المشكلة",
    sol: "الحل",
    val: "اللي بتكسبه",
    s1P: "كل عميل جديد بيسأل نفس التلات أسئلة: بتعمل إيه، بكام، وإزاي أطلب؟",
    s1D: "صفحة واحدة فيها العرض والسعر وزرار واتساب، عربي وإنجليزي، ومتعمولة للموبايل الأول.",
    s1V: "لو كل عميل جديد بياخد 10 دقايق أسئلة متكررة، وعندك 10 عملاء في الأسبوع، الصفحة بترجعلك ساعة ونص كل أسبوع.",
    s1M: "بتتسلّم في 3–5 أيام",
    s2P: "الطلبات بتتوه في الواتساب، ومش عارف مين طلب إيه ولا بكام.",
    s2D: "متجر بيعرض المنتجات بالصور والأسعار، العميل بيختار ويطلب، والطلب بيوصلك رسالة واحدة كاملة.",
    s2V: "بدل 5 رسائل على كل طلب، رسالة واحدة فيها كل حاجة. طلبات أقل بتتنسى، ووقت أقل بيروح في المراجعة.",
    s2M: "منتجات بصور وأسعار، وبحث وفلاتر لو المنتجات كتير",
    s3P: "مصاريف الشهر بتتوه في الورق، وآخر الشهر بتقعد ساعتين تجمع الحساب، ومحدش عارف مين دفع ومين لأ.",
    s3D: "نظام واحد بيسجل الاشتراكات والمدفوعات والغياب، وبيطلع تقرير جاهز، وكل موظف بيشوف اللي يخصه بس.",
    s3V: "الحساب اللي كان بياخد ساعتين في الورق بيطلع في دقيقة، والفلوس اللي كانت بتتوه بتتحصّل.",
    s3M: "حضانات وعيادات ومحلات",
    s4P: "الموقع واقع أو الصور مش ظاهرة، ومفيش حد تسأله، وكل يوم الموقع واقع فيه طلبات بتضيع.",
    s4D: "بصلّح العطل، وباخد نسخة احتياطية قبل أي تعديل، وبتابع الموقع بعد كده.",
    s4V: "يوم واحد واقع = طلبات بتضيع من غير ما تحس. المتابعة بتخلي العطل يتصلح قبل ما يوقف شغلك.",
    s4M: "تبدأ من 150 ج/ساعة، أو ضمن باقة شهرية",
    p1P: "عطل في أي وقت ومفيش حد يصلحه؟",
    p2P: "الموقع واقف على حاله من سنة، ومش بيكبر مع شغلك؟",
    p3P: "محتاج حد يفكر معاك، مش بس ينفّذ؟",
    freeFirst: "أول شهر في أي باقة مجاني بعد التأسيس. التأسيس مدفوع عادي.",
    foot: "أحمد حسن. جميع الحقوق محفوظة.",
  },
};

/* ===== 2. بيانات المشاريع (عدّل هنا) =====
   لإضافة مشروع: انسخ عنصراً كاملاً من القائمة وغيّر:
   img (صورة اللقطة) ، live (رابط النسخة التجريبية) ، buy (رابط خمسات، اختياري)
   tech (التقنيات) ، en و ar (الاسم والوصف) */
const PROJECTS = [
  {
    img: "project-shabaka.webp",
    type: "other",
    live: "https://ahmedhassanhamed.github.io/shabaka/",
    label: "ahmedhassanhamed.github.io/shabaka",
    tag: { ar: "منصة كاملة", en: "Full platform" },
    tech: ["HTML", "CSS", "JavaScript", "Supabase", "PWA", "RTL / LTR"],
    en: [
      "Shabaka: a platform for delivering programming projects",
      "A working platform: project request, written quote, client and freelancer dashboards, payment held until delivery, and a full Arabic and English interface.",
    ],
    psEn: [
      "A client cannot tell which developer to trust, and a developer loses time negotiating in chat with no clear scope and no payment protection.",
      "One place for the request, the quote, the payment and the delivery: the money is held until the client accepts the work, then it goes to the developer.",
    ],
    ar: [
      "شبكة: منصة تنفيذ مشاريع البرمجة",
      "منصة شغّالة فيها طلب المشروع وعرض السعر ولوحة تحكم للعميل والمنفذ، والدفع محفوظ لحد التسليم، وواجهة كاملة بالعربي والإنجليزي.",
    ],
    psAr: [
      "صاحب المشروع بيدور على منفذ يثق فيه، والمنفذ بيضيّع وقت في تفاوض على الشات من غير نطاق واضح ولا ضمان للدفع.",
      "مكان واحد للطلب والعرض والدفع والتسليم: الفلوس محفوظة لحد ما العميل يقبل الشغل، وبعدها بتتحوّل للمنفذ.",
    ],
  },
  {
    img: "project-tanwir.webp",
    type: "other",
    live: "https://ahmedhassanhamed.github.io/demos/tanwir/",
    label: "ahmedhassanhamed.github.io/demos/tanwir",
    tag: { ar: "منصة تخطيط", en: "Planning platform" },
    tech: ["HTML", "CSS", "JavaScript", "localStorage", "RTL"],
    en: [
      "Tanwir: a study-plan platform for secondary students",
      "You enter your subjects, each exam date and your daily hours, and the platform builds a day-by-day plan, re-splits it when you fall behind, and keeps lessons, questions and notes in one place.",
    ],
    psEn: [
      "Before exams a student does not know where to start, and a paper timetable breaks on the first day they fall behind.",
      "A plan that builds itself from the student's subjects and exam dates and adjusts every day, so falling behind one day rearranges what is left instead of ruining the plan.",
    ],
    ar: [
      "تنوير: منصة تخطيط المذاكرة لتانية ثانوي",
      "بتكتب موادك وتاريخ امتحان كل مادة وساعاتك في اليوم، والمنصة بتبني خطة يوم بيوم، ولو تأخرت بتوزّع الباقي من جديد، ومعاها الدروس والأسئلة والملخصات في مكان واحد.",
    ],
    psAr: [
      "قبل الامتحان الطالب مش عارف يبدأ منين، وجدول الورق بيبوظ من أول يوم يتأخر فيه.",
      "خطة بتبني نفسها من مواد الطالب وتواريخ امتحاناته وبتتظبط كل يوم، فالتأخير بيعيد ترتيب الباقي بدل ما يخرّب الخطة.",
    ],
  },
  {
    img: "project-cute-kids.webp",
    type: "system",
    live: "https://ahmedhassanhamed.github.io/demos/cute-kids-system.html",
    label: "ahmedhassanhamed.github.io/demos/cute-kids-system",
    tag: { ar: "نظام إدارة", en: "Management system" },
    tech: ["HTML", "CSS", "JavaScript", "RTL"],
    en: [
      "Cute Kids: nursery management system",
      "Login with roles and permissions, children records, attendance, monthly payments and late balances, and reports for every branch and class.",
    ],
    psEn: [
      "Nurseries track attendance and payments in notebooks and spreadsheets, so the numbers get lost and following up each branch takes hours.",
      "One system that records attendance, works out what each family owes, and produces reports per branch and class, with every staff member seeing only their own part.",
    ],
    ar: [
      "كيوت كيدز: نظام إدارة حضانة",
      "تسجيل دخول بصلاحيات، بيانات الأطفال، حضور وغياب، مدفوعات ومتأخرات شهرية، وتقارير لكل فرع وفصل.",
    ],
    psAr: [
      "الحضانات بتسجّل الحضور والمدفوعات في دفاتر وشيتات، فالأرقام بتضيع ومتابعة كل فرع بتاخد ساعات.",
      "نظام واحد بيسجّل الحضور، ويحسب المتأخرات على كل أسرة، ويطلع تقارير لكل فرع وفصل، وكل موظف بيشوف الجزء اللي يخصه بس.",
    ],
  },
  {
    img: "project-store.webp",
    type: "store",
    live: "https://ahmedhassanhamed.github.io/Shamaet-Nour-Store/",
    buy: "https://khamsat.com/programming/ecommerce-development-services/4490414-%D8%AA%D8%B5%D9%85%D9%8A%D9%85-%D9%88%D8%A8%D8%B1%D9%85%D8%AC%D8%A9-%D9%88%D8%A7%D8%AC%D9%87%D8%A9-%D9%85%D8%AA%D8%AC%D8%B1-%D8%A5%D9%84%D9%83%D8%AA%D8%B1%D9%88%D9%86%D9%8A-%D8%A7%D8%AD%D8%AA%D8%B1%D8%A7%D9%81%D9%8A-%D8%A8%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A-%D9%88%D8%A7%D9%84%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A",
    tag: { ar: "متجر شغّال", en: "Live store" },
    tech: ["HTML", "CSS", "JavaScript", "RTL / LTR", "localStorage"],
    en: [
      "Shamaet Nour Store",
      "A bilingual storefront for candles, perfumes and home decor, with search and filters, cart, wishlist, dark mode and WhatsApp checkout.",
    ],
    psEn: [
      "Small shops lose orders when customers cannot browse products easily or order without a payment gateway.",
      "A bilingual storefront with search, filters and a cart, and checkout that sends the order straight to WhatsApp.",
    ],
    ar: [
      "متجر شمعة نور",
      "واجهة متجر بلغتين للشموع والعطور وديكور المنزل، مع بحث وفلاتر وسلة ومفضلة ووضع ليلي وإتمام الطلب عبر واتساب.",
    ],
    psAr: [
      "المحلات الصغيرة بتخسر طلبات لما العميل مش بيقدر يتصفح المنتجات بسهولة أو يطلب من غير بوابة دفع.",
      "متجر بلغتين فيه بحث وفلاتر وسلة، وإتمام الطلب بيوصل مباشرة على واتساب.",
    ],
  },
  {
    img: "project-eshraq.webp",
    type: "landing",
    live: "https://ahmedhassanhamed.github.io/demos/eshraq-optics.html",
    label: "ahmedhassanhamed.github.io/demos/eshraq-optics",
    tag: { ar: "نموذج تصميم", en: "Design mockup" },
    tech: ["HTML", "CSS", "JavaScript", "RTL"],
    en: [
      "Eshraq Optics: optics center website",
      "A one-page site for an optics center in Agouza: services, real photos from inside the store, address and opening hours, and a WhatsApp button to book an eye test.",
    ],
    psEn: [
      "A well-known local shop with no page online, so customers call every day to ask the same questions about services, hours and location.",
      "One page that answers all of it, with photos from inside the store and a WhatsApp button that books an eye test.",
    ],
    ar: [
      "إشراق للبصريات: موقع مركز بصريات",
      "صفحة واحدة لمركز بصريات في العجوزة: الخدمات، صور حقيقية من داخل المركز، العنوان والمواعيد، وزرار حجز قياس نظر على واتساب.",
    ],
    psAr: [
      "محل معروف في منطقته بس ملوش صفحة على النت، فالعميل بيتصل كل يوم يسأل نفس الأسئلة عن الخدمات والمواعيد والعنوان.",
      "صفحة واحدة بترد على كل ده، فيها صور من داخل المركز وزرار واتساب بيحجز قياس النظر.",
    ],
  },
  {
    img: "project-abu-hussein.webp",
    type: "store",
    live: "https://ahmedhassanhamed.github.io/demos/abu-hussein.html",
    label: "ahmedhassanhamed.github.io/demos/abu-hussein",
    tag: { ar: "نموذج تصميم", en: "Design mockup" },
    tech: ["HTML", "CSS", "JavaScript", "RTL"],
    en: [
      "Helwany Abu Hussein: oriental sweets store",
      "A storefront for an oriental sweets shop in Omrania: products with photos and prices, a cart, and an order that reaches WhatsApp in one tap.",
    ],
    psEn: [
      "Orders arrive by phone and WhatsApp in the busiest hours, and photos and prices are scattered across social posts.",
      "A store where the customer sees the products with prices, picks what they want, and sends the whole order to WhatsApp without calling.",
    ],
    ar: [
      "حلواني أبو حسين: متجر حلويات شرقية",
      "واجهة متجر لحلواني في العمرانية: المنتجات بصورها وأسعارها، سلة، وأوردر بيوصل على واتساب بضغطة.",
    ],
    psAr: [
      "الأوردرات بتيجي على التليفون والواتساب في أوقات الزحمة، والصور والأسعار متفرقة على البوستات.",
      "متجر بيشوف فيه العميل المنتجات بأسعارها، يختار اللي عايزه، ويبعت الأوردر كامل على واتساب من غير مكالمة.",
    ],
  },
  {
    img: "project-cover.webp",
    type: "other",
    live: "https://ahmedhassanhamed.github.io/Invoice_Generator/",
    buy: "https://khamsat.com/programming/custom-website-development/4472031-%D9%86%D8%B8%D8%A7%D9%85-%D9%81%D9%88%D8%A7%D8%AA%D9%8A%D8%B1-%D8%A7%D8%AD%D8%AA%D8%B1%D8%A7%D9%81%D9%8A-%D8%B9%D8%B1%D8%A8%D9%8A-%D9%88%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A-%D9%85%D8%B9-%D9%85%D8%B4%D8%A7%D8%B1%D9%83%D8%A9-%D9%88%D8%A7%D8%AA%D8%B3%D8%A7%D8%A8-%D9%88%D9%88%D8%B6%D8%B9-%D9%84%D9%8A%D9%84%D9%8A",
    tag: { ar: "أداة جاهزة", en: "Web tool" },
    tech: ["HTML", "CSS", "JavaScript", "localStorage", "html2pdf.js"],
    en: [
      "Invoice Generator (AR/EN)",
      "A bilingual invoice generator with PDF and PNG export, WhatsApp sharing, dark mode, a deposit calculator, client autocomplete and backup/restore. Data is saved in the browser.",
    ],
    psEn: [
      "Freelancers and small businesses often write invoices by hand or in a spreadsheet, which looks unprofessional and is easy to get wrong.",
      "A form that builds a clean bilingual invoice, calculates totals and deposits, and exports to PDF or PNG for sending on WhatsApp.",
    ],
    ar: [
      "نظام الفواتير (عربي/إنجليزي)",
      "نظام فواتير بلغتين مع تصدير PDF وPNG ومشاركة واتساب ووضع ليلي وحاسبة عربون واقتراح العملاء ونسخ احتياطي واستعادة. البيانات تُحفظ في المتصفح.",
    ],
    psAr: [
      "أصحاب الشغل الحر والمشاريع الصغيرة بيكتبوا الفواتير باليد أو في شيت، وشكلها مش احترافي والغلط فيها سهل.",
      "نموذج بيطلع فاتورة نظيفة بلغتين، بيحسب الإجمالي والعربون، ويصدّر PDF أو PNG للإرسال على واتساب.",
    ],
  },
  {
    img: "project-cv.webp",
    type: "portfolio",
    live: "https://ahmedhassanhamed.github.io/CV_Builder",
    buy: "https://khamsat.com/designing/resume-design/4474137-%D8%AA%D8%B5%D9%85%D9%8A%D9%85-%D8%B3%D9%8A%D8%B1%D8%A9-%D8%B0%D8%A7%D8%AA%D9%8A%D8%A9-%D8%A7%D8%AD%D8%AA%D8%B1%D8%A7%D9%81%D9%8A%D8%A9-%D8%AC%D8%A7%D9%87%D8%B2%D8%A9-%D9%84%D9%84%D8%A5%D8%B1%D8%B3%D8%A7%D9%84-%D8%A8%D8%B5%D9%8A%D8%BA%D8%A9-pdf",
    tag: { ar: "أداة جاهزة", en: "Web tool" },
    tech: ["HTML", "CSS", "JavaScript", "localStorage", "docx.js", "qrcode-generator"],
    en: [
      "CV Builder (AR/EN)",
      "A bilingual CV builder with 7 templates, live preview, PDF and Word (.docx) export, a cover letter generator, an ATS checklist and drag-and-drop sections. Data is saved in the browser.",
    ],
    psEn: [
      "Writing a good CV in Arabic and English, in a clean format, takes time and design skills.",
      "Pick a template, fill in the fields, watch the live preview, and export to PDF or Word in one click.",
    ],
    ar: [
      "منشئ السيرة الذاتية (عربي/إنجليزي)",
      "منشئ سير ذاتية بلغتين بـ 7 قوالب ومعاينة مباشرة وتصدير PDF وWord، مع مولّد خطاب تقديم وقائمة ATS وسحب وإفلات للأقسام. البيانات تُحفظ في المتصفح.",
    ],
    psAr: [
      "كتابة سيرة ذاتية شكلها كويس بالعربي والإنجليزي بتاخد وقت وتحتاج مهارة تصميم.",
      "اختار قالب واملا البيانات وشوف المعاينة مباشرة وصدّر PDF أو Word بضغطة.",
    ],
  },
  {
    img: "project-expense.webp",
    type: "other",
    live: "https://ahmedhassanhamed.github.io/expense-tracker/",
    buy: "https://khamsat.com/programming/custom-website-development/4477123-%D9%85%D9%88%D9%82%D8%B9-%D9%84%D8%AA%D8%B3%D8%AC%D9%8A%D9%84-%D9%88%D9%85%D8%AA%D8%A7%D8%A8%D8%B9%D8%A9-%D8%A7%D9%84%D9%85%D8%B5%D8%B1%D9%88%D9%81%D8%A7%D8%AA-%D8%A8%D8%AA%D8%B5%D9%85%D9%8A%D9%85-%D8%A7%D8%AD%D8%AA%D8%B1%D8%A7%D9%81%D9%8A",
    tag: { ar: "أداة جاهزة", en: "Web tool" },
    tech: ["HTML", "CSS", "JavaScript", "localStorage"],
    en: [
      "Expense Tracker",
      "A responsive tracker to record daily spending, organize it by category, and see the running total at a glance, with a category breakdown shown as progress bars. Data stays private in your browser.",
    ],
    psEn: [
      "It is hard to know where your money goes when spending is not written down.",
      "Log each expense with a category, see the running total, and read the breakdown from progress bars. Data stays in your browser.",
    ],
    ar: [
      "متتبّع المصروفات",
      "متتبّع متجاوب لتسجيل مصروفاتك اليومية وتصنيفها ومعرفة الإجمالي بنظرة، مع توزيع الفئات بأشرطة تقدّم. بياناتك تبقى خاصة في متصفحك.",
    ],
    psAr: [
      "صعب تعرف فلوسك بتروح فين لو المصاريف مش متسجلة.",
      "سجّل كل مصروف بفئته، وشوف الإجمالي، واقرأ التوزيع من أشرطة التقدم. البيانات بتفضل في متصفحك.",
    ],
  },
];

/* ===== 3. اللغة والعرض ===== */
// اللغة الافتراضية: العربية (لو الزائر اختار لغة قبل كده بتتحفظ وتتحمّل بدلها)
let lang = get("lang", "ar");

/* يرسم كروت الأعمال بحسب اللغة الحالية */
function renderProjects() {
  const t = T[lang];
  const cases = $("#cases");
  cases.innerHTML = PROJECTS.map((p) => {
    const [name, desc] = p[lang];
    const bar = p.label || new URL(p.live).host;
    const tag = p.tag ? `<span class="tag">${p.tag[lang]}</span>` : "";
    const ps = p[lang === "ar" ? "psAr" : "psEn"] || p.psEn;
    return `<article class="case">
      <div class="frame">
        <div class="bar" aria-hidden="true"><i></i><i></i><i></i><span>${bar}</span></div>
        <img src="${p.img}" alt="${name}" width="640" height="400" loading="lazy" decoding="async" onerror="this.remove()" />
      </div>
      <div>
        ${tag}
        <h3>${name}</h3>
        <p>${desc}</p>
        <dl class="ps"><dt>${t.probL}</dt><dd>${ps[0]}</dd><dt>${t.solL}</dt><dd>${ps[1]}</dd></dl>
        <ul class="tech">${p.tech.map((x) => `<li>${x}</li>`).join("")}</ul>
        <div class="actions">
          <a class="btn" href="${p.live}" target="_blank" rel="noopener">${t.live}</a>
          ${p.buy ? `<a class="btn ghost" href="${p.buy}" target="_blank" rel="noopener">${t.buy}</a>` : ""}
          <button class="btn ghost ask-like" type="button" data-ask="${p.type || "other"}">${lang === "ar" ? "عايز حاجة زي دي" : "I want something like this"}</button>
        </div>
      </div>
    </article>`;
  }).join("");
}

/* يرسم أول 3 مشاريع في الصفحة الرئيسية (الأقوى الأول) */
function renderTopWork() {
  const box = document.getElementById("topWork");
  if (!box) return;
  box.innerHTML = PROJECTS.slice(0, 3)
    .map((p) => {
      const [name, desc] = p[lang];
      const bar = p.label || new URL(p.live).host;
      return `<a class="wcard" href="${p.live}" target="_blank" rel="noopener">
        <div class="frame">
          <div class="bar" aria-hidden="true"><i></i><i></i><i></i><span>${bar}</span></div>
          <img src="${p.img}" alt="${name}" width="640" height="400" loading="lazy" decoding="async" onerror="this.remove()" />
        </div>
        <div class="wbody">
          <h3>${name}</h3>
          <p>${desc}</p>
        </div>
      </a>`;
    })
    .join("");
}

/* يبدّل الوضع الليلي/النهاري ويحدّث لون شريط المتصفح */
function setTheme(theme) {
  root.dataset.theme = theme;
  $("#themeBtn").textContent = theme === "dark" ? "☾" : "☀";
  $("#themeBtn").setAttribute(
    "aria-label",
    theme === "dark" ? T[lang].themeLight : T[lang].themeDark,
  );
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.content = theme === "dark" ? "#0f1226" : "#f3f4fb";
}

/* يبدّل اللغة والاتجاه (RTL/LTR) ويعيد كتابة كل النصوص */
function setLang(l) {
  lang = l;
  set("lang", l);
  root.lang = l;
  root.dir = l === "ar" ? "rtl" : "ltr";
  const PT = {
    en: { work: "Work", services: "Services and plans", about: "About", contact: "Contact" },
    ar: { work: "الأعمال", services: "الخدمات والباقات", about: "نبذة عني", contact: "تواصل" },
  }[l][document.body.dataset.page];
  document.title = PT ? PT + " | " + T[l].brand : T[l].title;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const v = T[l][el.dataset.i18n];
    if (typeof v === "string") el.textContent = v;
  });
  $("#langBtn").textContent = T[l].switch;
  setTheme(root.dataset.theme);
  renderProjects();
  renderTopWork();
}

/* ===== 4. التشغيل وأزرار الهيدر (لغة، ثيم، قائمة الموبايل، نسخ البريد) ===== */
root.dataset.theme = get("theme", "dark");
$("#nProjects").textContent = PROJECTS.length;
$("#year").textContent = new Date().getFullYear();
setLang(lang);

$("#langBtn").addEventListener("click", () =>
  setLang(lang === "en" ? "ar" : "en"),
);
$("#themeBtn").addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  set("theme", next);
  setTheme(next);
});

const menuBtn = $("#menuBtn");
const links = $("#links");
const setMenu = (open) => {
  links.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
};
menuBtn.addEventListener("click", () =>
  setMenu(menuBtn.getAttribute("aria-expanded") !== "true"),
);
links.addEventListener("click", (e) => e.target.closest("a") && setMenu(false));
document.addEventListener(
  "keydown",
  (e) => e.key === "Escape" && setMenu(false),
);

/* أي زرار فيه data-ask بيفتح مساعد الموقع على نوع الشغل ده */
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-ask]");
  if (!b || !window.PortfolioAssistant) return;
  e.preventDefault();
  window.PortfolioAssistant.open({ type: b.dataset.ask });
});

$("#copyBtn").addEventListener("click", async () => {
  const status = $("#status");
  try {
    await navigator.clipboard.writeText(EMAIL);
    status.textContent = T[lang].copied;
  } catch (e) {
    status.textContent = T[lang].copyFail + EMAIL;
  }
  setTimeout(() => (status.textContent = ""), 3000);
});
