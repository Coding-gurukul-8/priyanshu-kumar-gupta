"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { Avatar, ProjectThumb } from "@/components/shared/Avatar";
import { CountUp } from "@/components/shared/CountUp";
import { useMyList } from "@/lib/useMyList";
import { MailForm, useTechGroups } from "./common";
import { DetailLink } from "@/components/shared/DetailModal";
import { ThemeGallery } from "@/components/shared/ThemeGallery";
import { useThemePhotos } from "@/lib/useThemePhotos";
import { tileKey, tilePictureStyle, useTileImages } from "@/lib/useTileImages";
import { GRADS, HdBox, Ico, NF_GREEN, NF_RED as RED, NetflixHeader, NfCard, NfContactTiles, NfFooter, NfRow, Rated } from "@/components/shared/NetflixBits";

const PAGE_BG = "#141414";

/* ── About = the title page of a series ── */
function About() {
  const { data: { profile, education, stats, settings } } = usePortfolioData();
  const { openPage } = useApp();
  const { tileImg } = useTileImages();
  return (
    <>
      <section className="relative min-h-[78vh] flex items-end px-4 sm:px-14 pb-14 pt-32 overflow-hidden" style={{ background: "radial-gradient(ellipse at 75% 20%, rgba(229,9,20,.35), transparent 55%), linear-gradient(to top,#141414 4%,#140708 60%,#000)" }}>
        <div className="max-w-2xl relative z-10">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 text-xs font-bold tracking-[0.3em] mb-3 text-white/70"><span className="font-display text-2xl leading-none tracking-normal" style={{ color: RED }}>P</span>PORTFOLIO ORIGINAL</motion.p>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="font-display tracking-wide leading-[0.95] mb-4" style={{ fontSize: "clamp(3.2rem,11vw,7rem)" }}>{profile.fullName.toUpperCase()}</motion.h1>
          <div className="flex flex-wrap items-center gap-3 text-sm font-semibold mb-5">
            <span style={{ color: NF_GREEN }}>98% Match</span><span className="text-white/60">{new Date().getFullYear()}</span>
            <Rated /><span className="text-white/60">{profile.status}</span><HdBox />
          </div>
          {profile.bio.split("\n").map((l, i) => <p key={i} className="text-white/85 mb-2 max-w-xl">{l}</p>)}
          <div className="flex gap-3 mt-6">
            <button type="button" onClick={() => openPage("projects")} className="flex items-center gap-2.5 bg-white text-black font-bold px-6 sm:px-8 py-2.5 rounded-[4px] cursor-pointer hover:bg-white/75 transition-colors"><Ico n="play" size={22} />Play</button>
            <button type="button" onClick={() => openPage("contact")} className="flex items-center gap-2.5 font-bold px-6 sm:px-8 py-2.5 rounded-[4px] cursor-pointer hover:bg-[rgba(109,109,110,.55)] transition-colors" style={{ background: "rgba(109,109,110,.7)" }}><Ico n="info" size={22} />More info</button>
          </div>
        </div>
        <Avatar shape="rounded" className="hidden lg:block absolute right-14 bottom-14 w-64 aspect-[3/4]" />
      </section>

      {settings.sections.stats && stats.length > 0 && (
        <section className="px-4 sm:px-14 py-8">
          <h2 className="font-display text-[26px] tracking-wide mb-3">Top 10 numbers in India today</h2>
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
            {stats.map((s, i) => {
              const pic = tileImg(tileKey.stat(s.label));
              return (
              <div key={i} className="flex-none flex items-end">
                <span className="nf-outline" aria-hidden>{i + 1}</span>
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

      <section className="px-4 sm:px-14 py-10 grid lg:grid-cols-[1.4fr_0.6fr] gap-10">
        <div>
          <div className="flex items-end justify-between mb-3">
            <h2 className="font-display text-[26px] tracking-wide">Episodes</h2>
            <span className="text-sm text-white/55">Season 1 · Education</span>
          </div>
          <ol className="border-t border-white/15">
            {education.map((e, i) => (
              <li key={i} className="group flex gap-3 sm:gap-5 items-center py-4 px-2 sm:px-4 border-b border-white/15 hover:bg-white/[.06] transition-colors">
                <span className="font-display text-3xl text-white/45 w-7 sm:w-9 text-center shrink-0">{i + 1}</span>
                <span className="relative hidden sm:block w-[130px] aspect-video rounded-[3px] overflow-hidden shrink-0" style={{ background: GRADS[i % GRADS.length] }}>
                  {e.image ? <ProjectThumb title={e.school} image={e.image} className="w-full h-full" /> : <span className="absolute inset-0 grid place-items-center font-display text-2xl text-white/85">{e.school.split(" ").map((w) => w[0]).join("").slice(0, 3).toUpperCase()}</span>}
                </span>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold"><DetailLink edu={i} className="hover:underline">{e.degree}</DetailLink></h3>
                  <p className="text-sm text-white/60 mb-1">{e.school}</p>
                  {e.details && <p className="text-sm text-white/50 line-clamp-2 whitespace-pre-line">{e.details}</p>}
                </div>
                <div className="text-right text-sm text-white/60 shrink-0">{e.dates}{e.grade && <p className="font-bold" style={{ color: NF_GREEN }}>{e.grade}</p>}</div>
              </li>
            ))}
          </ol>
        </div>
        <dl className="text-sm space-y-3 leading-snug">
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
    <div className="pt-24 sm:pt-28 pb-16">
      <h1 className="font-display text-4xl sm:text-5xl tracking-wide px-4 sm:px-14 mb-6">Browse by category</h1>
      {skills.map((s, r) => (
        <div key={s.id} className="mb-6">
          <p className="text-sm text-white/55 px-4 sm:px-14 mb-1 max-w-2xl">{s.description}</p>
          <NfRow title={s.title}>
            {s.tags.map((t, i) => {
              /* your picture for this exact tile wins, then the skill group's picture, else the colour */
              const pic = tileImg(tileKey.tag(t)) || s.image;
              return (
                <div key={t} className="nf-genre flex-none w-44 h-28 rounded-[4px] p-3 flex items-end font-display text-2xl tracking-wide cursor-default" style={{ background: GRADS[(r + i) % GRADS.length], ...(pic ? tilePictureStyle(pic) : {}) }}>{t}</div>
              );
            })}
          </NfRow>
        </div>
      ))}
      <h2 className="font-display text-[26px] tracking-wide px-4 sm:px-14 mb-4 mt-4">Top picks for you</h2>
      <div className="px-4 sm:px-14 grid md:grid-cols-2 gap-x-10 gap-y-8">
        {groups.map(([cat, items]) => (
          <div key={cat}>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] mb-3" style={{ color: RED }}>{cat}</h3>
            {items.map((t) => (
              <div key={t.name} className="mb-3">
                <div className="flex justify-between text-sm mb-1"><span>{t.name}</span>{t.level != null && <span className="font-bold" style={{ color: NF_GREEN }}>{t.level}% Match</span>}</div>
                {t.level != null && <div className="h-1 bg-white/15 rounded"><motion.div className="h-full rounded" style={{ background: RED }} initial={{ width: 0 }} whileInView={{ width: `${t.level}%` }} viewport={{ once: true }} transition={{ duration: 1 }} /></div>}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── New Releases = browse grid with genre filter + sort; a card opens the More Info pop-up ── */
type Sort = "rec" | "az" | "new";
function Releases() {
  const { data: { projects } } = usePortfolioData();
  const [genre, setGenre] = useState("All");
  const [sort, setSort] = useState<Sort>("rec");
  const genres = useMemo(() => {
    const c = new Map<string, number>();
    projects.forEach((p) => p.tags.forEach((t) => c.set(t, (c.get(t) ?? 0) + 1)));
    return ["All", ...[...c.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([t]) => t)];
  }, [projects]);
  const shown = useMemo(() => {
    let l = projects.filter((p) => genre === "All" || p.tags.includes(genre));
    if (sort === "az") l = [...l].sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "new") l = [...l].sort((a, b) => (b.year ?? "").localeCompare(a.year ?? ""));
    return l;
  }, [projects, genre, sort]);
  return (
    <div className="pt-24 sm:pt-28 pb-16 px-4 sm:px-14">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-2">
        <h1 className="font-display text-4xl sm:text-5xl tracking-wide">New Releases</h1>
        <label className="flex items-center gap-2 text-sm text-white/60">Sort by
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="bg-black border border-white/40 text-white text-sm px-3 py-1.5 outline-none cursor-pointer">
            <option value="rec">Suggestions for you</option><option value="new">Year</option><option value="az">A to Z</option>
          </select>
        </label>
      </div>
      <p className="text-white/55 mb-5">{shown.length} {shown.length === 1 ? "title" : "titles"} · all streaming now</p>
      {genres.length > 2 && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-3 mb-4" role="group" aria-label="Genres">
          {genres.map((g) => (
            <button key={g} type="button" onClick={() => setGenre(g)} aria-pressed={genre === g} className="shrink-0 px-4 py-1.5 rounded-full text-[13px] font-semibold border cursor-pointer transition-colors"
              style={genre === g ? { background: "#fff", color: "#000", borderColor: "#fff" } : { borderColor: "rgba(255,255,255,.35)", color: "rgba(255,255,255,.8)" }}>{g}</button>
          ))}
        </div>
      )}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-1.5 gap-y-8 sm:gap-y-12 pb-24">
        {shown.map((p, i) => <NfCard key={p.id} p={p} variant="grid" index={i} />)}
      </div>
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
    <div className="pt-24 sm:pt-28 pb-16 px-4 sm:px-14">
      <h1 className="font-display text-4xl sm:text-5xl tracking-wide mb-2">Photos</h1>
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
  const { openPage } = useApp();
  const saved = projects.filter((p) => list.ids.includes(p.id));
  return (
    <div className="pt-24 sm:pt-28 pb-16 px-4 sm:px-14">
      <h1 className="font-display text-4xl sm:text-5xl tracking-wide mb-6">My List</h1>
      {saved.length === 0 ? (
        <div className="mb-12 max-w-md border border-dashed border-white/20 rounded p-6">
          <p className="text-white/60 mb-3">Nothing here yet. Tap <b>+</b> on any title to save it.</p>
          <button type="button" onClick={() => openPage("projects")} className="text-sm font-bold px-4 py-2 rounded-[4px] bg-white text-black cursor-pointer">Browse New Releases</button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-1.5 gap-y-8 sm:gap-y-12 pb-20 mb-6">
          {saved.map((p, i) => <NfCard key={p.id} p={p} variant="grid" index={i} />)}
        </div>
      )}
      <h2 className="font-display text-3xl tracking-wide mb-1">Who&apos;s watching?</h2>
      <p className="text-white/55 mb-6">Pick a profile to get in touch — {profile.availability.toLowerCase()}.</p>
      <div className="mb-12"><NfContactTiles /></div>
      <div className="max-w-lg">
        <h3 className="font-display text-2xl tracking-wide mb-3">Send a message</h3>
        <MailForm inputClass="w-full bg-[#333] rounded-[4px] px-4 py-3 text-sm outline-none focus:bg-[#454545]" btnClass="px-8 py-3 rounded-[4px] font-bold cursor-pointer" btnStyle={{ background: RED }} />
      </div>
    </div>
  );
}

export function NetflixPages() {
  const { page } = useApp();
  const list = useMyList();
  return (
    <div className="min-h-screen text-white" style={{ background: PAGE_BG }}>
      <NetflixHeader />
      <AnimatePresence mode="wait">
        <motion.div key={page} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
          {page === "about" && <><About /><ThemeGallery place="about" /></>}
          {page === "skills" && <Categories />}
          {page === "projects" && <Releases />}
          {page === "photos" && <Photos />}
          {page === "contact" && <MyList list={list} />}
        </motion.div>
      </AnimatePresence>
      <NfFooter />
    </div>
  );
}
