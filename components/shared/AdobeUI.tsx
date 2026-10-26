"use client";

/*
 * Adobe theme building blocks (v49): Creative-Cloud-style nav with search and app launcher, the hero
 * "artboard" art, a typed Firefly prompt, app cards, a Files browser, the footer with the lite switch,
 * and an artboard gallery with zoom. Layout that has to be exact lives in `.ad-*` rules in globals.css.
 */

import { CSSProperties, ReactNode, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion, useScroll } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { useDetail } from "@/lib/DetailContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { setLiteSetting, useLite, useLiteSetting } from "@/lib/useLite";
import { tileKey, useTileImages } from "@/lib/useTileImages";
import { Project, SitePage, ThemePhoto } from "@/lib/types";
import { ProjectThumb } from "./Avatar";
import { DetailLink } from "./DetailModal";
import { Reveal } from "./Reveal";
import { SocialIcon } from "./SocialIcon";
import { AdobeMark, APPS, AppIcon, codeOf } from "./AdobeBits";
import { ok, projectLink, stripName, useSocials } from "@/components/pages/common";

const muted = { color: "var(--text-muted)" } as const;
const EASE = [0.16, 1, 0.3, 1] as const;
const colorVar = (c: string) => ({ "--c": c } as CSSProperties);
const titleOf = (p: Project) => stripName(p.title).split("—")[0].trim();

