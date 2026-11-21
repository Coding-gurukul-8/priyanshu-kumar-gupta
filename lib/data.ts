import {
  Achievement,
  EducationItem,
  ExperienceItem,
  ProfileData,
  Project,
  EngineeringItem,
  Skill,
  SiteSettings,
  Stat,
  TechItem,
  Testimonial,
} from "./types";

/**
 * ============================================================
 *  DEFAULT CONTENT — you do NOT have to edit this file.
 *
 *  Easiest way to add your details (no code, no login):
 *    1. Run `npm run dev` and open  http://localhost:3000/edit
 *    2. Fill in the forms (photos can be uploaded right there)
 *    3. Publish tab → "Download portfolio-data.json"
 *    4. Replace  public/portfolio-data.json  with that file
 *    5. Deploy (git push / npx vercel --prod)
 *
 *  Prefer typing in code? Edit the values below instead.
 *  Anything in public/portfolio-data.json overrides this file.
 * ============================================================
 */

export const profile: ProfileData = {
  fullName: "Priyanshu Kumar Gupta",
  firstName: "Priyanshu",
  role: "Data Scientist · AI/ML Engineer · Full-Stack Developer",
  tagline: "I turn messy problems into shipped products.",
  bio: "Add a 2–3 sentence bio here — what you build, what you're curious about, and what makes your work distinct. This is the first thing a recruiter reads, so keep it concrete and specific.",
  bioSecondary:
    "Optional second paragraph — a specific detail that makes you memorable: a project you're proud of, a hackathon you placed in, or a tool you've gotten unusually good at.",
  location: "Your city",
  status: "Your role / college",
  focus: "Data Science · AI/ML · Full-Stack",
  openTo: "Internships / collaborations",
  availability: "Open to opportunities",
  languages: "English, Hindi",
  interests: ["Open source", "Building in public"],
  email: "you@example.com",
  phone: "",
  // Put a PDF in /public (e.g. /resume.pdf) or paste a Drive link. Leave empty to hide the button.
  resumeUrl: null,
  socials: {
    github: "#",
    linkedin: "#",
    twitter: "#",
    website: "",
    instagram: "",
    leetcode: "",
    kaggle: "",
    youtube: "",
  },
  // Photos: upload in /edit, or drop a file in /public/images and use "/images/profile.jpg"
  avatarSrc: null,
  coverSrc: null,
};

/** Big headline numbers. Sample values — replace with your real ones. */
export const stats: Stat[] = [
  { value: "00+", label: "Projects built" },
  { value: "00", label: "Technologies used" },
  { value: "00+", label: "Commits this year" },
  { value: "00", label: "Hackathons / certs" },
];

export const skills: Skill[] = [
  {
    id: "data-science",
    title: "Data Science",
    description:
      "Turning messy data into decisions — analysis, modeling, and clear storytelling.",
    tags: ["Python", "Pandas", "SQL", "Scikit-learn"],
  },
  {
    id: "ai-ml",
    title: "AI / ML",
    description:
      "Building and shipping models — from experimentation to production endpoints.",
    tags: ["PyTorch", "TensorFlow", "NLP", "LLM APIs"],
  },
  {
    id: "full-stack",
    title: "Full-Stack",
    description:
      "End-to-end product engineering — frontend, backend, database, deployment.",
    tags: ["Next.js", "TypeScript", "Node.js", "PostgreSQL", "Prisma", "Redis"],
  },
];

/** Proficiency bars. `level` is 0–100 — sample values, set your honest level. */
export const techStack: TechItem[] = [
  { name: "TypeScript", category: "Languages", level: 85 },
  { name: "Python", category: "Languages", level: 80 },
  { name: "SQL", category: "Languages", level: 75 },
  { name: "Next.js", category: "Frontend", level: 85 },
  { name: "React", category: "Frontend", level: 85 },
  { name: "Tailwind CSS", category: "Frontend", level: 80 },
  { name: "Node.js", category: "Backend", level: 80 },
  { name: "PostgreSQL", category: "Backend", level: 75 },
  { name: "Prisma", category: "Backend", level: 75 },
  { name: "Redis", category: "Backend", level: 65 },
  { name: "Pandas", category: "Data & ML", level: 75 },
  { name: "PyTorch", category: "Data & ML", level: 60 },
  { name: "Git", category: "Tools", level: 85 },
  { name: "Docker", category: "Tools", level: 60 },
];

