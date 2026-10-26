"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { Variants } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { companies, CompanyMeta } from "@/lib/companies";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { CompanyId } from "@/lib/types";
import { AppleLogo, NetflixN } from "@/components/shared/BrandMarks";
import { Avatar } from "@/components/shared/Avatar";
import { ADOBE_A, APPS } from "@/components/shared/AdobeBits";

const EASE = [0.16, 1, 0.3, 1] as [number, number, number, number];

/* Everything on this page runs on one clock (seconds from mount):
   avatar 0 → name (word by word) 0.12 → role chips 0.62 → question 0.7 → subline 0.9 → cards start 1.0, 60ms apart → hint after the last card. */
const T = { avatar: 0.0, name: 0.12, role: 0.62, title: 0.7, sub: 0.9, cards: 1.0, step: 0.06 };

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
          <motion.path d={ADOBE_A} transform="translate(8 8) scale(.8333)" fill="#fff"
            variants={{ rest: { opacity: 1 }, hover: { opacity: [0.3, 1], transition: { duration: 0.5 } } }} key={replay} />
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

/* ───────────── "Surprise me" tile ───────────── */
function SurpriseCard({ onPick }: { onPick: () => void }) {
  return (
    <motion.button
      type="button"
      variants={item}
      onClick={onPick}
      whileTap={{ scale: 0.97 }}
      className="group relative overflow-hidden text-left rounded-[22px] border border-dashed bg-[#12121a]/50 px-5 py-6 outline-none transition-colors duration-300 hover:border-white/40 focus-visible:border-white/60"
      style={{ borderColor: "rgba(255,255,255,0.18)" }}
      aria-label="Surprise me: pick a random company"
    >
      <div className="relative">
        <span className="absolute -top-2 -right-1 text-[10px] font-semibold tracking-wider text-white/35 border border-white/15 rounded-md px-1.5 py-0.5 font-mono">R</span>
        <div className="relative flex flex-col gap-5">
          <div className="h-9 flex items-center">
            <svg viewBox="0 0 36 36" width="34" height="34" fill="none" stroke="#c9c7d6" strokeWidth="2.2" strokeLinejoin="round" className="transition-transform duration-500 group-hover:rotate-[180deg]" aria-hidden>
              <rect x="5" y="5" width="26" height="26" rx="7" />
              <circle cx="13" cy="13" r="1.8" fill="#c9c7d6" stroke="none" /><circle cx="23" cy="13" r="1.8" fill="#c9c7d6" stroke="none" />
              <circle cx="18" cy="18" r="1.8" fill="#c9c7d6" stroke="none" />
              <circle cx="13" cy="23" r="1.8" fill="#c9c7d6" stroke="none" /><circle cx="23" cy="23" r="1.8" fill="#c9c7d6" stroke="none" />
            </svg>
          </div>
          <div>
            <p className="font-display font-bold text-white text-[17px] leading-tight">Surprise me</p>
            <p className="text-[13px] text-[#8d8b9c] mt-1 leading-snug">Pick a company for me</p>
          </div>
        </div>
      </div>
    </motion.button>
  );
}

/* ───────────── live "view as" preview: a tiny window that shows each brand's look (inline styles only) ───────────── */
const blk = (w: number | string, h: number, bg: string, r = 4, x: React.CSSProperties = {}): React.CSSProperties => ({ display: "block", width: w, height: h, background: bg, borderRadius: r, flex: "none", ...x });
const fill: React.CSSProperties = { position: "absolute", inset: 0, overflow: "hidden" };

