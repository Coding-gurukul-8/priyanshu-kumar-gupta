"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { useApp } from "@/lib/AppContext";
import { useLite } from "@/lib/useLite";
import { Avatar } from "@/components/shared/Avatar";
import { DetailLink } from "@/components/shared/DetailModal";
import { Reveal } from "@/components/shared/Reveal";
import { SocialIcon } from "@/components/shared/SocialIcon";
import { ThemeGallery } from "@/components/shared/ThemeGallery";
import { APPS } from "@/components/shared/AdobeBits";
import { AdobeFooter, AdobeHeroArt, AdobeNav, AdobeSlider, AppCards, FilesBrowser } from "@/components/shared/AdobeUI";
import { MailForm, ok, useSocials, useTechGroups } from "./common";

const muted = { color: "var(--text-muted)" } as const;
const wrap = "pt-10 pb-16 px-6 max-w-6xl mx-auto";
const inputClass = "w-full rounded-lg px-4 py-3 text-sm outline-none border bg-[#2c2c2c] border-[#4a4a4a] focus:border-[#4b9dff]";
const chip = "text-[11px] font-semibold px-2 py-1 rounded";

function PageTitle({ eyebrow, title, note }: { eyebrow: string; title: string; note?: string }) {
  return (
    <div className="mb-8">
      <p className="text-[11px] font-bold uppercase tracking-[0.18em] mb-2" style={muted}>{eyebrow}</p>
      <h1 className="font-display font-extrabold tracking-tight text-4xl sm:text-5xl">{title}</h1>
      <span className="block mt-3 h-[3px] w-14 rounded" style={{ background: "linear-gradient(90deg,#fa0f00,#ff9a00)" }} />
      {note && <p className="mt-4" style={muted}>{note}</p>}
    </div>
  );
}

