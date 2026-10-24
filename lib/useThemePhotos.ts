"use client";

import { useApp } from "@/lib/AppContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { ThemePhoto } from "@/lib/types";

/** The current theme's own portrait (falls back to the main profile photo) and its gallery. */
export function useThemePhotos() {
  const { company } = useApp();
  const { data: { profile } } = usePortfolioData();
  const mine = company ? profile.themePhotos?.[company] : undefined;
  const all: ThemePhoto[] = (mine?.gallery ?? []).filter((g) => g && g.src);
  /** Photos meant for the page background are kept apart from the visible gallery. */
  const gallery = all.filter((g) => g.place !== "background");
  const backgrounds = all.filter((g) => g.place === "background");
  return { main: mine?.main || profile.avatarSrc, gallery, backgrounds, company };
}
