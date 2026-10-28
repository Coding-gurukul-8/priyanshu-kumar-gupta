"use client";

/* Blocks you add to a page in the Design Studio (text, picture, gallery, button, video, quote, spacer).
   Drawn with the theme's own colour variables so they sit in whatever theme is open. */

import { CSSProperties } from "react";
import { useApp } from "@/lib/AppContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import type { DesignBlock } from "@/lib/design";

const WIDTH: Record<NonNullable<DesignBlock["width"]>, string> = { narrow: "640px", normal: "880px", wide: "1120px", full: "100%" };

/** Only web, mail, phone and same-site links; anything else (javascript:, data:) is dropped. */
export const safeHref = (u?: string) => {
  const s = (u ?? "").trim();
  return /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(s) ? s : "";
};

/** YouTube / Vimeo watch links become embeds; direct video files play in a <video>. */
function videoSrc(u?: string): { embed?: string; file?: string } {
  const s = safeHref(u);
  if (!s) return {};
  const yt = s.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{6,})/i);
  if (yt) return { embed: `https://www.youtube.com/embed/${yt[1]}` };
  const vm = s.match(/vimeo\.com\/(\d+)/i);
  if (vm) return { embed: `https://player.vimeo.com/video/${vm[1]}` };
  if (/\.(mp4|webm|ogg)(\?|$)/i.test(s)) return { file: s };
  return {};
}

const ANIM = { none: undefined, fade: "pf-in-fade .8s ease backwards", rise: "pf-in-rise .8s cubic-bezier(.16,1,.3,1) backwards" } as const;

export function BlockView({ b }: { b: DesignBlock }) {
  const align = b.align ?? "center";
  const wrap: CSSProperties = {
    maxWidth: WIDTH[b.width ?? "normal"], margin: "0 auto", padding: `${b.padY ?? 28}px 20px`, textAlign: align,
    animation: ANIM[b.anim ?? "none"],
  };
  const card: CSSProperties = {
    borderRadius: b.radius ?? 16, overflow: "hidden", background: b.bg || undefined, color: b.color || undefined,
    padding: b.bg ? "28px 24px" : 0,
  };
  const img = (src: string, i?: number) => (/* eslint-disable-next-line @next/next/no-img-element */
    <img key={i} src={src} alt={b.heading || ""} loading="lazy" style={{ width: "100%", display: "block", borderRadius: b.radius ?? 16, objectFit: "cover" }} />
  );

  let body: React.ReactNode = null;
  if (b.kind === "spacer") return <div aria-hidden style={{ height: b.padY ?? 48 }} />;
  if (b.kind === "text") body = (
    <div style={card}>
      {b.heading && <h2 className="font-display" style={{ fontSize: "clamp(1.5rem,3vw,2.25rem)", fontWeight: 700, lineHeight: 1.15, marginBottom: 10 }}>{b.heading}</h2>}
      {b.text && <p style={{ whiteSpace: "pre-line", lineHeight: 1.7, opacity: 0.85 }}>{b.text}</p>}
    </div>
  );
  if (b.kind === "quote") body = (
    <figure style={{ ...card, padding: "28px 24px", background: b.bg || "var(--surface)", borderLeft: "4px solid var(--accent)" }}>
      <blockquote style={{ fontSize: "clamp(1.1rem,2vw,1.5rem)", lineHeight: 1.5, fontStyle: "italic" }}>“{b.text}”</blockquote>
      {b.heading && <figcaption style={{ marginTop: 10, fontSize: 13, opacity: 0.7 }}>— {b.heading}</figcaption>}
    </figure>
  );
  if (b.kind === "image" && b.image) {
    const href = safeHref(b.link);
    const pic = img(b.image);
    body = (
      <figure style={{ margin: 0 }}>
        {href ? <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">{pic}</a> : pic}
        {(b.heading || b.text) && <figcaption style={{ marginTop: 10, fontSize: 14, opacity: 0.75 }}>{b.heading}{b.heading && b.text ? " — " : ""}{b.text}</figcaption>}
      </figure>
    );
  }
  if (b.kind === "gallery") {
    const list = (b.images ?? []).filter(Boolean);
    if (!list.length) return null;
    body = (
      <div>
        {b.heading && <h2 className="font-display" style={{ fontSize: "clamp(1.4rem,2.6vw,2rem)", fontWeight: 700, marginBottom: 14 }}>{b.heading}</h2>}
        <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))" }}>{list.map((s, i) => img(s, i))}</div>
      </div>
    );
  }
  if (b.kind === "button") {
    const href = safeHref(b.link);
    body = (
      <div>
        {b.heading && <h2 className="font-display" style={{ fontSize: "clamp(1.4rem,2.6vw,2rem)", fontWeight: 700, marginBottom: 8 }}>{b.heading}</h2>}
        {b.text && <p style={{ opacity: 0.8, marginBottom: 14, whiteSpace: "pre-line" }}>{b.text}</p>}
        <a href={href || undefined} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer"
          style={{ display: "inline-block", padding: "12px 26px", borderRadius: b.radius ?? 999, fontWeight: 700, background: b.bg || "var(--accent)", color: b.color || "var(--accent-contrast)", textDecoration: "none" }}>
          {b.label || "Open"}
        </a>
      </div>
    );
  }
  if (b.kind === "video") {
    const v = videoSrc(b.link);
    body = (
      <div>
        {b.heading && <h2 className="font-display" style={{ fontSize: "clamp(1.4rem,2.6vw,2rem)", fontWeight: 700, marginBottom: 12 }}>{b.heading}</h2>}
        <div style={{ borderRadius: b.radius ?? 16, overflow: "hidden", aspectRatio: "16 / 9", background: "#000" }}>
          {v.embed ? <iframe src={v.embed} title={b.heading || "Video"} allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowFullScreen loading="lazy" style={{ width: "100%", height: "100%", border: 0 }} />
            : v.file ? <video src={v.file} controls playsInline style={{ width: "100%", height: "100%" }} />
            : <div style={{ display: "grid", placeItems: "center", height: "100%", color: "#999", fontSize: 13 }}>Paste a YouTube, Vimeo or .mp4 link</div>}
        </div>
      </div>
    );
  }
  if (!body) return null;
  return <div data-pf-block={b.id} style={wrap}>{body}</div>;
}

export function DesignBlocks({ place }: { place: "top" | "bottom" }) {
  const { company, page } = useApp();
  const { data: { design } } = usePortfolioData();
  const list = design.blocks.filter((b) => b.place === place && b.page === page && (b.theme === "all" || b.theme === company));
  if (!list.length) return null;
  return <div data-pf-blocks={place} style={{ position: "relative", zIndex: 2 }}>{list.map((b) => <BlockView key={b.id} b={b} />)}</div>;
}
