import type { CompanyId, SitePage } from "./types";

/**
 * Design data: everything the Design Studio can change besides your content.
 * It lives inside PortfolioData (`design`), so it is saved in the same draft and published in the same
 * portfolio-data.json as the rest of your portfolio.
 *
 * Nothing here depends on how a theme was built: element rules and backdrops are plain CSS aimed at the
 * rendered page, so they work on every theme.
 */

export type Scope = "all" | CompanyId;

/** A fill: colour, gradient or picture (used for page backdrops). */
export interface Fill {
  kind: "none" | "color" | "gradient" | "image";
  color?: string;
  color2?: string;
  angle?: number;
  image?: string | null;
  fit?: "cover" | "contain" | "tile";
  /** CSS background-position, e.g. "center", "top", "20% 40%" */
  pos?: string;
  /** Darkening layer over the fill, 0–90 (%). Keeps text readable on a picture. */
  overlay?: number;
  /** Blur in px, 0–24 */
  blur?: number;
  /** Slow movement: a gentle zoom or a drifting gradient */
  motion?: "none" | "zoom" | "drift";
}

/** Colours, type, size and corner changes for one theme (or all of them). Only keys you set are applied. */
export interface Tweaks {
  accent?: string;
  bg?: string;
  surface?: string;
  text?: string;
  muted?: string;
  /** Corner radius in px for rounded boxes */
  radius?: number;
  /** Whole-site text/content size, 80–130 (%) */
  scale?: number;
  fontHead?: string;
  fontBody?: string;
  /** Stops CSS animations/transitions */
  calm?: boolean;
}

/** What you can do to any single element you pick on the page. */
export interface ElementStyle {
  hidden?: boolean;
  color?: string;
  bg?: string;
  bgImage?: string;
  bgFit?: "cover" | "contain" | "tile";
  overlay?: number;
  /** Size of this element and its contents, 50–200 (%) */
  scale?: number;
  weight?: number;
  align?: "left" | "center" | "right";
  radius?: number;
  padX?: number;
  padY?: number;
  opacity?: number;
  shadow?: "none" | "soft" | "strong" | "glow";
  borderColor?: string;
  borderWidth?: number;
  /** Frosted-glass blur behind the element, px */
  blur?: number;
  anim?: "none" | "fade" | "rise" | "zoom" | "slide";
  /** Replace the words of an element that holds only text (a heading, a label, a paragraph) */
  text?: string;
  font?: string;
  /** Letter spacing in 1/100 em, -5 to 40 */
  tracking?: number;
  caps?: "none" | "uppercase" | "lowercase" | "capitalize";
  /** Gradient-filled text, from → to */
  gradFrom?: string;
  gradTo?: string;
  hover?: "none" | "lift" | "grow" | "glow" | "tilt";
  /** Picture / colour filters, 0-100 grayscale, -180..180 hue turn, 40-160 brightness (%) */
  gray?: number;
  hue?: number;
  bright?: number;
}

export interface ElementRule {
  id: string;
  theme: CompanyId;
  page: SitePage;
  selector: string;
  label: string;
  style: ElementStyle;
}

export type BlockKind = "text" | "image" | "gallery" | "button" | "video" | "quote" | "spacer";

/** Something you add to a page that the theme did not have: text, a picture, a button, a video … */
export interface DesignBlock {
  id: string;
  theme: Scope;
  page: SitePage;
  place: "top" | "bottom";
  kind: BlockKind;
  heading?: string;
  text?: string;
  image?: string | null;
  images?: string[];
  link?: string;
  label?: string;
  align?: "left" | "center" | "right";
  width?: "narrow" | "normal" | "wide" | "full";
  radius?: number;
  bg?: string;
  color?: string;
  padY?: number;
  anim?: "none" | "fade" | "rise";
}

export type LayerKind = "image" | "text" | "shape";

