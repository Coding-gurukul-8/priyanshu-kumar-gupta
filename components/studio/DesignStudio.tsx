"use client";

/* The Design Studio panel: restyle the live site yourself. Five tabs:
   Style (colours, fonts, size, corners) · Backdrop (colour / gradient / picture behind the page)
   Elements (click anything on the page and restyle or hide it) · Add (text, pictures, buttons, video …)
   More (custom CSS, export / import, reset). Every change is on screen at once, saved as a draft, undoable. */

import { ChangeEvent, useEffect, useRef, useState } from "react";
import { useApp } from "@/lib/AppContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import {
  BlockKind, DesignBlock, ElementStyle, Fill, backdropKey, clearFill, defaultDesign, mergeDesign, newId,
  patchFill, patchRule, patchTweaks, ruleFor,
} from "@/lib/design";
import { StudioTab, useStudio } from "./StudioContext";
import { Picker, toPicked } from "./Picker";
import { GRADIENTS, COLOR_HINT, PAGES, designKB, pageName, themeName } from "./meta";
import { C, ColorField, FontSelect, Group, ImageInput, Range, Row, Seg, Switch, btn, fileToDataUrl, input } from "./studioUI";

const TABS: [StudioTab, string, string][] = [
  ["style", "Style", "🎨"], ["backdrop", "Backdrop", "🖼"], ["elements", "Elements", "🎯"], ["add", "Add", "➕"], ["more", "More", "⚙"],
];

/* ── Style ─────────────────────────────────────────────────────────── */
function StyleTab({ allThemes }: { allThemes: boolean }) {
  const { design, theme, commit } = useStudio();
  if (!theme) return null;
  const scope = allThemes ? "all" : theme;
  const t = design.tweaks[scope] ?? {};
  const set = (patch: Parameters<typeof patchTweaks>[2], g: string) => commit(patchTweaks(design, scope, patch), `tw:${scope}:${g}`);
  return (
    <>
      <Group title="Colours">
        <p style={{ fontSize: 11.5, color: C.muted, lineHeight: 1.5 }}>{allThemes ? "These apply to every theme that reads them. " : ""}{COLOR_HINT[theme]}</p>
        <Row label="Accent"><ColorField v={t.accent} set={(v) => set({ accent: v }, "accent")} /></Row>
        <Row label="Page background"><ColorField v={t.bg} set={(v) => set({ bg: v }, "bg")} /></Row>
        <Row label="Cards / surfaces"><ColorField v={t.surface} set={(v) => set({ surface: v }, "surface")} /></Row>
        <Row label="Text"><ColorField v={t.text} set={(v) => set({ text: v }, "text")} /></Row>
        <Row label="Muted text"><ColorField v={t.muted} set={(v) => set({ muted: v }, "muted")} /></Row>
      </Group>
      <Group title="Fonts">
        <Row label="Headings"><FontSelect label="Heading font" v={t.fontHead} set={(v) => set({ fontHead: v }, "fh")} /></Row>
        <Row label="Body text"><FontSelect label="Body font" v={t.fontBody} set={(v) => set({ fontBody: v }, "fb")} /></Row>
      </Group>
      <Group title="Size and shape">
        <Row label="Text and content size"><Range v={t.scale} def={100} min={80} max={130} unit="%" set={(v) => set({ scale: v }, "scale")} /></Row>
        <Row label="Corner roundness" hint="Rounded boxes only; round buttons and avatars stay round."><Range v={t.radius} def={16} min={0} max={40} unit="px" set={(v) => set({ radius: v }, "radius")} /></Row>
        <Row><Switch on={!!t.calm} set={(b) => set({ calm: b }, "calm")} label="Calm mode: stop animations" /></Row>
      </Group>
      <button type="button" style={btn("danger", { width: "100%", marginTop: 4 })} onClick={() => {
        if (!confirm(`Reset the style settings for ${allThemes ? "all themes" : themeName(theme)}?`)) return;
        const tweaks = { ...design.tweaks }; delete tweaks[scope]; commit({ ...design, tweaks });
      }}>Reset these style settings</button>
    </>
  );
}

