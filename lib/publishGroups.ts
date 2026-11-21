/* Section-wise publishing: the editor's data is split into "sections" (groups). Each group can be sent to GitHub on its own
   or together with the others. Pure functions only (no browser or Node APIs), so the editor and the server route share them. */

import type { PortfolioData, ProfileData } from "./types";

export type GroupId =
  | "profile" | "photos" | "projects" | "experience" | "skills" | "techStack"
  | "education" | "achievements" | "testimonials" | "engineering" | "stats" | "sections" | "design";

export const GROUPS: { id: GroupId; label: string; hint: string }[] = [
  { id: "profile", label: "Profile details", hint: "Name, role, bio, contact, social links, résumé link" },
  { id: "photos", label: "Photos", hint: "Profile photo, cover, per-theme photos and galleries, tile images" },
  { id: "projects", label: "Projects", hint: "Projects and case studies, with their pictures" },
  { id: "experience", label: "Experience", hint: "Jobs, internships, volunteering" },
  { id: "skills", label: "Skills", hint: "Skill groups and their pictures" },
  { id: "techStack", label: "Tech stack", hint: "Tools and proficiency bars" },
  { id: "education", label: "Education", hint: "Schools, grades, subjects" },
  { id: "achievements", label: "Achievements", hint: "Awards and certificates" },
  { id: "testimonials", label: "Testimonials", hint: "Quotes from other people" },
  { id: "engineering", label: "Engineering", hint: "Engineering notes: problem, approach, result" },
  { id: "stats", label: "Stats", hint: "The number tiles" },
  { id: "sections", label: "Section switches", hint: "Which sections are shown on the site" },
  { id: "design", label: "Design Studio", hint: "Colours, fonts, backdrops, added blocks, layers" },
];

export const PHOTO_KEYS = ["avatarSrc", "coverSrc", "themePhotos", "tileImages"] as const;
const LIST_GROUPS: GroupId[] = ["projects", "experience", "skills", "techStack", "education", "achievements", "testimonials", "engineering", "stats"];

type Obj = Record<string, unknown>;
export const isObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);

/** The part of the editor data that belongs to one group. */
export function groupValue(d: PortfolioData, id: GroupId): unknown {
  const p = d.profile as unknown as Obj;
  switch (id) {
    case "profile": {
      const rest: Obj = { ...p };
      PHOTO_KEYS.forEach((k) => delete rest[k]);
      return rest;
    }
    case "photos":
      return { avatarSrc: d.profile.avatarSrc ?? null, coverSrc: d.profile.coverSrc ?? null, themePhotos: d.profile.themePhotos ?? {}, tileImages: d.profile.tileImages ?? {} };
    case "sections":
      return d.settings.sections;
    default:
      return d[id];
  }
}

/** Puts a group's value back into the editor data (used after a commit, with the picture paths swapped in). */
export function setGroup(d: PortfolioData, id: GroupId, v: unknown): PortfolioData {
  if (id === "profile" || id === "photos") return { ...d, profile: { ...d.profile, ...(v as Partial<ProfileData>) } };
  if (id === "sections") return { ...d, settings: { ...d.settings, sections: v as PortfolioData["settings"]["sections"] } };
  return { ...d, [id]: v } as PortfolioData;
}

export function applyParts(d: PortfolioData, parts: Partial<Record<GroupId, unknown>>): PortfolioData {
  let out = d;
  (Object.keys(parts) as GroupId[]).forEach((id) => { out = setGroup(out, id, parts[id]); });
  return out;
}

/** Writes one group into the raw portfolio-data.json object (server side). Everything else in the file is left alone. */
export function applyGroup(target: Obj, id: GroupId, v: unknown): void {
  const profile: Obj = isObj(target.profile) ? { ...target.profile } : {};
  if (id === "profile") {
    const val: Obj = { ...(v as Obj) };
    PHOTO_KEYS.forEach((k) => delete val[k]);
    target.profile = { ...profile, ...val };
  } else if (id === "photos") {
    const val = v as Obj;
    PHOTO_KEYS.forEach((k) => { if (k in val) profile[k] = val[k]; });
    target.profile = profile;
  } else if (id === "sections") {
    target.settings = { ...(isObj(target.settings) ? target.settings : {}), sections: v };
  } else {
    target[id] = v;
  }
}

/** Shape check for what the browser sends for one group. */
export function validPart(id: GroupId, v: unknown): boolean {
  return LIST_GROUPS.includes(id) ? Array.isArray(v) : isObj(v);
}

/** JSON text with sorted keys, so two equal values always compare equal. */
export function stable(v: unknown): string {
  return JSON.stringify(v, (_k, x) => (isObj(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) : x));
}

/** Which groups differ between the editor draft and what is published. */
export function changedGroups(draft: PortfolioData, published: PortfolioData): GroupId[] {
  return GROUPS.filter((g) => stable(groupValue(draft, g.id)) !== stable(groupValue(published, g.id))).map((g) => g.id);
}

/* ── pictures stored inside the data as data: URLs ── */
const DATA_URL = /data:image\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/gi;

export function collectDataUrls(v: unknown, out: Set<string> = new Set()): Set<string> {
  if (typeof v === "string") { for (const m of v.matchAll(DATA_URL)) out.add(m[0]); }
  else if (Array.isArray(v)) v.forEach((x) => collectDataUrls(x, out));
  else if (isObj(v)) Object.values(v).forEach((x) => collectDataUrls(x, out));
  return out;
}

export function replaceDataUrls<T>(v: T, map: Map<string, string>): T {
  if (typeof v === "string") return v.replace(DATA_URL, (m) => map.get(m) ?? m) as unknown as T;
  if (Array.isArray(v)) return v.map((x) => replaceDataUrls(x, map)) as unknown as T;
  if (isObj(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, replaceDataUrls(x, map)])) as unknown as T;
  return v;
}
