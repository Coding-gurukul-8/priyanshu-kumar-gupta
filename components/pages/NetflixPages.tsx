"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { Project, SitePage } from "@/lib/types";
import { Avatar, ProjectThumb } from "@/components/shared/Avatar";
import { CountUp } from "@/components/shared/CountUp";
import { useMyList } from "@/lib/useMyList";
import { MailForm, ok, projectLink, stripName, useSocials, useTechGroups } from "./common";
import { DetailLink } from "@/components/shared/DetailModal";
import { SocialIcon, SocialLabel } from "@/components/shared/SocialIcon";
import { ThemeGallery } from "@/components/shared/ThemeGallery";
import { useThemePhotos } from "@/lib/useThemePhotos";
import { tileKey, tilePictureStyle, useTileImages } from "@/lib/useTileImages";

const RED = "#E50914";
/* Netflix's own labels: About · Categories · New Releases · My List */
const NAV: { label: string; page: SitePage }[] = [
  { label: "About", page: "about" },
  { label: "Categories", page: "skills" },
  { label: "New Releases", page: "projects" },
  { label: "Photos", page: "photos" },
  { label: "My List", page: "contact" },
];
const GRADS = ["linear-gradient(135deg,#e50914,#4a0207)", "linear-gradient(135deg,#1f6feb,#0b1b3d)", "linear-gradient(135deg,#8e44ad,#2c0f3a)", "linear-gradient(135deg,#e67e22,#4a2300)", "linear-gradient(135deg,#16a085,#06332b)"];