/* ── Backdrop ──────────────────────────────────────────────────────── */
function BackdropTab({ allThemes }: { allThemes: boolean }) {
  const { design, theme, page, commit } = useStudio();
  const [whole, setWhole] = useState(true);
  if (!theme) return null;
  const key = backdropKey(allThemes ? "all" : theme, whole ? "*" : page);
  const f: Fill = design.backdrops[key] ?? { kind: "none" };
  const set = (patch: Partial<Fill>, g: string) => commit(patchFill(design, key, patch), `bd:${key}:${g}`);
  return (
    <>
      <Row label="Applies to"><Seg v={whole ? "w" : "p"} set={(v) => setWhole(v === "w")} options={[["w", "Every page"], ["p", `${pageName(page)} page only`]]} /></Row>
      <Row label="Backdrop type">
        <Seg v={f.kind} set={(k) => set(k === "gradient" ? { kind: k, color: f.color || GRADIENTS[0].c1, color2: f.color2 || GRADIENTS[0].c2, angle: f.angle ?? GRADIENTS[0].angle } : { kind: k }, "kind")}
          options={[["none", "None"], ["color", "Colour"], ["gradient", "Gradient"], ["image", "Picture"]]} />
      </Row>
      {f.kind === "color" && <Row label="Colour"><ColorField v={f.color} set={(v) => set({ color: v }, "c")} /></Row>}
      {f.kind === "gradient" && (
        <>
          <Row label="Presets">
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {GRADIENTS.map((g) => (
                <button key={g.name} type="button" title={g.name} aria-label={`${g.name} gradient`} onClick={() => set({ color: g.c1, color2: g.c2, angle: g.angle }, "gp")}
                  style={{ width: 38, height: 38, borderRadius: 10, border: `1px solid ${C.border}`, cursor: "pointer", background: `linear-gradient(${g.angle}deg,${g.c1},${g.c2})` }} />
              ))}
            </div>
          </Row>
          <Row label="From"><ColorField v={f.color} set={(v) => set({ color: v }, "g1")} /></Row>
          <Row label="To"><ColorField v={f.color2} set={(v) => set({ color2: v }, "g2")} /></Row>
          <Row label="Angle"><Range v={f.angle} def={135} min={0} max={360} unit="°" set={(v) => set({ angle: v }, "ang")} /></Row>
        </>
      )}
      {f.kind === "image" && (
        <>
          <Row label="Picture"><ImageInput v={f.image} set={(v) => set({ image: v }, "img")} maxSide={1800} quality={0.74} /></Row>
          <Row label="Fit"><Seg v={f.fit ?? "cover"} set={(v) => set({ fit: v }, "fit")} options={[["cover", "Fill"], ["contain", "Fit inside"], ["tile", "Tile"]]} /></Row>
          <Row label="Focus"><Seg v={f.pos ?? "center"} set={(v) => set({ pos: v }, "pos")} options={[["top", "Top"], ["center", "Middle"], ["bottom", "Bottom"], ["left", "Left"], ["right", "Right"]]} /></Row>
        </>
      )}
      {f.kind !== "none" && (
        <>
          <Row label="Darken (keeps text readable)"><Range v={f.overlay} def={0} min={0} max={90} unit="%" set={(v) => set({ overlay: v }, "ov")} /></Row>
          <Row label="Blur"><Range v={f.blur} def={0} min={0} max={24} unit="px" set={(v) => set({ blur: v }, "bl")} /></Row>
          <Row label="Movement"><Seg v={f.motion ?? "none"} set={(v) => set({ motion: v }, "mo")} options={[["none", "Still"], ["zoom", "Slow zoom"], ["drift", "Drift"]]} /></Row>
          <button type="button" style={btn("danger", { width: "100%", marginTop: 14 })} onClick={() => commit(clearFill(design, key))}>Remove this backdrop</button>
        </>
      )}
      <p style={{ fontSize: 11, color: C.muted, marginTop: 12, lineHeight: 1.5 }}>The backdrop sits behind the page; the theme&apos;s own full-page colour steps aside. A page-only backdrop wins over an every-page one, and a theme&apos;s own over All themes.</p>
    </>
  );
}

