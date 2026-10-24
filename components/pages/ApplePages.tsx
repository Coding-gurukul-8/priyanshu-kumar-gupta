"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { SitePage } from "@/lib/types";
import { Avatar, ProjectThumb } from "@/components/shared/Avatar";
import { CountUp } from "@/components/shared/CountUp";
import { MailForm, ok, projectLink, stripName, useSocials, useTechGroups } from "./common";
import { DetailLink } from "@/components/shared/DetailModal";
import { SocialIcon, SocialLabel } from "@/components/shared/SocialIcon";
import { ThemeGallery } from "@/components/shared/ThemeGallery";
import { AppleBackdrop, AppleLightFall, glassLight, LitHeading, LitLayer, LitWords, ParallaxFrame, Rise, RiseMotion, WordReveal } from "@/components/shared/AppleMotion";

const BLUE = "#2997ff";
const TABS: { label: string; page: SitePage }[] = [{ label: "Overview", page: "about" }, { label: "Tech Specs", page: "skills" }, { label: "Store", page: "projects" }, { label: "Support", page: "contact" }];
const big = { fontSize: "clamp(2.4rem,7vw,5rem)", letterSpacing: "-0.03em", lineHeight: 1.05, fontWeight: 700 } as const;

function Overview() {
  const { data: { profile, education, stats, settings } } = usePortfolioData();
  return (
    <>
      <section className="text-center px-6 pt-24 pb-20"><p className="text-lg font-semibold mb-2" style={{ color: "#f56300" }}>Meet</p>
        <WordReveal text={`${profile.fullName}.`} style={big} />
        <Rise className="mt-4"><p className="text-xl text-white/70 max-w-xl mx-auto">{profile.role}</p></Rise>
        <ParallaxFrame className="mx-auto mt-12 w-64"><Avatar shape="rounded" className="w-64 aspect-[4/5]" /></ParallaxFrame></section>
      {profile.bio.split("\n").map((l, i) => <section key={i} className="text-center px-6 py-24 border-t border-white/10"><LitWords text={l} className="mx-auto max-w-3xl" style={{ fontSize: "clamp(1.5rem,4vw,2.6rem)", fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.2 }} /></section>)}
      {settings.sections.stats && <section className="px-6 py-20 border-t border-white/10 bg-black/35 backdrop-blur-xl"><div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-10 text-center">{stats.map((s, i) => <Rise key={i} i={i}><p style={{ ...big, fontSize: "clamp(2.6rem,6vw,4.4rem)" }}><CountUp value={s.value} /></p><p className="text-sm text-white/55 mt-1">{s.label}</p></Rise>)}</div></section>}
      <section className="px-6 py-24 border-t border-white/10 max-w-4xl mx-auto"><Rise className="mb-8"><h2 className="text-3xl font-bold">Education</h2></Rise>{education.map((e, i) => <Rise key={i} i={i} x={-36} className="grid sm:grid-cols-[160px_1fr] gap-2 sm:gap-8 py-5 border-t border-white/10"><p className="text-white/50">{e.dates}</p><div><p className="text-xl font-semibold"><DetailLink edu={i} className="hover:underline">{e.degree}</DetailLink></p><p className="text-white/60">{e.school}{e.grade ? ` · ${e.grade}` : ""}</p></div></Rise>)}</section>
    </>
  );
}

function Specs() {
  const { data: { skills } } = usePortfolioData();
  const groups = useTechGroups();
  return (
    <div className="max-w-5xl mx-auto px-6 py-20">
      <LitHeading style={big} className="mb-3">Tech Specs.</LitHeading><Rise className="mb-14"><p className="text-xl text-white/60">Everything under the hood.</p></Rise>
      <div className="grid md:grid-cols-3 gap-5 mb-20">{skills.map((s, i) => <Rise key={s.id} i={i} className="relative rounded-3xl p-7 ap-glass ap-glass-dense"><LitLayer /><h2 className="text-2xl font-bold mb-2">{s.title}</h2><p className="text-white/60 text-sm">{s.description}</p></Rise>)}</div>
      {groups.map(([cat, items]) => (
        <Rise key={cat}><section className="grid md:grid-cols-[220px_1fr] gap-4 md:gap-10 py-8 border-t border-white/15"><h2 className="text-xl font-bold">{cat}</h2>
          <dl>{items.map((t) => <div key={t.name} className="grid grid-cols-[1fr_auto] gap-4 items-center py-2.5 border-b border-white/10 last:border-0"><dt className="text-white/85">{t.name}<div className="h-[3px] bg-white/10 rounded mt-2"><motion.div className="h-full rounded bg-white" initial={{ width: 0 }} whileInView={{ width: `${t.level}%` }} viewport={{ once: true }} transition={{ duration: 1.1 }} /></div></dt><dd className="text-white/55 text-sm">{t.level}%</dd></div>)}</dl></section></Rise>
      ))}
    </div>
  );
}

function Store() {
  const { data: { projects } } = usePortfolioData();
  const [i, setI] = useState(0);
  const p = projects[i];
  if (!p) return null;
  return (
    <div className="max-w-6xl mx-auto px-6 py-16">
      <LitHeading style={big} className="mb-2">Store.</LitHeading><Rise className="mb-8"><p className="text-xl text-white/60">The best way to see what I&apos;ve built.</p></Rise>
      <div className="flex gap-2 mb-8 overflow-x-auto">{projects.map((x, k) => <button key={x.id} type="button" onClick={() => setI(k)} className="relative px-5 py-2 rounded-full text-sm font-semibold cursor-pointer whitespace-nowrap" style={{ background: "rgba(255,255,255,.08)", backdropFilter: "blur(16px)", color: k === i ? "#000" : "#bbb" }}>{k === i && <motion.span layoutId="ap-store-pill" className="absolute inset-0 rounded-full bg-white" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}<span className="relative z-10">{stripName(x.title).split("—")[0]}</span></button>)}</div>
      <AnimatePresence mode="wait"><RiseMotion key={p.id} initial={{ opacity: 0, y: 28, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -16, scale: 0.98 }} transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }} className="grid lg:grid-cols-2 gap-10 rounded-[2rem] ap-glass ap-glass-dense overflow-hidden relative"><LitLayer strength={0.14} />
        <ProjectThumb title={stripName(p.title)} image={p.image} className="min-h-[320px]" />
        <div className="p-8 lg:py-12 lg:pr-12"><p className="text-sm font-semibold" style={{ color: "#f56300" }}>{p.status}</p><h2 className="text-3xl font-bold mb-3">{stripName(p.title)}</h2><p className="text-white/65 mb-5">{p.description}</p>
          <ul className="space-y-2 text-sm text-white/75 mb-6">{(p.highlights ?? []).map((h, k) => <li key={k} className="flex gap-3"><span style={{ color: BLUE }}>✓</span>{h}</li>)}</ul>
          <div className="flex items-center gap-4"><a href={projectLink(p)} target="_blank" rel="noreferrer" className="px-7 py-3 rounded-full font-medium text-white" style={{ background: "#0071e3" }}>{ok(p.demo) ? "Try it live" : "View source"}</a>{ok(p.github) && <a href={p.github} target="_blank" rel="noreferrer" style={{ color: BLUE }}>Source code ›</a>}</div></div>
      </RiseMotion></AnimatePresence>
    </div>
  );
}

