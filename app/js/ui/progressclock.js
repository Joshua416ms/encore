export function createProgressClock(playback) {
  const subs = new Set();
  let timer = null;

  function wake() {
    clearTimeout(timer);
    timer = null;
    if (document.hidden) return;
    const live = [...subs].filter(s => s.active());
    const s = playback.state;
    let next = 0;
    if (live.length && s && s.isPlaying && s.track) next = 1000 - (playback.position() % 1000) + 20;
    live.forEach(sub => sub.paint(next));
    if (next) timer = setTimeout(wake, next);
  }

  return { add(sub) { subs.add(sub); }, wake };
}

export function createMover(parts) {
  let shown = null;

  function seen(now) {
    if (!shown) return null;
    const k = shown.ms ? Math.min(1, (now - shown.at) / shown.ms) : 1;
    return shown.from + (shown.to - shown.from) * k;
  }
  function put(pos, dur, ms) {
    const pct = dur ? Math.min(100, Math.max(0, (pos / dur) * 100)) : 0;
    for (const [el, set] of parts) {
      el.style.transition = (ms ? `transform ${ms}ms linear, ` : "") + "background-color 1s";
      set(el, pct);
    }
  }

  return function paint(pos, dur, next, track, hard) {
    const now = performance.now(), was = seen(now);
    const fresh = shown && shown.track === track && now < shown.at + shown.ms + 1200;
    const snap = hard || !fresh || !dur || Math.abs(pos - was) > 1500;
    let from = pos, to = pos, ms = 0;
    if (next && dur && !hard) {
      to = Math.min(dur, pos + next);
      ms = next;
      if (!snap) { from = was; if (to < was) to = was; }
    }
    if (snap) {
      put(pos, dur, 0);
      if (ms) { parts[0][0].offsetWidth; put(to, dur, ms); }
    } else {
      put(to, dur, ms);
    }
    shown = { from, to, at: now, ms, track };
  };
}

export const slideFill = (el, pct) => { el.style.transform = `translateX(${pct - 100}%)`; };
