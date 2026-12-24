// Builds src/data/history.json: the map pieces for the "five minutes of German history" film.
//
// There is no free, public-domain set of historical borders, so we make our own: modern
// provinces from Natural Earth (public domain) are merged into old countries, and cut along
// rivers or short hand-drawn lines where the old border ran elsewhere. Good enough to colour
// in for children, NOT for research: every border is simplified by several kilometres.
//
// Output coordinates are already projected (same projection as src/map/projection.ts), so the
// film needs no projection work at run time. Run: node scripts/build-history.mjs
import fs from 'node:fs';
import path from 'node:path';
import { geoConicConformal } from 'd3-geo';
import { Delaunay } from 'd3-delaunay';
import { topology } from 'topojson-server';
import { presimplify, simplify, filter, filterWeight } from 'topojson-simplify';
import { merge } from 'topojson-client';
import * as pc from 'polyclip-ts';

const RAW = 'data/raw';
const OUT = 'src/data/history.json';
const BASE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/';
const VIEW = [-11, 37.5, 40, 62.5];

async function load(name) {
  const file = path.join(RAW, name + '.geojson');
  if (!fs.existsSync(file)) {
    fs.mkdirSync(RAW, { recursive: true });
    const res = await fetch(BASE + name + '.geojson');
    if (!res.ok) throw new Error(name + ': ' + res.status);
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

// Keep in step with src/map/projection.ts.
const proj = geoConicConformal().parallels([48.67, 53.67]).rotate([-10.45, 0]).center([0, 51.15]).scale(15500).translate([1200, 1500]);

const [adm1, rivA, rivB] = await Promise.all(['ne_10m_admin_1_states_provinces', 'ne_10m_rivers_lake_centerlines', 'ne_10m_rivers_europe'].map(load));

// ---------- 1. modern provinces, simplified together so neighbours still share every border ----------
const ringBox = (r) => r.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [999, 999, -999, -999]);
const hits = (b) => b[0] < VIEW[2] && b[2] > VIEW[0] && b[1] < VIEW[3] && b[3] > VIEW[1];
const COUNTRIES = 'DEU FRA BEL NLD LUX CHE LIE AUT CZE POL DNK ITA SVN HRV BIH HUN SVK SRB MNE KOS ALB MKD ROU BGR GBR IRL SWE NOR LTU LVA EST BLR UKR RUS MDA ESP AND GRC TUR FIN SMR MCO VAT'.split(' ');
const feats = [];
adm1.features.forEach((f, i) => {
  const p = f.properties;
  if (!f.geometry || !COUNTRIES.includes(p.adm0_a3)) return;
  const polys = (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).filter((q) => hits(ringBox(q[0])));
  if (polys.length) feats.push({ type: 'Feature', id: `${p.adm0_a3}#${p.iso_3166_2}#${i}`, properties: {}, geometry: { type: 'MultiPolygon', coordinates: polys } });
});
let topo = topology({ a: { type: 'FeatureCollection', features: feats } }, 2e5);
topo = presimplify(topo);
topo = simplify(topo, 0.0009);
topo = filter(topo, filterWeight(topo, 0.0025));
const geoms = topo.objects.a.geometries;
const pick = (test) => merge(topo, geoms.filter((g) => { const [c, iso] = g.id.split('#'); return test(c, iso); })).coordinates;
const country = (...cs) => pick((c) => cs.includes(c));
const iso = (...codes) => pick((_, i) => codes.includes(i));
const U = (...m) => { const l = m.filter((x) => x.length); return l.length ? pc.union(...l) : []; };
const I = (a, b) => pc.intersection(a, b);
const D = (a, ...b) => pc.difference(a, ...b);
// Hand-drawn cutting lines get a natural wobble (the same line always wobbles the same way,
// so two pieces cut by it still fit together). River points are close together and stay as they are.
const hash = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v) - 0.5; };
function wavy(a, b, depth = 0) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (len < 0.16 || depth > 5) return [a];
  const fwd = a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]), [p, q] = fwd ? [a, b] : [b, a];
  const k = hash(p[0] * 3.7 + p[1] * 9.1 + q[0] * 5.3 + q[1] * 2.9) * Math.min(0.42, 0.45 / len);
  const m = [(p[0] + q[0]) / 2 - (q[1] - p[1]) * k, (p[1] + q[1]) / 2 + (q[0] - p[0]) * k];
  return [...wavy(a, m, depth + 1), ...wavy(m, b, depth + 1)];
}
const P = (...pts) => [[[...pts.flatMap((p, i) => wavy(p, pts[(i + 1) % pts.length])), pts[0]]]];
const BOX = (w, s, e, n) => [[[[w, s], [e, s], [e, n], [w, n], [w, s]]]];

