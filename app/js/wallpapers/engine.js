import { imageKeys, getImage } from "./library.js";

import { ls, makeCanvas, reducedMotion } from "../util.js";

const STATE_KEY = "encore.wall.state";

const canvasFilter = (() => {
  try { const g = makeCanvas(1, 1).getContext("2d"); g.filter = "blur(1px)"; return g.filter === "blur(1px)"; }
  catch { return false; }
})();
const BG_EDGE = 360;

async function bake(blob, blurPx) {
  if (!canvasFilter || !blurPx) return null;
  let bmp;
  try {
    bmp = await createImageBitmap(blob);
    const k0 = Math.min(1, BG_EDGE / Math.max(bmp.width, bmp.height));
    const w = Math.max(1, Math.round(bmp.width * k0)), h = Math.max(1, Math.round(bmp.height * k0));
    const k = Math.max((innerWidth * 1.16) / w, (innerHeight * 1.16) / h);
    const c = makeCanvas(w, h);
    const g = c.getContext("2d");
    g.drawImage(bmp, 0, 0, w, h);
    g.filter = `blur(${(blurPx / k).toFixed(2)}px) saturate(1.15)`;
    g.drawImage(bmp, 0, 0, w, h);
    return await new Promise(res => c.toBlob(res, "image/jpeg", 0.85));
  } catch {
    return null;
  } finally {
    if (bmp && bmp.close) bmp.close();
  }
}

