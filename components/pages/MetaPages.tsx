"use client";

import { motion } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { Avatar, ProjectThumb } from "@/components/shared/Avatar";
import { CountUp } from "@/components/shared/CountUp";
import { MailForm, ok, projectLink, stripName, useSocials, useTechGroups } from "./common";
import { DetailLink } from "@/components/shared/DetailModal";
import { SocialLabel } from "@/components/shared/SocialIcon";
import { tileKey, tileCoverStyle, useTileImages } from "@/lib/useTileImages";
import { ThemeGallery } from "@/components/shared/ThemeGallery";
import { MetaFooter, MetaTopBar, PostFooter, PostHeader } from "@/components/shared/MetaBits";

const TABS = [{ label: "About", page: "about" }, { label: "Highlights", page: "skills" }, { label: "Posts", page: "projects" }, { label: "Messenger", page: "contact" }] as const;
const card = { background: "var(--surface)", borderColor: "var(--border)" } as const;

function About() {
  const { data: { profile, education, stats, settings } } = usePortfolioData();
  return (
    <div className="grid md:grid-cols-[360px_1fr] gap-5">
      <div className="space-y-5">
        <div className="rounded-2xl border p-5" style={card}><h2 className="font-bold text-xl mb-3">Intro</h2><p className="text-center text-sm mb-4 text-[var(--text)]">{profile.tagline}</p>
          <ul className="space-y-2.5 text-sm">{[["💼", profile.role], ["🎓", profile.status], ["📍", `Lives in ${profile.location}`], ["🗣", profile.languages], ["🔎", profile.openTo]].map(([i, t]) => <li key={t} className="flex gap-3"><span>{i}</span><span>{t}</span></li>)}</ul></div>
        {settings.sections.stats && <div className="rounded-2xl border p-5 grid grid-cols-2 gap-3" style={card}>{stats.map((s, i) => <div key={i} className="text-center"><p className="text-2xl font-extrabold" style={{ color: "var(--accent)" }}><CountUp value={s.value} /></p><p className="text-[11px] text-[var(--text-muted)] uppercase font-bold">{s.label}</p></div>)}</div>}
      </div>
      <div className="space-y-5">
        <div className="rounded-2xl border p-6" style={card}><h2 className="font-bold text-xl mb-3">About</h2>{profile.bio.split("\n").map((l, i) => <p key={i} className="mb-2 text-[var(--text)]">{l}</p>)}{profile.bioSecondary && <p className="mt-3 text-sm text-[var(--text-muted)]">{profile.bioSecondary}</p>}</div>
        <div className="rounded-2xl border p-6" style={card}><h2 className="font-bold text-xl mb-4">Life events · Education</h2>
          <div className="relative pl-6">
            <motion.span aria-hidden className="absolute left-0 top-1 bottom-1 w-[2px] origin-top" style={{ background: "var(--accent)" }}
              initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.35 * Math.max(1, education.length), ease: "easeOut" }} />
            {education.map((e, i) => (
              <motion.div key={i} className="mb-5 relative" initial={{ opacity: 0, y: 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.55, delay: i * 0.22, ease: [0.22, 1, 0.36, 1] }}>
                <motion.span className="absolute -left-[29px] top-1 w-3 h-3 rounded-full" style={{ background: "var(--accent)", boxShadow: "0 0 0 4px color-mix(in srgb, var(--accent) 25%, transparent)" }}
                  initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ type: "spring", stiffness: 420, damping: 14, delay: i * 0.22 + 0.15 }} />
                <p className="text-xs text-[var(--text-muted)]">{e.dates}</p><p className="font-bold"><DetailLink edu={i} className="hover:underline">{e.degree}</DetailLink></p><p className="text-sm text-[var(--text-muted)]">{e.school}{e.grade ? ` · ${e.grade}` : ""}</p>
              </motion.div>
            ))}
          </div></div>
      </div>
    </div>
  );
}

