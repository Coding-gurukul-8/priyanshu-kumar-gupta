"use client";

import { useEffect, useRef } from "react";
import { useApp } from "@/lib/AppContext";
import { GameShell } from "./GameShell";

/* ───────────────────────────────────────────────────────────────────────────
   Prime Dash — Amazon's delivery game. Top-down, three lanes. Steer the van,
   grab parcels (+1) and "Prime" parcels (+5), dodge cones and potholes.
   Three lives. Speed climbs every 8 parcels. Best score is saved locally.
   ─────────────────────────────────────────────────────────────────────────── */

const W = 360;
const H = 520;
const LANES = 3;
const ROAD_X = 40;
const ROAD_W = W - ROAD_X * 2;
const LANE_W = ROAD_W / LANES;
const VAN_Y = H - 100;
const laneX = (l: number) => ROAD_X + LANE_W * l + LANE_W / 2;
const START_SPEED = 150;   // px/s — gentler than before (was 220)
const SPEED_STEP = 18;     // added every 8 parcels (was 28)
const MAX_SPEED = 400;     // cap (was 520)
const MIN_GAP_PX = 230;    // minimum vertical distance between spawn rows, keeps every row dodgeable

type Kind = "parcel" | "prime" | "cone" | "hole";
interface Item { lane: number; y: number; kind: Kind; }
interface Pop { x: number; y: number; text: string; life: number; color: string; }

