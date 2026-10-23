"use client";

import { useEffect, useRef } from "react";
import { useApp } from "@/lib/AppContext";
import { GameShell } from "./GameShell";

/* ───────────────────────────────────────────────────────────────────────────
   One endless-runner engine, two skins:
     • "dino"   — the Chrome offline dinosaur (pixel sprite, cacti, pterodactyls, day/night)
     • "binge"  — Netflix "Binge Run": jump AD blocks, duck under buffering wheels,
                  collect episodes. Ends with "Are you still watching?"
   Physics runs on a fixed logical canvas and is frame-rate independent (dt based).
   ─────────────────────────────────────────────────────────────────────────── */

type Variant = "dino" | "binge";
type Mode = "ready" | "run" | "over";

const W = 600;
const H = 170;
const GROUND = 140;          // y of the ground line
const GRAVITY = 2500;
const JUMP_V = -660;
const PX = 28;               // player x

/* Chrome-dino pixel art (22 wide). 1 = '#'. */
const DINO_BODY = [
  "..........##########..",
  ".........############.",
  ".........##.#########.",
  ".........############.",
  ".........############.",
  ".........############.",
  ".........#########....",
  ".........#######.....",
  ".........#######.....",
  ".#.......#########...",
  ".#......##########...",
  ".##....###########.#.",
  ".###..############.##",
  ".##################.#",
  "..#################..",
  "..#################..",
  "...###############...",
  "....#############....",
  ".....###########.....",
];
const DINO_LEGS_A = ["......#####.#####.....", "......####...####.....", "......###.....###.....", "......##......###.....", "......###.....###....."];
const DINO_LEGS_B = ["......#####.#####.....", "......###...####......", "......###...###.......", "......###....##.......", "......###....###......"];
const DINO_RUN_A = [...DINO_BODY, ...DINO_LEGS_A];
const DINO_RUN_B = [...DINO_BODY, ...DINO_LEGS_B];
const DINO_SCALE = 2;

interface Obstacle { kind: "cactus" | "bird" | "ad" | "buffer"; x: number; y: number; w: number; h: number; n?: number; }
interface Item { x: number; y: number; taken: boolean; }

