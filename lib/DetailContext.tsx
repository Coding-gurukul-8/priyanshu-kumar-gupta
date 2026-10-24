"use client";

import { ReactNode, createContext, useCallback, useContext, useMemo, useState } from "react";

export type Detail = { kind: "education"; index: number } | { kind: "project"; id: number } | null;

interface DetailValue {
  detail: Detail;
  openEducation: (index: number) => void;
  openProject: (id: number) => void;
  closeDetail: () => void;
}

const Ctx = createContext<DetailValue | null>(null);

export function DetailProvider({ children }: { children: ReactNode }) {
  const [detail, setDetail] = useState<Detail>(null);
  const openEducation = useCallback((index: number) => setDetail({ kind: "education", index }), []);
  const openProject = useCallback((id: number) => setDetail({ kind: "project", id }), []);
  const closeDetail = useCallback(() => setDetail(null), []);
  const value = useMemo(() => ({ detail, openEducation, openProject, closeDetail }), [detail, openEducation, openProject, closeDetail]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useDetail() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useDetail must be used within DetailProvider");
  return v;
}
