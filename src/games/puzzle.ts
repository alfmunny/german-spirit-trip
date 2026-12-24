// 🧩 Put Germany together: drag the states to their place. A piece that misses just hops back.
import mapData from '../data/map.json';
import { STATES, CITIES } from '../content/geo';
import { project, projectLine } from '../map/projection';
import type { LonLat } from '../content/types';
import { esc, sfx, shuffle, T, type GameDef } from './kit';

const GEO = (mapData as unknown as { states: { id: string; polygons: LonLat[][][] }[] }).states;
const hex = (n: number) => '#' + n.toString(16).padStart(6, '0');
// Livelier than the map: neighbours must be easy to tell apart.
const COLORS: Record<string, string> = { bw: '#f5b942', by: '#6fb1e8', be: '#e8604c', bb: '#b98ad6', hb: '#e8604c', hh: '#e8604c', he: '#7cc46a', mv: '#5cc3c9', ni: '#e3d04e', nw: '#5f8fd6', rp: '#ef946c', sl: '#9b7bd0', sn: '#6dbf7b', st: '#f0a24a', sh: '#79a8ec', th: '#a8cf52' };
const SMALL = ['by', 'bw', 'nw', 'ni', 'sh', 'th'];           // the big ones, along our way
interface Piece { id: string; d: string; cx: number; cy: number; w: number; h: number }
const PIECES: Piece[] = GEO.map((s) => {
  const rings = s.polygons.map((p) => projectLine(p[0]));
  const main = rings.reduce((a, b) => (b.length > a.length ? b : a));
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i < main.length; i += 2) { x0 = Math.min(x0, main[i]); x1 = Math.max(x1, main[i]); y0 = Math.min(y0, main[i + 1]); y1 = Math.max(y1, main[i + 1]); }
  const d = rings.map((r) => 'M' + Array.from({ length: r.length / 2 }, (_, i) => `${r[i * 2].toFixed(1)} ${r[i * 2 + 1].toFixed(1)}`).join('L') + 'Z').join('');
  return { id: s.id, d, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
}).sort((a, b) => b.w * b.h - a.w * a.h);                      // small states lie on top
const BOX = { x: 470, y: 430, w: 1440, h: 2140 };

