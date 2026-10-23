"use client";

import { useEffect, useId, useMemo, useRef } from "react";
import { motion } from "framer-motion";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { HELLO, NAMASTE, ScriptWord } from "@/lib/appleScripts";
import { AppleLogo } from "@/components/shared/BrandMarks";
import { IntroShell, useIntroAudio } from "./IntroShell";

const EASE = [0.16, 1, 0.3, 1] as const;

/* ── one clock (seconds) ──────────────────────────────────────────────────
   0.25  startup chord
   0.60  "hello" is WRITTEN, stroke by stroke (2.6s) → holds → lifts away 3.8
   4.20  "नमस्ते" is WRITTEN, letters first, then the top bar (2.1s) → lifts away 6.9
   7.40  mark + name resolve, monochrome
  10.20  hand over to the site */
const HELLO_AT = 0.6, HELLO_LEN = 2.6, HELLO_OUT = 3.8;
const NAMASTE_AT = 4.2, NAMASTE_LEN = 2.1, NAMASTE_OUT = 6.9;
const NAME_AT = 7.4;
const TOTAL = 10.2;
const FADE = 0.45;

/* the ink: the original Apple-style spectrum */
const INK = [
  ["0", "#ff9f0a"],
  ["0.3", "#ff375f"],
  ["0.6", "#bf5af2"],
  ["1", "#0a84ff"],
] as const;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** A hand barely accelerates and decelerates — mostly steady, with soft ends. */
const penEase = (t: number) => 0.55 * t + 0.45 * (0.5 - 0.5 * Math.cos(Math.PI * t));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

interface Seg { d: string; pts: number[]; cum: number[]; total: number; offset: number }

/**
 * Writes a word the way a hand would. The visible letters are the real glyph outlines,
 * but they are only uncovered along the pen's own centre-line (`word.pen`), in writing
 * order — up the ascender and back, round the loops, along the baseline, off the exit
 * stroke. A glowing pen tip rides the exact point being written. For Devanagari the
 * letters are written first and the shirorekha (top bar) is pulled across last.
 * Everything is driven by one rAF clock and written straight to the DOM (no re-renders).
 */
function ScriptWriter({
  word, start, len, out, weight = 3,
}: { word: ScriptWord; start: number; len: number; out: number; weight?: number }) {
  const uid = useId().replace(/:/g, "");
  const [vx, vy, vw, vh] = word.viewBox;
  const { strokes, width, bar } = word.pen;

  const geo = useMemo(() => {
    const lens = strokes.map((flat) => {
      const cum = [0];
      for (let i = 2; i < flat.length; i += 2) cum.push(cum[cum.length - 1] + Math.hypot(flat[i] - flat[i - 2], flat[i + 1] - flat[i - 1]));
      return cum;
    });
    const totals = lens.map((c) => c[c.length - 1]);
    const segs: Seg[] = strokes.map((flat, k) => {
      let d = `M${flat[0]} ${flat[1]}`;
      for (let i = 2; i < flat.length; i += 2) d += `L${flat[i]} ${flat[i + 1]}`;
      return { d, pts: flat, cum: lens[k], total: totals[k], offset: totals.slice(0, k).reduce((a, v) => a + v, 0) };
    });
    return { segs, L: totals.reduce((a, v) => a + v, 0) };
  }, [strokes]);

  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const barRef = useRef<SVGRectElement>(null);
  const tipRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const t0 = performance.now();
    const lettersFrac = bar ? 0.82 : 1; // letters, then (Devanagari) the top bar
    let raf = 0;

    const pointAt = (dist: number): [number, number] => {
      const segs = geo.segs;
      let s = segs[segs.length - 1];
      for (const c of segs) { if (dist <= c.offset + c.total) { s = c; break; } }
      const local = clamp(dist - s.offset, 0, s.total);
      let i = 1;
      while (i < s.cum.length - 1 && s.cum[i] < local) i++;
      const a = s.cum[i - 1], b = s.cum[i], k = b > a ? (local - a) / (b - a) : 0;
      return [s.pts[(i - 1) * 2] + (s.pts[i * 2] - s.pts[(i - 1) * 2]) * k, s.pts[(i - 1) * 2 + 1] + (s.pts[i * 2 + 1] - s.pts[(i - 1) * 2 + 1]) * k];
    };

    const frame = () => {
      const t = (performance.now() - t0) / 1000 - start;
      const u = clamp(t / len);

      // 1) letters: progress along the concatenated pen path
      const ul = clamp(u / lettersFrac);
      const dist = penEase(ul) * geo.L;
      geo.segs.forEach((s, i) => {
        const el = pathRefs.current[i];
        if (!el) return;
        const p = clamp((dist - s.offset) / s.total);
        el.style.strokeDashoffset = String(1 - p);
        el.style.opacity = p > 0 ? "1" : "0";
      });

      // 2) Devanagari top bar
      let tip: [number, number] | null = null;
      if (bar) {
        const ub = clamp((u - lettersFrac) / (1 - lettersFrac));
        const w = (bar.x2 - bar.x1 + 12) * easeOut(ub);
        barRef.current?.setAttribute("width", String(w));
        if (ub > 0 && ub < 1) tip = [bar.x1 - 6 + w, bar.y];
      }
      if (!tip && u > 0 && ul < 1) tip = pointAt(dist);

      // 3) pen tip
      const g = tipRef.current;
      if (g) {
        if (tip) {
          g.setAttribute("transform", `translate(${tip[0]} ${tip[1]})`);
          g.style.opacity = String(clamp(u / 0.03) * clamp((1 - u) / 0.04 + 0.2));
        } else g.style.opacity = "0";
      }

      if (t < len + 0.1) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [geo, bar, start, len]);

  const total = out + FADE - start;

  return (
    <motion.div
      className="absolute"
      style={{ width: "min(88vw, 720px)", willChange: "transform, opacity" }}
      initial={{ opacity: 0, y: 0, scale: 1 }}
      animate={{ opacity: [0, 1, 1, 0], y: [0, 0, 0, -16], scale: [1, 1, 1, 1.03] }}
      transition={{ delay: start - 0.05, duration: total + 0.05, times: [0, 0.01, (out - start) / total, 1], ease: "easeInOut" }}
    >
      <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} className="w-full h-auto overflow-visible" role="img" aria-label="greeting">
        <defs>
          <linearGradient id={`${uid}ink`} gradientUnits="userSpaceOnUse" x1={vx} y1="0" x2={vx + vw} y2="0">
            {INK.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}
          </linearGradient>
          <radialGradient id={`${uid}tip`}>
            <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
            <stop offset="0.25" stopColor="#ff8aa8" stopOpacity="0.55" />
            <stop offset="1" stopColor="#bf5af2" stopOpacity="0" />
          </radialGradient>
          <mask id={`${uid}m`} maskUnits="userSpaceOnUse" x={vx - 40} y={vy - 40} width={vw + 80} height={vh + 80}>
            <g stroke="#fff" fill="none" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
              {geo.segs.map((s, i) => (
                <path
                  key={i}
                  ref={(el) => { pathRefs.current[i] = el; }}
                  d={s.d}
                  pathLength={1}
                  strokeDasharray="1 2"
                  style={{ strokeDashoffset: 1, opacity: 0 }}
                />
              ))}
            </g>
            {bar && <rect ref={barRef} x={bar.x1 - 6} y={bar.y - bar.h / 2 - 2} width={0} height={bar.h + 4} fill="#fff" />}
          </mask>
        </defs>

        <g mask={`url(#${uid}m)`}>
          {/* soft halo (plain stroke — no filter, so it stays fluid) */}
          <path d={word.d} fill="none" stroke={`url(#${uid}ink)`} strokeOpacity={0.22} strokeWidth={weight * 5} strokeLinejoin="round" />
          {/* the ink itself */}
          <path d={word.d} fill={`url(#${uid}ink)`} stroke={`url(#${uid}ink)`} strokeWidth={weight} strokeLinejoin="round" strokeLinecap="round" />
        </g>

        {/* glowing pen tip, riding the exact point being written */}
        <g ref={tipRef} style={{ opacity: 0 }}>
          <circle r={24} fill={`url(#${uid}tip)`} />
          <circle r={4.4} fill="#fff" />
        </g>
      </svg>
    </motion.div>
  );
}

