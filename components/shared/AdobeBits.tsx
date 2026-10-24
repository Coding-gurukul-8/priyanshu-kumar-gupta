"use client";

/* Shared pieces of the Adobe theme: the red A mark and the Creative-Cloud-style app icons. */

export const APPS: { code: string; color: string; bg: string }[] = [
  { code: "Ps", color: "#31A8FF", bg: "#001E36" },
  { code: "Ai", color: "#FF9A00", bg: "#330000" },
  { code: "Pr", color: "#9999FF", bg: "#00005B" },
  { code: "Ae", color: "#D291FF", bg: "#00005B" },
  { code: "Id", color: "#FF3366", bg: "#49021F" },
  { code: "Xd", color: "#FF61F6", bg: "#470137" },
];

/** Two-letter code for a skill group, e.g. "Data Science" → "Ds". */
export const codeOf = (title: string) => {
  const w = title.replace(/[^A-Za-z ]/g, "").trim().split(/\s+/).filter(Boolean);
  const raw = w.length > 1 ? w[0][0] + w[1][0] : (w[0] ?? "A").slice(0, 2);
  return raw[0].toUpperCase() + (raw[1] ?? "").toLowerCase();
};

export function AppIcon({ code, i, size = 56, className = "", pic }: { code: string; i: number; size?: number; className?: string; pic?: string }) {
  const a = APPS[i % APPS.length];
  return (
    <span
      className={`inline-grid place-items-center font-extrabold select-none ${className}`}
      style={{ width: size, height: size, borderRadius: size * 0.2, background: a.bg, border: `2px solid ${a.color}`, color: a.color, fontSize: size * 0.42, letterSpacing: "-0.02em", ...(pic ? { backgroundImage: `url("${pic}")`, backgroundSize: "cover", backgroundPosition: "center" } : {}) }}
    >
      {pic ? null : code}
    </span>
  );
}

/** Adobe-style red tile with the white "A" glyph. */
export function AdobeMark({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 36 36" width={size} height={size} className={className} aria-hidden>
      <rect width="36" height="36" rx="7" fill="#FA0F00" />
      <path d="M9 28 L16 8 H19 L12.5 28 Z M27 28 L20 8 H17.2 L23.8 28 Z M13.2 22.5 H23 L24 25.5 H12.2 Z" fill="#fff" />
    </svg>
  );
}
