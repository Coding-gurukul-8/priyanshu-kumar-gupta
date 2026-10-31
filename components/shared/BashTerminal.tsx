"use client";

/*
 * Bash Mode terminal (v51): a working shell on the home page. Type commands (Tab completes, ↑/↓ history,
 * Ctrl+L clears) or tap the chips. Everything it prints comes from your portfolio data; results can be
 * clicked (projects open their pop-up, `cd` opens a page, `sudo hire-me` opens contact).
 */

import { KeyboardEvent, ReactNode, createContext, useContext, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { useDetail } from "@/lib/DetailContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { setLiteSetting, useLiteSetting } from "@/lib/useLite";
import { ok, useSocials } from "@/components/pages/common";
import { LOGO, THEMES, asciiBar, commitHash, lsMeta, setBashTheme, slugOf, useBashTheme, userOf } from "./BashBits";

interface Entry { id: number; node: ReactNode }

const RunCtx = createContext<(c: string) => void>(() => {});
export function Run({ c, children }: { c: string; children?: ReactNode }) {
  const run = useContext(RunCtx);
  return <button type="button" className="bs-cmd" onClick={() => run(c)}>{children ?? c}</button>;
}

export function Prompt({ user, path = "~" }: { user: string; path?: string }) {
  return <><span className="bs-prompt">guest</span><span className="bs-dim">@</span><span className="bs-fn">{user}</span><span className="bs-dim">:</span><span className="bs-path">{path}</span><span className="bs-dim">$ </span></>;
}

const NAMES = ["about", "cat", "cd", "clear", "coffee", "contact", "date", "echo", "env", "exit", "git", "help", "history", "lite", "ls", "man", "neofetch", "open", "play", "projects", "pwd", "resume", "skills", "sudo", "theme", "tree", "uname", "uptime", "vim", "whoami"];
const FILES = ["README.md", "skills.json", "contact.sh", "projects/", "experience/"];
const DIRS: Record<string, "about" | "skills" | "projects" | "contact"> = { about: "about", readme: "about", "readme.md": "about", skills: "skills", "skills.json": "skills", projects: "projects", "projects.ts": "projects", contact: "contact", "contact.sh": "contact" };
const MAN: Record<string, string> = {
  help: "list the commands", about: "who I am", ls: "list files; try `ls projects`", cat: "print a file: README.md, skills.json, contact.sh or a project", cd: "open a page: about, skills, projects, contact (cd ~ goes home)",
  open: "open a project by number or name", skills: "tech stack with proficiency bars", git: "`git log` shows work and education as commits", neofetch: "system summary",
  theme: "change the accent colour", lite: "lite mode on | off | auto", play: "Bug Squash", sudo: "try `sudo hire-me`", exit: "log out (switch company)", clear: "clear the screen (Ctrl+L)",
};

const dist = (a: string, b: string) => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
};

