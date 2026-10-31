"use client";

/* Applies the saved design to the running site: one style sheet (colours, fonts, corners, element rules,
   custom CSS), the page backdrop layer, the fonts you picked, and the page name on <html> so element
   rules only act on the page they were made on. Renders nothing on the company selector. */

import { useEffect, useMemo, useRef } from "react";
import { useApp } from "@/lib/AppContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { buildCss, fontHref, resolveBackdrop, resolveTweaks } from "@/lib/design";
import type { Effects } from "@/lib/design";


const GRAIN = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .9 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

/** Scroll bar, cursor glow, film grain and vignette. All ignore the pointer and sit under the Studio. */
function FxLayers({ fx }: { fx: Effects }) {
  const bar = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!fx.progress) return;
    let raf = 0;
    const upd = () => {
      raf = 0;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${h > 0 ? Math.min(1, window.scrollY / h) : 0})`;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(upd); };
    upd();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); if (raf) cancelAnimationFrame(raf); };
  }, [fx.progress]);

  useEffect(() => {
    if (!fx.glow || window.matchMedia("(pointer: coarse)").matches) return;
    const mv = (e: PointerEvent) => { if (glow.current) { glow.current.style.opacity = "1"; glow.current.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,-50%)`; } };
    const out = () => { if (glow.current) glow.current.style.opacity = "0"; };
    window.addEventListener("pointermove", mv);
    document.addEventListener("pointerleave", out);
    return () => { window.removeEventListener("pointermove", mv); document.removeEventListener("pointerleave", out); };
  }, [fx.glow]);

  const base = { position: "fixed", pointerEvents: "none" } as const;
  const gs = fx.glowSize ?? 320;
  return (
    <div data-pf-studio="" aria-hidden>
      {fx.progress && <div ref={bar} style={{ ...base, left: 0, top: 0, width: "100%", height: fx.progressH ?? 3, background: fx.progress, transformOrigin: "0 50%", transform: "scaleX(0)", zIndex: 595 }} />}
      {!!fx.vignette && <div style={{ ...base, inset: 0, zIndex: 41, background: `radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,${(fx.vignette / 100).toFixed(2)}) 100%)` }} />}
      {!!fx.grain && <div style={{ ...base, inset: 0, zIndex: 42, opacity: fx.grain / 100, backgroundImage: GRAIN, mixBlendMode: "overlay" }} />}
      {fx.glow && <div ref={glow} style={{ ...base, left: 0, top: 0, width: gs, height: gs, zIndex: 43, opacity: 0, transition: "opacity .3s", borderRadius: "50%", background: `radial-gradient(circle, ${fx.glow} 0%, transparent 65%)`, mixBlendMode: "screen", filter: "blur(8px)" }} />}
    </div>
  );
}

export function DesignRuntime() {
  const { stage, company, page } = useApp();
  const { data } = usePortfolioData();
  const d = data.design;
  const theme = stage === "site" ? company : null;

  const fill = useMemo(() => (theme ? resolveBackdrop(d, theme, page) : null), [d, theme, page]);
  const css = useMemo(() => (theme ? buildCss(d, theme, page, fill) : ""), [d, theme, page, fill]);
  const tw = theme ? resolveTweaks(d, theme) : null;
  const fontHead = tw?.fontHead;
  const fontBody = tw?.fontBody;

  useEffect(() => {
    const el = document.documentElement;
    if (theme) el.setAttribute("data-pf-page", page); else el.removeAttribute("data-pf-page");
  }, [theme, page]);

  useEffect(() => {
    for (const name of [fontHead, fontBody]) {
      if (!name) continue;
      const id = `pf-font-${name.replace(/\W+/g, "-")}`;
      if (document.getElementById(id)) continue;
      const l = document.createElement("link");
      l.id = id; l.rel = "stylesheet"; l.href = fontHref(name);
      document.head.appendChild(l);
    }
  }, [fontHead, fontBody]);

    // replace the words of elements you edited in the Studio; put the original back when the rule goes away
  const textRules = useMemo(
    () => (theme ? d.rules.filter((r) => r.theme === theme && r.page === page && r.style.text) : []),
    [d.rules, theme, page],
  );
  useEffect(() => {
    if (!textRules.length) return;
    const seen = new Map<string, { el: HTMLElement; orig: string }>();
    let busy = false;
    let raf = 0;
    const apply = () => {
      raf = 0; busy = true;
      for (const r of textRules) {
        let el: Element | null = null;
        try { el = document.querySelector(r.selector); } catch { continue; }
        if (!(el instanceof HTMLElement) || el.children.length) continue;
        const prev = seen.get(r.selector);
        if (!prev || prev.el !== el) seen.set(r.selector, { el, orig: el.textContent ?? "" });
        if (el.textContent !== r.style.text) el.textContent = r.style.text ?? "";
      }
      busy = false;
    };
    const mo = new MutationObserver(() => { if (!busy && !raf) raf = requestAnimationFrame(apply); });
    apply();
    mo.observe(document.body, { subtree: true, childList: true, characterData: true });
    return () => { mo.disconnect(); if (raf) cancelAnimationFrame(raf); seen.forEach(({ el, orig }) => { if (el.isConnected) el.textContent = orig; }); };
  }, [textRules]);

  if (!theme) return null;
  return (
    <>
      <FxLayers fx={d.fx} />
      {css && <style data-pf-design="" dangerouslySetInnerHTML={{ __html: css }} />}
      {fill && (
        <div className="pf-bd" data-pf-studio="" data-motion={fill.motion && fill.motion !== "none" ? fill.motion : undefined} aria-hidden>
          <div className="pf-bd-base" />
          <div className="pf-bd-ov" />
        </div>
      )}
    </>
  );
}
