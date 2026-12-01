import { redirectUri, beginLogin, handleRedirect, isConnected, logout, canSignIn, missingScopes } from "./spotify/auth.js";
import { createClient } from "./spotify/client.js";
import { createPlayback } from "./spotify/playback.js";
import { createNowPlaying } from "./ui/nowplaying.js";
import { createSettings, DEFAULTS, FORCED, REMOVED, WALL_STOPS } from "./ui/settings.js";
import { createLayout } from "./ui/layout.js";
import { createPhotos } from "./ui/photos.js";
import { createWallpaperEngine } from "./wallpapers/engine.js";
import { createModes } from "./ui/modes.js";
import { createHandoff } from "./ui/handoff.js";
import { createArtMode } from "./ui/artmode.js";
import { createPlayerMode } from "./ui/playermode.js";
import { createLyricsMode } from "./ui/lyricsmode.js";
import { createLibrary } from "./ui/library.js";
import { createProgressClock } from "./ui/progressclock.js";
import { createSleepTimer } from "./sleep.js";
import { createSleepButton } from "./ui/sleepbutton.js";

import { $, ls, clientId, makeCanvas } from "./util.js";

const settings = { ...DEFAULTS, ...ls.getJSON("encore.settings", {}) };
let saveTimer;
const save = () => { clearTimeout(saveTimer); saveTimer = setTimeout(() => ls.setJSON("encore.settings", settings), 150); };
if (!WALL_STOPS.includes(settings.wallSecs)) settings.wallSecs = 300;
for (const k of REMOVED) delete settings[k];
Object.assign(settings, FORCED);
ls.setJSON("encore.settings", settings);

let toastTimer;
function toast(msg) {
  const t = $("toast");
  t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 2800);
}

function tickClock() {
  const d = new Date();
  const date = d.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
  $("clock").textContent = d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit", hour12: !settings.h24 });
  $("today").textContent = date;
  const h = d.getHours(), m = String(d.getMinutes()).padStart(2, "0");
  $("bigTime").textContent = settings.h24 ? `${String(h).padStart(2, "0")}:${m}` : `${h % 12 || 12}:${m}`;
  $("bigDate").textContent = date;
}
setInterval(() => { if (!document.hidden) tickClock(); }, 5000);

const toMin = t => { const [h, m] = String(t).split(":").map(Number); return (h || 0) * 60 + (m || 0); };
function isNight(d = new Date()) {
  if (settings.nightMode === "on") return true;
  if (settings.nightMode === "off") return false;
  const now = d.getHours() * 60 + d.getMinutes(), a = toMin(settings.nightFrom), b = toMin(settings.nightTo);
  return a <= b ? now >= a && now < b : now >= a || now < b;
}
function applyNight() { document.documentElement.classList.toggle("night", isNight()); }

let syncing = Promise.resolve();
function syncCollection(force = false) {
  syncing = syncing.then(async () => {
    const want = settings.wallCollection;
    if (force || want !== engine.collection) { try { await engine.setCollection(want); } catch {  } }
    updateEmpty();
  });
  return syncing;
}

const layout = createLayout({ settings, save, onPositionChange: () => settingsUI.sync() });

const engine = createWallpaperEngine({
  layers: [$("wpA"), $("wpB")],
  getSettings: () => settings,
  onShow(info) {
    layout.setWallpaperInfo(info);
    photos.markCurrent(info && info.key);
    updateEmpty();
  },
});
const photos = createPhotos({ settings, save, engine, toast, onCollectionChange: force => syncCollection(force) });

function updateEmpty() {
  const has = engine.count > 0;
  $("emptyHint").hidden = has;
  document.body.classList.toggle("has-photos", has);
}

