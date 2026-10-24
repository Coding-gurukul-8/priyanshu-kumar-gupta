"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { ExtraSections, ExpDetail } from "@/components/shared/ExtraSections";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { Avatar, ProjectThumb } from "@/components/shared/Avatar";
import { Reveal } from "@/components/shared/Reveal";
import { TiltCard } from "@/components/shared/TiltCard";
import { TextScramble } from "@/components/shared/TextScramble";
import { IconLabel } from "@/components/shared/SocialIcon";
import { DetailLink } from "@/components/shared/DetailModal";
import { AmazonWordmark } from "@/components/shared/BrandMarks";
import { ThemeGallery } from "@/components/shared/ThemeGallery";

function Stars({ value }: { value: number }) {
  return <span className="text-[#FF9900] text-sm">{"★".repeat(value)}{"☆".repeat(5-value)}</span>;
}

export function AmazonSite() {
  const { switchCompany, openGame, playSound, go } = useApp();
  const { data: { profile, skills, projects, experience, techStack, settings } } = usePortfolioData();
  const [search, setSearch] = useState("");
  const hits = (() => {
    const q = search.toLowerCase().trim();
    if (!q) return [] as { kind: string; label: string; page: string }[];
    const has = (...v: (string | undefined)[]) => v.join(" ").toLowerCase().includes(q);
    return [
      ...projects.filter(p => has(p.title, p.description, p.tags.join(" "))).map(p => ({ kind: "Project", label: p.title.trim(), page: "projects" })),
      ...skills.filter(k => has(k.title, k.description, k.tags.join(" "))).map(k => ({ kind: "Skill", label: k.title, page: "skills" })),
      ...techStack.filter(t => has(t.name, t.category)).map(t => ({ kind: t.category, label: t.name, page: "skills" })),
      ...(settings.sections.experience ? experience.filter(x => has(x.role, x.org, x.description)).map(x => ({ kind: "Experience", label: `${x.role} — ${x.org}`, page: "about" })) : []),
    ].slice(0, 8);
  })();
  const showExperience = settings.sections.experience && experience.length > 0;
  const [cart, setCart] = useState<number[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  function toggleCart(id: number) {
    setCart(c => {
      const has = c.includes(id);
      playSound(has ? "click" : "pop");
      return has ? c.filter(x => x !== id) : [...c, id];
    });
  }
  const cartedProjects = projects.filter(p => cart.includes(p.id));

  return (
    <div className="min-h-screen" style={{ background:"var(--bg)", color:"var(--text)" }}>
      <nav className="sticky top-0 z-[100]" style={{ background:"var(--accent-3)" }}>
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
          <AmazonWordmark name={profile.firstName} />
          <div className="hidden md:block relative flex-1 max-w-md">
            <form className="flex items-center bg-white rounded-md overflow-hidden" onSubmit={(e) => { e.preventDefault(); if (hits[0]) { go(hits[0].page); setSearch(""); } }}>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search projects, skills, experience" aria-label="Search the portfolio" className="flex-1 px-3 py-2 text-sm text-black outline-none" />
              <button type="submit" className="px-3 py-2 cursor-pointer" style={{ background:"var(--accent)" }} aria-label="Search">🔍</button>
            </form>
            {search.trim() && (
              <ul className="absolute left-0 right-0 top-full mt-1 rounded-md overflow-hidden shadow-xl text-sm z-50" style={{ background:"#fff", color:"#111" }}>
                {hits.length === 0 && <li className="px-3 py-2.5 text-black/60">No results for “{search}”</li>}
                {hits.map((h, i) => (
                  <li key={i}><button type="button" onClick={() => { go(h.page); setSearch(""); }} className="w-full text-left px-3 py-2 hover:bg-black/5 cursor-pointer flex justify-between gap-3">
                    <span className="truncate">{h.label}</span><span className="text-xs text-black/50 shrink-0">{h.kind}</span></button></li>
                ))}
              </ul>
            )}
          </div>
          <div className="hidden sm:flex items-center gap-6 text-sm font-semibold text-white/85">
            {["About","Skills","Projects","Experience","Contact"].filter(l => l !== "Experience" || showExperience).map(l => (
              <a key={l} href={`#${l.toLowerCase()}`} onClick={(e) => { e.preventDefault(); go(l.toLowerCase()); }} className="hover:text-white transition-colors">{l}</a>
            ))}
          </div>
          <div className="flex items-center gap-2 relative">
            <button onClick={openGame} className="w-9 h-9 rounded flex items-center justify-center bg-white/10 text-white">🎮</button>
            <button onClick={() => setCartOpen(o => !o)} className="relative w-9 h-9 rounded flex items-center justify-center bg-white/10 text-white">
              🛒
              <AnimatePresence>
                {cart.length > 0 && (
                  <motion.span initial={{ scale:0 }} animate={{ scale:1 }} exit={{ scale:0 }}
                    className="absolute -top-1.5 -right-1.5 text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center"
                    style={{ background:"var(--accent)", color:"var(--accent-contrast)" }}>
                    {cart.length}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            <button onClick={switchCompany} className="text-xs font-bold border border-white/40 text-white rounded px-3 py-2">↺ Switch</button>

            <AnimatePresence>
              {cartOpen && (
                <motion.div initial={{ opacity:0, y:-8, scale:0.97 }} animate={{ opacity:1, y:0, scale:1 }} exit={{ opacity:0, y:-8 }}
                  className="absolute top-12 right-0 w-72 rounded-lg border p-4 z-50"
                  style={{ background:"var(--surface)", borderColor:"var(--border)" }}>
                  <p className="font-bold text-sm mb-2">Your cart ({cart.length})</p>
                  {cartedProjects.length === 0
                    ? <p className="text-sm" style={{ color:"var(--text-muted)" }}>No projects added yet.</p>
                    : <ul className="space-y-2 mb-3">
                        {cartedProjects.map(p => (
                          <li key={p.id} className="text-sm flex justify-between items-center">
                            <span>{p.title}</span>
                            <button onClick={() => toggleCart(p.id)} className="text-xs" style={{ color:"var(--accent)" }}>Remove</button>
                          </li>
                        ))}
                      </ul>
                  }
                  <a href="#contact" onClick={(e) => { e.preventDefault(); go("contact"); }} className="block text-center font-bold text-sm py-2 rounded" style={{ background:"var(--accent)", color:"var(--accent-contrast)" }}>
                    Proceed to Hire →
                  </a>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </nav>

      {/* DELIVERY PROMISE STRIP */}
      <div className="text-center text-xs sm:text-sm font-semibold py-2 px-4" style={{ background:"var(--accent-3)", color:"#fff", borderTop:"1px solid rgba(255,255,255,.12)" }}>
        <span style={{ color:"var(--accent)" }}>✓prime</span> &nbsp;FREE same-day delivery on one portfolio · order before midnight, hired by morning
      </div>

      {/* PRODUCT PAGE hero */}
      <header id="about" className="max-w-6xl mx-auto px-6 py-12 grid md:grid-cols-[0.9fr_1.1fr] gap-10">
        <Reveal>
          <Avatar shape="rounded" className="w-full aspect-square mb-3" />
        </Reveal>
        <Reveal delay={0.1}>
          <h1 className="font-display font-extrabold text-3xl mb-2">
            <TextScramble text={profile.fullName} trigger delay={0.1} />
          </h1>
          <div className="flex items-center gap-2 mb-3"><Stars value={5} /><span className="text-sm" style={{ color:"var(--accent)" }}>(127 reviews)</span></div>
          <p className="mb-4" style={{ color:"var(--text-muted)" }}>{profile.role}</p>
          <div className="mb-5"><span className="text-3xl font-extrabold">{profile.priceLabel ?? "FREE"}</span><span className="ml-2 text-sm" style={{ color:"var(--text-muted)" }}>— {profile.priceNote ?? "Available now, ships immediately"}</span></div>
          <p className="mb-6 max-w-md" style={{ color:"var(--text-muted)" }}>{profile.bio}</p>
          <div className="flex gap-3 flex-wrap mb-6">
            <motion.a href="#projects" onClick={(e) => { e.preventDefault(); go("projects"); }} className="px-6 py-3 rounded-full font-bold" style={{ background:"var(--accent)", color:"var(--accent-contrast)" }} whileHover={{ scale:1.04 }} whileTap={{ scale:0.97 }}>View projects</motion.a>
            <motion.a href="#contact" onClick={(e) => { e.preventDefault(); go("contact"); }} className="px-6 py-3 rounded-full font-bold border" style={{ borderColor:"var(--border)" }} whileHover={{ scale:1.04 }} whileTap={{ scale:0.97 }}>Contact seller</motion.a>
          </div>
          <div className="rounded-lg border p-4 text-sm space-y-1" style={{ borderColor:"var(--border)", background:"var(--surface)" }}>
            <p><b>Based in:</b> {profile.location}</p>
            <p><b>Currently:</b> {profile.status}</p>
            <p><b>Open to:</b> {profile.openTo}</p>
          </div>
        </Reveal>
      </header>

      {/* SHOP BY CATEGORY — skills as a department mosaic */}
      <section className="max-w-6xl mx-auto px-6 py-8">
        <Reveal>
          <h2 className="font-display font-bold text-xl mb-4">Shop by department</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {skills.slice(0, 8).map((s, i) => (
              <motion.button key={s.id} type="button" onClick={() => go("skills")} whileHover={{ y: -4 }} className="text-left rounded-lg border p-4 cursor-pointer" style={{ borderColor:"var(--border)", background:"var(--surface)" }}>
                <div className="h-16 rounded mb-3 flex items-center justify-center text-2xl font-extrabold" style={{ background: i % 2 ? "var(--accent-3)" : "var(--surface-2)", color: i % 2 ? "var(--accent)" : "var(--text)" }}>{s.title.charAt(0)}</div>
                <h3 className="font-bold text-sm mb-1 leading-tight">{s.title}</h3>
                <p className="text-xs" style={{ color:"var(--text-muted)" }}>{s.tags.slice(0, 3).join(" · ")}</p>
                <span className="text-xs font-semibold mt-2 inline-block" style={{ color:"var(--accent)" }}>See more →</span>
              </motion.button>
            ))}
          </div>
        </Reveal>
      </section>

      {/* PROJECTS as product cards */}
      <section id="projects" className="max-w-6xl mx-auto px-6 py-10">
        <Reveal className="mb-6">
          <h2 className="font-display font-bold text-2xl">Results for &quot;great engineer&quot;</h2>
        </Reveal>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((p,i) => (
            <Reveal key={p.id} delay={i*0.06}>
              <TiltCard className="rounded-lg border overflow-hidden" style={{ background:"var(--surface)", borderColor:"var(--border)" }}>
                <ProjectThumb title={p.title} image={p.image} className="h-40" />
                <div className="p-4">
                  <h3 className="font-bold text-sm mb-1"><DetailLink project={p.id} className="hover:underline">{p.title}</DetailLink></h3>
                  <Stars value={4+(p.id%2)} />
                  <p className="text-sm my-2" style={{ color:"var(--text-muted)" }}>{p.description}</p>
                  <p className="font-bold mb-3">Open Source <span className="font-normal text-xs" style={{ color:"var(--text-muted)" }}>· Case study</span></p>
                  <motion.button onClick={() => toggleCart(p.id)}
                    className="w-full py-2 rounded font-bold text-sm border"
                    style={{
                      background: cart.includes(p.id) ? "var(--surface-2)" : "var(--accent)",
                      color: cart.includes(p.id) ? "var(--text)" : "var(--accent-contrast)",
                      borderColor: cart.includes(p.id) ? "var(--border)" : "transparent",
                    }}
                    whileHover={{ scale:1.02 }} whileTap={{ scale:0.97 }}>
                    {cart.includes(p.id) ? "✓ Added to cart" : "Add to cart"}
                  </motion.button>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </section>

      {/* EXPERIENCE as order tracker */}
      {showExperience && (
      <section id="experience" className="max-w-6xl mx-auto px-6 py-10">
        <Reveal className="mb-8"><h2 className="font-display font-bold text-2xl">Order history</h2></Reveal>
        <div className="space-y-6">
          {experience.map((e,i) => (
            <Reveal key={i} delay={i*0.08} className="rounded-lg border p-5" style={{ borderColor:"var(--border)", background:"var(--surface)" }}>
              <div className="flex items-center gap-2 mb-3 text-xs font-bold flex-wrap">
                {["Applied","Learning","Shipped"].map((label,si) => (
                  <div key={label} className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background:"var(--accent)", color:"var(--accent-contrast)" }}>✓</span>
                    <span style={{ color:"var(--text-muted)" }}>{label}</span>
                    {si < 2 && <span className="w-8 h-px" style={{ background:"var(--border)" }} />}
                  </div>
                ))}
              </div>
              <h3 className="font-bold">{e.role}</h3>
              <p className="text-xs font-bold mb-1" style={{ color:"var(--accent)" }}>{e.org} · {e.dates}</p>
              <p className="text-sm" style={{ color:"var(--text-muted)" }}>{e.description}</p>
                <ExpDetail e={e} />
            </Reveal>
          ))}
        </div>
      </section>
      )}

      <section className="max-w-6xl mx-auto px-6 py-10">
        <Reveal className="rounded-lg overflow-hidden relative p-8 flex flex-wrap items-center justify-between gap-6" style={{ background:"linear-gradient(110deg,var(--accent-3) 55%,#37475a)", color:"#fff" }}>
          <motion.div aria-hidden className="absolute right-6 bottom-2 text-5xl select-none" animate={{ x: [0, -14, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}>🚐📦</motion.div>
          <div className="relative">
            <h2 className="font-display font-bold text-xl mb-1">Prime Dash — your delivery is on the way</h2>
            <p className="text-white/70 max-w-md">Steer the van, grab parcels, dodge potholes. Three lives, one route.</p>
          </div>
          <motion.button onClick={openGame} className="relative px-6 py-3 rounded-full font-bold mr-24 sm:mr-28" style={{ background:"var(--accent)", color:"var(--accent-contrast)" }} whileHover={{ scale:1.04 }} whileTap={{ scale:0.97 }}>🎮 Play Prime Dash</motion.button>
        </Reveal>
      </section>

      <ThemeGallery place="home" />
      <ExtraSections />

      <footer id="contact" className="border-t" style={{ borderColor:"var(--border)" }}>
        <div className="max-w-6xl mx-auto px-6 py-10 grid sm:grid-cols-3 gap-8">
          <div>
            <h3 className="font-bold mb-3">Get in touch</h3>
            <p className="text-sm" style={{ color:"var(--text-muted)" }}>Open to roles, collabs, or just interesting conversations.</p>
          </div>
          <div>
            <h3 className="font-bold mb-3">Links</h3>
            <ul className="space-y-2 text-sm" style={{ color:"var(--text-muted)" }}>
              <li><a href={`mailto:${profile.email}`} className="hover:text-[var(--accent)] transition-colors"><IconLabel text="✉ Email" /></a></li>
              <li><a href={profile.socials.github} className="hover:text-[var(--accent)] transition-colors"><IconLabel text="⌥ GitHub" /></a></li>
              <li><a href={profile.socials.linkedin} className="hover:text-[var(--accent)] transition-colors"><IconLabel text="in LinkedIn" /></a></li>
            </ul>
          </div>
          <div className="flex flex-col sm:items-end justify-between gap-4">
            <a href="/edit" className="text-xs font-bold opacity-50 hover:opacity-100 transition-opacity self-start sm:self-end">✎ Edit</a>
            <button onClick={switchCompany} className="text-xs font-bold border rounded-full px-3 py-2 self-start sm:self-end" style={{ borderColor:"var(--border)" }}>↺ Switch company</button>
            <p className="text-xs" style={{ color:"var(--text-muted)" }}>© {new Date().getFullYear()} {profile.fullName}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
