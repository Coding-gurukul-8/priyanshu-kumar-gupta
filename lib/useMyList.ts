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
  const toggle = useCallback((id: number) => {
    const cur = read();
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage blocked */ }
    setIds(next);
    window.dispatchEvent(new Event(EVT));
  }, []);
  return { ids, toggle };
}
