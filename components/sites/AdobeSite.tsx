"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { useLite } from "@/lib/useLite";
import { Avatar } from "@/components/shared/Avatar";
import { ExtraSections } from "@/components/shared/ExtraSections";
import { ThemeGallery } from "@/components/shared/ThemeGallery";
import { AdobeMark } from "@/components/shared/AdobeBits";
import { AdobeFooter, AdobeHead, AdobeHeroArt, AdobeNav, AppCards, AppMarquee, FilesBrowser, FireflyPrompt } from "@/components/shared/AdobeUI";
import { ok } from "@/components/pages/common";

const EASE = [0.16, 1, 0.3, 1] as const;

/* Home = Creative Cloud: a Firefly-gradient hero with a typed prompt, the app launcher, recent files. */
export function AdobeSite() {
  const { openPage } = useApp();
  const { data: { profile, projects } } = usePortfolioData();
  const lite = useLite();

  const phrases = useMemo(() => {
    const roles = profile.role.split(/[·|,]/).map((r) => r.trim()).filter(Boolean);
    return roles.length ? roles : [profile.role];
  }, [profile.role]);
  const words = profile.fullName.split(" ").filter(Boolean);

  return (
    <div className={`min-h-screen ${lite ? "ad-lite" : ""}`} style={{ background: "var(--bg)" }}>
      <AdobeNav />

      <header className="relative px-6 pt-14 pb-20 sm:pt-20 overflow-hidden">
        <div className="ad-aurora" aria-hidden><i className="ad-blob b1" /><i className="ad-blob b2" /><i className="ad-blob b3" /><i className="ad-blob b4" /></div>
        <div className="ad-grid" aria-hidden />
        <div className="relative max-w-6xl mx-auto grid md:grid-cols-[1.15fr_0.85fr] gap-12 items-center">
          <div>
            <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }}
              className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.16em] uppercase mb-5 pl-1.5 pr-3 py-1.5 rounded-full" style={{ background: "rgba(255,255,255,.07)", border: "1px solid rgba(255,255,255,.14)" }}>
              <AdobeMark size={18} />Creative Cloud{profile.status ? ` · ${profile.status}` : ""}
            </motion.p>
            <h1 className="font-display font-extrabold mb-4" style={{ fontSize: "clamp(2.8rem,7.4vw,5.2rem)", lineHeight: 1.02, letterSpacing: "-0.03em" }}>
              {words.map((w, i) => (
                <span key={i} className="inline-block overflow-hidden align-bottom pb-[0.1em] mr-[0.24em]">
                  <motion.span className="inline-block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 0.8, delay: 0.1 + i * 0.09, ease: EASE }}>{w}</motion.span>
                </span>
              ))}
            </h1>
            <p className="ad-fire font-extrabold mb-6 w-fit" style={{ fontSize: "clamp(1.05rem,2.2vw,1.4rem)" }}>{profile.role}</p>
            <div className="mb-6"><FireflyPrompt phrases={phrases} onGenerate={() => openPage("projects")} /></div>
            <p className="max-w-lg mb-8" style={{ color: "var(--text-muted)" }}>{profile.bio}</p>
            <div className="flex gap-3 flex-wrap">
              <button type="button" onClick={() => openPage("projects")} className="ad-btn">Open recent files</button>
              <button type="button" onClick={() => openPage("contact")} className="ad-btn ghost">Get in touch</button>
              {ok(profile.resumeUrl) && <a href={profile.resumeUrl!} target="_blank" rel="noreferrer" download className="ad-btn ghost">⬇ Résumé</a>}
            </div>
          </div>
          <motion.div initial={{ opacity: 0, scale: 0.94, y: 14 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.25, ease: EASE }}>
            <AdobeHeroArt><Avatar shape="square" className="w-full h-full" /></AdobeHeroArt>
          </motion.div>
        </div>
      </header>

      <AppMarquee />

      <section id="skills" className="px-6 py-16" style={{ background: "var(--surface)" }}>
        <div className="max-w-6xl mx-auto">
          <AdobeHead eyebrow="Creative Cloud" title="Your apps" right={<button type="button" onClick={() => openPage("skills")} className="ad-btn ghost sm shrink-0">All tools →</button>} />
          <AppCards />
        </div>
      </section>

      <section id="projects" className="px-6 py-16">
        <div className="max-w-6xl mx-auto">
          <AdobeHead eyebrow="Files" title="Recent files" right={<button type="button" onClick={() => openPage("projects")} className="ad-btn ghost sm shrink-0">View all →</button>} />
          <FilesBrowser projects={projects} limit={6} />
        </div>
      </section>

      <ExtraSections />
      <ThemeGallery place="home" />
      <AdobeFooter phoneBar />
    </div>
  );
}
