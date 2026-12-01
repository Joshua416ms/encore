import { createClient } from "./spotify/client.js";
import { isConnected } from "./spotify/auth.js";
import { ls, clientId } from "./util.js";

const KEY = "encore.sleepAt";
const VOL_KEY = "encore.sleepVol";
export const FADE_MS = 30000;
export const CHOICES = [15, 30, 45, 60];
const LATE_MS = 15 * 60000;

const wait = ms => new Promise(r => setTimeout(r, Math.max(0, ms)));
const endAt = () => { const v = Number(ls.get(KEY)); return v > 0 ? v : 0; };

export function createSleepTimer({ onSleep, onChange }) {
  const client = createClient(clientId);
  let loop = null, busy = false;

  function changed() { onChange && onChange(); ensureLoop(); }
  function ensureLoop() {
    if (endAt() && !loop) loop = setInterval(check, 1000);
    if (!endAt() && loop) { clearInterval(loop); loop = null; }
  }

  async function restoreVolume() {
    const v = Number(ls.get(VOL_KEY));
    ls.del(VOL_KEY);
    if (v > 0) await client.volume(v).catch(() => {});
  }

  function check() {
    const at = endAt();
    if (!at || busy) return;
    const left = at - Date.now();
    if (left < -LATE_MS) { ls.del(KEY); ls.del(VOL_KEY); changed(); return; }
    if (left <= FADE_MS) finish(at, left);
  }

  async function finish(at, left) {
    busy = true;
    try {
      if (isConnected()) {
        const p = await client.playback().catch(() => null);
        const dev = p && p.device;
        const canFade = p && p.is_playing && dev && dev.supports_volume !== false &&
                        typeof dev.volume_percent === "number" && dev.volume_percent > 0 && left > 3000;
        if (canFade) {
          const start = Number(ls.get(VOL_KEY)) || dev.volume_percent;
          ls.set(VOL_KEY, start);
          const steps = Math.max(1, Math.round(left / 3000));
          for (let i = 1; i <= steps; i++) {
            await wait(left / steps);
            if (endAt() !== at) return;
            await client.volume(start * (1 - i / steps)).catch(() => {});
          }
        } else {
          await wait(left);
          if (endAt() !== at) return;
        }
        const now = await client.playback().catch(() => null);
        if (now && now.is_playing) await client.pause().catch(() => {});
        await restoreVolume();
      } else {
        await wait(left);
        if (endAt() !== at) return;
      }
      ls.del(KEY);
      changed();
      onSleep && onSleep();
    } finally {
      busy = false;
    }
  }

  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") check(); });
  ensureLoop();
  check();

  return {
    set(minutes) { ls.set(KEY, Date.now() + minutes * 60000); changed(); },
    async cancel() {
      ls.del(KEY); changed();
      if (ls.get(VOL_KEY)) { await wait(600); await restoreVolume(); }
    },
    active: () => !!endAt() && endAt() > Date.now() - LATE_MS,
    endsAt: endAt,
    minutesLeft: () => { const at = endAt(); return at ? Math.max(0, Math.ceil((at - Date.now()) / 60000)) : 0; },
  };
}
