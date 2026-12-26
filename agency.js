/* =====================================================
   agency.js: الشات الموجّه اللي بيجهّز رسالة واتساب
   مفيش أي API ولا backend: بيجمع 4 اختيارات (نوع الشغل،
   الميزانية، الاسم، الرقم) ويفتح واتساب برسالة جاهزة.
   بيشتغل في services.html و contact.html على نفس العنصر #guidedChat
   ===================================================== */
(function () {
  const WA = "201147729020";
  const box = document.getElementById("guidedChat");
  if (!box) return;

  const COPY = {
    ar: {
      hello: "أهلاً بيك. خلينا نجهّز رسالة لواتساب في تلات خطوات.",
      q1: "عايز نبني إيه؟",
      q2: "الميزانية التقريبية كام؟",
      q3: "اسمك إيه؟",
      q4: "رقم الواتساب اللي نكلمك عليه؟",
      types: [
        ["landing", "صفحة لاندنج"],
        ["store", "متجر طلبات واتساب"],
        ["system", "سيستم إدارة"],
        ["support", "صيانة ودعم"],
        ["other", "مش متأكد"],
      ],
      plans: [
        ["plan1", "باقة الأساسية"],
        ["plan2", "باقة النمو"],
        ["plan3", "باقة الشريك"],
      ],
      budgets: [
        ["lt3", "أقل من 3,000 ج"],
        ["b3to8", "من 3,000 لـ 8,000 ج"],
        ["b8to20", "من 8,000 لـ 20,000 ج"],
        ["gt20", "أكتر من 20,000 ج"],
        ["idk", "مش متأكد"],
      ],
      namePh: "اكتب اسمك",
      phonePh: "01xxxxxxxxx",
      next: "التالي",
      back: "رجوع",
      reset: "ابدأ من جديد",
      summary: "تمام، دي الرسالة اللي هتتبعت:",
      send: "افتح واتساب وابعت",
      errName: "اكتب اسمك الأول.",
      errPhone: "اكتب رقم صحيح (8 أرقام على الأقل).",
      pick: "اختار",
      msg: (n, t, b, p) =>
        `السلام عليكم، أنا ${n}.\nعايز: ${t}\nالميزانية: ${b}\nرقمي: ${p}\n(جاي من الموقع)`,
    },
    en: {
      hello: "Hi. Three quick steps and I'll have your WhatsApp message ready.",
      q1: "What do you need built?",
      q2: "What's the rough budget?",
      q3: "Your name?",
      q4: "The WhatsApp number to reach you on?",
      types: [
        ["landing", "Landing page"],
        ["store", "WhatsApp-order store"],
        ["system", "Management system"],
        ["support", "Maintenance and support"],
        ["other", "Not sure yet"],
      ],
      plans: [
        ["plan1", "Basic plan"],
        ["plan2", "Growth plan"],
        ["plan3", "Partner plan"],
      ],
      budgets: [
        ["lt3", "Under 3,000 EGP"],
        ["b3to8", "3,000 – 8,000 EGP"],
        ["b8to20", "8,000 – 20,000 EGP"],
        ["gt20", "Over 20,000 EGP"],
        ["idk", "Not sure"],
      ],
      namePh: "Your name",
      phonePh: "01xxxxxxxxx",
      next: "Next",
      back: "Back",
      reset: "Start over",
      summary: "Here's the message I'll send:",
      send: "Open WhatsApp and send",
      errName: "Please write your name first.",
      errPhone: "Please write a valid number (at least 8 digits).",
      pick: "Choose",
      msg: (n, t, b, p) =>
        `Hello, I'm ${n}.\nI need: ${t}\nBudget: ${b}\nMy number: ${p}\n(from the website)`,
    },
  };

  const lang = () => (document.documentElement.lang === "en" ? "en" : "ar");
  const state = { type: null, budget: null, name: "", phone: "" };
  let err = "";

  const label = (c, key) => {
    const all = Array.isArray(c) ? c : c.types.concat(c.plans || []);
    const hit = all.find((x) => x[0] === key);
    return hit ? hit[1] : "";
  };

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  const bot = (text) => el("p", "ag-msg bot", text);
  const user = (text) => el("p", "ag-msg user", text);

  function optButtons(list, key, onPick) {
    const wrap = el("div", "ag-opts");
    wrap.setAttribute("role", "group");
    list.forEach(([id, text]) => {
      const b = el("button", "ag-opt", text);
      b.type = "button";
      b.setAttribute("aria-pressed", String(state[key] === id));
      b.addEventListener("click", () => onPick(id));
      wrap.appendChild(b);
    });
    return wrap;
  }

  function inputRow(c, field, onDone) {
    const wrap = el("form", "ag-field");
    const input = el("input");
    input.type = field === "phone" ? "tel" : "text";
    input.inputMode = field === "phone" ? "tel" : "text";
    input.autocomplete = field === "phone" ? "tel" : "name";
    input.placeholder = field === "phone" ? c.phonePh : c.namePh;
    input.setAttribute(
      "aria-label",
      field === "phone" ? c.q4 : c.q3,
    );
    input.dir = "auto";
    const btn = el("button", "btn", c.next);
    btn.type = "submit";
    wrap.append(input, btn);
    wrap.addEventListener("submit", (e) => {
      e.preventDefault();
      const v = input.value.trim();
      if (field === "name" && v.length < 2) {
        err = c.errName;
        render();
        const again = box.querySelector(".ag-field input");
        if (again) again.focus();
        return;
      }
      if (field === "phone" && v.replace(/[^\d]/g, "").length < 8) {
        err = c.errPhone;
        render();
        const again = box.querySelector(".ag-field input");
        if (again) again.focus();
        return;
      }
      err = "";
      onDone(v);
    });
    return wrap;
  }

  function waHref(c) {
    const text = c.msg(
      state.name,
      label(c, state.type),
      label(c.budgets, state.budget),
      state.phone,
    );
    return "https://wa.me/" + WA + "?text=" + encodeURIComponent(text);
  }

  function render() {
    const c = COPY[lang()];
    box.textContent = "";
    box.appendChild(bot(c.hello));

    box.appendChild(bot(c.q1));
    if (state.type) {
      box.appendChild(user(label(c, state.type)));
    } else {
      box.appendChild(
        optButtons(c.types, "type", (id) => {
          state.type = id;
          render();
        }),
      );
      return;
    }

    box.appendChild(bot(c.q2));
    if (state.budget) {
      box.appendChild(user(label(c.budgets, state.budget)));
    } else {
      box.appendChild(
        optButtons(c.budgets, "budget", (id) => {
          state.budget = id;
          render();
        }),
      );
      return;
    }

    box.appendChild(bot(c.q3));
    if (state.name) {
      box.appendChild(user(state.name));
    } else {
      if (err) box.appendChild(el("p", "ag-err", err));
      box.appendChild(
        inputRow(c, "name", (v) => {
          state.name = v;
          render();
        }),
      );
      return;
    }

    box.appendChild(bot(c.q4));
    if (state.phone) {
      box.appendChild(user(state.phone));
    } else {
      if (err) box.appendChild(el("p", "ag-err", err));
      box.appendChild(
        inputRow(c, "phone", (v) => {
          state.phone = v;
          render();
        }),
      );
      return;
    }

    box.appendChild(bot(c.summary));
    const preview = el(
      "p",
      "ag-msg bot",
      c.msg(
        state.name,
        label(c, state.type),
        label(c.budgets, state.budget),
        state.phone,
      ),
    );
    preview.style.whiteSpace = "pre-line";
    box.appendChild(preview);

    const actions = el("div", "ag-final");
    const send = el("a", "btn", c.send);
    send.href = waHref(c);
    send.target = "_blank";
    send.rel = "noopener";
    const reset = el("button", "ag-reset", c.reset);
    reset.type = "button";
    reset.addEventListener("click", () => {
      state.type = state.budget = state.name = state.phone = null;
      state.name = state.phone = "";
      err = "";
      render();
      box.scrollIntoView({ block: "center", behavior: "smooth" });
    });
    actions.append(send, reset);
    box.appendChild(actions);
  }

  render();

  /* أزرار «اطلب الخدمة» في كروت الخدمات والباقات: تختار النوع وتنزل للشات */
  document.addEventListener("click", (e) => {
    const pick = e.target.closest("[data-pick]");
    if (!pick) return;
    const id = pick.dataset.pick;
    const c = COPY[lang()];
    if (!c.types.concat(c.plans || []).some((t) => t[0] === id)) return;
    state.type = id;
    err = "";
    render();
    box.scrollIntoView({ block: "center", behavior: "smooth" });
    const first = box.querySelector(".ag-opt");
    if (first) first.focus({ preventScroll: true });
  });

  /* لما الزائر يبدّل اللغة، نعيد رسم الشات بنفس الاختيارات */
  const langBtn = document.getElementById("langBtn");
  if (langBtn) {
    langBtn.addEventListener("click", () => setTimeout(render, 0));
  }
})();
