// A tiny music box (12/24): composers' famous tunes played with Web Audio, so no recording,
// download or licence is needed (the compositions are centuries old; the notes are typed here).
// Format: "E5:1 D#5:0.5 R:0.5 ..." = note+octave (or R for a rest) : length in beats.
import { stopSpeaking } from '../story/speech';

const SEMI: Record<string, number> = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const freq = (n: string) => {
  const m = /^([A-G](?:#|b)?)(\d)$/.exec(n);
  if (!m) return 0;
  return 440 * Math.pow(2, (SEMI[m[1]] + (Number(m[2]) + 1) * 12 - 69) / 12);
};

let ctx: AudioContext | null = null;
let current: { stop: () => void } | null = null;

/** Safari only lets music start after a touch: call this inside a tap, then playTune works later. */
export function unlockMusic() {
  ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  void ctx.resume();
}
/** Length of a tune in seconds. */
export const tuneSeconds = (t: { notes: string; bpm: number }) => t.notes.split(' ').reduce((s, n) => s + Number(n.split(':')[1] || 1), 0) * 60 / t.bpm;

export function stopMusic() { current?.stop(); current = null; }

/** Play a tune; resolves when it ends or is stopped. */
export function playTune(notes: string, bpm = 100): Promise<void> {
  stopMusic();
  stopSpeaking();
  unlockMusic();
  const beat = 60 / bpm;
  const out = ctx!.createGain();
  out.gain.value = 0.22;
  out.connect(ctx!.destination);
  let t = ctx!.currentTime + 0.05;
  for (const tok of notes.trim().split(/\s+/)) {
    const [n, len] = tok.split(':');
    const d = Number(len || 1) * beat;
    for (const name of n.split('+')) {          // "C4+E4" = chord
      const f = freq(name);
      if (!f) continue;
      // music-box tone: a bright partial over a soft triangle, quick attack, ringing decay
      for (const [type, mul, vol] of [['triangle', 1, 1], ['sine', 2, 0.25]] as const) {
        const o = ctx!.createOscillator(); const g = ctx!.createGain();
        o.type = type; o.frequency.value = f * mul;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, t + Math.max(0.35, d * 1.6));
        o.connect(g).connect(out); o.start(t); o.stop(t + Math.max(0.4, d * 1.7));
      }
    }
    t += d;
  }
  const end = t;
  return new Promise((resolve) => {
    const timer = setTimeout(() => { current = null; resolve(); }, (end - ctx!.currentTime) * 1000 + 300);
    current = { stop: () => { clearTimeout(timer); out.gain.setTargetAtTime(0, ctx!.currentTime, 0.05); setTimeout(() => out.disconnect(), 300); resolve(); } };
  });
}
