"use client";

import { useEffect, useRef } from "react";
import { useApp } from "@/lib/AppContext";
import { GameShell } from "./GameShell";

/* ───────────────────────────────────────────────────────────────────────────
   Breakout — Steve Wozniak engineered the original Atari hardware in 1976,
   and it became a founding Apple story. Rendered here in strict monochrome with
   the polish of a product page: soft shades of white, rounded bricks, quiet motion.
   ─────────────────────────────────────────────────────────────────────────── */

const W = 560;
const H = 420;
const COLS = 9;
const BRICK_H = 18;
const GAP = 6;
const PAD_Y = H - 34;

interface Brick { x: number; y: number; w: number; h: number; hp: number; shade: number; }
interface Spark { x: number; y: number; vx: number; vy: number; life: number; }

export function BreakoutGame({ onClose }: { onClose: () => void }) {
  const { playSound } = useApp();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const soundRef = useRef(playSound);
  useEffect(() => { soundRef.current = playSound; }, [playSound]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const ctx = canvas.getContext("2d")!;
    ctx.scale(dpr, dpr);
    const snd = (t: Parameters<typeof playSound>[0]) => soundRef.current(t);

    const KEY = "pk_breakout_hi";
    let best = 0;
    try { best = Number(localStorage.getItem(KEY) || 0); } catch { /* storage blocked */ }

    const S = {
      mode: "ready" as "ready" | "play" | "won" | "lost",
      px: W / 2, pw: 92,
      bx: W / 2, by: PAD_Y - 10, vx: 0, vy: 0, br: 6,
      speed: 330, lives: 3, score: 0, level: 1,
      bricks: [] as Brick[], sparks: [] as Spark[], trail: [] as { x: number; y: number }[],
      left: false, right: false, blink: 0, shake: 0,
    };

    const buildLevel = () => {
      const rows = Math.min(4 + S.level, 8);
      const bw = (W - GAP * (COLS + 1)) / COLS;
      S.bricks = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < COLS; c++) {
          S.bricks.push({
            x: GAP + c * (bw + GAP), y: 56 + r * (BRICK_H + GAP), w: bw, h: BRICK_H,
            hp: r === 0 && S.level > 1 ? 2 : 1,
            shade: 255 - Math.round((r / Math.max(rows - 1, 1)) * 150),
          });
        }
      }
    };
    const serve = () => {
      S.bx = S.px; S.by = PAD_Y - S.br - 2;
      const a = (-Math.PI / 2) + (Math.random() * 0.7 - 0.35);
      S.vx = Math.cos(a) * S.speed; S.vy = Math.sin(a) * S.speed;
      S.trail = [];
    };
    const newGame = () => { S.lives = 3; S.score = 0; S.level = 1; S.speed = 330; S.pw = 92; buildLevel(); S.mode = "ready"; };
    buildLevel();

    const burst = (x: number, y: number) => {
      for (let i = 0; i < 7; i++) {
        const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 120;
        S.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.5 });
      }
    };

    const launch = () => {
      if (S.mode === "ready") { serve(); S.mode = "play"; }
      else if (S.mode === "won") { S.level++; S.speed = Math.min(330 + S.level * 28, 560); S.pw = Math.max(64, 92 - S.level * 4); buildLevel(); S.mode = "ready"; }
      else if (S.mode === "lost") newGame();
    };

    const finish = () => {
      if (S.score > best) { best = S.score; try { localStorage.setItem(KEY, String(best)); } catch { /* ignore */ } }
    };

    /* ── update with sub-stepping so the ball can't tunnel through bricks ── */
    const step = (dt: number) => {
      const bx0 = S.bx, by0 = S.by;
      S.bx += S.vx * dt; S.by += S.vy * dt;

      if (S.bx < S.br) { S.bx = S.br; S.vx = Math.abs(S.vx); snd("wall"); }
      if (S.bx > W - S.br) { S.bx = W - S.br; S.vx = -Math.abs(S.vx); snd("wall"); }
      if (S.by < S.br) { S.by = S.br; S.vy = Math.abs(S.vy); snd("wall"); }

      // paddle
      if (S.vy > 0 && S.by + S.br >= PAD_Y && by0 + S.br <= PAD_Y + 6 && S.bx > S.px - S.pw / 2 - 4 && S.bx < S.px + S.pw / 2 + 4) {
        const hit = (S.bx - S.px) / (S.pw / 2);            // -1 … 1
        const ang = hit * (Math.PI / 3);                   // up to 60°
        const sp = Math.hypot(S.vx, S.vy) * 1.012;
        S.vx = Math.sin(ang) * sp; S.vy = -Math.cos(ang) * sp;
        S.by = PAD_Y - S.br;
        snd("paddle");
      }

      // bricks
      for (const b of S.bricks) {
        if (b.hp <= 0) continue;
        const cx = Math.max(b.x, Math.min(S.bx, b.x + b.w)), cy = Math.max(b.y, Math.min(S.by, b.y + b.h));
        const dx = S.bx - cx, dy = S.by - cy;
        if (dx * dx + dy * dy <= S.br * S.br) {
          b.hp--;
          if (b.hp <= 0) { S.score += 10 * S.level; burst(b.x + b.w / 2, b.y + b.h / 2); }
          else S.score += 5;
          snd("brick");
          const fromSide = bx0 < b.x || bx0 > b.x + b.w;
          if (fromSide) S.vx = -S.vx; else S.vy = -S.vy;
          S.bx = bx0; S.by = by0;
          break;
        }
      }

      if (S.bricks.every((b) => b.hp <= 0)) { S.mode = "won"; snd("success"); finish(); return; }

      if (S.by > H + 20) {
        S.lives--; S.shake = 0.25;
        snd("lose");
        if (S.lives <= 0) { S.mode = "lost"; finish(); }
        else S.mode = "ready";
      }
    };

    const update = (dt: number) => {
      S.blink += dt;
      if (S.shake > 0) S.shake -= dt;
      if (S.left) S.px -= 520 * dt;
      if (S.right) S.px += 520 * dt;
      S.px = Math.max(S.pw / 2, Math.min(W - S.pw / 2, S.px));
      for (const p of S.sparks) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }
      S.sparks = S.sparks.filter((p) => p.life > 0);

      if (S.mode === "ready") { S.bx = S.px; S.by = PAD_Y - S.br - 2; return; }
      if (S.mode !== "play") return;
      S.trail.push({ x: S.bx, y: S.by });
      if (S.trail.length > 9) S.trail.shift();
      const sub = 4;
      for (let i = 0; i < sub && S.mode === "play"; i++) step(dt / sub);
    };

    /* ── draw ── */
    const rr = (x: number, y: number, w: number, h: number, r: number) => {
      ctx.beginPath(); ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    };

    const draw = () => {
      ctx.save();
      if (S.shake > 0) ctx.translate((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5);
      ctx.fillStyle = "#000"; ctx.fillRect(-10, -10, W + 20, H + 20);

      // HUD
      ctx.textAlign = "left"; ctx.fillStyle = "#86868b"; ctx.font = "600 12px -apple-system, 'Inter', sans-serif";
      ctx.fillText("SCORE", 14, 22); ctx.fillText("LEVEL", W / 2 - 18, 22);
      ctx.textAlign = "right"; ctx.fillText("LIVES", W - 14, 22);
      ctx.fillStyle = "#f5f5f7"; ctx.font = "600 18px -apple-system, 'Inter', sans-serif";
      ctx.textAlign = "left"; ctx.fillText(String(S.score), 14, 42);
      ctx.textAlign = "center"; ctx.fillText(String(S.level), W / 2, 42);
      ctx.textAlign = "right";
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = i < S.lives ? "#f5f5f7" : "rgba(255,255,255,.18)";
        ctx.beginPath(); ctx.arc(W - 20 - i * 18, 38, 5, 0, Math.PI * 2); ctx.fill();
      }

      // bricks
      for (const b of S.bricks) {
        if (b.hp <= 0) continue;
        const g = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
        const s = b.shade;
        g.addColorStop(0, `rgb(${s},${s},${s})`); g.addColorStop(1, `rgb(${Math.max(s - 40, 40)},${Math.max(s - 40, 40)},${Math.max(s - 40, 40)})`);
        ctx.fillStyle = g; rr(b.x, b.y, b.w, b.h, 5); ctx.fill();
        if (b.hp > 1) { ctx.strokeStyle = "rgba(0,0,0,.55)"; ctx.lineWidth = 2; rr(b.x + 2, b.y + 2, b.w - 4, b.h - 4, 3); ctx.stroke(); }
      }

      // sparks
      for (const p of S.sparks) { ctx.fillStyle = `rgba(255,255,255,${Math.max(p.life * 2, 0)})`; ctx.fillRect(p.x, p.y, 3, 3); }

      // paddle
      const pg = ctx.createLinearGradient(0, PAD_Y, 0, PAD_Y + 10);
      pg.addColorStop(0, "#ffffff"); pg.addColorStop(1, "#c7c7cc");
      ctx.fillStyle = pg; rr(S.px - S.pw / 2, PAD_Y, S.pw, 10, 5); ctx.fill();

      // ball trail + ball
      S.trail.forEach((t, i) => { ctx.fillStyle = `rgba(255,255,255,${(i / S.trail.length) * 0.18})`; ctx.beginPath(); ctx.arc(t.x, t.y, S.br * (0.4 + (i / S.trail.length) * 0.6), 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = "rgba(255,255,255,.16)"; ctx.beginPath(); ctx.arc(S.bx, S.by, S.br + 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(S.bx, S.by, S.br, 0, Math.PI * 2); ctx.fill();

      // overlays
      ctx.textAlign = "center";
      if (S.mode !== "play") {
        ctx.fillStyle = S.mode === "ready" ? "rgba(0,0,0,0)" : "rgba(0,0,0,.65)"; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#f5f5f7";
        if (S.mode === "ready") {
          if (Math.floor(S.blink * 1.6) % 2 === 0) { ctx.font = "500 14px -apple-system, 'Inter', sans-serif"; ctx.fillStyle = "#86868b"; ctx.fillText("Click, tap or press Space to launch", W / 2, H / 2 + 60); }
        } else if (S.mode === "won") {
          ctx.font = "600 34px -apple-system, 'Inter', sans-serif"; ctx.fillText("Level cleared.", W / 2, H / 2 - 4);
          ctx.font = "400 15px -apple-system, 'Inter', sans-serif"; ctx.fillStyle = "#86868b"; ctx.fillText("Click or press Space for the next level", W / 2, H / 2 + 26);
        } else {
          ctx.font = "600 34px -apple-system, 'Inter', sans-serif"; ctx.fillText("Game over.", W / 2, H / 2 - 14);
          ctx.font = "400 15px -apple-system, 'Inter', sans-serif"; ctx.fillStyle = "#86868b";
          ctx.fillText(`Score ${S.score}${best ? `  ·  Best ${best}` : ""}`, W / 2, H / 2 + 14);
          ctx.fillText("Click or press Space to play again", W / 2, H / 2 + 40);
        }
      }
      ctx.restore();
    };

    let raf = 0, last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now; update(dt); draw();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onKey = (e: KeyboardEvent) => {
      if (e.code === "ArrowLeft" || e.code === "KeyA") { S.left = true; e.preventDefault(); }
      else if (e.code === "ArrowRight" || e.code === "KeyD") { S.right = true; e.preventDefault(); }
      else if (e.code === "Space" || e.code === "Enter") { e.preventDefault(); if (!e.repeat) launch(); }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "ArrowLeft" || e.code === "KeyA") S.left = false;
      if (e.code === "ArrowRight" || e.code === "KeyD") S.right = false;
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKeyUp);

    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      S.px = ((e.clientX - r.left) / r.width) * W;
    };
    const down = (e: PointerEvent) => { move(e); launch(); };
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerdown", down);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKeyUp);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerdown", down);
    };
  }, []);

  return (
    <GameShell
      title="Breakout"
      subtitle="Wozniak’s 1976 classic — the game that helped build Apple"
      accent="#f5f5f7"
      maxWidth={600}
      onClose={onClose}
      footer={<span><b>Mouse / touch / ← →</b> move · <b>Space</b> launch · <b>Esc</b> close</span>}
    >
      <canvas
        ref={canvasRef}
        className="w-full rounded-xl block touch-none select-none"
        style={{ aspectRatio: `${W} / ${H}`, background: "#000", cursor: "none" }}
      />
    </GameShell>
  );
}
