"use client";

import { FormEvent, ReactNode, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { SitePage } from "@/lib/types";
import { Avatar, ProjectThumb } from "./Avatar";
import { Reveal } from "./Reveal";
import { CountUp } from "./CountUp";

/* One set of full pages, re-skinned by the active [data-theme] CSS variables, so
   every company shows About / Skills / Projects / Contact as its own page. */

const ok = (u?: string | null) => !!u && u.trim() !== "" && u.trim() !== "#";
const card = { borderColor: "var(--border)", background: "var(--surface)" } as const;
const muted = { color: "var(--text-muted)" } as const;
const TABS: { id: SitePage; label: string }[] = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact" },
];

function PageHead({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <div className="mb-10 max-w-2xl">
      <p className="text-xs font-bold tracking-[0.16em] uppercase mb-2" style={{ color: "var(--accent)" }}>{eyebrow}</p>
      <h1 className="font-display font-bold" style={{ fontSize: "clamp(2rem,5vw,3rem)" }}>{title}</h1>
      {sub && <p className="mt-3" style={muted}>{sub}</p>}
    </div>
  );
}

function Chip({ children }: { children: ReactNode }) {
  return <span className="text-[11px] font-bold px-2.5 py-1 rounded-full border" style={{ borderColor: "var(--border)", ...muted }}>{children}</span>;
}

function StatsRow() {
  const { data: { stats, settings } } = usePortfolioData();
  if (!settings.sections.stats || !stats.length) return null;
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-14">
      {stats.map((s, i) => (
        <Reveal key={i} delay={i * 0.06} className="rounded-[var(--radius)] border p-6 text-center" style={card}>
          <p className="font-display font-bold text-4xl mb-1" style={{ color: "var(--accent)" }}><CountUp value={s.value} /></p>
          <p className="text-xs font-bold uppercase tracking-wider" style={muted}>{s.label}</p>
        </Reveal>
      ))}
    </div>
  );
}

