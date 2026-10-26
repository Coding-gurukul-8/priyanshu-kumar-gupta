"use client";

import { useCallback, useEffect, useState } from "react";

/* Small stores for the Netflix theme: thumbs-up ratings, the chosen profile, and the scroll flag for the nav.
   They follow the same pattern as useMyList: storage + a window event so every component stays in sync. */

/* ── thumbs up ─────────────────────────────────────────────────────────────── */
const LIKE_KEY = "nf_likes";
const LIKE_EVT = "nf_likes_change";
const readLikes = (): number[] => {
  try { return JSON.parse(localStorage.getItem(LIKE_KEY) ?? "[]"); } catch { return []; }
};

/** Projects the visitor gave a thumbs up (kept in this browser only). */
export function useLikes() {
  const [ids, setIds] = useState<number[]>(readLikes);
  useEffect(() => {
    const sync = () => setIds(readLikes());
    window.addEventListener(LIKE_EVT, sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener(LIKE_EVT, sync); window.removeEventListener("storage", sync); };
  }, []);
  const toggle = useCallback((id: number) => {
    const cur = readLikes();
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    try { localStorage.setItem(LIKE_KEY, JSON.stringify(next)); } catch { /* storage blocked */ }
    setIds(next);
    window.dispatchEvent(new Event(LIKE_EVT));
  }, []);
  return { ids, toggle };
}

/* ── profiles ("Who's watching?") ──────────────────────────────────────────── */
export type NfProfileId = "recruiter" | "engineer" | "client" | "friend";
export type NfFace = "smile" | "grin" | "smirk" | "wow";
export interface NfProfile {
  id: NfProfileId;
  name: string;
  plural: string;
  color: string;
  face: NfFace;
  note: string;
}

export const NF_PROFILES: NfProfile[] = [
  { id: "recruiter", name: "Recruiter", plural: "Recruiters", color: "#2f80ed", face: "smile", note: "Résumé & experience first" },
  { id: "engineer", name: "Engineer", plural: "Engineers", color: "#E50914", face: "smirk", note: "Straight to the builds" },
  { id: "client", name: "Client", plural: "Clients", color: "#f5a623", face: "grin", note: "Let's work together" },
  { id: "friend", name: "Friend", plural: "Friends", color: "#46d369", face: "wow", note: "Photos & good times" },
];

const PROFILE_KEY = "nf_profile";
const PROFILE_EVT = "nf_profile_change";
let memProfile: NfProfileId | null = null; // used when sessionStorage is blocked

const readProfile = (): NfProfileId | null => {
  try {
    const v = sessionStorage.getItem(PROFILE_KEY);
    if (NF_PROFILES.some((p) => p.id === v)) return v as NfProfileId;
  } catch { /* fall through to memory */ }
  return memProfile;
};

/** The profile picked on the "Who's watching?" screen. Lasts for the tab session. */
export function useNfProfile() {
  const [id, setId] = useState<NfProfileId | null>(readProfile);
  useEffect(() => {
    const sync = () => setId(readProfile());
    window.addEventListener(PROFILE_EVT, sync);
    return () => window.removeEventListener(PROFILE_EVT, sync);
  }, []);
  const set = useCallback((next: NfProfileId) => {
    memProfile = next;
    try { sessionStorage.setItem(PROFILE_KEY, next); } catch { /* memory only */ }
    setId(next);
    window.dispatchEvent(new Event(PROFILE_EVT));
  }, []);
  const clear = useCallback(() => {
    memProfile = null;
    try { sessionStorage.removeItem(PROFILE_KEY); } catch { /* ignore */ }
    setId(null);
    window.dispatchEvent(new Event(PROFILE_EVT));
  }, []);
  return { id, set, clear };
}

/* ── helpers ───────────────────────────────────────────────────────────────── */
/** True once the page is scrolled past `px` (the nav turns solid). */
export function useScrolled(px = 40) {
  const [s, setS] = useState(false);
  useEffect(() => {
    const on = () => setS(window.scrollY > px);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [px]);
  return s;
}

/** The "98% Match" figure. A playful placeholder (93 to 99) that stays the same for the same project. */
export const matchOf = (id: number) => 93 + ((id * 5) % 7);
