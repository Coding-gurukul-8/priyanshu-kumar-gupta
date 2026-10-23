"use client";

import { motion } from "framer-motion";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { NetflixN } from "@/components/shared/BrandMarks";
import { IntroShell, useIntroAudio } from "./IntroShell";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/* ── the whole intro on one clock (seconds) ───────────────────────────────
   0.00  black, silence
   0.70  "TU"  → left bar rises, right bar follows
   1.40  diagonal ribbon is drawn in (soft leading edge), finishing exactly on…
   1.90  "DUM" → the N is complete: one soft pulse + a blurred red bloom behind it.
         No rays, no streaks, no lines — just the logo and a soft glow.
   2.60  N flies toward the camera and fades
   3.60  name resolves letter by letter, then underline + role
   7.00  hand over to the site
   Smoothness rules: only transform + opacity are animated (no filters), every layer
   is small and pre-rendered, and each layer has ONE continuous motion — the pulse and
   the push live on separate wrappers so nothing stops and restarts between keyframes. */
const TU = 0.7;
const DIAG_LEN = 0.5;
const DUM = 1.9;
const PUSH = 2.6;
const NAME = 3.6;
const TOTAL = 7.0;
const PUSH_LEN = 1.0;

const GPU = { willChange: "transform, opacity", backfaceVisibility: "hidden" } as const;

export function NetflixIntro({ onComplete }: { onComplete: () => void }) {
  const { data: { profile } } = usePortfolioData();
  const letters = profile.firstName.toUpperCase().split("");

  // two separate hits, each on its own beat of the visual timeline
  useIntroAudio([[TU, "netflixTu"], [DUM, "netflixDum"]], TOTAL);

  return (
    <IntroShell bg="#000" duration={TOTAL * 1000} onComplete={onComplete} fallbackName={profile.fullName}>
      {/* faint halo under the bars on TU so the N doesn't pop out of pure black */}
      <motion.div
        className="absolute pointer-events-none"
        style={{ ...GPU, width: "56vmin", height: "56vmin", background: "radial-gradient(circle, rgba(229,9,20,0.20), transparent 65%)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 0] }}
        transition={{ delay: TU, duration: DUM - TU + 0.5, times: [0, 0.5, 1], ease: ["easeOut", "easeInOut"] }}
      />

      {/* the DUM bloom — a wide, soft, pre-blurred red glow (a gradient, not a filter) */}
      <motion.div
        className="absolute pointer-events-none"
        style={{ ...GPU, width: "130vmin", height: "130vmin", background: "radial-gradient(circle, rgba(229,9,20,0.42) 0%, rgba(229,9,20,0.16) 32%, rgba(229,9,20,0.05) 52%, transparent 68%)" }}
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: [0, 1, 0], scale: [0.7, 1, 1.35] }}
        transition={{ delay: DUM, duration: 1.9, times: [0, 0.2, 1], ease: ["easeOut", "easeInOut"] }}
      />

      {/* the N — outer layer: fly toward the camera. inner layer: the DUM pulse. */}
      <motion.div
        className="relative"
        style={{ ...GPU, width: "min(26vh, 30vw)" }}
        initial={{ scale: 1, opacity: 1 }}
        animate={{ scale: 2.6, opacity: 0 }}
        transition={{
          scale: { delay: PUSH, duration: PUSH_LEN, ease: [0.55, 0, 0.9, 0.45] },
          opacity: { delay: PUSH + PUSH_LEN * 0.35, duration: PUSH_LEN * 0.65, ease: "easeIn" },
        }}
      >
        <motion.div
          style={GPU}
          initial={{ scale: 1 }}
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ delay: DUM, duration: 0.55, times: [0, 0.4, 1], ease: ["easeOut", "easeInOut"] }}
        >
          {/* static soft glow hugging the mark */}
          <div className="absolute -inset-[22%] pointer-events-none" style={{ background: "radial-gradient(closest-side, rgba(229,9,20,0.34), transparent)" }} />
          <NetflixN
            className="relative w-full h-auto"
            start={TU}
            barDur={0.55}
            barGap={0.14}
            diagStart={DUM - DIAG_LEN}
            diagDur={DIAG_LEN}
          />
        </motion.div>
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
