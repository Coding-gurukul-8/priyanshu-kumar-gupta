"use client";

import { useEffect, useRef, useState } from "react";
import { motion, MotionValue, useReducedMotion, useScroll, useTransform, useMotionValueEvent } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { ExtraSections, ExpDetail } from "@/components/shared/ExtraSections";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { ProjectThumb } from "@/components/shared/Avatar";
import { TiltCard } from "@/components/shared/TiltCard";
import { TextScramble } from "@/components/shared/TextScramble";
import { ExperienceItem, Project } from "@/lib/types";
import { CountUp } from "@/components/shared/CountUp";
import { IconLabel } from "@/components/shared/SocialIcon";
import { DetailLink } from "@/components/shared/DetailModal";
import { tileKey, tilePictureStyle, useTileImages } from "@/lib/useTileImages";
import { ThemeGallery } from "@/components/shared/ThemeGallery";
import { AppleBackdrop, AppleLightFall, glassLight, LitHeading, useLite, LitLayer, LitWords, ScrollFade as Reveal } from "@/components/shared/AppleMotion";


/* Dynamic-Island style navigation: a floating pill that shows where you are (with a live progress ring) and morphs open into the
   full link list on hover, focus or tap. Replaces the full-width bar, so the page feels open like apple.com's own chrome. */
function ApNav() {
  const { switchCompany, openGame, go } = useApp();
  const { data: { profile, experience, settings } } = usePortfolioData();
  const showExperience = settings.sections.experience && experience.length > 0;
  const calm = !!useReducedMotion();
  const lite = useLite();
  const { scrollYProgress } = useScroll();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const links = ["about", "skills", "projects", "experience", "contact"].filter((s) => s !== "experience" || showExperience);

  /* scroll-spy: the current chapter is the last anchor whose top has passed the middle of the screen. Checked on scroll (rAF-throttled),
     so it also works across the gaps between sections (marquee, pinned showcase) where an observer would go stale. */
  useEffect(() => {
    let raf = 0;
    const by = (id: string) => document.getElementById(id);
    const tick = () => {
      raf = 0;
      const mid = window.innerHeight * 0.5;
      const pts: [string, Element | null][] = [["about", by("about")], ["skills", by("skills")], ["projects", document.querySelector('[aria-label="Project showcase"]')],
        ["projects", by("projects")], ["experience", by("experience")], ["contact", by("contact")]];
      let cur = "home";
      for (const [id, el] of pts) if (el && el.getBoundingClientRect().top <= mid) cur = id;
      setActive((p) => (p === cur ? p : cur));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    window.addEventListener("scroll", on, { passive: true });
    on();
    return () => { window.removeEventListener("scroll", on); if (raf) cancelAnimationFrame(raf); };
  }, [showExperience]);

  const label = active === "home" ? "Home" : active.charAt(0).toUpperCase() + active.slice(1);
  const spring = { type: "spring" as const, stiffness: 420, damping: 36 };
  return (
    <>
      <span className="fixed top-4 left-5 md:left-8 z-[100] font-semibold tracking-tight text-sm pointer-events-none">{profile.firstName}</span>
      <div className="fixed top-3 inset-x-0 z-[100] flex justify-center pointer-events-none">
        <motion.nav layout={!calm} transition={spring} aria-label="Sections"
          onHoverStart={() => setOpen(true)} onHoverEnd={() => setOpen(false)} onFocus={() => setOpen(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false); }}
          className="pointer-events-auto text-sm text-white overflow-hidden"
          style={{ borderRadius: 26, background: lite ? "rgba(8,8,12,.92)" : "rgba(8,8,12,.78)", backdropFilter: lite ? undefined : "blur(20px) saturate(1.6)", WebkitBackdropFilter: lite ? undefined : "blur(20px) saturate(1.6)", border: "1px solid rgba(255,255,255,.16)", boxShadow: "0 12px 40px -12px rgba(0,0,0,.8), inset 0 1px 0 rgba(255,255,255,.14)" }}>
          {open ? (
            <motion.div layout="position" className="flex items-center gap-1 px-2 py-1.5" initial={calm ? false : { opacity: 0 }} animate={{ opacity: 1 }}>
              {links.map((l) => (
                <a key={l} href={`#${l}`} onClick={(e) => { e.preventDefault(); setOpen(false); go(l); }}
                  className="relative px-3 py-1.5 rounded-full capitalize font-medium" style={{ color: active === l ? "#fff" : "rgba(255,255,255,.65)" }}>
                  {active === l && <motion.span layoutId="ap-island-pill" transition={spring} className="absolute inset-0 rounded-full" style={{ background: "rgba(255,255,255,.14)" }} />}
                  <span className="relative">{l}</span>
                </a>
              ))}
            </motion.div>
          ) : (
            <motion.button layout="position" onClick={() => setOpen(true)} aria-label={`Navigation, you are in ${label}`} className="flex items-center gap-2.5 pl-3 pr-4 py-2 cursor-pointer">
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
                <circle cx="9" cy="9" r="7" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="2" />
                <motion.circle cx="9" cy="9" r="7" fill="none" stroke="#2997ff" strokeWidth="2" strokeLinecap="round" transform="rotate(-90 9 9)" style={{ pathLength: scrollYProgress }} />
              </svg>
              <span className="font-medium">{label}</span>
            </motion.button>
          )}
        </motion.nav>
      </div>
      <div className="fixed top-3 right-4 md:right-8 z-[100] flex items-center gap-2">
        <button onClick={openGame} className="w-9 h-9 rounded-full flex items-center justify-center text-sm cursor-pointer" style={{ background: "rgba(8,8,12,.7)", border: "1px solid rgba(255,255,255,.2)" }} aria-label="Play Breakout" title="Play Breakout">🎮</button>
        <button onClick={switchCompany} className="text-xs font-bold rounded-full px-3 h-9 cursor-pointer" style={{ background: "rgba(8,8,12,.7)", border: "1px solid rgba(255,255,255,.3)" }}>↺ Switch</button>
      </div>
    </>
  );
}