function Scene({ id, first }: { id: CompanyId | null; first: string }) {
  switch (id) {
    case "google":
      return (
        <div style={{ ...fill, background: "#fff", padding: "14px 20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, height: 30, borderRadius: 999, border: "1px solid #dfe1e5", padding: "0 14px", boxShadow: "0 1px 6px rgba(32,33,36,.2)" }}>
            {["#4285F4", "#EA4335", "#FBBC05", "#34A853"].map((c) => <i key={c} style={blk(8, 8, c, 8)} />)}
            <i style={blk("44%", 7, "#e8eaed", 4, { marginLeft: 8 })} />
          </div>
          <div style={{ marginTop: 14, display: "grid", gap: 7 }}>
            <i style={blk("36%", 9, "#1a0dab")} /><i style={blk("84%", 6, "#dadce0")} /><i style={blk("62%", 6, "#dadce0")} />
          </div>
        </div>
      );
    case "apple":
      return (
        <div style={{ ...fill, background: "radial-gradient(ellipse at 50% 130%, rgba(41,151,255,.45), transparent 62%), #000", display: "grid", placeItems: "center", textAlign: "center" }}>
          <div>
            <div style={{ color: "#f5f5f7", fontWeight: 600, fontSize: 30, letterSpacing: "-0.03em", lineHeight: 1 }}>{first}</div>
            <div style={{ color: "#86868b", fontSize: 11, marginTop: 6 }}>Overview · Tech Specs · Store · Support</div>
            <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 12 }}><i style={blk(64, 20, "#0071e3", 999)} /><i style={blk(64, 20, "transparent", 999, { border: "1px solid #2997ff" })} /></div>
          </div>
        </div>
      );
    case "amazon":
      return (
        <div style={{ ...fill, background: "#eaeded" }}>
          <div style={{ height: 26, background: "#131921", display: "flex", alignItems: "center", padding: "0 14px", gap: 10 }}>
            <span style={{ color: "#fff", fontWeight: 800, fontSize: 13, letterSpacing: "-0.02em" }}>amazon</span>
            <i style={blk("40%", 14, "#fff", 3, { marginLeft: 10 })} /><i style={blk(18, 14, "#febd69", 3)} />
          </div>
          <div style={{ margin: "10px 16px 0", background: "#fff", borderRadius: 6, padding: 8, display: "flex", gap: 12 }}>
            <i style={blk(86, 56, "linear-gradient(135deg,#f0f2f2,#d5d9d9)", 4)} />
            <div style={{ display: "grid", gap: 6, alignContent: "start", flex: 1 }}>
              <i style={blk("60%", 8, "#0f1111")} /><i style={blk("40%", 6, "#ff9900")} /><i style={blk(70, 16, "#ffd814", 999)} />
            </div>
          </div>
        </div>
      );
    case "netflix":
      return (
        <div style={{ ...fill, background: "#141414" }}>
          <div style={{ height: 62, background: "linear-gradient(90deg,#141414 10%,rgba(229,9,20,.55) 70%,#141414)", padding: "10px 16px", display: "flex", alignItems: "flex-end" }}>
            <span style={{ color: "#E50914", fontWeight: 900, fontSize: 24, lineHeight: 1, marginRight: 10 }}>N</span>
            <i style={blk(54, 18, "#fff", 4)} />
          </div>
          <div style={{ display: "flex", gap: 6, padding: "8px 16px 0" }}>
            {["#2a3b5c", "#5c2a3b", "#2a5c4a", "#5c4a2a", "#3b2a5c", "#2a4f5c"].map((c) => <i key={c} style={blk(58, 44, c, 3)} />)}
          </div>
        </div>
      );
    case "meta":
      return (
        <div style={{ ...fill, background: "#18191a" }}>
          <div style={{ height: 26, background: "#242526", display: "flex", alignItems: "center", gap: 8, padding: "0 12px" }}>
            <i style={blk(16, 16, "#0866ff", 16)} /><i style={blk("30%", 14, "#3a3b3c", 999)} />
          </div>
          <div style={{ margin: "10px 16px 0", background: "#242526", borderRadius: 10, padding: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <i style={blk(24, 24, "linear-gradient(135deg,#2d88ff,#7c3aed)", 24)} />
              <div style={{ display: "grid", gap: 5 }}><i style={blk(96, 7, "#e4e6eb")} /><i style={blk(60, 5, "#b0b3b8")} /></div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 12 }}>{[0, 1, 2].map((k) => <i key={k} style={blk("30%", 8, "#3a3b3c", 4)} />)}</div>
          </div>
        </div>
      );
    case "adobe":
      return (
        <div style={{ ...fill, background: "#1a1a1a", padding: "14px 18px" }}>
          <div style={{ display: "flex", gap: 8 }}>
            {APPS.map((a) => (
              <span key={a.code} style={{ ...blk(40, 40, a.bg, 9), border: `1.5px solid ${a.color}`, color: a.color, display: "grid", placeItems: "center", fontWeight: 800, fontSize: 16 }}>{a.code}</span>
            ))}
          </div>
          <div style={{ marginTop: 14, display: "grid", gap: 6 }}>
            <i style={blk("46%", 8, "#f4f4f4")} /><i style={blk("70%", 5, "#555")} />
            <i style={blk("100%", 3, "#333", 3, { marginTop: 4, overflow: "hidden" })} />
          </div>
          <i style={blk("34%", 3, "#fa0f00", 3, { position: "absolute", left: 18, bottom: 14 })} />
        </div>
      );
    case "classic":
      return (
        <div style={{ ...fill, background: "#121018", padding: "14px 18px", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: 12, lineHeight: 1.7 }}>
          <div style={{ color: "#ff6b5b" }}>&gt; whoami</div>
          <div style={{ color: "#f4f1ec" }}>{first}</div>
          <div style={{ color: "#ff6b5b" }}>&gt; ls projects/</div>
          <div style={{ color: "#a39db0" }}>readme.md  skills/  contact/ <span style={{ color: "#ff6b5b" }}>▍</span></div>
        </div>
      );
    default:
      return (
        <div style={{ ...fill, background: "linear-gradient(135deg,#14141c,#0d0d14)", display: "grid", placeItems: "center", textAlign: "center" }}>
          <div>
            <div style={{ color: "rgba(255,255,255,.55)", fontSize: 13 }}>Hover a company to preview how it will look</div>
            <div style={{ display: "flex", gap: 7, justifyContent: "center", marginTop: 12 }}>
              {["#4285F4", "#ffffff", "#FF9900", "#E50914", "#1877F2", "#FA0F00", "#FF6B5B"].map((c) => <i key={c} style={blk(8, 8, c, 8, { opacity: 0.8 })} />)}
            </div>
          </div>
        </div>
      );
  }
}

