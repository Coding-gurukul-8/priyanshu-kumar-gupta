"use client";

import { useRef, useState } from "react";
import { motion, useScroll, useTransform, useMotionValueEvent } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { ExtraSections, ExpDetail } from "@/components/shared/ExtraSections";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { ProjectThumb } from "@/components/shared/Avatar";
import { Reveal } from "@/components/shared/Reveal";
import { TiltCard } from "@/components/shared/TiltCard";
import { TextScramble } from "@/components/shared/TextScramble";
import { Project } from "@/lib/types";
import { CountUp } from "@/components/shared/CountUp";
import { IconLabel } from "@/components/shared/SocialIcon";
import { DetailLink } from "@/components/shared/DetailModal";
import { tileKey, tilePictureStyle, useTileImages } from "@/lib/useTileImages";
import { ThemeGallery } from "@/components/shared/ThemeGallery";
import { AmbientLight, LitHeading, LitLayer } from "@/components/shared/AppleMotion";

const EASE = [0.16, 1, 0.3, 1] as const;

function ApNav() {
  const { switchCompany, openGame, go } = useApp();
  const { data: { profile, experience, settings } } = usePortfolioData();
  const showExperience = settings.sections.experience && experience.length > 0;
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  useMotionValueEvent(scrollY, "change", y => {
    setHidden(y > lastY.current && y > 120);
    lastY.current = y;
  });
  return (
    <motion.nav animate={{ y: hidden ? -70 : 0 }} transition={{ duration:0.35, ease:EASE }}
      className="fixed top-0 inset-x-0 z-[100] glass border-b border-white/10"
      style={{ background:"rgba(0,0,0,0.6)" }}>
      <div className="max-w-5xl mx-auto px-6 py-3.5 flex items-center justify-between text-sm">
        <span className="font-semibold tracking-tight">{profile.firstName}</span>
        <div className="hidden sm:flex items-center gap-6 text-white/80 font-medium">
          {["about","skills","projects","experience","contact"].filter(s => s !== "experience" || showExperience).map(s => (
            <a key={s} href={`#${s}`} onClick={(e) => { e.preventDefault(); go(s); }} className="hover:text-white transition-colors capitalize">{s}</a>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={openGame} className="w-8 h-8 rounded-full flex items-center justify-center border border-white/20 text-sm" aria-label="Play Breakout" title="Play Breakout">🎮</button>
          <button onClick={switchCompany} className="text-xs font-bold border border-white/30 rounded-full px-3 py-1.5">↺ Switch</button>
        </div>
      </div>
    </motion.nav>
  );
}

function ApHero() {
  const { go } = useApp();
  const { data: { profile } } = usePortfolioData();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start","end start"] });
  const scale = useTransform(scrollYProgress, [0,1], [1,0.82]);
  const opacity = useTransform(scrollYProgress, [0,0.8], [1,0]);
  const y = useTransform(scrollYProgress, [0,1], [0,-60]);

  return (
    <header ref={ref} className="h-[140vh] relative">
      <div className="sticky top-0 h-screen flex flex-col items-center justify-center text-center px-6 overflow-hidden">
        <motion.div style={{ scale, opacity, y }} className="flex flex-col items-center">
          <p className="text-white/60 text-sm font-medium mb-4 tracking-wide">{profile.role}</p>
          <h1 className="font-semibold text-white leading-[0.98] mb-6" style={{ fontSize:"clamp(3rem,9vw,7rem)" }}>
            <TextScramble text={`${profile.firstName}.`} trigger delay={0.1} />
          </h1>
          <p className="text-white/70 max-w-md mb-8">{profile.bio}</p>
          <div className="flex gap-4">
            <motion.a href="#projects" onClick={(e) => { e.preventDefault(); go("projects"); }} className="bg-white text-black font-medium px-6 py-3 rounded-full" whileHover={{ scale:1.04 }} whileTap={{ scale:0.97 }}>View work</motion.a>
            <a href="#contact" onClick={(e) => { e.preventDefault(); go("contact"); }} className="text-[#2997ff] font-medium px-6 py-3">Get in touch ›</a>
          </div>
        </motion.div>
      </div>
    </header>
  );
}

/* Scroll-lit paragraph: each word brightens as the paragraph crosses the screen */
function LitWord({ w, i, n, p }: { w: string; i: number; n: number; p: ReturnType<typeof useScroll>["scrollYProgress"] }) {
  const o = useTransform(p, [i / n * 0.7, (i + 1) / n * 0.7 + 0.05], [0.18, 1]);
  return <motion.span style={{ opacity: o }}>{w} </motion.span>;
}
function ApLitAbout() {
  const { data: { profile } } = usePortfolioData();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = profile.bio.replace(/\s+/g, " ").trim().split(" ");
  return (
    <div ref={ref} className="px-6 py-32 max-w-3xl mx-auto">
      <p className="text-[#2997ff] text-sm font-semibold mb-4 text-center">About</p>
      <p className="font-semibold leading-tight text-center" style={{ fontSize: "clamp(1.6rem,4.2vw,2.8rem)" }}>
        {words.map((w, i) => <LitWord key={i} w={w} i={i} n={words.length} p={scrollYProgress} />)}
      </p>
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
        <TiltCard className="col-span-2 row-span-2 rounded-[28px] p-8 flex flex-col justify-end border border-white/10" style={{ background: "radial-gradient(circle at 20% 15%,#1d3a66,#0a0a0c 70%)", ...(tileImg(tileKey.stat(lead.label)) ? tilePictureStyle(tileImg(tileKey.stat(lead.label))!) : {}) }}>
          <LitLayer strength={0.22} />
          <CountUp value={lead.value} className="font-semibold leading-none" style={{ fontSize: "clamp(3.5rem,9vw,6rem)" }} />
          <p className="text-white/60 mt-2">{lead.label}</p>
        </TiltCard>
        {rest.slice(0, 3).map((st, i) => (
          <TiltCard key={i} className="rounded-[28px] p-5 flex flex-col justify-end border border-white/10 bg-[#111113]" style={tileImg(tileKey.stat(st.label)) ? tilePictureStyle(tileImg(tileKey.stat(st.label))!) : undefined}>
            <LitLayer />
            <CountUp value={st.value} className="font-semibold text-4xl leading-none" />
            <p className="text-white/50 text-sm mt-1">{st.label}</p>
          </TiltCard>
        ))}
        <div className="rounded-[28px] p-5 flex items-end border border-white/10" style={{ background: "linear-gradient(135deg,#2997ff22,#000)" }}>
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
  return (
    <div ref={ref} className={`grid md:grid-cols-2 gap-10 items-center py-20 ${i%2 ? "md:[&>*:first-child]:order-2" : ""}`}>
      <motion.div style={{ y }} className="relative rounded-3xl">
        <ProjectThumb title={p.title} image={p.image} className="w-full aspect-[4/3] rounded-3xl" />
        <LitLayer strength={0.18} />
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

export function AppleSite() {
  const { switchCompany, openGame } = useApp();
  const { data: { profile, skills, projects, experience, settings } } = usePortfolioData();
  const showExperience = settings.sections.experience && experience.length > 0;

  return (
    <div className="min-h-screen bg-black text-white">
      <AmbientLight />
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
              className="sticky rounded-[28px] border border-white/10 p-10 mb-6"
              style={{ top:`${96+i*18}px`, background:"linear-gradient(135deg,var(--surface),#0c0c0e)", zIndex:i+1 }}>
              <LitLayer strength={0.16} />
              <h3 className="font-semibold text-2xl mb-2">{s.title}</h3>
              <p className="text-white/60 mb-4 max-w-md">{s.description}</p>
              <div className="flex flex-wrap gap-2">
                {s.tags.map(t => <span key={t} className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white/10">{t}</span>)}
              </div>
            </TiltCard>
          ))}
        </div>
      </section>

      <section id="projects" className="px-6 py-10 max-w-4xl mx-auto">
        <Reveal className="text-center mb-6">
          <p className="text-[#2997ff] text-sm font-semibold mb-2">Projects</p>
          <LitHeading as="h2" className="font-semibold text-3xl">Selected work</LitHeading>
        </Reveal>
        {projects.map((p,i) => <ApParallaxProject key={p.id} p={p} i={i} />)}
      </section>

      {showExperience && (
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
              <motion.a key={l} href={h} className="px-5 py-3 rounded-full border border-white/15 font-medium hover:border-white/40 transition-colors" whileHover={{ y:-2 }}><IconLabel text={l} /></motion.a>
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