// ---------- 2. rivers (drawn, and used as borders) ----------
const chains = (names) => {
  const out = [];
  for (const f of [...rivA.features, ...rivB.features]) {
    if (!f.geometry || !names.includes(f.properties.name)) continue;
    for (const l of f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates) {
      if (l.length > 1 && hits(ringBox(l))) out.push(l.map(([x, y]) => [x, y]));
    }
  }
  return out;
};
/** Joins river pieces into one line from source to mouth, always taking the nearest next piece. */
function join(names, start, maxGap = 0.4) {
  const left = chains(names);
  const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  let cur = start;
  const line = [];
  while (left.length) {
    let best = null;
    left.forEach((l, i) => { for (const rev of [false, true]) { const p = rev ? l[l.length - 1] : l[0]; const q = d(p, cur); if (!best || q < best.q) best = { q, i, rev }; } });
    if (best.q > maxGap && line.length) break;
    const l = left.splice(best.i, 1)[0];
    if (best.rev) l.reverse();
    if (line.length && l.length < 8 && d(l[0], l[l.length - 1]) < 0.02) continue;
    line.push(...l); cur = l[l.length - 1];
  }
  return line;
}
const thin = (line, tol) => line.filter((p, i) => i === 0 || i === line.length - 1 || i % tol === 0);
const NL_W = [[4.4, 52.17], [3.0, 52.4]];
const rheinFull = join(['Rhein', 'Rhine', 'Rhin'], [9.4087, 46.8346]);
const iBasel = rheinFull.findIndex(([x, y]) => x < 7.7 && y > 47.5);
const iNL = rheinFull.findIndex(([x, y]) => x < 6.03 && y > 51.7);
const rhein = rheinFull.slice(iBasel, iNL > 0 ? iNL : undefined);          // Basel → Dutch border
const donau = [...join(['Donau'], [8.18, 48.09]), ...join(['Danube'], [17.2, 48.06])].filter(([x], i, a) => i === 0 || x !== a[i - 1][0]);
const saale = join(['Saale'], [11.8, 50.15]);
const near = (line, p) => line.reduce((b, q, i) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return d < b[0] ? [d, i] : b; }, [9e9, 0])[1];
const elbeRaw = join(['Elbe', 'Labe'], [15.58, 50.69]);
const elbeAll = elbeRaw.slice(0, near(elbeRaw, [9.82, 53.54]) + 1);
const elbeLow = elbeAll.slice(near(elbeAll, saale[saale.length - 1]), near(elbeAll, [10.55, 53.37]));
console.log('rhein', rhein[0], rhein[rhein.length - 1], 'donau', donau[0], donau[donau.length - 1], 'elbe', elbeAll[0], elbeAll[elbeAll.length - 1], 'saale', saale[saale.length - 1]);

// ---------- 3. today's countries and German states ----------
const S = {};
const SID = { 'DE-BW': 'bw', 'DE-BY': 'by', 'DE-BE': 'be', 'DE-BB': 'bb', 'DE-HB': 'hb', 'DE-HH': 'hh', 'DE-HE': 'he', 'DE-MV': 'mv', 'DE-NI': 'ni', 'DE-NW': 'nw', 'DE-RP': 'rp', 'DE-SL': 'sl', 'DE-SN': 'sn', 'DE-ST': 'st', 'DE-SH': 'sh', 'DE-TH': 'th' };
for (const [i, id] of Object.entries(SID)) S[id] = iso(i);
const DE = country('DEU'), NL = country('NLD'), BE = country('BEL'), LU = country('LUX'), CH = country('CHE', 'LIE'), AT = country('AUT'), CZ = country('CZE'), SI = country('SVN');
const land = pick((c) => c !== 'TUR');
const alsace = iso('FR-67', 'FR-68'), moselle = iso('FR-57');
const lorraine = iso('FR-57', 'FR-54', 'FR-55', 'FR-88');
const comte = iso('FR-25', 'FR-39', 'FR-70', 'FR-90');
const FR = pick((c, i) => c === 'FRA' && !['FR-2A', 'FR-2B'].includes(i));
const R = {};   // the result: region id → multipolygon in lon/lat