function ViewAsPreview({ id, first }: { id: CompanyId | null; first: string }) {
  const c = id ? companies.find((x) => x.id === id) : undefined;
  return (
    <div className="hidden lg:block mx-auto mt-7 w-full max-w-[34rem]" aria-hidden>
      <div style={{ borderRadius: 12, overflow: "hidden", border: "1px solid rgba(255,255,255,.1)", background: "#0f0f16", boxShadow: c ? `0 30px 70px -40px ${c.accent}` : "none", transition: "box-shadow .4s ease" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 12px", borderBottom: "1px solid rgba(255,255,255,.08)" }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((x) => <i key={x} style={{ display: "inline-block", width: 9, height: 9, borderRadius: "50%", background: x, opacity: 0.85 }} />)}
          <span style={{ marginLeft: 8, flex: 1, fontSize: 11, color: "rgba(255,255,255,.5)", background: "rgba(255,255,255,.06)", borderRadius: 999, padding: "2px 10px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {first.toLowerCase()}.portfolio / {c ? (c.id === "classic" ? "classic" : c.name.toLowerCase()) : "…"}
          </span>
          <span style={{ fontSize: 11, color: "rgba(255,255,255,.4)", whiteSpace: "nowrap" }}>{c ? c.tagline : "Preview"}</span>
        </div>
        <div style={{ position: "relative", height: 118 }}>
          <AnimatePresence mode="wait">
            <motion.div key={id ?? "idle"} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }} style={{ position: "absolute", inset: 0 }}>
              <Scene id={id} first={first} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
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

  const surprise = useCallback(() => {
    const pool = companies.filter((c) => c.id !== "classic");
    pick(pool[Math.floor(Math.random() * pool.length)].id);
  }, [pick]);

  // keyboard: 1–7 picks directly; R = surprise me; arrows move the highlight; Enter confirms
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const n = Number(e.key);
      if (n >= 1 && n <= companies.length) { pick(companies[n - 1].id); return; }
      if (e.key === "r" || e.key === "R") { surprise(); return; }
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
  }, [hover, pick, surprise]);

  const tint = companies.find((c) => c.id === hover)?.accent ?? "#8b8ff0";
  const lastCardAt = T.cards + T.step * companies.length + 0.6;
  const roles = profile.role.split(/[·|,]/).map((r) => r.trim()).filter(Boolean);
  const initials = profile.fullName.split(" ").filter(Boolean).map((w) => w[0]).join("").slice(0, 3).toUpperCase();

  return (
    <motion.section
      className="relative min-h-screen flex items-center justify-center px-5 sm:px-6 py-12 sm:py-16 overflow-hidden"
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

      <div className="relative max-w-4xl w-full">
        <div className="text-center mb-9">
          {/* who this portfolio belongs to: photo (or initials) in a slowly turning ring, then the name, big */}
          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: T.avatar, ease: EASE }}
            className="relative mx-auto mb-5" style={{ width: 76, height: 76 }}
          >
            <span aria-hidden className="sel-ring absolute rounded-full" style={{ inset: -3, background: "conic-gradient(from 0deg, #8b8ff0, #f0b8ff, #7fe7c4, #8b8ff0)" }} />
            <span aria-hidden className="absolute inset-0 rounded-full" style={{ background: "#0a0a0f" }} />
            <span className="absolute rounded-full overflow-hidden block" style={{ inset: 3 }}>
              {profile.avatarSrc
                ? <Avatar src={profile.avatarSrc} className="w-full h-full" />
                : <span className="w-full h-full grid place-items-center font-display font-bold text-xl text-white" style={{ background: "linear-gradient(135deg,#8b8ff0,#f0b8ff)" }}>{initials}</span>}
            </span>
          </motion.div>

          <h1
            className="font-display font-bold text-white text-balance mb-4"
            style={{ fontSize: "clamp(2.4rem,8vw,4.9rem)", lineHeight: 1.02, letterSpacing: "-0.035em", textShadow: `0 0 60px ${tint}66`, transition: "text-shadow .6s ease" }}
          >
            {profile.fullName.split(" ").filter(Boolean).map((w, i) => (
              <span key={i} className="inline-block overflow-hidden align-bottom pb-[0.1em] mr-[0.22em] last:mr-0">
                <motion.span
                  className="inline-block"
                  initial={reduce ? false : { y: "110%" }} animate={{ y: 0 }}
                  transition={{ duration: 0.8, delay: T.name + i * 0.09, ease: EASE }}
                >
                  {w}
                </motion.span>
              </span>
            ))}
          </h1>

          {roles.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: T.role, ease: EASE }}
              className="flex flex-wrap justify-center gap-2 mb-9"
            >
              {roles.map((r) => (
                <span key={r} className="text-[12px] sm:text-[13px] font-semibold text-white/80 border border-white/15 bg-white/[0.05] rounded-full px-3.5 py-1.5">{r}</span>
              ))}
            </motion.div>
          )}

          <h2 className="font-display font-semibold text-white leading-[1.12] tracking-[-0.02em] mb-3" style={{ fontSize: "clamp(1.35rem,3.4vw,2.2rem)" }}>
            <span className="block overflow-hidden pb-1">
              <motion.span
                className="block"
                initial={reduce ? false : { y: "105%" }} animate={{ y: 0 }}
                transition={{ duration: 0.8, delay: T.title, ease: EASE }}
              >
                Which company do you want
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-1">
              <motion.span
                className="block"
                initial={reduce ? false : { y: "105%" }} animate={{ y: 0 }}
                transition={{ duration: 0.8, delay: T.title + 0.1, ease: EASE }}
              >
                to{" "}
                <span style={{ background: "linear-gradient(90deg,#8b8ff0,#f0b8ff)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
                  view
                </span>{" "}
                this portfolio as?
              </motion.span>
            </span>
          </h2>

          <motion.p
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: T.sub, ease: EASE }}
            className="text-[#9a98a8] text-base"
          >
            Pick one and the whole portfolio is restyled in that company’s look, intro and sound.
          </motion.p>
        </div>

        <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {companies.map((c, i) => (
            <Card key={c.id} c={c} index={i} active={hover === c.id} onHover={setHover} onPick={pick} />
          ))}
          <SurpriseCard onPick={surprise} />
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: lastCardAt - 0.3, duration: 0.6 }}>
          <ViewAsPreview id={hover} first={profile.firstName} />
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: lastCardAt, duration: 0.6 }}
          className="mt-8 text-center text-xs text-white/35 flex items-center justify-center gap-4 flex-wrap"
        >
          <span><kbd className="font-mono border border-white/15 rounded px-1.5 py-0.5 mr-1">1–{companies.length}</kbd>jump</span>
          <span><kbd className="font-mono border border-white/15 rounded px-1.5 py-0.5 mr-1">R</kbd>surprise</span>
          <span><kbd className="font-mono border border-white/15 rounded px-1.5 py-0.5 mr-1">←→</kbd>browse</span>
          <span><kbd className="font-mono border border-white/15 rounded px-1.5 py-0.5 mr-1">Esc</kbd>skip intro</span>
          <span>🔊 sound on</span>
        </motion.p>
      </div>
    </motion.section>
  );
}
