"use client";

/* Free-placed layers (pictures, text, shapes). While the Layers tab of the Studio is open they can be
   dragged, resized (corner handle) and rotated (top handle); otherwise they sit on the page and let clicks through. */

import { CSSProperties, PointerEvent as RPointerEvent, useEffect, useRef, useState } from "react";
import { useApp } from "@/lib/AppContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { Layer, SHADOW, fontStack, newId } from "@/lib/design";
import { safeHref } from "./DesignBlocks";
import { useStudio } from "./StudioContext";

type Live = Partial<Pick<Layer, "x" | "y" | "w" | "rot">>;
type Session =
  | { mode: "move"; id: string; px: number; py: number; x: number; y: number; cw: number }
  | { mode: "size"; id: string; px: number; w: number; cw: number }
  | { mode: "rot"; id: string; cx: number; cy: number };

const ANIM: Record<NonNullable<Layer["anim"]>, string> = {
  none: "", float: "pf-float 5s ease-in-out infinite", spin: "pf-spin 24s linear infinite", pulse: "pf-pulse2 3s ease-in-out infinite", sway: "pf-sway 5s ease-in-out infinite",
};
const round = (n: number, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

function Body({ l, arrange }: { l: Layer; arrange: boolean }) {
  const inner: CSSProperties = {
    animation: ANIM[l.anim ?? "none"] || undefined,
    mixBlendMode: l.blend && l.blend !== "normal" ? l.blend : undefined,
    opacity: (l.opacity ?? 100) / 100,
    transform: l.flip ? "scaleX(-1)" : undefined,
  };
  if (l.kind === "image") {
    return (
      <div style={inner}>
        {l.src ? /* eslint-disable-next-line @next/next/no-img-element */
          <img src={l.src} alt={l.name || ""} draggable={false} style={{ width: "100%", display: "block", borderRadius: l.radius ?? 0, boxShadow: l.shadow ? SHADOW[l.shadow] : undefined, userSelect: "none" }} />
          : arrange ? <div style={{ aspectRatio: "4/3", border: "2px dashed rgba(124,131,255,.7)", borderRadius: 10, display: "grid", placeItems: "center", color: "#b9bcff", fontSize: 12, background: "rgba(124,131,255,.08)" }}>Add a picture →</div> : null}
      </div>
    );
  }
  if (l.kind === "text") {
    const sz = l.size ?? 48;
    const grad = l.color2 ? { backgroundImage: `linear-gradient(${l.angle ?? 90}deg,${l.color || "#fff"},${l.color2})`, WebkitBackgroundClip: "text", backgroundClip: "text", WebkitTextFillColor: "transparent", color: "transparent" } : { color: l.color || "#fff" };
    return (
      <div style={{ ...inner, fontSize: `min(${sz}px, ${(sz / 12.8).toFixed(2)}vw)`, fontWeight: l.weight ?? 800, fontFamily: l.font ? fontStack(l.font) : "inherit", lineHeight: 1.08, whiteSpace: "pre-line", textShadow: l.shadow && l.shadow !== "none" ? "0 6px 30px rgba(0,0,0,.45)" : undefined, userSelect: "none", ...grad }}>
        {l.text || (arrange ? "Your text" : "")}
      </div>
    );
  }
  const fill = l.color2 ? `linear-gradient(${l.angle ?? 135}deg,${l.color || "#7c83ff"},${l.color2})` : l.color || "#7c83ff";
  return (
    <div style={{ ...inner, aspectRatio: `1 / ${l.ratio ?? (l.shape === "circle" ? 1 : 0.5)}`, background: fill, borderRadius: l.shape === "circle" ? "50%" : l.radius ?? 0, filter: l.blur ? `blur(${l.blur}px)` : undefined, boxShadow: l.shadow ? SHADOW[l.shadow] : undefined }} />
  );
}

export function DesignLayers() {
  const { stage, company, page } = useApp();
  const { data: { design } } = usePortfolioData();
  const { open, tab, picking, layerSel, setLayerSel, commit } = useStudio();
  const [live, setLive] = useState<Record<string, Live>>({});
  const flowRef = useRef<HTMLDivElement>(null);
  const sess = useRef<Session | null>(null);
  const arrange = open && tab === "layers" && !picking;

  const mine = stage === "site"
    ? design.layers.filter((l) => (l.theme === "all" || l.theme === company) && (l.page === "all" || l.page === page) && (arrange || !l.hidden))
    : [];

  const update = (id: string, patch: Partial<Layer>, group: string) =>
    commit({ ...design, layers: design.layers.map((l) => (l.id === id ? { ...l, ...patch } : l)) }, group);

  // keyboard: nudge, duplicate, delete, deselect
  useEffect(() => {
    if (!arrange || !layerSel) return;
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      const l = design.layers.find((x) => x.id === layerSel);
      if (!l) return;
      const big = e.shiftKey;
      const nudge = (dx: number, dy: number) => { e.preventDefault(); update(l.id, { x: round(l.x + dx), y: Math.round(l.y + dy) }, `ly:${l.id}:nudge`); };
      if (e.key === "ArrowLeft") nudge(big ? -1 : -0.2, 0);
      else if (e.key === "ArrowRight") nudge(big ? 1 : 0.2, 0);
      else if (e.key === "ArrowUp") nudge(0, big ? -10 : -2);
      else if (e.key === "ArrowDown") nudge(0, big ? 10 : 2);
      else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); commit({ ...design, layers: design.layers.filter((x) => x.id !== l.id) }); setLayerSel(null); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d") {
        e.preventDefault();
        const copy = { ...l, id: newId(), x: round(l.x + 2), y: l.y + 24 };
        commit({ ...design, layers: [...design.layers, copy] }); setLayerSel(copy.id);
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arrange, layerSel, design]);

  const down = (e: RPointerEvent, l: Layer, mode: Session["mode"], el: HTMLElement) => {
    if (!arrange) return;
    e.preventDefault(); e.stopPropagation();
    setLayerSel(l.id);
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    const host = el.parentElement as HTMLElement;
    const cw = Math.max(1, host.getBoundingClientRect().width);
    const py = l.fixed ? e.clientY : e.pageY;
    if (mode === "move") sess.current = { mode, id: l.id, px: e.clientX, py, x: l.x, y: l.y, cw };
    else if (mode === "size") sess.current = { mode, id: l.id, px: e.clientX, w: l.w, cw };
    else { const r = el.getBoundingClientRect(); sess.current = { mode, id: l.id, cx: r.left + r.width / 2, cy: r.top + r.height / 2 }; }
  };
  const moveEv = (e: RPointerEvent, l: Layer) => {
    const s = sess.current;
    if (!s || s.id !== l.id) return;
    if (s.mode === "move") {
      const py = l.fixed ? e.clientY : e.pageY;
      setLive((m) => ({ ...m, [l.id]: { ...m[l.id], x: round(s.x + ((e.clientX - s.px) / s.cw) * 100), y: Math.round(s.y + (py - s.py)) } }));
    } else if (s.mode === "size") {
      setLive((m) => ({ ...m, [l.id]: { ...m[l.id], w: Math.max(2, Math.min(100, round(s.w + ((e.clientX - s.px) / s.cw) * 100))) } }));
    } else {
      let a = (Math.atan2(e.clientY - s.cy, e.clientX - s.cx) * 180) / Math.PI + 90;
      if (a > 180) a -= 360;
      if (e.shiftKey) a = Math.round(a / 15) * 15;
      setLive((m) => ({ ...m, [l.id]: { ...m[l.id], rot: Math.round(a) } }));
    }
  };
  const upEv = (l: Layer) => {
    const s = sess.current;
    sess.current = null;
    if (!s || s.id !== l.id) return;
    const v = live[l.id];
    if (v) update(l.id, v, `ly:${l.id}:${s.mode}`);
    setLive((m) => { const n = { ...m }; delete n[l.id]; return n; });
  };

  const render = (l: Layer) => {
    const v = { ...l, ...live[l.id] };
    const sel = arrange && layerSel === l.id;
    const href = !arrange ? safeHref(l.link) : "";
    const box: CSSProperties = {
      position: "absolute", left: `${v.x}%`, top: v.y, width: `${v.w}%`, transform: v.rot ? `rotate(${v.rot}deg)` : undefined,
      zIndex: 20 + design.layers.indexOf(l),
      pointerEvents: arrange || href ? "auto" : "none", cursor: arrange ? "move" : href ? "pointer" : undefined, touchAction: arrange ? "none" : undefined,
      outline: arrange ? `${sel ? 2 : 1}px ${sel ? "solid" : "dashed"} ${sel ? "#7c83ff" : "rgba(124,131,255,.45)"}` : undefined, outlineOffset: 2,
      opacity: l.hidden ? 0.35 : 1,
    };
    const body = <Body l={v} arrange={arrange} />;
    return (
      <div key={l.id} data-pf-layer={l.id} style={box}
        onPointerDown={(e) => down(e, l, "move", e.currentTarget)} onPointerMove={(e) => moveEv(e, l)} onPointerUp={() => upEv(l)} onPointerCancel={() => upEv(l)}>
        {href ? <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" style={{ display: "block" }}>{body}</a> : body}
        {sel && (
          <>
            <span aria-hidden style={{ position: "absolute", left: "50%", top: -34, width: 1, height: 28, background: "#7c83ff", transform: "translateX(-50%)", pointerEvents: "none" }} />
            <span role="button" aria-label="Rotate layer" onPointerDown={(e) => down(e, l, "rot", (e.currentTarget as HTMLElement).parentElement as HTMLElement)} onPointerMove={(e) => moveEv(e, l)} onPointerUp={() => upEv(l)} onPointerCancel={() => upEv(l)}
              style={{ position: "absolute", left: "50%", top: -44, width: 16, height: 16, borderRadius: 8, background: "#fff", border: "2px solid #7c83ff", transform: "translateX(-50%)", cursor: "grab", touchAction: "none" }} />
            <span role="button" aria-label="Resize layer" onPointerDown={(e) => down(e, l, "size", (e.currentTarget as HTMLElement).parentElement as HTMLElement)} onPointerMove={(e) => moveEv(e, l)} onPointerUp={() => upEv(l)} onPointerCancel={() => upEv(l)}
              style={{ position: "absolute", right: -9, bottom: -9, width: 16, height: 16, borderRadius: 4, background: "#fff", border: "2px solid #7c83ff", cursor: "nwse-resize", touchAction: "none" }} />
          </>
        )}
      </div>
    );
  };

  if (!mine.length) return null;
  const flow = mine.filter((l) => !l.fixed);
  const fixed = mine.filter((l) => l.fixed);
  return (
    <>
      <div ref={flowRef} data-pf-studio="" style={{ position: "absolute", top: 0, left: 0, width: "100%", height: 0, overflowX: "clip", pointerEvents: "none", zIndex: 20 }}>{flow.map(render)}</div>
      <div data-pf-studio="" style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 21 }}>{fixed.map(render)}</div>
    </>
  );
}
