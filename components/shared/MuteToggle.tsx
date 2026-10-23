"use client";

import { motion } from "framer-motion";
import { useApp } from "@/lib/AppContext";

export function MuteToggle() {
  const { muted, toggleMute } = useApp();
  return (
    <motion.button
      type="button"
      onClick={toggleMute}
      aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
      className="fixed top-4 right-4 z-[300] w-10 h-10 rounded-full flex items-center justify-center text-base border"
      style={{
        background: "rgba(255,255,255,0.08)",
        borderColor: "rgba(255,255,255,0.16)",
        backdropFilter: "blur(8px)",
        color: "#fff",
      }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.92 }}
    >
      {muted ? "🔇" : "🔊"}
    </motion.button>
  );
}
