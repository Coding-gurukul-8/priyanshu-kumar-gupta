"use client";

import { ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { playCueAt, stopAllSounds, SoundType } from "@/lib/soundEngine";

/** Run `fn` at `ms` after mount, for each step. Cleans up on unmount/skip. */
export function useTimeline(steps: [number, () => void][]) {
  useEffect(() => {
    const ids = steps.map(([ms, fn]) => setTimeout(fn, ms));
    return () => ids.forEach(clearTimeout);
    // steps are defined once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}


/** A sound cue placed on the intro timeline: [seconds from intro start, cue]. */
export type AudioCue = [number, SoundType];

/**
 * Queue the entire intro soundtrack at mount on the audio clock, so every hit lands at
 * its exact offset — the same offsets the visuals use. If the intro unmounts early
 * (Skip / Esc / StrictMode remount) anything still pending is cut.
 */
export function useIntroAudio(cues: AudioCue[], totalSec: number) {
  useEffect(() => {
    const started = performance.now();
    cues.forEach(([t, cue]) => playCueAt(cue, t));
    return () => {
      if ((performance.now() - started) / 1000 < totalSec - 0.15) stopAllSounds(true);
    };
    // cues are defined once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/**
 * Deterministic "human" typing: returns the time of every keystroke (seconds) so the
 * visible text and the key sounds are driven by the very same array.
 */
export function typingTimes(text: string, start: number, opts?: { fast?: number; jitter?: number; wordPause?: number }) {
  const { fast = 0.075, jitter = 0.06, wordPause = 0.22 } = opts ?? {};
  const times: number[] = [];
  let t = start;
  for (let i = 0; i < text.length; i++) {
    times.push(t);
    // cheap deterministic pseudo-random so SSR/CSR and audio/visual agree
    const r = Math.abs(Math.sin((i + 1) * 12.9898 + text.length * 78.233)) % 1;
    t += text[i] === " " ? wordPause : fast + r * jitter;
  }
  return times;
}

/**
 * Frame-accurate clock: returns how many entries of `times` (seconds since mount)
 * have elapsed. Re-renders only when that count changes.
 */
export function useElapsedCount(times: number[]) {
  const [count, setCount] = useState(0);
  const timesRef = useRef(times);
  useEffect(() => {
    const t0 = performance.now();
    let raf = 0;
    let last = 0;
    const loop = () => {
      const now = (performance.now() - t0) / 1000;
      let n = last;
      while (n < timesRef.current.length && timesRef.current[n] <= now) n++;
      if (n !== last) { last = n; setCount(n); }
      if (last < timesRef.current.length) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  return count;
}

/** Fire `fn` once the intro clock passes `atSec` (frame-accurate, for state flips). */
export function useAt(atSec: number, fn: () => void) {
  const ref = useRef(fn);
  useEffect(() => {
    const t0 = performance.now();
    let raf = 0;
    const loop = () => {
      if ((performance.now() - t0) / 1000 >= atSec) { ref.current(); return; }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [atSec]);
}

/**
 * Common frame for every intro: full-screen layer, fade-out on exit, a Skip button
 * (also Esc), and a quiet fallback for people who prefer reduced motion.
 */
export function IntroShell({
  bg,
  fg = "#fff",
  duration,
  onComplete,
  fallbackName,
  children,
  className = "",
  auto = true,
}: {
  bg: string;
  fg?: string;
  duration: number;
  onComplete: () => void;
  fallbackName: string;
  children: ReactNode;
  className?: string;
  /** false = wait for the visitor (e.g. click a search result) instead of finishing on a timer */
  auto?: boolean;
}) {
  const reduce = useReducedMotion();

  const skip = useCallback(() => {
    stopAllSounds();
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    if (!auto && !reduce) return;
    const t = setTimeout(onComplete, reduce ? 900 : duration);
    return () => clearTimeout(t);
  }, [reduce, duration, onComplete, auto]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && skip();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [skip]);

  return (
    <motion.div
      className={`fixed inset-0 z-[300] flex items-center justify-center overflow-hidden ${className}`}
      style={{ background: bg, color: fg }}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: "easeInOut" }}
    >
      {reduce ? (
        <p className="font-display font-bold text-3xl px-6 text-center">{fallbackName}</p>
      ) : (
        children
      )}
      <button
        type="button"
        onClick={skip}
        aria-label="Skip intro"
        className="absolute bottom-5 right-5 z-[320] text-xs font-semibold px-3 py-1.5 rounded-full border opacity-60 hover:opacity-100 transition-opacity"
        style={{ color: fg, borderColor: "currentColor", background: "transparent" }}
      >
        Skip ›
      </button>
    </motion.div>
  );
}
