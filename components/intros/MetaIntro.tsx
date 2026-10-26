"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useLite } from "@/lib/useLite";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { IntroShell, useIntroAudio, useAt } from "./IntroShell";

const EASE = [0.16, 1, 0.3, 1] as const;
// symmetrical infinity loop (viewBox 0 0 200 120)
const LOOP = "M100 60 C60 10 10 10 10 60 C10 110 60 110 100 60 C140 10 190 10 190 60 C190 110 140 110 100 60 Z";
const DRAW_DELAY = 0.3;
const TOTAL = 4.0; // seconds (was 4.6)
const DRAW_TIME = 1.6;

/**
 * The loop draws itself with a comet head, locks in with a pulse, then orbiting
 * "connections" travel along it while the status flips to Connected.
 *
 * v48 "lighter": no SVG blur filter (it was re-rasterised every frame and is the first thing a
 * weak phone drops frames on; the glow is now a wide translucent stroke), no blur on the name,
 * 3 orbiting dots instead of 5 and finite instead of endless loops, and 0.6 s shorter. In lite
 * mode (phones, 4 cores or fewer, data-saver, ?lite=1) the pulse, the white core line and one
 * dot go too. Same look, same sounds, same timing of the sweep and the ping.
 */
export function MetaIntro({ onComplete }: { onComplete: () => void }) {
  const { data: { profile } } = usePortfolioData();
  const [connected, setConnected] = useState(false);
  // adaptive: the frame probe (lib/useLite.ts) runs while the intro plays. `lite` is frozen at mount
  // (the white core line would pop if it changed mid-draw); `liveLite` may flip after about 0.6 s,
  // which is safe for the two things it controls: the closing pulse (starts at ~2 s) and the
  // orbit dots (invisible until ~2 s), so a device that turns out slow sheds them in time.
  const liveLite = useLite(true);
  const [lite] = useState(liveLite);
  const dots = liveLite ? 2 : 3;

  const LOOP_DONE = DRAW_DELAY + DRAW_TIME; // 2.0s: the loop closes
  // sweep tracks the comet head for the whole draw; pad + ping land when the loop closes
  useIntroAudio([[DRAW_DELAY, "metaDraw"], [LOOP_DONE - 1.05, "metaConnect"]], TOTAL);
  useAt(LOOP_DONE + 0.15, () => setConnected(true));

  return (
    <IntroShell bg="radial-gradient(ellipse at 50% 40%, #0d1440 0%, #06060f 70%)" duration={TOTAL * 1000} onComplete={onComplete} fallbackName={profile.fullName}>
      <motion.div
        style={{ width: "min(80vw, 56vh, 440px)" }}
        animate={liveLite ? undefined : { scale: [1, 1, 1.06, 1] }}
        transition={{ delay: DRAW_DELAY, duration: DRAW_TIME + 0.5, times: [0, 0.8, 0.9, 1] }}
      >
        <svg viewBox="-10 -10 220 140" className="w-full h-auto overflow-visible">
          <defs>
            <linearGradient id="mtGrad" gradientUnits="userSpaceOnUse" x1="10" y1="0" x2="190" y2="0">
              <stop offset="0" stopColor="#0A7CFF" /><stop offset="0.55" stopColor="#1877F2" /><stop offset="1" stopColor="#7C3AED" />
            </linearGradient>
                      </defs>

          {/* soft glow: a wide translucent stroke (no blur filter) */}
          <motion.path d={LOOP} fill="none" stroke="url(#mtGrad)" strokeWidth="26" strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 0.2 }}
            transition={{ delay: DRAW_DELAY, duration: DRAW_TIME, ease: "easeInOut" }} />
          {/* ribbon: wide soft edge + crisp core for a bit of depth */}
          <motion.path d={LOOP} fill="none" stroke="url(#mtGrad)" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" opacity="0.9"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
            transition={{ delay: DRAW_DELAY, duration: DRAW_TIME, ease: "easeInOut" }} />
          {!lite && (
            <motion.path d={LOOP} fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.55"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
              transition={{ delay: DRAW_DELAY, duration: DRAW_TIME, ease: "easeInOut" }} />
          )}

          {/* comet head */}
          <circle r="6" fill="#fff" opacity="0">
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.03;0.96;1" dur={`${DRAW_TIME}s`} begin={`${DRAW_DELAY}s`} fill="freeze" />
            <animateMotion dur={`${DRAW_TIME}s`} begin={`${DRAW_DELAY}s`} fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.45 0 0.55 1" path={LOOP} />
          </circle>

          {/* orbiting connection dots (start once the loop is complete) */}
          {Array.from({ length: dots }, (_, i) => i).map((i) => (
            <circle key={i} r={2.4 + (i % 2)} fill="#fff" opacity="0">
              <animate attributeName="opacity" values="0;0.9;0.9" keyTimes="0;0.1;1" dur="0.4s" begin={`${DRAW_DELAY + DRAW_TIME + 0.1 + i * 0.16}s`} fill="freeze" />
              <animateMotion dur="2.2s" repeatCount="2" begin={`${DRAW_DELAY + DRAW_TIME + 0.1 + i * 0.16}s`} path={LOOP} />
            </circle>
          ))}
        </svg>
      </motion.div>

      <div className="absolute text-center px-6" style={{ bottom: "24%" }}>
        <motion.h1
          className="font-display font-semibold text-white tracking-wide"
          style={{ fontSize: "clamp(1.4rem, 5vw, 2.2rem)" }}
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: DRAW_DELAY + DRAW_TIME - 0.2, duration: 0.7, ease: EASE }}
        >
          {profile.fullName}
        </motion.h1>
        <AnimatePresence mode="wait">
          <motion.p
            key={connected ? "c" : "w"}
            className="mt-2 text-sm flex items-center justify-center gap-2"
            style={{ color: connected ? "#4ade80" : "rgba(255,255,255,0.6)" }}
            initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
          >
            {connected && <span className="w-2 h-2 rounded-full bg-[#4ade80]" />}
            {connected ? "Connected" : "Connecting…"}
          </motion.p>
        </AnimatePresence>
      </div>
    </IntroShell>
  );
}
