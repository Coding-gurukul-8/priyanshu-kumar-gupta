"use client";

import { motion, AnimatePresence, animate } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { usePortfolioData } from "@/lib/PortfolioDataContext";
import { IntroShell, useIntroAudio, useElapsedCount } from "./IntroShell";
import { useLite } from "@/lib/useLite";

const EASE = [0.16, 1, 0.3, 1] as const;

/* ── one clock (seconds) ─────────────────────────────────────────────────── */
const DROP = 0.1, DROP_LEN = 0.95;
const T = {
  hit1: DROP + DROP_LEN * 0.5,   // main impact
  hit2: DROP + DROP_LEN * 0.82,  // bounce
  hit3: DROP + DROP_LEN * 0.92,  // settle
  tape: 1.2,                     // tape starts peeling
  flaps: 2.0,                    // flaps open
  rise: 2.3,                     // package rises
  delivered: 3.05,               // rise ends → ding-dong + badge
};
const TOTAL = 5.2;

// Amazon's own delivery tracker: Ordered → Shipped → Out for delivery → Delivered.
// The bar and the labels run on the same clock as the box, so "Delivered" lands with the ding.
const STEP_AT = [0.15, T.hit1 + 0.1, T.rise, T.delivered];
const STEP_LABEL = ["Ordered", "Shipped", "Out for delivery", "Delivered"];
const TRACK = { from: 0.1, to: T.delivered };
const TRACK_TIMES = [0, (T.hit1 - TRACK.from) / (TRACK.to - TRACK.from), (T.rise - TRACK.from) / (TRACK.to - TRACK.from), 1];
const TRACK_FILL = [0.04, 0.34, 0.67, 1];
const GREEN = "#067D62";

/**
 * The stage is cropped to the carton instead of the old 400x320 canvas, so the box fills it. The old
 * canvas was mostly empty margin (the carton is 220 of 400 units wide), which made the box look shrunk.
 * Crop: x 70..330, y 20..300. The width is limited by the screen width AND height, so it never grows
 * into the tracker above or the caption below, on a phone, a laptop or a short window.
 */
const VB = "70 20 260 280";
const STAGE_W = "min(96vw, 66vh, 640px)";
const STAGE_ASPECT = "260 / 280";

// barcode bars (deterministic)
const BARS = Array.from({ length: 34 }, (_, i) => ({ x: i * 2.2, w: 0.8 + ((i * 7) % 5) * 0.35 }));

/**
 * A box flap that is actually HINGED to the carton. It rotates about the box's own top edge
 * (the slanted edge where the lid meets the side wall), not about a floating point — so the
 * hinge line never leaves the box. The rotation is applied as an exact affine map that keeps
 * every point on the hinge fixed:  x' = hx + d·cosφ,  y' = y − d·sinφ  (d = distance from hinge).
 * Past 90° the flap shows its inner face; a shade deepens as it turns away from the light.
 * Written straight to the DOM from one animation — no filters, so it stays smooth.
 */
