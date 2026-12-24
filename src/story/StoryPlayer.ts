import { Container, Graphics, Text } from 'pixi.js';
import type { Leg } from '../content/types';
import { MapView, pointAt, polylineLength } from '../map/MapView';
import { projectLine } from '../map/projection';
import { speak, stopSpeaking } from './speech';

export interface PlayerEvents {
  onCue: (index: number) => void;
  onFinish: () => void;
  onState: (playing: boolean) => void;
  onHold?: () => void;   // long press on the broom (parent menu)
}

/**
 * Plays one leg: the broom flies along the route while the narration is read
 * sentence by sentence; every cue lights up its places on the map.
 */
export class StoryPlayer {
  private broom: Container;
  /** Where the broom is now (world position), for "fly back to Besi". */
  get broomAt(): [number, number] { return [this.broom.x, this.broom.y]; }
  private sparkles: { g: Graphics; t: number; vx: number; vy: number }[] = [];
  private pts: number[] = [];
  private t = 0;                 // broom position 0..1 along the leg
  private from = 0; private to = 0; private moveT = 0; private moveDur = 1;
  private cue = -1;
  private playing = false;
  private token = 0;             // invalidates callbacks from a cancelled cue
  private sparkleAcc = 0;
  private time = 0;
  private follow = false;
  private ended = false;         // the last cue has been read to the end
  lang: 'zh' | 'de' = 'zh';

  constructor(private map: MapView, private leg: Leg, private ev: PlayerEvents) {
    this.pts = projectLine(leg.path);
    this.broom = new Container();
    const shadow = this.broom.addChild(new Graphics());
    shadow.ellipse(0, 34, 18, 6).fill({ color: 0x000000, alpha: 0.18 });
    const glow = this.broom.addChild(new Graphics());
    glow.circle(0, 0, 30).fill({ color: 0xfff3b0, alpha: 0.55 });
    const b = this.broom.addChild(new Text({ text: '🧹', style: { fontSize: 96 }, resolution: 2 }));
    b.anchor.set(0.5);
    b.scale.set(0.5);
    b.rotation = -0.5;
    this.broom.label = 'broom';
    this.broom.eventMode = 'static';
    this.broom.cursor = 'pointer';
    let hold: number | undefined;
    this.broom.on('pointerdown', () => { hold = window.setTimeout(() => ev.onHold?.(), 1200); });
    for (const e of ['pointerup', 'pointerupoutside', 'pointerleave'] as const) this.broom.on(e, () => clearTimeout(hold));
    map.addFx(this.broom);
    map.setRoute(leg.path, 0);
    this.place();
    map.app.ticker.add((tk) => this.tick(tk.deltaMS));
  }

  get isPlaying() { return this.playing; }
  get cueIndex() { return this.cue; }

  play() {
    if (this.playing) return;
    if (this.ended) this.reset();
    this.ended = false;
    this.playing = true;
    this.follow = true;
    this.ev.onState(true);
    if (this.cue < 0) {
      const [x, y] = pointAt(this.pts, 0);
      this.map.flyTo(x, y, 2.6, 900);
    }
    // Resume = restart the current cue (iOS cannot reliably pause speech).
    this.runCue(Math.max(0, this.cue));
  }

  pause() {
    this.playing = false;
    this.token++;
    stopSpeaking();
    this.ev.onState(false);
  }

  reset() {
    this.pause();
    this.ended = false;
    this.cue = -1;
    this.t = this.from = this.to = 0;
    this.map.clearLit();
    this.map.setRouteProgress(0);
    this.place();
  }

  /** Switch to another leg (chapter): broom goes to its start, nothing plays. */
  setLeg(leg: Leg) {
    this.pause();
    this.leg = leg;
    this.pts = projectLine(leg.path);
    this.map.clearLit();
    this.map.setRoute(leg.path, 0);
    this.cue = -1;
    this.ended = false;
    this.t = this.from = this.to = 0;
    this.place();
  }

  get cueCount() { return this.leg.cues.length; }
  get legInfo() { return this.leg; }

  /** Parent: put the broom at a stop without playing. -1 = start, cues.length = end. */
  placeAt(i: number) {
    this.pause();
    this.map.clearLit();
    const n = this.leg.cues.length;
    const k = Math.max(-1, Math.min(n, i));
    this.ended = k >= n;
    for (let j = 0; j <= Math.min(k, n - 1); j++) for (const id of this.leg.cues[j].highlight) this.map.highlight(id);
    this.cue = k >= n ? n - 1 : k;
    this.t = this.from = this.to = k < 0 ? 0 : k >= n ? 1 : this.leg.cues[k].at;
    this.moveT = 1;
    this.map.setRouteProgress(this.t);
    this.place();
    const [x, y] = pointAt(this.pts, this.t);
    this.map.flyTo(x, y, 2.6, 900);
  }

