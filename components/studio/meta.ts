import type { Design, Effects, Fill, Tweaks } from "@/lib/design";
import type { CompanyId, SitePage } from "@/lib/types";

export const THEMES: [CompanyId, string][] = [
  ["netflix", "Netflix"], ["google", "Google"], ["apple", "Apple"], ["amazon", "Amazon"],
  ["meta", "Meta"], ["adobe", "Adobe"], ["classic", "Bash Mode"],
];
export const themeName = (id: CompanyId) => THEMES.find(([k]) => k === id)?.[1] ?? id;

export const PAGES: [SitePage, string][] = [
  ["home", "Home"], ["about", "About"], ["skills", "Skills"], ["projects", "Projects"], ["contact", "Contact"], ["photos", "Photos"],
];
export const pageName = (p: SitePage) => PAGES.find(([k]) => k === p)?.[1] ?? p;

export const GRADIENTS: { name: string; c1: string; c2: string; angle: number }[] = [
  { name: "Aurora", c1: "#0f2027", c2: "#2c7a7b", angle: 135 },
  { name: "Sunset", c1: "#ff7e5f", c2: "#6a3093", angle: 160 },
  { name: "Midnight", c1: "#0b0b1a", c2: "#2b2d6e", angle: 180 },
  { name: "Forest", c1: "#0b3d2e", c2: "#1f8a5b", angle: 150 },
  { name: "Rose", c1: "#3a0d2b", c2: "#e0457b", angle: 140 },
  { name: "Ocean", c1: "#021b3a", c2: "#1e90ff", angle: 165 },
  { name: "Paper", c1: "#f6f1e7", c2: "#e8dfcc", angle: 180 },
  { name: "Ember", c1: "#1a0a05", c2: "#e8590c", angle: 150 },
];

/** What the five colour boxes reach in each theme. Measured from how each theme is built. */
export const COLOR_HINT: Record<CompanyId, string> = {
  meta: "All five colours reach Meta.",
  amazon: "All five colours reach Amazon.",
  adobe: "Page, surface and text colours reach Adobe. Its reds are fixed, so accent does nothing here.",
  classic: "Accent recolours Bash Mode (the same colour the `theme` command sets). For other colours use Backdrop or Elements.",
  netflix: "Netflix paints its colours directly, so these boxes barely reach it. Use Backdrop, Elements and Fonts instead.",
  google: "Google paints its colours directly, so these boxes barely reach it. Use Backdrop, Elements and Fonts instead.",
  apple: "Apple paints its colours directly, so these boxes barely reach it. Use Backdrop, Elements and Fonts instead.",
};

/** Total size of uploaded pictures inside the design, in KB (the draft lives in ~5 MB of browser storage). */
export function designKB(d: Design): number {
  const sz = (u?: string | null) => (u && u.startsWith("data:") ? Math.round((u.length * 3) / 4 / 1024) : 0);
  let n = 0;
  Object.values(d.backdrops).forEach((f) => { n += sz(f.image); });
  d.rules.forEach((r) => { n += sz(r.style.bgImage); });
  d.blocks.forEach((b) => { n += sz(b.image); (b.images ?? []).forEach((i) => { n += sz(i); }); });
  d.layers.forEach((l) => { n += sz(l.src); });
  d.looks.forEach((k) => {
    Object.values(k.backdrops).forEach((f) => { n += sz(f.image); });
    k.rules.forEach((r) => { n += sz(r.style.bgImage); });
    k.layers.forEach((l) => { n += sz(l.src); });
  });
  return n;
}

export interface Preset { name: string; note: string; tweaks: Tweaks; fill?: Fill; fx?: Effects }

/** One-click looks. Applied to the chosen theme (or all themes) in one undo step. */
export const PRESETS: Preset[] = [
  { name: "Midnight neon", note: "Dark, cyan glow",
    tweaks: { accent: "#00e5ff", bg: "#070713", surface: "#10102a", text: "#eef2ff", muted: "#8a90b8", fontHead: "Space Grotesk", fontBody: "Inter", radius: 22 },
    fill: { kind: "gradient", color: "#070713", color2: "#1b1b52", angle: 160, motion: "drift" }, fx: { glow: "#00e5ff", glowSize: 380, progress: "#00e5ff", progressH: 3, selection: "#0891b2" } },
  { name: "Warm paper", note: "Cream, serif, grain",
    tweaks: { accent: "#c2410c", bg: "#f6f1e7", surface: "#fffaf0", text: "#2b2118", muted: "#7a6a58", fontHead: "Playfair Display", fontBody: "Lora", radius: 6 },
    fx: { grain: 14, selection: "#c2410c", progress: "#c2410c", progressH: 3 } },
  { name: "Sunset glass", note: "Gradient, soft, rounded",
    tweaks: { accent: "#ffb36b", bg: "#1a0b2e", surface: "rgba(255,255,255,0.10)", text: "#fff7ee", muted: "#e9c9e6", fontHead: "Poppins", fontBody: "Poppins", radius: 28 },
    fill: { kind: "gradient", color: "#ff7e5f", color2: "#6a3093", angle: 160, motion: "drift" }, fx: { vignette: 30, glow: "#ffb36b", glowSize: 320 } },
  { name: "Terminal green", note: "Mono, scanline grain",
    tweaks: { accent: "#39ff88", bg: "#020b05", surface: "#06140a", text: "#b9f6ca", muted: "#5f9c75", fontHead: "JetBrains Mono", fontBody: "JetBrains Mono", radius: 4 },
    fx: { grain: 10, glow: "#39ff88", glowSize: 260, progress: "#39ff88", progressH: 2, selection: "#15803d" } },
  { name: "Soft pastel", note: "Pink, light, friendly",
    tweaks: { accent: "#ec4899", bg: "#fdf2f8", surface: "#ffffff", text: "#4a1d3d", muted: "#9d6b8c", fontHead: "DM Sans", fontBody: "DM Sans", radius: 24 },
    fx: { selection: "#f9a8d4", progress: "#ec4899", progressH: 3 } },
  { name: "Mono minimal", note: "Black on white, sharp",
    tweaks: { accent: "#111111", bg: "#ffffff", surface: "#f4f4f5", text: "#111111", muted: "#6b6b76", fontHead: "Inter", fontBody: "Inter", radius: 2 },
    fx: { progress: "#111111", progressH: 2, smooth: true } },
  { name: "Deep forest", note: "Green, calm, serif",
    tweaks: { accent: "#6ee7a8", bg: "#06201a", surface: "#0d3128", text: "#e8fff3", muted: "#8bbba5", fontHead: "DM Serif Display", fontBody: "Manrope", radius: 16 },
    fill: { kind: "gradient", color: "#0b3d2e", color2: "#06201a", angle: 150, motion: "zoom" }, fx: { vignette: 40, scrollbar: "#2f8f68" } },
];
