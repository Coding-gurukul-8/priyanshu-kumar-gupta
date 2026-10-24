"use client";

import { CSSProperties, ReactNode, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { useDetail } from "@/lib/DetailContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { useAmazonCart, useCartAdded, cartActions } from "@/lib/useAmazonCart";
import { useLite, useLiteSetting, setLiteSetting } from "@/lib/useLite";
import { useAmazonSearch } from "@/lib/useAmazonSearch";
import { SitePage } from "@/lib/types";
import { ProjectThumb } from "@/components/shared/Avatar";
import { AmazonWordmark } from "@/components/shared/BrandMarks";

export const AMZ_ORANGE = "#FF9900";
export const AMZ_YELLOW = "#FFD814";
export const AMZ_PRIME = "#00A8E1";
export const AMZ_GREEN = "#067D62";

/** Amazon's signature buttons: soft vertical gradient, light top edge, small drop shadow. */
const BTN_SHADOW = "inset 0 1px 0 rgba(255,255,255,.55), 0 1px 2px rgba(0,0,0,.45)";
export const BTN_Y: CSSProperties = { background: "linear-gradient(180deg,#FFE766,#FFD814 55%,#F5C400)", color: "#111", boxShadow: BTN_SHADOW };
export const BTN_O: CSSProperties = { background: "linear-gradient(180deg,#FFB84D,#FF9900 55%,#E88A00)", color: "#111", boxShadow: BTN_SHADOW };
/** the "already in your cart" look */
export const BTN_DONE: CSSProperties = { background: "var(--surface-2)", color: "var(--text)", boxShadow: "inset 0 0 0 1px var(--border)" };

/**
 * The playful review figures used everywhere on the Amazon theme (they are placeholders, like the
 * "127 reviews" that was already here). Change them here once and every Amazon page follows.
 */
export const AMZ_STATS = { score: "4.9", ratings: 127, positive: 98, rows: [[5, 91], [4, 7], [3, 2], [2, 0], [1, 0]] as [number, number][] };

/* ── time helpers (client only; the server renders a neutral placeholder) ─────────────────── */
const subMinute = (cb: () => void) => {
  const id = window.setInterval(cb, 15000);
  return () => window.clearInterval(id);
};
const nowMinute = () => Math.floor(Date.now() / 60000);
/** Minutes since the epoch, ticking every minute. -1 on the server so nothing mismatches while hydrating. */
export function useMinuteTick() {
  return useSyncExternalStore(subMinute, nowMinute, () => -1);
}

/** "Order within 3 hrs 12 mins" — time left until midnight, like the real Prime promise. */
export function useUntilMidnight(): { h: number; m: number } | null {
  const tick = useMinuteTick();
  if (tick < 0) return null;
  const now = new Date(tick * 60000);
  const mid = new Date(now);
  mid.setHours(24, 0, 0, 0);
  const mins = Math.max(0, Math.round((mid.getTime() - now.getTime()) / 60000));
  return { h: Math.floor(mins / 60), m: mins % 60 };
}

/** "Sunday, October 25" — tomorrow, for the free-delivery line. */
export function useDeliveryDate(): string | null {
  const tick = useMinuteTick();
  if (tick < 0) return null;
  const d = new Date(tick * 60000);
  d.setDate(d.getDate() + 1);
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

/* ── small pieces ────────────────────────────────────────────────────────────────────────── */
export function Stars({ value, size = "text-sm" }: { value: number; size?: string }) {
  const pct = (Math.max(0, Math.min(5, value)) / 5) * 100;
  return (
    <span className={`relative inline-block leading-none whitespace-nowrap ${size}`} role="img" aria-label={`${value} out of 5 stars`}>
      <span aria-hidden style={{ color: "rgba(255,255,255,.22)" }}>★★★★★</span>
      <span aria-hidden className="absolute left-0 top-0 overflow-hidden whitespace-nowrap" style={{ width: `${pct}%`, color: AMZ_ORANGE }}>★★★★★</span>
    </span>
  );
}

export function PrimeTick({ className = "" }: { className?: string }) {
  return (
    <span className={`font-extrabold italic ${className}`} style={{ color: AMZ_PRIME }}>
      ✓prime
    </span>
  );
}

export function Badge({ children, tone = "orange" }: { children: ReactNode; tone?: "orange" | "dark" | "green" | "best" | "choice" }) {
  if (tone === "best")
    return (
      <span className="inline-block text-[10px] font-bold text-white pl-2 pr-3.5 py-[3px] tracking-wide" style={{ background: "#E47911", clipPath: "polygon(0 0, 100% 0, calc(100% - 6px) 50%, 100% 100%, 0 100%)", borderRadius: "2px 0 0 2px" }}>
        {children}
      </span>
    );
  if (tone === "choice")
    return (
      <span className="inline-flex text-[10px] font-bold rounded-sm overflow-hidden" style={{ background: "#0f1111", border: "1px solid rgba(255,255,255,.18)" }}>
        <span className="px-1.5 py-0.5 text-white">Amazon’s</span><span className="px-1.5 py-0.5" style={{ background: "#232F3E", color: AMZ_ORANGE }}>Choice</span>
      </span>
    );
  const bg = tone === "orange" ? "#CC0C39" : tone === "green" ? AMZ_GREEN : "#232F3E";
  return (
    <span className="inline-block text-[10px] font-bold text-white px-1.5 py-0.5 rounded-sm tracking-wide" style={{ background: bg }}>
      {children}
    </span>
  );
}

/** Section heading with Amazon's short orange rule, and an optional right-hand note or link. */
export function SectionHead({ title, badge, aside }: { title: ReactNode; badge?: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-3 mb-5 flex-wrap">
      <h2 className="font-display font-extrabold text-xl sm:text-2xl flex items-center gap-3 relative pb-2.5">
        {title}{badge}
        <span aria-hidden className="absolute left-0 bottom-0 h-[3px] w-12 rounded-full" style={{ background: AMZ_ORANGE }} />
      </h2>
      {aside}
    </div>
  );
}

export function Breadcrumb({ trail }: { trail: string[] }) {
  return (
    <p className="text-xs mb-4" style={{ color: "#5bb0d6" }}>
      {trail.map((t, i) => (
        <span key={i}>
          {i > 0 && <span className="mx-1.5" style={{ color: "var(--text-muted)" }}>›</span>}
          <span style={i === trail.length - 1 ? { color: "var(--text-muted)" } : undefined}>{t}</span>
        </span>
      ))}
    </p>
  );
}

/** Delivery promise: tomorrow's date plus the live "order within" countdown. */
export function DeliveryLine({ className = "" }: { className?: string }) {
  const date = useDeliveryDate();
  const left = useUntilMidnight();
  return (
    <p className={`text-sm ${className}`}>
      <PrimeTick /> <b>FREE delivery</b> {date ? <b>{date}</b> : "tomorrow"}.
      {left && <span style={{ color: "var(--text-muted)" }}> Order within <span style={{ color: "#4ade80" }}>{left.h} hrs {left.m} mins</span>.</span>}
    </p>
  );
}

/** 5-star breakdown (the same playful 127 ratings the pages already show). */
export function RatingHistogram() {
  const lite = useLite();
  const rows = AMZ_STATS.rows;
  return (
    <div className="max-w-xs">
      <div className="flex items-center gap-2 mb-1">
        <Stars value={5} size="text-lg" />
        <span className="font-bold">{AMZ_STATS.score} out of 5</span>
      </div>
      <p className="text-xs mb-3" style={{ color: "var(--text-muted)" }}>{AMZ_STATS.ratings} global ratings</p>
      {rows.map(([star, pct]) => (
        <div key={star} className="flex items-center gap-2 text-xs mb-1.5">
          <span className="w-9 shrink-0" style={{ color: "#5bb0d6" }}>{star} star</span>
          <div className="flex-1 h-4 rounded-sm border overflow-hidden" style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}>
            {lite ? (
              <div className="h-full" style={{ width: `${pct}%`, background: AMZ_ORANGE }} />
            ) : (
              <motion.div className="h-full" style={{ background: AMZ_ORANGE }} initial={{ width: 0 }} whileInView={{ width: `${pct}%` }} viewport={{ once: true }} transition={{ duration: 0.8, ease: "easeOut" }} />
            )}
          </div>
          <span className="w-8 text-right" style={{ color: "#5bb0d6" }}>{pct}%</span>
        </div>
      ))}
    </div>
  );
}

/** "Frequently bought together": the projects as a bundle with tick boxes and one Add-all button. */
export function Bundle() {
  const { data: { projects } } = usePortfolioData();
  const { playSound } = useApp();
  const { openProject } = useDetail();
  const cart = useAmazonCart();
  const items = projects.slice(0, 3);
  const [off, setOff] = useState<number[]>([]);
  if (items.length < 2) return null;
  const chosen = items.filter((p) => !off.includes(p.id));
  return (
    <section className="rounded-lg border p-5" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
      <h2 className="font-bold text-lg mb-4">Frequently bought together</h2>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-4">
        {items.map((p, i) => {
          const on = !off.includes(p.id);
          return (
            <div key={p.id} className="flex items-center gap-3">
              {i > 0 && <span className="text-2xl font-light" style={{ color: "var(--text-muted)" }}>+</span>}
              <div className="w-28 sm:w-32">
                <button type="button" onClick={() => openProject(p.id)} aria-label={`Open ${p.title.trim()}`} className="block w-full cursor-pointer">
                  <ProjectThumb title={p.title.trim()} image={p.image} className="h-24 w-full rounded" />
                </button>
                <label className="flex items-start gap-1.5 text-[11px] mt-1.5 cursor-pointer leading-tight">
                  <input type="checkbox" checked={on} onChange={() => setOff((o) => (on ? [...o, p.id] : o.filter((x) => x !== p.id)))} className="mt-0.5 accent-[#FF9900]" />
                  <span className="line-clamp-2">{p.title.trim()}</span>
                </label>
              </div>
            </div>
          );
        })}
        <div className="sm:ml-auto text-sm">
          <p className="mb-1">Total price: <b className="text-lg">FREE</b></p>
          <button type="button" disabled={chosen.length === 0}
            onClick={() => { playSound("pop"); cartActions.addMany(chosen.map((p) => p.id)); }}
            className="px-5 py-2 rounded-full font-bold text-sm cursor-pointer disabled:opacity-50"
            style={BTN_Y}>
            Add {chosen.length === items.length ? "all" : chosen.length} to Cart
          </button>
          <p className="text-[11px] mt-1" style={{ color: cart.ids.length ? "#4ade80" : "var(--text-muted)" }}>{cart.ids.length ? `${cart.ids.length} in your cart` : "Nothing in your cart yet"}</p>
        </div>
      </div>
    </section>
  );
}

export function BackToTop() {
  return (
    <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="w-full text-center text-sm font-semibold py-3.5 cursor-pointer transition-colors hover:brightness-125"
      style={{ background: "#37475A", color: "#fff" }}>
      Back to top
    </button>
  );
}

/** Footer switch for lite mode: Auto follows the device, On / Off are the visitor's own choice. */
export function LiteSwitch({ className = "" }: { className?: string }) {
  const mode = useLiteSetting();
  const lite = useLite(true);
  const opts: [typeof mode, string][] = [["auto", "Auto"], ["on", "On"], ["off", "Off"]];
  return (
    <div className={`flex items-center gap-2 text-xs ${className}`} role="group" aria-label="Lite mode">
      <span className="font-semibold text-white/80"><span aria-hidden>⚡</span> Lite mode{mode === "auto" ? (lite ? " (on for this device)" : " (off for this device)") : ""}</span>
      {opts.map(([v, l]) => (
        <button key={v} type="button" aria-pressed={mode === v} onClick={() => setLiteSetting(v)}
          className="px-2.5 py-1 rounded-full border cursor-pointer"
          style={{ borderColor: mode === v ? AMZ_ORANGE : "rgba(255,255,255,.3)", color: mode === v ? AMZ_ORANGE : "rgba(255,255,255,.75)" }}>{l}</button>
      ))}
    </div>
  );
}

/* ── header (used by the home page and every Amazon page) ───────────────────────────────── */
type Scope = "All" | "Projects" | "Skills" | "Experience";
interface Hit { kind: string; label: string; page: SitePage; project?: number }

export function AmazonHeader() {
  const { switchCompany, openGame, playSound, go, openPage, page } = useApp();
  const { data: { profile, skills, projects, experience, techStack, settings } } = usePortfolioData();
  const { openProject } = useDetail();
  const cart = useAmazonCart();
  const [q, setQ] = useState("");
  const [scope, setScope] = useState<Scope>("All");
  const [act, setAct] = useState(0);
  const [moved, setMoved] = useState(false); // true once the visitor used ↑ ↓ or hovered a suggestion
  const search = useAmazonSearch();
  const lite = useLite(true);
  const added = useCartAdded();
  const [seen, setSeen] = useState(0); // the `at` of the last "added" note the visitor has seen or dismissed
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const showExp = settings.sections.experience && experience.length > 0;
  const scopes: Scope[] = showExp ? ["All", "Projects", "Skills", "Experience"] : ["All", "Projects", "Skills"];

  const hits = useMemo<Hit[]>(() => {
    const s = q.toLowerCase().trim();
    if (!s) return [];
    const has = (...v: (string | undefined)[]) => v.join(" ").toLowerCase().includes(s);
    const out: Hit[] = [];
    if (scope === "All" || scope === "Projects")
      projects.filter((p) => has(p.title, p.description, p.tags.join(" "))).forEach((p) => out.push({ kind: "Project", label: p.title.trim(), page: "projects", project: p.id }));
    if (scope === "All" || scope === "Skills") {
      skills.filter((k) => has(k.title, k.description, k.tags.join(" "))).forEach((k) => out.push({ kind: "Skill", label: k.title, page: "skills" }));
      techStack.filter((t) => has(t.name, t.category)).forEach((t) => out.push({ kind: t.category, label: t.name, page: "skills" }));
    }
    if (showExp && (scope === "All" || scope === "Experience"))
      experience.filter((x) => has(x.role, x.org, x.description)).forEach((x) => out.push({ kind: "Experience", label: `${x.role} — ${x.org}`, page: "about" }));
    return out.slice(0, 8);
  }, [q, scope, projects, skills, techStack, experience, showExp]);

  /** Enter on plain text = a results page (like Amazon); Enter on a suggestion the visitor chose = open it. */
  function seeAll() {
    const t = q.trim();
    if (!t) return;
    search.set(t);
    setQ("");
    setAct(0);
    setMoved(false);
    openPage("projects");
  }
  function pick(h: Hit | undefined) {
    if (!h) return;
    setQ("");
    setAct(0);
    setMoved(false);
    if (h.project !== undefined) openProject(h.project);
    else go(h.page);
  }
  /** Scroll to a block on the home page, from anywhere. */
  function jump(id: string) {
    setMenuOpen(false);
    if (page === "home") { go(id); return; }
    openPage("home");
    window.setTimeout(() => go(id), 600);
  }
  function openCart(v: boolean) { setCartOpen(v); playSound("click"); }

  useEffect(() => {
    if (!menuOpen) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [menuOpen]);

  const toastOn = added.at > seen && added.ids.length > 0;
  useEffect(() => {
    if (!toastOn) return;
    const id = window.setTimeout(() => setSeen(added.at), 3400);
    return () => window.clearTimeout(id);
  }, [toastOn, added.at]);
  const addedTitle = projects.find((p) => p.id === added.ids[0])?.title.trim() ?? "Item";
  const carted = projects.filter((p) => cart.ids.includes(p.id));
  const links: { label: string; on: () => void; active?: boolean }[] = [
    { label: "Today’s Deals", on: () => jump("deals") },
    { label: "About", on: () => openPage("about"), active: page === "about" },
    { label: "Skills", on: () => openPage("skills"), active: page === "skills" },
    { label: "Projects", on: () => openPage("projects"), active: page === "projects" },
    ...(showExp ? [{ label: "Order history", on: () => jump("experience") }] : []),
    { label: "Contact", on: () => openPage("contact"), active: page === "contact" },
  ];

  return (
    <header className="sticky top-0 z-[200]">
      <div className="px-3 sm:px-5 py-2 flex flex-wrap md:flex-nowrap items-center gap-x-2 sm:gap-x-4 gap-y-2" style={{ background: "#131921" }}>
        <button type="button" onClick={() => setMenuOpen(true)} aria-label="Open menu" className="sm:hidden w-9 h-9 rounded text-white text-lg cursor-pointer" style={{ background: "rgba(255,255,255,.1)" }}>☰</button>
        <button type="button" onClick={() => openPage("home")} aria-label="Home" className="cursor-pointer shrink-0"><AmazonWordmark name={profile.firstName} /></button>

        <div className="hidden lg:block text-white leading-tight shrink-0">
          <p className="text-[11px] text-white/65 pl-5">Deliver to</p>
          <p className="text-sm font-bold"><span aria-hidden>📍</span> {profile.location || "Anywhere"}</p>
        </div>

        {/* one search box that drops to its own row on phones */}
        <div className="order-last basis-full md:order-none md:basis-auto md:flex-1 relative min-w-0">
          <form
            className="flex items-stretch rounded-md overflow-hidden focus-within:ring-2 focus-within:ring-[#FF9900]"
            onSubmit={(e) => { e.preventDefault(); if (moved && hits[act]) pick(hits[act]); else seeAll(); }}
          >
            <select value={scope} onChange={(e) => { setScope(e.target.value as Scope); setAct(0); setMoved(false); }} aria-label="Search in"
              className="hidden sm:block text-xs px-2 outline-none cursor-pointer border-r" style={{ background: "#e6e6e6", color: "#444", borderColor: "#cdcdcd" }}>
              {scopes.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <input
              value={q} onChange={(e) => { setQ(e.target.value); setAct(0); setMoved(false); }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") { e.preventDefault(); setMoved(true); setAct((a) => Math.min(a + 1, Math.max(0, hits.length - 1))); }
                else if (e.key === "ArrowUp") { e.preventDefault(); setMoved(true); setAct((a) => Math.max(a - 1, 0)); }
                else if (e.key === "Escape") setQ("");
              }}
              placeholder={`Search ${profile.firstName.toLowerCase()}.in`} aria-label="Search the portfolio" autoComplete="off"
              className="flex-1 min-w-0 px-3 py-2 text-sm text-black bg-white outline-none" />
            <button type="submit" aria-label="Search" className="px-4 cursor-pointer" style={{ background: "linear-gradient(180deg,#FFB84D,#FF9900)" }}>🔍</button>
          </form>
          {q.trim() && (
            <ul role="listbox" className="absolute left-0 right-0 top-full mt-1 rounded-md overflow-hidden shadow-xl text-sm z-50" style={{ background: "#fff", color: "#111" }}>
              {hits.length === 0 && <li className="px-3 py-2.5 text-black/60">No results for “{q}”</li>}
              {hits.map((h, i) => (
                <li key={i} role="option" aria-selected={moved && i === act}>
                  <button type="button" onMouseEnter={() => { setAct(i); setMoved(true); }} onClick={() => pick(h)}
                    className="w-full text-left px-3 py-2 cursor-pointer flex justify-between gap-3" style={{ background: moved && i === act ? "#f0f2f2" : undefined }}>
                    <span className="truncate">🔍 {h.label}</span><span className="text-xs text-black/50 shrink-0">in {h.kind}</span>
                  </button>
                </li>
              ))}
              <li className="border-t" style={{ borderColor: "#e3e6e6" }}>
                <button type="button" onClick={seeAll} className="w-full text-left px-3 py-2 cursor-pointer font-semibold hover:bg-[#f0f2f2]" style={{ color: "#007185" }}>See all results for “{q.trim()}”</button>
              </li>
            </ul>
          )}
        </div>

        <button type="button" onClick={() => openPage("contact")} className="hidden lg:block text-left text-white leading-tight cursor-pointer shrink-0">
          <p className="text-[11px] text-white/65">Hello, recruiter</p>
          <p className="text-sm font-bold">Hire {profile.firstName}</p>
        </button>
        <button type="button" onClick={() => (showExp ? jump("experience") : openPage("projects"))} className="hidden lg:block text-left text-white leading-tight cursor-pointer shrink-0">
          <p className="text-[11px] text-white/65">Returns</p>
          <p className="text-sm font-bold">&amp; Orders</p>
        </button>

        <div className="flex items-center gap-2 ml-auto md:ml-0 relative">
          <button type="button" onClick={openGame} title="Play Prime Dash" aria-label="Play Prime Dash" className="w-9 h-9 rounded flex items-center justify-center text-white cursor-pointer" style={{ background: "rgba(255,255,255,.1)" }}>🎮</button>
          <button type="button" onClick={() => openCart(!cartOpen)} aria-label={`Cart, ${cart.ids.length} items`} aria-expanded={cartOpen} className="relative h-9 px-2.5 rounded flex items-center gap-1 text-white cursor-pointer" style={{ background: "rgba(255,255,255,.1)" }}>
            <span aria-hidden>🛒</span>
            <span className="hidden sm:inline text-sm font-bold">Cart</span>
            <AnimatePresence>
              {cart.ids.length > 0 && (
                <motion.span key={cart.ids.length} initial={{ scale: 0.4 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                  className="absolute -top-1.5 -right-1.5 text-[10px] font-bold min-w-4 h-4 px-1 rounded-full flex items-center justify-center"
                  style={{ background: AMZ_ORANGE, color: "#0f1111" }}>{cart.ids.length}</motion.span>
              )}
            </AnimatePresence>
          </button>
          <button type="button" onClick={switchCompany} className="text-xs font-bold border border-white/40 text-white rounded px-3 py-2 cursor-pointer whitespace-nowrap">↺ Switch</button>

          {cartOpen && <button type="button" aria-hidden tabIndex={-1} className="fixed inset-0 z-40 cursor-default" onClick={() => setCartOpen(false)} />}
          <AnimatePresence>
            {cartOpen && (
              <motion.div initial={{ opacity: 0, y: -8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}
                className="absolute top-12 right-0 w-[min(20rem,calc(100vw-1.5rem))] rounded-lg border p-4 z-50 shadow-2xl"
                style={{ background: "var(--surface)", borderColor: "var(--border)", color: "var(--text)" }}>
                <p className="font-bold text-sm mb-3">Shopping Cart ({cart.ids.length} {cart.ids.length === 1 ? "item" : "items"})</p>
                {carted.length === 0 ? (
                  <p className="text-sm mb-3" style={{ color: "var(--text-muted)" }}>Your cart is empty. Add a project and it will be waiting here on every page.</p>
                ) : (
                  <ul className="space-y-3 mb-3 max-h-64 overflow-y-auto">
                    {carted.map((p) => (
                      <li key={p.id} className="flex gap-3 items-center">
                        <ProjectThumb title={p.title.trim()} image={p.image} className="w-14 h-14 rounded shrink-0" />
                        <div className="min-w-0 flex-1">
                          <button type="button" onClick={() => { setCartOpen(false); openProject(p.id); }} className="text-sm font-semibold text-left line-clamp-2 cursor-pointer hover:underline">{p.title.trim()}</button>
                          <p className="text-[11px]" style={{ color: "#4ade80" }}>In stock · FREE</p>
                        </div>
                        <button type="button" onClick={() => { playSound("click"); cartActions.remove(p.id); }} className="text-xs cursor-pointer" style={{ color: "#5bb0d6" }}>Delete</button>
                      </li>
                    ))}
                  </ul>
                )}
                {carted.length > 0 && <p className="text-sm mb-3 text-right">Subtotal ({carted.length}): <b>FREE</b></p>}
                <button type="button" onClick={() => { setCartOpen(false); openPage("contact"); }} className="w-full text-center font-bold text-sm py-2 rounded-full cursor-pointer" style={BTN_Y}>
                  Proceed to Hire →
                </button>
                {carted.length > 0 && <button type="button" onClick={() => cartActions.clear()} className="w-full text-center text-xs mt-2 cursor-pointer" style={{ color: "#5bb0d6" }}>Empty cart</button>}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <nav aria-label="Departments" className="px-3 sm:px-5 py-1.5 flex items-center gap-1 text-sm text-white overflow-x-auto" style={{ background: "#232F3E" }}>
        <button type="button" onClick={() => setMenuOpen(true)} className="hidden sm:flex items-center gap-1.5 font-bold px-2 py-1 rounded cursor-pointer hover:bg-white/10 whitespace-nowrap"><span aria-hidden>☰</span> All</button>
        {links.map((l) => (
          <button key={l.label} type="button" onClick={l.on} className="px-2.5 py-1 rounded whitespace-nowrap cursor-pointer hover:bg-white/10 transition-colors"
            style={{ opacity: l.active === false ? 0.8 : 1, boxShadow: l.active ? `inset 0 -2px 0 ${AMZ_ORANGE}` : undefined, fontWeight: l.active ? 700 : 500 }}>
            {l.label}
          </button>
        ))}
        <span className="hidden xl:flex ml-auto items-center gap-2 text-xs font-bold whitespace-nowrap pr-1"><PrimeTick /> FREE same-day delivery on one portfolio</span>
      </nav>

      <RouteProgress lite={lite} />

      <AnimatePresence>
        {toastOn && (
          <motion.div role="status" aria-live="polite" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}
            className="absolute right-3 top-full mt-3 w-[min(21rem,calc(100vw-1.5rem))] rounded-lg p-3 flex items-center gap-3 shadow-2xl border"
            style={{ background: "var(--surface)", borderColor: "var(--border)", color: "var(--text)" }}>
            <span className="w-8 h-8 rounded-full flex items-center justify-center font-bold shrink-0" style={{ background: AMZ_GREEN, color: "#fff" }} aria-hidden>✓</span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold">{added.ids.length > 1 ? `${added.ids.length} items added to Cart` : "Added to Cart"}</p>
              <p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>{added.ids.length > 1 ? "Your bundle is in the cart" : addedTitle}</p>
            </div>
            <button type="button" onClick={() => { setSeen(added.at); setCartOpen(true); }} className="text-xs font-bold px-3 py-1.5 rounded-full cursor-pointer shrink-0" style={BTN_Y}>View cart</button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {menuOpen && (
          <motion.div className="fixed inset-0 z-[260] flex" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <motion.aside role="dialog" aria-modal="true" aria-label="All departments"
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-[min(22rem,88vw)] h-full overflow-y-auto" style={{ background: "#fff", color: "#111" }}>
              <div className="flex items-center gap-3 px-5 py-4 text-white font-bold text-lg" style={{ background: "#232F3E" }}>
                <span className="w-8 h-8 rounded-full flex items-center justify-center text-sm" style={{ background: AMZ_ORANGE, color: "#111" }}>{profile.firstName.charAt(0)}</span>
                Hello, visitor
              </div>
              <Drawer title="Shop by section" items={[
                ["About this item", () => { setMenuOpen(false); openPage("about"); }],
                ["Specifications", () => { setMenuOpen(false); openPage("skills"); }],
                ["Shop all projects", () => { setMenuOpen(false); openPage("projects"); }],
                ["Ask the seller", () => { setMenuOpen(false); openPage("contact"); }],
              ]} />
              <Drawer title="Programs & features" items={[
                ["Today’s Deals", () => jump("deals")],
                ...(showExp ? ([["Order history", () => jump("experience")]] as [string, () => void][]) : []),
                ["Play Prime Dash", () => { setMenuOpen(false); openGame(); }],
              ]} />
              <Drawer title="Help & settings" items={[
                ["Switch company", () => { setMenuOpen(false); switchCompany(); }],
                ["Edit portfolio", () => { window.location.href = "/edit"; }],
              ]} />
            </motion.aside>
            <button type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)} className="flex-1 cursor-default" style={{ background: "rgba(0,0,0,.65)" }} />
            <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close" className="absolute top-3 left-[min(22.5rem,90vw)] text-white text-2xl cursor-pointer">✕</button>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

/** A thin delivery route under the header: the van drives along it as the page scrolls. Hidden in lite mode. */
function RouteProgress({ lite }: { lite: boolean }) {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const left = useTransform(scrollYProgress, (v) => `${v * 100}%`);
  if (lite || reduce) return null;
  return (
    <div aria-hidden className="relative h-[3px] pointer-events-none" style={{ background: "#0b0f12" }}>
      <motion.div className="absolute inset-0 origin-left" style={{ scaleX: scrollYProgress, background: `linear-gradient(90deg, ${AMZ_GREEN}, #4ade80)` }} />
      <motion.span className="absolute -top-[11px] text-[13px] leading-none" style={{ left, x: "-100%" }}>🚐</motion.span>
    </div>
  );
}

function Drawer({ title, items }: { title: string; items: [string, () => void][] }) {
  return (
    <div className="py-3 border-b" style={{ borderColor: "#d5d9d9" }}>
      <p className="px-5 py-1.5 font-bold text-[17px]">{title}</p>
      {items.map(([label, on]) => (
        <button key={label} type="button" onClick={on} className="w-full flex items-center justify-between px-5 py-3 text-sm text-left cursor-pointer hover:bg-[#eaeded]">
          {label}<span style={{ color: "#888" }} aria-hidden>›</span>
        </button>
      ))}
    </div>
  );
}
