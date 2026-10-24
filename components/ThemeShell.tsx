"use client";

import { useEffect } from "react";
import { useApp } from "@/lib/AppContext";
import { CompanyId } from "@/lib/types";

const themeMap: Record<CompanyId | "select", string> = {
  select: "select",
  google: "google",
  apple: "apple",
  amazon: "amazon",
  netflix: "netflix",
  meta: "meta",
  adobe: "adobe",
  classic: "classic",
};

export function ThemeShell({ children }: { children: React.ReactNode }) {
  const { company, stage } = useApp();

  useEffect(() => {
    const key = stage === "site" && company ? company : "select";
    document.documentElement.setAttribute("data-theme", themeMap[key]);
  }, [company, stage]);

  return <>{children}</>;
}
