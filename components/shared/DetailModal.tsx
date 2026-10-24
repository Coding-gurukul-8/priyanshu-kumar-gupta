"use client";

import { CSSProperties, ReactNode, useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useDetail } from "@/lib/DetailContext";
import { useApp } from "@/lib/AppContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { CompanyId } from "@/lib/types";
import { ProjectThumb } from "./Avatar";
import { SocialIcon } from "./SocialIcon";

const ok = (u?: string | null) => !!u && u.trim() !== "" && u.trim() !== "#";
const EASE = [0.22, 1, 0.36, 1] as const;
const stop = (e: { stopPropagation: () => void }) => e.stopPropagation();

/* ---------- one normalised view of an education entry or a project ---------- */
interface View {
  isProject: boolean;
  title: string;
  eyebrow: string;
  subtitle: string;
  facts: [string, string][];
  body: string;
  bullets: string[];
  chips: string[];
  image?: string | null;
  actions: { label: string; href: string; primary: boolean; github?: boolean }[];
}

const clean = (a?: string[]) => (a ?? []).filter(Boolean);
const facts = (rows: [string, string | undefined][]) => rows.filter((r): r is [string, string] => !!r[1] && r[1].trim() !== "");

interface PanelProps { v: View; close: () => void; calm: boolean; author: string }

function NoDetails({ v, style }: { v: View; style?: CSSProperties }) {
  if (v.isProject || v.body || v.bullets.length || v.chips.length) return null;
  return <p className="text-sm" style={style}>No further details yet. Add them in the editor under Education.</p>;
}

/* =====================================================================
   NETFLIX: "More Info" title card. Zooms up from the middle, poster header,
   episode-style list.
   ===================================================================== */
