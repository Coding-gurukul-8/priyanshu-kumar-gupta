"use client";

/* Image Studio: a full customise-your-picture window for the editor.
   Crop shape, zoom, drag-to-pan, rotate, flip, brightness / contrast / saturation, a few looks, and a live preview.
   "Apply" bakes the result into a new picture (resized to maxSide), so what you see here is what the site shows. */

import { CSSProperties, useCallback, useEffect, useRef, useState } from "react";

const ASPECTS: [string, number][] = [["Original", 0], ["Square 1:1", 1], ["Portrait 4:5", 0.8], ["Tall 3:4", 0.75], ["Poster 2:3", 2 / 3], ["Photo 4:3", 4 / 3], ["Wide 16:9", 16 / 9]];
const LOOKS: [string, Partial<Look>][] = [
  ["None", { bri: 100, con: 100, sat: 100, gray: 0, sepia: 0, hue: 0 }],
  ["Vivid", { bri: 104, con: 112, sat: 140, gray: 0, sepia: 0, hue: 0 }],
  ["Warm", { bri: 104, con: 102, sat: 110, gray: 0, sepia: 22, hue: 0 }],
  ["Cool", { bri: 100, con: 104, sat: 110, gray: 0, sepia: 0, hue: 330 }],
  ["Mono", { bri: 100, con: 112, sat: 100, gray: 100, sepia: 0, hue: 0 }],
  ["Fade", { bri: 110, con: 86, sat: 82, gray: 0, sepia: 10, hue: 0 }],
  ["Noir", { bri: 92, con: 140, sat: 100, gray: 100, sepia: 0, hue: 0 }],
];

interface Look { aspect: number; zoom: number; px: number; py: number; rot: number; flip: boolean; bri: number; con: number; sat: number; gray: number; sepia: number; hue: number }
const FRESH: Look = { aspect: 0, zoom: 1, px: 0, py: 0, rot: 0, flip: false, bri: 100, con: 100, sat: 100, gray: 0, sepia: 0, hue: 0 };

const filterOf = (l: Look) => `brightness(${l.bri}%) contrast(${l.con}%) saturate(${l.sat}%) grayscale(${l.gray}%) sepia(${l.sepia}%) hue-rotate(${l.hue}deg)`;

function paint(canvas: HTMLCanvasElement, img: HTMLImageElement, l: Look, outW: number) {
  const aspect = l.aspect || img.naturalWidth / img.naturalHeight;
  const w = Math.max(1, Math.round(outW)), h = Math.max(1, Math.round(outW / aspect));
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, w, h);
  const swap = Math.abs(l.rot % 180) > 45 && Math.abs(l.rot % 180) < 135;
  const iw = swap ? img.naturalHeight : img.naturalWidth, ih = swap ? img.naturalWidth : img.naturalHeight;
  // fine rotation leaves empty corners unless the picture is a little larger, so cover the rotated frame
  const a = Math.abs((l.rot % 90) * Math.PI / 180);
  const grow = Math.cos(a) + Math.sin(a) * Math.max(w / h, h / w);
  const base = Math.max(w / iw, h / ih) * l.zoom * grow;
  ctx.save();
  ctx.translate(w / 2 + l.px * w * 0.5, h / 2 + l.py * h * 0.5);
  ctx.rotate((l.rot * Math.PI) / 180);
  if (l.flip) ctx.scale(-1, 1);
  ctx.scale(base, base);
  (ctx as CanvasRenderingContext2D & { filter: string }).filter = filterOf(l);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  ctx.restore();
}

const box: CSSProperties = { background: "#13131f", border: "1px solid rgba(255,255,255,.12)", borderRadius: 14 };
const lab: CSSProperties = { display: "flex", justifyContent: "space-between", fontSize: 11, color: "#8b8fa8", marginBottom: 2, marginTop: 8, textTransform: "uppercase", letterSpacing: ".06em", fontWeight: 700 };
const chip = (on: boolean): CSSProperties => ({ padding: "6px 11px", borderRadius: 999, fontSize: 12, fontWeight: 700, cursor: "pointer", border: "1px solid rgba(255,255,255,.14)", background: on ? "#6366f1" : "rgba(255,255,255,.04)", color: "#fff" });