/* Giant words that slide sideways as you scroll: one row filled with the gradient, one outlined, moving in opposite directions.
   Built from the visitor's own skills and role. Transform only. Static when motion is reduced. */
function ApMarquee() {
  const { data: { profile, skills } } = usePortfolioData();
  const calm = !!useReducedMotion();
  const { scrollY } = useScroll();
  const r1 = useRef<HTMLDivElement>(null), r2 = useRef<HTMLDivElement>(null);
  const w = useRef({ a: 1, b: 1 });
  useMotionValueEvent(scrollY, "change", (y) => {
    if (calm || !r1.current || !r2.current) return;
    if (!w.current.a || w.current.a === 1) { w.current.a = r1.current.firstElementChild?.getBoundingClientRect().width || 1; w.current.b = r2.current.firstElementChild?.getBoundingClientRect().width || 1; }
    r1.current.style.transform = `translate3d(${-((y * 0.45) % w.current.a)}px,0,0)`;
    r2.current.style.transform = `translate3d(${-w.current.b + ((y * 0.45) % w.current.b)}px,0,0)`;
  });
  const t1 = skills.map((s) => s.title).join("  ·  ") + "  ·  ";
  const t2 = profile.role.split("·").map((x) => x.trim()).join("  ·  ") + "  ·  ";
  const row = (t: string, cls: string, st?: React.CSSProperties) => [0, 1, 2].map((k) => <span key={k} className={`shrink-0 pr-[0.5em] ${cls}`} style={st}>{t}</span>);
  const size = "clamp(3.2rem,12vw,10rem)";
  return (
    <div aria-hidden className="relative overflow-hidden py-10 select-none" style={{ fontSize: size, lineHeight: 1.05 }}>
      <div ref={r1} className="flex whitespace-nowrap font-semibold will-change-transform">{row(t1, "ap-grad")}</div>
      <div ref={r2} className="flex whitespace-nowrap font-semibold will-change-transform" style={{ color: "transparent", WebkitTextStroke: "1.5px rgba(255,255,255,.32)" }}>{row(t2, "")}</div>
    </div>
  );
}

