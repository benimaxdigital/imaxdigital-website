(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const form = $("savings-form");
  const fields = ["calc-volume", "calc-count", "calc-fees", "calc-share"].map($);
  const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  function calculateSavings(volume, count, fee, percent) {
    const ratio = percent / 100;
    const bankFees = (volume * 0.005 + count * 0.12) * ratio;
    const revised = fee * (1 - ratio) + bankFees;
    const monthly = Math.round((fee - revised) * 100) / 100;
    return { revised, monthly, yearly: monthly * 12 };
  }
  function render() {
    const values = fields.map((el) => el.valueAsNumber);
    const [volume, count, fee, share] = values;
    if (
      !fields.every((el) => el.validity.valid) ||
      values.some((v) => !Number.isFinite(v)) ||
      ((volume === 0 || count === 0) && (volume !== 0 || count !== 0 || fee !== 0))
    ) {
      $("calc-result").textContent = "Check the four inputs";
      ["calc-current", "calc-new", "calc-year"].forEach((id) => {
        $(id).textContent = "—";
      });
      return;
    }
    const { revised, monthly, yearly } = calculateSavings(volume, count, fee, share);
    $("calc-result").textContent =
      monthly < 0
        ? money.format(-monthly) + " more per month"
        : monthly === 0
          ? "No estimated change"
          : money.format(monthly) + " less per month";
    $("calc-current").textContent = money.format(fee);
    $("calc-new").textContent = money.format(revised);
    $("calc-year").textContent = money.format(yearly);
  }
  form.addEventListener("input", render);
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    render();
  });
  render();
})();