export function PrimeDashGame({ onClose }: { onClose: () => void }) {
  const { playSound } = useApp();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const soundRef = useRef(playSound);
  useEffect(() => { soundRef.current = playSound; }, [playSound]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const dpr = Math.min(window.devicePixelRatio || 1, window.matchMedia?.("(pointer: coarse)").matches ? 1.5 : 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const ctx = canvas.getContext("2d")!;
    ctx.scale(dpr, dpr);
    const snd = (t: Parameters<typeof playSound>[0]) => soundRef.current(t);

    const KEY = "pk_primedash_hi";
    let best = 0;
    try { best = Number(localStorage.getItem(KEY) || 0); } catch { /* storage blocked */ }

    const S = {
      mode: "ready" as "ready" | "run" | "over",
      lane: 1, vx: laneX(1), speed: START_SPEED, score: 0, parcels: 0, lives: 3,
      items: [] as Item[], pops: [] as Pop[],
      spawn: 0, scroll: 0, hurt: 0, blink: 0, rows: 0,
    };

    const reset = () => {
      Object.assign(S, { mode: "run", lane: 1, vx: laneX(1), speed: START_SPEED, score: 0, parcels: 0, lives: 3, items: [], pops: [], spawn: 1.0, hurt: 0, rows: 0 });
    };
    const steer = (d: number) => {
      if (S.mode === "ready" || S.mode === "over") { reset(); return; }
      S.lane = Math.max(0, Math.min(LANES - 1, S.lane + d));
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a") { e.preventDefault(); steer(-1); }
      else if (e.key === "ArrowRight" || e.key === "d") { e.preventDefault(); steer(1); }
      else if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (S.mode !== "run") reset(); }
    };
    let touchX: number | null = null;
    let swiped = false;
    let hazardRun = 0;
    const down = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * W;
      if (S.mode !== "run") { reset(); return; }
      touchX = e.clientX;
      swiped = false;
      steer(x < W / 2 ? -1 : 1);
    };
    /* dragging a finger sideways steps one lane per ~40px, so a swipe also works */
    const move = (e: PointerEvent) => {
      if (touchX === null || S.mode !== "run") return;
      const dx = e.clientX - touchX;
      if (Math.abs(dx) > 40) { steer(dx > 0 ? 1 : -1); touchX = e.clientX; swiped = true; }
    };
    const up = () => { touchX = null; };
    window.addEventListener("keydown", onKey);
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);

    /* One "row" per spawn. The first rows are parcels only; after that a row is
       either parcels or at most TWO hazards, so at least one lane is always open. */
    const spawnItem = () => {
      S.rows += 1;
      const lane = Math.floor(Math.random() * LANES);
      if (S.rows <= 3) { S.items.push({ lane, y: -40, kind: Math.random() < 0.2 ? "prime" : "parcel" }); return; }
      const r = hazardRun >= 2 ? 0 : Math.random();
      if (r < 0.5) { hazardRun = 0; S.items.push({ lane, y: -40, kind: r < 0.44 ? "parcel" : "prime" }); return; }
      hazardRun += 1;
      S.items.push({ lane, y: -40, kind: Math.random() < 0.5 ? "cone" : "hole" });
      if (S.rows > 8 && Math.random() < 0.25) {
        const other = (lane + 1 + Math.floor(Math.random() * 2)) % LANES;
        S.items.push({ lane: other, y: -40, kind: Math.random() < 0.5 ? "cone" : "hole" });
      }
    };

    const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
      ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
    };

    const drawVan = (x: number, y: number) => {
      ctx.save(); ctx.translate(x, y);
      ctx.fillStyle = "rgba(0,0,0,.25)"; roundRect(-20, -34, 44, 74, 8); ctx.fill();
      ctx.fillStyle = "#ffffff"; roundRect(-22, -38, 44, 74, 8); ctx.fill();
      ctx.fillStyle = "#232f3e"; roundRect(-17, -32, 34, 14, 4); ctx.fill();              // windscreen
      ctx.fillStyle = "#ff9900"; ctx.fillRect(-22, -4, 44, 6);                              // smile stripe
      ctx.strokeStyle = "#ff9900"; ctx.lineWidth = 2.5; ctx.beginPath();
      ctx.arc(0, 18, 11, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();                   // smile
      ctx.fillStyle = "#fff6c2"; ctx.fillRect(-19, -40, 7, 3); ctx.fillRect(12, -40, 7, 3); // headlights
      ctx.restore();
    };

    const drawItem = (it: Item) => {
      const x = laneX(it.lane), y = it.y;
      if (it.kind === "parcel" || it.kind === "prime") {
        const prime = it.kind === "prime";
        ctx.fillStyle = prime ? "#00a8e1" : "#c8913f"; roundRect(x - 15, y - 15, 30, 30, 4); ctx.fill();
        ctx.fillStyle = prime ? "#ffffff" : "#e8c27a"; ctx.fillRect(x - 3, y - 15, 6, 30);
        if (prime) { ctx.fillStyle = "#fff"; ctx.font = "bold 8px sans-serif"; ctx.textAlign = "center"; ctx.fillText("prime", x + 0, y + 4); }
      } else if (it.kind === "cone") {
        ctx.fillStyle = "#ff6a00"; ctx.beginPath(); ctx.moveTo(x, y - 18); ctx.lineTo(x + 14, y + 14); ctx.lineTo(x - 14, y + 14); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.fillRect(x - 8, y - 2, 16, 5);
      } else {
        ctx.fillStyle = "#16181c"; ctx.beginPath(); ctx.ellipse(x, y, 24, 14, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#444"; ctx.lineWidth = 2; ctx.stroke();
      }
    };

    let raf = 0, last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000); last = now;
      S.blink += dt;
      S.vx += (laneX(S.lane) - S.vx) * Math.min(1, dt * 16);

      if (S.mode === "run") {
        S.speed = Math.min(MAX_SPEED, S.speed + 1.5 * dt); // slow time-based ramp on top of the parcel steps
        S.scroll = (S.scroll + S.speed * dt) % 40;
        S.spawn -= dt;
        if (S.spawn <= 0) { spawnItem(); S.spawn = MIN_GAP_PX / S.speed + Math.random() * 0.25; }
        S.hurt = Math.max(0, S.hurt - dt);
        for (const it of S.items) it.y += S.speed * dt;
        for (const it of S.items) {
          if (it.y > VAN_Y - 44 && it.y < VAN_Y + 38 && Math.abs(laneX(it.lane) - S.vx) < (it.kind === "parcel" || it.kind === "prime" ? 30 : 22)) {
            it.y = H + 99; // consume
            if (it.kind === "parcel" || it.kind === "prime") {
              const pts = it.kind === "prime" ? 5 : 1;
              S.score += pts; S.parcels += 1;
              S.pops.push({ x: laneX(it.lane), y: VAN_Y - 30, text: `+${pts}`, life: 0.7, color: "#ff9900" });
              snd("collect");
              if (S.parcels % 8 === 0) S.speed = Math.min(MAX_SPEED, S.speed + SPEED_STEP);
            } else if (S.hurt <= 0) {
              S.lives -= 1; S.hurt = 1;
              S.pops.push({ x: laneX(it.lane), y: VAN_Y - 30, text: "Oops!", life: 0.8, color: "#ff5a4f" });
              snd("thud");
              if (S.lives <= 0) {
                S.mode = "over"; snd("lose");
                if (S.score > best) { best = S.score; try { localStorage.setItem(KEY, String(best)); } catch { /* storage blocked */ } }
              }
            }
          }
        }
        S.items = S.items.filter((i) => i.y < H + 50);
        for (const p of S.pops) { p.y -= 40 * dt; p.life -= dt; }
        S.pops = S.pops.filter((p) => p.life > 0);
      }

      /* draw */
      ctx.fillStyle = "#e9f1e4"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#3a3f47"; ctx.fillRect(ROAD_X, 0, ROAD_W, H);
      ctx.fillStyle = "#fff"; ctx.fillRect(ROAD_X - 3, 0, 3, H); ctx.fillRect(ROAD_X + ROAD_W, 0, 3, H);
      ctx.fillStyle = "rgba(255,255,255,.7)";
      for (let l = 1; l < LANES; l++) for (let y = -40 + S.scroll; y < H; y += 40) ctx.fillRect(ROAD_X + LANE_W * l - 1.5, y, 3, 22);
      // houses with mailboxes on both verges
      ctx.fillStyle = "#c9d8c0";
      for (let y = -80 + S.scroll * 1.0; y < H; y += 120) { ctx.fillRect(4, y, 28, 70); ctx.fillRect(W - 32, y, 28, 70); }

      S.items.forEach(drawItem);
      ctx.globalAlpha = S.hurt > 0 && Math.floor(S.hurt * 10) % 2 === 0 ? 0.35 : 1;
      drawVan(S.vx, VAN_Y);
      ctx.globalAlpha = 1;
      ctx.textAlign = "center";
      for (const p of S.pops) { ctx.globalAlpha = Math.min(1, p.life * 2); ctx.fillStyle = p.color; ctx.font = "bold 16px sans-serif"; ctx.fillText(p.text, p.x, p.y); }
      ctx.globalAlpha = 1;

      // HUD
      ctx.fillStyle = "#232f3e"; ctx.fillRect(0, 0, W, 34);
      ctx.fillStyle = "#fff"; ctx.font = "bold 14px sans-serif"; ctx.textAlign = "left";
      ctx.fillText(`📦 ${S.score}`, 12, 22);
      ctx.textAlign = "center"; ctx.fillStyle = "#ff9900"; ctx.fillText(`Best ${best}`, W / 2, 22);
      ctx.textAlign = "right"; ctx.fillStyle = "#fff"; ctx.fillText("♥".repeat(Math.max(0, S.lives)) + "♡".repeat(3 - Math.max(0, S.lives)), W - 12, 22);

      if (S.mode !== "run") {
        ctx.fillStyle = "rgba(15,20,27,.78)"; ctx.fillRect(0, 34, W, H - 34);
        ctx.textAlign = "center"; ctx.fillStyle = "#ff9900"; ctx.font = "bold 28px sans-serif";
        ctx.fillText(S.mode === "ready" ? "Prime Dash" : "Delivery ended", W / 2, H / 2 - 40);
        ctx.fillStyle = "#fff"; ctx.font = "15px sans-serif";
        if (S.mode === "over") { ctx.fillText(`${S.score} points · ${S.parcels} parcels`, W / 2, H / 2 - 8); }
        else ctx.fillText("Get every parcel there on time.", W / 2, H / 2 - 8);
        if (Math.floor(S.blink * 2) % 2 === 0) { ctx.font = "bold 14px sans-serif"; ctx.fillStyle = "#ff9900"; ctx.fillText(S.mode === "ready" ? "Tap or press Space to start" : "Tap or press Space to go again", W / 2, H / 2 + 34); }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    void swiped;

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, []);

  return (
    <GameShell
      title="Prime Dash"
      subtitle="Same-day delivery — collect parcels, dodge cones and potholes"
      accent="#ff9900"
      maxWidth={420}
      onClose={onClose}
      footer={<span><b>← →</b>, tap left / right, or swipe to change lane · <b>Space</b> start · <b>Esc</b> close</span>}
    >
      <canvas
        ref={canvasRef}
        className="w-full rounded-xl block touch-none select-none"
        style={{ aspectRatio: `${W} / ${H}`, background: "#e9f1e4", maxHeight: "70vh", marginInline: "auto", width: "auto", maxWidth: "100%" }}
      />
    </GameShell>
  );
}
