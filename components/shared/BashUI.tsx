"use client";

/* Bash Mode shell pieces (v51): the tmux-style status bar shared by the home terminal and the editor pages. */

import { useEffect, useState } from "react";
import { useApp } from "@/lib/AppContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { SitePage } from "@/lib/types";
import { setLiteSetting, useLite, useLiteSetting } from "@/lib/useLite";
import { THEMES, useBashTheme, userOf } from "./BashBits";

export const WINDOWS: { page: SitePage; name: string }[] = [
  { page: "home", name: "home" },
  { page: "about", name: "README" },
  { page: "skills", name: "skills" },
  { page: "projects", name: "projects" },
  { page: "contact", name: "contact" },
];

const hhmm = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });

export function BashBar() {
  const { page, openPage, openGame, switchCompany } = useApp();
  const { data: { profile } } = usePortfolioData();
  const [time, setTime] = useState("--:--");
  useEffect(() => {
    const t0 = setTimeout(() => setTime(hhmm()), 0);
    const id = setInterval(() => setTime(hhmm()), 20000);
    return () => { clearTimeout(t0); clearInterval(id); };
  }, []);
  // number keys 0-4 jump to the matching window (not while typing in a field, nor with a modifier held)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.repeat) return;
      const t = e.target as HTMLElement | null;
      // the terminal prompt counts as "not typing" while it is empty, so 0-4 work there too
      const emptyPrompt = !!t && t.classList.contains("bs-input") && (t as HTMLInputElement).value === "";
      if (t && !emptyPrompt && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key.length !== 1 || e.key < "0" || e.key > "9") return;
      const w = WINDOWS[Number(e.key)];
      if (!w) return;
      e.preventDefault();
      openPage(w.page);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openPage]);
  return (
    <header className="bs-bar bs-mono">
      <button type="button" className="bs-sess" onClick={() => openPage("home")} aria-label="Home">[{userOf(profile.firstName)}]</button>
      <nav aria-label="Windows" style={{ display: "flex", gap: 2 }}>
        {WINDOWS.map((w, i) => (
          <button key={w.page} type="button" className={`bs-win ${page === w.page ? "on" : ""}`} aria-current={page === w.page ? "page" : undefined} aria-keyshortcuts={String(i)} title={`Press ${i}`} onClick={() => openPage(w.page)}>{i}:{w.name}{page === w.page ? "*" : ""}</button>
        ))}
      </nav>
      <div className="bs-bar-r">
        <button type="button" onClick={openGame} aria-label="Play Bug Squash" title="Bug Squash">🎮</button>
        <button type="button" onClick={switchCompany} title="Switch company">↺ switch</button>
        <span>{time}</span>
      </div>
    </header>
  );
}

/** Wraps a Bash Mode screen: applies the chosen accent colour and the lite class. */
export function BashRoot({ children }: { children: React.ReactNode }) {
  const theme = useBashTheme();
  const lite = useLite();
  return <div className={`bs-root ${lite ? "bs-lite" : ""}`} style={{ ["--ac" as string]: THEMES[theme] } as React.CSSProperties}>{children}</div>;
}

export function BashFooter({ phoneBar = false }: { phoneBar?: boolean }) {
  const { data: { profile } } = usePortfolioData();
  const { openPage, openGame, switchCompany } = useApp();
  const mode = useLiteSetting();
  const lite = useLite();
  const opts: ["auto" | "on" | "off", string][] = [["auto", "auto"], ["on", "on"], ["off", "off"]];
  return (
    <footer className="bs-mono" style={{ padding: `28px 20px ${phoneBar ? 96 : 56}px`, borderTop: "1px solid #2a2d36", background: "#0a090f", color: "#6b7080", fontSize: 12 }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 18px" }}>
        <span>© {new Date().getFullYear()} {profile.fullName}</span>
        <button type="button" className="bs-cmd" onClick={() => openPage("about")}>README</button>
        <button type="button" className="bs-cmd" onClick={() => openPage("projects")}>projects</button>
        <button type="button" className="bs-cmd" onClick={() => openPage("contact")}>contact</button>
        <button type="button" className="bs-cmd" onClick={openGame}>play</button>
        <button type="button" className="bs-cmd" onClick={switchCompany}>switch company</button>
        <a className="bs-cmd" href="/edit">edit</a>
        <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 6 }}>
          ⚡ lite{mode === "auto" ? (lite ? " (on here)" : " (off here)") : ""}:
          {opts.map(([v, l]) => <button key={v} type="button" aria-pressed={mode === v} onClick={() => setLiteSetting(v)} style={{ padding: "1px 9px", borderRadius: 999, border: "1px solid #2a2d36", cursor: "pointer", color: mode === v ? "#121018" : "#8a8fa0", background: mode === v ? "var(--ac)" : "transparent", fontWeight: mode === v ? 700 : 400 }}>{l}</button>)}
        </span>
      </div>
    </footer>
  );
}
