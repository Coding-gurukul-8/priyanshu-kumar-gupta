"use client";

import { motion } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { Avatar, ProjectThumb } from "@/components/shared/Avatar";
import { Reveal } from "@/components/shared/Reveal";
import { ExtraSections } from "@/components/shared/ExtraSections";
import { DetailLink } from "@/components/shared/DetailModal";
import { ThemeGallery } from "@/components/shared/ThemeGallery";
import { tileKey, useTileImages } from "@/lib/useTileImages";
import { AdobeMark, AppIcon, codeOf } from "@/components/shared/AdobeBits";
import { stripName } from "@/components/pages/common";

/* Home = the Creative Cloud launcher: skills as app icons, projects as "Recent files". */
export function AdobeSite() {
  const { switchCompany, openGame, go, openPage } = useApp();
  const { data: { profile, skills, projects } } = usePortfolioData();
  const { tileImg } = useTileImages();

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      <nav className="sticky top-0 z-[100] border-b backdrop-blur" style={{ borderColor: "var(--border)", background: "color-mix(in srgb,var(--bg) 85%,transparent)" }}>
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center gap-4">
          <span className="flex items-center gap-2 font-bold"><AdobeMark size={28} />{profile.firstName}</span>
          <div className="hidden sm:flex items-center gap-6 text-sm font-semibold ml-6" style={{ color: "var(--text-muted)" }}>
            {[["About", "about"], ["Tools", "skills"], ["Files", "projects"], ["Contact", "contact"]].map(([l, p]) => (
              <a key={p} href={`#${p}`} onClick={(e) => { e.preventDefault(); openPage(p as "about"); }} className="hover:text-white transition-colors">{l}</a>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button type="button" onClick={openGame} aria-label="Play a game" className="w-9 h-9 rounded-full border grid place-items-center cursor-pointer" style={{ borderColor: "var(--border)" }}>🎮</button>
            <button type="button" onClick={switchCompany} className="text-xs font-bold border rounded-full px-3 py-2 cursor-pointer" style={{ borderColor: "var(--border)" }}>↺ Switch</button>
          </div>
        </div>
      </nav>

      <header className="relative px-6 pt-16 pb-20 overflow-hidden">
        <div aria-hidden className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(circle at 80% 10%, rgba(250,15,0,.22), transparent 45%), radial-gradient(circle at 10% 90%, rgba(49,168,255,.12), transparent 40%)" }} />
        <div className="relative max-w-6xl mx-auto grid md:grid-cols-[1.2fr_0.8fr] gap-10 items-center">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] uppercase mb-4" style={{ color: "var(--accent)" }}>Creative Cloud · {profile.status}</p>
            <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="font-display font-extrabold leading-[1.02] tracking-tight mb-3" style={{ fontSize: "clamp(2.6rem,7vw,4.6rem)" }}>{profile.fullName}</motion.h1>
            <p className="font-semibold mb-5" style={{ color: "var(--text-muted)", fontSize: "clamp(1rem,2vw,1.2rem)" }}>{profile.role}</p>
            <p className="max-w-lg mb-8" style={{ color: "var(--text-muted)" }}>{profile.bio}</p>
            <div className="flex gap-3 flex-wrap">
              <motion.button type="button" onClick={() => openPage("projects")} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} className="px-6 py-3 rounded-full font-bold cursor-pointer" style={{ background: "var(--accent)" }}>Open recent files</motion.button>
              <motion.button type="button" onClick={() => openPage("contact")} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} className="px-6 py-3 rounded-full font-bold border cursor-pointer" style={{ borderColor: "var(--border)" }}>Get in touch</motion.button>
            </div>
          </div>
          <div className="grid gap-5">
            <Avatar shape="rounded" className="w-full max-w-sm mx-auto aspect-square" />
          </div>
        </div>
      </header>

      <section id="skills" className="px-6 py-14" style={{ background: "var(--surface)" }}>
        <div className="max-w-6xl mx-auto">
          <Reveal><h2 className="text-sm font-bold uppercase tracking-[0.2em] mb-6" style={{ color: "var(--text-muted)" }}>Your apps</h2></Reveal>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
            {skills.map((s, i) => (
              <motion.button key={s.id} type="button" onClick={() => go("skills")} whileHover={{ y: -6 }} className="flex flex-col items-center gap-2 cursor-pointer text-center">
                <AppIcon code={codeOf(s.title)} pic={tileImg(tileKey.skill(s.id))} i={i} size={64} />
                <span className="text-xs font-semibold leading-tight">{s.title}</span>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      <section id="projects" className="px-6 py-16">
        <div className="max-w-6xl mx-auto">
          <Reveal className="flex items-end justify-between mb-6">
            <h2 className="font-display font-bold text-3xl">Recent files</h2>
            <button type="button" onClick={() => openPage("projects")} className="text-sm font-semibold cursor-pointer" style={{ color: "var(--accent)" }}>View all →</button>
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {projects.slice(0, 6).map((p, i) => (
              <Reveal key={p.id} delay={i * 0.05}>
                <DetailLink project={p.id} className="block w-full rounded-[var(--radius)] border overflow-hidden group" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <ProjectThumb title={stripName(p.title)} image={p.image} className="absolute inset-0 transition-transform duration-500 group-hover:scale-105" />
                  </div>
                  <div className="p-4">
                    <p className="font-bold leading-snug mb-1">{stripName(p.title).split("—")[0]}</p>
                    <p className="text-xs" style={{ color: "var(--text-muted)" }}>{[p.year, p.status].filter(Boolean).join(" · ")}</p>
                  </div>
                </DetailLink>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <ExtraSections />
      <ThemeGallery place="home" />
    </div>
  );
}
