/**
 * Szintetizált hangeffektek Web Audio API-val – nincs letöltendő hangfájl.
 * Minden hang lágy, barátságos; semmi ijesztő.
 */

let ctx: AudioContext | null = null;

export function unlockAudio() {
  if (!ctx) {
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AC) ctx = new AC();
  }
  void ctx?.resume();
}

type Wave = OscillatorType;

function tone(freq: number, start: number, dur: number, type: Wave = 'sine', gain = 0.18, freqEnd?: number) {
  if (!ctx) return;
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(start: number, dur: number, gain = 0.12, lowpass = 1200) {
  if (!ctx) return;
  const t0 = ctx.currentTime + start;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = lowpass;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(f).connect(g).connect(ctx.destination);
  src.start(t0);
}

export type StickerSound = 'zoom' | 'roar' | 'beep' | 'whoosh' | 'splash' | 'boing' | 'magic' | 'toot';

export const sfx = {
  /** Vidám csilingelés jó válasznál */
  correct() {
    [1046.5, 1318.5, 1568, 2093].forEach((f, i) => tone(f, i * 0.08, 0.35, 'triangle', 0.16));
  },
  /** Gyengéd "huppanás" hibánál */
  wrong() {
    tone(220, 0, 0.28, 'sine', 0.22, 110);
  },
  pop() {
    tone(600, 0, 0.12, 'sine', 0.15, 900);
  },
  star() {
    [1568, 2093, 2637].forEach((f, i) => tone(f, i * 0.05, 0.2, 'sine', 0.08));
  },
  chestShake() {
    tone(180, 0, 0.1, 'square', 0.04);
    tone(160, 0.12, 0.1, 'square', 0.04);
  },
  chestOpen() {
    [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, i * 0.09, 0.5, 'triangle', 0.14));
    noise(0.0, 0.4, 0.05, 4000);
  },
  fanfare() {
    [784, 784, 1046].forEach((f, i) => tone(f, i * 0.15, i === 2 ? 0.6 : 0.14, 'triangle', 0.16));
  },
  sticker(kind: StickerSound) {
    switch (kind) {
      case 'zoom':
        tone(200, 0, 0.6, 'sawtooth', 0.06, 1200);
        break;
      case 'roar':
        tone(140, 0, 0.5, 'sawtooth', 0.08, 70);
        noise(0, 0.5, 0.08, 600);
        break;
      case 'beep':
        [880, 660, 990].forEach((f, i) => tone(f, i * 0.12, 0.1, 'square', 0.06));
        break;
      case 'whoosh':
        noise(0, 0.5, 0.15, 2500);
        break;
      case 'splash':
        noise(0, 0.35, 0.18, 1800);
        tone(500, 0.05, 0.2, 'sine', 0.08, 1200);
        break;
      case 'boing':
        tone(150, 0, 0.45, 'sine', 0.2, 600);
        break;
      case 'magic':
        [1318, 1568, 1976, 2349, 2637].forEach((f, i) => tone(f, i * 0.06, 0.3, 'sine', 0.08));
        break;
      case 'toot':
        tone(392, 0, 0.25, 'triangle', 0.15);
        tone(523, 0.28, 0.4, 'triangle', 0.15);
        break;
    }
  },
};
