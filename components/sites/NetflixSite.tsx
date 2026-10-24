"use client";

import { tileKey, tilePictureStyle, useTileImages } from "@/lib/useTileImages";
import { motion } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { ExtraSections } from "@/components/shared/ExtraSections";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { Avatar, ProjectThumb } from "@/components/shared/Avatar";
import { TextScramble } from "@/components/shared/TextScramble";
import { useMyList } from "@/lib/useMyList";
import { projectLink } from "@/components/pages/common";
import { TiltCard } from "@/components/shared/TiltCard";
import { IconLabel } from "@/components/shared/SocialIcon";
import { DetailLink } from "@/components/shared/DetailModal";
import { ThemeGallery } from "@/components/shared/ThemeGallery";

export function NetflixSite() {
  const { tileImg } = useTileImages();
  const { switchCompany, openGame, go } = useApp();
  const { data: { profile, skills, projects, experience, settings } } = usePortfolioData();
  const { ids: listIds, toggle } = useMyList();
  const saved = projects.filter((p) => listIds.includes(p.id));
  const showExperience = settings.sections.experience && experience.length > 0;

  return (
    <div className="min-h-screen bg-black text-white">
      <nav className="fixed top-0 inset-x-0 z-[100] px-6 py-4 flex items-center justify-between"
        style={{ background: "linear-gradient(to bottom,rgba(0,0,0,.85),transparent)" }}>
        <span className="font-display text-2xl tracking-wide" style={{ color:"var(--accent)" }}>PRIYANSHU</span>
        <div className="hidden sm:flex items-center gap-6 text-sm font-semibold text-white/80">
          {["About","Categories","New Releases","Continue Watching","Photos","My List"].filter(l => l !== "Continue Watching" || showExperience).map(l => (
            <a key={l} href="#" onClick={(e) => { e.preventDefault(); go(l === "About" ? "about" : l === "Categories" ? "skills" : l === "My List" ? "contact" : l === "Photos" ? "photos" : "projects"); }} className="hover:text-white transition-colors">{l}</a>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={openGame} className="h-9 px-3 rounded flex items-center justify-center gap-1.5 border border-white/20 text-xs font-bold hover:bg-white/10 transition-colors" aria-label="Play Binge Run">🎮 <span className="hidden sm:inline">Binge Run</span></button>
          <button onClick={switchCompany} className="text-xs font-bold border border-white/25 rounded px-3 py-2">↺ Switch</button>
        </div>
      </nav>

      {/* BILLBOARD */}
      <header className="relative h-[88vh] min-h-[560px] flex items-end overflow-hidden">
        <div className="absolute inset-0">
          <Avatar shape="square" className="w-full h-full opacity-40" />
          <div className="absolute inset-0" style={{ background:"linear-gradient(to top,#000 10%,transparent 60%),linear-gradient(to right,rgba(0,0,0,.7) 10%,transparent 60%)" }} />
        </div>
        <div className="relative px-6 sm:px-10 pb-16 max-w-2xl">
          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.1 }} className="flex gap-2 mb-4">
            <span className="text-xs font-bold px-2 py-1 rounded bg-white/15">HD</span>
            <span className="text-xs font-bold px-2 py-1 rounded bg-white/15">Full-Stack</span>
            <span className="text-xs font-bold px-2 py-1 rounded bg-white/15">AI/ML</span>
          </motion.div>
          <motion.h1 initial={{ opacity:0, y:24 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.2 }}
            className="font-display leading-[0.95] mb-4 tracking-wide"
            style={{ fontSize:"clamp(2.6rem,7vw,5rem)" }}>
            <TextScramble text={profile.fullName.toUpperCase()} trigger delay={0.1} />
          </motion.h1>
          <motion.p initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.32 }} className="text-white/80 mb-6 max-w-md">
            {profile.bio}
          </motion.p>
          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.42 }} className="flex gap-3">
            <motion.a href="#projects" onClick={(e) => { e.preventDefault(); const p = projects[0]; if (p) window.open(projectLink(p), "_blank", "noopener"); else go("projects"); }}
              className="relative overflow-hidden flex items-center gap-2 bg-white text-black font-bold px-6 py-3 rounded"
              animate={{ boxShadow: ["0 0 0 0 rgba(255,255,255,.55)", "0 0 0 14px rgba(255,255,255,0)"] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
              whileHover={{ scale:1.06 }} whileTap={{ scale:0.95 }}>
              <motion.span animate={{ x: [0, 3, 0] }} transition={{ duration: 1.2, repeat: Infinity }}>▶</motion.span> Play
            </motion.a>
            <motion.a href="#my-list" onClick={(e) => { e.preventDefault(); document.getElementById("my-list")?.scrollIntoView({ behavior: "smooth" }); }} className="flex items-center gap-2 bg-white/20 font-bold px-6 py-3 rounded" whileHover={{ scale:1.04 }} whileTap={{ scale:0.97 }}>ⓘ My List ({saved.length})</motion.a>
          </motion.div>
        </div>
      </header>

      {/* PROJECT ROWS */}
      <section id="projects" className="px-6 sm:px-10 py-10">
        <h2 className="font-display text-2xl mb-4 tracking-wide">New Releases</h2>
        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-4">
          {projects.map(p => (
            <motion.article key={p.id} whileHover={{ scale:1.07, zIndex:2 }} className="flex-none w-72 rounded overflow-hidden bg-[#141414] border border-white/10">
              <ProjectThumb title={p.title} image={p.image} className="h-40" />
              <div className="p-4">
                <div className="flex items-center justify-between mb-1.5">
                  <h3 className="font-bold text-sm"><DetailLink project={p.id} className="hover:underline">{p.title}</DetailLink></h3>
                  <span className="text-[11px] font-bold" style={{ color:"var(--accent)" }}>98% Match</span>
                </div>
                <p className="text-xs text-white/55 mb-2 line-clamp-2">{p.description}</p>
                <div className="flex items-center justify-between">
                  <a href={projectLink(p)} target="_blank" rel="noreferrer" className="text-xs font-bold" style={{ color:"var(--accent)" }}>▶ Watch the build</a>
                  <button type="button" onClick={() => toggle(p.id)} aria-pressed={listIds.includes(p.id)} className="w-7 h-7 rounded-full border border-white/40 text-sm font-bold hover:border-white transition-colors">{listIds.includes(p.id) ? "✓" : "+"}</button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* MY LIST ROW — saved from New Releases (shared with the My List page) */}
      <section id="my-list" className="px-6 sm:px-10 py-6">
        <h2 className="font-display text-2xl mb-4 tracking-wide">My List</h2>
        {saved.length === 0 ? (
          <p className="text-sm text-white/50 border border-dashed border-white/20 rounded p-6 max-w-md">Nothing saved yet. Tap <b>+</b> on any New Release to add it here.</p>
        ) : (
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-4">
            {saved.map((p) => (
              <motion.article key={p.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} whileHover={{ scale: 1.06, zIndex: 2 }} className="flex-none w-60 rounded overflow-hidden bg-[#141414] border border-white/10">
                <ProjectThumb title={p.title} image={p.image} className="h-32" />
                <div className="p-3 flex items-center justify-between gap-2">
                  <a href={projectLink(p)} target="_blank" rel="noreferrer" className="font-bold text-sm truncate">▶ {p.title}</a>
                  <button type="button" onClick={() => toggle(p.id)} className="text-xs text-white/60 hover:text-white" aria-label={`Remove ${p.title}`}>✕</button>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </section>

      {/* SKILLS ROW */}
      <section id="skills" className="px-6 sm:px-10 py-6">
        <h2 className="font-display text-2xl mb-4 tracking-wide">Top Picks for Recruiters</h2>
        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-4">
          {skills.map(s => (
            <motion.div key={s.id} whileHover={{ scale:1.05, zIndex:2 }} className="flex-none w-72 rounded bg-[#141414] border border-white/10 p-5">
              <h3 className="font-bold mb-2">{s.title}</h3>
              <p className="text-sm text-white/60 mb-3">{s.description}</p>
              <div className="flex flex-wrap gap-1.5">
                {s.tags.map(t => <span key={t} className="text-[11px] font-bold px-2 py-0.5 rounded bg-white/10">{t}</span>)}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="px-6 sm:px-10 py-10 max-w-2xl">
        <h2 className="font-display text-2xl mb-3 tracking-wide">About this title</h2>
        <p className="text-white/70 mb-3">{profile.bio}</p>
        <p className="text-white/70">{profile.bioSecondary}</p>
      </section>

      {/* CONTINUE WATCHING = experience */}
      {showExperience && (
      <section id="experience" className="px-6 sm:px-10 py-10">
        <h2 className="font-display text-2xl mb-4 tracking-wide">Continue Watching</h2>
        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-4">
          {experience.map((e,i) => {
            const pic = tileImg(tileKey.exp(e.role, e.org));
            return (
            <TiltCard key={i} className="flex-none w-72 rounded overflow-hidden bg-[#141414] border border-white/10">
              <div className="h-28" style={{ background:"linear-gradient(135deg,var(--accent),var(--accent-2))", ...(pic ? tilePictureStyle(pic) : {}) }} />
              <div className="h-1 bg-white/15">
                <div className="h-full" style={{ width:`${30+i*25}%`, background:"var(--accent)" }} />
              </div>
              <div className="p-4">
                <h3 className="font-bold text-sm mb-1">{e.role}</h3>
                <p className="text-xs text-white/55 mb-1">{e.org} · {e.dates}</p>
                <p className="text-xs text-white/50 line-clamp-2">{e.description}</p>
              </div>
            </TiltCard>
            );
          })}
        </div>
      </section>
      )}

      {/* CONTACT */}
      <section id="contact" className="px-6 sm:px-10 py-16 text-center">
        <h2 className="font-display text-2xl mb-2 tracking-wide">Who&apos;s watching?</h2>
        <p className="text-white/60 mb-8">Let&apos;s talk — reach out below.</p>
        <div className="flex flex-wrap justify-center gap-4">
          <a href={`mailto:${profile.email}`} className="px-5 py-3 rounded border border-white/20 font-semibold hover:border-white/50 transition-colors"><IconLabel text="✉ Email" /></a>
          <a href={profile.socials.github} className="px-5 py-3 rounded border border-white/20 font-semibold hover:border-white/50 transition-colors"><IconLabel text="⌥ GitHub" /></a>
          <a href={profile.socials.linkedin} className="px-5 py-3 rounded border border-white/20 font-semibold hover:border-white/50 transition-colors"><IconLabel text="in LinkedIn" /></a>
        </div>
      </section>

      <ThemeGallery place="home" />
      <ExtraSections />

      <footer className="px-6 sm:px-10 py-8 border-t border-white/10 flex flex-wrap justify-between items-center gap-3 text-sm text-white/50">
        <p>© {new Date().getFullYear()} {profile.fullName}</p>
        <div className="flex gap-3">
          <a href="/edit" className="text-xs font-bold opacity-50 hover:opacity-100 transition-opacity">✎ Edit</a>
          <button onClick={switchCompany} className="text-xs font-bold border border-white/20 rounded px-3 py-2">↺ Switch company</button>
        </div>
      </footer>
    </div>
  );
}