// ---------- 4. Romans, tribes ----------
const west = P(...thin(rhein, 2).reverse().reverse(), ...NL_W, [-3, 51.2], [-12, 48.5], [-12, 38], [34, 38], [34, 45.2], ...thin(donau, 2).reverse());
R.roman = I(D(land, country('GBR', 'IRL')), west);
const limes = P([7.3, 50.5], [7.75, 50.3], [8.3, 50.28], [8.75, 50.48], [8.98, 50.3], [9.0, 50.0], [9.25, 49.7], [9.5, 49.2], [9.7, 48.8], [10.4, 49.02], [10.8, 49.1], [11.77, 48.85], [11.5, 48.3], [8.0, 47.3], [7.3, 47.4], [7.3, 49]);
R.limes = D(I(DE, limes), R.roman);
R.germania = D(U(DE, NL, CZ), R.roman);
const east = P([10.05, 55.2], [10.2, 54.4], [10.1, 53.9], ...thin(elbeLow, 3).reverse(), ...thin(saale, 3).reverse(), [12.3, 50.0], [13.5, 48.9], [16, 50], [16, 55.5]);
const danubeSouthBY = P(...thin(donau.filter(([x]) => x < 14), 2), [14.0, 46], [10.3, 46.5], [10.1, 47.6], [10.1, 48.4], [8.3, 48.3]);
const lech = P([10.1, 47.2], [10.9, 47.5], [10.9, 48.8], [14, 49.6], [14.2, 47], [10.2, 46]);
R.t_bajuwaren = U(I(S.by, lech), I(AT, P([10.9, 46], [14.8, 46], [14.8, 49], [10.9, 49])));
const swabia = I(S.by, P([9.4, 47], [10.9, 47], [10.9, 48.85], [9.4, 49]));
R.t_alemannen = U(D(S.bw, P([8, 49.15], [10.2, 49.15], [10.2, 50], [8, 50])), alsace, swabia, iso('CH-ZH', 'CH-AG', 'CH-TG', 'CH-SG', 'CH-SH', 'CH-BS', 'CH-BL', 'CH-SO', 'CH-LU', 'CH-ZG', 'CH-SZ', 'CH-AR', 'CH-AI', 'CH-GL', 'CH-NW', 'CH-OW', 'CH-UR'));
R.t_sachsen = D(U(iso('NL-OV'), S.ni, S.hb, S.hh, D(S.sh, P([8, 54.3], [10.4, 54.4], [10.4, 55.2], [8, 55.2])), I(S.nw, P([7.2, 51.35], [9.6, 51.35], [9.6, 52.6], [7.2, 52.6]))), P([6.5, 53.25], [7.9, 53.35], [7.9, 53.9], [6.5, 53.9]));
R.t_friesen = U(iso('NL-GR', 'NL-FR', 'NL-NH', 'NL-DR', 'NL-FL'), I(S.ni, P([6.5, 53.25], [7.9, 53.35], [7.9, 53.9], [6.5, 53.9])));
R.t_thueringer = U(S.th, D(S.st, P([12.2, 51], [13.5, 51], [13.5, 53.2], [12.2, 53.2])));
R.t_franken = D(U(S.rp, S.sl, S.he, S.nw, LU, BE, iso('NL-LI', 'NL-NB', 'NL-GE', 'NL-UT', 'NL-ZH', 'NL-ZE'), D(S.bw, R.t_alemannen), D(I(S.by, P([8.9, 49.1], [11.6, 49.1], [11.8, 50.6], [8.9, 50.6])), R.t_bajuwaren, swabia), lorraine, iso('FR-59', 'FR-62', 'FR-80', 'FR-02', 'FR-08', 'FR-60', 'FR-76', 'FR-51', 'FR-75', 'FR-77', 'FR-78', 'FR-91', 'FR-92', 'FR-93', 'FR-94', 'FR-95', 'FR-27', 'FR-28', 'FR-45', 'FR-10', 'FR-52')), R.t_sachsen);

