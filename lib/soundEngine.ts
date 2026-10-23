"use client";

/**
 * Tiny synthesis engine (no audio files needed).
 * Shared AudioContext → voices → dry bus + reverb send → compressor/limiter → master.
 * Everything is generated with oscillators and filtered noise, so the site stays
 * dependency-free and works offline.
 */

export type SoundType =
  // brand cues
  | "netflixTu" | "netflixDum" | "appleChime" | "googleChime" | "metaConnect" | "metaDraw" | "amazonDing"
  // texture cues used by the intros
  | "key" | "enter" | "typewriter" | "carriage" | "bell" | "bubble"
  | "tapeRip" | "boxThud" | "flaps" | "whoosh" | "bootBeep" | "success"
  // UI sounds used around the site
  | "thud" | "boom" | "pop" | "click" | "chime" | "swoosh" | "like"
  // game sounds
  | "jump" | "point" | "die" | "brick" | "paddle" | "wall" | "lose" | "collect";

const MASTER_LEVEL = 0.9;

let ctx: AudioContext | null = null;
let master: GainNode;
let dry: GainNode;
let verb: ConvolverNode;
let noiseBuf: AudioBuffer;
let muted = false;
/** Seconds added to every voice of the cue currently being built (see playCueAt). */
let cueOffset = 0;
const active = new Set<AudioScheduledSourceNode>();

function makeIR(c: AudioContext, seconds: number, decay: number): AudioBuffer {
  const len = Math.floor(c.sampleRate * seconds);
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      lp += ((Math.random() * 2 - 1) - lp) * 0.3; // darker tail
      d[i] = lp * Math.pow(1 - i / len, decay);
    }
  }
  return buf;
}

/** Create/resume the context. Call from a user gesture (click) to satisfy autoplay rules. */
export function unlockAudio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.knee.value = 12;
    comp.ratio.value = 12;
    comp.attack.value = 0.003;
    comp.release.value = 0.25;

    master = ctx.createGain();
    master.gain.value = muted ? 0 : MASTER_LEVEL;

    dry = ctx.createGain();
    dry.connect(comp);

    verb = ctx.createConvolver();
    verb.buffer = makeIR(ctx, 2.8, 2.4);
    const verbOut = ctx.createGain();
    verbOut.gain.value = 0.55;
    verb.connect(verbOut);
    verbOut.connect(comp);

    comp.connect(master);
    master.connect(ctx.destination);

    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

export function setSoundMuted(m: boolean) {
  muted = m;
  if (!ctx) return;
  const t = ctx.currentTime;
  master.gain.cancelScheduledValues(t);
  master.gain.setValueAtTime(master.gain.value, t);
  master.gain.linearRampToValueAtTime(m ? 0 : MASTER_LEVEL, t + 0.05);
}

/** Cut everything that's playing or scheduled (used by the Skip button). */
export function stopAllSounds(fade = true) {
  if (!ctx) return;
  const t = ctx.currentTime;
  if (fade && !muted) {
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(master.gain.value, t);
    master.gain.linearRampToValueAtTime(0, t + 0.06);
    master.gain.linearRampToValueAtTime(MASTER_LEVEL, t + 0.25);
  }
  active.forEach((s) => {
    try { s.stop(t + (fade ? 0.07 : 0)); } catch { /* already stopped */ }
  });
  active.clear();
}

function route(node: AudioNode, reverb: number) {
  node.connect(dry);
  if (reverb > 0) {
    const s = ctx!.createGain();
    s.gain.value = reverb;
    node.connect(s);
    s.connect(verb);
  }
}

interface ToneOpts {
  f: number; dur: number; t?: number; type?: OscillatorType; gain?: number;
  attack?: number; slideTo?: number; slideTime?: number; lp?: number; verb?: number; detune?: number;
}
function tone(o: ToneOpts) {
  const c = ctx!;
  const t0 = c.currentTime + cueOffset + (o.t ?? 0) + 0.01;
  const osc = c.createOscillator();
  osc.type = o.type ?? "sine";
  osc.frequency.setValueAtTime(o.f, t0);
  if (o.slideTo) osc.frequency.exponentialRampToValueAtTime(o.slideTo, t0 + (o.slideTime ?? o.dur));
  if (o.detune) osc.detune.value = o.detune;
  const g = c.createGain();
  const a = o.attack ?? 0.004;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(o.gain ?? 0.2, t0 + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.max(o.dur, a + 0.02));
  osc.connect(g);
  let out: AudioNode = g;
  if (o.lp) {
    const f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = o.lp;
    g.connect(f);
    out = f;
  }
  route(out, o.verb ?? 0);
  active.add(osc);
  osc.onended = () => active.delete(osc);
  osc.start(t0);
  osc.stop(t0 + o.dur + 0.05);
}

