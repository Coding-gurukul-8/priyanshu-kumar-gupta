"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { Avatar, ProjectThumb } from "@/components/shared/Avatar";
import { CountUp } from "@/components/shared/CountUp";
import { MailForm, ok, projectLink, stripName, useSocials, useTechGroups } from "./common";
import { DetailLink } from "@/components/shared/DetailModal";
import { SocialLabel } from "@/components/shared/SocialIcon";
import { ThemeGallery } from "@/components/shared/ThemeGallery";
import { useAmazonCart } from "@/lib/useAmazonCart";
import { useAmazonSearch } from "@/lib/useAmazonSearch";
import { useLite } from "@/lib/useLite";
import {
  AMZ_ORANGE, AMZ_STATS, AmazonHeader, BackToTop, Badge, BTN_DONE, BTN_O, BTN_Y, Breadcrumb, Bundle, DeliveryLine, LiteSwitch, PrimeTick, RatingHistogram, Stars,
} from "@/components/shared/AmazonBits";

const box = { background: "var(--surface)", borderColor: "var(--border)" } as const;
const LINK = "#5bb0d6";

function About() {
  const { data: { profile, education, stats, settings } } = usePortfolioData();
  const { openPage } = useApp();
  const facts: [string, string | undefined][] = [
    ["Ships from", profile.location], ["Status", profile.status], ["Focus", profile.focus], ["Open to", profile.openTo],
    ["Availability", profile.availability], ["Languages", profile.languages],
    ["Interests", profile.interests.filter(Boolean).join(", ")],
  ];
  const rows = facts.filter(([, v]) => !!v && v.trim() !== "") as [string, string][];
  return (
    <div>
      <Breadcrumb trail={["Portfolio", "Software", profile.fullName]} />
      <div className="grid lg:grid-cols-[1fr_1.2fr_300px] gap-8 mb-10">
        <Avatar shape="rounded" className="w-full aspect-square" />
        <div>
          <p className="text-sm mb-1" style={{ color: LINK }}>Visit the {profile.firstName} Store</p>
          <h1 className="text-2xl font-bold mb-1">{profile.fullName} — {profile.role}</h1>
          <p className="text-sm mb-2 flex items-center gap-2 flex-wrap"><span className="font-bold">{AMZ_STATS.score}</span><Stars value={Number(AMZ_STATS.score)} /><span style={{ color: LINK }}>{AMZ_STATS.ratings} ratings</span> <Badge tone="dark">#1 Best Seller in Portfolios</Badge></p>
          <div className="border-y py-3 mb-3" style={{ borderColor: "var(--border)" }}><span className="text-3xl font-extrabold">{profile.priceLabel ?? "FREE"}</span><span className="ml-2 text-sm text-white/60">{profile.priceNote ?? "Available now, ships immediately"}</span></div>
          <h2 className="font-bold mb-2">About this item</h2>
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-white/80 mb-4">{profile.bio.split("\n").filter(Boolean).map((l, i) => <li key={i}>{l}</li>)}</ul>
          {profile.bioSecondary && <p className="text-sm text-white/65">{profile.bioSecondary}</p>}
        </div>
        <aside className="rounded-lg border p-5 self-start lg:sticky lg:top-28" style={box}>
          <p className="text-2xl font-extrabold mb-2">{profile.priceLabel ?? "FREE"}</p>
          <DeliveryLine className="mb-2" />
          <p className="text-lg font-bold mb-1" style={{ color: "#4ade80" }}>In stock</p>
          <p className="text-xs text-white/60 mb-4">Ships from {profile.location} · Sold by {profile.firstName}</p>
          <button type="button" onClick={() => openPage("contact")} className="w-full py-2.5 rounded-full font-bold mb-2 cursor-pointer" style={BTN_Y}>Hire now</button>
          <button type="button" onClick={() => openPage("projects")} className="w-full py-2.5 rounded-full font-bold cursor-pointer" style={BTN_O}>See the catalogue</button>
          <p className="text-[11px] mt-3 text-white/55"><span aria-hidden>🔒</span> Secure transaction · no card needed</p>
        </aside>
      </div>

      <div className="mb-10"><Bundle /></div>

      {settings.sections.stats && stats.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
          {stats.map((s, i) => <div key={i} className="rounded-lg border p-4 text-center" style={box}><p className="text-3xl font-extrabold" style={{ color: AMZ_ORANGE }}><CountUp value={s.value} /></p><p className="text-xs text-white/60 uppercase">{s.label}</p></div>)}
        </div>
      )}

      <div className="grid lg:grid-cols-[1fr_320px] gap-10">
        <section>
          {rows.length > 0 && (
            <>
              <h2 className="font-bold text-lg mb-3">Product information</h2>
              <table className="w-full text-sm border mb-8" style={{ borderColor: "var(--border)" }}>
                <tbody>{rows.map(([k, v]) => <tr key={k} className="border-b even:bg-white/[0.03]" style={{ borderColor: "var(--border)" }}><th className="text-left p-3 w-1/3 font-semibold align-top" style={{ background: "var(--surface)" }}>{k}</th><td className="p-3 text-white/75">{v}</td></tr>)}</tbody>
              </table>
            </>
          )}
          {education.length > 0 && (
            <>
              <h2 className="font-bold text-lg mb-3">Education</h2>
              <table className="w-full text-sm border" style={{ borderColor: "var(--border)" }}><tbody>{education.map((e, i) => <tr key={i} className="border-b" style={{ borderColor: "var(--border)" }}><th className="text-left p-3 w-1/3 font-semibold align-top" style={{ background: "var(--surface)" }}><DetailLink edu={i} className="font-semibold hover:underline">{e.degree}</DetailLink></th><td className="p-3 text-white/75">{e.school} · {e.dates}{e.grade ? ` · ${e.grade}` : ""}</td></tr>)}</tbody></table>
            </>
          )}
        </section>
        <section className="rounded-lg border p-5 self-start" style={box}>
          <h2 className="font-bold text-lg mb-3">Customer reviews</h2>
          <RatingHistogram />
        </section>
      </div>
    </div>
  );
}