// ---------- 5. Charlemagne and Verdun 843 ----------
const itSouth = 'CB FG BT BA BR LE TA MT CS KR CZ RC VV PZ SA NA CE TP ME PA AG CL RG SR CT EN CI SS NU OT OR VS CA OG BN AV IS VE'.split(' ').map((x) => 'IT-' + x);
const itNorth = pick((c, i) => c === 'ITA' && !itSouth.includes(i));
R.karl = U(pick((c, i) => c === 'FRA' && !['FR-22', 'FR-29', 'FR-56', 'FR-2A', 'FR-2B'].includes(i)), BE, NL, LU, CH, itNorth, D(DE, east, P([8, 54.32], [10.6, 54.45], [10.6, 55.3], [8, 55.3])), AT, SI);
const rheinUp = rhein.slice(0, near(rhein, [8.2, 48.97]));                 // Basel → Lauterbourg
const rheinDown = rhein.slice(near(rhein, [7.9, 49.97]));                  // Bingen → the Netherlands
const midPoly = P([3.0, 51.6], [3.7, 51.05], [3.3, 50.2], [4.7, 49.8], [5.0, 49.0], [5.4, 48.3], [5.4, 47.4], [4.85, 46.3], [4.6, 45.5], [4.5, 44.2], [4.2, 43.0],
  [8, 40], [19, 40], [14.2, 44.5], [13.9, 45.6], [13.7, 46.5], [12.4, 46.75], [10.4, 46.9], [8.6, 46.5], [8.3, 46.9], [7.9, 47.45],
  ...thin(rheinUp, 2), [8.0, 49.1], [7.9, 49.6], ...thin(rheinDown, 2), [6.9, 52.3], [7.2, 53.0], [8.5, 53.4], [8.5, 54.2], [3, 54.2]);
R.lothar = I(R.karl, midPoly);
const notMid = D(R.karl, R.lothar);
R.westfranken = I(notMid, P([-6, 40], [4.6, 40], [4.6, 44.5], [5.7, 46.5], [5.7, 48.5], [5.3, 50], [4.2, 51.5], [2, 52.5], [-6, 52]));
R.ostfranken = D(notMid, R.westfranken);

// ---------- 6. the Holy Roman Empire ----------
const beEast = D(BE, P([2, 50.4], [3.6, 50.7], [3.75, 51.1], [3.6, 51.6], [2, 51.6]));
const shSouth = D(S.sh, P([8, 54.32], [10.6, 54.45], [10.6, 55.3], [8, 55.3]));
const DEhre = U(D(DE, S.sh), shSouth);
R.otto = U(DEhre, NL, beEast, LU, lorraine, alsace, CZ, AT, SI, itNorth, D(CH, iso('CH-GE', 'CH-VD', 'CH-VS', 'CH-NE', 'CH-FR', 'CH-JU')));
R.barbarossa = U(R.otto, CH, comte, iso('PL-ZP', 'FR-73', 'FR-74', 'FR-38', 'FR-05', 'FR-04', 'FR-06', 'FR-26', 'FR-84', 'FR-13', 'FR-83', 'FR-01'));
const pruEast = P([14, 49], [18.35, 49.9], [18.9, 49.93], [19.15, 50.2], [18.95, 50.5], [18.9, 50.8], [18.4, 51.0], [18.15, 51.4], [18.02, 51.7], [17.75, 52.0], [17.75, 52.3], [18.0, 52.45], [18.5, 52.65], [18.75, 52.93], [19.1, 53.0], [19.5, 53.15], [19.8, 53.1], [20.5, 53.0], [21.6, 53.3], [22.8, 53.7], [23.2, 54.5], [23.2, 56], [14, 56]);
const silesia = I(iso('PL-DS', 'PL-OP', 'PL-SL'), pruEast);
R.schlesien = silesia;
R.hre = U(DEhre, NL, beEast, LU, lorraine, alsace, comte, CZ, AT, SI, CH, silesia, iso('PL-ZP', 'PL-LB', 'IT-BZ', 'IT-TN', 'IT-TS'));
R.hre1648 = D(R.hre, CH, NL, alsace);

