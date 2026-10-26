"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useApp } from "@/lib/AppContext";
import { useDetail } from "@/lib/DetailContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { SitePage } from "@/lib/types";
import { Avatar } from "@/components/shared/Avatar";
import { setLiteSetting, useLite, useLiteSetting } from "@/lib/useLite";

/* Shared pieces of the Meta theme: the infinity mark, the top bar (logo, search, tabs, actions),
   and the Facebook-style post footer (reaction summary, Like with the 7 reactions, Comment, Share). */

/* ── infinity mark ────────────────────────────────────────────────────────────────────── */
export function MetaMark({ size = 28 }: { size?: number }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 60 32" width={size * 1.875} height={size} fill="none" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" x2="1">
          <stop offset="0" stopColor="#0A7CFF" /><stop offset=".55" stopColor="#0866FF" /><stop offset="1" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      <path d="M30 16 C22 4 4 4 4 16 C4 28 22 28 30 16 C38 4 56 4 56 16 C56 28 38 28 30 16 Z" stroke={`url(#${id})`} strokeWidth="5.5" strokeLinecap="round" />
    </svg>
  );
}

/* ── top bar ──────────────────────────────────────────────────────────────────────────── */
const I = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
export const META_TABS: { label: string; page: SitePage; icon: React.ReactNode }[] = [
  { label: "About", page: "about", icon: <path {...I} d="M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10" /> },
  { label: "Highlights", page: "skills", icon: <path {...I} d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" /> },
  { label: "Posts", page: "projects", icon: <path {...I} d="M4 4h16v16H4zM4 9h16M9 9v11" /> },
  { label: "Messenger", page: "contact", icon: <path {...I} d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" /> },
];

function SearchBox() {
  const { data: { projects, skills } } = usePortfolioData();
  const { openProject } = useDetail();
  const { go } = useApp();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const hits = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return { p: [], k: [] };
    const has = (...x: (string | undefined)[]) => x.some((t) => t?.toLowerCase().includes(s));
    return {
      p: projects.filter((p) => has(p.title, p.description, ...p.tags)).slice(0, 4),
      k: skills.filter((k) => has(k.title, k.description, ...k.tags)).slice(0, 3),
    };
  }, [q, projects, skills]);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const none = q.trim() && !hits.p.length && !hits.k.length;
  const pick = (fn: () => void) => { fn(); setOpen(false); setQ(""); };

  return (
    <div ref={ref} className="relative">
      <label className="flex items-center gap-2 rounded-full h-10 px-3 w-10 sm:w-56 focus-within:w-56 transition-[width]" style={{ background: "var(--surface-2)", color: "var(--text-muted)" }}>
        <svg viewBox="0 0 24 24" width="18" height="18" className="shrink-0" aria-hidden><circle cx="11" cy="11" r="7" {...I} /><path {...I} d="m20 20-3.5-3.5" /></svg>
        <input value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Escape") { setOpen(false); (e.target as HTMLInputElement).blur(); }
            if (e.key === "Enter") { if (hits.p[0]) pick(() => openProject(hits.p[0].id)); else if (hits.k[0]) pick(() => go("skills")); }
          }}
          placeholder="Search portfolio" aria-label="Search portfolio" className="w-full min-w-0 bg-transparent outline-none text-[15px]" style={{ color: "var(--text)" }} />
      </label>
      {open && q.trim() && (
        <div className="absolute left-0 top-12 w-72 max-w-[85vw] rounded-lg p-2 z-[260]" style={{ background: "var(--surface)", border: "1px solid var(--border)", boxShadow: "0 12px 28px rgba(0,0,0,.5)" }}>
          {hits.p.map((p) => (
            <button key={p.id} type="button" onClick={() => pick(() => openProject(p.id))} className="w-full text-left flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-white/10 cursor-pointer">
              <span className="w-8 h-8 rounded-full grid place-items-center text-sm" style={{ background: "var(--surface-2)" }}>▦</span>
              <span className="min-w-0"><span className="block text-sm font-semibold truncate">{p.title}</span><span className="block text-xs truncate" style={{ color: "var(--text-muted)" }}>Post · {p.year}</span></span>
            </button>
          ))}
          {hits.k.map((k) => (
            <button key={k.id} type="button" onClick={() => pick(() => go("skills"))} className="w-full text-left flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-white/10 cursor-pointer">
              <span className="w-8 h-8 rounded-full grid place-items-center text-sm" style={{ background: "var(--surface-2)" }}>★</span>
              <span className="min-w-0"><span className="block text-sm font-semibold truncate">{k.title}</span><span className="block text-xs" style={{ color: "var(--text-muted)" }}>Highlight</span></span>
            </button>
          ))}
          {none && <p className="px-2 py-3 text-sm" style={{ color: "var(--text-muted)" }}>No results for “{q.trim()}”</p>}
        </div>
      )}
    </div>
  );
}

