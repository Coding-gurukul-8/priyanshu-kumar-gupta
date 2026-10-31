"use client";

import { createContext, ReactNode, useCallback, useContext, useRef, useState } from "react";
import { useApp } from "@/lib/AppContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import type { Design } from "@/lib/design";
import type { CompanyId, SitePage } from "@/lib/types";

export type StudioTab = "style" | "backdrop" | "elements" | "layers" | "add" | "fx" | "more";

export interface Picked { el: HTMLElement; selector: string; label: string }

interface StudioCtx {
  open: boolean;
  setOpen: (b: boolean) => void;
  tab: StudioTab;
  setTab: (t: StudioTab) => void;
  picking: boolean;
  setPicking: (b: boolean) => void;
  picked: Picked | null;
  setPicked: (p: Picked | null) => void;
  /** the layer being arranged on the page */
  layerSel: string | null;
  setLayerSel: (id: string | null) => void;
  design: Design;
  theme: CompanyId | null;
  page: SitePage;
  /** Save a new design. Calls with the same `group` within a second share one undo step (slider drags). */
  commit: (next: Design, group?: string) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

const Ctx = createContext<StudioCtx | null>(null);

export function StudioProvider({ children }: { children: ReactNode }) {
  const { company, page, stage } = useApp();
  const { data, setData } = usePortfolioData();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<StudioTab>("style");
  const [picking, setPicking] = useState(false);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [layerSel, setLayerSel] = useState<string | null>(null);
  const [hist, setHist] = useState({ p: 0, f: 0 });
  const past = useRef<Design[]>([]);
  const future = useRef<Design[]>([]);
  const last = useRef({ group: "", at: 0 });
  const design = data.design;

  const commit = useCallback((next: Design, group = "") => {
    const now = Date.now();
    if (!(group && group === last.current.group && now - last.current.at < 1000)) {
      past.current.push(design);
      if (past.current.length > 80) past.current.shift();
    }
    last.current = { group, at: now };
    future.current = [];
    setData({ ...data, design: next });
    setHist({ p: past.current.length, f: future.current.length });
  }, [data, design, setData]);

  const undo = useCallback(() => {
    const prev = past.current.pop();
    if (!prev) return;
    future.current.push(design);
    last.current = { group: "", at: 0 };
    setData({ ...data, design: prev });
    setHist({ p: past.current.length, f: future.current.length });
  }, [data, design, setData]);

  const redo = useCallback(() => {
    const nxt = future.current.pop();
    if (!nxt) return;
    past.current.push(design);
    last.current = { group: "", at: 0 };
    setData({ ...data, design: nxt });
    setHist({ p: past.current.length, f: future.current.length });
  }, [data, design, setData]);

  return (
    <Ctx.Provider value={{
      open, setOpen, tab, setTab, picking, setPicking, picked, setPicked, layerSel, setLayerSel, design,
      theme: stage === "site" ? company : null, page,
      commit, undo, redo, canUndo: hist.p > 0, canRedo: hist.f > 0,
    }}>{children}</Ctx.Provider>
  );
}

export function useStudio() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStudio must be used inside StudioProvider");
  return c;
}
