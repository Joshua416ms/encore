# Code comments

Every comment that used to sit in the code, collected in one place. The code files themselves no longer contain comments.

Each entry gives the file, the line in the current code it belongs to, and whether it sat **above** that line or **on** it (at the end of the line).
Python docstrings in `tools/serve.py` are part of the program and stay in the code.

## `.github/workflows/pages.yml`

- **Line 1** (above `name: Deploy app to GitHub Pages`): Publishes ONLY the app/ folder to GitHub Pages whenever app files change on the main branch. docs/ and everything else stay out of the public website (they are still visible in the repo).
- **Line 7** (on `workflow_dispatch: {}`): adds a "Run workflow" button in the Actions tab
- **Line 9** (above `permissions:`): A failed run can't be fixed with "Re-run": the re-run adds a second "github-pages" package and Deploy refuses both. Start a new run with "Run workflow" instead.
- **Line 9** (above `permissions:`): Least privilege for the automation token: read the code, write to Pages, prove identity to Pages.
- **Line 14** (above `concurrency:`): Never run two deployments at once.
- **Line 28** (on `persist-credentials: false`): don't leave a Git token lying around in the build machine
- **Line 38** (above `- name: Deploy`): Deploy sometimes asks for the package before GitHub lists it ("No artifacts named github-pages were found"; hit 3 of 6 runs in Nov 2026). So: try once, and if that fails, wait and try again. Only the retry can fail the run.

## `app/css/app.css`

- **Line 1** (above `@property --fill-l{syntax:'<color>';inherits:true;initial-value:#000}`)

  > Encore — a full-screen photo frame with a Spotify widget.
  > Layers (back to front): photos (.backdrop) → corner slots holding the clock and the widget → nav/gear → modal/sheet.
  > Deliberately dark-only: an ambient display that sits over photographs.

- **Line 1** (above `@property --fill-l{syntax:'<color>';inherits:true;initial-value:#000}`)

  > Track change, colour first: registering the cover-edge colours as <color> lets the gradients that use them
  > fade (.7s) to the new song's colours. Older Safari without @property simply snaps, which is fine.

- **Line 11** (on `--accent:#1ed760;`): Spotify green, used sparingly (progress, active shuffle/repeat)
- **Line 13** (on `--sand:#E4D2B4;`): settings sheet accent: switches, sliders, selected buttons
- **Line 14** (above `--sans:-apple-system,BlinkMacSystemFont,"SF Pro Display","Helvetica Neue",system-ui,san…`)

  > One font family everywhere (the iPad's own SF Pro). Hierarchy comes from size, weight and brightness:
  > title (fg, 600) > artist (fg-2, 500) > album (fg-3, 400, smaller) > date (fg-3, 400, small).

- **Line 16** (on `--out:cubic-bezier(.16,1,.3,1);`): things arriving
- **Line 17** (on `--in:cubic-bezier(.4,0,1,1);`): things leaving (shorter)
- **Line 18** (on `--give:cubic-bezier(.34,1.25,.64,1);`): switch knob only: a small overshoot
- **Line 19** (on `--edge:20px;`): safe margin from the screen edge
- **Line 22** (on `--fg-size:.92;`): photo size: share of the screen the whole photo may use
- **Line 23** (on `--bg-blur:48px;`): blurred background
- **Line 26** (on `--art-margin:9vmin;`): album-art mode spacing around the cover
- **Line 35** (above `body{margin:0;background:var(--bg);color:var(--fg);font-family:var(--sans);overflow:hid…`)

  > touch-action:none lets our own code read horizontal swipes instead of the browser scrolling or going "back".
  > Scrollable panels (settings, pop-up) opt back in to vertical scrolling.

- **Line 44** (above `.backdrop{position:fixed;inset:0;overflow:hidden;z-index:0;`): ---------- Layer 1: photos ----------
- **Line 46** (above `.wp-slide{position:absolute;inset:0;opacity:0;transition:opacity var(--wall-fade) ease-…`): A slide fades as one unit, so the photo and its blurred background always change together.
- **Line 48** (above `.wp-bg{position:absolute;inset:-8%;width:116%;height:116%;max-width:none;object-fit:cover;`)

  > Background: the photo's small thumbnail, scaled to cover the screen and blurred. Oversized (inset -8%) so the
  > blur's soft edges fall off-screen. A 360 px thumbnail looks identical once blurred and costs far less memory.

- **Line 50** (above `.wp-bg.baked{filter:none}`): Already blurred by wallpapers/engine.js (bake), so no live filter: a moving CSS blur is redrawn every frame.
- **Line 51** (above `.wp-shade{position:absolute;inset:0;background:`): Darkening + vignette over the background only (the sharp photo sits above it)
- **Line 54** (above `.wp-fg{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);max-width:none;`)

  > Foreground: the WHOLE photo, never cropped or stretched. Its box has the photo's own aspect ratio (--ar, stored at
  > import) and is as large as fits inside --fg-size of the screen, so it can cast a soft shadow onto the background.
  > object-fit:contain is a second safety net against distortion.

- **Line 57** (on `width:min(calc(100dvw * var(--fg-size)),calc(100dvh * var(--fg-size) * var(--ar)));`): visible area, where supported
- **Line 60** (above `.backdrop.no-extend .wp-bg,.backdrop.no-extend .wp-shade{display:none}`): Background extension off: plain black around the photo
- **Line 70** (above `.slot{position:fixed;z-index:2;display:flex;flex-direction:column;gap:14px;pointer-even…`): ---------- Layer 2: corner slots ----------
- **Line 73** (above `.slot[data-corner^="b"]{bottom:calc(env(safe-area-inset-bottom,0px) + var(--edge) + 28p…`): Bottom corners sit above the mode dots (36 px row) so a wide widget can never cover them
- **Line 77** (above `.clock-block{text-shadow:0 1px 12px rgba(0,0,0,.45);pointer-events:none}`): clock
- **Line 81** (above `.clock-block{transition:background .6s var(--ease),padding .3s var(--ease);border-radiu…`): Over a bright part of the photo, a shadow isn't enough: give the clock the widget's frosted-glass backing.
- **Line 82** (above `.clock-block.on-bright{padding:10px 14px;background:rgba(12,14,13,.6)}`)

  > Solid backing, not a backdrop blur: the photo behind keeps moving, and a live blur over it would be redone on every
  > frame (battery). A little darker than the old frosted glass to stay as readable.

- **Line 85** (above `.widget{`)

  > ---------- Spotify widget ----------
  > Every size comes from a variable that ui/layout.js sets (fixed sizes × the − / + scale, plus your settings):
  > --w-width, --w-pad, --w-blur, --w-tint, --art, --art-radius, --t (text scale).

- **Line 90** (above `background:rgba(12,14,13,min(.95,calc(var(--w-tint) + .18)));border:1px solid var(--hair);`)

  > Solid tint, no backdrop blur (battery: the photo behind it moves, so a live blur is redone every frame).
  > +.18 makes up for the readability the blur used to add; "Background darkness" still works as before.

- **Line 94** (on `grid-template-rows:auto auto 1fr auto auto;`): the progress row stretches, so progress + controls sit together at the bottom
- **Line 97** (above `.widget.stacked{grid-template-columns:minmax(0,1fr);grid-template-rows:auto;`): Artwork too big for a side-by-side layout → artwork on top
- **Line 104** (above `.safe-area{position:fixed;visibility:hidden;pointer-events:none;`): ---------- dock: widget + −/+ buttons, placed anywhere (ui/layout.js sets transform: translate3d(x, y)) ----------
- **Line 108** (on `bottom:calc(env(safe-area-inset-bottom,0px) + var(--edge) + 28px)}`): 28 px keeps clear of the mode dots
- **Line 111** (on `-webkit-touch-callout:none}`): no iOS long-press callout
- **Line 113** (on `.dock.above{flex-direction:column-reverse}`): lower half of the screen: −/+ buttons above the widget
- **Line 114** (on `.dock.left{align-items:flex-start}`): left half: −/+ buttons on the left
- **Line 115** (on `.dock.no-anim{transition:opacity .5s var(--ease)}`): follow the finger instantly, no easing lag
- **Line 119** (above `.widget.resizing,.widget.resizing *{transition:width .3s var(--ease),height .3s var(--e…`): Smooth +/− resizing (only while resizing, so slider drags stay instant)
- **Line 127** (above `.art-layer{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:…`): Spotify design rules: artwork is never cropped, blurred, zoomed or covered
- **Line 135** (on `.w-logo img{display:block;width:max(70px,calc(70px * var(--s)));height:auto}`): full logo, never below Spotify's 70 px minimum
- **Line 140** (on `.w-meta.swap{opacity:0;transition-duration:.18s}`): old text out fast; new text fades in over .4s
- **Line 146** (above `.w-meta.full .title{-webkit-line-clamp:unset;display:block}`): Spotify rule: truncated metadata must be viewable — tapping shows the full text
- **Line 152** (above `.bar-fill{position:absolute;inset:0;background:var(--accent);border-radius:2px;transfor…`)

  > Fill and knob move with transform only (progressclock.js): the fill is full width and slides in from the left;
  > the knob sits at the right end of a full-width rail that slides the same way. No layout work per frame.

- **Line 162** (above `.ctl{position:relative;flex:none;width:max(36px,calc(40px * var(--s)));height:max(36px,…`): Buttons scale with the widget but never shrink below 36 px, so they stay easy to tap
- **Line 172** (above `.ctl.play .glyph{position:relative;display:block;width:calc(13px * var(--s));height:cal…`)

  > Play/pause glyph: two shapes that morph between a triangle (in two halves) and two bars via clip-path.
  > The glyph box is the height of the old icon's shapes (14/24 of the old 22px SVG), so it looks the same size.

