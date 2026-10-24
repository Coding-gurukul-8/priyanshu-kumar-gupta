"use client";

import { useSyncExternalStore } from "react";

/** The header's last search ("Enter" without picking a suggestion), shown on the Projects page as a results list. */
let query = "";
const subs = new Set<() => void>();
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
};
export const searchActions = {
  set(q: string) {
    query = q.trim();
    subs.forEach((f) => f());
  },
  clear() {
    query = "";
    subs.forEach((f) => f());
  },
};
export function useAmazonSearch() {
  const q = useSyncExternalStore(subscribe, () => query, () => "");
  return { q, ...searchActions };
}
