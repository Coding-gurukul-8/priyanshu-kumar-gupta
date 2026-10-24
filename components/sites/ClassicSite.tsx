"use client";

import { motion } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { ExtraSections, ExpDetail } from "@/components/shared/ExtraSections";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { Avatar, ProjectThumb } from "@/components/shared/Avatar";
import { Reveal, RevealStagger, staggerItem } from "@/components/shared/Reveal";
import { TextScramble } from "@/components/shared/TextScramble";
import { TiltCard } from "@/components/shared/TiltCard";
import { ParticlesBg } from "@/components/shared/ParticlesBg";
import { CursorTrail } from "@/components/shared/CursorTrail";
import { IconLabel } from "@/components/shared/SocialIcon";
import { DetailLink } from "@/components/shared/DetailModal";
import { ThemeGallery } from "@/components/shared/ThemeGallery";

export function ClassicSite() {
  const { switchCompany, openGame, go } = useApp();
  const { data: { profile, skills, projects, experience, settings } } = usePortfolioData();
  const showExperience = settings.sections.experience && experience.length > 0;

  return (
    <div className="min-h-screen">
      <CursorTrail accent="#FF6B5B" />

      {/* NAV */}
      <nav className="sticky top-0 z-[100] glass border-b" style={{ borderColor:"var(--border)", background:"color-mix(in srgb,var(--bg) 78%,transparent)" }}>
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between flex-wrap gap-3">
          <span className="font-display font-bold flex items-center gap-2 text-lg">
            <motion.span className="w-2 h-2 rounded-full" style={{ background:"var(--accent)" }} animate={{ scale:[1,1.4,1] }} transition={{ repeat:Infinity, duration:2 }} />
            Priyanshu
          </span>
          <div className="hidden sm:flex items-center gap-6 text-sm font-semibold" style={{ color:"var(--text-muted)" }}>
            {["about","skills","projects","experience","contact"].filter(s => s !== "experience" || showExperience).map(s => (
              <a key={s} href={`#${s}`} onClick={(e) => { e.preventDefault(); go(s); }} className="hover:text-[var(--accent)] transition-colors capitalize">{s}</a>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={openGame} aria-label="Play Bug Squash" className="w-9 h-9 rounded-full border flex items-center justify-center" style={{ borderColor:"var(--border)" }}>🎮</button>
            <button onClick={switchCompany} className="text-xs font-bold border rounded-full px-3 py-2" style={{ borderColor:"var(--border)" }}>↺ Switch</button>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <header className="relative px-6 pt-24 pb-20 overflow-hidden">
        <ParticlesBg colors={["#FF6B5B","#FFD166","#7FE7C4"]} count={40} className="-z-10" />
        <motion.div aria-hidden className="absolute -z-10 inset-0 opacity-50 blur-3xl pointer-events-none"
          style={{ background:"radial-gradient(circle at 25% 30%,var(--accent),transparent 38%),radial-gradient(circle at 75% 75%,var(--accent-2),transparent 38%)" }}
          animate={{ y:[0,-22,0] }} transition={{ duration:9, repeat:Infinity, ease:"easeInOut" }}
        />
        <div className="max-w-6xl mx-auto grid md:grid-cols-[1.2fr_0.8fr] gap-10 items-center">
          <div>
            <p className="text-xs font-bold tracking-[0.14em] uppercase mb-4 flex items-center gap-2" style={{ color:"var(--accent)" }}>
              <span className="w-4 h-px" style={{ background:"var(--accent)" }} />Currently building things that work
            </p>
            <h1 className="font-display font-bold leading-[1.02] mb-2" style={{ fontSize:"clamp(2.6rem,6.5vw,4.4rem)" }}>
              <TextScramble text={profile.fullName} trigger delay={0.2} />
            </h1>
            <p className="font-semibold mb-5" style={{ color:"var(--text-muted)", fontSize:"clamp(1rem,2vw,1.2rem)" }}>
              {profile.role}
            </p>
            <div className="flex flex-wrap gap-2 mb-6">
              {["Data Science","AI / ML","Full-Stack"].map((t,i) => (
                <motion.span key={t} className="text-xs font-bold px-3 py-1.5 rounded-full border" style={{ borderColor:"var(--border)", background:"var(--surface)" }}
                  initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.3+i*0.08 }}
                >
                  {t}
                </motion.span>
              ))}
            </div>
            <p className="max-w-md mb-8" style={{ color:"var(--text-muted)" }}>{profile.bio}</p>
            <div className="flex gap-3 flex-wrap">
              <motion.a href="#projects" onClick={(e) => { e.preventDefault(); go("projects"); }} className="px-6 py-3 rounded-[var(--radius)] font-bold" style={{ background:"var(--accent)", color:"var(--accent-contrast)" }} whileHover={{ scale:1.04, y:-2 }} whileTap={{ scale:0.97 }}>View projects</motion.a>
              <motion.a href="#contact" onClick={(e) => { e.preventDefault(); go("contact"); }} className="px-6 py-3 rounded-[var(--radius)] font-bold border" style={{ borderColor:"var(--border)" }} whileHover={{ scale:1.04, y:-2 }} whileTap={{ scale:0.97 }}>Get in touch</motion.a>
            </div>
          </div>
          <motion.div initial={{ opacity:0, scale:0.9 }} animate={{ opacity:1, scale:1 }} transition={{ duration:0.8, ease:[0.16,1,0.3,1] }}>
            <Avatar shape="rounded" className="w-full aspect-square" />
          </motion.div>
        </div>
      </header>

      {/* ABOUT */}
      <section id="about" className="px-6 py-20">
        <div className="max-w-6xl mx-auto">
          <Reveal className="max-w-lg mb-10">
            <p className="text-xs font-bold tracking-[0.14em] uppercase mb-2" style={{ color:"var(--accent)" }}>About</p>
            <h2 className="font-display font-bold text-3xl">A little about how I work</h2>
          </Reveal>
          <div className="grid md:grid-cols-[1.3fr_1fr] gap-10">
            <Reveal>
              <p className="mb-4 leading-relaxed" style={{ color:"var(--text-muted)" }}>{profile.bio}</p>
              <p className="leading-relaxed" style={{ color:"var(--text-muted)" }}>{profile.bioSecondary}</p>
            </Reveal>
            <Reveal delay={0.1} className="rounded-[var(--radius)] border p-6" style={{ borderColor:"var(--border)", background:"var(--surface)" }}>
              {[["Based in",profile.location],["Currently",profile.status],["Focus",profile.focus],["Open to",profile.openTo]].map(([k,v]) => (
                <div key={k} className="flex justify-between text-sm border-b py-3 first:pt-0 last:border-none last:pb-0" style={{ borderColor:"var(--border)" }}>
                  <span style={{ color:"var(--text-muted)" }}>{k}</span>
                  <span className="font-bold text-right">{v}</span>
                </div>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      {/* SKILLS */}
      <section id="skills" className="px-6 py-20" style={{ background:"var(--surface)" }}>
        <div className="max-w-6xl mx-auto">
          <Reveal className="max-w-lg mb-10">
            <p className="text-xs font-bold tracking-[0.14em] uppercase mb-2" style={{ color:"var(--accent)" }}>Skills</p>
            <h2 className="font-display font-bold text-3xl">What I bring to a team</h2>
          </Reveal>
          <RevealStagger className="grid md:grid-cols-3 gap-5">
            {skills.map(s => (
              <motion.div key={s.id} variants={staggerItem}>
                <TiltCard className="rounded-[var(--radius)] border p-6 h-full" style={{ background:"var(--bg)", borderColor:"var(--border)" }}>
                  <h3 className="font-display font-bold text-lg mb-2">{s.title}</h3>
                  <p className="text-sm mb-4" style={{ color:"var(--text-muted)" }}>{s.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {s.tags.map(t => (
                      <span key={t} className="text-xs font-bold px-2.5 py-1 rounded-full border" style={{ borderColor:"var(--border)" }}>{t}</span>
                    ))}
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </RevealStagger>
        </div>
      </section>

      {/* PROJECTS */}
      <section id="projects" className="px-6 py-20">
        <div className="max-w-6xl mx-auto">
          <Reveal className="max-w-lg mb-10">
            <p className="text-xs font-bold tracking-[0.14em] uppercase mb-2" style={{ color:"var(--accent)" }}>Projects</p>
            <h2 className="font-display font-bold text-3xl">Selected work</h2>
          </Reveal>
          <RevealStagger className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map(p => (
              <motion.article key={p.id} variants={staggerItem}>
                <TiltCard className="rounded-[var(--radius)] border overflow-hidden h-full" style={{ background:"var(--surface)", borderColor:"var(--border)" }}>
                  <ProjectThumb title={p.title} image={p.image} className="h-40" />
                  <div className="p-5">
                    <h3 className="font-bold mb-1.5">{p.title}</h3>
                    <p className="text-sm mb-3" style={{ color:"var(--text-muted)" }}>{p.description}</p>
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {(p.tags??[]).map(t => (
                        <span key={t} className="text-[11px] font-bold px-2 py-0.5 rounded-full border" style={{ borderColor:"var(--border)", color:"var(--text-muted)" }}>{t}</span>
                      ))}
                    </div>
                    <DetailLink project={p.id} className="text-sm font-bold" style={{ color:"var(--accent)" }}>View project →</DetailLink>
                  </div>
                </TiltCard>
              </motion.article>
            ))}
          </RevealStagger>
        </div>
      </section>

      {/* EXPERIENCE */}
      {showExperience && (
      <section id="experience" className="px-6 py-20" style={{ background:"var(--surface)" }}>
        <div className="max-w-3xl mx-auto">
          <Reveal className="mb-10">
            <p className="text-xs font-bold tracking-[0.14em] uppercase mb-2" style={{ color:"var(--accent)" }}>Experience</p>
            <h2 className="font-display font-bold text-3xl">Where I&apos;ve worked &amp; built</h2>
          </Reveal>
          <div className="relative pl-9">
            <div className="absolute left-[7px] top-1 bottom-1 w-px" style={{ background:"var(--border)" }} />
            {experience.map((e,i) => (
              <Reveal key={i} delay={i*0.08} className="relative pb-10 last:pb-0">
                <motion.span className="absolute -left-9 top-0 w-[1.6rem] h-[1.6rem] rounded-full flex items-center justify-center text-[11px] font-bold" style={{ background:"var(--accent)", color:"var(--accent-contrast)" }}
                  whileHover={{ scale:1.15 }}
                >{i+1}</motion.span>
                <h3 className="font-bold">{e.role}</h3>
                <p className="text-xs font-bold mb-1" style={{ color:"var(--accent)" }}>{e.org} · {e.dates}</p>
                <p className="text-sm" style={{ color:"var(--text-muted)" }}>{e.description}</p>
                <ExpDetail e={e} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* GAME CTA */}
      <section className="px-6 py-16">
        <Reveal className="max-w-6xl mx-auto rounded-[var(--radius)] border p-10 flex flex-wrap items-center justify-between gap-6" style={{ background:"var(--surface)", borderColor:"var(--border)" }}>
          <div>
            <h2 className="font-display font-bold text-2xl mb-2">Think you can out-debug me?</h2>
            <p className="max-w-md" style={{ color:"var(--text-muted)" }}>A 20-second reflex game — squash the bugs, dodge the crashes.</p>
          </div>
          <motion.button onClick={openGame} className="px-6 py-3 rounded-[var(--radius)] font-bold" style={{ background:"var(--accent)", color:"var(--accent-contrast)" }} whileHover={{ scale:1.05, y:-2 }} whileTap={{ scale:0.97 }}>🎮 Play Bug Squash</motion.button>
        </Reveal>
      </section>

      {/* CONTACT */}
      <section id="contact" className="px-6 py-20">
        <div className="max-w-6xl mx-auto">
          <Reveal className="max-w-lg mb-8">
            <p className="text-xs font-bold tracking-[0.14em] uppercase mb-2" style={{ color:"var(--accent)" }}>Contact</p>
            <h2 className="font-display font-bold text-3xl mb-3">Let&apos;s talk</h2>
            <p style={{ color:"var(--text-muted)" }}>Open to internships, collabs, and interesting conversations.</p>
          </Reveal>
          <Reveal className="flex flex-wrap gap-3">
            {[
              { label:"✉ Email", href:`mailto:${profile.email}` },
              { label:"⌥ GitHub", href:profile.socials.github },
              { label:"in LinkedIn", href:profile.socials.linkedin },
              { label:"𝕏 Twitter", href:profile.socials.twitter },
            ].map(l => (
              <motion.a key={l.label} href={l.href} className="px-5 py-3 rounded-[var(--radius)] border font-semibold" style={{ borderColor:"var(--border)", background:"var(--surface)" }} whileHover={{ y:-3, borderColor:"var(--accent)" }} transition={{ duration:0.2 }}>
                <IconLabel text={l.label} />
              </motion.a>
            ))}
          </Reveal>
        </div>
      </section>

      <ThemeGallery place="home" />
      <ExtraSections />

      <footer className="px-6 py-8 border-t" style={{ borderColor:"var(--border)" }}>
        <div className="max-w-6xl mx-auto flex flex-wrap justify-between items-center gap-3 text-sm" style={{ color:"var(--text-muted)" }}>
          <p>© {new Date().getFullYear()} {profile.fullName}.</p>
          <div className="flex gap-3">
            <a href="/edit" className="text-xs font-bold opacity-50 hover:opacity-100 transition-opacity">✎ Edit</a>
            <button onClick={switchCompany} className="text-xs font-bold border rounded-full px-3 py-2" style={{ borderColor:"var(--border)" }}>↺ Switch company</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
