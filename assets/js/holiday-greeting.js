(function () {
  const greeting = document.getElementById("holiday-greeting");
  if (!greeting || greeting.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      greeting.classList.add("holiday-animated");
      observer.disconnect();
    },
    { rootMargin: "0px 0px -9% 0px" },
  );
  observer.observe(greeting);
})();
