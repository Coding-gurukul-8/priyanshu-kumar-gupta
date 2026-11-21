"use client";

/**
 * Visual portfolio editor — no login, no code.
 * Everything you type is autosaved as a DRAFT in this browser, and the live site
 * (open "/" in another tab) shows the draft instantly.
 * To make it public: Publish tab → download portfolio-data.json → put it in /public → deploy.
 */

import { ChangeEvent, CSSProperties, ReactNode, useEffect, useRef, useState } from "react";
import {
  PortfolioData,
  clearDraft,
  getDefault,
  loadPublished,
  mergeData,
  readDraft,
  writeDraft,
} from "@/lib/portfolioStore";
import { CompanyId, ExperienceItem, Skill, SectionToggles, Stat, TechItem, ThemePhotos } from "@/lib/types";
import { tileKey, tileStoreKey } from "@/lib/useTileImages";
import { defaultDesign, mergeDesign } from "@/lib/design";
import { GithubPhoto } from "./GithubPhoto";
import { GithubPublish } from "./GithubPublish";
import { applyParts } from "@/lib/publishGroups";
import { ImageStudio } from "./ImageStudio";

/* ── styles ─────────────────────────────────────────────────────────── */
const C = { surface: "#13131f", border: "rgba(255,255,255,0.09)", muted: "#8b8fa8", accent: "#6366f1" };
const inputStyle: CSSProperties = {
  background: "#0d0d14", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 10,
  padding: "9px 12px", color: "#e2e8f0", fontSize: 13, width: "100%", outline: "none",
};
const labelStyle: CSSProperties = {
  fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: "0.06em", textTransform: "uppercase", display: "block", marginBottom: 5,
};
const btn = (v: "primary" | "ghost" | "danger" = "primary"): CSSProperties => ({
  padding: "8px 14px", borderRadius: 10, fontWeight: 700, fontSize: 12, border: "none", cursor: "pointer",
  background: v === "primary" ? C.accent : v === "danger" ? "#ef4444" : "rgba(255,255,255,0.08)", color: "#fff",
});

/* ── small inputs ───────────────────────────────────────────────────── */
function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={labelStyle}>{label}</label>
      {children}
      {hint && <p style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>{hint}</p>}
    </div>
  );
}
const Text = ({ v, set, ph, type = "text" }: { v: string; set: (s: string) => void; ph?: string; type?: string }) => (
  <input type={type} value={v ?? ""} placeholder={ph} onChange={(e) => set(e.target.value)} style={inputStyle} />
);
const Area = ({ v, set, ph, rows = 3 }: { v: string; set: (s: string) => void; ph?: string; rows?: number }) => (
  <textarea value={v ?? ""} placeholder={ph} rows={rows} onChange={(e) => set(e.target.value)} style={{ ...inputStyle, resize: "vertical" }} />
);
/** comma-separated list — commits on blur so typing commas/spaces never fights you */
const Tags = ({ v, set, ph }: { v: string[]; set: (a: string[]) => void; ph?: string }) => (
  <input key={(v ?? []).join("|")} defaultValue={(v ?? []).join(", ")} placeholder={ph} style={inputStyle}
    onBlur={(e) => set(e.target.value.split(",").map((s) => s.trim()).filter(Boolean))}
    onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()} />
);
/** one item per line — commits on blur */
const Lines = ({ v, set, ph, rows = 4 }: { v: string[]; set: (a: string[]) => void; ph?: string; rows?: number }) => (
  <textarea key={(v ?? []).join("|")} defaultValue={(v ?? []).join("\n")} placeholder={ph} rows={rows} style={{ ...inputStyle, resize: "vertical" }}
    onBlur={(e) => set(e.target.value.split("\n").map((s) => s.trim()).filter(Boolean))} />
);

/** Resize to ≤900px JPEG so photos stay small enough for the JSON file */
/** A new main profile photo for every theme: also drops per-theme portrait overrides, which would otherwise keep winning on the site. */
function withNewAvatar(p: PortfolioData, v: string | null): PortfolioData {
  const tp = { ...(p.profile.themePhotos ?? {}) } as NonNullable<PortfolioData["profile"]["themePhotos"]>;
  (Object.keys(tp) as (keyof typeof tp)[]).forEach((k) => { const e = tp[k]; if (e && e.main) tp[k] = { ...e, main: null }; });
  return { ...p, profile: { ...p.profile, avatarSrc: v, themePhotos: tp } };
}

function fileToDataUrl(file: File, maxSide = 900, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(1, maxSide / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => reject(new Error("Could not read image"));
    img.src = url;
  });
}
/** rough size of a data URL in KB, so you can see how heavy an upload is */
const dataUrlKB = (u: string) => Math.round((u.length * 3) / 4 / 1024);

/**
 * Image input with two clear modes:
 *   Upload — pick or drop a file from your device (resized + stored inside the JSON)
 *   Link   — paste an image URL (/images/me.jpg or https://…)
 * A live preview shows what is currently used, and flags links that fail to load.
 */
