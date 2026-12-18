(function () {
  const input = document.getElementById("integration-search"),
    kind = document.getElementById("integration-kind"),
    groups = [...document.querySelectorAll(".integration-group")],
    status = document.getElementById("integration-status");
  function filter() {
    const keys = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let total = 0;
    for (const group of groups) {
      let visible = 0;
      for (const card of group.querySelectorAll(".integration-card")) {
        const show =
          (kind.value === "all" || card.dataset.kind === kind.value) &&
          keys.every((k) => card.textContent.toLowerCase().includes(k));
        card.hidden = !show;
        if (show) visible++;
      }
      group.hidden = visible === 0;
      total += visible;
    }
    status.textContent =
      total === 0
        ? "No matches. Try another search or connection type."
        : total + " " + (total === 1 ? "integration" : "integrations");
  }
  input.addEventListener("input", filter);
  kind.addEventListener("change", filter);
  filter();
})();
