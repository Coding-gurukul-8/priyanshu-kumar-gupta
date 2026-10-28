# Priyanshu Kumar Gupta — Animated Portfolio

Next.js 16 + Framer Motion portfolio with 6 themed experiences (Netflix, Google, Apple, Amazon, Meta, Adobe, GitHub — the last one is the old "None of these"/Classic, internal id `classic`), a mini-game, and a **no-login visual editor**.

## Run
```bash
npm install
npm run dev      # http://localhost:3000   (editor: /edit)
```

## Add your details (no code, no password)
1. Open **http://localhost:3000/edit**
2. Fill in the tabs: Profile, Projects, Experience, Skills, Tech stack, Education, Achievements, Testimonials, Stats, Sections. Photos can be uploaded right there.
3. Open `/` in another tab to preview — your unpublished draft is shown with a small "Previewing draft" pill.
4. **Publish tab → Download portfolio-data.json**, replace `public/portfolio-data.json` with it, then deploy.

Edits made in `/edit` are stored in *your* browser until you publish the JSON file — visitors only see what is in `public/portfolio-data.json` (or `lib/data.ts`).

Prefer code? Edit `lib/data.ts` (fully commented). `public/portfolio-data.json` overrides it.

## Sections added to every theme
Stats bar · Featured case studies · Tech-stack proficiency bars · Education · Achievements · Testimonials · Contact block (résumé download, all social links, mail-me form that needs no backend) · richer experience entries (type, location, bullets, tech). Each can be toggled in the **Sections** tab.

## Files
```
lib/data.ts                    default content (optional to edit)
lib/types.ts                   data shapes
lib/portfolioStore.ts          merge: data.ts  <  portfolio-data.json  <  browser draft
public/portfolio-data.json     YOUR published content
app/edit/page.tsx              the editor
components/shared/ExtraSections.tsx   new shared sections
components/sites/*             the six themes
```

## Deploy
`npx vercel --prod` (or connect the repo on Netlify/Vercel). Resume PDF: put it in `public/resume.pdf` and set the link to `/resume.pdf`.

## Intros & sound (v4)
Each theme has a cinematic intro with synthesized sound (no audio files):
- **Netflix** – ribbon-N build, "ta-dum" two-hit sound, light rays, name reveal
- **Google** – logo bounce, search query typed with keyboard sounds, suggestions, results card + chime
- **Apple** – startup chord, handwritten gradient "hello", name resolves
- **Amazon** – box drop, tape rip, flaps open, package rises, delivery ding
- **Meta** – infinity loop draws itself, orbiting dots, "Connected"
- **Classic** – terminal boot with typewriter keys, progress bar, bell, monogram

Skip with the **Skip ›** button or `Esc`. Reduced-motion users get a quiet fade instead. Mute with the 🔊 button.
Sounds live in `lib/soundEngine.ts` (tweak notes/levels there); intro visuals are in `components/intros/`. Names and role come from your editor data, so intros update automatically.

## v5 — frame-accurate intros & new selector
- **One clock per intro.** `useIntroAudio()` queues the whole soundtrack at mount on the Web Audio clock (sample-accurate) using the same constants the visuals use, so hits land on the exact frame: Netflix "dum" on the flare (1.25s), Amazon thud/bounce/settle on the three box impacts, tape rip, flaps and the delivered ding on the package landing, Meta's sweep follows the comet and the ping lands when the loop closes.
- **Typing is deterministic.** Google & Classic compute one keystroke schedule (`typingTimes`) that drives both the visible characters and the key sounds — they can no longer drift.
- **Mute no longer desyncs.** Muting ramps the master gain instead of killing scheduled voices, so un-muting mid-intro resumes in sync. Skip / Esc cuts anything still pending.
- **New `/` selector:** brand-tinted aurora, per-brand hover micro-animations, cursor spotlight, keyboard control (`1–6`, arrows, Enter).

## v6 — UI/UX pass
- **Selector:** real Apple logo (bitten, monochrome); Netflix N replays its true build (bars rise, then the diagonal ribbon draws) on hover; balanced 3x2 grid.
- **Google:** the results page now waits - click the "Priyanshu Kumar Gupta" result (or a sitelink) to open the site. **Dino Run** (Chrome offline classic) replaces Bug Squash on the Google site.
- **Apple:** "hello" and "namaste" are real script outlines (`lib/appleScripts.ts`, generated from OFL fonts) written with a pen-style reveal, then the name in monochrome. **Breakout** (Wozniak) game.
- **Amazon:** realistic cardboard box - fibre grain, edge lighting, glossy tape, shipping label + barcode, contact shadow, impact dust.
- **Netflix:** smooth intro (transform/opacity only, no animated filters), slower 7s pacing, separate **Tu** and **Dum** sounds, diagonal finishes exactly on the Dum hit. **Binge Run** runner game.
- `GameRouter` picks the game per company (Google: Dino, Apple: Breakout, Netflix: Binge Run, others: Bug Squash).

## v7 — Apple intro: written greetings
- "hello" and "namaste" are back in the original gradient ink (orange, pink, purple, blue) with the glowing pen tip.
- They are now genuinely *written*: the real letter outlines are uncovered only along the pen's own centreline (`pen` in `lib/appleScripts.ts`), in natural writing order. Up the h ascender, round the loops, along the baseline, off the exit stroke. For Devanagari the letters are written first and the top bar is drawn across last.
- Everything runs on one rAF clock written straight to the DOM; no filters, no re-renders.
- Timeline: hello 0.6s (2.6s) -> namaste 4.2s (2.1s) -> monochrome name 7.4s -> hand-over 10.2s.

## v22–v23
- Click any education entry or project title (all six themes, home and pages) to open a full detail pop-up (`components/shared/DetailModal.tsx`).
- Contact links show real brand icons, including GitHub (`components/shared/SocialIcon.tsx`).
- Photos per theme: `/edit` → **Photos**. Each theme gets its own portrait plus a gallery drawn in that site's style (`components/shared/ThemeGallery.tsx`); each photo can show on the home page, the about page or both.
- Education has new optional fields (location, highlights, subjects, photo); skill groups have an optional picture used by Netflix tool tiles.
- v23: fixed sideways scroll of the tag chips on the Google home page at phone width; Google home project titles open the detail pop-up.

## v24–v31 (summary)
- v31: theme-original detail pop-ups for Education/Projects (`DetailModal.tsx`) and Apple lighting (`AppleMotion.tsx`, `ApplePages.tsx`, `AppleSite.tsx`).