const HINGE_K = 16 / 30; // the top edge leans 16 units over 30 units of depth
const HL = 106 + 100 * HINGE_K; // left hinge:  x = HL - K·y
const HR = 294 - 100 * HINGE_K; // right hinge: x = HR + K·y
function HingedFlap({ side, delay, openDeg }: { side: "L" | "R"; delay: number; openDeg: number }) {
  const g = useRef<SVGGElement>(null);
  const inner = useRef<SVGGElement>(null);
  const outer = useRef<SVGGElement>(null);
  const shade = useRef<SVGPolygonElement>(null);
  const left = side === "L";
  const pts = left ? "106,100 200,100 200,130 90,130" : "294,100 200,100 200,130 310,130";

  useEffect(() => {
    const apply = (deg: number) => {
      const r = (deg * Math.PI) / 180, c = Math.cos(r), sn = Math.sin(r), k = HINGE_K;
      const m = left
        ? [c, -sn, -k * (1 - c), 1 - k * sn, HL * (1 - c), HL * sn]
        : [c, sn, k * (1 - c), 1 - k * sn, HR * (1 - c), -HR * sn];
      g.current?.setAttribute("transform", `matrix(${m.map((v) => v.toFixed(4)).join(" ")})`);
      const back = deg > 90;
      outer.current?.setAttribute("visibility", back ? "hidden" : "visible");
      inner.current?.setAttribute("visibility", back ? "visible" : "hidden");
      shade.current?.setAttribute("opacity", String(Math.min(0.34, Math.abs(sn) * 0.3)));
    };
    apply(0);
    const ctl = animate(0, openDeg, { delay, duration: 0.55, ease: [0.34, 1.2, 0.64, 1], onUpdate: apply });
    return () => ctl.stop();
  }, [left, delay, openDeg]);

  return (
    <g ref={g}>
      {/* outer (top) face */}
      <g ref={outer}>
        <polygon points={pts} fill={left ? "url(#amTopL)" : "url(#amTopR)"} stroke="#8a5f2c" strokeWidth=".7" strokeLinejoin="round" />
        {[108, 116, 124].map((y) => (
          <line key={y} x1={left ? 98 : 202} x2={left ? 198 : 302} y1={y} y2={y} stroke="#6b4720" strokeOpacity=".08" />
        ))}
        <line x1="200" x2="200" y1="100" y2="130" stroke="#f5deb0" strokeOpacity=".5" strokeWidth=".8" />
      </g>
      {/* inner face (seen once the flap passes vertical) */}
      <g ref={inner} visibility="hidden">
        <polygon points={pts} fill="url(#amFlapIn)" stroke="#6f4a20" strokeWidth=".7" strokeLinejoin="round" />
        {[108, 116, 124].map((y) => (
          <line key={y} x1={left ? 98 : 202} x2={left ? 198 : 302} y1={y} y2={y} stroke="#3c260c" strokeOpacity=".12" />
        ))}
      </g>
      <polygon ref={shade} points={pts} fill="#2a1704" opacity="0" />
    </g>
  );
}

/**
 * A believable cardboard box: fibre grain, lit top edge, shaded sides, tape with sheen,
 * printed smile, shipping label — dropping onto a surface with a contact shadow and a
 * puff of dust, then opening to reveal the package.
 */
