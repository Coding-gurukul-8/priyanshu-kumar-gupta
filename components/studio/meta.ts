import type { Design } from "@/lib/design";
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
  return n;
}
