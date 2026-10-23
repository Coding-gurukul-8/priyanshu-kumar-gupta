"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { IntroShell, useIntroAudio } from "./IntroShell";
import {
  TU, DUM, NAME, TOTAL,
  CANVAS_W, CANVAS_H, LAMP_X0, LAMP_W, LAMP_Y0, LAMP_H,
  createMarkRenderer, createLampRenderer, pulseScale, pushState, ambientOpacity, bloomState, lampOpacity,
} from "./netflix/netflixMark";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/* ── v16: the whole intro on one clock (seconds) ──────────────────────────
   0.00  near-black; a faint red atmosphere breathes in behind the centre
   0.70  "TU"  → left bar rises as strands of light (soft, ragged leading edge),
                 right bar follows a beat later
   1.24  the diagonal ribbon is lit along its own axis, top-left → bottom-right,
         arriving exactly on…
   1.90  "DUM" → the N is complete: one warm flush + soft bloom, then a glint
                 slides down the ribbon. The N then stands alone and clean.
   2.60  push: the N flies toward the camera (zoom origin on the left bar, like the
         original) and ONLY NOW the spectrum "lumières" (the reference's 28 lamps, same
         colours) appear — layered inside the N's silhouette, then released to drift
         out left/right across the screen; the streaks dissolve before the name
   3.60  name resolves letter by letter, underline + role
   7.00  hand over to the site

   The N itself is a single <canvas> (see netflix/netflixMark.ts) driven by one
   requestAnimationFrame loop reading performance.now(), so motion is frame-rate
   independent; the glow layers are plain transform/opacity writes from that same
   loop — nothing is animated by separate, drifting clocks. */

const GPU = { willChange: "transform, opacity", backfaceVisibility: "hidden" } as const;