interface NoiseOpts {
  dur: number; t?: number; gain?: number; attack?: number; type?: BiquadFilterType;
  f0: number; f1?: number; q?: number; verb?: number; bell?: boolean;
  /** amplitude flutter — gives tape/cardboard/ratchet texture */
  flutter?: { rate: number; depth: number; type?: OscillatorType };
}
function noise(o: NoiseOpts) {
  const c = ctx!;
  const t0 = c.currentTime + cueOffset + (o.t ?? 0) + 0.01;
  const src = c.createBufferSource();
  src.buffer = noiseBuf;
  src.loop = true;
  const f = c.createBiquadFilter();
  f.type = o.type ?? "bandpass";
  f.Q.value = o.q ?? 0.8;
  f.frequency.setValueAtTime(o.f0, t0);
  if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t0 + o.dur);
  const g = c.createGain();
  const peak = o.gain ?? 0.2;
  g.gain.setValueAtTime(0.0001, t0);
  if (o.bell) {
    g.gain.linearRampToValueAtTime(peak, t0 + o.dur * 0.45);
    g.gain.linearRampToValueAtTime(0.0001, t0 + o.dur);
  } else {
    g.gain.linearRampToValueAtTime(peak, t0 + (o.attack ?? 0.002));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
  }
  src.connect(f);
  f.connect(g);
  if (o.flutter) {
    const lfo = c.createOscillator();
    lfo.type = o.flutter.type ?? "sawtooth";
    lfo.frequency.value = o.flutter.rate;
    const depth = c.createGain();
    depth.gain.value = peak * o.flutter.depth;
    lfo.connect(depth);
    depth.connect(g.gain);
    active.add(lfo);
    lfo.onended = () => active.delete(lfo);
    lfo.start(t0);
    lfo.stop(t0 + o.dur + 0.05);
  }
  route(g, o.verb ?? 0);
  active.add(src);
  src.onended = () => active.delete(src);
  src.start(t0, Math.random());
  src.stop(t0 + o.dur + 0.05);
}

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/** Bell = fundamental + inharmonic partials, long decay. */
function bell(f: number, t: number, gain: number, dur: number, v = 0.4) {
  tone({ f, t, dur, gain, attack: 0.002, verb: v });
  tone({ f: f * 2.01, t, dur: dur * 0.7, gain: gain * 0.35, attack: 0.002, verb: v });
  tone({ f: f * 3.98, t, dur: dur * 0.4, gain: gain * 0.12, attack: 0.002, verb: v });
}