export function ImageStudio({ src, maxSide, onApply, onClose }: { src: string; maxSide: number; onApply: (dataUrl: string) => void; onClose: () => void }) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [err, setErr] = useState("");
  const [l, setL] = useState<Look>(FRESH);
  const cv = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const set = (p: Partial<Look>) => setL((o) => ({ ...o, ...p }));

  useEffect(() => {
    const im = new Image();
    if (!src.startsWith("data:")) im.crossOrigin = "anonymous";
    im.onload = () => setImg(im);
    im.onerror = () => setErr("This picture could not be opened here. If it is a link to another website, upload the file instead.");
    im.src = src;
  }, [src]);

  useEffect(() => { if (img && cv.current) paint(cv.current, img, l, 560); }, [img, l]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } };
    window.addEventListener("keydown", k, true);
    return () => window.removeEventListener("keydown", k, true);
  }, [onClose]);

  const apply = useCallback(() => {
    if (!img) return;
    try {
      const c = document.createElement("canvas");
      paint(c, img, l, maxSide);
      onApply(c.toDataURL("image/jpeg", 0.84));
    } catch { setErr("The browser blocked exporting this picture (it comes from another website). Upload the file instead."); }
  }, [img, l, maxSide, onApply]);

  const slider = (label: string, key: keyof Look, min: number, max: number, step = 1, unit = "") => (
    <div>
      <div style={lab}><span>{label}</span><span>{Number(l[key]).toFixed(step < 1 ? 2 : 0)}{unit}</span></div>
      <input type="range" min={min} max={max} step={step} value={Number(l[key])} onChange={(e) => set({ [key]: Number(e.target.value) } as Partial<Look>)} style={{ width: "100%" }} aria-label={label} />
    </div>
  );

  return (
    <div role="dialog" aria-modal="true" aria-label="Image studio" style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(5,5,12,.88)", overflowY: "auto", padding: 16 }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ ...box, maxWidth: 940, margin: "0 auto", padding: 16, color: "#e2e8f0" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <b style={{ fontSize: 16 }}>🎨 Image studio</b>
          <span style={{ fontSize: 12, color: "#8b8fa8" }}>drag the picture to move it · what you see is what gets saved</span>
          <span style={{ flex: 1 }} />
          <button type="button" onClick={onClose} aria-label="Close" style={chip(false)}>✕</button>
        </div>
        {err && <p style={{ color: "#f87171", fontSize: 13, marginBottom: 10 }}>{err}</p>}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 16 }}>
          <div style={{ display: "grid", placeItems: "center", background: "repeating-conic-gradient(#1b1b28 0% 25%, #151520 0% 50%) 0 0/16px 16px", borderRadius: 10, padding: 12, minHeight: 260 }}>
            {img ? (
              <canvas ref={cv} aria-label="Preview"
                onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, px: l.px, py: l.py }; }}
                onPointerMove={(e) => { const d = drag.current; if (!d) return; const r = (e.target as HTMLElement).getBoundingClientRect(); set({ px: Math.max(-1, Math.min(1, d.px + ((e.clientX - d.x) / r.width) * 2)), py: Math.max(-1, Math.min(1, d.py + ((e.clientY - d.y) / r.height) * 2)) }); }}
                onPointerUp={() => { drag.current = null; }}
                style={{ maxWidth: "100%", maxHeight: "60vh", cursor: "grab", touchAction: "none", borderRadius: 6, boxShadow: "0 12px 40px rgba(0,0,0,.6)" }} />
            ) : <span style={{ color: "#8b8fa8", fontSize: 13 }}>{err ? "" : "Opening…"}</span>}
          </div>
          <div>
            <div style={lab}><span>Shape</span></div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{ASPECTS.map(([n, a]) => <button key={n} type="button" style={chip(l.aspect === a)} onClick={() => set({ aspect: a, px: 0, py: 0 })}>{n}</button>)}</div>
            {slider("Zoom", "zoom", 1, 4, 0.01, "×")}
            {slider("Move left / right", "px", -1, 1, 0.01)}
            {slider("Move up / down", "py", -1, 1, 0.01)}
            {slider("Tilt", "rot", -180, 180, 1, "°")}
            <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
              <button type="button" style={chip(false)} onClick={() => set({ rot: ((l.rot + 90 + 180) % 360) - 180 })}>⟳ Rotate 90°</button>
              <button type="button" style={chip(l.flip)} onClick={() => set({ flip: !l.flip })}>⇋ Flip</button>
            </div>
            <div style={lab}><span>Looks</span></div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{LOOKS.map(([n, p]) => <button key={n} type="button" style={chip(false)} onClick={() => set(p)}>{n}</button>)}</div>
            {slider("Brightness", "bri", 50, 150, 1, "%")}
            {slider("Contrast", "con", 50, 160, 1, "%")}
            {slider("Colour", "sat", 0, 200, 1, "%")}
            {slider("Warmth (sepia)", "sepia", 0, 80, 1, "%")}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
          <button type="button" onClick={apply} disabled={!img} style={{ ...chip(true), padding: "9px 18px", opacity: img ? 1 : 0.4 }}>✓ Apply to this picture</button>
          <button type="button" onClick={() => setL(FRESH)} style={chip(false)}>↺ Reset</button>
          <span style={{ fontSize: 11, color: "#8b8fa8", alignSelf: "center" }}>Saved at up to {maxSide}px. Applying again re-edits the saved picture, so keep your original file.</span>
        </div>
      </div>
    </div>
  );
}
