"use client";

import { useEffect, useRef, useState } from "react";

const CHARS = "!<>-_\\/[]{}—=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

export function TextScramble({
  text,
  className = "",
  delay = 0,
  trigger = true,
}: {
  text: string;
  className?: string;
  delay?: number;
  trigger?: boolean;
}) {
  const [display, setDisplay] = useState(text);
  const raf = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    if (!trigger) return;

    const DURATION = 900;
    let started = false;

    const run = (now: number) => {
      if (!started) {
        if (startRef.current === null) startRef.current = now;
        if (now - startRef.current < delay * 1000) {
          raf.current = requestAnimationFrame(run);
          return;
        }
        started = true;
        startRef.current = now;
      }

      const elapsed = now - (startRef.current ?? now);
      const progress = Math.min(elapsed / DURATION, 1);

      const next = text
        .split("")
        .map((ch, i) => {
          if (ch === " ") return " ";
          if (i < Math.floor(progress * text.length)) return ch;
          return Math.random() < 0.85
            ? CHARS[Math.floor(Math.random() * CHARS.length)]
            : ch;
        })
        .join("");

      setDisplay(next);

      if (progress < 1) {
        raf.current = requestAnimationFrame(run);
      } else {
        setDisplay(text);
      }
    };

    raf.current = requestAnimationFrame(run);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
      startRef.current = null;
    };
  }, [text, delay, trigger]);

  return <span className={className}>{display}</span>;
}
