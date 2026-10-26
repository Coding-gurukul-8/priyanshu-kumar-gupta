"use client";

/* Shared pieces of the Netflix theme (v47): the header (search, notifications, profile menu), the
   "Who's watching?" screen, rows with arrows and page dashes, title cards that open up on hover,
   the Top 10 row, Continue Watching cards, the "Added to My List" toast and the footer.
   The home page, every Netflix page and the More Info pop-up all use these, so the theme looks the same everywhere. */

import { ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { useDetail } from "@/lib/DetailContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { useMyList } from "@/lib/useMyList";
import { setLiteSetting, useLite, useLiteSetting } from "@/lib/useLite";
import { NF_PROFILES, NfFace, NfProfileId, matchOf, useLikes, useNfProfile, useScrolled } from "@/lib/useNetflix";
import { tileKey, useTileImages } from "@/lib/useTileImages";
import { Project, SitePage } from "@/lib/types";
import { ProjectThumb } from "@/components/shared/Avatar";
import { SocialIcon } from "@/components/shared/SocialIcon";
import { ok, projectLink, useSocials } from "@/components/pages/common";

export const NF_RED = "#E50914";
export const NF_GREEN = "#46d369";
export const GRADS = ["linear-gradient(135deg,#e50914,#4a0207)", "linear-gradient(135deg,#1f6feb,#0b1b3d)", "linear-gradient(135deg,#8e44ad,#2c0f3a)", "linear-gradient(135deg,#e67e22,#4a2300)", "linear-gradient(135deg,#16a085,#06332b)"];

/* ── icons (24px grid, drawn with currentColor) ───────────────────────────────────────────── */
const ICONS = {
  play: <path d="M7 4.5v15l13-7.5z" fill="currentColor" stroke="none" />,
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="M4.5 12.5l5 5L19.5 7" />,
  thumb: <path d="M7 10.5V20H4a1 1 0 0 1-1-1v-7.5a1 1 0 0 1 1-1h3zm0 0l3.6-7a2 2 0 0 1 2.4 1.9v3.6h5.4a2 2 0 0 1 2 2.3l-1.1 6a2 2 0 0 1-2 1.7H7" />,
  down: <path d="M6 9l6 6 6-6" />,
  left: <path d="M15 5l-7 7 7 7" />,
  right: <path d="M9 5l7 7-7 7" />,
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></>,
  bell: <path d="M6 17.5V11a6 6 0 0 1 12 0v6.5l2 2H4zM10 21.5a2 2 0 0 0 4 0" />,
  volume: <><path d="M4 9.5v5h4l5 4v-13l-5 4z" fill="currentColor" /><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11" /></>,
  mute: <><path d="M4 9.5v5h4l5 4v-13l-5 4z" fill="currentColor" /><path d="M16.5 9.5l5 5M21.5 9.5l-5 5" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.2" /></>,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  game: <path d="M7.5 8.5h9a4.5 4.5 0 0 1 4.4 5.4l-.5 2.3a2.7 2.7 0 0 1-4.6 1.3L14 15.5h-4l-1.8 2a2.7 2.7 0 0 1-4.6-1.3l-.5-2.3a4.5 4.5 0 0 1 4.4-5.4zM8 11v3M6.5 12.5h3" />,
} as const;
export type NfIcon = keyof typeof ICONS;

export function Ico({ n, size = 20, className = "" }: { n: NfIcon; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {ICONS[n]}
    </svg>
  );
}

/** Round outlined button (add to list, thumbs up, more info…). `solid` = the white Play circle. */
export function RoundBtn({ label, onClick, children, solid, pressed, size = 30 }: { label: string; onClick?: () => void; children: ReactNode; solid?: boolean; pressed?: boolean; size?: number }) {
  return (
    <button type="button" aria-label={label} title={label} aria-pressed={pressed} onClick={(e) => { e.stopPropagation(); onClick?.(); }}
      className="nf-round" data-solid={solid ? "1" : undefined} data-on={pressed ? "1" : undefined} style={{ width: size, height: size }}>
      {children}
    </button>
  );
}

/** The picture for a title. With no image it is a coloured panel carrying the short title (the part before the dash). Put it inside an absolutely positioned wrapper. */
const shortTitle = (t: string) => t.split(/\s+[—–-]\s+/)[0].trim();
export function NfArt({ p, i = 0, text = true, big }: { p: Pick<Project, "id" | "title" | "image">; i?: number; text?: boolean; big?: boolean }) {
  if (p.image) return <ProjectThumb title={p.title} image={p.image} className="w-full h-full" />;
  return (
    <span className="absolute inset-0 grid place-items-center p-2.5 text-center font-display leading-[0.95] tracking-wide text-white" style={{ background: GRADS[(i + p.id) % GRADS.length], fontSize: big ? "clamp(1.15rem,2.2vw,1.7rem)" : "clamp(1.2rem,2.4vw,1.45rem)", overflowWrap: "anywhere", textShadow: "0 2px 10px rgba(0,0,0,.35)" }}>
      {text ? shortTitle(p.title) : null}
    </span>
  );
}

/** The small grey maturity tag ("A+") and the HD box. */
export const Rated = ({ children = "A+" }: { children?: ReactNode }) => <span className="nf-rate">{children}</span>;
export const HdBox = () => <span className="nf-rate">HD</span>;

/** Netflix's red TOP 10 mark. */
export function TopTenBadge({ size = 1 }: { size?: number }) {
  return (
    <span className="nf-top10" style={{ fontSize: `${10 * size}px` }} aria-label="Top 10"><span>TOP</span><b>10</b></span>
  );
}

/* ── profile avatars: a coloured square with a simple face ────────────────────────────────── */
export function Face({ color, face, className = "" }: { color: string; face: NfFace; className?: string }) {
  const ink = "rgba(0,0,0,.72)";
  const eyes =
    face === "grin" ? <path d="M27 45q8-10 16 0M57 45q8-10 16 0" fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round" />
    : face === "wow" ? <><circle cx="35" cy="42" r="6.5" fill={ink} /><circle cx="65" cy="42" r="6.5" fill={ink} /></>
    : <><circle cx="35" cy="42" r="5" fill={ink} /><circle cx="65" cy="42" r="5" fill={ink} /></>;
  const mouth =
    face === "grin" ? <path d="M28 60h44a22 20 0 0 1-44 0z" fill={ink} />
    : face === "wow" ? <ellipse cx="50" cy="70" rx="8" ry="10" fill={ink} />
    : face === "smirk" ? <path d="M34 68h22q8 0 12-8" fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round" />
    : <path d="M30 62q20 20 40 0" fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round" />;
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden style={{ display: "block", width: "100%", height: "100%" }}>
      <rect width="100" height="100" fill={color} />
      {eyes}{mouth}
    </svg>
  );
}