/** A free-placed picture, piece of text or shape: drag, resize and rotate it anywhere on the page. */
export interface Layer {
  id: string;
  theme: Scope;
  page: SitePage | "all";
  kind: LayerKind;
  name?: string;
  /** left edge, % of page width */
  x: number;
  /** px from the top of the page (from the top of the screen when `fixed`) */
  y: number;
  /** width, % of page width */
  w: number;
  rot: number;
  /** 0-100 */
  opacity?: number;
  fixed?: boolean;
  hidden?: boolean;
  flip?: boolean;
  src?: string | null;
  radius?: number;
  text?: string;
  color?: string;
  color2?: string;
  size?: number;
  weight?: number;
  font?: string;
  shape?: "rect" | "circle";
  /** shape height / width */
  ratio?: number;
  angle?: number;
  blur?: number;
  shadow?: "none" | "soft" | "strong" | "glow";
  blend?: "normal" | "multiply" | "screen" | "overlay" | "soft-light" | "difference";
  anim?: "none" | "float" | "spin" | "pulse" | "sway";
  link?: string;
}

/** Whole-site effects. Each is optional; an empty value means off. */
export interface Effects {
  progress?: string;
  progressH?: number;
  glow?: string;
  glowSize?: number;
  grain?: number;
  vignette?: number;
  selection?: string;
  scrollbar?: string;
  smooth?: boolean;
}

/** A named snapshot of how the site looks (everything except added blocks). */
export interface SavedLook {
  id: string;
  name: string;
  tweaks: Design["tweaks"];
  backdrops: Design["backdrops"];
  rules: ElementRule[];
  layers: Layer[];
  fx: Effects;
  customCss: string;
}

export interface Design {
  /** Show the Edit bar to visitors of the published site. You always see it with ?edit=1 or a draft. */
  editButton: boolean;
  /** Where the Edit bar sits in the page */
  editPlace: "footer" | "header";
  tweaks: Partial<Record<Scope, Tweaks>>;
  /** key = `${scope}:${page|*}` */
  backdrops: Record<string, Fill>;
  rules: ElementRule[];
  blocks: DesignBlock[];
  layers: Layer[];
  fx: Effects;
  looks: SavedLook[];
  customCss: string;
}

export const defaultDesign = (): Design => ({
  editButton: true,
  editPlace: "footer",
  tweaks: {},
  backdrops: {},
  rules: [],
  blocks: [],
  layers: [],
  fx: {},
  looks: [],
  customCss: "",
});

export function mergeDesign(base: Design, partial: Partial<Design> | null | undefined): Design {
  if (!partial || typeof partial !== "object") return base;
  return {
    editButton: typeof partial.editButton === "boolean" ? partial.editButton : base.editButton,
    editPlace: partial.editPlace === "header" || partial.editPlace === "footer" ? partial.editPlace : base.editPlace,
    tweaks: { ...base.tweaks, ...(partial.tweaks ?? {}) },
    backdrops: { ...base.backdrops, ...(partial.backdrops ?? {}) },
    rules: Array.isArray(partial.rules) ? partial.rules : base.rules,
    blocks: Array.isArray(partial.blocks) ? partial.blocks : base.blocks,
    layers: Array.isArray(partial.layers) ? partial.layers : base.layers,
    fx: partial.fx && typeof partial.fx === "object" ? partial.fx : base.fx,
    looks: Array.isArray(partial.looks) ? partial.looks : base.looks,
    customCss: typeof partial.customCss === "string" ? partial.customCss : base.customCss,
  };
}

/* ── lookups ─────────────────────────────────────────────────────────────── */

export const backdropKey = (scope: Scope, page: SitePage | "*") => `${scope}:${page}`;

/** Most specific backdrop wins: this theme + page, all themes + page, this theme, all themes. */
export function resolveBackdrop(d: Design, theme: CompanyId, page: SitePage): Fill | null {
  const order = [backdropKey(theme, page), backdropKey("all", page), backdropKey(theme, "*"), backdropKey("all", "*")];
  for (const k of order) {
    const f = d.backdrops[k];
    if (f) return f.kind === "none" ? null : f;
  }
  return null;
}

