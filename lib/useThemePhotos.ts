"use client";

import { useApp } from "@/lib/AppContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { ThemePhoto } from "@/lib/types";

/** The current theme's own portrait (falls back to the main profile photo) and its gallery. */
export function useThemePhotos() {
  const { company } = useApp();
  const { data: { profile } } = usePortfolioData();
  const mine = company ? profile.themePhotos?.[company] : undefined;
  const gallery: ThemePhoto[] = (mine?.gallery ?? []).filter((g) => g && g.src);
  return { main: mine?.main || profile.avatarSrc, gallery, company };
}
