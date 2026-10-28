"use client";

import { motion } from "framer-motion";
import { useDetail } from "@/lib/DetailContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { MailForm, ok, useSocials, useTechGroups } from "@/components/pages/common";
import { ExtraSections, ExpDetail } from "@/components/shared/ExtraSections";
import { ThemeGallery } from "@/components/shared/ThemeGallery";
import { SocialLabel } from "@/components/shared/SocialIcon";
import { BashBar, BashFooter, BashRoot } from "@/components/shared/BashUI";
import { BashTerminal } from "@/components/shared/BashTerminal";
import { asciiBar, commitHash, lsMeta, slugOf, tagOf, userOf } from "@/components/shared/BashBits";

/* Bash Mode home: the name, then a working terminal, then the same content as `ls`, `skills`, `git log`, `./contact.sh`.
   The theme id is still "classic" internally, so saved photos and editor data keep working. */
function Head({ cmd, children }: { cmd: string; children?: React.ReactNode }) {
  return <h2 className="bs-h bs-mono"><span className="bs-ok">➜</span><span className="bs-fn">~</span><span className="bs-white">{cmd}</span>{children}</h2>;
}

export function ClassicSite() {
  const { data: { profile, projects, skills, experience, education, settings } } = usePortfolioData();
  const { openProject, openEducation } = useDetail();
  const groups = useTechGroups();
  const socials = useSocials();
  const user = userOf(profile.firstName);
  const showExp = settings.sections.experience && experience.length > 0;
  const log = [
    ...(showExp ? experience.map((e, i) => ({ key: `e${i}`, when: e.dates, msg: <>Joined <b style={{ color: "#fff" }}>{e.org}</b> as {e.role}</>, extra: <ExpDetail e={e} /> })) : []),
    ...education.map((e, i) => ({ key: `d${i}`, when: e.dates, msg: <>Enrolled at <button type="button" className="bs-cmd" onClick={() => openEducation(i)}>{e.school}</button> — {e.degree.trim()}</>, extra: null })),
  ];

  return (
    <BashRoot>
      <BashBar />
      <main className="bs-wrap">
        <div className="bs-hero">
          <p className="bs-mono bs-dim" style={{ margin: 0, fontSize: 13 }}>$ cat welcome.txt</p>
          <h1>{profile.fullName}<span className="bs-ac">_</span></h1>
          <p className="bs-mono bs-fn" style={{ margin: "0 0 6px", fontSize: 15 }}>{profile.role}</p>
          {profile.tagline && <p style={{ margin: "0 0 24px", maxWidth: 640, fontSize: 17, color: "#a39db0" }}>{profile.tagline}</p>}
        </div>
        <BashTerminal />

        {projects.length > 0 && (
          <section className="bs-sec" aria-label="Projects">
            <Head cmd="ls -la projects/"><span className="bs-dim">total {projects.length * 4}</span></Head>
            <div className="bs-ls bs-mono">
              {projects.map((p, i) => { const m = lsMeta(p); return (
                <motion.button key={p.id} type="button" className="bs-lsrow" onClick={() => openProject(p.id)} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.3, delay: Math.min(i, 5) * 0.04 }}>
                  <span className="bs-dim hide-sm">-rwxr-xr-x</span><span className="bs-num">{m.size}</span><span className="bs-dim hide-sm">{m.year || m.date}</span>
                  <span className="nm">{slugOf(p.title)}.ts<span className="sub">{p.description}</span>{p.tags?.length ? <span className="sub bs-ac" style={{ opacity: 0.8 }}>{p.tags.slice(0, 5).map((t) => `#${tagOf(t)}`).join("  ")}</span> : null}</span>
                </motion.button>
              ); })}
            </div>
          </section>
        )}

        {(groups.length > 0 || skills.length > 0) && (
          <section className="bs-sec" aria-label="Skills">
            <Head cmd="skills --bars" />
            <div className="bs-grid2">
              <div className="bs-mono" style={{ fontSize: 13.5 }}>
                {groups.map(([cat, items]) => (
                  <div key={cat} style={{ marginBottom: 16 }}>
                    <div className="bs-kw" style={{ fontWeight: 700, marginBottom: 4 }}>{cat}</div>
                    {items.map((t) => (
                      <div key={t.name} style={{ display: "flex", gap: 10, alignItems: "baseline", lineHeight: 1.8 }}>
                        <span style={{ flex: "none", width: "15ch", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.name}</span>
                        {typeof t.level === "number" ? (
                          <>
                            <span style={{ display: "inline-block", width: "18ch", overflow: "hidden", whiteSpace: "nowrap", flex: "none" }}>
                              <motion.span className="bs-ac bs-asc" style={{ display: "inline-block", overflow: "hidden", whiteSpace: "nowrap" }} initial={{ width: 0 }} whileInView={{ width: "18ch" }} viewport={{ once: true }} transition={{ duration: 0.9, ease: "easeOut" }}>{asciiBar(t.level, 18)}</motion.span>
                            </span>
                            <span className="bs-num">{t.level}%</span>
                          </>
                        ) : <span className="bs-dim">latest</span>}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
              <div style={{ display: "grid", gap: 12, alignContent: "start" }}>
                {skills.map((s) => (
                  <div key={s.id} className="bs-box">
                    <div className="bs-mono bs-ok" style={{ fontWeight: 700, marginBottom: 4 }}>▸ {s.title}</div>
                    <p style={{ margin: "0 0 10px", color: "#a39db0", fontSize: 14 }}>{s.description}</p>
                    <div className="bs-mono" style={{ display: "flex", flexWrap: "wrap", gap: "4px 12px", fontSize: 12.5 }}>{s.tags.map((t) => <span key={t} className="bs-ac">#{tagOf(t)}</span>)}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {log.length > 0 && (
          <section className="bs-sec" aria-label="History">
            <Head cmd="git log --graph --oneline" />
            <div className="bs-git bs-mono">
              {log.map((it, i) => (
                <motion.div key={it.key} className="bs-gitrow" initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.3, delay: Math.min(i, 4) * 0.04 }}>
                  <span className="bs-num">*</span><span className="bs-num">{commitHash(it.key + it.when)}</span>
                  <span style={{ minWidth: 0 }}>{i === 0 && <><span className="bs-ok">(</span><span className="bs-cyan">HEAD</span> <span className="bs-dim">→</span> <span className="bs-ok">main)</span> </>}{it.msg} <span className="bs-dim">· {it.when}</span>{it.extra}</span>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        <section className="bs-sec" aria-label="Contact">
          <Head cmd="./contact.sh" />
          <div className="bs-grid2">
            <div className="bs-term bs-mono">
              <div className="bs-term-h"><span className="bs-dot" style={{ background: "#ff5f56" }} /><span className="bs-dot" style={{ background: "#ffbd2e" }} /><span className="bs-dot" style={{ background: "#27c93f" }} /><span className="bs-term-title">~/contact — bash</span></div>
              <div style={{ padding: 16, fontSize: 13.5, lineHeight: 1.8 }}>
                <div><span className="bs-ok">➜</span> whoami</div><div className="bs-dim">{profile.fullName}</div>
                {ok(profile.email) && <><div><span className="bs-ok">➜</span> cat email.txt</div><div><a href={`mailto:${profile.email}`} className="bs-fn">{profile.email}</a></div></>}
                {socials.length > 0 && <><div><span className="bs-ok">➜</span> ls links/</div><div style={{ display: "flex", flexWrap: "wrap", gap: "0 16px" }}>{socials.map(([n, h]) => <a key={n} href={h} target="_blank" rel="noreferrer" className="bs-ac"><SocialLabel name={n} label={n.toLowerCase().replace(/[^a-z]/g, "")} size={14} /></a>)}</div></>}
                <div><span className="bs-ok">➜</span> <span className="bs-caret" /></div>
              </div>
            </div>
            <div>
              <p className="bs-mono bs-dim" style={{ margin: "0 0 12px", fontSize: 13 }}>$ ./send-message.sh <span className="bs-hint">--to {user}</span></p>
              <MailForm inputClass="bs-field" btnClass="bs-btn" btnStyle={{}} label="$ send ⏎" />
            </div>
          </div>
        </section>

        <div style={{ marginTop: 48 }}><ThemeGallery place="home" /></div>
      </main>
      <ExtraSections />
      <BashFooter phoneBar />
    </BashRoot>
  );
}
