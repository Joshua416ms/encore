import { OUT, reducedMotion } from "../util.js";
const PAIR = ["artwork", "player"];

const BOX = { artwork: ".stage-art.on", player: ".pl-art" };
const IMG = { artwork: ".stage-art.on", player: ".pl-art-layer.on" };

export function createHandoff() {
  let flight = null;

  function end() {
    if (!flight) return;
    flight.anim.cancel();
    flight.el.remove();
    document.body.classList.remove("handoff");
    flight = null;
  }

  function prepare(from, to) {
    end();
    if (from === to || !PAIR.includes(from) || !PAIR.includes(to) || reducedMotion()) return null;
    const box = document.querySelector(BOX[from]), img = document.querySelector(IMG[from]);
    const src = img && (img.currentSrc || img.src);
    if (!box || !src || !img.complete || !img.naturalWidth) return null;
    const r1 = box.getBoundingClientRect();
    if (!r1.width) return null;
    return () => {
      const target = document.querySelector(BOX[to]), timg = document.querySelector(IMG[to]);
      if (!target || !timg || (timg.currentSrc || timg.src) !== src) return;
      const r2 = target.getBoundingClientRect();
      if (!r2.width) return;
      const el = document.createElement("img");
      el.className = "flight"; el.alt = ""; el.src = src;
      el.style.width = r1.width + "px"; el.style.height = r1.height + "px";
      document.body.appendChild(el);
      document.body.classList.add("handoff");
      const anim = el.animate([
        { transform: `translate(${r1.left}px,${r1.top}px)` },
        { transform: `translate(${r2.left}px,${r2.top}px) scale(${r2.width / r1.width})` },
      ], { duration: 600, easing: OUT, fill: "forwards" });
      flight = { el, anim };
      anim.onfinish = () => { if (flight && flight.anim === anim) end(); };
    };
  }

  return { prepare };
}
