import { statusMessage, formatTime, paintControlsLook } from "./nowplaying.js";
import { createMover, slideFill } from "./progressclock.js";

import { $, el, spotifyLink, spotifyWebUrl } from "../util.js";
const STALE_MS = 10 * 60 * 1000;
const MAX_PAGES = 4;

const NOT_MINE = "Spotify only lets apps list the songs of playlists you made or collaborate on. You can still play this one.";
const hint = text => el("p", "lib-hint", text);
function safeImage(images, want = 300) {
  const list = (images || []).filter(i => {
    try { const u = new URL(i.url); return u.protocol === "https:" && /(^|\.)(scdn\.co|spotifycdn\.com)$/.test(u.hostname); }
    catch { return false; }
  });
  if (!list.length) return null;
  const sorted = [...list].sort((a, b) => (a.width || 0) - (b.width || 0));
  return (sorted.find(i => (i.width || 0) >= want) || sorted[sorted.length - 1]).url;
}
const artistsOf = t => (t.artists || []).map(a => a.name).join(", ");

function cover(url, cls = "lib-cover") {
  const box = el("div", cls);
  if (url) {
    const img = el("img");
    img.alt = ""; img.loading = "lazy"; img.decoding = "async"; img.draggable = false;
    img.src = url;
    box.append(img);
  }
  return box;
}

