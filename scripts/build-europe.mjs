// Builds src/data/europe.json: the countries, rivers and lakes around Germany (layer 🌍 邻国).
//
// Natural Earth (public domain), 10m. Countries use its German view of borders (admin_0_countries_deu).
// All countries are simplified together, so neighbours share every border; the area around Germany keeps
// more detail. A river is a walk along Natural Earth's segments through a few way points, so each one is
// a single line from source to mouth (the leaf boat and the moving dots need that). Run: npm run map:europe
import fs from 'node:fs';
import path from 'node:path';
import { topology } from 'topojson-server';
import { presimplify, simplify } from 'topojson-simplify';
import { feature } from 'topojson-client';
import * as pc from 'polyclip-ts';

const RAW = 'data/raw';
const OUT = 'src/data/europe.json';
const BASE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/';
const VIEW = [-30, 22, 80, 76];              // what we draw at all
const NEAR = [2, 45, 19, 56];                // finer borders here
async function load(name) {
  const file = path.join(RAW, name + '.geojson');
  if (!fs.existsSync(file)) {
    fs.mkdirSync(RAW, { recursive: true });
    console.log('downloading', name);
    const res = await fetch(BASE + name + '.geojson');
    if (!res.ok) throw new Error(name + ': ' + res.status);
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}
const [adm0, rivA, rivB, lakA, lakB] = await Promise.all(['ne_10m_admin_0_countries_deu', 'ne_10m_rivers_lake_centerlines', 'ne_10m_rivers_europe', 'ne_10m_lakes', 'ne_10m_lakes_europe'].map(load));
const inBox = ([x, y], b) => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3];
const box = (ring) => ring.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [999, 999, -999, -999]);
const meets = (b) => b[0] < VIEW[2] && b[2] > VIEW[0] && b[1] < VIEW[3] && b[3] > VIEW[1];
const polysOf = (g) => (!g ? [] : g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
const linesOf = (g) => (!g?.coordinates?.length ? [] : g.type === 'LineString' ? [g.coordinates] : g.coordinates);
const area = (r) => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); return Math.abs(a / 2); };
const round = (p) => [Math.round(p[0] * 1e3) / 1e3, Math.round(p[1] * 1e3) / 1e3];
const flat = (l) => l.map(round).filter((p, i, a) => !i || p[0] !== a[i - 1][0] || p[1] !== a[i - 1][1]);

// ---------- countries ----------
const frame = [[[VIEW[0], VIEW[1]], [VIEW[2], VIEW[1]], [VIEW[2], VIEW[3]], [VIEW[0], VIEW[3]], [VIEW[0], VIEW[1]]]];
const features = [];
for (const f of adm0.features) {
  let polys = polysOf(f.geometry).filter((p) => meets(box(p[0])));
  if (!polys.length) continue;
  if (polys.some((p) => { const b = box(p[0]); return b[0] < VIEW[0] || b[2] > VIEW[2] || b[1] < VIEW[1] || b[3] > VIEW[3]; })) polys = pc.intersection(polys, frame);
  features.push({ type: 'Feature', id: f.properties.ADM0_A3.toLowerCase(), properties: {}, geometry: { type: 'MultiPolygon', coordinates: polys } });
}
let topo = presimplify(topology({ c: { type: 'FeatureCollection', features } }));
for (const arc of topo.arcs) for (const p of arc) if (p[2] !== Infinity && inBox(p, NEAR)) p[2] *= 9;
topo = simplify(topo, 0.0024);
const countries = {};
for (const f of feature(topo, topo.objects.c).features) {
  const polys = polysOf(f.geometry).map((p) => p.map(flat)
    .filter((r, i) => r.length >= 4 && (area(r) > (inBox(r[0], NEAR) ? 0.0008 : 0.006) || (!i && p.length === 1 && ['mlt', 'and', 'mco', 'smr', 'vat', 'lie'].includes(f.id)))));
  const keep = polys.filter((p) => p.length);
  if (keep.length) countries[f.id] = keep;
}

