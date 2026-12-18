(function () {
  "use strict";
  const input = document.getElementById("faq-search");
  const lists = [...document.querySelectorAll(".faq-group")];
  const status = document.getElementById("faq-status");
  const empty = document.getElementById("faq-no-results");
  const topics = document.querySelector(".faq-nav");
  function search() {
    const query = input.value.toLowerCase().trim();
    const keys = query.split(/\s+/).filter(Boolean);
    let matches = 0;
    for (const group of lists) {
      let found = 0;
      for (const item of group.querySelectorAll(".faq-item")) {
        const yes = keys.every((word) => item.textContent.toLowerCase().includes(word));
        item.hidden = !yes;
        if (yes) found++;
      }
      group.hidden = found === 0;
      const topic = topics.querySelector('a[href="#' + group.id + '"]');
      if (topic) topic.hidden = group.hidden;
      matches += found;
    }
    topics.hidden = matches === 0;
    status.textContent =
      query && matches ? matches + " matching " + (matches === 1 ? "question" : "questions") : "";
    empty.hidden = matches > 0;
  }
  input.addEventListener("input", search);
  search();
})();