/* ── Elements ──────────────────────────────────────────────────────── */
function ElementsTab() {
  const { design, theme, page, picking, setPicking, picked, setPicked, commit } = useStudio();
  if (!theme) return null;
  const mine = design.rules.filter((r) => r.theme === theme && r.page === page);
  const s: ElementStyle = picked ? ruleFor(design, theme, page, picked.selector) : {};
  const set = (patch: Partial<ElementStyle>, g: string) => picked && commit(patchRule(design, theme, page, picked.selector, picked.label, patch), `el:${picked.selector}:${g}`);
  return (
    <>
      <button type="button" onClick={() => setPicking(!picking)} style={btn("primary", { width: "100%", padding: "11px 12px", fontSize: 13 })}>
        {picking ? "Click an element on the page… (Esc to cancel)" : "🎯 Pick an element on the page"}
      </button>
      <p style={{ fontSize: 11.5, color: C.muted, margin: "8px 0 12px", lineHeight: 1.5 }}>Click any card, heading, button or picture on the page, then restyle it or hide it. Changes only apply to {themeName(theme)} · {pageName(page)}.</p>

      {picked && (
        <section style={{ border: `1px solid ${C.accent}`, borderRadius: 12, padding: 12, marginBottom: 12, background: "rgba(124,131,255,.06)" }}>
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <b style={{ fontSize: 12.5, flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{picked.label}</b>
            <button type="button" style={btn("ghost", { padding: "5px 8px" })} title="Select the element around this one" onClick={() => { const p = picked.el.parentElement && toPicked(picked.el.parentElement); if (p) setPicked(p); }}>↑ Parent</button>
            <button type="button" style={btn("ghost", { padding: "5px 8px" })} aria-label="Done" onClick={() => setPicked(null)}>✕</button>
          </div>
          <Row><Switch on={!!s.hidden} set={(b) => set({ hidden: b }, "hide")} label="Hide this element" /></Row>
          {!s.hidden && (
            <>
              <Group title="Colours and picture" open>
                <Row label="Text colour"><ColorField v={s.color} set={(v) => set({ color: v }, "color")} /></Row>
                <Row label="Background" hint="A colour, or a gradient like linear-gradient(135deg,#f06,#48f)."><ColorField v={s.bg} set={(v) => set({ bg: v }, "bg")} /></Row>
                <Row label="Background picture"><ImageInput v={s.bgImage} set={(v) => set({ bgImage: v || undefined }, "bgi")} maxSide={1400} quality={0.74} /></Row>
                {s.bgImage && <Row label="Darken picture"><Range v={s.overlay} def={0} min={0} max={90} unit="%" set={(v) => set({ overlay: v }, "ov")} /></Row>}
              </Group>
              <Group title="Size and spacing" open={false}>
                <Row label="Size"><Range v={s.scale} def={100} min={50} max={200} unit="%" set={(v) => set({ scale: v }, "sc")} /></Row>
                <Row label="Side padding"><Range v={s.padX} def={16} min={0} max={100} unit="px" set={(v) => set({ padX: v }, "px")} /></Row>
                <Row label="Top and bottom padding"><Range v={s.padY} def={16} min={0} max={100} unit="px" set={(v) => set({ padY: v }, "py")} /></Row>
                <Row label="Text weight"><Seg v={String(s.weight ?? "") as string} set={(v) => set({ weight: Number(v) }, "w")} options={[["400", "Light"], ["600", "Medium"], ["800", "Bold"]]} /></Row>
                <Row label="Text alignment"><Seg v={s.align} set={(v) => set({ align: v }, "al")} options={[["left", "Left"], ["center", "Centre"], ["right", "Right"]]} /></Row>
              </Group>
              <Group title="Look" open={false}>
                <Row label="Corners"><Range v={s.radius} def={12} min={0} max={60} unit="px" set={(v) => set({ radius: v }, "r")} /></Row>
                <Row label="Opacity"><Range v={s.opacity} def={100} min={10} max={100} unit="%" set={(v) => set({ opacity: v }, "o")} /></Row>
                <Row label="Shadow"><Seg v={s.shadow} set={(v) => set({ shadow: v }, "sh")} options={[["none", "None"], ["soft", "Soft"], ["strong", "Strong"], ["glow", "Glow"]]} /></Row>
                <Row label="Border colour"><ColorField v={s.borderColor} set={(v) => set({ borderColor: v }, "bc")} /></Row>
                <Row label="Border width"><Range v={s.borderWidth} def={0} min={0} max={10} unit="px" set={(v) => set({ borderWidth: v }, "bw")} /></Row>
                <Row label="Frosted glass blur"><Range v={s.blur} def={0} min={0} max={24} unit="px" set={(v) => set({ blur: v }, "bl")} /></Row>
                <Row label="Entrance animation"><Seg v={s.anim} set={(v) => set({ anim: v }, "an")} options={[["none", "None"], ["fade", "Fade"], ["rise", "Rise"], ["zoom", "Zoom"], ["slide", "Slide"]]} /></Row>
              </Group>
            </>
          )}
        </section>
      )}

      <Group title={`Changed on this page (${mine.length})`} open>
        {mine.length === 0 && <p style={{ fontSize: 12, color: C.muted }}>Nothing yet. Pick an element above.</p>}
        {mine.map((r) => (
          <div key={r.id} style={{ display: "flex", gap: 6, alignItems: "center", padding: "6px 0", borderBottom: `1px solid ${C.border}` }}>
            <span style={{ flex: 1, minWidth: 0, fontSize: 12, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.style.hidden ? "🚫 " : ""}{r.label}</span>
            <button type="button" style={btn("ghost", { padding: "4px 8px" })} onClick={() => {
              let el: Element | null = null;
              try { el = document.querySelector(r.selector); } catch { /* bad selector */ }
              if (el instanceof HTMLElement) { setPicked({ el, selector: r.selector, label: r.label }); el.scrollIntoView({ block: "center", behavior: "smooth" }); }
              else alert("That element isn't on screen right now.");
            }}>Edit</button>
            <button type="button" style={btn("danger", { padding: "4px 8px" })} aria-label={`Undo changes to ${r.label}`} onClick={() => { commit({ ...design, rules: design.rules.filter((x) => x.id !== r.id) }); if (picked?.selector === r.selector) setPicked(null); }}>Reset</button>
          </div>
        ))}
      </Group>
    </>
  );
}

/* ── Add ───────────────────────────────────────────────────────────── */
const KINDS: [BlockKind, string, string][] = [
  ["text", "Text", "✍"], ["image", "Picture", "🖼"], ["gallery", "Gallery", "▦"], ["button", "Button", "🔘"], ["video", "Video", "▶"], ["quote", "Quote", "❝"], ["spacer", "Space", "↕"],
];

function BlockEditor({ b }: { b: DesignBlock }) {
  const { design, theme, commit } = useStudio();
  const galRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const upd = (patch: Partial<DesignBlock>, g = "") => commit({ ...design, blocks: design.blocks.map((x) => (x.id === b.id ? { ...x, ...patch } : x)) }, g ? `bl:${b.id}:${g}` : "");
  const move = (d: number) => {
    const i = design.blocks.findIndex((x) => x.id === b.id), j = i + d;
    if (j < 0 || j >= design.blocks.length) return;
    const n = [...design.blocks]; [n[i], n[j]] = [n[j], n[i]]; commit({ ...design, blocks: n });
  };
  async function addPics(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).filter((f) => f.type.startsWith("image/"));
    e.target.value = "";
    if (!files.length) return;
    setBusy(true);
    const got: string[] = [];
    for (const f of files) { try { got.push(await fileToDataUrl(f, 1200, 0.74)); } catch { /* skip */ } }
    setBusy(false);
    upd({ images: [...(b.images ?? []), ...got] });
  }
  const k = b.kind;
  const area = (label: string, v: string | undefined, key: "text" | "heading", ph: string) => (
    <Row label={label}><textarea value={v ?? ""} placeholder={ph} rows={key === "text" ? 3 : 1} onChange={(e) => upd({ [key]: e.target.value } as Partial<DesignBlock>, key)} style={{ ...input, resize: "vertical" }} /></Row>
  );
  return (
    <>
      {(k === "text" || k === "image" || k === "gallery" || k === "button" || k === "video") && area("Heading", b.heading, "heading", "Optional heading")}
      {k === "quote" && area("Who said it", b.heading, "heading", "Name, role")}
      {(k === "text" || k === "quote" || k === "button" || k === "image") && area(k === "quote" ? "Quote" : k === "image" ? "Caption" : "Text", b.text, "text", "")}
      {k === "image" && <Row label="Picture"><ImageInput v={b.image} set={(v) => upd({ image: v })} maxSide={1400} quality={0.76} /></Row>}
      {k === "gallery" && (
        <Row label={`Pictures (${(b.images ?? []).length})`}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 6, marginBottom: 8 }}>
            {(b.images ?? []).map((src, i) => (
              <div key={i} style={{ position: "relative" }}>{/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" style={{ width: "100%", aspectRatio: "1", objectFit: "cover", borderRadius: 6, display: "block" }} />
                <button type="button" aria-label={`Remove picture ${i + 1}`} onClick={() => upd({ images: (b.images ?? []).filter((_, n) => n !== i) })}
                  style={{ position: "absolute", top: 2, right: 2, width: 18, height: 18, borderRadius: 9, border: "none", background: "rgba(0,0,0,.75)", color: "#fff", cursor: "pointer", fontSize: 10, lineHeight: 1 }}>✕</button>
              </div>
            ))}
          </div>
          <button type="button" style={btn("soft")} onClick={() => galRef.current?.click()}>{busy ? "Processing…" : "⬆ Add pictures"}</button>
          <input ref={galRef} type="file" accept="image/*" multiple hidden onChange={addPics} />
        </Row>
      )}
      {(k === "button" || k === "image" || k === "video") && (
        <Row label={k === "video" ? "Video link" : "Link"} hint={k === "video" ? "YouTube, Vimeo or a direct .mp4 link." : undefined}>
          <input value={b.link ?? ""} placeholder="https://…" onChange={(e) => upd({ link: e.target.value.trim() }, "link")} style={input} />
        </Row>
      )}
      {k === "button" && <Row label="Button label"><input value={b.label ?? ""} onChange={(e) => upd({ label: e.target.value }, "label")} style={input} /></Row>}
      {k !== "spacer" && (
        <>
          <Row label="Alignment"><Seg v={b.align ?? "center"} set={(v) => upd({ align: v })} options={[["left", "Left"], ["center", "Centre"], ["right", "Right"]]} /></Row>
          <Row label="Width"><Seg v={b.width ?? "normal"} set={(v) => upd({ width: v })} options={[["narrow", "Narrow"], ["normal", "Normal"], ["wide", "Wide"], ["full", "Full"]]} /></Row>
          <Row label="Corners"><Range v={b.radius} def={16} min={0} max={60} unit="px" set={(v) => upd({ radius: v }, "r")} /></Row>
          <Row label="Background"><ColorField v={b.bg} set={(v) => upd({ bg: v }, "bg")} /></Row>
          <Row label="Text colour"><ColorField v={b.color} set={(v) => upd({ color: v }, "col")} /></Row>
          <Row label="Entrance"><Seg v={b.anim ?? "none"} set={(v) => upd({ anim: v })} options={[["none", "None"], ["fade", "Fade"], ["rise", "Rise"]]} /></Row>
        </>
      )}
      <Row label={k === "spacer" ? "Height" : "Space above and below"}><Range v={b.padY} def={k === "spacer" ? 48 : 28} min={0} max={200} unit="px" set={(v) => upd({ padY: v }, "py")} /></Row>
      <Row label="Where">
        <div style={{ display: "grid", gap: 6, gridTemplateColumns: "1fr 1fr" }}>
          <select aria-label="Page" value={b.page} onChange={(e) => upd({ page: e.target.value as DesignBlock["page"] })} style={input}>{PAGES.map(([p, n]) => <option key={p} value={p}>{n} page</option>)}</select>
          <select aria-label="Position" value={b.place} onChange={(e) => upd({ place: e.target.value as DesignBlock["place"] })} style={input}><option value="top">At the top</option><option value="bottom">At the bottom</option></select>
        </div>
        <div style={{ marginTop: 6 }}><Seg v={b.theme === "all" ? "all" : "one"} set={(v) => upd({ theme: v === "all" ? "all" : theme ?? "all" })} options={[["one", `Only ${theme ? themeName(theme) : "this theme"}`], ["all", "Every theme"]]} /></div>
      </Row>
      <div style={{ display: "flex", gap: 6, marginTop: 12 }}>
        <button type="button" style={btn("ghost")} onClick={() => move(-1)} aria-label="Move earlier">↑</button>
        <button type="button" style={btn("ghost")} onClick={() => move(1)} aria-label="Move later">↓</button>
        <button type="button" style={btn("ghost")} onClick={() => { const i = design.blocks.findIndex((x) => x.id === b.id); const n = [...design.blocks]; n.splice(i + 1, 0, { ...b, id: newId() }); commit({ ...design, blocks: n }); }}>Duplicate</button>
        <button type="button" style={btn("danger", { marginLeft: "auto" })} onClick={() => { if (confirm("Delete this block?")) commit({ ...design, blocks: design.blocks.filter((x) => x.id !== b.id) }); }}>Delete</button>
      </div>
    </>
  );
}

function AddTab() {
  const { design, theme, page, commit } = useStudio();
  const [openId, setOpenId] = useState<string | null>(null);
  if (!theme) return null;
  const add = (kind: BlockKind) => {
    const b: DesignBlock = { id: newId(), theme, page, place: "bottom", kind, align: "center", width: "normal", anim: "rise" };
    if (kind === "text") { b.heading = "A new section"; b.text = "Write something here."; }
    if (kind === "button") { b.heading = "Let's work together"; b.label = "Get in touch"; b.link = "mailto:"; }
    if (kind === "quote") { b.text = "A line worth remembering."; b.heading = "Someone great"; }
    commit({ ...design, blocks: [...design.blocks, b] });
    setOpenId(b.id);
  };
  const mine = design.blocks.filter((b) => b.theme === "all" || b.theme === theme);
  const nameOf = (b: DesignBlock) => `${KINDS.find(([k]) => k === b.kind)?.[2] ?? ""} ${b.heading || b.text?.slice(0, 24) || KINDS.find(([k]) => k === b.kind)?.[1]}`;
  return (
    <>
      <p style={{ fontSize: 11.5, color: C.muted, lineHeight: 1.5, marginBottom: 10 }}>Add something the theme doesn&apos;t have. New blocks go to the bottom of the {pageName(page)} page of {themeName(theme)}; change where in the block&apos;s settings.</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 6, marginBottom: 14 }}>
        {KINDS.map(([k, n, ic]) => (
          <button key={k} type="button" onClick={() => add(k)} style={btn("ghost", { display: "grid", gap: 3, placeItems: "center", padding: "10px 4px" })}><span style={{ fontSize: 18 }}>{ic}</span><span style={{ fontSize: 11 }}>{n}</span></button>
        ))}
      </div>
      {mine.length === 0 && <p style={{ fontSize: 12, color: C.muted }}>No blocks yet.</p>}
      {mine.map((b) => (
        <section key={b.id} style={{ border: `1px solid ${openId === b.id ? C.accent : C.border}`, borderRadius: 12, marginBottom: 8, background: C.card }}>
          <button type="button" onClick={() => setOpenId(openId === b.id ? null : b.id)} aria-expanded={openId === b.id}
            style={{ width: "100%", display: "flex", gap: 8, alignItems: "center", padding: "10px 12px", background: "none", border: "none", color: C.text, cursor: "pointer", textAlign: "left", fontSize: 12.5, fontWeight: 700 }}>
            <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{nameOf(b)}</span>
            <span style={{ fontSize: 10, color: C.muted, fontWeight: 600 }}>{pageName(b.page)} · {b.place}</span>
          </button>
          {openId === b.id && <div style={{ padding: "0 12px 12px" }}><BlockEditor b={b} /></div>}
        </section>
      ))}
    </>
  );
}

