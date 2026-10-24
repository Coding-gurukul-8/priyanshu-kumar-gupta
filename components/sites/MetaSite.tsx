"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { ExtraSections } from "@/components/shared/ExtraSections";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { Avatar, ProjectThumb } from "@/components/shared/Avatar";
import { Reveal } from "@/components/shared/Reveal";
import { TiltCard } from "@/components/shared/TiltCard";
import { TextScramble } from "@/components/shared/TextScramble";
import { SoundType } from "@/lib/useSound";
import { IconLabel } from "@/components/shared/SocialIcon";
import { DetailLink } from "@/components/shared/DetailModal";
import { tileKey, tileCoverStyle, useTileImages } from "@/lib/useTileImages";
import { ThemeGallery } from "@/components/shared/ThemeGallery";

const STORY_ICONS: Record<string,string> = {
  "data-science":"📊", "ai-ml":"🤖", "full-stack":"💻",
};
const STORY_GRADS = [
  "conic-gradient(#1877F2,#7C3AED,#1877F2)",
  "conic-gradient(#7C3AED,#F02C56,#7C3AED)",
  "conic-gradient(#F02C56,#1877F2,#F02C56)",
];

function Post({
  title, body, tags, image, link, projectId, time, playSound,
}: {
  title: string; body: string; tags?: string[]; image?: string | null;
  link?: string; projectId?: number; time: string; playSound: (t: SoundType) => void;
}) {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(() => 12 + ((title.length * 7 + body.length) % 40));
  const { data: { profile } } = usePortfolioData();

  return (
    <Reveal className="rounded-[22px] border mb-5 p-5" style={{ background:"var(--surface)", borderColor:"var(--border)" }}>
      <div className="flex items-center gap-3 mb-3">
        <Avatar shape="circle" className="w-10 h-10 flex-none" />
        <div>
          <p className="font-bold text-sm">{profile.fullName}</p>
          <p className="text-xs" style={{ color:"var(--text-muted)" }}>{time} · 🌐</p>
        </div>
      </div>
      <h3 className="font-bold mb-1.5">{projectId !== undefined ? <DetailLink project={projectId} className="hover:underline">{title}</DetailLink> : title}</h3>
      <p className="text-sm mb-3" style={{ color:"var(--text-muted)" }}>{body}</p>
      {tags && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {tags.map(t => (
            <span key={t} className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background:"var(--surface-2)" }}>
              #{t.replace(/\s+/g,"")}
            </span>
          ))}
        </div>
      )}
      {image !== undefined && (
        <ProjectThumb title={title} image={image} className="w-full h-48 rounded-xl mb-3" />
      )}
      <div className="flex items-center justify-between border-t pt-3 mt-1" style={{ borderColor:"var(--border)" }}>
        <motion.button
          onClick={() => { setLiked(l => !l); setCount(c => c + (liked ? -1:1)); playSound("like"); }}
          className="flex items-center gap-1.5 text-sm font-semibold"
          whileTap={{ scale:1.3 }}>
          {liked ? "❤️" : "🤍"} {count}
        </motion.button>
        <span className="text-sm" style={{ color:"var(--text-muted)" }}>💬 {Math.max(1, title.length % 15)}</span>
        {link
          ? <a href={link} className="text-sm font-semibold" style={{ color:"var(--accent)" }}>See the post →</a>
          : <span className="text-sm" style={{ color:"var(--text-muted)" }}>↗ Share</span>}
      </div>
    </Reveal>
  );
}

