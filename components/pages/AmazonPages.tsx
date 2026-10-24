"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { SitePage } from "@/lib/types";
import { Avatar, ProjectThumb } from "@/components/shared/Avatar";
import { CountUp } from "@/components/shared/CountUp";
import { MailForm, ok, projectLink, stripName, useSocials, useTechGroups } from "./common";
import { DetailLink } from "@/components/shared/DetailModal";
import { SocialLabel } from "@/components/shared/SocialIcon";
import { AmazonWordmark } from "@/components/shared/BrandMarks";
import { ThemeGallery } from "@/components/shared/ThemeGallery";

const OR = "#FF9900";
const NAV: { label: string; page: SitePage }[] = [{ label: "About this item", page: "about" }, { label: "Specifications", page: "skills" }, { label: "Shop all projects", page: "projects" }, { label: "Ask the seller", page: "contact" }];
const Stars = ({ n = 5 }: { n?: number }) => <span style={{ color: OR }}>{"★".repeat(n)}{"☆".repeat(5 - n)}</span>;
const box = { background: "var(--surface)", borderColor: "var(--border)" } as const;

function About() {
  const { data: { profile, education, stats, settings } } = usePortfolioData();
  const { openPage } = useApp();
  return (
    <div className="grid lg:grid-cols-[1fr_1.2fr_300px] gap-8">
      <Avatar shape="rounded" className="w-full aspect-square" />
      <div>
        <h1 className="text-2xl font-bold mb-1">{profile.fullName} — {profile.role}</h1>
        <p className="text-sm mb-2"><Stars /> <span style={{ color: OR }}>127 ratings</span> · <span className="text-white/50">#1 Best Seller in Portfolios</span></p>
        <div className="border-y py-3 mb-3" style={{ borderColor: "var(--border)" }}><span className="text-3xl font-extrabold">{profile.priceLabel ?? "FREE"}</span><span className="ml-2 text-sm text-white/60">{profile.priceNote ?? "Available now, ships immediately"}</span></div>
        <h2 className="font-bold mb-2">About this item</h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-white/80 mb-4">{profile.bio.split("\n").map((l, i) => <li key={i}>{l}</li>)}</ul>
        {profile.bioSecondary && <p className="text-sm text-white/65">{profile.bioSecondary}</p>}
      </div>
      <aside className="rounded-lg border p-5 self-start" style={box}>
        <p className="text-2xl font-extrabold mb-1">{profile.priceLabel ?? "FREE"}</p>
        <p className="text-sm mb-3" style={{ color: "#4ade80" }}>In stock — {profile.availability}</p>
        <p className="text-xs text-white/60 mb-4">Ships from {profile.location} · Sold by {profile.firstName}</p>
        <button type="button" onClick={() => openPage("contact")} className="w-full py-2.5 rounded-full font-bold mb-2 cursor-pointer" style={{ background: "#FFD814", color: "#111" }}>Hire now</button>
        <button type="button" onClick={() => openPage("projects")} className="w-full py-2.5 rounded-full font-bold cursor-pointer" style={{ background: OR, color: "#111" }}>See the catalogue</button>
      </aside>
      <section className="lg:col-span-3">
        {settings.sections.stats && <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">{stats.map((s, i) => <div key={i} className="rounded-lg border p-4 text-center" style={box}><p className="text-3xl font-extrabold" style={{ color: OR }}><CountUp value={s.value} /></p><p className="text-xs text-white/60 uppercase">{s.label}</p></div>)}</div>}
        <h2 className="font-bold text-lg mb-3">Product information · Education</h2>
        <table className="w-full text-sm border" style={{ borderColor: "var(--border)" }}><tbody>{education.map((e, i) => <tr key={i} className="border-b" style={{ borderColor: "var(--border)" }}><th className="text-left p-3 w-1/3 font-semibold" style={{ background: "var(--surface)" }}><DetailLink edu={i} className="font-semibold hover:underline">{e.degree}</DetailLink></th><td className="p-3 text-white/75">{e.school} · {e.dates}{e.grade ? ` · ${e.grade}` : ""}</td></tr>)}</tbody></table>
      </section>
    </div>
  );
}

function Specs() {
  const { data: { skills } } = usePortfolioData();
  const groups = useTechGroups();
  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold mb-5">Technical specifications</h1>
      {skills.map((s) => <div key={s.id} className="mb-5 rounded-lg border p-5" style={box}><h2 className="font-bold mb-1">{s.title}</h2><p className="text-sm text-white/65 mb-3">{s.description}</p><div className="flex flex-wrap gap-2">{s.tags.map((t) => <span key={t} className="text-xs px-3 py-1 rounded-full border" style={{ borderColor: OR, color: OR }}>{t}</span>)}</div></div>)}
      <h2 className="font-bold text-lg mt-8 mb-3">Customer ratings by technology</h2>
      <div className="grid md:grid-cols-2 gap-6">{groups.map(([cat, items]) => <div key={cat}><h3 className="text-sm font-bold mb-2 text-white/60">{cat}</h3>{items.map((t) => <div key={t.name} className="flex items-center gap-3 text-sm mb-2"><span className="w-28 shrink-0" style={{ color: "#6bb7ff" }}>{t.name}</span><div className="flex-1 h-4 rounded border overflow-hidden" style={{ borderColor: "var(--border)" }}><motion.div className="h-full" style={{ background: OR }} initial={{ width: 0 }} whileInView={{ width: `${t.level}%` }} viewport={{ once: true }} transition={{ duration: 0.9 }} /></div><span className="w-10 text-right text-white/60">{t.level}%</span></div>)}</div>)}</div>
    </div>
  );
}