function ApHero() {
  const { go } = useApp();
  const { data: { profile } } = usePortfolioData();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start","end start"] });
  /* only the name dims and shrinks as it leaves; the role, description and buttons stay fully readable */
  const nameScale = useTransform(scrollYProgress, [0,0.7], [1,0.86]);
  const nameOpacity = useTransform(scrollYProgress, [0.15,0.6], [1,0]);

  return (
    <header ref={ref} className="h-[140vh] relative">
      <div className="sticky top-0 h-screen flex flex-col items-center justify-center text-center px-6 pb-[14vh] overflow-hidden">
        <div className="flex flex-col items-center">
          <p className="text-white/60 text-sm font-medium mb-4 tracking-wide">{profile.role}</p>
          <motion.h1 style={{ scale: nameScale, opacity: nameOpacity, fontSize:"clamp(3rem,9vw,7rem)", willChange:"transform, opacity" }} className="font-semibold text-white leading-[0.98] mb-6 ap-grad">
            <TextScramble text={`${profile.firstName}.`} trigger delay={0.1} />
          </motion.h1>
          <p className="text-white/75 max-w-md mb-8">{profile.bio}</p>
          <div className="flex gap-4">
            <motion.a href="#projects" onClick={(e) => { e.preventDefault(); go("projects"); }} className="bg-white text-black font-medium px-6 py-3 rounded-full" whileHover={{ scale:1.04 }} whileTap={{ scale:0.97 }}>View work</motion.a>
            <a href="#contact" onClick={(e) => { e.preventDefault(); go("contact"); }} className="text-[#2997ff] font-medium px-6 py-3">Get in touch ›</a>
          </div>
        </div>
      </div>
    </header>
  );
}

function ApLitAbout() {
  const { data: { profile } } = usePortfolioData();
  return (
    <div className="px-6 py-32 max-w-3xl mx-auto">
      <Reveal><p className="text-[#2997ff] text-sm font-semibold mb-4 text-center">About</p></Reveal>
      <LitWords text={profile.bio.replace(/\s+/g, " ").trim()} className="font-semibold leading-tight text-center" style={{ fontSize: "clamp(1.6rem,4.2vw,2.8rem)" }} />
    </div>
  );
}

/* Bento grid of numbers, like a product "At a glance" page */
function ApBento() {
  const { data: { stats, profile, settings } } = usePortfolioData();
  const { tileImg } = useTileImages();
  if (!settings.sections.stats || stats.length === 0) return null;
  const [lead, ...rest] = stats;
  return (
    <section className="px-6 pb-24 max-w-5xl mx-auto">
      <Reveal className="text-center mb-8"><LitHeading as="h2" className="font-semibold text-3xl">At a glance.</LitHeading></Reveal>
      <div className="grid grid-cols-2 md:grid-cols-4 auto-rows-[150px] gap-4">
        <TiltCard className="col-span-2 row-span-2 rounded-[28px] p-8 flex flex-col justify-end ap-glass" style={{ backgroundImage: "radial-gradient(circle at 20% 15%,rgba(41,110,220,.38),rgba(10,10,12,.2) 70%)", ...(tileImg(tileKey.stat(lead.label)) ? tilePictureStyle(tileImg(tileKey.stat(lead.label))!) : {}) }}>
          <LitLayer strength={0.22} />
          <CountUp value={lead.value} className="font-semibold leading-none" style={{ fontSize: "clamp(3.5rem,9vw,6rem)" }} />
          <p className="text-white/60 mt-2">{lead.label}</p>
        </TiltCard>
        {rest.slice(0, 3).map((st, i) => (
          <TiltCard key={i} className="rounded-[28px] p-5 flex flex-col justify-end ap-glass" style={tileImg(tileKey.stat(st.label)) ? tilePictureStyle(tileImg(tileKey.stat(st.label))!) : undefined}>
            <LitLayer />
            <CountUp value={st.value} className="font-semibold text-4xl leading-none" />
            <p className="text-white/50 text-sm mt-1">{st.label}</p>
          </TiltCard>
        ))}
        <div className="rounded-[28px] p-5 flex items-end ap-glass" style={{ backgroundImage: "linear-gradient(135deg,rgba(41,151,255,.22),rgba(0,0,0,.1))" }}>
          <p className="text-white/70 text-sm">{profile.status} · {profile.location}</p>
        </div>
      </div>
    </section>
  );
}

