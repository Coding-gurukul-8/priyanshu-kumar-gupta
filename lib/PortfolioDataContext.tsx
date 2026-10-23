"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import {
  clearDraft,
  getDefault,
  loadPublished,
  mergeData,
  readDraft,
  PortfolioData,
} from "./portfolioStore";

interface CtxValue {
  data: PortfolioData;
  /** true when this browser is showing an unpublished draft from /edit */
  hasDraft: boolean;
  discardDraft: () => void;
}

const Ctx = createContext<CtxValue>({
  data: getDefault(),
  hasDraft: false,
  discardDraft: () => {},
});

export function PortfolioDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PortfolioData>(getDefault);
  const [hasDraft, setHasDraft] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const published = await loadPublished();
      const draft = readDraft();
      if (!alive) return;
      setData(draft ? mergeData(published, draft) : published);
      setHasDraft(!!draft);
    })();
    return () => {
      alive = false;
    };
  }, []);

  const discardDraft = useCallback(() => {
    clearDraft();
    loadPublished().then((d) => {
      setData(d);
      setHasDraft(false);
    });
  }, []);

  return (
    <Ctx.Provider value={{ data, hasDraft, discardDraft }}>{children}</Ctx.Provider>
  );
}

export function usePortfolioData() {
  return useContext(Ctx);
}
