import { SPOTIFY_CLIENT_ID } from "./config.js";

export const $ = id => document.getElementById(id);

export const ls = {
  get: k => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, String(v)); } catch {} },
  del: k => { try { localStorage.removeItem(k); } catch {} },
  getJSON: (k, fallback = null) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? fallback; } catch { return fallback; } },
  setJSON: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

export const clientId = () => (ls.get("encore.spotify.clientId") || SPOTIFY_CLIENT_ID || "").trim();

export const OUT = "cubic-bezier(.16,1,.3,1)";
export const IN = "cubic-bezier(.4,0,1,1)";
export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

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

export const spotifyLink = track => (track && track.url) || "https://open.spotify.com/";

export function spotifyWebUrl(obj) {
  try {
    const u = new URL(obj && obj.external_urls && obj.external_urls.spotify);
    if (u.protocol === "https:" && u.hostname === "open.spotify.com") return u.href;
  } catch {  }
  return null;
}

export function armTwice(btn, { label, armedLabel, onConfirm }) {
  return () => {
    if (btn.dataset.armed) { delete btn.dataset.armed; btn.textContent = label; onConfirm(); return; }
    btn.dataset.armed = "1"; btn.textContent = armedLabel;
    setTimeout(() => { if (btn.isConnected) { delete btn.dataset.armed; btn.textContent = label; } }, 4000);
  };
}

export function openDb(name, version, upgrade) {
  let p = null;
  return () => p || (p = new Promise((resolve, reject) => {
    const r = indexedDB.open(name, version);
    r.onupgradeneeded = () => upgrade(r.result);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  }));
}
export const done = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
export const finished = t => new Promise((res, rej) => { t.oncomplete = res; t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); });
