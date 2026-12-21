(() => {
  "use strict";
  const counter = document.getElementById("mva-info-counter");
  const since = document.getElementById("mva-info-counter-since");
  if (!counter || counter.dataset.started) return;
  counter.dataset.started = "true";
  const labels = {
    de: ["Seitenaufrufe", "wird geladen …", "zurzeit nicht verfügbar", "seit 21.12.2026"],
    en: ["Page views", "loading …", "currently unavailable", "since 21 Dec 2026"],
    fr: ["Pages vues", "chargement …", "indisponible actuellement", "depuis le 21/12/2026"]
  };
  let total = null, failed = false;
  function render() {
    const lang = document.documentElement.lang.split("-")[0];
    const label = labels[lang] || labels.de;
    const value = total === null ? label[failed ? 2 : 1] : new Intl.NumberFormat(lang in labels ? lang : "de").format(BigInt(total));
    counter.textContent = label[0] + ": " + value;
    if (since) since.textContent = label[3];
  }
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  render();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  const apiKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdubmlrY3NucWhidXZmam93bG1vIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcxMDk1MTQsImV4cCI6MjExMjY4NTUxNH0.3OlHtRjgyHeCSK8iN4YZuDeq3QJ9eKigMeC-W9nmIGY";
  fetch("https://gnnikcsnqhbuvfjowlmo.supabase.co/functions/v1/mva-preview-info-counter", {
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
})();