function ImageField({ v, set, small = false }: { v: string | null | undefined; set: (s: string | null) => void; small?: boolean }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const isUpload = !!v && v.startsWith("data:");
  const [mode, setMode] = useState<"upload" | "link">(isUpload || !v ? "upload" : "link");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [drag, setDrag] = useState(false);
  const [broken, setBroken] = useState<string | null>(null);
  const [studio, setStudio] = useState(false);

  async function take(f?: File) {
    if (!f) return;
    if (!f.type.startsWith("image/")) { setErr("That file isn't an image."); return; }
    setErr(""); setBusy(true);
    try { set(await fileToDataUrl(f, small ? 360 : 900, small ? 0.78 : 0.82)); } catch { setErr("Could not read that image."); }
    setBusy(false);
  }
  async function pick(e: ChangeEvent<HTMLInputElement>) {
    await take(e.target.files?.[0]);
    e.target.value = "";
  }

  const seg = (m: "upload" | "link", label: string) => (
    <button type="button" onClick={() => { setMode(m); setErr(""); }}
      style={{ ...btn(mode === m ? "primary" : "ghost"), borderRadius: 8, padding: "6px 14px" }}>{label}</button>
  );
  const linkValue = v && !isUpload ? v : "";
  const linkBad = !!v && !isUpload && broken === v;

  return (
    <div>
      <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>{seg("upload", "⬆ Upload image")}{seg("link", "🔗 Image link")}</div>

      <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
        {v && !linkBad ? (/* eslint-disable-next-line @next/next/no-img-element */
          <img src={v} alt="" onError={() => setBroken(v)}
            style={{ width: 72, height: 72, objectFit: "cover", borderRadius: 10, border: `1px solid ${C.border}`, flex: "none" }} />
        ) : (
          <div style={{ width: 72, height: 72, borderRadius: 10, border: `1px dashed ${C.border}`, flex: "none", display: "flex", alignItems: "center", justifyContent: "center", color: C.muted, fontSize: 11 }}>
            {linkBad ? "✕" : "No image"}
          </div>
        )}

        <div style={{ flex: 1, minWidth: 0 }}>
          {mode === "upload" ? (
            <div
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); take(e.dataTransfer.files?.[0]); }}
              onClick={() => fileRef.current?.click()}
              style={{ border: `1.5px dashed ${drag ? C.accent : "rgba(255,255,255,0.18)"}`, background: drag ? "rgba(99,102,241,0.08)" : "transparent", borderRadius: 10, padding: "14px 12px", textAlign: "center", cursor: "pointer", fontSize: 12, color: C.muted }}>
              {busy ? "Processing…" : isUpload
                ? <>Uploaded image ✓ · ~{dataUrlKB(v!)} KB — <b style={{ color: "#e2e8f0" }}>click or drop to replace</b></>
                : <><b style={{ color: "#e2e8f0" }}>Click to choose</b> or drop an image here</>}
            </div>
          ) : (
            <input value={linkValue} placeholder="/images/photo.jpg or https://…"
              onChange={(e) => { setBroken(null); set(e.target.value.trim() || null); }} style={inputStyle} />
          )}
          {mode === "link" && isUpload && <p style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>An uploaded image is in use. Paste a link to replace it.</p>}
          {mode === "upload" && !!v && !isUpload && <p style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>Currently using a link. Upload a file to replace it.</p>}
          {linkBad && <p style={{ fontSize: 11, color: "#f87171", marginTop: 4 }}>This link didn&apos;t load as an image — check the URL.</p>}
          {err && <p style={{ fontSize: 11, color: "#f87171", marginTop: 4 }}>{err}</p>}
        </div>

        {v && !linkBad && <button type="button" style={btn("ghost")} onClick={() => setStudio(true)} aria-label="Customize image" title="Crop, zoom, rotate, filters">🎨 Customize</button>}
        {v && <button type="button" style={btn("ghost")} onClick={() => { set(null); setBroken(null); setErr(""); }} aria-label="Remove image">✕</button>}
      </div>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={pick} />
      {studio && v && <ImageStudio src={v} maxSide={small ? 360 : 900} onClose={() => setStudio(false)} onApply={(d) => { set(d); setStudio(false); }} />}
    </div>
  );
}

/* ── generic list editor ────────────────────────────────────────────── */
type Kind = "text" | "area" | "tags" | "lines" | "image" | "bool" | "num";
interface Fld { k: string; label: string; kind?: Kind; ph?: string; hint?: string; half?: boolean }

