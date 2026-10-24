"use client";

/* Apple-only motion: lighting (scroll + pointer), scroll-lit text, word-by-word headlines, parallax frames and
   scale-in tiles. Everything falls back to plain static markup when the visitor
   prefers reduced motion. */

import { ReactNode, useEffect, useRef, useState } from "react";
import { motion, motionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { useThemePhotos } from "@/lib/useThemePhotos";

const EASE = [0.22, 1, 0.36, 1] as const;


/* ------------------------------------------------------------------ top fade
   FAILSAFE: text is always opacity 1 unless it is physically inside the band 20% → 10% from the top of the screen
   (under the top bar). Position is read live from getBoundingClientRect on scroll (no cached offsets that can go stale),
   so nothing can get stuck hidden. If JS never runs, the text simply stays visible. */
const fadeEls = new Set<HTMLElement>();
let fadeQueued = false;
function runFade() {
  fadeQueued = false;
  const h = window.innerHeight;
  const reads: [HTMLElement, number][] = [];
  fadeEls.forEach((el) => { reads.push([el, el.getBoundingClientRect().bottom / h]); });
  for (const [el, b] of reads) {
    const o = b >= 0.2 ? 1 : b <= 0.1 ? 0 : (b - 0.1) / 0.1;
    el.style.opacity = o >= 0.995 ? "" : String(o);
  }
}
function queueFade() { if (!fadeQueued) { fadeQueued = true; requestAnimationFrame(runFade); } }
function useTopFade(ref: React.RefObject<HTMLElement | null>, enabled = true) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    if (fadeEls.size === 0) { window.addEventListener("scroll", queueFade, { passive: true }); window.addEventListener("resize", queueFade); }
    fadeEls.add(el); queueFade();
    return () => { fadeEls.delete(el); el.style.opacity = ""; if (fadeEls.size === 0) { window.removeEventListener("scroll", queueFade); window.removeEventListener("resize", queueFade); } };
  }, [ref, enabled]);
}

/** Wraps text: always visible on screen, fades only under the top bar. `delay` is accepted so it can stand in for Reveal. */
export function ScrollFade({ children, className, style }: { children: ReactNode; className?: string; style?: React.CSSProperties; delay?: number; y?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const calm = !!useReducedMotion();
  useTopFade(ref, !calm);
  return <div ref={ref} className={className} style={style}>{children}</div>;
}

/** Headline that arrives one word at a time, blurred → sharp. */
export function WordReveal({ text, className, style }: { text: string; className?: string; style?: React.CSSProperties }) {
  const calm = useReducedMotion();
  if (calm) return <h1 className={className} style={style}>{text}</h1>;
  return (
    <h1 className={className} style={style} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <motion.span key={i} aria-hidden className="inline-block mr-[0.25em]"
          initial={{ opacity: 0, y: 28, filter: "blur(10px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.8, delay: 0.15 + i * 0.12, ease: EASE }}>{w}</motion.span>
      ))}
    </h1>
  );
}

