import { getLyrics } from "../lyrics/lrclib.js";

import { $, spotifyLink } from "../util.js";

export function createLyricsMode({ playback, clock, settings, onAvailability }) {
  const view = $("lyricsView"), list = $("lyricsLines");
  let trackId, data = { status: "none" }, current = -2, ticket = 0, has = false, loading = false;

  function setHas(v) {
    if (v === has) return;
    has = v;
    onAvailability && onAvailability(has);
  }

  async function update(track) {
    const id = track && settings.lyricsOn ? track.id : null;
    if (id === trackId) return;
    trackId = id;
    const mine = ++ticket;
    if (!id) { loading = false; data = { status: "none" }; list.textContent = ""; setHas(false); return; }
    loading = true;
    const d = await getLyrics(track).catch(() => ({ status: "none" }));
    if (mine !== ticket) return;
    loading = false;
    data = d;
    current = -2;
    list.style.transform = "";
    $("lyricsTitle").textContent = `${track.title} · ${track.artists}`;
    $("lyricsLogo").href = spotifyLink(track);
    render();
  }

  function render() {
    list.textContent = "";
    list.classList.toggle("plain", data.status === "plain");
    const lines = data.status === "synced" ? data.lines.map(l => l.text)
      : data.status === "plain" ? data.plain.split(/\r?\n/) : [];
    for (const text of lines) {
      const li = document.createElement("li");
      li.textContent = text || "♪";
      list.append(li);
    }
    setHas(lines.length > 0);
    tick(true);
  }

  function lineAt(ms) {
    const L = data.lines;
    let lo = 0, hi = L.length - 1, ans = -1;
    while (lo <= hi) { const mid = (lo + hi) >> 1; if (L[mid].t <= ms) { ans = mid; lo = mid + 1; } else hi = mid - 1; }
    return ans;
  }

  const onScreen = () => document.body.classList.contains("mode-lyrics") && !document.hidden;

  let lineTimer = null;
  function tick(force) {
    clearTimeout(lineTimer);
    if (loading || (!force && !onScreen())) return;
    const pos = playback.position() + (settings.lyricsOffset || 0) * 1000;
    if (data.status === "synced") {
      const i = lineAt(pos);
      if (i !== current || force) {
        current = i;
        [...list.children].forEach((li, k) => { li.classList.toggle("on", k === i); li.classList.toggle("past", k < i); });
        const li = list.children[Math.max(0, i)];
        if (li) list.style.transform = `translateY(${Math.round(view.clientHeight * 0.42 - (li.offsetTop + li.offsetHeight / 2))}px)`;
      }
      const s = playback.state, nextLine = data.lines[i + 1];
      if (nextLine && s && s.isPlaying && onScreen()) lineTimer = setTimeout(() => tick(false), Math.max(50, nextLine.t - pos + 30));
    } else if (data.status === "plain") {
      const s = playback.state, dur = s && s.track ? s.track.duration : 0;
      const ratio = dur ? Math.min(1, Math.max(0, pos / dur)) : 0;
      list.style.transform = `translateY(${Math.round(view.clientHeight * 0.3 - ratio * Math.max(0, list.scrollHeight - view.clientHeight * 0.4))}px)`;
    }
  }
  clock.add({ active: () => data.status === "plain" && !loading && onScreen(), paint: () => tick(false) });

  return { update, refresh: () => tick(true), sync: () => tick(false), get has() { return has; } };
}