const client = createClient(clientId);
const showsPosition = () => ["mode-player", "mode-lyrics", "lib-open"].some(c => document.body.classList.contains(c));
const playback = createPlayback(client, (state, err) => {
  if (err && err.reason === "NOT_CONNECTED" && !isConnected()) {
    setConnected(false);
    toast("Your Spotify session ended. Connect again to continue.");
    return;
  }
  nowPlaying.render(state, err);
  player.render(state, err);
  library.render(state);
  progress.wake();
  lyrics.sync();
  if (settingsUI.isOpen()) settingsUI.sync();
}, showsPosition);
const progress = createProgressClock(playback);

let artAccent = null;
function applyAccent() {
  const root = document.documentElement;
  if (settings.accent === "art") root.style.setProperty("--accent", artAccent || "#1ed760");
  else root.style.removeProperty("--accent");
}
const artMode = createArtMode({ onAccent: c => { artAccent = c; applyAccent(); } });
const lyrics = createLyricsMode({ playback, clock: progress, settings, onAvailability: lyricsAvailability });
let lastTrack = null;
const nowPlaying = createNowPlaying(playback, {
  clock: progress,
  onTrack: t => { lastTrack = t; artMode.update(t, true); player.update(t, true); lyrics.update(t); library.onTrack(); },
});
const player = createPlayerMode({ playback, clock: progress, isPremiumBlocked: () => nowPlaying.premiumBlocked });

const library = createLibrary({ client, playback, clock: progress, toast, missingScopes, onReconnect: () => openConnect() });

let returnToLyrics = false;
function lyricsAvailability(has) {
  if (has && returnToLyrics && modes.mode === "artwork") modes.set("lyrics", "auto");
  else modes.refresh();
}

const modes = createModes({
  settings, save,
  isDragging: () => layout.isDragging(),
  hasLyrics: () => lyrics.has,
  isPanelOpen: () => library.isOpen(),
  handoff: createHandoff(),
  onVertical(dir) {
    if (settingsUI.isOpen() || !$("connect").hidden) return;
    if (library.isOpen()) { if (dir === "up") library.close(); return; }
    if (dir === "down") { if (isConnected()) library.open(); else openConnect(); }
    else goNightstand();
  },
  onModeChange(mode, source, requested) {
    document.body.classList.remove("ui");
    if (source === "user" || mode !== "artwork") returnToLyrics = false;
    if (requested === "lyrics" && mode === "artwork" && settings.lyricsOn) returnToLyrics = true;
    if (mode === "lyrics") lyrics.refresh();
    progress.wake();
    if (showsPosition()) playback.hurry();
  },
});

const WALL_KEYS = ["wallSecs", "wallOrder"];
let blurTimer;
const settingsUI = createSettings({
  settings, client, isConnected,
  onChange(key, value) {
    settings[key] = value;
    save();
    layout.apply();
    if (WALL_KEYS.includes(key)) engine.reschedule();
    if (key === "kbOn" || key === "kbStrength") syncCollection(true);
    if (key === "bgBlur") { clearTimeout(blurTimer); blurTimer = setTimeout(() => syncCollection(true), 350); }
    if (key === "nightMode") applyNight();
    if (key === "wakeOn") updateWake();
    progress.wake();
  },
  onOpen(open) { if (open) photos.render(); else photos.release(); },
  onConnect: () => openConnect(),
  onDisconnect() { logout(); playback.stop(); nowPlaying.setPremiumBlocked(false); library.close(); library.reset(); setConnected(false); },
});

function setConnected(on) {
  $("widget").classList.toggle("disconnected", !on);
  $("widgetConnect").hidden = on;
  if (!on) { artMode.update(null, false); player.update(null, false); player.render(null); lyrics.update(null); }
  if (on && !document.hidden) playback.start();
  if (!on) playback.stop();
}

const REDIRECT = redirectUri();
$("redirectUri").textContent = REDIRECT;
async function copyRedirect(codeEl) {
  try { await navigator.clipboard.writeText(REDIRECT); toast("Redirect URI copied"); }
  catch {
    const r = document.createRange(); r.selectNodeContents(codeEl);
    const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    toast("Selected. Copy it from the menu.");
  }
}
$("copyRedirect").onclick = () => copyRedirect($("redirectUri"));