## v32 — build-verified
Verified in a sandbox with working npm: `npm install`, `npx tsc --noEmit`, `npx eslint .` and `npx next build` all pass (Next 16.2.9). Not viewed in a browser.
- **P4 Adobe theme (new, 7th card on the selector):** `components/intros/AdobeIntro.tsx` (six app tiles fold into the red A), `components/sites/AdobeSite.tsx` (skills as app icons, projects as "Recent files"), `components/pages/AdobePages.tsx` (About / Tools / Files / Contact), shared bits in `components/shared/AdobeBits.tsx`. Registered in `types.ts`, `companies.ts`, `globals.css`, `ThemeShell`, `SiteRouter`, `IntroRouter`, `SectionPages`, `MobileTabBar`, `Selector` (glyph + "1–7"), `/edit` Photos tab. Detail pop-up uses the Classic panel for Adobe. Game: Bug Squash.
- **P5 Netflix Photos page:** new `photos` page (poster wall + viewer with ←/→/Esc), added to the Netflix home nav and pages nav. Photos come from `/edit → Photos → Netflix` (main portrait + gallery).
- **P7 Amazon wordmark:** code review only. The smile runs under "priyanshu" (not ".in"), curves up at the end and has an arrow tip. Needs an on-screen look.
- **P10 Prime Dash:** swipe steering, slightly forgiving hitboxes, a pickup always follows two hazard rows, gentle time-based speed ramp, spacing 210→230px, lower DPR on touch.
- **P11 mobile performance (partial):** `CursorTrail` is off on touch screens; `ParticlesBg` uses 40% of the dots on phones, none for reduced motion, and idles while the tab is hidden.

## v33
- Adobe skill icons use pictures from `/edit → Tile images` (per-theme or all themes).
- Games (Dino, Binge Run, Prime Dash, Breakout) load on first open via `next/dynamic`.
- tsc, eslint and next build pass.

## v34
- **P1 finished:** Adobe now has its own detail view (`AdobePanel` in `DetailModal.tsx`): document tab, tool strip, artboard canvas with selection handles, Properties panel (facts), Swatches (tags pop in), Layers (highlights stack in), timeline scrubber that sweeps once. Full-screen sheet at 390px; Esc and the back button close it; reduced motion falls back to fades.
- Checked in headless Chromium at 1280px and 390px: opens from an Adobe project and an education entry, closes with Esc and with browser back, no horizontal overflow, no page errors. Looked at screenshots of the project view (desktop) and the education view (mobile). Reduced-motion rendering and real-phone feel NOT checked.
- tsc, eslint and next build pass.

## v35
- **Apple spotlight backdrop** (`AppleBackdrop` in `AppleMotion.tsx`, used by `AppleSite` and `ApplePages`): a soft cone of light enters from the top-left corner and swings down in a slow arc; two soft pools of light circle and slide down the page as you scroll. It sits behind the content, never blocks clicks and is static for reduced motion. It replaces the old screen-blended `AmbientLight` on Apple (the component is still exported).
- **Glass tiles on Apple** (`.ap-glass` in `globals.css`): stat tiles, skill cards, project frames, contact tiles, Store and Support cards now blur what is behind them (34px blur + saturation, frosted edge highlight). The beam of light inside tiles (`LitLayer`) is now blurred and softer. Note: `.ap-glass` carries `transform: translateZ(0)`; without it a tile that is not a TiltCard failed to paint in headless Chromium.
- **Photos editor** (`/edit → Photos`): upload or drop many photos at once, see every photo as a thumbnail, choose where each one shows (Home + About / Home / About, and on Apple also **Page background**), tick several and move or delete them together, reorder with arrows. A separate "Upload page backgrounds" button on Apple.
- **Apple page background:** photos set to "Page background" fade in behind the spotlight (several rotate every 9s, darkened with a vignette). Without any, the page stays black. `ThemePhoto.place` gained `"background"`; `useThemePhotos()` now returns `backgrounds` and keeps them out of the gallery.
- Checked: tsc, eslint, next build pass. In headless Chromium at 1280 and 390px I looked at: Apple home top (spotlight), Apple stat tiles (glass) on both sizes, and the editor Photos card after uploading 3 files (2 gallery, 1 background); the background image element rendered on the Apple site. NOT checked: Apple inner pages on screen, reduced-motion rendering, frame rate on a real phone, backdrop-filter cost on low-end phones.

## v39 — Apple: scroll-lit text (dark grey → white) + Apple-style hover (STILL NOT BUILD-VERIFIED)
- All Apple text blocks (LitWords, LitHeading, ScrollFade/Reveal, Rise non-glass) start dark grey (brightness .38, never lower) as they rise from the bottom edge and turn white by ~55% of the screen; still fade only in the 20%→10% band under the top bar. Same live getBoundingClientRect loop as v38 (`runFade`), via `filter: brightness()`; reduced motion = plain white.
- Tiles lift/scale 1.02 on hover (apple.com bento feel).
- Tune: the 0.94/0.38 numbers and .38 floor in `runFade`.

## v38 — Apple: text can no longer disappear (STILL NOT BUILD-VERIFIED, sandbox has no network)
ROOT CAUSE found by reading the code: AppleBackdrop was a fixed layer at z-index 0 with a solid black background. A positioned z-index:0 layer paints OVER plain in-flow text, so every piece of text not inside an animated (transformed/opacity) wrapper was covered. Fix: backdrop zIndex -1 (the page wrapper is its own stacking context). LitLayer is also z -1 inside tiles (behind text) except on image frames (`over`).
- Second cause: scroll-offset fades (useScroll target) go stale when layout shifts and could leave text at opacity 0. Replaced with a failsafe `useTopFade`: opacity is 1 always unless the element's bottom is physically inside the 20%→10% band from the top (read live via getBoundingClientRect, one rAF-batched scroll listener). If JS fails, text stays visible.
- LitHeading glint is now the CSS class `.ap-glint` inside @supports, so headings stay white and visible where background-clip:text is missing.
- Syntax-only check passed; tsc/eslint/next build and browser checks NOT run.

## v37 — Apple: text stays visible, circular light, lighter backdrop (NOT BUILD-VERIFIED)
Sandbox had no network, so npm install failed: tsc/eslint/next build and every browser check were NOT run. Only a syntax-only check of the two edited TS files passed. First job next chat: npm install, tsc, eslint, next build, then look at Apple home + Overview/Tech Specs/Store/Support at 390px and 1280px.
- Text no longer disappears: it is fully readable on screen, slides in from the bottom, and fades only in the band 20%-10% from the top (under the bar). New `ScrollFade` (also stands in for Reveal on Apple home), `useEdgeFade`, applied to LitHeading, LitWords, Rise. Glass tiles only slide (fading them flattens backdrop blur). Per-word dimming removed.
- Hero: only the name dims/shrinks; role, description and buttons stay.
- Backdrop: main light follows a scroll path (centre behind the name, left-middle for tiles, then swings across), springs for smoothness, circles slowly around it. Top-corner cone kept; diagonal drift removed; filters removed, layers smaller.
- Tiles: darker than the light; LitLayer is now a soft blurry pool moving in a circle (no filter). Glass blur 22px (14px on touch).
- Tune if needed: spring stiffness in AppleBackdrop, fade band in useEdgeFade, blur in .ap-glass.

