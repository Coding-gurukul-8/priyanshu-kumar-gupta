/* ──────────────────────────────────────────────────────────────────────────
   Netflix-style "N" reveal — framework-free canvas renderer.

   Concept (studied from NetflixIntro-main, rebuilt from scratch):
   the reference paints each stroke of the N with a "brush" — 31 vertical strands
   of light whose ragged, soft tips sweep across a bar. We keep that idea (it is
   what gives the real ident its feathered, furry leading edge) but drive it from
   ONE frame-independent clock and draw it in each stroke's own coordinate frame:

     • left / right bars: strands run vertically, the front rises bottom → top
     • diagonal: the frame is rotated to the ribbon's true axis, so the strands run
       parallel to the ribbon and the front travels exactly along it, top-left →
       bottom-right. The highlight rides that same front, so it can never drift
       off the geometry.

   Every stroke has its own pre-shaded layer (bars lit on one edge, diagonal with
   fold shadows). Per frame: strands → alpha mask, shade is poured into the mask
   (source-in), a hot band is added only where light exists (source-atop), and the
   result is composited. Letter edges therefore always come from the real polygon.
   ────────────────────────────────────────────────────────────────────────── */

/* ── timeline (seconds). TU / DUM match the two sound cues. ───────────────── */
export const TU = 0.7;          // left bar starts to rise
export const DUM = 1.9;         // the N is complete
export const PUSH = 2.6;        // fly toward the camera
export const PUSH_LEN = 1.0;
export const NAME = 3.6;
export const TOTAL = 7.0;

const BAR_DUR = 0.62;
const BAR_GAP = 0.14;
const DIAG_DUR = 0.82;   // starts while the right bar is still settling — no dead air
const SHEEN_START = DUM + 0.1;
const SHEEN_DUR = 0.62;

/* ── geometry, in the same 100 × 150 space as BrandMarks' NetflixN ─────────── */
const W = 100;
const H = 150;
const BAR_W = 24;
const L_X = 6;
const R_X = 70;
/** diagonal ribbon: (6,0) (30,0) (94,150) (70,150) — identical to the static mark */
const D_TOP_CX = 18;                         // centre of its top edge
const D_DX = R_X - L_X;                      // 64 — horizontal travel of the centre-line
const D_LEN = Math.hypot(D_DX, H);           // length of the ribbon's centre-line
const D_THETA = Math.atan2(D_DX, H);         // lean from vertical
const D_WIDTH = BAR_W * Math.cos(D_THETA);   // true (perpendicular) ribbon width
const D_PAD = (BAR_W / 2) * Math.sin(D_THETA); // end-cap overhang along the axis
const MARGIN = 8;                            // canvas padding around the mark (units)
export const CANVAS_W = W + MARGIN * 2;
export const CANVAS_H = H + MARGIN * 2;

const STRANDS = 31;                          // same count as the reference brush

/* ── easing ─────────────────────────────────────────────────────────────── */
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (t: number) => ((ax * t + bx) * t + cx) * t;
  const Y = (t: number) => ((ay * t + by) * t + cy) * t;
  const dX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const e = X(t) - x;
      const d = dX(t);
      if (Math.abs(e) < 1e-5 || Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    if (t < 0 || t > 1) { // bisection fallback
      let lo = 0, hi = 1; t = x;
      for (let i = 0; i < 20; i++) { if (X(t) < x) lo = t; else hi = t; t = (lo + hi) / 2; }
    }
    return Y(t);
  };
}
const easeBar = bezier(0.22, 1, 0.36, 1);       // fast lift, long soft landing
const easeDiag = bezier(0.42, 0, 0.18, 1);      // eases in, settles exactly on the DUM beat
const easePush = bezier(0.55, 0, 0.9, 0.45);    // same curve the old push used
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (v: number) => { const x = clamp01(v); return x * x * (3 - 2 * x); };
const frac = (v: number) => v - Math.floor(v);
/** deterministic hash → [0,1) so every run (and SSR/CSR) draws identical strands */
const hash = (i: number, k: number) => frac(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453);

