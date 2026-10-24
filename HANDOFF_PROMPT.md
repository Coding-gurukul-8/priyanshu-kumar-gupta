# HANDOFF PROMPT (v36) — paste the fenced block below into the next chat together with `priyanshu-portfolio-v36.zip` (and `NetflixIntro-main.zip` if you want P6)

```
This is my Next.js portfolio (v36, folder portfolio-v36). Read AGENTS.md first (it says to read node_modules/next/dist/docs/ before writing code), then npm install. If npm install fails with a 403 or ENOTFOUND on registry.npmjs.org, or node_modules has no next/react inside, tell me right away instead of working around it, because nothing can be verified without a build. Audit before you build: read README.md (the "Status board" and the v35 + v36 entries) and every source file you will touch, then change files surgically (keep the existing code, merge new code in, no rewrites). Don't change data or existing page designs unless I ask.

STATE AT HAND-OFF (verified: tsc, eslint and next build pass. Looked at in headless Chromium at 390px and 1280px: Adobe detail view (v34, tabs v36); Apple home spotlight + glass tiles and the /edit Photos card (v35); Adobe name-tile intro, Adobe detail tabs and the Image Studio (v36). Everything else is NOT yet seen in a browser)
- P0 done. P1 done for all 7 themes (needs on-screen checks for 5 of them). P2 Apple: spotlight + glass done in v35. P4 partly done (v36: name-tile intro + tabbed detail view), P5 done, P10 partly done, P11 partly done.
- Code map: pages `components/pages/*Pages.tsx`, homes `components/sites/*Site.tsx`, intros `components/intros/*Intro.tsx`, detail pop-ups `components/shared/DetailModal.tsx` (PANELS map by CompanyId), CompanyId list in `lib/types.ts`, themes in `app/globals.css`, selector `components/Selector.tsx`, Adobe bits `components/shared/AdobeBits.tsx`, Apple motion `components/shared/AppleMotion.tsx` (AppleBackdrop, LitLayer, LitHeading, ...), photos hook `lib/useThemePhotos.ts` (main, gallery, backgrounds), editor `app/edit/page.tsx` (ThemePhotosCard = multi-upload + preview + placement).
- Section names in code: Amazon = About this item / Specifications / Shop all projects / Ask the seller. Meta = About / Highlights / Posts / Messenger. Netflix = About / Categories / New Releases / Photos / My List. Adobe currently = About / Tools / Files / Contact (to be renamed in P4).
- Browser testing works in the sandbox: pip install playwright --break-system-packages, playwright install chromium. Start the server with `setsid nohup npx next start -p 3100 > /tmp/next.log 2>&1 &`. `lsof` and `pkill` are not available: find the PID with `ps aux | grep next-server` and kill by PID, and always stop the old server before restarting after a rebuild (otherwise you test the old build). Open a theme by clicking its selector card (aria-label starts with the brand name), press Escape to skip the intro.
- Known traps: do NOT symlink node_modules (Turbopack panics: copy it or run npm install). Also: `.ap-glass` (frosted tiles) needs `transform: translateZ(0)`, or a tile that is not a TiltCard can fail to paint in headless Chromium.

WHAT "APPLE LIGHT" MEANS (clarified by me, already built in v35 — keep it, polish only if something looks wrong)
- The moving light is a SPOTLIGHT in the BACKGROUND: it comes in from the top corner, then moves down in a slow arc, with soft circular drifting pools of light. It is NOT a shiny light strip sweeping across the tiles.
- The tiles keep only a very soft, blurred glint, and their material is real frosted GLASS (heavy backdrop blur + saturation, thin bright edge) so the spotlight shows through them.
- The Apple page can have BACKGROUND IMAGES where the page would otherwise be black (set in /edit → Photos → Apple → "Page background"; several rotate, darkened with a vignette).

WHAT ADOBE NOW DOES (built in v36, keep it; polish only if something looks wrong)
- Intro: app-style tiles carry pieces of the first name (Pr · Iy · An · Sh · U), slide together and become the name "Priyanshu", then the red A, the rest of the name and "Creative Cloud · role". Its own sound is still missing (reuses pop/whoosh/success): give it one.
- Detail view: opening any education entry or project shows a document with an Education | Projects toggle and a tab for every entry; click a tab to switch without closing.

EDITOR: "FULL CUSTOMISE" MODE (my request; Image Studio is step 1, built in v36)
- Built: Image Studio (`app/edit/ImageStudio.tsx`) behind a "🎨 Customize" button on every image field and every gallery photo: crop shape, zoom, drag-to-pan, tilt, rotate, flip, looks, brightness/contrast/colour/warmth, live preview, Apply bakes a new picture.
- Ideas to build next, in this order (pick what fits, tell me what you chose and why):
  1. Per-theme focus point and crop: the same photo can be cropped differently for each theme (store `focus {x,y}` / `zoom` per theme and apply with object-position), so a face is never cut off on Netflix posters vs Meta circles.
  2. Live preview pane in /edit: split view with the real site in an iframe (theme picker + 390px / 1280px toggle) that refreshes as I type (storage event or postMessage), so I see every change in context.
  3. Click-to-edit on the site: an Edit mode toggle (e.g. ?edit=1 or the ✎ Edit link) where hovering outlines editable text/images, clicking text edits it inline and clicking a picture opens the Image Studio; reorder projects by dragging.
  4. Visual placement picker: a small wireframe of the theme with labelled slots (Home hero, Gallery, About, Apple background, Netflix poster row, Adobe artboards…) that I drag photos onto, instead of a dropdown.
  5. Per-theme style tweaks with live preview (accent colour, spotlight strength on Apple, intro speed) plus undo/redo and named snapshots of the draft.
- Wherever a picture can be set (tile images, projects, education, avatar, cover), it must offer upload + link + Image Studio, with multi-upload and a preview where it makes sense.

EDITOR RULES (built in v35 for Photos; extend to the other editors where it makes sense)
- Multiple photos can be uploaded at once (button or drop), every photo shows as a thumbnail preview, and I choose where each one goes (Home + About / Home / About, plus Page background on Apple). Several photos can be ticked and moved or deleted together; arrows reorder.
- If you add more placement choices (for example a Netflix poster row, an Adobe artboard slot), add them to that same selector and to the preview counts, not as a separate screen. Apply the same multi-upload + preview + place-picker to Tile images (P8) and to project/education pictures if there is room.

MOST IMPORTANT RULES (apply to every step):
- Every theme keeps its own originality in layout, styling and animation. Never make themes share the same look or the same motion.
- Keep everything already built. Every earlier feature must still work and stay editable from /edit.
- Keep each theme's section names (Netflix: About / Categories / New Releases / My List; Google: All / Skills / Projects / Contact; Apple: Overview / Tech Specs / Store / Support; Amazon: About this item / Specifications / Shop all projects / Ask the seller; Meta: About / Highlights / Posts / Messenger).
- Respect prefers-reduced-motion everywhere.
- After each task run `npx tsc --noEmit` and `npx eslint .`, and verify visually with Playwright at 390px and 1280px. If Playwright cannot get a browser, say so plainly and mark the visual check as NOT done. Never claim something looks right unless you saw it rendered (say which screenshots you actually looked at).
- Before packaging, `npx next build` must pass.
- Package a new zip (v36, v37, ...) after each task passes, with the project folder renamed to match, a README entry, and this prompt updated (HANDOFF_PROMPT.md inside the zip) — and give me the copy-paste prompt in the chat too.

PRIORITY QUEUE (work in this order; finish a task before starting the next)

P0. Build health — re-run after every task.

P1. Detail views — DONE for all 7 themes. STILL TO DO: on-screen check of the Netflix, Google, Apple, Amazon and Meta detail views at 390px and 1280px (Back button, Esc, reduced motion), and reduced-motion check of Adobe's. Apple's detail view should also sit on the new glass/spotlight look (check it).

P2. Apple — spotlight backdrop + glass tiles DONE in v35. STILL TO DO: look at the Apple inner pages (Overview, Tech Specs, Store, Support) and the Apple intro hand-over on screen; check the spotlight does not wash out text, and that blur stays smooth on a phone (if it drops frames, lower the blur radius or the backdrop layer size on touch screens, do not remove the effect). Check reduced motion (static spotlight, no orbit).

P3. Extra features for the other six themes, each in its own style — NOT DONE. Build all and list the features added per theme at the end:
- Netflix: hover-expand cards, row scroll arrows, "Top 10" number style, preview-autoplay feel; polish existing motion. (A Top-10 style number row already exists on the About page; reuse and extend, do not duplicate.)
- Google: typing search bar, result-by-result stagger, chips popping in, knowledge-panel slide-in, "did you mean" micro-interactions. (Keep the existing "Feeling lucky?" block.)
- Amazon: buy-box slide-in, star fill, cart/"added" micro-interactions, spec table row reveals, "Prime delivery" badge pulse.
- Meta: story rings, posts rising, like bursts, reaction picker, typing dots in Messenger.
- Classic: keep its character, a few small polish touches.
- Adobe: see P4.

P4. Adobe theme (realistic and original) — PARTLY DONE (v36 added the name-tile intro and the tabbed detail view). Exists: CompanyId "adobe", selector tile, intro (six app tiles fold into the red A), home (skills as app icons, projects as "Recent files"), pages About / Tools / Files / Contact, gallery fallback, tile pictures on skill icons, its own detail view (AdobePanel). STILL TO DO (the intro and tabbed detail view are done, do not redo them):
- Make the whole theme feel like a real creative suite: dark workspace with panels and a toolbar, a LAYERS PANEL as navigation, ARTBOARDS as the gallery (photos placed as artboards, zoom/pan), a TIMELINE (Premiere / After Effects style, with scrubber) for the education timeline, and a Creative Cloud-style app launcher.
- Animations from that world: layers stacking in, artboard zoom/pan, timeline scrubber, color-picker or swatch pop.
- Its own section names, its own gallery layout, and extra features (P3).
- Brand direction is my choice; keep it original and nothing like the other themes. The intro still reuses pop / whoosh / success sounds and its game is Bug Squash; give it its own if there is room.

P5. Netflix Photos page — DONE (poster wall + viewer). Add a horizontal poster row at the top with scroll arrows if you want to match the brief exactly; test with real photos.

P6. Netflix intro — needs NetflixIntro-main.zip; if it is not uploaded, say so and skip. Compare components/intros/NetflixIntro.tsx with it (brush strands, lamp colours, zoom) and match or improve. Keep: no red/white lines in the background after the N completes, only the logo and a blurred glow.

P7. Amazon wordmark "priyanshu.in" — reviewed in code only. Check at 390px and 1280px on home and inner pages: smile lines up exactly under p…u, nothing clips in the header, timing feels good. Redesign the letters further if it can look better (weight, spacing, orange/white treatment, subtle shine sweep) while keeping Amazon's look. Also check the Meta education timeline in motion.

P8. Tile images — PARTLY DONE. Test in /edit → Tile images: pictures for Netflix My List tiles (Email, Call, GitHub, Instagram, LeetCode...), Netflix tool tiles, one Meta skill circle and one Apple stat tile, once under "All themes" and once under a single theme. Confirm theme-specific beats All themes, empty tiles keep colour and label, pictures survive autosave and Publish JSON, label stays visible below each My List tile. Uploads shrink to ~360px; the total-size note and "storage full" warning must behave. Only Netflix, Apple, Meta and Adobe read tile pictures; Google, Amazon and Classic ignore them (confirm). Apple stat tiles are now glass: make sure a tile picture still reads well on them.

P9. On-screen checks — NOT DONE:
- Google, Amazon and Classic have no coloured tiles (confirm on screen; change nothing unless something looks like a tile).
- Check the Google, Amazon and Meta galleries and Netflix skill pictures behind tool tiles. Test uploading real photos in /edit → Photos (multi-upload, placement, Apple background) with real photos, not generated ones.
- Review Amazon and Classic pages (never checked). Fix anything that looks like a generic template and tell me which ones you changed.
- Check the Meta home on a phone; watch the intros and page animations in motion; check the Adobe intro, home and pages, and the Netflix Photos page.

P10. Prime Dash — tuned in code, NOT play-tested. Play it at 390px with touch and adjust if too easy or too hard (start 150 px/s, +18 per 8 parcels, cap 400, +1.5 px/s per second, spacing 230 px, forgiving hitboxes, swipe steering, a pickup always after two hazard rows).

P11. Performance pass — PARTLY DONE. Still: measure with `next build` output and Lighthouse mobile; lazy-load heavy intros and galleries with next/dynamic; use next/image or compressed images; remove unused dependencies; keep animations on transform and opacity; keep first-load JS small; profile the Apple scroll effects, the new backdrop-filter glass and the spotlight layer, and intro frame rates. Do not make the themes look alike.

P13. Editor full-customise mode — Image Studio done in v36; build the ideas listed under "EDITOR: FULL CUSTOMISE MODE" next (after P4 and P3, or earlier if I ask). Check the Image Studio on a phone (390px) and with real photos.

P12. AFTER ALL OF THE ABOVE PASS (if there is room): bring the previous versions up to date with the same updates (P1 to P3 especially). Within the leftovers use a smallest-first priority queue: quick fixes and one-file changes before large ones. Say which items are queued and why.

I'll supply real photos and content. At the end, list what you did, what is left, and what is still in the queue, and give me the next copy-paste prompt.
```
