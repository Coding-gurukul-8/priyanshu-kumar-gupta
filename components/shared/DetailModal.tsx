"use client";

import { CSSProperties, ReactNode, useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useDetail } from "@/lib/DetailContext";
import { useApp } from "@/lib/AppContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { CompanyId, EducationItem, Project } from "@/lib/types";
import { ProjectThumb } from "./Avatar";
import { SocialIcon } from "./SocialIcon";
import { useMyList } from "@/lib/useMyList";
import { matchOf, useLikes } from "@/lib/useNetflix";
import { PostFooter, PostHeader } from "./MetaBits";
import { AdobeMark } from "./AdobeBits";
import { slugOf as bashSlug, tagOf as bashTag, userOf as bashUser } from "./BashBits";
import { HdBox, Ico, NF_GREEN, NF_RED, NfArt, Rated, RoundBtn } from "./NetflixBits";

const ok = (u?: string | null) => !!u && u.trim() !== "" && u.trim() !== "#";
const EASE = [0.22, 1, 0.36, 1] as const;
const stop = (e: { stopPropagation: () => void }) => e.stopPropagation();

/* ---------- one normalised view of an education entry or a project ---------- */
interface View {
  /** Project id (only for projects); used by the Netflix panel for My List and "More Like This". */
  id?: number;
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

/** Lets a panel jump between every education entry and every project (used by the Adobe document tabs). */
interface Nav {
  kind: "education" | "project";
  tabs: { key: string; label: string; active: boolean; select: () => void }[];
  switchKind: (k: "education" | "project") => void;
  counts: { education: number; project: number };
}
interface PanelProps { v: View; close: () => void; calm: boolean; author: string; nav?: Nav }


function viewOfProject(proj: Project): View {
  const actions: View["actions"] = [];
  if (ok(proj.demo)) actions.push({ label: "Open live demo", href: proj.demo!, primary: true });
  if (ok(proj.github)) actions.push({ label: "Source code", href: proj.github!, primary: actions.length === 0, github: true });
  if (ok(proj.link) && actions.length === 0) actions.push({ label: "Open link", href: proj.link, primary: true });
  return {
    id: proj.id, isProject: true, title: proj.title, eyebrow: [proj.role?.trim(), proj.year, proj.status].filter(Boolean).join(" · "), subtitle: "",
    facts: facts([["Role", proj.role?.trim()], ["Year", proj.year], ["Status", proj.status]]),
    body: proj.description, bullets: clean(proj.highlights), chips: clean(proj.tags), image: proj.image, actions,
  };
}
function viewOfEdu(edu: EducationItem): View {
  return {
    isProject: false, title: edu.school, eyebrow: edu.dates, subtitle: edu.degree,
    facts: facts([["Dates", edu.dates], ["Grade", edu.grade], ["Location", edu.location]]),
    body: edu.details ?? "", bullets: clean(edu.highlights), chips: clean(edu.subjects), image: edu.image, actions: [],
  };
}

function NoDetails({ v, style }: { v: View; style?: CSSProperties }) {
  if (v.isProject || v.body || v.bullets.length || v.chips.length) return null;
  return <p className="text-sm" style={style}>No further details yet. Add them in the editor under Education.</p>;
}

/* =====================================================================
   NETFLIX: "More Info" title card. Zooms up from the middle; hero with Play, My List and
   thumbs up; episode-style highlights; "More Like This" for projects.
   ===================================================================== */
function NetflixPanel({ v, close, calm }: PanelProps) {
  const { data: { projects } } = usePortfolioData();
  const { openProject } = useDetail();
  const list = useMyList();
  const likes = useLikes();
  const box = useRef<HTMLDivElement>(null);
  /* jumping to another title in "More Like This" starts that title at the top */
  useEffect(() => { box.current?.scrollTo({ top: 0 }); }, [v.id, v.title]);

  const pid = v.isProject ? v.id : undefined;
  const inList = pid !== undefined && list.ids.includes(pid);
  const liked = pid !== undefined && likes.ids.includes(pid);
  const related = pid === undefined ? [] : projects
    .filter((p) => p.id !== pid)
    .map((p) => ({ p, score: p.tags.filter((t) => v.chips.includes(t)).length }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((x) => x.p);

  return (
    <motion.div ref={box} className="fixed inset-0 z-[500] overflow-y-auto sm:p-10" style={{ background: "rgba(0,0,0,.78)" }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close}>
      <motion.div role="dialog" aria-modal="true" aria-label={v.title}
        initial={calm ? { opacity: 0 } : { opacity: 0, scale: 0.8, y: 50 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={calm ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 20 }} transition={{ duration: 0.38, ease: EASE }}
        onClick={stop} className="relative mx-auto max-w-[850px] min-h-full sm:min-h-0 overflow-hidden"
        style={{ background: "#181818", color: "#fff", borderRadius: 6, boxShadow: "0 28px 90px rgba(0,0,0,.85)" }}>
        <div className="relative aspect-[4/3] sm:aspect-video overflow-hidden">
          <div className="nf-kb absolute inset-0"><NfArt p={{ id: v.id ?? 0, title: v.title, image: v.image }} i={1} text={false} /></div>
          <div className="absolute inset-0" style={{ background: "linear-gradient(0deg,#181818 2%,rgba(24,24,24,.25) 60%,rgba(0,0,0,.4))" }} />
          <button type="button" onClick={close} aria-label="Close" autoFocus
            className="absolute top-4 right-4 w-9 h-9 rounded-full cursor-pointer grid place-items-center" style={{ background: "#181818" }}><Ico n="close" size={18} /></button>
          <div className="absolute left-5 sm:left-10 right-5 sm:right-10 bottom-6">
            <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.3em] text-white/70 mb-2"><span className="font-display text-xl leading-none tracking-normal" style={{ color: NF_RED }}>P</span>{v.isProject ? "PROJECT" : "EPISODE"}</p>
            <h2 className="font-display tracking-wide text-3xl sm:text-5xl leading-[0.98] mb-4">{v.title}</h2>
            <div className="flex flex-wrap items-center gap-2.5">
              {v.actions.map((a) => (
                <a key={a.label} href={a.href} target="_blank" rel="noreferrer"
                  className="flex items-center gap-2 px-5 sm:px-6 py-2 font-bold text-sm sm:text-base rounded-[4px] hover:opacity-80 transition-opacity" style={a.primary ? { background: "#fff", color: "#000" } : { background: "rgba(109,109,110,.7)" }}>
                  {a.primary && <Ico n="play" size={20} />}{a.label}</a>
              ))}
              {pid !== undefined && (
                <>
                  <RoundBtn label={inList ? "Remove from My List" : "Add to My List"} onClick={() => list.toggle(pid)} pressed={inList} size={38}><Ico n={inList ? "check" : "plus"} size={19} /></RoundBtn>
                  <RoundBtn label={liked ? "Remove rating" : "I like this"} onClick={() => likes.toggle(pid)} pressed={liked} size={38}><Ico n="thumb" size={18} /></RoundBtn>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="px-5 sm:px-10 pb-10 pt-2 grid sm:grid-cols-[1.7fr_1fr] gap-6 sm:gap-10">
          <div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm font-bold mb-3">
              {pid !== undefined && <span style={{ color: NF_GREEN }}>{matchOf(pid)}% Match</span>}
              {pid !== undefined && <><Rated /><HdBox /></>}<span className="text-white/65 font-semibold">{v.eyebrow}</span>
            </div>
            {v.subtitle && <p className="font-semibold mb-2">{v.subtitle}</p>}
            {v.body && <p className="text-sm leading-relaxed mb-5 whitespace-pre-line" style={{ color: "#d2d2d2" }}>{v.body}</p>}
            {v.bullets.length > 0 && (
              <>
                {v.isProject && <h3 className="nf-sans text-xl mb-1">Episodes</h3>}
                <ol className="mb-2">
                  {v.bullets.map((b, i) => (
                    <motion.li key={`${v.title}-${i}`} initial={calm ? false : { opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 + i * 0.07, duration: 0.4, ease: EASE }}
                      className="flex gap-4 items-start py-3 text-sm border-t" style={{ borderColor: "#404040" }}>
                      <span className="text-2xl w-6 shrink-0 text-center" style={{ color: "#777" }}>{i + 1}</span><span style={{ color: "#d2d2d2" }}>{b}</span>
                    </motion.li>
                  ))}
                </ol>
              </>
            )}
            <NoDetails v={v} style={{ color: "#999" }} />
          </div>
          <div className="text-[13px] space-y-3 leading-snug" style={{ color: "#777" }}>
            {v.facts.map(([k, val]) => <p key={k}>{k}: <span style={{ color: "#fff" }}>{val}</span></p>)}
            {v.chips.length > 0 && <p>{v.isProject ? "Genres" : "Subjects"}: <span style={{ color: "#fff" }}>{v.chips.join(", ")}</span></p>}
          </div>
          {related.length > 0 && (
            <div className="sm:col-span-2 mt-2">
              <h3 className="nf-sans text-xl mb-3">More Like This</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {related.map((r, i) => (
                  <div key={r.id} className="rounded-[4px] overflow-hidden flex flex-col" style={{ background: "#2f2f2f" }}>
                    <button type="button" onClick={() => openProject(r.id)} className="relative block aspect-video cursor-pointer text-left" aria-label={`${r.title}: more info`}>
                      <span className="absolute inset-0 block"><NfArt p={r} i={i} /></span>
                      {r.image && <span className="absolute inset-x-0 bottom-0 px-2 pb-1.5 pt-6 text-[12px] font-bold leading-tight" style={{ background: "linear-gradient(to top,rgba(0,0,0,.85),transparent)" }}>{r.title}</span>}
                    </button>
                    <div className="p-3 flex-1 flex flex-col">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2 text-[11px] font-bold"><span style={{ color: NF_GREEN }}>{matchOf(r.id)}% Match</span>{r.year && <span className="text-white/60 font-semibold">{r.year}</span>}</div>
                        <RoundBtn label={list.ids.includes(r.id) ? "Remove from My List" : "Add to My List"} onClick={() => list.toggle(r.id)} pressed={list.ids.includes(r.id)} size={28}><Ico n={list.ids.includes(r.id) ? "check" : "plus"} size={14} /></RoundBtn>
                      </div>
                      <p className="text-[12px] leading-snug line-clamp-3" style={{ color: "#bcbcbc" }}>{r.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {v.isProject && (
            <div className="sm:col-span-2 mt-2 text-[13px] leading-relaxed" style={{ color: "#777" }}>
              <h3 className="nf-sans text-xl mb-3 text-white">About <b>{v.title.split(/\s+[—–-]\s+/)[0]}</b></h3>
              {v.facts.map(([k, val]) => <p key={k} className="mb-1">{k}: <span style={{ color: "#d2d2d2" }}>{val}</span></p>)}
              {v.chips.length > 0 && <p className="mb-1">Genres: <span style={{ color: "#d2d2d2" }}>{v.chips.join(", ")}</span></p>}
              <p>Maturity rating: <span className="nf-rate align-middle">A+</span> <span style={{ color: "#d2d2d2" }}>Suitable for recruiters, clients and friends</span></p>
            </div>
          )}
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
    <motion.div className="fixed inset-0 z-[500] overflow-y-auto p-3 sm:p-10" style={{ background: "rgba(0,0,0,.65)" }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close}>
      <motion.article role="dialog" aria-modal="true" aria-label={v.title}
        initial={calm ? { opacity: 0 } : { opacity: 0, y: 140 }} animate={{ opacity: 1, y: 0 }} exit={calm ? { opacity: 0 } : { opacity: 0, y: 140 }}
        transition={{ type: "spring", stiffness: 260, damping: 28 }} onClick={stop}
        className="relative mx-auto max-w-xl overflow-hidden" style={{ background: "var(--surface)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 12 }}>
        {/* Facebook post dialog: title bar with the close button, then the same post anatomy as the feed */}
        <div className="relative h-14 grid place-items-center border-b" style={{ borderColor: "var(--border)" }}>
          <p className="font-bold text-[17px]">{author.split(" ")[0]}&apos;s post</p>
          <button type="button" onClick={close} aria-label="Close" autoFocus className="absolute top-2.5 right-3 w-9 h-9 rounded-full cursor-pointer" style={{ background: "var(--surface-2)" }}>✕</button>
        </div>
        <PostHeader name={author} sub={`${v.eyebrow} · 🌐`} />
        <div className="px-4 pb-3">
          <h2 className="font-semibold text-[17px] mb-1">{v.title}</h2>
          {v.subtitle && <p className="text-[15px] font-semibold mb-1">{v.subtitle}</p>}
          {v.body && <p className="text-[15px] leading-snug whitespace-pre-line" style={{ color: "var(--text)" }}>{v.body}</p>}
        </div>
        <ProjectThumb title={v.title} image={v.image} className="h-56 sm:h-72 w-full" />
        <div className="p-4">
          {v.bullets.length > 0 && <ul className="space-y-2 text-[15px] mb-3">{v.bullets.map((b, i) => (
            <motion.li key={i} initial={calm ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.08 }}>👉 {b}</motion.li>))}</ul>}
          {v.chips.length > 0 && <p className="text-[15px] mb-3" style={{ color: "var(--accent)" }}>{v.chips.map((c) => `#${c.replace(/\s+/g, "")}`).join(" ")}</p>}
          {v.facts.length > 0 && <p className="text-xs mb-3" style={{ color: "var(--text-muted)" }}>{v.facts.map(([k, val]) => `${k}: ${val}`).join(" · ")}</p>}
          <NoDetails v={v} style={{ color: "var(--text-muted)" }} />
        </div>
        <PostFooter seed={v.title} />
        <div className="grid" style={{ gridTemplateColumns: `repeat(${Math.max(v.actions.length, 1)},1fr)` }}>
          {v.actions.length ? v.actions.map((a) => (
            <a key={a.label} href={a.href} target="_blank" rel="noreferrer" className="py-3 text-center text-sm font-semibold transition-colors hover:bg-white/10" style={{ color: a.primary ? "var(--accent)" : "var(--text-muted)" }}>
              {a.github ? "💻 " : "↗ "}{a.label}</a>
          )) : <button type="button" onClick={close} className="py-3 text-sm font-semibold cursor-pointer" style={{ color: "var(--text-muted)" }}>Close</button>}
        </div>
      </motion.article>
    </motion.div>
  );
}

/* =====================================================================
   ADOBE: creative-suite workspace. Document tab + toolbar on top, an artboard
   canvas, a properties panel (facts, swatches) and a layers panel whose rows
   stack in one by one. A timeline scrubber sweeps once along the bottom.
   Full-screen sheet on phones (panels stack under the artboard).
   ===================================================================== */
const SWATCHES = ["#FA0F00", "#31A8FF", "#FF9A00", "#D291FF", "#FF3366", "#9999FF"];

function AdobePanel({ v, close, calm, nav }: PanelProps) {
  const layers = v.bullets.length ? v.bullets : v.body ? [v.body.split("\n")[0].slice(0, 90)] : [];
  const rows = [...v.facts];
  return (
    <motion.div role="dialog" aria-modal="true" aria-label={v.title}
      className="fixed inset-0 z-[500] overflow-y-auto flex flex-col"
      style={{ background: "#1a1a1a", color: "#f4f4f4" }}
      initial={calm ? { opacity: 0 } : { opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }}
      exit={calm ? { opacity: 0 } : { opacity: 0, scale: 0.96 }} transition={{ duration: 0.34, ease: EASE }}>
      {/* title bar: app mark, Education / Projects toggle, close */}
      <div className="flex items-center gap-2 px-3 h-11 shrink-0 sticky top-0 z-10" style={{ background: "#121212", borderBottom: "1px solid #333" }}>
        <AdobeMark size={24} />
        {nav ? (
          <div role="tablist" aria-label="Show" className="flex rounded overflow-hidden text-xs font-bold" style={{ background: "#2c2c2c", border: "1px solid #3d3d3d" }}>
            {([["education", "Education", nav.counts.education], ["project", "Projects", nav.counts.project]] as const).map(([k, label, count]) => (
              <button key={k} type="button" role="tab" aria-selected={nav.kind === k} disabled={!count} onClick={() => nav.switchKind(k)}
                className="px-3 py-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-default"
                style={nav.kind === k ? { background: "#31A8FF", color: "#001E36" } : { color: "#c8c8c8" }}>
                {label} <span className="opacity-70">{count}</span>
              </button>
            ))}
          </div>
        ) : (
          <span className="text-xs px-3 py-1 rounded-t truncate max-w-[60%]" style={{ background: "#2c2c2c", borderTop: "2px solid #31A8FF" }}>
            {v.title}{v.isProject ? ".psd" : ".edu"} @ 100%
          </span>
        )}
        <span className="flex-1" />
        <button type="button" onClick={close} aria-label="Close" autoFocus
          className="w-8 h-8 rounded cursor-pointer text-sm" style={{ background: "#2c2c2c" }}>✕</button>
      </div>

      {/* document tabs: every entry of the chosen kind, click to switch */}
      {nav && (
        <div role="tablist" aria-label={nav.kind === "project" ? "Projects" : "Education"} className="flex items-end gap-0.5 px-2 pt-1.5 overflow-x-auto no-scrollbar shrink-0 sticky top-11 z-10" style={{ background: "#161616", borderBottom: "1px solid #333" }}>
          {nav.tabs.map((t) => (
            <button key={t.key} type="button" role="tab" aria-selected={t.active} onClick={t.select}
              className="relative text-xs px-3.5 py-2 rounded-t whitespace-nowrap max-w-[220px] truncate cursor-pointer transition-colors"
              style={t.active ? { background: "#2c2c2c", color: "#fff", borderTop: "2px solid #31A8FF" } : { background: "#1e1e1e", color: "#8e8e8e", borderTop: "2px solid transparent" }}>
              {t.label}{nav.kind === "project" ? ".psd" : ".edu"}
            </button>
          ))}
        </div>
      )}

      <div key={`${v.isProject}-${v.title}`} className="flex-1 grid lg:grid-cols-[48px_1fr_290px]">
        {/* tool strip (desktop) */}
        <div className="hidden lg:flex flex-col items-center gap-3 py-4" style={{ background: "#232323", borderRight: "1px solid #333" }}>
          {["▢", "✥", "✎", "T", "◐"].map((t, i) => (
            <motion.span key={t} initial={calm ? false : { opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.05 }}
              className="w-8 h-8 rounded grid place-items-center text-sm" style={{ background: i === 1 ? "#31A8FF" : "#2c2c2c", color: i === 1 ? "#001E36" : "#a8a8a8" }}>{t}</motion.span>
          ))}
        </div>

        {/* canvas with the artboard */}
        <div className="p-4 sm:p-8 min-w-0" style={{ background: "repeating-conic-gradient(#202020 0% 25%, #1c1c1c 0% 50%) 0 0/20px 20px" }}>
          <p className="text-[11px] mb-2" style={{ color: "#a8a8a8" }}>{v.isProject ? "Artboard 1 — Project" : "Artboard 1 — Education"}</p>
          <motion.div initial={calm ? false : { opacity: 0, scale: 0.88 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.12, duration: 0.6, ease: EASE }}
            className="relative mx-auto max-w-3xl" style={{ background: "#232323", outline: "1px solid #31A8FF", boxShadow: "0 24px 70px rgba(0,0,0,.6)" }}>
            {/* selection handles */}
            {["-top-1 -left-1", "-top-1 -right-1", "-bottom-1 -left-1", "-bottom-1 -right-1"].map((p) => (
              <span key={p} className={`absolute ${p} w-2 h-2 z-10`} style={{ background: "#fff", border: "1px solid #31A8FF" }} />
            ))}
            {(v.isProject || v.image) && <ProjectThumb title={v.title} image={v.image} className="h-52 sm:h-80 w-full" />}
            <div className="p-5 sm:p-8">
              <p className="text-xs font-bold mb-1" style={{ color: "#31A8FF" }}>{v.eyebrow}</p>
              <h2 className="font-extrabold tracking-tight text-3xl sm:text-4xl leading-tight">{v.title}</h2>
              {v.subtitle && <p className="font-semibold mt-1">{v.subtitle}</p>}
              {v.body && <p className="text-sm leading-relaxed mt-4 whitespace-pre-line" style={{ color: "#c8c8c8" }}>{v.body}</p>}
              {v.actions.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-6">
                  {v.actions.map((a) => (
                    <a key={a.label} href={a.href} target="_blank" rel="noreferrer" className="px-4 py-2 rounded text-sm font-bold"
                      style={a.primary ? { background: "#FA0F00", color: "#fff" } : { border: "1px solid #555" }}>{a.label}</a>
                  ))}
                </div>
              )}
              <NoDetails v={v} style={{ color: "#a8a8a8" }} />
            </div>
          </motion.div>
        </div>

        {/* right dock: properties + layers */}
        <aside className="lg:border-l" style={{ background: "#232323", borderColor: "#333" }}>
          <p className="px-4 py-2 text-[11px] font-bold uppercase tracking-wider" style={{ background: "#2c2c2c", color: "#a8a8a8" }}>Properties</p>
          <dl className="px-4 py-3 text-sm">
            {rows.map(([k, val], i) => (
              <motion.div key={k} initial={calm ? false : { opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 + i * 0.06 }}
                className="flex justify-between gap-3 py-1.5 border-b" style={{ borderColor: "#333" }}>
                <dt style={{ color: "#a8a8a8" }}>{k}</dt><dd className="text-right">{val}</dd>
              </motion.div>
            ))}
          </dl>
          {v.chips.length > 0 && <>
            <p className="px-4 py-2 text-[11px] font-bold uppercase tracking-wider" style={{ background: "#2c2c2c", color: "#a8a8a8" }}>{v.isProject ? "Swatches — built with" : "Swatches — subjects"}</p>
            <div className="px-4 py-3 flex flex-wrap gap-2">
              {v.chips.map((c, i) => (
                <motion.span key={c} initial={calm ? false : { opacity: 0, scale: 0.3 }} animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4 + i * 0.05, type: "spring", stiffness: 500, damping: 18 }}
                  className="inline-flex items-center gap-1.5 text-xs pl-1.5 pr-2.5 py-1 rounded" style={{ background: "#2c2c2c", border: "1px solid #3d3d3d" }}>
                  <span className="w-3 h-3 rounded-sm" style={{ background: SWATCHES[i % SWATCHES.length] }} />{c}
                </motion.span>
              ))}
            </div>
          </>}
          {layers.length > 0 && <>
            <p className="px-4 py-2 text-[11px] font-bold uppercase tracking-wider" style={{ background: "#2c2c2c", color: "#a8a8a8" }}>Layers</p>
            <ul className="py-1">
              {layers.map((b, i) => (
                <motion.li key={i} initial={calm ? false : { opacity: 0, y: -18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 + i * 0.09, duration: 0.35, ease: EASE }}
                  className="flex items-start gap-2 px-4 py-2 text-xs border-b" style={{ borderColor: "#303030", background: i === 0 ? "rgba(49,168,255,.14)" : "transparent" }}>
                  <span style={{ color: "#a8a8a8" }}>👁</span><span style={{ color: "#dcdcdc" }}>{b}</span>
                </motion.li>
              ))}
            </ul>
          </>}
        </aside>
      </div>

      {/* timeline with a scrubber that sweeps once */}
      <div key={`tl-${v.isProject}-${v.title}`} className="h-9 shrink-0 relative overflow-hidden sticky bottom-0" style={{ background: "#121212", borderTop: "1px solid #333" }} aria-hidden>
        <div className="absolute inset-y-0 left-0 right-0" style={{ background: "repeating-linear-gradient(90deg,#333 0 1px,transparent 1px 40px)" }} />
        <motion.div className="absolute top-0 bottom-0 w-px" style={{ background: "#FA0F00", left: 0 }}
          initial={calm ? { left: "100%" } : { left: "0%" }} animate={{ left: "100%" }} transition={{ duration: calm ? 0 : 1.4, ease: "easeInOut", delay: 0.2 }}>
          <span className="absolute -top-0 -left-1.5 w-3 h-3" style={{ background: "#FA0F00", clipPath: "polygon(0 0,100% 0,50% 100%)" }} />
        </motion.div>
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px]" style={{ color: "#777" }}>00:00:{String(Math.min(layers.length, 59)).padStart(2, "0")}</span>
      </div>
    </motion.div>
  );
}

/* =====================================================================
   BASH MODE (theme id "classic"): a terminal window that `cat`s the project or the education entry.
   ===================================================================== */
function BashPanel({ v, close, calm, author }: PanelProps) {
  const user = bashUser(author.split(" ")[0] ?? author);
  const proj = v.isProject;
  const file = proj ? `${bashSlug(v.title)}.md` : `${bashSlug(v.title)}.log`;
  const mono = { fontFamily: "var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace)" } as const;
  const prompt = <span><span style={{ color: "#98c379" }}>guest</span><span style={{ color: "#6b7080" }}>@</span><span style={{ color: "#61afef" }}>{user}</span><span style={{ color: "#6b7080" }}>:~$ </span></span>;
  return (
    <motion.div className="fixed inset-0 z-[500] overflow-y-auto p-3 sm:p-10" style={{ background: "rgba(6,5,10,.82)" }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close}>
      <motion.div role="dialog" aria-modal="true" aria-label={v.title} className="bs-modal" onClick={stop}
        initial={calm ? { opacity: 0 } : { opacity: 0, y: 28, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={calm ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.98 }} transition={{ duration: 0.22, ease: EASE }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7, padding: "10px 14px", background: "#15131c", borderBottom: "1px solid #2a2d36", ...mono }}>
          <button type="button" onClick={close} aria-label="Close" autoFocus style={{ width: 12, height: 12, borderRadius: "50%", background: "#ff5f56", cursor: "pointer" }} />
          <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#ffbd2e" }} /><span style={{ width: 12, height: 12, borderRadius: "50%", background: "#27c93f" }} />
          <span style={{ flex: 1, textAlign: "center", fontSize: 12, color: "#8a8fa0", paddingRight: 40, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>bash — cat {file}</span>
        </div>

        {(proj || v.image) && <div style={{ borderBottom: "1px solid #2a2d36" }}><ProjectThumb title={v.title} image={v.image} className={proj ? "h-48 sm:h-64 w-full" : "h-40 w-full"} /></div>}

        <div style={{ padding: "18px 22px 24px", fontSize: 13.5, lineHeight: 1.75, color: "#d7dae0", ...mono }}>
          <div>{prompt}cat {file}</div>
          <h2 style={{ margin: "10px 0 2px", fontSize: 22, fontWeight: 700, color: "#fff", fontFamily: "var(--font-display)", lineHeight: 1.2 }}><span style={{ color: "var(--ac, #ff6b5b)" }}># </span>{v.title}</h2>
          {(v.subtitle || v.eyebrow) && <div style={{ color: "#61afef" }}>{v.subtitle || v.eyebrow}</div>}
          {v.facts.length > 0 && <div style={{ margin: "10px 0" }}>{v.facts.map(([k, x]) => <div key={k}><span style={{ color: "var(--ac, #ff6b5b)" }}>{k.toLowerCase().replace(/\s+/g, "_")}</span><span style={{ color: "#6b7080" }}>: </span>{x}</div>)}</div>}
          {v.body && <p style={{ margin: "10px 0", whiteSpace: "pre-line", fontFamily: "var(--font-body)", fontSize: 15, color: "#c9ccd6" }}>{v.body}</p>}
          {v.bullets.length > 0 && <div style={{ margin: "8px 0" }}>{v.bullets.map((h, i) => <div key={i}><span style={{ color: "#6b7080" }}># </span>{h}</div>)}</div>}
          {v.chips.length > 0 && <div style={{ display: "flex", flexWrap: "wrap", gap: "2px 12px", margin: "8px 0", color: "var(--ac, #ff6b5b)" }}>{v.chips.map((t) => <span key={t}>#{bashTag(t)}</span>)}</div>}
          {v.actions.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
              {v.actions.map((a) => (
                <a key={a.label} href={a.href} target="_blank" rel="noreferrer" style={{ padding: "8px 16px", borderRadius: 6, fontWeight: 700, fontSize: 13, display: "inline-flex", alignItems: "center", gap: 8, ...(a.primary ? { background: "var(--ac, #ff6b5b)", color: "#121018" } : { border: "1px solid #2a2d36", color: "#d7dae0" }) }}>
                  {a.github && <SocialIcon name="GitHub" size={15} />}$ {a.label.toLowerCase()} ↗
                </a>
              ))}
            </div>
          )}
          <div style={{ marginTop: 14 }}>{prompt}<span style={{ display: "inline-block", width: 8, height: 15, verticalAlign: "-2px", background: "var(--ac, #ff6b5b)" }} /></div>
          <NoDetails v={v} style={{ color: "#6b7080" }} />
        </div>
      </motion.div>
    </motion.div>
  );
}

const PANELS: Record<CompanyId, (p: PanelProps) => ReactNode> = {
  netflix: NetflixPanel, google: GooglePanel, apple: ApplePanel, amazon: AmazonPanel, meta: MetaPanel, adobe: AdobePanel, classic: BashPanel,
};

/** One pop-up for education and project details. Each theme draws it in its own style and animates it in its own way. */
export function DetailModal() {
  const { detail, closeDetail, openEducation, openProject } = useDetail();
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
  if (proj) v = viewOfProject(proj);
  else if (edu) v = viewOfEdu(edu);

  const nav: Nav | undefined = company === "adobe" && detail ? {
    kind: detail.kind,
    counts: { education: education.length, project: projects.length },
    switchKind: (k) => { if (k === "education" && education.length) openEducation(0); if (k === "project" && projects.length) openProject(projects[0].id); },
    tabs: detail.kind === "education"
      ? education.map((e, i) => ({ key: `e${i}`, label: e.school || e.degree || `Entry ${i + 1}`, active: detail.index === i, select: () => openEducation(i) }))
      : projects.map((p) => ({ key: `p${p.id}`, label: p.title, active: detail.id === p.id, select: () => openProject(p.id) })),
  } : undefined;

  const Panel = PANELS[(company ?? "classic") as CompanyId];
  return (
    <AnimatePresence>
      {open && v && <Panel key="detail" v={v} close={closeDetail} calm={calm} author={profile.fullName} nav={nav} />}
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
