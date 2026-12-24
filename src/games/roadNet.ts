// The motorways as a network of stops, for the driving game (user, 12/24).
// Stops are towns next to a motorway and the places where two motorways meet.
import roadData from '../data/roads.json';
import { ROADS } from '../content/roads';
import type { Bi, LonLat } from '../content/types';

const B = (zh: string, de: string): Bi => ({ zh, de });
const dist = (a: LonLat, b: LonLat) => Math.hypot((a[0] - b[0]) * 111.3 * Math.cos(((a[1] + b[1]) / 2) * Math.PI / 180), (a[1] - b[1]) * 111.2);

export interface Stop { id: string; name: Bi; at: LonLat; town: boolean; big?: boolean }
const S = (id: string, zh: string, de: string, lon: number, lat: number, big = false): Stop => ({ id, name: B(zh, de), at: [lon, lat], town: true, big });
export const TOWNS: Stop[] = [
  S('muenchen', '慕尼黑', 'München', 11.576, 48.137, true), S('stuttgart', '斯图加特', 'Stuttgart', 9.182, 48.776, true),
  S('mainz', '美因茨', 'Mainz', 8.247, 49.993, true), S('dortmund', '多特蒙德', 'Dortmund', 7.466, 51.514, true),
  S('hannover', '汉诺威', 'Hannover', 9.732, 52.375, true), S('braunschweig', '布伦瑞克', 'Braunschweig', 10.521, 52.269, true),
  S('luebeck', '吕贝克', 'Lübeck', 10.687, 53.866, true), S('weimar', '魏玛', 'Weimar', 11.329, 50.979, true),
  S('hamburg', '汉堡', 'Hamburg', 9.993, 53.551, true), S('bremen', '不来梅', 'Bremen', 8.807, 53.079, true),
  S('berlin', '柏林', 'Berlin', 13.2, 52.36, true), S('koeln', '科隆', 'Köln', 6.958, 50.938, true),
  S('frankfurt', '法兰克福', 'Frankfurt', 8.62, 50.08, true), S('nuernberg', '纽伦堡', 'Nürnberg', 11.077, 49.45, true),
  S('augsburg', '奥格斯堡', 'Augsburg', 10.898, 48.371), S('ulm', '乌尔姆', 'Ulm', 9.993, 48.45),
  S('karlsruhe', '卡尔斯鲁厄', 'Karlsruhe', 8.404, 49.0), S('heidelberg', '海德堡', 'Heidelberg', 8.65, 49.4),
  S('mannheim', '曼海姆', 'Mannheim', 8.48, 49.5), S('heilbronn', '海尔布隆', 'Heilbronn', 9.22, 49.16),
  S('wuerzburg', '维尔茨堡', 'Würzburg', 9.95, 49.76), S('kassel', '卡塞尔', 'Kassel', 9.5, 51.29),
  S('koblenz', '科布伦茨', 'Koblenz', 7.55, 50.35), S('giessen', '吉森', 'Gießen', 8.68, 50.57),
  S('siegen', '锡根', 'Siegen', 8.02, 50.88), S('muenster', '明斯特', 'Münster', 7.6, 51.94),
  S('osnabrueck', '奥斯纳布吕克', 'Osnabrück', 8.05, 52.27), S('bielefeld', '比勒费尔德', 'Bielefeld', 8.55, 52.0),
  S('goettingen', '哥廷根', 'Göttingen', 9.93, 51.53), S('fulda', '富尔达', 'Fulda', 9.7, 50.55),
  S('magdeburg', '马格德堡', 'Magdeburg', 11.63, 52.17), S('leipzig', '莱比锡', 'Leipzig', 12.3, 51.36),
  S('erfurt', '埃尔福特', 'Erfurt', 11.029, 50.96), S('eisenach', '埃森纳赫', 'Eisenach', 10.319, 50.98),
  S('jena', '耶拿', 'Jena', 11.589, 50.9), S('dresden', '德累斯顿', 'Dresden', 13.737, 51.08),
  S('bayreuth', '拜罗伊特', 'Bayreuth', 11.6, 49.94), S('ingolstadt', '英戈尔施塔特', 'Ingolstadt', 11.45, 48.77),
  S('bamberg', '班贝格', 'Bamberg', 10.9, 49.9), S('coburg', '科堡', 'Coburg', 10.97, 50.27),
  S('rostock', '罗斯托克', 'Rostock', 12.1, 54.05), S('regensburg', '雷根斯堡', 'Regensburg', 12.1, 49.0),
  S('schwerin', '什未林', 'Schwerin', 11.4, 53.48), S('duisburg', '杜伊斯堡', 'Duisburg', 6.82, 51.48),
];