// The patchwork: decorative pieces (Voronoi cells with wobbly edges), clipped to the empire when drawn.
let seed = 1517;
const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const [x0, y0] = proj([2.5, 55]), [x1, y1] = proj([19.5, 45.3]);
const box = [Math.min(x0, proj([2.5, 45.3])[0]), y0 - 60, Math.max(x1, proj([19.5, 55])[0]), y1 + 60];
let sites = [];
while (sites.length < 330) {
  const p = [box[0] + rnd() * (box[2] - box[0]), box[1] + rnd() * (box[3] - box[1])];
  const [lon, lat] = proj.invert(p);
  // Small pieces in the south-west, bigger ones in the north and east, as it really was.
  const min = 44 + Math.max(0, lon - 10) * 13 + Math.max(0, lat - 50.5) * 14;
  if (sites.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > min * (0.8 + rnd() * 0.5)) || rnd() < 0.0004) sites.push(p);
  if ((seed & 0x3fff) === 7) break;
}
const vor = Delaunay.from(sites).voronoi(box);
const edgeCache = new Map();
function wobble(a, b) {
  const ka = a.map((n) => n.toFixed(1)).join(), kb = b.map((n) => n.toFixed(1)).join();
  const key = ka < kb ? ka + '|' + kb : kb + '|' + ka;
  if (!edgeCache.has(key)) {
    const [s, e] = ka < kb ? [a, b] : [b, a];
    let pts = [s, e];
    for (let r = 0; r < 3; r++) {
      const n = [pts[0]];
      for (let i = 1; i < pts.length; i++) {
        const [p, q] = [pts[i - 1], pts[i]], len = Math.hypot(q[0] - p[0], q[1] - p[1]), k = (rnd() - 0.5) * 0.36;
        if (len > 9) n.push([(p[0] + q[0]) / 2 - (q[1] - p[1]) * k, (p[1] + q[1]) / 2 + (q[0] - p[0]) * k]);
        n.push(q);
      }
      pts = n;
    }
    edgeCache.set(key, pts);
  }
  const pts = edgeCache.get(key);
  return ka < kb ? pts : [...pts].reverse();
}
const patches = sites.map((_, i) => {
  const c = vor.cellPolygon(i); if (!c) return null;
  const out = [];
  for (let k = 1; k < c.length; k++) out.push(...wobble(c[k - 1], c[k]).slice(0, -1).map((n) => n.map(Math.round)).flat());
  return out;
}).filter(Boolean);

// ---------- 7. two faiths around 1618 (very rough on purpose) ----------
const rheinhessen = I(S.rp, P([7.85, 50.0], [8.5, 50.05], [8.5, 49.6], [8.0, 49.6], [7.9, 49.8]));
const pfalz = I(S.rp, P([7.2, 49.0], [8.6, 48.9], [8.6, 49.6], [8.0, 49.6], [7.8, 49.75], [7.3, 49.5], [7.2, 49.3]));
const badenPoly = P([7.4, 47.4], [9.6, 47.5], [9.6, 47.72], [9.3, 47.85], [8.95, 47.95], [8.6, 48.08], [8.3, 48.35], [8.25, 48.65], [8.45, 48.75], [8.8, 48.83], [8.75, 49.02], [8.95, 49.15], [9.05, 49.25], [9.3, 49.35], [9.5, 49.45], [9.75, 49.5], [9.85, 49.65], [9.85, 49.9], [8.2, 49.9], [7.4, 48.6]);
R.baden = I(S.bw, badenPoly);
R.wuerttemberg = D(S.bw, badenPoly);
R.katholisch = U(S.by, R.baden, D(S.rp, pfalz), I(S.nw, P([5.8, 50.3], [7.3, 50.3], [8.9, 51.3], [8.9, 52.0], [7, 52.5], [5.8, 52])), AT, SI, lorraine, alsace, comte, beEast, LU, iso('IT-BZ', 'IT-TN'));
R.protestantisch = D(U(DEhre, CZ, silesia, iso('PL-ZP', 'PL-LB')), R.katholisch);