const CUES: Record<SoundType, () => void> = {
  /* ── brand cues ─────────────────────────────────────────────── */
  // "TU" — the first, softer hit: a round timpani-like thump with a short woody attack.
  netflixTu() {
    tone({ f: 118, slideTo: 58, slideTime: 0.28, dur: 1.1, gain: 0.78, attack: 0.004, verb: 0.2 });
    tone({ f: 58, dur: 1.0, gain: 0.42, attack: 0.01 });
    tone({ f: 236, slideTo: 116, slideTime: 0.2, dur: 0.35, gain: 0.16, type: "triangle", verb: 0.2 });
    noise({ dur: 0.055, gain: 0.4, type: "lowpass", f0: 1100, f1: 160 });
  },
  // "DUM" — the big one: deeper hit, long sub tail, a slowly blooming brass/strings chord
  // and a rising shimmer, all washed in reverb. Cue it on the flare.
  netflixDum() {
    tone({ f: 96, slideTo: 40, slideTime: 0.55, dur: 3.2, gain: 0.95, attack: 0.004, verb: 0.3 });
    tone({ f: 41.2, dur: 3.6, gain: 0.6, attack: 0.012 });
    noise({ dur: 0.1, gain: 0.55, type: "lowpass", f0: 1500, f1: 140 });
    // D-major bloom (D2 A2 D3 F#3 A3), swelling in under the hit
    [73.4, 110, 146.8, 185, 220].forEach((f, i) => {
      tone({ f, type: "sawtooth", dur: 3.4, gain: 0.07, attack: 0.45 + i * 0.05, lp: 880, verb: 0.7, detune: i * 3 - 6 });
      tone({ f: f * 2, type: "triangle", dur: 3.0, gain: 0.035, attack: 0.6, verb: 0.8 });
    });
    // airy rise + glassy ring that hangs after the hit
    noise({ t: 0.08, dur: 2.4, gain: 0.1, type: "bandpass", f0: 400, f1: 7000, q: 1.1, bell: true, verb: 0.85 });
    [1174.7, 1760, 2349].forEach((f, i) => tone({ t: 0.12 + i * 0.05, f, dur: 2.6, gain: 0.03, attack: 0.08, verb: 0.9 }));
  },
  // Mac-style startup chord (F♯ major, long bloom)
  appleChime() {
    const notes: [number, number][] = [
      [92.5, 0.3], [138.6, 0.26], [185, 0.24], [233.1, 0.2], [277.2, 0.18], [370, 0.15], [466.2, 0.08], [554.4, 0.06],
    ];
    notes.forEach(([f, g], i) => {
      tone({ f, type: "triangle", dur: 3.8, gain: g * 0.55, attack: 0.025 + i * 0.002, verb: 0.55 });
      tone({ f: f * 1.003, type: "sine", dur: 3.4, gain: g * 0.45, attack: 0.03, verb: 0.55, detune: 4 });
    });
    noise({ dur: 0.05, gain: 0.12, type: "lowpass", f0: 700, f1: 200 });
  },
  // bright 4-note rise, Pixel/Assistant-like
  googleChime() {
    [659.3, 784, 987.8, 1318.5].forEach((f, i) => bell(f, i * 0.09, 0.2, 1.0, 0.4));
    tone({ t: 0.36, f: 1975, dur: 1.2, gain: 0.05, attack: 0.01, verb: 0.6 });
  },
  // warm major pad swelling into a soft ping at +1.05s (cue it 1.05s before the loop closes)
  metaConnect() {
    [261.6, 329.6, 392, 523.3].forEach((f, i) =>
      tone({ t: 0.1, f, type: i % 2 ? "triangle" : "sine", dur: 3, gain: 0.07, attack: 0.7, verb: 0.75, detune: i * 2 })
    );
    bell(1318.5, 1.05, 0.16, 1.4, 0.6);
  },
  // rising sweep that follows the comet head while the loop draws (1.6s)
  metaDraw() {
    noise({ dur: 1.6, gain: 0.26, type: "bandpass", f0: 220, f1: 3600, q: 0.9, bell: true, verb: 0.5 });
    tone({ f: 330, slideTo: 990, slideTime: 1.6, dur: 1.7, gain: 0.05, attack: 0.3, verb: 0.6 });
  },
  // doorbell-like "delivered" ding-dong
  amazonDing() {
    bell(1174.7, 0, 0.22, 1.1, 0.35);
    bell(880, 0.32, 0.22, 1.5, 0.35);
  },

  /* ── textures ───────────────────────────────────────────────── */
  key() {
    const j = rnd(0.9, 1.15);
    noise({ dur: 0.03, gain: 0.3, type: "highpass", f0: 2400 * j, f1: 1600 });
    tone({ f: 190 * j, slideTo: 95, slideTime: 0.04, dur: 0.06, gain: 0.26 });
  },
  enter() {
    noise({ dur: 0.05, gain: 0.4, type: "highpass", f0: 1800, f1: 900 });
    tone({ f: 140, slideTo: 70, slideTime: 0.07, dur: 0.1, gain: 0.5 });
  },
  typewriter() {
    const j = rnd(0.9, 1.12);
    noise({ dur: 0.035, gain: 0.42, type: "bandpass", f0: 3200 * j, q: 1.4 });
    tone({ f: 135 * j, slideTo: 70, slideTime: 0.05, dur: 0.08, gain: 0.38, type: "square", lp: 650 });
  },
  carriage() {
    noise({ dur: 0.4, gain: 0.3, type: "bandpass", f0: 1500, f1: 900, q: 1.5, flutter: { rate: 38, depth: 0.7, type: "square" } });
  },
  bell() {
    bell(2093, 0, 0.18, 1.8, 0.3);
  },
  bubble() {
    const f = rnd(420, 760);
    tone({ f, slideTo: f * 1.7, slideTime: 0.07, dur: 0.14, gain: 0.2, type: "sine", verb: 0.15 });
  },
  tapeRip() {
    noise({ dur: 0.8, gain: 0.5, attack: 0.03, type: "bandpass", f0: 1700, f1: 4300, q: 1.1, flutter: { rate: 62, depth: 0.55 }, verb: 0.08 });
    noise({ dur: 0.8, gain: 0.2, type: "highpass", f0: 5200, flutter: { rate: 47, depth: 0.6 } });
  },
  boxThud() {
    tone({ f: 95, slideTo: 42, slideTime: 0.3, dur: 0.45, gain: 0.8, verb: 0.1 });
    noise({ dur: 0.12, gain: 0.5, type: "lowpass", f0: 700, f1: 200 });
    noise({ t: 0.03, dur: 0.18, gain: 0.22, type: "bandpass", f0: 950, f1: 500, q: 0.9, flutter: { rate: 28, depth: 0.5 } });
  },
  flaps() {
    noise({ dur: 0.22, gain: 0.34, type: "bandpass", f0: 1300, f1: 600, q: 0.8, bell: true });
    noise({ t: 0.1, dur: 0.22, gain: 0.3, type: "bandpass", f0: 1100, f1: 520, q: 0.8, bell: true });
    tone({ t: 0.08, f: 80, slideTo: 50, slideTime: 0.2, dur: 0.3, gain: 0.35 });
  },
  whoosh() {
    noise({ dur: 0.7, gain: 0.3, type: "bandpass", f0: 300, f1: 2800, q: 0.9, bell: true, verb: 0.3 });
  },
  bootBeep() {
    tone({ f: 880, type: "square", dur: 0.09, gain: 0.07, lp: 2400 });
  },
  success() {
    bell(783.99, 0, 0.18, 0.8, 0.3);
    bell(1174.7, 0.12, 0.18, 1.2, 0.3);
  },

  /* ── UI sounds (kept from the original API) ─────────────────── */
  thud() { tone({ f: 130, slideTo: 40, slideTime: 0.28, dur: 0.34, gain: 0.5 }); },
  boom() { tone({ f: 90, slideTo: 30, slideTime: 0.45, dur: 0.55, gain: 0.6, verb: 0.2 }); },
  pop() { tone({ f: 300, slideTo: 650, slideTime: 0.08, dur: 0.13, gain: 0.22, type: "triangle" }); },
  click() {
    noise({ dur: 0.02, gain: 0.18, type: "highpass", f0: 3000 });
    tone({ f: 700, type: "square", dur: 0.05, gain: 0.05, lp: 3000 });
  },
  chime() { [523.25, 659.25, 783.99].forEach((f, i) => bell(f, i * 0.1, 0.14, 0.7, 0.3)); },
  swoosh() { noise({ dur: 0.28, gain: 0.2, type: "bandpass", f0: 3000, f1: 300, q: 0.8, bell: true }); },
  like() { tone({ f: 440, slideTo: 880, slideTime: 0.12, dur: 0.18, gain: 0.18, verb: 0.15 }); },

  /* ── game sounds ────────────────────────────────────────────── */
  jump() { tone({ f: 380, slideTo: 760, slideTime: 0.11, dur: 0.14, gain: 0.16, type: "square", lp: 2600 }); },
  point() {
    tone({ f: 880, dur: 0.07, gain: 0.12, type: "square", lp: 3000 });
    tone({ t: 0.08, f: 1320, dur: 0.12, gain: 0.12, type: "square", lp: 3000 });
  },
  die() {
    tone({ f: 300, slideTo: 70, slideTime: 0.35, dur: 0.4, gain: 0.22, type: "square", lp: 1800 });
    noise({ dur: 0.18, gain: 0.25, type: "lowpass", f0: 1200, f1: 200 });
  },
  brick() { tone({ f: 620 + Math.random() * 280, dur: 0.08, gain: 0.14, type: "triangle", verb: 0.1 }); noise({ dur: 0.03, gain: 0.12, type: "highpass", f0: 3500 }); },
  paddle() { tone({ f: 220, slideTo: 330, slideTime: 0.05, dur: 0.1, gain: 0.2, type: "sine" }); },
  wall() { tone({ f: 170, dur: 0.06, gain: 0.12, type: "sine" }); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone({ t: i * 0.12, f, dur: 0.3, gain: 0.14, type: "triangle", verb: 0.2 })); },
  collect() { tone({ f: 660, slideTo: 1320, slideTime: 0.1, dur: 0.18, gain: 0.14, type: "triangle", verb: 0.2 }); },
};

/**
 * Schedule a cue `delaySec` seconds from now on the audio clock. Scheduling on the
 * AudioContext clock (instead of setTimeout) keeps sound sample-accurate against the
 * visual timeline: the whole intro soundtrack is queued once at mount.
 * Mute is handled by the master gain, so un-muting mid-intro stays in sync.
 */
export function playCueAt(type: SoundType, delaySec = 0) {
  const c = unlockAudio();
  if (!c) return;
  cueOffset = Math.max(0, delaySec);
  try {
    CUES[type]();
  } catch {
    /* audio unavailable — fail silently */
  } finally {
    cueOffset = 0;
  }
}

export function playCue(type: SoundType) {
  if (muted) return; // one-shot UI sounds are simply skipped while muted
  playCueAt(type, 0);
}

/** Current audio-clock time in seconds (for drift diagnostics). */
export function audioNow(): number {
  return ctx ? ctx.currentTime : 0;
}