/** Settings for a theme: its own keys win over "all themes". */
export function resolveTweaks(d: Design, theme: CompanyId): Tweaks {
  const out: Tweaks = {};
  for (const src of [d.tweaks.all, d.tweaks[theme]]) {
    if (!src) continue;
    (Object.keys(src) as (keyof Tweaks)[]).forEach((k) => {
      const v = src[k];
      if (v !== undefined && v !== "" && v !== null) (out as Record<string, unknown>)[k] = v;
    });
  }
  return out;
}

/* ── fonts ───────────────────────────────────────────────────────────────── */

export const FONTS: { name: string; kind: "sans" | "serif" | "mono" | "script" }[] = [
  { name: "Inter", kind: "sans" }, { name: "Poppins", kind: "sans" }, { name: "Space Grotesk", kind: "sans" },
  { name: "Montserrat", kind: "sans" }, { name: "Raleway", kind: "sans" }, { name: "Outfit", kind: "sans" },
  { name: "Sora", kind: "sans" }, { name: "Manrope", kind: "sans" }, { name: "DM Sans", kind: "sans" },
  { name: "Archivo", kind: "sans" }, { name: "Oswald", kind: "sans" }, { name: "Bebas Neue", kind: "sans" },
  { name: "Playfair Display", kind: "serif" }, { name: "DM Serif Display", kind: "serif" },
  { name: "Lora", kind: "serif" }, { name: "Merriweather", kind: "serif" },
  { name: "JetBrains Mono", kind: "mono" }, { name: "Fira Code", kind: "mono" }, { name: "Space Mono", kind: "mono" },
  { name: "Caveat", kind: "script" }, { name: "Pacifico", kind: "script" }, { name: "Dancing Script", kind: "script" },
];

const fallback = (name: string) => {
  const k = FONTS.find((f) => f.name === name)?.kind ?? "sans";
  return k === "serif" ? "serif" : k === "mono" ? "monospace" : k === "script" ? "cursive" : "sans-serif";
};
export const fontStack = (name: string) => `'${name}', ${fallback(name)}`;
export const fontHref = (name: string) =>
  `https://fonts.googleapis.com/css2?family=${encodeURIComponent(name).replace(/%20/g, "+")}:wght@400;500;600;700;800&display=swap`;

/* ── CSS generation ──────────────────────────────────────────────────────── */

/** Strips anything that could close a rule or a string early. */
const safe = (s: string) => s.replace(/[{}<>;\\]/g, "").trim();
/** Selectors keep child combinators (>) but lose anything that could open or close a rule. */
const safeSel = (s: string) => s.replace(/[{};\\<]/g, "").replace(/\s+/g, " ").trim();
const url = (u: string) => `url("${u.replace(/["\\\n\r]/g, "")}")`;

/** background-* declarations for a Fill (no overlay/blur; those need their own layers). */
export function fillDecl(f: Fill): string {
  if (f.kind === "color" && f.color) return `background-color:${safe(f.color)};`;
  if (f.kind === "gradient") return `background-image:linear-gradient(${Math.round(f.angle ?? 135)}deg,${safe(f.color || "#111")},${safe(f.color2 || "#444")});`;
  if (f.kind === "image" && f.image) {
    const fit = f.fit ?? "cover";
    const size = fit === "tile" ? "auto" : fit;
    return `background-image:${url(f.image)};background-size:${size};background-position:${safe(f.pos || "center")};background-repeat:${fit === "tile" ? "repeat" : "no-repeat"};`;
  }
  return "";
}

