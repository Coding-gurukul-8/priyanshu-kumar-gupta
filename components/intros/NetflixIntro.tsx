"use client";

import { motion } from "framer-motion";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { NetflixN } from "@/components/shared/BrandMarks";
import { IntroShell, useIntroAudio } from "./IntroShell";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;

/* ── the whole intro on one clock (seconds) ───────────────────────────────
   0.00  black, silence
   0.70  "TU"  → left bar rises, right bar follows
   1.40  diagonal ribbon starts drawing, and finishes exactly on…
   1.90  "DUM" → flare, rays, streaks, N pulses
   2.60  N pushes toward the camera and fades
   3.60  name resolves letter by letter, then underline + role
   7.00  hand over to the site
   Only transform + opacity are animated (no blur / drop-shadow filters) so every
   frame stays on the GPU — that is what removes the stutter. */
const TU = 0.7;
const DIAG_LEN = 0.5;
const DUM = 1.9;
const PUSH = 2.6;
const NAME = 3.6;
const TOTAL = 7.0;
const PUSH_END = PUSH + 1.0;

const STREAKS = [
  { y: -9, h: 3, c: "#E50914", w: 1.0, d: 0 },
  { y: -3, h: 2, c: "#ff6a4d", w: 0.86, d: 0.04 },
  { y: 0, h: 4, c: "#ffffff", w: 0.7, d: 0.02 },
  { y: 4, h: 2, c: "#ff2f6d", w: 0.9, d: 0.06 },
  { y: 10, h: 3, c: "#b1060f", w: 1.0, d: 0.03 },
];

export function NetflixIntro({ onComplete }: { onComplete: () => void }) {
  const { data: { profile } } = usePortfolioData();
  const letters = profile.firstName.toUpperCase().split("");

  // two separate hits, each on its own beat of the visual timeline
  useIntroAudio([[TU, "netflixTu"], [DUM, "netflixDum"]], TOTAL);

  return (
    <IntroShell bg="#000" duration={TOTAL * 1000} onComplete={onComplete} fallbackName={profile.fullName}>
      {/* soft glow that blooms on DUM (pre-blurred gradient, animated by opacity/scale only) */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(229,9,20,0.5), rgba(229,9,20,0.12) 45%, transparent 70%)", willChange: "transform, opacity" }}
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: [0, 0, 1, 0.55, 0], scale: [0.5, 0.5, 1, 1.25, 1.5] }}
        transition={{ duration: 4.6, times: [0, DUM / 4.6, (DUM + 0.12) / 4.6, 0.6, 1], ease: "easeOut" }}
      />

      {/* a faint glow under the bars on TU so the N doesn't pop out of pure black */}
      <motion.div
        className="absolute pointer-events-none"
        style={{ width: "46vmin", height: "46vmin", background: "radial-gradient(circle, rgba(229,9,20,0.22), transparent 65%)", willChange: "opacity" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 1, 0] }}
        transition={{ delay: TU, duration: 2.4, times: [0, 0.2, 0.7, 1] }}
      />

      {/* radial rays: ONE conic layer instead of dozens of animated lines */}
      <motion.div
        className="absolute pointer-events-none"
        style={{
          width: "150vmax", height: "150vmax",
          background: "repeating-conic-gradient(from 0deg, rgba(255,70,70,0.5) 0deg 1.4deg, transparent 1.4deg 9deg)",
          WebkitMaskImage: "radial-gradient(circle, transparent 6%, #000 14%, transparent 52%)",
          maskImage: "radial-gradient(circle, transparent 6%, #000 14%, transparent 52%)",
          willChange: "transform, opacity",
        }}
        initial={{ opacity: 0, scale: 0.3, rotate: 0 }}
        animate={{ opacity: [0, 0.9, 0], scale: [0.3, 0.8, 1.1], rotate: [0, 8, 14] }}
        transition={{ delay: DUM, duration: 1.9, times: [0, 0.18, 1], ease: "easeOut" }}
      />

      {/* horizontal light streaks (the ribbons spreading out) */}
      {STREAKS.map((s, i) => (
        <motion.div
          key={i}
          className="absolute left-0 right-0 pointer-events-none"
          style={{
            top: `calc(50% + ${s.y}vmin)`, height: `${s.h * 0.12}vmin`, minHeight: 1,
            background: `linear-gradient(90deg, transparent 0%, ${s.c} 30%, ${s.c} 70%, transparent 100%)`,
            transformOrigin: "50% 50%", willChange: "transform, opacity",
          }}
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: [0, s.w, s.w * 1.15], opacity: [0, 0.95, 0] }}
          transition={{ delay: DUM + s.d, duration: 1.5, times: [0, 0.35, 1], ease: "easeOut" }}
        />
      ))}

      {/* the N: builds on TU, completes on DUM, pulses, then pushes toward the camera */}
      <motion.div
        className="relative"
        style={{ width: "min(26vh, 30vw)", willChange: "transform, opacity" }}
        initial={{ scale: 1, opacity: 1 }}
        animate={{ scale: [1, 1.07, 1, 1, 1.55], opacity: [1, 1, 1, 1, 0] }}
        transition={{
          delay: DUM, duration: PUSH_END - DUM,
          times: [0, 0.1, 0.22, (PUSH - DUM) / (PUSH_END - DUM), 1],
          ease: EASE_IN_OUT,
        }}
      >
        {/* static glow behind the mark (no animated filter) */}
        <div className="absolute -inset-[18%] pointer-events-none" style={{ background: "radial-gradient(closest-side, rgba(229,9,20,0.38), transparent)" }} />
        <NetflixN
          className="relative w-full h-auto"
          start={TU}
          barDur={0.55}
          barGap={0.14}
          diagStart={DUM - DIAG_LEN}
          diagDur={DIAG_LEN}
        />
      </motion.div>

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
