// "Five minutes of German history" on our own map (content/history.ts): the old countries are a
// layer over the map the child already knows (map/HistoryLayer.ts), with a time line below it.
// The right end of the time line is today: then it is simply the normal map, cards and all.
// Everything is computed from (step, seconds since the step began), so the family can drag the
// time line to any year and see exactly that moment; ▶ goes on from there. While it is paused the
// map can be dragged and pinched as usual. Tapping a person, a place or a coloured piece pauses
// the film and tells what it is. It never changes trip progress.
import './history.css';
import { DATA, HistoryLayer, inRegion, type Piece } from '../map/HistoryLayer';
import type { MapView } from '../map/MapView';
import { project } from '../map/projection';
import { speak, stopSpeaking } from '../story/speech';
import { HISTORY_FIGURES } from './historyFigures';
import { CHARACTERS } from '../content/characters';
import { CHAPTERS, COLOURING, CRAYONS, HISTORY, PEOPLE, PLACES, REGIONS, type Actor, type HistoryStep, type Spot } from '../content/history';
import type { Bi, LonLat } from '../content/types';

type Lang = 'zh' | 'de';
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
const say = (b: Bi, lang: Lang) => speak(b[lang], lang, Math.max(2, b[lang].length / (lang === 'zh' ? 4.2 : 14)));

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
const LAST = PLANS.length - 1;
// Step 0 shows today and flies back, so the time line itself runs from step 1 to the last one (today).
const START = PLANS[1].t0, SPAN = PLANS[LAST].t0 + PLANS[LAST].len - START;
const FLY_BACK = 1.8;                       // seconds the thumb needs from today to the beginning
let open = false;
/** `closeCard` closes the map's own card (it can be open while the time line stands on today). */
/** opts.actor: start at the first step where this person appears (from a character card);
 *  opts.onClose: called after the film has closed (the card opens again). */