function ApParallaxProject({ p, i }: { p: Project; i: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end","end start"] });
  const y = useTransform(scrollYProgress, [0,1], [60,-60]);
  /* image frame grows into place as it rises to the middle of the screen, then settles */
  const scale = useTransform(scrollYProgress, [0,0.4,1], [0.86,1,0.98]);
  return (
    <div ref={ref} className={`grid md:grid-cols-2 gap-10 items-center py-20 ${i%2 ? "md:[&>*:first-child]:order-2" : ""}`}>
      <motion.div style={{ y, scale }} className="relative rounded-3xl overflow-hidden ap-glass">
        <ProjectThumb title={p.title} image={p.image} className="w-full aspect-[4/3] rounded-3xl" />
        <LitLayer strength={0.18} over />
      </motion.div>
      <Reveal>
        <p className="text-[#2997ff] text-sm font-semibold mb-2">{p.tags.join(" · ")}</p>
        <h3 className="text-white font-semibold mb-3" style={{ fontSize:"clamp(1.6rem,3vw,2.2rem)" }}>{p.title}</h3>
        <p className="text-white/60 mb-5 max-w-sm">{p.description}</p>
        <DetailLink project={p.id} className="text-[#2997ff] font-medium">Learn more ›</DetailLink>
      </Reveal>
    </div>
  );
}

/* Pinned product showcase, like an apple.com product page: the stage stays pinned while you scroll, and each project grows in
   (scale .8 → 1), holds, then hands over to the next. Each project owns an equal slice of the scroll. Skipped for reduced
   motion (the normal project list below carries the same content) and when there is only one project. */
/* Scroll-linked animations need keyframes that cover the whole 0..1 range (anything missing is filled with the element's default
   value, which made earlier items fade back in). So every curve is clamped to 0..1 and padded to start at 0 and end at 1. */
function curve(pts: [number, number][]): [number[], number[]] {
  const q = pts.map(([x, y]) => [Math.min(1, Math.max(0, x)), y] as [number, number]);
  if (q[0][0] > 0) q.unshift([0, q[0][1]]);
  if (q[q.length - 1][0] < 1) q.push([1, q[q.length - 1][1]]);
  return [q.map((v) => v[0]), q.map((v) => v[1])];
}

function ApPinnedItem({ p, i, n, progress }: { p: Project; i: number; n: number; progress: MotionValue<number> }) {
  const seg = 1 / n, a = i * seg, b = (i + 1) * seg;
  const first = i === 0, last = i === n - 1;
  const [oi, oo] = curve([[a - seg * 0.06, first ? 1 : 0], [a + seg * 0.16, 1], [b - seg * 0.22, 1], [b - seg * 0.06, last ? 1 : 0]]);
  const [si, so] = curve([[a - seg * 0.06, first ? 1 : 0.8], [a + seg * 0.3, 1], [b, last ? 1 : 0.96]]);
  const [yi, yo] = curve([[a - seg * 0.06, first ? 0 : 36], [a + seg * 0.16, 0], [b - seg * 0.22, 0], [b, last ? 0 : -24]]);
  const opacity = useTransform(progress, oi, oo);
  const scale = useTransform(progress, si, so);
  const textY = useTransform(progress, yi, yo);
  const pe = useTransform(opacity, (v) => (v > 0.5 ? "auto" : "none")); // hidden layers must not steal clicks
  return (
    <motion.div style={{ opacity, pointerEvents: pe }} className="absolute inset-0 flex flex-col md:flex-row items-center justify-center gap-6 md:gap-14 px-6 pt-20 pb-10 max-w-5xl mx-auto">
      <motion.div style={{ scale }} className="w-full md:w-1/2 max-w-md md:max-w-none rounded-3xl overflow-hidden shadow-[0_30px_80px_-30px_rgba(41,151,255,.45)]">
        <ProjectThumb title={p.title} image={p.image} className="w-full aspect-[4/3]" />
      </motion.div>
      <motion.div style={{ y: textY }} className="w-full md:w-1/2 text-center md:text-left">
        <p className="text-[#2997ff] text-sm font-semibold mb-2">{String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</p>
        <h3 className="font-semibold leading-tight mb-3 ap-grad" style={{ fontSize: "clamp(1.7rem,4vw,2.8rem)" }}>{p.title}</h3>
        <p className="text-white/65 mb-5 max-w-md mx-auto md:mx-0 line-clamp-4">{p.description}</p>
        <DetailLink project={p.id} className="text-[#2997ff] font-medium">Learn more ›</DetailLink>
      </motion.div>
    </motion.div>
  );
}

function ApPinned() {
  const { data: { projects } } = usePortfolioData();
  const calm = !!useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const list = projects.slice(0, 4);
  const n = list.length;
  if (calm || n < 2) return null;
  return (
    <section aria-label="Project showcase" ref={ref} style={{ height: `${n * 85 + 40}vh` }} className="relative">
      <div className="sticky top-0 h-screen overflow-hidden">
        <p className="absolute top-20 inset-x-0 text-center text-[#2997ff] text-sm font-semibold z-10">In focus</p>
        {list.map((p, i) => <ApPinnedItem key={p.id} p={p} i={i} n={n} progress={scrollYProgress} />)}
      </div>
    </section>
  );
}

/* Pinned experience timeline: same pinned-stage idea as the project showcase, for work history. */
function ApExpItem({ e, i, n, progress }: { e: ExperienceItem; i: number; n: number; progress: MotionValue<number> }) {
  const seg = 1 / n, a = i * seg, b = (i + 1) * seg;
  const first = i === 0, last = i === n - 1;
  const [oi, oo] = curve([[a - seg * 0.06, first ? 1 : 0], [a + seg * 0.16, 1], [b - seg * 0.22, 1], [b - seg * 0.06, last ? 1 : 0]]);
  const [yi, yo] = curve([[a - seg * 0.06, first ? 0 : 40], [a + seg * 0.16, 0], [b - seg * 0.22, 0], [b, last ? 0 : -28]]);
  const [gi, go2] = curve([[a - seg * 0.06, first ? 1 : 0.7], [a + seg * 0.3, 1], [b, last ? 1 : 1.12]]);
  const opacity = useTransform(progress, oi, oo);
  const y = useTransform(progress, yi, yo);
  const ghostScale = useTransform(progress, gi, go2);
  const pe = useTransform(opacity, (v) => (v > 0.5 ? "auto" : "none"));
  return (
    <motion.div style={{ opacity, pointerEvents: pe }} className="absolute inset-0 flex items-center justify-center px-6 pt-20 pb-10">
      <div className="relative max-w-3xl w-full">
        <motion.span aria-hidden style={{ scale: ghostScale }} className="absolute -top-16 -left-2 md:-left-10 font-semibold text-white/[0.07] select-none leading-none origin-left" >
          <span style={{ fontSize: "clamp(7rem,22vw,15rem)" }}>{String(i + 1).padStart(2, "0")}</span>
        </motion.span>
        <motion.div style={{ y }} className="relative">
          <p className="text-[#2997ff] text-sm font-semibold mb-2">{e.dates}{e.location ? ` · ${e.location}` : ""}{e.type ? ` · ${e.type}` : ""}</p>
          <h3 className="font-semibold leading-tight mb-3 ap-grad" style={{ fontSize: "clamp(1.7rem,4.2vw,3rem)" }}>{e.role} — {e.org}</h3>
          <p className="text-white/70 mb-4 max-w-xl text-lg">{e.description}</p>
          {e.bullets && e.bullets.length > 0 && (
            <ul className="space-y-1.5 mb-5 max-w-xl">
              {e.bullets.slice(0, 3).map((x, k) => <li key={k} className="text-white/55 text-sm flex gap-2"><span className="text-[#2997ff]">›</span><span>{x}</span></li>)}
            </ul>
          )}
          {e.tech && e.tech.length > 0 && (
            <div className="flex flex-wrap gap-2">{e.tech.map((t) => <span key={t} className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white/10 border border-white/10">{t}</span>)}</div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}

function ApPinnedExperience({ items }: { items: ExperienceItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const list = items.slice(0, 5);
  const n = list.length;
  const fill = useTransform(scrollYProgress, [0, 1], [0, 1]);
  return (
    <section id="experience" aria-label="Experience" ref={ref} style={{ height: `${n * 75 + 40}vh` }} className="relative">
      <div className="sticky top-0 h-screen overflow-hidden">
        <p className="absolute top-20 inset-x-0 text-center text-[#2997ff] text-sm font-semibold z-10">Experience</p>
        {/* progress rail */}
        <div className="absolute right-4 md:right-10 top-1/2 -translate-y-1/2 h-40 w-px bg-white/15 z-10 overflow-hidden" aria-hidden>
          <motion.div className="w-full h-full origin-top bg-[#2997ff]" style={{ scaleY: fill }} />
        </div>
        {list.map((e, i) => <ApExpItem key={i} e={e} i={i} n={n} progress={scrollYProgress} />)}
      </div>
    </section>
  );
}

export function AppleSite() {
  const { switchCompany, openGame } = useApp();
  const { data: { profile, skills, projects, experience, settings } } = usePortfolioData();
  const showExperience = settings.sections.experience && experience.length > 0;
  const calm = !!useReducedMotion();
  const pinExp = showExperience && !calm && experience.length >= 2;

  return (
    <div className="relative z-[1] min-h-screen text-white" onPointerMove={glassLight}>
      <AppleBackdrop /><AppleLightFall />
      <ApNav />
      <ApHero />

      <div id="about"><ApLitAbout /></div>
      <ApBento />

      <section id="skills" className="px-6 pb-10">
        <Reveal className="text-center mb-6">
          <p className="text-[#2997ff] text-sm font-semibold mb-2">Skills</p>
          <LitHeading as="h2" className="font-semibold text-3xl">Three pillars. One engineer.</LitHeading>
        </Reveal>
        <div className="max-w-3xl mx-auto">
          {skills.map((s,i) => (
            <TiltCard key={s.id}
              className="sticky rounded-[28px] ap-glass ap-glass-dense p-10 mb-6"
              style={{ top:`${96+i*18}px`, zIndex:i+1 }}>
              <LitLayer strength={0.16} />
              <h3 className="font-semibold text-2xl mb-2">{s.title}</h3>
              <p className="text-white/60 mb-4 max-w-md">{s.description}</p>
              <div className="flex flex-wrap gap-2">
                {s.tags.map(t => <span key={t} className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/10">{t}</span>)}
              </div>
            </TiltCard>
          ))}
        </div>
      </section>

      <ApMarquee />

      <ApPinned />

      <section id="projects" className="px-6 py-10 max-w-4xl mx-auto">
        <Reveal className="text-center mb-6">
          <p className="text-[#2997ff] text-sm font-semibold mb-2">Projects</p>
          <LitHeading as="h2" className="font-semibold text-3xl">Selected work</LitHeading>
        </Reveal>
        {projects.map((p,i) => <ApParallaxProject key={p.id} p={p} i={i} />)}
      </section>

      {pinExp && <ApPinnedExperience items={experience} />}

      {showExperience && !pinExp && (
      <section id="experience" className="px-6 py-24 max-w-2xl mx-auto">
        <Reveal className="text-center mb-10">
          <p className="text-[#2997ff] text-sm font-semibold mb-2">Experience</p>
          <h2 className="font-semibold text-3xl">Where I&apos;ve built</h2>
        </Reveal>
        <div className="space-y-8">
          {experience.map((e,i) => (
            <Reveal key={i} delay={i*0.08} className="border-t border-white/10 pt-6">
              <p className="text-white/40 text-xs font-semibold mb-1">{e.dates}</p>
              <h3 className="font-semibold text-lg">{e.role} — {e.org}</h3>
              <p className="text-white/60 mt-1">{e.description}</p>
                <ExpDetail e={e} />
            </Reveal>
          ))}
        </div>
      </section>
      )}

      <section className="px-6 py-16 text-center">
        <Reveal>
          <h2 className="font-semibold text-2xl mb-3">Take a break.</h2>
          <p className="text-white/60 mb-6 max-w-sm mx-auto">Wozniak’s Breakout, rebuilt in monochrome — because a portfolio should let you play.</p>
          <motion.button onClick={openGame} className="bg-white text-black font-medium px-7 py-3 rounded-full" whileHover={{ scale:1.04 }} whileTap={{ scale:0.97 }}>🎮 Play Breakout</motion.button>
        </Reveal>
      </section>

      <section id="contact" className="px-6 py-20 text-center">
        <Reveal>
          <p className="text-[#2997ff] text-sm font-semibold mb-2">Contact</p>
          <h2 className="font-semibold text-3xl mb-8">Let&apos;s talk.</h2>
          <div className="flex flex-wrap justify-center gap-3">
            {[{l:"✉ Email",h:`mailto:${profile.email}`},{l:"⌥ GitHub",h:profile.socials.github},{l:"in LinkedIn",h:profile.socials.linkedin}].map(({l,h}) => (
              <motion.a key={l} href={h} className="px-5 py-3 rounded-full ap-glass font-medium hover:border-white/40 transition-colors" whileHover={{ y:-2 }}><IconLabel text={l} /></motion.a>
            ))}
          </div>
        </Reveal>
      </section>

      <ThemeGallery place="home" />
      <ExtraSections />

      <footer className="px-6 py-8 border-t border-white/10 flex flex-wrap justify-between items-center gap-3 text-sm text-white/40">
        <p>© {new Date().getFullYear()} {profile.fullName}</p>
        <div className="flex gap-3">
          <a href="/edit" className="text-xs font-bold opacity-50 hover:opacity-100 transition-opacity">✎ Edit</a>
          <button onClick={switchCompany} className="text-xs font-bold border border-white/15 rounded-full px-3 py-2">↺ Switch company</button>
        </div>
      </footer>
    </div>
  );
}
