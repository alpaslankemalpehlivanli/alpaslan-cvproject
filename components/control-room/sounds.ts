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

/** A sip of coffee: a short slurp, then a swallow. */
export function sip() {
  const c = audio();
  if (!c) return;
  const t = c.currentTime;

  // slurp: airy noise through a rising band, fluttering as it's drawn in
  const air = c.createBufferSource();
  air.buffer = noise(c, 0.7);
  const band = c.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = 3.5;
  band.frequency.setValueAtTime(650, t);
  band.frequency.linearRampToValueAtTime(1500, t + 0.55);
  const flutter = c.createGain();
  flutter.gain.value = 0.55;
  const lfo = c.createOscillator();
  lfo.frequency.value = 19;
  const lfoDepth = c.createGain();
  lfoDepth.gain.value = 0.45;
  lfo.connect(lfoDepth).connect(flutter.gain);
  const slurp = c.createGain();
  slurp.gain.setValueAtTime(0.0001, t);
  slurp.gain.exponentialRampToValueAtTime(0.45, t + 0.09);
  slurp.gain.setValueAtTime(0.45, t + 0.42);
  slurp.gain.exponentialRampToValueAtTime(0.0001, t + 0.62);
  air.connect(band).connect(flutter).connect(slurp).connect(c.destination);
  air.start(t);
  air.stop(t + 0.7);
  lfo.start(t);
  lfo.stop(t + 0.7);

  // swallow: a soft, falling low tone
  const t2 = t + 0.8;
  const gulp = c.createOscillator();
  gulp.type = "sine";
  gulp.frequency.setValueAtTime(240, t2);
  gulp.frequency.exponentialRampToValueAtTime(105, t2 + 0.13);
  const muffle = c.createBiquadFilter();
  muffle.type = "lowpass";
  muffle.frequency.value = 500;
  gulp.connect(muffle).connect(envelope(c, t2, 0.5, 0.02, 0.14)).connect(c.destination);
  gulp.start(t2);
  gulp.stop(t2 + 0.2);
}
