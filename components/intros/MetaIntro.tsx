"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { IntroShell, useIntroAudio, useAt } from "./IntroShell";

const EASE = [0.16, 1, 0.3, 1] as const;
// symmetrical infinity loop (viewBox 0 0 200 120)
const LOOP = "M100 60 C60 10 10 10 10 60 C10 110 60 110 100 60 C140 10 190 10 190 60 C190 110 140 110 100 60 Z";
const DRAW_DELAY = 0.4;
const DRAW_TIME = 1.6;

/**
 * The loop draws itself with a comet head, locks in with a pulse, then orbiting
 * "connections" keep travelling along it while the status flips to Connected.
 */
export function MetaIntro({ onComplete }: { onComplete: () => void }) {
  const { data: { profile } } = usePortfolioData();
  const [connected, setConnected] = useState(false);

  const LOOP_DONE = DRAW_DELAY + DRAW_TIME; // 2.0s: the loop closes
  // sweep tracks the comet head for the whole draw; pad + ping land when the loop closes
  useIntroAudio([[DRAW_DELAY, "metaDraw"], [LOOP_DONE - 1.05, "metaConnect"]], 4.6);
  useAt(LOOP_DONE + 0.15, () => setConnected(true));

  return (
    <IntroShell bg="radial-gradient(ellipse at 50% 40%, #0d1440 0%, #06060f 70%)" duration={4600} onComplete={onComplete} fallbackName={profile.fullName}>
      <motion.div
        style={{ width: "min(80vw, 440px)" }}
        animate={{ scale: [1, 1, 1.06, 1] }}
        transition={{ delay: DRAW_DELAY, duration: DRAW_TIME + 0.5, times: [0, 0.8, 0.9, 1] }}
      >
        <svg viewBox="-10 -10 220 140" className="w-full h-auto overflow-visible">
          <defs>
            <linearGradient id="mtGrad" gradientUnits="userSpaceOnUse" x1="10" y1="0" x2="190" y2="0">
              <stop offset="0" stopColor="#0A7CFF" /><stop offset="0.55" stopColor="#1877F2" /><stop offset="1" stopColor="#7C3AED" />
            </linearGradient>
            <filter id="mtBlur" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="8" /></filter>
          </defs>

          {/* soft glow */}
          <motion.path d={LOOP} fill="none" stroke="url(#mtGrad)" strokeWidth="22" strokeLinecap="round" filter="url(#mtBlur)"
            initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 0.55 }}
            transition={{ delay: DRAW_DELAY, duration: DRAW_TIME, ease: "easeInOut" }} />
          {/* ribbon: wide soft edge + crisp core for a bit of depth */}
          <motion.path d={LOOP} fill="none" stroke="url(#mtGrad)" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" opacity="0.9"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
            transition={{ delay: DRAW_DELAY, duration: DRAW_TIME, ease: "easeInOut" }} />
          <motion.path d={LOOP} fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.55"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
            transition={{ delay: DRAW_DELAY, duration: DRAW_TIME, ease: "easeInOut" }} />

          {/* comet head */}
          <circle r="6" fill="#fff" opacity="0">
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.03;0.96;1" dur={`${DRAW_TIME}s`} begin={`${DRAW_DELAY}s`} fill="freeze" />
            <animateMotion dur={`${DRAW_TIME}s`} begin={`${DRAW_DELAY}s`} fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.45 0 0.55 1" path={LOOP} />
          </circle>

          {/* orbiting connection dots (start once the loop is complete) */}
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} r={2.4 + (i % 2)} fill="#fff" opacity="0">
              <animate attributeName="opacity" values="0;0.9;0.9" keyTimes="0;0.1;1" dur="0.4s" begin={`${DRAW_DELAY + DRAW_TIME + 0.1 + i * 0.12}s`} fill="freeze" />
              <animateMotion dur="2.4s" repeatCount="indefinite" begin={`${DRAW_DELAY + DRAW_TIME + 0.1 + i * 0.12}s`} path={LOOP} />
            </circle>
          ))}
        </svg>
      </motion.div>

      <div className="absolute text-center px-6" style={{ bottom: "24%" }}>
        <motion.h1
          className="font-display font-semibold text-white tracking-wide"
          style={{ fontSize: "clamp(1.4rem, 5vw, 2.2rem)" }}
          initial={{ opacity: 0, y: 12, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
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
