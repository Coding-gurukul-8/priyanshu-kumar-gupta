"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { SitePage } from "@/lib/types";
import { Avatar } from "@/components/shared/Avatar";
import { CountUp } from "@/components/shared/CountUp";
import { MailForm, ok, stripName, useSocials, useTechGroups } from "./common";
import { DetailLink } from "@/components/shared/DetailModal";
import { SocialLabel } from "@/components/shared/SocialIcon";
import { ThemeGallery } from "@/components/shared/ThemeGallery";

const B = "#4285F4", R = "#EA4335", Y = "#FBBC05", G = "#34A853";
const TABS: { label: string; page: SitePage; icon: string }[] = [
  { label: "All", page: "about", icon: "🔍" }, { label: "Skills", page: "skills", icon: "✨" },
  { label: "Projects", page: "projects", icon: "🗂" }, { label: "Contact", page: "contact", icon: "✉" },
];
const F = { fontFamily: "Arial, sans-serif" } as const;

function Logo({ name }: { name: string }) {
  const cols = [B, R, Y, B, G, R]; let n = 0;
  return <span className="text-2xl font-medium select-none" style={{ letterSpacing: "-0.04em" }}>{name.split("").map((c, i) => <span key={i} style={{ color: c === " " ? undefined : cols[n++ % 6] }}>{c}</span>)}</span>;
}

/* About = the result page for "priyanshu kumar gupta" + knowledge panel */
function About() {
  const { data: { profile, education, stats, settings } } = usePortfolioData();
  const { openPage } = useApp();
  const socials = useSocials();
  return (
    <div className="grid lg:grid-cols-[1fr_380px] gap-10">
      <div className="max-w-2xl">
        <p className="text-sm text-[#70757a] mb-5" style={F}>About 1,240,000 results (0.42 seconds)</p>
        <div className="rounded-xl border border-[#dfe1e5] p-5 mb-6 bg-[#f8f9fa]">
          <p className="text-xs font-bold tracking-wider text-[#5f6368] mb-2">FEATURED SNIPPET</p>
          {profile.bio.split("\n").map((l, i) => <p key={i} className="text-[#202124] mb-1.5">{l}</p>)}
        </div>
        <h2 className="text-xl font-medium mb-3 text-[#202124]">People also ask</h2>
        {[["Where is " + profile.firstName + " based?", profile.location + " · " + profile.languages], ["What is " + profile.firstName + " working on?", profile.focus], ["Is " + profile.firstName + " open to work?", profile.availability + " — " + profile.openTo]].map(([q, a]) => (
          <details key={q} className="border border-[#dfe1e5] rounded-lg px-4 py-3 mb-2 group"><summary className="cursor-pointer font-medium text-[#202124]" style={F}>{q}</summary><p className="mt-2 text-[#4d5156] text-sm">{a}</p></details>
        ))}
        {education.length > 0 && <><h2 className="text-xl font-medium mt-8 mb-3">Education</h2>
          {education.map((e, i) => (
            <div key={i} className="mb-5"><p className="text-xs text-[#202124]" style={F}>{e.school} <span className="text-[#5f6368]">› {e.dates}</span></p>
              <p className="text-xl"><DetailLink edu={i} className="hover:underline" style={{ color: "#1a0dab" }}>{e.degree}</DetailLink></p>
              <p className="text-sm text-[#4d5156] line-clamp-2 whitespace-pre-line">{e.grade ? `Result: ${e.grade}. ` : ""}{e.details}</p></div>
          ))}</>}
      </div>
      <aside className="lg:sticky lg:top-24 self-start rounded-2xl border border-[#dfe1e5] overflow-hidden shadow-sm">
        <div className="flex h-1"><i className="flex-1" style={{ background: B }} /><i className="flex-1" style={{ background: R }} /><i className="flex-1" style={{ background: Y }} /><i className="flex-1" style={{ background: G }} /></div>
        <Avatar shape="square" className="w-full aspect-[4/3]" />
        <div className="p-5">
          <h2 className="text-2xl font-medium text-[#202124]">{profile.fullName}</h2>
          <p className="text-sm text-[#5f6368] mb-4">{profile.role}</p>
          <dl className="text-sm space-y-2 mb-4">{[["Education", education[0]?.school], ["Status", profile.status], ["Location", profile.location], ["Email", profile.email]].map(([k, v]) => v && <div key={k}><dt className="inline font-bold">{k}: </dt><dd className="inline text-[#4d5156]">{v}</dd></div>)}</dl>
          {settings.sections.stats && <div className="grid grid-cols-2 gap-2 mb-4">{stats.map((s, i) => <div key={i} className="rounded-lg bg-[#f1f3f4] p-3 text-center"><p className="text-xl font-bold" style={{ color: [B, R, Y, G][i % 4] }}><CountUp value={s.value} /></p><p className="text-[10px] uppercase text-[#5f6368] font-bold">{s.label}</p></div>)}</div>}
          <div className="flex flex-wrap gap-2 mb-3">{socials.map(([l, h]) => <a key={l} href={h} target="_blank" rel="noreferrer" className="text-xs px-3 py-1.5 rounded-full border border-[#dadce0] hover:bg-[#f1f3f4]"><SocialLabel name={l} size={13} /></a>)}</div>
          <button type="button" onClick={() => openPage("contact")} className="w-full py-2.5 rounded-full text-white font-medium cursor-pointer" style={{ background: "#1a73e8" }}>Get in touch</button>
        </div>
      </aside>
    </div>
  );
}

