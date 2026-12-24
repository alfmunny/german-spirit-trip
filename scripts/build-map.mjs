// Builds src/data/map.json from Natural Earth GeoJSON.
// Raw files are downloaded into data/raw (git-ignored) on first run.
// Output keeps lon/lat (rounded + simplified); projection happens at runtime
// so GPS positions, routes and content can all use real coordinates.
import fs from 'node:fs';
import path from 'node:path';

const RAW = 'data/raw';
const OUT = 'src/data/map.json';
const BASE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/';
const FILES = [
  'ne_10m_admin_1_states_provinces',
  'ne_10m_admin_0_countries',
  'ne_10m_rivers_lake_centerlines',
  'ne_10m_rivers_europe',
  'ne_10m_lakes',
  'ne_10m_lakes_europe',
];
// Area we draw (lon/lat): Germany plus a margin of neighbours.
const BBOX = [3.0, 45.6, 18.0, 56.4];
const DE_BBOX = [5.5, 47.2, 15.2, 55.1];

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

// Douglas-Peucker in degrees (good enough at this scale).
function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let max = 0, idx = -1;
    const [ax, ay] = pts[a], [bx, by] = pts[b];
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1e-12;
    for (let i = a + 1; i < b; i++) {
      const [px, py] = pts[i];
      let t = ((px - ax) * dx + (py - ay) * dy) / len;
      t = Math.max(0, Math.min(1, t));
      const ex = ax + t * dx - px, ey = ay + t * dy - py;
      const d = ex * ex + ey * ey;
      if (d > max) { max = d; idx = i; }
    }
    if (max > tol * tol && idx > 0) { keep[idx] = 1; stack.push([a, idx], [idx, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
const r = (n) => Math.round(n * 1e4) / 1e4;
const roundRing = (ring) => ring.map(([x, y]) => [r(x), r(y)]);
const inBox = ([x, y], b) => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3];

function polys(geom) {
  if (!geom) return [];
  return geom.type === 'Polygon' ? [geom.coordinates] : geom.type === 'MultiPolygon' ? geom.coordinates : [];
}
function lines(geom) {
  if (!geom) return [];
  return geom.type === 'LineString' ? [geom.coordinates] : geom.type === 'MultiLineString' ? geom.coordinates : [];
}
function cleanPoly(rings, tol, minPts = 4) {
  return rings.map((ring) => roundRing(simplify(ring, tol))).filter((ring) => ring.length >= minPts);
}

// Rivers we want, keyed by the Natural Earth name. zh/de display names.
const RIVERS = {
  Rhein: { id: 'rhein', de: 'Rhein', zh: '莱茵河', alias: ['Rhine', 'Rhin', 'Nederrijn'] },
  Donau: { id: 'donau', de: 'Donau', zh: '多瑙河' },
  Elbe: { id: 'elbe', de: 'Elbe', zh: '易北河' },
  Weser: { id: 'weser', de: 'Weser', zh: '威悉河' },
  Main: { id: 'main', de: 'Main', zh: '美因河' },
  Mosel: { id: 'mosel', de: 'Mosel', zh: '摩泽尔河' },
  Ems: { id: 'ems', de: 'Ems', zh: '埃姆斯河' },
  Oder: { id: 'oder', de: 'Oder', zh: '奥得河' },
  Inn: { id: 'inn', de: 'Inn', zh: '因河' },
  Neckar: { id: 'neckar', de: 'Neckar', zh: '内卡河' },
  Ruhr: { id: 'ruhr', de: 'Ruhr', zh: '鲁尔河' },
  Saale: { id: 'saale', de: 'Saale', zh: '萨勒河' },
  Isar: { id: 'isar', de: 'Isar', zh: '伊萨尔河' },
  Fulda: { id: 'fulda', de: 'Fulda', zh: '富尔达河' },
  Aller: { id: 'aller', de: 'Aller', zh: '阿勒尔河' },
  Lippe: { id: 'lippe', de: 'Lippe', zh: '利珀河' },
  Spree: { id: 'spree', de: 'Spree', zh: '施普雷河' },
  Regnitz: { id: 'regnitz', de: 'Regnitz', zh: '雷格尼茨河' },
  Unstrut: { id: 'unstrut', de: 'Unstrut', zh: '温斯特鲁特河' },
  Sarre: { id: 'saar', de: 'Saar', zh: '萨尔河' },
  'Weisse Elster': { id: 'weisse-elster', de: 'Weiße Elster', zh: '白埃尔斯特河' },
};
const aliasMap = {};
for (const [k, v] of Object.entries(RIVERS)) { aliasMap[k] = v; for (const a of v.alias || []) aliasMap[a] = v; }

const STATE_IDS = {
  'DE-BW': 'bw', 'DE-BY': 'by', 'DE-BE': 'be', 'DE-BB': 'bb', 'DE-HB': 'hb', 'DE-HH': 'hh',
  'DE-HE': 'he', 'DE-MV': 'mv', 'DE-NI': 'ni', 'DE-NW': 'nw', 'DE-RP': 'rp', 'DE-SL': 'sl',
  'DE-SN': 'sn', 'DE-ST': 'st', 'DE-SH': 'sh', 'DE-TH': 'th',
};

const [adm1, adm0, rivA, rivB, lakA, lakB] = await Promise.all(FILES.map(load));

const states = [];
for (const f of adm1.features) {
  const p = f.properties;
  if (p.adm0_a3 !== 'DEU') continue;
  const id = STATE_IDS[p.iso_3166_2];
  const tol = id === 'hb' || id === 'hh' || id === 'be' ? 0.002 : 0.006;
  const ps = polys(f.geometry)
    .map((rings) => cleanPoly(rings, tol))
    .filter((rings) => rings.length && rings[0].length >= 4);
  // Drop tiny islands except for Bremen (Bremerhaven) to keep the file small.
  states.push({ id, iso: p.iso_3166_2, polygons: ps });
}

const countries = [];
for (const f of adm0.features) {
  const p = f.properties;
  if (p.ADM0_A3 === 'DEU') continue;
  const ps = polys(f.geometry)
    .filter((rings) => rings[0].some((c) => inBox(c, BBOX)))
    .map((rings) => cleanPoly(rings, 0.01))
    .filter((rings) => rings.length);
  if (ps.length) countries.push({ id: p.ADM0_A3.toLowerCase(), name: p.NAME_DE || p.NAME, zh: p.NAME_ZH, polygons: ps });
}
const germany = adm0.features.find((f) => f.properties.ADM0_A3 === 'DEU');
const germanyOutline = polys(germany.geometry).map((rings) => cleanPoly(rings, 0.006)).filter((r) => r.length);

const riversById = {};
for (const f of [...rivA.features, ...rivB.features]) {
  const meta = aliasMap[f.properties.name];
  if (!meta) continue;
  for (const l of lines(f.geometry)) {
    if (!l.some((c) => inBox(c, DE_BBOX))) continue;
    const s = roundRing(simplify(l, 0.004));
    if (s.length < 2) continue;
    (riversById[meta.id] ||= { id: meta.id, name: { zh: meta.zh, de: meta.de }, lines: [] }).lines.push(s);
  }
}

const lakes = [];
for (const f of [...lakA.features, ...lakB.features]) {
  for (const rings of polys(f.geometry)) {
    if (!rings[0].some((c) => inBox(c, DE_BBOX))) continue;
    const c = cleanPoly(rings, 0.004);
    if (c.length && c[0].length >= 5) lakes.push({ name: f.properties.name, polygons: [c] });
  }
}

const out = { bbox: BBOX, germany: germanyOutline, states, countries, rivers: Object.values(riversById), lakes };
fs.writeFileSync(OUT, JSON.stringify(out));
console.log('wrote', OUT, (fs.statSync(OUT).size / 1024).toFixed(0) + ' KB',
  'states', states.length, 'countries', countries.length, 'rivers', out.rivers.length, 'lakes', lakes.length);