/* ── "Who's watching?" ────────────────────────────────────────────────────────────────────── */
export function ProfileGate() {
  const { data: { profile } } = usePortfolioData();
  const { set } = useNfProfile();
  const calm = !!useReducedMotion();
  const [chosen, setChosen] = useState<NfProfileId | null>(null);
  const timer = useRef<number | null>(null);
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);
  const pick = (id: NfProfileId) => {
    if (calm) { set(id); return; }
    setChosen(id);
    timer.current = window.setTimeout(() => set(id), 520);
  };
  return (
    <div className="fixed inset-0 z-[700] overflow-y-auto" style={{ background: "#141414", color: "#fff" }}>
      <div className="px-6 sm:px-14 py-5">
        <span className="font-display text-3xl tracking-wide" style={{ color: NF_RED }}>{profile.firstName.toUpperCase()}</span>
      </div>
      <div className="min-h-[70vh] grid place-items-center px-6 pb-16 text-center">
        <div>
          <motion.h1 initial={calm ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            className="mb-8 sm:mb-12" style={{ fontSize: "clamp(2rem,4.6vw,3.5rem)", fontWeight: 500 }}>Who&apos;s watching?</motion.h1>
          <div className="flex flex-wrap justify-center gap-5 sm:gap-8 max-w-3xl mx-auto">
            {NF_PROFILES.map((p, i) => (
              <motion.button key={p.id} type="button" onClick={() => pick(p.id)} autoFocus={i === 0}
                initial={calm ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: chosen && chosen !== p.id ? 0 : 1, y: 0, scale: chosen === p.id ? 1.12 : 1 }}
                transition={{ delay: chosen ? 0 : 0.1 + i * 0.07, duration: 0.4 }}
                className="nf-profile group w-[38vw] max-w-[150px] cursor-pointer">
                <span className="nf-profile-face block aspect-square rounded-[6px] overflow-hidden"><Face color={p.color} face={p.face} /></span>
                <span className="block mt-3 text-base sm:text-lg text-white/55 group-hover:text-white group-focus-visible:text-white transition-colors">{p.name}</span>
                <span className="block text-xs text-white/35 mt-0.5 leading-snug">{p.note}</span>
              </motion.button>
            ))}
          </div>
          <a href="/edit" className="inline-block mt-12 border border-white/45 text-white/60 hover:text-white hover:border-white tracking-[0.18em] text-xs sm:text-sm uppercase px-6 py-2.5 transition-colors">Manage Profiles</a>
          <p className="mt-6 text-sm text-white/40 max-w-sm mx-auto">Pick a profile and the Play button goes straight to what you came for. Switch any time from the avatar in the corner.</p>
        </div>
      </div>
    </div>
  );
}