// ---------- rivers: shortest walk along all segments ----------
const V = [], G = [], cells = new Map();
const cell = (x, y) => Math.floor(x * 10) + ',' + Math.floor(y * 10);
const link = (a, b, k = 1) => { const d = Math.hypot((V[a][0] - V[b][0]) * 0.67, V[a][1] - V[b][1]) * k + 1e-9; G[a].push([b, d]); G[b].push([a, d]); };
const ends = [];
for (const f of [...rivA.features, ...rivB.features]) for (const l of linesOf(f.geometry)) {
  if (!l.some((p) => inBox(p, [-12, 34, 44, 64]))) continue;
  l.forEach((p, i) => {
    const n = V.push(p) - 1; G.push([]);
    const c = cell(...p); if (!cells.has(c)) cells.set(c, []); cells.get(c).push(n);
    if (i) link(n - 1, n);
    if (!i || i === l.length - 1) ends.push(n);
  });
}
const around = (p, r) => { const o = []; for (let x = -r; x <= r; x++) for (let y = -r; y <= r; y++) o.push(...(cells.get(cell(p[0] + x / 10, p[1] + y / 10)) ?? [])); return o; };
const dist = (a, b) => Math.hypot((a[0] - b[0]) * 0.67, a[1] - b[1]);
for (const e of ends) for (const n of around(V[e], 1)) if (n !== e && dist(V[n], V[e]) < 0.09) link(e, n, 6);   // small gaps cost more
function snap(p) { let b = -1, d = 9; for (const n of around(p, 4)) { const q = dist(V[n], p); if (q < d) { d = q; b = n; } } if (b < 0) throw new Error('nothing near ' + p); return b; }
function walk(a, b) {
  const D = new Map([[a, 0]]), from = new Map(), open = [[0, a]];
  while (open.length) {
    let m = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[m][0]) m = i;
    const [d, n] = open.splice(m, 1)[0];
    if (n === b) { const out = [b]; let c = b; while (c !== a) out.push(c = from.get(c)); return { path: out.reverse().map((i) => V[i]), cost: d }; }
    if (d > D.get(n)) continue;
    for (const [q, w] of G[n]) if (d + w < (D.get(q) ?? Infinity)) { D.set(q, d + w); from.set(q, n); open.push([d + w, q]); }
  }
  return null;
}
function thin(pts, tol) {
  const keep = new Set([0, pts.length - 1]), st = [[0, pts.length - 1]];
  while (st.length) {
    const [a, b] = st.pop(); let m = tol, k = -1;
    for (let i = a + 1; i < b; i++) {
      const [ax, ay] = pts[a], dx = pts[b][0] - ax, dy = pts[b][1] - ay, t = Math.max(0, Math.min(1, ((pts[i][0] - ax) * dx + (pts[i][1] - ay) * dy) / (dx * dx + dy * dy || 1)));
      const d = Math.hypot(ax + t * dx - pts[i][0], ay + t * dy - pts[i][1]); if (d > m) { m = d; k = i; }
    }
    if (k > 0) { keep.add(k); st.push([a, k], [k, b]); }
  }
  return pts.filter((_, i) => keep.has(i));
}
// Way points, source → mouth. Names and texts live in src/content/europe.ts.
const RIVERS = JSON.parse(fs.readFileSync('scripts/europe-rivers.json', 'utf8'));
const rivers = {};
for (const [id, way] of Object.entries(RIVERS)) {
  const s = way.map(snap), out = []; let ok = true, cost = 0;
  for (let i = 1; i < s.length; i++) {
    const w = walk(s[i - 1], s[i]);
    if (!w) { ok = false; console.warn('NO WAY', id, way[i - 1], way[i]); break; }
    out.push(...w.path); cost += w.cost;
  }
  if (!ok) continue;
  const direct = way.slice(1).reduce((d, p, i) => d + dist(p, way[i]), 0);
  const off = Math.max(...way.map((p, i) => dist(p, V[s[i]])));
  console.log(id.padEnd(12), 'winding', (cost / direct).toFixed(2), 'off', off.toFixed(2), 'end', round(out.at(-1)).join());
  if (id === 'elbe') out.push([9.4, 53.72], [9.15, 53.88], [8.7, 53.9]);   // the wide mouth is sea in Natural Earth
  rivers[id] = flat(thin(out, 0.012));
}

// ---------- lakes the German map does not have ----------
const have = JSON.parse(fs.readFileSync('src/data/map.json', 'utf8')).lakes.map((l) => box(l.polygons[0][0]));
const same = (b) => have.some((h) => Math.abs(h[0] - b[0]) < 0.05 && Math.abs(h[1] - b[1]) < 0.05);
const lakes = [];
for (const f of [...lakA.features, ...lakB.features]) for (const p of polysOf(f.geometry)) {
  const b = box(p[0]);
  if (!meets(b) || same(b) || area(p[0]) < (inBox(p[0][0], NEAR) ? 0.004 : 0.03)) continue;
  have.push(b);
  lakes.push(flat(thin(p[0].slice(0, -1), 0.012)));
}
fs.writeFileSync(OUT, JSON.stringify({ countries, rivers, lakes }));
console.log('wrote', OUT, (fs.statSync(OUT).size / 1024).toFixed(0) + ' KB', Object.keys(countries).length, 'countries', Object.keys(rivers).length, 'rivers', lakes.length, 'lakes');