/* ── About = the document's info panel + version history ── */
function About() {
  const { data: { profile, education } } = usePortfolioData();
  const rows = [["Based in", profile.location], ["Status", profile.status], ["Focus", profile.focus], ["Open to", profile.openTo], ["Languages", profile.languages]] as [string, string | undefined][];
  return (
    <div className={wrap}>
      <div className="grid md:grid-cols-[0.85fr_1.15fr] gap-12 items-start mb-16">
        <Reveal><AdobeHeroArt><Avatar shape="square" className="w-full h-full" /></AdobeHeroArt></Reveal>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] mb-3" style={{ color: "#4b9dff" }}>Document info</p>
          <h1 className="font-display font-extrabold tracking-tight mb-2" style={{ fontSize: "clamp(2.2rem,6vw,3.6rem)", lineHeight: 1.03 }}>{profile.fullName}</h1>
          <p className="ad-fire font-bold text-lg mb-4 w-fit">{profile.role}</p>
          <p className="mb-3" style={muted}>{profile.bio}</p>
          <p style={muted}>{profile.bioSecondary}</p>

          <div className="ad-panel mt-6 overflow-hidden">
            <p className="ad-panel-h">Properties</p>
            <dl className="p-4 text-sm grid sm:grid-cols-2 gap-x-8 gap-y-3">
              {rows.map(([k, v]) => v && (
                <div key={k}><dt className="text-xs" style={muted}>{k}</dt><dd className="font-semibold">{v}</dd></div>
              ))}
            </dl>
            {profile.interests.length > 0 && (
              <>
                <p className="ad-panel-h" style={{ borderRadius: 0, borderTop: "1px solid var(--border)" }}>Swatches · interests</p>
                <div className="p-4 flex flex-wrap gap-2">
                  {profile.interests.map((t, i) => (
                    <motion.span key={t} initial={{ opacity: 0, scale: 0.5 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.05, type: "spring", stiffness: 420, damping: 18 }}
                      className="inline-flex items-center gap-1.5 text-xs pl-1.5 pr-2.5 py-1 rounded" style={{ background: "var(--surface-2)", border: "1px solid #3d3d3d" }}>
                      <span className="w-3 h-3 rounded-sm" style={{ background: APPS[i % APPS.length].color }} />{t}
                    </motion.span>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {education.length > 0 && (
        <>
          <h2 className="font-display font-extrabold tracking-tight text-3xl mb-1">Education</h2>
          <p className="text-sm mb-8" style={muted}>Version history</p>
          <ol className="relative ml-3 pl-8 max-w-3xl">
            <motion.span aria-hidden className="absolute left-0 top-1 bottom-1 w-[2px] origin-top" style={{ background: "linear-gradient(#fa0f00,#7a5cff,#31a8ff)" }}
              initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ duration: 1.2, ease: "easeOut" }} />
            {education.map((e, i) => {
              const a = APPS[i % APPS.length];
              return (
                <li key={i} className="relative pb-5">
                  <span aria-hidden className="absolute -left-[39px] top-5 w-4 h-4 rounded-full border-2" style={{ background: "#1a1a1a", borderColor: a.color }} />
                  <Reveal delay={i * 0.06}>
                    <div className="ad-card p-4" style={{ "--c": a.color } as React.CSSProperties}>
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className={chip} style={{ background: i === 0 ? "#1473e6" : "var(--surface-2)", color: i === 0 ? "#fff" : "var(--text-muted)" }}>{i === 0 ? "Current version" : `Version ${education.length - i}`}</span>
                        <span className="text-xs" style={muted}>{e.dates}</span>
                      </div>
                      <DetailLink edu={i} className="font-bold hover:underline">{e.degree}</DetailLink>
                      <p className="text-sm" style={muted}>{e.school}{e.grade ? ` · ${e.grade}` : ""}</p>
                    </div>
                  </Reveal>
                </li>
              );
            })}
          </ol>
        </>
      )}
    </div>
  );
}

/* ── Tools = installed apps + proficiency sliders ── */
function Tools() {
  const { data: { skills } } = usePortfolioData();
  const groups = useTechGroups();
  return (
    <div className={wrap}>
      <PageTitle eyebrow="Creative Cloud" title="Tools" note={`${skills.length} app${skills.length === 1 ? "" : "s"} installed`} />
      <div className="mb-16"><AppCards action={false} /></div>
      {groups.length > 0 && (
        <>
          <h2 className="font-display font-extrabold tracking-tight text-3xl mb-1">Proficiency</h2>
          <p className="text-sm mb-6" style={muted}>Drag-free sliders, out of 100</p>
          <div className="grid md:grid-cols-2 gap-5">
            {groups.map(([cat, items]) => {
              const leveled = items.filter((t) => typeof t.level === "number");
              const plain = items.filter((t) => typeof t.level !== "number");
              return (
                <Reveal key={cat} className="h-full">
                  <div className="ad-panel overflow-hidden h-full">
                    <p className="ad-panel-h">{cat}</p>
                    <div className="p-4">
                      {leveled.map((t) => <AdobeSlider key={t.name} name={t.name} value={t.level as number} />)}
                      {plain.length > 0 && <div className="flex flex-wrap gap-1.5">{plain.map((t) => <span key={t.name} className={chip} style={{ background: "var(--surface-2)" }}>{t.name}</span>)}</div>}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

/* ── Files = the Creative Cloud Files browser ── */
function Files() {
  const { data: { projects } } = usePortfolioData();
  return (
    <div className={wrap}>
      <PageTitle eyebrow="Creative Cloud" title="Files" note={`${projects.length} project${projects.length === 1 ? "" : "s"} · sorted by most recent`} />
      <FilesBrowser projects={projects} filters links />
    </div>
  );
}

/* ── Contact = a Share dialog ── */
function CopyLink() {
  const [done, setDone] = useState(false);
  const copy = async () => {
    const url = window.location.href;
    try { await navigator.clipboard.writeText(url); setDone(true); setTimeout(() => setDone(false), 1800); } catch { window.prompt("Copy this link", url); }
  };
  return <button type="button" onClick={copy} className="ad-btn sm shrink-0">{done ? "✓ Link copied" : "Copy link"}</button>;
}

function Contact() {
  const { data: { profile } } = usePortfolioData();
  const socials = useSocials();
  const row = "flex items-center gap-3 px-4 py-3 border-t text-sm hover:bg-white/5 transition-colors";
  return (
    <div className={wrap}>
      <PageTitle eyebrow="Share" title="Share & contact" note={profile.availability} />
      <div className="grid md:grid-cols-[1.1fr_0.9fr] gap-6 items-start">
        <Reveal>
          <div className="ad-panel overflow-hidden">
            <p className="ad-panel-h">Invite people · send a message</p>
            <div className="p-5">
              <MailForm inputClass={inputClass} btnClass="ad-btn" label="Send message" />
              <p className="text-[11px] mt-3" style={muted}>Opens your email app with the message ready to send.</p>
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <div className="ad-panel overflow-hidden">
            <p className="ad-panel-h">Link &amp; accounts</p>
            <div className="p-4 flex items-center gap-3">
              <span className="w-9 h-9 rounded-full grid place-items-center shrink-0" style={{ background: "var(--surface-2)" }}>🔗</span>
              <div className="min-w-0 flex-1"><p className="font-semibold text-sm">Anyone with the link can view</p><p className="text-xs truncate" style={muted}>{profile.fullName}’s portfolio</p></div>
              <CopyLink />
            </div>
            {ok(profile.email) && <a href={`mailto:${profile.email}`} className={row} style={{ borderColor: "var(--border)" }}><span className="w-5 text-center">✉</span><span className="truncate">{profile.email}</span></a>}
            {ok(profile.phone) && <a href={`tel:${profile.phone}`} className={row} style={{ borderColor: "var(--border)" }}><span className="w-5 text-center">☎</span><span>{profile.phone}</span></a>}
            {ok(profile.resumeUrl) && <a href={profile.resumeUrl!} target="_blank" rel="noreferrer" download className={row} style={{ borderColor: "var(--border)" }}><span className="w-5 text-center">⬇</span><span>Download résumé</span></a>}
            {socials.map(([l, h]) => (
              <a key={l} href={h} target="_blank" rel="noreferrer" className={row} style={{ borderColor: "var(--border)" }}><SocialIcon name={l} size={16} /><span className="flex-1">{l}</span><span style={muted}>↗</span></a>
            ))}
          </div>
        </Reveal>
      </div>
    </div>
  );
}

export function AdobePages() {
  const { page } = useApp();
  const lite = useLite();
  return (
    <div className={`min-h-screen ${lite ? "ad-lite" : ""}`} style={{ background: "var(--bg)" }}>
      <AdobeNav mobileRow />
      <motion.div key={page} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        {page === "about" && <><About /><ThemeGallery place="about" /></>}
        {page === "skills" && <Tools />}
        {page === "projects" && <Files />}
        {page === "contact" && <Contact />}
      </motion.div>
      <AdobeFooter />
    </div>
  );
}