export function createWallpaperEngine({ layers: [a, b], getSettings, onShow }) {
  let keys = [], collection = null, front = a, currentUrl = null, timer = null, running = false, ticket = 0;
  let st = load();

  function load() { return ls.getJSON(STATE_KEY, {}); }
  function persist() { ls.setJSON(STATE_KEY, st); }

  function shuffled(list) {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }

  function pickNext() {
    if (!keys.length) return null;
    if (getSettings().wallOrder === "sequential") return keys[(keys.indexOf(st.current) + 1) % keys.length];
    if (!st.bag.length) {
      st.bag = shuffled(keys);
      if (st.bag.length > 1 && st.bag[0] === st.current) st.bag.push(st.bag.shift());
    }
    return st.bag.shift();
  }

  function kenBurns(slide, rec) {
    const s = getSettings();
    const on = !!s.kbOn && !reducedMotion();
    slide.classList.toggle("kb", on);
    if (!on) return;
    const vw = innerWidth, vh = innerHeight, ar = rec.w && rec.h ? rec.w / rec.h : 1.5;
    const fgW = Math.min(vw * s.fgSize, vh * s.fgSize * ar), fgH = fgW / ar;
    const room = Math.min(vw / fgW, vh / fgH) * 0.985;
    const ks = Math.max(1, Math.min(1 + s.kbStrength, room));
    const maxDx = Math.max(0, (vw - fgW * ks) / 2 - 6), maxDy = Math.max(0, (vh - fgH * ks) / 2 - 6);
    const dir = () => (Math.random() < 0.5 ? -1 : 1);
    slide.style.setProperty("--ks", ks.toFixed(4));
    slide.style.setProperty("--kx", (dir() * maxDx * 0.7).toFixed(1) + "px");
    slide.style.setProperty("--ky", (dir() * maxDy * 0.7).toFixed(1) + "px");
  }

  const held = new Map();

  function ready(img) {
    return new Promise((resolve, reject) => {
      let done = false;
      const ok = () => { if (!done) { done = true; resolve(); } };
      const fail = e => { if (!done) { done = true; reject(e); } };
      img.decode().then(ok, () => (img.complete && img.naturalWidth > 0 ? ok() : fail(new Error("decode"))));
      const check = () => { if (done) return; if (img.complete) { if (img.naturalWidth > 0) ok(); else fail(new Error("broken")); } else setTimeout(check, 500); };
      setTimeout(check, 2500);
    });
  }

  async function prepare(slide, rec) {
    const previous = held.get(slide);
    if (previous) { previous.forEach(u => URL.revokeObjectURL(u)); held.delete(slide); }
    const baked = await bake(rec.thumb || rec.display, getSettings().bgBlur);
    const fgUrl = URL.createObjectURL(rec.display);
    const bgUrl = URL.createObjectURL(baked || rec.thumb || rec.display);
    const fg = slide.querySelector(".wp-fg"), bg = slide.querySelector(".wp-bg");
    bg.classList.toggle("baked", !!baked);
    slide.style.setProperty("--ar", rec.w && rec.h ? (rec.w / rec.h).toFixed(4) : "1.5");
    kenBurns(slide, rec);
    fg.src = fgUrl;
    bg.src = bgUrl;
    try {
      await ready(fg);
      await ready(bg).catch(() => {});
    } catch (e) {
      if (fg.src === fgUrl) fg.removeAttribute("src");
      if (bg.src === bgUrl) bg.removeAttribute("src");
      URL.revokeObjectURL(fgUrl); URL.revokeObjectURL(bgUrl);
      throw e;
    }
    held.set(slide, [fgUrl, bgUrl]);
    return [fgUrl, bgUrl];
  }

  function release(slide, urls) {
    for (const img of slide.querySelectorAll("img")) if (urls.includes(img.src)) img.removeAttribute("src");
    urls.forEach(u => URL.revokeObjectURL(u));
    if (held.get(slide) === urls) held.delete(slide);
  }

  function releaseAfterFadeIn(oldSlide, urls, newSlide) {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      newSlide.removeEventListener("transitionend", onEnd);
      if (!oldSlide.classList.contains("on")) release(oldSlide, urls);
    };
    const onEnd = e => { if (e.target === newSlide && e.propertyName === "opacity" && newSlide.classList.contains("on")) finish(); };
    newSlide.addEventListener("transitionend", onEnd);
    const backup = (tries = 0) => {
      if (done) return;
      if (getComputedStyle(newSlide).opacity === "1" && getComputedStyle(oldSlide).opacity === "0") return finish();
      if (tries < 20) setTimeout(() => backup(tries + 1), 1500);
    };
    setTimeout(backup, (getSettings().wallFade || 2) * 1000 + 600);
  }

  async function show(key, { record = true, attempt = 0 } = {}) {
    const mine = ++ticket;
    if (!key) {
      a.classList.remove("on"); b.classList.remove("on");
      onShow(null);
      return;
    }
    const back = front === a ? b : a;
    let rec, urls;
    try {
      rec = await getImage(key);
      if (!rec || !rec.display) throw new Error("missing");
      if (mine !== ticket) return;
      urls = await prepare(back, rec);
    } catch {
      if (mine !== ticket) return;
      keys = keys.filter(k => k !== key);
      st.bag = (st.bag || []).filter(k => k !== key);
      if (attempt < 2 && keys.length) return show(pickNext(), { record, attempt: attempt + 1 });
      return;
    }
    if (mine !== ticket) { release(back, urls); return; }
    back.classList.add("on");
    front.classList.remove("on");
    const oldUrls = currentUrl, oldSlide = front;
    front = back; currentUrl = urls;
    if (oldUrls) releaseAfterFadeIn(oldSlide, oldUrls, back);
    if (record && st.current && st.current !== key) st.history = [...(st.history || []), st.current].slice(-50);
    st.current = key;
    st.changedAt = Date.now();
    persist();
    onShow({ key, lum: rec.lum, w: rec.w, h: rec.h, index: keys.indexOf(key), count: keys.length });
  }

  function schedule() {
    clearTimeout(timer);
    const s = getSettings();
    if (!running || !s.wallSecs || keys.length < 2) return;
    const due = (st.changedAt || 0) + s.wallSecs * 1000;
    timer = setTimeout(next, Math.max(1000, due - Date.now()));
  }

  async function next() {
    const k = pickNext();
    if (k) await show(k);
    schedule();
  }

  async function prev() {
    let k = (st.history || []).pop();
    if (!k && getSettings().wallOrder === "sequential" && keys.length) {
      k = keys[(keys.indexOf(st.current) - 1 + keys.length) % keys.length];
    }
    if (!k) return;
    if (st.current && getSettings().wallOrder !== "sequential") st.bag.unshift(st.current);
    await show(k, { record: false });
    schedule();
  }

  async function setCollection(id) {
    collection = id || null;
    keys = collection ? await imageKeys(collection) : [];
    if (st.collection !== collection) st = { collection, bag: [], history: [], current: null, changedAt: 0 };
    st.bag = (st.bag || []).filter(k => keys.includes(k));
    st.history = (st.history || []).filter(k => keys.includes(k));
    if (!keys.length) { st.current = null; persist(); await show(null); return; }
    const resuming = keys.includes(st.current);
    const resume = resuming ? st.current : pickNext();
    const changedAt = st.changedAt;
    await show(resume, { record: false });
    if (resuming && changedAt) { st.changedAt = changedAt; persist(); }
    schedule();
  }

  return {
    setCollection,
    refresh: () => setCollection(collection),
    next, prev,
    showKey: async k => { await show(k); schedule(); },
    start() { running = true; schedule(); },
    stop() { running = false; clearTimeout(timer); },
    reschedule: schedule,
    get collection() { return collection; },
    get current() { return st.current; },
    get count() { return keys.length; },
  };
}