export const SHADOW: Record<NonNullable<ElementStyle["shadow"]>, string> = {
  none: "none",
  soft: "0 10px 30px -12px rgba(0,0,0,.45)",
  strong: "0 24px 60px -16px rgba(0,0,0,.7)",
  glow: "0 0 42px -4px var(--accent, #8b8ff0)",
};
// "backwards" (not "both"): after the entrance the element goes back to its own transform
const ANIM: Record<NonNullable<ElementStyle["anim"]>, string> = {
  none: "",
  fade: "pf-in-fade .8s ease backwards",
  rise: "pf-in-rise .8s cubic-bezier(.16,1,.3,1) backwards",
  zoom: "pf-in-zoom .8s cubic-bezier(.16,1,.3,1) backwards",
  slide: "pf-in-slide .8s cubic-bezier(.16,1,.3,1) backwards",
};

export function elementDecl(s: ElementStyle): string {
  let c = "";
  if (s.hidden) return "display:none!important;";
  if (s.color) c += `color:${safe(s.color)}!important;`;
  if (s.bg || s.bgImage) {
    const layers: string[] = [];
    const sizes: string[] = [];
    if (s.bgImage) {
      const ov = Math.max(0, Math.min(90, s.overlay ?? 0)) / 100;
      if (ov > 0) { layers.push(`linear-gradient(rgba(0,0,0,${ov}),rgba(0,0,0,${ov}))`); sizes.push("auto"); }
      layers.push(url(s.bgImage));
      sizes.push(s.bgFit === "tile" ? "auto" : s.bgFit ?? "cover");
    }
    const isGrad = !!s.bg && /gradient/i.test(s.bg);
    if (isGrad) { layers.push(safe(s.bg!)); sizes.push("auto"); }
    if (layers.length) {
      c += `background-image:${layers.join(",")}!important;background-size:${sizes.join(",")}!important;background-position:center!important;background-repeat:${s.bgFit === "tile" ? "repeat" : "no-repeat"}!important;`;
    }
    if (s.bg && !isGrad) c += `background-color:${safe(s.bg)}!important;`;
  }
  if (s.scale && s.scale !== 100) c += `zoom:${(s.scale / 100).toFixed(3)}!important;`;
  if (s.weight) c += `font-weight:${s.weight}!important;`;
  if (s.align) c += `text-align:${s.align}!important;`;
  if (typeof s.radius === "number") c += `border-radius:${s.radius}px!important;overflow:hidden;`;
  if (typeof s.padX === "number") c += `padding-left:${s.padX}px!important;padding-right:${s.padX}px!important;`;
  if (typeof s.padY === "number") c += `padding-top:${s.padY}px!important;padding-bottom:${s.padY}px!important;`;
  if (typeof s.opacity === "number" && s.opacity < 100) c += `opacity:${(s.opacity / 100).toFixed(2)}!important;`;
  if (s.shadow) c += `box-shadow:${SHADOW[s.shadow]}!important;`;
  if (s.borderColor && (s.borderWidth ?? 0) > 0) c += `border:${s.borderWidth}px solid ${safe(s.borderColor)}!important;`;
  if (s.blur) c += `backdrop-filter:blur(${s.blur}px)!important;-webkit-backdrop-filter:blur(${s.blur}px)!important;`;
  if (s.anim && s.anim !== "none") c += `animation:${ANIM[s.anim]}!important;`;
  if (s.font) c += `font-family:${fontStack(s.font)}!important;`;
  if (typeof s.tracking === "number") c += `letter-spacing:${(s.tracking / 100).toFixed(2)}em!important;`;
  if (s.caps && s.caps !== "none") c += `text-transform:${s.caps}!important;`;
  if (s.gradFrom && s.gradTo) c += `background-image:linear-gradient(90deg,${safe(s.gradFrom)},${safe(s.gradTo)})!important;-webkit-background-clip:text!important;background-clip:text!important;-webkit-text-fill-color:transparent!important;color:transparent!important;`;
  const f: string[] = [];
  if (typeof s.gray === "number" && s.gray > 0) f.push(`grayscale(${s.gray}%)`);
  if (typeof s.hue === "number" && s.hue !== 0) f.push(`hue-rotate(${s.hue}deg)`);
  if (typeof s.bright === "number" && s.bright !== 100) f.push(`brightness(${s.bright}%)`);
  if (f.length) c += `filter:${f.join(" ")}!important;`;
  if (s.hover && s.hover !== "none") c += "transition:transform .28s cubic-bezier(.16,1,.3,1),box-shadow .28s ease!important;";
  return c;
}

