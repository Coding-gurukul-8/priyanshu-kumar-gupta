"use client";

/* The Edit button, built into the page itself (not floating): a slim bar at the foot of every site
   (or at the very top, your choice in Studio → More). On the company selector it sits under the hints.
   It opens the Design Studio; "Content" opens the editor for projects, skills and photos. */

import { useEffect, useRef, useState } from "react";
import { useApp } from "@/lib/AppContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { useStudio } from "./StudioContext";

const OWNER_KEY = "pf_owner";

/** Reads (and sets, with ?edit=1) the "this is the owner's browser" flag; opens the Studio for ?studio=1. */
export function StudioBoot() {
  const { stage } = useApp();
  const { setOpen } = useStudio();
  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search);
      if (q.get("edit") === "1" || q.get("studio") === "1") localStorage.setItem(OWNER_KEY, "1");
    } catch { /* storage blocked */ }
  }, []);
  useEffect(() => {
    if (stage !== "site") return;
    try { if (new URLSearchParams(window.location.search).get("studio") === "1") setOpen(true); } catch { /* ignore */ }
  }, [stage, setOpen]);
  return null;
}

function useVisible() {
  const { hasDraft, data: { design } } = usePortfolioData();
  const [owner, setOwner] = useState(false);
  useEffect(() => {
    let own = false;
    try { own = localStorage.getItem(OWNER_KEY) === "1"; } catch { /* ignore */ }
    const t = setTimeout(() => setOwner(own), 0);
    return () => clearTimeout(t);
  }, []);
  return design.editButton || hasDraft || owner;
}

const HEIGHT = 40;

/** With a header bar, themes that pin their nav to the top of the screen slide down by the bar's height and back up as you scroll. */
function useFixedNavOffset(on: boolean, page: string, barRef: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    if (!on) return;
    let els: { el: HTMLElement; base: string }[] = [];
    let h = HEIGHT;
    const find = () => {
      const site = document.querySelector("[data-pf-site]");
      if (!site) return;
      h = barRef.current?.offsetHeight || HEIGHT;
      const next: { el: HTMLElement; base: string }[] = [];
      site.querySelectorAll<HTMLElement>("*").forEach((el) => {
        if (el.closest("[data-pf-studio]")) return;
        const cs = getComputedStyle(el);
        if (cs.position === "fixed" && parseFloat(cs.top) <= 1 + (el.style.top ? h : 0) && el.offsetWidth > window.innerWidth * 0.5 && el.offsetHeight < 140) {
          next.push({ el, base: els.find((x) => x.el === el)?.base ?? el.style.top });
        }
      });
      els = next;
      place();
    };
    const place = () => els.forEach(({ el }) => { el.style.top = `${Math.max(0, h - window.scrollY)}px`; });
    let t: ReturnType<typeof setTimeout> | undefined;
    const soon = () => { clearTimeout(t); t = setTimeout(find, 250); };
    const mo = new MutationObserver(soon);
    mo.observe(document.body, { childList: true, subtree: true });
    soon();
    window.addEventListener("scroll", place, { passive: true });
    return () => { clearTimeout(t); mo.disconnect(); window.removeEventListener("scroll", place); els.forEach(({ el, base }) => { el.style.top = base; }); };
  }, [on, page, barRef]);
}

export function EditBar({ place }: { place: "footer" | "header" | "selector" }) {
  const { page } = useApp();
  const { data: { design } } = usePortfolioData();
  const { open, setOpen } = useStudio();
  const visible = useVisible();
  const ref = useRef<HTMLDivElement>(null);
  const mine = place === "selector" || design.editPlace === place;
  useFixedNavOffset(mine && visible && place === "header", page, ref);
  if (!mine || !visible) return null;

  const dark = place !== "selector";
  const btn = (primary: boolean) => ({
    display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 999, border: primary ? "none" : "1px solid rgba(255,255,255,.22)", cursor: "pointer", textDecoration: "none",
    fontWeight: 700, fontSize: 12.5, fontFamily: "Inter, system-ui, sans-serif", color: "#fff",
    background: primary ? "linear-gradient(135deg,#7c83ff,#c06bff)" : "transparent",
  } as const);
  return (
    <div ref={ref} data-pf-studio="" data-place={place} className="pf-editbar" role="region" aria-label="Edit this portfolio"
      style={{
        position: "relative", zIndex: 30, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, flexWrap: "wrap",
        paddingLeft: 12, paddingRight: 12, paddingTop: place === "header" ? 0 : 12, minHeight: place === "header" ? HEIGHT : undefined,
        background: dark ? "#10101a" : "transparent", color: "rgba(255,255,255,.7)", fontSize: 12.5, fontFamily: "Inter, system-ui, sans-serif",
        borderTop: place === "footer" ? "1px solid rgba(255,255,255,.1)" : undefined, borderBottom: place === "header" ? "1px solid rgba(255,255,255,.1)" : undefined, marginTop: place === "selector" ? 12 : 0,
      }}>
      {place !== "selector" && <span className="pf-eb-note" style={{ opacity: 0.8 }}>✎ This is your portfolio, you can restyle it.</span>}
      {place === "selector"
        ? <a href="/edit" style={btn(true)}>✎ Edit portfolio</a>
        : <button type="button" onClick={() => setOpen(!open)} style={btn(true)} aria-pressed={open}>{open ? "✕ Close Design Studio" : "🎨 Edit design"}</button>}
      <a href="/edit" style={btn(false)}>Content editor</a>
    </div>
  );
}