export function AmazonIntro({ onComplete }: { onComplete: () => void }) {
  const { data: { profile } } = usePortfolioData();
  // Frozen at mount so the look cannot jump mid-animation if the frame probe changes its mind later.
  const liteNow = useLite(true);
  const [lite] = useState(liteNow);
  const step = useElapsedCount(STEP_AT); // 0..4, re-renders only when a step is reached
  const delivered = step >= 4;
  const shipName = profile.fullName.toUpperCase();

  useIntroAudio(
    [
      [T.hit1, "boxThud"], [T.hit2, "click"], [T.hit3, "click"],
      [T.tape, "tapeRip"], [T.flaps, "flaps"], [T.rise, "whoosh"], [T.delivered, "amazonDing"],
    ],
    TOTAL
  );

  return (
    <IntroShell bg="radial-gradient(ellipse at 50% 70%, #1b2530 0%, #0F1111 65%)" duration={TOTAL * 1000} onComplete={onComplete} fallbackName={profile.fullName}>
      {/* delivery tracker, like the real order page: bar fills as the parcel moves */}
      <div className="absolute left-1/2 -translate-x-1/2 text-center pointer-events-none" style={{ top: "3.5%", width: "min(88vw, 440px)" }}>
        <AnimatePresence mode="wait">
          <motion.p
            key={step}
            className="font-bold mb-2"
            style={{ fontSize: "clamp(0.95rem, 3.4vw, 1.3rem)", color: delivered ? "#4ade80" : "#fff" }}
            initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22 }}
          >
            {step === 0 ? "Placing your order…" : delivered ? "Delivered today" : step === 3 ? "Out for delivery · arriving today" : step === 2 ? "Shipped · on its way" : "Order placed"}
          </motion.p>
        </AnimatePresence>
        <div className="h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,.16)" }}>
          <motion.div
            className="h-full rounded-full"
            style={{ background: GREEN, transformOrigin: "0% 50%", willChange: "transform" }}
            initial={{ scaleX: TRACK_FILL[0] }} animate={{ scaleX: TRACK_FILL }}
            transition={{ delay: TRACK.from, duration: TRACK.to - TRACK.from, times: TRACK_TIMES, ease: "linear" }}
          />
        </div>
        <div className="flex justify-between mt-1.5 font-semibold" style={{ fontSize: "clamp(0.55rem, 2.1vw, 0.75rem)" }}>
          {STEP_LABEL.map((l, i) => (
            <span key={l} style={{ color: step > i ? "#4ade80" : "rgba(255,255,255,.5)", transition: "color .25s" }}>{l}</span>
          ))}
        </div>
      </div>

      {/* surface the box sits on */}
      <div
        className="absolute left-0 right-0 pointer-events-none"
        style={{ bottom: 0, height: "38%", background: "linear-gradient(180deg, transparent, rgba(255,255,255,0.035) 60%, rgba(255,255,255,0.06))" }}
      />

      {/* spill light from the open box */}
      <motion.div
        className="absolute pointer-events-none"
        style={{ width: lite ? "72vmin" : "90vmin", height: lite ? "72vmin" : "90vmin", background: "radial-gradient(circle, rgba(255,160,40,0.42), rgba(255,153,0,0.1) 40%, transparent 65%)", willChange: "transform, opacity" }}
        initial={{ opacity: 0, scale: 0.3 }} animate={{ opacity: [0, 1, 0.6], scale: [0.3, 1, 1.15] }}
        transition={{ delay: 2.1, duration: 1.6, times: [0, 0.4, 1], ease: "easeOut" }}
      />

      {/* dust puff on impact (transform/opacity only), placed on the stage so it follows the box size */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none" style={{ width: STAGE_W, aspectRatio: STAGE_ASPECT }} aria-hidden>
        {[-1, 1].map((dir) => (
          <motion.span
            key={dir}
            className="absolute rounded-full"
            style={{ width: "15%", height: "6%", background: "radial-gradient(closest-side, rgba(255,255,255,0.28), transparent)", top: "86.5%", left: dir < 0 ? "12%" : "73%", willChange: "transform, opacity" }}
            initial={{ opacity: 0, scale: 0.3, x: 0 }}
            animate={{ opacity: [0, 0.9, 0], scale: [0.3, 1.5, 2.2], x: [0, dir * 22, dir * 44] }}
            transition={{ delay: T.hit1, duration: 0.7, times: [0, 0.2, 1], ease: "easeOut" }}
          />
        ))}
      </div>

      {/* dropping box */}
      <motion.div
        className="relative"
        style={{ width: STAGE_W, aspectRatio: STAGE_ASPECT, willChange: "transform" }}
        initial={{ y: "-85vh" }}
        animate={{ y: ["-85vh", "0vh", "-7vh", "0vh", "-1.5vh", "0vh"], rotate: [0, 0, -1.5, 0, 0.6, 0] }}
        transition={{ delay: DROP, duration: DROP_LEN, times: [0, 0.5, 0.68, 0.82, 0.92, 1], ease: ["easeIn", "easeOut", "easeIn", "easeOut", "easeIn"] }}
      >
        {/* contact shadow: soft wide penumbra + tight dark core */}
        <svg className="absolute inset-0 w-full h-full overflow-visible" viewBox={VB} aria-hidden>
          <defs>
            <radialGradient id="amShadowWide"><stop offset="0" stopColor="#000" stopOpacity=".55" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
            <radialGradient id="amShadowCore"><stop offset="0" stopColor="#000" stopOpacity=".85" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
          </defs>
          <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45, duration: 0.25 }}>
            <ellipse cx="200" cy="276" rx="170" ry="22" fill="url(#amShadowWide)" />
            <ellipse cx="200" cy="272" rx="118" ry="9" fill="url(#amShadowCore)" />
          </motion.g>
        </svg>

        {/* back layer: dark interior + standing back flaps */}
        <svg className="absolute inset-0 w-full h-full overflow-visible" viewBox={VB} aria-hidden>
          <defs>
            <linearGradient id="amInside" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#120a04" /><stop offset="1" stopColor="#3a2410" />
            </linearGradient>
            <linearGradient id="amBackFlapL" x1="0" x2="1">
              <stop offset="0" stopColor="#a97b43" /><stop offset="1" stopColor="#c99a5e" />
            </linearGradient>
            <linearGradient id="amBackFlapR" x1="0" x2="1">
              <stop offset="0" stopColor="#c0905a" /><stop offset="1" stopColor="#9c6f3b" />
            </linearGradient>
          </defs>
          <polygon points="106,100 294,100 310,130 90,130" fill="url(#amInside)" />
          <motion.polygon
            points="108,100 200,100 192,52 118,56" fill="url(#amBackFlapL)" stroke="#7c5428" strokeWidth=".8"
            style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}
            initial={{ scaleY: 0.05, opacity: 0 }} animate={{ scaleY: 1, opacity: 1 }}
            transition={{ delay: T.flaps + 0.05, duration: 0.38, ease: EASE }}
          />
          <motion.polygon
            points="200,100 292,100 282,56 208,52" fill="url(#amBackFlapR)" stroke="#7c5428" strokeWidth=".8"
            style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}
            initial={{ scaleY: 0.05, opacity: 0 }} animate={{ scaleY: 1, opacity: 1 }}
            transition={{ delay: T.flaps + 0.05, duration: 0.38, ease: EASE }}
          />
        </svg>

        {/* the rising "package" card (moved with transform, not layout) */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ willChange: "transform, opacity" }}
          initial={{ y: "50%", opacity: 0 }} animate={{ y: "0%", opacity: 1 }}
          transition={{ y: { delay: T.rise, duration: 0.75, ease: [0.34, 1.4, 0.64, 1] }, opacity: { delay: T.rise, duration: 0.01 } }}
        >
        <div
          className="absolute left-1/2 -translate-x-1/2 rounded-xl text-center"
          style={{ top: "2%", width: "74%", padding: "4.9% 5.4%", color: "#0F1111", background: "linear-gradient(180deg,#fff,#f3f3f3)", boxShadow: "0 18px 40px -10px rgba(0,0,0,.6), 0 2px 0 rgba(255,255,255,.6) inset" }}
        >
          <p className="font-extrabold leading-tight" style={{ fontSize: "clamp(0.8rem, 3.2vw, 1.25rem)" }}>{profile.fullName}</p>
          <p className="text-[#565959] leading-tight mt-1" style={{ fontSize: "clamp(0.55rem, 2vw, 0.78rem)" }}>{profile.role}</p>
          <p className="mt-1.5 tracking-widest" style={{ color: "#FFA41C", fontSize: "clamp(0.7rem, 2.6vw, 1rem)" }}>★★★★★</p>
          <motion.span
            className="inline-block mt-1.5 rounded-full px-2.5 py-0.5 font-bold text-white"
            style={{ background: "#067D62", fontSize: "clamp(0.5rem, 1.9vw, 0.72rem)" }}
            initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: T.delivered, type: "spring", stiffness: 500, damping: 18 }}
          >
            ✓ Delivered
          </motion.span>
        </div>
        </motion.div>

        {/* front layer */}
        <svg className="absolute inset-0 w-full h-full overflow-visible" viewBox={VB} aria-hidden>
          <defs>
            {/* cardboard body: horizontal light falloff + vertical rim light */}
            <linearGradient id="amBodyH" x1="0" x2="1">
              <stop offset="0" stopColor="#b98a52" /><stop offset=".18" stopColor="#d2a468" />
              <stop offset=".62" stopColor="#c99a5d" /><stop offset="1" stopColor="#a67a45" />
            </linearGradient>
            <linearGradient id="amBodyV" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity=".16" />
              <stop offset=".12" stopColor="#fff" stopOpacity="0" />
              <stop offset=".8" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity=".3" />
            </linearGradient>
            <linearGradient id="amEdgeL" x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity=".35" /><stop offset="1" stopColor="#000" stopOpacity="0" /></linearGradient>
            <linearGradient id="amEdgeR" x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".38" /></linearGradient>
            {/* fibrous cardboard grain */}
            <filter id="amGrain" x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.85 0.09" numOctaves={lite ? 2 : 3} seed="7" />
              <feColorMatrix type="matrix" values="0 0 0 0 0.22  0 0 0 0 0.13  0 0 0 0 0.04  0 0 0 1.1 -0.38" />
            </filter>
            {/* lite: the same grain, rendered once into a small tile instead of across the whole carton */}
            <pattern id="amGrainTile" width="110" height="70" patternUnits="userSpaceOnUse" x="90" y="130">
              <rect width="110" height="70" filter="url(#amGrain)" />
            </pattern>
            <clipPath id="amBodyClip"><rect x="90" y="130" width="220" height="140" /></clipPath>
          </defs>

          {/* body */}
          <g clipPath="url(#amBodyClip)">
            <rect x="90" y="130" width="220" height="140" fill="url(#amBodyH)" />
            <rect x="90" y="130" width="220" height="140" fill={lite ? "url(#amGrainTile)" : undefined} filter={lite ? undefined : "url(#amGrain)"} opacity=".55" />
            {/* corrugation ribs */}
            {Array.from({ length: 14 }, (_, i) => 138 + i * 10).map((y) => (
              <line key={y} x1="90" x2="310" y1={y} y2={y} stroke="#6b4720" strokeOpacity=".07" />
            ))}
            <rect x="90" y="130" width="220" height="140" fill="url(#amBodyV)" />
            <rect x="90" y="130" width="14" height="140" fill="url(#amEdgeL)" />
            <rect x="296" y="130" width="14" height="140" fill="url(#amEdgeR)" />
            {/* top edge catch-light + bottom crease */}
            <line x1="90" x2="310" y1="130.8" y2="130.8" stroke="#f3d6a4" strokeOpacity=".75" strokeWidth="1.2" />
            <line x1="90" x2="310" y1="269.5" y2="269.5" stroke="#4a2f12" strokeOpacity=".55" strokeWidth="1.5" />
          </g>

          {/* printed logo: "amazon" in its natural letter shapes (only the spacing is fitted, never the glyphs),
              with the smile running from the first a to the z and ending in the arrow tip */}
          <text x="184" y="224" fontSize="26" fontWeight="800" fill="#1d1d1d" opacity=".85" textLength="96.8" lengthAdjust="spacing" style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>
            amazon
          </text>
          <g fill="#1d1d1d" opacity=".85">
            <path d="M185.5 231 Q217.2 250.4 249 228 Q217.2 243.9 185.5 231 Z" />
            <polygon points="253.5,224.8 250.5,231.9 246.2,225.4" />
          </g>

          {/* shipping label */}
          <g transform="translate(0 -7) rotate(-1.2 128 200)">
            <rect x="104" y="170" width="66" height="44" rx="1.5" fill="#fafaf7" stroke="#cfcfc6" strokeWidth=".6" />
            <rect x="104" y="170" width="66" height="44" rx="1.5" fill="#000" opacity=".04" />
            <text x="108" y="177.4" fontSize="3.2" fontWeight="700" fill="#1d1d1d" opacity=".55" style={{ fontFamily: "Arial, sans-serif", letterSpacing: ".6px" }}>SHIP TO:</text>
            <text x="108" y="183.2" fontSize="4.6" fontWeight="800" fill="#111" opacity=".9" textLength={Math.min(52, Math.max(18, shipName.length * 2.55))} lengthAdjust="spacingAndGlyphs" style={{ fontFamily: "Arial, sans-serif" }}>{shipName}</text>
            <text x="108" y="187.6" fontSize="3.2" fontWeight="700" fill="#111" opacity=".6" style={{ fontFamily: "Arial, sans-serif" }}>{(profile.location || "").toUpperCase().slice(0, 22)}</text>
            <g transform="translate(108 191) scale(0.82 1)">
              {BARS.map((b, i) => <rect key={i} x={b.x} y="0" width={b.w} height="16" fill="#111" />)}
            </g>
            <rect x="108" y="209" width="22" height="1.6" fill="#1d1d1d" opacity=".5" />
            <rect x="144" y="207.4" width="22" height="5" rx="1" fill="#00A8E1" />
            <text x="155" y="211" textAnchor="middle" fontSize="3.4" fontWeight="800" fill="#fff" style={{ fontFamily: "Arial, sans-serif" }}>✓prime</text>
          </g>

          <g opacity=".5" style={{ fontFamily: "Arial, sans-serif" }}>
            <text x="104" y="262" fontSize="6.5" fontWeight="700" letterSpacing="1" fill="#4a2f12">♻ PLEASE RECYCLE</text>
          </g>
          <text x="268" y="262" textAnchor="end" fontSize="6.5" fontWeight="700" letterSpacing="1.4" fill="#4a2f12" opacity=".6" style={{ fontFamily: "Arial, sans-serif" }}>
            THIS SIDE UP  ↑↑
          </text>
        </svg>

        {/* animated layer — kept separate from the static body so the heavy grain texture is never repainted */}
        <svg className="absolute inset-0 w-full h-full overflow-visible" viewBox={VB} aria-hidden>
          <defs>
            <linearGradient id="amTopL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e2b77c" /><stop offset="1" stopColor="#d4a468" /></linearGradient>
            <linearGradient id="amTopR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#d8ab6e" /><stop offset="1" stopColor="#c4955a" /></linearGradient>
            <linearGradient id="amTape" x1="0" x2="1">
              <stop offset="0" stopColor="#0f86c4" /><stop offset=".35" stopColor="#35b4ee" /><stop offset=".55" stopColor="#8fdcff" /><stop offset="1" stopColor="#0c78b3" />
            </linearGradient>
            <linearGradient id="amFlapIn" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#b88d55" /><stop offset="1" stopColor="#9d7440" />
            </linearGradient>
          </defs>

          {/* top flaps — hinged on the carton's own top edges */}
          <HingedFlap side="L" delay={T.flaps} openDeg={114} />
          <HingedFlap side="R" delay={T.flaps + 0.03} openDeg={108} />

          {/* hinge creases: a fold line + highlight pinned to the carton edge, so the flaps read as attached */}
          <line x1="106" y1="100" x2="90" y2="130" stroke="#5e3d15" strokeOpacity=".55" strokeWidth="1.3" strokeLinecap="round" />
          <line x1="294" y1="100" x2="310" y2="130" stroke="#5e3d15" strokeOpacity=".55" strokeWidth="1.3" strokeLinecap="round" />

          {/* tape: glossy strip over the seam, peeled from the bottom up */}
          <motion.g
            style={{ transformBox: "fill-box", transformOrigin: "50% 0%" }}
            initial={{ scaleY: 1 }} animate={{ scaleY: 0 }}
            transition={{ delay: T.tape, duration: 0.8, ease: "easeIn" }}
          >
            <rect x="185" y="98" width="30" height="108" fill="url(#amTape)" opacity=".94" />
            <rect x="185" y="98" width="30" height="108" fill="none" stroke="#0a6aa0" strokeWidth=".6" strokeOpacity=".7" />
            <rect x="192" y="98" width="3" height="108" fill="#fff" opacity=".35" />
            <text x="200" y="152" textAnchor="middle" fontSize="6" fontWeight="800" fill="#fff" opacity=".8" transform="rotate(90 200 152)" style={{ fontFamily: "Arial, sans-serif", letterSpacing: ".6px" }}>
              amazon prime · amazon prime
            </text>
          </motion.g>

          {/* lifted tape end, flying off */}
          <motion.g
            initial={{ y: 0, x: 0, rotate: 0, opacity: 0 }}
            animate={{ y: [0, -134, -230], x: [0, 4, 90], rotate: [0, -6, 38], opacity: [1, 1, 0] }}
            transition={{ delay: T.tape, duration: 1.05, times: [0, 0.76, 1], ease: "easeIn" }}
          >
            <rect x="185" y="186" width="30" height="20" fill="url(#amTape)" stroke="#0a6aa0" strokeWidth=".6" />
          </motion.g>
        </svg>
      </motion.div>

      <div className="absolute bottom-[10%] text-center px-6">
        <AnimatePresence mode="wait">
          <motion.p
            key={delivered ? "done" : "wait"}
            className="font-display font-extrabold tracking-wide"
            style={{ fontSize: "clamp(1.1rem, 3.8vw, 1.8rem)", color: delivered ? "#FF9900" : "#fff" }}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}
          >
            {delivered ? "Delivered. Enjoy." : `Unboxing ${profile.firstName}…`}
          </motion.p>
        </AnimatePresence>
      </div>
    </IntroShell>
  );
}