/* ── More ──────────────────────────────────────────────────────────── */
function MoreTab() {
  const { design, commit } = useStudio();
  const { saveFailed } = usePortfolioData();
  const [css, setCss] = useState(design.customCss);
  const [msg, setMsg] = useState("");
  const kbUsed = designKB(design);
  const flash = (m: string) => { setMsg(m); setTimeout(() => setMsg(""), 2600); };
  function exportDesign() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(design, null, 2)], { type: "application/json" }));
    a.download = "my-design.json"; a.click();
  }
  async function importDesign(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; e.target.value = "";
    if (!f) return;
    try { commit(mergeDesign(defaultDesign(), JSON.parse(await f.text()))); flash("Design imported ✓"); } catch { flash("That isn't a design file."); }
  }
  return (
    <>
      <Group title="Custom CSS (advanced)" open>
        <p style={{ fontSize: 11.5, color: C.muted, lineHeight: 1.5, marginBottom: 6 }}>Your own rules, applied on every theme and page. Scope one with <code>html[data-theme=&quot;netflix&quot;]</code>.</p>
        <textarea value={css} rows={7} spellCheck={false} onChange={(e) => setCss(e.target.value)} onBlur={() => css !== design.customCss && commit({ ...design, customCss: css })}
          placeholder={'html[data-theme="meta"] h1 { letter-spacing: .04em; }'} style={{ ...input, fontFamily: "ui-monospace, Menlo, monospace", fontSize: 12, resize: "vertical" }} />
        <p style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>Applies when you click outside the box.</p>
      </Group>
      <Group title="Edit button" open={false}>
        <Switch on={design.editButton} set={(b) => commit({ ...design, editButton: b })} label="Show the Edit button to visitors" />
        <p style={{ fontSize: 11.5, color: C.muted, lineHeight: 1.5 }}>Turn off before you share the site. You still get the button in this browser with <code>/?edit=1</code>.</p>
      </Group>
      <Group title="Save and share your design" open={false}>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <button type="button" style={btn("soft")} onClick={exportDesign}>⬇ Export design</button>
          <label style={{ ...btn("ghost"), display: "inline-block" }}>⬆ Import design<input type="file" accept="application/json" hidden onChange={importDesign} /></label>
        </div>
        <p style={{ fontSize: 11.5, color: C.muted, lineHeight: 1.5, marginTop: 8 }}>Pictures you uploaded here: about {kbUsed} KB. The browser keeps roughly 5 MB of draft, so use links for big pictures. {saveFailed && <b style={{ color: C.danger }}>Storage is full — recent changes may not be saved.</b>}</p>
        <p style={{ fontSize: 11.5, color: C.muted, lineHeight: 1.5, marginTop: 6 }}>To make the design public, open the content editor → Publish → download <code>portfolio-data.json</code>. Your design is inside it.</p>
        <a href="/edit" style={{ ...btn("ghost"), display: "inline-block", textDecoration: "none", marginTop: 8 }}>Open content editor ↗</a>
      </Group>
      <button type="button" style={btn("danger", { width: "100%" })} onClick={() => { if (confirm("Remove ALL design changes on every theme and page? Your content is not touched.")) commit(defaultDesign()); }}>Reset the whole design</button>
      {msg && <p role="status" style={{ marginTop: 10, fontSize: 12.5, color: C.ok, fontWeight: 700 }}>{msg}</p>}
    </>
  );
}

