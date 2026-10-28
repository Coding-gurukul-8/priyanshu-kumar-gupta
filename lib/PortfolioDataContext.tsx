"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from "react";
import {
  DRAFT_KEY,
  clearDraft,
  getDefault,
  loadPublished,
  mergeData,
  readDraft,
  writeDraft,
  PortfolioData,
} from "./portfolioStore";

interface CtxValue {
  data: PortfolioData;
  /** true when this browser is showing an unpublished draft from /edit or the Design Studio */
  hasDraft: boolean;
  discardDraft: () => void;
  /** Replace the data and keep it as this browser's draft (saved a moment later). */
  setData: (next: PortfolioData) => void;
  /** true when the browser refused to store the draft (very large pictures) */
  saveFailed: boolean;
}

const Ctx = createContext<CtxValue>({
  data: getDefault(),
  hasDraft: false,
  discardDraft: () => {},
  setData: () => {},
  saveFailed: false,
});

export function PortfolioDataProvider({ children }: { children: ReactNode }) {
  const [data, setDataState] = useState<PortfolioData>(getDefault);
  const [hasDraft, setHasDraft] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const published = useRef<PortfolioData | null>(null);
  const dirty = useRef(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const pub = await loadPublished();
      const draft = readDraft();
      if (!alive) return;
      published.current = pub;
      setDataState(draft ? mergeData(pub, draft) : pub);
      setHasDraft(!!draft);
    })();
    return () => {
      alive = false;
    };
  }, []);

  // another tab (the /edit page) saved a draft: show it here right away
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== DRAFT_KEY || !published.current) return;
      const draft = readDraft();
      dirty.current = false;
      setDataState(draft ? mergeData(published.current, draft) : published.current);
      setHasDraft(!!draft);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // changes made here (Design Studio) are saved as the draft shortly after you stop dragging
  useEffect(() => {
    if (!dirty.current) return;
    const t = setTimeout(() => {
      dirty.current = false;
      setSaveFailed(!writeDraft(data));
    }, 350);
    return () => clearTimeout(t);
  }, [data]);

  const setData = useCallback((next: PortfolioData) => {
    dirty.current = true;
    setDataState(next);
    setHasDraft(true);
  }, []);

  const discardDraft = useCallback(() => {
    clearDraft();
    dirty.current = false;
    loadPublished().then((d) => {
      published.current = d;
      setDataState(d);
      setHasDraft(false);
    });
  }, []);

  return (
    <Ctx.Provider value={{ data, hasDraft, discardDraft, setData, saveFailed }}>{children}</Ctx.Provider>
  );
}

export function usePortfolioData() {
  return useContext(Ctx);
}
