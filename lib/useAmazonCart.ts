"use client";

import { useSyncExternalStore } from "react";

/**
 * One cart shared by the Amazon home page, every Amazon page and the header. It is kept for the
 * tab session (sessionStorage) so a refresh or a switch to another theme and back does not empty it.
 * The server and the first client render both see an empty cart, so hydration always matches.
 */
const KEY = "amz_cart_v1";
let ids: number[] = [];
let loaded = false;
const EMPTY: number[] = [];
const subs = new Set<() => void>();
/** What was added last, so the header can show an "Added to Cart" note. A new object per add. */
type Added = { ids: number[]; at: number };
const NO_ADD: Added = { ids: [], at: 0 };
let added: Added = NO_ADD;

function load() {
  if (loaded) return;
  loaded = true;
  try {
    const raw = window.sessionStorage.getItem(KEY);
    const v = raw ? JSON.parse(raw) : [];
    if (Array.isArray(v)) ids = v.filter((x): x is number => typeof x === "number");
  } catch { /* storage blocked or corrupt: start empty */ }
}
const emit = () => {
  try { window.sessionStorage.setItem(KEY, JSON.stringify(ids)); } catch { /* ignore */ }
  subs.forEach((f) => f());
};
const subscribe = (f: () => void) => {
  subs.add(f);
  if (!loaded) { load(); if (ids.length) queueMicrotask(() => subs.forEach((g) => g())); }
  return () => {
    subs.delete(f);
  };
};

export const cartActions = {
  toggle(id: number) {
    load();
    if (ids.includes(id)) ids = ids.filter((x) => x !== id);
    else { ids = [...ids, id]; added = { ids: [id], at: Date.now() }; }
    emit();
  },
  addMany(more: number[]) {
    load();
    const next = [...ids];
    const fresh = more.filter((m) => !next.includes(m));
    ids = [...next, ...fresh];
    if (fresh.length) added = { ids: fresh, at: Date.now() };
    emit();
  },
  remove(id: number) {
    load();
    ids = ids.filter((x) => x !== id);
    emit();
  },
  clear() {
    ids = [];
    emit();
  },
};

export function useCartAdded(): Added {
  return useSyncExternalStore(subscribe, () => added, () => NO_ADD);
}

export function useAmazonCart() {
  const list = useSyncExternalStore(subscribe, () => ids, () => EMPTY);
  return { ids: list, has: (id: number) => list.includes(id), ...cartActions };
}
