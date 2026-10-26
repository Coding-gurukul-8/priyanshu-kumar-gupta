"use client";

/* Shared pieces of the Adobe theme: the red A mark and the Creative-Cloud-style app icons. */

/** Real Adobe app colours: a dark tile, a coloured border and two coloured letters. */
export const APPS: { code: string; name: string; color: string; bg: string }[] = [
  { code: "Ps", name: "Photoshop", color: "#31A8FF", bg: "#001E36" },
  { code: "Ai", name: "Illustrator", color: "#FF9A00", bg: "#330000" },
  { code: "Pr", name: "Premiere Pro", color: "#EA77FF", bg: "#00005B" },
  { code: "Ae", name: "After Effects", color: "#9999FF", bg: "#00005B" },
  { code: "Id", name: "InDesign", color: "#FF3366", bg: "#49021F" },
  { code: "Xd", name: "XD", color: "#FF61F6", bg: "#470137" },
];

/** The Adobe "A": two right triangles and the small inverted notch (24 x 24 box). */
export const ADOBE_A = "M13.966 22.624l-1.69-4.281H8.122l3.892-9.144 5.662 13.425zM8.884 1.376H0v21.248zm15.116 0h-8.884L24 22.624Z";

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
      className={`ad-appicon inline-grid place-items-center font-extrabold select-none ${className}`}
      style={{
        width: size, height: size, borderRadius: size * 0.22, background: a.bg, border: `${size > 40 ? 2 : 1.5}px solid ${a.color}`, color: a.color,
        fontSize: size * 0.42, letterSpacing: "-0.03em", boxShadow: `0 ${size * 0.14}px ${size * 0.4}px -${size * 0.16}px ${a.color}88`,
        ...(pic ? { backgroundImage: `url("${pic}")`, backgroundSize: "cover", backgroundPosition: "center" } : {}),
      }}
    >
      {pic ? null : code}
    </span>
  );
}

/** Adobe red tile with the white "A" (`tile`), or the bare red A glyph. */
export function AdobeMark({ size = 32, className = "", tile = true }: { size?: number; className?: string; tile?: boolean }) {
  if (!tile) {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden>
        <path d={ADOBE_A} fill="#FA0F00" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 36 36" width={size} height={size} className={className} aria-hidden>
      <rect width="36" height="36" rx="7" fill="#FA0F00" />
      <path d={ADOBE_A} transform="translate(8 8) scale(.8333)" fill="#fff" />
    </svg>
  );
}
