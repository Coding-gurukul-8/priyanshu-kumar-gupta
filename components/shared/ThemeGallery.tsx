"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { useThemePhotos } from "@/lib/useThemePhotos";
import { ThemePhoto } from "@/lib/types";
import { AdobeGallery } from "./AdobeUI";

const remote = (u: string) => /^(https?:|data:)/.test(u);

function Pic({ p, className = "", sizes = "600px" }: { p: ThemePhoto; className?: string; sizes?: string }) {
  return (
    <div className={`${className.includes("absolute") ? "" : "relative"} overflow-hidden ${className}`}>
      <Image src={p.src} alt={p.caption || "Photo"} fill sizes={sizes} className="object-cover" unoptimized={remote(p.src)} />
    </div>
  );
}

/**
 * Extra photos for the active theme, drawn the way that site would show pictures.
 * Renders nothing until photos are added in /edit → Photos.
 * `place` is where it sits: "home" or "about".
 */
export function ThemeGallery({ place }: { place: "home" | "about" }) {
  const { gallery, company } = useThemePhotos();
  const [i, setI] = useState(0);
  const list = gallery.filter((g) => !g.place || g.place === "all" || g.place === place);
  if (!list.length) return null;

  if (company === "netflix") {
    return (
      <section className="py-8">
        <h2 className="font-display text-2xl tracking-wide px-6 sm:px-12 mb-3">Moments</h2>
        <div className="flex gap-3 overflow-x-auto px-6 sm:px-12 pb-3">
          {list.map((p, k) => (
            <motion.figure key={k} whileHover={{ scale: 1.06, y: -4 }} className="flex-none w-40 sm:w-48 relative aspect-[2/3] rounded overflow-hidden">
              <Pic p={p} className="absolute inset-0" sizes="200px" />
              {p.caption && <figcaption className="absolute inset-x-0 bottom-0 p-3 text-sm font-bold bg-gradient-to-t from-black/90 to-transparent">{p.caption}</figcaption>}
            </motion.figure>
          ))}
        </div>
      </section>
    );
  }

  if (company === "apple") {
    return (
      <section className="px-6 py-16 space-y-14">
        {list.map((p, k) => (
          <figure key={k} className="max-w-4xl mx-auto text-center">
            <Pic p={p} className="w-full aspect-[16/10] rounded-[2rem]" sizes="900px" />
            {p.caption && <figcaption className="mt-4 text-lg text-white/70">{p.caption}</figcaption>}
          </figure>
        ))}
      </section>
    );
  }

  if (company === "google") {
    return (
      <section className="max-w-5xl mx-auto px-6 py-10">
        <p className="text-sm mb-3" style={{ color: "#1a73e8" }}>Images</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {list.map((p, k) => (
            <figure key={k}>
              <Pic p={p} className="aspect-square rounded-xl" sizes="300px" />
              {p.caption && <figcaption className="text-xs mt-1.5" style={{ color: "#5f6368" }}>{p.caption}</figcaption>}
            </figure>
          ))}
        </div>
      </section>
    );
  }

  if (company === "amazon") {
    const cur = list[Math.min(i, list.length - 1)];
    return (
      <section className="max-w-5xl mx-auto px-6 py-10">
        <div className="grid md:grid-cols-[72px_1fr] gap-4">
          <div className="flex md:flex-col gap-2 order-2 md:order-1 overflow-x-auto">
            {list.map((p, k) => (
              <button key={k} type="button" onMouseEnter={() => setI(k)} onClick={() => setI(k)} aria-label={p.caption || `Photo ${k + 1}`}
                className="flex-none w-16 h-16 rounded border-2 cursor-pointer overflow-hidden" style={{ borderColor: k === i ? "var(--accent)" : "var(--border)" }}>
                <Pic p={p} className="w-full h-full" sizes="80px" />
              </button>
            ))}
          </div>
          <figure className="order-1 md:order-2">
            <Pic p={cur} className="w-full aspect-[4/3] rounded-lg" sizes="800px" />
            {cur.caption && <figcaption className="text-sm mt-2" style={{ color: "var(--text-muted)" }}>{cur.caption}</figcaption>}
          </figure>
        </div>
      </section>
    );
  }

  if (company === "adobe") return <AdobeGallery list={list} />;

  if (company === "classic") {
    return (
      <section className="bs-term bs-mono" style={{ margin: "0 auto", maxWidth: 1100 }}>
        <div className="bs-term-h"><span className="bs-dot" style={{ background: "#ff5f56" }} /><span className="bs-dot" style={{ background: "#ffbd2e" }} /><span className="bs-dot" style={{ background: "#27c93f" }} /><span className="bs-term-title">bash — ls photos/</span></div>
        <div style={{ padding: 16 }}>
          <p style={{ margin: "0 0 12px", fontSize: 13 }}><span className="bs-ok">➜</span> <span className="bs-fn">~</span> ls photos/ <span className="bs-dim">({list.length})</span></p>
          <div className="bs-photos">
            {list.map((p, k) => (
              <figure key={k} className="bs-photo">
                <div><Image src={p.src} alt={p.caption || "Photo"} fill sizes="200px" className="object-cover" unoptimized={/^(https?:|data:)/.test(p.src)} /></div>
                <figcaption className="bs-dim" style={{ fontSize: 12, marginTop: 6 }}>{p.caption || `img_${String(k + 1).padStart(2, "0")}.jpg`}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (company === "meta") {
    return (
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
          <p className="font-bold mb-3">Photos</p>
          <div className="grid grid-cols-3 gap-1.5 rounded-xl overflow-hidden">
            {list.map((p, k) => <Pic key={k} p={p} className="aspect-square" sizes="300px" />)}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-5xl mx-auto px-6 py-12">
      <div className="flex flex-wrap gap-6 justify-center">
        {list.map((p, k) => (
          <figure key={k} className="bg-[#f4f1ec] p-2.5 pb-8 shadow-xl w-48 relative" style={{ transform: `rotate(${((k % 3) - 1) * 3}deg)` }}>
            <Pic p={p} className="aspect-square" sizes="200px" />
            {p.caption && <figcaption className="absolute inset-x-0 bottom-2 text-center text-xs text-[#1c1926]">{p.caption}</figcaption>}
          </figure>
        ))}
      </div>
    </section>
  );
}
