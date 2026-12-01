import { $, el, OUT, IN, reducedMotion, armTwice } from "../util.js";
const placers = new WeakMap();
const resizeObs = new ResizeObserver(entries => entries.forEach(e => placers.get(e.target)?.()));

function roll(out, text, dir) {
  const arriving = out.querySelector("span:not([data-leaving])");
  if (reducedMotion() || (arriving && arriving.getAnimations().length)) {
    out.querySelectorAll("span[data-leaving]").forEach(s => s.remove());
    if (arriving) { arriving.textContent = text; return; }
  }
  const n = el("span", null, text);
  out.append(n);
  if (!arriving) return;
  if (reducedMotion()) { arriving.remove(); return; }
  arriving.dataset.leaving = "1";
  arriving.animate([{ transform: "none", opacity: 1 }, { opacity: 0, offset: .35 }, { transform: `translateY(${-dir * 9}px)`, opacity: 0 }],
    { duration: 110, easing: IN, fill: "forwards" }).onfinish = () => arriving.remove();
  n.animate([{ transform: `translateY(${dir * 9}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 200, easing: OUT });
}

export const DEFAULTS = {
  mode: "photos",
  wScale: 1, wPos: "tr", wX: 1, wY: 0,
  wOpacity: 0.38, artOn: true, artSize: 112,
  wallCollection: null, wallSecs: 300, wallOrder: "random", bgDim: 0.35, bgBlur: 20, kbOn: true, kbStrength: 0.05,
  nightMode: "auto",
  wakeOn: true,
};

export const FORCED = {
  wallFade: 2, fgSize: 0.8, bgExtend: true, vignette: 0, wallDim: 0,
  infoOn: true, textScale: 1, albumOn: true, controlsOn: false, extrasOn: false, progressOn: false, accent: "white",
  lyricsOn: true, lyricsOffset: 0,
  clockOn: false, dateOn: false, h24: false, clockSize: 1, clockPos: "tl",
  nightFrom: "22:00", nightTo: "07:00",
  artMargin: 14, artBg: "colors",
};

export const REMOVED = ["wallInterval", "wallPaused", "wallByPeriod", "autoMode", "autoPhotosAfter",
  "gearOn",
  "wWidth", "wHeight", "wPad", "wBlur", "artRadius"];

export const FIXED = { wWidth: 400, wHeight: 0, wPad: 14, wBlur: 24, artRadius: 8 };

export const WALL_STOPS = [0, 30, 45, 60, 90, 120, 180, 240, 300];
const secs = v => (!v ? "Never" : v < 60 ? `${v} s` : `${v / 60} min`);
const pct = v => `${Math.round(v * 100)}%`;

export const SCHEMA = {
  photos: [
    { key: "wallSecs", label: "Change photo every", type: "range", stops: WALL_STOPS, fmt: secs },
    { key: "wallOrder", label: "Order", type: "segmented", options: [["random", "Random"], ["sequential", "In order"]] },
    { key: "bgDim", label: "Background darkness", type: "range", min: 0, max: 0.8, step: 0.02, fmt: pct },
    { key: "bgBlur", label: "Background blur", type: "range", min: 0, max: 60, step: 2, fmt: v => `${v} px` },
    { key: "kbOn", label: "Slow pan and zoom", type: "switch" },
    { key: "kbStrength", label: "Pan and zoom amount", type: "range", min: 0.02, max: 0.1, step: 0.01, fmt: pct },
  ],
  music: [
    { key: "wOpacity", label: "Background darkness", type: "range", min: 0.1, max: 0.9, step: 0.02, fmt: pct },
    { key: "artOn", label: "Show album cover", type: "switch" },
    { key: "artSize", label: "Album cover size", type: "range", min: 48, max: 420, step: 4, fmt: v => `${v} px` },
  ],
  screen: [
    { key: "wakeOn", label: "Keep screen on", type: "switch", note: "Stays awake while Encore or Nightstand is open." },
    { key: "nightMode", label: "Night mode", type: "segmented", options: [["auto", "Schedule"], ["on", "On"], ["off", "Off"]] },
  ],
};

function renderRows(container, list, settings, onChange) {
  container.querySelectorAll(".seg").forEach(s => resizeObs.unobserve(s));
  container.textContent = "";
  for (const item of list) {
    const id = "set-" + item.key;
    let field = null;
    const row = el("div", "row" + (item.type === "range" ? " range" : item.type === "segmented" ? " seg-row" : ""));
    row.dataset.key = item.key;
    const label = el(item.type === "segmented" ? "span" : "label", "row-label", item.label);
    if (item.type !== "segmented") label.htmlFor = id;
    else label.id = id + "-label";
    row.append(label);
    let input;
    if (item.type === "switch") {
      input = el("input", "switch");
      input.type = "checkbox";
      input.setAttribute("role", "switch");
      input.checked = !!settings[item.key];
      input.addEventListener("change", () => onChange(item.key, input.checked));
      const sw = input, up = () => sw.classList.remove("press");
      sw.addEventListener("pointerdown", () => sw.classList.add("press"));
      ["pointerup", "pointerleave", "pointercancel"].forEach(t => sw.addEventListener(t, up));
    } else if (item.type === "segmented") {
      input = el("div", "seg");
      input.setAttribute("role", "radiogroup");
      input.setAttribute("aria-labelledby", id + "-label");
      const seg = input, ind = el("span", "ind");
      ind.setAttribute("aria-hidden", "true");
      seg.append(ind);
      let cur = null;
      const place = (b, animate) => {
        ind.hidden = !b;
        if (!b) return;
        const s = seg.getBoundingClientRect(), r = b.getBoundingClientRect();
        const L = r.left - s.left, R = s.right - r.right;
        const right = cur && r.left > cur.getBoundingClientRect().left;
        ind.style.transition = !animate || reducedMotion() ? "none" : right
          ? `right 240ms ${OUT}, left 300ms ${OUT} 70ms` : `left 240ms ${OUT}, right 300ms ${OUT} 70ms`;
        ind.style.left = L + "px";
        ind.style.right = R + "px";
        cur = b;
      };
      placers.set(seg, () => { if (!ind.getAnimations().length) place(seg.querySelector('button[aria-checked="true"]'), false); });
      resizeObs.observe(seg);
      for (const [v, t] of item.options) {
        const b = el("button", null, t);
        b.type = "button";
        b.setAttribute("role", "radio");
        b.setAttribute("aria-checked", String(settings[item.key] === v));
        b.addEventListener("click", () => {
          if (b === cur) return;
          input.querySelectorAll("button").forEach(x => x.setAttribute("aria-checked", String(x === b)));
          place(b, true);
          onChange(item.key, v);
        });
        input.append(b);
      }
    } else {
      input = el("input");
      input.type = "range";
      const value = () => (item.stops ? item.stops[Number(input.value)] : Number(input.value));
      if (item.stops) {
        input.min = 0; input.max = item.stops.length - 1; input.step = 1;
        const i = item.stops.indexOf(settings[item.key]);
        input.value = i < 0 ? item.stops.length - 1 : i;
      } else {
        input.min = item.min; input.max = item.max; input.step = item.step;
        input.value = settings[item.key];
      }
      const out = el("output", "roll"), first = el("span", null, item.fmt(value()));
      out.htmlFor = id;
      out.append(first);
      row.append(out);
      let shown = first.textContent, last = Number(input.value);
      const fill = () => {
        const p = (Number(input.value) - Number(input.min)) / (Number(input.max) - Number(input.min)) * 100;
        input.style.setProperty("--fill", p + "%");
      };
      const detent = item.stops ? buildDetents(input, item.stops.length) : null;
      if (detent) field = detent.el;
      else fill();
      input.addEventListener("input", () => {
        const v = value(), t = item.fmt(v), now = Number(input.value);
        if (t !== shown) { roll(out, t, now > last ? 1 : -1); shown = t; }
        last = now;
        if (detent) detent.update();
        else fill();
        onChange(item.key, v);
      });
    }
    input.id = id;
    field = field || input;
    row.append(field);
    container.append(row);
    placers.get(field)?.();
    if (item.note) container.append(el("p", "row-note", item.note));
  }
}

function buildDetents(input, n) {
  const wrap = el("div", "det");
  const track = el("div", "det-track"), fillEl = el("div", "det-fill");
  track.append(fillEl);
  const ticks = el("div", "det-ticks");
  for (let i = 0; i < n; i++) {
    const t = el("i");
    t.style.left = (i / (n - 1)) * 100 + "%";
    ticks.append(t);
  }
  const thumb = el("div", "det-thumb"), knob = el("div", "det-knob");
  thumb.append(knob);
  wrap.append(input, track, ticks, thumb);

  let idx = Number(input.value);
  const draw = () => {
    const p = idx / (n - 1);
    fillEl.style.transform = `scaleX(${p})`;
    thumb.style.left = `calc(${p} * (100% - 24px))`;
  };
  draw();
  return {
    el: wrap,
    update() {
      const i = Number(input.value);
      if (i === idx) return;
      idx = i;
      draw();
      if (!reducedMotion()) knob.animate([{ transform: "scale(1.2)" }, { transform: "scale(1)" }], { duration: 200, easing: OUT });
    },
  };
}

export function createSettings({ settings, onChange, client, isConnected, onConnect, onDisconnect, onOpen }) {
  const sheet = $("sheet");

  const GROUPS = [["rowsPhotos", SCHEMA.photos], ["rowsMusic", SCHEMA.music], ["rowsScreen", SCHEMA.screen]];
  function renderAll() {
    for (const [id, list] of GROUPS) renderRows($(id), list, settings, onChange);
  }

  function open() {
    renderAll();
    sync();
    sheet.classList.add("open");
    sheet.setAttribute("aria-hidden", "false");
    staggerRows();
    if (isConnected()) loadAccount();
    onOpen && onOpen(true);
  }
  function close() {
    if (!isOpen()) return;
    sheet.classList.remove("open");
    sheet.setAttribute("aria-hidden", "true");
    onOpen && onOpen(false);
  }
  const isOpen = () => sheet.classList.contains("open");

  function staggerRows() {
    if (reducedMotion()) return;
    const rows = GROUPS.flatMap(([id]) => [...$(id).querySelectorAll(".row")]);
    rows.forEach((r, i) => r.animate(
      [{ opacity: 0, transform: "translateX(12px)" }, { opacity: 1, transform: "none" }],
      { duration: 320, delay: 140 + Math.min(i, 10) * 28, easing: OUT, fill: "backwards" }));
  }

  $("gearBtn").addEventListener("click", e => { e.stopPropagation(); open(); });
  $("closeSheet").addEventListener("click", close);
  sheet.addEventListener("click", e => e.stopPropagation());

  function sync() {
    const connected = isConnected();
    $("connectFromSettings").hidden = connected;
    $("disconnectBtn").hidden = !connected;
    if (!connected) $("acctName").textContent = "Not connected";
  }

  async function loadAccount() {
    try {
      const me = await client.me();
      $("acctName").textContent = me.display_name || me.id || "Connected";
    } catch {
      $("acctName").textContent = "Connected";
    }
  }

  $("connectFromSettings").addEventListener("click", () => { close(); onConnect(); });

  $("disconnectBtn").addEventListener("click", armTwice($("disconnectBtn"), {
    label: "Disconnect", armedLabel: "Tap again to disconnect", onConfirm: () => { onDisconnect(); sync(); },
  }));

  const refresh = () => { if (isOpen()) renderAll(); };

  return { open, close, isOpen, sync, refresh };
}