- **Line 186** (above `.nav,.gear{position:fixed;z-index:3;width:44px;height:44px;border-radius:50%;border:1px…`): ---------- photo nav + gear (shown after a tap) ----------
- **Line 193** (above `body:not(.ui) .nav,body:not(.ui) .gear,body:not(.ui) .w-size button{-webkit-backdrop-fi…`): z-index 7: above the full-screen album art, lyrics and clock screens (3-4), so Settings works from every screen
- **Line 193** (above `body:not(.ui) .nav,body:not(.ui) .gear,body:not(.ui) .w-size button{-webkit-backdrop-fi…`): Hidden (opacity 0) buttons drop their backdrop blur, so it isn't kept alive over the moving photo.
- **Line 197** (above `.w-size{display:flex;gap:8px;opacity:0;pointer-events:none;transition:opacity .4s}`): ---------- widget size buttons (Feature A) ----------
- **Line 204** (above `.art-stage,.player-stage,.clock-stage,.lyrics-stage{position:fixed;inset:0;z-index:3;op…`)

  > ---------- display modes ----------
  > <body class="mode-photos | mode-artwork | mode-player | mode-lyrics | mode-clock"> decides which screen is visible.
  > A swap is a text hand-off. modes.js marks the screen you just left .leaving and the new one .entering.
  > - Backgrounds: the leaving screen stays on top and its background fades out (0.4 s screen to screen, 0.6 s to Photos).
  > Between two screens (body.screen-swap) the new one is already fully there underneath, so the photo never flashes
  > through; coming from Photos it fades in.
  > - Content (a screen's direct children; .art-fill is background): the old words go first, fast (0.15 s), then the
  > new ones fade and rise in, so the new screen's text never sits on top of the old screen.
  > - Covers (.art-covers, .pl-art) only fade, never move: handoff.js measures them right after the swap.
  > Every other screen is hidden at once, so a quick run of swipes never shows a screen you swiped past.

- **Line 205** (on `transition:none}`): "none" also cuts short a fade still running on a screen you swiped past
- **Line 230** (above `.art-stage{background:#000;display:grid;place-items:center}`)

  > Mode 2 — full-screen album artwork. The whole cover is shown (Spotify forbids cropping it); it fills the
  > screen's height, and the remaining space is a gradient of colours sampled from the cover's left and right edges.

- **Line 232** (above `.art-covers{position:absolute;inset:0}`)

  > The cover is square: it takes the screen's shorter side minus --art-margin on each side. --art-margin is in vmin
  > (a percentage of the shorter side), so the spacing adapts to screen size and orientation. Never cropped (contain).

- **Line 241** (above `.flight{position:fixed;left:0;top:0;z-index:5;transform-origin:0 0;pointer-events:none;…`): Cover hand-off (handoff.js): the flying copy sits above the screens (4); the real covers hide during the flight.
- **Line 250** (above `.player-stage{--pl-pad:9vmin;--cover:min(calc((100dvh - 2 * var(--pl-pad)) * .88),40dvw);`)

  > Player — the whole cover on the left (never cropped, corners of at most 8 px), the song and its controls on the
  > right. The right column is exactly as tall as the cover: song text at the top edge, controls at the bottom edge.
  > Background: the cover's edge colours (--fill-l / --fill-r from artmode.js), darkened, so it changes per song.

- **Line 265** (above `.pl-title{margin:0;font-weight:700;font-size:clamp(28px,3.6vw,52px);line-height:1.12;le…`)

  > Title: one line. When it is too long it scrolls right-to-left in a loop (a second copy follows the first, so the
  > loop is seamless), pausing at the start of each pass. --run (distance) and --dur are set by playermode.js.

- **Line 267** (on `padding-left:.6em;margin-left:-.6em}`): reaches into the column gap, so the left fade never dims a still title
- **Line 284** (above `.pl-bottom{display:flex;flex-direction:column;gap:clamp(10px,2vh,22px);container-type:i…`)

  > The controls row is exactly as wide as the position bar, in five equal columns, so the play button sits under the
  > middle of the bar and shuffle / repeat line up with its ends. Sizes follow the bar's width (cqi = 1% of it).

- **Line 290** (above `.pl-controls{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));align-items:cen…`): five equal columns, so the centres of all five buttons are evenly spaced even though Play is a different size
- **Line 300** (above `.pl-msg{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%)}`): Nothing playing / not connected: only the message, centred
- **Line 302** (above `@media (orientation:portrait){`): Portrait: cover on top, the rest below it
- **Line 310** (above `.clock-stage{display:flex;flex-direction:column;align-items:center;justify-content:cent…`): Mode 3 — clock over the current photo, darkened
- **Line 315** (above `.dots{position:fixed;z-index:6;left:50%;transform:translateX(-50%);bottom:calc(env(safe…`): ---------- mode dots ----------
- **Line 322** (above `.modal{position:fixed;inset:0;z-index:12;overflow-y:auto;display:flex;align-items:cente…`): ---------- connect modal ----------
- **Line 346** (above `a.btn{text-decoration:none}`): ---------- buttons ----------
- **Line 356** (above `.sheet{position:fixed;z-index:10;top:0;right:0;bottom:0;width:min(440px,100%);overflow-…`): ---------- settings sheet ----------
- **Line 360** (on `.sheet.open{transform:none;transition:transform .44s var(--out)}`): opens slower than it closes
- **Line 365** (above `.group-title{margin:26px 0 8px 16px;font-size:12px;font-weight:600;letter-spacing:.12em…`): groups: a small uppercase title, then a rounded card of rows separated by hairlines (iOS Settings)
- **Line 384** (above `.switch{appearance:none;-webkit-appearance:none;width:51px;height:31px;border-radius:16…`): switch: sand when on
- **Line 388** (above `.switch.press::after{width:33px}`): pressed: the knob stretches toward the far side; when on, it shifts left so its right edge stays put
- **Line 391** (above `.seg{position:relative;display:flex;flex:none;gap:2px;padding:2px;border-radius:9px;bac…`): segmented buttons (instead of drop-downs)
- **Line 391** (above `.seg{position:relative;display:flex;flex:none;gap:2px;padding:2px;border-radius:9px;bac…`)

  > Inchworm: one sand pill (.ind, placed by ui/settings.js) slides under the selected button,
  > its leading edge first and its trailing edge 70 ms behind.

- **Line 396** (above `.row.range input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:…`): slider: sand fill up to the thumb (--fill is set by ui/settings.js), round white thumb
- **Line 405** (above `.row.range .det{grid-area:input;position:relative}`)

  > Detents ("Change photo every"): the native range stays on top for touch, keyboard and VoiceOver but is drawn
  > transparent; an overlay (positioned by ui/settings.js) draws the track, ticks and a thumb that glides between stops.

- **Line 413** (on `.det-ticks{position:absolute;left:12px;right:12px;top:50%;pointer-events:none}`): 12px = half the thumb: ticks sit under thumb centres
- **Line 415** (above `.det-thumb{position:absolute;left:0;top:50%;width:24px;height:24px;margin-top:-12px;poi…`)

  > the knob travels the track minus its own width (left: p * (100% - 24px)), lining up with the native thumb. It is
  > only as wide as the knob, so it never sticks out past the track and makes Settings scroll sideways.

- **Line 422** (above `.collections{display:flex;flex-direction:column}`): collections
- **Line 440** (above `.toast{position:fixed;z-index:20;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) +…`): ---------- toast ----------
- **Line 449** (above `.ctl.extra{transition:color 1s var(--ease),transform .15s,opacity .2s}`): ======================= Added: lyrics, night mode, pan & zoom, accent =======================
- **Line 449** (above `.ctl.extra{transition:color 1s var(--ease),transform .15s,opacity .2s}`): ---------- accent colour fades when the song changes ----------
- **Line 451** (above `@keyframes kb-fg{`): ---------- slow pan & zoom (values per photo from wallpapers/engine.js; never crops — see kenBurns()) ----------
- **Line 460** (above `.lyrics-stage{background:linear-gradient(135deg,var(--fill-l,#15161a),var(--fill-r,#050…`): ---------- lyrics mode ----------
- **Line 462** (above `.lyrics-view{position:absolute;inset:0 0 72px;overflow:hidden;`): Songs without lyrics have no Lyrics screen at all: main.js moves you to Album art (see "lyrics availability")
- **Line 479** (above `:root.night{--sand:#ff4a3d;--fg:#ff4a3d;--fg-2:rgba(255,74,61,.78);--fg-3:rgba(255,74,6…`)

  > ---------- night mode (<html class="night">) ----------
  > Red text and controls, darker photos with a red cast, smaller clocks. The album cover itself is never tinted
  > (Spotify's rules) — only its surroundings get darker.

- **Line 479** (above `:root.night{--sand:#ff4a3d;--fg:#ff4a3d;--fg-2:rgba(255,74,61,.78);--fg-3:rgba(255,74,6…`): --accent is !important here because the album-art accent is set inline on <html>; at night red must win.
- **Line 502** (above `.library{position:fixed;inset:0;z-index:8;display:flex;flex-direction:column;`)

  > ======================= Spotify screen (ui/library.js) =======================
  > Slides down from the top. Left: now playing with large controls. Right: the library, which scrolls on its own.
  > Artwork follows Spotify's design rules: whole, unaltered, corners of at most 8 px.

- **Line 511** (above `.ns-frame{position:fixed;inset:0;z-index:30;width:100%;height:100%;border:0;background:…`)

  > ======================= Nightstand sheet (main.js › Nightstand sheet) =======================
  > The real Nightstand in an iframe. Slides up from the bottom (the mirror of the Spotify screen) and covers
  > everything except the sleep screen. :root.ns-up is set by route.js before the first paint when the app reopens
  > on Nightstand, so it is already up, with no slide. Reduce Motion: it fades instead.

- **Line 520** (above `.lib-sleep{flex:none;height:44px;min-width:44px;padding:0 11px;border-radius:22px;borde…`): sleep timer: moon button (shows the minutes left while running) and its menu
- **Line 536** (above `.sleep-screen{position:fixed;inset:0;z-index:40;background:#000;opacity:0;visibility:hi…`): sleep screen: black, above everything; a tap brings Encore back
- **Line 547** (above `.lib-now{display:flex;flex-direction:column;justify-content:center;gap:16px;min-height:…`): now playing
- **Line 566** (above `.lib-scroll{min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;…`): library
- **Line 602** (above `.lib-grab{flex:none;width:44px;height:5px;border-radius:3px;background:var(--fg-4);marg…`): a small handle at the bottom: "this panel closes upwards"
- **Line 604** (above `@media (max-width:820px), (orientation:portrait){`): Portrait / narrow screens: now playing becomes a compact row above the library

## `app/index.html`

- **Line 6** (above `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'sel…`): Content Security Policy: the browser refuses anything not on this list (see docs/SECURITY.md).
- **Line 21** (above `<div class="backdrop" id="backdrop" aria-hidden="true">`): ===== Layer 1: full-screen photos (wallpapers/engine.js swaps these two images) =====
- **Line 21** (above `<div class="backdrop" id="backdrop" aria-hidden="true">`)

  > Each slide = blurred background (from the small thumbnail) + darkening + vignette + the whole, sharp photo.
  > The engine fills the hidden slide, waits until it's decoded, then crossfades the two slides.

- **Line 35** (above `<div class="art-stage" id="artStage" aria-label="Album artwork">`): ===== Mode 2: full-screen album artwork (ui/modes.js). Whole cover, never cropped; sides filled with its colours. =====
- **Line 42** (above `<a class="stage-logo" id="stageLogo" href="https://open.spotify.com/" target="_blank" r…`): Required Spotify attribution; also links to the song on Spotify
- **Line 47** (above `<div class="player-stage empty" id="playerStage" aria-label="Player">`): ===== Player (ui/playermode.js): whole cover on the left; song, position and controls on the right. =====
- **Line 54** (above `<a class="pl-logo" id="plLogo" href="https://open.spotify.com/" target="_blank" rel="no…`): Required Spotify attribution; also links to the song on Spotify
- **Line 95** (above `<div class="lyrics-stage" id="lyricsStage" aria-label="Lyrics">`): ===== Lyrics mode (ui/lyricsmode.js). Only when lyrics are on. With no lyrics, the album-art screen shows instead. =====
- **Line 106** (above `<div class="clock-stage" id="clockStage" aria-label="Clock">`): ===== Mode 3: clock display =====
- **Line 111** (above `<nav class="dots" id="dots" aria-label="Display mode">`): Mode dots: show the current mode; tap one to jump to it
- **Line 125** (above `<div class="slot" data-corner="tl"></div>`): ===== Layer 2: four corner slots. ui/layout.js moves the widget and clock into them. =====
- **Line 135** (above `<div class="safe-area" id="safeArea" aria-hidden="true"></div>`)

  > Invisible: marks the usable screen area (edges, iPad safe areas, room for the mode dots).
  > ui/layout.js measures it to know where the widget may go.

- **Line 137** (above `<div class="dock" id="dock">`): ===== Dock: the Spotify widget + its −/+ buttons. Positioned freely by ui/layout.js (press-and-hold to drag). =====
- **Line 147** (above `<div class="w-head">`): Spotify attribution (required): official logo, which also links back to the item on Spotify
- **Line 195** (above `<div class="w-size" id="widgetSize">`): Widget size buttons (Feature A): resize the whole widget; appear with a tap
- **Line 203** (on `</div>`): /dock
- **Line 205** (above `<button class="nav prev" id="wpPrev" type="button" aria-label="Previous photo">`): Photo navigation (appears with a tap)
- **Line 216** (above `<section class="library" id="library" aria-label="Spotify" aria-hidden="true">`): ===== Spotify screen (ui/library.js): swipe DOWN from any screen to open, swipe UP (or the chevron) to close =====
- **Line 218** (above `<a class="lib-logo" id="libLogo" href="https://open.spotify.com/" target="_blank" rel="…`): Required Spotify attribution: the full logo (at least 70 px), linking back to Spotify
- **Line 222** (above `<button class="lib-sleep" id="libSleep" type="button" aria-label="Sleep timer: off" ari…`): Sleep timer (js/sleep.js): music fades and pauses, then Encore goes black and lets the iPad lock
- **Line 277** (above `<div class="modal" id="connect" hidden>`): ===== Connect Spotify (pop-up) =====
- **Line 300** (above `<aside class="sheet" id="sheet" aria-label="Settings" aria-hidden="true">`): ===== Settings: one scrolling page of groups (ui/settings.js builds the rows; ui/photos.js the collections) =====
- **Line 344** (above `<iframe class="ns-frame" id="nsFrame" src="nightstand/?embed=1" title="Nightstand" allo…`)

  > ===== Nightstand sheet: swipe UP slides it up over Encore, swipe DOWN inside it slides it away.
  > Loaded at start, so it lands complete. Encore keeps running underneath. =====

- **Line 347** (above `<div class="sleep-screen" id="sleepScreen" aria-hidden="true"></div>`): Shown when the sleep timer ends. Tap to come back (the music stays paused).

## `app/js/config.js`

- **Line 1** (above `export const SPOTIFY_CLIENT_ID = "";`): Optional: put your Spotify app's Client ID here so you don't have to type it on each device. A Client ID is public by design (it appears in the sign-in URL). Never put the Client Secret anywhere in this app.

## `app/js/lyrics/lrclib.js`

- **Line 1** (above `import { openDb, done as req } from "../util.js";`): Lyrics from LRCLIB (https://lrclib.net), a free, community-contributed lyrics database. ⚠ Not licensed by music publishers, and Spotify's Developer Policy III.5 may consider this "content from another service integrated with streams". Off by default; see docs/SECURITY.md for the accepted risk.  What is sent: only the song title, main artist, album name and length. No account, token or Spotify data. Results are cached on this device (IndexedDB, max 200 songs) so a song is looked up only once.
- **Line 4** (on `const CLIENT = "Encore (https://github.com/Joshua416ms/encore)";`): LRCLIB asks apps to identify themselves
- **Line 17** (on `if (count > MAX_CACHED) {`): remove the oldest entries
- **Line 21** (on `} catch {  }`): cache is optional
- **Line 24** (above `export function parseLrc(lrc) {`): Parses LRC text ("[01:23.45] line") into [{ t: ms, text }], sorted by time.
- **Line 35** (above `export async function getLyrics(track) {`)

  > Returns { status: "synced" | "plain" | "none", lines?, plain? } for a normalized track from playback.js.
  > "none" covers: not found, instrumental, podcast episode, network trouble, or rate limiting.

- **Line 48** (on `catch { return { status: "none" }; }`): offline: try again next time (not cached)
- **Line 50** (on `if (!r.ok) return { status: "none" };`): 429 (busy) or server error: not cached
- **Line 54** (above `const synced = typeof j.syncedLyrics === "string" ? j.syncedLyrics.slice(0, MAX_CHARS) …`): Treat everything from the service as untrusted text: strings only, length-limited, shown with textContent.

## `app/js/main.js`

- **Line 1** (above `import { redirectUri, beginLogin, handleRedirect, isConnected, logout, canSignIn, missi…`): Entry point: creates each component and connects them with small callbacks.  wallpapers/engine ──onShow(info)──▶ main ──▶ layout.setWallpaperInfo (widget gets darker over bright photos) └─▶ photos.markCurrent     (highlights the thumbnail) ui/settings ──onChange(key)──▶ main ──▶ layout.apply / engine.reschedule / clock spotify/playback ──onChange(state)──▶ main ──▶ nowPlaying.render (the widget's contents) nowPlaying ──onTrack(track)──▶ main ──▶ artMode.update (cover; reports its accent colour back) └─▶ player.update  (Player screen: cover and song text) └─▶ lyrics.update  (LRCLIB lyrics, only when turned on) modes ──onVertical("down"|"up")──▶ main ──▶ library.open/close (Spotify screen) or slide up the Nightstand sheet Nightstand iframe ──postMessage {close}──▶ main ──▶ slide the sheet down; main ──{shown, asleep}──▶ Nightstand every minute ──▶ night mode on/off sleep (js/sleep.js) ──onSleep──▶ main ──▶ black sleep screen, stop polling, let the iPad lock  Components never reach into each other directly, so each can be changed or replaced on its own.
- **Line 21** (above `const settings = { ...DEFAULTS, ...ls.getJSON("encore.settings", {}) };`): ---------- settings (persisted in localStorage as one JSON object) ----------
- **Line 24** (above `if (!WALL_STOPS.includes(settings.wallSecs)) settings.wallSecs = 300;`): Settings removed 2026-11-23 ("way too many settings"): old keys are forgotten, the rest are always FORCED. (Background blur came back as a slider on 2026-11-28.)
- **Line 29** (above `let toastTimer;`): ---------- toast ----------
- **Line 37** (above `function tickClock() {`): ---------- clock ----------
- **Line 42** (above `const h = d.getHours(), m = String(d.getMinutes()).padStart(2, "0");`): Clock mode: big digits without AM/PM, like StandBy
- **Line 48** (above `const toMin = t => { const [h, m] = String(t).split(":").map(Number); return (h || 0) *…`): ---------- night mode ----------
- **Line 53** (on `return a <= b ? now >= a && now < b : now >= a || now < b;`): the window may cross midnight
- **Line 57** (above `let syncing = Promise.resolve();`): Shows your active collection (switches the engine only when it changed, or when forced).
- **Line 61** (on `if (force || want !== engine.collection) { try { await engine.setCollection(want); } ca…`): storage unavailable
- **Line 67** (above `const layout = createLayout({ settings, save, onPositionChange: () => settingsUI.sync()…`): ---------- components ----------
- **Line 87** (above `const showsPosition = () => ["mode-player", "mode-lyrics", "lib-open"].some(c => docume…`): onChange only fires after playback.start(), by which time nowPlaying exists. The Player and Lyrics screens and the Spotify screen show the song position: poll often there, calmly elsewhere.
- **Line 97** (on `progress.wake();`): repaint the position bars from the new state
- **Line 101** (above `const progress = createProgressClock(playback);`): One shared 1 s clock for the position bars (see ui/progressclock.js).
- **Line 103** (above `let artAccent = null;`): Accent colour (feature 3): from the album art, Spotify green, or white.
- **Line 106** (on `if (settings.accent === "art") root.style.setProperty("--accent", artAccent || "#1ed760");`): fallback: Spotify green
- **Line 118** (above `const library = createLibrary({ client, playback, clock: progress, toast, missingScopes…`): The Spotify screen (swipe down). Reconnecting is needed once for sign-ins made before it existed.
- **Line 120** (above `let returnToLyrics = false;`)

  > ---------- lyrics availability ----------
  > The Lyrics screen only exists while the song has lyrics. If you were on it and the next song has none, Encore
  > moves you to Album art and remembers that (returnToLyrics); when a later song has lyrics, it takes you back.
  > Choosing a screen yourself (swipe, dot, key) forgets that memory: your choice wins.

- **Line 123** (on `else modes.refresh();`): hides/shows the dot; leaves Lyrics if it just vanished
- **Line 143** (on `progress.wake();`): start or stop the bar ticks for the new screen
- **Line 144** (on `if (showsPosition()) playback.hurry();`): polling speeds up again: fetch fresh state now
- **Line 157** (on `if (key === "kbOn" || key === "kbStrength") syncCollection(true);`): re-show so the new motion applies now
- **Line 158** (above `if (key === "bgBlur") { clearTimeout(blurTimer); blurTimer = setTimeout(() => syncColle…`): The blur is baked into each photo's background (wallpapers/engine.js), so the photo is re-shown with the new blur, once the slider rests for a moment (re-baking on every step of a drag would be wasted work).
- **Line 161** (on `progress.wake();`): e.g. the widget's progress bar was switched on
- **Line 168** (above `function setConnected(on) {`): ---------- Spotify connection state ----------
- **Line 176** (above `const REDIRECT = redirectUri();`): ---------- connect pop-up ----------
- **Line 215** (above `$("openPhotos").addEventListener("click", e => { e.stopPropagation(); settingsUI.open()…`): ---------- empty state ----------
- **Line 217** (above `$("wpPrev").addEventListener("click", e => { e.stopPropagation(); engine.prev(); showUI…`): ---------- photo navigation: ‹ › buttons (after a tap) and the ↑ ↓ keys. Swipes change display modes. ----------
- **Line 220** (above `let uiTimer;`): ---------- show/hide controls on tap ----------
- **Line 228** (on `if (modes.justSwiped()) return;`): that was a swipe, not a tap
- **Line 230** (above `const bare = !e.target.closest("button, a, input, select, textarea, #widget, #dots, #li…`): A tap on the bare screen toggles the gear and arrows: a second tap hides them at once instead of waiting 4 s. Taps on the widget, dots or other controls only keep them showing.
- **Line 243** (above `let wake = null, wakeWarned = false;`)

  > ---------- keep the screen on (Settings › Display › Keep screen on) ----------
  > iOS only grants the wake lock after a tap, and drops it when the app is hidden, so we ask again on every tap and
  > when the app comes back. If it can't be had, a toast says so once (instead of the old status line).

- **Line 244** (above `const wakeWanted = () => !asleep && (settings.wakeOn || sleep.active());`): The screen stays on when the switch is on, and ALSO while a sleep timer runs (a locked iPad freezes Encore, so the timer could never stop the music). After the sleep screen comes on, nothing holds it: the iPad locks by itself.
- **Line 254** (on `if (!wakeWanted()) releaseWake();`): switched off while the request was on its way
- **Line 256** (above `if (navigator.userActivation && navigator.userActivation.isActive && !wakeWarned) {`): Normal before the first tap after opening; only worth a message when a tap didn't help either.
- **Line 265** (above `let asleep = false;`)

  > ---------- sleep timer (decisions Q1–Q8) ----------
  > Started from the moon button in the Spotify screen. At the end the music has already faded and paused
  > (js/sleep.js); here the screen goes black, Encore stops working in the background and lets go of the screen.
  > A tap brings it back; the music stays paused.

- **Line 267** (above `onChange: () => queueMicrotask(() => { sleepButton.render(); updateWake(); }),`): queueMicrotask: onChange can fire while createSleepTimer is still running, before `sleep` exists.
- **Line 273** (on `tellNightstand();`): Nightstand lets go of the screen too
- **Line 288** (above `document.addEventListener("visibilitychange", () => {`): ---------- pause work while hidden (saves battery, avoids wasted requests) ----------
- **Line 291** (on `if (asleep) return;`): stays black until you tap
- **Line 293** (on `layout.apply();`): the iPad may have rotated while the app was in the background: re-fit the widget
- **Line 294** (on `applyNight();`): time has passed: night may have begun or ended
- **Line 301** (above `function makeTouchIcon() {`): ---------- Home Screen icon (drawn once, used by Add to Home Screen) ----------
- **Line 316** (above `const nsFrame = $("nsFrame");`)

  > ---------- Nightstand sheet ----------
  > Nightstand is an iframe (nightstand/?embed=1) loaded at start and kept on top of Encore. Swipe UP here → it slides up
  > from the bottom (CSS :root.ns-up); swipe DOWN in Nightstand → it posts {type:"nightstand", close:true} and slides
  > back down. Encore keeps running underneath, but its wallpaper
  > slideshow rests while covered, and Nightstand rests its clock and slideshow while it is down ({shown}).
  > standby.app remembers which one was up, so the Home Screen icon reopens it (route.js).

- **Line 326** (above `for (const el of document.body.children) if (el !== nsFrame && el.id !== "sleepScreen" …`): Encore can't be tapped or typed into while covered: everything except the sheet and the sleep screen is inert.
- **Line 331** (on `try { nsFrame.contentWindow.focus(); } catch {}`): keys go to Nightstand
- **Line 342** (above `if (typeof e.data.wakeOn === "boolean") {`): Keep screen on is one shared setting (encore.settings.wakeOn): Nightstand changed it, so adopt it here too, or Encore's next save would write its stale value back.
- **Line 349** (on `nsFrame.addEventListener("load", tellNightstand);`): it may load after start() ran
- **Line 351** (above `setInterval(() => { if (!document.hidden) applyNight(); }, 60000);`): ---------- every minute: night mode ----------
- **Line 353** (above `(async function start() {`): ---------- start ----------
- **Line 360** (on `if (nsUp()) setNightstand(true);`): reopened on Nightstand (route.js): the sheet is already up
- **Line 364** (on `const result = await handleRedirect(id);`): always runs, so a ?code= never lingers in the address bar
- **Line 369** (on `await syncCollection(true);`): your active collection

## `app/js/route.js`

- **Line 1** (above `(function () {`): Reopens whichever app you used last (Encore or Nightstand) when the Home Screen icon starts at "./". Nightstand is a sheet inside Encore (main.js › Nightstand sheet): if it was up last time, :root.ns-up puts it up again before the page draws, so it is simply there — no slide, no flash of Encore. Skipped when the address has a query (?code=... while finishing Spotify sign-in).
- **Line 6** (on `} catch (e) {  }`): storage blocked: just stay on Encore

## `app/js/sleep.js`

- **Line 1** (above `import { createClient } from "./spotify/client.js";`): Sleep timer, shared by Encore and Nightstand (Nightstand loads it with import()).  You pick 15/30/45/60 min ──▶ the end time is saved in localStorage, so it keeps running when you swipe to Nightstand and back (each app is its own page; a page switch would otherwise lose a JavaScript timer). 30 s before the end ──▶ the Spotify volume fades to 0 (only on devices that allow volume control) at the end ──▶ Spotify pauses, the old volume is put back (so tomorrow isn't silent), then onSleep(): the app goes black and stops keeping the screen awake, so the iPad locks by itself.  While the iPad is locked, Safari freezes the page, so nothing here can run. That is why the app keeps the screen on while a timer is running, even when "Keep screen on" is off (decision Q8).
- **Line 5** (on `const KEY = "encore.sleepAt";`): end time in ms since 1970; missing = no timer
- **Line 6** (on `const VOL_KEY = "encore.sleepVol";`): volume before the fade, kept in storage in case the page reloads mid-fade
- **Line 9** (above `const LATE_MS = 15 * 60000;`): If the page only wakes up long after the end (the iPad was locked anyway), the moment has passed: forget the timer instead of pausing music you may have started since.
- **Line 49** (on `const steps = Math.max(1, Math.round(left / 3000));`): one small step every ~3 s
- **Line 52** (on `if (endAt() !== at) return;`): cancelled during the fade
- **Line 59** (above `const now = await client.playback().catch(() => null);`): Ask again: music may have been started or stopped during the last 30 seconds.
- **Line 74** (above `document.addEventListener("visibilitychange", () => { if (document.visibilityState === …`): The page was frozen or hidden: catch up as soon as it is visible again.
- **Line 79** (above `set(minutes) { ls.set(KEY, Date.now() + minutes * 60000); changed(); },`): Start (or restart) the timer for this many minutes.
- **Line 80** (above `async cancel() {`): Stop the timer. If the fade had started, the volume goes back up.
- **Line 82** (on `if (ls.get(VOL_KEY)) { await wait(600); await restoreVolume(); }`): let a fade step already on its way land first
- **Line 86** (above `minutesLeft: () => { const at = endAt(); return at ? Math.max(0, Math.ceil((at - Date.n…`): Whole minutes left, rounded up (0 when no timer).

## `app/js/spotify/auth.js`

- **Line 1** (above `import { ls as store } from "../util.js";`): Spotify sign-in: Authorization Code flow with PKCE. No client secret exists anywhere in this app — PKCE is Spotify's supported flow for apps that can't keep one. Tokens are stored only on this device (localStorage for this site's origin).
- **Line 5** (above `export const SCOPES = [`): Least privilege: only the permissions Encore actually uses. user-read-playback-state   -> GET /me/player and /me/player/devices (what's playing, on which device) user-modify-playback-state -> play, pause, skip, seek, shuffle, repeat, volume, switch device, play a playlist/album The Spotify screen (swipe down) only READS your library; it never changes it: playlist-read-private        -> GET /me/playlists (your private playlists) playlist-read-collaborative  -> GET /me/playlists (collaborative ones) and their songs user-library-read            -> GET /me/albums (saved albums) user-read-recently-played    -> GET /me/player/recently-played user-read-currently-playing  -> GET /me/player/queue (Up next)
- **Line 21** (above `export function redirectUri() {`): The exact address Spotify must send you back to. Register this in the Spotify dashboard.
- **Line 47** (above `export async function beginLogin(clientId) {`): Sends the browser to Spotify's consent page.
- **Line 86** (on `refresh: j.refresh_token || previousRefresh,`): Spotify may rotate refresh tokens
- **Line 97** (above `export async function handleRedirect(clientId) {`)

  > If the page was opened by Spotify's redirect (?code= or ?error=), finish sign-in.
  > Returns null when this isn't a redirect, {ok:true} on success, or {error} on failure.

- **Line 100** (above `history.replaceState(null, "", redirectUri());`): Remove ?code=... from the address bar and history straight away, whatever happens next.
- **Line 129** (above `export async function getAccessToken(clientId, force = false) {`): A valid access token, refreshing it when it has expired (or when force is true).
- **Line 140** (above `const latest = load();`): Spotify replaces the refresh token each time it is used. If another tab of Encore refreshed first, our copy is now outdated — but storage already holds the new one. Use it instead of signing out.
- **Line 142** (on `logout();`): really revoked: sign in again
- **Line 154** (above `export function missingScopes() {`): Permissions this device's sign-in is missing (an older sign-in from before the Spotify screen existed).

## `app/js/spotify/client.js`

- **Line 1** (above `import { getAccessToken } from "./auth.js";`): Thin Spotify Web API client. Every call goes to the official Web API with the signed-in user's token.
- **Line 8** (on `this.status = status;`): HTTP status, 0 when offline
- **Line 9** (on `this.reason = reason;`): e.g. PREMIUM_REQUIRED, NO_ACTIVE_DEVICE, RATE_LIMITED, NOT_CONNECTED, OFFLINE
- **Line 76** (above `playItem: ({ contextUri, offsetUri, uris }) => call("PUT", "/me/player/play", {`): Start playing: a playlist/album (contextUri, optionally from one song) or a list of songs (uris).
- **Line 80** (above `queue: () => call("GET", "/me/player/queue"),`): Library (read-only; see SCOPES in auth.js)
- **Line 82** (above `playlistItems: (id, offset = 0) => call("GET", '/playlists/${encodeURIComponent(id)}/it…`): Songs of a playlist. Spotify only allows this for playlists you own or collaborate on (others: 403).

## `app/js/spotify/playback.js`

- **Line 1** (above `import { spotifyWebUrl } from "../util.js";`): Keeps a local copy of Spotify's playback state in sync and runs the controls. Spotify offers no push updates for the Web API, so this polls (faster while playing, slower when idle, never while the app is hidden) and moves the progress bar locally between polls.
- **Line 3** (on `const POLL_PLAYING = 3000;`): while a screen shows the song position (Player, Lyrics, Spotify screen)
- **Line 4** (on `const POLL_PLAYING_CALM = 10000;`): while playing but no screen shows it: saves battery and requests.
- **Line 5** (above `const POLL_IDLE = 8000;`): Song changes still show promptly: schedule() polls just after the song should end.
- **Line 8** (above `function safeSpotifyUrl(item) {`): Only ever link to Spotify's own site. A link built from API data must never be able to become something like "javascript:..." — so we check the address instead of trusting it.
- **Line 30** (on `artist: isEpisode ? "" : ((item.artists || [])[0]?.name || ""),`): main artist only (used for lyrics lookup)
- **Line 50** (above `export function createPlayback(client, onChange, wantsFast = () => true) {`): wantsFast(): true while a screen shows the song position, so pauses and seeks from other devices show quickly.
- **Line 52** (on `let status = null;`): last SpotifyError, or null when healthy
- **Line 73** (on `if (left > 0 && left < ms) ms = Math.max(600, left + 500);`): catch the song change promptly
- **Line 119** (on `schedule(450);`): confirm with Spotify shortly after
- **Line 130** (above `hurry() { if (running && !inflight && performance.now() - syncedAt > 2000) sync(); },`): A screen that shows the position just opened: poll now if the last answer is more than 2 s old.
- **Line 137** (above `skip: n => command(async () => { for (let i = 0; i < n; i++) await client.next(); }),`): Jump ahead in Up next: one "next" per song, one after the other (Spotify has no "skip to queue item").

## `app/js/ui/artmode.js`

- **Line 1** (above `import { $, makeCanvas, spotifyLink } from "../util.js";`): Full-screen album artwork mode (Feature B). Spotify's design rules: the cover must not be cropped, blurred or covered, and Spotify must be credited. So the whole cover is shown as large as the screen height allows, the space beside it is filled with a gradient of colours sampled from the cover's left and right edges, and the Spotify logo sits in a corner.
- **Line 8** (above `const sampleEdges = (url, isCurrent) => new Promise(done => {`): Reads the average colour of a 2-pixel-wide strip at each side of a 16×16 copy of the cover. This works because Spotify's image server sends "Access-Control-Allow-Origin: *" (checked 2026-11-18). Resolves once the colours are set (or reset), so the cover can come in after the colour.
- **Line 20** (on `const n = d.length / 4, k = 0.8;`): slightly darker than the edge so the cover stands out
- **Line 23** (above `root.style.setProperty("--fill-l", avg(0));`): On the page root, so the Lyrics screen can use the same colours as its background.
- **Line 26** (on `} catch { resetFill(); }`): canvas refused to read the pixels: plain black is fine
- **Line 37** (above `function accentFrom(px) {`): Accent colour (feature 3): the most vivid colour on the cover, made light enough to read on the dark widget. Returns null when the cover is basically black/white/grey (→ the caller falls back to Spotify green).
- **Line 41** (on `const score = s * (1 - Math.abs(l - 0.5) * 1.6);`): vivid, not too dark or too light
- **Line 57** (above `const show = crossfader(a, b, {`): Colour first: the background starts fading to the new cover's colours, and the cover follows 180 ms later. The old cover stays on screen until the new one is decoded, so there is never a blank frame.
- **Line 62** (above `function update(track, connected) {`): Called whenever the playing item changes. track = normalized track from playback.js, or null.

## `app/js/ui/handoff.js`

- **Line 1** (above `import { OUT, reducedMotion } from "../util.js";`): Cover hand-off between the Album art and Player screens: while the screens swap (about 0.6 s, in CSS), a copy of the cover flies from where it sits on one screen to where it sits on the other. The real covers are hidden (body.handoff) during the flight. The copy uses object-fit:contain, so the cover is never cropped (Spotify rule). Skipped with reduced motion (the screen swap stays). A new mode change during a flight ends it at once.
- **Line 4** (above `const BOX = { artwork: ".stage-art.on", player: ".pl-art" };`): The box that holds the visible cover on each screen, and the <img> showing it.
- **Line 18** (above `function prepare(from, to) {`): Called before the mode classes change. Returns a function to call right after they changed (or null).
- **Line 28** (on `if (!target || !timg || (timg.currentSrc || timg.src) !== src) return;`): no cover there, or a different one
- **Line 39** (on `], { duration: 600, easing: OUT, fill: "forwards" });`): as long as the screen swap

## `app/js/ui/layout.js`

- **Line 1** (above `import { FIXED } from "./settings.js";`): Layout: turns settings into the widget's size and position, places the clock, and handles dragging.  SIZE — each setting becomes its own CSS custom property on the widget (--w-width, --art, --t, ...). The CSS grid reads them separately, so changing artwork size never changes text size or widget width.  POSITION — the widget and its −/+ buttons live in one "dock". Its position is stored as two fractions of the free space: wX (0 = left edge … 1 = right edge) and wY (0 = top … 1 = bottom). Because they are fractions, • any value 0–1 is always fully on screen (it can't be lost off the edge), • resizing the widget or rotating the iPad keeps it in the same relative place, • the four corner presets are just (0,0) (1,0) (0,1) (1,1).
- **Line 1** (on `import { FIXED } from "./settings.js";`): widget width, padding, blur, corners: fixed, no longer settings
- **Line 5** (on `const EDGE = 20;`): must match --edge in app.css
- **Line 6** (above `export const SCALE_MIN = 0.8, SCALE_MAX = 1.8, SCALE_STEP = 0.1;`): Feature A limits. 0.8 keeps the song title at ≥ 12.8 px (tested: 0.7 gave 11.2 px, too small at a distance).
- **Line 7** (on `const INFO_MIN = 150;`): narrowest text column we allow beside the artwork before stacking
- **Line 8** (on `const GAP = 14;`): must match --gap in app.css
- **Line 11** (on `const HOLD_MS = 400;`): press-and-hold time before the widget lifts and can be dragged
- **Line 12** (on `const SLOP = 10;`): px the finger may wander during the hold; more = it's a swipe, not a drag
- **Line 13** (on `const SNAP = 32;`): px: dropping this close to a corner snaps exactly into it
- **Line 22** (on `let lum = null;`): brightness of each corner of the current photo (from the wallpaper engine)
- **Line 24** (above `function apply({ animate = false } = {}) {`): ===================== size =====================
- **Line 29** (above `const fitScale = (vw - 2 * edge) / FIXED.wWidth;`): Feature A — overall size: one multiplier for every widget dimension, so proportions never change. If the scaled widget would be wider than the screen, the multiplier is reduced to fit.
- **Line 32** (above `const width = Math.max(220, Math.min(FIXED.wWidth * scale, vw - 2 * edge));`): Widget size (each setting × scale), limited to what fits on this screen.
- **Line 36** (above `const art = Math.max(40, Math.min(s.artSize * scale, inner, Math.round(vh * 0.6)));`): Artwork size: your setting × scale, but never wider than the widget or taller than 60% of the screen.
- **Line 38** (above `const artOn = !!s.artOn;`): Spotify policy: show artwork and/or song info. If both were off, keep the song info.
- **Line 41** (above `const stacked = artOn && inner - art - GAP * scale < INFO_MIN * scale;`): Not enough room for text beside the artwork → put the artwork on top.
- **Line 57** (on `w.setProperty("--art-radius", FIXED.artRadius + "px");`): Spotify: max 8 px
- **Line 61** (on `$("widgetLarger").disabled = s.wScale >= SCALE_MAX - 0.001 || scale < s.wScale;`): already as big as the screen allows
- **Line 63** (above `root.style.setProperty("--clock-scale", s.clockSize);`): Clock
- **Line 67** (above `root.style.setProperty("--wall-fade", s.wallFade + "s");`): Photos: whole photo in front, blurred extension behind (each value is its own CSS variable)
- **Line 75** (above `root.style.setProperty("--art-margin", s.artMargin + "vmin");`): Album art mode: spacing around the cover, and its background
- **Line 78** (above `if (PRESETS[s.wPos]) [s.wX, s.wY] = PRESETS[s.wPos];`): A corner preset (from Settings) means fixed fractions; "custom" keeps the dragged fractions.
- **Line 83** (above `function room() {`): ===================== position =====================
- **Line 83** (above `function room() {`): Usable rectangle (edges, iPad safe areas, room for the dots), measured from the invisible #safeArea element. Plus how far the widget can move inside it (maxX, maxY).
- **Line 89** (above `function placeDock(animate) {`): Converts the stored fractions into pixels. Called after every size change, rotation or setting change.
- **Line 94** (on `dock.classList.toggle("above", clamp01(s.wY) > 0.5);`): lower half: −/+ above the widget
- **Line 95** (on `dock.classList.toggle("left", clamp01(s.wX) < 0.5);`): left half: −/+ on the left
- **Line 98** (on `placeClock(x, y);`): immediately, using the target position (not waiting for a frame or the animation)
- **Line 100** (above `dock.addEventListener("transitionend", e => { if (e.target === dock && e.propertyName =…`): After an animated move, check the clock again against where the widget really ended up.
- **Line 102** (above `if ("ResizeObserver" in window) new ResizeObserver(() => { if (!drag || !drag.armed) pl…`): The widget's size can change by itself (new song title, connect state…): keep it inside the screen.
- **Line 104** (above `function placeClock(targetX, targetY) {`): Clock: stays in its chosen corner unless the widget is on top of it; then it moves to the corner farthest from the widget (your clock setting is not changed).
- **Line 108** (above `const r = widget.getBoundingClientRect(), d = dock.getBoundingClientRect();`): Widget rectangle: where it is going (if given) or where it is now.
- **Line 119** (above `const nearestCorner = () => (settings.wY < 0.5 ? "t" : "b") + (settings.wX < 0.5 ? "l" …`): Nearest corner of the photo, for readability (the widget can be anywhere now).
- **Line 121** (above `function applyTint() {`): Readability over bright photos: darken the widget more when its part of the photo is bright.
- **Line 131** (above `let drag = null, frame = 0;`)

  > ===================== dragging (press, hold, move) =====================
  > • Never starts on a control (buttons, links, progress bar) → taps keep working normally.
  > • Needs a 0.4 s hold without moving. Moving earlier = a swipe (display modes), and the drag is cancelled.
  > • While lifted, the dock follows the finger 1:1 (one update per screen frame) and is clamped to the screen.
  > • On release: saved as fractions; within 32 px of a corner it snaps there (animated).

- **Line 141** (on `try { widget.setPointerCapture(d.id); } catch {}`): keep receiving moves even if the finger leaves the widget
- **Line 150** (on `if (Math.hypot(dx, dy) > SLOP) { clearTimeout(drag.timer); drag = null; }`): it's a swipe
- **Line 166** (on `if (!d.armed) return;`): a normal tap or a swipe: nothing to do
- **Line 168** (above `const swallow = ev => { ev.stopPropagation(); ev.preventDefault(); };`): The release would also count as a tap on the song text; swallow that one click.
- **Line 171** (on `if (e.type === "pointercancel") { placeDock(true); return; }`): interrupted (e.g. a system gesture): go back
- **Line 175** (above `let preset = "custom";`): Snap to a corner when dropped close to it
- **Line 183** (on `placeDock(true);`): animates the small snap (or stays put)
- **Line 193** (above `function resize(step) {`): ===================== Feature A: −/+ whole-widget size =====================
- **Line 193** (above `function resize(step) {`): Resizing keeps the position fractions, so the widget stays where you put it (only clamped to fit).

## `app/js/ui/library.js`

- **Line 1** (above `import { statusMessage, formatTime, paintControlsLook } from "./nowplaying.js";`): The Spotify screen: a panel that slides down from the top (swipe DOWN from any screen; swipe UP to close).  left  — now playing: cover, title, large controls, progress, volume right — scrolls: Up next (queue) · Your playlists · Saved albums · Recently played tapping a playlist/album opens its song list with a big Play button; tapping a song plays from there.  Read-only on purpose: Encore never changes your library (no search, no "+ Queue" for now). Spotify only shares the songs of playlists you OWN or COLLABORATE on; others show cover, name and Play only. Every text from Spotify is inserted with textContent (never as HTML), and links/images are checked first.
- **Line 5** (on `const STALE_MS = 10 * 60 * 1000;`): playlists/albums/history are re-fetched when older than this
- **Line 6** (on `const MAX_PAGES = 4;`): up to 200 songs per playlist/album, 200 playlists/albums
- **Line 10** (above `function safeImage(images, want = 300) {`): Only Spotify's image servers (the page's Content Security Policy enforces the same list).
- **Line 16** (above `const sorted = [...list].sort((a, b) => (a.width || 0) - (b.width || 0));`): The smallest image that is still at least `want` px wide (sharp on Retina, light on memory); else the largest.
- **Line 37** (above `function show() {`): ---------- open / close ----------
- **Line 46** (on `playback.hurry();`): this screen shows the position: poll often again, starting now
- **Line 58** (on `panel.addEventListener("click", e => e.stopPropagation());`): taps inside don't reach the "show controls" handler
- **Line 60** (above `let lastArt = null;`): ---------- now playing (left column) ----------
- **Line 78** (above `const dev = state && state.device, vol = $("libVolume");`): Volume: some devices (e.g. some speakers, the iPhone app) don't allow it.
- **Line 82** (on `if (canVolume && Date.now() - volumeTouched > 2500) vol.value = dev.volume;`): don't fight your finger
- **Line 84** (above `function renderProgress(next) {`): Repainted by the shared progress clock (progressclock.js) while this screen is open.
- **Line 104** (on `volTimer = setTimeout(() => run(() => playback.setVolume(v)), 250);`): one request after you stop moving
- **Line 107** (above `async function allPages(fetchPage) {`): ---------- library (right column) ----------
- **Line 122** (on `if (missing.length) { main.textContent = ""; return; }`): older sign-in: only "now playing" works until you reconnect
- **Line 126** (on `else if (!detailFor) renderMain();`): reopened: show what we have at once (lists fold back to 12)
- **Line 147** (on `renderQueue();`): only Up next changes: "Show all" and the scroll position stay as they are
- **Line 150** (above `async function refreshQueue() {`): Called when the song changes: Up next has moved on.
- **Line 207** (above `const head = wrap.parentElement && wrap.parentElement.querySelector("h3");`): Folding up can leave you far below the list: bring its title back into view.
- **Line 217** (above `let queueBox = null, jumping = false;`): Up next: tapping a song jumps to it, like the Spotify app (skip forward once per song before it).
- **Line 221** (on `q.replaceChildren(q.firstChild);`): keep the title
- **Line 249** (above `queueBox = section("Up next");`): Up next (filled by renderQueue, which can redo it alone)
- **Line 253** (above `const listSection = (title, items, empty, fill) => {`): A section shows the error, the empty text, or its items.
- **Line 263** (above `const seen = new Set();`): Recently played (the same song can appear several times: show it once)
- **Line 270** (above `async function openDetail(item, kind) {`): ---------- playlist / album detail ----------
- **Line 304** (above `const mine = kind === "album" || item.collaborative || (me && item.owner && item.owner.…`): Spotify only lists the songs of your own and collaborative playlists.
- **Line 317** (on `if (detailFor !== item.id) return;`): you went back or opened something else meanwhile
- **Line 322** (above `const playable = !t.is_local;`): Songs stored only on a computer ("local files") can't be started from here.

## `app/js/ui/lyricsmode.js`

- **Line 1** (above `import { getLyrics } from "../lyrics/lrclib.js";`): Lyrics mode: shows the current song's lyrics, highlighting the line being sung. The Lyrics screen only exists while the current song HAS lyrics (`has`). When that changes, onAvailability(has) tells main.js, which moves you to Album art (and back again later; see main.js "lyrics availability"). While the next song's lyrics are loading, the screen keeps showing the previous lyrics, so there is exactly one transition: straight to the new lyrics, or straight to Album art.
- **Line 15** (above `async function update(track) {`): Called whenever the playing item changes (and when lyrics are switched on/off).
- **Line 21** (above `loading = true;`): Keep showing the old lyrics (and title), frozen, until the new ones are known.
- **Line 23** (on `if (mine !== ticket) return;`): the song changed while we were waiting
- **Line 40** (on `li.textContent = text || "♪";`): textContent: lyrics are shown as plain text, never as HTML
- **Line 47** (above `function lineAt(ms) {`): Index of the line being sung at time ms (binary search over the sorted timestamps).
- **Line 56** (above `let lineTimer = null;`): Synced lyrics: no polling. Each update sets one timer for the moment the next line starts.
- **Line 72** (above `const s = playback.state, dur = s && s.track ? s.track.duration : 0;`): No timestamps: scroll through the text in step with the song's progress (once a second, via the clock).
- **Line 79** (above `return { update, refresh: () => tick(true), sync: () => tick(false), get has() { return…`): refresh: redraw everything (screen shown, offset changed). sync: after a poll, seek or pause — move on if needed and set the next line's timer again from the corrected position.

## `app/js/ui/modes.js`

- **Line 1** (above `export const ALL_MODES = ["photos", "artwork", "player", "lyrics", "clock"];`): Display modes: photos + music widget, full-screen album artwork, player (cover + controls), lyrics (only when turned on AND the song has lyrics), clock. The current mode is a class on <body> (mode-photos / mode-artwork / mode-player / mode-lyrics / mode-clock); CSS shows the layer. The screen you just left gets .leaving (its words go, then its background fades out on top) and the new one .entering (its words fade and rise in); see "display modes" in app.css. Navigation: horizontal swipe anywhere that isn't a control, or tap a dot. The choice is saved in settings. Vertical swipes are reported to main.js (onVertical): down opens the Spotify screen, up goes to Nightstand. They must start away from the top and bottom edges, where iPadOS has its own gestures (Control Centre, Home). Every change says who made it: "user" (swipe, dot, keyboard) or "auto" (automatic switching), so automatic switching can step back when you choose a screen yourself.
- **Line 4** (above `const NO_SWIPE = "button, a, input, select, textarea, label, .bar, #sheet, #connect, .d…`): Where a swipe must NOT start: anything you tap or drag on purpose.
- **Line 5** (above `const NO_VSWIPE = "input, select, textarea, .bar, #sheet, #connect, .w-size, .lib-scrol…`): Vertical swipes may start on buttons (the Spotify screen is mostly buttons); the click that would follow is cancelled.
- **Line 6** (on `const ENTER_MS = 700;`): a little longer than the words' entrance in app.css (0.15 s delay + 0.45 s)
- **Line 7** (on `const EDGE_ZONE = 56;`): px at the top and bottom of the screen where vertical swipes may not start
- **Line 8** (on `const MIN_DISTANCE = 60;`): px the finger must travel sideways
- **Line 9** (on `const MAX_TIME = 700;`): ms — a swipe is a quick flick, not a slow drag
- **Line 16** (above `const available = () => ALL_MODES.filter(m => m !== "lyrics" || (settings.lyricsOn && h…`): Lyrics mode only exists when lyrics are turned on and the current song has some.
- **Line 20** (on `if (!list.includes(mode)) mode = mode === "lyrics" ? "artwork" : "photos";`): no lyrics → the cover instead
- **Line 22** (on `const fly = handoff && from ? handoff.prepare(from, mode) : null;`): measure the cover before the screens swap
- **Line 24** (above `document.querySelectorAll(".leaving").forEach(s => s.classList.remove("leaving"));`): Only the screen you just left may still show (fading out on top); any other is hidden at once.
- **Line 26** (on `body.classList.toggle("screen-swap", !!STAGE[from]);`): screen to screen: the new one is there at once underneath
- **Line 40** (above `function enter(stage) {`): The new screen's words fade and rise in. The class comes off once that's done, so content that appears later (e.g. a song loading) doesn't replay the entrance.
- **Line 44** (on `void stage.offsetWidth;`): restart the animation if this screen was entering a moment ago
- **Line 49** (above `function step(dir) {`): No wrap-around (like iPad StandBy): swiping past the last mode does nothing.
- **Line 56** (above `document.addEventListener("pointerdown", e => {`): Pointer Events cover touch, Apple Pencil and mouse with one set of handlers.
- **Line 61** (on `h: !e.target.closest(NO_SWIPE) && !(isPanelOpen && isPanelOpen()),`): may become a horizontal swipe
- **Line 62** (on `v: !inEdge && !e.target.closest(NO_VSWIPE),`): may become a vertical swipe
- **Line 69** (on `if (isDragging()) return;`): the widget is being moved, not a swipe
- **Line 76** (on `step(dx < 0 ? 1 : -1);`): swipe left → next mode, right → previous
- **Line 82** (above `document.addEventListener("click", e => {`): A swipe that started on a button must not also press it.
- **Line 89** (on `refresh: () => set(settings.mode, "auto"),`): re-check availability (e.g. lyrics turned on/off)
- **Line 91** (on `justSwiped: () => Date.now() - swipedAt < 400,`): lets main.js ignore the "click" that ends a swipe

## `app/js/ui/nowplaying.js`

- **Line 1** (above `import { createMover, slideFill } from "./progressclock.js";`): Renders the Now Playing screen from the playback state and wires its controls.
- **Line 11** (above `export function crossfader(a, b, { onHasImage, prepare, delay = 0, delayFirst = false }…`)

  > Two stacked <img> layers; the new image is fully decoded before it fades in, so there is never a blank frame.
  > onHasImage(bool): called when a cover is shown or cleared.
  > prepare(url, isCurrent): awaited together with the decode (Album art samples the cover's colours there).
  > delay (ms): wait this long after decoding before the fade starts, so the colour leads; only between songs
  > unless delayFirst.

- **Line 25** (on `back.decode().catch(() => {  }),`): still show it once loaded
- **Line 62** (above `const buttons = wireControls({ play: "playBtn", prev: "prevBtn", next: "nextBtn", shuff…`): ---------- controls ----------
- **Line 69** (above `function render(state, err) {`): ---------- render from state ----------
- **Line 73** (above `const id = t ? t.id : null;`): text, with a soft swap when the song changes
- **Line 88** (on `opts.onTrack && opts.onTrack(t || null);`): lets the full-screen artwork mode follow the current song
- **Line 89** (above `$("openSpotify").href = spotifyLink(t);`): "Open Spotify" links back to the exact song/episode (playback.js only passes open.spotify.com links).
- **Line 91** (above `const dev = state && state.device;`): device
- **Line 95** (above `const restricted = !!(dev && dev.restricted);`): buttons: enabled only when Spotify says the action is allowed
- **Line 99** (above `let msg = controlsMessage(err, premiumBlocked, restricted);`): status line
- **Line 104** (above `}`): The bar itself is repainted by the progress clock (main.js wakes it after every update).
- **Line 109** (above `export function controlsMessage(err, premium, restricted) {`)

  > Problems that affect the playback controls: the error itself (unless it's only "not connected"), else missing
  > Premium, else a device that can't be controlled. "" when there is none.

- **Line 116** (above `export function wireControls(ids, playback) {`): Wires play/skip/shuffle/repeat buttons (element ids) to playback; returns the elements for paintControls.
- **Line 126** (above `export function tapForFullText(meta, { stopPropagation = false } = {}) {`): Tapping (or Enter on) the song text shows it in full (Spotify requires truncated metadata to be viewable).
- **Line 132** (above `export const noTrackMessage = (track, connected, notConnected) =>`): What the full-screen modes say when there is no cover to show.
- **Line 135** (above `export function paintControlsLook({ play, shuffle, repeat }, state) {`): Shows play/pause, shuffle on/off and the repeat mode on the buttons (the Spotify screen uses only this part).
- **Line 147** (above `export function paintControls(buttons, state, locked) {`)

  > Sets the play/skip/shuffle/repeat buttons from the playback state. Shared by the widget and the Player screen:
  > a button is enabled only when Spotify says the action is allowed.

- **Line 158** (above `export function createSeekBar({ bar, fill, rail, elapsed, remaining }, playback, isLock…`)

  > A song-position bar you can tap or drag to seek, with elapsed and remaining time. The shared progress clock
  > (progressclock.js) repaints it once a second while it's on screen; CSS moves it smoothly in between.
  > isLocked() = Premium missing.

- **Line 193** (above `function paint(next) {`): next = ms until the progress clock's next tick (0 = standing still).

## `app/js/ui/photos.js`

- **Line 1** (above `import { listCollections, createCollection, deleteCollection, getImage, images, usage }…`): Photos group of the settings sheet: create collections from picked files, choose which one is shown, browse its photos. Talks to wallpapers/library.js (storage), wallpapers/importer.js (processing) and the engine (display).
- **Line 6** (on `let urls = [];`): object URLs for thumbnails currently on screen (revoked on re-render to free memory)
- **Line 12** (above `let renderTicket = 0;`): Each render takes a "ticket". If a newer render starts while this one waits for the database, this one stops: otherwise two overlapping renders would both add their thumbnails (found in testing: duplicates).
- **Line 76** (above `onCollectionChange && await onCollectionChange(true);`): main.js switches the engine to it.
- **Line 130** (above `document.querySelectorAll('label[for="newCollectionFiles"], label[for="addFiles"]').for…`): Labels act as buttons for the hidden file inputs; make them work with the keyboard too.

## `app/js/ui/playermode.js`

- **Line 1** (above `import { crossfader, createSeekBar, paintControls, controlsMessage, wireControls, tapFo…`): Player screen: the whole album cover on the left; the song, a seekable position bar and the playback controls on the right. The background is the same pair of colours sampled from the cover's edges that Album art and Lyrics use (--fill-l / --fill-r, set by artmode.js), darkened, so it changes with every song. Spotify's design rules: the cover is never cropped, blurred or covered; the Spotify logo is shown and links to the song; truncated song text can be shown in full with a tap. Library access is read-only, so there is no ♥ button.
- **Line 6** (on `const cover = crossfader($("plArtA"), $("plArtB"), { delay: 180 });`): colour (from artmode.js) first, cover 180 ms later
- **Line 12** (above `const titleBox = $("plTitle"), run = $("plTitleRun");`): Long titles scroll sideways on one line. If the title fits, it stands still. The run holds the title twice (the second copy is hidden from screen readers) so each pass ends exactly where the next begins.
- **Line 13** (on `const GAP = 1.6;`): space between the two copies, in em
- **Line 19** (on `const pad = parseFloat(getComputedStyle(titleBox).paddingLeft) || 0;`): the fade area left of the text
- **Line 27** (on `const dist = copy.offsetWidth;`): gap + one copy: after this the second copy sits where the first began
- **Line 29** (on `titleBox.style.setProperty("--dur", (dist / 45 / 0.82).toFixed(1) + "s");`): ~45 px/s while moving; 18% is the pause
- **Line 42** (above `function update(track, connected) {`): Called whenever the playing item changes. track = normalized track from playback.js, or null.
- **Line 58** (on `else { meta.classList.add("swap"); swapTimer = setTimeout(apply, 260); }`): soft fade between songs
- **Line 62** (above `function render(state, err) {`): Called with every playback update (state = null when nothing is active).
- **Line 67** (above `$("plStatus").textContent = controlsMessage(err, premium, restricted);`): Only problems that affect this screen's controls; "nothing playing" has its own message.

## `app/js/ui/progressclock.js`

- **Line 1** (above `export function createProgressClock(playback) {`): One shared clock for everything that shows the song position: the widget's and Player screen's bars, the Spotify screen's bar and plain (unsynced) lyrics. Saves battery: it ticks once a second, only while a song plays AND one of those is on screen, and a 1 s linear CSS transition moves the bars between ticks (the GPU does that, not JavaScript). Ticks land just after the song's whole seconds, so the time labels change on time. Synced lyrics don't use this: lyricsmode.js sets one timer for the start of the next line.  Call wake() whenever something changes what's on screen or what's playing (poll result, screen change, Spotify screen opened, a setting); it repaints at once and starts or stops the ticks.
- **Line 2** (on `const subs = new Set();`): { active(): bool, paint(next) } — next = ms until the next tick, 0 = not moving
- **Line 20** (above `export function createMover(parts) {`)

  > Moves bar parts (fill, knob rail) to a song position with a linear transition. set(el, pct) writes the transform.
  > paint(pos, dur, next, trackId, hard): pos = where the song is now, next = ms until the next tick.
  > Small corrections from a poll are absorbed smoothly; the bar never steps backwards by a little.
  > Big changes (seek, new song, a bar that wasn't on screen) jump straight there.

- **Line 21** (on `let shown = null;`): { from, to, at, ms, track } — the last animation we started
- **Line 31** (above `el.style.transition = (ms ? 'transform ${ms}ms linear, ' : "") + "background-color 1s";`): background-color: the accent colour still fades when the song changes (was a CSS rule; inline wins).
- **Line 38** (above `const fresh = shown && shown.track === track && now < shown.at + shown.ms + 1200;`): "Fresh" = this bar was moving up to a moment ago, for this same song.
- **Line 44** (on `if (!snap) { from = was; if (to < was) to = was; }`): a little behind: hold still a moment, don't jump back
- **Line 48** (on `if (ms) { parts[0][0].offsetWidth; put(to, dur, ms); }`): reflow so the jump isn't animated
- **Line 56** (above `export const slideFill = (el, pct) => { el.style.transform = 'translateX(${pct - 100}%)…`): Transforms for the bar parts. The fill is full width and slides in from the left (clipped by .bar-track); the knob sits at the right end of a full-width rail that slides the same way. Only transform changes, so moving them needs no layout.

## `app/js/ui/settings.js`

- **Line 1** (above `import { $, el, OUT, IN, reducedMotion, armTwice } from "../util.js";`): Settings sheet: one scrolling page of rounded groups (Photos · Music widget · Screen · Spotify). The few options left are described once in SCHEMA below; renderRows() builds a switch, slider or row of segmented buttons for each. Every change is written to `settings`, saved, and applied at once through onChange(). Everything that used to be a setting but isn't any more lives in FORCED (decided 2026-11-23: "way too many settings").
- **Line 2** (above `const placers = new WeakMap();`): Segmented controls place their pill as soon as their row is built (the sheet is only moved off screen by a transform, so it always has layout), and again, without animation, whenever their size changes.
- **Line 5** (above `function roll(out, text, dir) {`): Value roll: the old text slides out one way and fades while the new text slides in from the other (dir ±1).
- **Line 6** (above `const arriving = out.querySelector("span:not([data-leaving])");`): While a roll is still running (a fast drag), only the newest value may show: drop every leaving span and write the new text into the arriving one, so an old value never stays on screen.
- **Line 16** (above `arriving.animate([{ transform: "none", opacity: 1 }, { opacity: 0, offset: .35 }, { tra…`): The old value is gone after 40 ms (opacity) and the whole exit takes 110 ms.
- **Line 22** (above `mode: "photos",`): Display mode (swipe or dots): "photos" | "artwork" | "player" | "lyrics" | "clock"
- **Line 23** (above `wScale: 1, wPos: "tr", wX: 1, wY: 0,`): Spotify widget: wScale multiplies every size (the − / + buttons change it). Position: a corner preset ("tl","tr","bl","br") or "custom" (dragged); wX/wY = fractions of the free space.
- **Line 25** (above `wallCollection: null, wallSecs: 300, wallOrder: "random", bgDim: 0.35, bgBlur: 20, kbOn…`): Photos (wallSecs: seconds between photos, one of WALL_STOPS)
- **Line 26** (above `nightMode: "auto",`): Night mode: "auto" = on a schedule (22:00–07:00), "on", "off"
- **Line 27** (above `wakeOn: true,`): Keep the iPad awake while Encore is open (Screen Wake Lock). Nightstand's switch writes this same value.
- **Line 30** (above `export const FORCED = {`): No longer settings: always these values. main.js writes them over whatever was saved, on every start.
- **Line 39** (above `export const REMOVED = ["wallInterval", "wallPaused", "wallByPeriod", "autoMode", "auto…`): Old settings that no longer exist at all: deleted from the saved copy on start (main.js).
- **Line 40** (above `"gearOn",`): "Settings button on tap" (079c7c1) removed 2026-11-24: a second tap hides the gear instead
- **Line 41** (above `"wWidth", "wHeight", "wPad", "wBlur", "artRadius"];`): widget sizes removed 2026-11-19 (resizing is the − / + buttons)
- **Line 43** (above `export const FIXED = { wWidth: 400, wHeight: 0, wPad: 14, wBlur: 24, artRadius: 8 };`): Widget sizes that are no longer settings (decided 2026-11-19): always these values.
- **Line 45** (above `export const WALL_STOPS = [0, 30, 45, 60, 90, 120, 180, 240, 300];`): "Change photo every": the slider moves through these steps (seconds). 0 = never change the photo by itself.
- **Line 69** (above `function renderRows(container, list, settings, onChange) {`): Builds one row per schema item. Uses textContent/DOM APIs only (no HTML strings from data).
- **Line 74** (on `let field = null;`): what goes into the row (the input, or a wrapper around it)
- **Line 88** (above `const sw = input, up = () => sw.classList.remove("press");`): Held down, the knob stretches (CSS .switch.press). pointercancel also covers the sheet closing mid-press.
- **Line 98** (on `let cur = null;`): the button the pill sits under
- **Line 99** (above `const place = (b, animate) => {`): Inchworm: the edge in the direction of travel leads (240 ms), the other follows 70 ms later (300 ms).
- **Line 102** (on `const s = seg.getBoundingClientRect(), r = b.getBoundingClientRect();`): sub-pixel, unlike offsetLeft
- **Line 111** (above `placers.set(seg, () => { if (!ind.getAnimations().length) place(seg.querySelector('butt…`): On resize, snap the pill into place, but never cut short a slide that is playing (the click already measured).
- **Line 127** (above `input = el("input");`): A slider. With `stops`, it moves through a fixed list of values (index 0…n-1 on the slider).
- **Line 138** (above `const out = el("output", "roll"), first = el("span", null, item.fmt(value()));`): Every slider's value label rolls up or down when its text changes (see roll()).
- **Line 143** (on `const fill = () => {`): sand fill up to the thumb (WebKit has no ::-moz-range-progress)
- **Line 150** (on `input.addEventListener("input", () => {`): "input" fires while dragging → live preview
- **Line 163** (on `placers.get(field)?.();`): container is in the page, so the pill can be measured now
- **Line 168** (above `function buildDetents(input, n) {`)

  > Detents: wraps a stepped range in an overlay that draws the track, a tick per stop and a thumb that glides
  > 160 ms between stops and pulses when the stop changes. (The value label's roll is shared by all sliders.)

- **Line 180** (on `wrap.append(input, track, ticks, thumb);`): the input first, but z-index keeps it on top for touches
- **Line 183** (above `const draw = () => {`): Percentages only (see .det-thumb in app.css), so nothing needs measuring and a resize needs no redraw.
- **Line 188** (on `draw();`): before it is in the page, so there is nothing to animate from
- **Line 204** (above `const GROUPS = [["rowsPhotos", SCHEMA.photos], ["rowsMusic", SCHEMA.music], ["rowsScree…`): Each group of rows: its container in index.html and its part of SCHEMA.
- **Line 226** (above `function staggerRows() {`): Slide + settle: the rows follow the sheet in, one after another. Capped at 10 steps so the last one starts by ~420 ms. Rows are rebuilt on every open, so this plays every time. Skipped with reduced motion.
- **Line 260** (above `const refresh = () => { if (isOpen()) renderAll(); };`): A setting changed elsewhere (Nightstand's Keep screen on): redraw the rows if the sheet is showing them.

## `app/js/ui/sleepbutton.js`

- **Line 1** (above `import { CHOICES } from "../sleep.js";`): The moon button in the Spotify screen's top bar and its menu: Off, 15, 30, 45, 60 minutes. While a timer runs, the button shows the minutes left ("28 min") in the accent colour. The timer itself lives in js/sleep.js; this file only draws and reacts to taps.
- **Line 15** (on `if (on) tick = setInterval(render, 15000);`): the label only shows whole minutes
- **Line 41** (above `$("library").addEventListener("click", () => closeMenu());`): A tap anywhere else in the Spotify screen closes the menu.

## `app/js/util.js`

- **Line 1** (above `import { SPOTIFY_CLIENT_ID } from "./config.js";`): Small helpers shared by Encore's modules (each was copied into several files before).
- **Line 5** (above `export const ls = {`): localStorage that never throws (private browsing, storage full, blocked). Values are stored as strings.
- **Line 13** (above `export const clientId = () => (ls.get("encore.spotify.clientId") || SPOTIFY_CLIENT_ID |…`): The Spotify app's Client ID: the one typed in Settings, else the built-in one.
- **Line 15** (above `export const OUT = "cubic-bezier(.16,1,.3,1)";`): Motion: the same curves as --out / --in in app.css.
- **Line 19** (above `export function el(tag, cls, text) {`): Creates an element with an optional class and text (text via textContent: never parsed as HTML).
- **Line 32** (above `export const spotifyLink = track => (track && track.url) || "https://open.spotify.com/";`): Where a Spotify logo/link goes: the song's own page (playback.js only passes open.spotify.com links), else Spotify.
- **Line 34** (above `export function spotifyWebUrl(obj) {`): An object's open.spotify.com web address, or null. Only Spotify's own web addresses become links.
- **Line 38** (on `} catch {  }`): not a valid address
- **Line 42** (above `export function armTwice(btn, { label, armedLabel, onConfirm }) {`): A destructive button that needs a second tap within 4 s. Returns a click handler.
- **Line 50** (above `export function openDb(name, version, upgrade) {`): ---------- IndexedDB ----------
- **Line 50** (above `export function openDb(name, version, upgrade) {`): Opens a database once (later calls get the same promise). upgrade(db) creates its stores.
- **Line 59** (above `export const done = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result);…`): An IDBRequest as a promise.
- **Line 60** (above `export const finished = t => new Promise((res, rej) => { t.oncomplete = res; t.onerror …`): An IDBTransaction's end as a promise.

## `app/js/wallpapers/engine.js`

- **Line 1** (above `import { imageKeys, getImage } from "./library.js";`): Wallpaper engine: shows the active collection full screen and rotates through it. Two "slides" are stacked. Each slide = the whole photo (sharp, never cropped) + a blurred copy of its small thumbnail behind it. The hidden slide is filled and fully decoded BEFORE it fades in, so there is never a blank or half-drawn frame. Only the two slides' images are kept in memory; older ones are released after each fade.  Why not decode the next photo minutes in advance? It would keep a third full-size photo in memory all the time, and decoding just before the fade already hides all loading. So we don't.
- **Line 7** (above `const canvasFilter = (() => {`): The blurred background is blurred ONCE, here, into a small picture, instead of with a CSS filter. A live CSS blur on a full-screen layer that pans and zooms is redone by the GPU on every frame, for hours; a picture that is already blurred costs almost nothing to move. Canvas filters need Safari 18+; elsewhere bake() returns null and the CSS filter is used as before.
- **Line 11** (on `const BG_EDGE = 360;`): same size as the import thumbnail: once blurred, more pixels look identical
- **Line 20** (above `const k = Math.max((innerWidth * 1.16) / w, (innerHeight * 1.16) / h);`): .wp-bg is 116% of the screen with object-fit: cover, so it is enlarged k times on screen. Blur by blurPx / k here to match the old CSS blur in screen pixels.
- **Line 23** (on `g.drawImage(bmp, 0, 0, w, h);`): sharp copy underneath, so the blurred edges don't fade to black
- **Line 36** (on `let st = load();`): { collection, current, bag, history, changedAt } — survives app restarts
- **Line 47** (above `function pickNext() {`): Random mode uses a "shuffle bag": every photo is shown once before any repeats.
- **Line 57** (above `function kenBurns(slide, rec) {`): Slow pan & zoom WITHOUT cropping: the whole photo grows a little and drifts, but only into the empty space around it. ks (zoom) is capped so the photo still fits the screen; kx/ky (drift) are capped by the space left over after zooming. So the photo can never be cut off or leave the screen. Also prevents OLED burn-in.
- **Line 64** (on `const room = Math.min(vw / fgW, vh / fgH) * 0.985;`): biggest zoom that still fits
- **Line 73** (on `const held = new Map();`): slide → the object URLs it currently uses (so none is ever forgotten → no memory leak)
- **Line 75** (above `function ready(img) {`): Wait until an image is ready to show. decode() is best (no half-drawn frame), but browsers can leave it pending while the page isn't being drawn (found in testing: it never settled in a hidden pane). So if decode() hasn't finished after 2.5 s and the image has fully loaded anyway, we go ahead. A broken image still rejects.
- **Line 86** (above `async function prepare(slide, rec) {`): Fill a slide with one photo and wait until both of its images are decoded. Throws if the photo is unusable.
- **Line 88** (on `if (previous) { previous.forEach(u => URL.revokeObjectURL(u)); held.delete(slide); }`): slide reused: free its old photo
- **Line 93** (on `bg.classList.toggle("baked", !!baked);`): baked → no CSS filter (see app.css .wp-bg.baked)
- **Line 99** (on `await ready(fg);`): the photo itself must load, or we skip it
- **Line 100** (on `await ready(bg).catch(() => {});`): a missing blur background is not fatal
- **Line 102** (above `if (fg.src === fgUrl) fg.removeAttribute("src");`): Only clean up images that are still OURS. If a newer load already put its own photo into this slide (quick double tap), removing that would make the newer photo look "broken" (found in testing).
- **Line 117** (above `function releaseAfterFadeIn(oldSlide, urls, newSlide) {`): Free the OLD slide's photo only once the NEW slide has fully faded in. Found in testing: browsers pause CSS transitions in hidden tabs/backgrounded apps, and a fixed timer then stripped a photo that was still on screen (blank frame). Mid-pause, opacity readings can also be misleading, so we require positive proof: 1) the new slide's own "transitionend" (fade-in really finished), or 2) a backup check that sees the new slide at opacity 1 AND the old at 0. If neither ever happens, the old photo is simply kept until that slide is reused: a little memory, never a blank.
- **Line 123** (on `if (!oldSlide.classList.contains("on")) release(oldSlide, urls);`): never strip the visible slide
- **Line 150** (above `if (mine !== ticket) return;`): Unreadable or missing photo: skip it quietly and try the next one (max 3 in a row, so we never loop forever).
- **Line 161** (on `if (oldUrls) releaseAfterFadeIn(oldSlide, oldUrls, back);`): free the previous photo once the new one fully shows
- **Line 169** (above `function schedule() {`): wallSecs: seconds between photos (one of WALL_STOPS in ui/settings.js).
- **Line 189** (above `if (st.current && getSettings().wallOrder !== "sequential") st.bag.unshift(st.current);`): In random mode, put the current photo back so "next" returns to it.
- **Line 201** (above `const resuming = keys.includes(st.current);`): Same photo as last time the app was open?
- **Line 205** (on `if (resuming && changedAt) { st.changedAt = changedAt; persist(); }`): keep the rotation clock across restarts

## `app/js/wallpapers/importer.js`

- **Line 1** (above `import { hasImage, addImage, keepStorage } from "./library.js";`): Turns image files you pick (e.g. photos downloaded from Cosmos) into wallpaper records: - hash:    a SHA-256 fingerprint of the file, used to skip duplicates - display: a copy no larger than the iPad screen (keeps memory use and storage small) - thumb:   a small preview for the settings grid - focal:   where the "interesting" part of the picture is, used for smart cropping - lum:     brightness of each corner, so the widget/clock can stay readable over bright photos
- **Line 4** (on `const MAX_EDGE = 2732;`): long edge of the largest iPad screen, in pixels
- **Line 17** (above `const url = URL.createObjectURL(file);`): Fallback for formats createImageBitmap can't read on this browser.
- **Line 36** (above `export function analyse(img) {`): Looks at a 64-pixel version of the image to find its subject and how bright each corner is.
- **Line 48** (above `let sx = 0, sy = 0, sw = 0;`): Focal point: weighted centre of edges (detail) and colour, with a gentle pull toward the middle.
- **Line 59** (above `const region = (x0, y0) => {`): Average brightness of the four corner regions (each 40% × 40% of the image).
- **Line 74** (above `const keep = Math.max(img.w, img.h) <= MAX_EDGE && /^image\/(jpeg|png|webp)$/.test(file…`): Keep the original when it's already screen-sized and a format every browser shows (best quality).
- **Line 84** (above `export async function importFiles(collectionId, files, onProgress) {`): Imports files one at a time (keeps memory low on iPad). Reports progress after each file.

## `app/js/wallpapers/library.js`

- **Line 1** (above `import { openDb, done, finished } from "../util.js";`): On-device wallpaper library (IndexedDB). Collections hold images; each image is stored once per collection, keyed by a hash of the original file so re-importing the same picture is skipped.
- **Line 57** (above `export async function imageKeys(collectionId) {`)

  > Keys of all the photos in a collection, in the order they were added. (Hiding photos was removed 2026-11-23:
  > photos marked hidden before are shown again.)

- **Line 61** (above `export async function images(collectionId) {`): Full records (Blobs are references; their bytes load only when used).
- **Line 69** (above `export async function keepStorage() {`): Ask the browser not to clear this storage when space runs low.

## `app/nightstand/index.html`

- **Line 102** (above `<div class="sleep-screen" id="sleepScreen" aria-hidden="true"></div>`): Shown when Encore's sleep timer ends while you are here. Tap to come back.

## `app/nightstand/nightstand.css`

- **Line 1** (above `:root{`)

  > Layout: full-bleed horizontal pager, one landscape screen per view; controls fade in on tap.
  > Deliberately single-theme (always dark): it's a bedside display.

- **Line 22** (above `.pager{display:flex;height:100%;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x ma…`): ---------- pager ----------
- **Line 32** (above `.big{display:flex;flex-direction:column;align-items:flex-start;gap:1.2vh;min-width:0}`): ---------- page 1: big clock ----------
- **Line 43** (above `.split{display:grid;grid-template-columns:1fr 1fr;gap:clamp(20px,6vw,80px);width:100%;m…`): ---------- page 2: analog + calendar ----------
- **Line 67** (above `.wx{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:clamp(20px,5v…`): ---------- weather ----------
- **Line 98** (above `.dots{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inse…`): ---------- chrome: dots + floating controls ----------
- **Line 116** (above `.sheet{position:fixed;top:0;right:0;bottom:0;width:min(400px,100%);background:var(--pan…`): ---------- settings sheet ----------
- **Line 121** (on `.sheet{--dim:#a39a8e}`): lighter grey on the cards so small text passes WCAG AA
- **Line 125** (above `.group-title{margin:26px 0 8px 16px;font-size:12px;letter-spacing:.12em;text-transform:…`): groups: a small uppercase title, then a rounded card of rows split by hairlines (same look as Encore's sheet)
- **Line 163** (above `:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-botto…`): Safe-area padding (was a second inline <style>)
- **Line 166** (above `.sleep-screen{position:fixed;inset:0;z-index:100;background:#000;opacity:0;visibility:h…`): ---------- sleep screen (Encore's sleep timer ended): black, a tap brings Nightstand back ----------

## `app/nightstand/nightstand.js`

- **Line 4** (above `const embedded = window.parent !== window && new URLSearchParams(location.search).has("…`): Inside Encore (an iframe at nightstand/?embed=1, Encore's main.js › Nightstand sheet), or on its own (old bookmarks). Embedded, Encore tells us when the sheet is up ({type:"encore", shown, asleep}); while it's down we rest.
- **Line 7** (above `const ACCENTS = [`): ---------- settings ----------
- **Line 12** (on `const REMOVED = ["sec", "monday", "night", "from", "to", "interval"];`): settings that no longer exist
- **Line 17** (above `try { indexedDB.deleteDatabase("nightstand"); } catch (e) {}`): The photo page is gone: free the photos it kept on this device.
- **Line 23** (on `sw.lastElementChild.style.background = hex;`): CSSOM, not a style="" attribute (CSP)
- **Line 37** (above `const pad = n => String(n).padStart(2, "0");`): ---------- clock ----------
- **Line 44** (above `const ticks = $("ticks");`): analog ticks + numerals
- **Line 97** (above `function antiBurnIn() {`): Nudge content a few pixels every minute so nothing sits in one spot all night.
- **Line 101** (above `function loop() { if (shown || new Date().getSeconds() === 0) tick(); setTimeout(loop, …`): While the sheet is down, only once a minute (time, date and calendar stay right, so it lands complete).
- **Line 103** (above `const pager = $("pager"), dots = [...$("dots").children];`): ---------- pager dots + tap-to-show controls ----------
- **Line 127** (above `const fsEl = document.documentElement;`): Full screen (desktop browsers; a Home Screen app is already full screen)
- **Line 141** (above `let wake = null, asleep = false, sleepTimer = null;`)

  > ---------- keep screen awake ----------
  > Follows the shared Keep screen on switch (encore.settings.wakeOn; in both apps' Settings), and also stays on while Encore's sleep
  > timer runs: a locked iPad freezes this page, so the timer could not stop the music.

- **Line 144** (on `? Number(localStorage.getItem("encore.sleepAt")) > Date.now()`): Encore runs the timer; we only read it
- **Line 156** (on `} catch (e) {  }`): needs a tap first; the next pointerdown tries again
- **Line 158** (above `$("setWake").onchange = e => {`): One shared setting with Encore (encore.settings.wakeOn): write it there, keep Encore's other keys, and tell Encore.
- **Line 169** (above `if (!embedded) import("../js/sleep.js").then(m => {`)

  > ---------- sleep timer (started in Encore's Spotify screen; shared code in ../js/sleep.js) ----------
  > The timer keeps running here. When it ends, the music has already faded and paused; the screen goes black and
  > Nightstand lets go of the screen so the iPad locks. A tap brings Nightstand back.

- **Line 169** (above `if (!embedded) import("../js/sleep.js").then(m => {`): Embedded, Encore runs the one timer and shows its own sleep screen over the sheet; it tells us via {asleep}.
- **Line 175** (on `}).catch(() => {  });`): no Spotify module (e.g. opened from a file): the timer just isn't available here
- **Line 184** (above `const RAYS = [0,45,90,135,180,225,270,315].map(a => '<line x1="24" y1="10" x2="24" y2="…`): ---------- weather (Open-Meteo, no key needed) ----------
- **Line 248** (on `[...$("wxDays").querySelectorAll(".range i")].forEach((bar, k) => {`): CSSOM, not style="" (CSP)
- **Line 263** (above `const num = v => { const n = Number(v); return Number.isFinite(n) ? n : 0; };`): Weather values are inserted into the page as HTML, so force them to be plain numbers / "HH:MM". If the service ever returned unexpected text, it can't turn into markup or script.
- **Line 341** (above `if (!embedded) try { localStorage.setItem("standby.app", "nightstand"); } catch (e) {}`)

  > ---------- switching between Nightstand and Encore ----------
  > Swipe DOWN anywhere (not in Settings, not starting at the top/bottom edge where iPadOS has its own gestures)
  > goes back to Encore. In Encore, swiping UP comes here. The Home Screen icon reopens whichever app was used last.

- **Line 341** (above `if (!embedded) try { localStorage.setItem("standby.app", "nightstand"); } catch (e) {}`): Embedded, Encore owns standby.app and slides the sheet away when we ask; on its own, go to Encore's page.
- **Line 352** (on `tick();`): catch up at once
- **Line 368** (above `document.addEventListener("touchstart", e => { if (e.touches.length === 1) { const t = …`): Touch events (not pointer events): the horizontal pager scrolls natively, which cancels pointer events.
- **Line 373** (above `applySettings();`): ---------- start ----------