function Highlights() {
  const { data: { skills } } = usePortfolioData();
  const { tileImg } = useTileImages();
  const groups = useTechGroups();
  return (
    <div>
      <h1 className="font-bold text-2xl mb-4">Highlights</h1>
      <div className="flex gap-4 overflow-x-auto pb-3 mb-8">{skills.map((s, i) => { const pic = tileImg(tileKey.skill(s.id)); return <div key={s.id} className="flex-none w-24 text-center"><div className="w-20 h-20 mx-auto rounded-full p-[3px] mb-2" style={{ background: "conic-gradient(#f09433,#e6683c,#dc2743,#cc2366,#bc1888,#f09433)" }}><div className="w-full h-full rounded-full grid place-items-center text-xl font-bold" style={{ background: "var(--bg)", ...(pic ? tileCoverStyle(pic) : {}) }}>{pic ? null : ["🧠", "🤖", "⚙️"][i % 3]}</div></div><span className="text-xs">{s.title}</span></div>; })}</div>
      <div className="grid md:grid-cols-3 gap-4 mb-8">{skills.map((s) => <div key={s.id} className="rounded-2xl border p-5" style={card}><h2 className="font-bold mb-1">{s.title}</h2><p className="text-sm text-[var(--text-muted)] mb-3">{s.description}</p><div className="flex flex-wrap gap-1.5">{s.tags.map((t) => <span key={t} className="text-xs px-2.5 py-1 rounded-full" style={{ background: "color-mix(in srgb, var(--accent) 25%, transparent)" }}>{t}</span>)}</div></div>)}</div>
      <h2 className="font-bold text-xl mb-3">Endorsements</h2>
      <div className="flex flex-wrap gap-3">{groups.flatMap(([, items]) => items).map((t) => <div key={t.name} className="rounded-full border px-4 py-2 text-sm flex items-center gap-2" style={card}>👍 {t.name} <b style={{ color: "var(--accent)" }}>{t.level}</b></div>)}</div>
    </div>
  );
}

function Feed() {
  const { data: { projects } } = usePortfolioData();
  const { data: { profile } } = usePortfolioData();
  const { playSound } = useApp();
  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {projects.map((p) => (
        <article key={p.id} className="rounded-xl border overflow-hidden" style={card}>
          <PostHeader name={profile.fullName} sub={`${p.year} · ${p.status} · 🌐`} />
          <div className="px-4 pb-3"><h2 className="font-bold text-lg mb-1"><DetailLink project={p.id} className="hover:underline">{stripName(p.title)}</DetailLink></h2><p className="text-sm text-[var(--text)] mb-2">{p.description}</p><p className="text-sm" style={{ color: "var(--accent)" }}>{p.tags.map((t) => `#${t.replace(/[\s.]/g, "")}`).join(" ")}</p></div>
          <ProjectThumb title={stripName(p.title)} image={p.image} className="h-56" />
          <details className="px-4 py-3 text-sm text-[var(--text-muted)] border-t" style={{ borderColor: "var(--border)" }}><summary className="cursor-pointer font-semibold">See what went into it</summary><ul className="list-disc pl-5 mt-2 space-y-1">{(p.highlights ?? []).map((h, i) => <li key={i}>{h}</li>)}</ul></details>
          <PostFooter seed={p.title} onSound={() => playSound("like")} />
          <div className="grid grid-cols-2 text-sm font-semibold">
            <a href={projectLink(p)} target="_blank" rel="noreferrer" className="py-3 text-center hover:bg-white/10" style={{ color: "var(--accent)" }}>↗ {ok(p.demo) ? "Open live" : "Open repo"}</a>
            <a href={ok(p.github) ? p.github : projectLink(p)} target="_blank" rel="noreferrer" className="py-3 text-center hover:bg-white/10" style={{ color: "var(--text-muted)" }}><SocialLabel name="GitHub" label="Share code" /></a></div>
        </article>))}
    </div>
  );
}