function drawBitmap(ctx: CanvasRenderingContext2D, rows: string[], x: number, y: number, s: number) {
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    let c = 0;
    while (c < row.length) {
      if (row[c] === "#") {
        let e = c;
        while (e < row.length && row[e] === "#") e++;
        ctx.fillRect(x + c * s, y + r * s, (e - c) * s, s);
        c = e;
      } else c++;
    }
  }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function Runner({ variant, onClose }: { variant: Variant; onClose: () => void }) {
  const { playSound } = useApp();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const soundRef = useRef(playSound);
  const inputRef = useRef({ jump: () => {}, duck: (() => {}) as (d: boolean) => void });
  useEffect(() => { soundRef.current = playSound; }, [playSound]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const ctx = canvas.getContext("2d")!;
    ctx.scale(dpr, dpr);
    const snd = (t: Parameters<typeof playSound>[0]) => soundRef.current(t);

    const KEY = `pk_runner_hi_${variant}`;
    let best = 0;
    try { best = Number(localStorage.getItem(KEY) || 0); } catch { /* storage blocked */ }

    const S = {
      mode: "ready" as Mode,
      speed: 280, dist: 0, score: 0, t: 0, overAt: 0,
      y: 0, vy: 0, ducking: false, frame: 0, frameT: 0,
      obs: [] as Obstacle[], items: [] as Item[], nextGap: 400,
      clouds: [{ x: 120, y: 30 }, { x: 330, y: 52 }, { x: 520, y: 24 }],
      ground: 0, blink: 0, flash: 0,
    };

    const isDino = variant === "dino";
    const dims = () => {
      if (isDino) return S.ducking && S.y === 0 ? { w: 56, h: 28 } : { w: 44, h: 48 };
      return S.ducking && S.y === 0 ? { w: 34, h: 20 } : { w: 34, h: 34 };
    };

    const reset = () => {
      S.speed = isDino ? 280 : 300; S.dist = 0; S.score = 0; S.t = 0;
      S.y = 0; S.vy = 0; S.ducking = false; S.obs = []; S.items = []; S.nextGap = 420;
    };

    const jump = () => {
      if (S.mode === "ready") { reset(); S.mode = "run"; }
      if (S.mode === "over") {
        if (performance.now() - S.overAt < 350) return;
        reset(); S.mode = "run";
      }
      if (S.y === 0) { S.vy = JUMP_V; snd("jump"); }
    };
    const duck = (d: boolean) => {
      S.ducking = d;
      if (d && S.y > 0) S.vy = Math.max(S.vy, 520); // fast-fall, like the real game
    };
    inputRef.current = { jump, duck };

    const spawn = () => {
      const r = Math.random();
      if (isDino) {
        if (S.score > 180 && r < 0.28) {
          const lanes = [8, 36, 70];
          const lane = lanes[Math.floor(Math.random() * lanes.length)];
          S.obs.push({ kind: "bird", x: W + 20, y: lane, w: 42, h: 30 });
        } else {
          const n = 1 + Math.floor(Math.random() * (S.score > 120 ? 3 : 2));
          const tall = Math.random() < 0.5;
          S.obs.push({ kind: "cactus", x: W + 20, y: 0, w: 14 * n + 4 * (n - 1), h: tall ? 50 : 36, n });
        }
      } else {
        if (r < 0.34) S.obs.push({ kind: "buffer", x: W + 20, y: 30, w: 34, h: 34 });
        else S.obs.push({ kind: "ad", x: W + 20, y: 0, w: 30, h: Math.random() < 0.5 ? 38 : 54 });
        if (Math.random() < 0.7) S.items.push({ x: W + 20 + 70 + Math.random() * 110, y: 22 + Math.random() * 78, taken: false });
      }
      S.nextGap = S.speed * (0.78 + Math.random() * 0.75) + 150;
    };

    /* ── update ── */
    const update = (dt: number) => {
      S.t += dt;
      S.ground = (S.ground + (S.mode === "run" ? S.speed : 60) * dt) % 2400;
      S.frameT += dt;
      if (S.frameT > 0.09) { S.frameT = 0; S.frame ^= 1; }
      for (const c of S.clouds) { c.x -= 18 * dt; if (c.x < -60) { c.x = W + 40; c.y = 18 + Math.random() * 50; } }
      if (S.mode !== "run") { S.blink += dt; return; }

      S.speed = Math.min(isDino ? 720 : 760, S.speed + 7 * dt);
      S.dist += S.speed * dt;
      const prev = S.score;
      S.score = Math.floor(S.dist * 0.035);
      if (S.score > prev && S.score % 100 === 0) { snd("point"); S.flash = 0.5; }
      if (S.flash > 0) S.flash -= dt;

      S.vy += GRAVITY * dt;
      S.y -= S.vy * dt;
      if (S.y <= 0) { S.y = 0; S.vy = 0; }

      for (const o of S.obs) o.x -= S.speed * dt;
      for (const i of S.items) i.x -= S.speed * dt;
      S.obs = S.obs.filter((o) => o.x + o.w > -10);
      S.items = S.items.filter((i) => i.x > -20 && !i.taken);

      const last = S.obs[S.obs.length - 1];
      if (!last || W + 20 - (last.x + last.w) >= S.nextGap) spawn();

      /* collisions (hit-boxes are inset a little so it feels fair) */
      const d = dims();
      const inset = isDino ? 7 : 4;
      const px = PX + inset, pw = d.w - inset * 2;
      const pyTop = GROUND - S.y - d.h + inset, pyBot = GROUND - S.y - inset;
      for (const o of S.obs) {
        const oi = o.kind === "bird" ? 6 : 3;
        const ox = o.x + oi, ow = o.w - oi * 2;
        const oyTop = GROUND - o.y - o.h + oi, oyBot = GROUND - o.y - oi;
        if (px < ox + ow && px + pw > ox && pyTop < oyBot && pyBot > oyTop) {
          S.mode = "over"; S.overAt = performance.now();
          snd("die");
          if (S.score > best) { best = S.score; try { localStorage.setItem(KEY, String(best)); } catch { /* ignore */ } }
          return;
        }
      }
      for (const i of S.items) {
        if (px < i.x + 14 && px + pw > i.x - 14 && pyTop < GROUND - i.y + 14 && pyBot > GROUND - i.y - 14) {
          i.taken = true; S.dist += 280; snd("collect");
        }
      }
    };

    /* ── draw ── */
    const night = () => isDino && Math.floor(S.score / 700) % 2 === 1;

    const drawDino = (ink: string) => {
      const d = dims();
      ctx.fillStyle = ink;
      const x = PX, y = GROUND - S.y;
      if (S.ducking && S.y === 0) {
        ctx.save();
        ctx.translate(x, y - 28);
        ctx.scale(56 / 44, 28 / 48);
        drawBitmap(ctx, S.frame ? DINO_RUN_A : DINO_RUN_B, 0, 0, DINO_SCALE);
        ctx.restore();
      } else {
        const rows = S.mode !== "run" ? DINO_RUN_A : S.y > 0 ? DINO_RUN_A : S.frame ? DINO_RUN_A : DINO_RUN_B;
        drawBitmap(ctx, rows, x, y - d.h, DINO_SCALE);
      }
    };

    const drawCactus = (o: Obstacle, ink: string) => {
      ctx.fillStyle = ink;
      const n = o.n ?? 1;
      for (let k = 0; k < n; k++) {
        const bx = o.x + k * 18;
        const base = GROUND;
        roundRect(ctx, bx + 3, base - o.h, 8, o.h, 4); ctx.fill();            // trunk
        roundRect(ctx, bx - 2, base - o.h * 0.62, 5, o.h * 0.3, 2.5); ctx.fill(); // left arm
        ctx.fillRect(bx - 2, base - o.h * 0.4, 8, 4);
        roundRect(ctx, bx + 11, base - o.h * 0.7, 5, o.h * 0.32, 2.5); ctx.fill(); // right arm
        ctx.fillRect(bx + 8, base - o.h * 0.46, 8, 4);
      }
    };

    const drawBird = (o: Obstacle, ink: string) => {
      ctx.fillStyle = ink;
      const x = o.x, y = GROUND - o.y - o.h;
      ctx.fillRect(x + 8, y + 12, 22, 8);          // body
      ctx.fillRect(x + 30, y + 10, 10, 6);         // head
      ctx.fillRect(x + 38, y + 12, 6, 3);          // beak
      ctx.fillRect(x, y + 14, 10, 4);              // tail
      ctx.beginPath();                             // wing flaps
      if (S.frame) { ctx.moveTo(x + 12, y + 12); ctx.lineTo(x + 24, y + 12); ctx.lineTo(x + 18, y - 2); }
      else { ctx.moveTo(x + 12, y + 20); ctx.lineTo(x + 24, y + 20); ctx.lineTo(x + 18, y + 31); }
      ctx.closePath(); ctx.fill();
    };

    const drawBingeHero = () => {
      const d = dims();
      const x = PX, yb = GROUND - S.y, yt = yb - d.h;
      // shadow
      ctx.fillStyle = "rgba(0,0,0,.35)";
      ctx.beginPath(); ctx.ellipse(x + d.w / 2, GROUND + 3, 15 - S.y * 0.08, 3, 0, 0, Math.PI * 2); ctx.fill();
      // body: a red tile with the N ribbon
      ctx.fillStyle = "#E50914";
      roundRect(ctx, x, yt, d.w, d.h, 6); ctx.fill();
      if (d.h > 26) {
        ctx.fillStyle = "#fff";
        const nx = x + 9, nw = d.w - 18, ny = yt + 7, nh = d.h - 14;
        ctx.fillRect(nx, ny, 4, nh);
        ctx.fillRect(nx + nw - 4, ny, 4, nh);
        ctx.beginPath(); ctx.moveTo(nx, ny); ctx.lineTo(nx + 4, ny); ctx.lineTo(nx + nw, ny + nh); ctx.lineTo(nx + nw - 4, ny + nh); ctx.closePath(); ctx.fill();
      }
      // little running legs
      if (S.y === 0 && S.mode === "run") {
        ctx.fillStyle = "#b1060f";
        ctx.fillRect(x + 7, yb, 5, S.frame ? 4 : 2);
        ctx.fillRect(x + d.w - 12, yb, 5, S.frame ? 2 : 4);
      }
    };

    const drawBinge = () => {
      // background: faint TV silhouettes (parallax) + film sprockets
      ctx.fillStyle = "#0b0b0b"; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 6; i++) {
        const bx = ((i * 140 - S.ground * 0.25) % 840 + 840) % 840 - 120;
        ctx.fillStyle = "rgba(255,255,255,.035)";
        roundRect(ctx, bx, 40 + (i % 3) * 14, 78, 50, 6); ctx.fill();
      }
      ctx.fillStyle = "rgba(255,255,255,.07)";
      for (let i = 0; i < 40; i++) {
        const sx = ((i * 30 - S.ground) % 1200 + 1200) % 1200 - 30;
        if (sx > -10 && sx < W + 10) { roundRect(ctx, sx, 8, 12, 8, 2); ctx.fill(); }
      }
      // ground: film strip
      ctx.fillStyle = "#1a1a1a"; ctx.fillRect(0, GROUND, W, H - GROUND);
      ctx.fillStyle = "#E50914"; ctx.fillRect(0, GROUND, W, 2);
      ctx.fillStyle = "rgba(255,255,255,.14)";
      for (let i = 0; i < 40; i++) {
        const sx = ((i * 30 - S.ground) % 1200 + 1200) % 1200 - 30;
        if (sx > -10 && sx < W + 10) ctx.fillRect(sx, GROUND + 12, 14, 8);
      }

      // items: episode tokens
      for (const it of S.items) {
        const cy = GROUND - it.y;
        ctx.fillStyle = "rgba(229,9,20,.25)"; ctx.beginPath(); ctx.arc(it.x, cy, 14, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#E50914"; ctx.beginPath(); ctx.arc(it.x, cy, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(it.x - 3, cy - 5); ctx.lineTo(it.x + 6, cy); ctx.lineTo(it.x - 3, cy + 5); ctx.closePath(); ctx.fill();
      }
      // obstacles
      for (const o of S.obs) {
        const top = GROUND - o.y - o.h;
        if (o.kind === "ad") {
          ctx.fillStyle = "#2b2b2b"; roundRect(ctx, o.x, top, o.w, o.h, 4); ctx.fill();
          ctx.strokeStyle = "#555"; ctx.lineWidth = 1.5; roundRect(ctx, o.x, top, o.w, o.h, 4); ctx.stroke();
          ctx.fillStyle = "#e8e8e8"; ctx.font = "bold 11px Arial, sans-serif"; ctx.textAlign = "center";
          ctx.fillText("AD", o.x + o.w / 2, top + o.h / 2 + 4);
        } else {
          // buffering wheel
          const cx = o.x + o.w / 2, cy = top + o.h / 2;
          ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = "#fff"; ctx.lineCap = "round";
          ctx.beginPath(); ctx.arc(cx, cy, 13, S.t * 7, S.t * 7 + Math.PI * 0.9); ctx.stroke();
          ctx.lineCap = "butt";
        }
      }
      drawBingeHero();
    };

    const drawDinoWorld = () => {
      const dark = night();
      const bg = dark ? "#202124" : "#f7f7f7", ink = dark ? "#e8eaed" : "#535353";
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      // clouds
      ctx.fillStyle = dark ? "#3c4043" : "#dcdcdc";
      for (const c of S.clouds) { roundRect(ctx, c.x, c.y, 46, 12, 6); ctx.fill(); roundRect(ctx, c.x + 10, c.y - 6, 22, 10, 5); ctx.fill(); }
      // ground line + bumps
      ctx.fillStyle = ink; ctx.fillRect(0, GROUND + 6, W, 1.5);
      for (let i = 0; i < 60; i++) {
        const gx = ((i * 47 - S.ground) % 2820 + 2820) % 2820 - 40;
        if (gx > -10 && gx < W + 10) ctx.fillRect(gx, GROUND + 10 + (i % 3) * 3, 2 + (i % 4) * 3, 1.5);
      }
      for (const o of S.obs) (o.kind === "cactus" ? drawCactus : drawBird)(o, ink);
      drawDino(ink);
      ctx.fillStyle = ink;
    };

    const drawHud = () => {
      const dark = night();
      const ink = isDino ? (dark ? "#e8eaed" : "#535353") : "#fff";
      ctx.textAlign = "right";
      ctx.font = isDino ? "bold 14px 'Courier New', monospace" : "bold 13px Arial, sans-serif";
      ctx.fillStyle = ink;
      const pad = (n: number) => String(n).padStart(5, "0");
      if (isDino) {
        if (best) { ctx.globalAlpha = 0.6; ctx.fillText(`HI ${pad(best)}`, W - 80, 20); ctx.globalAlpha = 1; }
        ctx.globalAlpha = S.flash > 0 && Math.floor(S.flash * 10) % 2 ? 0 : 1;
        ctx.fillText(pad(S.score), W - 14, 20);
        ctx.globalAlpha = 1;
      } else {
        ctx.fillStyle = "#E50914"; ctx.fillText("EPISODES", W - 14, 20);
        ctx.fillStyle = "#fff"; ctx.font = "bold 18px Arial, sans-serif"; ctx.fillText(String(S.score), W - 14, 40);
        if (best) { ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.font = "12px Arial, sans-serif"; ctx.fillText(`Best ${best}`, W - 14, 58); }
      }
    };

    const drawOverlay = () => {
      ctx.textAlign = "center";
      if (isDino) {
        const ink = night() ? "#e8eaed" : "#535353";
        ctx.fillStyle = ink;
        if (S.mode === "ready") {
          if (Math.floor(S.blink * 1.6) % 2 === 0) { ctx.font = "bold 13px 'Courier New', monospace"; ctx.fillText("PRESS SPACE TO START", W / 2, 70); }
        } else if (S.mode === "over") {
          ctx.font = "bold 18px 'Courier New', monospace";
          ctx.fillText("G A M E   O V E R", W / 2, 62);
          // restart icon
          ctx.lineWidth = 3.5; ctx.strokeStyle = ink;
          ctx.beginPath(); ctx.arc(W / 2, 94, 13, -Math.PI * 0.35, Math.PI * 1.45); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(W / 2 + 14, 76); ctx.lineTo(W / 2 + 14, 90); ctx.lineTo(W / 2 + 2, 86); ctx.closePath(); ctx.fill();
        }
      } else {
        if (S.mode === "ready") {
          ctx.fillStyle = "#fff"; ctx.font = "bold 20px Arial, sans-serif"; ctx.fillText("BINGE RUN", W / 2, 58);
          ctx.fillStyle = "rgba(255,255,255,.65)"; ctx.font = "13px Arial, sans-serif";
          ctx.fillText("Jump the ADs · duck the buffering wheel · grab episodes", W / 2, 80);
          if (Math.floor(S.blink * 1.6) % 2 === 0) { ctx.fillStyle = "#E50914"; ctx.font = "bold 13px Arial, sans-serif"; ctx.fillText("PRESS SPACE TO PLAY", W / 2, 106); }
        } else if (S.mode === "over") {
          ctx.fillStyle = "rgba(0,0,0,.72)"; ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = "#fff"; ctx.font = "bold 22px Arial, sans-serif"; ctx.fillText("Are you still watching?", W / 2, 70);
          ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.font = "13px Arial, sans-serif"; ctx.fillText(`You binged ${S.score} episodes`, W / 2, 92);
          ctx.fillStyle = "#E50914"; roundRect(ctx, W / 2 - 78, 106, 156, 30, 4); ctx.fill();
          ctx.fillStyle = "#fff"; ctx.font = "bold 13px Arial, sans-serif"; ctx.fillText("▶  Yes, keep watching", W / 2, 126);
        }
      }
    };

    /* ── loop ── */
    let raf = 0, last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      update(dt);
      if (isDino) drawDinoWorld(); else drawBinge();
      drawHud();
      drawOverlay();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") { e.preventDefault(); if (!e.repeat) jump(); }
      else if (e.code === "ArrowDown" || e.code === "KeyS") { e.preventDefault(); duck(true); }
    };
    const onKeyUp = (e: KeyboardEvent) => { if (e.code === "ArrowDown" || e.code === "KeyS") duck(false); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [variant]);

  const isDino = variant === "dino";
  return (
    <GameShell
      title={isDino ? "Dino Run" : "Binge Run"}
      subtitle={isDino ? "The Chrome offline classic — now with a portfolio attached" : "Jump the ads. Duck the buffering. Collect episodes."}
      accent={isDino ? "#1a73e8" : "#E50914"}
      onClose={onClose}
      footer={<span><b>Space / ↑</b> jump · <b>↓</b> duck · tap the game to jump · <b>Esc</b> close</span>}
    >
      <canvas
        ref={canvasRef}
        onPointerDown={(e) => { e.preventDefault(); inputRef.current.jump(); }}
        className="w-full rounded-lg block touch-none select-none"
        style={{ aspectRatio: `${W} / ${H}`, background: isDino ? "#f7f7f7" : "#0b0b0b", imageRendering: "auto", cursor: "pointer" }}
      />
      <div className="mt-3 flex gap-2 sm:hidden">
        <button
          type="button"
          className="flex-1 py-3 rounded-lg font-bold border"
          style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}
          onPointerDown={() => inputRef.current.jump()}
        >
          Jump
        </button>
        <button
          type="button"
          className="flex-1 py-3 rounded-lg font-bold border"
          style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}
          onPointerDown={() => inputRef.current.duck(true)}
          onPointerUp={() => inputRef.current.duck(false)}
          onPointerLeave={() => inputRef.current.duck(false)}
        >
          Duck
        </button>
      </div>
    </GameShell>
  );
}

export const DinoGame = ({ onClose }: { onClose: () => void }) => <Runner variant="dino" onClose={onClose} />;
export const BingeRunGame = ({ onClose }: { onClose: () => void }) => <Runner variant="binge" onClose={onClose} />;