// ---------- 8. Prussia and Austria in the 18th century ----------
const anhalt = I(S.st, P([11.5, 51.7], [12.3, 51.65], [12.75, 51.85], [12.4, 52.08], [11.8, 51.98]));
const memel = I(country('LTU'), P([20.8, 55.15], [20.9, 55.95], [21.35, 55.9], [21.7, 55.5], [22.6, 55.25], [22.7, 55.05], [21.5, 55.0]));
const ermland = I(iso('PL-WN'), P([19.6, 54.5], [20.9, 54.25], [21.1, 53.85], [20.3, 53.6], [20.2, 54.0], [19.6, 54.3]));
const kgd = pick((c, i) => c === 'RUS' && i === 'RU-KGD');
R.ostpreussen = D(U(kgd, memel, iso('PL-WN')), ermland);
const pomEast = I(iso('PL-PM'), P([16, 53.3], [17.4, 53.3], [17.9, 54.3], [18.0, 55], [16, 55]));
const vorpommern = I(S.mv, P([12.45, 54.1], [12.4, 54.6], [13, 54.8], [14.6, 54.8], [14.6, 53.2], [14.0, 53.45], [13.6, 53.72], [13.1, 53.85], [12.8, 54.0]));
const westBits = U(I(S.nw, P([5.9, 51.4], [6.75, 51.4], [6.75, 51.95], [5.9, 51.95])), I(S.nw, P([7.2, 51.1], [8.0, 51.1], [8.05, 51.7], [7.2, 51.65])), I(U(S.nw, S.ni), P([8.25, 51.95], [9.05, 52.0], [9.0, 52.5], [8.25, 52.4])));
R.preussen1740 = U(S.bb, S.be, D(S.st, anhalt), iso('PL-ZP', 'PL-LB'), pomEast, R.ostpreussen, westBits);
R.westpreussen = D(U(D(iso('PL-PM'), pomEast), ermland, I(iso('PL-KP'), P([16.5, 53.05], [18.6, 53.1], [19.8, 53.15], [19.8, 54], [16.5, 54]))), R.ostpreussen);
R.habsburg = U(D(AT, iso('AT-5')), CZ, SI, BE, country('HUN', 'SVK', 'HRV'), iso('IT-BZ', 'IT-TS', 'IT-MI', 'IT-LO', 'IT-CR', 'IT-MN'));

// ---------- 9. Napoleon ----------
const leftBank = P(...thin(rhein, 2), [5, 52.2], [2, 52.2], [2, 47.5]);
R.frankreich1806 = U(FR, BE, LU, I(DE, leftBank), iso('NL-LI'));
const sorbia = I(S.sn, P([13.9, 51.33], [14.6, 51.13], [14.75, 51.08], [15.3, 51.0], [15.3, 51.8], [13.9, 51.8]));
const torgau = I(S.sn, P([12.1, 51.5], [12.5, 51.42], [13.1, 51.4], [13.3, 51.4], [13.3, 51.85], [12.1, 51.85]));
const stEast = I(S.st, P(...thin(elbeAll.slice(near(elbeAll, [12.6, 51.87]), near(elbeAll, [11.8, 53.0])), 2), [13.6, 53.2], [13.6, 51.8]));
R.preussen1807 = U(S.bb, S.be, stEast, iso('PL-ZP', 'PL-LB', 'PL-PM'), silesia, iso('PL-WN'), kgd, memel);
R.rheinbund = D(DE, R.frankreich1806, R.preussen1807, S.sh, vorpommern);
R.oesterreich = U(AT, CZ, country('HUN', 'SVK', 'SVN', 'HRV'), iso('PL-MA', 'PL-PK'));