export const projects: Project[] = [
  {
    id: 1,
    title: "Project One",
    description:
      "One sentence on the problem this solves and the result you got.",
    tags: ["Full-Stack", "Data"],
    link: "#",
    image: null,
    featured: true,
    role: "Solo developer",
    year: "2026",
    status: "Live",
    github: "",
    demo: "",
    highlights: [
      "The problem: who had it and why it mattered",
      "What you built and the key technical decision you made",
      "The result: a number, a user count, a time saved",
    ],
  },
  {
    id: 2,
    title: "Project Two",
    description:
      "One sentence on the problem this solves and the result you got.",
    tags: ["AI / ML", "Python"],
    link: "#",
    image: null,
    featured: true,
    role: "ML engineer",
    year: "2025",
    status: "Completed",
    github: "",
    demo: "",
    highlights: [
      "Dataset and approach",
      "Model / metric you improved and by how much",
    ],
  },
  {
    id: 3,
    title: "Project Three",
    description:
      "One sentence on the problem this solves and the result you got.",
    tags: ["Data Science", "SQL"],
    link: "#",
    image: null,
    featured: false,
  },
];

export const experience: ExperienceItem[] = [
  {
    role: "Role title",
    org: "Company / Project",
    dates: "Jan 2026 – Present",
    description: "One or two lines on what you owned and shipped.",
    type: "Internship",
    location: "Remote",
    bullets: [
      "Shipped X which improved Y by Z%",
      "Owned the A → B migration end to end",
    ],
    tech: ["Next.js", "TypeScript", "PostgreSQL"],
  },
  {
    role: "Role title",
    org: "Company / Project",
    dates: "Dates",
    description: "One or two lines on what you owned and shipped.",
    type: "Freelance",
    location: "",
    bullets: [],
    tech: [],
  },
  {
    role: "Role title",
    org: "Company / Project",
    dates: "Dates",
    description: "One or two lines on what you owned and shipped.",
    type: "",
    location: "",
    bullets: [],
    tech: [],
  },
];

export const education: EducationItem[] = [
  {
    school: "Your college / university",
    degree: "B.Tech — Your branch",
    dates: "2022 – 2026",
    grade: "CGPA 0.0 / 10",
    details: "Relevant coursework, clubs, thesis — one line.",
  },
];

export const achievements: Achievement[] = [
  {
    title: "Hackathon / certification / award",
    issuer: "Organiser or platform",
    date: "2026",
    description: "One line on what it was and what you did.",
    link: "",
  },
  {
    title: "Another achievement",
    issuer: "",
    date: "",
    description: "",
    link: "",
  },
];

export const testimonials: Testimonial[] = [
  {
    name: "Mentor / client / teammate",
    role: "Their role, company",
    quote:
      "A genuine one-or-two-sentence quote about working with you. Delete this card if you don't have one yet.",
  },
];

/** Engineering notes: problem -> approach -> result. Off by default; turn on in /edit -> Sections once you add real work. */
export const engineering: EngineeringItem[] = [
  {
    title: "A problem you engineered a solution for",
    area: "Backend",
    problem: "What was slow, broken or missing, and who it affected.",
    approach: "What you designed or changed, and why you chose it over the alternatives.",
    result: "What improved. Delete this card if you have none yet.",
    metrics: ["Replace with a real number"],
    stack: ["Next.js", "PostgreSQL"],
    link: "",
  },
];

/** Turn sections on/off. Empty sections hide themselves automatically. */
export const settings: SiteSettings = {
  sections: {
    experience: false,
    stats: true,
    caseStudies: true,
    techStack: true,
    education: true,
    achievements: true,
    testimonials: false,
    engineering: false,
    inspiration: true,
    contact: true,
  },
};
