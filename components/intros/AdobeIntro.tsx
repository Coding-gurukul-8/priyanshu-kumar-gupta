"use client";

import { motion } from "framer-motion";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { IntroShell, useIntroAudio } from "./IntroShell";
import { AdobeMark, AppIcon, APPS } from "@/components/shared/AdobeBits";

const EASE = [0.16, 1, 0.3, 1] as const;
const GAP = 66;            // px between app tiles
const MERGE_AT = 1.9;      // seconds: tiles fold into the red mark

/**
 * Six Creative-Cloud-style app tiles pop in one by one, then fold into the red
 * Adobe "A" tile; the name and "Creative Cloud" fade up beneath it.
 * Everything animates transform/opacity only.
 */
export function AdobeIntro({ onComplete }: { onComplete: () => void }) {
  const { data: { profile } } = usePortfolioData();
  useIntroAudio(
    [...APPS.map((_, i) => [0.25 + i * 0.16, "pop"] as [number, "pop"]), [MERGE_AT, "whoosh"], [MERGE_AT + 0.35, "success"]],
    4.6,
  );

  return (
    <IntroShell bg="radial-gradient(ellipse at 50% 42%, #2a0a08 0%, #151515 62%)" duration={4600} onComplete={onComplete} fallbackName={profile.fullName}>
      <div className="relative w-full h-full">
        <div className="absolute left-1/2 top-[40%]" style={{ width: 0, height: 0 }}>
          {APPS.map((a, i) => {
            const x = (i - (APPS.length - 1) / 2) * GAP;
            return (
              <motion.div
                key={a.code}
                className="absolute"
                style={{ left: -26, top: -26 }}
                initial={{ opacity: 0, scale: 0.4, x, y: 14 }}
                animate={{ opacity: [0, 1, 1, 0], scale: [0.4, 1, 1, 0.3], x: [x, x, x, 0], y: [14, 0, 0, 0] }}
                transition={{ delay: 0.25 + i * 0.16, duration: MERGE_AT - 0.25 - i * 0.16 + 0.45, times: [0, 0.18, 0.78, 1], ease: "easeOut" }}
              >
                <AppIcon code={a.code} i={i} size={52} />
              </motion.div>
            );
          })}

          <motion.div
            className="absolute"
            style={{ left: -48, top: -48 }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: MERGE_AT + 0.25, type: "spring", stiffness: 220, damping: 16 }}
          >
            <AdobeMark size={96} />
            <motion.span
              aria-hidden
              className="absolute inset-0 rounded-[20px]"
              style={{ background: "linear-gradient(110deg, transparent 35%, rgba(255,255,255,.35) 50%, transparent 65%)" }}
              initial={{ x: "-120%" }} animate={{ x: "120%" }}
              transition={{ delay: MERGE_AT + 0.7, duration: 0.8, ease: "easeInOut" }}
            />
          </motion.div>
        </div>

        <div className="absolute inset-x-0 text-center px-6" style={{ top: "56%" }}>
          <motion.h1
            className="font-display font-bold text-white tracking-tight"
            style={{ fontSize: "clamp(1.5rem, 5vw, 2.4rem)" }}
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: MERGE_AT + 0.7, duration: 0.7, ease: EASE }}
          >
            {profile.fullName}
          </motion.h1>
          <motion.p
            className="mt-2 text-sm tracking-[0.3em] uppercase text-white/60"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            transition={{ delay: MERGE_AT + 1.1, duration: 0.6 }}
          >
            Creative Cloud · {profile.role}
          </motion.p>
        </div>
      </div>
    </IntroShell>
  );
}
