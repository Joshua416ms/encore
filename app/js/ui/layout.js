import { FIXED } from "./settings.js";

import { $ } from "../util.js";

const EDGE = 20;
export const SCALE_MIN = 0.8, SCALE_MAX = 1.8, SCALE_STEP = 0.1;
const INFO_MIN = 150;
const GAP = 14;

export const PRESETS = { tl: [0, 0], tr: [1, 0], bl: [0, 1], br: [1, 1] };
const HOLD_MS = 400;
const SLOP = 10;
const SNAP = 32;

const clamp01 = v => Math.min(1, Math.max(0, Number.isFinite(v) ? v : 0));

export function createLayout({ settings, save, onPositionChange }) {
  const root = document.documentElement;
  const widget = $("widget"), clock = $("clockBlock"), dock = $("dock"), area = $("safeArea");
  const slots = {};
  document.querySelectorAll(".slot").forEach(s => { slots[s.dataset.corner] = s; });
  let lum = null;

  function apply({ animate = false } = {}) {
    const s = settings;
    const vw = window.innerWidth, vh = window.innerHeight;
    const edge = vw <= 520 ? 12 : EDGE;

    const fitScale = (vw - 2 * edge) / FIXED.wWidth;
    const scale = Math.max(0.5, Math.min(s.wScale, fitScale));

    const width = Math.max(220, Math.min(FIXED.wWidth * scale, vw - 2 * edge));
    const pad = FIXED.wPad * scale;
    const inner = width - 2 * pad;

    const art = Math.max(40, Math.min(s.artSize * scale, inner, Math.round(vh * 0.6)));

    const artOn = !!s.artOn;
    const infoOn = !!s.infoOn || !artOn;

    const stacked = artOn && inner - art - GAP * scale < INFO_MIN * scale;

    widget.classList.toggle("no-art", !artOn);
    widget.classList.toggle("stacked", stacked);
    widget.classList.toggle("no-info", !infoOn);
    widget.classList.toggle("no-controls", !s.controlsOn);
    widget.classList.toggle("no-extras", !s.extrasOn);
    widget.classList.toggle("no-progress", !s.progressOn);
    widget.classList.toggle("no-album", !s.albumOn);
    root.classList.toggle("accent-white", s.accent === "white");

    const w = widget.style;
    w.setProperty("--w-width", width + "px");
    w.setProperty("--w-pad", pad + "px");
    w.setProperty("--w-blur", FIXED.wBlur + "px");
    w.setProperty("--art", art + "px");
    w.setProperty("--art-radius", FIXED.artRadius + "px");
    w.setProperty("--t", s.textScale * scale);
    w.setProperty("--s", scale);
    $("widgetSmaller").disabled = s.wScale <= SCALE_MIN + 0.001;
    $("widgetLarger").disabled = s.wScale >= SCALE_MAX - 0.001 || scale < s.wScale;

    root.style.setProperty("--clock-scale", s.clockSize);
    clock.hidden = !s.clockOn;
    $("today").hidden = !s.dateOn;

    root.style.setProperty("--wall-fade", s.wallFade + "s");
    root.style.setProperty("--wall-dim", s.wallDim);
    root.style.setProperty("--fg-size", s.fgSize);
    root.style.setProperty("--bg-blur", s.bgBlur + "px");
    root.style.setProperty("--bg-dim", s.bgDim);
    root.style.setProperty("--vignette", s.vignette);
    $("backdrop").classList.toggle("no-extend", !s.bgExtend);

    root.style.setProperty("--art-margin", s.artMargin + "vmin");
    $("artStage").classList.toggle("plain", s.artBg === "black");

    if (PRESETS[s.wPos]) [s.wX, s.wY] = PRESETS[s.wPos];
    placeDock(animate);
    applyTint();
  }

  function room() {
    const a = area.getBoundingClientRect(), d = dock.getBoundingClientRect();
    return { a, maxX: Math.max(0, a.width - d.width), maxY: Math.max(0, a.height - d.height) };
  }
  const moveDock = (x, y) => { dock.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`; };

  function placeDock(animate) {
    const s = settings;
    const { a, maxX, maxY } = room();
    const x = a.left + clamp01(s.wX) * maxX, y = a.top + clamp01(s.wY) * maxY;
    dock.classList.toggle("no-anim", !animate);
    dock.classList.toggle("above", clamp01(s.wY) > 0.5);
    dock.classList.toggle("left", clamp01(s.wX) < 0.5);
    moveDock(x, y);
    dock.classList.add("placed");
    placeClock(x, y);
  }
  dock.addEventListener("transitionend", e => { if (e.target === dock && e.propertyName === "transform") placeClock(); });

  if ("ResizeObserver" in window) new ResizeObserver(() => { if (!drag || !drag.armed) placeDock(false); }).observe(widget);

  function placeClock(targetX, targetY) {
    if (clock.hidden) return;
    const want = slots[settings.clockPos] || slots.tl;
    if (clock.parentElement !== want) want.append(clock);
    const r = widget.getBoundingClientRect(), d = dock.getBoundingClientRect();
    const w = targetX === undefined ? r
      : { left: targetX + (r.left - d.left), top: targetY + (r.top - d.top), right: targetX + (r.right - d.left), bottom: targetY + (r.bottom - d.top), width: r.width, height: r.height };
    const c = clock.getBoundingClientRect();
    const overlap = w.left < c.right && c.left < w.right && w.top < c.bottom && c.top < w.bottom;
    if (!overlap) return;
    const cx = w.left + w.width / 2, cy = w.top + w.height / 2;
    const far = (cy < innerHeight / 2 ? "b" : "t") + (cx < innerWidth / 2 ? "r" : "l");
    slots[far].append(clock);
  }

  const nearestCorner = () => (settings.wY < 0.5 ? "t" : "b") + (settings.wX < 0.5 ? "l" : "r");

  function applyTint() {
    const s = settings;
    const bright = lum ? (lum[nearestCorner()] ?? 0.5) : 0.4;
    const boost = Math.max(0, bright - 0.5) * 0.8;
    widget.style.setProperty("--w-tint", Math.min(0.9, s.wOpacity + boost).toFixed(3));
    const clockCorner = clock.parentElement && clock.parentElement.dataset ? clock.parentElement.dataset.corner : s.clockPos;
    const clockBright = lum ? (lum[clockCorner] ?? 0.5) : 0.4;
    clock.classList.toggle("on-bright", clockBright > 0.6);
  }

  let drag = null, frame = 0;
  widget.addEventListener("pointerdown", e => {
    if (!e.isPrimary || e.target.closest("button, a, .bar, input, select")) return;
    if (!document.body.classList.contains("mode-photos")) return;
    const d = { id: e.pointerId, sx: e.clientX, sy: e.clientY, armed: false };
    d.timer = setTimeout(() => {
      if (drag !== d) return;
      const r = dock.getBoundingClientRect();
      d.armed = true; d.ox = r.left; d.oy = r.top; d.x = r.left; d.y = r.top;
      dock.classList.add("lifted", "no-anim");
      try { widget.setPointerCapture(d.id); } catch {}
    }, HOLD_MS);
    drag = d;
  });

  window.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (!drag.armed) {
      if (Math.hypot(dx, dy) > SLOP) { clearTimeout(drag.timer); drag = null; }
      return;
    }
    const { a, maxX, maxY } = room();
    drag.x = Math.min(a.left + maxX, Math.max(a.left, drag.ox + dx));
    drag.y = Math.min(a.top + maxY, Math.max(a.top, drag.oy + dy));
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0;
      if (drag && drag.armed) moveDock(drag.x, drag.y);
    });
  });

  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    clearTimeout(d.timer);
    if (!d.armed) return;
    dock.classList.remove("lifted");
    const swallow = ev => { ev.stopPropagation(); ev.preventDefault(); };
    widget.addEventListener("click", swallow, { capture: true, once: true });
    setTimeout(() => widget.removeEventListener("click", swallow, { capture: true }), 350);
    if (e.type === "pointercancel") { placeDock(true); return; }

    const { a, maxX, maxY } = room();
    let fx = maxX ? (d.x - a.left) / maxX : 0.5, fy = maxY ? (d.y - a.top) / maxY : 0.5;
    let preset = "custom";
    for (const [name, [px, py]] of Object.entries(PRESETS)) {
      if (Math.abs((px - fx) * maxX) <= SNAP && Math.abs((py - fy) * maxY) <= SNAP) { preset = name; fx = px; fy = py; }
    }
    settings.wX = +clamp01(fx).toFixed(4);
    settings.wY = +clamp01(fy).toFixed(4);
    settings.wPos = preset;
    save();
    placeDock(true);
    applyTint();
    onPositionChange && onPositionChange(preset);
  }
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);

  let resizeTimer;
  window.addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => apply(), 120); });

  function resize(step) {
    const next = Math.round(Math.min(SCALE_MAX, Math.max(SCALE_MIN, settings.wScale + step)) * 10) / 10;
    if (next === settings.wScale) return;
    settings.wScale = next;
    save();
    widget.classList.add("resizing");
    apply();
    clearTimeout(resize.t);
    resize.t = setTimeout(() => { widget.classList.remove("resizing"); placeDock(true); }, 350);
  }
  $("widgetSmaller").addEventListener("click", e => { e.stopPropagation(); resize(-SCALE_STEP); });
  $("widgetLarger").addEventListener("click", e => { e.stopPropagation(); resize(SCALE_STEP); });

  return {
    apply,
    isDragging: () => !!(drag && drag.armed),
    setWallpaperInfo(info) { lum = info ? info.lum : null; applyTint(); },
  };
}