/* ── header ───────────────────────────────────────────────────────────────────────────────── */
const NAV: { label: string; page: SitePage }[] = [
  { label: "Home", page: "home" },
  { label: "About", page: "about" },
  { label: "Categories", page: "skills" },
  { label: "New Releases", page: "projects" },
  { label: "Photos", page: "photos" },
  { label: "My List", page: "contact" },
];

interface Note { tag: string; text: string; run: () => void; image?: string | null; project?: boolean }

export function NetflixHeader() {
  const { page, openPage, switchCompany, openGame, muted, toggleMute } = useApp();
  const { data: { profile, projects } } = usePortfolioData();
  const { openProject } = useDetail();
  const { id: pid, set: setPid, clear: clearPid } = useNfProfile();
  const scrolled = useScrolled(24);
  const me = NF_PROFILES.find((p) => p.id === pid) ?? NF_PROFILES[0];
  const [menu, setMenu] = useState<null | "bell" | "me" | "browse">(null);
  const [seen, setSeen] = useState(false);
  const [sOpen, setSOpen] = useState(false);
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  /* one outside click / Esc closes whatever is open */
  useEffect(() => {
    const down = (e: PointerEvent) => {
      if ((e.target as Element | null)?.closest?.("[data-nfmenu]")) return;
      setMenu(null);
      setSOpen((o) => (o && !inputRef.current?.value ? false : o));
    };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenu(null); setSOpen(false); setQ(""); } };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", down); document.removeEventListener("keydown", key); };
  }, []);

  const notes = useMemo<Note[]>(() => {
    const n: (Note | null)[] = [
      projects[0] ? { tag: "New arrival", text: projects[0].title, run: () => openProject(projects[0].id), image: projects[0].image, project: true } : null,
      ok(profile.availability) ? { tag: "Now streaming", text: profile.availability, run: () => openPage("contact") } : null,
      projects[1] ? { tag: "Recently added", text: projects[1].title, run: () => openProject(projects[1].id), image: projects[1].image, project: true } : null,
      ok(profile.openTo) ? { tag: "Coming soon", text: `Open to ${profile.openTo}`, run: () => openPage("contact") } : null,
    ];
    return n.filter((x): x is Note => !!x);
  }, [projects, profile.availability, profile.openTo, openProject, openPage]);

  const current = NAV.find((n) => n.page === page) ?? NAV[0];
  const toggle = (m: "bell" | "me" | "browse") => setMenu((c) => (c === m ? null : m));

  return (
    <>
      <header className="nf-nav fixed top-0 inset-x-0 z-[300]" data-solid={scrolled || menu || (sOpen && q.trim()) ? "1" : "0"}>
        <div className="relative z-[260] flex items-center gap-3 sm:gap-6 px-4 sm:px-14 h-14 sm:h-[68px]">
          <button type="button" onClick={() => openPage("home")} className="font-display text-[22px] sm:text-3xl tracking-wide cursor-pointer leading-none shrink-0" style={{ color: NF_RED }} aria-label="Home">{profile.firstName.toUpperCase()}</button>

          <nav className="hidden md:flex items-center gap-5 text-[13.5px]" aria-label="Browse">
            {NAV.map((n) => (
              <button key={n.label} type="button" onClick={() => openPage(n.page)} aria-current={page === n.page ? "page" : undefined}
                className="nf-link cursor-pointer whitespace-nowrap" data-on={page === n.page ? "1" : undefined}>{n.label}</button>
            ))}
          </nav>

          <div data-nfmenu className="relative md:hidden">
            <button type="button" onClick={() => toggle("browse")} aria-haspopup="menu" aria-expanded={menu === "browse"} className="flex items-center gap-1 text-[13px] font-semibold cursor-pointer whitespace-nowrap">
              {current.label}<Ico n="down" size={16} className={`transition-transform ${menu === "browse" ? "rotate-180" : ""}`} />
            </button>
            {menu === "browse" && (
              <div role="menu" className="nf-menu left-0 w-52">
                {NAV.map((n) => <button key={n.label} role="menuitem" type="button" onClick={() => { openPage(n.page); setMenu(null); }} className="nf-menu-item" data-on={page === n.page ? "1" : undefined}>{n.label}</button>)}
              </div>
            )}
          </div>

          <div className="ml-auto flex items-center gap-1 sm:gap-3">
            {/* search */}
            <div data-nfmenu className={`relative ${sOpen ? "max-sm:fixed max-sm:inset-x-3 max-sm:top-2.5 max-sm:z-10" : ""}`}>
              <div className={`flex items-center h-9 transition-[width,background] duration-300 ${sOpen ? "w-full sm:w-[250px] border border-white/80 bg-black" : "w-9"}`}>
                <button type="button" aria-label="Search" aria-expanded={sOpen} onClick={() => { setSOpen(true); window.setTimeout(() => inputRef.current?.focus(), 30); }} className="nf-icon shrink-0"><Ico n="search" size={20} /></button>
                {sOpen && (
                  <>
                    <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Titles, skills, genres"
                      className="nf-input bg-transparent outline-none text-sm px-1.5 w-full min-w-0 placeholder:text-white/45" aria-label="Search the portfolio" />
                    {q && <button type="button" aria-label="Clear search" onClick={() => { setQ(""); inputRef.current?.focus(); }} className="nf-icon shrink-0"><Ico n="close" size={16} /></button>}
                  </>
                )}
              </div>
            </div>

            <span className="hidden sm:block"><button type="button" onClick={openGame} className="nf-icon" aria-label="Play Binge Run" title="Binge Run"><Ico n="game" size={22} /></button></span>

            {/* notifications */}
            <div data-nfmenu className="relative">
              <button type="button" onClick={() => { toggle("bell"); setSeen(true); }} aria-haspopup="menu" aria-expanded={menu === "bell"} aria-label={`Notifications${seen ? "" : `, ${notes.length} new`}`} className="nf-icon relative">
                <Ico n="bell" size={21} />
                {!seen && notes.length > 0 && <span className="absolute top-0.5 right-0 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-bold grid place-items-center" style={{ background: NF_RED }}>{notes.length}</span>}
              </button>
              {menu === "bell" && (
                <div role="menu" className="nf-menu right-0 w-[min(92vw,360px)]">
                  {notes.length === 0 ? <p className="px-4 py-3 text-sm text-white/55">Nothing new right now.</p> : notes.map((n, i) => (
                    <button key={i} type="button" role="menuitem" onClick={() => { n.run(); setMenu(null); }} className="nf-menu-item gap-3 py-3 border-b border-white/10 last:border-0">
                      <span className="shrink-0 w-[88px] h-[50px] rounded-[3px] overflow-hidden block">
                        {n.project ? <span className="relative block w-full h-full"><NfArt p={{ id: i + 1, title: n.text, image: n.image }} text={false} /></span> : <span className="grid place-items-center w-full h-full" style={{ background: GRADS[i % GRADS.length] }}><Ico n="bell" size={18} /></span>}
                      </span>
                      <span className="text-left min-w-0"><span className="block text-[10px] font-bold uppercase tracking-wider" style={{ color: NF_RED }}>{n.tag}</span><span className="block text-[13px] leading-snug text-white/90 line-clamp-2">{n.text}</span></span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* profile */}
            <div data-nfmenu className="relative">
              <button type="button" onClick={() => toggle("me")} aria-haspopup="menu" aria-expanded={menu === "me"} aria-label={`Profile: ${me.name}`} className="flex items-center gap-1.5 cursor-pointer">
                <span className="block w-8 h-8 rounded-[4px] overflow-hidden"><Face color={me.color} face={me.face} /></span>
                <Ico n="down" size={16} className={`hidden sm:block transition-transform ${menu === "me" ? "rotate-180" : ""}`} />
              </button>
              {menu === "me" && (
                <div role="menu" className="nf-menu right-0 w-60">
                  {NF_PROFILES.filter((p) => p.id !== me.id).map((p) => (
                    <button key={p.id} type="button" role="menuitem" onClick={() => { setPid(p.id); setMenu(null); }} className="nf-menu-item gap-3">
                      <span className="block w-7 h-7 rounded-[3px] overflow-hidden shrink-0"><Face color={p.color} face={p.face} /></span>{p.name}
                    </button>
                  ))}
                  <button type="button" role="menuitem" onClick={() => { setMenu(null); clearPid(); openPage("home"); }} className="nf-menu-item border-t border-white/15">Who&apos;s watching?</button>
                  <button type="button" role="menuitem" onClick={toggleMute} className="nf-menu-item justify-between">Sound effects<span className="text-white/50">{muted ? "Off" : "On"}</span></button>
                  <button type="button" role="menuitem" onClick={() => { setMenu(null); openGame(); }} className="nf-menu-item sm:hidden">Play Binge Run</button>
                  <a role="menuitem" href="/edit" className="nf-menu-item">Edit portfolio</a>
                  <button type="button" role="menuitem" onClick={switchCompany} className="nf-menu-item border-t border-white/15">Switch company</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>
      {sOpen && q.trim() && <NfSearch q={q} onPick={(t) => { setQ(t); inputRef.current?.focus(); }} />}
      <NfToast />
    </>
  );
}

/* ── search results page (a grid of titles, like Netflix's search) ─────────────────────────── */
function NfSearch({ q, onPick }: { q: string; onPick: (t: string) => void }) {
  const { data: { projects, skills, experience } } = usePortfolioData();
  const t = q.trim().toLowerCase();
  const found = projects.filter((p) => [p.title, p.description, p.role ?? "", ...p.tags].join(" ").toLowerCase().includes(t));
  const chips = Array.from(new Set([...found.flatMap((p) => p.tags), ...skills.flatMap((s) => s.tags).filter((x) => x.toLowerCase().includes(t))])).filter((c) => c.toLowerCase() !== t).slice(0, 8);
  const roles = experience.filter((e) => `${e.role} ${e.org}`.toLowerCase().includes(t));
  return (
    <div className="fixed inset-x-0 bottom-0 top-14 sm:top-[68px] z-[250] overflow-y-auto" style={{ background: "#141414" }}>
      <div className="px-4 sm:px-14 pt-6 pb-28">
        {found.length > 0 ? (
          <>
            {chips.length > 0 && (
              <p className="text-sm text-white/50 mb-6 flex flex-wrap gap-x-4 gap-y-2"><span>Explore titles related to:</span>
                {chips.map((c) => <button key={c} type="button" onClick={() => onPick(c)} className="text-white/85 hover:underline cursor-pointer">{c}</button>)}
              </p>
            )}
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-x-1 gap-y-8 sm:gap-y-10">
              {found.map((p, i) => <NfCard key={p.id} p={p} variant="grid" index={i} />)}
            </div>
          </>
        ) : (
          <div className="max-w-xl mx-auto pt-12 text-white/75">
            <p className="text-lg mb-4">Your search for “{q.trim()}” did not have any matches.</p>
            <p className="text-sm text-white/45 mb-2">Suggestions:</p>
            <ul className="list-disc pl-5 text-sm text-white/60 space-y-1"><li>Try different keywords</li><li>Looking for a project, skill or tool? Try a genre like “React” or “Python”</li></ul>
          </div>
        )}
        {roles.length > 0 && <p className="mt-10 text-sm text-white/55">Also in Continue Watching: {roles.map((e) => `${e.role} · ${e.org}`).join(", ")}</p>}
      </div>
    </div>
  );
}

/* ── "Added to My List" ───────────────────────────────────────────────────────────────────── */
export function NfToast() {
  const list = useMyList();
  const { data: { projects } } = usePortfolioData();
  const [t, setT] = useState<{ id: number; added: boolean; n: number } | null>(null);
  useEffect(() => {
    const on = (e: Event) => { const d = (e as CustomEvent<{ id: number; added: boolean }>).detail; setT({ id: d.id, added: d.added, n: Date.now() }); };
    window.addEventListener("nf_mylist_toast", on);
    return () => window.removeEventListener("nf_mylist_toast", on);
  }, []);
  useEffect(() => {
    if (!t) return;
    const h = window.setTimeout(() => setT(null), 3400);
    return () => window.clearTimeout(h);
  }, [t]);
  const p = t ? projects.find((x) => x.id === t.id) : null;
  return (
    <div aria-live="polite" className="fixed left-3 sm:left-8 bottom-[76px] sm:bottom-8 z-[650] pointer-events-none">
      <AnimatePresence>
        {t && p && (
          <motion.div key={t.n} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.25 }}
            className="pointer-events-auto flex items-center gap-4 pl-4 pr-2 py-2.5 rounded-[4px] text-sm shadow-2xl" style={{ background: "#2a2a2a", color: "#fff", border: "1px solid rgba(255,255,255,.12)" }}>
            <Ico n={t.added ? "check" : "close"} size={18} className={t.added ? "text-[#46d369]" : "text-white/70"} />
            <span><b className="font-semibold">{t.added ? "Added to" : "Removed from"} My List</b><span className="block text-xs text-white/55 truncate max-w-[200px]">{p.title}</span></span>
            <button type="button" onClick={() => { list.toggle(t.id, true); setT(null); }} className="ml-1 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-white/80 hover:text-white cursor-pointer">Undo</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── a row with side arrows and page dashes ───────────────────────────────────────────────── */
export function NfRow({ id, title, badge, onExplore, exploreLabel = "Explore All", children }: { id?: string; title: ReactNode; badge?: ReactNode; onExplore?: () => void; exploreLabel?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const calm = !!useReducedMotion();
  const [st, setSt] = useState({ pages: 1, page: 0, atStart: true, atEnd: true });
  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const room = Math.max(1, el.scrollWidth - el.clientWidth);
    const pages = Math.max(1, Math.ceil((el.scrollWidth - 4) / Math.max(1, el.clientWidth)));
    const page = Math.min(pages - 1, Math.round((el.scrollLeft / room) * (pages - 1)));
    const atStart = el.scrollLeft <= 2;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
    setSt((p) => (p.pages === pages && p.page === page && p.atStart === atStart && p.atEnd === atEnd ? p : { pages, page, atStart, atEnd }));
  }, []);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);
  useEffect(() => { measure(); }); // cheap; keeps the arrows right when the cards change
  const by = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.88, behavior: calm ? "auto" : "smooth" });

  return (
    <section id={id} className="nf-row relative mb-1 sm:mb-3">
      <div className="flex items-end justify-between px-4 sm:px-14 mb-1.5 sm:mb-2">
        <h2 className="nf-row-title nf-sans flex items-center gap-2.5">
          {badge}<span>{title}</span>
          {onExplore && <button type="button" onClick={onExplore} className="nf-explore text-xs font-sans font-bold tracking-normal cursor-pointer">{exploreLabel} <Ico n="right" size={13} className="inline -mt-0.5" /></button>}
        </h2>
        {st.pages > 1 && (
          <div className="hidden sm:flex items-center gap-[3px] pb-1.5" aria-hidden>
            {Array.from({ length: st.pages }).map((_, i) => <span key={i} className="block w-3 h-[2px]" style={{ background: i === st.page ? "#aaa" : "#4d4d4d" }} />)}
          </div>
        )}
      </div>
      <div className="relative">
        {!st.atStart && <button type="button" onClick={() => by(-1)} aria-label="Scroll left" className="nf-handle left-0"><Ico n="left" size={30} /></button>}
        <div ref={ref} onScroll={measure} className="nf-scroll flex gap-1 overflow-x-auto no-scrollbar px-4 sm:px-14">{children}</div>
        {!st.atEnd && <button type="button" onClick={() => by(1)} aria-label="Scroll right" className="nf-handle right-0"><Ico n="right" size={30} /></button>}
      </div>
    </section>
  );
}

/* ── a project card that opens up on hover (tap opens More Info on touch screens) ─────────── */
export function NfCard({ p, variant = "row", index = 0, tag }: { p: Project; variant?: "row" | "grid"; index?: number; tag?: string }) {
  const list = useMyList();
  const likes = useLikes();
  const { openProject } = useDetail();
  const inList = list.ids.includes(p.id);
  const liked = likes.ids.includes(p.id);
  const tags = p.tags.slice(0, 3);
  return (
    <div className={`nf-slot ${variant === "grid" ? "nf-slot-grid" : "nf-slot-row"}`}>
      <div className="nf-card">
        <button type="button" onClick={() => openProject(p.id)} className="nf-thumb" aria-label={`${p.title}: more info`}>
          <span className="absolute inset-0 block"><NfArt p={p} i={index} /></span>
          <span className="absolute top-1.5 left-2 font-display text-lg leading-none" style={{ color: NF_RED, textShadow: "0 1px 4px rgba(0,0,0,.8)" }} aria-hidden>P</span>
          {tag && <span className="absolute left-1/2 -translate-x-1/2 bottom-2 whitespace-nowrap text-[10px] font-bold px-1.5 py-[3px] rounded-[2px] text-white" style={{ background: NF_RED }}>{tag}</span>}
          {p.image && <span className="nf-thumb-title absolute inset-x-0 bottom-0 px-2.5 pb-2 pt-8 text-left text-[13px] font-bold leading-tight">{p.title}</span>}
        </button>
        <div className="nf-info">
          <div className="flex items-center gap-1.5">
            <a href={projectLink(p)} target="_blank" rel="noreferrer" aria-label={`Play ${p.title}`} title="Play" className="nf-round" data-solid="1" style={{ width: 30, height: 30 }}><Ico n="play" size={14} /></a>
            <RoundBtn label={inList ? "Remove from My List" : "Add to My List"} onClick={() => list.toggle(p.id)} pressed={inList}><Ico n={inList ? "check" : "plus"} size={15} /></RoundBtn>
            <RoundBtn label={liked ? "Remove rating" : "I like this"} onClick={() => likes.toggle(p.id)} pressed={liked}><Ico n="thumb" size={14} /></RoundBtn>
            <span className="ml-auto"><RoundBtn label="More info" onClick={() => openProject(p.id)}><Ico n="down" size={16} /></RoundBtn></span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-bold mt-2">
            <span style={{ color: NF_GREEN }}>{matchOf(p.id)}% Match</span><Rated />{p.year && <span className="text-white/70 font-semibold">{p.year}</span>}<HdBox />
          </div>
          {tags.length > 0 && <p className="mt-1.5 text-[11px] text-white/85 leading-snug">{tags.map((t, i) => <span key={t}>{i > 0 && <span className="text-white/35 mx-1">•</span>}{t}</span>)}</p>}
        </div>
      </div>
    </div>
  );
}

/* ── Top 10: big outlined numbers beside tall posters ─────────────────────────────────────── */
export function NfTop10({ items, title }: { items: Project[]; title: ReactNode }) {
  const { openProject } = useDetail();
  return (
    <NfRow title={title} badge={<TopTenBadge size={0.9} />}>
      {items.slice(0, 10).map((p, i) => (
        <div key={p.id} className="nf-top flex-none flex items-end">
          <span className="nf-outline" aria-hidden>{i + 1}</span>
          <button type="button" onClick={() => openProject(p.id)} className="nf-poster relative block" aria-label={`Number ${i + 1}: ${p.title}`}>
            <span className="absolute inset-0 block"><NfArt p={p} i={i} big /></span>
            <span className="absolute top-0 right-1.5"><TopTenBadge size={0.7} /></span>
            {p.image && <span className="absolute inset-x-0 bottom-0 px-2 pb-2 pt-10 text-left text-[12px] font-bold leading-tight" style={{ background: "linear-gradient(to top,rgba(0,0,0,.9),transparent)" }}>{p.title}</span>}
          </button>
        </div>
      ))}
    </NfRow>
  );
}

/* ── Continue Watching card (an experience entry) ─────────────────────────────────────────── */
export function NfContinueCard({ role, org, dates, text, pic, index }: { role: string; org: string; dates: string; text: string; pic?: string; index: number }) {
  const live = /present|current|now|ongoing/i.test(dates);
  const pct = live ? 78 : Math.min(96, 34 + index * 22);
  return (
    <article className="nf-cont flex-none">
      <div className="nf-cont-thumb relative aspect-video overflow-hidden rounded-[4px]" style={{ background: pic ? `linear-gradient(to top,rgba(0,0,0,.6),rgba(0,0,0,.05)), url("${pic}") center/cover` : GRADS[index % GRADS.length] }}>
        <span className="nf-cont-play absolute inset-0 grid place-items-center"><span className="grid place-items-center w-11 h-11 rounded-full border-2 border-white/90 bg-black/50"><Ico n="play" size={18} /></span></span>
        <span className="absolute inset-x-0 bottom-0 h-1 bg-white/25"><span className="block h-full" style={{ width: `${pct}%`, background: NF_RED }} /></span>
      </div>
      <div className="pt-2.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold text-sm leading-snug">{role}</h3>
          <span className="text-[11px] font-bold shrink-0 mt-0.5" style={{ color: live ? NF_RED : "rgba(255,255,255,.45)" }}>{live ? "● Now streaming" : "Watched"}</span>
        </div>
        <p className="text-xs text-white/55 mt-0.5">{org} · {dates}</p>
        <p className="text-xs text-white/45 mt-1 line-clamp-2">{text}</p>
      </div>
    </article>
  );
}

/* ── contact: profile-style tiles ─────────────────────────────────────────────────────────── */
export function NfContactTiles() {
  const { data: { profile } } = usePortfolioData();
  const socials = useSocials();
  const { tileImg } = useTileImages();
  const tiles = [{ l: "Email", h: `mailto:${profile.email}`, c: GRADS[0] }, ...(ok(profile.phone) ? [{ l: "Call", h: `tel:${profile.phone}`, c: GRADS[3] }] : []), ...socials.map(([l, h], i) => ({ l, h, c: GRADS[(i + 1) % GRADS.length] }))];
  return (
    <div className="flex flex-wrap gap-5 sm:gap-7">
      {tiles.map((x) => {
        const pic = tileImg(tileKey.contact(x.l));
        return (
          <a key={x.l} href={x.h} target={x.h.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="nf-profile group w-24 sm:w-28 text-center">
            <span className="nf-profile-face grid place-items-center w-24 h-24 sm:w-28 sm:h-28 rounded-[6px] mb-2 font-display text-4xl"
              style={{ background: pic ? `linear-gradient(to top,rgba(0,0,0,.6),rgba(0,0,0,.05)), url("${pic}") center/cover` : x.c }}>
              {pic ? null : ["Email", "Call"].includes(x.l) ? x.l[0] : <SocialIcon name={x.l} size={38} />}
            </span>
            <span className="text-sm text-white/60 group-hover:text-white group-focus-visible:text-white transition-colors">{x.l}</span>
          </a>
        );
      })}
    </div>
  );
}

/* ── footer ───────────────────────────────────────────────────────────────────────────────── */
function NfLiteSwitch() {
  const mode = useLiteSetting();
  const lite = useLite();
  const opts: [typeof mode, string][] = [["auto", "Auto"], ["on", "On"], ["off", "Off"]];
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs" role="group" aria-label="Lite mode">
      <span className="text-white/60">Lite mode{mode === "auto" ? (lite ? " (on for this device)" : " (off for this device)") : ""}</span>
      {opts.map(([v, l]) => (
        <button key={v} type="button" aria-pressed={mode === v} onClick={() => setLiteSetting(v)} className="px-2.5 py-1 rounded-[3px] border cursor-pointer"
          style={{ borderColor: mode === v ? NF_RED : "rgba(255,255,255,.3)", color: mode === v ? "#fff" : "rgba(255,255,255,.65)", background: mode === v ? NF_RED : "transparent" }}>{l}</button>
      ))}
    </div>
  );
}

export function NfFooter() {
  const { openPage, openGame, switchCompany } = useApp();
  const { data: { profile } } = usePortfolioData();
  const { clear } = useNfProfile();
  const socials = useSocials();
  type L = { label: string; run?: () => void; href?: string };
  const cols: L[][] = [
    [{ label: "About", run: () => openPage("about") }, { label: "Categories", run: () => openPage("skills") }, { label: "New Releases", run: () => openPage("projects") }],
    [{ label: "Photos", run: () => openPage("photos") }, { label: "My List", run: () => openPage("contact") }, { label: "Binge Run", run: openGame }],
    [...(ok(profile.resumeUrl) ? [{ label: "Résumé", href: profile.resumeUrl! }] : []), { label: "Email", href: `mailto:${profile.email}` }, ...socials.slice(0, 2).map(([label, href]) => ({ label, href }))],
    [{ label: "Edit portfolio", href: "/edit" }, { label: "Who's watching?", run: () => { clear(); openPage("home"); } }, { label: "Switch company", run: switchCompany }],
  ];
  const item = "text-[13px] text-white/55 hover:underline hover:text-white/80 cursor-pointer text-left";
  return (
    <footer className="px-4 sm:px-14 pt-12 pb-24 sm:pb-12 mt-6 text-white/55" style={{ background: "#141414" }}>
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-5 mb-5 text-white/70">
          {socials.slice(0, 5).map(([l, h]) => <a key={l} href={h} target="_blank" rel="noreferrer" aria-label={l} className="hover:text-white transition-colors"><SocialIcon name={l} size={22} /></a>)}
        </div>
        <ul className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-3 mb-6">
          {cols.flat().map((l) => (
            <li key={l.label}>{l.href ? <a href={l.href} className={item} {...(l.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>{l.label}</a> : <button type="button" onClick={l.run} className={item}>{l.label}</button>}</li>
          ))}
        </ul>
        <button type="button" onClick={openGame} title="A hidden level of Binge Run" className="text-[13px] border border-white/40 px-3.5 py-2 text-white/65 hover:text-white hover:border-white cursor-pointer mb-6">Service Code</button>
        <div className="mb-5"><NfLiteSwitch /></div>
        <p className="text-xs">© {new Date().getFullYear()} {profile.fullName} · Portfolio Streaming</p>
      </div>
    </footer>
  );
}