/* Skills = "People also search for" chips + knowledge-graph style groups */
function Skills() {
  const { data: { skills } } = usePortfolioData();
  const groups = useTechGroups();
  return (
    <div className="max-w-3xl">
      <p className="text-sm text-[#70757a] mb-5" style={F}>Showing results for <b>skills</b></p>
      {skills.map((s, i) => (
        <div key={s.id} className="mb-7"><p className="text-xs text-[#202124]" style={F}>skills <span className="text-[#5f6368]">› {s.id}</span></p>
          <h2 className="text-xl" style={{ color: "#1a0dab" }}>{s.title}</h2><p className="text-sm text-[#4d5156] mb-2">{s.description}</p>
          <div className="flex flex-wrap gap-2">{s.tags.map((t) => <span key={t} className="px-3 py-1.5 rounded-full border border-[#dadce0] text-sm" style={{ borderLeft: `4px solid ${[B, R, Y, G][i % 4]}` }}>{t}</span>)}</div></div>
      ))}
      <h2 className="text-xl font-medium mb-3">Tools & technologies</h2>
      <div className="grid sm:grid-cols-2 gap-4">
        {groups.map(([cat, items], gi) => (
          <div key={cat} className="rounded-xl border border-[#dfe1e5] p-4"><h3 className="text-sm font-bold mb-3" style={{ color: [B, R, G, Y][gi % 4] }}>{cat}</h3>
            {items.map((t) => <div key={t.name} className="mb-2"><div className="flex justify-between text-sm"><span>{t.name}</span><span className="text-[#5f6368]">{t.level}</span></div><div className="h-1.5 bg-[#f1f3f4] rounded"><motion.div className="h-full rounded" style={{ background: [B, R, G, Y][gi % 4] }} initial={{ width: 0 }} whileInView={{ width: `${t.level}%` }} viewport={{ once: true }} transition={{ duration: 0.9 }} /></div></div>)}</div>
        ))}
      </div>
    </div>
  );
}

/* Projects = a real search with ranked results */
function Projects() {
  const { data: { projects } } = usePortfolioData();
  const [q, setQ] = useState("");
  const res = useMemo(() => projects.filter((p) => !q.trim() || [p.title, p.description, ...p.tags, ...(p.highlights ?? [])].join(" ").toLowerCase().includes(q.toLowerCase().trim())), [projects, q]);
  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-3 rounded-full border border-[#dfe1e5] px-5 h-12 mb-2 shadow-sm focus-within:shadow-md"><span>🔍</span><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search projects, e.g. Next.js, ML, PostgreSQL" className="flex-1 outline-none bg-transparent" style={F} /></div>
      <p className="text-sm text-[#70757a] mb-6" style={F}>{res.length ? `About ${res.length} result${res.length > 1 ? "s" : ""}` : "No results"}</p>
      {res.map((p) => (
        <article key={p.id} className="mb-9">
          <p className="text-sm text-[#202124]" style={F}>{p.status} <span className="text-[#5f6368]">› {p.year} › {stripName(p.title).split("—")[0].trim().toLowerCase().replace(/\s+/g, "-")}</span></p>
          <DetailLink project={p.id} className="text-[22px] hover:underline block" style={{ color: "#1a0dab" }}>{stripName(p.title)}</DetailLink>
          <p className="text-sm text-[#4d5156] mb-2">{p.description}</p>
          <ul className="text-sm text-[#4d5156] space-y-1 mb-3 pl-4 border-l-2 border-[#dfe1e5]">{(p.highlights ?? []).slice(0, 4).map((h, i) => <li key={i}>{h.split(":")[0]}</li>)}</ul>
          <div className="flex flex-wrap gap-1.5 mb-2">{p.tags.map((t) => <button key={t} type="button" onClick={() => setQ(t)} className="text-xs px-2.5 py-1 rounded-full bg-[#f1f3f4] text-[#5f6368] cursor-pointer">{t}</button>)}</div>
          <div className="flex gap-4 text-sm" style={{ color: "#1a0dab" }}>{ok(p.demo) && <a href={p.demo} target="_blank" rel="noreferrer" className="hover:underline">Live demo</a>}{ok(p.github) && <a href={p.github} target="_blank" rel="noreferrer" className="hover:underline">Source code</a>}</div>
        </article>
      ))}
    </div>
  );
}

