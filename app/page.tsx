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
import { StudioProvider } from "@/components/studio/StudioContext";
import { DesignRuntime } from "@/components/studio/DesignRuntime";
import { DesignStudio } from "@/components/studio/DesignStudio";
import { StudioBoot } from "@/components/studio/EditBar";
import { DesignLayers } from "@/components/studio/DesignLayers";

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
      <DesignRuntime />
      <DesignStudio />
      <DesignLayers />
      <StudioBoot />
    </ThemeShell>
  );
}

export default function Home() {
  return (
    <PortfolioDataProvider>
      <AppProvider>
        <DetailProvider>
          <StudioProvider>
            <Shell />
          </StudioProvider>
        </DetailProvider>
      </AppProvider>
    </PortfolioDataProvider>
  );
}
