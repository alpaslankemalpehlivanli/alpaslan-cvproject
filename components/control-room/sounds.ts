/*
 * Desk sounds, synthesized with the Web Audio API (no audio files).
 * They only play in answer to a click or key press, so browsers allow them.
 */

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function noise(c: AudioContext, seconds: number) {
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * seconds), c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

/** A gain node that rises and falls, for short percussive sounds. */
function envelope(c: AudioContext, t: number, peak: number, attack: number, release: number) {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + release);
  return g;
}

/** One mechanical key: a bright click plus a low thock, slightly different each time. */
export function keyClick() {
  const c = audio();
  if (!c) return;
  const t = c.currentTime;

  const click = c.createBufferSource();
  click.buffer = noise(c, 0.04);
  const band = c.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = 2600 + Math.random() * 1400;
  band.Q.value = 1.3;
  click.connect(band).connect(envelope(c, t, 0.32, 0.002, 0.026)).connect(c.destination);
  click.start(t);
  click.stop(t + 0.04);

  const body = c.createOscillator();
  body.type = "triangle";
  body.frequency.setValueAtTime(150 + Math.random() * 50, t);
  body.frequency.exponentialRampToValueAtTime(85, t + 0.05);
  body.connect(envelope(c, t, 0.16, 0.003, 0.055)).connect(c.destination);
  body.start(t);
  body.stop(t + 0.07);
}

/** One noisy pull of air and coffee through the lips. */
function pull(c: AudioContext, t: number, dur: number, from: number, to: number, peak: number) {
  const air = c.createBufferSource();
  air.buffer = noise(c, dur + 0.05);
  const band = c.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = 2.8;
  band.frequency.setValueAtTime(from, t);
  band.frequency.exponentialRampToValueAtTime(to, t + dur);
  // the bubbling of liquid being drawn in
  const bubble = c.createGain();
  bubble.gain.value = 0.5;
  const lfo = c.createOscillator();
  lfo.type = "square";
  lfo.frequency.setValueAtTime(17, t);
  lfo.frequency.linearRampToValueAtTime(31, t + dur);
  const depth = c.createGain();
  depth.gain.value = 0.45;
  lfo.connect(depth).connect(bubble.gain);
  const env = c.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(peak, t + 0.06);
  env.gain.setValueAtTime(peak, t + dur * 0.7);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  air.connect(band).connect(bubble).connect(env).connect(c.destination);
  air.start(t);
  air.stop(t + dur + 0.05);
  lfo.start(t);
  lfo.stop(t + dur + 0.05);
}

/** A wet lip smack: two tiny pops. */
function smack(c: AudioContext, t: number) {
  for (const [dt, f, peak] of [[0, 1300, 0.5], [0.075, 900, 0.35]] as const) {
    const pop = c.createBufferSource();
    pop.buffer = noise(c, 0.03);
    const band = c.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = f;
    band.Q.value = 2;
    pop.connect(band).connect(envelope(c, t + dt, peak, 0.002, 0.03)).connect(c.destination);
    pop.start(t + dt);
    pop.stop(t + dt + 0.04);
  }
}

/**
 * Slurping coffee, timed to the mug's trip toward the viewer (about 0.5 s up):
 * a long slurp, a shorter one, then a smack of the lips.
 */
export function slurp() {
  const c = audio();
  if (!c) return;
  const t = c.currentTime + 0.5;
  pull(c, t, 0.5, 500, 1700, 0.55);
  pull(c, t + 0.58, 0.28, 700, 1500, 0.42);
  smack(c, t + 0.98);
}
