"use client";

import { FormEvent, ReactNode, useState } from "react";
import { motion } from "framer-motion";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { ExperienceItem } from "@/lib/types";
import { ProjectThumb } from "./Avatar";
import { DetailLink } from "./DetailModal";
import { SocialLabel } from "./SocialIcon";
import { Reveal, RevealStagger, staggerItem } from "./Reveal";
import { CountUp } from "./CountUp";
import { ProfileGallery } from "./ProfileGallery";

const ok = (u?: string | null) => !!u && u.trim() !== "" && u.trim() !== "#";
const border = { borderColor: "var(--border)" } as const;
const card = { borderColor: "var(--border)", background: "var(--surface)" } as const;
const muted = { color: "var(--text-muted)" } as const;

function Head({ id, eyebrow, title }: { id: string; eyebrow: string; title: string }) {
  return (
    <Reveal className="max-w-lg mb-10">
      <p id={id} className="text-xs font-bold tracking-[0.14em] uppercase mb-2 scroll-mt-24" style={{ color: "var(--accent)" }}>
        {eyebrow}
      </p>
      <h2 className="font-display font-bold text-3xl">{title}</h2>
    </Reveal>
  );
}

function Section({ children, alt = false }: { children: ReactNode; alt?: boolean }) {
  return (
    <section className="px-6 py-20" style={alt ? { background: "var(--surface)" } : undefined}>
      <div className="max-w-6xl mx-auto">{children}</div>
    </section>
  );
}

function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full border" style={{ ...border, ...muted }}>
      {children}
    </span>
  );
}

/** Extra detail under an experience entry (type, location, bullets, tech). */
export function ExpDetail({ e }: { e: ExperienceItem }) {
  const meta = [e.type, e.location].filter(Boolean).join(" · ");
  const bullets = (e.bullets ?? []).filter(Boolean);
  const tech = (e.tech ?? []).filter(Boolean);
  if (!meta && !bullets.length && !tech.length) return null;
  return (
    <div className="mt-2">
      {meta && <p className="text-[11px] font-bold uppercase tracking-wider mb-1.5" style={muted}>{meta}</p>}
      {bullets.length > 0 && (
        <ul className="list-disc pl-5 space-y-1 text-sm mb-2" style={muted}>
          {bullets.map((b, i) => <li key={i}>{b}</li>)}
        </ul>
      )}
      {tech.length > 0 && <div className="flex flex-wrap gap-1.5">{tech.map((t) => <Chip key={t}>{t}</Chip>)}</div>}
    </div>
  );
}