/* Contact = Gmail-style compose window */
function Contact() {
  const { data: { profile } } = usePortfolioData();
  const socials = useSocials();
  return (
    <div className="grid md:grid-cols-[1fr_340px] gap-8 max-w-4xl">
      <div className="rounded-xl shadow-lg border border-[#dfe1e5] overflow-hidden">
        <div className="px-4 py-2.5 text-sm font-medium text-white" style={{ background: "#404040" }}>New message</div>
        <div className="px-4 py-2 border-b border-[#ebebeb] text-sm"><span className="text-[#5f6368]">To </span>{profile.email}</div>
        <div className="p-4"><MailForm inputClass="w-full border-b border-[#ebebeb] py-2 text-sm outline-none bg-transparent" btnClass="px-6 py-2 rounded-full text-white font-medium cursor-pointer mt-2" btnStyle={{ background: "#1a73e8" }} label="Send ➤" /></div>
      </div>
      <div className="space-y-4">
        <div className="rounded-xl border border-[#dfe1e5] p-5"><Avatar shape="circle" className="w-20 h-20 mb-3" /><h2 className="font-medium text-lg">{profile.fullName}</h2><p className="text-sm text-[#5f6368] mb-3">{profile.availability}</p>
          {ok(profile.phone) && <a href={`tel:${profile.phone}`} className="block text-sm hover:underline mb-1" style={{ color: "#1a0dab" }}>📞 {profile.phone}</a>}<p className="text-sm">📍 {profile.location}</p></div>
        <div className="flex flex-wrap gap-2">{socials.map(([l, h]) => <a key={l} href={h} target="_blank" rel="noreferrer" className="px-4 py-2 rounded-full border border-[#dadce0] text-sm hover:bg-[#f1f3f4]"><SocialLabel name={l} /> ↗</a>)}</div>
      </div>
    </div>
  );
}

export function GooglePages() {
  const { page, openPage, switchCompany, openGame } = useApp();
  const { data: { profile } } = usePortfolioData();
  return (
    <div className="min-h-screen bg-white text-[#202124]">
      <header className="sticky top-0 z-[200] bg-white border-b border-[#ebebeb]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-3 flex items-center gap-5">
          <button type="button" onClick={() => openPage("home")} className="cursor-pointer" aria-label="Home"><Logo name={profile.firstName} /></button>
          <div className="hidden sm:flex flex-1 max-w-xl h-11 rounded-full border border-[#dfe1e5] px-5 items-center text-[15px] shadow-sm" style={F}>{profile.fullName.toLowerCase()} {page !== "about" ? page : ""}</div>
          <div className="flex-1 sm:hidden" />
          <button type="button" onClick={openGame} className="w-9 h-9 rounded-full border border-[#dadce0] cursor-pointer" aria-label="Play">🦖</button>
          <button type="button" onClick={switchCompany} className="text-xs font-bold border border-[#5f6368] rounded-full px-4 py-2 cursor-pointer">↺ Switch</button>
        </div>
        <nav className="max-w-6xl mx-auto px-4 sm:px-6 flex gap-6 text-[13px] mt-2 sm:pl-[130px]" style={F}>
          {TABS.map((t) => <button key={t.label} type="button" onClick={() => openPage(t.page)} className="pb-2.5 -mb-px cursor-pointer" style={{ color: page === t.page ? "#1a73e8" : "#5f6368", borderBottom: page === t.page ? "3px solid #1a73e8" : "3px solid transparent", fontWeight: page === t.page ? 600 : 400 }}>{t.icon} {t.label}</button>)}
        </nav>
      </header>
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:pl-[130px]"><motion.div key={page} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        {page === "about" && <><About /><ThemeGallery place="about" /></>}{page === "skills" && <Skills />}{page === "projects" && <Projects />}{page === "contact" && <Contact />}
      </motion.div></main>
    </div>
  );
}
