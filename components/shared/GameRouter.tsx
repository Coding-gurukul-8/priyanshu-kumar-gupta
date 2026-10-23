"use client";

import { AnimatePresence } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { BugSquashGame } from "./BugSquashGame";
import { DinoGame, BingeRunGame } from "./games/RunnerGames";
import { BreakoutGame } from "./games/BreakoutGame";

/**
 * One game per company, chosen by the active theme:
 *   Google → Chrome Dino · Apple → Breakout (Wozniak) · Netflix → Binge Run
 *   everything else → the original Bug Squash.
 */
export function GameRouter() {
  const { company, gameOpen, closeGame } = useApp();

  return (
    <>
      <AnimatePresence>
        {gameOpen && company === "google" && <DinoGame key="dino" onClose={closeGame} />}
        {gameOpen && company === "apple" && <BreakoutGame key="breakout" onClose={closeGame} />}
        {gameOpen && company === "netflix" && <BingeRunGame key="binge" onClose={closeGame} />}
      </AnimatePresence>
      {company !== "google" && company !== "apple" && company !== "netflix" && <BugSquashGame />}
    </>
  );
}
