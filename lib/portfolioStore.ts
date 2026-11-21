"use client";

import {
  profile,
  skills,
  projects,
  experience,
  techStack,
  education,
  achievements,
  testimonials,
  engineering,
  stats,
  settings,
} from "./data";
import { PortfolioData } from "./types";
import { defaultDesign, mergeDesign } from "./design";

export type { PortfolioData, ProfileData } from "./types";

export const DRAFT_KEY = "portfolio_v3_draft";
export const PUBLISHED_URL = "/portfolio-data.json";

export function getDefault(): PortfolioData {
  return {
    profile,
    skills,
    projects,
    experience,
    techStack,
    education,
    achievements,
    testimonials,
    engineering,
    stats,
    settings,
    design: defaultDesign(),
  };
}

/** Layers `partial` over `base`. Arrays replace; objects merge. */
export function mergeData(
  base: PortfolioData,
  partial: Partial<PortfolioData> | null | undefined
): PortfolioData {
  if (!partial || typeof partial !== "object") return base;
  return {
    profile: {
      ...base.profile,
      ...(partial.profile ?? {}),
      socials: { ...base.profile.socials, ...(partial.profile?.socials ?? {}) },
      themePhotos: { ...(base.profile.themePhotos ?? {}), ...(partial.profile?.themePhotos ?? {}) },
      tileImages: { ...(base.profile.tileImages ?? {}), ...(partial.profile?.tileImages ?? {}) },
    },
    skills: partial.skills ?? base.skills,
    projects: partial.projects ?? base.projects,
    experience: partial.experience ?? base.experience,
    techStack: partial.techStack ?? base.techStack,
    education: partial.education ?? base.education,
    achievements: partial.achievements ?? base.achievements,
    testimonials: partial.testimonials ?? base.testimonials,
    engineering: partial.engineering ?? base.engineering,
    stats: partial.stats ?? base.stats,
    settings: {
      sections: {
        ...base.settings.sections,
        ...(partial.settings?.sections ?? {}),
      },
    },
    design: mergeDesign(base.design, partial.design),
  };
}

/** defaults (data.ts) + public/portfolio-data.json */
export async function loadPublished(): Promise<PortfolioData> {
  const base = getDefault();
  try {
    const res = await fetch(PUBLISHED_URL, { cache: "no-store" });
    if (res.ok) return mergeData(base, await res.json());
  } catch {
    /* no published file — use defaults */
  }
  return base;
}

export function readDraft(): Partial<PortfolioData> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? (JSON.parse(raw) as Partial<PortfolioData>) : null;
  } catch {
    return null;
  }
}

export function writeDraft(data: PortfolioData): boolean {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false; // storage full (very large photos) or blocked
  }
}

export function clearDraft(): void {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* ignore */
  }
}