export function createLibrary({ client, playback, clock, toast, missingScopes, onReconnect }) {
  const panel = $("library"), main = $("libMain"), detail = $("libDetail"), scroller = $("libScroll");
  let open = false, cache = null, loadedAt = 0, me = null, detailFor = null, volumeTouched = 0;
  const moveBar = createMover([[$("libBarFill"), slideFill]]);

  function show() {
    if (open) return;
    open = true;
    panel.classList.add("open");
    panel.setAttribute("aria-hidden", "false");
    document.body.classList.add("lib-open");
    render(playback.state);
    load();
    clock.wake();
    playback.hurry();
  }
  function hide() {
    if (!open) return;
    open = false;
    panel.classList.remove("open");
    panel.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lib-open");
    clock.wake();
  }
  clock.add({ active: () => open, paint: renderProgress });
  $("libClose").addEventListener("click", e => { e.stopPropagation(); hide(); });
  panel.addEventListener("click", e => e.stopPropagation());

  let lastArt = null;
  function render(state) {
    if (!open) return;
    const t = state && state.track;
    const art = t && t.image;
    if (art !== lastArt) {
      lastArt = art;
      const img = $("libArt");
      img.classList.toggle("on", !!art);
      if (art) img.src = art; else img.removeAttribute("src");
    }
    $("libTitle").textContent = t ? t.title : "Nothing playing";
    $("libArtist").textContent = t ? t.artists : "Pick something from your library.";
    $("libLogo").href = spotifyLink(t);
    $("libDevice").textContent = state && state.device ? `Playing on ${state.device.name}` : "No active device";

    paintControlsLook({ play: $("libPlay"), shuffle: $("libShuffle"), repeat: $("libRepeat") }, state);

    const dev = state && state.device, vol = $("libVolume");
    const canVolume = !!(dev && dev.supportsVolume && dev.volume != null);
    vol.disabled = !canVolume;
    $("libVolumeRow").classList.toggle("disabled", !canVolume);
    if (canVolume && Date.now() - volumeTouched > 2500) vol.value = dev.volume;
  }
  function renderProgress(next) {
    const s = playback.state, dur = s && s.track ? s.track.duration : 0, pos = playback.position();
    moveBar(pos, dur, next, s && s.track ? s.track.id : null);
    $("libElapsed").textContent = formatTime(pos);
    $("libRemaining").textContent = dur ? `-${formatTime(dur - pos)}` : "0:00";
  }

  async function run(action) {
    const ok = await action();
    if (ok === false) toast(statusMessage(playback.status) || "Spotify couldn't do that right now.");
    return ok;
  }
  for (const [id, action] of [["libPlay", "togglePlay"], ["libPrev", "previous"], ["libNext", "next"],
                              ["libShuffle", "toggleShuffle"], ["libRepeat", "cycleRepeat"]])
    $(id).addEventListener("click", () => run(() => playback[action]()));
  let volTimer;
  $("libVolume").addEventListener("input", e => {
    volumeTouched = Date.now();
    clearTimeout(volTimer);
    const v = Number(e.target.value);
    volTimer = setTimeout(() => run(() => playback.setVolume(v)), 250);
  });

  async function allPages(fetchPage) {
    const out = [];
    for (let page = 0, offset = 0; page < MAX_PAGES; page++) {
      const r = await fetchPage(offset);
      const items = (r && r.items) || [];
      out.push(...items);
      if (!r || !r.next || !items.length) break;
      offset += items.length;
    }
    return out;
  }

  async function load() {
    const missing = missingScopes();
    $("libReconnect").hidden = !missing.length;
    if (missing.length) { main.textContent = ""; return; }

    const fresh = cache && Date.now() - loadedAt < STALE_MS;
    if (!cache) main.replaceChildren(hint("Loading your library…"));
    else if (!detailFor) renderMain();
    const queueP = client.queue().catch(e => ({ error: e }));
    if (!fresh) {
      const [meR, pl, al, rp] = await Promise.allSettled([
        me ? Promise.resolve(me) : client.me(),
        allPages(o => client.playlists(o)),
        allPages(o => client.savedAlbums(o)),
        client.recentlyPlayed(),
      ]);
      if (meR.status === "fulfilled") me = meR.value;
      const keep = cache && cache.queue;
      cache = {
        playlists: pl.status === "fulfilled" ? pl.value.filter(Boolean) : { error: pl.reason },
        albums: al.status === "fulfilled" ? al.value.map(i => i && i.album).filter(Boolean) : { error: al.reason },
        recent: rp.status === "fulfilled" ? ((rp.value && rp.value.items) || []) : { error: rp.reason },
        queue: keep,
      };
      loadedAt = Date.now();
      if (open && !detailFor) renderMain();
    }
    cache.queue = await queueP;
    renderQueue();
  }

  async function refreshQueue() {
    if (!open || !cache) return;
    cache.queue = await client.queue().catch(e => ({ error: e }));
    renderQueue();
  }

  function section(title) {
    const s = el("section", "lib-section");
    s.append(el("h3", null, title));
    return s;
  }
  function errorLine(err) {
    if (err && err.status === 403) return "Spotify didn't allow Encore to read this. Reconnecting Spotify may help.";
    return statusMessage(err) || "Couldn't load this from Spotify.";
  }

  function trackRow(t, { onPlay, index } = {}) {
    const row = el(onPlay ? "button" : "div", "lib-row");
    if (onPlay) { row.type = "button"; row.addEventListener("click", onPlay); }
    if (index != null) row.append(el("span", "lib-num", String(index)));
    else row.append(cover(safeImage((t.album || {}).images || t.images, 64), "lib-thumb"));
    const text = el("span", "lib-text");
    text.append(el("b", null, t.name || "Unknown"), el("span", null, artistsOf(t) || (t.show && t.show.name) || ""));
    row.append(text);
    if (t.duration_ms) row.append(el("span", "lib-dur", formatTime(t.duration_ms)));
    const playingNow = playback.state && playback.state.track && playback.state.track.uri === t.uri;
    row.classList.toggle("now", !!playingNow);
    return row;
  }

  function card(item, kind) {
    const b = el("button", "lib-card");
    b.type = "button";
    b.append(cover(safeImage(item.images, 300)));
    b.append(el("b", null, item.name || ""));
    const sub = kind === "album" ? artistsOf(item) : (item.owner && item.owner.display_name) || "";
    b.append(el("span", null, sub));
    b.addEventListener("click", () => openDetail(item, kind));
    return b;
  }

  function grid(items, kind, initial = 12) {
    const wrap = el("div");
    const g = el("div", "lib-grid");
    items.slice(0, initial).forEach(i => g.append(card(i, kind)));
    wrap.append(g);
    if (items.length > initial) {
      const more = el("button", "btn ghost tiny lib-more");
      more.type = "button";
      let all = false;
      const label = () => { more.textContent = all ? "Show less" : `Show all ${items.length}`; };
      label();
      more.addEventListener("click", () => {
        all = !all;
        if (all) items.slice(initial).forEach(i => g.append(card(i, kind)));
        else {
          while (g.children.length > initial) g.lastChild.remove();
          const head = wrap.parentElement && wrap.parentElement.querySelector("h3");
          if (head && head.getBoundingClientRect().top < scroller.getBoundingClientRect().top) head.scrollIntoView({ block: "start" });
        }
        label();
      });
      wrap.append(more);
    }
    return wrap;
  }

  let queueBox = null, jumping = false;
  function renderQueue() {
    if (!open || detailFor || !queueBox || !cache) return;
    const q = queueBox;
    q.replaceChildren(q.firstChild);
    if (!cache.queue) { q.append(hint("Loading…")); return; }
    if (cache.queue.error) { q.append(hint(errorLine(cache.queue.error))); return; }
    const items = (cache.queue.queue || []).filter(Boolean).slice(0, 10);
    if (!items.length) q.append(hint("Nothing queued. Spotify shows what plays next once something is playing."));
    items.forEach((t, i) => {
      const row = trackRow(t, { onPlay: () => jumpTo(i + 1, row) });
      q.append(row);
    });
  }
  async function jumpTo(skips, row) {
    if (jumping) return;
    jumping = true;
    row.classList.add("picked");
    try {
      await run(() => playback.skip(skips));
    } finally {
      jumping = false;
      row.classList.remove("picked");
    }
    refreshQueue();
  }

  function renderMain() {
    detail.hidden = true;
    main.hidden = false;
    main.textContent = "";

    queueBox = section("Up next");
    main.append(queueBox);
    renderQueue();

    const listSection = (title, items, empty, fill) => {
      const s = section(title);
      if (items.error) s.append(hint(errorLine(items.error)));
      else if (!items.length) s.append(hint(empty));
      else fill(s, items);
      main.append(s);
    };
    listSection("Your playlists", cache.playlists, "No playlists yet.", (s, items) => s.append(grid(items, "playlist")));
    listSection("Saved albums", cache.albums, "No saved albums. Albums you save in Spotify appear here.",
      (s, items) => s.append(grid(items, "album")));
    const seen = new Set();
    const recent = cache.recent.error ? cache.recent
      : cache.recent.map(i => i && i.track).filter(t => t && t.uri && !seen.has(t.uri) && seen.add(t.uri));
    listSection("Recently played", recent, "Nothing played recently.", (s, tracks) =>
      tracks.forEach(t => s.append(trackRow(t, { onPlay: () => run(() => playback.playItem({ uris: [t.uri] })) }))));
  }

  async function openDetail(item, kind) {
    detailFor = item.id;
    main.hidden = true;
    detail.hidden = false;
    detail.textContent = "";
    scroller.scrollTop = 0;

    const back = el("button", "lib-back", "‹ Library");
    back.type = "button";
    back.addEventListener("click", closeDetail);

    const head = el("div", "lib-detail-head");
    head.append(cover(safeImage(item.images, 300), "lib-cover big"));
    const info = el("div", "lib-detail-info");
    info.append(el("span", "lib-kind", kind === "album" ? "Album" : "Playlist"), el("h2", null, item.name || ""));
    const total = kind === "album" ? item.total_tracks : ((item.items || item.tracks || {}).total);
    const by = kind === "album" ? artistsOf(item) : (item.owner && item.owner.display_name) || "";
    const year = kind === "album" && item.release_date ? item.release_date.slice(0, 4) : "";
    info.append(el("p", null, [by, year, total ? `${total} songs` : ""].filter(Boolean).join(" · ")));
    const actions = el("div", "lib-actions");
    const play = el("button", "btn lib-play", "Play");
    play.type = "button";
    play.addEventListener("click", () => run(() => playback.playItem({ contextUri: item.uri })));
    actions.append(play);
    const url = spotifyWebUrl(item);
    if (url) {
      const link = el("a", "btn ghost tiny", "Open in Spotify");
      link.href = url; link.target = "_blank"; link.rel = "noopener noreferrer";
      actions.append(link);
    }
    info.append(actions);
    head.append(info);
    detail.append(back, head);

    const mine = kind === "album" || item.collaborative || (me && item.owner && item.owner.id === me.id);
    if (!mine) {
      detail.append(hint(NOT_MINE));
      return;
    }

    const list = el("div", "lib-tracks");
    list.append(hint("Loading songs…"));
    detail.append(list);
    try {
      const raw = kind === "album"
        ? await allPages(o => client.albumTracks(item.id, o))
        : (await allPages(o => client.playlistItems(item.id, o))).map(i => i && (i.item || i.track));
      if (detailFor !== item.id) return;
      list.textContent = "";
      const tracks = raw.filter(t => t && t.uri);
      if (!tracks.length) list.append(hint("This one is empty."));
      tracks.forEach((t, i) => {
        const playable = !t.is_local;
        const row = trackRow(t, { index: i + 1, onPlay: playable ? () => run(() => playback.playItem({ contextUri: item.uri, offsetUri: t.uri })) : null });
        if (!playable) row.classList.add("disabled");
        list.append(row);
      });
    } catch (e) {
      if (detailFor !== item.id) return;
      list.textContent = "";
      list.append(hint(e.status === 403 ? NOT_MINE : errorLine(e)));
    }
  }
  function closeDetail() {
    detailFor = null;
    if (cache) renderMain(); else { detail.hidden = true; main.hidden = false; }
  }

  $("libReconnectBtn").addEventListener("click", () => { hide(); onReconnect(); });

  return {
    open: show, close: hide,
    isOpen: () => open,
    render,
    onTrack: refreshQueue,
    reset() { cache = null; me = null; detailFor = null; queueBox = null; main.textContent = ""; detail.textContent = ""; },
  };
}
