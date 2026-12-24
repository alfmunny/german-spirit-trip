// All rivers and canals as one network, for the leaf-boat drift (user, 12/24).
// The rule is true to life: on a river you can only go down to the sea; canals join rivers,
// and on a canal a boat can go either way. So a fork is always the mouth of a canal.
import map from '../data/map.json';
import { RIVER_FLOW } from '../content/rivers';
import { CANALS } from '../content/canals';
import type { Bi, LonLat } from '../content/types';

export interface Track {
  id: string; kind: 'river' | 'canal'; pts: LonLat[]; km: number[]; len: number;
  names: { from: number; name: Bi }[];          // a line can change its name (Werra → Weser)
  sea?: Bi; extraKm?: number;                   // sea at the end; km that lie off our map
}
export interface Join { a: string; akm: number; b: string; bkm: number }
interface MapJson { rivers: { id: string; name: Bi; lines: LonLat[][] }[] }

const dist = (a: LonLat, b: LonLat) => Math.hypot((a[0] - b[0]) * 111.3 * Math.cos(((a[1] + b[1]) / 2) * Math.PI / 180), (a[1] - b[1]) * 111.2);
const B = (zh: string, de: string): Bi => ({ zh, de });

export const TRACKS = new Map<string, Track>();
export const JOINS: Join[] = [];

function makeTrack(id: string, kind: Track['kind'], pts: LonLat[], name: Bi): Track {
  const km = [0];
  for (let i = 1; i < pts.length; i++) km.push(km[i - 1] + dist(pts[i - 1], pts[i]));
  const t: Track = { id, kind, pts, km, len: km[km.length - 1], names: [{ from: 0, name }] };
  TRACKS.set(id, t);
  return t;
}
export function nearestKm(t: Track, p: LonLat): { km: number; d: number } {
  let best = { km: 0, d: Infinity };
  for (let i = 1; i < t.pts.length; i++) {
    const a = t.pts[i - 1], b = t.pts[i];
    for (let j = 0; j <= 4; j++) {
      const q: LonLat = [a[0] + (b[0] - a[0]) * j / 4, a[1] + (b[1] - a[1]) * j / 4];
      const d = dist(p, q);
      if (d < best.d) best = { km: t.km[i - 1] + (t.km[i] - t.km[i - 1]) * j / 4, d };
    }
  }
  return best;
}
export function at(t: Track, km: number): LonLat {
  if (km <= 0) return t.pts[0];
  if (km >= t.len) return t.pts[t.pts.length - 1];
  let lo = 0, hi = t.km.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (t.km[m] <= km) lo = m; else hi = m; }
  const k = (km - t.km[lo]) / Math.max(1e-9, t.km[hi] - t.km[lo]);
  return [t.pts[lo][0] + (t.pts[hi][0] - t.pts[lo][0]) * k, t.pts[lo][1] + (t.pts[hi][1] - t.pts[lo][1]) * k];
}
export const nameAt = (t: Track, km: number) => t.names.reduce((n, x) => (km >= x.from - 0.01 ? x.name : n), t.names[0].name);

/** One line from source to mouth out of the loose Natural Earth pieces. */
function stitch(lines: LonLat[][], mouth: LonLat): LonLat[] {
  const left = lines.filter((l) => l.length > 1).map((l) => l.slice());
  // start with the piece that touches the mouth, then keep adding the piece upstream of it
  let bi = 0, bd = Infinity, rev = false;
  left.forEach((l, i) => { const a = dist(l[0], mouth), b = dist(l[l.length - 1], mouth); if (Math.min(a, b) < bd) { bd = Math.min(a, b); bi = i; rev = a < b; } });
  let path = left.splice(bi, 1)[0]; if (rev) path.reverse();
  for (;;) {
    let best = -1, d = 25, flip = false, len = -1;
    left.forEach((l, i) => {
      const a = dist(l[0], path[0]), b = dist(l[l.length - 1], path[0]), m = Math.min(a, b), n = l.length;
      if (m < d - 0.5 || (m < d + 0.5 && n > len)) { d = m; best = i; flip = a < b; len = n; }
    });
    if (best < 0) return path;
    const l = left.splice(best, 1)[0]; if (flip) l.reverse();
    path = l.concat(path);
  }
}

const RIV = (map as unknown as MapJson).rivers;
/** Pieces of a river line to leave out (side arms, or another river under the same name). */
const SKIP: Record<string, (l: LonLat[]) => boolean> = {
  rhein: (l) => l.every(([x, y]) => y > 51.8 && x < 6.1),                 // Nederrijn
  aller: (l) => Math.min(l[0][1], l[l.length - 1][1]) < 51.6,             // the Leine
};
const TAIL: Record<string, LonLat[]> = {
  rhein: [[4.4, 51.85], [4.05, 51.99]],
  elbe: [[9.53, 53.62], [9.4, 53.75], [9.14, 53.89], [8.7, 53.93]],
  weser: [[8.4, 53.65]],
  ems: [[7.1, 53.33], [6.85, 53.5]],
  oder: [[14.45, 53.75], [14.27, 53.95]],
  aller: [[9.45, 52.8], [9.19, 52.95]],
};
for (const r of RIV) {
  const f = RIVER_FLOW[r.id];
  if (!f) continue;
  const mouth: LonLat = r.id === 'spree' ? [12.04, 52.85] : r.id === 'donau' ? [17.2, 48.06] : r.id === 'aller' ? [9.6, 52.73] : f.mouth;
  let pts = stitch(r.lines.filter((l) => !SKIP[r.id]?.(l)), mouth);
  if (r.id === 'aller') pts = pts.filter(([, y]) => y > 52.4);             // from the Aller itself, not the Oker
  const t = makeTrack('river:' + r.id, 'river', [...pts, ...(TAIL[r.id] ?? [])], r.name);
  if (f.sea) t.sea = f.sea;
}
TRACKS.get('river:donau')!.extraKm = 1870;                                  // Bratislava → Black Sea (river km)

