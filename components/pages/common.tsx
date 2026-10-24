"use client";

import { FormEvent, useMemo, useState } from "react";
import { usePortfolioData } from "@/lib/PortfolioDataContext";

export const ok = (u?: string | null) => !!u && u.trim() !== "" && u.trim() !== "#";

export function useSocials() {
  const { data: { profile } } = usePortfolioData();
  const s = profile.socials;
  return ([["GitHub", s.github], ["LinkedIn", s.linkedin], ["Twitter / X", s.twitter], ["Instagram", s.instagram],
    ["LeetCode", s.leetcode], ["Kaggle", s.kaggle], ["YouTube", s.youtube], ["Website", s.website]] as [string, string | undefined][])
    .filter(([, h]) => ok(h)) as [string, string][];
}

export function useTechGroups() {
  const { data: { techStack } } = usePortfolioData();
  return useMemo(() => {
    const m = new Map<string, typeof techStack>();
    techStack.forEach((t) => m.set(t.category, [...(m.get(t.category) ?? []), t]));
    return [...m.entries()];
  }, [techStack]);
}

/** Opens the visitor's own mail app — no server needed. */
export function MailForm({ className = "", inputClass = "", btnClass = "", btnStyle, label = "Send message", multiline = true, initialMessage = "" }: {
  className?: string; inputClass?: string; btnClass?: string; btnStyle?: React.CSSProperties; label?: string; multiline?: boolean; initialMessage?: string;
}) {
  const { data: { profile } } = usePortfolioData();
  const [f, setF] = useState({ name: "", email: "", message: initialMessage });
  function submit(e: FormEvent) {
    e.preventDefault();
    const subject = encodeURIComponent(`Portfolio message from ${f.name || "a visitor"}`);
    const body = encodeURIComponent(`${f.message}\n\n— ${f.name}${f.email ? ` (${f.email})` : ""}`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  }
  return (
    <form onSubmit={submit} className={`space-y-3 ${className}`}>
      <input required className={inputClass} placeholder="Your name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      <input type="email" className={inputClass} placeholder="Your email (optional)" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
      {multiline && <textarea required rows={5} className={inputClass} placeholder="Message" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />}
      <button type="submit" className={btnClass} style={btnStyle}>{label}</button>
    </form>
  );
}

export const stripName = (t: string) => t.trim();
export const projectLink = (p: { demo?: string; github?: string; link: string }) => (ok(p.demo) ? p.demo! : ok(p.github) ? p.github! : p.link);