/** One top bar for the home feed and every page. `home` = the page is the feed. */
export function MetaTopBar({ current }: { current: SitePage }) {
  const { openPage, go, switchCompany, openGame } = useApp();
  const { data: { profile } } = usePortfolioData();
  const circle = "w-10 h-10 rounded-full grid place-items-center cursor-pointer transition-colors hover:brightness-125";
  return (
    <nav aria-label="Meta" className="mt-bar sticky top-0 z-[200] h-14 px-3 sm:px-4 grid grid-cols-[auto_1fr_auto] sm:grid-cols-[1fr_auto_1fr] items-center gap-2"
      style={{ background: "var(--surface)", borderBottom: "1px solid var(--border)", boxShadow: "0 1px 2px rgba(0,0,0,.4)" }}>
      <div className="flex items-center gap-2 min-w-0">
        <button type="button" onClick={() => (current === "home" ? window.scrollTo({ top: 0, behavior: "smooth" }) : openPage("home"))} aria-label={`${profile.firstName} home`} className="flex items-center gap-2 cursor-pointer shrink-0">
          <span className="w-10 h-10 rounded-full grid place-items-center" style={{ background: "var(--surface-2)" }}><MetaMark size={16} /></span>
        </button>
        <SearchBox />
      </div>
      <div className="hidden sm:flex items-stretch h-full">
        {META_TABS.map((t) => {
          const on = current === t.page;
          return (
            <button key={t.page} type="button" aria-label={t.label} aria-current={on ? "page" : undefined} title={t.label} onClick={() => go(t.page)}
              className="mt-tab relative w-16 md:w-24 grid place-items-center cursor-pointer" style={{ color: on ? "var(--accent)" : "var(--text-muted)" }}>
              <span className="w-full h-11 rounded-lg grid place-items-center transition-colors hover:bg-white/10"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden>{t.icon}</svg></span>
              {on && <span className="absolute inset-x-1 bottom-0 h-[3px] rounded-t" style={{ background: "var(--accent)" }} />}
            </button>
          );
        })}
      </div>
      <div className="flex items-center justify-end gap-2 col-start-3">
        <button type="button" onClick={openGame} aria-label="Play the game" title="Play" className={circle} style={{ background: "var(--surface-2)" }}>🎮</button>
        <button type="button" onClick={switchCompany} className="text-sm font-semibold rounded-full h-10 px-3 cursor-pointer hover:brightness-125" style={{ background: "var(--surface-2)" }}>↺ Switch</button>
      </div>
    </nav>
  );
}

/* ── reactions ────────────────────────────────────────────────────────────────────────── */
export const REACTIONS = [
  { name: "Like", emoji: "👍", color: "#2D88FF" },
  { name: "Love", emoji: "❤️", color: "#F33E58" },
  { name: "Care", emoji: "🥰", color: "#F7B125" },
  { name: "Haha", emoji: "😆", color: "#F7B125" },
  { name: "Wow", emoji: "😮", color: "#F7B125" },
  { name: "Sad", emoji: "😢", color: "#F7B125" },
  { name: "Angry", emoji: "😡", color: "#E9710F" },
] as const;

/** Stable placeholder figures per post (like Amazon's review numbers); a visitor's own reaction adds one. */
export function postFigures(key: string) {
  let h = 7;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) % 9973;
  return { likes: 14 + (h % 38), comments: 1 + (h % 6), shares: h % 4 };
}

type Cmt = { id: number; text: string };