type Ctx = CanvasRenderingContext2D;
type Cnv = HTMLCanvasElement;

interface Strand { lead: number; fur: number }
function makeStrands(len: number, seed: number): { strands: Strand[]; maxLead: number; maxFur: number } {
  const maxLead = len * 0.18;
  const maxFur = len * 0.32;
  const strands: Strand[] = [];
  for (let i = 0; i < STRANDS; i++) {
    strands.push({
      lead: hash(i, seed) * maxLead,
      fur: len * (0.1 + 0.22 * hash(i, seed + 9)),
    });
  }
  return { strands, maxLead, maxFur };
}

export interface MarkRenderer {
  /** draw the mark at absolute intro time `t` (seconds); returns 0‥1 how much of the N is lit */
  draw(t: number): number;
  /** re-allocate for a new CSS size / pixel ratio */
  resize(cssWidth: number, cssHeight: number, pixelRatio: number): void;
}

export function createMarkRenderer(canvas: Cnv): MarkRenderer {
  const ctx = canvas.getContext("2d") as Ctx;
  const work = document.createElement("canvas");
  const wctx = work.getContext("2d") as Ctx;
  const shades: { L: Cnv; R: Cnv; D: Cnv } = {
    L: document.createElement("canvas"),
    R: document.createElement("canvas"),
    D: document.createElement("canvas"),
  };
  let k = 1; // canvas pixels per logo unit

  const barFur = makeStrands(H, 3);
  const barFurR = makeStrands(H, 17);
  const diagFur = makeStrands(D_LEN + D_PAD * 2, 41);

  /* put a context into logo units (with canvas margin) */
  const toLogo = (c: Ctx) => c.setTransform(k, 0, 0, k, MARGIN * k, MARGIN * k);

  /* ── static shading, rendered once per size ─────────────────────────────── */
  function paintShades() {
    for (const s of Object.values(shades)) { s.width = canvas.width; s.height = canvas.height; }

    // left bar — lit face, falling into shadow where the ribbon folds over it
    let c = shades.L.getContext("2d") as Ctx; toLogo(c);
    let g = c.createLinearGradient(L_X, 0, L_X + BAR_W, 0);
    g.addColorStop(0, "#b1060f"); g.addColorStop(0.45, "#e50914"); g.addColorStop(1, "#7a050c");
    c.fillStyle = g; c.fillRect(L_X, 0, BAR_W, H);
    depth(c, L_X, BAR_W);

    // right bar — mirror lighting
    c = shades.R.getContext("2d") as Ctx; toLogo(c);
    g = c.createLinearGradient(R_X, 0, R_X + BAR_W, 0);
    g.addColorStop(0, "#7a050c"); g.addColorStop(0.55, "#e50914"); g.addColorStop(1, "#b1060f");
    c.fillStyle = g; c.fillRect(R_X, 0, BAR_W, H);
    depth(c, R_X, BAR_W);

    // diagonal ribbon
    c = shades.D.getContext("2d") as Ctx; toLogo(c);
    const poly = () => { c.beginPath(); c.moveTo(6, 0); c.lineTo(30, 0); c.lineTo(94, H); c.lineTo(70, H); c.closePath(); };
    g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#ff3340"); g.addColorStop(0.5, "#e50914"); g.addColorStop(1, "#bd0812");
    poly(); c.fillStyle = g; c.fill();
    c.save(); poly(); c.clip();
    // fold shadows where the ribbon dives behind each bar
    let s = c.createLinearGradient(0, 0, 0, 52);
    s.addColorStop(0, "rgba(0,0,0,.30)"); s.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = s; c.beginPath(); c.moveTo(6, 0); c.lineTo(30, 0); c.lineTo(30, 52); c.closePath(); c.fill();
    s = c.createLinearGradient(0, 98, 0, H);
    s.addColorStop(0, "rgba(0,0,0,0)"); s.addColorStop(1, "rgba(0,0,0,.34)");
    c.fillStyle = s; c.beginPath(); c.moveTo(94, H); c.lineTo(70, H); c.lineTo(70, 98); c.closePath(); c.fill();
    // soft crease along the ribbon's upper-left edge — gives it thickness
    const e = c.createLinearGradient(6, 0, 20, 0);
    e.addColorStop(0, "rgba(255,255,255,.16)"); e.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = e; c.fillRect(0, 0, W, H);
    c.restore();
  }
  /** top-lit, bottom-weighted shading shared by both bars */
  function depth(c: Ctx, x: number, w: number) {
    const v = c.createLinearGradient(0, 0, 0, H);
    v.addColorStop(0, "rgba(255,255,255,.07)"); v.addColorStop(0.35, "rgba(255,255,255,0)");
    v.addColorStop(1, "rgba(0,0,0,.22)");
    c.fillStyle = v; c.fillRect(x, 0, w, H);
  }

  /* ── strands: draw one stroke's reveal mask in its own frame ────────────── */
  function strands(
    c: Ctx, set: ReturnType<typeof makeStrands>,
    uMin: number, uMax: number, v0: number, v1: number, p: number,
  ) {
    const span = v1 - v0;
    const travel = span + set.maxLead + set.maxFur;
    const du = (uMax - uMin) / STRANDS;
    c.fillStyle = "#fff";
    for (let i = 0; i < STRANDS; i++) {
      const { lead, fur } = set.strands[i];
      const tip = v0 + p * travel - lead;           // where this strand currently ends
      if (tip <= v0) continue;
      const u = uMin + i * du;
      const len = tip - v0;
      const solid = clamp01((len - fur) / len);     // fraction of the strand that is fully lit
      const g = c.createLinearGradient(0, v0, 0, tip);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(solid, "rgba(255,255,255,1)");
      g.addColorStop(solid + (1 - solid) * 0.55, "rgba(255,255,255,.42)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = g;
      c.fillRect(u - 0.03, v0, du + 0.06, len);     // +0.06 overlap hides AA seams
    }
  }

  /** hot band riding the reveal front (only lands where the mask has light) */
  function hotBand(c: Ctx, uMin: number, uMax: number, v0: number, v1: number, p: number, set: ReturnType<typeof makeStrands>) {
    const span = v1 - v0;
    const travel = span + set.maxLead + set.maxFur;
    const centre = v0 + p * travel - set.maxLead * 0.5 - set.maxFur * 0.55;
    const half = span * 0.2;
    const I = Math.pow(Math.sin(Math.PI * clamp01(p)), 0.9) * 0.55;
    if (I < 0.01) return;
    const g = c.createLinearGradient(0, centre - half, 0, centre + half * 0.55);
    g.addColorStop(0, "rgba(255,70,60,0)");
    g.addColorStop(0.7, `rgba(255,105,95,${I})`);
    g.addColorStop(1, "rgba(255,70,60,0)");
    c.fillStyle = g;
    c.fillRect(uMin - 1, v0 - 1, uMax - uMin + 2, span + 2);
  }

  /** one stroke → work canvas → main canvas */
  function stroke(
    which: "L" | "R" | "D", p: number,
    frame: () => void, uMin: number, uMax: number, v0: number, v1: number,
    set: ReturnType<typeof makeStrands>, clip: () => void,
  ) {
    if (p <= 0) return;
    wctx.globalCompositeOperation = "source-over";
    wctx.setTransform(1, 0, 0, 1, 0, 0);
    wctx.clearRect(0, 0, work.width, work.height);

    // 1 — strands as alpha mask, clipped to the stroke's real outline
    wctx.save();
    toLogo(wctx); clip(); wctx.clip();
    frame();
    strands(wctx, set, uMin, uMax, v0, v1, p);
    wctx.restore();

    // 2 — pour the pre-shaded stroke into the mask
    wctx.setTransform(1, 0, 0, 1, 0, 0);
    wctx.globalCompositeOperation = "source-in";
    wctx.drawImage(shades[which], 0, 0);

    // 3 — hot band, only where light already exists
    wctx.globalCompositeOperation = "source-atop";
    wctx.save();
    toLogo(wctx);
    frame();
    hotBand(wctx, uMin, uMax, v0, v1, p, set);
    wctx.restore();

    wctx.globalCompositeOperation = "source-over";
    ctx.drawImage(work, 0, 0);
  }

  /* each stroke's local frame (u across, v along the direction of travel) */
  const frameBarL = (c: Ctx) => () => { c.translate(L_X, H); c.scale(1, -1); };
  const frameBarR = (c: Ctx) => () => { c.translate(R_X, H); c.scale(1, -1); };
  const frameDiag = (c: Ctx) => () => { c.translate(D_TOP_CX, 0); c.rotate(-D_THETA); };

  const clipL = () => { wctx.beginPath(); wctx.rect(L_X, 0, BAR_W, H); };
  const clipR = () => { wctx.beginPath(); wctx.rect(R_X, 0, BAR_W, H); };
  const clipD = () => {
    wctx.beginPath(); wctx.moveTo(6, 0); wctx.lineTo(30, 0); wctx.lineTo(94, H); wctx.lineTo(70, H); wctx.closePath();
  };

  /** glint travelling along the ribbon axis across the finished N */
  function sheen(q: number) {
    if (q <= 0 || q >= 1) return;
    const a = Math.sin(Math.PI * q) * 0.5;
    const pos = -14 + (D_LEN + 28) * easeDiag(q);
    ctx.save();
    ctx.globalCompositeOperation = "source-atop";
    toLogo(ctx);
    ctx.translate(D_TOP_CX, 0);
    ctx.rotate(-D_THETA);
    const g = ctx.createLinearGradient(0, pos - 22, 0, pos + 22);
    g.addColorStop(0, "rgba(255,170,160,0)");
    g.addColorStop(0.5, `rgba(255,190,180,${a})`);
    g.addColorStop(1, "rgba(255,170,160,0)");
    ctx.fillStyle = g;
    ctx.fillRect(-80, pos - 22, 160, 44);
    ctx.restore();
  }

  function draw(t: number) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const pL = easeBar((t - TU) / BAR_DUR);
    const pR = easeBar((t - TU - BAR_GAP) / BAR_DUR);
    const pD = easeDiag((t - (DUM - DIAG_DUR)) / DIAG_DUR);

    // paint order matches the real mark: bars first, ribbon folds over them
    stroke("L", pL, frameBarL(wctx), 0, BAR_W, 0, H, barFur, clipL);
    stroke("R", pR, frameBarR(wctx), 0, BAR_W, 0, H, barFurR, clipR);
    stroke("D", pD, frameDiag(wctx), -D_WIDTH / 2, D_WIDTH / 2, -D_PAD, D_LEN + D_PAD, diagFur, clipD);

    // DUM: one brief, warm flush over the whole mark, then it settles
    const q = (t - DUM) / 0.75;
    if (q > 0 && q < 1) {
      const flush = Math.pow(Math.sin(Math.PI * Math.pow(q, 0.7)), 2) * 0.2;
      ctx.save();
      ctx.globalCompositeOperation = "source-atop";
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = `rgba(255,70,60,${flush})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
    }
    sheen((t - SHEEN_START) / SHEEN_DUR);

    return (pL + pR + pD) / 3;
  }

  function resize(cssWidth: number, cssHeight: number, pixelRatio: number) {
    // a little supersampling so the closing push stays crisp (capped for memory)
    const scale = Math.min(Math.max(pixelRatio, 1), 2) * 1.3;
    let w = Math.round(cssWidth * scale);
    let h = Math.round((w * CANVAS_H) / CANVAS_W);
    if (w > 1500) { w = 1500; h = Math.round((w * CANVAS_H) / CANVAS_W); }
    void cssHeight;
    canvas.width = w; canvas.height = h;
    work.width = w; work.height = h;
    k = w / CANVAS_W;
    paintShades();
  }

  return { draw, resize };
}

/* ──────────────────────────────────────────────────────────────────────────
   "Lumières" — the spectrum streaks of the reference (effect-lumieres).
   Studied from the ZIP: 28 thin vertical lamps living inside the LEFT bar, in
   that exact palette and at those exact positions (left % / width % of the bar).
   v17: they stay OFF while the N stands alone. The moment it starts to push toward
   the camera they appear layered INSIDE the N (clipped to its silhouette, spread across
   all three strokes), then the clip releases and odd lamps drift left / even lamps drift
   right, stretching sideways (scaleX 3) as the letter zooms past.
   Every lamp also has a twin (its ::before) offset inside it and a slightly slower
   clock — that doubling is what makes the streaks shimmer instead of read as bars.
   Delays are a deterministic hash (not Math.random) so every playback is identical.
   ────────────────────────────────────────────────────────────────────────── */
export const LAMP_X0 = -70;       // lamp canvas extent, in logo units (room to drift sideways)
export const LAMP_W = 240;
export const LAMP_Y0 = -12;
export const LAMP_H = 174;

/** [colour rgb, left %, width %] — verbatim from NetflixIntro-main/style.sass */
const LAMPS: [string, number, number][] = [
  ["255,1,0", 0.7, 1.0], ["255,222,1", 2.2, 1.4], ["255,0,204", 5.8, 2.1], ["4,253,143", 10.1, 2.0],
  ["255,1,0", 12.9, 1.4], ["255,150,0", 15.3, 2.8], ["0,132,255", 21.2, 2.5], ["248,64,6", 25.0, 2.5],
  ["255,198,1", 30.5, 3.0], ["255,72,0", 36.3, 3.0], ["253,1,0", 41.0, 2.2], ["1,255,255", 44.2, 2.6],
  ["255,198,1", 51.7, 0.5], ["255,198,1", 52.1, 1.8], ["0,120,254", 53.8, 2.3], ["0,128,255", 57.2, 2.0],
  ["255,174,1", 62.3, 2.9], ["255,0,191", 65.8, 1.7], ["166,1,244", 72.8, 0.8], ["243,11,52", 74.3, 2.0],
  ["255,0,191", 79.8, 2.0], ["4,253,143", 78.2, 2.0], ["1,255,255", 78.5, 2.0], ["162,1,255", 85.3, 1.1],
  ["236,0,20", 86.9, 1.1], ["0,120,254", 88.8, 2.0], ["255,0,54", 92.4, 2.4], ["6,249,140", 96.2, 2.1],
];

export interface LampRenderer {
  draw(t: number): void;
  resize(cssWidth: number, pixelRatio: number): void;
}

export function createLampRenderer(canvas: Cnv): LampRenderer {
  const ctx = canvas.getContext("2d") as Ctx;
  let k = 1;

  /** the N's silhouette (all three strokes as one nonzero-winding path) */
  function nPath() {
    ctx.beginPath();
    ctx.rect(L_X, 0, BAR_W, H);
    ctx.rect(R_X, 0, BAR_W, H);
    ctx.moveTo(6, 0); ctx.lineTo(30, 0); ctx.lineTo(94, H); ctx.lineTo(70, H); ctx.closePath();
  }

  function drawLamp(i: number, twin: boolean, t: number, gain: number) {
    const [rgb, leftPct, widthPct] = LAMPS[i];
    const d = hash(i, twin ? 71 : 53) * 0.4;                   // random 0‥0.4 s delay, like the reference
    const start = PUSH + 0.02 + d + (twin ? 0.06 : 0);
    const appear = smooth((t - start) / 0.4);
    if (appear <= 0) return;
    const q = clamp01((t - start) / (twin ? 1.75 : 1.6));
    const f = Math.pow(q, 2.4);                                // slow at first, then a burst outward
    const dir = (i + 1) % 2 === 1 ? -1 : 1;                    // odd → left, even → right
    const reach = 38 * (0.7 + 0.6 * hash(i, 5));
    const base = L_X + (leftPct / 100) * (R_X + BAR_W - L_X) + (twin ? hash(i, 88) * 1.2 : 0);   // across the whole N
    const x = base + dir * reach * f * (twin ? 0.92 : 1);
    const w = Math.max(0.3, (widthPct / 100) * (R_X + BAR_W - L_X) * 0.5) * (1 + 2 * f);   // scaleX(3)
    const a = gain * appear * (twin ? 0.42 : 0.7) * (1 - 0.5 * f);

    const glow = w * 3;
    const g = ctx.createLinearGradient(x - glow, 0, x + glow, 0);
    g.addColorStop(0, `rgba(${rgb},0)`);
    g.addColorStop(0.5, `rgba(${rgb},${(a * 0.16).toFixed(3)})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - glow, 0, glow * 2, H);
    ctx.fillStyle = `rgba(${rgb},${a.toFixed(3)})`;            // bright core line
    ctx.fillRect(x - w / 2, 0, w, H);
  }

  function draw(t: number) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (t < PUSH) return;                                      // the standing N stays clean
    ctx.setTransform(k, 0, 0, k, -LAMP_X0 * k, -LAMP_Y0 * k);
    ctx.globalCompositeOperation = "source-over";              // colours stay distinct — additive stacking blew out to white
    // release: 0 = lines live only inside the N, 1 = free to spread over the screen
    const r = smooth((t - PUSH - 0.25) / 0.8);
    if (r > 0) for (let i = 0; i < LAMPS.length; i++) { drawLamp(i, true, t, r); drawLamp(i, false, t, r); }
    if (r < 1) {
      ctx.save();
      nPath(); ctx.clip();
      for (let i = 0; i < LAMPS.length; i++) { drawLamp(i, true, t, 1 - r); drawLamp(i, false, t, 1 - r); }
      ctx.restore();
    }
    // fade the streaks out toward the top and bottom of the bar
    ctx.setTransform(k, 0, 0, k, -LAMP_X0 * k, -LAMP_Y0 * k);
    ctx.globalCompositeOperation = "destination-in";
    const m = ctx.createLinearGradient(0, 0, 0, H);
    m.addColorStop(0, "rgba(0,0,0,0)"); m.addColorStop(0.1, "rgba(0,0,0,1)");
    m.addColorStop(0.9, "rgba(0,0,0,1)"); m.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = m;
    ctx.fillRect(LAMP_X0, 0, LAMP_W, H);
    ctx.globalCompositeOperation = "source-over";
  }

  function resize(cssWidth: number, pixelRatio: number) {
    const w = Math.min(1200, Math.round(cssWidth * Math.min(Math.max(pixelRatio, 1), 1.5)));
    canvas.width = w;
    canvas.height = Math.round((w * LAMP_H) / LAMP_W);
    k = w / LAMP_W;
  }
  return { draw, resize };
}

