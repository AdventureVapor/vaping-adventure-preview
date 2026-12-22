(() => {
  "use strict";
  // Fail closed outside the deployed Preview app. Never send Production or local/dev views to the test project.
  const previewPath = location.pathname;
  if (location.origin !== "https://adventurevapor.github.io" ||
      !["/vaping-adventure-preview/", "/vaping-adventure-preview/index.html"].includes(previewPath)) return;
  // A single aggregate overview count per document, independent of user/session and UI redraws.
  const labels = {
    de: ["Seitenaufrufe", "wird geladen …", "zurzeit nicht verfügbar", "seit 21.12.2026"],
    en: ["Page views", "loading …", "currently unavailable", "since 21 Dec 2026"],
    fr: ["Pages vues", "chargement …", "indisponible actuellement", "depuis le 21/12/2026"]
  };
  let total = null, failed = false, started = false, current = null;
  function render() {
    if (!current?.isConnected) return;
    const lang = window.MVA_LOCALES?.getLanguage?.() || document.documentElement.lang.split("-")[0];
    const label = labels[lang] || labels.de;
    current.querySelector(".app-counter-value").textContent = label[0] + ": " +
      (total === null ? label[failed ? 2 : 1] : new Intl.NumberFormat(lang in labels ? lang : "de").format(BigInt(total)));
    current.querySelector(".app-counter-since").textContent = label[3];
  }
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  function mount(view) {
    if (!view) return;
    if (view.querySelector(".app-overview-counter")) { render(); return; }
    const wrap = document.createElement("div");
    wrap.className = "app-counter-wrap";
    wrap.dataset.userContent = "";
    current = document.createElement("div");
    current.className = "app-overview-counter";
    current.setAttribute("role", "status");
    current.setAttribute("aria-live", "polite");
    for (const name of ["app-counter-value", "app-counter-since"]) {
      const span = document.createElement("span");
      span.className = name;
      current.append(span);
    }
    wrap.append(current);
    view.append(wrap);
    render();
    if (started) return;
    started = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    const apiKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdubmlrY3NucWhidXZmam93bG1vIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcxMDk1MTQsImV4cCI6MjExMjY4NTUxNH0.3OlHtRjgyHeCSK8iN4YZuDeq3QJ9eKigMeC-W9nmIGY";
    fetch("https://gnnikcsnqhbuvfjowlmo.supabase.co/functions/v1/mva-preview-app-counter", {
      method: "POST",
      headers: { apikey: apiKey, Authorization: "Bearer " + apiKey, "Content-Type": "application/json" },
      body: "{}",
      credentials: "omit",
      cache: "no-store",
      referrerPolicy: "no-referrer",
      signal: controller.signal
    }).then(response => {
      if (!response.ok) throw new Error("Counter unavailable");
      return response.json();
    }).then(data => {
      if (typeof data.total !== "string" || !/^\d+$/.test(data.total)) throw new Error("Invalid counter");
      total = data.total;
    }).catch(() => { failed = true; }).finally(() => {
      clearTimeout(timeout);
      render();
    });
  }
  window.MVAAppOverviewCounter = Object.freeze({ mount });
})();