/** Text that lights up from dim to bright as it scrolls into the middle of the screen. */
export function ScrollLit({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const calm = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.92", "start 0.5"] });
  const opacity = useTransform(scrollYProgress, [0, 1], [0.15, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [30, 0]);
  if (calm) return <div ref={ref}>{children}</div>;
  return <motion.div ref={ref} style={{ opacity, y }}>{children}</motion.div>;
}

/** Frame that drifts and scales gently while it travels through the viewport. */
export function ParallaxFrame({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const calm = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [50, -50]);
  const scale = useTransform(scrollYProgress, [0, 0.4, 1], [0.86, 1, 0.97]);
  if (calm) return <div ref={ref} className={className}>{children}</div>;
  return <motion.div ref={ref} className={className} style={{ y, scale }}>{children}</motion.div>;
}

/** Block that is always visible. Plain text blocks fade under the top bar; glass tiles are left alone
    (fading a glass tile would flatten its blur). */
export function Rise({ children, className }: { children: ReactNode; i?: number; x?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const calm = !!useReducedMotion();
  useTopFade(ref, !calm && !className?.includes("ap-glass"));
  return <div ref={ref} className={className}>{children}</div>;
}


/* ------------------------------------------------------------------ lighting */

/* One shared pointer position (0..1) for every light on the page, fed by a single listener. */
const ptrX = motionValue(0.5);
const ptrY = motionValue(0.5);
let ptrUsers = 0;
function usePointerLight(enabled: boolean) {
  useEffect(() => {
    if (!enabled || typeof window === "undefined" || !window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => { ptrX.set(e.clientX / window.innerWidth); ptrY.set(e.clientY / window.innerHeight); };
    if (ptrUsers++ === 0) window.addEventListener("pointermove", onMove, { passive: true });
    return () => { if (--ptrUsers === 0) window.removeEventListener("pointermove", onMove); };
  }, [enabled]);
}

/** A soft, blurry pool of light inside a tile. It travels in a circle as the page scrolls (not a diagonal streak), and it is a
    pure gradient (no filter) so it stays cheap and smooth. The parent only needs `position: relative`. */
export function LitLayer({ strength = 0.2, over = false }: { strength?: number; over?: boolean }) {
  const calm = !!useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const theta = useTransform(scrollYProgress, [0, 1], [-1.2, Math.PI * 1.6]);
  const x = useTransform(theta, (t) => `${Math.cos(t) * 30}%`);
  const y = useTransform(theta, (t) => `${Math.sin(t) * 26}%`);
  if (calm) return null;
  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden" style={{ borderRadius: "inherit", zIndex: over ? 1 : -1 }}>
      <motion.div style={{ x, y, position: "absolute", left: "-15%", top: "-25%", width: "130%", height: "150%", willChange: "transform",
        background: `radial-gradient(closest-side, rgba(255,255,255,${strength * 0.75}), rgba(255,255,255,${strength * 0.38}) 38%, rgba(255,255,255,${strength * 0.12}) 68%, rgba(255,255,255,0))` }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: "inherit", boxShadow: "inset 0 1px 0 rgba(255,255,255,.16), inset 0 0 0 1px rgba(255,255,255,.05)" }} />
    </div>
  );
}

/** Big, soft light that drifts and changes colour as the whole page scrolls. Sits on top, never blocks clicks. */
export function AmbientLight() {
  const calm = !!useReducedMotion();
  usePointerLight(!calm);
  const { scrollYProgress } = useScroll();
  const x = useTransform(scrollYProgress, [0, 1], ["-25vw", "55vw"]);
  const y = useTransform(scrollYProgress, [0, 1], ["-20vh", "40vh"]);
  const x2 = useTransform([scrollYProgress, ptrX], (v) => `${60 - (v[0] as number) * 70 + ((v[1] as number) - 0.5) * 12}vw`);
  const y2 = useTransform(scrollYProgress, [0, 1], ["50vh", "-10vh"]);
  if (calm) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden" style={{ zIndex: 5, mixBlendMode: "screen" }}>
      <motion.div style={{ x, y, position: "absolute", width: "70vmax", height: "70vmax", willChange: "transform", background: "radial-gradient(closest-side, rgba(41,151,255,.10), rgba(41,151,255,0))" }} />
      <motion.div style={{ x: x2, y: y2, position: "absolute", width: "55vmax", height: "55vmax", willChange: "transform", background: "radial-gradient(closest-side, rgba(245,99,0,.07), rgba(245,99,0,0))" }} />
    </div>
  );
}

/** Heading with a glint of light that travels across the letters as it scrolls. The glint is CSS-guarded (.ap-glint) so the
    text can never turn invisible where background-clip:text is unsupported. Fades only under the top bar. */
export function LitHeading({ children, className, style, as = "h1" }: { children: ReactNode; className?: string; style?: React.CSSProperties; as?: "h1" | "h2" }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const calm = !!useReducedMotion();
  const { scrollY } = useScroll();
  const backgroundPositionX = useTransform(scrollY, (v) => `${100 - ((v / 6) % 200 > 100 ? 200 - ((v / 6) % 200) : (v / 6) % 200)}%`);
  useTopFade(ref, !calm);
  const cls = `${className ?? ""}${calm ? "" : " ap-glint"}`;
  if (calm) return as === "h2" ? <h2 ref={ref} className={cls} style={style}>{children}</h2> : <h1 ref={ref} className={cls} style={style}>{children}</h1>;
  return as === "h2"
    ? <motion.h2 ref={ref} className={cls} style={{ ...style, backgroundPositionX }}>{children}</motion.h2>
    : <motion.h1 ref={ref} className={cls} style={{ ...style, backgroundPositionX }}>{children}</motion.h1>;
}

/** Paragraph, always fully readable on screen; it only fades out under the top bar. */
export function LitWords({ text, className, style }: { text: string; className?: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const calm = !!useReducedMotion();
  useTopFade(ref, !calm);
  return <p ref={ref} className={className} style={style}>{text}</p>;
}


/** Fixed backdrop behind the whole Apple site: a spotlight that enters from the top-left corner, swings down in a slow arc,
    while a soft pool of light circles and slides down the page as you scroll. Optional background photos
    (from /edit → Photos → Apple → "Page background") fade in under it, only where the page would otherwise be black.
    Sits behind the content (z-index 0), never blocks clicks, and is static for reduced motion. */
export function AppleBackdrop() {
  const { backgrounds } = useThemePhotos();
  const { scrollYProgress } = useScroll();
  /* The main spotlight's path down the page: dead centre behind the name, then left-middle for the tiles, then it
     swings across and back. Springs keep it silky even on a fast flick. */
  const spring = { stiffness: 38, damping: 20, mass: 1 };
  const fx = useSpring(useTransform(scrollYProgress, [0, 0.1, 0.3, 0.5, 0.72, 1], [0.5, 0.22, 0.7, 0.26, 0.68, 0.45]), spring);
  const fy = useSpring(useTransform(scrollYProgress, [0, 0.1, 0.3, 0.5, 0.72, 1], [0.44, 0.5, 0.42, 0.56, 0.46, 0.5]), spring);
  const px = useTransform(fx, (v: number) => `${v * 100}vw`);
  const py = useTransform(fy, (v: number) => `${v * 100}vh`);
  const [bi, setBi] = useState(0);
  const calm = !!useReducedMotion();
  useEffect(() => {
    if (calm || backgrounds.length < 2) return;
    const t = window.setInterval(() => setBi((n) => n + 1), 9000);
    return () => window.clearInterval(t);
  }, [calm, backgrounds.length]);
  const cur = backgrounds.length ? backgrounds[bi % backgrounds.length] : null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden" style={{ zIndex: -1, background: "#000" }}>
      {cur && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={cur.src} src={cur.src} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ opacity: 0.42, filter: "saturate(.9)", animation: calm ? undefined : "ap-fade 1.4s ease both" }} />
          <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 30%, rgba(0,0,0,.15), rgba(0,0,0,.78) 80%), linear-gradient(to bottom, rgba(0,0,0,.35), rgba(0,0,0,.7))" }} />
        </>
      )}
      {/* the spotlight: a soft cone from the top-left corner that swings down in an arc (no filter, the gradient is already soft) */}
      <div style={{ position: "absolute", left: 0, top: "-6vh", width: 0, height: 0 }}>
        <div className="ap-sweep" style={{ position: "absolute", left: 0, top: 0, width: "120vmax", height: "120vmax", willChange: "transform" }}>
          <div className="ap-breathe" style={{ position: "absolute", inset: 0,
            background: "conic-gradient(from 94deg at 0% 0%, rgba(160,200,255,0) 0deg, rgba(180,210,255,.05) 6deg, rgba(190,215,255,.16) 13deg, rgba(255,255,255,.22) 20deg, rgba(190,215,255,.15) 28deg, rgba(180,210,255,.04) 36deg, rgba(160,200,255,0) 44deg)",
            WebkitMaskImage: "radial-gradient(circle at 0 0, #000 10%, transparent 60%)", maskImage: "radial-gradient(circle at 0 0, #000 10%, transparent 60%)" }} />
        </div>
      </div>
      {/* the main pool of light: follows the scroll path above and circles slowly around it */}
      <motion.div style={{ x: px, y: py, position: "absolute", left: 0, top: 0, width: 0, height: 0 }}>
        <div className="ap-orbit" style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, willChange: "transform", animationDuration: "28s" }}>
          <div style={{ position: "absolute", left: "11vmin", top: 0, width: "64vmax", height: "64vmax", transform: "translate(-50%,-50%)",
            background: "radial-gradient(closest-side, rgba(150,190,255,.20), rgba(80,145,255,.11) 32%, rgba(70,140,255,.04) 64%, rgba(70,140,255,0))" }} />
        </div>
        <div className="ap-orbit" style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, animationDirection: "reverse", animationDuration: "44s" }}>
          <div style={{ position: "absolute", left: "-20vmin", top: 0, width: "48vmax", height: "48vmax", transform: "translate(-50%,-50%)",
            background: "radial-gradient(closest-side, rgba(255,125,45,.10), rgba(255,125,45,.03) 60%, rgba(255,125,45,0))" }} />
        </div>
      </motion.div>
    </div>
  );
}