function openConnect(error) {
  $("connect").hidden = false;
  $("clientId").value = clientId();
  if (!canSignIn()) error = "Spotify sign-in needs a secure address (https://, or http://127.0.0.1 while testing).";
  $("connectError").hidden = !error;
  $("connectError").textContent = error || "";
}
const closeConnect = () => { $("connect").hidden = true; };
$("openConnect").addEventListener("click", e => { e.stopPropagation(); openConnect(); });
$("closeConnect").addEventListener("click", closeConnect);
$("connect").addEventListener("click", e => { e.stopPropagation(); if (e.target === $("connect")) closeConnect(); });

async function connect() {
  const id = $("clientId").value.trim();
  if (!/^[0-9a-f]{32}$/i.test(id)) {
    $("connectError").hidden = false;
    $("connectError").textContent = "That doesn't look like a Client ID. It's 32 letters and numbers, shown on your app's page in the Spotify dashboard.";
    return;
  }
  ls.set("encore.spotify.clientId", id);
  $("connectBtn").disabled = true;
  try { await beginLogin(id); }
  catch { $("connectBtn").disabled = false; openConnect("Couldn't start Spotify sign-in on this browser."); }
}
$("connectBtn").addEventListener("click", connect);
$("clientId").addEventListener("keydown", e => { if (e.key === "Enter") connect(); });

$("openPhotos").addEventListener("click", e => { e.stopPropagation(); settingsUI.open(); });

$("wpPrev").addEventListener("click", e => { e.stopPropagation(); engine.prev(); showUI(); });
$("wpNext").addEventListener("click", e => { e.stopPropagation(); engine.next(); showUI(); });

let uiTimer;
function showUI() {
  document.body.classList.add("ui");
  clearTimeout(uiTimer);
  uiTimer = setTimeout(() => { if (!settingsUI.isOpen()) document.body.classList.remove("ui"); }, 4000);
}
function hideUI() { clearTimeout(uiTimer); document.body.classList.remove("ui"); }
document.addEventListener("click", e => {
  if (modes.justSwiped()) return;
  if (settingsUI.isOpen() && !e.target.closest("#sheet")) { settingsUI.close(); return; }
  const bare = !e.target.closest("button, a, input, select, textarea, #widget, #dots, #library, #connect, .bar");
  if (bare && document.body.classList.contains("ui")) hideUI(); else showUI();
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") { settingsUI.close(); closeConnect(); library.close(); }
  if (e.target.closest("input, select, textarea, .bar")) return;
  if (e.key === "ArrowRight") modes.step(1);
  if (e.key === "ArrowLeft") modes.step(-1);
  if (e.key === "ArrowDown") engine.next();
  if (e.key === "ArrowUp") engine.prev();
  if (e.key === " " && isConnected() && !e.target.closest("button")) { e.preventDefault(); playback.togglePlay(); }
});

let wake = null, wakeWarned = false;
const wakeWanted = () => !asleep && (settings.wakeOn || sleep.active());
async function requestWake() {
  if (!wakeWanted() || wake) return;
  if (!("wakeLock" in navigator)) {
    if (!wakeWarned) { wakeWarned = true; toast("This browser can't keep the screen on. Set Auto-Lock to Never instead."); }
    return;
  }
  try {
    wake = await navigator.wakeLock.request("screen");
    wake.addEventListener("release", () => { wake = null; });
    if (!wakeWanted()) releaseWake();
  } catch {
    if (navigator.userActivation && navigator.userActivation.isActive && !wakeWarned) {
      wakeWarned = true; toast("The iPad didn't allow Encore to keep the screen on.");
    }
  }
}
function releaseWake() { if (wake) { wake.release().catch(() => {}); wake = null; } }
const updateWake = () => { if (wakeWanted()) requestWake(); else releaseWake(); };
document.addEventListener("pointerdown", requestWake);

