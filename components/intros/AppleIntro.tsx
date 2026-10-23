"use client";

import { useEffect, useId, useMemo, useRef } from "react";
import { motion } from "framer-motion";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { HELLO_TUBE, NAMASTE, ScriptWord } from "@/lib/appleScripts";
import { AppleLogo } from "@/components/shared/BrandMarks";
import { IntroShell, useIntroAudio } from "./IntroShell";

const EASE = [0.16, 1, 0.3, 1] as const;

/* ── one clock (seconds) ──────────────────────────────────────────────────
   0.25  startup chord
   0.60  "hello" is WRITTEN in Apple's own lettering as a solid glass tube (2.8s) → glint → lifts away 4.0
   4.30  "नमस्ते" is WRITTEN stroke by stroke with pen lifts, then the top bar (2.4s) → lifts away 7.2
   7.70  mark + name resolve, monochrome
  10.50  hand over to the site */
const HELLO_AT = 0.6, HELLO_LEN = 2.8, HELLO_OUT = 4.0;
const NAMASTE_AT = 4.3, NAMASTE_LEN = 2.4, NAMASTE_OUT = 7.2;
const NAME_AT = 7.7;
const TOTAL = 10.5;
const FADE = 0.45;

/* the ink: the original Apple-style spectrum */
const INK = [
  ["0", "#ff9f0a"],
  ["0.3", "#ff375f"],
  ["0.6", "#bf5af2"],
  ["1", "#0a84ff"],
] as const;

/* "hello" ink — exactly Namaste's: orange → pink → purple → blue, one gradient across the whole word
   (x fraction across the lettering, 0 = lead-in flick, 1 = exit flourish) */
const HELLO_INK: [number, string][] = [[0, "#ff9f0a"], [0.3, "#ff375f"], [0.6, "#bf5af2"], [1, "#0a84ff"]];
/** x-extent (viewBox units) of the pen centre-lines in HELLO_TUBE — the gradient is pinned to it. */
const HELLO_X1 = -109, HELLO_X2 = 2395;

const hexRgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const toHex = (v: number[]) => "#" + v.map((n) => Math.round(n).toString(16).padStart(2, "0")).join("");
/** Mix a colour toward `to` by `k` (0..1) — used for the deeper core shade and the light highlight. */
const mixHex = (c: string, to: number[], k: number) => toHex(hexRgb(c).map((v, i) => v * (1 - k) + to[i] * k));
/** The ink colour at an x position along the word (for the pen tip's local light). */
function inkAt(x: number) {
  const f = clamp((x - HELLO_X1) / (HELLO_X2 - HELLO_X1));
  for (let i = 1; i < HELLO_INK.length; i++) {
    if (f <= HELLO_INK[i][0]) {
      const [a, ca] = HELLO_INK[i - 1], [b, cb] = HELLO_INK[i];
      const k = (f - a) / (b - a || 1);
      const A = hexRgb(ca), B = hexRgb(cb);
      return toHex(A.map((v, j) => v + (B[j] - v) * k));
    }
  }
  return HELLO_INK[HELLO_INK.length - 1][1];
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** A hand barely accelerates and decelerates — mostly steady, with soft ends. */
const penEase = (t: number) => 0.55 * t + 0.45 * (0.5 - 0.5 * Math.cos(Math.PI * t));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** Shared entrance/exit for a greeting: fades in as the pen lands, lifts away at `out`. */
function GreetingFrame({ start, out, children, width = "min(88vw, 720px)" }: { start: number; out: number; children: React.ReactNode; width?: string }) {
  const total = out + FADE - start;
  return (
    <motion.div
      className="absolute"
      style={{ width, willChange: "transform, opacity" }}
      initial={{ opacity: 0, y: 0, scale: 1 }}
      animate={{ opacity: [0, 1, 1, 0], y: [0, 0, 0, -16], scale: [1, 1, 1, 1.03] }}
      transition={{ delay: start - 0.05, duration: total + 0.05, times: [0, 0.01, (out - start) / total, 1], ease: "easeInOut" }}
    >
      {children}
    </motion.div>
  );
}

/**
 * "hello" — written as ONE continuous stroke, the same way Namaste is: the finished, fully-coloured word is
 * only ever uncovered along the pen's own path, so you see ink exactly where the pen has been.
 *
 * Why this is smooth (and the old version wasn't):
 *   • one path, one dash offset — no per-stroke slots, restarts, pen-lifts or tip jumps between pieces
 *   • the tangent is continuous along the whole path, so the tip never kinks
 *   • NO SVG filters in the animated layers — blurred layers were re-rasterised on every frame; the glow
 *     is now a few plain, translucent, wider strokes (like Namaste's halo), which the GPU reveals for free
 *   • time-based rAF clock written straight to the DOM (no React state), the pen speed is a function of
 *     arc length (getPointAtLength), and the only easing is at the start/end of the whole word
 *   • colours are Namaste's ink (orange → pink → purple → blue), one gradient across the whole word
 */
const SHEEN_AT = 0.12, SHEEN_LEN = 0.85; // fraction of len after writing ends / seconds the glint travels

function PenWriter({ d, viewBox, strokeWidth, start, len, out }: {
  d: string; viewBox: [number, number, number, number]; strokeWidth: number; start: number; len: number; out: number;
}) {
  const uid = useId().replace(/:/g, "");
  const [vx, vy, vw, vh] = viewBox;
  const W = strokeWidth;
  const measureRef = useRef<SVGPathElement>(null);
  const inkRefs = useRef<(SVGPathElement | null)[]>([]);
  const sheenGroupRef = useRef<SVGGElement>(null);
  const sheenGradRef = useRef<SVGLinearGradientElement>(null);
  const tipRef = useRef<SVGGElement>(null);
  const tipGlowRef = useRef<SVGStopElement>(null);

  useEffect(() => {
    const m = measureRef.current;
    if (!m) return;
    const L = m.getTotalLength();
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now();
    const sheenSpan = HELLO_X2 - HELLO_X1;
    let raf = 0;
    const setReveal = (f: number) => {
      const off = String(1 - f);
      const vis = f > 0 ? "1" : "0";
      for (const el of inkRefs.current) if (el) { el.style.strokeDashoffset = off; el.style.opacity = vis; }
    };
    if (reduce) { setReveal(1); if (tipRef.current) tipRef.current.style.opacity = "0"; return; }
    const frame = () => {
      const t = (performance.now() - t0) / 1000 - start;
      const u = clamp(t / len);
      const f = penEase(u);               // fraction of the path written
      setReveal(f);

      // pen tip rides the exact end of the ink
      const g = tipRef.current;
      if (g) {
        if (u > 0 && u < 1) {
          const pt = m.getPointAtLength(f * L);
          g.setAttribute("transform", `translate(${pt.x} ${pt.y})`);
          g.style.opacity = String(clamp(u / 0.03) * clamp((1 - u) / 0.04 + 0.2));
          tipGlowRef.current?.setAttribute("stop-color", inkAt(pt.x));
        } else g.style.opacity = "0";
      }

      // once written: one glint travels left → right across the finished word
      const ts = (t - len * (1 + SHEEN_AT)) / SHEEN_LEN;
      const sg = sheenGroupRef.current, sgr = sheenGradRef.current;
      if (sg && sgr) {
        if (ts > 0 && ts < 1) {
          const cx = HELLO_X1 - 220 + (sheenSpan + 440) * (0.5 - 0.5 * Math.cos(Math.PI * ts));
          sgr.setAttribute("gradientTransform", `translate(${cx - (HELLO_X1 + sheenSpan / 2)} 0)`);
          sg.style.opacity = String(Math.sin(Math.PI * ts));
        } else sg.style.opacity = "0";
      }
      if (t < len * (1 + SHEEN_AT) + SHEEN_LEN + 0.1) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [d, start, len]);

  const dash = { pathLength: 1, strokeDasharray: "1 2", strokeLinecap: "round", strokeLinejoin: "round" } as const;
  const hidden = { strokeDashoffset: 1, opacity: 0 };
  let n = 0;
  /** one revealed layer: a plain stroke of the same path, same dash offset */
  const layer = (stroke: string, width: number, opacity = 1, dx = 0, dy = 0) => {
    const i = n++;
    return (
      <path key={i} ref={(el) => { inkRefs.current[i] = el; }} d={d} fill="none" stroke={stroke} strokeWidth={width}
        strokeOpacity={opacity} transform={dx || dy ? `translate(${dx} ${dy})` : undefined} {...dash} style={hidden} />
    );
  };
  const gradX = { gradientUnits: "userSpaceOnUse" as const, x1: HELLO_X1, y1: 0, x2: HELLO_X2, y2: 0 };

  return (
    <GreetingFrame start={start} out={out} width="min(90vw, 840px)">
      <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} className="w-full h-auto overflow-visible" role="img" aria-label="hello">
        <defs>
          <linearGradient id={`${uid}ink`} {...gradX}>
            {HELLO_INK.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}
          </linearGradient>
          <linearGradient id={`${uid}deep`} {...gradX}>
            {HELLO_INK.map(([o, c]) => <stop key={o} offset={o} stopColor={mixHex(c, [20, 0, 40], 0.45)} />)}
          </linearGradient>
          <linearGradient id={`${uid}lite`} {...gradX}>
            {HELLO_INK.map(([o, c]) => <stop key={o} offset={o} stopColor={mixHex(c, [255, 255, 255], 0.55)} />)}
          </linearGradient>
          <linearGradient ref={sheenGradRef} id={`${uid}sheen`} {...gradX}>
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.46" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.9" />
            <stop offset="0.54" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <radialGradient id={`${uid}tip`}>
            <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
            <stop offset="0.25" ref={tipGlowRef} stopColor="#ff8aa8" stopOpacity="0.55" />
            <stop offset="1" stopColor="#bf5af2" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* invisible copy used only to measure length / locate the pen tip */}
        <path ref={measureRef} d={d} fill="none" stroke="none" />

        {/* soft colour bloom: stacked translucent strokes — no filters, so it stays fluid */}
        {layer(`url(#${uid}ink)`, W * 3.6, 0.03)}
        {layer(`url(#${uid}ink)`, W * 3.0, 0.04)}
        {layer(`url(#${uid}ink)`, W * 2.4, 0.05)}
        {layer(`url(#${uid}ink)`, W * 1.9, 0.07)}
        {layer(`url(#${uid}ink)`, W * 1.5, 0.11)}
        {layer(`url(#${uid}ink)`, W * 1.2, 0.2)}
        {/* the ink: solid, fully-saturated gradient across the whole thickness (same as Namaste) */}
        {layer(`url(#${uid}ink)`, W)}
        {/* a hint of depth: slightly deeper hue down the middle */}
        {layer(`url(#${uid}deep)`, W * 0.55, 0.2)}
        {/* one thin tinted highlight toward the upper-left of the tube */}
        {layer(`url(#${uid}lite)`, W * 0.09, 0.32, -W * 0.16, -W * 0.2)}

        {/* one glint across the finished word */}
        <g ref={sheenGroupRef} style={{ opacity: 0 }}>
          {layer(`url(#${uid}sheen)`, W * 0.2, 1, -W * 0.15, -W * 0.19)}
        </g>

        {/* glowing pen tip, riding the exact point being written */}
        <g ref={tipRef} style={{ opacity: 0 }}>
          <circle r={W * 0.95} fill={`url(#${uid}tip)`} />
          <circle r={W * 0.15} fill="#fff" />
        </g>
      </svg>
    </GreetingFrame>
  );
}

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
    const n = geo.segs.length;
    // every stroke gets a time slot proportional to its length, with a short pen-lift between strokes
    const GAP = n > 1 ? 0.05 : 0;
    const usable = 1 - GAP * (n - 1);
    const slots = geo.segs.map((sg, k) => {
      const from = geo.segs.slice(0, k).reduce((a, q) => a + (q.total / geo.L) * usable + GAP, 0);
      return { from, span: (sg.total / geo.L) * usable };
    });
    let raf = 0;

    const pointOn = (s: Seg, dist: number): [number, number] => {
      const local = clamp(dist, 0, s.total);
      let i = 1;
      while (i < s.cum.length - 1 && s.cum[i] < local) i++;
      const a = s.cum[i - 1], b = s.cum[i], k = b > a ? (local - a) / (b - a) : 0;
      return [s.pts[(i - 1) * 2] + (s.pts[i * 2] - s.pts[(i - 1) * 2]) * k, s.pts[(i - 1) * 2 + 1] + (s.pts[i * 2 + 1] - s.pts[(i - 1) * 2 + 1]) * k];
    };

    const frame = () => {
      const t = (performance.now() - t0) / 1000 - start;
      const u = clamp(t / len);
      const ul = clamp(u / lettersFrac);

      // 1) letters: one stroke at a time, each with its own gentle speed curve
      let tip: [number, number] | null = null;
      geo.segs.forEach((sg, i) => {
        const el = pathRefs.current[i];
        if (!el) return;
        const raw = (ul - slots[i].from) / slots[i].span;
        const p = penEase(clamp(raw));
        el.style.strokeDashoffset = String(1 - p);
        el.style.opacity = raw > 0 ? "1" : "0";
        if (raw > 0 && raw < 1) tip = pointOn(sg, p * sg.total);
      });

      // 2) Devanagari top bar, pulled across last
      if (bar) {
        const ub = clamp((u - lettersFrac) / (1 - lettersFrac));
        const w = (bar.x2 - bar.x1 + 12) * easeOut(ub);
        barRef.current?.setAttribute("width", String(w));
        if (ub > 0 && ub < 1) tip = [bar.x1 - 6 + w, bar.y];
      }

      // 3) pen tip (hidden while the pen is lifted between strokes)
      const g = tipRef.current;
      if (g) {
        if (tip && u > 0) {
          g.setAttribute("transform", `translate(${tip[0]} ${tip[1]})`);
          g.style.opacity = String(clamp(u / 0.03) * clamp((1 - u) / 0.04 + 0.2));
        } else g.style.opacity = "0";
      }

      if (t < len + 0.1) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [geo, bar, start, len]);

  return (
    <GreetingFrame start={start} out={out}>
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
    </GreetingFrame>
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

      <PenWriter d={HELLO_TUBE.d} viewBox={HELLO_TUBE.viewBox} strokeWidth={HELLO_TUBE.strokeWidth} start={HELLO_AT} len={HELLO_LEN} out={HELLO_OUT} />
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