export function NetflixIntro({ onComplete }: { onComplete: () => void }) {
  const { data: { profile } } = usePortfolioData();
  const letters = profile.firstName.toUpperCase().split("");

  const wrapRef = useRef<HTMLDivElement>(null);      // push + pulse
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ambientRef = useRef<HTMLDivElement>(null);
  const bloomRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const lampWrapRef = useRef<HTMLDivElement>(null);  // same scale as the N, own fade
  const lampCanvasRef = useRef<HTMLCanvasElement>(null);

  // two separate hits, each on its own beat of the visual timeline
  useIntroAudio([[TU, "netflixTu"], [DUM, "netflixDum"]], TOTAL);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const lampCanvas = lampCanvasRef.current;
    const renderer = createMarkRenderer(canvas);
    const lamps = lampCanvas ? createLampRenderer(lampCanvas) : null;

    const fit = () => {
      const w = canvas.getBoundingClientRect().width || canvas.clientWidth;
      if (w > 0) renderer.resize(w, (w * CANVAS_H) / CANVAS_W, window.devicePixelRatio || 1);
      const lw = lampCanvas?.getBoundingClientRect().width ?? 0;
      if (lw > 0) lamps?.resize(lw, window.devicePixelRatio || 1);
    };
    fit();
    const ro = new ResizeObserver(() => { fit(); frame(performance.now()); });
    ro.observe(canvas);

    const t0 = performance.now();
    let raf = 0;
    let done = false;

    function frame(now: number) {
      const t = (now - t0) / 1000;
      const lit = renderer.draw(t);

      const push = pushState(t);
      const tf = `translate3d(0,0,0) scale(${(pulseScale(t) * push.scale).toFixed(4)})`;
      wrap!.style.transform = tf;
      wrap!.style.opacity = push.opacity.toFixed(3);
      if (lampWrapRef.current) {
        lamps?.draw(t);
        lampWrapRef.current.style.transform = tf;
        lampWrapRef.current.style.opacity = lampOpacity(t).toFixed(3);
      }

      if (ambientRef.current) ambientRef.current.style.opacity = (ambientOpacity(t) * (1 - lit * 0.55)).toFixed(3);
      if (haloRef.current) haloRef.current.style.opacity = (lit * lit).toFixed(3);
      if (bloomRef.current) {
        const b = bloomState(t);
        bloomRef.current.style.opacity = b.opacity.toFixed(3);
        bloomRef.current.style.transform = `scale(${b.scale.toFixed(4)})`;
      }
      if (t > NAME + 0.6) done = true; // N is gone — stop spending frames
    }

    const loop = (now: number) => {
      frame(now);
      if (!done) raf = requestAnimationFrame(loop);
    };
    frame(t0);                       // first frame is pure black, drawn before paint
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  return (
    <IntroShell bg="#000" duration={TOTAL * 1000} onComplete={onComplete} fallbackName={profile.fullName}>
      {/* A — atmosphere: restrained red haze that gives the black some depth */}
      <div
        ref={ambientRef}
        className="absolute pointer-events-none"
        style={{ ...GPU, opacity: 0, width: "78vmin", height: "78vmin", background: "radial-gradient(circle, rgba(229,9,20,0.17), rgba(229,9,20,0.05) 42%, transparent 66%)" }}
      />

      {/* DUM bloom — wide, soft, pre-blurred (a gradient, not a filter) */}
      <div
        ref={bloomRef}
        className="absolute pointer-events-none"
        style={{ ...GPU, opacity: 0, width: "130vmin", height: "130vmin", background: "radial-gradient(circle, rgba(229,9,20,0.40) 0%, rgba(229,9,20,0.15) 32%, rgba(229,9,20,0.05) 52%, transparent 68%)" }}
      />

      {/* the N — one wrapper carries the DUM pulse and the push as ONE continuous scale */}
      <div
        ref={wrapRef}
        className="relative"
        style={{ ...GPU, width: "min(26vh, 30vw)", aspectRatio: "100 / 150", transformOrigin: "30% 50%" }}
        aria-hidden
      >
        {/* glow that grows with the letter and hugs it */}
        <div
          ref={haloRef}
          className="absolute -inset-[22%] pointer-events-none"
          style={{ opacity: 0, background: "radial-gradient(closest-side, rgba(229,9,20,0.30), transparent)" }}
        />
        <canvas
          ref={canvasRef}
          className="absolute block"
          style={{
            left: `${(-8 / 100) * 100}%`,
            top: `${(-8 / 150) * 100}%`,
            width: `${(CANVAS_W / 100) * 100}%`,
            height: `${(CANVAS_H / 150) * 100}%`,
          }}
        />
      </div>

      {/* the lumières — spectrum streaks born in the left bar; same scale + origin as the N */}
      <div
        ref={lampWrapRef}
        className="absolute pointer-events-none"
        style={{ ...GPU, opacity: 0, width: "min(26vh, 30vw)", aspectRatio: "100 / 150", transformOrigin: "30% 50%" }}
        aria-hidden
      >
        <canvas
          ref={lampCanvasRef}
          className="absolute block"
          style={{
            left: `${LAMP_X0}%`,
            top: `${(LAMP_Y0 / 150) * 100}%`,
            width: `${LAMP_W}%`,
            height: `${(LAMP_H / 150) * 100}%`,
            mixBlendMode: "screen",
          }}
        />
      </div>

      {/* name — letter by letter on transform/opacity */}
      <div className="absolute text-center px-6">
        <h1
          className="font-display text-white select-none flex justify-center"
          style={{ fontSize: "clamp(2.2rem, 9vw, 5.2rem)", letterSpacing: "0.1em" }}
          aria-label={profile.firstName}
        >
          {letters.map((ch, i) => (
            <motion.span
              key={i}
              className="inline-block"
              style={{ willChange: "transform, opacity" }}
              initial={{ opacity: 0, y: 26, scale: 1.12 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: NAME + i * 0.075, duration: 0.7, ease: EASE_OUT }}
            >
              {ch}
            </motion.span>
          ))}
        </h1>
        <motion.div
          className="mx-auto mt-3 h-[3px] bg-[#E50914]"
          style={{ width: "min(60vw, 340px)", boxShadow: "0 0 18px #E50914", transformOrigin: "50% 50%" }}
          initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
          transition={{ delay: NAME + letters.length * 0.075 + 0.2, duration: 0.8, ease: EASE_OUT }}
        />
        <motion.p
          className="mt-4 text-xs sm:text-sm tracking-[0.3em] uppercase text-white/60"
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: NAME + letters.length * 0.075 + 0.9, duration: 0.8, ease: EASE_OUT }}
        >
          {profile.role}
        </motion.p>
      </div>
    </IntroShell>
  );
}
