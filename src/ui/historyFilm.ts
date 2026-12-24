// "Five minutes of German history": a full-screen film on its own map (content/history.ts).
// Everything on screen is computed from (step, seconds since the step began), so the family can
// drag the time line to any year and see exactly that moment; ▶ goes on from there.
// Tapping a person, a place or a coloured piece pauses the film and tells what it is.
// It never changes trip progress.
import './history.css';
import raw from '../data/history.json';
import { project } from '../map/projection';
import { speak, stopSpeaking } from '../story/speech';
import { HISTORY_FIGURES } from './historyFigures';
import { CHAPTERS, COLOURING, CRAYONS, HISTORY, PEOPLE, PLACES, REGIONS, type Actor, type HistoryStep, type Spot } from '../content/history';
import type { Bi, LonLat } from '../content/types';

type Lang = 'zh' | 'de';
interface Raw { land: number[][]; regions: Record<string, { b: number[]; r: number[][] }>; rivers: Record<string, number[]>; patches: number[][] }
const DATA = raw as unknown as Raw;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
const say = (b: Bi, lang: Lang) => speak(b[lang], lang, Math.max(2, b[lang].length / (lang === 'zh' ? 4.2 : 14)));

// ---------- geometry ----------
const toPath = (rings: number[][]) => {
  const p = new Path2D();
  for (const r of rings) { p.moveTo(r[0], r[1]); for (let i = 2; i < r.length; i += 2) p.lineTo(r[i], r[i + 1]); p.closePath(); }
  return p;
};
const toLine = (pts: number[]) => { const p = new Path2D(); p.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) p.lineTo(pts[i], pts[i + 1]); return p; };
let geo: { land: Path2D; regions: Record<string, Path2D>; rivers: Record<string, Path2D>; patches: Path2D[] } | null = null;
const geometry = () => geo ??= {
  land: toPath(DATA.land),
  regions: Object.fromEntries(Object.entries(DATA.regions).map(([k, v]) => [k, toPath(v.r)])),
  rivers: Object.fromEntries(Object.entries(DATA.rivers).map(([k, v]) => [k, toLine(v)])),
  patches: DATA.patches.map((p) => toPath([p])),
};
const xy = (s: Spot): [number, number] => project(typeof s === 'string' ? PLACES[s].at : s);

// ---------- timing: what is painted before and after each step ----------
interface Layer { region: string; color: string; start: number; dur: number; dir: number; game?: boolean }
interface Plan {
  s: HistoryStep;
  before: Layer[]; own: Layer[];          // already on the map / painted in this step
  patchesBefore: boolean; patches: boolean;
  animEnd: number; len: number; t0: number;  // seconds
  walks: Map<string, { pts: [number, number][]; seg: number[]; total: number; from: number; dur: number }>;
}
const PAINT = 1.3;
function makePlans(): Plan[] {
  let layers: Layer[] = [], patches = false, t0 = 0;
  return HISTORY.map((s) => {
    const before = layers, patchesBefore = patches;
    const base = s.wipe ? 0.7 : 0.35;
    const list = s.paint ?? [];
    const gap = Math.min(0.32, 2.4 / Math.max(1, list.length));
    const own: Layer[] = list.map((p, k) => {
      const [region, color] = typeof p === 'string' ? [p, REGIONS[p].color] : p;
      const wide = DATA.regions[region].b[2] - DATA.regions[region].b[0] > 700;
      return { region, color, start: base + k * gap, dur: wide ? 2.4 : PAINT, dir: s.dir ?? [35, 145, 60, 120, 20][k % 5] };
    });
    if (s.game) for (const r of [...s.game.regions, ...(s.game.auto ?? [])]) own.push({ region: r, color: s.game.colors?.[r] ?? REGIONS[r].color, start: 0, dur: PAINT, dir: 40, game: true });
    layers = [...(s.wipe ? [] : before), ...own.map((l) => ({ ...l, game: false }))];
    if (s.patches !== undefined) patches = s.patches;
    const walks: Plan['walks'] = new Map();
    for (const a of s.actors ?? []) {
      const pts = a.path.map(xy), seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
      const total = seg.reduce((x, y) => x + y, 0);
      walks.set(a.id, { pts, seg, total, from: (a.delay ?? 0) + 0.45, dur: total ? clamp(total / 420, 1.6, 4.4) : 0 });
    }
    const ends = [1.7, ...own.filter((l) => !l.game).map((l) => l.start + l.dur), ...[...walks.values()].map((w) => w.from + w.dur), ...(s.fx ?? []).map((f) => (f.delay ?? 0) + (f.kind === 'battle' ? 2 : 0.8)), s.front ? 4 : 0, patches !== patchesBefore ? 3 : 0];
    const animEnd = Math.max(...ends);
    const len = Math.max(animEnd, s.text.zh.length / 4.2) + 0.6;
    const plan: Plan = { s, before, own, patchesBefore, patches, animEnd, len, t0, walks };
    t0 += len;
    return plan;
  });
}
const PLANS = makePlans();
const TOTAL = PLANS[PLANS.length - 1].t0 + PLANS[PLANS.length - 1].len;
const PATCH_COLORS = ['#e9a08f', '#efc254', '#8fbf7d', '#8cc8e4', '#b79bd0', '#ee9a52', '#f0b7c2', '#b7cc5c', '#7fb3c9', '#d8bd8f'];

