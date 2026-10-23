"use client";

import { ReactNode, useEffect } from "react";
import { motion } from "framer-motion";

/** Common modal frame for the per-company games. Esc / backdrop / ✕ closes. */
export function GameShell({
  title,
  subtitle,
  onClose,
  accent = "var(--accent)",
  maxWidth = 680,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  accent?: string;
  maxWidth?: number;
  children: ReactNode;
  footer?: ReactNode;
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[400] flex items-center justify-center p-3 sm:p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        role="dialog"
        aria-label={title}
        className="relative w-full rounded-[var(--radius)] border p-4 sm:p-5"
        style={{ maxWidth, background: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow)", color: "var(--text)" }}
        initial={{ y: 24, scale: 0.97, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: 16, scale: 0.98, opacity: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <h3 className="font-display font-bold text-lg leading-tight" style={{ color: accent }}>{title}</h3>
            {subtitle && <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close game"
            className="w-8 h-8 rounded-full border flex items-center justify-center text-sm shrink-0"
            style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}
          >
            ✕
          </button>
        </div>
        {children}
        {footer && <div className="mt-3 text-xs" style={{ color: "var(--text-muted)" }}>{footer}</div>}
      </motion.div>
    </motion.div>
  );
}
