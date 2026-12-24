// Builds src/data/roads.json: real curves for the motorways in src/content/roads.ts.
// Natural Earth knows the road shapes but only E numbers, so we give towns along each
// Autobahn and look for the way between them on the Natural Earth road network.
// Where the network has a gap, the piece is a straight line.   Run: npx tsx scripts/build-roads.mjs
import fs from 'node:fs';
import path from 'node:path';
import { ROADS } from '../src/content/roads.ts';

const NAME = 'ne_10m_roads.geojson';
const file = path.join('data/raw', NAME);
if (!fs.existsSync(file)) {
  fs.mkdirSync('data/raw', { recursive: true });
  const res = await fetch('https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/' + NAME);
  if (!res.ok) throw new Error(String(res.status));
  fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
}
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const km = (a, b) => Math.hypot((a[0] - b[0]) * 111.3 * Math.cos(((a[1] + b[1]) / 2) * Math.PI / 180), (a[1] - b[1]) * 111.2);
const nodes = new Map();   // key → { p, out: [[key, cost]] }
const key = (p) => `${p[0].toFixed(3)},${p[1].toFixed(3)}`;
const node = (p) => { const k = key(p); if (!nodes.has(k)) nodes.set(k, { p, out: [] }); return k; };
for (const f of data.features) {
  const g = f.geometry; if (!g || f.properties.type === 'Ferry Route') continue;
  const major = f.properties.type === 'Major Highway';
  for (const l of g.type === 'LineString' ? [g.coordinates] : g.coordinates) {
    if (!l.some(([x, y]) => x > 5 && x < 16 && y > 47 && y < 55.5)) continue;
    let last = node(l[0]);
    for (let i = 1; i < l.length; i++) {
      const [p, q] = [l[i - 1], l[i]], n = Math.max(1, Math.ceil(km(p, q) / 1.5));   // ≤ 1.5 km steps, so crossings meet
      for (let j = 1; j <= n; j++) {
        const pt = [p[0] + (q[0] - p[0]) * j / n, p[1] + (q[1] - p[1]) * j / n];
        const b = node(pt), c = km(nodes.get(last).p, pt) * (major ? 1 : 1.7);
        if (last !== b) { nodes.get(last).out.push([b, c]); nodes.get(b).out.push([last, c]); }
        last = b;
      }
    }
  }
}
// Lines in this data cross without sharing a point: join points that lie close together.
const cell = (p) => `${Math.floor(p[0] / 0.03)},${Math.floor(p[1] / 0.02)}`;
const grid = new Map();
for (const [k, n] of nodes) { const c = cell(n.p); grid.has(c) ? grid.get(c).push(k) : grid.set(c, [k]); }
for (const [k, n] of nodes) {
  const cx = Math.floor(n.p[0] / 0.03), cy = Math.floor(n.p[1] / 0.02);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const o of grid.get(`${cx + i},${cy + j}`) ?? []) {
    if (o === k) continue;
    const d = km(n.p, nodes.get(o).p);
    if (d < 2) n.out.push([o, d + 1.2]);
  }
}
const all = [...nodes.entries()];
const nearest = (p) => { let best = null, bd = 1e9; for (const [k, n] of all) { if (Math.abs(n.p[1] - p[1]) > 0.3) continue; const d = km(n.p, p); if (d < bd) { bd = d; best = k; } } return [best, bd]; };
function route(a, b) {
  const dist = new Map([[a, 0]]), prev = new Map(), open = new Set([a]), goal = nodes.get(b).p;
  const done = new Set();
  while (open.size) {
    let cur = null, best = Infinity;
    for (const k of open) { const v = dist.get(k) + km(nodes.get(k).p, goal); if (v < best) { best = v; cur = k; } }
    if (cur === b) { const out = [b]; let c = b; while (prev.has(c)) { c = prev.get(c); out.push(c); } return { pts: out.reverse().map((k) => nodes.get(k).p), cost: dist.get(b) }; }
    open.delete(cur); done.add(cur);
    for (const [n, c] of nodes.get(cur).out) {
      if (done.has(n)) continue;
      const d = dist.get(cur) + c;
      if (d < (dist.get(n) ?? Infinity)) { dist.set(n, d); prev.set(n, cur); open.add(n); }
    }
  }
  return null;
}
function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts[pts.length - 1]], dx = b[0] - a[0], dy = b[1] - a[1], len = dx * dx + dy * dy || 1e-12;
  let max = 0, idx = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const t = Math.max(0, Math.min(1, ((pts[i][0] - a[0]) * dx + (pts[i][1] - a[1]) * dy) / len));
    const d = Math.hypot(a[0] + t * dx - pts[i][0], a[1] + t * dy - pts[i][1]);
    if (d > max) { max = d; idx = i; }
  }
  return max <= tol ? [a, b] : [...simplify(pts.slice(0, idx + 1), tol).slice(0, -1), ...simplify(pts.slice(idx), tol)];
}
const out = {};
for (const r of ROADS) {
  let pts = [];
  for (let i = 1; i < r.via.length; i++) {
    const [a, da] = nearest(r.via[i - 1]), [b, db] = nearest(r.via[i]);
    const straight = km(r.via[i - 1], r.via[i]);
    const w = da < 15 && db < 15 && a !== b ? route(a, b) : null;
    const seg = w && w.cost < straight * 1.7 + 8 ? w.pts : [r.via[i - 1], r.via[i]];
    if (seg.length === 2) console.log(r.no, 'straight piece', r.via[i - 1], '→', r.via[i], da.toFixed(0), db.toFixed(0), w ? (w.cost / straight).toFixed(2) : 'no way');
    pts = pts.concat(pts.length && key(pts[pts.length - 1]) === key(seg[0]) ? seg.slice(1) : seg);
  }
  // no there-and-back spikes at a via point that lies beside the road
  for (let i = 1; i < pts.length - 1;) { if (key(pts[i - 1]) === key(pts[i + 1])) { pts.splice(i, 2); i = Math.max(1, i - 1); } else i++; }
  // … and no short stubs into a town: a sharp turn back within 8 km is cut off
  pts = simplify(pts, 0.004);
  for (let i = 1; i < pts.length - 1;) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]], u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]];
    const cos = (u[0] * v[0] * 0.4 + u[1] * v[1]) / (Math.hypot(u[0] * 0.63, u[1]) * Math.hypot(v[0] * 0.63, v[1]) || 1);
    if (cos < -0.15 && Math.min(km(a, b), km(b, c)) < 8) { pts.splice(i, 1); i = Math.max(1, i - 1); } else i++;
  }
  out[r.id] = simplify(pts, 0.004).map(([x, y]) => [Math.round(x * 1e4) / 1e4, Math.round(y * 1e4) / 1e4]);
  let L = 0; for (let i = 1; i < out[r.id].length; i++) L += km(out[r.id][i - 1], out[r.id][i]);
  console.log(r.no, out[r.id].length, 'points', Math.round(L), 'km');
}
fs.writeFileSync('src/data/roads.json', JSON.stringify(out));