function ListEditor<T extends object>({
  title, intro, items, onChange, fields, blank, titleOf, add,
}: {
  title: string; intro?: string; items: T[]; onChange: (n: T[]) => void; fields: Fld[];
  blank: () => T; titleOf: (i: T, idx: number) => string; add: string;
}) {
  const [open, setOpen] = useState<number | null>(items.length === 1 ? 0 : null);
  const upd = (idx: number, patch: Partial<T>) => onChange(items.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  const move = (idx: number, d: number) => {
    const j = idx + d; if (j < 0 || j >= items.length) return;
    const n = [...items]; [n[idx], n[j]] = [n[j], n[idx]]; onChange(n); setOpen(j);
  };
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700 }}>{title}</h2>
        <button style={btn()} onClick={() => { onChange([...items, blank()]); setOpen(items.length); }}>+ {add}</button>
      </div>
      {intro && <p style={{ fontSize: 12, color: C.muted, marginBottom: 14 }}>{intro}</p>}
      {items.length === 0 && <p style={{ fontSize: 13, color: C.muted }}>Nothing here yet — this section stays hidden on the site until you add something.</p>}
      {items.map((it, idx) => {
        const rec = it as Record<string, unknown>;
        return (
          <div key={idx} style={{ background: "#0d0d14", border: `1px solid ${C.border}`, borderRadius: 12, marginBottom: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px" }}>
              <button onClick={() => setOpen(open === idx ? null : idx)} style={{ flex: 1, textAlign: "left", background: "none", border: "none", color: "#e2e8f0", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
                {open === idx ? "▾" : "▸"} {titleOf(it, idx) || <em style={{ color: C.muted }}>Untitled</em>}
              </button>
              <button style={btn("ghost")} onClick={() => move(idx, -1)} aria-label="Move up">↑</button>
              <button style={btn("ghost")} onClick={() => move(idx, 1)} aria-label="Move down">↓</button>
              <button style={btn("ghost")} onClick={() => { const n = [...items]; n.splice(idx + 1, 0, { ...it, ...("id" in rec ? { id: typeof rec.id === "number" ? Date.now() : `${rec.id}-copy` } : {}) } as T); onChange(n); }}>Copy</button>
              <button style={btn("danger")} onClick={() => { if (confirm("Delete this item?")) { onChange(items.filter((_, i) => i !== idx)); setOpen(null); } }}>Delete</button>
            </div>
            {open === idx && (
              <div style={{ padding: "4px 14px 14px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 14px" }}>
                {fields.map((f) => {
                  const val = rec[f.k];
                  const set = (x: unknown) => upd(idx, { [f.k]: x } as Partial<T>);
                  const wide = !f.half && f.kind !== "bool" && f.kind !== "num";
                  return (
                    <div key={f.k} style={{ gridColumn: wide ? "1 / -1" : undefined }}>
                      <Field label={f.label} hint={f.hint}>
                        {f.kind === "area" ? <Area v={(val as string) ?? ""} set={set} ph={f.ph} />
                          : f.kind === "tags" ? <Tags v={(val as string[]) ?? []} set={set} ph={f.ph} />
                          : f.kind === "lines" ? <Lines v={(val as string[]) ?? []} set={set} ph={f.ph} />
                          : f.kind === "image" ? <ImageField v={val as string | null} set={set} />
                          : f.kind === "bool" ? <label style={{ fontSize: 13, display: "flex", gap: 8, alignItems: "center" }}><input type="checkbox" checked={!!val} onChange={(e) => set(e.target.checked)} /> Yes</label>
                          : f.kind === "num" ? <input type="number" min={0} max={100} value={typeof val === "number" ? val : ""} placeholder={f.ph} onChange={(e) => set(e.target.value === "" ? undefined : Number(e.target.value))} style={inputStyle} />
                          : <Text v={(val as string) ?? ""} set={set} ph={f.ph} />}
                      </Field>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ── page ───────────────────────────────────────────────────────────── */
const THEME_LABELS: [CompanyId, string][] = [["netflix", "Netflix"], ["google", "Google"], ["apple", "Apple"], ["amazon", "Amazon"], ["meta", "Meta"], ["adobe", "Adobe"], ["classic", "Bash Mode"]];

type Place = "home" | "about" | "all" | "background";
const PLACE_LABEL: Record<Place, string> = { all: "Home + About", home: "Home page", about: "About page", background: "Page background" };

/** One theme's portrait and gallery: multi-upload, a thumbnail preview of every photo, and a place for each (or for a selection at once). */
function ThemePhotosCard({ id, label, t, patch }: { id: CompanyId; label: string; t: ThemePhotos; patch: (next: ThemePhotos) => void }) {
  const gallery = t.gallery ?? [];
  const [sel, setSel] = useState<number[]>([]);
  const [busy, setBusy] = useState(0);
  const [msg, setMsg] = useState("");
  const [drag, setDrag] = useState(false);
  const [bulk, setBulk] = useState<Place>("all");
  const [studioIdx, setStudioIdx] = useState<number | null>(null);
  const multiRef = useRef<HTMLInputElement>(null);
  const bgRef = useRef<HTMLInputElement>(null);
  const places: Place[] = id === "apple" ? ["all", "home", "about", "background"] : ["all", "home", "about"];
  const counts = (pl: Place) => gallery.filter((g) => (g.place ?? "all") === pl).length;

  async function addMany(files: FileList | File[] | null, place: Place) {
    const list = Array.from(files ?? []).filter((f) => f.type.startsWith("image/"));
    if (!list.length) { setMsg("No image files found in that selection."); return; }
    setMsg(""); setBusy(list.length);
    const added: { src: string; place: Place }[] = [];
    for (const f of list) {
      try { added.push({ src: await fileToDataUrl(f, place === "background" ? 1600 : 900, place === "background" ? 0.74 : 0.82), place }); } catch { /* skip unreadable file */ }
      setBusy((n) => n - 1);
    }
    setBusy(0);
    if (added.length < list.length) setMsg(`${list.length - added.length} file(s) could not be read and were skipped.`);
    patch({ ...t, gallery: [...gallery, ...added] });
  }
  const setAt = (i: number, p: Partial<{ src: string; caption: string; place: Place }>) => patch({ ...t, gallery: gallery.map((x, k) => (k === i ? { ...x, ...p } : x)) });
  const move = (i: number, d: -1 | 1) => { const j = i + d; if (j < 0 || j >= gallery.length) return; const g = [...gallery]; [g[i], g[j]] = [g[j], g[i]]; patch({ ...t, gallery: g }); setSel([]); };
  const toggle = (i: number) => setSel((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]));
  const kb = gallery.reduce((n, g) => n + (g.src.startsWith("data:") ? dataUrlKB(g.src) : 0), 0);

  return (
    <div style={{ border: `1px solid ${C.border}`, borderRadius: 12, padding: 16, marginBottom: 14, background: C.surface }}>
      <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 10 }}>{label}</h3>
      <Field label="Portrait for this theme"><ImageField v={t.main} set={(v) => patch({ ...t, main: v })} /></Field>

      <span style={labelStyle}>Gallery photos · {gallery.length} {gallery.length ? `(${kb} KB)` : ""}</span>
      <div onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); void addMany(e.dataTransfer.files, "all"); }}
        style={{ border: `1px dashed ${drag ? "#e50914" : C.border}`, borderRadius: 10, padding: 14, marginBottom: 12, textAlign: "center", background: drag ? "rgba(229,9,20,.08)" : "transparent" }}>
        <p style={{ fontSize: 12, color: C.muted, marginBottom: 8 }}>Drop several photos here, or choose many at once.</p>
        <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
          <button type="button" onClick={() => multiRef.current?.click()} style={btn("primary")}>⬆ Upload multiple photos</button>
          {id === "apple" && <button type="button" onClick={() => bgRef.current?.click()} style={btn("ghost")}>🌌 Upload page backgrounds</button>}
        </div>
        <input ref={multiRef} type="file" accept="image/*" multiple hidden onChange={(e) => { void addMany(e.target.files, "all"); e.target.value = ""; }} />
        <input ref={bgRef} type="file" accept="image/*" multiple hidden onChange={(e) => { void addMany(e.target.files, "background"); e.target.value = ""; }} />
        {busy > 0 && <p style={{ fontSize: 12, color: C.muted, marginTop: 8 }}>Resizing {busy} photo{busy > 1 ? "s" : ""}…</p>}
        {msg && <p style={{ fontSize: 12, color: "#f87171", marginTop: 8 }}>{msg}</p>}
      </div>

      {gallery.length > 0 && (
        <>
          <p style={{ fontSize: 12, color: C.muted, marginBottom: 8 }}>
            Preview — tick photos to move them together. On the site: {PLACE_LABEL.all} {counts("all")} · Home {counts("home")} · About {counts("about")}{id === "apple" ? ` · Background ${counts("background")}` : ""}.
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 12 }}>
            <button type="button" style={btn("ghost")} onClick={() => setSel(sel.length === gallery.length ? [] : gallery.map((_, i) => i))}>{sel.length === gallery.length ? "Clear selection" : "Select all"}</button>
            <select value={bulk} onChange={(e) => setBulk(e.target.value as Place)} style={{ ...inputStyle, width: 170 }}>{places.map((p) => <option key={p} value={p}>{PLACE_LABEL[p]}</option>)}</select>
            <button type="button" disabled={!sel.length} style={{ ...btn("primary"), opacity: sel.length ? 1 : 0.4 }} onClick={() => { patch({ ...t, gallery: gallery.map((g, k) => (sel.includes(k) ? { ...g, place: bulk } : g)) }); setSel([]); }}>Move {sel.length || ""} selected</button>
            <button type="button" disabled={!sel.length} style={{ ...btn("danger"), opacity: sel.length ? 1 : 0.4 }} onClick={() => { patch({ ...t, gallery: gallery.filter((_, k) => !sel.includes(k)) }); setSel([]); }}>Delete selected</button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(190px,1fr))", gap: 10, marginBottom: 12 }}>
            {gallery.map((g, i) => (
              <div key={i} style={{ border: `1px solid ${sel.includes(i) ? "#e50914" : C.border}`, borderRadius: 10, padding: 8, background: "rgba(255,255,255,.02)" }}>
                <div style={{ position: "relative" }}>
                  {g.src ? (/* eslint-disable-next-line @next/next/no-img-element */
                    <img src={g.src} alt="" style={{ width: "100%", aspectRatio: g.place === "background" ? "16/9" : "4/3", objectFit: "cover", borderRadius: 8, display: "block" }} />
                  ) : <div style={{ width: "100%", aspectRatio: "4/3", borderRadius: 8, border: `1px dashed ${C.border}`, display: "flex", alignItems: "center", justifyContent: "center", color: C.muted, fontSize: 11 }}>No image yet</div>}
                  <label style={{ position: "absolute", top: 6, left: 6, background: "rgba(0,0,0,.65)", borderRadius: 6, padding: "2px 6px", fontSize: 11, cursor: "pointer" }}>
                    <input type="checkbox" checked={sel.includes(i)} onChange={() => toggle(i)} /> {i + 1}
                  </label>
                  <span style={{ position: "absolute", bottom: 6, left: 6, background: "rgba(0,0,0,.7)", borderRadius: 6, padding: "2px 6px", fontSize: 10 }}>{PLACE_LABEL[(g.place ?? "all") as Place]}</span>
                </div>
                <select value={g.place ?? "all"} onChange={(e) => setAt(i, { place: e.target.value as Place })} style={{ ...inputStyle, marginTop: 8 }}>{places.map((p) => <option key={p} value={p}>{PLACE_LABEL[p]}</option>)}</select>
                <input key={`${i}:${g.caption ?? ""}`} defaultValue={g.caption ?? ""} placeholder="Caption (optional)" onBlur={(e) => setAt(i, { caption: e.target.value })} style={{ ...inputStyle, marginTop: 6 }} />
                <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                  <button type="button" style={btn("ghost")} onClick={() => move(i, -1)} aria-label="Move earlier">←</button>
                  <button type="button" style={btn("ghost")} onClick={() => move(i, 1)} aria-label="Move later">→</button>
                  {g.src && <button type="button" style={btn("ghost")} onClick={() => setStudioIdx(i)} aria-label={`Customize photo ${i + 1}`} title="Crop, zoom, rotate, filters">🎨</button>}
                  <button type="button" style={{ ...btn("danger"), marginLeft: "auto" }} onClick={() => { patch({ ...t, gallery: gallery.filter((_, k) => k !== i) }); setSel([]); }}>Remove</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
      <button type="button" onClick={() => patch({ ...t, gallery: [...gallery, { src: "", place: "all" }] })} style={btn("ghost")}>+ Add one photo (upload or link)</button>
      {studioIdx !== null && gallery[studioIdx]?.src && (
        <ImageStudio src={gallery[studioIdx].src} maxSide={gallery[studioIdx].place === "background" ? 1600 : 900} onClose={() => setStudioIdx(null)}
          onApply={(d) => { setAt(studioIdx, { src: d }); setStudioIdx(null); }} />
      )}
      {id === "apple" && <p style={{ fontSize: 11, color: C.muted, marginTop: 8 }}>Apple: photos set to “Page background” fade in behind the spotlight (several rotate every 9 seconds). Where nothing is set, the page stays black.</p>}
    </div>
  );
}

/** One portrait plus a gallery of photos for every theme, each placed where that theme shows pictures. */
function PhotosEditor({ value, onChange }: { value: Partial<Record<CompanyId, ThemePhotos>>; onChange: (v: Partial<Record<CompanyId, ThemePhotos>>) => void }) {
  const patch = (id: CompanyId, next: ThemePhotos) => onChange({ ...value, [id]: next });
  return (
    <div>
      <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>Photos for each theme</h2>
      <p style={{ color: C.muted, fontSize: 13, marginBottom: 16, lineHeight: 1.6 }}>
        Each theme can have its own portrait. If you leave it empty, the main profile photo is used. Upload many photos at once, see each one as a thumbnail, and choose where it appears:
        Home, About, both{" "}— and on Apple also “Page background”. Gallery photos are drawn the way that site shows pictures:
        Netflix as a “Moments” row, Apple as large pictures, Google as an Images grid, Amazon as a product gallery, Meta as a Photos card, Adobe as artboards and Bash Mode as an `ls photos/` window. Photos are saved inside the JSON, so keep them small.
      </p>
      {THEME_LABELS.map(([id, label]) => <ThemePhotosCard key={id} id={id} label={label} t={value[id] ?? {}} patch={(n) => patch(id, n)} />)}
    </div>
  );
}

const CONTACT_TILES = ["Email", "Call", "GitHub", "LinkedIn", "Twitter / X", "Instagram", "LeetCode", "Kaggle", "YouTube", "Website"];

/** Optional pictures for the coloured square tiles. Leave a tile empty and it keeps its colour. */
function TileImagesEditor({ value, onChange, skills, stats, experience }: { value: Record<string, string>; onChange: (v: Record<string, string>) => void; skills: Skill[]; stats: Stat[]; experience: ExperienceItem[] }) {
  const [scope, setScope] = useState<string>("all");
  const tags = Array.from(new Set(skills.flatMap((s) => s.tags)));
  const setTile = (key: string, v: string | null) => {
    const k = tileStoreKey(scope, key);
    const next = { ...value };
    if (v) next[k] = v; else delete next[k];
    onChange(next);
  };
  const row = (key: string, label: string) => (
    <div key={`${scope}-${key}`} style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: 12, marginBottom: 8 }}>
      <span style={labelStyle}>{label}</span>
      <ImageField small v={value[tileStoreKey(scope, key)] ?? null} set={(v) => setTile(key, v)} />
    </div>
  );
  const group = (title: string, items: ReactNode[], empty: string) => (
    <div style={{ marginBottom: 18 }}>
      <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>{title}</h3>
      {items.length ? items : <p style={{ fontSize: 12, color: C.muted }}>{empty}</p>}
    </div>
  );
  const scopes: [string, string][] = [["all", "All themes"], ...THEME_LABELS];
  const totalKB = Object.values(value).reduce((n, u) => n + (u.startsWith("data:") ? dataUrlKB(u) : 0), 0);
  return (
    <div>
      <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>Tile images (optional)</h2>
      <p style={{ color: C.muted, fontSize: 13, marginBottom: 14, lineHeight: 1.6 }}>
        Wherever a theme shows a coloured square (Netflix skill tiles, number tiles, Continue Watching cards and My List squares; Apple “At a glance” tiles; Meta story circles) you can put a picture on it. It is always your choice: leave a tile empty and it keeps its colour.
        Pick <b>All themes</b> to use one picture everywhere, or a single theme to give that theme its own. A theme-specific picture wins over “All themes”. Pictures live inside the JSON, so keep them small.
      </p>
      <p style={{ fontSize: 12, color: totalKB > 2500 ? "#f87171" : C.muted, marginBottom: 10 }}>
        Uploaded tile pictures are shrunk to 360px. Total so far: {totalKB} KB{totalKB > 2500 ? " — close to the browser's storage limit, use image links for some tiles." : "."}
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
        {scopes.map(([id, label]) => <button key={id} type="button" onClick={() => setScope(id)} style={{ ...btn(scope === id ? "primary" : "ghost"), borderRadius: 999 }}>{label}</button>)}
      </div>
      {group("Skill tiles (Categories)", tags.map((t) => row(tileKey.tag(t), t)), "Add tags in the Skills tab and they appear here.")}
      {group("Number tiles (stats)", stats.map((x) => row(tileKey.stat(x.label), `${x.value} · ${x.label}`)), "Add stats in the Stats tab and they appear here.")}
      {group("Skill circles (Meta stories)", skills.map((s) => row(tileKey.skill(s.id), s.title || "Untitled group")), "Add skill groups in the Skills tab.")}
      {group("Experience cards (Netflix Continue Watching)", experience.map((e) => row(tileKey.exp(e.role, e.org), `${e.role} · ${e.org}`)), "Experience is empty, so nothing to show here yet.")}
      {group("Contact tiles (My List)", CONTACT_TILES.map((c) => row(tileKey.contact(c), c)), "")}
    </div>
  );
}

const TABS = ["Profile", "Profile photo", "Photos", "Tile images", "Projects", "Experience", "Skills", "Tech stack", "Education", "Achievements", "Testimonials", "Engineering", "Stats", "Sections", "Publish"] as const;
type Tab = (typeof TABS)[number];

export default function EditPage() {
  const [data, setData] = useState<PortfolioData | null>(null);
  const [tab, setTab] = useState<Tab>("Profile");
  const [msg, setMsg] = useState("");
  const [saveFail, setSaveFail] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    loadPublished().then((pub) => {
      const d = readDraft();
      setData(d ? mergeData(pub, d) : pub);
      loaded.current = true;
    });
  }, []);

  // autosave draft
  useEffect(() => {
    if (!data || !loaded.current) return;
    const t = setTimeout(() => setSaveFail(!writeDraft(data)), 300);
    return () => clearTimeout(t);
  }, [data]);

  // the Design Studio (open on the site in another tab) saved a design change: take it, keep what is typed here
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== "portfolio_v3_draft") return;
      const dd = readDraft()?.design;
      if (dd) setData((p) => (p ? { ...p, design: mergeDesign(defaultDesign(), dd) } : p));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  if (!data) return <p style={{ padding: 40, color: C.muted }}>Loading editor…</p>;
  const d = data;
  const up = <K extends keyof PortfolioData>(k: K) => (v: PortfolioData[K]) => setData({ ...d, [k]: v });
  const P = d.profile;
  const sp = (k: keyof typeof P) => (v: string) => setData({ ...d, profile: { ...P, [k]: v } });
  const ss = (k: string) => (v: string) => setData({ ...d, profile: { ...P, socials: { ...P.socials, [k]: v } } });
  const flash = (m: string) => { setMsg(m); setTimeout(() => setMsg(""), 2500); };
  const json = () => JSON.stringify(d, null, 2);

  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([json()], { type: "application/json" }));
    a.download = "portfolio-data.json"; a.click();
  }
  async function importFile(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return;
    try { setData(mergeData(getDefault(), JSON.parse(await f.text()))); flash("Imported ✓"); } catch { flash("That file isn't valid JSON"); }
    e.target.value = "";
  }

  const setSection = (k: keyof SectionToggles, val: boolean) =>
    setData({ ...d, settings: { sections: { ...d.settings.sections, [k]: val } } });

  const toggles: [keyof SectionToggles, string][] = [
    ["experience", "Experience (turn on once you have real experience to show)"], ["stats", "Stats bar"], ["caseStudies", "Case studies (projects marked Featured)"], ["techStack", "Tech stack bars"],
    ["education", "Education"], ["achievements", "Achievements"], ["testimonials", "Testimonials"], ["engineering", "Engineering notes"], ["contact", "Contact form + résumé button"],
  ];

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: "24px 20px 80px" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 18 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800 }}>Portfolio editor</h1>
          <p style={{ fontSize: 12, color: C.muted }}>
            Autosaved as a draft in this browser {saveFail && <b style={{ color: "#f87171" }}>· ⚠ storage full — use smaller photos or image links</b>}
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <a href="/?studio=1" target="_blank" rel="noreferrer" style={{ ...btn(), textDecoration: "none", padding: "10px 18px", fontSize: 13, background: "linear-gradient(135deg,#7c83ff,#c06bff)" }}>🎨 Open Design Studio ↗</a>
          <a href="/" target="_blank" rel="noreferrer" style={{ ...btn("ghost"), textDecoration: "none", padding: "10px 14px" }}>Preview site ↗</a>
          <button style={{ ...btn(), padding: "10px 14px" }} onClick={() => setTab("Publish")}>Publish →</button>
        </div>
      </header>

      <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap", padding: "14px 16px", marginBottom: 16, borderRadius: 14, border: "1px solid rgba(124,131,255,.35)", background: "linear-gradient(135deg,rgba(124,131,255,.12),rgba(192,107,255,.08))" }}>
        <div style={{ flex: 1, minWidth: 220 }}>
          <b style={{ fontSize: 14 }}>Design your site your own way</b>
          <p style={{ fontSize: 12, color: C.muted, marginTop: 3, lineHeight: 1.5 }}>This page edits your <b>content</b>. The Design Studio edits how it <b>looks</b>: colours, fonts, backdrops, any element you click, and pictures, text, buttons or videos you add anywhere. Changes show on the live page as you make them.</p>
        </div>
        <a href="/?studio=1" target="_blank" rel="noreferrer" style={{ ...btn(), textDecoration: "none", padding: "10px 16px", fontSize: 13, background: "linear-gradient(135deg,#7c83ff,#c06bff)" }}>Open Design Studio ↗</a>
      </div>

      <nav style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 20 }}>
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} style={{ ...btn(t === tab ? "primary" : "ghost"), borderRadius: 999 }}>{t}</button>
        ))}
      </nav>

      <main style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: 22 }}>
        {tab === "Profile" && (
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Profile</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 14px" }}>
              <Field label="Full name"><Text v={P.fullName} set={sp("fullName")} /></Field>
              <Field label="First name"><Text v={P.firstName} set={sp("firstName")} /></Field>
            </div>
            <Field label="Role line"><Text v={P.role} set={sp("role")} ph="Full-Stack Developer · Data Scientist" /></Field>
            <Field label="Tagline" hint="One punchy sentence shown near contact."><Text v={P.tagline} set={sp("tagline")} /></Field>
            <Field label="Amazon theme — price label" hint={`The big “FREE” label on the Amazon theme. Leave empty for FREE.`}><Text v={P.priceLabel ?? ""} set={sp("priceLabel")} ph="FREE" /></Field>
            <Field label="Amazon theme — price note" hint="Small line beside it."><Text v={P.priceNote ?? ""} set={sp("priceNote")} ph="Available now, ships immediately" /></Field>
            <Field label="Short bio"><Area v={P.bio} set={sp("bio")} /></Field>
            <Field label="Second paragraph"><Area v={P.bioSecondary} set={sp("bioSecondary")} /></Field>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 14px" }}>
              <Field label="Location"><Text v={P.location} set={sp("location")} /></Field>
              <Field label="Current status"><Text v={P.status} set={sp("status")} ph="B.Tech · 3rd year" /></Field>
              <Field label="Focus"><Text v={P.focus} set={sp("focus")} /></Field>
              <Field label="Open to"><Text v={P.openTo} set={sp("openTo")} /></Field>
              <Field label="Availability badge"><Text v={P.availability} set={sp("availability")} ph="Open to opportunities" /></Field>
              <Field label="Languages"><Text v={P.languages} set={sp("languages")} /></Field>
            </div>
            <Field label="Interests" hint="Comma separated."><Tags v={P.interests} set={(a) => setData({ ...d, profile: { ...P, interests: a } })} /></Field>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 14px" }}>
              <Field label="Email"><Text v={P.email} set={sp("email")} type="email" /></Field>
              <Field label="Phone (optional)"><Text v={P.phone} set={sp("phone")} /></Field>
            </div>
            <Field label="Résumé link" hint="A PDF in /public (e.g. /resume.pdf) or a Drive/Dropbox link. Empty hides the button.">
              <Text v={P.resumeUrl ?? ""} set={(v) => setData({ ...d, profile: { ...P, resumeUrl: v || null } })} ph="/resume.pdf" />
            </Field>
            <h3 style={{ fontSize: 12, fontWeight: 700, color: C.muted, margin: "18px 0 10px" }}>LINKS</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 14px" }}>
              {(["github", "linkedin", "twitter", "website", "leetcode", "kaggle", "instagram", "youtube"] as const).map((k) => (
                <Field key={k} label={k}><Text v={P.socials[k] ?? ""} set={ss(k)} ph="https://…" /></Field>
              ))}
            </div>
            <h3 style={{ fontSize: 12, fontWeight: 700, color: C.muted, margin: "18px 0 10px" }}>PHOTOS</h3>
            <p style={{ fontSize: 12, color: C.muted, marginBottom: 8 }}>To save your profile photo straight into GitHub for everyone, use the <b>Profile photo</b> tab.</p>
            <Field label="Profile photo"><ImageField v={P.avatarSrc} set={(v) => setData(withNewAvatar(d, v))} /></Field>
            <Field label="Cover photo (Meta theme)"><ImageField v={P.coverSrc} set={(v) => setData({ ...d, profile: { ...P, coverSrc: v } })} /></Field>
          </div>
        )}

        {tab === "Profile photo" && (
          <GithubPhoto avatar={P.avatarSrc} themePhotos={P.themePhotos ?? {}}
            onCommitted={(scope, path) => setData((p) => {
              if (!p) return p;
              if (scope === "all") return withNewAvatar(p, path);
              const tp = p.profile.themePhotos ?? {};
              return { ...p, profile: { ...p.profile, themePhotos: { ...tp, [scope]: { ...(tp[scope] ?? {}), main: path } } } };
            })} />
        )}

        {tab === "Photos" && (
          <PhotosEditor value={P.themePhotos ?? {}} onChange={(v) => setData({ ...d, profile: { ...P, themePhotos: v } })} />
        )}

        {tab === "Tile images" && (
          <TileImagesEditor value={P.tileImages ?? {}} skills={d.skills} stats={d.stats} experience={d.experience} onChange={(v) => setData({ ...d, profile: { ...P, tileImages: v } })} />
        )}

        {tab === "Projects" && (
          <ListEditor title="Projects" add="Add project" items={d.projects} onChange={up("projects")}
            intro="Tick “Featured” to also show a project as a detailed case study."
            blank={() => ({ id: Date.now(), title: "", description: "", tags: [], link: "", image: null, featured: false, highlights: [] })}
            titleOf={(p) => p.title}
            fields={[
              { k: "title", label: "Title", half: true }, { k: "role", label: "Your role", half: true, ph: "Solo developer" },
              { k: "description", label: "One-line summary", kind: "area" },
              { k: "tags", label: "Tags", kind: "tags", ph: "Next.js, Supabase" },
              { k: "year", label: "Year", half: true }, { k: "status", label: "Status", half: true, ph: "Live / In progress" },
              { k: "demo", label: "Live demo URL", half: true }, { k: "github", label: "GitHub URL", half: true },
              { k: "link", label: "Main link (used on cards)", ph: "https://…" },
              { k: "highlights", label: "Highlights (one per line)", kind: "lines", ph: "Problem → approach → result" },
              { k: "image", label: "Screenshot / cover", kind: "image" },
              { k: "featured", label: "Featured", kind: "bool" },
            ]} />
        )}

        {tab === "Experience" && (
          <>
          <label style={{ display: "flex", gap: 10, alignItems: "center", padding: "12px 14px", marginBottom: 16, borderRadius: 12, cursor: "pointer", fontSize: 14, fontWeight: 700,
            background: d.settings.sections.experience ? "rgba(34,197,94,0.1)" : "rgba(255,255,255,0.04)", border: `1px solid ${d.settings.sections.experience ? "rgba(34,197,94,0.4)" : C.border}` }}>
            <input type="checkbox" checked={d.settings.sections.experience} onChange={(e) => setSection("experience", e.target.checked)} />
            {d.settings.sections.experience ? "Experience is VISIBLE on your site" : "Experience is HIDDEN on your site"}
            <span style={{ fontWeight: 400, fontSize: 12, color: C.muted }}>— your entries below are kept either way</span>
          </label>
          <ListEditor title="Experience" add="Add role" items={d.experience} onChange={up("experience")}
            blank={() => ({ role: "", org: "", dates: "", description: "", type: "", location: "", bullets: [], tech: [] })}
            titleOf={(e) => [e.role, e.org].filter(Boolean).join(" · ")}
            fields={[
              { k: "role", label: "Role", half: true }, { k: "org", label: "Company / org", half: true },
              { k: "dates", label: "Dates", half: true, ph: "Jan 2026 – Present" }, { k: "type", label: "Type", half: true, ph: "Internship / Freelance" },
              { k: "location", label: "Location", half: true },
              { k: "description", label: "Summary", kind: "area" },
              { k: "bullets", label: "Achievements (one per line)", kind: "lines" },
              { k: "tech", label: "Tech used", kind: "tags" },
            ]} />
          </>
        )}

        {tab === "Skills" && (
          <ListEditor title="Skill groups" add="Add group" items={d.skills} onChange={up("skills")}
            blank={() => ({ id: `skill-${Date.now()}`, title: "", description: "", tags: [] })}
            titleOf={(s) => s.title}
            fields={[{ k: "title", label: "Title" }, { k: "description", label: "Description", kind: "area" }, { k: "tags", label: "Tags", kind: "tags" }, { k: "image", label: "Picture (Netflix shows it behind the tool tiles)", kind: "image" }]} />
        )}

        {tab === "Tech stack" && (
          <ListEditor title="Tech stack" add="Add tool" items={d.techStack} onChange={up("techStack")}
            intro="Level 0–100 draws a bar. Leave it empty to show a plain chip. Be honest — interviewers ask."
            blank={(): TechItem => ({ name: "", category: "Tools" })}
            titleOf={(t) => `${t.name}${typeof t.level === "number" ? ` — ${t.level}%` : ""}`}
            fields={[{ k: "name", label: "Name", half: true }, { k: "category", label: "Category", half: true, ph: "Frontend" }, { k: "level", label: "Level (0–100)", kind: "num", half: true }]} />
        )}

        {tab === "Education" && (
          <ListEditor title="Education" add="Add school" items={d.education} onChange={up("education")}
            blank={() => ({ school: "", degree: "", dates: "" })} titleOf={(e) => e.school}
            fields={[{ k: "school", label: "School" }, { k: "degree", label: "Degree", half: true }, { k: "dates", label: "Dates", half: true }, { k: "grade", label: "Grade / CGPA", half: true }, { k: "location", label: "Location", half: true }, { k: "details", label: "About this school", kind: "area" }, { k: "highlights", label: "Highlights (one per line)", kind: "lines", ph: "Clubs, thesis, results" }, { k: "subjects", label: "Subjects / coursework", kind: "tags" }, { k: "image", label: "Photo (optional)", kind: "image" }]} />
        )}

        {tab === "Achievements" && (
          <ListEditor title="Achievements" add="Add achievement" items={d.achievements} onChange={up("achievements")}
            blank={() => ({ title: "" })} titleOf={(a) => a.title}
            fields={[{ k: "title", label: "Title" }, { k: "issuer", label: "Issuer", half: true }, { k: "date", label: "Date", half: true }, { k: "description", label: "Description", kind: "area" }, { k: "link", label: "Certificate / proof URL" }]} />
        )}

        {tab === "Testimonials" && (
          <ListEditor title="Testimonials" add="Add testimonial" items={d.testimonials} onChange={up("testimonials")}
            intro="Only add real quotes from real people. Enable this section in the Sections tab."
            blank={() => ({ name: "", role: "", quote: "" })} titleOf={(t) => t.name}
            fields={[{ k: "name", label: "Name", half: true }, { k: "role", label: "Role / company", half: true }, { k: "quote", label: "Quote", kind: "area" }]} />
        )}

        {tab === "Engineering" && (
          <ListEditor title="Engineering notes" add="Add engineering note" items={d.engineering} onChange={up("engineering")}
            intro="One card per problem you solved: what was wrong, what you built, what changed. Real work and real numbers only. Enable this section in the Sections tab."
            blank={() => ({ title: "" })} titleOf={(r) => r.title}
            fields={[{ k: "title", label: "Title" }, { k: "area", label: "Area", half: true, ph: "Backend, Frontend, DevOps, ML" }, { k: "link", label: "Repo / write-up URL", half: true }, { k: "problem", label: "Problem", kind: "area" }, { k: "approach", label: "Approach", kind: "area" }, { k: "result", label: "Result", kind: "area" }, { k: "metrics", label: "Metrics (one per line)", kind: "lines", ph: "p95 latency -40%" }, { k: "stack", label: "Stack", kind: "tags", ph: "Next.js, Redis" }]} />
        )}

        {tab === "Stats" && (
          <ListEditor title="Stats bar" add="Add stat" items={d.stats} onChange={up("stats")}
            intro="Use real numbers only. Delete all to hide the bar."
            blank={() => ({ value: "", label: "" })} titleOf={(s) => `${s.value} ${s.label}`}
            fields={[{ k: "value", label: "Value", half: true, ph: "12+" }, { k: "label", label: "Label", half: true, ph: "Projects built" }]} />
        )}

        {tab === "Sections" && (
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 14 }}>Show / hide sections</h2>
            {toggles.map(([k, label]) => (
              <label key={k} style={{ display: "flex", gap: 10, alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${C.border}`, fontSize: 14 }}>
                <input type="checkbox" checked={d.settings.sections[k]} onChange={(e) => setSection(k, e.target.checked)} />
                {label}
              </label>
            ))}
          </div>
        )}

        {tab === "Publish" && (
          <div style={{ fontSize: 14, lineHeight: 1.7 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 10 }}>Publish your changes</h2>
            <GithubPublish data={d} onCommitted={(parts) => setData((p) => (p ? applyParts(p, parts) : p))} />
            <h3 style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 8 }}>OR DO IT BY HAND (DOWNLOAD)</h3>
            <p style={{ color: C.muted, marginBottom: 14 }}>
              Edits above live only in <b>this browser</b>. Without GitHub publishing, visitors see them after you do these 3 steps:
            </p>
            <ol style={{ paddingLeft: 20, marginBottom: 18 }}>
              <li>Click <b>Download portfolio-data.json</b>.</li>
              <li>Replace <code>public/portfolio-data.json</code> in your project with that file.</li>
              <li>Deploy (<code>git push</code> or <code>npx vercel --prod</code>).</li>
            </ol>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 22 }}>
              <button style={btn()} onClick={download}>⬇ Download portfolio-data.json</button>
              <button style={btn("ghost")} onClick={() => { navigator.clipboard.writeText(json()); flash("Copied ✓"); }}>Copy JSON</button>
              <label style={{ ...btn("ghost"), display: "inline-block" }}>Import JSON<input type="file" accept="application/json" hidden onChange={importFile} /></label>
            </div>
            <h3 style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 8 }}>START OVER</h3>
            <button style={btn("danger")} onClick={async () => {
              if (!confirm("Discard this draft and go back to the published version?")) return;
              clearDraft(); setData(await loadPublished()); flash("Draft discarded");
            }}>Discard draft</button>
          </div>
        )}
      </main>

      {msg && <div style={{ position: "fixed", bottom: 24, right: 24, background: "#22c55e", color: "#fff", padding: "10px 18px", borderRadius: 12, fontWeight: 700, fontSize: 13 }}>{msg}</div>}
    </div>
  );
}