const rename = (id: string, first: Bi, until: LonLat, then?: Bi) => {
  const t = TRACKS.get(id)!, n = t.names[0].name;
  t.names = [{ from: 0, name: first }, { from: nearestKm(t, until).km, name: then ?? n }];
};
rename('river:weser', B('维拉河', 'Werra'), [9.645, 51.42]);
rename('river:fulda', B('埃德河', 'Eder'), [9.46, 51.21]);
rename('river:spree', TRACKS.get('river:spree')!.names[0].name, [13.2, 52.535], B('哈弗尔河', 'Havel'));

for (const r of RIV) {
  const f = RIVER_FLOW[r.id];
  if (!f?.into) continue;
  const t = TRACKS.get('river:' + r.id)!, p = TRACKS.get('river:' + f.into)!;
  JOINS.push({ a: t.id, akm: t.len, b: p.id, bkm: nearestKm(p, t.pts[t.pts.length - 1]).km });
}
for (const c of CANALS) {
  // The ends of a canal lie exactly on the river they open into.
  const pts = c.path.slice();
  for (const j of c.joins) if (j.to.startsWith('river:')) { const r = TRACKS.get(j.to)!; pts[j.at] = at(r, nearestKm(r, pts[j.at]).km); }
  makeTrack('canal:' + c.id, 'canal', pts, c.name);
}
TRACKS.get('canal:elbe-luebeck')!.sea = TRACKS.get('canal:nord-ostsee')!.sea = B('波罗的海', 'Ostsee');
for (const c of CANALS) {
  const t = TRACKS.get('canal:' + c.id)!;
  for (const j of c.joins) {
    if (j.to.startsWith('canal:') && JOINS.some((x) => x.a === j.to && x.b === t.id)) continue;
    const o = TRACKS.get(j.to)!;
    JOINS.push({ a: t.id, akm: t.km[j.at], b: o.id, bkm: nearestKm(o, t.pts[j.at]).km });
  }
}

export interface Way { track: Track; km: number; dir: 1 | -1 }
export type End = { kind: 'sea'; sea: Bi } | { kind: 'harbour'; name: Bi };
const E = 0.5;

/** The next place where something can happen: a join ahead, or the end of the line. */
export function nextStop(w: Way, used: Set<string>): { km: number; ways: Way[]; end?: End } {
  const t = w.track, endKm = w.dir > 0 ? t.len : 0;
  const near = JOINS.flatMap((j) => [
    ...(j.a === t.id ? [{ km: j.akm, o: j.b, okm: j.bkm }] : []),
    ...(j.b === t.id ? [{ km: j.bkm, o: j.a, okm: j.akm }] : []),
  ]).filter((j) => (j.km - w.km) * w.dir > E)
    // another river flowing in is no way out: you can't float uphill
    .filter((j) => { const o = TRACKS.get(j.o)!; return !(t.kind === 'river' && o.kind === 'river' && j.km < t.len - E); });
  // Don't go round in circles, unless that is the only way out.
  const fresh = near.filter((j) => !(TRACKS.get(j.o)!.kind === 'canal' && used.has(j.o)));
  const js = fresh.length || (t.sea && w.dir > 0) ? fresh : near;
  const km = js.reduce((m, j) => ((j.km - m) * w.dir < 0 ? j.km : m), endKm);
  const ways: Way[] = [];
  if (Math.abs(km - endKm) > E) ways.push({ track: t, km, dir: w.dir });
  for (const j of js.filter((x) => Math.abs(x.km - km) < E)) {
    const o = TRACKS.get(j.o)!;
    if (o.kind === 'river') { if (o.len - j.okm > E) ways.push({ track: o, km: j.okm, dir: 1 }); }
    else { if (o.len - j.okm > E) ways.push({ track: o, km: j.okm, dir: 1 }); if (j.okm > E) ways.push({ track: o, km: j.okm, dir: -1 }); }
  }
  if (ways.length) return { km, ways };
  if (t.sea && w.dir > 0) return { km, ways, end: { kind: 'sea', sea: t.sea } };
  return { km, ways, end: { kind: 'harbour', name: t.id === 'canal:dortmund-ems' ? B('多特蒙德的港口', 'Dortmunder Hafen') : nameAt(t, km) } };
}
/** The water nearest to a point. */
export function nearestWater(p: LonLat): { way: Way; d: number } {
  let best: { way: Way; d: number } | null = null;
  for (const t of TRACKS.values()) {
    const n = nearestKm(t, p);
    if (!best || n.d < best.d) best = { way: { track: t, km: Math.max(2, Math.min(n.km, t.len - 2)), dir: t.kind === 'canal' && Math.random() < 0.5 ? -1 : 1 }, d: n.d };
  }
  return best!;
}
