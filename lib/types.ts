import type { Design } from "./design";

export type CompanyId =
  | "google"
  | "apple"
  | "amazon"
  | "netflix"
  | "meta"
  | "adobe"
  | "classic";

/** A full page inside a site. "home" is the landing page. */
export type SitePage = "home" | "about" | "skills" | "projects" | "contact" | "photos";

export type Stage = "select" | "intro" | "site";

export interface Project {
  id: number;
  title: string;
  description: string;
  tags: string[];
  link: string;
  image?: string | null;
  /** Show as a detailed case study in the "Case studies" section */
  featured?: boolean;
  role?: string;
  year?: string;
  status?: string;
  github?: string;
  demo?: string;
  /** Bullet points: problem, approach, result, numbers */
  highlights?: string[];
}

export interface ExperienceItem {
  role: string;
  org: string;
  dates: string;
  description: string;
  type?: string;
  location?: string;
  bullets?: string[];
  tech?: string[];
}

export interface Skill {
  id: string;
  title: string;
  description: string;
  tags: string[];
  /** Optional picture used by themes that show skills as shows / cards */
  image?: string | null;
}

export interface TechItem {
  name: string;
  category: string;
  /** 0–100. Leave empty to show as a plain chip instead of a bar. */
  level?: number;
}

export interface EducationItem {
  school: string;
  degree: string;
  dates: string;
  grade?: string;
  details?: string;
  location?: string;
  /** Bullet points shown in the detail view (clubs, thesis, results) */
  highlights?: string[];
  /** Subjects / coursework chips shown in the detail view */
  subjects?: string[];
  image?: string | null;
}

export interface Achievement {
  title: string;
  issuer?: string;
  date?: string;
  description?: string;
  link?: string;
}

export interface Testimonial {
  name: string;
  role: string;
  quote: string;
}

/** An engineering note: one problem you solved, how, and what changed. */
export interface EngineeringItem {
  title: string;
  /** Area, e.g. Backend, Frontend, Data, DevOps, ML, Embedded */
  area?: string;
  problem?: string;
  approach?: string;
  result?: string;
  /** Short measurable outcomes, e.g. "p95 latency -40%" */
  metrics?: string[];
  stack?: string[];
  /** Repo / write-up URL */
  link?: string;
}

export interface Stat {
  value: string;
  label: string;
}

/** One extra photo of you, placed on a theme's pages. */
export interface ThemePhoto {
  src: string;
  caption?: string;
  /** Where it appears: the home page, the about page, both (default), or "background" (fixed backdrop behind the page; Apple uses it). */
  place?: "home" | "about" | "all" | "background";
}

/** Photos for one theme: its own portrait plus a gallery. */
export interface ThemePhotos {
  main?: string | null;
  gallery?: ThemePhoto[];
}

export interface Socials {
  github: string;
  linkedin: string;
  twitter: string;
  website?: string;
  instagram?: string;
  leetcode?: string;
  kaggle?: string;
  youtube?: string;
}

export interface ProfileData {
  fullName: string;
  firstName: string;
  role: string;
  tagline: string;
  bio: string;
  bioSecondary: string;
  location: string;
  status: string;
  focus: string;
  openTo: string;
  availability: string;
  languages: string;
  interests: string[];
  email: string;
  phone: string;
  resumeUrl: string | null;
  socials: Socials;
  /** Amazon theme: the big price-style label (default "FREE"). */
  priceLabel?: string;
  /** Amazon theme: the small line beside the price label. */
  priceNote?: string;
  avatarSrc: string | null;
  coverSrc: string | null;
  /** Different photos per theme (falls back to avatarSrc when empty). */
  themePhotos?: Partial<Record<CompanyId, ThemePhotos>>;
  /**
   * Optional pictures for the coloured square tiles (skill tags, stat tiles, contact tiles).
   * Key = `${scope}::${tileKey}`, scope is "all" (every theme) or one CompanyId.
   * A tile without an entry simply keeps its colour.
   */
  tileImages?: Record<string, string>;
}

export interface SectionToggles {
  /** Experience section (hidden by default while there is no experience to show) */
  experience: boolean;
  stats: boolean;
  caseStudies: boolean;
  techStack: boolean;
  education: boolean;
  achievements: boolean;
  testimonials: boolean;
  engineering: boolean;
  /** Gallery of creative GitHub profile READMEs (lib/profileInspirations.ts) */
  inspiration: boolean;
  contact: boolean;
}

export interface SiteSettings {
  sections: SectionToggles;
}

export interface PortfolioData {
  profile: ProfileData;
  skills: Skill[];
  projects: Project[];
  experience: ExperienceItem[];
  techStack: TechItem[];
  education: EducationItem[];
  achievements: Achievement[];
  testimonials: Testimonial[];
  engineering: EngineeringItem[];
  stats: Stat[];
  settings: SiteSettings;
  /** Design Studio: colours, fonts, backdrops, element styling, added blocks. */
  design: Design;
}
