export const ALL_MODES = ["photos", "artwork", "player", "lyrics", "clock"];
const STAGE = { artwork: ".art-stage", player: ".player-stage", lyrics: ".lyrics-stage", clock: ".clock-stage" };

const NO_SWIPE = "button, a, input, select, textarea, label, .bar, #sheet, #connect, .dots, .w-size, #sleepScreen";
const NO_VSWIPE = "input, select, textarea, .bar, #sheet, #connect, .w-size, .lib-scroll, .sleep-menu, #sleepScreen";
const ENTER_MS = 700;
const EDGE_ZONE = 56;
const MIN_DISTANCE = 60;
const MAX_TIME = 700;

export function createModes({ settings, save, isDragging, hasLyrics, onModeChange, onVertical, isPanelOpen, handoff }) {
  const body = document.body;
  const dots = [...document.querySelectorAll("#dots button")];
  let swipe = null, swipedAt = 0, enterTimer = 0;

  const available = () => ALL_MODES.filter(m => m !== "lyrics" || (settings.lyricsOn && hasLyrics()));

  function set(mode, source = "user") {
    const list = available(), requested = mode;
    if (!list.includes(mode)) mode = mode === "lyrics" ? "artwork" : "photos";
    const from = ALL_MODES.find(m => body.classList.contains("mode-" + m));
    const fly = handoff && from ? handoff.prepare(from, mode) : null;
    if (from !== mode) {
      document.querySelectorAll(".leaving").forEach(s => s.classList.remove("leaving"));
      if (STAGE[from]) document.querySelector(STAGE[from]).classList.add("leaving");
      body.classList.toggle("screen-swap", !!STAGE[from]);
      enter(STAGE[mode] && document.querySelector(STAGE[mode]));
    }
    for (const m of ALL_MODES) body.classList.toggle("mode-" + m, m === mode);
    fly && fly();
    dots.forEach(d => {
      d.hidden = !list.includes(d.dataset.mode);
      d.setAttribute("aria-current", String(d.dataset.mode === mode));
    });
    const changed = settings.mode !== mode;
    if (changed) { settings.mode = mode; save(); }
    onModeChange && onModeChange(mode, source, requested);
  }

  function enter(stage) {
    clearTimeout(enterTimer);
    document.querySelectorAll(".entering").forEach(s => s.classList.remove("entering"));
    if (!stage) return;
    void stage.offsetWidth;
    stage.classList.add("entering");
    enterTimer = setTimeout(() => stage.classList.remove("entering"), ENTER_MS);
  }

  function step(dir) {
    const list = available(), i = list.indexOf(settings.mode) + dir;
    if (i >= 0 && i < list.length) set(list[i], "user");
  }

  dots.forEach(d => d.addEventListener("click", e => { e.stopPropagation(); set(d.dataset.mode, "user"); }));

  document.addEventListener("pointerdown", e => {
    if (!e.isPrimary) { swipe = null; return; }
    const inEdge = e.clientY < EDGE_ZONE || e.clientY > window.innerHeight - EDGE_ZONE;
    swipe = {
      x: e.clientX, y: e.clientY, t: Date.now(), id: e.pointerId,
      h: !e.target.closest(NO_SWIPE) && !(isPanelOpen && isPanelOpen()),
      v: !inEdge && !e.target.closest(NO_VSWIPE),
    };
    if (!swipe.h && !swipe.v) swipe = null;
  });
  document.addEventListener("pointerup", e => {
    if (!swipe || e.pointerId !== swipe.id) return;
    const s = swipe; swipe = null;
    if (isDragging()) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (Date.now() - s.t >= MAX_TIME) return;
    const horizontal = Math.abs(dx) > MIN_DISTANCE && Math.abs(dx) > Math.abs(dy) * 1.5;
    const vertical = Math.abs(dy) > MIN_DISTANCE && Math.abs(dy) > Math.abs(dx) * 1.5;
    if (horizontal && s.h) {
      swipedAt = Date.now();
      step(dx < 0 ? 1 : -1);
    } else if (vertical && s.v && onVertical) {
      swipedAt = Date.now();
      onVertical(dy > 0 ? "down" : "up");
    }
  });
  document.addEventListener("click", e => {
    if (Date.now() - swipedAt < 400 && e.target.closest("button, a")) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  document.addEventListener("pointercancel", () => { swipe = null; });

  return {
    set, step, available,
    refresh: () => set(settings.mode, "auto"),
    get mode() { return settings.mode; },
    justSwiped: () => Date.now() - swipedAt < 400,
  };
}