interface Line { id: string; no: string; pts: LonLat[]; km: number[] }
const LINES: Line[] = ROADS.map((r) => {
  const raw = (roadData as unknown as Record<string, LonLat[]>)[r.id];
  const pts: LonLat[] = [raw[0]];
  for (let i = 1; i < raw.length; i++) { const n = Math.max(1, Math.ceil(dist(raw[i - 1], raw[i]) / 2)); for (let j = 1; j <= n; j++) pts.push([raw[i - 1][0] + (raw[i][0] - raw[i - 1][0]) * j / n, raw[i - 1][1] + (raw[i][1] - raw[i - 1][1]) * j / n]); }
  const km = [0]; for (let i = 1; i < pts.length; i++) km.push(km[i - 1] + dist(pts[i - 1], pts[i]));
  return { id: r.id, no: r.no, pts, km };
});
const near = (l: Line, p: LonLat) => { let b = { i: 0, d: Infinity }; l.pts.forEach((q, i) => { const d = dist(p, q); if (d < b.d) b = { i, d }; }); return b; };

export const STOPS = new Map<string, Stop>(TOWNS.map((t) => [t.id, t]));
const onLine = new Map<string, { stop: string; i: number }[]>(LINES.map((l) => [l.id, []]));
for (const t of TOWNS) for (const l of LINES) { const n = near(l, t.at); if (n.d < 15) onLine.get(l.id)!.push({ stop: t.id, i: n.i }); }
// Junctions: two motorways touch away from any town.
for (let a = 0; a < LINES.length; a++) for (let b = a + 1; b < LINES.length; b++) {
  const A = LINES[a], C = LINES[b];
  let run: { i: number; j: number; d: number } | null = null;
  const close = () => {
    if (!run) return;
    const p = A.pts[run.i], { i, j } = run; run = null;
    const both = onLine.get(A.id)!.filter((x) => onLine.get(C.id)!.some((y) => y.stop === x.stop));
    if (both.some((x) => dist(A.pts[x.i], p) < 28)) return;                 // that town already joins them
    let st = [...STOPS.values()].find((s) => !s.town && dist(s.at, p) < 12);
    if (!st) { st = { id: `x:${A.id}-${C.id}-${i}`, name: B('路口', 'Autobahnkreuz'), at: p, town: false }; STOPS.set(st.id, st); }
    const add = (l: Line, k: number) => { const o = onLine.get(l.id)!; if (!o.some((x) => x.stop === st!.id)) o.push({ stop: st!.id, i: k }); };
    add(A, i); add(C, j);
  };
  A.pts.forEach((p, i) => { const n = near(C, p); if (n.d < 5) { if (!run || n.d < run.d) run = { i, j: n.i, d: n.d }; } else close(); });
  close();
}

export interface Edge { from: string; to: string; road: string; no: string; pts: LonLat[]; km: number; toward: Stop }
export const EDGES = new Map<string, Edge[]>();
for (const l of LINES) {
  const o = onLine.get(l.id)!.sort((x, y) => x.i - y.i);
  const link = (list: typeof o, rev: boolean) => list.forEach((x, k) => {
    const y = list[k + 1]; if (!y || x.stop === y.stop) return;
    const [i, j] = rev ? [y.i, x.i] : [x.i, y.i];
    const seg = l.pts.slice(i, j + 1); if (rev) seg.reverse();
    if (seg.length < 2) return;
    const pts: LonLat[] = [STOPS.get(x.stop)!.at, ...seg, STOPS.get(y.stop)!.at];
    // the sign names the next town along this road
    const toward = STOPS.get((list.slice(k + 1).find((q) => STOPS.get(q.stop)!.town) ?? y).stop)!;
    (EDGES.get(x.stop) ?? EDGES.set(x.stop, []).get(x.stop)!).push({ from: x.stop, to: y.stop, road: l.id, no: l.no, pts, km: l.km[j] - l.km[i], toward });
  });
  link(o, false); link(o.slice().reverse(), true);
}
/** Shortest way: the edges from one stop to another. */
export function plan(from: string, to: string): Edge[] {
  const d = new Map([[from, 0]]), prev = new Map<string, Edge>(), done = new Set<string>();
  for (;;) {
    let cur = '', best = Infinity;
    for (const [k, v] of d) if (!done.has(k) && v < best) { best = v; cur = k; }
    if (!cur || cur === to) break;
    done.add(cur);
    for (const e of EDGES.get(cur) ?? []) { const v = best + e.km + 4; if (v < (d.get(e.to) ?? Infinity)) { d.set(e.to, v); prev.set(e.to, e); } }
  }
  const out: Edge[] = [];
  for (let c = to; prev.has(c) && c !== from;) { const e = prev.get(c)!; out.unshift(e); c = e.from; }
  return out;
}