// ---------- 10. the 19th century pieces, from about forty states to one ----------
const nassau = U(I(S.he, P([7.4, 49.85], [8.2, 49.85], [8.35, 50.02], [8.55, 50.05], [8.78, 50.08], [8.68, 50.2], [8.5, 50.4], [8.4, 50.65], [8.5, 50.9], [8.3, 51.15], [7.4, 51.15])), I(S.rp, P([7.65, 50.25], [7.6, 50.5], [8.0, 50.75], [8.3, 50.4], [8.1, 50.0], [7.8, 50.05])));
R.nassau = nassau;
R.kurhessen = D(I(S.he, P([8.3, 51.7], [10.4, 51.75], [10.4, 50.3], [9.3, 50.15], [8.95, 49.98], [8.8, 50.12], [9.0, 50.3], [9.45, 50.5], [9.5, 50.75], [9.2, 50.88], [8.95, 50.72], [8.65, 50.72], [8.6, 51.0], [8.3, 51.2])), nassau);
R.hessen = U(D(S.he, nassau, R.kurhessen), rheinhessen);
R.oldenburg = I(S.ni, P([7.6, 52.5], [8.35, 52.45], [8.45, 52.8], [8.75, 53.1], [8.5, 53.25], [8.5, 53.75], [7.85, 53.8], [7.85, 53.4], [7.7, 53.05], [7.6, 52.7]));
R.braunschweig = I(S.ni, P([10.2, 52.08], [10.3, 52.4], [10.7, 52.35], [11.2, 52.25], [11.2, 51.95], [10.6, 51.98]));
R.hannover = D(S.ni, R.oldenburg, R.braunschweig);
R.holstein = shSouth;
R.schleswig = U(D(S.sh, shSouth), I(iso('DK-83'), P([8.3, 54.7], [8.3, 55.3], [8.9, 55.42], [9.55, 55.48], [9.75, 55.2], [10.1, 55.1], [10.1, 54.75])));
R.hansestaedte = U(S.hh, S.hb);
R.mecklenburg = D(S.mv, vorpommern);
R.sachsen = D(S.sn, sorbia, torgau);
R.thueringen = S.th;
R.anhalt = anhalt;
R.bayern = U(S.by, pfalz);
R.lippe = I(S.nw, P([8.65, 51.85], [9.25, 51.83], [9.25, 52.15], [8.65, 52.1]));
R.elsasslothringen = U(alsace, moselle);
R.preussen1815 = U(S.bb, S.be, D(S.st, anhalt), D(S.nw, R.lippe), D(S.rp, pfalz, rheinhessen, nassau), S.sl, vorpommern, sorbia, torgau, I(country('POL'), pruEast), kgd, memel);
R.bund = U(DEhre, AT, CZ, SI, LU, silesia, iso('PL-ZP', 'PL-LB', 'IT-BZ', 'IT-TN', 'IT-TS'));
R.reich1871 = U(DE, R.schleswig, R.elsasslothringen, R.preussen1815);
// 1920: what was given away after the war.
const corridor = I(iso('PL-PM', 'PL-KP', 'PL-WP'), P([16.0, 52.5], [15.9, 51.4], [19, 51.0], [20, 53.1], [19.25, 53.55], [19.0, 54.0], [19.3, 54.5], [18.4, 55.1], [17.7, 54.9], [17.75, 54.4], [17.2, 53.9], [17.0, 53.4], [16.6, 53.1]));
const schleswigDK = I(R.schleswig, country('DNK'));
R.deutschland1920 = D(R.reich1871, R.elsasslothringen, corridor, schleswigDK, memel, I(iso('PL-SL'), P([18.55, 49.8], [18.8, 50.45], [18.6, 50.9], [19.3, 51], [19.5, 49.8])));

