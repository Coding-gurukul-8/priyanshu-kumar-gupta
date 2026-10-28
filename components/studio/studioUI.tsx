"use client";

/* Small building blocks shared by the Design Studio panels. Plain inline styles so they look the same on every theme. */

import { CSSProperties, ReactNode, useRef, useState } from "react";
import { ImageStudio } from "@/app/edit/ImageStudio";
import { FONTS } from "@/lib/design";

export const C = {
  panel: "#12121b",
  card: "#1a1a27",
  border: "rgba(255,255,255,0.10)",
  text: "#e8eaf2",
  muted: "#8f93ad",
  accent: "#7c83ff",
  accent2: "#c06bff",
  danger: "#f4505e",
  ok: "#34d399",
};

export const input: CSSProperties = {
  background: "#0c0c13", border: `1px solid ${C.border}`, borderRadius: 8, padding: "7px 10px",
  color: C.text, fontSize: 13, width: "100%", outline: "none", fontFamily: "Inter, system-ui, sans-serif",
};

export const btn = (v: "primary" | "ghost" | "danger" | "soft" = "ghost", extra: CSSProperties = {}): CSSProperties => ({
  padding: "7px 12px", borderRadius: 8, border: v === "ghost" ? `1px solid ${C.border}` : "none", cursor: "pointer",
  fontWeight: 700, fontSize: 12, lineHeight: 1.2, fontFamily: "Inter, system-ui, sans-serif",
  background: v === "primary" ? `linear-gradient(135deg, ${C.accent}, ${C.accent2})` : v === "danger" ? "rgba(244,80,94,.16)" : v === "soft" ? "rgba(124,131,255,.16)" : "transparent",
  color: v === "danger" ? "#ff8a94" : v === "soft" ? "#b9bcff" : v === "primary" ? "#fff" : C.text,
  ...extra,
});

export function Group({ title, children, open: o = true, badge }: { title: string; children: ReactNode; open?: boolean; badge?: string }) {
  const [open, setOpen] = useState(o);
  return (
    <section style={{ border: `1px solid ${C.border}`, borderRadius: 12, marginBottom: 10, background: C.card }}>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}
        style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", background: "none", border: "none", color: C.text, fontWeight: 700, fontSize: 12.5, letterSpacing: ".02em", cursor: "pointer", textAlign: "left" }}>
        <span style={{ opacity: .6, width: 10 }}>{open ? "▾" : "▸"}</span>{title}
        {badge && <span style={{ marginLeft: "auto", fontSize: 10, color: C.muted, fontWeight: 600 }}>{badge}</span>}
      </button>
      {open && <div style={{ padding: "2px 12px 12px" }}>{children}</div>}
    </section>
  );
}

export function Row({ label, hint, children }: { label?: string; hint?: string; children: ReactNode }) {
  return (
    <div style={{ marginTop: 10 }}>
      {label && <div style={{ fontSize: 10.5, fontWeight: 700, color: C.muted, letterSpacing: ".07em", textTransform: "uppercase", marginBottom: 5 }}>{label}</div>}
      {children}
      {hint && <p style={{ fontSize: 11, color: C.muted, marginTop: 4, lineHeight: 1.45 }}>{hint}</p>}
    </div>
  );
}

const isHex = (s?: string) => !!s && /^#[0-9a-f]{6}$/i.test(s);

export function ColorField({ v, set, placeholder = "Default" }: { v?: string; set: (s: string | undefined) => void; placeholder?: string }) {
  return (
    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
      <input type="color" aria-label="Pick colour" value={isHex(v) ? v : "#7c83ff"} onChange={(e) => set(e.target.value)}
        style={{ width: 34, height: 32, padding: 0, border: `1px solid ${C.border}`, borderRadius: 8, background: "none", cursor: "pointer", flex: "none", opacity: v ? 1 : .45 }} />
      <input value={v ?? ""} placeholder={placeholder} onChange={(e) => set(e.target.value.trim() || undefined)} style={input} />
      {v && <button type="button" aria-label="Reset colour" title="Back to default" onClick={() => set(undefined)} style={btn("ghost", { padding: "7px 9px" })}>↺</button>}
    </div>
  );
}

export function Range({ v, def, min, max, step = 1, set, unit = "" }: { v: number | undefined; def: number; min: number; max: number; step?: number; set: (n: number | undefined) => void; unit?: string }) {
  const on = typeof v === "number";
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <input type="range" min={min} max={max} step={step} value={on ? v : def} onChange={(e) => set(Number(e.target.value))}
        style={{ flex: 1, accentColor: C.accent, opacity: on ? 1 : .5 }} />
      <span style={{ width: 52, textAlign: "right", fontSize: 12, color: on ? C.text : C.muted, fontVariantNumeric: "tabular-nums" }}>{on ? `${v}${unit}` : "auto"}</span>
      {on && <button type="button" aria-label="Reset" title="Back to default" onClick={() => set(undefined)} style={btn("ghost", { padding: "5px 8px" })}>↺</button>}
    </div>
  );
}

