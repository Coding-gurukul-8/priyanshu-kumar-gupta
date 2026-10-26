"use client";

import { useCallback, useEffect, useState } from "react";

const KEY = "nf_mylist";
const EVT = "nf_mylist_change";

function read(): number[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; }
}

/** Netflix "My List" saved project ids. Shared by the home page and the My List page; stays in sync via an event. */
export function useMyList() {
  const [ids, setIds] = useState<number[]>(read);
  useEffect(() => {
    const sync = () => setIds(read());
    window.addEventListener(EVT, sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener(EVT, sync); window.removeEventListener("storage", sync); };
  }, []);
  /** `quiet` skips the "Added to My List" toast (used by its own Undo button). */
  const toggle = useCallback((id: number, quiet = false) => {
    const cur = read();
    const added = !cur.includes(id);
    const next = added ? [...cur, id] : cur.filter((x) => x !== id);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage blocked */ }
    setIds(next);
    window.dispatchEvent(new Event(EVT));
    if (!quiet) window.dispatchEvent(new CustomEvent("nf_mylist_toast", { detail: { id, added } }));
  }, []);
  return { ids, toggle };
}
