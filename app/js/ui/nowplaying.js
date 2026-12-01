import { createMover, slideFill } from "./progressclock.js";

import { $, spotifyLink } from "../util.js";

export function formatTime(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

export function crossfader(a, b, { onHasImage, prepare, delay = 0, delayFirst = false } = {}) {
  let front = a, current = undefined, ticket = 0;
  return async url => {
    if (url === current) return;
    current = url;
    const mine = ++ticket;
    if (!url) {
      a.classList.remove("on"); b.classList.remove("on");
      onHasImage && onHasImage(false);
      return;
    }
    const back = front === a ? b : a;
    back.src = url;
    await Promise.all([
      back.decode().catch(() => {  }),
      prepare && prepare(url, () => mine === ticket),
    ]);
    if (mine !== ticket) return;
    if (delay && (delayFirst || front.classList.contains("on"))) {
      await new Promise(r => setTimeout(r, delay));
      if (mine !== ticket) return;
    }
    back.classList.add("on");
    front.classList.remove("on");
    front = back;
    onHasImage && onHasImage(true);
  };
}

const DEVICE_LABEL = { Computer: "Computer", Smartphone: "Phone", Tablet: "iPad", Speaker: "Speaker", TV: "TV", AVR: "Receiver", STB: "TV box", AudioDongle: "Cast device", GameConsole: "Console", CastVideo: "Cast device", CastAudio: "Cast speaker", Automobile: "Car" };

export function statusMessage(err) {
  if (!err) return "";
  switch (err.reason) {
    case "PREMIUM_REQUIRED": return "Playback controls need Spotify Premium. Song info will keep updating.";
    case "NO_ACTIVE_DEVICE": return "No Spotify device is active. Start playing in the Spotify app, or pick a device in Settings.";
    case "OFFLINE": return "No internet connection. Encore will reconnect on its own.";
    case "RATE_LIMITED": return "Spotify asked Encore to slow down. Updates resume in a few seconds.";
    case "RESTRICTED": return "This device can't be controlled from other apps.";
    case "UNKNOWN": return "Spotify couldn't do that right now.";
  }
  if (err.status === 403) return "Spotify didn't allow that action on this device or track.";
  if (err.status >= 500) return "Spotify is having trouble right now. Retrying.";
  return err.message || "Something went wrong talking to Spotify.";
}

export function createNowPlaying(playback, opts = {}) {
  const art = crossfader($("artA"), $("artB"), { onHasImage: has => $("artWrap").classList.toggle("has", has) });
  let currentTrackId = undefined;
  let premiumBlocked = false;

  const buttons = wireControls({ play: "playBtn", prev: "prevBtn", next: "nextBtn", shuffle: "shuffleBtn", repeat: "repeatBtn" }, playback);
  tapForFullText($("meta"));

  const isLocked = () => premiumBlocked;
  const seek = createSeekBar({ bar: $("bar"), fill: $("barFill"), rail: $("barRail"), elapsed: $("elapsed"), remaining: $("remaining") },
    playback, isLocked, opts.clock);

  function render(state, err) {
    if (err && err.reason === "PREMIUM_REQUIRED") premiumBlocked = true;
    const t = state && state.track;

    const id = t ? t.id : null;
    if (id !== currentTrackId) {
      const meta = $("meta");
      const apply = () => {
        $("title").textContent = t ? t.title : "Nothing playing";
        $("artist").textContent = t ? t.artists : "Start something in Spotify and it will appear here.";
        $("album").textContent = t ? t.album : "";
        document.title = t ? `${t.title} · ${t.artists}` : "Encore";
        meta.classList.remove("swap", "full");
      };
      if (currentTrackId === undefined) apply();
      else { meta.classList.add("swap"); setTimeout(apply, 260); }
      currentTrackId = id;
    }
    art(t ? t.image : null);
    opts.onTrack && opts.onTrack(t || null);
    $("openSpotify").href = spotifyLink(t);

    const dev = state && state.device;
    $("deviceName").textContent = dev ? `Playing on ${dev.name}` : "No active device";
    $("device").title = dev ? (DEVICE_LABEL[dev.type] || dev.type) : "";

    const restricted = !!(dev && dev.restricted);
    paintControls(buttons, state, premiumBlocked || restricted);
    seek.bar.classList.toggle("locked", !seek.canSeek());

    let msg = controlsMessage(err, premiumBlocked, restricted);
    if (!msg && state && !t && dev) msg = `${dev.name} is connected but nothing is queued. Press play or start something in Spotify.`;
    if (!msg && !state) msg = "No Spotify device is active. Start playing in the Spotify app, or pick a device in Settings.";
    $("status").hidden = !msg;
    $("status").textContent = msg;
  }

  return { render, setPremiumBlocked(v) { premiumBlocked = v; }, get premiumBlocked() { return premiumBlocked; } };
}

export function controlsMessage(err, premium, restricted) {
  if (err && err.reason !== "NOT_CONNECTED") return statusMessage(err);
  if (premium) return statusMessage({ reason: "PREMIUM_REQUIRED" });
  if (restricted) return statusMessage({ reason: "RESTRICTED" });
  return "";
}

export function wireControls(ids, playback) {
  const b = Object.fromEntries(Object.entries(ids).map(([k, id]) => [k, $(id)]));
  b.play.onclick = () => playback.togglePlay();
  b.next.onclick = () => playback.next();
  b.prev.onclick = () => playback.previous();
  b.shuffle.onclick = () => playback.toggleShuffle();
  b.repeat.onclick = () => playback.cycleRepeat();
  return b;
}

export function tapForFullText(meta, { stopPropagation = false } = {}) {
  const toggle = e => { if (stopPropagation) e.stopPropagation(); meta.classList.toggle("full"); };
  meta.addEventListener("click", toggle);
  meta.addEventListener("keydown", e => { if (e.key === "Enter") toggle(e); });
}

export const noTrackMessage = (track, connected, notConnected) =>
  !connected ? notConnected : !track ? "Nothing is playing on Spotify." : "";

export function paintControlsLook({ play, shuffle, repeat }, state) {
  const playing = !!(state && state.isPlaying);
  play.classList.toggle("playing", playing);
  play.setAttribute("aria-label", playing ? "Pause" : "Play");
  shuffle.setAttribute("aria-pressed", String(!!(state && state.shuffle)));
  shuffle.classList.toggle("on", !!(state && state.shuffle));
  const mode = state ? state.repeat : "off";
  repeat.classList.toggle("on", mode !== "off");
  repeat.classList.toggle("repeat-one", mode === "track");
  repeat.setAttribute("aria-label", `Repeat: ${mode === "track" ? "this song" : mode === "context" ? "on" : "off"}`);
}

export function paintControls(buttons, state, locked) {
  const { play, prev, next, shuffle, repeat } = buttons;
  const t = state && state.track, d = (state && state.disallows) || {};
  paintControlsLook(buttons, state);
  play.disabled = locked || (state && state.isPlaying ? !!d.pausing : !!(t && d.resuming));
  prev.disabled = locked || !t || !!d.skipping_prev;
  next.disabled = locked || !t || !!d.skipping_next;
  shuffle.disabled = locked || !t || !!d.toggling_shuffle;
  repeat.disabled = locked || !t || !!(d.toggling_repeat_context && d.toggling_repeat_track);
}

export function createSeekBar({ bar, fill, rail, elapsed, remaining }, playback, isLocked, clock) {
  let dragging = false, dragRatio = 0;
  const move = createMover([[fill, slideFill], [rail, slideFill]]);

  function canSeek() {
    const s = playback.state;
    return !!(s && s.track && s.track.duration && !isLocked() && !s.disallows.seeking && !(s.device && s.device.restricted));
  }
  function ratioAt(x) {
    const r = bar.getBoundingClientRect();
    return Math.min(1, Math.max(0, (x - r.left) / r.width));
  }
  bar.addEventListener("pointerdown", e => {
    if (!canSeek()) return;
    dragging = true; dragRatio = ratioAt(e.clientX);
    bar.classList.add("drag"); bar.setPointerCapture(e.pointerId);
    paint(0);
    e.stopPropagation();
  });
  bar.addEventListener("pointermove", e => { if (dragging) { dragRatio = ratioAt(e.clientX); paint(0); } });
  bar.addEventListener("pointerup", e => {
    if (!dragging) return;
    dragging = false; bar.classList.remove("drag");
    const s = playback.state;
    if (s && s.track) playback.seek(dragRatio * s.track.duration);
    e.stopPropagation();
  });
  bar.addEventListener("pointercancel", () => { dragging = false; bar.classList.remove("drag"); clock.wake(); });
  bar.addEventListener("click", e => e.stopPropagation());
  bar.addEventListener("keydown", e => {
    if (!canSeek()) return;
    const step = e.key === "ArrowRight" ? 10000 : e.key === "ArrowLeft" ? -10000 : 0;
    if (step) { e.preventDefault(); playback.seek(playback.position() + step); }
  });

  function paint(next) {
    const s = playback.state;
    const dur = s && s.track ? s.track.duration : 0;
    const pos = dragging ? dragRatio * dur : playback.position();
    move(pos, dur, next, s && s.track ? s.track.id : null, dragging);
    bar.setAttribute("aria-valuenow", dur ? Math.round(Math.min(100, (pos / dur) * 100)) : 0);
    elapsed.textContent = formatTime(dur ? pos : 0);
    remaining.textContent = dur ? "-" + formatTime(dur - pos) : "0:00";
  }
  clock.add({ active: () => !dragging && bar.offsetParent !== null, paint });

  return { bar, canSeek };
}
