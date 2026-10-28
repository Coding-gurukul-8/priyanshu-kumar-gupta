"use client";

import { CSSProperties, ReactNode, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { SitePage } from "@/lib/types";
import { MailForm, projectLink, stripName, useSocials, useTechGroups } from "./common";
import { DetailLink } from "@/components/shared/DetailModal";
import { SocialLabel } from "@/components/shared/SocialIcon";
import { ThemeGallery } from "@/components/shared/ThemeGallery";
import { BashBar, BashRoot } from "@/components/shared/BashUI";
import { THEMES, setBashTheme, slugOf, userOf } from "@/components/shared/BashBits";

/* Classic's own identity: the portfolio is a code editor.
   Each page is a file tab — README.md · skills.json · projects.ts · contact.sh */
const FILES: { name: string; page: SitePage; icon: string }[] = [
  { name: "README.md", page: "about", icon: "ⓘ" },
  { name: "skills.json", page: "skills", icon: "{}" },
  { name: "projects.ts", page: "projects", icon: "TS" },
  { name: "contact.sh", page: "contact", icon: "$" },
];
const C = { bg: "#1b1d23", side: "#15171c", line: "#2a2d36", text: "#d7dae0", dim: "#6b7080", key: "#ff6b5b", str: "#98c379", num: "#e5c07b", fn: "#61afef", kw: "#c678dd" };
const mono = { fontFamily: "var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace)" } as const;

/** Line-numbered code block (lines reveal one after another) */
function Lines({ children }: { children: ReactNode[] }) {
  return (
    <div className="bs-code bs-mono">
      {children.map((c, i) => (
        <div key={i} className="bs-row" style={{ "--d": `${Math.min(i, 26) * 22}ms` } as CSSProperties}><span className="n">{i + 1}</span><span className="l">{c}</span></div>
      ))}
    </div>
  );
}
const k = (t: string) => <span style={{ color: C.key }}>{t}</span>;
const s = (t: string) => <span style={{ color: C.str }}>&quot;{t}&quot;</span>;

function About() {
  const { data: { profile, education, stats, settings } } = usePortfolioData();
  const { openPage } = useApp();
  const bio = [...profile.bio.split("\n"), ...(profile.bioSecondary ? profile.bioSecondary.split("\n") : [])].filter(Boolean);
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-8">
      <article>
        <h1 className="font-display font-bold mb-1" style={{ fontSize: "clamp(2rem,5vw,3.2rem)", color: "#fff" }}># {profile.fullName}</h1>
        <p className="mb-6" style={{ color: C.fn, ...mono }}>{profile.role}</p>
        <Lines>{[
          <span key="a" style={{ color: C.dim }}>&lt;!-- about --&gt;</span>,
          ...bio.map((l, i) => <span key={i}>{l}</span>),
          <span key="b" />,
          <span key="c">{k("location")}: {s(profile.location)}</span>,
          <span key="d">{k("status")}: {s(profile.status)}</span>,
          <span key="e">{k("open_to")}: {s(profile.openTo)}</span>,
        ]}</Lines>
        <div className="flex gap-3 mt-8">
          <button type="button" onClick={() => openPage("projects")} className="px-5 py-2.5 rounded font-bold cursor-pointer" style={{ background: C.key, color: "#1b1d23" }}>$ open projects.ts</button>
          <button type="button" onClick={() => openPage("contact")} className="px-5 py-2.5 rounded font-bold border cursor-pointer" style={{ borderColor: C.line }}>$ ./contact.sh</button>
        </div>
      </article>
      <aside className="space-y-5">
        {settings.sections.stats && stats.length > 0 && (
          <div className="rounded-lg border p-4" style={{ borderColor: C.line, background: C.side }}>
            <p className="text-xs mb-3" style={{ color: C.dim, ...mono }}>{"// git log --stat"}</p>
            {stats.map((st, i) => (
              <div key={i} className="flex justify-between py-1.5 border-b last:border-0 text-sm" style={{ borderColor: C.line, ...mono }}>
                <span style={{ color: C.dim }}>{st.label}</span><span style={{ color: C.num }}>{st.value}</span>
              </div>
            ))}
          </div>
        )}
        <div className="rounded-lg border p-4" style={{ borderColor: C.line, background: C.side }}>
          <p className="text-xs mb-3" style={{ color: C.dim, ...mono }}>{"// education.log"}</p>
          {education.map((e, i) => (
            <div key={i} className="mb-3 last:mb-0 pl-3 border-l-2" style={{ borderColor: C.key }}>
              <p className="text-sm font-semibold"><DetailLink edu={i} className="hover:underline">{stripName(e.degree)}</DetailLink></p>
              <p className="text-xs" style={{ color: C.dim }}>{e.school} · {e.dates}{e.grade ? ` · ${e.grade}` : ""}</p>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}

function Skills() {
  const { data: { skills } } = usePortfolioData();
  const groups = useTechGroups();
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <Lines>{[
        <span key="o">{"{"}</span>,
        ...skills.flatMap((sk, i) => [
          <span key={sk.id + "k"} className="pl-4">{s(sk.title)}: {"{"}</span>,
          <span key={sk.id + "d"} className="pl-8">{k("about")}: {s(sk.description)},</span>,
          <span key={sk.id + "t"} className="pl-8">{k("tags")}: [{sk.tags.map((t, j) => <span key={t}>{j > 0 && ", "}{s(t)}</span>)}]</span>,
          <span key={sk.id + "e"} className="pl-4">{"}"}{i < skills.length - 1 ? "," : ""}</span>,
        ]),
        <span key="c">{"}"}</span>,
      ]}</Lines>
      <div>
        <p className="text-xs mb-3" style={{ color: C.dim, ...mono }}>{"// package.json — dependencies"}</p>
        {groups.map(([cat, items]) => (
          <div key={cat} className="mb-5">
            <p className="text-sm font-bold mb-2" style={{ color: C.kw, ...mono }}>{cat}</p>
            <div className="space-y-1.5">
              {items.map((t) => (
                <div key={t.name} className="flex items-center gap-3 text-sm" style={mono}>
                  <span className="w-32 truncate">{t.name}</span>
                  {typeof t.level === "number" ? (
                    <>
                      <span className="flex-1 h-2 rounded-sm overflow-hidden" style={{ background: C.line }}>
                        <motion.span className="block h-full" style={{ background: C.key }} initial={{ width: 0 }} whileInView={{ width: `${t.level}%` }} viewport={{ once: true }} transition={{ duration: 0.8 }} />
                      </span>
                      <span className="w-10 text-right" style={{ color: C.num }}>^{t.level}</span>
                    </>
                  ) : <span style={{ color: C.dim }}>latest</span>}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Projects({ sel, setSel }: { sel: number; setSel: (i: number) => void }) {
  const { data: { projects } } = usePortfolioData();
  const p = projects[Math.min(sel, projects.length - 1)];
  if (!p) return null;
  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="bs-only-md rounded-lg border p-2 h-fit" style={{ borderColor: C.line, background: C.side }}>
        <p className="text-xs px-2 py-1.5" style={{ color: C.dim, ...mono }}>EXPLORER / src</p>
        {projects.map((pr, i) => (
          <button key={pr.id} type="button" onClick={() => setSel(i)} className="w-full text-left px-2 py-1.5 rounded text-sm cursor-pointer truncate" style={{ ...mono, background: i === sel ? C.line : "transparent", color: i === sel ? "#fff" : C.dim }}>
            <span style={{ color: C.fn }}>TS</span> {pr.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 28)}.ts
          </button>
        ))}
      </div>
      <motion.div key={p.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }}>
        <Lines>{[
          <span key="a"><span style={{ color: C.kw }}>export const</span> <span style={{ color: C.fn }}>project</span> = {"{"}</span>,
          <span key="b" className="pl-4">{k("title")}: {s(p.title.trim())},</span>,
          <span key="c" className="pl-4">{k("about")}: {s(p.description)},</span>,
          <span key="d" className="pl-4">{k("stack")}: [{p.tags.map((t, j) => <span key={t}>{j > 0 && ", "}{s(t)}</span>)}],</span>,
          ...(p.year ? [<span key="y" className="pl-4">{k("year")}: <span style={{ color: C.num }}>{p.year}</span>,</span>] : []),
          ...(p.highlights ?? []).map((h, i) => <span key={"h" + i} className="pl-4" style={{ color: C.dim }}>{"// "}{h}</span>),
          <span key="z">{"}"}</span>,
        ]}</Lines>
        <a href={projectLink(p)} target="_blank" rel="noreferrer" className="inline-block mt-6 px-5 py-2.5 rounded font-bold" style={{ background: C.key, color: "#1b1d23" }}>$ run --open ↗</a>
        <DetailLink project={p.id} className="inline-block mt-6 ml-3 px-5 py-2.5 rounded border font-bold" style={{ borderColor: C.line }}>$ cat details</DetailLink>
      </motion.div>
    </div>
  );
}

function Contact() {
  const { data: { profile } } = usePortfolioData();
  const socials = useSocials();
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="rounded-lg border overflow-hidden" style={{ borderColor: C.line, background: "#101216" }}>
        <div className="flex items-center gap-1.5 px-3 py-2 border-b" style={{ borderColor: C.line }}>
          {["#ff5f56", "#ffbd2e", "#27c93f"].map((c) => <span key={c} className="w-3 h-3 rounded-full" style={{ background: c }} />)}
          <span className="ml-2 text-xs" style={{ color: C.dim, ...mono }}>~/contact — zsh</span>
        </div>
        <div className="p-4 text-sm space-y-1.5" style={mono}>
          <p><span style={{ color: C.str }}>➜</span> whoami</p><p style={{ color: C.dim }}>{profile.fullName}</p>
          <p><span style={{ color: C.str }}>➜</span> cat email.txt</p>
          <p><a href={`mailto:${profile.email}`} style={{ color: C.fn }}>{profile.email}</a></p>
          <p><span style={{ color: C.str }}>➜</span> ls links/</p>
          <p className="flex flex-wrap gap-x-4">{socials.map(([n, h]) => <a key={n} href={h} target="_blank" rel="noreferrer" style={{ color: C.key }}><SocialLabel name={n} label={n.toLowerCase().replace(/[^a-z]/g, "")} size={14} /></a>)}</p>
          <p><span style={{ color: C.str }}>➜</span> <motion.span className="inline-block w-2 h-4 align-middle" style={{ background: C.text }} animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1, repeat: Infinity }} /></p>
        </div>
      </div>
      <div>
        <p className="text-xs mb-3" style={{ color: C.dim, ...mono }}>$ ./send-message.sh</p>
        <MailForm inputClass="w-full rounded px-3 py-2.5 text-sm border outline-none bg-[#15171c] border-[#2a2d36] focus:border-[#ff6b5b]" btnClass="px-6 py-2.5 rounded font-bold cursor-pointer" btnStyle={{ background: C.key, color: "#1b1d23" }} label="$ send ⏎" />
      </div>
    </div>
  );
}

const NAMEMAP: Record<string, SitePage> = { readme: "about", "readme.md": "about", about: "about", skills: "skills", "skills.json": "skills", projects: "projects", "projects.ts": "projects", contact: "contact", "contact.sh": "contact" };

export function ClassicPages() {
  const { page, openPage, openGame, switchCompany } = useApp();
  const { data: { profile, projects } } = usePortfolioData();
  const user = userOf(profile.firstName);
  const [sel, setSel] = useState(0);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmd, setCmd] = useState("");
  const [msg, setMsg] = useState("");
  const msgTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cur = projects[Math.min(sel, projects.length - 1)];

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      if (e.key === ":" && !e.metaKey && !e.ctrlKey) { e.preventDefault(); setCmd(""); setCmdOpen(true); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);
  useEffect(() => () => { if (msgTimer.current) clearTimeout(msgTimer.current); }, []);

  const say = (m: string) => { setMsg(m); if (msgTimer.current) clearTimeout(msgTimer.current); msgTimer.current = setTimeout(() => setMsg(""), 4500); };
  const runCmd = (raw: string) => {
    const [c, ...a] = raw.trim().replace(/^:/, "").split(/\s+/);
    const arg = a.join(" ").toLowerCase();
    setCmdOpen(false);
    if (!c) return;
    if (["q", "q!", "quit", "wq", "x", "qa"].includes(c)) openPage("home");
    else if (["e", "edit", "open", "b"].includes(c)) {
      const dest = NAMEMAP[arg.replace(/^projects\//, "")];
      const pi = projects.findIndex((p) => slugOf(p.title) === arg.replace(/^projects\//, "").replace(/\.ts$/, ""));
      if (dest) openPage(dest); else if (pi >= 0) { setSel(pi); openPage("projects"); } else say(`E484: Can't open file ${arg || "(none)"}`);
    } else if (c === "theme") { if (setBashTheme(arg)) say(`accent: ${arg}`); else say(`themes: ${Object.keys(THEMES).join(" · ")}`); }
    else if (c === "play" || c === "game") openGame();
    else if (c === "switch" || c === "logout") switchCompany();
    else if (c === "help" || c === "h") say(":q home · :e <file|project> · :theme <name> · :play · :switch");
    else say(`E492: Not an editor command: ${c}`);
  };

  const file = FILES.find((f) => f.page === page);
  const crumb = page === "projects" && cur ? `${user}-portfolio › projects › ${slugOf(cur.title)}.ts` : `${user}-portfolio › ${file?.name ?? ""}`;
  return (
    <BashRoot>
      <BashBar />
      <div className="bs-ed">
        <aside className="bs-exp bs-mono" aria-label="Explorer">
          <h4>EXPLORER</h4>
          <div className="bs-white" style={{ padding: "4px 14px", fontWeight: 600 }}>▾ {user}-portfolio</div>
          {FILES.map((f) => (
            <button key={f.page} type="button" className={`bs-file ${page === f.page ? "on" : ""}`} onClick={() => openPage(f.page)}><span className="bs-fn">{f.icon}</span>{f.name}</button>
          ))}
          {projects.length > 0 && <div className="bs-dim" style={{ padding: "8px 14px 2px 22px" }}>▾ projects/</div>}
          {projects.map((p, i) => (
            <button key={p.id} type="button" className={`bs-file sub ${page === "projects" && i === sel ? "on" : ""}`} onClick={() => { setSel(i); openPage("projects"); }}><span className="bs-fn">TS</span>{slugOf(p.title)}.ts</button>
          ))}
          <p className="bs-dim" style={{ padding: "16px 14px 0", fontSize: 11, lineHeight: 1.6 }}>press <b className="bs-ac">:</b> for commands<br />:q home · :e skills · :theme amber</p>
        </aside>
        <div className="bs-edmain">
          <nav className="bs-tabs bs-mono" aria-label="Files">
            {FILES.map((f) => (
              <button key={f.page} type="button" className={`bs-tab ${page === f.page ? "on" : ""}`} aria-current={page === f.page ? "page" : undefined} onClick={() => openPage(f.page)}><span className="bs-fn">{f.icon}</span>{f.name}</button>
            ))}
          </nav>
          <div className="bs-crumb bs-mono">{crumb}</div>
          <main className="bs-edbody">
            <motion.div key={page} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
              {page === "about" && <><About /><ThemeGallery place="about" /></>}
              {page === "skills" && <Skills />}
              {page === "projects" && <Projects sel={sel} setSel={setSel} />}
              {page === "contact" && <Contact />}
            </motion.div>
          </main>
        </div>
      </div>
      <div className="bs-status bs-mono">
        <button type="button" className="seg bs-mode" onClick={() => { setCmd(""); setCmdOpen(true); }} title="Command line">{cmdOpen ? "COMMAND" : "NORMAL"}</button>
        <span className="seg hide-sm"> main ✓</span>
        {cmdOpen ? (
          <form className="bs-cmdline" onSubmit={(e) => { e.preventDefault(); runCmd(cmd); }}>
            <span className="bs-ac">:</span>
            <input autoFocus value={cmd} onChange={(e) => setCmd(e.target.value)} onKeyDown={(e) => { if (e.key === "Escape") setCmdOpen(false); }} onBlur={() => setCmdOpen(false)} aria-label="Command line" spellCheck={false} autoComplete="off" />
          </form>
        ) : <span className="bs-cmdline" style={{ color: msg ? "#e5c07b" : "#6b7080" }}>{msg || <span className="hide-sm">press : for commands</span>}</span>}
        <span className="seg hide-sm">{file?.name}</span>
        <span className="seg">UTF-8</span>
        <span className="seg hide-sm" style={{ color: "var(--ac)" }}>{profile.fullName}</span>
      </div>
    </BashRoot>
  );
}
