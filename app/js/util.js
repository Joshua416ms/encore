// Small helpers shared by Encore's modules (each was copied into several files before).
import { SPOTIFY_CLIENT_ID } from "./config.js";

export const $ = id => document.getElementById(id);

/** localStorage that never throws (private browsing, storage full, blocked). Values are stored as strings. */
export const ls = {
  get: k => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, String(v)); } catch {} },
  del: k => { try { localStorage.removeItem(k); } catch {} },
  getJSON: (k, fallback = null) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? fallback; } catch { return fallback; } },
  setJSON: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

/** The Spotify app's Client ID: the one typed in Settings, else the built-in one. */
export const clientId = () => (ls.get("encore.spotify.clientId") || SPOTIFY_CLIENT_ID || "").trim();

// Motion: the same curves as --out / --in in app.css.
export const OUT = "cubic-bezier(.16,1,.3,1)";
export const IN = "cubic-bezier(.4,0,1,1)";
export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Creates an element with an optional class and text (text via textContent: never parsed as HTML). */
export function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

export function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return c;
}

/** Where a Spotify logo/link goes: the song's own page (playback.js only passes open.spotify.com links), else Spotify. */
export const spotifyLink = track => (track && track.url) || "https://open.spotify.com/";

/** An object's open.spotify.com web address, or null. Only Spotify's own web addresses become links. */
export function spotifyWebUrl(obj) {
  try {
    const u = new URL(obj && obj.external_urls && obj.external_urls.spotify);
    if (u.protocol === "https:" && u.hostname === "open.spotify.com") return u.href;
  } catch { /* not a valid address */ }
  return null;
}

/** A destructive button that needs a second tap within 4 s. Returns a click handler. */
export function armTwice(btn, { label, armedLabel, onConfirm }) {
  return () => {
    if (btn.dataset.armed) { delete btn.dataset.armed; btn.textContent = label; onConfirm(); return; }
    btn.dataset.armed = "1"; btn.textContent = armedLabel;
    setTimeout(() => { if (btn.isConnected) { delete btn.dataset.armed; btn.textContent = label; } }, 4000);
  };
}

/* ---------- IndexedDB ---------- */

/** Opens a database once (later calls get the same promise). upgrade(db) creates its stores. */
export function openDb(name, version, upgrade) {
  let p = null;
  return () => p || (p = new Promise((resolve, reject) => {
    const r = indexedDB.open(name, version);
    r.onupgradeneeded = () => upgrade(r.result);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  }));
}
/** An IDBRequest as a promise. */
export const done = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
/** An IDBTransaction's end as a promise. */
export const finished = t => new Promise((res, rej) => { t.oncomplete = res; t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); });