function Specs() {
  const { data: { skills } } = usePortfolioData();
  const groups = useTechGroups();
  const lite = useLite(true);
  const [cat, setCat] = useState<string>("All");
  const shown = cat === "All" ? groups : groups.filter(([c]) => c === cat);
  return (
    <div className="max-w-4xl">
      <Breadcrumb trail={["Portfolio", "Specifications"]} />
      <h1 className="text-2xl font-bold mb-5">Technical specifications</h1>
      {skills.map((s) => (
        <div key={s.id} className="amz-card mb-5 rounded-lg border p-5" style={{ ...box, borderLeft: `4px solid ${AMZ_ORANGE}` }}>
          <h2 className="font-bold mb-1">{s.title}</h2>
          <p className="text-sm text-white/65 mb-3">{s.description}</p>
          <div className="flex flex-wrap gap-2">{s.tags.map((t) => <span key={t} className="text-xs px-3 py-1 rounded-full border" style={{ borderColor: AMZ_ORANGE, color: AMZ_ORANGE }}>{t}</span>)}</div>
        </div>
      ))}
      {groups.length > 0 && (
        <>
          <div className="flex items-center justify-between gap-3 flex-wrap mt-8 mb-3">
            <h2 className="font-bold text-lg">Customer ratings by technology</h2>
            <div className="flex flex-wrap gap-2">
              {["All", ...groups.map(([c]) => c)].map((c) => (
                <button key={c} type="button" onClick={() => setCat(c)} className="text-xs font-semibold px-3 py-1.5 rounded-full border cursor-pointer" style={{ borderColor: cat === c ? AMZ_ORANGE : "var(--border)", color: cat === c ? AMZ_ORANGE : "var(--text-muted)" }}>{c}</button>
              ))}
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {shown.map(([c, items]) => (
              <div key={c}>
                <h3 className="text-sm font-bold mb-2 text-white/60">{c}</h3>
                {items.map((t) => (
                  typeof t.level === "number" ? (
                    <div key={t.name} className="flex items-center gap-3 text-sm mb-2">
                      <span className="w-28 shrink-0" style={{ color: LINK }}>{t.name}</span>
                      <div className="flex-1 h-4 rounded border overflow-hidden" style={{ borderColor: "var(--border)" }}>
                        {lite
                          ? <div className="h-full" style={{ background: AMZ_ORANGE, width: `${t.level}%` }} />
                          : <motion.div className="h-full" style={{ background: AMZ_ORANGE }} initial={{ width: 0 }} whileInView={{ width: `${t.level}%` }} viewport={{ once: true }} transition={{ duration: 0.9 }} />}
                      </div>
                      <span className="w-10 text-right text-white/60">{t.level}%</span>
                    </div>
                  ) : (
                    <span key={t.name} className="inline-block text-xs px-3 py-1 rounded-full border mr-2 mb-2" style={{ borderColor: "var(--border)", color: LINK }}>{t.name}</span>
                  )
                ))}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

type Sort = "featured" | "name" | "newest";

function Shop() {
  const { data: { projects } } = usePortfolioData();
  const { playSound } = useApp();
  const cart = useAmazonCart();
  const [sort, setSort] = useState<Sort>("featured");
  const [status, setStatus] = useState<string | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false); // phones: the Refine-by panel folds away
  const search = useAmazonSearch();
  const term = search.q.toLowerCase();

  const statuses = useMemo(() => Array.from(new Set(projects.map((p) => (p.status ?? "").trim()).filter(Boolean))), [projects]);
  const tags = useMemo(() => Array.from(new Set(projects.flatMap((p) => p.tags))).slice(0, 14), [projects]);
  const list = useMemo(() => {
    const out = projects.filter((p) =>
      (!status || (p.status ?? "").trim() === status) &&
      (picked.length === 0 || picked.some((t) => p.tags.includes(t))) &&
      (!term || [p.title, p.description, p.tags.join(" "), p.role ?? ""].join(" ").toLowerCase().includes(term)));
    if (sort === "name") out.sort((a, b) => stripName(a.title).localeCompare(stripName(b.title)));
    if (sort === "newest") out.sort((a, b) => (b.year ?? "").localeCompare(a.year ?? ""));
    return out;
  }, [projects, status, picked, sort, term]);

  const toggle = (id: number) => { playSound(cart.has(id) ? "click" : "pop"); cart.toggle(id); };
  const active = !!status || picked.length > 0;
  const filterCount = (status ? 1 : 0) + picked.length;

  return (
    <div>
      <Breadcrumb trail={["Portfolio", "All projects"]} />
      <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
        <div>
          <h1 className="text-2xl font-bold">{list.length} {list.length === 1 ? "result" : "results"} for “{search.q || "projects"}”</h1>
          {search.q && <button type="button" onClick={() => search.clear()} className="text-xs mt-1 cursor-pointer" style={{ color: LINK }}>✕ Clear search</button>}
        </div>
        <div className="flex items-center gap-3 text-sm">
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort by" className="rounded border px-2 py-1.5 bg-transparent cursor-pointer" style={{ borderColor: "var(--border)" }}>
            <option value="featured">Sort by: Featured</option><option value="name">Name A–Z</option><option value="newest">Newest arrivals</option>
          </select>
          <span>🛒 {cart.ids.length}</span>
        </div>
      </div>
      <button type="button" onClick={() => setShowFilters((v) => !v)} aria-expanded={showFilters}
        className="md:hidden w-full mb-4 py-2.5 rounded-lg border font-bold text-sm cursor-pointer flex items-center justify-between px-4" style={box}>
        <span>Refine by{filterCount ? ` (${filterCount})` : ""}</span><span aria-hidden>{showFilters ? "▴" : "▾"}</span>
      </button>

      <div className="grid md:grid-cols-[210px_1fr] gap-6">
        <aside className={`rounded-lg border p-4 self-start text-sm md:sticky md:top-28 ${showFilters ? "" : "hidden md:block"}`} style={box}>
          <div className="flex items-center justify-between mb-2"><p className="font-bold">Refine by</p>{(active || !!search.q) && <button type="button" onClick={() => { setStatus(null); setPicked([]); search.clear(); }} className="text-xs cursor-pointer" style={{ color: LINK }}>Clear all</button>}</div>
          {statuses.length > 0 && (
            <div className="mb-4">
              <p className="font-semibold text-xs uppercase tracking-wide mb-1.5 text-white/55">Availability</p>
              {statuses.map((s) => (
                <label key={s} className="flex items-center gap-2 py-0.5 cursor-pointer"><input type="radio" name="amz-status" checked={status === s} onChange={() => setStatus(s)} className="accent-[#FF9900]" />{s}</label>
              ))}
            </div>
          )}
          {tags.length > 0 && (
            <div>
              <p className="font-semibold text-xs uppercase tracking-wide mb-1.5 text-white/55">Technology</p>
              {tags.map((t) => (
                <label key={t} className="flex items-center gap-2 py-0.5 cursor-pointer"><input type="checkbox" checked={picked.includes(t)} onChange={() => setPicked((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]))} className="accent-[#FF9900]" />{t}</label>
              ))}
            </div>
          )}
        </aside>

        <div className="space-y-4">
          {list.map((p, i) => (
            <article key={p.id} className="amz-card grid sm:grid-cols-[200px_1fr_220px] gap-5 rounded-lg border p-4" style={box}>
              <div className="relative">
                <ProjectThumb title={stripName(p.title)} image={p.image} className="min-h-[140px] h-full rounded" />
                {(i === 0 || p.featured) && <span className="absolute top-2 left-2"><Badge tone={i === 0 ? "best" : "choice"}>{i === 0 ? "Best Seller" : "Amazon’s Choice"}</Badge></span>}
              </div>
              <div>
                <h2 className="font-bold text-lg" style={{ color: LINK }}><DetailLink project={p.id} className="hover:underline">{stripName(p.title)}</DetailLink></h2>
                <p className="text-sm mb-1 flex items-center gap-2"><Stars value={4 + (p.id % 2)} /> <span className="text-white/50">{[p.year, p.status].filter(Boolean).join(" · ")}</span></p>
                <p className="text-sm text-white/70 mb-2">{p.description}</p>
                <ul className="list-disc pl-5 text-xs text-white/55 space-y-0.5 mb-2">{(p.highlights ?? []).slice(0, 3).map((h, k) => <li key={k}>{h}</li>)}</ul>
                <div className="flex flex-wrap gap-1.5">{p.tags.slice(0, 5).map((t) => <span key={t} className="text-[10px] px-2 py-0.5 rounded border" style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>{t}</span>)}</div>
              </div>
              <div className="text-sm">
                <p className="text-2xl font-extrabold mb-1">{(p.status ?? "").includes("Live") ? "FREE" : "Included"}</p>
                <p className="text-[11px] mb-1 flex items-center gap-1.5"><PrimeTick /><span style={{ color: "#4ade80" }}>FREE delivery · In stock</span></p>
                <p className="text-white/55 mb-3">By {p.role?.trim()}</p>
                <button type="button" onClick={() => toggle(p.id)} className="w-full py-2 rounded-full font-bold mb-2 cursor-pointer" style={cart.has(p.id) ? BTN_DONE : BTN_Y}>{cart.has(p.id) ? "✓ In cart" : "Add to cart"}</button>
                <a href={projectLink(p)} target="_blank" rel="noreferrer" className="block text-center py-2 rounded-full font-bold" style={BTN_O}>{ok(p.demo) ? "Buy now — live demo" : "View source"}</a>
              </div>
            </article>
          ))}
          {list.length === 0 && <p className="text-sm py-10 text-center text-white/60">No projects match these filters.</p>}
        </div>
      </div>
    </div>
  );
}

function Seller() {
  const { openPage } = useApp();
  const { data: { profile, projects } } = usePortfolioData();
  const socials = useSocials();
  const cart = useAmazonCart();
  const carted = projects.filter((p) => cart.ids.includes(p.id)).map((p) => p.title.trim());
  const qa = ([
    ["Is this available right now?", profile.availability],
    ["Where does it ship from?", profile.location],
    ["What kind of work is the seller open to?", profile.openTo],
    ["What is the seller doing at the moment?", profile.status],
  ] as [string, string][]).filter(([, a]) => !!a && a.trim() !== "");
  return (
    <div className="max-w-4xl">
      <Breadcrumb trail={["Portfolio", "Seller profile"]} />
      {/* storefront banner, like a brand store on Amazon */}
      <div className="rounded-lg overflow-hidden mb-8 border" style={box}>
        <div className="relative h-24 sm:h-32" style={{ background: "linear-gradient(110deg,#131921 0%,#232F3E 55%,#37475a)" }}>
          <div aria-hidden className="absolute inset-0 opacity-30" style={{ background: "radial-gradient(circle at 88% 15%, #FF9900, transparent 45%)" }} />
          <span className="absolute right-4 top-3"><PrimeTick /></span>
          <p className="absolute left-5 bottom-3 font-display font-extrabold text-xl sm:text-3xl text-white">{profile.firstName}’s Store</p>
        </div>
        <nav aria-label="Store" className="flex gap-1 px-3 py-1.5 text-sm overflow-x-auto" style={{ background: "var(--surface-2)" }}>
          {([["Store home", "home"], ["All products", "projects"], ["About", "about"], ["Specifications", "skills"]] as const).map(([l, pg]) => (
            <button key={l} type="button" onClick={() => openPage(pg)} className="px-3 py-1.5 rounded whitespace-nowrap cursor-pointer hover:bg-white/10">{l}</button>
          ))}
          <span className="px-3 py-1.5 font-bold whitespace-nowrap" style={{ boxShadow: `inset 0 -2px 0 ${AMZ_ORANGE}` }}>Ask the seller</span>
        </nav>
      </div>
      <div className="grid md:grid-cols-[320px_1fr] gap-8">
        <div className="rounded-lg border p-5 self-start" style={box}>
          <Avatar shape="circle" className="w-24 h-24 mb-3" />
          <h1 className="font-bold text-xl">{profile.fullName}</h1>
          <p className="text-sm mb-2 flex items-center gap-1.5"><Stars value={Number(AMZ_STATS.score)} /> {AMZ_STATS.positive}% positive · {AMZ_STATS.ratings} ratings</p>
          <p className="text-sm text-white/65 mb-3">{profile.tagline}</p>
          <p className="text-sm">📍 {profile.location}</p>{ok(profile.phone) && <p className="text-sm">📞 {profile.phone}</p>}<p className="text-sm mb-3">✉ {profile.email}</p>
          <div className="flex flex-wrap gap-2">{socials.map(([l, h]) => <a key={l} href={h} target="_blank" rel="noreferrer" className="text-xs px-3 py-1.5 rounded-full border" style={{ borderColor: "var(--border)" }}><SocialLabel name={l} size={13} /></a>)}</div>
          {ok(profile.resumeUrl) && <a href={profile.resumeUrl as string} target="_blank" rel="noreferrer" className="block text-center text-sm font-bold py-2 rounded-full mt-4" style={BTN_O}>Download résumé</a>}
        </div>
        <div>
          <h2 className="font-bold text-xl mb-1">Ask the seller a question</h2>
          <p className="text-sm text-white/60 mb-4">Typically replies quickly · {profile.openTo}</p>
          {carted.length > 0 && (
            <div className="rounded-lg border p-3 mb-4 text-sm" style={box}>
              <p className="font-bold mb-1">Your cart ({carted.length}) goes with this message</p>
              <p className="text-white/70">{carted.join(" · ")}</p>
            </div>
          )}
          <MailForm key={carted.join("|")} initialMessage={carted.length ? `Hi ${profile.firstName}, I looked at: ${carted.join(", ")}.\n\n` : ""} inputClass="w-full rounded border px-3 py-2.5 text-sm bg-transparent outline-none focus:border-[#FF9900]" btnClass="px-8 py-2.5 rounded-full font-bold cursor-pointer" btnStyle={BTN_Y} label="Send to seller" />
        </div>
      </div>
      {qa.length > 0 && (
        <section className="mt-10">
          <h2 className="font-bold text-lg mb-3">Customer questions &amp; answers</h2>
          <div className="space-y-4">
            {qa.map(([q, a]) => (
              <div key={q} className="rounded-lg border p-4" style={box}>
                <p className="text-sm font-bold mb-1"><span className="text-white/50 font-normal mr-2">Question:</span>{q}</p>
                <p className="text-sm text-white/80"><span className="text-white/50 mr-2">Answer:</span>{a}</p>
                <p className="text-[11px] mt-1" style={{ color: "#4ade80" }}>By the seller</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export function AmazonPages() {
  const { page } = useApp();
  return (
    <div className="min-h-screen flex flex-col" style={{ background: "var(--bg)", color: "var(--text)" }}>
      <AmazonHeader />
      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 flex-1"><motion.div key={page} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        {page === "about" && <><About /><ThemeGallery place="about" /></>}{page === "skills" && <Specs />}{page === "projects" && <Shop />}{page === "contact" && <Seller />}
      </motion.div></main>
      <BackToTop />
      <div className="px-6 py-4 flex justify-center" style={{ background: "#232F3E" }}><LiteSwitch /></div>
    </div>
  );
}