export function PostFooter({ seed, onSound }: { seed: string; onSound?: () => void }) {
  const base = useMemo(() => postFigures(seed), [seed]);
  const [mine, setMine] = useState<number | null>(null);
  const [pick, setPick] = useState(false);
  const [cmts, setCmts] = useState<Cmt[]>([]);
  const [box, setBox] = useState(false);
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const long = useRef(false);

  const clear = () => { if (timer.current) { clearTimeout(timer.current); timer.current = null; } };
  const openSoon = (ms: number) => { clear(); timer.current = setTimeout(() => { setPick(true); long.current = true; }, ms); };
  const closeSoon = () => { clear(); timer.current = setTimeout(() => setPick(false), 260); };
  useEffect(() => clear, []);

  const react = (i: number | null) => { setMine(i); setPick(false); if (i !== null) onSound?.(); };
  const count = base.likes + (mine !== null ? 1 : 0);
  const top = mine !== null && mine !== 0 ? [mine, 0] : [0, 1];
  const cur = mine !== null ? REACTIONS[mine] : null;

  async function share() {
    try { await navigator.clipboard.writeText(window.location.href); } catch { /* clipboard blocked: still confirm */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }
  function send() {
    const t = draft.trim();
    if (!t) return;
    setCmts((c) => [...c, { id: c.length + 1, text: t }]);
    setDraft("");
  }

  const btn = "mt-act relative flex-1 h-9 rounded-md flex items-center justify-center gap-2 text-[15px] font-semibold cursor-pointer transition-colors hover:bg-white/10";
  return (
    <div className="px-1">
      <div className="flex items-center justify-between px-3 py-2.5 text-[15px]" style={{ color: "var(--text-muted)" }}>
        <span className="flex items-center gap-1.5 min-w-0">
          <span className="flex -space-x-1" aria-hidden>
            {top.map((i, k) => <span key={i} className="w-[18px] h-[18px] rounded-full grid place-items-center text-[11px]" style={{ background: i === 0 ? "#2D88FF" : "var(--surface-2)", zIndex: 2 - k, boxShadow: "0 0 0 2px var(--surface)" }}>{REACTIONS[i].emoji}</span>)}
          </span>
          <span className="truncate">{mine !== null ? (count > 1 ? `You and ${count - 1} others` : "You") : count}</span>
        </span>
        <span className="shrink-0">{base.comments + cmts.length} comments · {base.shares} shares</span>
      </div>

      <div className="flex items-center gap-1 border-t border-b py-1 relative" style={{ borderColor: "var(--border)" }}>
        <div className="relative flex-1 flex" onMouseEnter={() => openSoon(450)} onMouseLeave={closeSoon}>
          {pick && (
            <div role="menu" aria-label="Reactions" className="mt-pick absolute bottom-11 left-0 z-20 flex gap-1 rounded-full px-2 py-1.5" onMouseEnter={clear} onMouseLeave={closeSoon}
              style={{ background: "var(--surface)", border: "1px solid var(--border)", boxShadow: "0 8px 24px rgba(0,0,0,.55)" }}>
              {REACTIONS.map((r, i) => (
                <button key={r.name} type="button" role="menuitem" aria-label={r.name} title={r.name} onClick={() => react(i)} className="mt-emoji w-9 h-9 text-[26px] leading-none cursor-pointer">{r.emoji}</button>
              ))}
            </div>
          )}
          <button type="button" aria-pressed={mine !== null} className={btn} style={{ color: cur ? cur.color : "var(--text-muted)" }}
            onClick={() => { if (long.current) { long.current = false; return; } react(mine === null ? 0 : null); }}
            onTouchStart={() => openSoon(450)} onTouchEnd={clear} onContextMenu={(e) => e.preventDefault()}>
            <span className="text-lg leading-none" style={{ filter: mine === null ? "grayscale(1) brightness(1.3)" : "none" }}>{cur ? cur.emoji : "👍"}</span>{cur ? cur.name : "Like"}
          </button>
        </div>
        <button type="button" className={btn} style={{ color: "var(--text-muted)" }} onClick={() => setBox((b) => !b)} aria-expanded={box}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden><path {...I} d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" /></svg>Comment
        </button>
        <button type="button" className={btn} style={{ color: "var(--text-muted)" }} onClick={share}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden><path {...I} d="M4 12v7h16v-7M12 3v12M7 8l5-5 5 5" /></svg>{copied ? "Link copied" : "Share"}
        </button>
      </div>

      {(box || cmts.length > 0) && (
        <div className="px-2 pt-3 pb-2 space-y-2">
          {cmts.map((c) => (
            <div key={c.id} className="flex items-start gap-2">
              <span className="w-8 h-8 rounded-full grid place-items-center text-xs font-bold shrink-0" style={{ background: "var(--surface-2)" }}>You</span>
              <div><p className="rounded-2xl px-3 py-2 text-[15px] break-words" style={{ background: "var(--surface-2)" }}>{c.text}</p><p className="text-xs px-3 pt-0.5" style={{ color: "var(--text-muted)" }}>Just now · only on this screen</p></div>
            </div>
          ))}
          {box && (
            <div className="flex items-center gap-2">
              <Avatar shape="circle" className="w-8 h-8 shrink-0" />
              <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Write a comment…" aria-label="Write a comment"
                className="flex-1 min-w-0 rounded-full px-3.5 h-9 text-[15px] outline-none" style={{ background: "var(--surface-2)", color: "var(--text)" }} />
              <button type="button" onClick={send} aria-label="Send comment" className="w-9 h-9 rounded-full grid place-items-center cursor-pointer" style={{ color: draft.trim() ? "var(--accent)" : "var(--text-muted)" }}>➤</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Name line used on posts: the name, a verified tick, "time · 🌐". */
export function PostHeader({ name, sub }: { name: string; sub: string }) {
  return (
    <div className="flex items-center gap-2.5 px-4 pt-3 pb-2">
      <Avatar shape="circle" className="w-10 h-10 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-[15px] leading-tight flex items-center gap-1">{name}
          <svg viewBox="0 0 16 16" width="14" height="14" aria-label="Verified" role="img"><circle cx="8" cy="8" r="8" fill="#0866FF" /><path d="m4.6 8.3 2.1 2.1 4.6-4.7" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </p>
        <p className="text-[13px] truncate" style={{ color: "var(--text-muted)" }}>{sub}</p>
      </div>
      <span className="w-9 h-9 rounded-full grid place-items-center text-lg tracking-widest" style={{ color: "var(--text-muted)" }} aria-hidden>···</span>
    </div>
  );
}

/* ── phone bottom bar (home only; the generic MobileTabBar hands over to this for Meta) ──── */
export function MetaPhoneBar() {
  const { openPage } = useApp();
  return (
    <nav aria-label="Pages" className="sm:hidden fixed bottom-0 inset-x-0 z-[150] grid grid-cols-4"
      style={{ background: "var(--surface)", borderTop: "1px solid var(--border)", paddingBottom: "env(safe-area-inset-bottom)" }}>
      {META_TABS.map((t) => (
        <button key={t.page} type="button" onClick={() => openPage(t.page)} className="flex flex-col items-center gap-0.5 pt-2 pb-1.5 text-[11px] font-semibold cursor-pointer" style={{ color: "var(--text-muted)" }}>
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden>{t.icon}</svg>{t.label}
        </button>
      ))}
    </nav>
  );
}

/* ── footer: Facebook-style link row, copyright, and the Lite mode switch ───────────────── */
function MetaLiteSwitch() {
  const mode = useLiteSetting();
  const lite = useLite();
  const opts: [typeof mode, string][] = [["auto", "Auto"], ["on", "On"], ["off", "Off"]];
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 text-xs" role="group" aria-label="Lite mode">
      <span style={{ color: "var(--text-muted)" }}>⚡ Lite mode{mode === "auto" ? (lite ? " (on for this device)" : " (off for this device)") : ""}</span>
      {opts.map(([v, l]) => (
        <button key={v} type="button" aria-pressed={mode === v} onClick={() => setLiteSetting(v)} className="px-3 py-1 rounded-full cursor-pointer font-semibold"
          style={{ background: mode === v ? "var(--accent)" : "var(--surface-2)", color: mode === v ? "#fff" : "var(--text-muted)" }}>{l}</button>
      ))}
    </div>
  );
}

export function MetaFooter({ phoneBar = false }: { phoneBar?: boolean }) {
  const { openPage, openGame, switchCompany } = useApp();
  const { data: { profile } } = usePortfolioData();
  const link = "text-[13px] hover:underline cursor-pointer";
  return (
    <footer className={`px-4 pt-6 border-t text-center ${phoneBar ? "pb-24 sm:pb-8" : "pb-8"}`} style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1.5 mb-4">
        {([["About", () => openPage("about")], ["Highlights", () => openPage("skills")], ["Posts", () => openPage("projects")], ["Messenger", () => openPage("contact")], ["Play", openGame], ["Switch company", switchCompany]] as [string, () => void][]).map(([l, f]) => (
          <button key={l} type="button" onClick={f} className={link}>{l}</button>
        ))}
        <a href="/edit" className={link}>Edit</a>
      </div>
      <div className="mb-4"><MetaLiteSwitch /></div>
      <p className="flex items-center justify-center gap-2 text-[13px]"><MetaMark size={12} /> © {new Date().getFullYear()} {profile.fullName}</p>
    </footer>
  );
}
