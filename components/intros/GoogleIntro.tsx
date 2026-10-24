"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useCallback, useState } from "react";
import { useApp } from "@/lib/AppContext";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { IntroShell, useIntroAudio, useAt, typingTimes, useElapsedCount, AudioCue } from "./IntroShell";

const BLUE = "#4285F4", RED = "#EA4335", YELLOW = "#FBBC05", GREEN = "#34A853";
const LOGO: [string, string][] = [["G", BLUE], ["o", RED], ["o", YELLOW], ["g", BLUE], ["l", GREEN], ["e", RED]];
// one colour per LETTER (spaces skipped), cycling the logo order, so every word starts on a new colour
const NAME_COLORS = [BLUE, RED, YELLOW, BLUE, GREEN, RED];
function nameColors(name: string): (string | undefined)[] {
  let n = 0;
  return name.split("").map((ch) => (ch === " " ? undefined : NAME_COLORS[n++ % NAME_COLORS.length]));
}
const SUFFIXES = ["portfolio", "full stack developer", "projects", "github", "resume"];

/**
 * Search flow: logo letters bounce in → query is typed with real key sounds →
 * suggestions drop down → Enter → loading bar → the result card.
 */
export function GoogleIntro({ onComplete }: { onComplete: () => void }) {
  const { playSound } = useApp();
  const { data: { profile } } = usePortfolioData();
  const query = profile.fullName.toLowerCase();

  // ── one timeline drives both picture and sound (seconds) ──
  const LOGO_START = 0.15, LOGO_STEP = 0.075;           // letters spring in
  const TYPE_START = 1.5;                                // first keystroke
  const keyTimes = typingTimes(query, TYPE_START);       // shared by text + key sounds
  const typedDone = keyTimes[keyTimes.length - 1] ?? TYPE_START;
  const ENTER = typedDone + 0.45;                        // Enter pressed
  const RESULTS = ENTER + 0.65;                          // results page paints
  const total = RESULTS + 2.2;

  const cues: AudioCue[] = [
    ...LOGO.map((_, i) => [LOGO_START + i * LOGO_STEP, "bubble"] as AudioCue),
    ...keyTimes.map((t, i) => [t, query[i] === " " ? "enter" : "key"] as AudioCue),
    [ENTER, "enter"],
    [RESULTS, "googleChime"],
  ];
  useIntroAudio(cues, RESULTS); // after the results paint nothing is cut when the visitor clicks through

  const typedCount = useElapsedCount(keyTimes);
  const typed = query.slice(0, typedCount);
  const [phase, setPhase] = useState<"home" | "loading" | "results">("home");
  useAt(ENTER, () => setPhase("loading"));
  useAt(RESULTS, () => setPhase("results"));

  // The intro now WAITS on the results page: the visitor clicks the result to enter the site.
  const [opening, setOpening] = useState(false);
  const open = useCallback(() => {
    if (opening) return;
    setOpening(true);
    playSound("click");
    setTimeout(onComplete, 520); // let the browser-style loading strip run before the page swaps
  }, [opening, playSound, onComplete]);

  const duration = total * 1000;
  const showSuggest = phase === "home" && typed.length >= 4;

  return (
    <IntroShell bg="#fff" fg="#202124" duration={duration} onComplete={onComplete} fallbackName={profile.fullName} auto={false}>
      {/* loading bar (multi-colour, like the browser progress strip) */}
      {(phase === "loading" || opening) && (
        <div className="absolute top-0 left-0 right-0 h-1 flex overflow-hidden">
          {[BLUE, RED, YELLOW, GREEN].map((c, i) => (
            <motion.span key={c} className="h-full flex-1" style={{ background: c, transformOrigin: "left" }}
              initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: i * 0.12, duration: 0.5, ease: "easeInOut" }} />
          ))}
        </div>
      )}

      <AnimatePresence mode="wait">
        {phase !== "results" ? (
          <motion.div key="home" className="w-full max-w-xl px-6" exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
            {/* wordmark */}
            <div className="flex justify-center mb-8 select-none" style={{ fontFamily: "'Product Sans', 'Google Sans', Arial, sans-serif", fontSize: "clamp(3.4rem, 14vw, 6rem)", fontWeight: 500, letterSpacing: "-0.04em" }}>
              {LOGO.map(([ch, color], i) => (
                <motion.span key={i} style={{ color, display: "inline-block" }}
                  initial={{ opacity: 0, y: -90, scale: 0.4, rotate: -14 }}
                  animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 380, damping: 13, delay: 0.15 + i * 0.075 }}>
                  {ch}
                </motion.span>
              ))}
            </div>

            {/* search box */}
            <motion.div className="relative"
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.5 }}>
              <div
                className="flex items-center gap-3 px-5 h-12 border bg-white"
                style={{
                  borderColor: showSuggest ? "transparent" : "#dfe1e5",
                  borderRadius: showSuggest ? "24px 24px 0 0" : 24,
                  boxShadow: showSuggest || typed ? "0 1px 6px rgba(32,33,36,.28)" : "none",
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#9aa0a6"><path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14"/></svg>
                <span className="flex-1 text-base text-[#202124]" style={{ fontFamily: "Arial, sans-serif" }}>
                  {typed}
                  <motion.span className="inline-block w-px h-5 align-middle ml-px bg-[#202124]" animate={{ opacity: [1, 0, 1] }} transition={{ repeat: Infinity, duration: 1 }} />
                </span>
              </div>

              {/* suggestions */}
              {showSuggest && (
                <motion.ul className="absolute left-0 right-0 bg-white rounded-b-3xl pb-3 pt-1 z-10" style={{ boxShadow: "0 4px 6px rgba(32,33,36,.28)", borderTop: "1px solid #e8eaed" }}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.12 }}>
                  {SUFFIXES.map((s, i) => (
                    <li key={s} className="flex items-center gap-3 px-5 h-9 text-[15px]" style={{ background: i === 0 && typed.length === query.length ? "#f1f3f4" : "transparent", fontFamily: "Arial, sans-serif" }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="#9aa0a6"><path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14"/></svg>
                      <span>{typed}<b>{typed.length === query.length ? ` ${s}` : ""}</b></span>
                    </li>
                  ))}
                </motion.ul>
              )}
            </motion.div>
          </motion.div>
        ) : (
          <motion.div key="results" className="w-full max-w-2xl px-6 self-start mt-[12vh]" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
            {/* search bar */}
            <div className="flex items-center gap-4 mb-3">
              <span className="text-2xl font-medium select-none" style={{ letterSpacing: "-0.04em" }}>
                {LOGO.map(([c, col], i) => <span key={i} style={{ color: col }}>{c}</span>)}
              </span>
              <div className="flex-1 h-11 rounded-full border border-[#dfe1e5] px-5 flex items-center text-[15px]" style={{ boxShadow: "0 1px 6px rgba(32,33,36,.18)", fontFamily: "Arial, sans-serif" }}>{query}</div>
            </div>
            {/* tabs */}
            <div className="flex items-center gap-5 text-[13px] text-[#5f6368] mb-3 border-b border-[#ebebeb] pl-[60px]" style={{ fontFamily: "Arial, sans-serif" }}>
              {["All", "Images", "Videos", "News", "More"].map((t, i) => (
                <span key={t} className="pb-2.5 -mb-px" style={{ color: i === 0 ? "#1a73e8" : undefined, borderBottom: i === 0 ? "3px solid #1a73e8" : "3px solid transparent", fontWeight: i === 0 ? 500 : 400 }}>{t}</span>
              ))}
            </div>
            <p className="text-[13px] text-[#70757a] mb-5 pl-[60px]" style={{ fontFamily: "Arial, sans-serif" }}>About 1 result (0.38 seconds)</p>

            {/* the result — a real, focusable link */}
            <div className="pl-[60px]">
              <button
                type="button"
                onClick={open}
                disabled={opening}
                className="group relative block w-full text-left rounded-lg -mx-3 px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-[#1a73e8] cursor-pointer"
                aria-label={`Open ${profile.fullName}'s portfolio`}
              >
                {/* gentle pulse that invites the click */}
                {!opening && (
                  <motion.span
                    aria-hidden
                    className="absolute inset-0 rounded-lg pointer-events-none"
                    style={{ border: "2px solid #4285F4" }}
                    initial={{ opacity: 0, scale: 1 }}
                    animate={{ opacity: [0, 0.5, 0], scale: [1, 1.03, 1.06] }}
                    transition={{ delay: 1.0, duration: 1.6, repeat: Infinity, repeatDelay: 0.6, ease: "easeOut" }}
                  />
                )}
                <div className="flex items-center gap-3 text-sm mb-1.5" style={{ fontFamily: "Arial, sans-serif" }}>
                  <span className="w-[26px] h-[26px] rounded-full grid place-items-center text-white text-xs font-bold shrink-0" style={{ background: BLUE }}>{profile.firstName[0]}</span>
                  <div className="min-w-0">
                    <p className="text-[#202124] leading-tight text-[14px]">{profile.firstName}&apos;s Portfolio</p>
                    <p className="text-xs text-[#4d5156] leading-tight truncate">https://portfolio.dev › {profile.firstName.toLowerCase()}</p>
                  </div>
                </div>
                <h2 className="text-[clamp(1.25rem,4.2vw,1.55rem)] leading-snug mb-1 group-hover:underline decoration-2 underline-offset-2" style={{ color: "#1a0dab", fontFamily: "Arial, sans-serif" }}>
                  {profile.fullName.split("").map((ch, i) => (
                    <motion.span key={i} style={{ color: nameColors(profile.fullName)[i], display: "inline-block", whiteSpace: "pre" }}
                      initial={{ opacity: 0, y: -14, scale: 0.6 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ type: "spring", stiffness: 420, damping: 16, delay: 0.1 + i * 0.03 }}>{ch}</motion.span>
                  ))}
                </h2>
                <p className="text-[14px] text-[#4d5156] leading-relaxed" style={{ fontFamily: "Arial, sans-serif" }}>{profile.role}. {profile.tagline}</p>
              </button>

              {/* sitelinks, like a real result — all open the same page */}
              <div className="flex flex-wrap gap-x-5 gap-y-1 mt-1 text-[14px]" style={{ fontFamily: "Arial, sans-serif", color: "#1a0dab" }}>
                {["Projects", "Experience", "Skills", "Contact"].map((l) => (
                  <button key={l} type="button" onClick={open} className="hover:underline cursor-pointer">{l}</button>
                ))}
              </div>
            </div>

            {/* call to action */}
            <motion.p
              className="mt-8 pl-[60px] text-[13px] flex items-center gap-2"
              style={{ color: "#5f6368", fontFamily: "Arial, sans-serif" }}
              initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.0, duration: 0.5 }}
            >
              <motion.span aria-hidden animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 1.2 }}>👆</motion.span>
              Click the result to open the portfolio
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </IntroShell>
  );
}
