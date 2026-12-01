import { $, makeCanvas, spotifyLink } from "../util.js";
import { crossfader, noTrackMessage } from "./nowplaying.js";

export function createArtMode({ onAccent } = {}) {
  const root = document.documentElement;
  const a = $("stageArtA"), b = $("stageArtB"), fill = $("artFill"), msg = $("stageMsg"), logo = $("stageLogo");

  const sampleEdges = (url, isCurrent) => new Promise(done => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!isCurrent()) return done();
      try {
        const g = makeCanvas(16, 16).getContext("2d", { willReadFrequently: true });
        g.drawImage(img, 0, 0, 16, 16);
        const avg = x => {
          const d = g.getImageData(x, 0, 2, 16).data;
          let r = 0, gr = 0, bl = 0;
          for (let i = 0; i < d.length; i += 4) { r += d[i]; gr += d[i + 1]; bl += d[i + 2]; }
          const n = d.length / 4, k = 0.8;
          return `rgb(${Math.round(r / n * k)},${Math.round(gr / n * k)},${Math.round(bl / n * k)})`;
        };
        root.style.setProperty("--fill-l", avg(0));
        root.style.setProperty("--fill-r", avg(14));
        onAccent && onAccent(accentFrom(g.getImageData(0, 0, 16, 16).data));
      } catch { resetFill(); }
      done();
    };
    img.onerror = () => { if (isCurrent()) resetFill(); done(); };
    img.src = url;
  });
  function resetFill() {
    root.style.removeProperty("--fill-l"); root.style.removeProperty("--fill-r");
    onAccent && onAccent(null);
  }

  function accentFrom(px) {
    let best = null, bestScore = 0;
    for (let i = 0; i < px.length; i += 4) {
      const [h, s, l] = rgbToHsl(px[i], px[i + 1], px[i + 2]);
      const score = s * (1 - Math.abs(l - 0.5) * 1.6);
      if (score > bestScore) { bestScore = score; best = [h, s, l]; }
    }
    if (!best || best[1] < 0.25 || bestScore < 0.12) return null;
    const [h, s, l] = best;
    return `hsl(${Math.round(h * 360)} ${Math.round(Math.min(1, s * 1.1) * 100)}% ${Math.round(Math.max(0.62, Math.min(0.75, l)) * 100)}%)`;
  }
  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
    if (max === min) return [0, 0, l];
    const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h / 6, s, l];
  }

  const show = crossfader(a, b, {
    prepare: sampleEdges, delay: 180, delayFirst: true,
    onHasImage: has => { if (!has) resetFill(); },
  });

  function update(track, connected) {
    show(track ? track.image : null);
    msg.textContent = noTrackMessage(track, connected, "Connect Spotify to show album artwork here.");
    logo.hidden = !track;
    logo.href = spotifyLink(track);
  }

  return { update };
}
