"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { IntroShell, useIntroAudio, useAt, typingTimes, useElapsedCount, AudioCue } from "./IntroShell";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Terminal boot on a single timeline: a command is typed (visible keys == key sounds),
 * the boot log prints one line per beep, a 10-step progress bar clicks in lockstep with
 * its fill, a bell dings the instant the monogram resolves.
 */
export function ClassicIntro({ onComplete }: { onComplete: () => void }) {
  const { data: { profile, projects, skills } } = usePortfolioData();

  const initials = profile.fullName.split(/\s+/).filter(Boolean).map((w) => w[0]).join("").slice(0, 3).toUpperCase();
  const command = `boot portfolio --user ${profile.firstName.toLowerCase()}`;
  const lines = [
    "loading kernel modules",
    "loading profile",
    `mounting /projects (${projects.length})`,
    `compiling ${skills.length} skill group${skills.length === 1 ? "" : "s"}`,
    "warming up animations",
    "checking caffeine levels",
  ];

  // ── timeline (seconds) ──
  const cmdTimes = typingTimes(command, 0.35, { fast: 0.032, jitter: 0.032, wordPause: 0.08 });
  const ENTER = (cmdTimes[cmdTimes.length - 1] ?? 0.4) + 0.2;
  const logTimes = lines.map((_, i) => ENTER + 0.22 + i * 0.15);
  const barStart = logTimes[logTimes.length - 1] + 0.25;
  const barTimes = Array.from({ length: 10 }, (_, i) => barStart + i * 0.045);
  const BELL = barTimes[9] + 0.15;
  const total = BELL + 2.3;

  const cues: AudioCue[] = [
    ...cmdTimes.map((t, i) => [t, command[i] === " " ? "enter" : "typewriter"] as AudioCue),
    [ENTER, "carriage"],
    ...logTimes.map((t) => [t, "bootBeep"] as AudioCue),
    ...barTimes.map((t) => [t, "click"] as AudioCue),
    [BELL, "bell"],
  ];
  useIntroAudio(cues, total);

  const cmd = command.slice(0, useElapsedCount(cmdTimes));
  const log = lines.slice(0, useElapsedCount(logTimes));
  const progress = useElapsedCount(barTimes);
  const [mono, setMono] = useState(false);
  useAt(BELL, () => setMono(true));

  return (
    <IntroShell bg="#121018" duration={total * 1000} onComplete={onComplete} fallbackName={profile.fullName}>
      {/* scanlines */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.07]" style={{ background: "repeating-linear-gradient(0deg, #fff 0 1px, transparent 1px 3px)" }} />

      <motion.div
        className="w-full max-w-lg px-6 font-mono text-[13px] sm:text-sm leading-relaxed"
        animate={mono ? { opacity: 0, scale: 0.96, filter: "blur(6px)" } : { opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <p style={{ color: "#FF6B5B" }}>
          <span className="text-white/40">$ </span>
          {cmd}
          <motion.span className="inline-block w-2 h-4 align-middle ml-0.5 bg-[#FF6B5B]" animate={{ opacity: [1, 0, 1] }} transition={{ repeat: Infinity, duration: 0.9 }} />
        </p>
        {log.map((l, i) => (
          <p key={i} className="text-white/70">
            <span className="text-white/30">[{(0.02 + i * 0.37).toFixed(2).padStart(5, " ")}]</span> <span className="text-[#4ade80]">[ ok ]</span> {l}
          </p>
        ))}
        {progress > 0 && (
          <p className="text-white/70 mt-1">
            <span style={{ color: "#FF6B5B" }}>{"█".repeat(progress)}</span>
            <span className="text-white/20">{"░".repeat(10 - progress)}</span> {progress * 10}%
          </p>
        )}
      </motion.div>

      {mono && (
        <motion.div className="absolute text-center" initial={{ opacity: 0, scale: 0.7, filter: "blur(10px)" }} animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }} transition={{ duration: 0.9, ease: EASE }}>
          <span className="font-display font-bold block" style={{ fontSize: "clamp(4rem, 16vw, 7rem)", color: "#FF6B5B", textShadow: "0 0 40px rgba(255,107,91,0.45)" }}>
            {initials}
          </span>
          <motion.p className="text-white font-display font-semibold mt-1" style={{ fontSize: "clamp(1.1rem, 4vw, 1.6rem)" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }}>
            {profile.fullName}
          </motion.p>
          <motion.p className="text-white/55 text-xs sm:text-sm tracking-[0.3em] uppercase mt-1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
            {profile.role}
          </motion.p>
          <motion.p className="font-mono text-xs mt-4" style={{ color: "#FF6B5B" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.0 }}>
            guest@{profile.firstName.toLowerCase()}:~$ <span className="text-white/50">welcome</span>
          </motion.p>
        </motion.div>
      )}
    </IntroShell>
  );
}
