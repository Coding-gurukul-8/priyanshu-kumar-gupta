"use client";

/* The always-visible Edit button: a gradient tab docked on the right edge, mid-height (not tucked in a corner).
   On a site it opens the Design Studio; on the company selector it opens the content editor. */

import { useEffect, useState } from "react";
import { useApp } from "@/lib/AppContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { useStudio } from "./StudioContext";

const OWNER_KEY = "pf_owner";

export function EditDock() {
  const { stage } = useApp();
  const { hasDraft, data: { design } } = usePortfolioData();
  const { open, setOpen } = useStudio();
  const [owner, setOwner] = useState(false);
  const [pulse, setPulse] = useState(true);

  useEffect(() => {
    let own = false;
    try {
      const q = new URLSearchParams(window.location.search);
      if (q.get("edit") === "1" || q.get("studio") === "1") localStorage.setItem(OWNER_KEY, "1");
      own = localStorage.getItem(OWNER_KEY) === "1";
    } catch { /* storage blocked */ }
    const t0 = setTimeout(() => setOwner(own), 0);
    const t = setTimeout(() => setPulse(false), 7000);
    return () => { clearTimeout(t0); clearTimeout(t); };
  }, []);

  // /edit sends you here with ?studio=1: open the panel as soon as a site is showing
  useEffect(() => {
    if (stage !== "site") return;
    try { if (new URLSearchParams(window.location.search).get("studio") === "1") setOpen(true); } catch { /* ignore */ }
  }, [stage, setOpen]);

  if (stage === "intro" || open) return null;
  if (!(design.editButton || hasDraft || owner)) return null;

  const style = { position: "fixed" as const, right: 0, top: "42%", zIndex: 600 };
  const inner = (
    <>
      <span aria-hidden style={{ fontSize: 17, lineHeight: 1 }}>✎</span>
      <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: ".12em", textTransform: "uppercase", writingMode: "vertical-rl", transform: "rotate(180deg)" }}>Edit</span>
    </>
  );
  const css = {
    display: "flex", flexDirection: "column" as const, alignItems: "center", gap: 8, padding: "14px 9px", color: "#fff", textDecoration: "none", border: "none", cursor: "pointer",
    background: "linear-gradient(160deg,#7c83ff,#c06bff)", borderRadius: "14px 0 0 14px", boxShadow: "-6px 8px 26px -6px rgba(0,0,0,.55)", fontFamily: "Inter, system-ui, sans-serif",
    animation: pulse ? "pf-pulse 2.4s ease-out infinite" : undefined,
  };

  return stage === "site" ? (
    <div data-pf-studio="" style={style}>
      <button type="button" className="pf-dock" style={css} onClick={() => setOpen(true)} aria-label="Edit this site: open the Design Studio" title="Design Studio: restyle this site">{inner}</button>
    </div>
  ) : (
    <div data-pf-studio="" style={style}>
      <a href="/edit" className="pf-dock" style={css} aria-label="Edit your portfolio content" title="Edit your portfolio content">{inner}</a>
    </div>
  );
}
