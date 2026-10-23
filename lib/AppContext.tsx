"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  ReactNode,
} from "react";
import { CompanyId, Stage } from "./types";
import { useSound, SoundType } from "./useSound";
import { unlockAudio } from "./soundEngine";

interface AppContextValue {
  stage: Stage;
  company: CompanyId | null;
  selectCompany: (id: CompanyId) => void;
  finishIntro: () => void;
  switchCompany: () => void;
  gameOpen: boolean;
  openGame: () => void;
  closeGame: () => void;
  muted: boolean;
  toggleMute: () => void;
  playSound: (type: SoundType) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [stage, setStage] = useState<Stage>("select");
  const [company, setCompany] = useState<CompanyId | null>(null);
  const [gameOpen, setGameOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const playSound = useSound(muted);

  const selectCompany = useCallback((id: CompanyId) => {
    unlockAudio(); // this click is the user gesture browsers require before audio
    setCompany(id);
    setStage("intro");
  }, []);

  const finishIntro = useCallback(() => {
    setStage("site");
  }, []);

  const switchCompany = useCallback(() => {
    setStage("select");
    setCompany(null);
    setGameOpen(false);
  }, []);

  const openGame = useCallback(() => setGameOpen(true), []);
  const closeGame = useCallback(() => setGameOpen(false), []);
  const toggleMute = useCallback(() => setMuted((m) => !m), []);

  return (
    <AppContext.Provider
      value={{
        stage,
        company,
        selectCompany,
        finishIntro,
        switchCompany,
        gameOpen,
        openGame,
        closeGame,
        muted,
        toggleMute,
        playSound,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