## v36
- **Adobe intro rebuilt around your name** (`components/intros/AdobeIntro.tsx`): app-style tiles pop in carrying pieces of the first name (Pr · Iy · An · Sh · U, 3-letter pieces for long names). The tiles slide together, their boxes fade, the letters settle into "Priyanshu" (positions measured from the real font so nothing jumps), then the red A mark (with a clipped shine), the rest of the name and "Creative Cloud · role" appear. Transform/opacity only; reduced motion keeps the quiet fade from `IntroShell`. The old `AppIcon` fold-into-A intro is gone; `APPS` colours are reused.
- **Adobe detail view = a document with tabs** (`AdobePanel`, `Nav` in `DetailModal.tsx`): an Education | Projects toggle in the title bar and a row of document tabs for every entry of that kind; clicking a tab swaps the artboard, properties, swatches and layers (animations replay). Esc / back button still close. View building moved into `viewOfProject` / `viewOfEdu`; other themes' panels are unchanged and ignore `nav`.
- **Image Studio** (`app/edit/ImageStudio.tsx`): the "🎨 Customize" button on every image field and on every gallery photo opens a full editor: crop shape (original, 1:1, 4:5, 3:4, 2:3, 4:3, 16:9), zoom, drag-to-pan, fine tilt, rotate 90°, flip, looks (Vivid, Warm, Cool, Mono, Fade, Noir) and brightness / contrast / colour / warmth with a live preview. Apply bakes a new JPEG (900px, 360px for tiles, 1600px for Apple backgrounds). Links to other websites can't be exported (browser CORS): upload the file instead.
- Checked in headless Chromium: Adobe intro frames at 1280 and 390px (and the shine fix on mobile), Adobe detail tabs and the Education/Projects toggle at both sizes (opens, switches, closes with Esc, no page errors), Image Studio end to end (square crop + Mono + zoom → 900×900 saved picture). tsc, eslint and next build pass. NOT checked: Adobe reduced-motion, real-phone feel, Image Studio on a phone, links from other sites.