export function Seg<T extends string>({ options, v, set }: { options: [T, string][]; v: T | undefined; set: (t: T) => void }) {
  return (
    <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
      {options.map(([val, label]) => (
        <button key={val} type="button" aria-pressed={v === val} onClick={() => set(val)}
          style={btn(v === val ? "soft" : "ghost", { padding: "6px 10px", borderColor: v === val ? C.accent : C.border })}>{label}</button>
      ))}
    </div>
  );
}

export function Switch({ on, set, label }: { on: boolean; set: (b: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => set(!on)}
      style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", background: "none", border: "none", color: C.text, fontSize: 13, cursor: "pointer", padding: "6px 0", textAlign: "left" }}>
      <span style={{ width: 34, height: 20, borderRadius: 999, background: on ? C.accent : "rgba(255,255,255,.16)", position: "relative", flex: "none", transition: "background .2s" }}>
        <span style={{ position: "absolute", top: 2, left: on ? 16 : 2, width: 16, height: 16, borderRadius: "50%", background: "#fff", transition: "left .2s" }} />
      </span>{label}
    </button>
  );
}

export function FontSelect({ v, set, label }: { v?: string; set: (s: string | undefined) => void; label: string }) {
  return (
    <select aria-label={label} value={v ?? ""} onChange={(e) => set(e.target.value || undefined)} style={{ ...input, fontFamily: v ? `'${v}', sans-serif` : input.fontFamily }}>
      <option value="">Theme default</option>
      {FONTS.map((f) => <option key={f.name} value={f.name}>{f.name}</option>)}
    </select>
  );
}

/** Resize to ≤ maxSide JPEG so pictures stay small enough for the draft and the JSON file. */
export function fileToDataUrl(file: File, maxSide = 1600, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const u = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(1, maxSide / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u);
      resolve(c.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => reject(new Error("Could not read image"));
    img.src = u;
  });
}
export const kb = (u: string) => Math.round((u.length * 3) / 4 / 1024);

/** Upload a picture or paste a link, see it, crop/filter it, remove it. */
export function ImageInput({ v, set, maxSide = 1600, quality = 0.78 }: { v?: string | null; set: (s: string | null) => void; maxSide?: number; quality?: number }) {
  const file = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<"upload" | "link">(v && !v.startsWith("data:") ? "link" : "upload");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [bad, setBad] = useState<string | null>(null);
  const [edit, setEdit] = useState(false);
  const up = !!v && v.startsWith("data:");

  async function take(f?: File) {
    if (!f) return;
    if (!f.type.startsWith("image/")) { setErr("That file isn't an image."); return; }
    setErr(""); setBusy(true);
    try { set(await fileToDataUrl(f, maxSide, quality)); } catch { setErr("Could not read that image."); }
    setBusy(false);
  }
  return (
    <div>
      <div style={{ display: "flex", gap: 4, marginBottom: 8 }}>
        <button type="button" onClick={() => setMode("upload")} style={btn(mode === "upload" ? "soft" : "ghost", { padding: "5px 10px" })}>⬆ Upload</button>
        <button type="button" onClick={() => setMode("link")} style={btn(mode === "link" ? "soft" : "ghost", { padding: "5px 10px" })}>🔗 Link</button>
      </div>
      <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
        {v && bad !== v ? (/* eslint-disable-next-line @next/next/no-img-element */
          <img src={v} alt="" onError={() => setBad(v)} style={{ width: 58, height: 58, objectFit: "cover", borderRadius: 8, border: `1px solid ${C.border}`, flex: "none" }} />
        ) : (
          <div style={{ width: 58, height: 58, borderRadius: 8, border: `1px dashed ${C.border}`, flex: "none", display: "grid", placeItems: "center", color: C.muted, fontSize: 10 }}>{bad && bad === v ? "✕" : "none"}</div>
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          {mode === "upload" ? (
            <div onClick={() => file.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void take(e.dataTransfer.files?.[0]); }}
              style={{ border: `1.5px dashed ${C.border}`, borderRadius: 8, padding: "12px 8px", textAlign: "center", cursor: "pointer", fontSize: 12, color: C.muted }}>
              {busy ? "Processing…" : up ? <>Uploaded · ~{kb(v!)} KB. <b style={{ color: C.text }}>Replace</b></> : <><b style={{ color: C.text }}>Choose</b> or drop a picture</>}
            </div>
          ) : (
            <input value={v && !up ? v : ""} placeholder="https://… or /images/bg.jpg" onChange={(e) => { setBad(null); set(e.target.value.trim() || null); }} style={input} />
          )}
          {bad && bad === v && <p style={{ fontSize: 11, color: "#ff8a94", marginTop: 4 }}>That link didn&apos;t load as a picture.</p>}
          {err && <p style={{ fontSize: 11, color: "#ff8a94", marginTop: 4 }}>{err}</p>}
        </div>
      </div>
      {v && (
        <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
          {bad !== v && <button type="button" style={btn("ghost")} onClick={() => setEdit(true)}>🎨 Crop · filters</button>}
          <button type="button" style={btn("danger")} onClick={() => { set(null); setBad(null); setErr(""); }}>Remove</button>
        </div>
      )}
      <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { void take(e.target.files?.[0]); e.target.value = ""; }} />
      {edit && v && <ImageStudio src={v} maxSide={maxSide} onClose={() => setEdit(false)} onApply={(d) => { set(d); setEdit(false); }} />}
    </div>
  );
}
