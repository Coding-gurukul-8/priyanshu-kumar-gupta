"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { ExtraSections } from "@/components/shared/ExtraSections";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { Avatar } from "@/components/shared/Avatar";
import { TextScramble } from "@/components/shared/TextScramble";
import { useMyList } from "@/lib/useMyList";
import { useLite } from "@/lib/useLite";
import { NF_PROFILES, NfProfileId, useNfProfile } from "@/lib/useNetflix";
import { tileKey, tilePictureStyle, useTileImages } from "@/lib/useTileImages";
import { ok, projectLink } from "@/components/pages/common";
import { ThemeGallery } from "@/components/shared/ThemeGallery";
import {
  GRADS, HdBox, Ico, NF_GREEN, NF_RED, NetflixHeader, NfCard, NfContactTiles, NfContinueCard, NfFooter, NfRow, NfTop10,
  ProfileGate, Rated, RoundBtn, TopTenBadge,
} from "@/components/shared/NetflixBits";

/** First the "Who's watching?" screen, then the site. The choice lasts for the tab session. */
export function NetflixSite() {
  const { id } = useNfProfile();
  return id ? <NetflixHome pid={id} /> : <ProfileGate />;
}

function NetflixHome({ pid }: { pid: NfProfileId }) {
  const { openPage, muted, toggleMute } = useApp();
  const { tileImg } = useTileImages();
  const { data: { profile, skills, projects, experience, settings } } = usePortfolioData();
  const { ids: listIds } = useMyList();
  const lite = useLite();
  const calm = !!useReducedMotion();
  const me = NF_PROFILES.find((p) => p.id === pid) ?? NF_PROFILES[0];
  const saved = projects.filter((p) => listIds.includes(p.id));
  const showExperience = settings.sections.experience && experience.length > 0;
  const cast = Array.from(new Set(skills.flatMap((s) => s.tags))).slice(0, 8);
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  /* the big Play button goes where this profile came for */
  type Cta = { label: string; href?: string; run?: () => void };
  const cta: Cta =
    pid === "recruiter" ? (ok(profile.resumeUrl) ? { label: "Play Résumé", href: profile.resumeUrl! } : showExperience ? { label: "Play Experience", run: () => scrollTo("experience") } : { label: "Play Skills", run: () => openPage("skills") })
    : pid === "engineer" ? (projects[0] ? { label: "Watch the build", href: projectLink(projects[0]) } : { label: "Play Projects", run: () => openPage("projects") })
    : pid === "client" ? { label: "Hire me", run: () => openPage("contact") }
    : { label: "Play Photos", run: () => openPage("photos") };
  const playCls = "flex items-center gap-2.5 bg-white text-black font-bold text-[15px] sm:text-lg px-5 sm:px-8 py-2 sm:py-2.5 rounded-[4px] cursor-pointer hover:bg-white/75 transition-colors";
  const playIn = <><Ico n="play" size={24} />{cta.label}</>;

  return (
    <div className="min-h-screen text-white" style={{ background: "#141414" }}>
      <NetflixHeader />

      {/* BILLBOARD */}
      <header className="relative h-[86vh] min-h-[560px] flex items-end overflow-hidden" data-lite={lite ? "1" : "0"}>
        <div className="absolute inset-0">
          <div className="nf-kb absolute inset-0"><Avatar shape="square" className="w-full h-full opacity-50" /></div>
          <div className="absolute inset-0" style={{ background: "linear-gradient(to top,#141414 4%,rgba(20,20,20,.0) 55%),linear-gradient(to right,rgba(0,0,0,.78) 8%,transparent 62%),linear-gradient(to bottom,rgba(0,0,0,.55),transparent 22%)" }} />
        </div>
        <div className="relative px-4 sm:px-14 pb-28 sm:pb-36 max-w-3xl">
          <motion.p initial={calm ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="flex items-center gap-2 text-[11px] sm:text-xs font-bold tracking-[0.32em] text-white/70 mb-3">
            <span className="font-display text-2xl leading-none tracking-normal" style={{ color: NF_RED }}>P</span>PORTFOLIO SERIES
          </motion.p>
          <motion.h1 initial={calm ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}
            className="font-display leading-[0.92] mb-4 tracking-wide" style={{ fontSize: "clamp(2.9rem,8vw,5.6rem)", textShadow: "0 4px 24px rgba(0,0,0,.6)" }}>
            <TextScramble text={profile.fullName.toUpperCase()} trigger delay={0.1} />
          </motion.h1>
          <motion.div initial={calm ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24 }} className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-3">
            <TopTenBadge size={1.1} /><span className="text-lg sm:text-2xl font-bold">#1 in Portfolios Today</span>
          </motion.div>
          <motion.div initial={calm ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold mb-3">
            <span style={{ color: NF_GREEN }}>98% Match</span><span className="text-white/70">{new Date().getFullYear()}</span><Rated /><HdBox />
            {profile.role && <span className="text-white/70">{profile.role}</span>}
          </motion.div>
          <motion.p initial={calm ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.36 }} className="text-white/90 mb-5 sm:mb-6 max-w-xl text-sm sm:text-lg leading-snug line-clamp-4 sm:line-clamp-3" style={{ textShadow: "0 1px 8px rgba(0,0,0,.6)" }}>
            {profile.bio}
          </motion.p>
          <motion.div initial={calm ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.44 }} className="flex flex-wrap gap-3">
            {cta.href
              ? <a href={cta.href} target="_blank" rel="noreferrer" className={playCls}>{playIn}</a>
              : <button type="button" onClick={cta.run} className={playCls}>{playIn}</button>}
            <button type="button" onClick={() => openPage("about")} className="flex items-center gap-2.5 font-bold text-[15px] sm:text-lg px-5 sm:px-8 py-2 sm:py-2.5 rounded-[4px] cursor-pointer text-white hover:bg-[rgba(109,109,110,.55)] transition-colors" style={{ background: "rgba(109,109,110,.7)" }}>
              <Ico n="info" size={24} />More Info
            </button>
          </motion.div>
        </div>
        <div className="absolute right-0 bottom-[30%] z-10 hidden sm:flex items-center gap-4">
          <RoundBtn label={muted ? "Unmute sound effects" : "Mute sound effects"} onClick={toggleMute} size={40}><Ico n={muted ? "mute" : "volume"} size={20} /></RoundBtn>
          <span className="flex items-center h-9 pl-3 pr-4 sm:pr-14 text-base sm:text-lg border-l-[3px] border-white/70" style={{ background: "rgba(51,51,51,.6)" }}>A+</span>
        </div>
      </header>

      {/* ROWS pull up over the bottom of the billboard, like the real thing */}
      <div className="relative z-10 -mt-20 sm:-mt-28">
        {showExperience && (
          <NfRow id="experience" title={<>Continue Watching for {me.name}</>} onExplore={() => openPage("about")} exploreLabel="Explore About">
            {experience.map((e, i) => <NfContinueCard key={i} role={e.role} org={e.org} dates={e.dates} text={e.description} pic={tileImg(tileKey.exp(e.role, e.org))} index={i} />)}
          </NfRow>
        )}

        {projects.length > 0 && <NfTop10 items={projects} title="Top 10 Projects in India Today" />}

        <NfRow id="projects" title="New Releases" onExplore={() => openPage("projects")}>
          {projects.map((p, i) => <NfCard key={p.id} p={p} index={i} tag={i === 0 ? "Recently added" : undefined} />)}
        </NfRow>

        {saved.length > 0 && (
          <NfRow id="my-list" title="My List" onExplore={() => openPage("contact")} exploreLabel="Explore My List">
            {saved.map((p, i) => <NfCard key={p.id} p={p} index={i} />)}
          </NfRow>
        )}

        <NfRow id="skills" title={`Top Picks for ${me.plural}`} onExplore={() => openPage("skills")} exploreLabel="Explore Categories">
          {skills.map((s, i) => {
            const pic = s.image || tileImg(tileKey.skill(s.id));
            return (
              <article key={s.id} className="nf-genre flex-none w-[min(76vw,310px)] relative overflow-hidden rounded-[6px] border border-white/10 p-5" style={{ background: "#181818", ...(pic ? tilePictureStyle(pic) : {}) }}>
                <span aria-hidden className="absolute inset-x-0 top-0 h-1" style={{ background: GRADS[i % GRADS.length] }} />
                <h3 className="nf-sans text-[20px] sm:text-[22px] mb-1.5 mt-1">{s.title}</h3>
                <p className="text-sm text-white/65 mb-3 line-clamp-3">{s.description}</p>
                <div className="flex flex-wrap gap-1.5">{s.tags.map((t) => <span key={t} className="text-[11px] font-semibold px-2 py-0.5 rounded-[2px] bg-white/12" style={{ background: "rgba(255,255,255,.12)" }}>{t}</span>)}</div>
              </article>
            );
          })}
        </NfRow>
      </div>

      {/* ABOUT THIS TITLE */}
      <section id="about" className="px-4 sm:px-14 py-10 sm:py-14">
        <div className="max-w-5xl rounded-[6px] p-5 sm:p-8 grid md:grid-cols-[1.5fr_1fr] gap-6 sm:gap-10" style={{ background: "#181818" }}>
          <div>
            <h2 className="nf-sans text-2xl sm:text-3xl mb-3">About <b className="font-normal">{profile.fullName}</b></h2>
            <div className="flex items-center gap-3 text-sm font-semibold mb-4"><span style={{ color: NF_GREEN }}>98% Match</span><Rated /><HdBox /><span className="text-white/60">{profile.status}</span></div>
            <p className="text-white/80 mb-3 leading-relaxed">{profile.bio}</p>
            {profile.bioSecondary && <p className="text-white/65 leading-relaxed">{profile.bioSecondary}</p>}
            <button type="button" onClick={() => openPage("about")} className="mt-5 text-sm font-bold cursor-pointer hover:underline" style={{ color: "#54b9c5" }}>Open the full title page ›</button>
          </div>
          <dl className="text-[13.5px] space-y-3 leading-snug">
            {([["Cast", cast.join(", ")], ["Genres", profile.focus], ["Based in", profile.location], ["Languages", profile.languages], ["Open to", profile.openTo], ["This portfolio is", profile.interests.join(", ")]] as [string, string][]).map(([k, v]) => v && (
              <div key={k}><dt className="text-white/40 inline">{k}: </dt><dd className="inline text-white/85">{v}</dd></div>
            ))}
          </dl>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="px-4 sm:px-14 pt-4 pb-12">
        <h2 className="nf-sans text-2xl sm:text-3xl mb-1">Who&apos;s watching?</h2>
        <p className="text-white/55 mb-6 text-sm">Pick a profile to get in touch{ok(profile.availability) ? ` · ${profile.availability}` : ""}.</p>
        <NfContactTiles />
      </section>

      <ThemeGallery place="home" />
      <ExtraSections />
      <NfFooter />
    </div>
  );
}
