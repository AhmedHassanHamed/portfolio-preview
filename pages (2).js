/* pages.js: multi-page helpers (active nav link, package prefill) */
(function () {
  const page = document.body.dataset.page;
  document.querySelectorAll(".links a[data-page]").forEach((a) => {
    if (a.dataset.page === page) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  try {
    document.addEventListener("click", (e) => {
      const a = e.target.closest("[data-svc]");
      if (a) sessionStorage.setItem("svc", a.dataset.svc);
    });
    const svc = sessionStorage.getItem("svc");
    const f = document.getElementById("fSvc");
    if (svc && f) {
      f.value = svc;
      sessionStorage.removeItem("svc");
    }
  } catch (e) {}
})();
