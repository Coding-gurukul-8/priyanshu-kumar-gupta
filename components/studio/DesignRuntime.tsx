"use client";

/* Applies the saved design to the running site: one style sheet (colours, fonts, corners, element rules,
   custom CSS), the page backdrop layer, the fonts you picked, and the page name on <html> so element
   rules only act on the page they were made on. Renders nothing on the company selector. */

import { useEffect, useMemo } from "react";
import { useApp } from "@/lib/AppContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { buildCss, fontHref, resolveBackdrop, resolveTweaks } from "@/lib/design";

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

  if (!theme) return null;
  return (
    <>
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
