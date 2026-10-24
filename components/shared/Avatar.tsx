"use client";

import Image from "next/image";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { useThemePhotos } from "@/lib/useThemePhotos";

const isRemote = (u: string) => /^(https?:|data:)/.test(u);

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();
}

export function Avatar({
  className = "",
  shape = "circle",
  src,
}: {
  className?: string;
  shape?: "circle" | "rounded" | "square";
  src?: string | null;
}) {
  const { data: { profile } } = usePortfolioData();
  const radius =
    shape === "circle" ? "rounded-full" : shape === "rounded" ? "rounded-[var(--radius)]" : "";
  const { main } = useThemePhotos();
  const finalSrc = src ?? main;

  if (finalSrc) {
    return (
      <div className={`relative overflow-hidden ${radius} ${className}`}>
        <Image
          src={finalSrc}
          alt={profile.fullName}
          fill
          sizes="400px"
          className="object-cover"
          unoptimized={isRemote(finalSrc)}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${radius} ${className}`}
      style={{
        background:
          "linear-gradient(135deg, var(--accent), var(--accent-2))",
      }}
    >
      <span className="font-display font-bold text-white/90 text-[clamp(1.2rem,6cqw,3rem)]">
        {initials(profile.fullName)}
      </span>
      <span className="absolute bottom-1.5 right-1.5 text-[9px] font-bold uppercase tracking-wide bg-black/35 text-white/85 px-1.5 py-0.5 rounded">
        Add photo
      </span>
    </div>
  );
}

export function ProjectThumb({
  title,
  className = "",
  image,
}: {
  title: string;
  className?: string;
  image?: string | null;
}) {
  if (image) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <Image src={image} alt={title} fill sizes="600px" className="object-cover" unoptimized={isRemote(image)} />
      </div>
    );
  }
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
      style={{
        background:
          "linear-gradient(135deg, var(--accent), var(--accent-2))",
      }}
    >
      <span className="font-display font-bold text-white text-xs tracking-widest uppercase opacity-90 px-3 text-center">
        {title}
      </span>
    </div>
  );
}
