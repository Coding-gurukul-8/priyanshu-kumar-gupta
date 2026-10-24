"use client";

import { ReactNode, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { ExtraSections, ExpDetail } from "@/components/shared/ExtraSections";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { Avatar, ProjectThumb } from "@/components/shared/Avatar";
import { Reveal } from "@/components/shared/Reveal";
import { TiltCard } from "@/components/shared/TiltCard";
import { AmazonWordmark } from "@/components/shared/BrandMarks";
import { TextScramble } from "@/components/shared/TextScramble";
import { IconLabel } from "@/components/shared/SocialIcon";
import { DetailLink } from "@/components/shared/DetailModal";
import { ThemeGallery } from "@/components/shared/ThemeGallery";
import { tileKey, useTileImages } from "@/lib/useTileImages";
import { useAmazonCart } from "@/lib/useAmazonCart";
import { useLite } from "@/lib/useLite";
import {
  AMZ_GREEN, AMZ_ORANGE, AMZ_STATS, AmazonHeader, BackToTop, Badge, BTN_DONE, BTN_O, BTN_Y, Bundle, DeliveryLine, LiteSwitch, PrimeTick,
  RatingHistogram, SectionHead, Stars, useUntilMidnight,
} from "@/components/shared/AmazonBits";

type Sort = "featured" | "name" | "newest";

/** Amazon's 4-step order tracker; `done` = how many steps are complete (1–4). */
function OrderTrack({ done }: { done: number }) {
  const lite = useLite(true);
  const labels = ["Ordered", "Shipped", "Out for delivery", "Delivered"];
  const width = `${((done - 1) / 3) * 100}%`;
  return (
    <div className="mb-4">
      <div className="relative h-1.5 rounded-full mb-2" style={{ background: "var(--surface-2)" }}>
        {lite ? (
          <div className="absolute inset-y-0 left-0 rounded-full" style={{ width, background: AMZ_GREEN }} />
        ) : (
          <motion.div className="absolute inset-y-0 left-0 rounded-full" style={{ background: AMZ_GREEN }} initial={{ width: 0 }} whileInView={{ width }} viewport={{ once: true }} transition={{ duration: 0.9, ease: "easeOut" }} />
        )}
      </div>
      <div className="flex justify-between gap-2 text-[11px] font-bold">
        {labels.map((l, i) => (
          <span key={l} style={{ color: i < done ? "#4ade80" : "var(--text-muted)" }}>{i < done ? "✓ " : ""}{l}</span>
        ))}
      </div>
    </div>
  );
}

/** Result card: tilts under a mouse; in lite mode (phones, weak devices) it is the same card without the tilt work. */
function ResultCard({ lite, children }: { lite: boolean; children: ReactNode }) {
  const style = { background: "var(--surface)", borderColor: "var(--border)" };
  return lite
    ? <div className="amz-card rounded-lg border overflow-hidden h-full" style={style}>{children}</div>
    : <TiltCard className="amz-glow rounded-lg border overflow-hidden h-full" style={style}>{children}</TiltCard>;
}

export function AmazonSite() {
  const { openGame, playSound, go } = useApp();
  const { data: { profile, skills, projects, experience, settings } } = usePortfolioData();
  const { tileImg } = useTileImages();
  const lite = useLite(true);
  const cart = useAmazonCart();
  const rail = useRef<HTMLDivElement>(null);
  const left = useUntilMidnight();
  const [tag, setTag] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>("featured");
  const showExperience = settings.sections.experience && experience.length > 0;

  function toggleCart(id: number) {
    playSound(cart.has(id) ? "click" : "pop");
    cart.toggle(id);
  }

  const tags = useMemo(() => Array.from(new Set(projects.flatMap((p) => p.tags))).slice(0, 10), [projects]);
  const results = useMemo(() => {
    const list = tag ? projects.filter((p) => p.tags.includes(tag)) : [...projects];
    if (sort === "name") list.sort((a, b) => a.title.trim().localeCompare(b.title.trim()));
    if (sort === "newest") list.sort((a, b) => (b.year ?? "").localeCompare(a.year ?? ""));
    return list;
  }, [projects, tag, sort]);

  return (
    <div className="min-h-screen pb-16 sm:pb-0" style={{ background: "var(--bg)", color: "var(--text)" }}>
      <AmazonHeader />

      {/* DELIVERY PROMISE STRIP */}
      <div className="text-center text-xs sm:text-sm font-semibold py-2 px-4" style={{ background: "var(--accent-3)", color: "#fff", borderTop: "1px solid rgba(255,255,255,.12)" }}>
        <PrimeTick /> &nbsp;FREE same-day delivery on one portfolio ·{" "}
        {left ? <>order within <span style={{ color: "#4ade80" }}>{left.h} hrs {left.m} mins</span>, hired by morning</> : "order before midnight, hired by morning"}
      </div>

      {/* PRODUCT PAGE hero: picture | details | buy box */}
      <header id="about" className="max-w-6xl mx-auto px-6 py-10 grid lg:grid-cols-[0.85fr_1.15fr_280px] gap-8">
        <Reveal>
          <Avatar shape="rounded" className="w-full aspect-square" />
        </Reveal>
        <Reveal delay={0.1}>
          <p className="text-sm mb-1" style={{ color: "#5bb0d6" }}>Visit the {profile.firstName} Store</p>
          <h1 className="font-display font-extrabold text-3xl mb-2">
            <TextScramble text={profile.fullName} trigger delay={0.1} />
          </h1>
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <span className="font-bold text-sm">{AMZ_STATS.score}</span><Stars value={Number(AMZ_STATS.score)} /><span className="text-sm" style={{ color: "#5bb0d6" }}>({AMZ_STATS.ratings} reviews)</span>
            <Badge tone="dark">#1 Best Seller in Portfolios</Badge>
          </div>
          <p className="mb-4" style={{ color: "var(--text-muted)" }}>{profile.role}</p>
          <div className="mb-5"><span className="text-3xl font-extrabold">{profile.priceLabel ?? "FREE"}</span><span className="ml-2 text-sm" style={{ color: "var(--text-muted)" }}>— {profile.priceNote ?? "Available now, ships immediately"}</span></div>
          <p className="mb-6 max-w-md" style={{ color: "var(--text-muted)" }}>{profile.bio}</p>
          <div className="flex gap-3 flex-wrap mb-6">
            <motion.a href="#projects" onClick={(e) => { e.preventDefault(); go("projects"); }} className="px-6 py-3 rounded-full font-bold" style={{ background: "var(--accent)", color: "var(--accent-contrast)" }} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>View projects</motion.a>
            <motion.a href="#contact" onClick={(e) => { e.preventDefault(); go("contact"); }} className="px-6 py-3 rounded-full font-bold border" style={{ borderColor: "var(--border)" }} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>Contact seller</motion.a>
          </div>
          <div className="rounded-lg border p-4 text-sm space-y-1" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
            <p><b>Based in:</b> {profile.location}</p>
            <p><b>Currently:</b> {profile.status}</p>
            <p><b>Open to:</b> {profile.openTo}</p>
          </div>
        </Reveal>
        <Reveal delay={0.18} className="self-start">
          <aside className="rounded-lg border p-5" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
            <p className="text-2xl font-extrabold mb-2">{profile.priceLabel ?? "FREE"}</p>
            <DeliveryLine className="mb-2" />
            <p className="text-lg font-bold mb-1" style={{ color: "#4ade80" }}>In stock</p>
            <dl className="text-xs mb-4 grid grid-cols-[4.5rem_1fr] gap-x-2 gap-y-0.5">
              <dt style={{ color: "var(--text-muted)" }}>Ships from</dt><dd>{profile.location}</dd>
              <dt style={{ color: "var(--text-muted)" }}>Sold by</dt><dd style={{ color: "#5bb0d6" }}>{profile.firstName}</dd>
              {profile.availability && <><dt style={{ color: "var(--text-muted)" }}>Available</dt><dd>{profile.availability}</dd></>}
            </dl>
            <button type="button" onClick={() => go("contact")} className="w-full py-2.5 rounded-full font-bold mb-2 cursor-pointer" style={BTN_Y}>Hire now</button>
            <button type="button" onClick={() => go("projects")} className="w-full py-2.5 rounded-full font-bold cursor-pointer" style={BTN_O}>See the catalogue</button>
            <p className="text-[11px] mt-3 flex items-center gap-1.5" style={{ color: "var(--text-muted)" }}><span aria-hidden>🔒</span> Secure transaction · no card needed</p>
          </aside>
        </Reveal>
      </header>

      {/* REVIEWS + BUNDLE */}
      <section className="max-w-6xl mx-auto px-6 pb-4 grid lg:grid-cols-[320px_1fr] gap-6">
        <Reveal className="rounded-lg border p-5" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
          <h2 className="font-bold text-lg mb-3">Customer reviews</h2>
          <RatingHistogram />
        </Reveal>
        <Reveal delay={0.08}><Bundle /></Reveal>
      </section>

      {/* TODAY'S DEALS — the projects as lightning deals */}
      {projects.length > 0 && (
        <section id="deals" className="max-w-6xl mx-auto px-6 py-8 scroll-mt-28">
          <Reveal>
            <SectionHead
              title="Today’s Deals" badge={<Badge>LIGHTNING DEAL</Badge>}
              aside={<p className="text-sm" style={{ color: "var(--text-muted)" }}>{left && <>Ends in <b style={{ color: "#4ade80" }}>{left.h}h {left.m}m</b> · </>}<button type="button" onClick={() => go("projects")} className="cursor-pointer hover:underline" style={{ color: "#5bb0d6" }}>See all deals ›</button></p>}
            />
            <div className="relative">
              {projects.length > 3 && (["‹", "›"] as const).map((a, k) => (
                <button key={a} type="button" aria-label={k ? "Scroll deals right" : "Scroll deals left"}
                  onClick={() => rail.current?.scrollBy({ left: (k ? 1 : -1) * 280, behavior: lite ? "auto" : "smooth" })}
                  className={`hidden md:flex absolute top-1/3 z-10 w-10 h-20 items-center justify-center rounded text-2xl font-bold cursor-pointer shadow-lg ${k ? "-right-3" : "-left-3"}`}
                  style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)" }}>{a}</button>
              ))}
            <div ref={rail} className="amz-rail flex gap-4 overflow-x-auto snap-x snap-mandatory pb-3 -mx-6 px-6">
              {projects.map((p) => {
                const claimed = 58 + ((p.id * 17) % 37);
                return (
                  <div key={p.id} className="amz-card snap-start flex-none w-64 rounded-lg border overflow-hidden flex flex-col" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
                    <div className="relative">
                      <ProjectThumb title={p.title.trim()} image={p.image} className="h-36" />
                      <span className="absolute top-2 left-2"><Badge>-100%</Badge></span>
                    </div>
                    <div className="p-3 flex flex-col flex-1">
                      <p className="text-sm mb-1"><b className="text-lg">FREE</b> <span className="text-xs" style={{ color: "var(--text-muted)" }}>Limited time deal</span></p>
                      <h3 className="text-sm font-semibold leading-snug line-clamp-2 mb-2"><DetailLink project={p.id} className="hover:underline">{p.title.trim()}</DetailLink></h3>
                      <div className="mt-auto">
                        <div className="h-2 rounded-full overflow-hidden mb-1" style={{ background: "var(--surface-2)" }}><div className="h-full" style={{ width: `${claimed}%`, background: "#CC0C39" }} /></div>
                        <p className="text-[11px] mb-2" style={{ color: "var(--text-muted)" }}>{claimed}% claimed</p>
                        <button type="button" onClick={() => toggleCart(p.id)} className="w-full py-1.5 rounded-full text-sm font-bold cursor-pointer" style={cart.has(p.id) ? BTN_DONE : BTN_Y}>
                          {cart.has(p.id) ? "✓ In cart" : "Add to cart"}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            </div>
          </Reveal>
        </section>
      )}

      {/* SHOP BY DEPARTMENT — skills as a department mosaic */}
      <section className="max-w-6xl mx-auto px-6 py-8">
        <Reveal>
          <SectionHead title="Shop by department" aside={<button type="button" onClick={() => go("skills")} className="text-sm cursor-pointer hover:underline" style={{ color: "#5bb0d6" }}>See all specifications ›</button>} />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {skills.slice(0, 8).map((s, i) => {
              const pic = tileImg(tileKey.skill(s.id)) ?? s.image ?? undefined;
              return (
                <motion.button key={s.id} type="button" onClick={() => go("skills")} whileHover={{ y: -4 }} className="amz-card text-left rounded-lg border p-4 cursor-pointer" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
                  <div className="relative h-16 rounded mb-3 flex items-center justify-center text-2xl font-extrabold overflow-hidden" style={{ background: i % 2 ? "var(--accent-3)" : "var(--surface-2)", color: i % 2 ? "var(--accent)" : "var(--text)" }}>
                    {pic ? <Image src={pic} alt="" fill sizes="240px" className="object-cover" unoptimized={/^(https?:|data:)/.test(pic)} /> : s.title.charAt(0)}
                  </div>
                  <h3 className="font-bold text-sm mb-1 leading-tight">{s.title}</h3>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>{s.tags.slice(0, 3).join(" · ")}</p>
                  <span className="text-xs font-semibold mt-2 inline-block" style={{ color: "var(--accent)" }}>See more →</span>
                </motion.button>
              );
            })}
          </div>
        </Reveal>
      </section>

      {/* PROJECTS as product cards, with refine-by and sort like a results page */}
      <section id="projects" className="max-w-6xl mx-auto px-6 py-10">
        <Reveal className="mb-5">
          <SectionHead title={<>Results for “great engineer”</>} />
          <p className="text-sm -mt-2" style={{ color: "var(--text-muted)" }}>{results.length} {results.length === 1 ? "result" : "results"}{tag ? ` in “${tag}”` : ""}</p>
        </Reveal>
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <button type="button" onClick={() => setTag(null)} className="text-xs font-bold px-3 py-1.5 rounded-full border cursor-pointer" style={{ borderColor: tag ? "var(--border)" : AMZ_ORANGE, color: tag ? "var(--text-muted)" : AMZ_ORANGE }}>All</button>
          {tags.map((t) => (
            <button key={t} type="button" onClick={() => setTag(tag === t ? null : t)} className="text-xs font-semibold px-3 py-1.5 rounded-full border cursor-pointer" style={{ borderColor: tag === t ? AMZ_ORANGE : "var(--border)", color: tag === t ? AMZ_ORANGE : "var(--text-muted)" }}>{t}</button>
          ))}
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort by" className="ml-auto text-xs rounded border px-2 py-1.5 bg-transparent cursor-pointer" style={{ borderColor: "var(--border)" }}>
            <option value="featured">Sort: Featured</option><option value="name">Name A–Z</option><option value="newest">Newest arrivals</option>
          </select>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {results.map((p, i) => (
            <Reveal key={p.id} delay={i * 0.06}>
              <ResultCard lite={lite}>
                <div className="relative">
                  <ProjectThumb title={p.title.trim()} image={p.image} className="h-40" />
                  {(i === 0 || p.featured) && <span className="absolute top-2 left-2"><Badge tone={i === 0 ? "best" : "choice"}>{i === 0 ? "Best Seller" : "Amazon’s Choice"}</Badge></span>}
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-sm mb-1"><DetailLink project={p.id} className="hover:underline">{p.title.trim()}</DetailLink></h3>
                  <div className="flex items-center gap-2"><Stars value={4 + (p.id % 2)} /><span className="text-xs" style={{ color: "var(--text-muted)" }}>{[p.year, p.status].filter(Boolean).join(" · ")}</span></div>
                  <p className="text-sm my-2" style={{ color: "var(--text-muted)" }}>{p.description}</p>
                  {p.tags.length > 0 && <div className="flex flex-wrap gap-1.5 mb-3">{p.tags.slice(0, 4).map((t) => <span key={t} className="text-[10px] px-2 py-0.5 rounded border" style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>{t}</span>)}</div>}
                  <p className="font-bold mb-1">Open Source <span className="font-normal text-xs" style={{ color: "var(--text-muted)" }}>· Case study</span></p>
                  <p className="text-[11px] mb-3 flex items-center gap-1.5"><PrimeTick /><span style={{ color: "#4ade80" }}>In stock · FREE delivery</span></p>
                  <motion.button onClick={() => toggleCart(p.id)}
                    className="w-full py-2 rounded-full font-bold text-sm cursor-pointer"
                    style={cart.has(p.id) ? BTN_DONE : BTN_Y}
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                    {cart.has(p.id) ? "✓ Added to cart" : "Add to cart"}
                  </motion.button>
                </div>
              </ResultCard>
            </Reveal>
          ))}
        </div>
        {results.length === 0 && <p className="text-sm py-10 text-center" style={{ color: "var(--text-muted)" }}>No projects match this filter.</p>}
      </section>

      {/* EXPERIENCE as order history */}
      {showExperience && (
        <section id="experience" className="max-w-6xl mx-auto px-6 py-10 scroll-mt-28">
          <Reveal className="mb-2"><SectionHead title="Order history" aside={<p className="text-xs" style={{ color: "var(--text-muted)" }}>{experience.length} {experience.length === 1 ? "order" : "orders"} placed</p>} /></Reveal>
          <div className="space-y-6">
            {experience.map((e, i) => {
              const current = /present|current|now|ongoing/i.test(e.dates);
              return (
                <Reveal key={i} delay={i * 0.08} className="amz-card rounded-lg border p-5 overflow-hidden" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
                  <div className="flex items-start justify-between gap-3 flex-wrap -mx-5 -mt-5 mb-4 px-5 py-3" style={{ background: "var(--surface-2)", borderBottom: "1px solid var(--border)" }}>
                    <p className="text-xs" style={{ color: "var(--text-muted)" }}>ORDER PLACED<br /><b className="text-sm" style={{ color: "var(--text)" }}>{e.dates}</b></p>
                    <p className="text-xs" style={{ color: "var(--text-muted)" }}>SOLD BY<br /><b className="text-sm" style={{ color: "var(--text)" }}>{e.org}</b></p>
                    <p className="text-sm font-bold" style={{ color: current ? AMZ_ORANGE : "#4ade80" }}>{current ? "Out for delivery" : "Delivered"}</p>
                  </div>
                  <OrderTrack done={current ? 3 : 4} />
                  <h3 className="font-bold">{e.role}</h3>
                  <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>{e.description}</p>
                  <ExpDetail e={e} />
                </Reveal>
              );
            })}
          </div>
        </section>
      )}

      <section className="max-w-6xl mx-auto px-6 py-10">
        <Reveal className="rounded-lg overflow-hidden relative p-8 flex flex-wrap items-center justify-between gap-6" style={{ background: "linear-gradient(110deg,var(--accent-3) 55%,#37475a)", color: "#fff" }}>
          <span aria-hidden className="absolute left-0 right-0 bottom-0 h-2" style={{ backgroundColor: "#0b0f12", backgroundImage: "repeating-linear-gradient(90deg,#FFD814 0 16px,transparent 16px 32px)", backgroundSize: "100% 2px", backgroundRepeat: "no-repeat", backgroundPosition: "0 50%" }} />
          {lite ? (
            <div aria-hidden className="absolute right-6 bottom-2 text-5xl select-none">🚐📦</div>
          ) : (
            <motion.div aria-hidden className="absolute right-6 bottom-2 text-5xl select-none" animate={{ x: [0, -14, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}>🚐📦</motion.div>
          )}
          <div className="relative">
            <h2 className="font-display font-bold text-xl mb-1">Prime Dash — your delivery is on the way</h2>
            <p className="text-white/70 max-w-md">Steer the van, grab parcels, dodge potholes. Three lives, one route.</p>
          </div>
          <motion.button onClick={openGame} className="relative px-6 py-3 rounded-full font-bold mr-24 sm:mr-28 cursor-pointer" style={{ background: "var(--accent)", color: "var(--accent-contrast)" }} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>🎮 Play Prime Dash</motion.button>
        </Reveal>
      </section>

      <ThemeGallery place="home" />
      <ExtraSections />

      <footer id="contact" className="mt-6">
        <BackToTop />
        <div className="border-t" style={{ borderColor: "var(--border)", background: "#232F3E", color: "#fff" }}>
          <div className="max-w-6xl mx-auto px-6 py-10 grid sm:grid-cols-4 gap-8">
            <div>
              <h3 className="font-bold mb-3">Get to know {profile.firstName}</h3>
              <ul className="space-y-2 text-sm text-white/70">
                <li><button type="button" className="hover:underline cursor-pointer" onClick={() => go("about")}>About this item</button></li>
                <li><button type="button" className="hover:underline cursor-pointer" onClick={() => go("skills")}>Specifications</button></li>
                <li><button type="button" className="hover:underline cursor-pointer" onClick={() => go("projects")}>Shop all projects</button></li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold mb-3">Get in touch</h3>
              <p className="text-sm text-white/70">Open to roles, collabs, or just interesting conversations.</p>
            </div>
            <div>
              <h3 className="font-bold mb-3">Links</h3>
              <ul className="space-y-2 text-sm text-white/70">
                <li><a href={`mailto:${profile.email}`} className="hover:text-[var(--accent)] transition-colors"><IconLabel text="✉ Email" /></a></li>
                <li><a href={profile.socials.github} className="hover:text-[var(--accent)] transition-colors"><IconLabel text="⌥ GitHub" /></a></li>
                <li><a href={profile.socials.linkedin} className="hover:text-[var(--accent)] transition-colors"><IconLabel text="in LinkedIn" /></a></li>
              </ul>
            </div>
            <div className="flex flex-col sm:items-end justify-between gap-4">
              <a href="/edit" className="text-xs font-bold opacity-60 hover:opacity-100 transition-opacity self-start sm:self-end">✎ Edit</a>
              <p className="text-xs text-white/60">© {new Date().getFullYear()} {profile.fullName}</p>
            </div>
          </div>
          <div className="border-t" style={{ borderColor: "rgba(255,255,255,.12)" }}>
            <div className="max-w-6xl mx-auto px-6 py-5 flex flex-wrap items-center justify-center gap-3 text-xs text-white/75">
              <AmazonWordmark name={profile.firstName} />
              <span className="px-3 py-1 rounded border border-white/25">🌐 English</span>
              <span className="px-3 py-1 rounded border border-white/25">📍 {profile.location}</span>
            </div>
          </div>
          <div className="max-w-6xl mx-auto px-6 pb-6"><LiteSwitch /></div>
        </div>
      </footer>
    </div>
  );
}
