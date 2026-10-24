"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { Variants } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { companies, CompanyMeta } from "@/lib/companies";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { CompanyId } from "@/lib/types";
import { AppleLogo, NetflixN } from "@/components/shared/BrandMarks";

const EASE = [0.16, 1, 0.3, 1] as [number, number, number, number];

/* Everything on this page runs on one clock (seconds from mount):
   eyebrow 0.05 → headline 0.15 → subline 0.35 → cards start 0.5, 70ms apart → hint after the last card. */
const T = { eyebrow: 0.05, title: 0.15, sub: 0.35, cards: 0.5, step: 0.07 };

const container: Variants = { hidden: {}, show: { transition: { staggerChildren: T.step, delayChildren: T.cards } } };
const item: Variants = {
  hidden: { opacity: 0, y: 28, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, ease: EASE } },
};

/* ───────────── brand glyphs: each has a small, faithful hover animation ───────────── */
function Glyph({ id, replay }: { id: CompanyId; replay: number }) {
  switch (id) {
    case "google": {
      const cols = ["#4285F4", "#EA4335", "#FBBC05", "#34A853"];
      return (
        <div className="flex items-end gap-[5px] h-9">
          {cols.map((c, i) => (
            <motion.i
              key={c}
              className="block w-[9px] h-[9px] rounded-full"
              style={{ background: c }}
              variants={{ rest: { y: 0 }, hover: { y: [0, -16, 0], transition: { duration: 0.55, delay: i * 0.07, ease: "easeOut" } } }}
            />
          ))}
        </div>
      );
    }
    case "apple":
      return (
        <motion.div
          variants={{ rest: { scale: 1, y: 0 }, hover: { scale: [1, 1.1, 1], y: [0, -2, 0], transition: { duration: 0.6, ease: EASE } } }}
        >
          <AppleLogo size={34} />
        </motion.div>
      );
    case "amazon":
      return (
        <svg viewBox="0 0 48 40" width="42" height="36" fill="none" stroke="#FF9900" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
          <motion.path
            d="M6 20 Q24 34 40 20"
            variants={{ rest: { pathLength: 1 }, hover: { pathLength: [0, 1], transition: { duration: 0.55, ease: "easeOut" } } }}
          />
          <motion.path
            d="M33 17 L41 20 L37 28"
            variants={{ rest: { opacity: 1 }, hover: { opacity: [0, 0, 1], transition: { duration: 0.55, times: [0, 0.8, 1] } } }}
          />
        </svg>
      );
    case "netflix":
      // remounting on every hover replays the real build: bars rise → diagonal ribbon draws in
      return (
        <NetflixN
          key={replay}
          animated={replay > 0}
          start={0}
          barDur={0.42}
          barGap={0.1}
          diagStart={0.32}
          diagDur={0.5}
          className="h-9 w-auto"
          style={{ width: 25, height: 36 }}
        />
      );
    case "meta":
      return (
        <svg viewBox="0 0 60 32" width="52" height="28" fill="none">
          <defs>
            <linearGradient id="selMeta" x1="0" x2="1">
              <stop offset="0" stopColor="#0A7CFF" /><stop offset=".55" stopColor="#1877F2" /><stop offset="1" stopColor="#7C3AED" />
            </linearGradient>
          </defs>
          <motion.path
            d="M30 16 C22 4 4 4 4 16 C4 28 22 28 30 16 C38 4 56 4 56 16 C56 28 38 28 30 16 Z"
            stroke="url(#selMeta)" strokeWidth="5.5" strokeLinecap="round"
            variants={{ rest: { pathLength: 1 }, hover: { pathLength: [0, 1], transition: { duration: 0.8, ease: "easeInOut" } } }}
          />
        </svg>
      );
    case "adobe":
      return (
        <svg viewBox="0 0 36 36" className="h-9 w-9" aria-hidden>
          <rect width="36" height="36" rx="7" fill="#FA0F00" />
          <motion.path d="M9 28 L16 8 H19 L12.5 28 Z M27 28 L20 8 H17.2 L23.8 28 Z M13.2 22.5 H23 L24 25.5 H12.2 Z" fill="#fff"
            variants={{ rest: { opacity: 1, scale: 1 }, hover: { opacity: [0.4, 1], scale: [0.88, 1], transition: { duration: 0.5 } } }}
            style={{ transformOrigin: "18px 18px" }} key={replay} />
        </svg>
      );
    default:
      return (
        <div className="flex items-center font-mono text-[#FF6B5B] text-xl h-9">
          <span>&gt;_</span>
          <motion.i
            className="block w-[9px] h-[18px] ml-1 bg-[#FF6B5B]"
            animate={{ opacity: [1, 1, 0, 0] }}
            transition={{ repeat: Infinity, duration: 1, times: [0, 0.5, 0.5, 1] }}
          />
        </div>
      );
  }
}

