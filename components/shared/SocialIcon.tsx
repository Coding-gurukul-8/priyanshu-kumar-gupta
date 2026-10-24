"use client";

import { ReactNode } from "react";

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const GITHUB =
  "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12";

/** Small inline brand-style icons (no external requests). `name` is the link label, e.g. "GitHub". */
export function SocialIcon({ name, size = 16, className = "" }: { name: string; size?: number; className?: string }) {
  const key = name.toLowerCase();
  let body: ReactNode;
  if (key.includes("github")) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden className={`inline-block flex-none ${className}`}>
        <path d={GITHUB} />
      </svg>
    );
  } else if (key.includes("linkedin")) {
    body = (<><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 11v5M8 8v.01M12 16v-5m0 2.5c0-1.4 1-2.5 2.5-2.5S17 12 17 13.5V16" /></>);
  } else if (key.includes("twitter") || key === "x") {
    body = <path d="M4 4l16 16M20 4L4 20" />;
  } else if (key.includes("instagram")) {
    body = (<><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5v.01" /></>);
  } else if (key.includes("youtube")) {
    body = (<><rect x="2.5" y="5" width="19" height="14" rx="4" /><path d="M10 9.5v5l4.5-2.5z" /></>);
  } else if (key.includes("leetcode")) {
    body = <path d="M9 7l-5 5 5 5M15 7l5 5-5 5M13 5l-2 14" />;
  } else if (key.includes("kaggle")) {
    body = <path d="M8 4v16M8 13l8-9M10.5 11l5.5 9" />;
  } else if (key.includes("mail") || key.includes("email")) {
    body = (<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>);
  } else {
    body = (<><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>);
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...stroke} aria-hidden className={`inline-block flex-none ${className}`}>
      {body}
    </svg>
  );
}

/** Icon + label, for link rows and buttons. */
export function SocialLabel({ name, label, size = 16 }: { name: string; label?: string; size?: number }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <SocialIcon name={name} size={size} />
      {label ?? name}
    </span>
  );
}

/** Turns labels like "⌥ GitHub", "in LinkedIn", "𝕏 Twitter", "✉ Email" into a real icon + the name. */
export function IconLabel({ text, size = 16 }: { text: string; size?: number }) {
  const name = text.replace(/^(⌥|✉|𝕏|in)\s+/, "");
  return <SocialLabel name={name} size={size} />;
}
