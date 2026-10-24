# Priyanshu Kumar Gupta — Animated Portfolio

Next.js 16 + Framer Motion portfolio with 6 themed experiences (Netflix, Google, Apple, Amazon, Meta, Classic), a mini-game, and a **no-login visual editor**.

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

## Status board
| Item | State |
|---|---|
| P0 build health | done (v32 passes tsc, eslint, build) |
| P1 detail views | done in v31 (needs on-screen check) |
| P2 Apple lighting | done in v31 (needs on-screen check) |
| P3 extra features per theme | NOT done — exact spec was not available; Google already has "Feeling lucky?" |
| P4 Adobe theme | done in v32 (needs on-screen check; sound reuses pop/whoosh/success) |
| P5 Netflix Photos page | done in v32 |
| P6 Netflix intro | blocked — needs `NetflixIntro-main.zip` |
| P7 Amazon wordmark | reviewed in code only |
| P8 tile-image tests | partial — Adobe skill icons now take tile pictures; Google, Amazon and Classic still ignore them; no visual test |
| P9 on-screen checks | NOT done — no browser available in the sandbox |
| P10 Prime Dash tuning | done in v32 (needs a play-test) |
| P11 mobile performance | partial — games now lazy-loaded; Apple scroll effects and intro frame rate still unprofiled |
| P12 bring older versions up to date | NOT done |

See `HANDOFF_PROMPT.md` for the prompt to continue from here.
