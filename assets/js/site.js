"use strict";

document.documentElement.classList.add("js");

const nav = document.getElementById("site-primary-nav");
const menuToggle = document.getElementById("site-menu-toggle");
const navGroups = [...nav.querySelectorAll(".nav-group")];
const mobileNav = matchMedia("(max-width: 60rem)");

function closeGroups(except) {
  navGroups.forEach((group) => {
    if (group !== except) group.open = false;
  });
}

function closeMenu() {
  nav.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
  closeGroups();
}

menuToggle.addEventListener("click", () => {
  if (nav.classList.contains("is-open")) {
    closeMenu();
    return;
  }
  nav.classList.add("is-open");
  menuToggle.setAttribute("aria-expanded", "true");
});

navGroups.forEach((group) => {
  group.querySelector("summary").addEventListener("click", () => closeGroups(group));
});
nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenu();
});
document.addEventListener("click", (event) => {
  if (!nav.closest(".site-header").contains(event.target)) closeMenu();
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const openGroup = navGroups.find((group) => group.open);
  if (openGroup) {
    openGroup.open = false;
    openGroup.querySelector("summary").focus();
  } else if (nav.classList.contains("is-open")) {
    closeMenu();
    menuToggle.focus();
  }
});
mobileNav.addEventListener("change", closeMenu);

function mountTabs(container) {
  const list = container.querySelector("[data-tab-list]");
  const tabs = [...list.querySelectorAll("[data-tab]")];
  const panels = tabs.map((tab) => document.getElementById(tab.dataset.tab));
  if (panels.some((panel) => !panel)) return;
  const vertical = list.dataset.verticalFrom
    ? matchMedia("(min-width: " + list.dataset.verticalFrom + ")")
    : null;

  function select(index) {
    tabs.forEach((tab, position) => {
      const active = position === index;
      tab.tabIndex = active ? 0 : -1;
      tab.setAttribute("aria-selected", String(active));
      panels[position].hidden = !active;
    });
    if (list.scrollWidth > list.clientWidth) {
      const viewport = list.getBoundingClientRect();
      const tab = tabs[index].getBoundingClientRect();
      const distance = tab.left < viewport.left ? tab.left - viewport.left : Math.max(0, tab.right - viewport.right);
      list.scrollLeft += distance;
    }
  }

  list.setAttribute("role", "tablist");
  if (vertical) {
    const setOrientation = () =>
      list.setAttribute("aria-orientation", vertical.matches ? "vertical" : "horizontal");
    setOrientation();
    vertical.addEventListener("change", setOrientation);
  }
  tabs.forEach((tab, index) => {
    const panel = panels[index];
    tab.id = panel.id + "-tab";
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panel.id);
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    panel.tabIndex = 0;
    tab.addEventListener("click", () => select(index));
  });
  list.addEventListener("keydown", (event) => {
    const index = tabs.indexOf(event.target);
    if (index < 0) return;
    let next;
    switch (event.key) {
      case vertical?.matches ? "ArrowUp" : "ArrowLeft":
        next = (index + tabs.length - 1) % tabs.length;
        break;
      case vertical?.matches ? "ArrowDown" : "ArrowRight":
        next = (index + 1) % tabs.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = tabs.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    select(next);
    tabs[next].focus();
  });
  const tabFromHash = () => panels.findIndex((panel) => "#" + panel.id === location.hash);
  list.hidden = false;
  select(Math.max(0, tabFromHash()));
  window.addEventListener("hashchange", () => {
    const index = tabFromHash();
    if (index < 0) return;
    select(index);
    panels[index].scrollIntoView();
  });
}

document.querySelectorAll("[data-tabs]").forEach(mountTabs);

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
if ("IntersectionObserver" in window && !reducedMotion.matches && matchMedia("(min-width: 44rem)").matches) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -5% 0px" },
  );
  document.querySelectorAll("[data-reveal]").forEach((element) => {
    if (element.getBoundingClientRect().top < window.innerHeight) return;
    element.classList.add("will-reveal");
    observer.observe(element);
  });
}