/* ───────────── a single choice card ───────────── */
function Card({ c, index, active, onHover, onPick }: {
  c: CompanyMeta; index: number; active: boolean; onHover: (id: CompanyId | null) => void; onPick: (id: CompanyId) => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const classic = c.id === "classic";
  // replay the glyph animation every time the card becomes active (hover, focus or arrow keys)
  const [wasActive, setWasActive] = useState(false);
  const [replay, setReplay] = useState(0);
  if (active !== wasActive) {
    setWasActive(active);
    if (active) setReplay((r) => r + 1);
  }

  // cursor-following spotlight (CSS vars, no re-render)
  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  const accent = c.accent;

  return (
    <motion.button
      ref={ref}
      type="button"
      variants={item}
      onClick={() => onPick(c.id)}
      onPointerMove={move}
      onPointerEnter={() => onHover(c.id)}
      onPointerLeave={() => onHover(null)}
      onFocus={() => onHover(c.id)}
      onBlur={() => onHover(null)}
      whileTap={{ scale: 0.97 }}
      className={`group relative overflow-hidden text-left rounded-[22px] border bg-[#12121a]/80 backdrop-blur-sm px-5 py-6 outline-none transition-[border-color,box-shadow] duration-300 `}
      style={{
        borderColor: active ? `${accent}99` : "rgba(255,255,255,0.09)",
        boxShadow: active ? `0 24px 60px -24px ${accent}, inset 0 0 0 1px ${accent}22` : "inset 0 1px 0 rgba(255,255,255,0.04)",
      }}
      aria-label={`${c.name} — ${c.tagline}`}
    >
      <motion.div
        className="relative"
        initial={false}
        animate={active ? "hover" : "rest"}
        style={{ transform: active ? "translateY(-2px)" : "none", transition: "transform .3s" }}
      >
        {/* spotlight */}
        <span
          className="pointer-events-none absolute -inset-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ background: `radial-gradient(260px circle at var(--mx,50%) var(--my,0%), ${accent}26, transparent 70%)` }}
        />
        {/* shortcut key */}
        <span className="absolute -top-2 -right-1 text-[10px] font-semibold tracking-wider text-white/35 border border-white/15 rounded-md px-1.5 py-0.5 font-mono">
          {index + 1}
        </span>

        <div className="relative flex flex-col gap-5">
          <div className="h-9 flex items-center"><Glyph id={c.id} replay={replay} /></div>
          <div className="flex-1">
            <p className="font-display font-bold text-white text-[17px] leading-tight">{classic ? "None of these" : c.name}</p>
            <p className="text-[13px] text-[#8d8b9c] mt-1 leading-snug">{classic ? "The classic portfolio" : c.tagline}</p>
          </div>
          <motion.span
            className="hidden sm:flex items-center gap-1 text-[12px] font-semibold text-white"
            animate={{ opacity: active ? 1 : 0, x: active ? 0 : -6 }}
            transition={{ duration: 0.25, ease: EASE }}
          >
            Enter <span aria-hidden>→</span>
          </motion.span>
        </div>
      </motion.div>

      {/* brand underline */}
      <motion.span
        className="absolute left-0 bottom-0 h-[2px] w-full"
        style={{ background: accent, transformOrigin: "0% 50%" }}
        initial={false}
        animate={{ scaleX: active ? 1 : 0 }}
        transition={{ duration: 0.4, ease: EASE }}
      />
    </motion.button>
  );
}

/* ───────────── page ───────────── */
export function Selector() {
  const { selectCompany } = useApp();
  const { data: { profile } } = usePortfolioData();
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<CompanyId | null>(null);
  const [leaving, setLeaving] = useState(false);

  const pick = useCallback((id: CompanyId) => {
    if (leaving) return;
    setLeaving(true);
    selectCompany(id); // also unlocks audio inside this user gesture
  }, [leaving, selectCompany]);

  // keyboard: 1–6 picks directly; arrows move the highlight; Enter confirms
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= companies.length) { pick(companies[n - 1].id); return; }
      if (["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(e.key)) {
        e.preventDefault();
        const idx = hover ? companies.findIndex((c) => c.id === hover) : -1;
        const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
        const next = (idx + dir + companies.length) % companies.length;
        setHover(companies[next].id);
      }
      if (e.key === "Enter" && hover) pick(hover);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hover, pick]);

  const tint = companies.find((c) => c.id === hover)?.accent ?? "#8b8ff0";
  const lastCardAt = T.cards + T.step * (companies.length - 1) + 0.6;

  return (
    <motion.section
      className="relative min-h-screen flex items-center justify-center px-5 sm:px-6 py-16 overflow-hidden"
      style={{ background: "#0a0a0f" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* aurora tinted by the hovered brand */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -top-1/3 left-1/2 w-[120vmax] h-[120vmax] -translate-x-1/2 rounded-full"
        style={{ filter: "blur(90px)" }}
        animate={{ background: `radial-gradient(circle at 50% 35%, ${tint}30 0%, ${tint}0d 30%, transparent 60%)` }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      />
      {/* fine grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse at 50% 40%, #000 20%, transparent 70%)",
          WebkitMaskImage: "radial-gradient(ellipse at 50% 40%, #000 20%, transparent 70%)",
        }}
      />

      <div className="relative max-w-3xl w-full">
        <div className="text-center mb-12">
          <motion.p
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: T.eyebrow, ease: EASE }}
            className="text-[11px] font-bold tracking-[0.22em] uppercase text-white/55 mb-5 flex items-center justify-center gap-3"
          >
            <span className="w-6 h-px bg-white/30" />
            {profile.fullName}
            <span className="w-6 h-px bg-white/30" />
          </motion.p>

          <h1 className="font-display font-bold text-white text-[clamp(2.1rem,6vw,3.6rem)] leading-[1.04] tracking-[-0.02em] mb-4">
            <span className="block overflow-hidden pb-1">
              <motion.span
                className="block"
                initial={reduce ? false : { y: "105%" }} animate={{ y: 0 }}
                transition={{ duration: 0.8, delay: T.title, ease: EASE }}
              >
                Which company
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-1">
              <motion.span
                className="block"
                initial={reduce ? false : { y: "105%" }} animate={{ y: 0 }}
                transition={{ duration: 0.8, delay: T.title + 0.1, ease: EASE }}
              >
                do you{" "}
                <span style={{ background: "linear-gradient(90deg,#8b8ff0,#f0b8ff)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
                  belong
                </span>{" "}
                to?
              </motion.span>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: T.sub, ease: EASE }}
            className="text-[#9a98a8] text-base"
          >
            Pick one — the whole portfolio transforms around it, with sound.
          </motion.p>
        </div>

        <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {companies.map((c, i) => (
            <Card key={c.id} c={c} index={i} active={hover === c.id} onHover={setHover} onPick={pick} />
          ))}
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: lastCardAt, duration: 0.6 }}
          className="mt-8 text-center text-xs text-white/35 flex items-center justify-center gap-4 flex-wrap"
        >
          <span><kbd className="font-mono border border-white/15 rounded px-1.5 py-0.5 mr-1">1–{companies.length}</kbd>jump</span>
          <span><kbd className="font-mono border border-white/15 rounded px-1.5 py-0.5 mr-1">←→</kbd>browse</span>
          <span><kbd className="font-mono border border-white/15 rounded px-1.5 py-0.5 mr-1">Esc</kbd>skip intro</span>
          <span>🔊 sound on</span>
        </motion.p>
      </div>
    </motion.section>
  );
}
