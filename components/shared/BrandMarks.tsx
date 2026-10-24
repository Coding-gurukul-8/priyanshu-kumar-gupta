"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";

/* ──────────────────────────────────────────────────────────────
   Apple — the real silhouette (bitten body + leaf), single flat colour.
   Monochrome by default (white), like the real mark.
   ────────────────────────────────────────────────────────────── */
export function AppleLogo({
  size = 36,
  color = "#fff",
  className,
}: {
  size?: number;
  color?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden fill={color}>
      <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
    </svg>
  );
}

/* ──────────────────────────────────────────────────────────────
   Netflix N — three ribbons: left bar, right bar, diagonal.
   The build is staged exactly like the brand ident:
     1. left bar rises, right bar follows a beat later
     2. the diagonal ribbon is drawn in from top-left to bottom-right, with a soft
        feathered leading edge (a gradient mask that slides — not a hard wipe)
   Only transforms/opacity are animated (no filters) so it stays smooth.
   `animated=false` renders the finished mark with no motion.
   ────────────────────────────────────────────────────────────── */
const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;

export function NetflixN({
  animated = true,
  start = 0,
  barDur = 0.5,
  barGap = 0.12,
  diagStart,
  diagDur = 0.55,
  className,
  style,
}: {
  animated?: boolean;
  /** seconds until the left bar starts rising */
  start?: number;
  barDur?: number;
  /** delay between the left and right bar */
  barGap?: number;
  /** absolute second at which the diagonal begins; defaults to just after the bars */
  diagStart?: number;
  diagDur?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const uid = useId().replace(/:/g, "");
  const dStart = diagStart ?? start + barGap + barDur * 0.75;
  const FB = { transformBox: "fill-box" as const };
  /** height of the soft leading edge on the diagonal reveal (viewBox units) */
  const FEATHER = 26;
  const MH = 150 + FEATHER;

  return (
    <svg viewBox="0 0 100 150" className={className} style={style} aria-hidden shapeRendering="geometricPrecision">
      <defs>
        {/* bars: lit face fading into the shadow where the ribbon folds over them */}
        <linearGradient id={`${uid}L`} x1="0" x2="1">
          <stop offset="0" stopColor="#b1060f" />
          <stop offset=".45" stopColor="#e50914" />
          <stop offset="1" stopColor="#7a050c" />
        </linearGradient>
        <linearGradient id={`${uid}R`} x1="0" x2="1">
          <stop offset="0" stopColor="#7a050c" />
          <stop offset=".55" stopColor="#e50914" />
          <stop offset="1" stopColor="#b1060f" />
        </linearGradient>
        <linearGradient id={`${uid}D`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff3340" />
          <stop offset=".5" stopColor="#e50914" />
          <stop offset="1" stopColor="#bd0812" />
        </linearGradient>
        <linearGradient id={`${uid}S`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".55" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        {/* feathered leading edge: solid white, then fading to transparent */}
        <linearGradient id={`${uid}F`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset={150 / MH} stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={`${uid}M`} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="150">
          {animated ? (
            /* slides down so the soft edge leads and the ribbon is fully solid at the end */
            <motion.rect
              x="0" y="0" width="100" height={MH} fill={`url(#${uid}F)`}
              initial={{ y: -MH }}
              animate={{ y: 0 }}
              transition={{ delay: dStart, duration: diagDur, ease: EASE_IN_OUT }}
            />
          ) : (
            <rect x="0" y="0" width="100" height="150" fill="#fff" />
          )}
        </mask>
      </defs>

      {/* left bar */}
      {animated ? (
        <motion.rect
          x="6" y="0" width="24" height="150" fill={`url(#${uid}L)`}
          style={{ ...FB, transformOrigin: "50% 100%" }}
          initial={{ scaleY: 0 }} animate={{ scaleY: 1 }}
          transition={{ delay: start, duration: barDur, ease: EASE_OUT }}
        />
      ) : (
        <rect x="6" y="0" width="24" height="150" fill={`url(#${uid}L)`} />
      )}
      {/* right bar */}
      {animated ? (
        <motion.rect
          x="70" y="0" width="24" height="150" fill={`url(#${uid}R)`}
          style={{ ...FB, transformOrigin: "50% 100%" }}
          initial={{ scaleY: 0 }} animate={{ scaleY: 1 }}
          transition={{ delay: start + barGap, duration: barDur, ease: EASE_OUT }}
        />
      ) : (
        <rect x="70" y="0" width="24" height="150" fill={`url(#${uid}R)`} />
      )}

      {/* diagonal ribbon, drawn in over the bars */}
      <g mask={`url(#${uid}M)`}>
        <polygon points="6,0 30,0 94,150 70,150" fill={`url(#${uid}D)`} />
        <polygon points="6,0 30,0 30,52" fill={`url(#${uid}S)`} opacity=".5" />
        <polygon points="94,150 70,150 70,98" fill="#000" opacity=".28" />
      </g>
    </svg>
  );
}

/* ──────────────────────────────────────────────────────────────
   Amazon-style wordmark: "priyanshu" + orange ".in". Letters rise in
   one by one, then a glowing smile draws itself from the first letter
   (p) to the last letter (u) and ends in an upturned dimple + arrow tip,
   like Amazon's a→z smile. Re-draws on hover. The smile spans ONLY the
   name, not ".in".
   ────────────────────────────────────────────────────────────── */
export function AmazonWordmark({ name, className = "" }: { name: string; className?: string }) {
  const gid = useId();
  const reduce = useReducedMotion();
  const letters = name.toLowerCase().split("");
  const smileDelay = 0.12 + letters.length * 0.045;
  return (
    <motion.span
      className={`inline-flex items-baseline leading-none select-none cursor-pointer ${className}`}
      initial="rest" animate="show" whileHover="hover"
    >
      <span className="relative inline-block pb-[9px]">
        <span className="font-display font-extrabold text-lg sm:text-[22px] tracking-tight text-white inline-flex" style={{ textShadow: "0 0 14px rgba(255,153,0,.28)" }} aria-label={name}>
          {letters.map((ch, k) => (
            <motion.span
              key={k} aria-hidden className="inline-block"
              variants={{ rest: { opacity: reduce ? 1 : 0, y: reduce ? 0 : 7 }, show: { opacity: 1, y: 0 }, hover: { y: reduce ? 0 : [0, -3, 0] } }}
              transition={{ duration: 0.35, delay: reduce ? 0 : k * 0.045, ease: "easeOut" }}
            >{ch}</motion.span>
          ))}
        </span>
        <svg viewBox="0 0 100 14" preserveAspectRatio="none" className="absolute left-0 right-0 bottom-0 w-full h-[10px] overflow-visible" aria-hidden
          style={{ filter: "drop-shadow(0 0 4px rgba(255,153,0,.65))" }}>
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FF9900" />
              <stop offset="60%" stopColor="#FFB84D" />
              <stop offset="100%" stopColor="#FFE0A3" />
            </linearGradient>
          </defs>
          <motion.path
            d="M1 2 Q50 17 97 2" fill="none" stroke={`url(#${gid})`} strokeWidth={3.2} strokeLinecap="round" vectorEffect="non-scaling-stroke"
            variants={{ rest: { pathLength: reduce ? 1 : 0, opacity: reduce ? 1 : 0 }, show: { pathLength: 1, opacity: 1 }, hover: { pathLength: reduce ? 1 : [0, 1], transition: { duration: 0.65, ease: "easeOut" } } }}
            transition={{ duration: 0.8, ease: "easeOut", delay: reduce ? 0 : smileDelay }}
          />
          {/* upturned dimple + arrow tip at the end of the smile (under the last letter) */}
          <motion.path
            d="M92.5 0.2 L98.5 1.6 L95 7" fill="none" stroke="#FFE0A3" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke"
            variants={{ rest: { opacity: reduce ? 1 : 0 }, show: { opacity: 1 }, hover: { opacity: [0, 1], transition: { delay: 0.5, duration: 0.2 } } }}
            transition={{ delay: reduce ? 0 : smileDelay + 0.7, duration: 0.25 }}
          />
        </svg>
      </span>
      <motion.span
        className="font-display font-extrabold text-lg sm:text-[22px] tracking-tight -ml-px" style={{ color: "#FF9900", textShadow: "0 0 12px rgba(255,153,0,.45)" }}
        variants={{ rest: { opacity: reduce ? 1 : 0, x: reduce ? 0 : -4 }, show: { opacity: 1, x: 0 } }}
        transition={{ duration: 0.3, delay: reduce ? 0 : letters.length * 0.045 + 0.05 }}
      >.in</motion.span>
    </motion.span>
  );
}
