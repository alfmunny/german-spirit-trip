// What every game gets from the game hall (hub.ts), plus small sounds and helpers.
import type { Bi } from '../content/types';
import type { GameData, PlayerId } from './points';
import { muted } from '../story/speech';

export interface GameCtx {
  root: HTMLElement;                 // empty box that fills the screen below the header
  lang: 'zh' | 'de';
  small: boolean;                    // two-year-old version
  player: PlayerId;
  data: GameData;                    // as it was when the round started
  /** Add points now (kept even if the child leaves in the middle). */
  score: (n: number, at?: { x: number; y: number }) => void;
  say: (t: Bi, urgent?: boolean) => Promise<boolean>;
  /** The round is over: cheer, points, play again. `line` is read aloud. */
  finish: (line: Bi, icon?: string) => void;
  hint: (t: Bi) => void;             // line of text above the game, read aloud when tapped
}
export interface GameDef {
  id: string; icon: string; color: string;
  name: Bi; how: Bi;
  tale?: string;                     // full story that belongs to it
  /** Starts a round and returns a clean-up function. */
  start: (c: GameCtx) => () => void;
}

export const T = (zh: string, de: string): Bi => ({ zh, de });
export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
export const pick = <X>(a: X[]) => a[Math.floor(Math.random() * a.length)];
export function shuffle<X>(a: X[]) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }

let ac: AudioContext | null = null;
export function tone(freq: number, dur = 0.25, vol = 0.18, type: OscillatorType = 'triangle', glideTo?: number, delay = 0) {
  if (muted) return;
  try {
    ac ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ac.state !== 'running') void ac.resume();
    const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
  } catch { /* no sound is fine */ }
}
export const sfx = {
  pop: () => tone(660, 0.12, 0.15, 'triangle', 990),
  drop: () => tone(900, 0.14, 0.14, 'sine', 420),
  star: () => { tone(880, 0.18); tone(1320, 0.3, 0.14, 'triangle', undefined, 0.09); },
  boing: () => tone(260, 0.2, 0.12, 'sine', 180),
  honk: () => { tone(392, 0.16, 0.12, 'square'); tone(392, 0.24, 0.12, 'square', undefined, 0.22); },
  blow: () => tone(300, 0.35, 0.07, 'sine', 700),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.4, 0.16, 'triangle', undefined, i * 0.13)),
};

/** A canvas that always fills its box, drawn once per frame. */
export function stage(root: HTMLElement, draw: (g: CanvasRenderingContext2D, w: number, h: number, dt: number) => void) {
  const c = document.createElement('canvas');
  c.className = 'g-canvas';
  root.appendChild(c);
  const g = c.getContext('2d')!;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  let w = 0, h = 0, raf = 0, last = 0;
  const size = () => { w = root.clientWidth; h = root.clientHeight; c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); };
  const ro = new ResizeObserver(size); ro.observe(root); size();
  const loop = (now: number) => {
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0); last = now;   // a hidden app doesn't jump ahead
    raf = requestAnimationFrame(loop);
    if (!w || !h) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(g, w, h, dt);
  };
  raf = requestAnimationFrame(loop);
  return { canvas: c, stop: () => { cancelAnimationFrame(raf); ro.disconnect(); c.remove(); }, size: () => ({ w, h }) };
}
