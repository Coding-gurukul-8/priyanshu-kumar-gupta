"use client";

import { AnimatePresence } from "framer-motion";
import { AppProvider, useApp } from "@/lib/AppContext";
import { PortfolioDataProvider } from "@/lib/PortfolioDataContext";
import { DetailProvider } from "@/lib/DetailContext";
import { DetailModal } from "@/components/shared/DetailModal";
import { ThemeShell } from "@/components/ThemeShell";
import { Selector } from "@/components/Selector";
import { IntroRouter } from "@/components/IntroRouter";
import { SiteRouter } from "@/components/SiteRouter";
import { GameRouter } from "@/components/shared/GameRouter";
import { DraftBanner } from "@/components/shared/ExtraSections";
import { MuteToggle } from "@/components/shared/MuteToggle";

function Shell() {
  const { stage } = useApp();

  return (
    <ThemeShell>
      {stage !== "site" && <MuteToggle />}
      <AnimatePresence>
        {stage === "select" && <Selector key="selector" />}
      </AnimatePresence>
      <IntroRouter />
      <SiteRouter />
      <GameRouter />
      <DetailModal />
      <DraftBanner />
    </ThemeShell>
  );
}

export default function Home() {
  return (
    <PortfolioDataProvider>
      <AppProvider>
        <DetailProvider>
          <Shell />
        </DetailProvider>
      </AppProvider>
    </PortfolioDataProvider>
  );
}
