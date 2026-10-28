"use client";

/* Bash Mode basics (v51): accent themes (the `theme` command), small helpers and the ASCII logo. */

import { useSyncExternalStore } from "react";
import { Project } from "@/lib/types";

export const THEMES: Record<string, string> = { coral: "#ff6b5b", green: "#4ade80", amber: "#ffb454", ice: "#61afef", violet: "#c678dd" };
const KEY = "pf_bash_theme";
let current = "coral";
let loaded = false;
const subs = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try { const v = localStorage.getItem(KEY); if (v && THEMES[v]) current = v; } catch { /* storage blocked */ }
}
export function setBashTheme(name: string): boolean {
  if (!THEMES[name]) return false;
  current = name;
  try { localStorage.setItem(KEY, name); } catch { /* storage blocked */ }
  subs.forEach((f) => f());
  return true;
}
export function useBashTheme(): string {
  return useSyncExternalStore((cb) => { subs.add(cb); return () => { subs.delete(cb); }; }, () => { load(); return current; }, () => "coral");
}

export function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export const slugOf = (t: string) => t.split("—")[0].trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 32) || "project";
export const tagOf = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
export const userOf = (first: string) => first.trim().toLowerCase().replace(/[^a-z0-9]+/g, "") || "me";
export const asciiBar = (pct: number, width = 20) => { const n = Math.round((Math.max(0, Math.min(100, pct)) / 100) * width); return "█".repeat(n) + "░".repeat(width - n); };

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** Stable fake `ls -l` columns for a project (size and day are placeholders; the year is yours). */
export function lsMeta(p: Project) {
  const h = hash(`${p.id}|${p.title}`);
  const y = /\d{4}/.exec(p.year ?? "")?.[0];
  return { size: `${(1 + (h % 90) / 10).toFixed(1)}K`, date: `${MON[h % 12]} ${String(1 + ((h >> 4) % 27)).padStart(2, " ")}`, year: y ?? "" };
}
export const commitHash = (s: string) => hash(s).toString(16).padStart(7, "0").slice(0, 7);

export const LOGO = [
  "  ╭────────────────────╮",
  "  │ o o o              │",
  "  ├────────────────────┤",
  "  │ ~ $ ls             │",
  "  │ about  skills  src │",
  "  │ ~ $ █              │",
  "  │                    │",
  "  ╰────────────────────╯",
  "     ╱╱╱╱╱╱╱╱╱╱╱╱╱╱     ",
];