/* ── small icons ─────────────────────────────────────────────────────────────────────────── */
export type IcoName = "search" | "apps" | "spark" | "grid" | "list" | "check" | "close" | "plus" | "minus";
export function Ico({ n, size = 18 }: { n: IcoName; size?: number }) {
  const s = { width: size, height: size, viewBox: "0 0 24 24", "aria-hidden": true } as const;
  const line = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  switch (n) {
    case "search": return <svg {...s} {...line}><circle cx="11" cy="11" r="6.5" /><path d="M16 16l5 5" /></svg>;
    case "apps": return <svg {...s} fill="currentColor">{[4, 12, 20].flatMap((x) => [4, 12, 20].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.9" />))}</svg>;
    case "spark": return <svg {...s} fill="currentColor"><path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z" /></svg>;
    case "grid": return <svg {...s} fill="currentColor"><rect x="3" y="3" width="8" height="8" rx="1.5" /><rect x="13" y="3" width="8" height="8" rx="1.5" /><rect x="3" y="13" width="8" height="8" rx="1.5" /><rect x="13" y="13" width="8" height="8" rx="1.5" /></svg>;
    case "list": return <svg {...s} {...line}><path d="M4 6h16M4 12h16M4 18h16" /></svg>;
    case "check": return <svg {...s} {...line} strokeWidth={2.6}><path d="M5 12.5l4.5 4.5L19 7" /></svg>;
    case "close": return <svg {...s} {...line}><path d="M6 6l12 12M18 6L6 18" /></svg>;
    case "plus": return <svg {...s} {...line}><path d="M12 5v14M5 12h14" /></svg>;
    default: return <svg {...s} {...line}><path d="M5 12h14" /></svg>;
  }
}

/* ═════════════════════════════════ NAV ═════════════════════════════════ */
const NAV: { label: string; page: SitePage }[] = [
  { label: "About", page: "about" }, { label: "Tools", page: "skills" }, { label: "Files", page: "projects" }, { label: "Contact", page: "contact" },
];

function SearchPanel({ close }: { close: () => void }) {
  const { data: { projects, skills } } = usePortfolioData();
  const { openProject } = useDetail();
  const { openPage } = useApp();
  const [q, setQ] = useState("");

  const hits = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [] as { key: string; label: string; sub: string; run: () => void }[];
    const files = projects
      .filter((p) => [p.title, p.description, ...(p.tags ?? [])].join(" ").toLowerCase().includes(s))
      .slice(0, 5)
      .map((p) => ({ key: `p${p.id}`, label: titleOf(p), sub: ["File", p.year].filter(Boolean).join(" · "), run: () => openProject(p.id) }));
    const apps = skills
      .filter((k) => [k.title, k.description, ...(k.tags ?? [])].join(" ").toLowerCase().includes(s))
      .slice(0, 3)
      .map((k) => ({ key: `s${k.id}`, label: k.title, sub: "App · Tools", run: () => openPage("skills") }));
    return [...files, ...apps];
  }, [q, projects, skills, openProject, openPage]);

  const run = (i: number) => { hits[i]?.run(); close(); };

  return (
    <div className="ad-pop w-[min(92vw,26rem)] p-2" role="dialog" aria-label="Search">
      <div className="flex items-center gap-2 px-3 h-10 rounded-lg" style={{ background: "#1a1a1a", border: "1px solid #4a4a4a" }}>
        <Ico n="search" size={16} />
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search files and tools"
          onKeyDown={(e) => { if (e.key === "Enter") run(0); }}
          className="flex-1 min-w-0 bg-transparent outline-none text-sm" aria-label="Search files and tools" />
      </div>
      {q.trim() !== "" && (
        <ul className="mt-2 max-h-72 overflow-y-auto">
          {hits.length === 0 && <li className="px-3 py-3 text-sm" style={muted}>No files or tools match “{q.trim()}”.</li>}
          {hits.map((h, i) => (
            <li key={h.key}>
              <button type="button" onClick={() => run(i)} className="w-full text-left px-3 py-2 rounded-lg cursor-pointer hover:bg-white/5 flex items-center justify-between gap-3">
                <span className="text-sm font-semibold truncate">{h.label}</span>
                <span className="text-[11px] shrink-0" style={muted}>{h.sub}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function AppsPanel({ close }: { close: () => void }) {
  const { data: { skills } } = usePortfolioData();
  const { tileImg } = useTileImages();
  const { openPage } = useApp();
  const go = (p: SitePage) => { openPage(p); close(); };
  return (
    <div className="ad-pop w-[min(92vw,22rem)] p-4" role="dialog" aria-label="Apps">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] mb-3" style={muted}>Creative Cloud apps</p>
      <div className="grid grid-cols-3 gap-2 mb-4">
        {skills.slice(0, 9).map((s, i) => (
          <motion.button key={s.id} type="button" onClick={() => go("skills")}
            initial={{ opacity: 0, y: 8, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: i * 0.03, duration: 0.25 }}
            className="flex flex-col items-center gap-1.5 p-2 rounded-lg cursor-pointer hover:bg-white/5">
            <AppIcon code={codeOf(s.title)} pic={tileImg(tileKey.skill(s.id))} i={i} size={48} />
            <span className="text-[11px] font-semibold text-center leading-tight line-clamp-2">{s.title}</span>
          </motion.button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 pt-3 border-t" style={{ borderColor: "#3d3d3d" }}>
        {NAV.map((n) => <button key={n.page} type="button" onClick={() => go(n.page)} className="ad-btn ghost sm">{n.label}</button>)}
      </div>
    </div>
  );
}

export function AdobeNav({ mobileRow = false }: { mobileRow?: boolean }) {
  const { page, openPage, openGame, switchCompany } = useApp();
  const { data: { profile } } = usePortfolioData();
  const lite = useLite();
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const [panel, setPanel] = useState<null | "search" | "apps">(null);

  useEffect(() => {
    if (!panel) return;
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") setPanel(null); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [panel]);

  const iconBtn = "w-9 h-9 rounded-full grid place-items-center cursor-pointer hover:bg-white/10 transition-colors";
  return (
    <nav className="sticky top-0 z-[300] border-b backdrop-blur" aria-label="Main" style={{ borderColor: "var(--border)", background: "color-mix(in srgb,var(--bg) 88%,transparent)" }}>
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-2">
        <button type="button" onClick={() => openPage("home")} aria-label="Home" className="flex items-center gap-2.5 cursor-pointer">
          <AdobeMark size={28} />
          <span className="font-extrabold tracking-tight">{profile.firstName}</span>
          <span className="hidden md:inline text-xs font-semibold pl-3 ml-0.5 border-l" style={{ ...muted, borderColor: "var(--border)" }}>Creative Cloud</span>
        </button>
        <div className="hidden sm:flex items-center gap-1 ml-4">
          {NAV.map((n) => (
            <button key={n.page} type="button" onClick={() => openPage(n.page)} aria-current={page === n.page ? "page" : undefined}
              className="relative h-14 px-3 text-sm font-semibold cursor-pointer transition-colors hover:text-white"
              style={{ color: page === n.page ? "#fff" : "var(--text-muted)" }}>
              {n.label}
              {page === n.page && <motion.span layoutId="ad-nav-ul" className="absolute inset-x-3 bottom-0 h-[2px]" style={{ background: "#fa0f00" }} />}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-1">
          <button type="button" className={iconBtn} aria-label="Search" aria-expanded={panel === "search"} onClick={() => setPanel(panel === "search" ? null : "search")}><Ico n="search" /></button>
          <button type="button" className={iconBtn} aria-label="Apps" aria-expanded={panel === "apps"} onClick={() => setPanel(panel === "apps" ? null : "apps")}><Ico n="apps" /></button>
          <button type="button" onClick={openGame} aria-label="Play a game" className={iconBtn}>🎮</button>
          <button type="button" onClick={switchCompany} className="ml-1 text-xs font-bold border rounded-full px-3 py-2 cursor-pointer hover:bg-white/10 transition-colors" style={{ borderColor: "var(--border)" }}>↺ Switch</button>
          <button type="button" onClick={() => openPage("contact")} className="ad-btn sm ml-1 hidden md:inline-flex">Hire me</button>
        </div>
        {panel && <button type="button" aria-label="Close panel" tabIndex={-1} className="fixed inset-0 z-[390] cursor-default" onClick={() => setPanel(null)} />}
        <AnimatePresence>
          {panel === "search" && (
            <motion.div key="s" initial={{ opacity: 0, scale: 0.96, y: -6 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.16 }}
              className="absolute inset-0 pointer-events-none z-[400]"><div className="pointer-events-auto"><SearchPanel close={() => setPanel(null)} /></div></motion.div>
          )}
          {panel === "apps" && (
            <motion.div key="a" initial={{ opacity: 0, scale: 0.96, y: -6 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.16 }}
              className="absolute inset-0 pointer-events-none z-[400]"><div className="pointer-events-auto"><AppsPanel close={() => setPanel(null)} /></div></motion.div>
          )}
        </AnimatePresence>
      </div>
      {mobileRow && (
        <div className="sm:hidden flex gap-5 px-4 pb-2 overflow-x-auto text-sm font-semibold no-scrollbar">
          {NAV.map((n) => <button key={n.page} type="button" onClick={() => openPage(n.page)} className="whitespace-nowrap cursor-pointer" style={{ color: page === n.page ? "#fff" : "var(--text-muted)" }}>{n.label}</button>)}
        </div>
      )}
      {!lite && !reduce && (
        <motion.span aria-hidden className="absolute left-0 -bottom-px h-[2px] w-full origin-left pointer-events-none"
          style={{ scaleX: scrollYProgress, background: "linear-gradient(90deg,#fa0f00,#ff4d9d,#7a5cff,#31a8ff)" }} />
      )}
    </nav>
  );
}

/* ═════════════════════════════ HERO ART ═════════════════════════════ */
/** An artboard around the photo: rulers, selection handles, a pen-tool curve that draws itself, two app icons, a layers panel and a live cursor. */
export function AdobeHeroArt({ children }: { children: ReactNode }) {
  const { data: { profile } } = usePortfolioData();
  const lite = useLite();
  const reduce = useReducedMotion();
  const still = lite || !!reduce;
  const role = profile.role.split(/[·|,]/)[0].trim() || "Creator";
  const draw = (delay: number) => (still ? {} : { initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { duration: 1.7, delay, ease: "easeInOut" as const } });
  const fade = (delay: number) => (still ? {} : { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.5, delay } });
  const handles = ["tl", "tr", "bl", "br", "tm", "bm", "ml", "mr"];
  return (
    <div className="ad-art">
      <span className="ad-ruler-x" aria-hidden />
      <span className="ad-ruler-y" aria-hidden />
      <div className="ad-frame">
        <div className="ad-pic">{children}</div>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 2, pointerEvents: "none", overflow: "visible" }}>
          <defs>
            <linearGradient id="adArtG" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="0">
              <stop offset="0" stopColor="#ff4d9d" /><stop offset=".4" stopColor="#ff9a00" /><stop offset=".7" stopColor="#7a5cff" /><stop offset="1" stopColor="#31a8ff" />
            </linearGradient>
          </defs>
          <motion.path d="M6 80 C26 18 58 104 94 24" fill="none" stroke="url(#adArtG)" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" {...draw(0.9)} />
          <motion.g {...fade(2.4)}>
            <path d="M6 80 L26 18 M94 24 L58 104" stroke="#4b9dff" strokeWidth="1" vectorEffect="non-scaling-stroke" fill="none" />
            <circle cx="26" cy="18" r="1.5" fill="#fff" stroke="#4b9dff" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <circle cx="58" cy="104" r="1.5" fill="#fff" stroke="#4b9dff" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <rect x="4.4" y="78.4" width="3.2" height="3.2" fill="#fff" stroke="#4b9dff" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <rect x="92.4" y="22.4" width="3.2" height="3.2" fill="#4b9dff" stroke="#4b9dff" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          </motion.g>
        </svg>
        {handles.map((h) => <span key={h} className={`ad-h ${h}`} aria-hidden />)}
        <span className="ad-dim" style={{ left: "auto", right: 0, transform: "none" }}>1080 × 1080 px</span>
      </div>

      <span className="ad-float" aria-hidden style={{ position: "absolute", right: -4, top: 4, zIndex: 5 }}><AppIcon code="Ps" i={0} size={46} /></span>
      <span className="ad-float d2" aria-hidden style={{ position: "absolute", right: -10, top: "52%", zIndex: 5 }}><AppIcon code="Ai" i={1} size={40} /></span>

      <div className="ad-layers" aria-hidden>
        <b>Layers</b>
        <div className="on"><i style={{ background: APPS[0].color }} />{profile.firstName} · portrait</div>
        <div><i style={{ background: APPS[1].color }} />{role}</div>
        <div><i style={{ background: "#4a4a4a" }} />Background</div>
      </div>

      <div className="ad-cursor" aria-hidden>
        <svg width="18" height="18" viewBox="0 0 18 18"><path d="M2 1l13 7-6 1.6L6.6 16z" fill="#fa0f00" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" /></svg>
        <span>{profile.firstName}</span>
      </div>
    </div>
  );
}

/* ═════════════════════════════ FIREFLY PROMPT ═════════════════════════════ */
export function FireflyPrompt({ phrases, onGenerate }: { phrases: string[]; onGenerate: () => void }) {
  const reduce = useReducedMotion();
  const [st, setSt] = useState({ i: 0, n: 0, del: false });

  useEffect(() => {
    if (reduce || phrases.length === 0) return;
    const full = phrases[st.i % phrases.length];
    let t: ReturnType<typeof setTimeout>;
    if (!st.del && st.n < full.length) t = setTimeout(() => setSt((s) => ({ ...s, n: s.n + 1 })), 55);
    else if (!st.del) t = setTimeout(() => setSt((s) => ({ ...s, del: true })), 1700);
    else if (st.n > 0) t = setTimeout(() => setSt((s) => ({ ...s, n: s.n - 1 })), 24);
    else t = setTimeout(() => setSt((s) => ({ i: s.i + 1, n: 0, del: false })), 260);
    return () => clearTimeout(t);
  }, [st, reduce, phrases]);

  const text = reduce || phrases.length === 0 ? (phrases[0] ?? "") : phrases[st.i % phrases.length].slice(0, st.n);
  return (
    <div className="flex items-center gap-2 rounded-full pl-4 pr-1.5 py-1.5 max-w-xl" style={{ background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.2)" }}>
      <span style={{ color: "#ff9a00" }}><Ico n="spark" size={18} /></span>
      <span className="sr-only">{phrases.join(", ")}</span>
      <span aria-hidden className="text-sm sm:text-base flex-1 min-w-0 truncate" style={{ color: "#e6e6e6" }}>
        <span style={{ color: "#8e8e8e" }}>Prompt · </span>{text}{!reduce && <span className="ad-caret" />}
      </span>
      <button type="button" className="ad-btn sm shrink-0" onClick={onGenerate}>Generate</button>
    </div>
  );
}

/* ═════════════════════════════ HEADINGS, MARQUEE, APP CARDS ═════════════════════════════ */
export function AdobeHead({ eyebrow, title, right }: { eyebrow?: string; title: string; right?: ReactNode }) {
  return (
    <Reveal className="flex items-end justify-between gap-4 mb-7">
      <div>
        {eyebrow && <p className="text-[11px] font-bold uppercase tracking-[0.18em] mb-2" style={muted}>{eyebrow}</p>}
        <h2 className="font-display font-extrabold tracking-tight text-3xl sm:text-4xl">{title}</h2>
        <span className="block mt-3 h-[3px] w-14 rounded" style={{ background: "linear-gradient(90deg,#fa0f00,#ff9a00)" }} />
      </div>
      {right}
    </Reveal>
  );
}

export function AppMarquee() {
  const { data: { skills } } = usePortfolioData();
  const { tileImg } = useTileImages();
  if (!skills.length) return null;
  const row = (k: number) => (
    <div key={k} className={`flex shrink-0 items-center gap-10 pr-10 ${k ? "ad-dup" : ""}`}>
      {skills.map((s, i) => (
        <span key={s.id} className="flex items-center gap-3 whitespace-nowrap">
          <AppIcon code={codeOf(s.title)} pic={tileImg(tileKey.skill(s.id))} i={i} size={34} />
          <span className="text-sm font-bold" style={muted}>{s.title}</span>
        </span>
      ))}
    </div>
  );
  return (
    <div className="ad-marq-wrap overflow-hidden py-5 border-y" aria-hidden style={{ borderColor: "var(--border)" }}>
      <div className="ad-marquee">{[0, 1].map(row)}</div>
    </div>
  );
}

export function AppCards({ action = true }: { action?: boolean }) {
  const { data: { skills } } = usePortfolioData();
  const { tileImg } = useTileImages();
  const { openPage } = useApp();
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {skills.map((s, i) => {
        const a = APPS[i % APPS.length];
        return (
          <Reveal key={s.id} delay={i * 0.05} className="h-full">
            <div className="ad-card p-5 h-full flex flex-col" style={colorVar(a.color)}>
              <div className="flex items-start justify-between gap-3 mb-4">
                <AppIcon code={codeOf(s.title)} pic={tileImg(tileKey.skill(s.id))} i={i} size={56} />
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold" style={{ color: "#4bd6a0" }}><Ico n="check" size={12} />Installed</span>
              </div>
              <h3 className="font-bold text-lg leading-tight mb-1">{s.title}</h3>
              <p className="text-sm mb-4 line-clamp-2" style={muted}>{s.description}</p>
              <div className="flex flex-wrap gap-1.5 mb-5">
                {s.tags.slice(0, 4).map((t) => (
                  <span key={t} className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2 py-1 rounded" style={{ background: "var(--surface-2)" }}>
                    <span className="w-2 h-2 rounded-sm" style={{ background: a.color }} />{t}
                  </span>
                ))}
              </div>
              <div className="mt-auto flex items-center justify-between">
                {action ? <button type="button" onClick={() => openPage("skills")} className="ad-btn ghost sm" aria-label={`Open ${s.title}`}>Open</button> : <span />}
                <span className="text-[11px]" style={muted}>{s.tags.length} tool{s.tags.length === 1 ? "" : "s"}</span>
              </div>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}

/* ═════════════════════════════ FILES BROWSER ═════════════════════════════ */
type Sort = "recent" | "name";
const yearOf = (p: Project) => parseInt(p.year ?? "", 10) || 0;

export function FilesBrowser({ projects, limit, filters = false, links = false }: { projects: Project[]; limit?: number; filters?: boolean; links?: boolean }) {
  const lite = useLite();
  const [sort, setSort] = useState<Sort>("recent");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [q, setQ] = useState("");
  const [tag, setTag] = useState<string | null>(null);

  const tags = useMemo(() => {
    const m = new Map<string, number>();
    projects.forEach((p) => (p.tags ?? []).forEach((t) => m.set(t, (m.get(t) ?? 0) + 1)));
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([t]) => t);
  }, [projects]);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    let l = projects.map((p, idx) => ({ p, idx }));
    if (s) l = l.filter(({ p }) => [p.title, p.description, p.role ?? "", ...(p.tags ?? [])].join(" ").toLowerCase().includes(s));
    if (tag) l = l.filter(({ p }) => (p.tags ?? []).includes(tag));
    l.sort(sort === "name" ? (a, b) => titleOf(a.p).localeCompare(titleOf(b.p)) : (a, b) => yearOf(b.p) - yearOf(a.p) || a.idx - b.idx);
    return limit ? l.slice(0, limit) : l;
  }, [projects, q, tag, sort, limit]);

  const field = { background: "#2c2c2c", border: "1px solid #4a4a4a", color: "#f4f4f4" } as const;
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 mb-5">
        {filters && (
          <label className="flex items-center gap-2 h-9 px-3 rounded-lg flex-1 min-w-[12rem] max-w-sm" style={field}>
            <Ico n="search" size={15} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search files" aria-label="Search files" className="flex-1 min-w-0 bg-transparent outline-none text-sm" />
          </label>
        )}
        <div className="ml-auto flex items-center gap-2">
          <label className="text-xs flex items-center gap-2" style={muted}>Sort
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-9 rounded-lg px-2 text-sm cursor-pointer" style={field}>
              <option value="recent">Recent</option><option value="name">Name</option>
            </select>
          </label>
          <div role="group" aria-label="View" className="flex rounded-lg overflow-hidden" style={{ border: "1px solid #4a4a4a" }}>
            {([["grid", "Grid view"], ["list", "List view"]] as const).map(([v, label]) => (
              <button key={v} type="button" aria-label={label} aria-pressed={view === v} onClick={() => setView(v)} className="w-9 h-9 grid place-items-center cursor-pointer"
                style={{ background: view === v ? "#1473e6" : "#2c2c2c", color: view === v ? "#fff" : "#a8a8a8" }}><Ico n={v} size={16} /></button>
            ))}
          </div>
        </div>
      </div>

      {filters && tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6" role="group" aria-label="Filter by tag">
          {[null, ...tags].map((t) => (
            <button key={t ?? "all"} type="button" aria-pressed={tag === t} onClick={() => setTag(t)} className="text-xs font-semibold px-3 py-1.5 rounded-full cursor-pointer transition-colors"
              style={tag === t ? { background: "#fff", color: "#1a1a1a" } : { border: "1px solid var(--border)", color: "var(--text-muted)" }}>{t ?? "All"}</button>
          ))}
        </div>
      )}

      {list.length === 0 && <p className="py-10 text-center" style={muted}>No files match. Try another search or clear the tag.</p>}
      <div className={view === "grid" ? "grid sm:grid-cols-2 lg:grid-cols-3 gap-5" : "flex flex-col gap-3"}>
        <AnimatePresence mode="popLayout">
          {list.map(({ p, idx }, k) => (
            <motion.div key={p.id} layout={!lite} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.35, delay: Math.min(k, 6) * 0.04, ease: EASE }}>
              <FileCard p={p} idx={idx} list={view === "list"} links={links} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

function FileCard({ p, idx, list, links }: { p: Project; idx: number; list: boolean; links: boolean }) {
  const a = APPS[idx % APPS.length];
  const meta = [p.year ? `Edited ${p.year}` : "", p.role?.trim()].filter(Boolean).join(" · ");
  const open = ok(p.demo) ? "Open live ↗" : "Open ↗";
  const linkRow = links && (
    <div className="flex gap-4 text-xs font-bold">
      <a href={projectLink(p)} target="_blank" rel="noreferrer" style={{ color: "#4b9dff" }}>{open}</a>
      {ok(p.github) && <a href={p.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5"><SocialIcon name="GitHub" size={13} />Source ↗</a>}
    </div>
  );
  if (list) {
    return (
      <div className="ad-card ad-file flex items-center gap-4 p-3" style={colorVar(a.color)}>
        <DetailLink project={p.id} className="flex items-center gap-4 flex-1 min-w-0">
          <span className="relative block w-24 h-16 shrink-0 rounded-md overflow-hidden"><ProjectThumb title={titleOf(p)} image={p.image} className="absolute inset-0 ad-zoom" /></span>
          <span className="block min-w-0">
            <span className="flex items-center gap-2 mb-0.5"><AppIcon code={a.code} i={idx} size={20} /><span className="font-bold truncate">{titleOf(p)}</span></span>
            <span className="block text-xs truncate" style={muted}>{meta || p.description}</span>
          </span>
        </DetailLink>
        <div className="hidden sm:flex flex-wrap gap-1.5 max-w-[14rem] justify-end">{(p.tags ?? []).slice(0, 3).map((t) => <span key={t} className="text-[11px] font-semibold px-2 py-1 rounded" style={{ background: "var(--surface-2)" }}>{t}</span>)}</div>
        {linkRow && <div className="hidden md:block shrink-0">{linkRow}</div>}
      </div>
    );
  }
  return (
    <div className="ad-card ad-file overflow-hidden flex flex-col h-full" style={colorVar(a.color)}>
      <DetailLink project={p.id} className="block w-full">
        <span className="relative block aspect-[16/10] overflow-hidden">
          <ProjectThumb title={titleOf(p)} image={p.image} className="absolute inset-0 ad-zoom" />
          <span className="absolute left-3 bottom-3"><AppIcon code={a.code} i={idx} size={28} /></span>
          {p.status && <span className="absolute right-3 top-3 text-[10px] font-bold px-2 py-1 rounded" style={{ background: "rgba(0,0,0,.65)" }}>{p.status}</span>}
          <span className="ad-over absolute inset-0 grid place-items-center" style={{ background: "rgba(0,0,0,.45)" }}><span className="ad-btn sm">Open</span></span>
        </span>
        <span className="block p-4">
          <span className="block font-bold leading-snug mb-1">{titleOf(p)}</span>
          {meta && <span className="block text-xs" style={muted}>{meta}</span>}
          {links && <span className="block text-sm line-clamp-2 mt-2" style={muted}>{p.description}</span>}
        </span>
      </DetailLink>
      <div className="mt-auto px-4 pb-4 flex flex-col gap-3">
        <div className="flex flex-wrap gap-1.5">{(p.tags ?? []).slice(0, 3).map((t) => <span key={t} className="text-[11px] font-semibold px-2 py-1 rounded" style={{ background: "var(--surface-2)" }}>{t}</span>)}</div>
        {linkRow}
      </div>
    </div>
  );
}

/* ═════════════════════════════ SLIDER (proficiency) ═════════════════════════════ */
export function AdobeSlider({ name, value }: { name: string; value: number }) {
  const lite = useLite();
  const v = Math.min(100, Math.max(0, value));
  const anim = (extra: object) => (lite ? {} : { initial: { width: 0 }, whileInView: { width: `${v}%` }, viewport: { once: true }, transition: { duration: 0.9, ease: EASE }, ...extra });
  return (
    <div className="mb-4">
      <div className="flex justify-between text-sm mb-2"><span>{name}</span><span style={muted}>{v}</span></div>
      <div className="ad-slider" role="img" aria-label={`${name}: ${v} out of 100`}>
        <motion.div className="ad-slider-fill" style={lite ? { width: `${v}%` } : undefined} {...anim({})} />
        <motion.span className="ad-slider-thumb" style={{ left: lite ? `${v}%` : undefined }}
          {...(lite ? {} : { initial: { left: "0%" }, whileInView: { left: `${v}%` }, viewport: { once: true }, transition: { duration: 0.9, ease: EASE } })} />
      </div>
    </div>
  );
}

/* ═════════════════════════════ FOOTER ═════════════════════════════ */
function AdobeLiteSwitch() {
  const mode = useLiteSetting();
  const lite = useLite();
  const opts: [typeof mode, string][] = [["auto", "Auto"], ["on", "On"], ["off", "Off"]];
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs" role="group" aria-label="Lite mode">
      <span style={muted}>⚡ Lite mode{mode === "auto" ? (lite ? " (on for this device)" : " (off for this device)") : ""}</span>
      {opts.map(([v, l]) => (
        <button key={v} type="button" aria-pressed={mode === v} onClick={() => setLiteSetting(v)} className="px-3 py-1 rounded-full cursor-pointer font-semibold"
          style={{ background: mode === v ? "var(--ad-blue)" : "var(--surface-2)", color: mode === v ? "#fff" : "var(--text-muted)" }}>{l}</button>
      ))}
    </div>
  );
}

export function AdobeFooter({ phoneBar = false }: { phoneBar?: boolean }) {
  const { openPage, openGame, switchCompany } = useApp();
  const { data: { profile } } = usePortfolioData();
  const socials = useSocials();
  const link = "block py-1 text-[13px] hover:text-white cursor-pointer text-left transition-colors";
  const h = "text-[11px] font-bold uppercase tracking-[0.14em] mb-2 text-white";
  return (
    <footer className={`px-6 pt-12 border-t ${phoneBar ? "pb-24 sm:pb-10" : "pb-10"}`} style={{ borderColor: "var(--border)", background: "var(--bg)", color: "var(--text-muted)" }}>
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2.5 mb-3 text-white"><AdobeMark size={30} /><span className="font-extrabold tracking-tight">{profile.firstName}</span></div>
            <p className="text-[13px] max-w-[16rem]">{profile.tagline || profile.role}</p>
          </div>
          <div>
            <p className={h}>Explore</p>
            {NAV.map((n) => <button key={n.page} type="button" onClick={() => openPage(n.page)} className={link}>{n.label}</button>)}
          </div>
          <div>
            <p className={h}>More</p>
            <button type="button" onClick={openGame} className={link}>Play a game</button>
            <button type="button" onClick={switchCompany} className={link}>Switch company</button>
            <a href="/edit" className={link}>Edit portfolio</a>
          </div>
          <div>
            <p className={h}>Connect</p>
            {ok(profile.email) && <a href={`mailto:${profile.email}`} className={link}>Email</a>}
            {socials.slice(0, 4).map(([l, href]) => <a key={l} href={href} target="_blank" rel="noreferrer" className={link}>{l} ↗</a>)}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t" style={{ borderColor: "var(--border)" }}>
          <AdobeLiteSwitch />
          <p className="flex items-center gap-2 text-[13px]"><AdobeMark size={16} tile={false} /> © {new Date().getFullYear()} {profile.fullName}</p>
        </div>
      </div>
    </footer>
  );
}

/* ═════════════════════════════ ARTBOARD GALLERY ═════════════════════════════ */
const remote = (u: string) => /^(https?:|data:)/.test(u);
const ZOOMS = [1, 1.5, 2, 3];

export function AdobeGallery({ list }: { list: ThemePhoto[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const n = list.length;

  useEffect(() => {
    if (open === null) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      else if (e.key === "ArrowRight") { setOpen((o) => (o === null ? o : (o + 1) % n)); setZoom(1); }
      else if (e.key === "ArrowLeft") { setOpen((o) => (o === null ? o : (o - 1 + n) % n)); setZoom(1); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, n]);

  const cur = open === null ? null : list[Math.min(open, n - 1)];
  const step = (d: 1 | -1) => setZoom((z) => ZOOMS[Math.min(ZOOMS.length - 1, Math.max(0, ZOOMS.indexOf(z) + d))]);
  return (
    <section className="px-6 py-14" style={{ background: "var(--surface)" }}>
      <div className="max-w-6xl mx-auto">
        <AdobeHead eyebrow="Canvas" title="Artboards" />
        <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
          {list.map((p, k) => (
            <Reveal key={k} delay={(k % 3) * 0.06}>
              <figure>
                <figcaption className="flex items-center justify-between text-[11px] mb-1.5" style={muted}><span>Artboard {k + 1}</span><span className="truncate ml-2">{p.caption ?? ""}</span></figcaption>
                <button type="button" onClick={() => { setOpen(k); setZoom(1); }} aria-label={`Open artboard ${k + 1}${p.caption ? `: ${p.caption}` : ""}`}
                  className="ad-card ad-file relative block w-full aspect-[4/3] overflow-hidden cursor-zoom-in" style={{ ...colorVar(APPS[k % APPS.length].color), borderRadius: 2 }}>
                  <Image src={p.src} alt={p.caption || `Artboard ${k + 1}`} fill sizes="400px" className="object-cover ad-zoom" unoptimized={remote(p.src)} />
                  <span className="ad-over absolute inset-0 grid place-items-center" style={{ background: "rgba(0,0,0,.4)" }}><span className="ad-btn sm">View</span></span>
                </button>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {cur && open !== null && (
          <motion.div role="dialog" aria-modal="true" aria-label={cur.caption || `Artboard ${open + 1}`} className="fixed inset-0 z-[600] flex flex-col"
            style={{ background: "#1a1a1a" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <div className="flex items-center gap-2 px-3 h-11 shrink-0" style={{ background: "#121212", borderBottom: "1px solid #333" }}>
              <AdobeMark size={22} />
              <span className="text-xs truncate">{cur.caption || `Artboard ${open + 1}`} @ {Math.round(zoom * 100)}%</span>
              <span className="flex-1" />
              <button type="button" aria-label="Zoom out" onClick={() => step(-1)} disabled={zoom === ZOOMS[0]} className="w-8 h-8 rounded grid place-items-center cursor-pointer disabled:opacity-40" style={{ background: "#2c2c2c" }}><Ico n="minus" size={16} /></button>
              <button type="button" aria-label="Fit to screen" onClick={() => setZoom(1)} className="h-8 px-2 rounded text-xs font-bold cursor-pointer" style={{ background: "#2c2c2c" }}>Fit</button>
              <button type="button" aria-label="Zoom in" onClick={() => step(1)} disabled={zoom === ZOOMS[ZOOMS.length - 1]} className="w-8 h-8 rounded grid place-items-center cursor-pointer disabled:opacity-40" style={{ background: "#2c2c2c" }}><Ico n="plus" size={16} /></button>
              <button type="button" aria-label="Close" autoFocus onClick={() => setOpen(null)} className="w-8 h-8 rounded grid place-items-center cursor-pointer ml-1" style={{ background: "#2c2c2c" }}><Ico n="close" size={16} /></button>
            </div>
            <div className="flex-1 overflow-auto p-4 sm:p-8" style={{ background: "repeating-conic-gradient(#202020 0% 25%, #1c1c1c 0% 50%) 0 0/20px 20px" }}>
              <div className="relative mx-auto" style={{ width: zoom === 1 ? "min(100%, 1100px)" : `${zoom * 100}%`, aspectRatio: "4 / 3", outline: "1px solid #4b9dff", background: "#232323" }}>
                <Image src={cur.src} alt={cur.caption || `Artboard ${open + 1}`} fill sizes="1200px" className="object-contain" unoptimized={remote(cur.src)} />
              </div>
            </div>
            {n > 1 && (
              <div className="flex items-center justify-center gap-3 h-10 shrink-0 text-xs" style={{ background: "#121212", borderTop: "1px solid #333" }}>
                <button type="button" aria-label="Previous artboard" onClick={() => { setOpen((open - 1 + n) % n); setZoom(1); }} className="px-3 py-1 rounded cursor-pointer" style={{ background: "#2c2c2c" }}>‹</button>
                <span style={muted}>Artboard {open + 1} of {n}</span>
                <button type="button" aria-label="Next artboard" onClick={() => { setOpen((open + 1) % n); setZoom(1); }} className="px-3 py-1 rounded cursor-pointer" style={{ background: "#2c2c2c" }}>›</button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