function Messenger() {
  const { data: { profile } } = usePortfolioData();
  const socials = useSocials();
  return (
    <div className="grid md:grid-cols-[1fr_320px] gap-5 max-w-4xl mx-auto">
      <div className="rounded-xl border overflow-hidden" style={card}>
        <div className="flex items-center gap-3 p-4 border-b" style={{ borderColor: "var(--border)" }}><span className="relative"><Avatar shape="circle" className="w-10 h-10" /><span className="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2" style={{ background: "#31A24C", borderColor: "var(--surface)" }} /></span><div><p className="font-bold text-sm">{profile.fullName}</p><p className="text-xs text-[#45BD62]">● {profile.availability}</p></div></div>
        <div className="p-4 space-y-1 text-[15px]">
          <p className="text-center text-xs pb-2" style={{ color: "var(--text-muted)" }}>Today</p>
          <div className="flex items-end gap-2"><Avatar shape="circle" className="w-7 h-7 shrink-0" /><p className="max-w-[80%] rounded-2xl rounded-bl-md px-3.5 py-2" style={{ background: "var(--surface-2)" }}>Hey! 👋 {profile.tagline}</p></div>
          <div className="flex items-end gap-2"><span className="w-7 shrink-0" /><p className="max-w-[80%] rounded-2xl rounded-tl-md px-3.5 py-2" style={{ background: "var(--surface-2)" }}>I&apos;m open to {profile.openTo.toLowerCase()}. Drop a message below.</p></div>
          <div className="flex items-end gap-2" aria-label="typing"><span className="w-7 shrink-0" /><span className="inline-flex gap-1 rounded-2xl px-3.5 py-3" style={{ background: "var(--surface-2)" }}><i className="mt-dot w-1.5 h-1.5 rounded-full bg-white/60" /><i className="mt-dot w-1.5 h-1.5 rounded-full bg-white/60" /><i className="mt-dot w-1.5 h-1.5 rounded-full bg-white/60" /></span></div>
        </div>
        <div className="p-4 border-t" style={{ borderColor: "var(--border)" }}><MailForm inputClass="w-full rounded-full px-4 py-2.5 text-sm bg-transparent border outline-none" btnClass="px-6 py-2.5 rounded-full font-bold cursor-pointer" btnStyle={{ background: "var(--accent)", color: "var(--accent-contrast)" }} label="Send ➤" /></div>
      </div>
      <div className="rounded-2xl border p-5 self-start" style={card}><h2 className="font-bold mb-3">Contact info</h2><p className="text-sm mb-1">✉ {profile.email}</p>{ok(profile.phone) && <p className="text-sm mb-1">📞 {profile.phone}</p>}<p className="text-sm mb-3">📍 {profile.location}</p>
        <div className="flex flex-wrap gap-2">{socials.map(([l, h]) => <a key={l} href={h} target="_blank" rel="noreferrer" className="text-xs px-3 py-1.5 rounded-full border" style={{ borderColor: "var(--border)" }}><SocialLabel name={l} size={13} /></a>)}</div></div>
    </div>
  );
}

export function MetaPages() {
  const { page, openPage } = useApp();
  const { data: { profile } } = usePortfolioData();
  return (
    <div className="min-h-screen" style={{ background: "var(--bg)", color: "var(--text)" }}>
      <MetaTopBar current={page} />
      <div className="border-b" style={{ borderColor: "var(--border)" }}>
        <div className="h-44 sm:h-60" style={{ background: "linear-gradient(120deg,#1877f2,#7b3fe4 55%,#ff4fa3)" }} />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-14 flex flex-wrap items-end gap-4 pb-4"><Avatar shape="circle" className="w-28 h-28 border-4 border-[var(--bg)]" /><div className="pb-2"><h1 className="text-2xl font-extrabold">{profile.fullName}</h1><p className="text-sm text-[var(--text-muted)]">{profile.role}</p></div></div>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex gap-1 overflow-x-auto">{TABS.map((t) => <button key={t.label} type="button" onClick={() => openPage(t.page)} className="px-4 py-3 text-sm font-semibold cursor-pointer whitespace-nowrap" style={{ color: page === t.page ? "var(--accent)" : "var(--text-muted)", borderBottom: page === t.page ? "3px solid var(--accent)" : "3px solid transparent" }}>{t.label}</button>)}</div>
      </div>
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6"><motion.div key={page} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        {page === "about" && <><About /><ThemeGallery place="about" /></>}{page === "skills" && <Highlights />}{page === "projects" && <Feed />}{page === "contact" && <Messenger />}
      </motion.div></main>
      <MetaFooter />
    </div>
  );
}