export const PUZZLE: GameDef = {
  id: 'puzzle', icon: '🧩', color: '#d9efc9',
  name: T('德国拼图', 'Deutschland-Puzzle'),
  how: T('把每个州拖到它自己的地方，拼成一个德国！', 'Zieh jedes Bundesland an seinen Platz!'),
  start(c) {
    let alive = true, timer = 0;
    const todo = shuffle(c.small ? SMALL : PIECES.map((p) => p.id));
    const total = todo.length, placed = new Set<string>(PIECES.filter((p) => !todo.includes(p.id)).map((p) => p.id));
    const fixed = new Set(placed);
    const box = document.createElement('div'); box.className = 'pz';
    box.innerHTML = `<svg class="pz-board" viewBox="${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}">${PIECES.map((p) => `<path data-s="${p.id}" d="${p.d}" class="${fixed.has(p.id) ? 'fixed' : ''}"/>`).join('')}<g class="pz-names"></g></svg><div class="pz-tray"></div>`;
    c.root.appendChild(box);
    const svg = box.querySelector<SVGSVGElement>('.pz-board')!, tray = box.querySelector<HTMLElement>('.pz-tray')!, names = box.querySelector<SVGGElement>('.pz-names')!;
    const st = (id: string) => STATES.find((s) => s.id === id)!;
    const pieceSvg = (p: Piece, size: number) => { const m = Math.max(p.w, p.h) * 1.1; return `<svg width="${size}" height="${size}" viewBox="${p.cx - m / 2} ${p.cy - m / 2} ${m} ${m}"><path d="${p.d}" fill="${COLORS[p.id] ?? hex(st(p.id).color)}" stroke="#fff" stroke-width="${m / 60}"/></svg>`; };
    const slots: (string | undefined)[] = [];
    const fill = () => {
      const n = c.small ? 2 : 3;
      for (let i = 0; i < n; i++) if (!slots[i] && todo.length) slots[i] = todo.shift();
      tray.innerHTML = slots.map((id, i) => { if (!id) return '<div class="pz-slot"></div>'; const p = PIECES.find((x) => x.id === id)!; return `<div class="pz-slot" data-i="${i}">${pieceSvg(p, 118)}<b>${esc(st(id).name[c.lang])}</b></div>`; }).join('');
      tray.querySelectorAll<HTMLElement>('[data-i]').forEach((el) => { el.onpointerdown = (e) => grab(e, el, slots[Number(el.dataset.i)]!); });
      c.hint(T(`🧩 ${placed.size - fixed.size} / ${total}`, `🧩 ${placed.size - fixed.size} / ${total}`));
    };
    const misses: Record<string, number> = {};
    const grab = (e: PointerEvent, el: HTMLElement, id: string) => {
      e.preventDefault();
      if (box.querySelector('.pz-drag')) return;
      const p = PIECES.find((x) => x.id === id)!, m = svg.getScreenCTM()!, k = m.a, root = c.root.getBoundingClientRect();
      // On the board's own scale while dragging, held a little above the finger.
      const size = Math.max(p.w, p.h) * 1.1 * k, lift = e.pointerType === 'mouse' ? 0 : Math.min(60, 30 + size / 6);
      const drag = document.createElement('div'); drag.className = 'pz-drag'; drag.innerHTML = pieceSvg(p, size);
      box.appendChild(drag); el.classList.add('gone'); sfx.pop();
      void c.say(st(id).name);
      const target = svg.querySelector<SVGPathElement>(`[data-s="${id}"]`)!;
      if (c.small || (misses[id] ?? 0) >= 1) target.classList.add('show');
      let x = e.clientX, y = e.clientY - lift;
      const put = () => { drag.style.transform = `translate(${x - root.left - size / 2}px, ${y - root.top - size / 2}px)`; };
      put();
      const mv = (ev: PointerEvent) => { if (ev.pointerId !== e.pointerId) return; x = ev.clientX; y = ev.clientY - lift; put(); };
      const up = (ev: PointerEvent) => {
        if (ev.pointerId !== e.pointerId) return;
        window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
        target.classList.remove('show');
        if (!alive) return;
        const m2 = svg.getScreenCTM()!, tx = p.cx * m2.a + m2.e, ty = p.cy * m2.d + m2.f;
        const near = Math.hypot(tx - x, ty - y) < Math.max(c.small ? 90 : 42, size * (c.small ? 0.6 : 0.3));
        drag.remove();
        if (!near) { el.classList.remove('gone'); sfx.boing(); misses[id] = (misses[id] ?? 0) + 1; if (misses[id] === 1) void c.say(T('再试试，看亮起来的地方！', 'Noch mal: Schau, wo es leuchtet!')); return; }
        placed.add(id); target.classList.add('in'); target.style.fill = COLORS[id]; sfx.star();
        c.score(c.small ? 4 : 2, { x: tx - root.left, y: ty - root.top });
        const s = st(id), cap = CITIES.find((q) => q.id === s.capital)!;
        const [px, py] = project(cap.at);
        names.insertAdjacentHTML('beforeend', `<circle cx="${px}" cy="${py}" r="13"/><text x="${px}" y="${py + (id === 'he' || id === 'be' ? -24 : 52)}">${esc(cap.name[c.lang])}</text>`);
        slots[slots.indexOf(id)] = undefined; fill();
        const same = cap.name.zh === s.name.zh;
        void c.say(same ? T(`${s.name.zh}！它是一座城市，也是一个州。`, `${s.name.de}! Eine Stadt und zugleich ein Bundesland.`) : T(`${s.name.zh}，州府是${cap.name.zh}。`, `${s.name.de}, Hauptstadt ${cap.name.de}.`)).then(() => { if (alive && !slots.some(Boolean) && !timer) done(); });
        if (!slots.some(Boolean)) setTimeout(() => { if (alive && !timer) done(); }, 6000);
      };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    };
    const done = () => { timer = 1; svg.classList.add('win'); setTimeout(() => alive && c.finish(c.small ? T('德国拼好啦！你真棒！', 'Deutschland ist fertig! Super!') : T('十六个州都回家啦，德国拼好了！', 'Alle 16 Bundesländer sind zu Hause. Fertig!'), '🧩'), 900); };
    fill();
    return () => { alive = false; box.remove(); };
  },
};
