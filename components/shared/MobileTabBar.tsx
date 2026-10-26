"use client";

import { useApp } from "@/lib/AppContext";
import { SitePage } from "@/lib/types";
import { MetaPhoneBar } from "@/components/shared/MetaBits";

/** Phone-only bottom tab bar for every home page (the top-bar links are hidden under 640px). */
const LABELS: Record<string, [string, string, string, string]> = {
  netflix: ["About", "Categories", "New Releases", "My List"],
  google: ["About", "Skills", "Projects", "Contact"],
  apple: ["Overview", "Specs", "Store", "Support"],
  amazon: ["About", "Specs", "Shop", "Ask"],
  meta: ["About", "Highlights", "Posts", "Message"],
  adobe: ["About", "Tools", "Files", "Contact"],
  classic: ["README", "skills", "projects", "contact"],
};
const ICONS = ["ⓘ", "✦", "▦", "✉"];
const PAGES: SitePage[] = ["about", "skills", "projects", "contact"];

export function MobileTabBar() {
  const { company, openPage } = useApp();
  if (company === "meta") return <MetaPhoneBar />;
  const labels = LABELS[company ?? "classic"] ?? LABELS.classic;
  return (
    <nav aria-label="Pages" className="sm:hidden fixed bottom-0 inset-x-0 z-[150] grid grid-cols-4 border-t backdrop-blur"
      style={{ background: "color-mix(in srgb, var(--bg) 88%, transparent)", borderColor: "var(--border)", color: "var(--text)", paddingBottom: "env(safe-area-inset-bottom)" }}>
      {labels.map((l, i) => (
        <button key={l} type="button" onClick={() => openPage(PAGES[i])} className="flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold cursor-pointer">
          <span className="text-base leading-none" style={{ color: "var(--accent)" }}>{ICONS[i]}</span>{l}
        </button>
      ))}
    </nav>
  );
}
