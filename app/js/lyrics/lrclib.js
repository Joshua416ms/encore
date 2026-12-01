import { openDb, done as req } from "../util.js";

const API = "https://lrclib.net/api/get";
const CLIENT = "Encore (https://github.com/Joshua416ms/encore)";
const DB_NAME = "encore-lyrics", STORE = "lyrics", MAX_CACHED = 200, MAX_CHARS = 20000;

const db = openDb(DB_NAME, 1, d => d.createObjectStore(STORE, { keyPath: "id" }).createIndex("bySaved", "saved"));

async function cacheGet(id) {
  try { return (await req((await db()).transaction(STORE).objectStore(STORE).get(id))) || null; } catch { return null; }
}
async function cachePut(id, data) {
  try {
    const store = (await db()).transaction(STORE, "readwrite").objectStore(STORE);
    store.put({ id, data, saved: Date.now() });
    const count = await req(store.count());
    if (count > MAX_CACHED) {
      const old = await req(store.index("bySaved").getAllKeys(null, count - MAX_CACHED));
      old.forEach(k => store.delete(k));
    }
  } catch {  }
}

export function parseLrc(lrc) {
  const lines = [];
  for (const raw of String(lrc).split(/\r?\n/)) {
    const stamps = [...raw.matchAll(/\[(\d{1,3}):(\d{1,2}(?:\.\d{1,3})?)\]/g)];
    if (!stamps.length) continue;
    const text = raw.replace(/\[[^\]]*\]/g, "").trim();
    for (const m of stamps) lines.push({ t: Math.round((Number(m[1]) * 60 + Number(m[2])) * 1000), text });
  }
  return lines.sort((a, b) => a.t - b.t);
}

export async function getLyrics(track) {
  if (!track || track.kind !== "track" || !track.title || !track.artist) return { status: "none" };
  const cached = await cacheGet(track.id);
  if (cached) return cached.data;

  const url = new URL(API);
  url.searchParams.set("track_name", track.title);
  url.searchParams.set("artist_name", track.artist);
  if (track.albumName) url.searchParams.set("album_name", track.albumName);
  if (track.duration) url.searchParams.set("duration", String(Math.round(track.duration / 1000)));

  let r;
  try { r = await fetch(url, { headers: { "Lrclib-Client": CLIENT }, credentials: "omit", referrerPolicy: "no-referrer" }); }
  catch { return { status: "none" }; }
  if (r.status === 404) { const d = { status: "none" }; cachePut(track.id, d); return d; }
  if (!r.ok) return { status: "none" };

  let j;
  try { j = await r.json(); } catch { return { status: "none" }; }
  const synced = typeof j.syncedLyrics === "string" ? j.syncedLyrics.slice(0, MAX_CHARS) : "";
  const plain = typeof j.plainLyrics === "string" ? j.plainLyrics.slice(0, MAX_CHARS) : "";
  let data = { status: "none" };
  if (!j.instrumental && synced) {
    const lines = parseLrc(synced).filter((l, i, all) => l.text || (all[i + 1] && all[i + 1].text));
    if (lines.length) data = { status: "synced", lines };
  }
  if (data.status === "none" && !j.instrumental && plain.trim()) data = { status: "plain", plain };
  cachePut(track.id, data);
  return data;
}