## Status board
| Item | State |
|---|---|
| P0 build health | done (v32 passes tsc, eslint, build) |
| P1 detail views | done for all 7 themes (v34 added Adobe; Adobe checked in Chromium at 390/1280; other themes' views still not looked at on screen) |
| P2 Apple lighting | v35: spotlight backdrop + glass tiles done; home checked at 390/1280, inner pages not yet seen |
| P3 extra features per theme | NOT done — exact spec was not available; Google already has "Feeling lucky?" |
| P4 Adobe theme | partly done: v36 name-tile intro + tabbed detail view done; still to do: layers-panel nav, artboard gallery with zoom/pan, timeline education page, CC launcher, own section names, own sounds/game |
| P13 edit studio | v36: Image Studio done (crop/zoom/rotate/looks). Next: live preview pane, click-to-edit on the site, focus points, visual placement picker |
| P5 Netflix Photos page | done in v32 |
| P6 Netflix intro | blocked — needs `NetflixIntro-main.zip` |
| P7 Amazon wordmark | reviewed in code only |
| P12b Photos editor multi-upload + placement | done in v35 (Apple background supported; other themes ignore "background") |
| P8 tile-image tests | partial — Adobe skill icons now take tile pictures; Google, Amazon and Classic still ignore them; no visual test |
| P9 on-screen checks | NOT done — no browser available in the sandbox |
| P10 Prime Dash tuning | done in v32 (needs a play-test) |
| P11 mobile performance | partial — games now lazy-loaded; Apple scroll effects and intro frame rate still unprofiled |
| P12 bring older versions up to date | NOT done |

See `HANDOFF_PROMPT.md` for the prompt to continue from here.

## v40 — Apple: per-line scroll fade, word-by-word light, build-verified
**Verified this time** (network was available): `npm install`, `tsc`, `eslint`, `next build` all pass; Apple checked with Playwright at 390px and 1280px (home, Overview, Tech Specs, Store, Support); scroll frame times measured with CPU throttled 4x against pristine v39.
- **Top fade is per line, not per block** (AppleMotion.tsx `runFade`): a CSS mask anchored to the screen, gone above 10% from the top, fully visible from 20%. Only blocks touching that band carry a mask. Replays in reverse when scrolling up.
- **Dark grey → white light** is one static fixed overlay (`AppleLightFall`, z 40, under the top bars, off for reduced motion): white from mid-screen up, easing to 62% black (≈38% brightness) at the bottom edge. Zero per-frame cost.
- **`LitWords`** lights paragraphs word by word (34% → 100%) in reading order as they rise. (Per-letter was tried and made scrolling slower; word level keeps it at ~16.7 ms median.)
- More blocks wrapped: subtitles, role line, Education heading, Store card (`RiseMotion`), Support copy and form.
- `LitHeading` scales 0.92 → 1 as it rises; home project images grow into place; Overview/Tech Specs/Store/Support nav has a sliding pill (`layoutId="ap-seg"`).
- Perf finding: overlay, headline scale and image scale are cheap; per-letter spans + per-frame masks were the cost.
- Not done yet: pinned/sticky product sections, gradient headline text, tile pictures on glass stat tiles. Glass tiles themselves are not masked (they pass under the top bar like apple.com tiles).

## v41 — Apple: pinned product showcase + gradient headlines (build-verified)
Verified: `tsc`, `eslint`, `next build` pass; Apple seen at 390px and 1280px; scroll frame times measured (CPU 4x throttle) against pristine v39.
- **Pinned "In focus" showcase** (AppleSite.tsx `ApPinned` / `ApPinnedItem`): a sticky full-screen stage between Skills and Projects. Up to 4 projects each get an equal slice of the scroll: the image grows .8 → 1, text rises in, then the next project takes over (no overlap, the outgoing one finishes first). Skipped for reduced motion and when there is only one project (the normal Projects list below carries the same content).
- **Gotcha fixed:** scroll-linked framer animations need keyframes covering the whole 0..1 range, otherwise the browser fills the gap with the default value (earlier projects faded back in) and offsets outside 0..1 throw "Offsets must be monotonically non-decreasing". `curve()` clamps and pads every curve. Reuse it for any new scroll-linked animation.
- **Gradient headline text:** `.ap-glint` (all LitHeading headings) is now white → steel grey (#9fb0c6) with the blue glint on top; `.ap-grad` is the static version (used on pinned project titles). Both are inside `@supports (background-clip: text)` so text can never go invisible.
- Stat-tile pictures already existed (upload via /edit); nothing changed there.
- Perf, home page, same conditions: v39 ≈ 18.6 ms mean frame, v41 ≈ 20.7 ms (page is also longer). Measure with nothing else running: a second dev server on the machine inflated results by ~40%.
- Not done yet: hero name gradient (TextScramble children + background-clip is risky), pinned section for Experience, more Apple pages.

## v42 — Apple: pinned Experience timeline, hero gradient, scroll-progress line (build-verified)
Verified: `tsc`, `eslint`, `next build` pass; Apple seen at 390px and 1280px (pinned experience tested with experience switched on via the draft `{"settings":{"sections":{"experience":true}}}` in localStorage key `portfolio_v3_draft`).
- **Pinned Experience timeline** (`ApPinnedExperience` / `ApExpItem`): when the Experience section is on, has 2+ entries and motion is allowed, it replaces the plain list with a pinned stage (up to 5 entries): ghost number, dates/location/type, gradient role title, description, up to 3 bullets, tech chips, and a progress rail. Reduced motion or a single entry keeps the normal list. Experience is OFF by default (placeholder entries): enable it in /edit → Sections.
- **Hero name gradient**: `.ap-grad` on the hero h1 (safe: TextScramble renders a plain text node).
- **Scroll-progress line** (`ApProgress`): 2px blue→purple line along the top edge, transform only, off for reduced motion.
- **Bug fix (v41 bug)**: invisible pinned layers could intercept clicks on the visible layer's "Learn more" link; hidden layers now get `pointer-events: none`.
- Hero buttons sit above the dark-grey overlay (z 41) so "View work" stays white.
- `curve()` (0..1 keyframe helper) is now module-level and shared by both pinned sections.
- Perf, home page, same session with several servers running (so absolute numbers are inflated): v39 ≈ 24.7 ms mean frame, v41 ≈ 28.5, v42 ≈ 30.6. v42 is ~7% above v41 and clearly slower than v39 on the home page. A dedicated performance pass (P11) is worth doing: candidates are the mask on blocks in the top band, word-lighting writes, the two pinned stages and the full-screen overlay.
- Not done yet: pinned/sticky behaviour on the Apple Overview/Tech Specs/Store/Support pages, other themes.

## v43 — Apple: Dynamic-Island nav, chapter colours, pointer light, scroll marquee (build-verified)
Verified: `tsc`, `eslint`, `next build` pass; Apple seen at 390px and 1280px (screenshots of hero, island collapsed/open, marquee, colour chapters, pinned sections, mobile).
- **Dynamic-Island nav** (`ApNav`): the full-width bar is replaced by a floating pill. Collapsed it shows the current chapter (Home / About / Skills / Projects / Experience / Contact) with a live scroll-progress ring; on hover, focus or tap it morphs open into the link list with a sliding highlight. Scroll-spy is rAF-throttled and uses getBoundingClientRect (an IntersectionObserver went stale across the marquee/pinned gaps). Name top-left, 🎮 and ↺ Switch top-right.
- **Chapter colour wash** (`CHAPTERS`, `ChapterPool` in AppleMotion.tsx): the main spotlight cross-fades blue → violet → teal → amber → rose by scroll position (opacity only).
- **Pointer-follow light** on every `.ap-glass` tile (mouse only): `glassLight` sets --mx/--my, CSS `.ap-glass::after` draws the glow, plus a brighter border on hover. Wired on the Apple home and the four detail pages.
- **Scroll marquee** (`ApMarquee`) between Skills and the pinned showcase: giant gradient row (skill titles) and outlined row (role) sliding in opposite directions with scroll; built from the visitor's data; static for reduced motion.
- **Lite mode** (`useLite`): automatic on phones (coarse pointer), <=4 cores or <=4 GB memory; `?lite=1` / `?lite=0` forces it. Lite = one static spotlight colour and a solid (no blur) island. All features stay.
- Hero content nudged up (`pb-[14vh]`) so "View work" sits above where the dark-grey fade starts. (A z-index fix attempted in v42 never worked: the sticky hero is its own stacking layer.) The top progress line from v42 was removed; the island ring replaces it.
- **Performance, honestly**: Apple home, CPU 4x throttled, software-rendered headless Chrome, mean frame time: v39 ≈ 21-24 ms; v43 ≈ 34-36 ms full, ≈ 31 ms lite. Bisect (one run each, noisy): colour pools ≈ 5 ms, hero stacking ≈ 4 ms (reverted), top progress line ≈ 5 ms (removed), island ≈ 2 ms, marquee ≈ 0, island blur ≈ 0. The remaining gap is spread across many small things from v39 → v43; guessing is no longer productive, so the next step is a real CPU profile (Chrome tracing / performance.measure) on a real phone or at least with GPU raster, not more CSS toggling.


## v44 — Amazon: accurate intro, store-style site and pages, lite mode (NOT BUILD-VERIFIED)
The sandbox had no network, so `npm install`, `tsc`, `eslint`, `next build` and every on-screen check of the running site were NOT run. What was checked: a TypeScript syntax pass on every new/edited file, an unused-import / undefined-name pass with a stand-in tsconfig, and the new carton artwork (logo, smile, label, prime tape) rendered on its own in headless Chromium and looked at. First job next chat: npm install, tsc, eslint, next build, then look at the Amazon intro, home and the four pages at 390px and 1280px, and with `?lite=1`.
- **Intro (`AmazonIntro.tsx`)**: the printed logo is now "amazon" with the smile running from the **a to the z** and ending in an arrow tip (it used to span the whole word). The shipping label reads **SHIP TO: your name / your city** with a barcode and a Prime chip. The tape is **Prime blue** ("amazon prime") and shorter, so it no longer covers the logo. A real **delivery tracker** (Ordered → Shipped → Out for delivery → Delivered) sits at the top: bar and labels run on the same clock as the box and "Delivered" lands with the ding. Same timings and sounds as before.
- **Lite mode** (`lib/useLite.ts`, shared; same rule as Apple plus the browser's data-saver flag; `?lite=1` / `?lite=0` forces it): the carton grain is rendered once into a small tile instead of across the whole box and with fewer noise octaves, the spill-light glow is smaller, the van loop on the home page is static, and rating/skill bars set their width instead of animating. Same look, same features. Not measured on a phone.
- **Shared Amazon bits** (`components/shared/AmazonBits.tsx`): one header for the home page and all pages (deliver-to, search with an "All / Projects / Skills / Experience" scope and ↑ ↓ Enter keys, results open the project's detail view, ☰ All drawer, cart drop-down with thumbnails and subtotal), plus Prime tick, delivery line with tomorrow's date and the live "order within N hrs M mins" countdown, 5-star rating bars, "Frequently bought together" bundle, Back to top, breadcrumb, badges.
- **One cart** (`lib/useAmazonCart.ts`): the home page, the Shop page, the bundle and the header all share it (in memory only).
- **Home**: product-page hero with a buy box, Customer reviews + bundle, **Today's Deals** (projects as lightning deals), department mosaic (now takes skill/tile pictures), results with refine-by tag chips and a sort, **Order history** with a 4-step tracker (current roles show "Out for delivery"), Prime Dash banner, multi-column footer with Back to top.
- **Pages**: About = product page (buy box, bundle, Product information table from your profile, education, rating bars); Specs = category tabs for the ratings, and technologies without a level show as chips (they used to get a broken bar); Shop = Refine-by sidebar (availability, technology), sort, badges, shared cart; Seller = seller card (résumé button when set), "Customer questions & answers" built only from your own profile fields.
- The review numbers (4.9, 127 ratings, 98% positive, rating bars) and the "claimed %" on deals are playful placeholders, like the "127 reviews" that was already there. Replace or remove them if you want only real figures.

## v45 — Amazon: normal-size intro, adaptive lite mode, search results, cart that sticks (NOT BUILD-VERIFIED)
Again no network in the sandbox (`npm view react` timed out), so `npm install`, `tsc`, `eslint`, `next build` and every look at the running site were NOT done. What was checked: a TypeScript pass over the edited files (the only errors left are `key`-prop typings caused by the missing React types, not real ones), and a standalone Chromium mock of the intro layout at 390x844, 1280x800, 1920x1080 and 1366x640 with measured boxes (tracker / package card / carton / caption), plus the new "please recycle" print next to "THIS SIDE UP".
- **Intro size (`AmazonIntro.tsx`)**: the drawing canvas was 400x320 units but the carton is only 220 units wide, so the box looked shrunk (about 55% of the canvas). All four SVG layers now use a cropped `viewBox` (`VB = "70 20 260 280"`) and the stage width is `min(96vw, 66vh, 640px)`. Measured in the mock: the carton is about 55% wider on a 390px phone and about 20% bigger on a 1280x800 laptop. The package card is placed so it clears the tracker (on short windows, e.g. 1366x640, the old layout put the card over the tracker). The dust puffs now sit on the stage instead of using screen units, so they follow the box. Timings and sounds are unchanged. New detail: "♻ PLEASE RECYCLE" printed on the carton (uses a text glyph, so a device without it could show a plain box character).
- **Lite mode (`lib/useLite.ts`)**: now has three layers. 1) `?lite=1/0` or the visitor's own switch (new "⚡ Lite mode: Auto / On / Off" in the Amazon footer and under the Amazon pages, stored in localStorage `pf_lite`). 2) The device rule as before (phone, 4 or fewer cores, low memory, data-saver). 3) For Amazon only (`useLite(true)`), a frame-time probe during the intro: after 8 warm-up frames it averages 32 frames, and if the mean is above 28 ms (about 36 fps) lite turns on for the tab session (`pf_slow` in sessionStorage). The intro freezes its own lite value at mount so the look cannot jump mid-animation; the verdict applies to the site and the next intro. Lite still keeps the same look and features. In lite the result cards drop the tilt-on-hover work. Apple and the other themes keep the static rule (`useLite()`), plus they now also obey the footer switch value.
- **Search**: Enter on plain text now opens the Projects page as a results list for that text (title, description, tags, role); Enter on a suggestion you moved to with ↑ ↓ or the mouse still opens it. The dropdown has a "See all results for …" row; the Projects page shows "Clear search" (`lib/useAmazonSearch.ts`).
- **Cart** (`lib/useAmazonCart.ts`): kept for the tab session (sessionStorage `amz_cart_v1`), so a refresh or a theme switch does not empty it; server and first client render both start empty so hydration matches. On the Seller page the cart shows as "Your cart (n) goes with this message" and pre-fills the message ("I looked at: …"). `MailForm` got an optional `initialMessage` prop (default empty, other themes unaffected).
- **Home**: Today's Deals has ‹ › buttons on desktop. **Pages**: Shop has a phone-friendly "Refine by (n)" fold-away and clears the search with "Clear all". The sticky buy box and Refine-by now stick at `top-28` (112px) instead of `top-36`; the header is about 92px tall by calculation, so this still needs a look on screen.
- **One place for the placeholder figures**: `AMZ_STATS` in `AmazonBits.tsx` (score 4.9, 127 ratings, 98% positive, bar split). Home, About, Seller and the rating bars all read it.

## v46 — Amazon: logo fixed, Amazon-style components and styling pass (NOT BUILD-VERIFIED)
Still no network (npm registry unreachable), so no `npm install`, `tsc` (full), `eslint`, `next build`, or look at the running site. Checked: a TypeScript pass over the edited files (only `key`-prop typings from the missing React types remain), an unused-import scan, and standalone Chromium renders of (a) the old vs new carton logo and (b) the new badges, stars, buttons, section heading and store banner.
- **Intro logo (`AmazonIntro.tsx`)**: the old logo was drawn with `lengthAdjust="spacingAndGlyphs"` at font-size 17 stretched to 96 units, so the letters were pulled wide and flat. It now uses font-size 26 at the same width with `lengthAdjust="spacing"` (only the gaps are fitted, the letter shapes stay natural), placed right of the shipping label. The smile runs from the first "a" to the "z" (about 64 units wide) and ends in the arrow tip. Seen in the standalone render next to the old one; the full intro is still unseen.
- **Components (`AmazonBits.tsx`)**: `Stars` now fills by value (4.9 shows 98% orange, grey rest). `Badge` has Amazon's own "Best Seller" ribbon (arrow end) and the two-tone "Amazon's Choice" tag. New `BTN_Y` / `BTN_O` / `BTN_DONE` (gradient pill buttons with a light top edge) replace the flat yellow/orange everywhere. New `SectionHead` (bold title, short orange rule, right-hand note or link). New "Added to Cart" toast under the header (View cart button, hides after about 3.4 s; `useCartAdded` in the cart store, so reloading a saved cart never shows it). New `RouteProgress`: a thin green delivery route under the header with a van that drives along it as you scroll (not in lite mode or with reduced motion).
- **Home (`AmazonSite.tsx`)**: SectionHead on Today's Deals (with "See all deals ›"), Shop by department (with "See all specifications ›"), Results and Order history; order cards have a grey Amazon-style header strip (Order placed / Sold by / status); buy box shows Ships from / Sold by / Available as a small table; Prime tick on the "In stock · FREE delivery" lines; Add to cart is a yellow pill; Prime Dash banner has a road with a dashed centre line; footer has the wordmark with language and location chips. Stars show the real 4.9 fill.
- **Pages (`AmazonPages.tsx`)**: Seller page opens with a storefront banner ("<name>'s Store", store nav with Ask the seller underlined); About table rows are zebra-striped; Specs skill cards have an orange left rule; Shop cards use the new badges, Prime tick and buttons.
- **CSS (`globals.css`, Amazon only)**: orange keyboard focus ring, orange text selection, card hover (lift plus orange border; tilt cards get border and glow only so their own tilt is not slowed), thin scrollbar on the deals rail, press-down on buttons; all off for reduced motion.
- **Still to look at on screen**: intro at 390x844 / 1280x800 / 1366x640 (logo position beside the label, tape end vs logo top), toast position on a phone, van on the route line, header height with the 3 px route line (sticky buy box uses `top-28`), order-card header strip, store banner on a phone.

## v47 — Netflix: profiles, real nav, hover cards, Top 10, richer More Info (NOT BUILD-VERIFIED)
npm registry is blocked in the sandbox (403 on registry.npmjs.org, fourth time), so `npm install`, `next build` and eslint were NOT run. Checked instead: `tsc` on the edited files (only the `key`-prop typings caused by missing React types remain), an unused-import scan (clean), and the REAL components rendered in Chromium through an esbuild harness (framer-motion and next/image replaced by tiny stubs, Tailwind v4 compiled from the sources) at 1280x800 and 390x844: profile screen, home (billboard, Top 10, rows, hover card, search, bell, profile menu, More Info, toast, footer) and all five pages were looked at. Animations and the real fonts (Bebas Neue) were not seen; fonts show as a fallback in the harness.
- **"Who's watching?" (`ProfileGate` in `components/shared/NetflixBits.tsx`, `lib/useNetflix.ts`)**: shown once per tab session after the intro. Four profiles (Recruiter, Engineer, Client, Friend) with simple drawn faces. The profile tunes the billboard Play button (Recruiter: résumé or Experience; Engineer: the first project; Client: Contact; Friend: Photos) and the row names ("Continue Watching for Recruiter", "Top Picks for Recruiters"). Kept in sessionStorage (`nf_profile`, memory fallback when blocked). Switch from the avatar menu.
- **Header (`NetflixHeader`, used by the home page and every page)**: transparent over the billboard, solid #141414 after scrolling; Home / About / Categories / New Releases / Photos / My List (a "Browse" drop-down under 768px); expanding search with a results list (titles, categories, genres, experience; Enter opens the first); Binge Run icon; bell with notifications built from your own data (new arrival, availability, open to); avatar menu (other profiles, Who's watching?, sound effects on/off, Edit portfolio, Switch company).
- **Billboard**: slow Ken Burns zoom (off in lite mode and reduced motion), "P PORTFOLIO SERIES", red TOP 10 badge with "#1 in Portfolios Today", Match / year / A+ / HD line, profile-driven Play + More Info, sound-effects button and the maturity bar on desktop. Rows slide up over the bottom of the billboard.
- **Rows (`NfRow`)**: side arrows on hover, page dashes, "Explore All ›" that slides in on hover, touch scrolling on phones.
- **Cards (`NfCard`)**: 16:9 tiles that open after a short hover into the Netflix mini card (Play, + My List, thumbs up, ⌄ More info, Match, A+, year, HD, genres). On touch screens a tap opens More Info. Projects without a picture get a coloured panel with the short title (the part before the dash) instead of the long title twice.
- **Top 10 row (`NfTop10`)**: big outlined numbers beside tall posters, red TOP 10 corner mark. **Continue Watching (`NfContinueCard`)**: red progress bar, "Now streaming" for current roles. **Top Picks**: genre cards with a colour rule. **About this title** card with Cast / Genres / Languages. **Who's watching? tiles** for contact. My List row appears only when something is saved.
- **More Info pop-up (`DetailModal.tsx`, Netflix panel only)**: hero with Ken Burns, Play / source, + My List and thumbs up (shared with the cards), Match / A+ / HD line, "Episodes" for the highlights, genres, and **More Like This** (related projects by shared tags; opening one swaps the pop-up). Education entries keep the plain version. `View` got an optional `id`.
- **Toast**: "Added to / Removed from My List" with Undo (`useMyList().toggle(id, quiet)`; the toast comes from a `nf_mylist_toast` event). Thumbs up kept in localStorage `nf_likes`.
- **Pages (`NetflixPages.tsx`)**: shared header and footer; About: episodes list with thumbnails; Categories: arrow rows per skill group, match bars only for technologies that have a level; **New Releases**: genre chips, "Sort by" (suggestions / year / A to Z) and the hover cards (a card opens the shared More Info pop-up; the old page-local pop-up is gone); My List: saved cards plus contact tiles and the mail form; Photos unchanged except spacing.
- **Footer (`NfFooter`)**: social icons, four link columns, "Service Code" (opens Binge Run), the Lite mode Auto / On / Off switch (red), © line.
- **CSS (`globals.css`, Netflix only)**: `--bg` is now #141414 like Netflix; white keyboard focus ring, red selection, all `nf-*` rules (nav, rows, handles, hover card, Top 10 outline, profile tiles, Ken Burns). Hover expansion only for mouse (`hover: hover` and `pointer: fine`); everything is off for reduced motion.
- **Placeholders**: "98% Match" is now a stable 93-99 per project (`matchOf`), "A+", "#1 in Portfolios Today" and the notification texts are playful, like Amazon's review numbers. Not changed: the Netflix intro, data, other themes.
- **Still to look at on screen**: real Bebas Neue sizes (title and numerals), hover card edges on the first and last card of a row, Top 10 numeral overlap on a real photo set, the profile screen transition, header on a 360px phone, toast position over the phone tab bar, More Info on a phone with a long title, lite mode.
- **v47 "closer to real Netflix" pass**: UI headings (row titles, section titles, page titles, pop-up headings) now use the body sans in sentence case like Netflix Sans (`.nf-sans`); Bebas stays for the wordmark, the big names and the numerals. Hover card opens bigger (1.3x) after a 0.35 s delay with a rounded panel. Search is now a results page under the header ("Explore titles related to: …" chips plus a grid of cards, and Netflix's "did not have any matches" text) instead of a drop-down. More Info is 850 px wide with a 16:9 hero and an "About" block with the maturity rating. Profile screen has a "Manage Profiles" button (opens /edit). First New Releases card carries a red "Recently added" label. Row gap tightened to 4 px. Checked again in Chromium at 1280 and 390 px.

## v48 — Meta: Facebook/Meta-accurate look, reactions, lighter intro (NOT BUILD-VERIFIED, NOT SEEN RUNNING)
No npm registry and no browser in this sandbox, so `npm install`, `next build`, eslint and every look at the running site were NOT done. Checked: a `tsc` pass over the four edited Meta files with module stubs (only `key`-prop and stub-namespace noise remains, nothing real) and an unused-import scan (clean). Nothing was rendered; treat every visual below as unseen.
- **Palette (`globals.css`, Meta only)**: tokens now follow Facebook dark mode: `--bg #18191a`, `--surface #242526`, `--surface-2 #3a3b3c`, text `#e4e6eb`, muted `#b0b3b8`, blue `#2d88ff`, radius 12 px (was 22). Blue-focus ring and selection, reaction-picker and typing-dot keyframes, all off for reduced motion. The DetailModal Meta panel, galleries and Extra sections pick the new tokens up automatically.
- **Top bar (`components/shared/MetaBits.tsx`, new)**: one `MetaTopBar` for the feed and every page: dark #242526 bar (not blue), round logo button with the infinity mark, a working search (matches project titles, descriptions, tags and skills; click opens the project pop-up or Highlights; Enter opens the first hit; Esc closes), centre icon tabs About / Highlights / Posts / Messenger with the blue underline on the open page (hidden under 640 px where the bottom tab bar still applies), game button and Switch.
- **Posts**: Facebook anatomy on the home feed and the Posts page: header (avatar, name with the blue verified tick, time · 🌐, ···), text, hashtags in blue, full-width picture, link strip, summary row (reaction emojis + "You and N others", "N comments · N shares"), then Like / Comment / Share. **Like**: click toggles; hover (450 ms) or press-and-hold on touch opens the 7 reactions (Like, Love, Care, Haha, Wow, Sad, Angry) and the button takes the reaction's name and colour. **Comment** opens a box; comments stay on this screen only (labelled so). **Share** copies the page link and says "Link copied". The Posts page keeps "See what went into it" and "Open live / Share code".
- **Profile header**: cover now sits in the 2xl column with rounded bottom corners, verified tick by the name, "💬 Message" and "+ Follow" at 6 px radius. Story rings use the Instagram gradient (same as the Highlights page) and are static. Composer icons are coloured like Facebook's (green / yellow / red).
- **Messenger page**: green "active now" dot on the avatar, grey received bubbles (#3a3b3c) with a small avatar on the first one, a "Today" stamp and a typing indicator. The mail form underneath is unchanged.
- **Intro, lighter (`MetaIntro.tsx`)**: removed the SVG `feGaussianBlur` filter (re-rasterised every frame, the main cost on weak GPUs; glow is now a wide 20 % stroke), removed the blur filter on the name, 5 endless orbiting dots became 3 finite ones (`repeatCount=2`), total 4.0 s instead of 4.6 s (sound cues keep the same offsets to the loop closing), and the loop size is now also capped by height (`56vh`) for landscape phones. In lite mode (phones, 4 cores or fewer, data-saver, `?lite=1`) the pulse, the white core line and one more dot go. Lite is frozen at mount.
- **Placeholders**: reaction, comment and share counts are stable per post (`postFigures`), like Amazon's review numbers; replace or remove if you want only real figures.
- **Not changed**: data, other themes, the Meta page names and layout of About / Highlights, MobileTabBar, DetailModal Meta panel markup.
- **Still to look at on screen**: the top bar at 390 / 768 / 1280 px (search width, tab hit areas), the reaction picker on a phone (long-press vs scroll), picker clipping at the card's left edge, the new palette on the About and Highlights pages (several `text-white/NN` classes remain), contrast of the blue on #242526, the intro on a real phone (is it smooth, is the glow stroke too faint without the blur), the Messenger typing dots.
- **v48 second pass (same version)**: (1) **Palette finished**: the Meta pages no longer use fixed `text-white/NN` greys; they read `--text` / `--text-muted`, so About, Highlights and the Posts page follow the Facebook-dark tokens. (2) **Post pop-up (`DetailModal.tsx`, Meta panel only)**: now a Facebook post dialog: title bar "<first name>'s post" with the close button, the same `PostHeader`, text, picture and `PostFooter` (reactions, Comment, Share) as the feed, then the Open / source links. (3) **Phone bottom bar**: `MetaPhoneBar` (icon + label, #242526, hairline top border) replaces the generic bar for Meta; `MobileTabBar` hands over. (4) **Footer (`MetaFooter`)**: link row, the "⚡ Lite mode: Auto / On / Off" switch (blue pills), infinity mark and the copyright; used on the feed (with room for the phone bar) and under every page. Lite now also drops the TiltCard on Experience posts. (5) **Intro adaptive**: `MetaIntro` uses the frame probe (`useLite(true)`); the white core line stays frozen at mount, but the closing pulse and the third orbit dot follow the live verdict, so a device that proves slow in the first ~0.6 s sheds them before they start (they begin at ~2 s). The verdict is also kept for the tab session (`pf_slow`). Checked with the same stubbed `tsc` and unused-import scan (clean); still not built, not seen.


## v49 — Adobe theme rebuilt + new home selector (NOT BUILD-VERIFIED)
npm registry unreachable again (`Could not resolve host`), so `npm install`, `eslint`, `next build` and a look at the running site were NOT done. Checked instead: TypeScript syntax pass on every edited file; a stubbed `tsc` pass (only stub noise left); and the REAL components (`AdobeHeroArt`, `AdobeMark`, `AppIcon`, the whole `Selector`) rendered in Chromium through an esbuild harness (framer-motion/next-image stubbed, no Tailwind, so spacing/layout built from Tailwind classes was NOT seen; animations NOT seen).
- **Accurate Adobe marks (`AdobeBits.tsx`)**: the red tile now holds the real Adobe "A" (two triangles + notch, `ADOBE_A`); `AdobeMark tile={false}` is the bare glyph. Premiere Pro (#EA77FF) and After Effects (#9999FF) colours were swapped before; fixed. `APPS` also carries app names. Used by nav, footer, intro, detail panel, selector card.
- **New shared file `components/shared/AdobeUI.tsx`**: `AdobeNav` (sticky, sliding red underline, search over files and tools, Creative-Cloud app launcher grid, Hire me, scroll-progress line off in lite/reduced motion), `AdobeHeroArt` (artboard with rulers, selection handles, a pen-tool curve that draws itself, floating Ps/Ai icons, Layers panel, live cursor with your name), `FireflyPrompt` (typed role prompt + Generate), `AdobeHead`, `AppMarquee`, `AppCards` ("Installed" app cards with colour-coded hover), `FilesBrowser` (search, tag filter, sort Recent/Name, grid/list, animated reflow), `AdobeSlider`, `AdobeFooter` (link columns + ⚡ Lite Auto/On/Off), `AdobeGallery` (artboards + lightbox with zoom 100/150/200/300 %, arrow keys, Esc).
- **Home (`AdobeSite.tsx`)**: Firefly-gradient hero (4 radial blobs, no blur filter), your name in big type with word-by-word reveal, gradient role line, typed prompt, buttons in Spectrum blue, marquee of apps, "Your apps", "Recent files" (6, sortable), shared sections, footer.
- **Pages (`AdobePages.tsx`)**: About = hero art + Properties panel + interest swatches + Education as a "Version history" timeline with a drawing line; Tools = app cards + proficiency panels with sliders (technologies without a level are chips, no more fake 100 %); Files = full browser with links; Contact = a Share dialog (invite/mail form, copy link, email, phone, résumé, socials). The nav is now `sticky` (pages use `pt-10`, not `pt-24`).
- **Intro (`AdobeIntro.tsx`)**: app-splash status lines ("Initializing… / Loading skills… / Reading projects…") and a red progress bar that fade out as the tiles merge. Timings and sounds unchanged.
- **CSS (`globals.css`)**: `.ad-*` rules (buttons, panels, aurora, gradient text, marquee, cards, hero art, slider, popovers), Adobe selection/focus/scrollbars, lite rules (`.ad-lite`), reduced-motion off-switches.
- **Detail pop-up**: Adobe title bar uses the real mark. ThemeGallery: Adobe now draws artboards (it used polaroids before).
- **Home selector (`Selector.tsx`)**: the name is the hero (photo or initials in a turning ring, word-by-word reveal, tinted glow, role chips). Headline is now "Which company do you want to view this portfolio as?". 4-column grid with a new **Surprise me** tile (key `R`; picks a random non-classic company), a **live "view as" preview window** (desktop, shows a mini scene of the hovered/arrowed company), real Adobe A on the Adobe card, keys 1–7.
- **Placeholders**: "Installed" on app cards, "1080 × 1080 px", "Current version / Version n" are playful labels, not data.
- **Still to look at on screen**: nav at 390/768/1280 (popover position, tab underline), hero art on a phone (Layers panel vs frame, cursor), whether Ps/Ai icons clip at 390, typed prompt width, files browser reflow, lightbox zoom scroll, footer, Tools sliders, selector at 1280×800 (does everything fit?) and 390, the intro status line position, lite mode (`?lite=1`).

## v50 (superseded) and v51 — Bash Mode (NOT BUILD-VERIFIED)
v50 turned the 7th card into a GitHub-profile theme; you preferred the original terminal/editor look, so **v51 removes the GitHub files and rebuilds the original style, much more advanced, as "Bash Mode"** (internal theme id still `classic`, so saved photos and editor data keep working). The v50 zip still holds the GitHub version.
npm registry unreachable, so no `npm install`, eslint or `next build`. Checked: `tsc` over every edited file against loose React/framer-motion stubs (clean, no unused locals) and the real components rendered in headless Chromium through an esbuild harness (framer-motion stubbed, **no Tailwind**, so only the `.bs-*` geometry is seen): desktop 1280 and phone 390 for the home, the editor pages and the intro, plus typed commands (help, ls, git log, theme, unknown command, Tab completion, open), the `:e skills` command line and the pop-up. No horizontal overflow at 390. NOT seen: Tailwind-styled content blocks inside the pages (they are the old v49 markup), framer animations, sounds, the selector card, a real phone.
- **Card**: "Bash Mode" ("Everything is a command"), coral accent as before; "Surprise me" includes it; editor label "Bash Mode", photos show as an `ls photos/` window.
- **Home (`ClassicSite.tsx`)**: tmux-style status bar (`[user] 0:home* 1:README 2:skills 3:projects 4:contact`, clock, game, switch), your name very large, then a **working terminal** (`components/shared/BashTerminal.tsx`): auto-runs `neofetch`; commands help, about, whoami, ls [projects], cat README.md|skills.json|contact.sh|<project>, open <n|name>, cd <page>, skills (ASCII proficiency bars), git log (work and education as commits), contact, tree, history, env, date, uname, uptime, man, theme <coral|green|amber|ice|violet> (recolours the whole theme, remembered), lite on|off|auto, play, resume, vim (opens the editor), exit (back to the selector), sudo hire-me (opens contact), plus easter eggs. Tab completes, ↑/↓ history, Ctrl+L clears, Ctrl+C cancels; unknown commands suggest the closest one; results are clickable; chips under the window run commands for phone users. Below it: `ls -la projects/`, `skills --bars` (bars animate in), `git log --graph --oneline`, `./contact.sh` (terminal card + mail form), photos, extra sections, footer with the lite switch.
- **Pages (`ClassicPages.tsx`)**: the same four files (README.md, skills.json, projects.ts, contact.sh) now in an editor frame: file explorer with the projects as files, tabs, breadcrumb, line numbers that hover-highlight and reveal line by line, and a vim-style status bar (NORMAL, branch, file, UTF-8, your name). Press `:` (or click NORMAL) for a command line: `:q` home, `:e skills` / `:e project-one`, `:theme amber`, `:play`, `:switch`, `:help`.
- **Intro**: same terminal boot, now with a kernel-style log (six `[ ok ]` lines with timestamps), and the monogram resolves into your name, role and a `guest@you:~$ welcome` line. About 5.9 s.
- **Pop-up**: a terminal window that `cat`s the project (or education entry) with key: value facts, `#tags` and `$ open ↗` buttons.
- **CSS**: `[data-theme="classic"]` coral palette restored; `.bs-*` rules at the end of `globals.css` (lite and reduced-motion aware).
- **Placeholders** (stable per project): file sizes, the `ls -l` day, commit hashes, `uptime` is real session time.
- **Still to look at once it builds**: the terminal on a real phone (keyboard, chips, scroll), the tmux bar at 390/768/1280, the editor pages with Tailwind (indentation, buttons), explorer at 900 px, `:` command line, pop-up stacking over the bar, selector card and preview, intro (scanlines, Skip button), lite mode, ExtraSections on the dark palette.



## v52 — Design Studio: edit the look of the site yourself (BUILD-VERIFIED: tsc, eslint on new files, `next build`; seen in Chromium on Meta only)
Checked: `tsc --noEmit` clean, eslint clean on `components/studio`, `lib/design.ts`, `lib/PortfolioDataContext.tsx`, `app/page.tsx`, `app/edit`; `next build` passes. Driven in headless Chromium on the built site (Meta theme, 1280 and 390 wide): Edit tab on selector and site, panel open, accent change, gradient backdrop, picking an element and hiding it, undo / redo, adding a text block, draft survives a reload, no horizontal overflow on the phone sheet. **NOT seen**: the other six themes with the Studio on, picture upload flows (backdrop, element background, gallery), the picker on a touch device, Safari/Firefox (`zoom` for element size is not in older Firefox), the published (no-draft) site with the Edit button hidden, Google font loading (sandbox has no internet).
- **Edit button (`components/studio/EditDock.tsx`)**: a gradient tab docked on the right edge at mid-height, visible on the company selector (opens the content editor) and on every site (opens the Design Studio); hidden during the intro and while the panel is open; pulses for 7 s. Shown when `design.editButton` is on, a draft exists, or the browser was opened once with `/?edit=1` (kept in localStorage `pf_owner`). Turn it off for visitors in Studio → More.
- **Design Studio (`DesignStudio.tsx`, side panel on desktop, bottom sheet under 720 px)**, with undo / redo (Ctrl+Z, Ctrl+Shift+Z), saved as the draft at once:
  - *Style*: five colours, heading and body fonts (22 Google fonts), text size 80-130 %, corner roundness, calm mode; for one theme or all. Colour reach differs per theme (`meta.ts COLOR_HINT`): Meta and Amazon follow all five, Adobe page/surface/text, Bash Mode accent; Netflix, Google, Apple paint colours directly so these boxes barely move them.
  - *Backdrop*: colour, gradient (8 presets, angle), or picture (fill / fit / tile, focus, darken, blur, slow zoom or drift), for every page or one page, for one theme or all.
  - *Elements*: "Pick an element", then click anything on the page; restyle or hide it (colours, background picture, size, padding, weight, alignment, corners, opacity, shadow, border, frosted blur, entrance animation). "Parent" selects the box around it. A list shows everything changed on the page with Edit / Reset.
  - *Add*: text, picture, gallery, button, video (YouTube / Vimeo / .mp4), quote, spacer; each with alignment, width, corners, colours, entrance, page, top or bottom, one theme or all; reorder, duplicate, delete.
  - *More*: custom CSS, Edit-button switch, export / import design JSON, draft picture size, reset all.
- **Data**: `design` lives inside `PortfolioData` (`lib/types.ts`, `lib/design.ts`), so it is in the same draft and the same `portfolio-data.json` you publish. `mergeData` merges it. Open the site with the Studio and `/edit` in two tabs: each shows the other's changes (storage event).
- **Runtime**: `DesignRuntime.tsx` writes one style sheet (variables, fonts, corners, element rules, custom CSS), the backdrop layer (`.pf-bd`) and `data-pf-page` on `<html>`; `DesignBlocks.tsx` draws added blocks in `SiteRouter` (`data-pf-site` / `data-pf-root` wrappers added there). Links in blocks only allow http(s), mailto, tel, same-site and #.
- **`/edit`**: a "🎨 Open Design Studio" button in the header and an explainer card; it takes design changes made on the site tab.
- **Known limits**: element rules use positions (`nth-child`), so if you add or remove content above a styled element the rule may land on a different one (use Reset in "Changed on this page"). Element size uses CSS `zoom`. Fixed-colour themes need Elements or Custom CSS for colour. Uploaded pictures count against ~5 MB of browser draft storage.
- **Not built (ideas for next)**: drag-to-move / resize freely placed pictures, per-section reorder, saving named looks, text editing in place on the page.