const HOVER: Record<NonNullable<ElementStyle["hover"]>, string> = {
  none: "",
  lift: "transform:translateY(-6px)!important;box-shadow:0 20px 44px -14px rgba(0,0,0,.6)!important;",
  grow: "transform:scale(1.045)!important;",
  glow: "box-shadow:0 0 38px -2px var(--accent,#8b8ff0)!important;",
  tilt: "transform:perspective(700px) rotateX(4deg) rotateY(-5deg) scale(1.02)!important;",
};

export const hasStyle = (s: ElementStyle) => Object.values(s).some((v) => v !== undefined && v !== "" && v !== false && v !== "none");

/** One style sheet for everything: colours, fonts, size, corners, backdrop layer, element rules, custom CSS. */
export function buildCss(d: Design, theme: CompanyId, page: SitePage, fill: Fill | null): string {
  const t = resolveTweaks(d, theme);
  const root = `html[data-theme="${theme}"]`;
  let css = "";

  // variables: themes built on var(--…) (Meta, Amazon, Adobe's surfaces) follow them
  let vars = "";
  if (t.accent) vars += `--accent:${safe(t.accent)}!important;--accent-4:${safe(t.accent)}!important;`;
  if (t.bg) vars += `--bg:${safe(t.bg)}!important;`;
  if (t.surface) vars += `--surface:${safe(t.surface)}!important;--surface-2:${safe(t.surface)}!important;`;
  if (t.text) vars += `--text:${safe(t.text)}!important;`;
  if (t.muted) vars += `--text-muted:${safe(t.muted)}!important;`;
  if (t.fontHead) vars += `--font-display:${fontStack(t.fontHead)}!important;`;
  if (t.fontBody) vars += `--font-body:${fontStack(t.fontBody)}!important;`;
  if (t.scale && t.scale !== 100) vars += `font-size:${t.scale}%!important;`;
  if (vars) css += `${root}{${vars}}\n`;

  // Bash Mode keeps its accent on its own wrapper
  if (t.accent) css += `${root} .bs-root{--ac:${safe(t.accent)}!important;}\n`;

  // fonts reach text that does not read the variables
  const site = `${root} [data-pf-site]`;
  if (t.fontBody) css += `${site} *:not(svg):not(svg *):not(code):not(pre):not(kbd){font-family:${fontStack(t.fontBody)}!important;}\n`;
  if (t.fontHead) css += `${site} :is(h1,h2,h3,h4,h5,h6,.font-display,[class*="font-display"]){font-family:${fontStack(t.fontHead)}!important;}\n`;

  // corners: every rounded box (not pills, not single-side rounding)
  if (typeof t.radius === "number") {
    css += `${site} [class*="rounded"]:not([class*="rounded-full"]):not([class*="rounded-none"]):not([class*="rounded-t"]):not([class*="rounded-b"]):not([class*="rounded-l"]):not([class*="rounded-r"]){border-radius:${t.radius}px!important;}\n`;
  }

  if (t.calm) css += `${root} *,${root} *::before,${root} *::after{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important;scroll-behavior:auto!important;}\n`;

  // a backdrop shows through the page: the theme's own full-page colour steps aside
  if (fill) {
    css += `${root} [data-pf-site]{position:relative;z-index:1;}\n`;
    css += `${root} [data-pf-root] > :first-child{background:transparent!important;background-image:none!important;}\n`;
    const blur = Math.max(0, Math.min(24, fill.blur ?? 0));
    css += `.pf-bd-base{${fillDecl(fill)}${blur ? `filter:blur(${blur}px);transform:scale(1.08);` : ""}}\n`;
    const ov = Math.max(0, Math.min(90, fill.overlay ?? 0)) / 100;
    if (ov > 0) css += `.pf-bd-ov{background:rgba(0,0,0,${ov});}\n`;
  }

  // element rules for this theme + page
  const pageSel = `${root}[data-pf-page="${page}"]`;
  for (const r of d.rules) {
    if (r.theme !== theme || r.page !== page) continue;
    const decl = elementDecl(r.style);
    if (decl) css += `${pageSel} ${safeSel(r.selector)}{${decl}}\n`;
    if (r.style.hover && HOVER[r.style.hover]) css += `${pageSel} ${safeSel(r.selector)}:hover{${HOVER[r.style.hover]}}\n`;
  }

  // whole-site effects that are plain CSS
  const fx = d.fx;
  if (fx.selection) css += `${root} ::selection{background:${safe(fx.selection)};color:#fff;}\n`;
  if (fx.scrollbar) css += `${root}{scrollbar-color:${safe(fx.scrollbar)} transparent;}\n${root} ::-webkit-scrollbar{width:11px;height:11px;}\n${root} ::-webkit-scrollbar-thumb{background:${safe(fx.scrollbar)};border-radius:8px;border:2px solid transparent;background-clip:padding-box;}\n${root} ::-webkit-scrollbar-track{background:transparent;}\n`;
  if (fx.smooth) css += `${root}{scroll-behavior:smooth;}\n`;

  if (d.customCss.trim()) css += `/* custom */\n${d.customCss.replace(/<\/?style[^>]*>/gi, "")}\n`;
  return css;
}

