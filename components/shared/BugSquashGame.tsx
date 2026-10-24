"use client";

import { useApp } from "@/lib/AppContext";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";

interface Target {
  id: number;
  isBug: boolean;
  x: number;
  y: number;
}

const GAME_SECONDS = 20;

export function BugSquashGame() {
  const { gameOpen, closeGame, playSound } = useApp();
  const fieldRef = useRef<HTMLDivElement>(null);
  const [targets, setTargets] = useState<Target[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_SECONDS);
  const [running, setRunning] = useState(false);
  const [ended, setEnded] = useState(false);

  const spawnTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tickInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const idRef = useRef(0);
  const runningRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (spawnTimeout.current) clearTimeout(spawnTimeout.current);
    if (tickInterval.current) clearInterval(tickInterval.current);
  }, []);

  const spawnRef = useRef<() => void>(() => {});
  const spawn = useCallback(() => {
    if (!runningRef.current) return;
    const field = fieldRef.current;
    if (field) {
      const rect = field.getBoundingClientRect();
      const size = 46;
      const maxX = Math.max(rect.width - size, 0);
      const maxY = Math.max(rect.height - size, 0);
      const isBug = Math.random() > 0.28;
      const id = ++idRef.current;
      setTargets((t) => [
        ...t,
        { id, isBug, x: Math.random() * maxX, y: Math.random() * maxY },
      ]);
      setTimeout(() => {
        setTargets((t) => t.filter((tg) => tg.id !== id));
      }, 1300);
    }
    spawnTimeout.current = setTimeout(() => spawnRef.current(), 480 + Math.random() * 320);
  }, []);
  useEffect(() => { spawnRef.current = spawn; }, [spawn]);

  const start = useCallback(() => {
    clearTimers();
    setScore(0);
    setCombo(0);
    setTimeLeft(GAME_SECONDS);
    setEnded(false);
    setTargets([]);
    setRunning(true);
    runningRef.current = true;
    spawn();
    tickInterval.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearTimers();
          runningRef.current = false;
          setRunning(false);
          setEnded(true);
          setTargets([]);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  }, [clearTimers, spawn]);

  const hit = useCallback(
    (target: Target) => {
      setTargets((t) => t.filter((tg) => tg.id !== target.id));
      if (target.isBug) {
        setCombo((c) => {
          const nc = c + 1;
          setScore((s) => s + 10 + Math.min(nc, 5) * 2);
          return nc;
        });
        playSound("click");
      } else {
        setCombo(0);
        setScore((s) => Math.max(0, s - 15));
        playSound("pop");
      }
    },
    [playSound]
  );

  useEffect(() => {
    if (!gameOpen) {
      clearTimers();
      runningRef.current = false;
      const t = setTimeout(() => setRunning(false), 0);
      return () => { clearTimeout(t); clearTimers(); };
    }
    return () => clearTimers();
  }, [gameOpen, clearTimers]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeGame();
    }
    if (gameOpen) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [gameOpen, closeGame]);

  const resultMsg =
    score >= 220
      ? "Senior bug squasher. Ship it."
      : score >= 120
      ? "Solid debugging speed."
      : "Keep practicing — the bugs are winning.";

  return (
    <AnimatePresence>
      {gameOpen && (
        <motion.div
          className="fixed inset-0 z-[400] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={closeGame}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            className="relative w-full max-w-md rounded-[var(--radius)] border p-6 font-body"
            style={{
              background: "var(--surface)",
              borderColor: "var(--border)",
              boxShadow: "var(--shadow)",
              color: "var(--text)",
            }}
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 10 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
          >
            <button
              onClick={closeGame}
              aria-label="Close game"
              className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center"
              style={{ background: "var(--bg)" }}
            >
              ✕
            </button>
            <h3 className="font-display font-bold text-xl mb-1">
              Bug Squash
            </h3>
            <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>
              Click the 🐛 bugs for points. Avoid the ✗ crashes.
            </p>
            <div className="flex justify-between text-sm font-bold mb-2">
              <span>
                Score: {score}{" "}
                {combo > 1 && (
                  <span style={{ color: "var(--accent)" }}>
                    ×{Math.min(combo, 5)}
                  </span>
                )}
              </span>
              <span>{timeLeft}s</span>
            </div>
            <div
              className="h-1.5 rounded-full overflow-hidden mb-4"
              style={{ background: "var(--bg)" }}
            >
              <motion.div
                className="h-full"
                style={{ background: "var(--accent)" }}
                animate={{ width: `${(timeLeft / GAME_SECONDS) * 100}%` }}
                transition={{ duration: 1, ease: "linear" }}
              />
            </div>
            <div
              ref={fieldRef}
              className="relative h-64 rounded-xl overflow-hidden border mb-4"
              style={{ background: "var(--bg)", borderColor: "var(--border)" }}
            >
              <AnimatePresence>
                {targets.map((t) => (
                  <motion.button
                    key={t.id}
                    type="button"
                    onClick={() => hit(t)}
                    aria-label={t.isBug ? "Bug" : "Crash"}
                    className="absolute w-11 h-11 rounded-full flex items-center justify-center text-xl border"
                    style={{
                      left: t.x,
                      top: t.y,
                      background: t.isBug
                        ? "var(--surface-2)"
                        : "rgba(229,9,20,0.18)",
                      borderColor: "var(--border)",
                    }}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 420, damping: 20 }}
                    whileTap={{ scale: 0.7 }}
                  >
                    {t.isBug ? "🐛" : "✗"}
                  </motion.button>
                ))}
              </AnimatePresence>
              {!running && !ended && (
                <div
                  className="absolute inset-0 flex items-center justify-center text-sm"
                  style={{ color: "var(--text-muted)" }}
                >
                  Press start to begin
                </div>
              )}
            </div>
            {ended && (
              <p className="text-sm font-semibold mb-3">
                Final score: {score} — {resultMsg}
              </p>
            )}
            <button
              onClick={start}
              className="w-full py-3 rounded-[var(--radius)] font-bold"
              style={{ background: "var(--accent)", color: "var(--accent-contrast)" }}
            >
              {ended ? "Play again" : running ? "Restart" : "Start"}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