function Support() {
  const { data: { profile } } = usePortfolioData();
  const socials = useSocials();
  return (
    <div className="max-w-4xl mx-auto px-6 py-20">
      <LitHeading style={big} className="mb-2">Support.</LitHeading><Rise className="mb-12"><p className="text-xl text-white/60">Get in touch — {profile.availability.toLowerCase()}.</p></Rise>
      <div className="grid sm:grid-cols-3 gap-4 mb-14">{[["✉", "Email", `mailto:${profile.email}`, profile.email], ...(ok(profile.phone) ? [["☎", "Call", `tel:${profile.phone}`, profile.phone]] : []), ...(socials[0] ? [[socials[0][0], socials[0][0], socials[0][1], "Open profile"]] : [])].map(([ic, t, h, s], n) => <Rise key={t} i={n}><a href={h} className="relative block h-full rounded-3xl ap-glass ap-glass-dense p-6 hover:-translate-y-1 transition-all duration-300"><LitLayer /><p className="text-3xl mb-3">{ic.length > 2 ? <SocialIcon name={ic} size={30} /> : ic}</p><p className="font-bold">{t}</p><p className="text-sm text-white/55 truncate">{s}</p></a></Rise>)}</div>
      <div className="grid md:grid-cols-2 gap-10"><Rise><h2 className="text-3xl font-bold mb-3">Send a message.</h2><p className="text-white/60">{profile.bioSecondary ? profile.tagline : "Open to internships and collaborations."}</p><div className="flex flex-wrap gap-3 mt-6">{socials.map(([l, h]) => <a key={l} href={h} target="_blank" rel="noreferrer" style={{ color: BLUE }}><SocialLabel name={l} /> ›</a>)}</div></Rise>
        <Rise><MailForm inputClass="w-full rounded-xl ap-glass px-4 py-3 text-sm outline-none" btnClass="px-8 py-3 rounded-full text-white font-medium cursor-pointer" btnStyle={{ background: "#0071e3" }} /></Rise></div>
    </div>
  );
}

