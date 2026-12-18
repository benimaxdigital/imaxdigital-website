(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const counts = [29, 49, 99].map((price) => $("earnings-count" + price));
  const rate = $("earnings-rate"),
    form = $("earnings-form");
  const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  const tiers = [15, 20, 25, 30];
  function calc(ns, pct) {
    const total = 29 * ns[0] + 49 * ns[1] + 99 * ns[2];
    const monthly = Math.round(total * pct + 1e-8) / 100;
    return { total, monthly, year: monthly * 12, clients: ns[0] + ns[1] + ns[2] };
  }
  function render() {
    const ns = counts.map((e) => e.valueAsNumber),
      pct = rate.valueAsNumber;
    const valid =
      counts.every((e, i) => e.validity.valid && Number.isInteger(ns[i]) && ns[i] >= 0 && ns[i] <= 100000) &&
      rate.validity.valid &&
      Number.isFinite(pct) &&
      pct >= 15 &&
      pct <= 30;
    const error = $("earnings-error");
    error.hidden = valid;
    error.textContent = valid
      ? ""
      : "Enter whole client counts from 0 to 100,000 and a commission rate from 15% to 30%.";
    const ok = valid ? calc(ns, pct) : null;
    $("earnings-month").textContent = ok ? money.format(ok.monthly) + " / mo" : "—";
    $("earnings-year").textContent = ok ? money.format(ok.year) : "—";
    $("earnings-clients").textContent = ok ? ok.clients.toLocaleString("en-US") : "—";
    $("earnings-revenue").textContent = ok ? money.format(ok.total) : "—";
    for (const tier of tiers) {
      const c = ok ? calc(ns, tier) : null;
      $("earnings-month-" + tier).textContent = c ? money.format(c.monthly) : "—";
      $("earnings-year-" + tier).textContent = c ? money.format(c.year) : "—";
      $("earnings-rate-row-" + tier).dataset.current = String(valid && pct === tier);
    }
  }
  function fill(values, pct, mode) {
    counts.forEach((e, i) => {
      e.value = String(values[i]);
    });
    rate.value = String(pct);
    $("earnings-mode").textContent = mode;
    render();
  }
  form.addEventListener("input", () => {
    $("earnings-mode").textContent = "Your scenario";
    render();
  });
  form.addEventListener("submit", (e) => e.preventDefault());
  $("earnings-example").addEventListener("click", () =>
    fill([0, 10, 5], 20, "Example: 10 CRM and five Full Suite clients at 20%."),
  );
  $("earnings-reset").addEventListener("click", () => fill([0, 0, 0], 15, "Enter your own client counts."));
  render();
})();