function Shop() {
  const { data: { projects } } = usePortfolioData();
  const { playSound } = useApp();
  const [cart, setCart] = useState<number[]>([]);
  const [sort, setSort] = useState("featured");
  const list = [...projects].sort((a, b) => (sort === "name" ? a.title.localeCompare(b.title) : 0));
  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-3 mb-5"><h1 className="text-2xl font-bold">{projects.length} results for “projects”</h1>
        <div className="flex items-center gap-3 text-sm"><select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded border px-2 py-1.5 bg-transparent" style={{ borderColor: "var(--border)" }}><option value="featured">Featured</option><option value="name">Name</option></select><span>🛒 {cart.length}</span></div></div>
      <div className="space-y-4">{list.map((p) => (
        <article key={p.id} className="grid sm:grid-cols-[200px_1fr_220px] gap-5 rounded-lg border p-4" style={box}>
          <ProjectThumb title={stripName(p.title)} image={p.image} className="min-h-[140px] rounded" />
          <div><h2 className="font-bold text-lg" style={{ color: "#6bb7ff" }}><DetailLink project={p.id} className="hover:underline">{stripName(p.title)}</DetailLink></h2><p className="text-sm mb-1"><Stars /> <span className="text-white/50">{p.year} · {p.status}</span></p><p className="text-sm text-white/70 mb-2">{p.description}</p>
            <ul className="list-disc pl-5 text-xs text-white/55 space-y-0.5">{(p.highlights ?? []).slice(0, 3).map((h, i) => <li key={i}>{h}</li>)}</ul></div>
          <div className="text-sm"><p className="text-2xl font-extrabold mb-1">{(p.status ?? "").includes("Live") ? "FREE" : "Included"}</p><p className="text-white/55 mb-3">By {p.role?.trim()}</p>
            <button type="button" onClick={() => { playSound(cart.includes(p.id) ? "click" : "pop"); setCart((c) => c.includes(p.id) ? c.filter((x) => x !== p.id) : [...c, p.id]); }} className="w-full py-2 rounded-full font-bold mb-2 cursor-pointer" style={{ background: "#FFD814", color: "#111" }}>{cart.includes(p.id) ? "✓ In cart" : "Add to cart"}</button>
            <a href={projectLink(p)} target="_blank" rel="noreferrer" className="block text-center py-2 rounded-full font-bold" style={{ background: OR, color: "#111" }}>{ok(p.demo) ? "Buy now — live demo" : "View source"}</a></div>
        </article>))}</div>
    </div>
  );
}

function Seller() {
  const { data: { profile } } = usePortfolioData();
  const socials = useSocials();
  return (
    <div className="grid md:grid-cols-[320px_1fr] gap-8 max-w-4xl">
      <div className="rounded-lg border p-5 self-start" style={box}><Avatar shape="circle" className="w-24 h-24 mb-3" /><h1 className="font-bold text-xl">{profile.fullName}</h1><p className="text-sm mb-2"><Stars /> 98% positive · 127 ratings</p><p className="text-sm text-white/65 mb-3">{profile.tagline}</p>
        <p className="text-sm">📍 {profile.location}</p>{ok(profile.phone) && <p className="text-sm">📞 {profile.phone}</p>}<p className="text-sm mb-3">✉ {profile.email}</p><div className="flex flex-wrap gap-2">{socials.map(([l, h]) => <a key={l} href={h} target="_blank" rel="noreferrer" className="text-xs px-3 py-1.5 rounded-full border" style={{ borderColor: "var(--border)" }}><SocialLabel name={l} size={13} /></a>)}</div></div>
      <div><h2 className="font-bold text-xl mb-1">Ask the seller a question</h2><p className="text-sm text-white/60 mb-4">Typically replies quickly · {profile.openTo}</p>
        <MailForm inputClass="w-full rounded border px-3 py-2.5 text-sm bg-transparent outline-none" btnClass="px-8 py-2.5 rounded-full font-bold cursor-pointer" btnStyle={{ background: "#FFD814", color: "#111" }} label="Send to seller" /></div>
    </div>
  );
}

export function AmazonPages() {
  const { page, openPage, switchCompany, openGame } = useApp();
  const { data: { profile } } = usePortfolioData();
  return (
    <div className="min-h-screen" style={{ background: "var(--bg)", color: "var(--text)" }}>
      <header className="sticky top-0 z-[200]">
        <div className="px-4 sm:px-6 py-2.5 flex items-center gap-4" style={{ background: "var(--accent-3)" }}>
          <button type="button" onClick={() => openPage("home")} className="cursor-pointer" aria-label="Home"><AmazonWordmark name={profile.firstName} /></button>
          <div className="flex-1" /><button type="button" onClick={openGame} title="Play Prime Dash" aria-label="Play Prime Dash" className="w-9 h-9 rounded bg-white/10 cursor-pointer">🎮</button>
          <button type="button" onClick={switchCompany} className="text-xs font-bold border border-white/50 text-white rounded px-3 py-2 cursor-pointer">↺ Switch</button>
        </div>
        <nav className="px-4 sm:px-6 py-2 flex gap-5 text-sm overflow-x-auto" style={{ background: "#232f3e" }}>
          {NAV.map((n) => <button key={n.label} type="button" onClick={() => openPage(n.page)} className="whitespace-nowrap pb-0.5 cursor-pointer" style={{ color: "#fff", borderBottom: page === n.page ? `2px solid ${OR}` : "2px solid transparent", opacity: page === n.page ? 1 : 0.75 }}>{n.label}</button>)}
        </nav>
      </header>
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8"><motion.div key={page} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        {page === "about" && <><About /><ThemeGallery place="about" /></>}{page === "skills" && <Specs />}{page === "projects" && <Shop />}{page === "contact" && <Seller />}
      </motion.div></main>
    </div>
  );
}