/* ── DOM-layer curves (glow, pulse, push) — pure functions of time ─────────── */
export function pulseScale(t: number) {
  const q = (t - DUM) / 0.6;
  return q > 0 && q < 1 ? 1 + 0.05 * Math.pow(Math.sin(Math.PI * q), 2) : 1;
}
export function pushState(t: number) {
  const q = clamp01((t - PUSH) / PUSH_LEN);
  return { scale: 1 + 4.2 * easePush(q), opacity: 1 - smooth((q - 0.4) / 0.6) };
}
export function ambientOpacity(t: number) {
  const rise = smooth(t / 0.9);
  const fall = 1 - smooth((t - (DUM + 0.5)) / 1.4);
  const breathe = 1 + 0.06 * Math.sin(t * 2.2);
  return rise * fall * breathe;
}
/** born with the push, outlive the N a little, dissolve into the dark before the name */
export function lampOpacity(t: number) {
  return smooth((t - PUSH) / 0.3) * (1 - smooth((t - (PUSH + 0.7)) / 0.9));
}
export function bloomState(t: number) {
  const q = (t - DUM) / 1.9;
  if (q <= 0 || q >= 1) return { opacity: 0, scale: 0.7 };
  const opacity = q < 0.2 ? smooth(q / 0.2) : 1 - smooth((q - 0.2) / 0.8);
  return { opacity, scale: 0.7 + 0.65 * (1 - Math.pow(1 - q, 2)) };
}
