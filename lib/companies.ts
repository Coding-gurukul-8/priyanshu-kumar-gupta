import { CompanyId } from "./types";

export interface CompanyMeta {
  id: CompanyId;
  name: string;
  tagline: string;
  accent: string;
  eyebrow: string;
  introMs: number;
}

export const companies: CompanyMeta[] = [
  {
    id: "google",
    name: "Google",
    tagline: "Search-grade polish",
    accent: "#4285F4",
    eyebrow: "Search results for \u201Ca great engineer\u201D",
    introMs: 3200,
  },
  {
    id: "apple",
    name: "Apple",
    tagline: "Premium minimalism",
    accent: "#ffffff",
    eyebrow: "Hello.",
    introMs: 2600,
  },
  {
    id: "amazon",
    name: "Amazon",
    tagline: "Built to ship",
    accent: "#FF9900",
    eyebrow: "Frequently hired together",
    introMs: 2200,
  },
  {
    id: "netflix",
    name: "Netflix",
    tagline: "Now streaming",
    accent: "#E50914",
    eyebrow: "Now streaming",
    introMs: 2400,
  },
  {
    id: "meta",
    name: "Meta",
    tagline: "Connected by design",
    accent: "#1877F2",
    eyebrow: "Status: building",
    introMs: 2000,
  },
  {
    id: "adobe",
    name: "Adobe",
    tagline: "Made for creators",
    accent: "#FA0F00",
    eyebrow: "Creative Cloud",
    introMs: 4600,
  },
  {
    id: "classic",
    name: "None of these",
    tagline: "Just show me the classic portfolio",
    accent: "#FF6B5B",
    eyebrow: "Currently building things that work",
    introMs: 1600,
  },
];

export function getCompany(id: CompanyId): CompanyMeta {
  return companies.find((c) => c.id === id)!;
}
