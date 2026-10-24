"use client";

import { motion } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { Avatar, ProjectThumb } from "@/components/shared/Avatar";
import { DetailLink } from "@/components/shared/DetailModal";
import { SocialIcon } from "@/components/shared/SocialIcon";
import { ThemeGallery } from "@/components/shared/ThemeGallery";
import { tileKey, useTileImages } from "@/lib/useTileImages";
import { AdobeMark, AppIcon, codeOf } from "@/components/shared/AdobeBits";
import { MailForm, ok, projectLink, stripName, useSocials, useTechGroups } from "./common";
import { SitePage } from "@/lib/types";

const NAV: { label: string; page: SitePage }[] = [
  { label: "About", page: "about" }, { label: "Tools", page: "skills" }, { label: "Files", page: "projects" }, { label: "Contact", page: "contact" },
];
const card = { borderColor: "var(--border)", background: "var(--surface)" };

function About() {
  const { data: { profile, education } } = usePortfolioData();
  return (
    <div className="pt-24 pb-16 px-6 max-w-6xl mx-auto">
      <div className="grid md:grid-cols-[0.8fr_1.2fr] gap-10 items-start mb-14">
        <Avatar shape="rounded" className="w-full max-w-xs aspect-square" />
        <div>
          <p className="text-xs font-bold tracking-[0.2em] uppercase mb-3" style={{ color: "var(--accent)" }}>Document info</p>
          <h1 className="font-display font-extrabold tracking-tight mb-3" style={{ fontSize: "clamp(2.2rem,6vw,3.6rem)" }}>{profile.fullName}</h1>
          <p className="mb-3" style={{ color: "var(--text-muted)" }}>{profile.bio}</p>
          <p style={{ color: "var(--text-muted)" }}>{profile.bioSecondary}</p>
          <dl className="mt-6 rounded-[var(--radius)] border p-5 text-sm grid sm:grid-cols-2 gap-x-8 gap-y-3" style={card}>
            {[["Based in", profile.location], ["Status", profile.status], ["Focus", profile.focus], ["Open to", profile.openTo], ["Languages", profile.languages], ["Interests", profile.interests.join(", ")]].map(([k, v]) => v && (
              <div key={k}><dt style={{ color: "var(--text-muted)" }}>{k}</dt><dd className="font-semibold">{v}</dd></div>
            ))}
          </dl>
        </div>
      </div>
      <h2 className="font-display font-bold text-2xl mb-4">Education · Version history</h2>
      <ol className="border-l-2 ml-2" style={{ borderColor: "var(--accent)" }}>
        {education.map((e, i) => (
          <li key={i} className="pl-6 pb-6 relative">
            <span className="absolute -left-[7px] top-1.5 w-3 h-3 rounded-full" style={{ background: "var(--accent)" }} />
            <DetailLink edu={i} className="font-bold hover:underline">{e.degree}</DetailLink>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>{e.school} · {e.dates}{e.grade ? ` · ${e.grade}` : ""}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Tools() {
  const { data: { skills } } = usePortfolioData();
  const { tileImg } = useTileImages();
  const groups = useTechGroups();
  return (
    <div className="pt-24 pb-16 px-6 max-w-6xl mx-auto">
      <h1 className="font-display font-extrabold tracking-tight text-4xl mb-8">Tools</h1>
      <div className="grid md:grid-cols-2 gap-5 mb-14">
        {skills.map((s, i) => (
          <motion.div key={s.id} whileHover={{ y: -4 }} className="rounded-[var(--radius)] border p-5 flex gap-4" style={card}>
            <AppIcon code={codeOf(s.title)} pic={tileImg(tileKey.skill(s.id))} i={i} size={56} className="shrink-0" />
            <div>
              <h2 className="font-bold">{s.title}</h2>
              <p className="text-sm mb-3" style={{ color: "var(--text-muted)" }}>{s.description}</p>
              <div className="flex flex-wrap gap-1.5">{s.tags.map((t) => <span key={t} className="text-xs font-semibold px-2.5 py-1 rounded-full border" style={{ borderColor: "var(--border)" }}>{t}</span>)}</div>
            </div>
          </motion.div>
        ))}
      </div>
      <h2 className="font-display font-bold text-2xl mb-4">Proficiency</h2>
      <div className="grid md:grid-cols-2 gap-x-10 gap-y-6">
        {groups.map(([cat, items]) => (
          <div key={cat}>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] mb-3" style={{ color: "var(--accent)" }}>{cat}</h3>
            {items.map((t) => (
              <div key={t.name} className="mb-3">
                <div className="flex justify-between text-sm mb-1"><span>{t.name}</span><span style={{ color: "var(--text-muted)" }}>{t.level ?? 100}%</span></div>
                <div className="h-1.5 rounded bg-white/10"><motion.div className="h-full rounded" style={{ background: "var(--accent)" }} initial={{ width: 0 }} whileInView={{ width: `${t.level ?? 100}%` }} viewport={{ once: true }} transition={{ duration: 0.9 }} /></div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Files() {
  const { data: { projects } } = usePortfolioData();
  return (
    <div className="pt-24 pb-16 px-6 max-w-6xl mx-auto">
      <h1 className="font-display font-extrabold tracking-tight text-4xl mb-2">Files</h1>
      <p className="mb-8" style={{ color: "var(--text-muted)" }}>{projects.length} projects · sorted by most recent</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {projects.map((p) => (
          <div key={p.id} className="rounded-[var(--radius)] border overflow-hidden" style={card}>
            <DetailLink project={p.id} className="block w-full">
              <div className="relative aspect-[16/10]"><ProjectThumb title={stripName(p.title)} image={p.image} className="absolute inset-0" /></div>
              <div className="p-4"><p className="font-bold mb-1">{stripName(p.title).split("—")[0]}</p><p className="text-sm line-clamp-2" style={{ color: "var(--text-muted)" }}>{p.description}</p></div>
            </DetailLink>
            <div className="px-4 pb-4 flex gap-3 text-xs font-bold">
              <a href={projectLink(p)} target="_blank" rel="noreferrer" style={{ color: "var(--accent)" }}>{ok(p.demo) ? "Open live ↗" : "Open ↗"}</a>
              {ok(p.github) && <a href={p.github} target="_blank" rel="noreferrer">Source ↗</a>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Contact() {
  const { data: { profile } } = usePortfolioData();
  const socials = useSocials();
  return (
    <div className="pt-24 pb-16 px-6 max-w-3xl mx-auto">
      <h1 className="font-display font-extrabold tracking-tight text-4xl mb-2">Share &amp; contact</h1>
      <p className="mb-8" style={{ color: "var(--text-muted)" }}>{profile.availability}</p>
      <div className="flex flex-wrap gap-3 mb-10">
        <a href={`mailto:${profile.email}`} className="px-5 py-2.5 rounded-full font-bold" style={{ background: "var(--accent)" }}>✉ {profile.email}</a>
        {socials.map(([l, h]) => (
          <a key={l} href={h} target="_blank" rel="noreferrer" className="px-4 py-2.5 rounded-full font-semibold border inline-flex items-center gap-2" style={{ borderColor: "var(--border)" }}><SocialIcon name={l} size={16} />{l}</a>
        ))}
      </div>
      <MailForm inputClass="w-full rounded-lg px-4 py-3 text-sm outline-none border bg-[#2c2c2c]" btnClass="px-8 py-3 rounded-full font-bold cursor-pointer" btnStyle={{ background: "var(--accent)" }} />
    </div>
  );
}

export function AdobePages() {
  const { page, openPage, switchCompany, openGame } = useApp();
  const { data: { profile } } = usePortfolioData();
  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      <nav className="fixed top-0 inset-x-0 z-[300] border-b backdrop-blur" style={{ borderColor: "var(--border)", background: "color-mix(in srgb,var(--bg) 88%,transparent)" }}>
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center gap-4">
          <button type="button" onClick={() => openPage("home")} className="flex items-center gap-2 font-bold cursor-pointer" aria-label="Home"><AdobeMark size={28} />{profile.firstName}</button>
          <div className="hidden sm:flex items-center gap-6 text-sm font-semibold ml-6">
            {NAV.map((n) => <button key={n.page} type="button" onClick={() => openPage(n.page)} className="cursor-pointer" style={{ color: page === n.page ? "#fff" : "var(--text-muted)", borderBottom: page === n.page ? "2px solid var(--accent)" : "2px solid transparent" }}>{n.label}</button>)}
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button type="button" onClick={openGame} aria-label="Play a game" className="w-9 h-9 rounded-full border grid place-items-center cursor-pointer" style={{ borderColor: "var(--border)" }}>🎮</button>
            <button type="button" onClick={switchCompany} className="text-xs font-bold border rounded-full px-3 py-2 cursor-pointer" style={{ borderColor: "var(--border)" }}>↺ Switch</button>
          </div>
        </div>
        <div className="sm:hidden flex gap-5 px-6 pb-2 overflow-x-auto text-sm font-semibold">
          {NAV.map((n) => <button key={n.page} type="button" onClick={() => openPage(n.page)} className="whitespace-nowrap cursor-pointer" style={{ color: page === n.page ? "#fff" : "var(--text-muted)" }}>{n.label}</button>)}
        </div>
      </nav>
      <motion.div key={page} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        {page === "about" && <><About /><ThemeGallery place="about" /></>}
        {page === "skills" && <Tools />}
        {page === "projects" && <Files />}
        {page === "contact" && <Contact />}
      </motion.div>
    </div>
  );
}