export function ApplePages() {
  const { page, openPage, switchCompany, openGame } = useApp();
  const { data: { profile } } = usePortfolioData();
  return (
    <div className="relative z-[1] min-h-screen text-white" onPointerMove={glassLight}>
      <AppleBackdrop /><AppleLightFall />
      <nav className="sticky top-0 z-[200] backdrop-blur-xl border-b border-white/10" style={{ background: "rgba(0,0,0,.72)" }}>
        <div className="max-w-5xl mx-auto px-5 min-h-12 py-1.5 sm:py-0 flex flex-wrap sm:flex-nowrap items-center gap-x-4 gap-y-1 sm:gap-6 text-xs">
          <button type="button" onClick={() => openPage("home")} className="text-base cursor-pointer" aria-label="Home">⌂</button>
          <span className="font-semibold text-sm hidden sm:block">{profile.firstName}</span>
          <div className="order-last w-full sm:order-none sm:w-auto sm:flex-1 flex justify-center gap-5 sm:gap-8 overflow-x-auto pb-1 sm:pb-0">{TABS.map((t) => <button key={t.label} type="button" onClick={() => openPage(t.page)} className="relative cursor-pointer whitespace-nowrap px-3 py-1 rounded-full" style={{ color: page === t.page ? "#fff" : "rgba(255,255,255,.65)", fontWeight: page === t.page ? 600 : 400 }}>{page === t.page && <motion.span layoutId="ap-seg" className="absolute inset-0 rounded-full" style={{ background: "rgba(255,255,255,.14)" }} transition={{ type: "spring", stiffness: 420, damping: 34 }} />}<span className="relative">{t.label}</span></button>)}</div>
          <button type="button" onClick={openGame} aria-label="Play" className="ml-auto sm:ml-0">🎮</button>
          <button type="button" onClick={switchCompany} className="font-semibold border border-white/40 rounded-full px-3 py-1.5 cursor-pointer">↺ Switch</button>
        </div>
      </nav>
      <motion.div key={page} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
        {page === "about" && <><Overview /><ThemeGallery place="about" /></>}{page === "skills" && <Specs />}{page === "projects" && <Store />}{page === "contact" && <Support />}
      </motion.div>
    </div>
  );
}