function ContactBlock() {
  const { data: { profile } } = usePortfolioData();
  const [f, setF] = useState({ name: "", email: "", message: "" });
  const links = [
    { l: "GitHub", h: profile.socials.github },
    { l: "LinkedIn", h: profile.socials.linkedin },
    { l: "Twitter / X", h: profile.socials.twitter },
    { l: "Website", h: profile.socials.website },
    { l: "LeetCode", h: profile.socials.leetcode },
    { l: "Kaggle", h: profile.socials.kaggle },
    { l: "Instagram", h: profile.socials.instagram },
    { l: "YouTube", h: profile.socials.youtube },
  ].filter((x) => ok(x.h));

  // Opens the visitor's own mail app — no server, no keys, nothing to configure.
  function submit(e: FormEvent) {
    e.preventDefault();
    const subject = encodeURIComponent(`Portfolio message from ${f.name || "a visitor"}`);
    const body = encodeURIComponent(`${f.message}\n\n— ${f.name}${f.email ? ` (${f.email})` : ""}`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  }

  const input = "w-full rounded-[var(--radius)] border px-4 py-3 text-sm outline-none focus:border-[var(--accent)] bg-transparent";

  return (
    <div className="grid md:grid-cols-2 gap-10">
      <Reveal>
        {profile.availability && (
          <p className="inline-flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-full border mb-5" style={card}>
            <span className="w-2 h-2 rounded-full" style={{ background: "var(--accent-3)" }} />
            {profile.availability}
          </p>
        )}
        <p className="mb-6 max-w-md" style={muted}>
          {profile.tagline || "Have a project, an internship or just a question? Send a message."}
        </p>
        <div className="flex flex-wrap gap-2 mb-6">
          {ok(profile.resumeUrl) && (
            <motion.a href={profile.resumeUrl!} target="_blank" rel="noreferrer" download
              className="px-5 py-3 rounded-[var(--radius)] font-bold"
              style={{ background: "var(--accent)", color: "var(--accent-contrast)" }}
              whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
              ⬇ Download résumé
            </motion.a>
          )}
          {ok(profile.email) && (
            <a href={`mailto:${profile.email}`} className="px-5 py-3 rounded-[var(--radius)] border font-semibold" style={card}>✉ {profile.email}</a>
          )}
          {ok(profile.phone) && (
            <a href={`tel:${profile.phone}`} className="px-5 py-3 rounded-[var(--radius)] border font-semibold" style={card}>☎ {profile.phone}</a>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {links.map((x) => (
            <a key={x.l} href={x.h} target="_blank" rel="noreferrer" className="text-xs font-bold px-3 py-2 rounded-full border hover:border-[var(--accent)] transition-colors" style={border}>
              <SocialLabel name={x.l} size={14} /> ↗
            </a>
          ))}
        </div>
        {(profile.languages || profile.interests.length > 0) && (
          <div className="mt-6 text-sm space-y-1" style={muted}>
            {profile.languages && <p><b style={{ color: "var(--text)" }}>Languages:</b> {profile.languages}</p>}
            {profile.interests.length > 0 && <p><b style={{ color: "var(--text)" }}>Interests:</b> {profile.interests.join(" · ")}</p>}
          </div>
        )}
      </Reveal>
      <Reveal delay={0.1}>
        <form onSubmit={submit} className="rounded-[var(--radius)] border p-6 space-y-3" style={card}>
          <input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Your name" className={input} style={border} />
          <input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="Your email (optional)" className={input} style={border} />
          <textarea required rows={5} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} placeholder="What would you like to talk about?" className={input} style={border} />
          <button type="submit" className="w-full px-5 py-3 rounded-[var(--radius)] font-bold" style={{ background: "var(--accent)", color: "var(--accent-contrast)" }}>
            Send message
          </button>
          <p className="text-[11px]" style={muted}>Opens your email app with the message ready to send.</p>
        </form>
      </Reveal>
    </div>
  );
}

export function ExtraSections() {
  const { data } = usePortfolioData();
  const { projects, techStack, education, achievements, testimonials, engineering, stats, settings } = data;
  const on = settings.sections;
  const featured = projects.filter((p) => p.featured);
  const cats = Array.from(new Set(techStack.map((t) => t.category || "Other")));

  return (
    <>
      {on.stats && stats.length > 0 && (
        <Section>
          <RevealStagger className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((s, i) => (
              <motion.div key={i} variants={staggerItem} className="rounded-[var(--radius)] border p-6 text-center" style={card}>
                <p className="font-display font-bold text-4xl mb-1" style={{ color: "var(--accent)" }}><CountUp value={s.value} /></p>
                <p className="text-xs font-bold uppercase tracking-wider" style={muted}>{s.label}</p>
              </motion.div>
            ))}
          </RevealStagger>
        </Section>
      )}

      {on.caseStudies && featured.length > 0 && (
        <Section alt>
          <Head id="case-studies" eyebrow="Case studies" title="Featured projects in depth" />
          <div className="space-y-8">
            {featured.map((p, i) => (
              <Reveal key={p.id} className="grid md:grid-cols-[0.9fr_1.1fr] gap-6 rounded-[var(--radius)] border overflow-hidden" style={{ ...card, background: "var(--bg)" }}>
                <ProjectThumb title={p.title} image={p.image} className={`min-h-[220px] ${i % 2 ? "md:order-2" : ""}`} />
                <div className="p-6">
                  <p className="text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: "var(--accent)" }}>
                    {[p.role, p.year, p.status].filter(Boolean).join(" · ")}
                  </p>
                  <h3 className="font-display font-bold text-2xl mb-2"><DetailLink project={p.id} className="hover:underline">{p.title}</DetailLink></h3>
                  <p className="text-sm mb-3" style={muted}>{p.description}</p>
                  {(p.highlights ?? []).filter(Boolean).length > 0 && (
                    <ul className="list-disc pl-5 space-y-1 text-sm mb-4" style={muted}>
                      {p.highlights!.filter(Boolean).map((h, k) => <li key={k}>{h}</li>)}
                    </ul>
                  )}
                  <div className="flex flex-wrap gap-1.5 mb-4">{(p.tags ?? []).map((t) => <Chip key={t}>{t}</Chip>)}</div>
                  <div className="flex flex-wrap gap-4 text-sm font-bold" style={{ color: "var(--accent)" }}>
                    {ok(p.demo) && <a href={p.demo} target="_blank" rel="noreferrer">Live demo ↗</a>}
                    {ok(p.github) && <a href={p.github} target="_blank" rel="noreferrer"><SocialLabel name="GitHub" label="Source" size={14} /> ↗</a>}
                    {ok(p.link) && <a href={p.link} target="_blank" rel="noreferrer">Details ↗</a>}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </Section>
      )}

      {on.techStack && techStack.length > 0 && (
        <Section>
          <Head id="tech-stack" eyebrow="Tech stack" title="Tools I work with" />
          <div className="grid md:grid-cols-2 gap-5">
            {cats.map((c) => (
              <Reveal key={c} className="rounded-[var(--radius)] border p-6" style={card}>
                <h3 className="font-display font-bold mb-4">{c}</h3>
                <div className="space-y-3">
                  {techStack.filter((t) => (t.category || "Other") === c).map((t) =>
                    typeof t.level === "number" ? (
                      <div key={t.name}>
                        <div className="flex justify-between text-xs font-bold mb-1">
                          <span>{t.name}</span><span style={muted}>{t.level}%</span>
                        </div>
                        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "var(--surface-2)" }}>
                          <motion.div className="h-full rounded-full" style={{ background: "linear-gradient(90deg,var(--accent),var(--accent-2))" }}
                            initial={{ width: 0 }} whileInView={{ width: `${Math.min(100, Math.max(0, t.level))}%` }}
                            viewport={{ once: true }} transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }} />
                        </div>
                      </div>
                    ) : (
                      <span key={t.name} className="inline-block mr-1.5"><Chip>{t.name}</Chip></span>
                    )
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </Section>
      )}

      {on.education && education.length > 0 && (
        <Section alt>
          <Head id="education" eyebrow="Education" title="Where I studied" />
          <div className="grid md:grid-cols-2 gap-5">
            {education.map((e, i) => (
              <Reveal key={i} delay={i * 0.06} className="rounded-[var(--radius)] border p-6" style={{ ...card, background: "var(--bg)" }}>
                <p className="text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: "var(--accent)" }}>{e.dates}</p>
                <h3 className="font-display font-bold text-lg"><DetailLink edu={i} className="hover:underline">{e.school}</DetailLink></h3>
                <p className="text-sm font-semibold mb-1">{e.degree}{e.grade ? ` · ${e.grade}` : ""}</p>
                {e.details && <p className="text-sm" style={muted}>{e.details}</p>}
              </Reveal>
            ))}
          </div>
        </Section>
      )}

      {on.achievements && achievements.length > 0 && (
        <Section>
          <Head id="achievements" eyebrow="Achievements" title="Awards, certifications & wins" />
          <RevealStagger className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {achievements.map((a, i) => (
              <motion.div key={i} variants={staggerItem} className="rounded-[var(--radius)] border p-6 flex flex-col" style={card}>
                <p className="text-[11px] font-bold uppercase tracking-wider mb-1" style={muted}>{[a.issuer, a.date].filter(Boolean).join(" · ")}</p>
                <h3 className="font-display font-bold mb-1.5">🏆 {a.title}</h3>
                {a.description && <p className="text-sm mb-3" style={muted}>{a.description}</p>}
                {ok(a.link) && <a href={a.link} target="_blank" rel="noreferrer" className="text-sm font-bold mt-auto" style={{ color: "var(--accent)" }}>View ↗</a>}
              </motion.div>
            ))}
          </RevealStagger>
        </Section>
      )}

      {on.testimonials && testimonials.length > 0 && (
        <Section alt>
          <Head id="testimonials" eyebrow="Kind words" title="What people say" />
          <RevealStagger className="grid md:grid-cols-2 gap-5">
            {testimonials.map((t, i) => (
              <motion.figure key={i} variants={staggerItem} className="rounded-[var(--radius)] border p-6" style={{ ...card, background: "var(--bg)" }}>
                <blockquote className="text-sm leading-relaxed mb-4">“{t.quote}”</blockquote>
                <figcaption className="text-xs"><b>{t.name}</b><span style={muted}> · {t.role}</span></figcaption>
              </motion.figure>
            ))}
          </RevealStagger>
        </Section>
      )}

      {on.engineering && engineering.length > 0 && (
        <Section>
          <Head id="engineering" eyebrow="Engineering" title="How I build things" />
          <RevealStagger className="grid lg:grid-cols-2 gap-5">
            {engineering.map((e, i) => (
              <motion.article key={i} variants={staggerItem} whileHover={{ y: -4 }} transition={{ type: "spring", stiffness: 300, damping: 24 }}
                className="rounded-[var(--radius)] border p-6 flex flex-col" style={card}>
                <div className="flex items-center justify-between gap-3 mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: "var(--accent)" }}>{e.area || "Engineering"}</span>
                  <span className="text-[11px] font-bold" style={muted}>{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3 className="font-display font-bold text-lg mb-4">{e.title}</h3>
                <ol className="relative ml-3 border-l pl-5 space-y-4 mb-4" style={border}>
                  {([["Problem", e.problem], ["Approach", e.approach], ["Result", e.result]] as const)
                    .filter(([, v]) => !!v)
                    .map(([label, v]) => (
                      <li key={label} className="relative">
                        <span className="absolute -left-[27px] top-1.5 h-2.5 w-2.5 rounded-full" style={{ background: label === "Result" ? "var(--accent)" : "var(--border)" }} />
                        <p className="text-[11px] font-bold uppercase tracking-wider mb-0.5" style={muted}>{label}</p>
                        <p className="text-sm leading-relaxed">{v}</p>
                      </li>
                    ))}
                </ol>
                {e.metrics && e.metrics.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {e.metrics.map((m) => <span key={m} className="text-xs font-bold rounded-full px-3 py-1" style={{ background: "var(--accent)", color: "var(--bg)" }}>{m}</span>)}
                  </div>
                )}
                {e.stack && e.stack.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {e.stack.map((t) => <span key={t} className="text-[11px] rounded-full border px-2 py-0.5" style={border}>{t}</span>)}
                  </div>
                )}
                {ok(e.link) && <a href={e.link} target="_blank" rel="noreferrer" className="text-sm font-bold mt-auto" style={{ color: "var(--accent)" }}>See the build ↗</a>}
              </motion.article>
            ))}
          </RevealStagger>
        </Section>
      )}

      {on.inspiration && (
        <Section alt>
          <Head id="inspiration" eyebrow="Inspiration" title="Creative GitHub profiles I admire" />
          <ProfileGallery />
        </Section>
      )}

      {on.contact && (
        <Section>
          <Head id="get-in-touch" eyebrow="Get in touch" title="Let's build something together" />
          <ContactBlock />
        </Section>
      )}
    </>
  );
}

/** Floating pill shown only when this browser holds an unpublished draft from /edit. */
export function DraftBanner() {
  const { hasDraft, discardDraft } = usePortfolioData();
  if (!hasDraft) return null;
  return (
    <div className="fixed bottom-4 left-4 z-[300] flex items-center gap-3 rounded-full px-4 py-2 text-xs font-bold shadow-2xl"
      style={{ background: "#111", color: "#fff", border: "1px solid rgba(255,255,255,0.2)" }}>
      <span>Previewing unpublished draft</span>
      <a href="/edit" className="underline">Edit</a>
      <button onClick={discardDraft} className="opacity-70 hover:opacity-100">Discard</button>
    </div>
  );
}
