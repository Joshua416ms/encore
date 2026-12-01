import { crossfader, createSeekBar, paintControls, controlsMessage, wireControls, tapForFullText, noTrackMessage } from "./nowplaying.js";
import { $, spotifyLink } from "../util.js";

export function createPlayerMode({ playback, isPremiumBlocked, clock }) {
  const stage = $("playerStage"), meta = $("plMeta");
  const cover = crossfader($("plArtA"), $("plArtB"), { delay: 180 });
  let trackId, swapTimer;

  const buttons = wireControls({ play: "plPlay", prev: "plPrev", next: "plNext", shuffle: "plShuffle", repeat: "plRepeat" }, playback);
  tapForFullText(meta, { stopPropagation: true });

  const titleBox = $("plTitle"), run = $("plTitleRun");
  const GAP = 1.6;
  function fitTitle() {
    const text = run.dataset.text || "";
    run.textContent = text;
    titleBox.classList.remove("scroll");
    if (!text || meta.classList.contains("full")) return;
    const pad = parseFloat(getComputedStyle(titleBox).paddingLeft) || 0;
    if (run.scrollWidth - (titleBox.clientWidth - pad) <= 1) return;
    const copy = document.createElement("span");
    copy.className = "pl-title-copy";
    copy.setAttribute("aria-hidden", "true");
    copy.style.paddingLeft = GAP + "em";
    copy.textContent = text;
    run.appendChild(copy);
    const dist = copy.offsetWidth;
    titleBox.style.setProperty("--run", dist + "px");
    titleBox.style.setProperty("--dur", (dist / 45 / 0.82).toFixed(1) + "s");
    titleBox.classList.add("scroll");
  }
  let fitQueued = 0;
  const queueFit = () => { cancelAnimationFrame(fitQueued); fitQueued = requestAnimationFrame(fitTitle); };
  new ResizeObserver(queueFit).observe(titleBox);
  if (document.fonts) document.fonts.ready.then(queueFit);
  meta.addEventListener("click", queueFit);

  const seek = createSeekBar(
    { bar: $("plBar"), fill: $("plBarFill"), rail: $("plBarRail"), elapsed: $("plElapsed"), remaining: $("plRemaining") },
    playback, isPremiumBlocked, clock);

  function update(track, connected) {
    stage.classList.toggle("empty", !track);
    $("plMsg").textContent = noTrackMessage(track, connected, "Connect Spotify to show what's playing here.");
    cover(track ? track.image : null);
    $("plLogo").href = spotifyLink(track);
    const id = track ? track.id : null;
    if (id === trackId) return;
    const apply = () => {
      run.dataset.text = track ? track.title : "";
      $("plArtist").textContent = track ? track.artists : "";
      $("plAlbum").textContent = track ? track.album : "";
      meta.classList.remove("swap", "full");
      fitTitle();
    };
    clearTimeout(swapTimer);
    if (trackId === undefined || !track) apply();
    else { meta.classList.add("swap"); swapTimer = setTimeout(apply, 260); }
    trackId = id;
  }

  function render(state, err) {
    const dev = state && state.device;
    const restricted = !!(dev && dev.restricted), premium = isPremiumBlocked();
    paintControls(buttons, state, premium || restricted);
    seek.bar.classList.toggle("locked", !seek.canSeek());
    $("plStatus").textContent = controlsMessage(err, premium, restricted);
  }

  return { update, render };
}