let open = false;
export function openHistoryFilm(startLang: Lang = 'zh', onClose?: () => void) {
  if (open) return;
  open = true;
  stopSpeaking();
  let lang = startLang;
  const G = geometry();
  const root = document.createElement('div');
  root.className = 'hist';
  root.innerHTML = `
    <canvas class="h-canvas"></canvas>
    <div class="h-stage"></div>
    <div class="h-year"><b></b><span></span></div>
    <div class="h-top"><button class="btn" data-h="lang"></button><button class="btn" data-h="paint" aria-label="涂色">🖍️</button><button class="btn" data-h="close" aria-label="关闭">✕</button></div>
    <div class="h-ask" hidden></div>
    <div class="h-bar">
      <div class="h-text"><div class="h-main"></div><div class="h-alt"></div></div>
      <div class="h-row">
        <button class="btn go" data-h="play" aria-label="播放">▶</button>
        <div class="h-line" role="slider" aria-label="时间线" tabindex="0">
          <div class="h-track"><i></i></div>
          <div class="h-marks">${CHAPTERS.map((c, k) => { const p = PLANS.find((x) => x.s.ch === k)!; return `<span data-ch="${k}" style="left:${(p.t0 / TOTAL) * 100}%"><em>${c.icon}</em><small>${c.year}</small></span>`; }).join('')}</div>
          <div class="h-thumb">🧹</div>
          <div class="h-bubble" hidden></div>
        </div>
      </div>
    </div>
    <div class="h-paintbar" hidden></div>
    <div class="h-card" hidden></div>`;
  document.body.appendChild(root);
  const $ = <T extends HTMLElement = HTMLElement>(q: string) => root.querySelector<T>(q)!;
  const canvas = $<HTMLCanvasElement>('.h-canvas'), g = canvas.getContext('2d')!, stage = $('.h-stage');

  // ---------- state ----------
  let i = 0, t = 0;                         // step and seconds in it
  let playing = false, spoken = false, token = 0, dragging = false;
  let mode: 'film' | 'paint' = 'film';
  let last = performance.now(), dirty = true, alive = true;
  let taps = new Map<string, number>();     // game region → time it was tapped (ms)
  let lastTap = 0, gameOn = false;
  let W = 0, H = 0, dpr = 1, top = 0, bottom = 0;
  let cam = { x: 1200, y: 1500, k: 0.4 };
  const els = new Map<string, { el: HTMLElement; at: [number, number]; actor?: Actor; delay: number; hop: [number, number] }>();

  // Free colouring
  let page = 0, crayon = CRAYONS[0], drawn: { region: string; color: string; at: number }[] = [];

  // ---------- crayon texture ----------
  const tile = document.createElement('canvas');
  tile.width = tile.height = 96;
  { const c = tile.getContext('2d')!; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let n = 0; n < 46; n++) { const o = rnd() * 192 - 96; c.strokeStyle = n % 3 ? `rgba(255,255,255,${0.1 + rnd() * 0.22})` : `rgba(60,40,20,${0.03 + rnd() * 0.05})`; c.lineWidth = 1 + rnd() * 3.2;
      for (const d of [-96, 0, 96]) { c.beginPath(); c.moveTo(o + d, 96); c.lineTo(o + d + 96, 0); c.stroke(); } } }
  const texture = g.createPattern(tile, 'repeat')!;

  const camFor = (box: [number, number, number, number]) => {
    const [w, s, e, n] = box, m = (w + e) / 2, c = (s + n) / 2;
    const pts = ([[w, s], [w, n], [e, s], [e, n], [m, n], [m, s], [w, c], [e, c]] as LonLat[]).map((p) => project(p));
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const k = Math.min(W / (x1 - x0), (H - top - bottom) / (y1 - y0));
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2 + (bottom - top) / 2 / k, k };
  };
  const boxOf = (n: number) => { for (let k = n; k >= 0; k--) if (PLANS[k].s.cam) return PLANS[k].s.cam!; return PLANS[0].s.cam!; };
  const toScreen = ([x, y]: [number, number]): [number, number] => [(x - cam.x) * cam.k + W / 2, (y - cam.y) * cam.k + H / 2];

  // ---------- drawing ----------
  /** One crayon stroke-in: the colour grows across the piece with a scribbled front edge. */
  function paintRegion(path: Path2D, b: number[], color: string, p: number, dir: number, held = true) {
    if (p <= 0) return;
    g.save();
    if (p < 1) {
      g.clip(path, 'evenodd');
      const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, r = Math.hypot(b[2] - b[0], b[3] - b[1]) / 2 + 20;
      const n = 16, front = -r + 2 * r * p * 1.12, jag = r * 0.16;
      g.translate(cx, cy); g.rotate((dir * Math.PI) / 180);
      g.beginPath(); g.moveTo(-r, -r); 
      for (let k = 0; k <= n; k++) g.lineTo(front - (k % 2 ? jag : 0), -r + (2 * r * k) / n);
      g.lineTo(-r, r); g.closePath();
      g.fillStyle = color; g.fill(); g.fillStyle = texture; g.fill();
      if (held && 2 * r * cam.k > 60) {
        // The crayon itself, scribbling up and down along the front.
        const y = Math.sin(p * 26) * r * 0.42;
        g.translate(front - jag, y); g.rotate((-dir * Math.PI) / 180);
        g.restore(); g.save();
        const a = (dir * Math.PI) / 180, fx = cx + (front - jag) * Math.cos(a) - y * Math.sin(a), fy = cy + (front - jag) * Math.sin(a) + y * Math.cos(a);
        g.font = `${34 / cam.k}px serif`; g.textAlign = 'left'; g.textBaseline = 'bottom';
        g.fillText('🖍️', fx, fy);
      }
    } else {
      g.fillStyle = color; g.fill(path, 'evenodd');
      g.fillStyle = texture; g.fill(path, 'evenodd');
      g.lineWidth = 2.2 / cam.k; g.strokeStyle = 'rgba(74,52,24,.62)'; g.lineJoin = 'round'; g.stroke(path);
    }
    g.restore();
  }
  function drawPatches(p: number, alpha: number) {
    if (p <= 0 || alpha <= 0) return;
    g.save(); g.globalAlpha = alpha; g.clip(G.regions.hre, 'evenodd');
    G.patches.forEach((path, k) => {
      const mine = clamp(p * 5 - ((k * 37) % 100) / 25);
      if (!mine) return;
      g.globalAlpha = alpha * mine;
      g.fillStyle = PATCH_COLORS[(k * 7 + (k >> 3)) % PATCH_COLORS.length]; g.fill(path);
      g.lineWidth = 1.6 / cam.k; g.strokeStyle = 'rgba(74,52,24,.55)'; g.stroke(path);
    });
    g.globalAlpha = alpha; g.fillStyle = texture; g.fill(G.regions.hre, 'evenodd');
    g.restore();
    g.save(); g.globalAlpha = alpha * clamp(p * 2); g.lineWidth = 3 / cam.k; g.strokeStyle = 'rgba(74,52,24,.7)'; g.stroke(G.regions.hre); g.restore();
  }
  function hint(region: string, now: number) {
    // A piece waiting to be coloured: white with a breathing dashed edge.
    g.save();
    g.fillStyle = 'rgba(255,253,246,.94)'; g.fill(G.regions[region], 'evenodd');
    g.lineWidth = (2.6 + Math.sin(now / 260)) / cam.k; g.setLineDash([9 / cam.k, 6 / cam.k]); g.strokeStyle = '#c0762a'; g.stroke(G.regions[region]);
    g.restore();
  }
  function draw(now: number) {
    const P = PLANS[i], s = P.s;
    if (mode === 'film') {
      const a = camFor(boxOf(Math.max(0, i - 1))), b = camFor(boxOf(i)), e = ease(clamp(t / 1.6));
      cam = { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, k: Math.exp(Math.log(a.k) + (Math.log(b.k) - Math.log(a.k)) * e) };
    } else cam = camFor(COLOURING[page].cam);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#bfe0ec'; g.fillRect(0, 0, canvas.width, canvas.height);
    const k = cam.k * dpr;
    const grain = Math.min(1, 0.8 / cam.k);   // crayon strokes don't get fat when we zoom in
    texture.setTransform(new DOMMatrix([grain, 0, 0, grain, 0, 0]));
    g.setTransform(k, 0, 0, k, canvas.width / 2 - cam.x * k, canvas.height / 2 - cam.y * k);
    g.lineJoin = 'round';
    g.lineWidth = 9 / cam.k; g.strokeStyle = 'rgba(255,255,255,.45)'; g.stroke(G.land);
    g.fillStyle = '#f6ecd2'; g.fill(G.land, 'evenodd');
    g.lineWidth = 1.4 / cam.k; g.strokeStyle = '#b59f74'; g.stroke(G.land);

    if (mode === 'film') {
      const oldA = s.wipe ? 1 - clamp(t / 0.6) : 1;
      if (oldA > 0) { g.save(); g.globalAlpha = oldA; for (const l of P.before) paintRegion(G.regions[l.region], DATA.regions[l.region].b, l.color, 1, 0); g.restore(); }
      const pIn = P.patches ? (P.patchesBefore ? 1 : clamp((t - 0.6) / 2.6)) : 1, pA = P.patches ? 1 : P.patchesBefore ? 1 - clamp(t / 0.6) : 0;
      drawPatches(pIn, pA);
      for (const l of P.own) {
        if (l.game) {
          const at = taps.get(l.region);
          if (at === undefined || now - at < 900) hint(l.region, now);
          if (at !== undefined) paintRegion(G.regions[l.region], DATA.regions[l.region].b, l.color, clamp((now - at) / 900), l.dir);
        } else paintRegion(G.regions[l.region], DATA.regions[l.region].b, l.color, clamp((t - l.start) / l.dur), l.dir);
      }
    } else {
      for (const r of COLOURING[page].regions) hint(r, 0);
      for (const d of drawn) paintRegion(G.regions[d.region], DATA.regions[d.region].b, d.color, clamp((now - d.at) / 700), 40);
    }

    // Rivers on top of the colours, like ink on the poster.
    g.lineCap = 'round';
    for (const [id, path] of Object.entries(G.rivers)) {
      const glow = mode === 'film' && s.rivers?.includes(id);
      g.lineWidth = (glow ? 8 : 2.4) / cam.k; g.strokeStyle = glow ? '#2f86d6' : 'rgba(70,140,200,.75)'; g.stroke(path);
      if (glow) { g.save(); g.lineWidth = 3 / cam.k; g.setLineDash([10 / cam.k, 16 / cam.k]); g.lineDashOffset = -now / 40 / cam.k; g.strokeStyle = '#eaf6ff'; g.stroke(path); g.restore(); }
    }

    if (mode === 'film') {
      // Dotted way behind walking people.
      for (const a of s.actors ?? []) {
        const w = P.walks.get(a.id)!;
        if (!w.total) continue;
        const done = w.total * ease(clamp((t - w.from) / w.dur));
        if (done <= 0) continue;
        g.save(); g.beginPath(); g.moveTo(...w.pts[0]);
        let left = done;
        for (let n = 0; n < w.seg.length && left > 0; n++) { const f = Math.min(1, left / w.seg[n]); g.lineTo(w.pts[n][0] + (w.pts[n + 1][0] - w.pts[n][0]) * f, w.pts[n][1] + (w.pts[n + 1][1] - w.pts[n][1]) * f); left -= w.seg[n]; }
        g.setLineDash([2 / cam.k, 11 / cam.k]); g.lineWidth = 6 / cam.k; g.strokeStyle = 'rgba(122,48,32,.85)'; g.stroke(); g.restore();
      }
      if (s.front) {
        const p = clamp((t - 0.8) / 3), pts = s.front.map((q) => project(q)), n = Math.max(2, Math.ceil(pts.length * p));
        if (p > 0) for (const [w, c] of [[11, '#6d5233'], [4, '#d9c39a']] as [number, string][]) {
          g.save(); g.beginPath(); pts.slice(0, n).forEach((q, k2) => (k2 ? g.lineTo(...q) : g.moveTo(...q)));
          g.lineWidth = w / cam.k; g.strokeStyle = c; if (w === 4) g.setLineDash([7 / cam.k, 9 / cam.k]); g.stroke(); g.restore();
        }
      }
    }
    placeAll();
  }

  // ---------- people, places, names (DOM, so they are crisp and tappable) ----------
  const add = (key: string, el: HTMLElement, at: [number, number], delay = 0, actor?: Actor, hop: [number, number] = [0, 0]) => { stage.appendChild(el); els.set(key, { el, at, actor, delay, hop }); };
  const make = (cls: string, html: string, tag = 'button') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
  const labelHtml = (b: Bi) => `<b>${esc(b.zh)}</b><small>${esc(b.de)}</small>`;
  function buildStage() {
    const s = PLANS[i].s;
    const keep = new Set((mode === 'film' ? s.actors ?? [] : []).map((a) => 'a:' + a.id));
    for (const [key, v] of els) if (!keep.has(key)) { v.el.remove(); els.delete(key); }
    if (mode === 'paint') return;
    for (const id of s.labels ?? []) {
      const r = REGIONS[id]; if (!r.at) continue;
      const e = make('h-name', labelHtml(r.name)); e.onclick = () => ask('region:' + id, r.name);
      add('r:' + id, e, project(r.at), 0.9);
    }
    for (const id of s.towns ?? []) {
      const p = PLACES[id], e = make('h-town' + (p.up ? ' up' : '') + (s.actors?.some((a) => !a.emoji && !a.hop && a.path[a.path.length - 1] === id) ? ' under' : ''), `<i></i><span>${labelHtml(p.name)}</span>`); e.onclick = () => ask('city:' + id, p.name);
      add('t:' + id, e, project(p.at), 0.5);
    }
    (s.fx ?? []).forEach((f, k) => {
      const e = f.kind === 'battle' ? make('h-battle', '<i>💥</i><b>⚔️</b>', 'div') : make('h-emoji', `<span>${f.e}</span>`, 'div');
      e.style.setProperty('--s', String(f.size ?? 1));
      add('f:' + k, e, xy(f.at), f.delay ?? 0);
    });
    for (const a of s.actors ?? []) {
      const old = els.get('a:' + a.id);
      const at = xy(a.path[0]);
      if (old) { old.actor = a; old.at = at; old.delay = -1; old.hop = a.hop ?? [0, 0]; old.el.style.setProperty('--s', String(a.size ?? 1)); continue; }
      const who = PEOPLE[a.id];
      const e = a.emoji ? make('h-actor h-thing', `<span class="h-puppet">${a.emoji}</span>`, 'div') : make('h-actor', `<span class="h-puppet">${HISTORY_FIGURES[a.id]}</span><span class="h-who">${esc(who.name[lang])}</span>`);
      e.style.setProperty('--s', String(a.size ?? 1));
      if (who) e.onclick = () => person(a.id);
      add('a:' + a.id, e, at, a.delay ?? 0, a, a.hop);
    }
  }
  function placeAll() {
    const P = PLANS[i];
    for (const [, v] of els) {
      let at = v.at, walking = false, flip = false;
      if (v.actor) {
        const w = P.walks.get(v.actor.id);
        if (w?.total) {
          const f = clamp((t - w.from) / w.dur);
          let left = w.total * ease(f); walking = f > 0 && f < 1;
          at = w.pts[w.pts.length - 1];
          for (let n = 0; n < w.seg.length; n++) { if (left <= w.seg[n]) { const q = left / w.seg[n]; at = [w.pts[n][0] + (w.pts[n + 1][0] - w.pts[n][0]) * q, w.pts[n][1] + (w.pts[n + 1][1] - w.pts[n][1]) * q]; flip = w.pts[n + 1][0] > w.pts[n][0]; break; } left -= w.seg[n]; }
        }
      }
      const [x, y] = toScreen(at);
      v.el.style.transform = `translate(${(x + v.hop[0]).toFixed(1)}px, ${(y + v.hop[1]).toFixed(1)}px)`;
      v.el.classList.toggle('in', t >= v.delay);
      if (v.actor) { v.el.classList.toggle('walk', walking); if (v.actor.emoji && walking) v.el.classList.toggle('flip', flip); }
    }
  }

  // ---------- film control ----------
  const gameLeft = () => PLANS[i].s.game?.regions.filter((r) => !taps.has(r)) ?? [];
  function showText() {
    const s = PLANS[i].s;
    $('.h-main').textContent = s.text[lang]; $('.h-alt').textContent = s.text[lang === 'zh' ? 'de' : 'zh'];
    $('.h-year b').textContent = s.year[lang]; $('.h-year span').textContent = `${CHAPTERS[s.ch].icon} ${CHAPTERS[s.ch].name[lang]}`;
    root.querySelectorAll<HTMLElement>('.h-marks span').forEach((e) => { const c = Number(e.dataset.ch); e.classList.toggle('now', c === s.ch); e.classList.toggle('past', c < s.ch); });
    root.classList.toggle('sad', !!s.sad && mode === 'film');
  }
  /** Go to a moment. Leaves the film paused or playing as it was; `speakIt` starts the sentence. */
  function goto(n: number, at = 0) {
    const changed = n !== i;
    i = clamp(n, 0, PLANS.length - 1); t = at; dirty = true;
    if (changed || at === 0) { taps = new Map(); gameOn = false; $('.h-ask').hidden = true; buildStage(); showText(); }
    lineUp();
  }
  function lineUp() {
    const P = PLANS[i], x = clamp((P.t0 + Math.min(t, P.len)) / TOTAL) * 100;
    $('.h-thumb').style.left = x + '%'; $('.h-track i').style.width = x + '%';
    const line = $('.h-line'); line.setAttribute('aria-valuenow', String(Math.round(x))); line.setAttribute('aria-valuetext', P.s.year[lang]);
  }
  function start() {
    // (Re)start the current sentence: voice and pictures begin together.
    const my = ++token;
    spoken = false; t = 0; last = performance.now(); goto(i, 0);
    say(PLANS[i].s.text, lang).then((ok) => {
      if (my !== token) return;
      if (!ok) { setPlaying(false); return; }
      if (PLANS[i].s.game && gameLeft().length) startGame(my); else spoken = true;
    });
  }
  function setPlaying(p: boolean) {
    playing = p;
    $('[data-h=play]').textContent = p ? '⏸' : '▶';
    $('[data-h=play]').classList.toggle('go', !p);
    if (p) { $('.h-card').hidden = true; if (i === PLANS.length - 1 && spoken) i = 0; start(); } else { token++; stopSpeaking(); }
  }
  function startGame(my: number) {
    gameOn = true; lastTap = performance.now();
    const box = $('.h-ask'), q = PLANS[i].s.game!.ask;
    box.hidden = false;
    box.innerHTML = `<span>👆🖍️</span><b>${esc(q[lang])}</b><button class="btn" aria-label="跳过">⏭</button>`;
    box.querySelector('b')!.onclick = () => { if (gameOn) { lastTap = performance.now(); say(q, lang); } };
    box.querySelector('button')!.onclick = () => { stopSpeaking(); endGame(); };
    say(q, lang).then(() => { if (my === token) lastTap = Math.max(lastTap, performance.now() - 2000); });
  }
  function colour(region: string) {
    if (taps.has(region)) return;
    taps.set(region, performance.now()); lastTap = performance.now(); dirty = true;
    if (!gameLeft().length) PLANS[i].s.game!.auto?.forEach((r, k) => taps.set(r, performance.now() + k * 160));
  }
  function endGame() {
    const s = PLANS[i].s;
    gameOn = false; $('.h-ask').hidden = true; lastTap = performance.now();
    [...s.game!.regions, ...(s.game!.auto ?? [])].filter((r) => !taps.has(r)).forEach((r, k) => taps.set(r, performance.now() + k * 180));
    spoken = true;
  }

  function frame(now: number) {
    if (!alive) return;
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    const P = PLANS[i];
    if (mode === 'film' && playing && !dragging) {
      t += dt;
      if (gameOn) {
        const gone = now - lastTap;
        if (!gameLeft().length && gone > 1700) endGame();
        // Nobody taps: the broom helps, one piece after the other. The film never gets stuck.
        else if (gameLeft().length && gone > 9000) { colour(gameLeft()[0]); lastTap = now - 8300; if (!gameLeft().length) lastTap = now; }
      }
      const inkDry = ![...taps.values()].some((v) => now - v < 1100);
      if (spoken && t >= P.animEnd + 0.3 && inkDry) {
        if (i + 1 < PLANS.length) { i++; start(); } else { setPlaying(false); spoken = true; openPaint(PLANS[i] ? COLOURING.length - 1 : 0); return; }
      }
      lineUp();
    }
    const moving = mode === 'paint' ? drawn.some((d) => now - d.at < 900)
      : playing && !dragging && (t < P.animEnd + 0.4 || !!P.s.rivers || !!P.s.game) || !!P.s.game || (!!P.s.rivers && playing);
    if (dirty || moving) { dirty = false; draw(now); }
  }

  // ---------- the time line: drag to any year ----------
  const line = $('.h-line'), bubble = $('.h-bubble');
  const seek = (clientX: number) => {
    const r = $('.h-track').getBoundingClientRect(), x = clamp((clientX - r.left) / r.width), T = Math.min(x * TOTAL, TOTAL - 0.01);
    let n = PLANS.findIndex((p) => T < p.t0 + p.len); if (n < 0) n = PLANS.length - 1;
    const tt = T - PLANS[n].t0;
    if (n !== i) goto(n, tt); else { t = tt; dirty = true; lineUp(); }
    if (PLANS[n].s.game && tt > 1.2) for (const reg of [...PLANS[n].s.game!.regions, ...(PLANS[n].s.game!.auto ?? [])]) if (!taps.has(reg)) taps.set(reg, performance.now());
    bubble.hidden = false; bubble.style.left = x * 100 + '%';
    bubble.innerHTML = `${CHAPTERS[PLANS[n].s.ch].icon} <b>${esc(PLANS[n].s.year[lang])}</b><br>${esc(CHAPTERS[PLANS[n].s.ch].name[lang])}`;
  };
  let resume = false;
  line.onpointerdown = (e) => {
    line.setPointerCapture(e.pointerId);
    resume = playing; if (playing) setPlaying(false);
    $('.h-card').hidden = true; dragging = true; seek(e.clientX);
  };
  line.onpointermove = (e) => { if (dragging) seek(e.clientX); };
  const drop = () => { if (!dragging) return; dragging = false; bubble.hidden = true; if (resume) setPlaying(true); };
  line.onpointerup = drop; line.onpointercancel = drop;
  const step = (d: number) => { const was = playing; if (was) setPlaying(false); goto(clamp(i + d, 0, PLANS.length - 1), was ? 0 : PLANS[clamp(i + d, 0, PLANS.length - 1)].animEnd); if (was) setPlaying(true); };
  const onKey = (e: KeyboardEvent) => {
    if ((e.target as HTMLElement).closest?.('input, textarea')) return;
    if (e.key === ' ') { e.preventDefault(); if (mode === 'film') setPlaying(!playing); }
    else if (e.key === 'ArrowRight' && mode === 'film') step(1); else if (e.key === 'ArrowLeft' && mode === 'film') step(-1);
    else if (e.key === 'Escape') close();
  };
  window.addEventListener('keydown', onKey);

  // ---------- tapping: "哪里不懂点哪里" ----------
  function ask(featureId: string, text: Bi, detail?: Bi) {
    if (playing) setPlaying(false);
    const ev = new CustomEvent('besi:ask', { detail: { featureId: 'history:' + featureId, kind: 'history', text: detail ?? text }, cancelable: true });
    window.dispatchEvent(ev);
    if (!ev.defaultPrevented) say(detail ?? text, lang);
  }
  function person(id: string) {
    const p = PEOPLE[id];
    if (playing) setPlaying(false);
    const c = $('.h-card');
    c.hidden = false;
    c.innerHTML = `<button class="card-close" aria-label="关闭">✕</button>${HISTORY_FIGURES[id]}<div class="h-info"><h3>${esc(p.name.zh)} <small>${esc(p.name.de)}</small></h3>
      <p class="h-who1">${esc(p.who[lang])}</p><p class="h-who2">${esc(p.who[lang === 'zh' ? 'de' : 'zh'])}</p>
      <div class="row"><button class="btn" data-c="read" aria-label="再听一遍">🔊</button><button class="btn" data-c="ask">❓ 问小扫</button><button class="btn go" data-c="on">▶ 继续</button></div></div>`;
    const f = c.querySelector('.figure')!;
    const read = () => { f.classList.add('speaking'); say(p.who, lang).then(() => f.classList.remove('speaking')); };
    c.querySelector<HTMLElement>('.card-close')!.onclick = () => { stopSpeaking(); c.hidden = true; };
    c.querySelector<HTMLElement>('[data-c=read]')!.onclick = read;
    c.querySelector<HTMLElement>('.h-who1')!.onclick = read;
    c.querySelector<HTMLElement>('[data-c=ask]')!.onclick = () => ask('person:' + id, p.name, p.who);
    c.querySelector<HTMLElement>('[data-c=on]')!.onclick = () => setPlaying(true);
    read();
  }
  const hit = (ids: string[], x: number, y: number) => {
    const wx = (x - W / 2) / cam.k + cam.x, wy = (y - H / 2) / cam.k + cam.y;
    const test = (dx: number, dy: number) => { g.setTransform(1, 0, 0, 1, 0, 0); return [...ids].reverse().find((r) => g.isPointInPath(G.regions[r], wx + dx, wy + dy, 'evenodd')); };
    let r = test(0, 0);
    // Small fingers miss small countries: look around the finger too.
    for (const d of [12, 24]) for (let a = 0; a < 8 && !r; a++) r = test((Math.cos(a * 0.785) * d) / cam.k, (Math.sin(a * 0.785) * d) / cam.k);
    return r;
  };
  canvas.onclick = (e) => {
    if (mode === 'paint') {
      const r = hit(COLOURING[page].regions, e.clientX, e.clientY);
      if (r) { drawn = [...drawn.filter((d) => d.region !== r || performance.now() - d.at > 700), { region: r, color: crayon, at: performance.now() }]; dirty = true; say(REGIONS[r].name, lang); }
      return;
    }
    const s = PLANS[i].s;
    if (s.game && gameLeft().length) { const r = hit(gameLeft(), e.clientX, e.clientY); if (r) { colour(r); return; } if (gameOn) return; }
    const P = PLANS[i], ids = [...(s.wipe ? [] : P.before), ...P.own].map((l) => l.region);
    const r = P.patches ? hit(['hre'], e.clientX, e.clientY) : hit(ids, e.clientX, e.clientY);
    if (r) ask('region:' + r, REGIONS[r].name); else setPlaying(!playing);
  };

  // ---------- free colouring ----------
  function openPaint(k = 0) {
    if (playing) setPlaying(false);
    mode = 'paint'; page = k; drawn = []; taps = new Map(); gameOn = false;
    root.classList.add('painting'); $('.h-ask').hidden = true; $('.h-card').hidden = true;
    const bar = $('.h-paintbar'); bar.hidden = false;
    bar.innerHTML = `<div class="h-pages">${COLOURING.map((c, n) => `<button class="btn" data-pg="${n}">${c.icon} ${esc(c.name[lang])}</button>`).join('')}</div>
      <div class="h-crayons">${CRAYONS.map((c) => `<button data-col="${c}" style="--c:${c}" aria-label="蜡笔"></button>`).join('')}<button class="btn" data-pb="clear" aria-label="擦掉">🧽</button><button class="btn go" data-pb="film">🎬 ${lang === 'zh' ? '看动画' : 'Film'}</button></div>`;
    const marks = () => { bar.querySelectorAll<HTMLElement>('[data-pg]').forEach((b) => b.classList.toggle('on', Number(b.dataset.pg) === page)); bar.querySelectorAll<HTMLElement>('[data-col]').forEach((b) => b.classList.toggle('on', b.dataset.col === crayon)); };
    bar.querySelectorAll<HTMLElement>('[data-pg]').forEach((b) => b.onclick = () => { page = Number(b.dataset.pg); drawn = []; dirty = true; marks(); say(COLOURING[page].name, lang); });
    bar.querySelectorAll<HTMLElement>('[data-col]').forEach((b) => b.onclick = () => { crayon = b.dataset.col!; marks(); });
    bar.querySelector<HTMLElement>('[data-pb=clear]')!.onclick = () => { drawn = []; dirty = true; };
    bar.querySelector<HTMLElement>('[data-pb=film]')!.onclick = () => closePaint();
    marks(); layout(); buildStage(); showText();
  }
  function closePaint() {
    mode = 'film'; root.classList.remove('painting'); $('.h-paintbar').hidden = true; stopSpeaking();
    if (i === PLANS.length - 1) i = 0;
    layout(); goto(i, 0);
  }

  // ---------- frame ----------
  function layout() {
    W = root.clientWidth; H = root.clientHeight; dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const bar = mode === 'paint' ? $('.h-paintbar') : $('.h-bar');
    top = Math.min(70, H * 0.09); bottom = bar.offsetHeight + 22;
    root.style.setProperty('--fig', `${clamp((H - bottom) / 5, 74, 132)}px`);
    root.style.setProperty('--panel', `${$('.h-bar').offsetHeight}px`);
    dirty = true;
  }
  const ro = new ResizeObserver(layout); ro.observe(root); ro.observe($('.h-bar'));
  const langLabel = () => { $('[data-h=lang]').textContent = lang === 'zh' ? '中文' : 'Deutsch'; };
  const onHide = () => { if (document.hidden && playing) setPlaying(false); };
  document.addEventListener('visibilitychange', onHide);
  function close() {
    if (!alive) return;
    alive = false; open = false; token++; stopSpeaking(); ro.disconnect();
    window.removeEventListener('keydown', onKey); document.removeEventListener('visibilitychange', onHide);
    root.remove(); onClose?.();
  }
  $('[data-h=play]').onclick = () => setPlaying(!playing);
  $('[data-h=close]').onclick = () => (mode === 'paint' ? closePaint() : close());
  $('[data-h=paint]').onclick = () => (mode === 'paint' ? closePaint() : openPaint(page));
  $('[data-h=lang]').onclick = () => { lang = lang === 'zh' ? 'de' : 'zh'; langLabel(); const was = playing; if (was) setPlaying(false); els.forEach((v) => v.el.remove()); els.clear(); buildStage(); showText(); if (mode === 'paint') openPaint(page); else if (was) setPlaying(true); dirty = true; };
  $('.h-text').onclick = () => { if (playing) start(); else say(PLANS[i].s.text, lang); };
  langLabel(); layout(); goto(0, 0);
  requestAnimationFrame((n) => { last = n; frame(n); });
  setPlaying(true);
  // For tests and screenshots: jump to a moment and draw it.
  (root as HTMLElement & { film?: unknown }).film = { steps: PLANS.length, total: TOTAL, show: (n: number, at?: number) => { if (playing) setPlaying(false); goto(n, at ?? PLANS[n].animEnd); if (PLANS[n].s.game && at === undefined) endGame(); } };
}
