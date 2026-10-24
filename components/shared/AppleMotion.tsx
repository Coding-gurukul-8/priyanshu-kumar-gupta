"use client";

/* Apple-only motion: lighting (scroll + pointer), scroll-lit text, word-by-word headlines, parallax frames and
   scale-in tiles. Everything falls back to plain static markup when the visitor
   prefers reduced motion. */

import { ReactNode, useEffect, useRef } from "react";
import { motion, motionValue, useReducedMotion, useScroll, useTransform } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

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

/** Tile that scales and rises in, staggered by its index. */
export function Rise({ children, i = 0, x = 0, className }: { children: ReactNode; i?: number; x?: number; className?: string }) {
  const calm = useReducedMotion();
  if (calm) return <div className={className}>{children}</div>;
  return (
    <motion.div className={className} initial={{ opacity: 0, y: x ? 0 : 44, x, scale: 0.94 }} whileInView={{ opacity: 1, y: 0, x: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.25 }} transition={{ duration: 0.75, delay: (i % 4) * 0.09, ease: EASE }}>{children}</motion.div>
  );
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

/** A moving beam of light inside a tile. Its position and direction follow the scroll, and on desktop the pointer
    tilts it too. The parent only needs `position: relative`; the layer clips itself to the parent's corners. */
export function LitLayer({ strength = 0.2 }: { strength?: number }) {
  const calm = !!useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  usePointerLight(!calm);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], ["-28%", "28%"]);
  const y = useTransform(scrollYProgress, [0, 1], ["22%", "-22%"]);
  const scrollTilt = useTransform(scrollYProgress, [0, 1], [-28, 28]);
  const rotate = useTransform([scrollTilt, ptrX], (v) => (v[0] as number) + ((v[1] as number) - 0.5) * 36);
  if (calm) return null;
  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden" style={{ borderRadius: "inherit", zIndex: 1 }}>
      <motion.div style={{ x, y, rotate, position: "absolute", left: "-50%", top: "-50%", width: "200%", height: "200%", willChange: "transform",
        background: `radial-gradient(ellipse 50% 14% at 50% 50%, rgba(255,255,255,${strength}), rgba(255,255,255,0) 100%)` }} />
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

/** Heading with a glint of light that travels across the letters as it scrolls through the screen. */
export function LitHeading({ children, className, style, as = "h1" }: { children: ReactNode; className?: string; style?: React.CSSProperties; as?: "h1" | "h2" }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const calm = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.95", "end 0.25"] });
  const backgroundPositionX = useTransform(scrollYProgress, [0, 1], ["100%", "0%"]);
  const glint = { ...style, backgroundPositionX, backgroundSize: "260% 100%", color: "transparent", WebkitBackgroundClip: "text", backgroundClip: "text",
    backgroundImage: "linear-gradient(100deg,#fff 0%,#fff 38%,#8ec9ff 48%,#fff 56%,#fff 100%)" } as const;
  if (calm) return as === "h2" ? <h2 ref={ref} className={className} style={style}>{children}</h2> : <h1 ref={ref} className={className} style={style}>{children}</h1>;
  return as === "h2"
    ? <motion.h2 ref={ref} className={className} style={glint}>{children}</motion.h2>
    : <motion.h1 ref={ref} className={className} style={glint}>{children}</motion.h1>;
}

function LitWordSpan({ w, i, n, p }: { w: string; i: number; n: number; p: ReturnType<typeof useScroll>["scrollYProgress"] }) {
  const opacity = useTransform(p, [(i / n) * 0.75, ((i + 1) / n) * 0.75 + 0.05], [0.16, 1]);
  return <motion.span style={{ opacity }}>{w} </motion.span>;
}

/** Scrollytelling paragraph: the words switch on one after another as the paragraph passes the middle of the screen. */
export function LitWords({ text, className, style }: { text: string; className?: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const calm = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.88", "end 0.5"] });
  const words = text.replace(/\s+/g, " ").trim().split(" ");
  if (calm) return <p ref={ref} className={className} style={style}>{text}</p>;
  return <p ref={ref} className={className} style={style} aria-label={text}>{words.map((w, i) => <LitWordSpan key={i} w={w} i={i} n={words.length} p={scrollYProgress} />)}</p>;
}
