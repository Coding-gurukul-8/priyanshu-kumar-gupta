"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { ExtraSections } from "@/components/shared/ExtraSections";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { Avatar, ProjectThumb } from "@/components/shared/Avatar";
import { Reveal } from "@/components/shared/Reveal";
import { TiltCard } from "@/components/shared/TiltCard";
import { useLite } from "@/lib/useLite";
import { MetaFooter, MetaTopBar, PostFooter, PostHeader } from "@/components/shared/MetaBits";
import { SoundType } from "@/lib/useSound";
import { IconLabel } from "@/components/shared/SocialIcon";
import { DetailLink } from "@/components/shared/DetailModal";
import { tileKey, tileCoverStyle, useTileImages } from "@/lib/useTileImages";
import { ThemeGallery } from "@/components/shared/ThemeGallery";

const STORY_ICONS: Record<string,string> = {
  "data-science":"📊", "ai-ml":"🤖", "full-stack":"💻",
};
const STORY_GRAD = "conic-gradient(from 200deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888,#f09433)"; // Instagram story ring


function Post({
  title, body, tags, image, link, projectId, time, playSound,
}: {
  title: string; body: string; tags?: string[]; image?: string | null;
  link?: string; projectId?: number; time: string; playSound: (t: SoundType) => void;
}) {
  const { data: { profile } } = usePortfolioData();

  return (
    <Reveal className="rounded-xl border mb-4 overflow-hidden" style={{ background:"var(--surface)", borderColor:"var(--border)" }}>
      <PostHeader name={profile.fullName} sub={`${time} · 🌐`} />
      <div className="px-4 pb-3">
        <h3 className="font-semibold text-[15px] mb-1">{projectId !== undefined ? <DetailLink project={projectId} className="hover:underline">{title}</DetailLink> : title}</h3>
        <p className="text-[15px] leading-snug" style={{ color:"var(--text)" }}>{body}</p>
        {tags && (
          <p className="text-[15px] mt-1.5" style={{ color:"var(--accent)" }}>{tags.map(t => `#${t.replace(/[\s.]/g,"")}`).join(" ")}</p>
        )}
      </div>
      {image !== undefined && (
        <ProjectThumb title={title} image={image} className="w-full h-56 sm:h-72" />
      )}
      {link && (
        <a href={link} target="_blank" rel="noreferrer" className="flex items-center justify-between px-4 py-2.5 text-sm" style={{ background:"var(--surface-2)" }}>
          <span className="truncate" style={{ color:"var(--text-muted)" }}>{link.replace(/^https?:\/\//,"").replace(/\/$/,"")}</span>
          <span className="font-semibold shrink-0 ml-3" style={{ color:"var(--accent)" }}>See the post ↗</span>
        </a>
      )}
      <PostFooter seed={title} onSound={() => playSound("like")} />
    </Reveal>
  );
}

export function MetaSite() {
  const { tileImg } = useTileImages();
  const { openGame, playSound, go } = useApp();
  const { data: { profile, skills, projects, experience, settings } } = usePortfolioData();
  const showExperience = settings.sections.experience && experience.length > 0;
  const [following, setFollowing] = useState(false);
  const lite = useLite();

  return (
    <div className="min-h-screen" style={{ background:"var(--bg)", color:"var(--text)" }}>
      <MetaTopBar current="home" />

      {/* PROFILE HEADER */}
      <header className="relative">
        <div className="h-44 sm:h-56 max-w-2xl mx-auto sm:rounded-b-xl overflow-hidden" style={{ background:"linear-gradient(135deg,var(--accent),var(--accent-2))" }}>
          <Avatar shape="square" src={profile.coverSrc} className="w-full h-full opacity-30" />
        </div>
        <div className="max-w-2xl mx-auto px-6">
          <div className="-mt-14 flex items-end gap-4 mb-4">
            <Avatar shape="circle" className="w-28 h-28 border-4 border-[var(--bg)]" />
            <div className="pb-2 flex-1">
              <h1 className="font-display font-bold text-2xl flex items-center gap-2">{profile.fullName}<svg viewBox="0 0 16 16" width="18" height="18" role="img" aria-label="Verified"><circle cx="8" cy="8" r="8" fill="#0866FF" /><path d="m4.6 8.3 2.1 2.1 4.6-4.7" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></h1>
              <p className="text-sm" style={{ color:"var(--text-muted)" }}>{profile.role}</p>
            </div>
          </div>
          <div className="flex items-center gap-5 text-sm font-semibold mb-4" style={{ color:"var(--text-muted)" }}>
            <span><b style={{ color:"var(--text)" }}>{skills.length}</b> skills</span>
            <span><b style={{ color:"var(--text)" }}>{projects.length}</b> posts</span>
            <span className="px-2.5 py-1 rounded-full text-xs" style={{ background:"var(--surface)" }}>🟢 {profile.openTo}</span>
          </div>
          <div className="flex gap-3 mb-6">
            <motion.a href="#contact" onClick={(e) => { e.preventDefault(); go("contact"); }} className="flex-1 text-center font-semibold px-4 py-2 rounded-md" style={{ background:"var(--accent)", color:"var(--accent-contrast)" }} whileHover={{ scale:1.02 }}>💬 Message</motion.a>
            <motion.button
              onClick={() => { setFollowing(f => !f); playSound("like"); }}
              className="flex-1 font-semibold px-4 py-2 rounded-md border"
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
          {skills.map((s) => {
            const pic = tileImg(tileKey.skill(s.id));
            return (
            <a key={s.id} href="#skills" onClick={(e) => { e.preventDefault(); go("skills"); }} className="flex-none flex flex-col items-center gap-1.5 w-20 text-center">
              <span className="w-16 h-16 rounded-full p-[3px] flex" style={{ background: STORY_GRAD }}>
                <span className="w-full h-full rounded-full flex items-center justify-center text-xl border-2" style={{ borderColor:"var(--bg)", background:"var(--surface)", ...(pic ? tileCoverStyle(pic) : {}) }}>
                  {pic ? null : (STORY_ICONS[s.id] ?? "⚡")}
                </span>
              </span>
              <span className="text-[11px] font-semibold line-clamp-2">{s.title}</span>
            </a>
            );
          })}
        </div>

        {/* COMPOSER — "What's on your mind?" doubles as quick navigation */}
        <Reveal className="rounded-xl border p-4 mb-4" style={{ background:"var(--surface)", borderColor:"var(--border)" }}>
          <div className="flex items-center gap-3 mb-3">
            <Avatar shape="circle" className="w-10 h-10 flex-none" />
            <button type="button" onClick={() => go("contact")} className="flex-1 text-left text-sm rounded-full px-4 py-2.5 cursor-pointer" style={{ background:"var(--surface-2)", color:"var(--text-muted)" }}>
              What&apos;s on your mind, visitor? Say hi…
            </button>
          </div>
          <div className="flex items-center justify-around border-t pt-2 text-sm font-semibold" style={{ borderColor:"var(--border)" }}>
            <button type="button" onClick={() => go("projects")} className="px-3 py-1.5 rounded-lg cursor-pointer hover:bg-white/10"><span style={{ color:"#45BD62" }}>🖼️</span> Projects</button>
            <button type="button" onClick={() => go("skills")} className="px-3 py-1.5 rounded-lg cursor-pointer hover:bg-white/10"><span style={{ color:"#F7B928" }}>🏅</span> Highlights</button>
            <button type="button" onClick={openGame} className="px-3 py-1.5 rounded-lg cursor-pointer hover:bg-white/10"><span style={{ color:"#F3425F" }}>🎮</span> Play</button>
          </div>
        </Reveal>

        {/* PINNED ABOUT POST */}
        <Reveal className="rounded-xl border p-5 mb-4" style={{ background:"var(--surface)", borderColor:"var(--border)" }}>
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
          lite
            ? <Post key={i} title={`${e.role} at ${e.org}`} body={e.description} time={e.dates} playSound={playSound} />
            : <TiltCard key={i}>
                <Post title={`${e.role} at ${e.org}`} body={e.description} time={e.dates} playSound={playSound} />
              </TiltCard>
        ))}
          </>
        )}

        {/* CONTACT */}
        <div id="contact" className="rounded-xl border p-6 mb-10 text-center" style={{ background:"var(--surface)", borderColor:"var(--border)" }}>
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

      <MetaFooter phoneBar />
    </div>
  );
}