function NetflixPanel({ v, close, calm }: PanelProps) {
  return (
    <motion.div className="fixed inset-0 z-[500] overflow-y-auto sm:p-10" style={{ background: "rgba(0,0,0,.78)" }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close}>
      <motion.div role="dialog" aria-modal="true" aria-label={v.title}
        initial={calm ? { opacity: 0 } : { opacity: 0, scale: 0.8, y: 50 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={calm ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 20 }} transition={{ duration: 0.38, ease: EASE }}
        onClick={stop} className="relative mx-auto max-w-3xl min-h-full sm:min-h-0 overflow-hidden"
        style={{ background: "#181818", color: "#fff", borderRadius: 6, boxShadow: "0 28px 90px rgba(0,0,0,.85)" }}>
        <div className="relative h-64 sm:h-80">
          <ProjectThumb title={v.title} image={v.image} className="absolute inset-0" />
          <div className="absolute inset-0" style={{ background: "linear-gradient(0deg,#181818 2%,rgba(24,24,24,.2) 65%,rgba(0,0,0,.35))" }} />
          <button type="button" onClick={close} aria-label="Close" autoFocus
            className="absolute top-4 right-4 w-9 h-9 rounded-full cursor-pointer" style={{ background: "#181818" }}>✕</button>
          <div className="absolute left-6 right-6 bottom-6">
            <h2 className="font-display font-black uppercase tracking-tight text-3xl sm:text-5xl leading-none mb-4">{v.title}</h2>
            <div className="flex flex-wrap gap-2">
              {v.actions.map((a) => (
                <a key={a.label} href={a.href} target="_blank" rel="noreferrer"
                  className="px-5 py-2 font-bold text-sm rounded-[4px]" style={a.primary ? { background: "#fff", color: "#000" } : { background: "rgba(109,109,110,.7)" }}>
                  {a.primary ? "▶ " : ""}{a.label}</a>
              ))}
            </div>
          </div>
        </div>
        <div className="px-6 pb-8 pt-2 grid sm:grid-cols-[1fr_200px] gap-6">
          <div>
            <p className="text-sm font-bold mb-3" style={{ color: "#46d369" }}>{v.eyebrow}</p>
            {v.subtitle && <p className="font-semibold mb-2">{v.subtitle}</p>}
            {v.body && <p className="text-sm leading-relaxed mb-5 whitespace-pre-line" style={{ color: "#d2d2d2" }}>{v.body}</p>}
            {v.bullets.length > 0 && (
              <ol className="mb-2">
                {v.bullets.map((b, i) => (
                  <motion.li key={i} initial={calm ? false : { opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 + i * 0.07, duration: 0.4, ease: EASE }}
                    className="flex gap-4 items-start py-3 text-sm border-t" style={{ borderColor: "#404040" }}>
                    <span className="text-2xl w-6 shrink-0" style={{ color: "#777" }}>{i + 1}</span><span style={{ color: "#d2d2d2" }}>{b}</span>
                  </motion.li>
                ))}
              </ol>
            )}
            <NoDetails v={v} style={{ color: "#999" }} />
          </div>
          <div className="text-xs space-y-3" style={{ color: "#777" }}>
            {v.facts.map(([k, val]) => <p key={k}>{k}: <span style={{ color: "#fff" }}>{val}</span></p>)}
            {v.chips.length > 0 && <p>{v.isProject ? "Genres" : "Subjects"}: <span style={{ color: "#fff" }}>{v.chips.join(", ")}</span></p>}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* =====================================================================
   GOOGLE: knowledge panel. Slides in from the right on desktop, up on phones.
   ===================================================================== */
function GooglePanel({ v, close, calm }: PanelProps) {
  const slide = calm ? { opacity: 0 } : { x: 80, opacity: 0 };
  return (
    <motion.div className="fixed inset-0 z-[500]" style={{ background: "rgba(32,33,36,.45)" }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close}>
      <motion.aside role="dialog" aria-modal="true" aria-label={v.title}
        initial={slide} animate={{ x: 0, opacity: 1 }} exit={slide} transition={{ duration: 0.34, ease: EASE }}
        onClick={stop} className="absolute inset-y-0 right-0 w-full sm:w-[480px] overflow-y-auto"
        style={{ background: "#fff", color: "#202124", boxShadow: "-8px 0 32px rgba(0,0,0,.25)" }}>
        <ProjectThumb title={v.title} image={v.image} className="h-52 w-full" />
        <button type="button" onClick={close} aria-label="Close" autoFocus
          className="absolute top-3 right-3 w-9 h-9 rounded-full cursor-pointer bg-white shadow">✕</button>
        <div className="p-6">
          <h2 className="text-[28px] leading-tight" style={{ fontFamily: "Georgia, serif" }}>{v.title}</h2>
          <p className="text-sm mb-4" style={{ color: "#5f6368" }}>{v.subtitle || v.eyebrow}</p>
          <div className="flex flex-wrap gap-2 mb-5">
            {v.actions.map((a) => (
              <a key={a.label} href={a.href} target="_blank" rel="noreferrer" className="px-4 py-1.5 rounded-full border text-sm font-medium"
                style={a.primary ? { background: "#1a73e8", color: "#fff", borderColor: "#1a73e8" } : { borderColor: "#dadce0", color: "#1a73e8" }}>{a.label}</a>
            ))}
          </div>
          {v.body && <><p className="text-xs font-bold mb-1" style={{ color: "#5f6368" }}>Description</p>
            <p className="text-sm leading-relaxed mb-5 whitespace-pre-line">{v.body}</p></>}
          {v.facts.length > 0 && (
            <dl className="mb-5 text-sm">
              {v.facts.map(([k, val], i) => (
                <motion.div key={k} initial={calm ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 + i * 0.06 }} className="flex gap-2 py-1">
                  <dt className="font-bold">{k}:</dt><dd style={{ color: "#3c4043" }}>{val}</dd>
                </motion.div>
              ))}
            </dl>
          )}
          {v.bullets.length > 0 && <>
            <p className="text-xs font-bold mb-2" style={{ color: "#5f6368" }}>Highlights</p>
            <ul className="mb-5 space-y-2 text-sm">{v.bullets.map((b, i) => <li key={i} className="pl-3 border-l-2" style={{ borderColor: ["#4285f4", "#ea4335", "#fbbc05", "#34a853"][i % 4] }}>{b}</li>)}</ul></>}
          {v.chips.length > 0 && <div className="flex flex-wrap gap-2">
            {v.chips.map((c, i) => (
              <motion.span key={c} initial={calm ? false : { opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 + i * 0.04, type: "spring", stiffness: 420, damping: 22 }}
                className="text-xs px-3 py-1 rounded-full border" style={{ borderColor: "#dadce0", color: "#3c4043" }}>{c}</motion.span>
            ))}</div>}
          <NoDetails v={v} style={{ color: "#5f6368" }} />
        </div>
      </motion.aside>
    </motion.div>
  );
}

/* =====================================================================
   APPLE: full-screen product sheet. Expands out of blur, big type, spec rows.
   ===================================================================== */
function ApplePanel({ v, close, calm }: PanelProps) {
  const rows = [...v.facts, ...(v.chips.length ? ([[v.isProject ? "Built with" : "Subjects", v.chips.join(", ")]] as [string, string][]) : [])];
  return (
    <motion.div role="dialog" aria-modal="true" aria-label={v.title} className="fixed inset-0 z-[500] overflow-y-auto bg-black text-white"
      initial={calm ? { opacity: 0 } : { opacity: 0, scale: 1.06, filter: "blur(14px)" }} animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      exit={calm ? { opacity: 0 } : { opacity: 0, scale: 0.97, filter: "blur(8px)" }} transition={{ duration: 0.5, ease: EASE }}>
      <button type="button" onClick={close} aria-label="Close" autoFocus
        className="fixed top-4 right-4 z-10 w-10 h-10 rounded-full cursor-pointer backdrop-blur-xl" style={{ background: "rgba(255,255,255,.14)" }}>✕</button>
      <div className="max-w-3xl mx-auto px-6 pt-24 pb-24">
        <motion.p initial={calm ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="text-lg font-semibold mb-2" style={{ color: "#f56300" }}>{v.eyebrow}</motion.p>
        <motion.h2 initial={calm ? false : { opacity: 0, y: 30, filter: "blur(10px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ delay: 0.22, duration: 0.8, ease: EASE }}
          style={{ fontSize: "clamp(2.4rem,8vw,4.6rem)", letterSpacing: "-0.03em", lineHeight: 1.04, fontWeight: 700 }}>{v.title}.</motion.h2>
        {v.subtitle && <p className="text-xl sm:text-2xl text-white/65 mt-3">{v.subtitle}</p>}
        {v.image && <motion.div initial={calm ? false : { opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3, duration: 0.8, ease: EASE }} className="mt-10 rounded-[2rem] overflow-hidden">
          <ProjectThumb title={v.title} image={v.image} className="h-64 sm:h-96 w-full" /></motion.div>}
        {!v.image && v.isProject && <ProjectThumb title={v.title} image={null} className="h-48 sm:h-72 w-full rounded-[2rem] mt-10" />}
        {v.body && <p className="mt-10 text-xl sm:text-2xl leading-snug font-semibold whitespace-pre-line" style={{ letterSpacing: "-0.01em" }}>{v.body}</p>}
        {rows.length > 0 && <dl className="mt-12">{rows.map(([k, val], i) => (
          <motion.div key={k} initial={calm ? false : { opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.07, duration: 0.6, ease: EASE }}
            className="grid sm:grid-cols-[180px_1fr] gap-1 sm:gap-6 py-4 border-t border-white/15"><dt className="text-white/50">{k}</dt><dd>{val}</dd></motion.div>))}</dl>}
        {v.bullets.length > 0 && <ul className="mt-8 space-y-3 text-white/80">{v.bullets.map((b, i) => (
          <motion.li key={i} initial={calm ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.07 }} className="flex gap-3"><span style={{ color: "#2997ff" }}>✓</span>{b}</motion.li>))}</ul>}
        <div className="mt-10 flex flex-wrap items-center gap-5">
          {v.actions.map((a) => a.primary
            ? <a key={a.label} href={a.href} target="_blank" rel="noreferrer" className="px-7 py-3 rounded-full text-white font-medium" style={{ background: "#0071e3" }}>{a.label}</a>
            : <a key={a.label} href={a.href} target="_blank" rel="noreferrer" style={{ color: "#2997ff" }}>{a.label} ›</a>)}
        </div>
        <NoDetails v={v} style={{ color: "rgba(255,255,255,.5)" }} />
      </div>
    </motion.div>
  );
}

/* =====================================================================
   AMAZON: product detail page with a buy-box that slides in from the right.
   ===================================================================== */
function AmazonPanel({ v, close, calm }: PanelProps) {
  const spec = [...v.facts, ...(v.chips.length ? ([[v.isProject ? "Technologies" : "Subjects", v.chips.join(", ")]] as [string, string][]) : [])];
  return (
    <motion.div className="fixed inset-0 z-[500] overflow-y-auto sm:p-8" style={{ background: "rgba(0,0,0,.7)" }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close}>
      <motion.div role="dialog" aria-modal="true" aria-label={v.title}
        initial={calm ? { opacity: 0 } : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={calm ? { opacity: 0 } : { opacity: 0, y: 30 }} transition={{ duration: 0.3, ease: EASE }}
        onClick={stop} className="relative mx-auto max-w-5xl min-h-full sm:min-h-0 rounded-none sm:rounded-lg p-5 sm:p-8"
        style={{ background: "var(--surface)", color: "var(--text)", border: "1px solid var(--border)" }}>
        <button type="button" onClick={close} aria-label="Close" autoFocus className="absolute top-3 right-3 w-9 h-9 rounded cursor-pointer" style={{ background: "var(--surface-2)" }}>✕</button>
        <p className="text-xs mb-4 pr-10" style={{ color: "#5bb0d6" }}>{v.isProject ? "Projects" : "Education"} › {v.title}</p>
        <div className="grid lg:grid-cols-[1fr_270px] gap-6">
          <div>
            <ProjectThumb title={v.title} image={v.image} className="h-52 sm:h-72 w-full rounded-md mb-5" />
            <h2 className="text-2xl font-bold mb-1">{v.title}</h2>
            <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>{v.subtitle || v.eyebrow}</p>
            {v.body && <p className="text-sm leading-relaxed mb-5 whitespace-pre-line">{v.body}</p>}
            {v.bullets.length > 0 && <><h3 className="font-bold mb-2">About this item</h3>
              <ul className="list-disc pl-5 space-y-1.5 text-sm mb-6">{v.bullets.map((b, i) => <li key={i}>{b}</li>)}</ul></>}
            {spec.length > 0 && <><h3 className="font-bold mb-2">Specifications</h3>
              <table className="w-full text-sm mb-2"><tbody>{spec.map(([k, val], i) => (
                <motion.tr key={k} initial={calm ? false : { opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 + i * 0.07 }} style={{ background: i % 2 ? "transparent" : "var(--surface-2)" }}>
                  <th className="text-left font-semibold p-2.5 w-2/5 align-top">{k}</th><td className="p-2.5" style={{ color: "var(--text-muted)" }}>{val}</td></motion.tr>))}</tbody></table></>}
            <NoDetails v={v} style={{ color: "var(--text-muted)" }} />
          </div>
          <motion.aside initial={calm ? false : { opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.18, duration: 0.45, ease: EASE }}
            className="self-start rounded-lg p-4 lg:sticky lg:top-4" style={{ border: "1px solid var(--border)", background: "var(--surface-2)" }}>
            <p className="font-bold text-lg mb-1" style={{ color: "#2fc26b" }}>{v.isProject ? "Available now" : "Completed / ongoing"}</p>
            <p className="text-xs mb-4" style={{ color: "var(--text-muted)" }}>{v.eyebrow}</p>
            <div className="space-y-2">
              {v.actions.map((a) => (
                <a key={a.label} href={a.href} target="_blank" rel="noreferrer" className="block text-center text-sm font-semibold py-2 rounded-full transition-transform active:scale-95"
                  style={{ background: a.primary ? "#ffd814" : "#ffa41c", color: "#0f1111" }}>{a.label}</a>
              ))}
              {v.actions.length === 0 && <button type="button" onClick={close} className="w-full text-sm font-semibold py-2 rounded-full cursor-pointer" style={{ background: "#ffd814", color: "#0f1111" }}>Back to results</button>}
            </div>
          </motion.aside>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* =====================================================================
   META: a post card that rises from the bottom of the feed.
   ===================================================================== */
function MetaPanel({ v, close, calm, author }: PanelProps) {
  return (
    <motion.div className="fixed inset-0 z-[500] overflow-y-auto p-3 sm:p-10" style={{ background: "rgba(10,10,20,.7)" }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close}>
      <motion.article role="dialog" aria-modal="true" aria-label={v.title}
        initial={calm ? { opacity: 0 } : { opacity: 0, y: 140 }} animate={{ opacity: 1, y: 0 }} exit={calm ? { opacity: 0 } : { opacity: 0, y: 140 }}
        transition={{ type: "spring", stiffness: 260, damping: 28 }} onClick={stop}
        className="relative mx-auto max-w-xl overflow-hidden" style={{ background: "var(--surface)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 18 }}>
        <header className="flex items-center gap-3 p-4 pr-14">
          <span className="w-10 h-10 rounded-full grid place-items-center font-bold text-white shrink-0" style={{ background: "linear-gradient(135deg,var(--accent),var(--accent-2))" }}>{author.slice(0, 1).toUpperCase()}</span>
          <div className="min-w-0"><p className="font-bold text-sm leading-tight">{author}</p><p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>{v.eyebrow} · 🌐</p></div>
          <button type="button" onClick={close} aria-label="Close" autoFocus className="absolute top-3 right-3 w-9 h-9 rounded-full cursor-pointer" style={{ background: "var(--surface-2)" }}>✕</button>
        </header>
        <div className="px-4 pb-3">
          <h2 className="font-display font-bold text-xl mb-1">{v.title}</h2>
          {v.subtitle && <p className="text-sm font-semibold mb-1">{v.subtitle}</p>}
          {v.body && <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: "var(--text-muted)" }}>{v.body}</p>}
        </div>
        <ProjectThumb title={v.title} image={v.image} className="h-56 sm:h-72 w-full" />
        <div className="p-4">
          {v.bullets.length > 0 && <ul className="space-y-2 text-sm mb-3">{v.bullets.map((b, i) => (
            <motion.li key={i} initial={calm ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.08 }}>👉 {b}</motion.li>))}</ul>}
          {v.chips.length > 0 && <p className="text-sm mb-3" style={{ color: "var(--accent)" }}>{v.chips.map((c) => `#${c.replace(/\s+/g, "")}`).join(" ")}</p>}
          {v.facts.length > 0 && <p className="text-xs mb-3" style={{ color: "var(--text-muted)" }}>{v.facts.map(([k, val]) => `${k}: ${val}`).join(" · ")}</p>}
          <NoDetails v={v} style={{ color: "var(--text-muted)" }} />
        </div>
        <div className="grid border-t" style={{ borderColor: "var(--border)", gridTemplateColumns: `repeat(${Math.max(v.actions.length, 1)},1fr)` }}>
          {v.actions.length ? v.actions.map((a) => (
            <a key={a.label} href={a.href} target="_blank" rel="noreferrer" className="py-3 text-center text-sm font-semibold transition-colors hover:bg-white/5" style={{ color: a.primary ? "var(--accent)" : "var(--text-muted)" }}>
              {a.github ? "💻 " : "👍 "}{a.label}</a>
          )) : <button type="button" onClick={close} className="py-3 text-sm font-semibold cursor-pointer" style={{ color: "var(--text-muted)" }}>Close</button>}
        </div>
      </motion.article>
    </motion.div>
  );
}

/* =====================================================================
   CLASSIC: the original pop-up, unchanged in look.
   ===================================================================== */
function ClassicPanel({ v, close }: PanelProps) {
  const muted = { color: "var(--text-muted)" } as const;
  return (
    <motion.div className="fixed inset-0 z-[500] overflow-y-auto p-4 sm:p-10" style={{ background: "rgba(0,0,0,.72)" }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close}>
      <motion.div role="dialog" aria-modal="true" aria-label={v.title}
        initial={{ y: 36, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 36, opacity: 0 }} onClick={stop}
        className="relative max-w-3xl mx-auto overflow-hidden border"
        style={{ background: "var(--surface)", color: "var(--text)", borderColor: "var(--border)", borderRadius: "var(--radius)", boxShadow: "var(--shadow)" }}>
        <button type="button" onClick={close} aria-label="Close" autoFocus className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full cursor-pointer text-white" style={{ background: "rgba(0,0,0,.65)" }}>✕</button>
        {(v.isProject || v.image) && <ProjectThumb title={v.title} image={v.image} className={v.isProject ? "h-56 sm:h-72 w-full" : "h-44 w-full"} />}
        <div className="p-6 sm:p-8">
          <p className="text-xs font-bold mb-1" style={{ color: "var(--accent)" }}>{v.eyebrow}</p>
          <h2 className="font-display font-bold text-3xl mb-1 pr-10">{v.title}</h2>
          {v.subtitle && <p className="font-semibold mb-1">{v.subtitle}</p>}
          {!v.isProject && v.facts.length > 0 && <p className="text-sm mb-5" style={muted}>{v.facts.filter(([k]) => k !== "Dates").map(([, x]) => x).join(" · ")}</p>}
          {v.body && <p className="text-sm mb-5 leading-relaxed whitespace-pre-line" style={muted}>{v.body}</p>}
          {v.bullets.length > 0 && <ul className="list-disc pl-5 space-y-1.5 text-sm mb-5" style={muted}>{v.bullets.map((h, i) => <li key={i}>{h}</li>)}</ul>}
          {v.chips.length > 0 && <div className="flex flex-wrap gap-1.5 mb-6">{v.chips.map((t) => <span key={t} className="text-[11px] font-semibold px-2.5 py-1 rounded-full border" style={{ borderColor: "var(--border)", ...muted }}>{t}</span>)}</div>}
          <div className="flex flex-wrap gap-3 text-sm font-bold">
            {v.actions.map((a) => a.primary
              ? <a key={a.label} href={a.href} target="_blank" rel="noreferrer" className="px-5 py-2.5 rounded-[var(--radius)]" style={{ background: "var(--accent)", color: "var(--accent-contrast)" }}>{a.label}</a>
              : <a key={a.label} href={a.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[var(--radius)] border" style={{ borderColor: "var(--border)" }}>{a.github && <SocialIcon name="GitHub" size={16} />}{a.label}</a>)}
          </div>
          <NoDetails v={v} style={muted} />
        </div>
      </motion.div>
    </motion.div>
  );
}

const PANELS: Record<CompanyId, (p: PanelProps) => ReactNode> = {
  netflix: NetflixPanel, google: GooglePanel, apple: ApplePanel, amazon: AmazonPanel, meta: MetaPanel, adobe: ClassicPanel, classic: ClassicPanel,
};

/** One pop-up for education and project details. Each theme draws it in its own style and animates it in its own way. */
export function DetailModal() {
  const { detail, closeDetail } = useDetail();
  const { company } = useApp();
  const calm = !!useReducedMotion();
  const { data: { education, projects, profile } } = usePortfolioData();
  const open = !!detail;

  /* Esc, scroll lock and the browser/phone back button all close it. */
  useEffect(() => {
    if (!open) return;
    let popped = false;
    window.history.pushState({ detailModal: true }, "");
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeDetail();
    const onPop = () => { popped = true; closeDetail(); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", onPop);
      document.body.style.overflow = prev;
      if (!popped && (window.history.state as { detailModal?: boolean } | null)?.detailModal) window.history.back();
    };
  }, [open, closeDetail]);

  const edu = detail?.kind === "education" ? education[detail.index] : null;
  const proj = detail?.kind === "project" ? projects.find((p) => p.id === detail.id) : null;

  let v: View | null = null;
  if (proj) {
    const actions: View["actions"] = [];
    if (ok(proj.demo)) actions.push({ label: "Open live demo", href: proj.demo!, primary: true });
    if (ok(proj.github)) actions.push({ label: "Source code", href: proj.github!, primary: actions.length === 0, github: true });
    if (ok(proj.link) && actions.length === 0) actions.push({ label: "Open link", href: proj.link, primary: true });
    v = {
      isProject: true, title: proj.title, eyebrow: [proj.role?.trim(), proj.year, proj.status].filter(Boolean).join(" · "), subtitle: "",
      facts: facts([["Role", proj.role?.trim()], ["Year", proj.year], ["Status", proj.status]]),
      body: proj.description, bullets: clean(proj.highlights), chips: clean(proj.tags), image: proj.image, actions,
    };
  } else if (edu) {
    v = {
      isProject: false, title: edu.school, eyebrow: edu.dates, subtitle: edu.degree,
      facts: facts([["Dates", edu.dates], ["Grade", edu.grade], ["Location", edu.location]]),
      body: edu.details ?? "", bullets: clean(edu.highlights), chips: clean(edu.subjects), image: edu.image, actions: [],
    };
  }

  const Panel = PANELS[(company ?? "classic") as CompanyId];
  return (
    <AnimatePresence>
      {open && v && <Panel key="detail" v={v} close={closeDetail} calm={calm} author={profile.fullName} />}
    </AnimatePresence>
  );
}

/** A button that opens the detail pop-up for an education entry (edu = index) or a project (project = id). */
export function DetailLink({ edu, project, className = "", style, children, label }: {
  edu?: number; project?: number; className?: string; style?: React.CSSProperties; children: React.ReactNode; label?: string;
}) {
  const { openEducation, openProject } = useDetail();
  return (
    <button
      type="button"
      aria-label={label}
      onClick={(e) => { e.stopPropagation(); if (edu !== undefined) openEducation(edu); else if (project !== undefined) openProject(project); }}
      className={`cursor-pointer text-left ${className}`}
      style={style}
    >
      {children}
    </button>
  );
}