export function BashTerminal({ boot = true }: { boot?: boolean }) {
  const { openPage, openGame, switchCompany } = useApp();
  const { openProject, openEducation } = useDetail();
  const { data: { profile, projects, skills, techStack, experience, education, settings } } = usePortfolioData();
  const socials = useSocials();
  const reduce = useReducedMotion();
  const liteMode = useLiteSetting();
  const theme = useBashTheme();
  const user = userOf(profile.firstName);

  const [entries, setEntries] = useState<Entry[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const idRef = useRef(0);
  const hist = useRef<string[]>([]);
  const hpos = useRef(-1);
  const startRef = useRef(0);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const execRef = useRef<(c: string) => void>(() => {});
  const typeRef = useRef<(c: string) => void>(() => {});
  const [runner] = useState(() => (c: string) => typeRef.current(c));

  const push = (node: ReactNode) => { idRef.current += 1; const id = idRef.current; setEntries((e) => [...e, { id, node }]); };
  const out = (node: ReactNode) => push(<div className="bs-ln">{node}</div>);
  const later = (fn: () => void, ms: number) => { timers.current.push(setTimeout(fn, ms)); };

  const findProject = (q: string) => {
    const s = q.trim().toLowerCase().replace(/^projects\//, "").replace(/\.(ts|md)$/, "");
    if (!s) return undefined;
    if (/^\d+$/.test(s)) return projects[Number(s) - 1];
    return projects.find((p) => slugOf(p.title) === s) ?? projects.find((p) => p.title.toLowerCase().includes(s) || slugOf(p.title).includes(s));
  };
  const link = (href: string, text?: string) => <a href={href} target="_blank" rel="noreferrer" className="bs-fn" style={{ textDecoration: "underline dotted", textUnderlineOffset: 3 }}>{text ?? href}</a>;
  const kv = (k: string, v: ReactNode) => <div key={k} className="bs-ln"><span className="bs-ac">{k}</span><span className="bs-dim">: </span>{v}</div>;

  /* ── commands ── */
  const listProjects = () => {
    if (!projects.length) { out(<span className="bs-dim">total 0</span>); return; }
    out(<span className="bs-dim">total {projects.length * 4}</span>);
    push(
      <div className="bs-ls">
        {projects.map((p, i) => { const m = lsMeta(p); return (
          <button key={p.id} type="button" className="bs-lsrow" onClick={() => openProject(p.id)}>
            <span className="bs-dim hide-sm">-rwxr-xr-x</span><span className="bs-num">{m.size}</span><span className="bs-dim hide-sm">{m.year || m.date}</span>
            <span className="nm">{i + 1}  {slugOf(p.title)}.ts<span className="sub">{p.description}</span></span>
          </button>
        ); })}
      </div>,
    );
    out(<span className="bs-dim">tip: click a file, or type <Run c="open 1">open 1</Run></span>);
  };

  const showSkills = () => {
    const groups = new Map<string, typeof techStack>();
    techStack.forEach((t) => groups.set(t.category, [...(groups.get(t.category) ?? []), t]));
    groups.forEach((items, cat) => {
      out(<span className="bs-kw">{cat}</span>);
      items.forEach((t) => out(
        <span><span style={{ display: "inline-block", width: "16ch" }}>{t.name}</span>{typeof t.level === "number"
          ? <><span className="bs-ac bs-asc">{asciiBar(t.level, 16)}</span> <span className="bs-num">{t.level}%</span></>
          : <span className="bs-dim">latest</span>}</span>,
      ));
    });
    skills.forEach((s) => out(<span><span className="bs-ok">▸ </span><b className="bs-white">{s.title}</b> <span className="bs-dim">— {s.description}</span></span>));
  };

  const gitLog = () => {
    const items: { msg: ReactNode; when: string; key: string }[] = [
      ...(settings.sections.experience ? experience.map((e, i) => ({ key: `e${i}`, when: e.dates, msg: <>Joined <b className="bs-white">{e.org}</b> as {e.role}</> })) : []),
      ...education.map((e, i) => ({ key: `d${i}`, when: e.dates, msg: <>Enrolled at <button type="button" className="bs-cmd" onClick={() => openEducation(i)}>{e.school}</button> — {e.degree.trim()}</> })),
    ];
    if (!items.length) { out(<span className="bs-dim">fatal: your current branch &apos;main&apos; does not have any commits yet</span>); return; }
    push(
      <div className="bs-git">
        {items.map((it, i) => (
          <div key={it.key} className="bs-gitrow">
            <span className="bs-num">*</span><span className="bs-num">{commitHash(it.key + it.when)}</span>
            <span>{i === 0 && <><span className="bs-ok">(</span><span className="bs-cyan">HEAD</span> <span className="bs-dim">→</span> <span className="bs-ok">main)</span> </>}{it.msg} <span className="bs-dim">· {it.when}</span></span>
          </div>
        ))}
      </div>,
    );
  };

  const neofetch = () => {
    const rows: [string, ReactNode][] = [["Name", profile.fullName], ["Role", profile.role], ["Location", profile.location], ["Focus", profile.focus], ["Status", profile.status], ["Open to", profile.openTo]]
      .filter(([, v]) => ok(v as string)) as [string, ReactNode][];
    rows.push(["Projects", String(projects.length)], ["Packages", String(skills.length)], ["Shell", "bash 5.2.21"], ["Uptime", `${Math.max(1, Math.round((Date.now() - startRef.current) / 1000))}s`], ["Theme", theme]);
    const title = `guest@${user}`;
    push(
      <div className="bs-nf">
        <pre className="bs-ascii">{LOGO.join("\n")}</pre>
        <div>
          <div><b className="bs-ac">guest</b><span className="bs-dim">@</span><b className="bs-ac">{user}</b></div>
          <div className="bs-dim">{"─".repeat(title.length)}</div>
          {rows.map(([k, v]) => kv(k, v))}
          <div style={{ marginTop: 8 }}>{["#e06c75", "#98c379", "#e5c07b", "#61afef", "#c678dd", "#56b6c2", "#d7dae0", "#6b7080"].map((c) => <span key={c} className="bs-swatch" style={{ background: c }} />)}</div>
        </div>
      </div>,
    );
    out(<span className="bs-dim">Type <Run c="help">help</Run>, or tap a command below ↓</span>);
  };

  const showAbout = () => {
    out(<span><b className="bs-white">{profile.fullName}</b> <span className="bs-dim">— {profile.role}</span></span>);
    [...profile.bio.split("\n"), ...(profile.bioSecondary ? profile.bioSecondary.split("\n") : [])].filter((l) => l.trim()).forEach((l) => out(l));
    if (ok(profile.location)) out(kv("location", profile.location));
    if (ok(profile.status)) out(kv("status", profile.status));
    if (ok(profile.openTo)) out(kv("open_to", profile.openTo));
    out(<span className="bs-dim">next: <Run c="ls projects">ls projects</Run> · <Run c="skills">skills</Run> · <Run c="git log">git log</Run> · <Run c="contact">contact</Run></span>);
  };

  const showContact = () => {
    if (ok(profile.email)) out(<span><span className="bs-ac">email</span><span className="bs-dim">: </span>{link(`mailto:${profile.email}`, profile.email)}</span>);
    socials.forEach(([n, h]) => out(<span><span className="bs-ac">{n.toLowerCase().replace(/[^a-z]/g, "")}</span><span className="bs-dim">: </span>{link(h, h.replace(/^https?:\/\//, "").replace(/\/$/, ""))}</span>));
    out(<span className="bs-dim">or the polite way: <Run c="sudo hire-me">sudo hire-me</Run></span>);
  };

  const cat = (target: string) => {
    const t = target.trim();
    const low = t.toLowerCase();
    if (!t) { out("usage: cat <file>   (README.md, skills.json, contact.sh, or a project)"); return; }
    if (low === "readme.md" || low === "readme") {
      out(<span className="bs-kw"># {profile.fullName}</span>); out(<span className="bs-dim">{profile.role}</span>); out("");
      showAbout(); return;
    }
    if (low === "skills.json") {
      out("{"); skills.forEach((s, i) => { out(<span>{"  "}<span className="bs-ok">&quot;{s.title}&quot;</span>: [{s.tags.map((x, j) => <span key={x}>{j > 0 && ", "}<span className="bs-ok">&quot;{x}&quot;</span></span>)}]{i < skills.length - 1 ? "," : ""}</span>); }); out("}"); return;
    }
    if (low === "contact.sh") {
      out(<span className="bs-dim">#!/usr/bin/env bash</span>);
      if (ok(profile.email)) out(<span><span className="bs-kw">export</span> EMAIL=<span className="bs-ok">&quot;{profile.email}&quot;</span></span>);
      socials.forEach(([n, h]) => out(<span><span className="bs-kw">export</span> {n.toUpperCase().replace(/[^A-Z]/g, "")}=<span className="bs-ok">&quot;{h}&quot;</span></span>));
      out(<span><span className="bs-fn">echo</span> <span className="bs-ok">&quot;say hello 👋&quot;</span></span>); return;
    }
    if (low === "projects" || low === "projects/" || low === "experience" || low === "experience/") { out(`cat: ${t}: Is a directory`); return; }
    const p = findProject(t);
    if (p) {
      out(<span className="bs-kw"># {p.title.trim()}</span>); out(p.description);
      if (p.tags?.length) out(kv("stack", p.tags.join(", ")));
      if (p.year) out(kv("year", p.year));
      (p.highlights ?? []).forEach((h) => out(<span className="bs-dim"># {h}</span>));
      out(<span className="bs-dim">→ <button type="button" className="bs-cmd" onClick={() => openProject(p.id)}>open details</button></span>); return;
    }
    out(<span className="bs-err">cat: {t}: No such file or directory</span>);
  };

  const exec = (raw: string) => {
    const line = raw.trim();
    push(<div className="bs-ln"><Prompt user={user} />{raw}</div>);
    if (!line) return;
    hist.current.push(line);
    hpos.current = -1;
    const [cmd, ...args] = line.split(/\s+/);
    const rest = args.join(" ");
    switch (cmd.toLowerCase()) {
      case "help": case "?":
        out(<span className="bs-dim">GNU bash 5.2 (portfolio) — type a command, or click one.</span>);
        ([["about", "who I am"], ["ls [projects]", "list files"], ["cat <file>", "README.md · skills.json · contact.sh · a project"], ["open <n|name>", "open a project"], ["cd <dir>", "about · skills · projects · contact · ~"], ["git log", "work & education as commits"], ["skills", "stack with proficiency bars"], ["contact", "ways to reach me"], ["neofetch", "system summary"], ["theme [name]", "coral · green · amber · ice · violet"], ["lite [on|off|auto]", "performance mode"], ["play", "Bug Squash"], ["sudo hire-me", "you know you want to"]] as [string, string][])
          .forEach(([c, d]) => out(<span><span style={{ display: "inline-block", width: "28ch" }}><Run c={c.split(/[ <\[·]/)[0] === "sudo" ? "sudo hire-me" : c.split(/[ <\[·]/)[0]}>{c}</Run></span><span className="bs-dim">{d}</span></span>));
        out(<span className="bs-dim">also: <Run c="tree">tree</Run> · <Run c="history">history</Run> · <Run c="clear">clear</Run> · <Run c="exit">exit</Run></span>);
        break;
      case "about": case "whoami":
        if (cmd.toLowerCase() === "whoami") { out("guest"); out(<span className="bs-dim">(psst: I’m {profile.fullName}. Try <Run c="about">about</Run>.)</span>); } else showAbout();
        break;
      case "ls": case "ll": case "dir": {
        const t = args.filter((a) => !a.startsWith("-"))[0]?.replace(/\/$/, "").toLowerCase();
        if (!t || t === "~") out(<span><span className="bs-fn">projects/</span>  <span className="bs-fn">experience/</span>  README.md  skills.json  contact.sh</span>);
        else if (t === "projects") listProjects();
        else if (t === "skills" || t === "skills.json") showSkills();
        else if (t === "experience") gitLog();
        else out(<span className="bs-err">ls: cannot access &apos;{t}&apos;: No such file or directory</span>);
        break;
      }
      case "projects": listProjects(); break;
      case "skills": showSkills(); break;
      case "contact": showContact(); break;
      case "cat": cat(rest); break;
      case "open": {
        if (!rest) { out("usage: open <number|name>   e.g. open 1"); break; }
        const p = findProject(rest);
        if (p) { out(<span className="bs-dim">opening {slugOf(p.title)}.ts …</span>); openProject(p.id); } else out(<span className="bs-err">open: {rest}: no such project (try <Run c="ls projects">ls projects</Run>)</span>);
        break;
      }
      case "cd": {
        const t = rest.replace(/\/$/, "").toLowerCase();
        if (!t || t === "~" || t === ".." || t === "/") { out(<span className="bs-dim">already home</span>); break; }
        const dest = DIRS[t];
        if (dest) { out(<span className="bs-dim">opening {t} …</span>); later(() => openPage(dest), 250); } else out(<span className="bs-err">bash: cd: {rest}: No such file or directory</span>);
        break;
      }
      case "git":
        if (args[0] === "log" || args[0] === "log--graph") gitLog();
        else if (args[0] === "status") out(<span>On branch <b className="bs-ok">main</b> — <span className="bs-ok">nothing to commit, shipping clean</span></span>);
        else out(<span className="bs-dim">usage: <Run c="git log">git log</Run></span>);
        break;
      case "tree": {
        const lines = ["~", "├── README.md", "├── skills.json", "├── contact.sh", "└── projects/", ...projects.map((p, i) => `    ${i === projects.length - 1 ? "└" : "├"}── ${slugOf(p.title)}.ts`)];
        push(<pre className="bs-ln" style={{ margin: 0, font: "inherit" }}>{lines.join("\n")}</pre>);
        break;
      }
      case "neofetch": neofetch(); break;
      case "theme": {
        const n = args[0]?.toLowerCase();
        if (n && setBashTheme(n)) out(<span><span className="bs-swatch" style={{ background: THEMES[n] }} /> accent set to <b className="bs-white">{n}</b></span>);
        else { if (n) out(<span className="bs-err">theme: unknown colour &apos;{n}&apos;</span>); out(<span>{Object.entries(THEMES).map(([k, c]) => <span key={k} style={{ marginRight: 14 }}><span className="bs-swatch" style={{ background: c }} /> <Run c={`theme ${k}`}>{k}</Run></span>)}</span>); }
        break;
      }
      case "lite": {
        const v = args[0]?.toLowerCase();
        if (v === "on" || v === "off" || v === "auto") { setLiteSetting(v); out(<span>lite mode: <b className="bs-white">{v}</b></span>); }
        else out(<span>lite mode: <b className="bs-white">{liteMode}</b> <span className="bs-dim">— <Run c="lite on">lite on</Run> · <Run c="lite off">lite off</Run> · <Run c="lite auto">lite auto</Run></span></span>);
        break;
      }
      case "play": case "game": out(<span className="bs-dim">./bug-squash --start</span>); later(openGame, 250); break;
      case "history": hist.current.forEach((c, i) => out(<span><span className="bs-dim">{String(i + 1).padStart(4, " ")}  </span>{c}</span>)); break;
      case "clear": setEntries([]); break;
      case "echo": out(rest); break;
      case "pwd": out("/home/guest"); break;
      case "date": out(new Date().toString()); break;
      case "uname": out("Linux portfolio 6.8.0-folio #51 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux"); break;
      case "uptime": out(`up ${Math.max(1, Math.round((Date.now() - startRef.current) / 1000))} seconds, 1 user, load average: 0.00, 0.01, 0.05`); break;
      case "env":
        ["USER=guest", `HOST=${user}`, `NAME="${profile.fullName}"`, `ROLE="${profile.role}"`, `LOCATION="${profile.location}"`, `EMAIL=${profile.email}`, "SHELL=/bin/bash", `THEME=${theme}`].forEach((l) => out(l));
        break;
      case "man": out(rest && MAN[rest] ? <span><b className="bs-white">{rest}</b> <span className="bs-dim">— {MAN[rest]}</span></span> : <span className="bs-err">{rest ? `No manual entry for ${rest}` : "What manual page do you want? e.g. man ls"}</span>); break;
      case "resume": case "cv":
        if (profile.resumeUrl) out(<span>{link(profile.resumeUrl, "resume.pdf")} <span className="bs-dim">↗</span></span>); else out(<span className="bs-dim">resume.pdf: not on file (add one in the editor)</span>);
        break;
      case "vim": case "nano": case "code": case "edit": out(<span className="bs-dim">opening README.md in the editor …</span>); later(() => openPage("about"), 250); break;
      case "exit": case "logout": out("logout"); later(switchCompany, 600); break;
      case "coffee": out("☕ brewing… done. (I run on it.)"); break;
      case "hello": case "hi": case "hey": out(`Hello! 👋 I’m ${profile.firstName}. Try 'help'.`); break;
      case "rm": out(<span className="bs-err">rm: it is dangerous to operate recursively on a portfolio. Nice try 😏</span>); break;
      case "sudo":
        if (/^hire[- ]?me$/i.test(rest)) {
          out(<span className="bs-dim">[sudo] password for guest: ********</span>);
          later(() => out(<span><span className="bs-ok">✓</span> permission granted — hiring flow unlocked</span>), 600);
          later(() => out(<span className="bs-dim">opening contact.sh …</span>), 1100);
          later(() => openPage("contact"), 1600);
        } else out(<span className="bs-err">guest is not in the sudoers file. This incident will be reported.</span>);
        break;
      default: {
        const near = NAMES.filter((n) => dist(n, cmd.toLowerCase()) <= 2).slice(0, 3);
        out(<span className="bs-err">bash: {cmd}: command not found</span>);
        if (near.length) out(<span className="bs-dim">Did you mean {near.map((n, i) => <span key={n}>{i > 0 && ", "}<Run c={n}>{n}</Run></span>)}?</span>);
      }
    }
  };

  const typeAndRun = (cmd: string) => {
    if (busy) return;
    if (reduce) { exec(cmd); return; }
    setBusy(true);
    let i = 0;
    const step = () => {
      i += 1;
      setInput(cmd.slice(0, i));
      if (i < cmd.length) later(step, 34 + ((i * 13) % 28));
      else later(() => { setInput(""); setBusy(false); exec(cmd); }, 200);
    };
    later(step, 100);
  };

  useEffect(() => { execRef.current = exec; typeRef.current = typeAndRun; });
  useEffect(() => { const list = timers.current; return () => list.forEach(clearTimeout); }, []);
  useEffect(() => {
    startRef.current = Date.now();
    if (!boot) return;
    const t = setTimeout(() => typeRef.current("neofetch"), 450);
    return () => clearTimeout(t);
  }, [boot]);
  useEffect(() => { const el = bodyRef.current; if (el) el.scrollTop = el.scrollHeight; }, [entries.length]);

  const complete = () => {
    const parts = input.split(/\s+/);
    const last = parts[parts.length - 1].toLowerCase();
    const pool = parts.length <= 1 ? NAMES : ["cat", "ls", "cd", "open"].includes(parts[0]) ? [...FILES.map((f) => f.toLowerCase()), ...projects.map((p) => slugOf(p.title))] : parts[0] === "theme" ? Object.keys(THEMES) : parts[0] === "lite" ? ["on", "off", "auto"] : parts[0] === "git" ? ["log", "status"] : [];
    const m = pool.filter((n) => n.toLowerCase().startsWith(last));
    if (m.length === 1) setInput([...parts.slice(0, -1), m[0]].join(" ") + (parts.length <= 1 ? " " : ""));
    else if (m.length > 1) { push(<div className="bs-ln"><Prompt user={user} />{input}</div>); out(<span className="bs-dim">{m.join("   ")}</span>); }
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") { if (busy) return; const v = input; setInput(""); exec(v); }
    else if (e.key === "Tab") { e.preventDefault(); if (!busy) complete(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); if (!hist.current.length) return; hpos.current = hpos.current < 0 ? hist.current.length - 1 : Math.max(0, hpos.current - 1); setInput(hist.current[hpos.current]); }
    else if (e.key === "ArrowDown") { e.preventDefault(); if (hpos.current < 0) return; hpos.current += 1; if (hpos.current >= hist.current.length) { hpos.current = -1; setInput(""); } else setInput(hist.current[hpos.current]); }
    else if (e.ctrlKey && e.key.toLowerCase() === "l") { e.preventDefault(); setEntries([]); }
    else if (e.ctrlKey && e.key.toLowerCase() === "c") { e.preventDefault(); push(<div className="bs-ln"><Prompt user={user} />{input}<span className="bs-dim">^C</span></div>); setInput(""); }
  };

  const chips = ["help", "about", "ls projects", "skills", "git log", "contact", "theme", "sudo hire-me", "play"];
  return (
    <RunCtx.Provider value={runner}>
      <div className="bs-term bs-mono">
        <div className="bs-term-h">
          <span className="bs-dot" style={{ background: "#ff5f56" }} /><span className="bs-dot" style={{ background: "#ffbd2e" }} /><span className="bs-dot" style={{ background: "#27c93f" }} />
          <span className="bs-term-title">guest@{user}: ~ — bash</span>
        </div>
        <div ref={bodyRef} className="bs-term-b" role="log" aria-live="polite" onClick={() => { if (!window.getSelection()?.toString()) inputRef.current?.focus(); }}>
          {entries.map((en) => <div key={en.id}>{en.node}</div>)}
          <div className="bs-input-row">
            <Prompt user={user} />
            <input ref={inputRef} className="bs-input" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKey} aria-label="Terminal input" autoCapitalize="off" autoComplete="off" autoCorrect="off" spellCheck={false} readOnly={busy} enterKeyHint="go" />
          </div>
        </div>
        <div className="bs-chips">{chips.map((c) => <button key={c} type="button" className="bs-chip" onClick={() => typeAndRun(c)}>{c}</button>)}</div>
      </div>
    </RunCtx.Provider>
  );
}