export function openHistoryFilm(map: MapView, startLang: Lang = 'zh', closeCard: () => void = () => {}, opts: { actor?: string; onClose?: () => void } = {}) {
  if (open) return;
  open = true;
  stopSpeaking();
  let lang = startLang;
  const layer = new HistoryLayer(map), vp = map.viewport;
  const litBefore = [...map.lit];           // what the story had lit: comes back when the past closes
  const root = document.createElement('div');
  root.className = 'hist';
  root.innerHTML = `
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
          <div class="h-marks">${CHAPTERS.map((c, k) => { const p = PLANS.find((x, n) => n > 0 && x.s.ch === k)!; return `<span data-ch="${k}" style="left:${k === CHAPTERS.length - 1 ? 100 : ((p.t0 - START) / SPAN) * 100}%"><em>${c.icon}</em><small>${c.year}</small></span>`; }).join('')}</div>
          <div class="h-thumb">🧹</div>
          <div class="h-bubble" hidden></div>
        </div>
      </div>
    </div>
    <div class="h-paintbar" hidden></div>
    <div class="h-card" hidden></div>`;
  document.body.appendChild(root);
  document.body.classList.add('history');
  const $ = <T extends HTMLElement = HTMLElement>(q: string) => root.querySelector<T>(q)!;
  const stage = $('.h-stage');

  // ---------- state ----------
  let i = 0, t = 0;                         // step and seconds in it
  let playing = false, spoken = false, token = 0, dragging = false;
  let mode: 'film' | 'paint' = 'film';
  let last = performance.now(), dirty = true, alive = true;
  let taps = new Map<string, number>();     // game region → time it was tapped (ms)
  let lastTap = 0, gameOn = false;
  let W = 0, H = 0, top = 0, bottom = 0;
  type Cam = { x: number; y: number; k: number };
  let from: Cam | null = null;              // where the camera was when ▶ was pressed (null = the step before)
  let follow = true;                        // the film moves the camera; false once the family moved the map
  let seenView = '';
  const els = new Map<string, { el: HTMLElement; at: [number, number]; actor?: Actor; delay: number; hop: [number, number] }>();

  // Free colouring
  let page = 0, crayon = CRAYONS[0], drawn: { region: string; color: string; at: number }[] = [];

  const camFor = (box: [number, number, number, number]): Cam => {
    const [w, s, e, n] = box, m = (w + e) / 2, c = (s + n) / 2;
    const pts = ([[w, s], [w, n], [e, s], [e, n], [m, n], [m, s], [w, c], [e, c]] as LonLat[]).map((p) => project(p));
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const k = Math.min(W / (x1 - x0), (H - top - bottom) / (y1 - y0));
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2 + (bottom - top) / 2 / k, k };
  };
  const boxOf = (n: number) => { for (let k = n; k >= 0; k--) if (PLANS[k].s.cam) return PLANS[k].s.cam!; return PLANS[0].s.cam!; };
  const toScreen = ([x, y]: [number, number]): [number, number] => [x * vp.scale.x + vp.x, y * vp.scale.y + vp.y];

  // ---------- drawing ----------
  function draw(now: number) {
    const P = PLANS[i], s = P.s, film = mode === 'film';
    if (follow) {
      const b = camFor(film ? boxOf(i) : COLOURING[page].cam), a = from ?? (film ? camFor(boxOf(Math.max(0, i - 1))) : b);
      const e = film ? ease(clamp(t / 1.6)) : 1;
      map.setCamera(a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * e, Math.exp(Math.log(a.k) + (Math.log(b.k) - Math.log(a.k)) * e));
    }
    const pieces: Piece[] = [], hints: string[] = [], trails: [number, number][][] = [];
    let patches = { p: 0, alpha: 0 }, paper = 1, front: [number, number][] | null = null;
    if (film) {
      const wasToday = i === 0 || !!PLANS[i - 1].s.today;
      paper = s.today ? (wasToday ? 0 : 1 - clamp(t / 0.8)) : wasToday ? clamp(t / 0.8) : 1;
      const oldA = s.wipe ? 1 - clamp(t / 0.6) : 1;
      for (const l of P.before) pieces.push({ region: l.region, color: l.color, p: 1, dir: 0, alpha: oldA });
      patches = { p: P.patches && !P.patchesBefore ? clamp((t - 0.6) / 2.6) : 1, alpha: P.patches ? 1 : P.patchesBefore ? 1 - clamp(t / 0.6) : 0 };
      for (const l of P.own) {
        let p = (t - l.start) / l.dur;
        if (l.game) {
          const at = taps.get(l.region);
          p = at === undefined ? 0 : (now - at) / 900;
          if (p < 1) hints.push(l.region);
        }
        pieces.push({ region: l.region, color: l.color, p: clamp(p), dir: l.dir, alpha: 1, child: l.game });
      }
      // Dotted way behind walking people.
      for (const a of s.actors ?? []) {
        const w = P.walks.get(a.id)!, done = w.total * ease(clamp((t - w.from) / w.dur));
        if (!w.total || done <= 0) continue;
        const way: [number, number][] = [w.pts[0]];
        let left = done;
        for (let n = 0; n < w.seg.length && left > 0; n++) { const f = Math.min(1, left / w.seg[n]); way.push([w.pts[n][0] + (w.pts[n + 1][0] - w.pts[n][0]) * f, w.pts[n][1] + (w.pts[n + 1][1] - w.pts[n][1]) * f]); left -= w.seg[n]; }
        trails.push(way);
      }
      if (s.front && t > 0.8) front = s.front.slice(0, Math.max(2, Math.ceil(s.front.length * clamp((t - 0.8) / 3)))).map((q) => project(q));
    } else {
      hints.push(...COLOURING[page].regions);
      for (const d of drawn) pieces.push({ region: d.region, color: d.color, p: clamp((now - d.at) / 700), dir: 40, alpha: 1, child: true });
    }
    layer.draw({ paper, pieces, patches, hints, trails, front, now });
    placeAll();
  }

  /** What the main map itself shows: everything on today, only a few fixed points in the past. */
  function setMap() {
    const s = PLANS[i].s, film = mode === 'film';
    const today = film && !!s.today;
    map.lit.clear();
    if (film) for (const id of s.rivers ?? []) map.lit.add('river:' + id);
    if (today) map.setPast(false);
    else {
      closeCard(); map.select(null);
      const small = W < 700, at: [number, number][] = [], avoid: Parameters<MapView['setPast']>[2] = [];
      const width = (b: Bi, zh: number, de: number) => Math.max(b.zh.length * zh, b.de.length * de) + 6;
      if (film) {
        for (const id of s.towns ?? []) {
          const p = project(PLACES[id].at); at.push(p);
          avoid.push({ at: p, w: width(PLACES[id].name, small ? 13 : 17, 6.5), h: 50, dy: PLACES[id].up ? -50 : 0 });
        }
        for (const id of s.labels ?? []) if (REGIONS[id].at) avoid.push({ at: project(REGIONS[id].at!), w: width(REGIONS[id].name, small ? 17 : 23, 7), h: 50, dy: -25 });
        for (const a of s.actors ?? []) if (!a.emoji) { const p = PLANS[i].walks.get(a.id)!.pts; avoid.push({ at: p[p.length - 1], w: 110, h: 150, dy: -120 }); }
      }
      // Our own city marks step back where the film shows the same town.
      const hide = new Set([...map.features.values()].filter((f) => f.kind === 'city' && (!film || at.some((p) => Math.hypot(p[0] - f.at![0], p[1] - f.at![1]) < 14))).map((f) => f.id));
      map.setPast(true, hide, avoid);
    }
    map.refreshPoints();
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
    const ch = s.today ? CHAPTERS.length - 1 : s.ch;   // the opening shows today, too
    $('.h-year b').textContent = s.year[lang]; $('.h-year span').textContent = `${CHAPTERS[ch].icon} ${CHAPTERS[ch].name[lang]}`;
    root.querySelectorAll<HTMLElement>('.h-marks span').forEach((e) => { const c = Number(e.dataset.ch); e.classList.toggle('now', c === ch); e.classList.toggle('past', c < ch); });
    document.body.classList.toggle('sad', !!s.sad && mode === 'film');
  }
  /** Go to a moment. Leaves the film paused or playing as it was; `speakIt` starts the sentence. */
  function goto(n: number, at = 0, keepCam = false) {
    const changed = n !== i;
    i = clamp(n, 0, LAST); t = at; dirty = true; follow = true;
    if (!keepCam) from = null;
    if (changed || at === 0) { taps = new Map(); gameOn = false; $('.h-ask').hidden = true; buildStage(); setMap(); showText(); }
    lineUp();
  }
  /** Place on the time line, 0..1. Step 0 is today at the right end, then the thumb runs back. */
  const placeOnLine = () => (i === 0 ? 1 - ease(clamp((t - (PLANS[0].len - FLY_BACK)) / FLY_BACK)) : clamp((PLANS[i].t0 + Math.min(t, PLANS[i].len) - START) / SPAN));
  function lineUp() {
    const P = PLANS[i], x = placeOnLine() * 100;
    $('.h-thumb').style.left = x + '%'; $('.h-track i').style.width = x + '%';
    const line = $('.h-line'); line.setAttribute('aria-valuenow', String(Math.round(x))); line.setAttribute('aria-valuetext', P.s.year[lang]);
  }
  function start() {
    // (Re)start the current sentence: voice and pictures begin together.
    const my = ++token;
    spoken = false; t = 0; last = performance.now(); goto(i, 0, true);
    say(PLANS[i].s.text, lang).then((ok) => {
      if (my !== token) return;
      if (!ok) { setPlaying(false); return; }
      if (PLANS[i].s.game && gameLeft().length) startGame(my); else spoken = true;
    });
  }
  const view = (): Cam => { const c = vp.center; return { x: c.x, y: c.y, k: vp.scale.x }; };
  function setPlaying(p: boolean) {
    playing = p;
    $('[data-h=play]').textContent = p ? '⏸' : '▶';
    $('[data-h=play]').classList.toggle('go', !p);
    if (p) { $('.h-card').hidden = true; closeCard(); if (i === LAST && spoken) i = 1; from = view(); start(); } else { token++; stopSpeaking(); }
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

  function frame() {
    if (!alive) return;
    const now = performance.now();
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
        if (i < LAST) { i++; from = null; start(); } else { setPlaying(false); spoken = true; openPaint(COLOURING.length - 1); return; }
      }
      lineUp();
    }
    const moving = mode === 'paint' ? drawn.some((d) => now - d.at < 900)
      : playing && !dragging && (t < P.animEnd + 0.4 || !!P.s.rivers || !!P.s.game) || !!P.s.game || (!!P.s.rivers && playing);
    if (dirty || moving) { dirty = false; draw(now); }
    // The family moved the map, or it is still gliding: names and people stay on their spots.
    const v = `${vp.x},${vp.y},${vp.scale.x}`;
    if (v !== seenView) { seenView = v; if (!dirty) draw(now); }
  }

  // ---------- the time line: drag to any year ----------
  const line = $('.h-line'), bubble = $('.h-bubble');
  const seek = (clientX: number) => {
    const r = $('.h-track').getBoundingClientRect(), x = clamp((clientX - r.left) / r.width), T = START + Math.min(x * SPAN, SPAN - 0.01);
    let n = PLANS.findIndex((p) => T < p.t0 + p.len); if (n < 0) n = LAST;
    const tt = T - PLANS[n].t0;
    if (n !== i) goto(n, tt); else { t = tt; dirty = true; follow = true; from = null; lineUp(); }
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
  const drop = () => { if (!dragging) return; dragging = false; bubble.hidden = true; if (resume && i !== LAST) setPlaying(true); };   // let go on today = stay on today's map
  line.onpointerup = drop; line.onpointercancel = drop;
  const step = (d: number) => { const was = playing; if (was) setPlaying(false); goto(clamp(i + d, 0, LAST), was ? 0 : PLANS[clamp(i + d, 0, LAST)].animEnd); if (was) setPlaying(true); };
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
      <div class="row"><button class="btn" data-c="read" aria-label="再听一遍">🔊</button><button class="btn" data-c="ask">❓ 问小扫</button>${CHARACTERS.find((x) => x.history === id) ? '<button class="btn" data-c="card">🃏 他的卡牌</button>' : ''}<button class="btn go" data-c="on">▶ 继续</button></div></div>`;
    const f = c.querySelector('.figure')!;
    const read = () => { f.classList.add('speaking'); say(p.who, lang).then(() => f.classList.remove('speaking')); };
    c.querySelector<HTMLElement>('.card-close')!.onclick = () => { stopSpeaking(); c.hidden = true; };
    c.querySelector<HTMLElement>('[data-c=read]')!.onclick = read;
    c.querySelector<HTMLElement>('.h-who1')!.onclick = read;
    c.querySelector<HTMLElement>('[data-c=ask]')!.onclick = () => ask('person:' + id, p.name, p.who);
    c.querySelector<HTMLElement>('[data-c=on]')!.onclick = () => setPlaying(true);
    const cardBtn = c.querySelector<HTMLElement>('[data-c=card]');
    // The person's card on the characters page; its "⏳" button comes back to this moment.
    if (cardBtn) cardBtn.onclick = () => { close(); window.dispatchEvent(new CustomEvent('besi:person', { detail: { id: CHARACTERS.find((x) => x.history === id)!.id } })); };
    read();
  }
  const hit = (ids: string[], x: number, y: number) => {
    const test = (dx: number, dy: number) => [...ids].reverse().find((r) => inRegion(r, x + dx, y + dy));
    let r = test(0, 0);
    // Small fingers miss small countries: look around the finger too.
    for (const d of [12, 24]) for (let a = 0; a < 8 && !r; a++) r = test((Math.cos(a * 0.785) * d) / vp.scale.x, (Math.sin(a * 0.785) * d) / vp.scale.x);
    return r;
  };
  map.onTap = (x, y) => {
    if (mode === 'paint') {
      const r = hit(COLOURING[page].regions, x, y);
      if (r) { drawn = [...drawn.filter((d) => d.region !== r || performance.now() - d.at > 700), { region: r, color: crayon, at: performance.now() }]; dirty = true; say(REGIONS[r].name, lang); }
      return true;
    }
    const s = PLANS[i].s, P = PLANS[i];
    if (s.today) { if (playing) setPlaying(false); return false; }   // today: the normal map and its cards
    if (s.game && gameLeft().length) { const r = hit(gameLeft(), x, y); if (r) { colour(r); return true; } if (gameOn) return true; }
    const f = map.hitTest(x, y);
    if (f && f.kind !== 'state') { ask(f.id, f.name); return true; }
    const r = P.patches ? hit(['hre'], x, y) : hit([...(s.wipe ? [] : P.before), ...P.own].map((l) => l.region), x, y);
    if (r) ask('region:' + r, REGIONS[r].name); else setPlaying(!playing);
    return true;
  };
  // Moving the map by hand pauses the film; ▶ flies back to the story.
  const byHand = (e: { type?: string }) => {
    if (!['drag', 'pinch', 'wheel'].includes(e.type ?? '')) return;
    follow = false;
    if (playing) setPlaying(false);
  };
  vp.on('moved', byHand); vp.on('zoomed', byHand);

  // ---------- free colouring ----------
  function openPaint(k = 0) {
    if (playing) setPlaying(false);
    mode = 'paint'; page = k; drawn = []; taps = new Map(); gameOn = false;
    root.classList.add('painting'); $('.h-ask').hidden = true; $('.h-card').hidden = true;
    const bar = $('.h-paintbar'); bar.hidden = false;
    bar.innerHTML = `<div class="h-pages">${COLOURING.map((c, n) => `<button class="btn" data-pg="${n}">${c.icon} ${esc(c.name[lang])}</button>`).join('')}</div>
      <div class="h-crayons">${CRAYONS.map((c) => `<button data-col="${c}" style="--c:${c}" aria-label="蜡笔"></button>`).join('')}<button class="btn" data-pb="clear" aria-label="擦掉">🧽</button><button class="btn go" data-pb="film">🎬 ${lang === 'zh' ? '看动画' : 'Film'}</button></div>`;
    const marks = () => { bar.querySelectorAll<HTMLElement>('[data-pg]').forEach((b) => b.classList.toggle('on', Number(b.dataset.pg) === page)); bar.querySelectorAll<HTMLElement>('[data-col]').forEach((b) => b.classList.toggle('on', b.dataset.col === crayon)); };
    bar.querySelectorAll<HTMLElement>('[data-pg]').forEach((b) => b.onclick = () => { page = Number(b.dataset.pg); drawn = []; dirty = true; follow = true; marks(); say(COLOURING[page].name, lang); });
    bar.querySelectorAll<HTMLElement>('[data-col]').forEach((b) => b.onclick = () => { crayon = b.dataset.col!; marks(); });
    bar.querySelector<HTMLElement>('[data-pb=clear]')!.onclick = () => { drawn = []; dirty = true; };
    bar.querySelector<HTMLElement>('[data-pb=film]')!.onclick = () => closePaint();
    marks(); from = null; follow = true; layout(); buildStage(); setMap(); showText();
  }
  function closePaint() {
    mode = 'film'; root.classList.remove('painting'); $('.h-paintbar').hidden = true; stopSpeaking();
    if (i === LAST) i = 1;
    layout(); goto(i, 0);
  }

  // ---------- frame ----------
  function layout() {
    W = root.clientWidth; H = root.clientHeight;
    const bar = mode === 'paint' ? $('.h-paintbar') : $('.h-bar');
    top = Math.min(70, H * 0.09); bottom = bar.offsetHeight + 22;
    root.style.setProperty('--fig', `${clamp((H - bottom) / 5, 74, 132)}px`);
    document.body.style.setProperty('--panel', `${bar.offsetHeight}px`);
    map.wideZoom(true);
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
    map.app.ticker.remove(frame); vp.off('moved', byHand); vp.off('zoomed', byHand); map.onTap = undefined;
    layer.destroy(); root.remove(); document.body.classList.remove('history', 'sad'); document.body.style.removeProperty('--panel');
    // Back to today's map exactly as it was.
    map.lit.clear(); litBefore.forEach((id) => map.lit.add(id));
    map.setPast(false); map.wideZoom(false); map.fit(); map.select(null); map.refreshPoints(); closeCard();
    opts.onClose?.();
  }
  $('[data-h=play]').onclick = () => setPlaying(!playing);
  $('[data-h=close]').onclick = () => (mode === 'paint' ? closePaint() : close());
  $('[data-h=paint]').onclick = () => (mode === 'paint' ? closePaint() : openPaint(page));
  $('[data-h=lang]').onclick = () => { lang = lang === 'zh' ? 'de' : 'zh'; langLabel(); const was = playing; if (was) setPlaying(false); els.forEach((v) => v.el.remove()); els.clear(); buildStage(); showText(); if (mode === 'paint') openPaint(page); else if (was) setPlaying(true); dirty = true; };
  $('.h-text').onclick = () => { if (playing) start(); else say(PLANS[i].s.text, lang); };
  vp.plugins.remove('animate');            // a camera flight of the tour or the story would fight with ours
  langLabel(); layout(); goto(0, 0);
  if (opts.actor) {
    const n = PLANS.findIndex((p, k) => k > 0 && p.s.actors?.some((a) => a.id === opts.actor));
    if (n > 0) { goto(n, 0); setPlaying(true); }
  }
  map.app.ticker.add(frame);
  setPlaying(true);
  // For tests and screenshots: jump to a moment and draw it.
  (root as HTMLElement & { film?: unknown }).film = { steps: PLANS.length, total: PLANS[LAST].t0 + PLANS[LAST].len, show: (n: number, at?: number) => { if (playing) setPlaying(false); goto(n, at ?? PLANS[n].animEnd); if (PLANS[n].s.game && at === undefined) endGame(); } };
}