export const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/* ── immutable update helpers (an undefined / empty / false value removes the key) ── */

const clean = <T extends object>(cur: T, patch: Partial<T>): T => {
  const out = { ...cur } as Record<string, unknown>;
  (Object.keys(patch) as (keyof T)[]).forEach((k) => {
    const v = patch[k] as unknown;
    if (v === undefined || v === "" || v === false || v === null) delete out[k as string];
    else out[k as string] = v;
  });
  return out as T;
};

export function patchTweaks(d: Design, scope: Scope, patch: Partial<Tweaks>): Design {
  const next = clean(d.tweaks[scope] ?? {}, patch);
  const tweaks = { ...d.tweaks };
  if (Object.keys(next).length) tweaks[scope] = next; else delete tweaks[scope];
  return { ...d, tweaks };
}

export function patchFill(d: Design, key: string, patch: Partial<Fill>): Design {
  const next = clean<Fill>(d.backdrops[key] ?? { kind: "none" }, patch);
  return { ...d, backdrops: { ...d.backdrops, [key]: { ...next, kind: next.kind ?? "none" } } };
}

export function clearFill(d: Design, key: string): Design {
  const backdrops = { ...d.backdrops };
  delete backdrops[key];
  return { ...d, backdrops };
}

export function patchRule(d: Design, theme: CompanyId, page: SitePage, selector: string, label: string, patch: Partial<ElementStyle>): Design {
  const idx = d.rules.findIndex((r) => r.theme === theme && r.page === page && r.selector === selector);
  const style = clean<ElementStyle>(idx >= 0 ? d.rules[idx].style : {}, patch);
  const rules = [...d.rules];
  if (!hasStyle(style)) { if (idx >= 0) rules.splice(idx, 1); }
  else if (idx >= 0) rules[idx] = { ...rules[idx], style };
  else rules.push({ id: newId(), theme, page, selector, label, style });
  return { ...d, rules };
}

export const ruleFor = (d: Design, theme: CompanyId, page: SitePage, selector: string): ElementStyle =>
  d.rules.find((r) => r.theme === theme && r.page === page && r.selector === selector)?.style ?? {};