  /** Jump to a cue (used by the subtitle arrows). */
  jump(i: number) {
    const was = this.playing;
    this.pause();
    this.cue = Math.max(0, Math.min(this.leg.cues.length - 1, i));
    this.t = this.leg.cues[this.cue].at;
    this.place();
    if (was) this.play(); else this.runCue(this.cue, false);
  }

  private runCue(i: number, withSpeech = true) {
    const token = ++this.token;
    const cue = this.leg.cues[i];
    this.cue = i;
    this.ev.onCue(i);
    for (const id of cue.highlight) this.map.highlight(id);
    if (cue.focus) {
      const f = this.map.features.get(cue.focus);
      if (f) { this.follow = false; const [x, y] = this.map.anchorOf(f); this.map.flyTo(x, y, 2.6, 1400); }
    } else {
      this.follow = this.playing;
    }
    const text = cue.text[this.lang];
    const est = estimateSeconds(text, this.lang);
    this.from = this.t;
    this.to = cue.at;
    this.moveT = 0;
    // Fly time follows the sentence length so the broom arrives as the sentence ends.
    const dist = Math.abs(this.to - this.from) * polylineLength(this.pts);
    this.moveDur = dist > 1 ? Math.max(2, est * 0.9) : 0.01;
    if (!withSpeech) { this.t = this.to; this.place(); return; }

    let spoken = false, moved = false;
    const next = () => {
      if (token !== this.token || !spoken || !moved) return;
      if (i + 1 < this.leg.cues.length) setTimeout(() => token === this.token && this.runCue(i + 1), 450);
      else { this.playing = false; this.follow = false; this.ended = true; this.ev.onState(false); this.ev.onFinish(); }
    };
    this.onArrive = () => { moved = true; next(); };
    speak(text, this.lang, est).then((ok) => {
      if (token !== this.token) return;
      if (!ok) { this.pause(); return; }   // another reading took over: pause, don't talk over it
      spoken = true; next();
    });
  }

  private onArrive: () => void = () => {};

  private tick(dt: number) {
    this.time += dt / 1000;
    if (this.playing && this.moveT < 1) {
      this.moveT = Math.min(1, this.moveT + dt / 1000 / this.moveDur);
      const k = easeInOut(this.moveT);
      this.t = this.from + (this.to - this.from) * k;
      this.map.setRouteProgress(this.t);
      if (this.moveT >= 1) this.onArrive();
    }
    this.place();
    if (this.follow && this.playing) {
      const vp = this.map.viewport;
      const c = vp.center;
      // Keep the broom in the upper half so the subtitle never covers it.
      const ty = this.broom.y + (vp.screenHeight * 0.14) / vp.scale.y;
      vp.moveCenter(c.x + (this.broom.x - c.x) * 0.06, c.y + (ty - c.y) * 0.06);
    }
    // Sparkle trail while moving.
    const moving = this.playing && this.moveT < 1;
    this.sparkleAcc += dt;
    if (moving && this.sparkleAcc > 60) {
      this.sparkleAcc = 0;
      const g = new Graphics();
      const s = 1 / this.map.scale;
      g.star(0, 0, 4, 6 * s, 2.5 * s).fill({ color: Math.random() < 0.5 ? 0xffd54a : 0xffffff });
      g.position.set(this.broom.x + (Math.random() - 0.5) * 20 * s, this.broom.y + 18 * s);
      this.map.addFx(g);
      this.sparkles.push({ g, t: 0, vx: (Math.random() - 0.5) * 20 * s, vy: (10 + Math.random() * 20) * s });
    }
    for (const sp of this.sparkles) {
      sp.t += dt / 1000;
      sp.g.alpha = 1 - sp.t / 1.2;
      sp.g.x += sp.vx * dt / 1000; sp.g.y += sp.vy * dt / 1000;
      sp.g.rotation += dt / 400;
    }
    this.sparkles = this.sparkles.filter((sp) => { if (sp.t > 1.2) { sp.g.destroy(); return false; } return true; });
  }

  private place() {
    const [x, y] = pointAt(this.pts, this.t);
    const bob = Math.sin(this.time * 3) * 6;
    const k = (1 / this.map.scale) * Math.min(1.3, 0.75 + this.map.zoom * 0.08);
    this.broom.scale.set(k);
    this.broom.position.set(x, y - 30 * k + bob * k);
  }
}

function estimateSeconds(text: string, lang: 'zh' | 'de') {
  return lang === 'zh' ? text.length * 0.23 + 0.6 : text.split(/\s+/).length * 0.42 + 0.6;
}
function easeInOut(t: number) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
