"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { ExtraSections, ExpDetail } from "@/components/shared/ExtraSections";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { Avatar } from "@/components/shared/Avatar";
import { RippleButton } from "@/components/shared/RippleButton";
import { Reveal } from "@/components/shared/Reveal";
import { TiltCard } from "@/components/shared/TiltCard";
import { SitePage } from "@/lib/types";
import { TextScramble } from "@/components/shared/TextScramble";
import { IconLabel } from "@/components/shared/SocialIcon";
import { ThemeGallery } from "@/components/shared/ThemeGallery";
import { DetailLink } from "@/components/shared/DetailModal";

const NAME_COLORS = ["#4285F4","#EA4335","#FBBC05","#4285F4","#34A853","#EA4335","#4285F4","#EA4335","#FBBC05"];

export function GoogleSite() {
  const { switchCompany, openGame, openPage } = useApp();
  const { data: { profile, skills, projects, experience, settings } } = usePortfolioData();
  const showExperience = settings.sections.experience && experience.length > 0;
  const [query, setQuery] = useState("");

  const filtered = projects.filter(p => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (words.length === 0) return true;
    const hay = `${p.title} ${p.description} ${p.tags.join(" ")}`.toLowerCase();
    return words.every(w => hay.includes(w));
  });

  return (
    <div className="min-h-screen bg-white text-[#202124]">
      <nav className="sticky top-0 z-[100] bg-white/90 backdrop-blur border-b border-[#dadce0]">
        <div className="max-w-5xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
          <span className="font-display font-bold text-lg flex">
            {"Priyanshu".split("").map((ch,i) => (
              <span key={i} style={{ color: NAME_COLORS[i % NAME_COLORS.length] }}>{ch}</span>
            ))}
          </span>
          <div className="hidden sm:flex items-center gap-6 text-sm font-medium text-[#5f6368]">
            {["About","Skills","Projects","Contact"].map(l => (
              <button key={l} type="button" onClick={() => openPage(l.toLowerCase() as SitePage)} className="hover:text-[#4285F4] transition-colors cursor-pointer">{l}</button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={openGame} className="w-9 h-9 rounded-full flex items-center justify-center border border-[#dadce0]" aria-label="Play Dino Run" title="Play Dino Run">🦖</button>
            <button onClick={switchCompany} className="text-xs font-bold border border-[#dadce0] rounded-full px-3 py-2">↺ Switch</button>
          </div>
        </div>
      </nav>

      {/* HERO / knowledge panel */}
      <header id="about" className="max-w-5xl mx-auto px-6 pt-16 pb-10 grid md:grid-cols-[1.3fr_0.7fr] gap-10 items-start">
        <div>
          <p className="text-sm text-[#5f6368] mb-2">About 1,240,000 results (0.42 seconds)</p>
          <h1 className="font-display font-semibold mb-2" style={{ fontSize:"clamp(1.8rem,4.5vw,2.6rem)" }}>
            <TextScramble text={profile.fullName} trigger delay={0.1} />
          </h1>
          <p className="text-[#1a73e8] text-sm mb-3">{profile.email}</p>
          <p className="text-[#4d5156] max-w-lg mb-6">{profile.bio}</p>
          <div className="flex gap-3 flex-wrap">
            <RippleButton onClick={() => {}} className="bg-[#1a73e8] text-white font-medium px-6 py-2.5 rounded-md hover:bg-[#1765cc] transition-colors">
              <span onClick={() => openPage("projects")}>View projects</span>
            </RippleButton>
            <RippleButton onClick={() => {}} className="border border-[#dadce0] font-medium px-6 py-2.5 rounded-md hover:bg-[#f8f9fa] transition-colors">
              <span onClick={() => openPage("contact")}>Get in touch</span>
            </RippleButton>
          </div>
        </div>
        <Reveal className="rounded-2xl border border-[#dadce0] p-6 bg-[#f8f9fa]">
          <Avatar shape="rounded" className="w-full aspect-square mb-4" />
          <h2 className="font-bold mb-1">{profile.fullName}</h2>
          <p className="text-sm text-[#5f6368] mb-4">{profile.role}</p>
          <dl className="text-sm space-y-2">
            {[["Based in",profile.location],["Currently",profile.status],["Open to",profile.openTo]].map(([k,v]) => (
              <div key={k} className="flex justify-between">
                <dt className="text-[#5f6368]">{k}</dt>
                <dd className="font-medium text-right">{v}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </header>

      {/* SKILLS */}
      <section id="skills" className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-end justify-between mb-5"><h2 className="font-display font-semibold text-2xl">Skills</h2><button type="button" onClick={() => openPage("skills")} className="text-sm font-medium text-[#1a73e8] cursor-pointer">All skills →</button></div>
        <div className="grid md:grid-cols-3 gap-4">
          {skills.map((s,i) => {
            const c = ["#4285F4","#EA4335","#FBBC05"][i%3];
            return (
              <TiltCard key={s.id} className="rounded-2xl border border-[#dadce0] p-5 shadow-sm" style={{ borderTop:`4px solid ${c}` }}>
                <h3 className="font-bold mb-1.5">{s.title}</h3>
                <p className="text-sm text-[#5f6368] mb-3">{s.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {s.tags.map(t => <span key={t} className="text-xs font-medium px-2 py-1 rounded-full bg-[#f1f3f4]">{t}</span>)}
                </div>
              </TiltCard>
            );
          })}
        </div>
      </section>

      {/* PROJECTS — live search */}
      <section id="projects" className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-end justify-between mb-5"><h2 className="font-display font-semibold text-2xl">Projects</h2><button type="button" onClick={() => openPage("projects")} className="text-sm font-medium text-[#1a73e8] cursor-pointer">All projects in detail →</button></div>
        <div className="flex items-center gap-3 rounded-full border border-[#dadce0] px-5 py-3 mb-2 max-w-lg shadow-sm focus-within:shadow-md transition-shadow">
          <span>🔍</span>
          <input value={query} onChange={e => setQuery(e.target.value)} className="flex-1 outline-none text-sm bg-transparent" placeholder="Search projects, e.g. AI/ML, full-stack…" />
        </div>
        <p className="text-sm text-[#5f6368] mb-6">
          {filtered.length > 0 ? `About ${filtered.length} result${filtered.length>1?"s":""}` : "No results found"}
        </p>
        <div className="space-y-6">
          {filtered.map(p => (
            <Reveal key={p.id}>
              <p className="text-sm text-[#202124]">priyanshu.dev <span className="text-[#5f6368]">› projects › {p.title.toLowerCase().replace(/\s+/g,"-")}</span></p>
              <DetailLink project={p.id} className="text-[#1a0dab] text-xl hover:underline block mb-1">{p.title.trim()}</DetailLink>
              <p className="text-[#4d5156] text-sm mb-2">{p.description}</p>
              <div className="flex flex-wrap gap-2">
                {p.tags.map(t => <span key={t} className="text-xs font-medium px-2 py-0.5 rounded-full bg-[#f1f3f4] text-[#5f6368]">{t}</span>)}
              </div>
            </Reveal>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-10 text-[#5f6368]">
              <p className="text-4xl mb-3">¯\_(ツ)_/¯</p>
              <p>Your search — <span className="font-medium">{query}</span> — did not match any projects.</p>
            </div>
          )}
        </div>
      </section>

      {/* EXPERIENCE */}
      {showExperience && (
      <section id="experience" className="max-w-5xl mx-auto px-6 py-10">
        <h2 className="font-display font-semibold text-2xl mb-5">Experience</h2>
        <div className="space-y-4">
          {experience.map((e,i) => (
            <Reveal key={i} delay={i*0.06} className="flex gap-4 items-start rounded-xl border border-[#dadce0] p-4">
              <span className="w-8 h-8 rounded-full bg-[#4285F4] text-white text-xs font-bold flex items-center justify-center flex-none">{i+1}</span>
              <div>
                <h3 className="font-bold">{e.role}</h3>
                <p className="text-xs text-[#5f6368] mb-1">{e.org} · {e.dates}</p>
                <p className="text-sm text-[#4d5156]">{e.description}</p>
                <ExpDetail e={e} />
              </div>
            </Reveal>
          ))}
        </div>
      </section>
      )}

      <section className="max-w-5xl mx-auto px-6 py-10">
        <Reveal className="rounded-2xl bg-[#f1f3f4] p-8 flex flex-wrap items-center justify-between gap-6">
          <div>
            <h2 className="font-display font-semibold text-xl mb-1">Feeling lucky?</h2>
            <p className="text-[#5f6368] max-w-sm">The Chrome offline dinosaur, rebuilt for this site.</p>
          </div>
          <RippleButton onClick={openGame} className="bg-[#1a73e8] text-white font-medium px-6 py-2.5 rounded-md">🦖 Play Dino Run</RippleButton>
        </Reveal>
      </section>

      <section id="contact" className="max-w-5xl mx-auto px-6 py-12">
        <h2 className="font-display font-semibold text-2xl mb-2">Contact</h2>
        <button type="button" onClick={() => openPage("contact")} className="mb-4 text-sm font-medium text-[#1a73e8] cursor-pointer">Open the contact page →</button>
        <p className="text-[#5f6368] mb-6 max-w-md">{profile.bioSecondary || "Open to internships, collabs, and interesting conversations."}</p>
        <div className="flex flex-wrap gap-3">
          {[{l:"✉ Email",h:`mailto:${profile.email}`},{l:"⌥ GitHub",h:profile.socials.github},{l:"in LinkedIn",h:profile.socials.linkedin},{l:"𝕏 Twitter",h:profile.socials.twitter}].map(({l,h}) => (
            <motion.a key={l} href={h} className="px-5 py-3 rounded-full border border-[#dadce0] font-medium hover:bg-[#f1f3f4] transition-colors" whileHover={{ y:-2 }}><IconLabel text={l} /></motion.a>
          ))}
        </div>
      </section>

      <ThemeGallery place="home" />
      <ExtraSections />

      <footer className="border-t border-[#dadce0] px-6 py-6">
        <div className="max-w-5xl mx-auto flex flex-wrap justify-between items-center gap-3 text-sm text-[#5f6368]">
          <p>© {new Date().getFullYear()} {profile.fullName}</p>
          <div className="flex gap-3">
            <a href="/edit" className="text-xs font-bold opacity-50 hover:opacity-100 transition-opacity">✎ Edit</a>
            <button onClick={switchCompany} className="text-xs font-bold border border-[#dadce0] rounded-full px-3 py-2">↺ Switch company</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
