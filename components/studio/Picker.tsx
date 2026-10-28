"use client";

/* Click-to-pick: while on, hovering outlines the element under the pointer and a click selects it
   instead of using it. Works on any theme because it only reads the rendered page. */

import { useEffect } from "react";
import { Picked, useStudio } from "./StudioContext";

const inStudio = (el: Element | null) => !!el?.closest("[data-pf-studio]");

export function selectorFor(el: HTMLElement): string | null {
  const site = el.closest("[data-pf-site]");
  if (!site || el === site) return null;
  const parts: string[] = [];
  let cur: HTMLElement | null = el;
  while (cur && cur !== site) {
    if (cur.id && /^[A-Za-z][\w-]*$/.test(cur.id)) { parts.unshift(`#${cur.id}`); return `[data-pf-site] ${parts.join(" > ")}`; }
    const parent: HTMLElement | null = cur.parentElement;
    if (!parent) return null;
    const idx = Array.prototype.indexOf.call(parent.children, cur) + 1;
    parts.unshift(`${cur.tagName.toLowerCase()}:nth-child(${idx})`);
    cur = parent;
  }
  return `[data-pf-site] > ${parts.join(" > ")}`;
}

export function labelFor(el: HTMLElement): string {
  const a = el.getAttribute("aria-label") || el.getAttribute("alt") || "";
  const t = (el.textContent || "").replace(/\s+/g, " ").trim();
  const name = a || t;
  const tag = el.tagName.toLowerCase();
  return name ? `${tag} · “${name.slice(0, 32)}${name.length > 32 ? "…" : ""}”` : tag;
}

export function toPicked(el: HTMLElement): Picked | null {
  const selector = selectorFor(el);
  return selector ? { el, selector, label: labelFor(el) } : null;
}

export function Picker() {
  const { picking, setPicking, setPicked, setTab } = useStudio();

  useEffect(() => {
    if (!picking) return;
    const box = document.createElement("div");
    box.setAttribute("data-pf-studio", "");
    box.style.cssText = "position:fixed;z-index:605;pointer-events:none;border:2px solid #7c83ff;background:rgba(124,131,255,.14);border-radius:4px;display:none;transition:all .06s";
    const tip = document.createElement("div");
    tip.style.cssText = "position:absolute;left:-2px;top:-24px;background:#7c83ff;color:#fff;font:700 11px Inter,system-ui,sans-serif;padding:3px 7px;border-radius:5px;white-space:nowrap;max-width:60vw;overflow:hidden;text-overflow:ellipsis";
    box.appendChild(tip);
    document.body.appendChild(box);
    const prevCursor = document.body.style.cursor;
    document.body.style.cursor = "crosshair";

    const target = (e: Event) => {
      const el = e.target as HTMLElement | null;
      return el && !inStudio(el) && el.closest("[data-pf-site]") && el !== el.closest("[data-pf-site]") ? el : null;
    };
    const move = (e: MouseEvent) => {
      const el = target(e);
      if (!el) { box.style.display = "none"; return; }
      const r = el.getBoundingClientRect();
      box.style.display = "block";
      box.style.left = `${r.left}px`; box.style.top = `${r.top}px`; box.style.width = `${r.width}px`; box.style.height = `${r.height}px`;
      tip.textContent = labelFor(el);
      tip.style.top = r.top < 28 ? "auto" : "-24px";
      tip.style.bottom = r.top < 28 ? "-24px" : "auto";
    };
    const block = (e: Event) => { if (!inStudio(e.target as Element)) { e.preventDefault(); e.stopPropagation(); } };
    const click = (e: MouseEvent) => {
      if (inStudio(e.target as Element)) return;
      e.preventDefault(); e.stopPropagation();
      const el = target(e);
      const p = el ? toPicked(el) : null;
      if (p) { setPicked(p); setTab("elements"); setPicking(false); }
    };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); setPicking(false); } };

    document.addEventListener("mousemove", move, true);
    document.addEventListener("click", click, true);
    document.addEventListener("pointerdown", block, true);
    document.addEventListener("mousedown", block, true);
    window.addEventListener("keydown", key, true);
    return () => {
      document.removeEventListener("mousemove", move, true);
      document.removeEventListener("click", click, true);
      document.removeEventListener("pointerdown", block, true);
      document.removeEventListener("mousedown", block, true);
      window.removeEventListener("keydown", key, true);
      document.body.style.cursor = prevCursor;
      box.remove();
    };
  }, [picking, setPicking, setPicked, setTab]);

  return null;
}
