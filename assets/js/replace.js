(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const app = [...document.querySelectorAll("[data-app]")];
  const groups = [...document.querySelectorAll(".stack-group")];
  const tools = app.map((e) => ({
    e,
    check: e.querySelector("input[type=checkbox]"),
    cost: e.querySelector("input[type=number]"),
    cycle: e.querySelector("select"),
    min: +e.dataset.min,
    id: e.dataset.app,
  }));
  const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  const names = { 29: "Accounting", 49: "Accounting & CRM", 99: "Full Suite" };
  let demo = false;
  function compare(list, selectedPlan, extras) {
    const chosen = list.filter((i) => i.on);
    const manual = chosen.filter((i) => i.min === 0).length;
    const needed = Math.max(29, ...chosen.map((i) => i.min), manual ? 99 : 29);
    const plan = selectedPlan === "auto" ? needed : +selectedPlan;
    const priced = chosen.filter((i) => Number.isFinite(i.price) && i.valid && i.price >= 0);
    const total = priced.reduce((t, i) => t + i.price / (i.annual ? 12 : 1), 0);
    const missing = chosen.length - priced.length;
    const extraOK = Number.isFinite(extras) && extras >= 0;
    return {
      n: chosen.length,
      manual,
      needed,
      plan,
      total,
      missing,
      extraOK,
      next: plan + (extraOK ? extras : 0),
    };
  }
  function render() {
    const extra = $("stack-extra");
    const c = compare(
      tools.map((x) => ({
        on: x.check.checked,
        price: x.cost.valueAsNumber,
        valid: x.cost.validity.valid,
        annual: x.cycle.value === "year",
        min: x.min,
      })),
      $("stack-plan").value,
      extra.validity.valid ? extra.valueAsNumber : NaN,
    );
    tools.forEach((x) => {
      x.e.querySelector(".app-price").hidden = !x.check.checked;
      x.cost.disabled = !x.check.checked;
      x.cycle.disabled = !x.check.checked;
    });
    const span = Math.max(1, c.total, c.next);
    $("stack-old-bar").max = span;
    $("stack-old-bar").value = c.total;
    $("stack-new-bar").max = span;
    $("stack-new-bar").value = c.extraOK ? c.next : 0;
    $("stack-old").textContent = c.n ? money.format(c.total) + (c.missing ? " entered" : "") : "—";
    $("stack-new").textContent = c.extraOK ? money.format(c.next) : "—";
    const gap = c.total - c.next;
    $("stack-saving").dataset.direction =
      c.n && !c.missing && c.extraOK && c.plan >= c.needed && gap >= 0.005 ? "less" : "";
    $("stack-saving").textContent = !c.n
      ? "Select software to start"
      : c.missing
        ? "Enter all selected costs"
        : !c.extraOK
          ? "Check extra costs"
          : c.plan < c.needed
            ? "Review the selected iMax plan"
            : Math.abs(gap) < 0.005
              ? "About the same per month"
              : gap > 0
                ? money.format(gap) + " less per month"
                : money.format(-gap) + " more per month";
    let notes = [];
    if (demo) notes.push("Example bills only, not vendor prices.");
    if (c.n)
      notes.push(c.n + " selected · " + names[c.plan] + " at " + money.format(c.plan) + "/mo before extras.");
    if (c.missing)
      notes.push(
        c.missing + " selected " + (c.missing === 1 ? "app needs" : "apps need") + " a valid bill amount.",
      );
    if (c.plan < c.needed)
      notes.push(
        "This plan may not cover the selected workflows. Review " +
          names[c.needed] +
          " before relying on the comparison.",
      );
    if (c.manual)
      notes.push(
        "Verify meetings, phone, or other options marked “Check setup.” Their cost and availability are not guaranteed by Full Suite.",
      );
    if (c.n && c.missing === 0 && c.extraOK && c.plan >= c.needed)
      notes.push(
        "12-month difference: " +
          money.format(Math.abs(gap * 12)) +
          (gap > 0.005 ? " less." : gap < -0.005 ? " more." : "."),
      );
    $("stack-status").textContent = notes.join(" ");
  }
  function filter() {
    const q = $("stack-search").value.trim().toLowerCase();
    for (const x of tools) x.e.hidden = q && !x.e.textContent.toLowerCase().includes(q);
    for (const g of groups) {
      g.hidden = !g.querySelector("[data-app]:not([hidden])");
      if (q && !g.hidden) g.open = true;
    }
    $("stack-no-match").hidden = tools.some((t) => !t.e.hidden);
  }
  function reset() {
    demo = false;
    $("stack-form").reset();
    $("stack-search").value = "";
    filter();
    render();
  }
  $("stack-form").addEventListener("input", (e) => {
    if (e.target.id === "stack-search") filter();
    render();
  });
  $("stack-form").addEventListener("submit", (e) => e.preventDefault());
  $("stack-clear").addEventListener("click", reset);
  $("stack-example").addEventListener("click", () => {
    reset();
    demo = true;
    for (const [id, price] of Object.entries({ zoom: 25, ringcentral: 70, mailchimp: 85 })) {
      const t = tools.find((i) => i.id === id);
      t.check.checked = true;
      t.cost.value = price;
      t.e.closest("details").open = true;
    }
    $("stack-extra").value = 15;
    render();
  });
  render();
})();