/* ── ABOUT ──────────────────────────────────────────────────────────────── */
function AboutPage() {
  const { data: { profile, education, experience, achievements, settings } } = usePortfolioData();
  const [open, setOpen] = useState<number | null>(0);
  const facts = [
    ["Based in", profile.location], ["Currently", profile.status], ["Focus", profile.focus],
    ["Open to", profile.openTo], ["Languages", profile.languages], ["Interests", profile.interests.join(" · ")],
  ].filter(([, v]) => v);
  return (
    <>
      <PageHead eyebrow="About" title={profile.fullName} sub={profile.role} />
      <div className="grid md:grid-cols-[0.8fr_1.2fr] gap-10 mb-14">
        <Reveal><Avatar shape="rounded" className="w-full aspect-[4/5] max-w-sm" /></Reveal>
        <Reveal delay={0.08}>
          {profile.bio.split("\n").map((l, i) => <p key={i} className="text-lg mb-3 leading-relaxed">{l}</p>)}
          {profile.bioSecondary && <p className="mt-6 leading-relaxed" style={muted}>{profile.bioSecondary}</p>}
          <dl className="mt-8 grid sm:grid-cols-2 gap-x-8 gap-y-3 text-sm">
            {facts.map(([k, v]) => (
              <div key={k} className="border-b pb-2" style={{ borderColor: "var(--border)" }}>
                <dt className="text-[11px] font-bold uppercase tracking-wider" style={muted}>{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>

      <StatsRow />

      {education.length > 0 && (
        <section className="mb-14">
          <h2 className="font-display font-bold text-2xl mb-5">Education</h2>
          <div className="space-y-3">
            {education.map((e, i) => (
              <div key={i} className="rounded-[var(--radius)] border overflow-hidden" style={card}>
                <button type="button" onClick={() => setOpen(open === i ? null : i)} className="w-full text-left p-5 flex items-start justify-between gap-4 cursor-pointer">
                  <div>
                    <h3 className="font-bold">{e.degree}</h3>
                    <p className="text-sm" style={muted}>{e.school} · {e.dates}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    {e.grade && <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: "var(--accent)", color: "var(--accent-contrast)" }}>{e.grade}</span>}
                    <span style={muted}>{open === i ? "−" : "+"}</span>
                  </div>
                </button>
                <AnimatePresence initial={false}>
                  {open === i && e.details && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      <p className="px-5 pb-5 text-sm whitespace-pre-line leading-relaxed" style={muted}>{e.details}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </section>
      )}

      {settings.sections.experience && experience.length > 0 && (
        <section className="mb-14">
          <h2 className="font-display font-bold text-2xl mb-5">Experience</h2>
          <div className="space-y-3">
            {experience.map((x, i) => (
              <div key={i} className="rounded-[var(--radius)] border p-5" style={card}>
                <h3 className="font-bold">{x.role}</h3>
                <p className="text-sm mb-2" style={muted}>{x.org} · {x.dates}</p>
                <p className="text-sm" style={muted}>{x.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {settings.sections.achievements && achievements.length > 0 && (
        <section className="mb-14">
          <h2 className="font-display font-bold text-2xl mb-5">Achievements</h2>
          <div className="grid md:grid-cols-2 gap-3">
            {achievements.map((a, i) => (
              <div key={i} className="rounded-[var(--radius)] border p-5" style={card}>
                <h3 className="font-bold">{a.title}</h3>
                <p className="text-xs mb-1" style={muted}>{[a.issuer, a.date].filter(Boolean).join(" · ")}</p>
                <p className="text-sm" style={muted}>{a.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

/* ── SKILLS ─────────────────────────────────────────────────────────────── */
function SkillsPage() {
  const { data: { skills, techStack, settings } } = usePortfolioData();
  const groups = useMemo(() => {
    const m = new Map<string, typeof techStack>();
    techStack.forEach((t) => m.set(t.category, [...(m.get(t.category) ?? []), t]));
    return [...m.entries()];
  }, [techStack]);
  return (
    <>
      <PageHead eyebrow="Skills" title="What I work with" sub="Areas of focus first, then the tools I reach for — with an honest level for each." />
      <div className="grid md:grid-cols-3 gap-4 mb-14">
        {skills.map((s, i) => (
          <Reveal key={s.id} delay={i * 0.07} className="rounded-[var(--radius)] border p-6" style={card}>
            <h3 className="font-display font-bold text-xl mb-2">{s.title}</h3>
            <p className="text-sm mb-4" style={muted}>{s.description}</p>
            <div className="flex flex-wrap gap-1.5">{s.tags.map((t) => <Chip key={t}>{t}</Chip>)}</div>
          </Reveal>
        ))}
      </div>

      {settings.sections.techStack && groups.length > 0 && (
        <section className="mb-14">
          <h2 className="font-display font-bold text-2xl mb-5">Tech stack</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {groups.map(([cat, items]) => (
              <Reveal key={cat} className="rounded-[var(--radius)] border p-5" style={card}>
                <h3 className="text-xs font-bold uppercase tracking-wider mb-4" style={{ color: "var(--accent)" }}>{cat}</h3>
                <div className="space-y-3">
                  {items.map((t) => (
                    <div key={t.name}>
                      <div className="flex justify-between text-sm mb-1"><span className="font-medium">{t.name}</span>{t.level != null && <span style={muted}>{t.level}%</span>}</div>
                      {t.level != null && (
                        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "var(--border)" }}>
                          <motion.div className="h-full rounded-full" style={{ background: "var(--accent)" }} initial={{ width: 0 }} whileInView={{ width: `${t.level}%` }} viewport={{ once: true }} transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      )}
      <StatsRow />
    </>
  );
}

/* ── PROJECTS ───────────────────────────────────────────────────────────── */
function ProjectsPage() {
  const { data: { projects } } = usePortfolioData();
  const [q, setQ] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  const topTags = useMemo(() => {
    const c = new Map<string, number>();
    projects.forEach((p) => p.tags.forEach((t) => c.set(t, (c.get(t) ?? 0) + 1)));
    return [...c.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([t]) => t);
  }, [projects]);
  const list = projects.filter((p) => {
    const s = q.toLowerCase().trim();
    const hit = !s || [p.title, p.description, ...p.tags, ...(p.highlights ?? [])].join(" ").toLowerCase().includes(s);
    return hit && (!tag || p.tags.includes(tag));
  });
  return (
    <>
      <PageHead eyebrow="Projects" title="Things I've built" sub={`${projects.length} projects — each with what I owned, how it works, and where to see it.`} />
      <div className="flex flex-wrap items-center gap-3 mb-8">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search projects, tech, features…" className="flex-1 min-w-[220px] px-4 py-2.5 rounded-full border text-sm outline-none bg-transparent" style={{ borderColor: "var(--border)" }} />
        <div className="flex flex-wrap gap-1.5">
          {topTags.map((t) => (
            <button key={t} type="button" onClick={() => setTag(tag === t ? null : t)} className="text-[11px] font-bold px-3 py-1.5 rounded-full border cursor-pointer"
              style={tag === t ? { background: "var(--accent)", color: "var(--accent-contrast)", borderColor: "var(--accent)" } : { borderColor: "var(--border)", ...muted }}>{t}</button>
          ))}
        </div>
      </div>
      <div className="space-y-8">
        {list.map((p, i) => (
          <Reveal key={p.id} className="grid md:grid-cols-[0.8fr_1.2fr] gap-6 rounded-[var(--radius)] border overflow-hidden" style={card}>
            <ProjectThumb title={p.title.trim()} image={p.image} className={`min-h-[220px] ${i % 2 ? "md:order-2" : ""}`} />
            <div className="p-6">
              <p className="text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: "var(--accent)" }}>{[p.role?.trim(), p.year, p.status].filter(Boolean).join(" · ")}</p>
              <h2 className="font-display font-bold text-2xl mb-2">{p.title.trim()}</h2>
              <p className="text-sm mb-4" style={muted}>{p.description}</p>
              {(p.highlights ?? []).length > 0 && (
                <ul className="space-y-1.5 text-sm mb-4 list-disc pl-5" style={muted}>
                  {p.highlights!.map((h, k) => <li key={k}>{h}</li>)}
                </ul>
              )}
              <div className="flex flex-wrap gap-1.5 mb-5">{p.tags.map((t) => <Chip key={t}>{t}</Chip>)}</div>
              <div className="flex flex-wrap gap-3">
                {ok(p.demo) && <a href={p.demo} target="_blank" rel="noreferrer" className="px-5 py-2.5 rounded-full text-sm font-bold" style={{ background: "var(--accent)", color: "var(--accent-contrast)" }}>Live demo ↗</a>}
                {ok(p.github || p.link) && <a href={p.github || p.link} target="_blank" rel="noreferrer" className="px-5 py-2.5 rounded-full text-sm font-bold border" style={{ borderColor: "var(--border)" }}>Source code ↗</a>}
              </div>
            </div>
          </Reveal>
        ))}
        {list.length === 0 && <p className="text-center py-16" style={muted}>No projects match “{q}”.</p>}
      </div>
    </>
  );
}

/* ── CONTACT ────────────────────────────────────────────────────────────── */
function ContactPage() {
  const { data: { profile } } = usePortfolioData();
  const [f, setF] = useState({ name: "", email: "", message: "" });
  const links = [
    ["GitHub", profile.socials.github], ["LinkedIn", profile.socials.linkedin], ["Twitter / X", profile.socials.twitter],
    ["Instagram", profile.socials.instagram], ["LeetCode", profile.socials.leetcode], ["Kaggle", profile.socials.kaggle],
    ["YouTube", profile.socials.youtube], ["Website", profile.socials.website],
  ].filter(([, h]) => ok(h));
  function submit(e: FormEvent) {
    e.preventDefault();
    const subject = encodeURIComponent(`Portfolio message from ${f.name || "a visitor"}`);
    const body = encodeURIComponent(`${f.message}\n\n— ${f.name}${f.email ? ` (${f.email})` : ""}`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  }
  const input = "w-full px-4 py-3 rounded-[var(--radius)] border bg-transparent text-sm outline-none";
  return (
    <>
      <PageHead eyebrow="Contact" title="Let's talk" sub={profile.availability} />
      <div className="grid md:grid-cols-[0.8fr_1.2fr] gap-10">
        <Reveal className="rounded-[var(--radius)] border p-6" style={card}>
          <Avatar shape="rounded" className="w-full aspect-square mb-5" />
          <h2 className="font-display font-bold text-xl">{profile.fullName}</h2>
          <p className="text-sm mb-4" style={muted}>{profile.role}</p>
          <ul className="space-y-2 text-sm">
            {ok(profile.email) && <li><span style={muted}>Email · </span><a className="underline" href={`mailto:${profile.email}`}>{profile.email}</a></li>}
            {ok(profile.phone) && <li><span style={muted}>Phone · </span><a className="underline" href={`tel:${profile.phone}`}>{profile.phone}</a></li>}
            {ok(profile.location) && <li><span style={muted}>Location · </span>{profile.location}</li>}
          </ul>
          <div className="flex flex-wrap gap-2 mt-5">
            {links.map(([l, h]) => <a key={l} href={h} target="_blank" rel="noreferrer" className="text-xs font-bold px-3 py-1.5 rounded-full border" style={{ borderColor: "var(--border)" }}>{l} ↗</a>)}
          </div>
          {ok(profile.resumeUrl) && <a href={profile.resumeUrl!} target="_blank" rel="noreferrer" className="block mt-5 text-center py-2.5 rounded-full text-sm font-bold" style={{ background: "var(--accent)", color: "var(--accent-contrast)" }}>Download résumé</a>}
        </Reveal>
        <Reveal delay={0.08}>
          {profile.tagline && <p className="font-display text-2xl mb-3">{profile.tagline}</p>}
          <p className="mb-6 text-sm" style={muted}>Open to {profile.openTo.toLowerCase()}. Send a note — it opens in your mail app.</p>
          <form onSubmit={submit} className="space-y-3">
            <input required className={input} style={{ borderColor: "var(--border)" }} placeholder="Your name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
            <input type="email" className={input} style={{ borderColor: "var(--border)" }} placeholder="Your email (optional)" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
            <textarea required rows={6} className={input} style={{ borderColor: "var(--border)" }} placeholder="Message" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />
            <button type="submit" className="px-7 py-3 rounded-full font-bold cursor-pointer" style={{ background: "var(--accent)", color: "var(--accent-contrast)" }}>Send message</button>
          </form>
        </Reveal>
      </div>
    </>
  );
}

/* ── HOST ───────────────────────────────────────────────────────────────── */
export function SectionPages() {
  const { page, openPage, switchCompany, openGame } = useApp();
  const { data: { profile } } = usePortfolioData();
  return (
    <div className="min-h-screen" style={{ background: "var(--bg)", color: "var(--text)", fontFamily: "var(--font-body)" }}>
      <header className="sticky top-0 z-[200] border-b backdrop-blur" style={{ borderColor: "var(--border)", background: "color-mix(in srgb, var(--bg) 88%, transparent)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-3">
          <button type="button" onClick={() => openPage("home")} className="font-display font-bold text-lg cursor-pointer whitespace-nowrap" aria-label="Back to home">← {profile.firstName}</button>
          <nav className="flex-1 flex items-center justify-center gap-1 sm:gap-2 overflow-x-auto">
            {TABS.map((t) => (
              <button key={t.id} type="button" onClick={() => openPage(t.id)} className="px-3 py-1.5 rounded-full text-sm font-semibold cursor-pointer"
                style={page === t.id ? { background: "var(--accent)", color: "var(--accent-contrast)" } : muted}>{t.label}</button>
            ))}
          </nav>
          <button type="button" onClick={openGame} className="hidden sm:flex w-9 h-9 rounded-full items-center justify-center border cursor-pointer" style={{ borderColor: "var(--border)" }} aria-label="Play game">🎮</button>
          <button type="button" onClick={switchCompany} className="text-xs font-bold border rounded-full px-4 py-2 cursor-pointer whitespace-nowrap" style={{ borderColor: "var(--text-muted)" }}>↺ Switch</button>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <AnimatePresence mode="wait">
          <motion.div key={page} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            {page === "about" && <AboutPage />}
            {page === "skills" && <SkillsPage />}
            {page === "projects" && <ProjectsPage />}
            {page === "contact" && <ContactPage />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