let asleep = false;
const sleep = createSleepTimer({
  onChange: () => queueMicrotask(() => { sleepButton.render(); updateWake(); }),
  onSleep() {
    asleep = true;
    library.close(); settingsUI.close();
    $("sleepScreen").classList.add("on");
    releaseWake(); engine.stop(); playback.stop();
    tellNightstand();
  },
});
const sleepButton = createSleepButton(sleep);
function wakeUp(e) {
  e.preventDefault(); e.stopPropagation();
  if (!asleep) return;
  asleep = false;
  $("sleepScreen").classList.remove("on");
  tickClock(); requestWake(); if (!nsUp()) engine.start();
  tellNightstand();
  if (isConnected()) playback.start();
}
$("sleepScreen").addEventListener("click", wakeUp);

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    tickClock();
    if (asleep) return;
    requestWake(); if (!nsUp()) engine.start();
    layout.apply();
    applyNight();
    if (isConnected()) playback.start();
  } else {
    engine.stop(); playback.stop();
  }
});

function makeTouchIcon() {
  try {
    const c = makeCanvas(180, 180);
    const g = c.getContext("2d");
    const grad = g.createLinearGradient(0, 0, 180, 180);
    grad.addColorStop(0, "#2f3a33"); grad.addColorStop(1, "#07080a");
    g.fillStyle = grad; g.fillRect(0, 0, 180, 180);
    g.fillStyle = "rgba(255,255,255,.14)"; g.beginPath(); g.roundRect(84, 26, 74, 50, 12); g.fill();
    g.fillStyle = "#f5f5f7"; g.beginPath(); g.moveTo(112, 40); g.lineTo(112, 62); g.lineTo(130, 51); g.closePath(); g.fill();
    const link = document.createElement("link");
    link.rel = "apple-touch-icon"; link.href = c.toDataURL("image/png");
    document.head.append(link);
  } catch {}
}

const nsFrame = $("nsFrame");
const nsUp = () => document.documentElement.classList.contains("ns-up");
function tellNightstand() {
  try { nsFrame.contentWindow.postMessage({ type: "encore", shown: nsUp(), asleep }, location.origin); } catch {}
}
function setNightstand(up) {
  const root = document.documentElement;
  root.classList.toggle("ns-up", up);
  ls.set("standby.app", up ? "nightstand" : "encore");
  nsFrame.setAttribute("aria-hidden", String(!up));
  for (const el of document.body.children) if (el !== nsFrame && el.id !== "sleepScreen" && el.tagName !== "SCRIPT") el.inert = up;
  tellNightstand();
  if (up) {
    document.body.classList.remove("ui");
    engine.stop();
    try { nsFrame.contentWindow.focus(); } catch {}
  } else {
    if (!asleep && !document.hidden) engine.start();
    nsFrame.blur(); window.focus();
  }
}
function goNightstand() { setNightstand(true); }
window.addEventListener("message", e => {
  if (e.source !== nsFrame.contentWindow || e.origin !== location.origin) return;
  if (!e.data || e.data.type !== "nightstand") return;
  if (e.data.close && nsUp()) setNightstand(false);
  if (typeof e.data.wakeOn === "boolean") {
    settings.wakeOn = e.data.wakeOn;
    save();
    updateWake();
    settingsUI.refresh();
  }
});
nsFrame.addEventListener("load", tellNightstand);

setInterval(() => { if (!document.hidden) applyNight(); }, 60000);

(async function start() {
  applyNight();
  applyAccent();
  modes.set(settings.mode, "auto");
  layout.apply();
  tickClock();
  makeTouchIcon();
  if (nsUp()) setNightstand(true);
  else ls.set("standby.app", "encore");
  requestWake();
  const id = clientId();
  const result = await handleRedirect(id);
  if (result && result.error) { setConnected(false); openConnect(result.error); }
  else if (isConnected() && id) { setConnected(true); if (result && result.ok) toast("Spotify connected"); }
  else setConnected(false);

  await syncCollection(true);
  if (!nsUp()) engine.start();
  updateEmpty();
})();