export function MetaSite() {
  const { tileImg } = useTileImages();
  const { switchCompany, openGame, playSound, go } = useApp();
  const { data: { profile, skills, projects, experience, settings } } = usePortfolioData();
  const showExperience = settings.sections.experience && experience.length > 0;
  const [following, setFollowing] = useState(false);

  return (
    <div className="min-h-screen" style={{ background:"var(--bg)", color:"var(--text)" }}>
      <nav className="sticky top-0 z-[100] px-6 py-3 flex items-center justify-between" style={{ background:"var(--accent)" }}>
        <span className="font-display font-bold text-xl text-white lowercase">
          <TextScramble text="priyanshu" trigger delay={0.1} />
        </span>
        <div className="hidden sm:flex items-center gap-1 text-sm font-semibold text-white">
          {[["About","about"],["Highlights","skills"],["Posts","projects"],["Messenger","contact"]].map(([l,id]) => (
            <button key={id} type="button" onClick={() => go(id)} className="px-3 py-1.5 rounded-full hover:bg-white/15 cursor-pointer">{l}</button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={openGame} className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center text-white">🎮</button>
          <button onClick={switchCompany} className="text-xs font-bold bg-white/15 text-white rounded-full px-3 py-2">↺ Switch</button>
        </div>
      </nav>

      {/* PROFILE HEADER */}
      <header className="relative">
        <div className="h-44 sm:h-56" style={{ background:"linear-gradient(135deg,var(--accent),var(--accent-2))" }}>
          <Avatar shape="square" src={profile.coverSrc} className="w-full h-full opacity-30" />
        </div>
        <div className="max-w-2xl mx-auto px-6">
          <div className="-mt-14 flex items-end gap-4 mb-4">
            <Avatar shape="circle" className="w-28 h-28 border-4 border-[var(--bg)]" />
            <div className="pb-2 flex-1">
              <h1 className="font-display font-bold text-2xl">{profile.fullName}</h1>
              <p className="text-sm" style={{ color:"var(--text-muted)" }}>{profile.role}</p>
            </div>
          </div>
          <div className="flex items-center gap-5 text-sm font-semibold mb-4" style={{ color:"var(--text-muted)" }}>
            <span><b style={{ color:"var(--text)" }}>{skills.length}</b> skills</span>
            <span><b style={{ color:"var(--text)" }}>{projects.length}</b> posts</span>
            <span className="px-2.5 py-1 rounded-full text-xs" style={{ background:"var(--surface)" }}>🟢 {profile.openTo}</span>
          </div>
          <div className="flex gap-3 mb-6">
            <motion.a href="#contact" onClick={(e) => { e.preventDefault(); go("contact"); }} className="flex-1 text-center font-bold px-4 py-2.5 rounded-lg" style={{ background:"var(--accent)", color:"var(--accent-contrast)" }} whileHover={{ scale:1.02 }}>Message</motion.a>
            <motion.button
              onClick={() => { setFollowing(f => !f); playSound("like"); }}
              className="flex-1 font-bold px-4 py-2.5 rounded-lg border"
              style={{ borderColor:"var(--border)", background: following ? "var(--surface-2)" : "transparent" }}
              whileHover={{ scale:1.02 }} whileTap={{ scale:0.97 }}>
              {following ? "✓ Following" : "+ Follow"}
            </motion.button>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-6">
        {/* STORY RINGS */}
        <div id="skills" className="flex gap-4 overflow-x-auto no-scrollbar py-4 mb-2">
          {skills.map((s,i) => {
            const pic = tileImg(tileKey.skill(s.id));
            return (
            <a key={s.id} href="#skills" onClick={(e) => { e.preventDefault(); go("skills"); }} className="flex-none flex flex-col items-center gap-1.5 w-20 text-center">
              <span className="w-16 h-16 rounded-full p-[3px] flex" style={{ background: STORY_GRADS[i % STORY_GRADS.length] }}>
                <span className="w-full h-full rounded-full flex items-center justify-center text-xl" style={{ background:"var(--surface)", ...(pic ? tileCoverStyle(pic) : {}) }}>
                  {pic ? null : (STORY_ICONS[s.id] ?? "⚡")}
                </span>
              </span>
              <span className="text-[11px] font-semibold line-clamp-2">{s.title}</span>
            </a>
            );
          })}
        </div>

        {/* COMPOSER — "What's on your mind?" doubles as quick navigation */}
        <Reveal className="rounded-[22px] border p-4 mb-5" style={{ background:"var(--surface)", borderColor:"var(--border)" }}>
          <div className="flex items-center gap-3 mb-3">
            <Avatar shape="circle" className="w-10 h-10 flex-none" />
            <button type="button" onClick={() => go("contact")} className="flex-1 text-left text-sm rounded-full px-4 py-2.5 cursor-pointer" style={{ background:"var(--surface-2)", color:"var(--text-muted)" }}>
              What&apos;s on your mind, visitor? Say hi…
            </button>
          </div>
          <div className="flex items-center justify-around border-t pt-2 text-sm font-semibold" style={{ borderColor:"var(--border)" }}>
            <button type="button" onClick={() => go("projects")} className="px-3 py-1.5 rounded-lg cursor-pointer hover:bg-white/5">🖼️ Projects</button>
            <button type="button" onClick={() => go("skills")} className="px-3 py-1.5 rounded-lg cursor-pointer hover:bg-white/5">🏅 Highlights</button>
            <button type="button" onClick={openGame} className="px-3 py-1.5 rounded-lg cursor-pointer hover:bg-white/5">🎮 Play</button>
          </div>
        </Reveal>

        {/* PINNED ABOUT POST */}
        <Reveal className="rounded-[22px] border p-5 mb-5" style={{ background:"var(--surface)", borderColor:"var(--border)" }}>
          <p className="text-xs font-bold uppercase tracking-wide mb-2" style={{ color:"var(--accent)" }}>📌 Pinned · About</p>
          <p className="text-sm mb-2" style={{ color:"var(--text-muted)" }}>{profile.bio}</p>
          <p className="text-sm" style={{ color:"var(--text-muted)" }}>{profile.bioSecondary}</p>
        </Reveal>

        {/* PROJECT FEED POSTS */}
        <h2 id="projects" className="font-display font-bold text-lg mb-3 pt-2">Posts</h2>
        {projects.map((p,i) => (
          <Post key={p.id} title={p.title} body={p.description} tags={p.tags} image={p.image} link={p.link} projectId={p.id} time={`${i+1}d`} playSound={playSound} />
        ))}

        {/* EXPERIENCE POSTS */}
        {showExperience && (
          <>
        <h2 id="experience" className="font-display font-bold text-lg mb-3 pt-2">Experience</h2>
        {experience.map((e,i) => (
          <TiltCard key={i}>
            <Post title={`${e.role} at ${e.org}`} body={e.description} time={e.dates} playSound={playSound} />
          </TiltCard>
        ))}
          </>
        )}

        {/* CONTACT */}
        <div id="contact" className="rounded-[22px] border p-6 mb-10 text-center" style={{ background:"var(--surface)", borderColor:"var(--border)" }}>
          <h2 className="font-display font-bold text-xl mb-2">Let&apos;s connect</h2>
          <p className="text-sm mb-5" style={{ color:"var(--text-muted)" }}>Open to internships, collabs, and interesting conversations.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <motion.a href={`mailto:${profile.email}`} className="px-5 py-2.5 rounded-full font-semibold" style={{ background:"var(--accent)", color:"var(--accent-contrast)" }} whileHover={{ scale:1.04 }}><IconLabel text="✉ Email" /></motion.a>
            <motion.a href={profile.socials.github} className="px-5 py-2.5 rounded-full font-semibold border" style={{ borderColor:"var(--border)" }} whileHover={{ scale:1.04, borderColor:"var(--accent)" }}><IconLabel text="⌥ GitHub" /></motion.a>
            <motion.a href={profile.socials.linkedin} className="px-5 py-2.5 rounded-full font-semibold border" style={{ borderColor:"var(--border)" }} whileHover={{ scale:1.04, borderColor:"var(--accent)" }}><IconLabel text="in LinkedIn" /></motion.a>
          </div>
        </div>
      </div>

      <ThemeGallery place="home" />
      <ExtraSections />

      <footer className="px-6 py-6 border-t text-center text-sm" style={{ borderColor:"var(--border)", color:"var(--text-muted)" }}>
        <p className="mb-2">© {new Date().getFullYear()} {profile.fullName}</p>
        <a href="/edit" className="text-xs font-bold opacity-50 hover:opacity-100 transition-opacity">✎ Edit</a>
      </footer>
    </div>
  );
}
