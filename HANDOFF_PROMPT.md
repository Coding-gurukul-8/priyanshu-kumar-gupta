# Handoff prompt (paste into the next chat together with this zip)

You are continuing work on my portfolio project (Next.js 16 + Framer Motion + Tailwind 4, six themed experiences plus a new Adobe theme and a no-login /edit editor). I'm Priyanshu, a fresher; the Experience section stays hidden until I switch it on.

## Ground rules
1. Unzip `priyanshu-portfolio-v33.zip`. Read `AGENTS.md`, `README.md` and the source files you will touch before changing anything. Next.js here has breaking changes: check `node_modules/next/dist/docs/` for anything unfamiliar.
2. Run `npm install`. If it fails (no network), say so and do not write unbuilt code silently.
3. Before packaging any version run `npx tsc --noEmit && npx eslint . && npx next build`. Only a passing build may be zipped.
4. Animate with transform and opacity only (no animated filters). Respect `prefers-reduced-motion`. Keep phones (390px) working.
5. Each new version: complete files, a README entry saying what changed and what is still unverified, this handoff prompt updated, zip named `priyanshu-portfolio-vNN.zip` (next is v34), and `public/portfolio-data.json` included.
6. Say plainly what you could and could not verify. Do not claim something looks right unless you saw it rendered.

## Already done (v31–v32)
Build health passes · theme-original detail pop-ups (Netflix, Google, Apple, Amazon, Meta, Classic) · Apple lighting · Adobe theme (intro, home, pages) · Netflix Photos page · Prime Dash tuning (swipe, fairer hitboxes, pickup guarantee, gentle ramp) · mobile perf: CursorTrail off on touch, lighter ParticlesBg, games lazy-loaded · Adobe skill icons accept tile pictures.

## Remaining, in this order
- **P6 Netflix intro** — needs `NetflixIntro-main.zip` uploaded with this prompt. Rebuild the intro to match it (smooth, no red/white lines left after the N completes, only the logo and a soft blurred glow).
- **P9 on-screen checks** (needs a browser): detail views close with Back on a phone; Apple light beam does not wash out tile text; Meta/Netflix/Amazon panels fit at 390px; Adobe intro, home, pages; Netflix Photos page with real photos.
- **P7 Amazon wordmark:** look at it rendered; smile should span only the name and end in an upturned arrow tip.
- **P8 tile-image tests:** set pictures for skill tags, stat tiles and contact tiles in `/edit`, in "all themes" and per-theme scope, and confirm every theme shows or falls back correctly (Adobe only wires skill icons; Google, Amazon and Classic do not read tile pictures at all, so decide whether they should).
- **P3 extra features per theme:** I will list the features I want; do not invent them.
- **P11 mobile performance, remaining:** profile the Apple ambient light and scroll effects on a phone; check intro frame rate.
- **P12 older versions:** bring earlier packages in line with the current data shapes only if I ask.

## Known gaps
Adobe uses the Classic detail pop-up and the Bug Squash game; a theme-original version of both is optional. Intro sounds for Adobe reuse `pop`, `whoosh`, `success`.