/* ── About = the title page of a series ── */
function About() {
  const { data: { profile, education, stats, settings } } = usePortfolioData();
  const { openPage } = useApp();
  const { tileImg } = useTileImages();
  return (
    <>
      <section className="relative min-h-[78vh] flex items-end px-6 sm:px-12 pb-16 pt-32" style={{ background: "radial-gradient(ellipse at 75% 20%, rgba(229,9,20,.35), transparent 55%), linear-gradient(to top,#000 4%,#140708 60%,#000)" }}>
        <div className="max-w-2xl">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs font-bold tracking-[0.3em] mb-3" style={{ color: RED }}>P  PORTFOLIO ORIGINAL</motion.p>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="font-display tracking-wide leading-[0.95] mb-4" style={{ fontSize: "clamp(3.2rem,11vw,7rem)" }}>{profile.fullName.toUpperCase()}</motion.h1>
          <div className="flex flex-wrap items-center gap-3 text-sm font-semibold mb-5">
            <span className="text-[#46d369]">98% Match</span><span className="text-white/60">2026</span>
            <span className="border border-white/40 px-1.5 text-xs">A+</span><span className="text-white/60">{profile.status}</span>
            <span className="border border-white/40 px-1.5 text-xs">HD</span>
          </div>
          {profile.bio.split("\n").map((l, i) => <p key={i} className="text-white/85 mb-2 max-w-xl">{l}</p>)}
          <div className="flex gap-3 mt-6">
            <button type="button" onClick={() => openPage("projects")} className="bg-white text-black font-bold px-7 py-3 rounded cursor-pointer">▶ Play</button>
            <button type="button" onClick={() => openPage("contact")} className="bg-white/25 font-bold px-7 py-3 rounded cursor-pointer">ⓘ More info</button>
          </div>
        </div>
        <Avatar shape="rounded" className="hidden lg:block absolute right-12 bottom-16 w-64 aspect-[3/4]" />
      </section>

      {settings.sections.stats && stats.length > 0 && (
        <section className="px-6 sm:px-12 py-10">
          <h2 className="font-display text-2xl tracking-wide mb-4">Top 10 numbers in India today</h2>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {stats.map((s, i) => {
              const pic = tileImg(tileKey.stat(s.label));
              return (
              <div key={i} className="flex-none flex items-end">
                <span className="font-display leading-none -mr-3 select-none" style={{ fontSize: "9rem", color: "#000", WebkitTextStroke: "3px #595959" }}>{i + 1}</span>
                <div className="relative z-10 w-40 h-52 rounded p-4 flex flex-col justify-end" style={{ background: GRADS[i % GRADS.length], ...(pic ? tilePictureStyle(pic) : {}) }}>
                  <p className="font-display text-5xl"><CountUp value={s.value} /></p>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-white/80">{s.label}</p>
                </div>
              </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="px-6 sm:px-12 py-10 grid lg:grid-cols-[1.4fr_0.6fr] gap-10">
        <div>
          <h2 className="font-display text-2xl tracking-wide mb-4">Episodes · Education</h2>
          <ol className="divide-y divide-white/10 border-y border-white/10">
            {education.map((e, i) => (
              <li key={i} className="flex gap-5 items-start py-5">
                <span className="font-display text-3xl text-white/40 w-8">{i + 1}</span>
                <div className="flex-1"><h3 className="font-bold"><DetailLink edu={i} className="hover:underline">{e.degree}</DetailLink></h3><p className="text-sm text-white/60 mb-1">{e.school}</p>
                  {e.details && <p className="text-sm text-white/55 line-clamp-3 whitespace-pre-line">{e.details}</p>}</div>
                <div className="text-right text-sm text-white/60 shrink-0">{e.dates}{e.grade && <p className="text-[#46d369] font-bold">{e.grade}</p>}</div>
              </li>
            ))}
          </ol>
        </div>
        <dl className="text-sm space-y-3">
          {[["Based in", profile.location], ["Genres", profile.focus], ["Languages", profile.languages], ["Open to", profile.openTo], ["Interests", profile.interests.join(", ")]].map(([k, v]) => v && (
            <div key={k}><dt className="text-white/45 inline">{k}: </dt><dd className="inline">{v}</dd></div>
          ))}
        </dl>
      </section>
    </>
  );
}

/* ── Categories = genre rows ── */
function Categories() {
  const { data: { skills } } = usePortfolioData();
  const groups = useTechGroups();
  const { tileImg } = useTileImages();
  return (
    <div className="pt-28 pb-16">
      <h1 className="font-display text-5xl tracking-wide px-6 sm:px-12 mb-8">Browse by category</h1>
      {skills.map((s, r) => (
        <section key={s.id} className="mb-10">
          <h2 className="font-display text-2xl tracking-wide px-6 sm:px-12 mb-1">{s.title}</h2>
          <p className="text-sm text-white/55 px-6 sm:px-12 mb-3 max-w-2xl">{s.description}</p>
          <div className="flex gap-3 overflow-x-auto px-6 sm:px-12 pb-3">
            {s.tags.map((t, i) => {
              /* your picture for this exact tile wins, then the skill group's picture, else the colour */
              const pic = tileImg(tileKey.tag(t)) || s.image;
              return (
                <motion.div key={t} whileHover={{ scale: 1.08, y: -4 }} className="flex-none w-44 h-28 rounded p-3 flex items-end font-display text-2xl tracking-wide cursor-default" style={{ background: GRADS[(r + i) % GRADS.length], ...(pic ? tilePictureStyle(pic) : {}) }}>{t}</motion.div>
              );
            })}
          </div>
        </section>
      ))}
      <h2 className="font-display text-2xl tracking-wide px-6 sm:px-12 mb-4 mt-4">Top picks for you</h2>
      <div className="px-6 sm:px-12 grid md:grid-cols-2 gap-x-10 gap-y-8">
        {groups.map(([cat, items]) => (
          <div key={cat}>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] mb-3" style={{ color: RED }}>{cat}</h3>
            {items.map((t) => (
              <div key={t.name} className="mb-3">
                <div className="flex justify-between text-sm mb-1"><span>{t.name}</span><span className="text-[#46d369] font-bold">{t.level ?? 100}% Match</span></div>
                <div className="h-1 bg-white/15 rounded"><motion.div className="h-full rounded" style={{ background: RED }} initial={{ width: 0 }} whileInView={{ width: `${t.level ?? 100}%` }} viewport={{ once: true }} transition={{ duration: 1 }} /></div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── New Releases = poster grid + title modal ── */
function Releases({ list }: { list: ReturnType<typeof useMyList> }) {
  const { data: { projects } } = usePortfolioData();
  const [sel, setSel] = useState<Project | null>(null);
  return (
    <div className="pt-28 pb-16 px-6 sm:px-12">
      <h1 className="font-display text-5xl tracking-wide mb-2">New Releases</h1>
      <p className="text-white/55 mb-8">{projects.length} titles · all streaming now</p>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {projects.map((p, i) => (
          <motion.button key={p.id} type="button" onClick={() => setSel(p)} whileHover={{ scale: 1.04, zIndex: 5 }} className="relative aspect-[16/10] rounded overflow-hidden text-left cursor-pointer" style={{ background: GRADS[i % GRADS.length] }}>
            {p.image ? <ProjectThumb title={stripName(p.title)} image={p.image} className="absolute inset-0 opacity-60" /> : null}
            <span className="absolute top-2 left-2 text-[10px] font-bold px-1.5 py-0.5 rounded" style={{ background: RED }}>NEW</span>
            <span className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/90 to-transparent font-bold text-sm">{stripName(p.title).split("—")[0]}</span>
          </motion.button>
        ))}
      </div>
      <AnimatePresence>
        {sel && (
          <motion.div className="fixed inset-0 z-[400] bg-black/75 overflow-y-auto p-4 sm:p-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSel(null)}>
            <motion.div initial={{ y: 40, scale: 0.96 }} animate={{ y: 0, scale: 1 }} exit={{ y: 40 }} onClick={(e) => e.stopPropagation()} className="max-w-3xl mx-auto bg-[#181818] rounded-lg overflow-hidden">
              <div className="relative h-64"><ProjectThumb title={stripName(sel.title)} image={sel.image} className="absolute inset-0" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#181818] to-transparent" />
                <button type="button" onClick={() => setSel(null)} className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/70 cursor-pointer" aria-label="Close">✕</button>
                <div className="absolute bottom-5 left-6 right-6">
                  <h2 className="font-display text-4xl tracking-wide mb-3">{stripName(sel.title)}</h2>
                  <div className="flex gap-3 flex-wrap">
                    <a href={projectLink(sel)} target="_blank" rel="noreferrer" className="bg-white text-black font-bold px-6 py-2.5 rounded">▶ {ok(sel.demo) ? "Watch live" : "Watch the build"}</a>
                    <button type="button" onClick={() => list.toggle(sel.id)} className="border border-white/50 font-bold px-5 py-2.5 rounded cursor-pointer">{list.ids.includes(sel.id) ? "✓ In My List" : "+ My List"}</button>
                    {ok(sel.github) && <a href={sel.github} target="_blank" rel="noreferrer" className="border border-white/50 font-bold px-5 py-2.5 rounded"><SocialLabel name="GitHub" label="Source" /></a>}
                  </div>
                </div>
              </div>
              <div className="p-6 grid md:grid-cols-[1.6fr_1fr] gap-6 text-sm">
                <div><p className="text-[#46d369] font-bold mb-2">New · {sel.year} · {sel.status}</p><p className="mb-4">{sel.description}</p>
                  <ul className="list-disc pl-5 space-y-1.5 text-white/70">{(sel.highlights ?? []).map((h, k) => <li key={k}>{h}</li>)}</ul></div>
                <div className="text-white/60 space-y-2"><p><span className="text-white/40">Role: </span>{sel.role?.trim()}</p><p><span className="text-white/40">Genres: </span>{sel.tags.join(", ")}</p></div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Photos = a "Moments" poster wall with a title-card style viewer ── */
function Photos() {
  const { gallery, main } = useThemePhotos();
  const [open, setOpen] = useState<number | null>(null);
  const remote = (u: string) => /^(https?:|data:)/.test(u);
  const all = [...(main ? [{ src: main, caption: "Main profile" }] : []), ...gallery];
  useEffect(() => {
    if (open === null) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      else if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % all.length));
      else if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i - 1 + all.length) % all.length));
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, all.length]);
  return (
    <div className="pt-28 pb-16 px-6 sm:px-12">
      <h1 className="font-display text-5xl tracking-wide mb-2">Photos</h1>
      <p className="text-white/55 mb-8">{all.length ? `${all.length} moments · tap a poster to view` : "No photos yet."}</p>
      {all.length === 0 ? (
        <p className="text-white/55 max-w-md">Add pictures in <b>/edit → Photos → Netflix</b> and they will show up here as a poster wall.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {all.map((p, i) => (
            <motion.button key={i} type="button" onClick={() => setOpen(i)} whileHover={{ scale: 1.05, zIndex: 5 }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 10) * 0.04 }}
              className="relative aspect-[2/3] rounded overflow-hidden cursor-pointer text-left" style={{ background: GRADS[i % GRADS.length] }}>
              <Image src={p.src} alt={p.caption || "Photo"} fill sizes="(max-width:640px) 50vw, 20vw" className="object-cover" unoptimized={remote(p.src)} />
              {p.caption && <span className="absolute inset-x-0 bottom-0 p-3 text-sm font-bold bg-gradient-to-t from-black/90 to-transparent">{p.caption}</span>}
            </motion.button>
          ))}
        </div>
      )}
      <AnimatePresence>
        {open !== null && all[open] && (
          <motion.div className="fixed inset-0 z-[400] bg-black/90 grid place-items-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)}>
            <motion.figure initial={{ scale: 0.92, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }} onClick={(e) => e.stopPropagation()} className="relative w-full max-w-3xl">
              <div className="relative w-full h-[75vh]">
                <Image src={all[open].src} alt={all[open].caption || "Photo"} fill sizes="900px" className="object-contain" unoptimized={remote(all[open].src)} />
              </div>
              {all[open].caption && <figcaption className="text-center mt-3 font-bold">{all[open].caption}</figcaption>}
              <button type="button" onClick={() => setOpen(null)} aria-label="Close" className="absolute top-2 right-2 w-9 h-9 rounded-full bg-black/70 cursor-pointer">✕</button>
              {all.length > 1 && <>
                <button type="button" onClick={() => setOpen((open - 1 + all.length) % all.length)} aria-label="Previous" className="absolute left-2 top-1/2 w-10 h-10 rounded-full bg-black/70 cursor-pointer">‹</button>
                <button type="button" onClick={() => setOpen((open + 1) % all.length)} aria-label="Next" className="absolute right-2 top-1/2 w-10 h-10 rounded-full bg-black/70 cursor-pointer">›</button>
              </>}
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── My List = saved titles + who's watching (contact) ── */
function MyList({ list }: { list: ReturnType<typeof useMyList> }) {
  const { data: { profile, projects } } = usePortfolioData();
  const socials = useSocials();
  const saved = projects.filter((p) => list.ids.includes(p.id));
  const { tileImg } = useTileImages();
  return (
    <div className="pt-28 pb-16 px-6 sm:px-12">
      <h1 className="font-display text-5xl tracking-wide mb-6">My List</h1>
      {saved.length === 0 ? <p className="text-white/55 mb-12">Nothing here yet. Open a title in New Releases and press “+ My List”.</p> : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-12">
          {saved.map((p, i) => (
            <div key={p.id} className="relative aspect-[16/10] rounded overflow-hidden p-3 flex items-end" style={{ background: GRADS[i % GRADS.length] }}>
              <span className="font-bold text-sm">{stripName(p.title).split("—")[0]}</span>
              <button type="button" onClick={() => list.toggle(p.id)} className="absolute top-2 right-2 text-xs bg-black/60 px-2 py-1 rounded cursor-pointer">Remove</button>
            </div>
          ))}
        </div>
      )}
      <h2 className="font-display text-3xl tracking-wide mb-1">Who&apos;s watching?</h2>
      <p className="text-white/55 mb-6">Pick a profile to get in touch — {profile.availability.toLowerCase()}.</p>
      <div className="flex flex-wrap gap-6 mb-12">
        {[{ l: "Email", h: `mailto:${profile.email}`, c: GRADS[0] }, ...(ok(profile.phone) ? [{ l: "Call", h: `tel:${profile.phone}`, c: GRADS[3] }] : []), ...socials.map(([l, h], i) => ({ l, h, c: GRADS[(i + 1) % GRADS.length] }))].map((x) => (
          <motion.a key={x.l} href={x.h} target={x.h.startsWith("http") ? "_blank" : undefined} rel="noreferrer" whileHover={{ scale: 1.08 }} className="w-28 text-center">
            <div className="w-28 h-28 rounded grid place-items-center text-3xl font-display mb-2" style={{ background: x.c, ...(tileImg(tileKey.contact(x.l)) ? tilePictureStyle(tileImg(tileKey.contact(x.l))!) : {}) }}>{tileImg(tileKey.contact(x.l)) ? null : ["Email", "Call"].includes(x.l) ? x.l[0] : <SocialIcon name={x.l} size={36} />}</div>
            <span className="text-sm text-white/70">{x.l}</span>
          </motion.a>
        ))}
      </div>
      <div className="max-w-lg">
        <h3 className="font-display text-2xl tracking-wide mb-3">Send a message</h3>
        <MailForm inputClass="w-full bg-[#333] rounded px-4 py-3 text-sm outline-none" btnClass="px-8 py-3 rounded font-bold cursor-pointer" btnStyle={{ background: RED }} />
      </div>
    </div>
  );
}

export function NetflixPages() {
  const { page, openPage, switchCompany, openGame } = useApp();
  const { data: { profile } } = usePortfolioData();
  const list = useMyList();
  return (
    <div className="min-h-screen bg-black text-white">
      <nav className="fixed top-0 inset-x-0 z-[300] px-6 sm:px-12 py-3 sm:py-4 flex flex-wrap sm:flex-nowrap items-center gap-x-4 gap-y-2 sm:gap-8" style={{ background: "linear-gradient(to bottom,rgba(0,0,0,.92),rgba(0,0,0,0))" }}>
        <button type="button" onClick={() => openPage("home")} className="font-display text-3xl tracking-wide cursor-pointer mr-auto sm:mr-0" style={{ color: RED }} aria-label="Home">{profile.firstName.toUpperCase()}</button>
        <div className="order-last w-full sm:order-none sm:w-auto sm:flex-1 flex items-center gap-5 text-sm font-semibold overflow-x-auto">
          {NAV.map((n) => (
            <button key={n.label} type="button" onClick={() => openPage(n.page)} className="whitespace-nowrap cursor-pointer transition-colors" style={{ color: page === n.page ? "#fff" : "rgba(255,255,255,.65)", fontWeight: page === n.page ? 800 : 500 }}>{n.label}</button>
          ))}
        </div>
        <button type="button" onClick={openGame} className="hidden sm:block text-xs font-bold border border-white/25 rounded px-3 py-2 cursor-pointer">🎮 Binge Run</button>
        <button type="button" onClick={switchCompany} className="text-xs font-bold border border-white/50 rounded px-3 py-2 cursor-pointer">↺ Switch</button>
      </nav>
      <AnimatePresence mode="wait">
        <motion.div key={page} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
          {page === "about" && <><About /><ThemeGallery place="about" /></>}
          {page === "skills" && <Categories />}
          {page === "projects" && <Releases list={list} />}
          {page === "photos" && <Photos />}
          {page === "contact" && <MyList list={list} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
