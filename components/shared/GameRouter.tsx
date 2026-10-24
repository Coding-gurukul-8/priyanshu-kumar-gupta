"use client";

import { AnimatePresence } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import { BugSquashGame } from "./BugSquashGame";
import { DinoGame, BingeRunGame } from "./games/RunnerGames";
import { PrimeDashGame } from "./games/PrimeDashGame";
import { BreakoutGame } from "./games/BreakoutGame";

/**
 * One game per company, chosen by the active theme:
 *   Google → Chrome Dino · Apple → Breakout (Wozniak) · Netflix → Binge Run · Amazon → Prime Dash
 *   everything else → the original Bug Squash.
 */
export function GameRouter() {
  const { company, gameOpen, closeGame } = useApp();

  return (
    <>
      <AnimatePresence>
        {gameOpen && company === "google" && <DinoGame key="dino" onClose={closeGame} />}
        {gameOpen && company === "apple" && <BreakoutGame key="breakout" onClose={closeGame} />}
        {gameOpen && company === "amazon" && <PrimeDashGame key="primedash" onClose={closeGame} />}
        {gameOpen && company === "netflix" && <BingeRunGame key="binge" onClose={closeGame} />}
      </AnimatePresence>
      {company !== "google" && company !== "apple" && company !== "netflix" && company !== "amazon" && <BugSquashGame />}
    </>
  );
}
