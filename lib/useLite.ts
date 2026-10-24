"use client";

import { useEffect, useSyncExternalStore } from "react";

/**
 * Lite mode keeps every feature and the same look; it only swaps the costliest paint and the
 * endless background loops for cheaper equivalents.
 *
 * It turns on when, in this order:
 *   1. `?lite=1` / `?lite=0` is in the address (wins), or the visitor chose On / Off in the footer
 *      (kept in localStorage under `pf_lite`);
 *   2. the device looks weak: phone (coarse pointer), 4 or fewer cores, little memory, data-saver;
 *   3. (adaptive consumers only, i.e. Amazon) a short frame-time probe taken while the intro plays
 *      found the device running slower than about 36 fps. The verdict is kept for the tab session.
 */
const KEY = "pf_lite";
const SLOW_KEY = "pf_slow";

const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
};

type Setting = "auto" | "on" | "off";

function setting(): Setting {
  try {
    const q = new URLSearchParams(window.location.search).get("lite");
    if (q === "1") return "on";
    if (q === "0") return "off";
    const s = window.localStorage.getItem(KEY);
    if (s === "1") return "on";
    if (s === "0") return "off";
  } catch { /* storage blocked: stay on auto */ }
  return "auto";
}

function weakDevice(): boolean {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return (
    window.matchMedia("(pointer: coarse)").matches ||
    (navigator.hardwareConcurrency || 8) <= 4 ||
    (nav.deviceMemory ?? 8) <= 4 ||
    !!nav.connection?.saveData
  );
}

/* ── frame-time probe ──────────────────────────────────────────────────────────────────── */
let slow: boolean | null = null;
let probing = false;
function readSlow(): boolean {
  if (slow === null) {
    try { slow = window.sessionStorage.getItem(SLOW_KEY) === "1"; } catch { slow = false; }
  }
  return slow;
}
function startProbe() {
  if (probing) return;
  try { if (window.sessionStorage.getItem(SLOW_KEY) !== null) return; } catch { /* probe anyway */ }
  probing = true;
  let last = 0, n = 0, sum = 0, seen = 0;
  const loop = (t: number) => {
    if (last) {
      const d = t - last;
      seen++;
      // skip the mount jank at the start and any frame lost to a hidden tab
      if (seen > 8 && d < 250) { sum += d; n++; }
    }
    last = t;
    if (n < 32) { requestAnimationFrame(loop); return; }
    slow = sum / n > 28;
    try { window.sessionStorage.setItem(SLOW_KEY, slow ? "1" : "0"); } catch { /* ignore */ }
    emit();
  };
  requestAnimationFrame(loop);
}

const liteStatic = () => { const s = setting(); return s === "on" || (s === "auto" && weakDevice()); };
const liteAdaptive = () => { const s = setting(); return s === "on" || (s === "auto" && (weakDevice() || readSlow())); };

/** `adaptive` = also react to the frame-time probe (the Amazon theme). Others keep the static rule. */
export function useLite(adaptive = false) {
  useEffect(() => { if (adaptive) startProbe(); }, [adaptive]);
  return useSyncExternalStore(subscribe, adaptive ? liteAdaptive : liteStatic, () => false);
}

/** The visitor's own choice, for a footer switch: "auto" | "on" | "off". */
export function useLiteSetting(): Setting {
  return useSyncExternalStore(subscribe, setting, () => "auto" as Setting);
}
export function setLiteSetting(v: Setting) {
  try {
    if (v === "auto") window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, v === "on" ? "1" : "0");
  } catch { /* ignore */ }
  emit();
}
