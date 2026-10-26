"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { IntroShell, useIntroAudio } from "./IntroShell";
import { AdobeMark, APPS } from "@/components/shared/AdobeBits";

const EASE = [0.16, 1, 0.3, 1] as const;
const MERGE_AT = 2.3;     // seconds: the tiles start travelling together
const TRAVEL = 0.95;      // seconds the tiles take to line up into the name
const DURATION = 5600;
/** App-splash status lines [text, from, to] in seconds; they run while the tiles pop in, before the merge. */
const STATUS: [string, number, number][] = [["Initializing…", 0.1, 0.95], ["Loading skills…", 0.95, 1.65], ["Reading projects…", 1.65, MERGE_AT]];

/** "Priyanshu" -> ["Pr","iy","an","sh","u"]. Longer names use 3-letter chunks so there are never more than ~6 tiles. */
function chunkName(name: string) {
  const n = name.replace(/\s+/g, "") || "Adobe";
  const size = n.length > 12 ? 3 : 2;
  const out: string[] = [];
  for (let i = 0; i < n.length; i += size) out.push(n.slice(i, i + size));
  return out;
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Creative-Cloud-style app tiles pop in one by one, but each tile carries a piece of the first name
 * (Pr · Iy · An · Sh · U). They then slide together, the tile boxes fade away and the letters settle
 * into the name; the red A mark and the full name / role appear around it.
 * Everything animates transform/opacity only. Letter positions are measured from the real font so
 * the finished word is exactly where the tiles end up.
 */
export function AdobeIntro({ onComplete }: { onComplete: () => void }) {
  const { data: { profile } } = usePortfolioData();
  const chunks = useMemo(() => chunkName(profile.firstName), [profile.firstName]);
  const rest = profile.fullName.toLowerCase().startsWith(profile.firstName.toLowerCase()) ? profile.fullName.slice(profile.firstName.length).trim() : "";

  useIntroAudio(
    [...chunks.map((_, i) => [0.25 + i * 0.16, "pop"] as [number, "pop"]), [MERGE_AT, "whoosh"], [MERGE_AT + TRAVEL, "success"]],
    DURATION / 1000,
  );

  const px = typeof window === "undefined" ? 32 : Math.max(26, Math.min(46, window.innerWidth * 0.07));
  const tile = px * 1.95;
  const gap = px * 0.42;
  const rulers = useRef<(HTMLSpanElement | null)[]>([]);
  const [widths, setWidths] = useState<number[] | null>(null);
  useEffect(() => {
    const measure = () => setWidths(rulers.current.map((r) => r?.getBoundingClientRect().width ?? px));
    measure();
    const f = (document as Document & { fonts?: { ready: Promise<unknown> } }).fonts;
    f?.ready.then(measure).catch(() => undefined);
  }, [px, chunks]);

  const n = chunks.length;
  const start = chunks.map((_, i) => (i - (n - 1) / 2) * (tile + gap));
  const total = (widths ?? []).reduce((a, b) => a + b, 0);
  const ws = widths ?? chunks.map(() => px);
  const end = ws.map((w, i) => -total / 2 + ws.slice(0, i).reduce((a, b) => a + b, 0) + w / 2);

  return (
    <IntroShell bg="radial-gradient(ellipse at 50% 42%, #2a0a08 0%, #151515 62%)" duration={DURATION} onComplete={onComplete} fallbackName={profile.fullName}>
      <div className="relative w-full h-full font-display" style={{ fontSize: px }}>
        {/* invisible rulers: the real width of each chunk as it will sit inside the finished name */}
        <div aria-hidden className="absolute left-0 top-0 whitespace-pre font-extrabold" style={{ visibility: "hidden", letterSpacing: "-0.02em" }}>
          {chunks.map((c, i) => <span key={i} ref={(el) => { rulers.current[i] = el; }} style={{ display: "inline-block" }}>{c}</span>)}
        </div>

        {/* app-splash status line and progress bar (fades out as the tiles merge) */}
        <motion.div aria-hidden className="absolute left-1/2" style={{ bottom: "13%", width: "min(70vw, 340px)", translateX: "-50%" }}
          initial={{ opacity: 1 }} animate={{ opacity: [1, 1, 0] }} transition={{ duration: MERGE_AT + 0.25, times: [0, 0.88, 1], ease: "linear" }}>
          <div className="relative mb-2 text-center" style={{ height: 16, fontSize: 11, letterSpacing: "0.08em", color: "rgba(255,255,255,.55)" }}>
            {STATUS.map(([label, from, to]) => (
              <motion.span key={label} className="absolute inset-x-0" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }}
                transition={{ delay: from, duration: to - from, times: [0, 0.2, 0.8, 1], ease: "linear" }}>{label}</motion.span>
            ))}
          </div>
          <div className="overflow-hidden" style={{ height: 3, borderRadius: 3, background: "rgba(255,255,255,.14)" }}>
            <motion.div className="h-full origin-left" style={{ background: "#fa0f00" }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: MERGE_AT, ease: [0.4, 0, 0.2, 1] }} />
          </div>
        </motion.div>

        {widths && (
          <div className="absolute left-1/2" style={{ top: "44%", width: 0, height: 0 }}>
            {chunks.map((c, i) => {
              const a = APPS[i % APPS.length];
              return (
                <motion.div key={i} className="absolute" style={{ left: 0, top: 0, width: 0, height: 0, willChange: "transform" }}
                  initial={{ x: start[i] }} animate={{ x: end[i] }}
                  transition={{ delay: MERGE_AT + i * 0.04, duration: TRAVEL, ease: [0.65, 0, 0.35, 1] }}>
                  {/* the app tile box */}
                  <motion.span className="absolute grid place-items-center"
                    style={{ width: tile, height: tile, left: -tile / 2, top: -tile / 2, borderRadius: tile * 0.2, background: a.bg, border: `2px solid ${a.color}` }}
                    initial={{ opacity: 0, scale: 0.4, y: 14 }}
                    animate={{ opacity: [0, 1, 1, 0], scale: [0.4, 1, 1, 1.15], y: [14, 0, 0, 0] }}
                    transition={{ delay: 0.25 + i * 0.16, duration: MERGE_AT + TRAVEL * 0.7 - (0.25 + i * 0.16), times: [0, 0.14, 0.82, 1], ease: "easeOut" }} />
                  {/* app-style code ("Pr", "Iy"…) while it is still a tile */}
                  <motion.span className="absolute font-extrabold whitespace-pre" aria-hidden
                    style={{ left: 0, top: 0, translateX: "-50%", translateY: "-50%", color: a.color, letterSpacing: "-0.02em" }}
                    initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: [0, 1, 1, 0], scale: [0.4, 1, 1, 1] }}
                    transition={{ delay: 0.25 + i * 0.16, duration: MERGE_AT + TRAVEL * 0.55 - (0.25 + i * 0.16), times: [0, 0.14, 0.9, 1], ease: "easeOut" }}>
                    {cap(c)}
                  </motion.span>
                  {/* the same letters as they sit in the finished name */}
                  <motion.span className="absolute font-extrabold whitespace-pre"
                    style={{ left: 0, top: 0, translateX: "-50%", translateY: "-50%", letterSpacing: "-0.02em" }}
                    initial={{ opacity: 0, color: a.color }} animate={{ opacity: 1, color: "#ffffff" }}
                    transition={{ opacity: { delay: MERGE_AT + TRAVEL * 0.45, duration: 0.3 }, color: { delay: MERGE_AT + TRAVEL + 0.35, duration: 0.8 } }}>
                    {c}
                  </motion.span>
                </motion.div>
              );
            })}

            <motion.div className="absolute overflow-hidden" style={{ left: -px * 0.8, top: -px * 3.1, borderRadius: px * 0.32 }}
              initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: MERGE_AT + TRAVEL + 0.15, type: "spring", stiffness: 220, damping: 16 }}>
              <AdobeMark size={px * 1.6} />
              <motion.span aria-hidden className="absolute inset-0 rounded-[10px]"
                style={{ background: "linear-gradient(110deg, transparent 35%, rgba(255,255,255,.35) 50%, transparent 65%)" }}
                initial={{ x: "-120%" }} animate={{ x: "120%" }} transition={{ delay: MERGE_AT + TRAVEL + 0.6, duration: 0.8, ease: "easeInOut" }} />
            </motion.div>

            <div className="absolute text-center" style={{ left: "50%", top: px * 1.5, width: "90vw", transform: "translateX(-50%)" }}>
              {rest && (
                <motion.p className="font-display font-semibold text-white/85" style={{ fontSize: px * 0.62 }}
                  initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: MERGE_AT + TRAVEL + 0.45, duration: 0.7, ease: EASE }}>{rest}</motion.p>
              )}
              <motion.p className="mt-2 tracking-[0.28em] uppercase text-white/55" style={{ fontSize: "clamp(.62rem,2.4vw,.8rem)" }}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: MERGE_AT + TRAVEL + 0.85, duration: 0.6 }}>
                Creative Cloud · {profile.role}
              </motion.p>
            </div>
          </div>
        )}
      </div>
    </IntroShell>
  );
}