export function AppleIntro({ onComplete }: { onComplete: () => void }) {
  const { data: { profile } } = usePortfolioData();

  useIntroAudio(
    [
      [0.25, "appleChime"],
      [HELLO_OUT - 0.05, "swoosh"],
      [NAMASTE_OUT - 0.05, "swoosh"],
      [NAME_AT, "chime"],
    ],
    TOTAL
  );

  return (
    <IntroShell bg="#000" duration={TOTAL * 1000} onComplete={onComplete} fallbackName={profile.fullName}>
      {/* colour bloom behind the greetings, gone by the time the name arrives */}
      <motion.div
        className="absolute rounded-full pointer-events-none"
        style={{ width: "86vmin", height: "86vmin", background: "radial-gradient(circle, rgba(94,92,230,0.26), rgba(255,55,95,0.12) 45%, transparent 70%)", willChange: "transform, opacity" }}
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: [0, 1, 1, 0], scale: [0.6, 1, 1.12, 1.2] }}
        transition={{ duration: NAMASTE_OUT + 0.8, times: [0, 0.14, 0.86, 1], ease: "easeOut" }}
      />
      {/* quiet monochrome bloom that stays for the name */}
      <motion.div
        className="absolute rounded-full pointer-events-none"
        style={{ width: "80vmin", height: "80vmin", background: "radial-gradient(circle, rgba(255,255,255,0.10), rgba(255,255,255,0.03) 45%, transparent 70%)", willChange: "transform, opacity" }}
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1.1 }}
        transition={{ delay: NAMASTE_OUT - 0.2, duration: 2.4, ease: "easeOut" }}
      />

      <ScriptWriter word={HELLO} start={HELLO_AT} len={HELLO_LEN} out={HELLO_OUT} weight={3.2} />
      <ScriptWriter word={NAMASTE} start={NAMASTE_AT} len={NAMASTE_LEN} out={NAMASTE_OUT} weight={2.6} />

      {/* name: flat white, lightly stepped to grey — monochrome */}
      <div className="absolute text-center px-6 flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.7, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: NAME_AT, duration: 0.9, ease: EASE }}
          style={{ willChange: "transform, opacity" }}
        >
          <AppleLogo size={44} color="#f5f5f7" />
        </motion.div>
        <motion.h1
          className="select-none font-semibold mt-5"
          style={{
            fontSize: "clamp(2.2rem, 8vw, 4.4rem)", letterSpacing: "-0.025em", lineHeight: 1.05,
            background: "linear-gradient(180deg,#ffffff 30%,#8e8e93 130%)",
            WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
            willChange: "transform, opacity",
          }}
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: NAME_AT + 0.25, duration: 1.0, ease: EASE }}
        >
          {profile.fullName}
        </motion.h1>
        <motion.p
          className="mt-3 text-[#86868b] text-sm sm:text-base"
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: NAME_AT + 0.9, duration: 0.8, ease: EASE }}
        >
          {profile.role}
        </motion.p>
      </div>
    </IntroShell>
  );
}
