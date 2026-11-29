// Player screen: the whole album cover on the left; the song, a seekable position bar and the playback controls on
// the right. The background is the same pair of colours sampled from the cover's edges that Album art and Lyrics use
// (--fill-l / --fill-r, set by artmode.js), darkened, so it changes with every song.
// Spotify's design rules: the cover is never cropped, blurred or covered; the Spotify logo is shown and links to the
// song; truncated song text can be shown in full with a tap. Library access is read-only, so there is no ♥ button.
import { crossfader, createSeekBar, paintControls, controlsMessage, wireControls, tapForFullText, noTrackMessage } from "./nowplaying.js";
import { $, spotifyLink } from "../util.js";

export function createPlayerMode({ playback, isPremiumBlocked, clock }) {
  const stage = $("playerStage"), meta = $("plMeta");
  const cover = crossfader($("plArtA"), $("plArtB"), { delay: 180 });   // colour (from artmode.js) first, cover 180 ms later
  let trackId, swapTimer;

  const buttons = wireControls({ play: "plPlay", prev: "plPrev", next: "plNext", shuffle: "plShuffle", repeat: "plRepeat" }, playback);
  tapForFullText(meta, { stopPropagation: true });

  // Long titles scroll sideways on one line. If the title fits, it stands still. The run holds the title twice (the
  // second copy is hidden from screen readers) so each pass ends exactly where the next begins.
  const titleBox = $("plTitle"), run = $("plTitleRun");
  const GAP = 1.6;   // space between the two copies, in em
  function fitTitle() {
    const text = run.dataset.text || "";
    run.textContent = text;
    titleBox.classList.remove("scroll");
    if (!text || meta.classList.contains("full")) return;
    const pad = parseFloat(getComputedStyle(titleBox).paddingLeft) || 0;   // the fade area left of the text
    if (run.scrollWidth - (titleBox.clientWidth - pad) <= 1) return;
    const copy = document.createElement("span");
    copy.className = "pl-title-copy";
    copy.setAttribute("aria-hidden", "true");
    copy.style.paddingLeft = GAP + "em";
    copy.textContent = text;
    run.appendChild(copy);
    const dist = copy.offsetWidth;   // gap + one copy: after this the second copy sits where the first began
    titleBox.style.setProperty("--run", dist + "px");
    titleBox.style.setProperty("--dur", (dist / 45 / 0.82).toFixed(1) + "s");   // ~45 px/s while moving; 18% is the pause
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

  /** Called whenever the playing item changes. track = normalized track from playback.js, or null. */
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
    else { meta.classList.add("swap"); swapTimer = setTimeout(apply, 260); }   // soft fade between songs
    trackId = id;
  }

  /** Called with every playback update (state = null when nothing is active). */
  function render(state, err) {
    const dev = state && state.device;
    const restricted = !!(dev && dev.restricted), premium = isPremiumBlocked();
    paintControls(buttons, state, premium || restricted);
    seek.bar.classList.toggle("locked", !seek.canSeek());
    // Only problems that affect this screen's controls; "nothing playing" has its own message.
    $("plStatus").textContent = controlsMessage(err, premium, restricted);
  }

  return { update, render };
}