// ---------- 11. 1914 ----------
const transylvania = I(country('ROU'), P([20, 46.3], [21, 45], [22.5, 44.7], [22.6, 45.4], [25, 45.5], [26, 45.6], [26.3, 46.5], [25.4, 47.6], [25, 48.5], [22, 48.5]));
const galicia = I(country('UKR'), P([22, 48], [24, 47.9], [25.5, 47.9], [26.2, 48.6], [26.2, 49.8], [25, 50.4], [24, 50.7], [22, 50.8]));
const vojvodina = I(country('SRB'), P([18.5, 46.5], [18.8, 45.0], [20.3, 44.85], [21.4, 44.8], [21.6, 46.3]));
R.oesterreichungarn = U(AT, CZ, country('SVK', 'HUN', 'SVN', 'HRV', 'BIH'), iso('PL-MA', 'PL-PK', 'IT-BZ', 'IT-TN', 'IT-TS', 'IT-GO'), transylvania, galicia, vojvodina);
R.frankreich1914 = D(FR, R.elsasslothringen);
R.belgien = BE;
R.britannien = country('GBR', 'IRL');
R.serbien = D(country('SRB', 'MNE', 'KOS'), vojvodina);
R.russland1914 = D(country('RUS', 'POL', 'LTU', 'LVA', 'EST', 'BLR', 'UKR', 'MDA', 'FIN'), R.reich1871, R.oesterreichungarn);
for (const [id, g] of Object.entries(S)) R['s_' + id] = g;

// ---------- write ----------
const viewPoly = BOX(...VIEW);
const area = (r) => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); return Math.abs(a / 2); };
function encode(mp, minArea = 40) {
  const out = [];
  for (const poly of mp) {
    const rings = poly.map((ring) => ring.map((p) => proj(p))).filter((r, i) => area(r) > (i ? minArea * 2 : minArea));
    // A polygon whose outer ring is a sliver goes completely.
    if (area(poly[0].map((p) => proj(p))) <= minArea) continue;
    for (const r of rings) {
      const flat = [];
      let lx, ly;
      for (const [x, y] of r.slice(0, -1)) { const a = Math.round(x), b = Math.round(y); if (a === lx && b === ly) continue; flat.push(a, b); lx = a; ly = b; }
      if (flat.length >= 6) out.push(flat);
    }
  }
  return out;
}
const box2 = (rings) => { let b = [1e9, 1e9, -1e9, -1e9]; for (const r of rings) for (let i = 0; i < r.length; i += 2) b = [Math.min(b[0], r[i]), Math.min(b[1], r[i + 1]), Math.max(b[2], r[i]), Math.max(b[3], r[i + 1])]; return b; };
const regions = {};
for (const [id, mp] of Object.entries(R)) {
  const rings = encode(id.length < 5 ? mp : I(mp, viewPoly), id.startsWith('s_') ? 40 : 250);
  regions[id] = { b: box2(rings), r: rings };
}
// Only rivers that the main map doesn't draw.
const RIVERS = { donau: donau.filter(([x]) => x > 17.2), weichsel: join(['Vistula'], [18.88, 49.64]), seine: join(['Seine'], [4.7, 47.5]), rhone: join(['Rhône'], [8.38, 46.58]), po: join(['Po'], [7.1, 44.7]) };
const rivers = {};
for (const [id, l] of Object.entries(RIVERS)) {
  if (l.length < 2) { console.warn('no river', id); continue; }
  const flat = []; let last;
  for (const p of l) { const q = proj(p); if (last && Math.hypot(q[0] - last[0], q[1] - last[1]) < 5) continue; flat.push(Math.round(q[0]), Math.round(q[1])); last = q; }
  rivers[id] = flat;
}
// Neighbours that the main map (src/data/map.json) doesn't have: needed when the camera goes wide.
const have = 'DEU FRA CZE LUX BEL DNK HUN SVK POL AUT ITA CHE NLD LIE HRV SVN'.split(' ');
const extra = COUNTRIES.filter((c) => !have.includes(c)).map((c) => encode(I(country(c), viewPoly), 250)).filter((r) => r.length);
fs.writeFileSync(OUT, JSON.stringify({ extra, regions, rivers, patches }));
console.log('wrote', OUT, (fs.statSync(OUT).size / 1024).toFixed(0) + ' KB', Object.keys(regions).length, 'regions', patches.length, 'patches');
for (const [k, v] of Object.entries(regions)) if (!v.r.length) console.warn('EMPTY', k);
