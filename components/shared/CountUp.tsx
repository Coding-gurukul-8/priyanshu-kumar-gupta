"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView } from "framer-motion";

/** "30+" → { n: 30, pre: "", suf: "+" }. Values with no digits are shown as-is. */
function split(v: string) {
  const m = v.match(/^(\D*)(\d[\d,]*(?:\.\d+)?)(.*)$/);
  if (!m) return null;
  return { pre: m[1], n: parseFloat(m[2].replace(/,/g, "")), dec: (m[2].split(".")[1] ?? "").length, suf: m[3] };
}

/** Counts from 0 up to the number inside `value` once it scrolls into view. */
export function CountUp({ value, className, style }: { value: string; className?: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const parts = split(value);
  const [shown, setShown] = useState(parts ? 0 : 1);

  useEffect(() => {
    if (!inView || !parts) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const c = animate(0, parts.n, { duration: reduce ? 0 : 1.8, ease: [0.16, 1, 0.3, 1], onUpdate: setShown });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, value]);

  if (!parts) return <span ref={ref} className={className} style={style}>{value}</span>;
  const text = parts.dec ? shown.toFixed(parts.dec) : Math.round(shown).toLocaleString("en-US");
  return <span ref={ref} className={className} style={style}>{parts.pre}{text}{parts.suf}</span>;
}