/* ── Panel ─────────────────────────────────────────────────────────── */
export function DesignStudio() {
  const { open, setOpen, tab, setTab, theme, page, picking, setPicking, setPicked, undo, redo, canUndo, canRedo } = useStudio();
  const { stage } = useApp();
  const [allThemes, setAllThemes] = useState(false);

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
      if (e.key === "Escape" && !picking && !document.querySelector("[role=dialog][aria-label='Image studio']")) setOpen(false);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !typing) { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, picking, setOpen, undo, redo]);

  useEffect(() => { if (!open) { setPicking(false); setPicked(null); } }, [open, setPicking, setPicked]);

  if (!open) return null;
  return (
    <>
      <Picker />
      <aside className="pf-studio" data-pf-studio="" role="complementary" aria-label="Design Studio">
        <header style={{ padding: "12px 14px", borderBottom: `1px solid ${C.border}`, display: "flex", gap: 8, alignItems: "center" }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: 14 }}>🎨 Design Studio</div>
            <div style={{ fontSize: 11, color: C.muted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{theme ? `${themeName(theme)} · ${pageName(page)} page` : "Open a site to design it"}</div>
          </div>
          <button type="button" style={btn("ghost", { padding: "6px 9px", opacity: canUndo ? 1 : 0.35 })} disabled={!canUndo} onClick={undo} aria-label="Undo" title="Undo (Ctrl+Z)">↶</button>
          <button type="button" style={btn("ghost", { padding: "6px 9px", opacity: canRedo ? 1 : 0.35 })} disabled={!canRedo} onClick={redo} aria-label="Redo" title="Redo (Ctrl+Shift+Z)">↷</button>
          <a href="/edit" style={{ ...btn("ghost", { padding: "6px 9px" }), textDecoration: "none" }} title="Edit your content (projects, skills, photos…)">Content</a>
          <button type="button" style={btn("soft", { padding: "6px 10px" })} onClick={() => setOpen(false)} aria-label="Close Design Studio">Done</button>
        </header>
        {!theme ? (
          <div style={{ padding: 18, fontSize: 13, color: C.muted, lineHeight: 1.6 }}>
            {stage === "site" ? "Loading…" : "The Design Studio restyles a company\u2019s site. Pick a company, wait for its site to open, then press Edit again."}
          </div>
        ) : (
          <>
            <nav style={{ display: "flex", gap: 2, padding: "8px 10px 0", borderBottom: `1px solid ${C.border}` }} role="tablist">
              {TABS.map(([id, label, ic]) => (
                <button key={id} role="tab" aria-selected={tab === id} type="button" onClick={() => setTab(id)}
                  style={{ flex: 1, padding: "8px 2px 9px", background: "none", border: "none", borderBottom: `2px solid ${tab === id ? C.accent : "transparent"}`, color: tab === id ? C.text : C.muted, fontWeight: 700, fontSize: 11.5, cursor: "pointer", fontFamily: "inherit" }}>
                  <div style={{ fontSize: 15 }}>{ic}</div>{label}
                </button>
              ))}
            </nav>
            {(tab === "style" || tab === "backdrop") && (
              <div style={{ padding: "10px 14px 0" }}>
                <Seg v={allThemes ? "all" : "one"} set={(v) => setAllThemes(v === "all")} options={[["one", `Only ${themeName(theme)}`], ["all", "All themes"]]} />
              </div>
            )}
            <div style={{ flex: 1, overflowY: "auto", padding: "10px 14px 24px" }}>
              {tab === "style" && <StyleTab allThemes={allThemes} />}
              {tab === "backdrop" && <BackdropTab allThemes={allThemes} />}
              {tab === "elements" && <ElementsTab />}
              {tab === "add" && <AddTab />}
              {tab === "more" && <MoreTab />}
            </div>
          </>
        )}
      </aside>
    </>
  );
}
