import { CHOICES } from "../sleep.js";

import { $, el } from "../util.js";

export function createSleepButton(timer) {
  const btn = $("libSleep"), menu = $("sleepMenu"), left = $("libSleepLeft");
  let tick = null;

  function render() {
    const on = timer.active(), min = timer.minutesLeft();
    btn.classList.toggle("on", on);
    left.textContent = on ? `${min} min` : "";
    btn.setAttribute("aria-label", on ? `Sleep timer: ${min} minutes left` : "Sleep timer: off");
    clearInterval(tick);
    if (on) tick = setInterval(render, 15000);
    if (!menu.hidden) fillMenu();
  }

  function fillMenu() {
    menu.textContent = "";
    const on = timer.active();
    const item = (label, checked, act) => {
      const b = el("button", null, label);
      b.type = "button"; b.setAttribute("role", "menuitemradio");
      b.setAttribute("aria-checked", String(checked));
      b.addEventListener("click", e => { e.stopPropagation(); act(); closeMenu(); });
      menu.append(b);
    };
    item("Off", !on, () => timer.cancel());
    for (const m of CHOICES) item(`${m} minutes`, false, () => timer.set(m));
    if (on) {
      menu.append(el("p", "ends", "Ends at " + new Date(timer.endsAt()).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })));
    }
  }

  function openMenu() { fillMenu(); menu.hidden = false; btn.setAttribute("aria-expanded", "true"); }
  function closeMenu() { menu.hidden = true; btn.setAttribute("aria-expanded", "false"); }

  btn.addEventListener("click", e => { e.stopPropagation(); if (menu.hidden) openMenu(); else closeMenu(); });
  menu.addEventListener("click", e => e.stopPropagation());
  $("library").addEventListener("click", () => closeMenu());
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeMenu(); });

  render();
  return { render, closeMenu };
}
