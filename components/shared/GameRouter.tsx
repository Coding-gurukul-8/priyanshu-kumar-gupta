"use client";

import { AnimatePresence } from "framer-motion";
import { useApp } from "@/lib/AppContext";
import dynamic from "next/dynamic";
import { BugSquashGame } from "./BugSquashGame";

/* Games load on first open, so they stay out of the first-load bundle (faster on phones). */
const DinoGame = dynamic(() => import("./games/RunnerGames").then((m) => m.DinoGame));
const BingeRunGame = dynamic(() => import("./games/RunnerGames").then((m) => m.BingeRunGame));
const PrimeDashGame = dynamic(() => import("./games/PrimeDashGame").then((m) => m.PrimeDashGame));
const BreakoutGame = dynamic(() => import("./games/BreakoutGame").then((m) => m.BreakoutGame));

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
