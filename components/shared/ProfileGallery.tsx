"use client";

import { useMemo, useState } from "react";
import { profileInspirations, PROFILE_INSPIRATIONS_SOURCE } from "@/lib/profileInspirations";

const border = { borderColor: "var(--border)" } as const;
const card = { borderColor: "var(--border)", background: "var(--surface)" } as const;
const muted = { color: "var(--text-muted)" } as const;
const PAGE = 12;

/** Browsable wall of creative GitHub profile READMEs: search, A-Z filter, lazy pictures, "show more". */
export function ProfileGallery() {
  const [q, setQ] = useState("");
  const [letter, setLetter] = useState<string>("All");
  const [shown, setShown] = useState(PAGE);

  const letters = useMemo(() => Array.from(new Set(profileInspirations.map((p) => p.letter))).sort(), []);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return profileInspirations.filter(
      (p) => (letter === "All" || p.letter === letter) && (!s || p.name.toLowerCase().includes(s) || p.url.toLowerCase().includes(s))
    );
  }, [q, letter]);

  const chip = (active: boolean) => ({
    ...border,
    background: active ? "var(--accent)" : "transparent",
    color: active ? "var(--bg)" : "inherit",
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center mb-4">
        <input
          type="search"
          value={q}
          onChange={(e) => { setQ(e.target.value); setShown(PAGE); }}
          placeholder={`Search ${profileInspirations.length} profiles`}
          aria-label="Search profiles"
          className="rounded-full border px-4 py-2 text-sm bg-transparent w-full sm:max-w-xs outline-none"
          style={border}
        />
        <p className="text-xs" style={muted}>{list.length} shown</p>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-8" role="group" aria-label="Filter by letter">
        {["All", ...letters].map((l) => (
          <button key={l} onClick={() => { setLetter(l); setShown(PAGE); }}
            className="text-xs font-bold rounded-full border px-3 py-1 transition-colors" style={chip(letter === l)} aria-pressed={letter === l}>
            {l}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <p className="text-sm" style={muted}>No profiles match that search.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {list.slice(0, shown).map((p) => (
            <a key={p.url + p.name} href={p.url} target="_blank" rel="noreferrer"
              className="group rounded-[var(--radius)] border overflow-hidden flex flex-col transition-transform duration-300 hover:-translate-y-1" style={card}>
              <div className="relative w-full overflow-hidden" style={{ aspectRatio: "4 / 3", background: "var(--bg)" }}>
                {p.img ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.img} alt={`${p.name}'s GitHub profile README`} loading="lazy" decoding="async"
                    className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]" />
                ) : (
                  <span className="absolute inset-0 flex items-center justify-center text-4xl font-bold opacity-30">{p.letter}</span>
                )}
              </div>
              <div className="p-4 flex items-center justify-between gap-3">
                <span className="font-display font-bold text-sm truncate">{p.name}</span>
                <span className="text-xs font-bold shrink-0" style={{ color: "var(--accent)" }}>Profile ↗</span>
              </div>
            </a>
          ))}
        </div>
      )}

      {shown < list.length && (
        <div className="mt-8 text-center">
          <button onClick={() => setShown((n) => n + PAGE)} className="rounded-full border px-5 py-2 text-sm font-bold" style={border}>
            Show more ({list.length - shown} left)
          </button>
        </div>
      )}

      <p className="mt-8 text-xs" style={muted}>
        Collected from the <a href={PROFILE_INSPIRATIONS_SOURCE} target="_blank" rel="noreferrer" className="underline">creative-profile-readme</a> list.
        Every profile belongs to its owner.
      </p>
    </div>
  );
}
