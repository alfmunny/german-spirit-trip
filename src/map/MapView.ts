import { Application, Container, Graphics, Sprite, Text, Texture, type TextStyleOptions } from 'pixi.js';
import { Viewport } from 'pixi-viewport';
import mapData from '../data/map.json';
import { CITIES, MOUNTAINS, POIS, RIVER_INFO, STATES } from '../content/geo';
import { TRIP } from '../content/trip';
import { CLUES } from '../content/quests';
import type { Bi, LonLat } from '../content/types';
import { project, projectLine, WORLD_H, WORLD_W } from './projection';
import { RIVER_FLOW, downstream, flowOf } from '../content/rivers';
import europeData from '../data/europe.json';
import { COUNTRIES, FAR_MOUNTAINS, FAR_PEAKS, FAR_RIVERS, GERMANY, RIVER_COUNTRIES, SEAS, countryById, type Country, type Sea } from '../content/europe';
import { CANALS } from '../content/canals';
import { ROADS } from '../content/roads';
import { ANIMALS, type Animal } from '../content/animals';
import { ANIMAL_SVG } from '../ui/animalFigures';
import roadLines from '../data/roads.json';

// ---------- feature registry ----------

/** What the "图层" button can show or hide (user, 12/24: too much on the map at once). */
export type LayerKey = 'river' | 'canal' | 'road' | 'mountain' | 'poi' | 'animal' | 'europe';
/** Layers that stay hidden until the family switches them on. */
export const OFF_AT_FIRST: LayerKey[] = ['canal', 'road', 'animal'];
export const LAYER_OF: Partial<Record<Kind, LayerKey>> = { river: 'river', confluence: 'river', canal: 'canal', road: 'road', mountain: 'mountain', peak: 'mountain', poi: 'poi', animal: 'animal', country: 'europe', capital: 'europe', sea: 'europe' };

export type Kind = 'state' | 'river' | 'mountain' | 'peak' | 'city' | 'poi' | 'confluence' | 'canal' | 'road' | 'animal' | 'country' | 'capital' | 'sea';
export interface MapFeature {
  id: string;            // 'river:donau'
  kind: Kind;
  name: Bi;
  facts?: Bi;
  icon?: string;
  optional?: boolean;
  at?: [number, number];        // world position (points)
  lines?: number[][];           // world polylines (rivers, ridges)
  rings?: number[][];           // world polygons (states)
  far?: true;                   // outside Germany: belongs to the layer 'europe' as well
  farLines?: number[][];        // the part of a German river beyond the German map (the Danube)
  data?: unknown;
}

interface MapJson {
  germany: number[][][][];
  states: { id: string; polygons: number[][][][] }[];
  countries: { id: string; polygons: number[][][][] }[];
  rivers: { id: string; name: Bi; lines: number[][][] }[];
  lakes: { polygons: number[][][][] }[];
}
const MAP = mapData as unknown as MapJson;
const EU = europeData as unknown as { countries: Record<string, number[][][][]>; rivers: Record<string, number[][]>; lakes: number[][][] };
const MAJOR = ['rhein', 'donau', 'elbe', 'weser', 'main', 'oder', 'mosel', 'inn'];
/** Below this zoom Germany is one country among others: its own small things step back. */
const FAR_ZOOM = 0.6;
const COUNTRY_TONES = [0xf5e8c8, 0xeddee0, 0xe3e9cf, 0xf3decc, 0xeae3cd, 0xe1e3e7];

const COLORS = {
  sea: 0xbfe0ec,
  neighbour: 0xf4efe2,
  neighbourLine: 0xd8cfb8,
  countryLine: 0xa8977a,
  stateLine: 0xffffff,
  river: 0x4a9fd8,
  canal: 0x18a3a8,
  road: 0x2456a6,
  riverLit: 0x1e7ce0,
  ridge: 0x9c7b4f,
  gold: 0xf4b400,
  ink: 0x3b3326,
};
const FONT = '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Helvetica Neue", Arial, sans-serif';

interface Label { far?: true; text: Text; minZ: number; maxZ?: number; feature?: string; size: number; x: number; y: number; ox: number; oy: number }

export class MapView {
  readonly app: Application;
  viewport!: Viewport;
  readonly features = new Map<string, MapFeature>();
  readonly lit = new Set<string>();
  visited = new Set<string>();
  withPhotos = new Set<string>();
  /** Features that have a full story (📖): get a book badge and show up earlier when zooming. */
  tales = new Set<string>();

  setTales(ids: Set<string>) {
    this.tales = ids;
    this.tierCache = undefined;
    for (const id of ids) {
      const node = this.pointNodes.get(id);
      if (!node || node.getChildByLabel('tale')) continue;
      const b = node.addChild(new Text({ text: '📖', style: { fontSize: 28, fontFamily: FONT }, resolution: 2 }));
      b.label = 'tale';
      b.anchor.set(1, 1);
      b.scale.set(0.5);
      b.position.set(-6, -6);
    }
    this.refreshPoints();
  }
  lang: 'zh' | 'de' = 'zh';
  onSelect: (f: MapFeature | null) => void = () => {};
  /** Gets every tap first (world position); return true to keep it from the map. */
  onTap?: (x: number, y: number) => boolean;

  // ---------- the past (history time line, ui/historyFilm.ts) ----------
  /** While the time line is in the past, only our own stops and the big rivers keep their names,
   *  as fixed points the child knows; `avoid` are the film's own names (world point + size in px). */
  private past = false;
  private pastHide = new Set<string>();
  private pastAvoid: { at: [number, number]; w: number; h: number; dy: number }[] = [];
  setPast(past: boolean, hide: Set<string> = new Set(), avoid: { at: [number, number]; w: number; h: number; dy: number }[] = []) {
    const changed = this.past !== past;
    this.past = past; this.pastHide = hide; this.pastAvoid = avoid;
    this.layers.places.alpha = this.layers.labels.alpha = past ? 0.7 : 1;
    this.layers.route.visible = this.layers.fx.visible = !past;
    this.onZoom(changed);
  }
  /** Containers for the history layer: under the mountains and rivers, and above them. */
  get historyLayers() { return { under: this.layers.history, over: this.layers.historyTop }; }
  /** Puts the camera somewhere at once (the film moves it every frame). */
  setCamera(x: number, y: number, scale: number) {
    const vp = this.viewport, zoomed = Math.abs(vp.scale.x / scale - 1) > 0.002;
    if (zoomed) vp.scale.set(scale);
    vp.moveCenter(x, y);
    if (zoomed) this.onZoom();
  }
  /** Allow zooming out to half of Europe (history), or back to the normal limits. */
  wideZoom(on: boolean) { this.viewport.clampZoom({ minScale: this.fitScale * (on ? 0.2 : 0.22), maxScale: this.fitScale * 14 }); }
  private keptInPast(id: string | undefined) {
    if (!id || this.pastHide.has(id)) return false;
    const f = this.features.get(id);
    return f?.kind === 'city' ? (f.data as { rank: number }).rank === 1 : ['river:rhein', 'river:donau', 'river:elbe', 'river:weser'].includes(id);
  }

  private fitScale = 1;
  private lastStrokeScale = 0;
  private layers: Record<string, Container> = {};
  private stateGfx = new Map<string, Graphics>();
  private riverGfx!: Graphics;
  private flowGfx!: Graphics;
  private flowLines: { river: string; pts: number[]; cum: number[]; len: number; major: boolean; far?: true }[] = [];
  private flowPhase = 0; private flowAcc = 0;
  flowOn = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  private litGfx!: Graphics;
  private routeGfx!: Graphics;
  private pointNodes = new Map<string, Container>();
  private labels: Label[] = [];
  private pulses: { g: Graphics; t: number; x: number; y: number }[] = [];
  private selected: string | null = null;
  private route: { pts: number[]; progress: number } | null = null;

  constructor(app: Application) {
    this.app = app;
  }

  get zoom() { return this.viewport.scale.x / this.fitScale; }

  build() {
    const { app } = this;
    const vp = new Viewport({
      screenWidth: app.screen.width,
      screenHeight: app.screen.height,
      worldWidth: WORLD_W,
      worldHeight: WORLD_H,
      events: app.renderer.events,
    });
    this.viewport = vp;
    app.stage.addChild(vp);
    vp.drag().pinch({ percent: 1.4 }).wheel({ smooth: 4 }).decelerate({ friction: 0.93 });

    for (const name of ['base', 'states', 'history', 'terrain', 'water', 'lit', 'route', 'historyTop', 'places', 'labels', 'fx']) {
      this.layers[name] = vp.addChild(new Container());
    }
    this.layers.labels.eventMode = 'none';
    this.layers.fx.eventMode = 'none';

    this.drawBase();
    this.drawStates();
    this.drawMountains();
    this.drawWater();
    this.drawEurope();
    this.litGfx = this.layers.lit.addChild(new Graphics());
    this.routeGfx = this.layers.route.addChild(new Graphics());
    this.drawPlaces();
    this.drawAnimals();

    this.fit();
    vp.on('zoomed', () => this.onZoom());
    vp.on('clicked', (e) => this.handleTap(e.world.x, e.world.y));
    app.ticker.add((t) => this.tick(t.deltaMS));
    window.addEventListener('resize', () => this.resize());
    this.onZoom(true);
  }

  // ---------- drawing ----------

  private euRings = new Map<string, number[][]>();
  private euFill!: Graphics;
  private euLine!: Graphics;
  private farRiverGfx!: Graphics;
  /** Countries, capitals, seas, rivers and mountains around Germany (user, 12/24). */
  private drawEurope() {
    const add = (f: MapFeature) => { this.features.set(f.id, f); return f; };
    for (const c of [GERMANY, ...COUNTRIES]) {
      const rings = c.id === 'de' ? MAP.germany.map((p) => projectLine(p[0])) : this.euRings.get(c.shape);
      if (!rings) continue;
      const f = add({ id: 'country:' + c.id, kind: 'country', name: c.name, icon: c.flag, rings, at: project(c.labelAt), data: c, far: true });
      const label = { zh: `${c.flag} ${c.name.zh}`, de: c.name.de };
      const style: TextStyleOptions = { fontSize: c.level === 3 ? 12 : 15, fill: 0x6d5a3a, fontWeight: '700' };
      const [x, y] = f.at!;
      if (c.id === 'de') this.addLabel(f.id, label, x, y, { ...style, fontSize: 18 }, 0, FAR_ZOOM, 0, -16);
      else if (c.near) {
        const [nx, ny] = project(c.near);
        this.addLabel(f.id, label, x, y, style, 0, 0.7, 0, -16);
        this.addLabel(f.id, label, nx, ny, style, 0.7, undefined, 0, -16);
      } else this.addLabel(f.id, label, x, y, style, c.id === 'li' ? 2 : ['ad', 'sm', 'mt', 'xk', 'me'].includes(c.id) ? 0.6 : 0, undefined, 0, -16);
      if (c.id === 'de') continue;
      const [cx, cy] = project(c.capital.at);
      const cf = add({ id: 'capital:' + c.id, kind: 'capital', name: c.capital.name, icon: '⭐', at: [cx, cy], data: c, far: true,
        facts: { zh: `${c.name.zh}的首都。${c.capital.facts?.zh ?? ''}`, de: `Hauptstadt: ${c.name.de}. ${c.capital.facts?.de ?? ''}`.trim() } });
      const node = new Container();
      node.position.set(cx, cy);
      node.addChild(new Graphics()).star(0, 0, 5, 9, 4.2).fill(0xd9534f).stroke({ width: 2, color: 0xffffff });
      this.layers.places.addChild(node);
      this.pointNodes.set(cf.id, node);
      this.addLabel(cf.id, c.capital.name, cx, cy, { fontSize: 12, fill: COLORS.ink, fontWeight: '500' }, c.level === 3 ? 0.7 : 0.45, undefined, 0, 9);
    }
    for (const s of SEAS) {
      const [x, y] = project(s.at);
      add({ id: 'sea:' + s.id, kind: 'sea', name: s.name, facts: s.facts, icon: s.icon, at: [x, y], data: s, far: true });
      this.addLabel('sea:' + s.id, s.name, x, y, { fontSize: s.lake ? 11 : 16, fill: 0x2f7fb5, fontStyle: 'italic', fontWeight: '600' }, s.minZ, undefined, 0, -16);
    }
    this.farRiverGfx = this.layers.water.addChildAt(new Graphics(), 0);
    const flow = (river: string, pts: number[], major: boolean) => {
      const cum = [0];
      for (let k = 2; k < pts.length; k += 2) cum.push(cum[cum.length - 1] + Math.hypot(pts[k] - pts[k - 2], pts[k + 1] - pts[k - 1]));
      this.flowLines.push({ river, pts, cum, len: cum[cum.length - 1], major, far: true });
    };
    for (const r of FAR_RIVERS) {
      const line = projectLine(EU.rivers[r.id]);
      const f = add({ id: 'river:' + r.id, kind: 'river', name: r.name, lines: [line], far: true, data: r });
      const [x, y] = pointAt(line, 0.5);
      this.addLabel(f.id, r.name, x, y, { fontSize: r.big ? 12 : 11, fill: 0x2a6fa8, fontStyle: 'italic' }, r.big ? 0.55 : 1.1, undefined, 0, -34);
      flow(r.id, line, !!r.big);
    }
    // The Danube goes on where the German map ends.
    const donau = this.features.get('river:donau')!;
    const rest = projectLine(EU.rivers.donau.filter(([lon]) => lon >= 17.18));
    donau.farLines = [rest];
    flow('donau', rest, true);
    const [dx, dy] = project([19.0, 46.4]);
    this.addLabel(donau.id, donau.name, dx, dy, { fontSize: 14, fill: 0x2a6fa8, fontStyle: 'italic', fontWeight: '600' }, 0.3, undefined, 0, -16);
    this.labels[this.labels.length - 1].far = true;
    const g = this.farMountainGfx = this.layers.terrain.addChildAt(new Graphics(), 0);
    for (const m of FAR_MOUNTAINS) {
      const line = projectLine(m.ridge);
      add({ id: 'mountain:' + m.id, kind: 'mountain', name: m.name, facts: m.facts, lines: [line], data: m, far: true });
      const w = m.big ? 1.6 : 1;
      g.poly(line, false).stroke({ width: 40 * w, color: COLORS.ridge, alpha: 0.18, cap: 'round', join: 'round' });
      g.poly(line, false).stroke({ width: 18 * w, color: COLORS.ridge, alpha: 0.18, cap: 'round', join: 'round' });
      const n = Math.max(3, Math.round(polylineLength(line) / (75 * w)));
      for (let i = 0; i < n; i++) triangle(g, ...pointAt(line, (i + 0.5) / n), 15 * w);
      const [x, y] = pointAt(line, 0.5);
      this.addLabel('mountain:' + m.id, m.name, x, y, { fontSize: 12, fill: 0x7a5c32, fontStyle: 'italic' }, m.big ? 0.35 : 0.8, undefined, 0, 8);
    }
    for (const p of FAR_PEAKS) {
      const f = add({ id: 'peak:' + p.id, kind: 'peak', name: p.name, icon: p.icon ?? '⛰️', at: project(p.at), far: true,
        facts: { zh: `海拔 ${p.m} 米。${p.fun?.zh ?? ''}`, de: `${p.m} m hoch. ${p.fun?.de ?? ''}`.trim() } });
      this.addPoint(f, 18);
      this.addLabel(f.id, { zh: `${p.name.zh} ${p.m}m`, de: `${p.name.de} ${p.m} m` }, ...f.at!, { fontSize: 11, fill: 0x7a5c32 }, 1.2, undefined, 0, 16);
    }
  }
  private farMountainGfx!: Graphics;
  /** The whole picture: from the North Sea to the Black Sea. */
  showEurope() { const [x, y] = project([18, 48.6]); this.flyTo(x, y, 0.36, 1600); }
  /** Flies out until all these points fit on the screen. */
  flyToSee(pts: [number, number][], time = 1800) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const { w, h } = this.freeView();
    const s = Math.min(w / ((x1 - x0) * 1.15 + 300), h / ((y1 - y0) * 1.15 + 300));
    this.flyBeside((x0 + x1) / 2, (y0 + y1) / 2, Math.max(0.24, Math.min(2, s / this.fitScale)), time);
  }
  /** The part of the screen that an open card leaves free: left of it, or above it on a phone. */
  private freeView() {
    const W = this.viewport.screenWidth, H = this.viewport.screenHeight;
    return W > 700 ? { w: W - 400, h: H - 90 } : { w: W, h: H * 0.42 - 90 };
  }
  /** Like flyTo, but the point ends up in the middle of the free part. */
  flyBeside(x: number, y: number, zoom: number, time = 1200) {
    const s = this.fitScale * zoom, wide = this.viewport.screenWidth > 700;
    this.flyTo(x + (wide ? 200 / s : 0), y + (wide ? 45 : this.viewport.screenHeight * 0.29 - 45) / s, zoom, time);
  }

  private drawBase() {
    const g = this.layers.base.addChild(new Graphics());
    g.rect(-14000, -14000, 34000, 34000).fill(COLORS.sea);
    // The land around Germany is always there, plain; the layer 'europe' adds colours, names and rivers.
    for (const [shape, polys] of Object.entries(EU.countries)) {
      if (shape !== 'deu') this.euRings.set(shape, polys.map((p) => projectLine(p[0])));
    }
    for (const rings of this.euRings.values()) for (const r of rings) g.poly(r).fill(COLORS.neighbour);
    this.euFill = this.layers.base.addChild(new Graphics());
    for (const c of COUNTRIES) for (const r of this.euRings.get(c.shape) ?? []) this.euFill.poly(r).fill(COUNTRY_TONES[c.tone]);
    this.euLine = this.layers.base.addChild(new Graphics());
    const lakes = this.layers.base.addChild(new Graphics());
    for (const l of EU.lakes) lakes.poly(projectLine(l)).fill(COLORS.sea);
    // Soft shadow under Germany so it lifts off the page like a game board.
    const shadow = this.layers.base.addChild(new Graphics());
    for (const poly of MAP.germany) shadow.poly(projectLine(poly[0]).map((v, i) => v + (i % 2 ? 10 : 6))).fill({ color: 0x6b5a3a, alpha: 0.25 });
  }

  private drawStates() {
    for (const s of MAP.states) {
      const info = STATES.find((x) => x.id === s.id)!;
      const rings = s.polygons.map((p) => projectLine(p[0]));
      const g = this.layers.states.addChild(new Graphics());
      this.stateGfx.set(s.id, g);
      const f: MapFeature = {
        id: 'state:' + s.id, kind: 'state', name: info.name, rings, data: info,
        facts: { zh: `首府：${CITIES.find((c) => c.id === info.capital)?.name.zh ?? ''}`, de: `Hauptstadt: ${CITIES.find((c) => c.id === info.capital)?.name.de ?? ''}` },
      };
      this.features.set(f.id, f);
      // Label at the centre of the largest ring.
      const big = rings.reduce((a, b) => (b.length > a.length ? b : a));
      const [cx, cy] = info.labelAt ? project(info.labelAt) : centroid(big);
      const small = s.id === 'hb' || s.id === 'hh' || s.id === 'be';
      if (!small) this.addLabel(f.id, info.name, cx, cy, { fontSize: 15, fill: 0x8a7a5c, fontWeight: '600', letterSpacing: 1 }, FAR_ZOOM, 3.2);
    }
    this.redrawStates();
  }

  private redrawStates() {
    const w = (this.zoom < FAR_ZOOM ? 1 : 2.2) / this.viewport.scale.x;
    for (const s of MAP.states) {
      const info = STATES.find((x) => x.id === s.id)!;
      const g = this.stateGfx.get(s.id)!;
      const litOn = this.lit.has('state:' + s.id);
      const sel = this.selected === 'state:' + s.id;
      g.clear();
      for (const ring of this.features.get('state:' + s.id)!.rings!) {
        g.poly(ring).fill({ color: litOn ? brighten(info.color) : info.color })
          .stroke({ width: sel ? w * 3 : w, color: sel ? COLORS.gold : COLORS.stateLine });
      }
    }
  }

  /** Layers switched off by the family. Lit (story) and selected things still show. */
  hiddenLayers = new Set<LayerKey>(OFF_AT_FIRST);
  setHiddenLayers(h: Iterable<LayerKey>) {
    this.hiddenLayers = new Set(h);
    if (!this.hiddenLayers.has('animal')) this.loadAnimals();
    this.onZoom(true);
  }
  private off(kind: Kind) {
    const k = LAYER_OF[kind];
    // The past has no motorways or canals, but always its rivers.
    if (this.past && (k === 'canal' || k === 'road' || k === 'river' || k === 'animal' || k === 'europe')) return k !== 'river';
    return !!k && this.hiddenLayers.has(k);
  }
  private get europeOff() { return this.past || this.hiddenLayers.has('europe'); }
  private isOff(id?: string) { const f = id ? this.features.get(id) : undefined; return !!f && (this.off(f.kind) || (!!f.far && this.europeOff)) && !this.lit.has(f.id) && this.selected !== f.id; }

  private mountainGfx!: Graphics;
  private drawMountains() {
    const g = this.mountainGfx = this.layers.terrain.addChild(new Graphics());
    for (const m of MOUNTAINS) {
      const line = projectLine(m.ridge);
      const f: MapFeature = { id: 'mountain:' + m.id, kind: 'mountain', name: m.name, facts: m.facts, lines: [line], data: m };
      this.features.set(f.id, f);
      g.poly(line, false).stroke({ width: 34, color: COLORS.ridge, alpha: 0.18, cap: 'round', join: 'round' });
      g.poly(line, false).stroke({ width: 16, color: COLORS.ridge, alpha: 0.18, cap: 'round', join: 'round' });
      // Little mountain glyphs along the ridge.
      for (let i = 0; i < line.length - 2; i += 2) {
        const x = (line[i] + line[i + 2]) / 2, y = (line[i + 1] + line[i + 3]) / 2;
        triangle(g, x, y, 9);
      }
      const mid = Math.floor(line.length / 4) * 2;
      this.addLabel(f.id, m.name, line[mid], line[mid + 1], { fontSize: 13, fill: 0x7a5c32, fontStyle: 'italic' }, 1.15, undefined, 0, 12);
      if (m.peak) {
        const [x, y] = project(m.peak.at);
        const pf: MapFeature = {
          id: 'peak:' + m.id, kind: 'peak', at: [x, y], icon: '⛰️',
          name: m.peak.name, facts: { zh: `${m.peak.name.zh}，海拔 ${m.peak.height} 米。`, de: `${m.peak.name.de}, ${m.peak.height} m hoch.` },
        };
        this.features.set(pf.id, pf);
        this.addPoint(pf, 18);
        this.addLabel(pf.id, { zh: `${m.peak.name.zh} ${m.peak.height}m`, de: `${m.peak.name.de} ${m.peak.height} m` }, x, y, { fontSize: 11, fill: 0x7a5c32 }, 2.4, undefined, 0, 16);
      }
    }
  }

  private roadGfx!: Graphics;
  private drawWater() {
    const lakes = this.layers.water.addChild(new Graphics());
    for (const l of MAP.lakes) for (const p of l.polygons) lakes.poly(projectLine(p[0])).fill(COLORS.sea).stroke({ width: 1, color: COLORS.river, alpha: 0.6 });
    this.riverGfx = this.layers.water.addChild(new Graphics());
    for (const r of MAP.rivers) {
      const lines = r.lines.map((l) => projectLine(l));
      const info = RIVER_INFO.find((x) => x.id === r.id);
      const f: MapFeature = { id: 'river:' + r.id, kind: 'river', name: r.name, facts: info?.facts, lines };
      this.features.set(f.id, f);
      // Label on the longest line, near its middle.
      const L = lines.reduce((a, b) => (b.length > a.length ? b : a));
      const i = Math.floor(L.length / 4) * 2;
      const major = ['rhein', 'donau', 'elbe', 'weser', 'main'].includes(r.id);
      this.addLabel(f.id, r.name, L[i], L[i + 1], { fontSize: major ? 13 : 11, fill: 0x2a6fa8, fontStyle: 'italic' }, major ? 1.2 : 2.2, undefined, 0, -34);
      // Orient every segment towards the mouth so the flow runs the true way.
      const flow = RIVER_FLOW[r.id];
      if (flow) {
        const [mx, my] = project(flow.mouth);
        for (const l of lines) {
          const n = l.length;
          const dStart = Math.hypot(l[0] - mx, l[1] - my), dEnd = Math.hypot(l[n - 2] - mx, l[n - 1] - my);
          const pts = dStart < dEnd ? reversePts(l) : l;
          const cum = [0];
          for (let k = 2; k < pts.length; k += 2) cum.push(cum[cum.length - 1] + Math.hypot(pts[k] - pts[k - 2], pts[k + 1] - pts[k - 1]));
          if (cum[cum.length - 1] > 4) this.flowLines.push({ river: r.id, pts, cum, len: cum[cum.length - 1], major: ['rhein', 'donau', 'elbe', 'weser', 'main', 'oder', 'mosel', 'inn'].includes(r.id) });
        }
      }
    }
    for (const c of CANALS) {
      const line = projectLine(c.path);
      const f: MapFeature = { id: 'canal:' + c.id, kind: 'canal', name: c.name, facts: c.facts, lines: [line], data: c };
      this.features.set(f.id, f);
      const [x, y] = pointAt(line, 0.5);
      this.addLabel(f.id, c.name, x, y, { fontSize: 11, fill: 0x0f7f86, fontStyle: 'italic' }, 2.2, undefined, 0, -34);
    }
    this.roadGfx = this.layers.water.addChild(new Graphics());
    for (const r of ROADS) {
      const line = projectLine((roadLines as unknown as Record<string, LonLat[]>)[r.id]);
      const f: MapFeature = { id: 'road:' + r.id, kind: 'road', name: { zh: `${r.no} 高速公路`, de: `Autobahn ${r.no}` }, facts: r.facts, lines: [line], data: r };
      this.features.set(f.id, f);
      const total = polylineLength(line);
      // Blue-and-white signs along the road; the longer the road, the more signs.
      for (const t of total > 1200 ? [0.2, 0.5, 0.8] : total > 500 ? [0.33, 0.7] : [0.5]) {
        const [x, y] = pointAt(line, t);
        this.addLabel(f.id, { zh: r.no, de: '' }, x, y, { fontSize: 12, fontWeight: '700', fill: 0xffffff, stroke: { color: COLORS.road, width: 12, join: 'round' } }, 1.0, undefined, 0, -10);
      }
    }
    this.flowGfx = this.layers.water.addChild(new Graphics());
    // Confluence markers: tap one to hear who flows into whom.
    for (const [id, fl] of Object.entries(RIVER_FLOW)) {
      if (!fl.into || !fl.at) continue;
      const a = MAP.rivers.find((r) => r.id === id), b = MAP.rivers.find((r) => r.id === fl.into);
      if (!a || !b) continue;
      const [x, y] = project(fl.at);
      const f: MapFeature = { id: 'confluence:' + id, kind: 'confluence', name: { zh: `${a.name.zh} → ${b.name.zh}`, de: `${a.name.de} → ${b.name.de}` }, facts: fl.story, icon: '💧', at: [x, y] };
      this.features.set(f.id, f);
      this.addPoint(f, 18);
    }
  }

  /** Leaf-boat game: a 🍃 floats down a river and every river after it to the sea. */
  private leafStop: (() => void) | null = null;
  stopLeaf() { this.leafStop?.(); }
  leafBoat(riverId: string, onStep: (river: string) => void, onDone: () => void, onCountry: (c: Country) => void = () => {}) {
    this.stopLeaf();
    const chain = downstream(riverId);
    const path: number[] = [];
    let from: [number, number] | null = null;
    const steps: { river: string; at: number }[] = [];
    for (const id of chain) {
      const lines = this.flowLines.filter((l) => l.river === id);
      if (!lines.length) break;
      // The whole river in one line where we have it, else the longest oriented segment;
      // entered at the point nearest the confluence.
      const L = EU.rivers[id] ? { pts: projectLine(EU.rivers[id]) } : lines.reduce((a, b) => (b.len > a.len ? b : a));
      let k0 = 0;
      if (from) { let best = Infinity; for (let k = 0; k < L.pts.length; k += 2) { const d = Math.hypot(L.pts[k] - from[0], L.pts[k + 1] - from[1]); if (d < best) { best = d; k0 = k; } } }
      steps.push({ river: id, at: polylineLength(path) });   // distance along the way
      for (let k = k0; k < L.pts.length; k++) path.push(L.pts[k]);
      const fl = flowOf(id);
      from = fl?.into && fl.at ? project(fl.at) : null;
    }
    if (path.length < 4) { onDone(); return; }
    const leaf = this.layers.fx.addChild(new Text({ text: '🍃', style: { fontSize: 64, fontFamily: FONT }, resolution: 2 }));
    leaf.anchor.set(0.5);
    const total = polylineLength(path);
    const dur = Math.min(55, 8 + total / 60);   // seconds
    // Countries on the way are called out once each when the leaf comes near them.
    // Each river brings its own list; the country we are already in is not news.
    const ahead = new Set<string>(), called = new Set<string>();
    let sinceCall = 0;
    let t = 0, stepIdx = -1;
    const run = (tk: { deltaMS: number }) => {
      t += tk.deltaMS / 1000 / dur;
      const [x, y] = pointAt(path, Math.min(1, t));
      leaf.position.set(x, y);
      leaf.scale.set(0.5 / this.viewport.scale.x * 1.2);
      leaf.rotation = Math.sin(t * 40) * 0.3;
      const vp = this.viewport; const c = vp.center;
      this.setCamera(c.x + (x - c.x) * 0.05, c.y + (y - c.y) * 0.05, vp.scale.x + (this.fitScale * (total > 2500 ? 1.1 : 2.2) - vp.scale.x) * 0.02);
      sinceCall += tk.deltaMS;
      if (sinceCall > 1300) for (const id of ahead) {
        const f = this.features.get('country:' + id);
        if (!f?.rings!.some((r) => pointInRing(r, x, y) || distToPolyline(r, x, y) < 22)) continue;
        ahead.delete(id); called.add(id); sinceCall = 0; onCountry(countryById(id)!);
        break;
      }
      // which river are we on?
      const gone = Math.min(1, t) * total;
      let si = 0; for (let j = 0; j < steps.length; j++) if (steps[j].at <= gone) si = j;
      if (si !== stepIdx) { stepIdx = si; onStep(steps[si].river);
        const here = countryAt(x, y, this.features);
        for (const id of RIVER_COUNTRIES[steps[si].river] ?? ['de']) if (id !== here && !called.has(id)) ahead.add(id);
      }
      if (t >= 1) { this.app.ticker.remove(run); this.leafStop = null; setTimeout(() => leaf.destroy(), 1500); onDone(); }
    };
    this.flyTo(path[0], path[1], 2.2, 900);
    const timer = setTimeout(() => this.app.ticker.add(run), 900);
    this.leafStop = () => { clearTimeout(timer); this.app.ticker.remove(run); leaf.destroy(); this.leafStop = null; };
  }

  /** Moving water dots along every river, source → mouth. Off with reduced motion. */
  private drawFlow(dt: number) {
    if (!this.flowGfx) return;
    this.flowAcc += dt;
    if (this.flowAcc < 33) return;      // ~30 fps is plenty
    const step = this.flowAcc; this.flowAcc = 0;
    const g = this.flowGfx;
    g.clear();
    if (!this.flowOn || this.off('river')) return;
    const s = this.viewport.scale.x;
    const spacing = Math.max(18, 46 / s);
    this.flowPhase = (this.flowPhase + step * 0.022 / Math.max(0.6, s)) % spacing;
    const vb = this.viewport.getVisibleBounds();
    for (const fl of this.flowLines) {
      if ((fl.far && this.europeOff) || !this.riverShown(fl.river)) continue;
      const r = (fl.major ? 1.6 : 1.1) * Math.max(1, 1.4 / s);
      let k = 1;
      for (let d = this.flowPhase; d < fl.len; d += spacing) {
        while (k < fl.cum.length - 1 && fl.cum[k] < d) k++;
        const t = (d - fl.cum[k - 1]) / Math.max(1e-6, fl.cum[k] - fl.cum[k - 1]);
        const x = fl.pts[(k - 1) * 2] + (fl.pts[k * 2] - fl.pts[(k - 1) * 2]) * t;
        const y = fl.pts[(k - 1) * 2 + 1] + (fl.pts[k * 2 + 1] - fl.pts[(k - 1) * 2 + 1]) * t;
        if (x < vb.x || y < vb.y || x > vb.x + vb.width || y > vb.y + vb.height) continue;
        g.circle(x, y, r).fill({ color: 0xffffff, alpha: 0.85 });
      }
    }
  }

  private drawRoads(s: number) {
    const g = this.roadGfx;
    g.clear();
    if (this.off('road')) return;
    const w = Math.min(7, Math.max(3, 4.5 / s));
    const lines = ROADS.map((r) => this.features.get('road:' + r.id)!.lines![0]);
    for (const l of lines) g.poly(l, false).stroke({ width: w, color: COLORS.road, cap: 'round', join: 'round' });
    for (const l of lines) g.poly(l, false).stroke({ width: w * 0.3, color: 0xffffff, cap: 'round', join: 'round' });
  }

  /** Far out only the big rivers are drawn (and can be tapped). */
  private riverShown(id: string) {
    const far = this.features.get('river:' + id);
    if (far?.far) return this.lit.has(far.id) || this.selected === far.id || this.zoom >= ((far.data as { big?: true }).big ? 0 : 0.8);
    return this.zoom >= FAR_ZOOM || MAJOR.includes(id) || this.lit.has('river:' + id) || this.selected === 'river:' + id;
  }
  private redrawEurope(s: number) {
    const on = !this.europeOff, g = this.farRiverGfx.clear();
    this.euFill.visible = on;
    this.farMountainGfx.visible = on && !this.off('mountain');
    this.euLine.clear();
    for (const rings of this.euRings.values()) for (const r of rings) this.euLine.poly(r).stroke({ width: Math.max(2, (on ? 1.3 : 0.8) / s), color: on ? COLORS.countryLine : COLORS.neighbourLine, join: 'round' });
    if (!on || this.off('river')) return;
    const w = (big: boolean) => (this.zoom < FAR_ZOOM ? (big ? 1.7 : 1) / s : Math.min(big ? 7 : 4.5, Math.max(big ? 3.2 : 2, (big ? 4 : 2.4) / s)));
    for (const r of FAR_RIVERS) if (this.riverShown(r.id)) g.poly(this.features.get('river:' + r.id)!.lines![0], false).stroke({ width: w(!!r.big), color: COLORS.river, cap: 'round', join: 'round' });
    for (const l of this.features.get('river:donau')!.farLines!) g.poly(l, false).stroke({ width: this.zoom < FAR_ZOOM ? 2.4 / s : w(true), color: COLORS.river, cap: 'round', join: 'round' });
  }

  private redrawWater() {
    const s = this.viewport.scale.x;
    const g = this.riverGfx;
    g.clear();
    this.mountainGfx.visible = !this.off('mountain');
    this.redrawEurope(s);
    this.drawRoads(s);
    if (!this.off('river')) for (const r of MAP.rivers) {
      const major = MAJOR.includes(r.id);
      if (!this.riverShown(r.id)) continue;
      const f = this.features.get('river:' + r.id)!;
      const w = Math.max(major ? 3.2 : 2, (major ? 4 : 2.4) / s * (this.zoom > 3 ? 1.2 : 1));
      for (const l of f.lines!) g.poly(l, false).stroke({ width: Math.min(w, major ? 7 : 4.5), color: COLORS.river, cap: 'round', join: 'round' });
      if (this.zoom < FAR_ZOOM) for (const l of f.lines!) g.poly(l, false).stroke({ width: 2 / s, color: COLORS.river, cap: 'round', join: 'round' });
    }
    // Canals: teal with a pale centre line, so they never look like a river.
    if (!this.off('canal')) for (const c of CANALS) {
      const l = this.features.get('canal:' + c.id)!.lines![0];
      const w = Math.min(5, Math.max(2.4, 3 / s));
      g.poly(l, false).stroke({ width: w, color: COLORS.canal, cap: 'round', join: 'round' });
      g.poly(l, false).stroke({ width: w * 0.35, color: 0xffffff, alpha: 0.9, cap: 'round', join: 'round' });
    }
  }

  private drawPlaces() {
    for (const c of CITIES) {
      const [x, y] = project(c.at);
      const f: MapFeature = { id: 'city:' + c.id, kind: 'city', name: c.name, facts: c.facts, at: [x, y], data: c };
      this.features.set(f.id, f);
      const node = new Container();
      node.position.set(x, y);
      const g = node.addChild(new Graphics());
      if (c.rank === 1) {
        g.circle(0, 0, 13).fill({ color: 0xffffff }).stroke({ width: 4, color: 0xd9534f });
        g.circle(0, 0, 5).fill(0xd9534f);
      } else if (c.id === 'berlin') {
        g.star(0, 0, 5, 11, 5).fill(0xd9534f).stroke({ width: 2, color: 0xffffff });
      } else {
        g.circle(0, 0, c.rank === 2 ? 6 : 4.5).fill(0x5b4b36).stroke({ width: 2, color: 0xffffff });
      }
      this.layers.places.addChild(node);
      this.pointNodes.set(f.id, node);
      const fs = c.rank === 1 ? 17 : c.rank === 2 ? 13 : 12;
      const dx = c.labelSide === 'left' ? -52 : c.labelSide === 'right' ? 56 : 0;
      const dy = c.labelSide ? -18 : c.rank === 1 ? 16 : 9;
      this.addLabel(f.id, c.name, x, y, { fontSize: fs, fill: COLORS.ink, fontWeight: c.rank === 1 ? '700' : '500' }, c.rank === 1 ? 0 : c.rank === 2 ? 1.4 : 2.3, undefined, dx, dy);
    }
    for (const p of POIS) {
      const [x, y] = project(p.at);
      const f: MapFeature = { id: 'poi:' + p.id, kind: 'poi', name: p.name, facts: p.facts, icon: p.icon, optional: p.optional, at: [x, y], data: p };
      this.features.set(f.id, f);
      this.addPoint(f, 26);
      this.addLabel(f.id, p.name, x, y, { fontSize: 11, fill: 0x5b4b36 }, 1.0, undefined, 0, 16);
    }
  }

  // ---------- animals (12/24) ----------
  private animalSprites = new Map<string, Sprite>();
  private homeGfx!: Graphics;
  private drawAnimals() {
    this.homeGfx = this.layers.states.addChild(new Graphics());
    for (const a of ANIMALS) {
      const [x, y] = project(a.at);
      const f: MapFeature = { id: 'animal:' + a.id, kind: 'animal', name: a.name, icon: '🐾', at: [x, y], data: a };
      this.features.set(f.id, f);
      const node = new Container();
      node.position.set(x, y);
      const disc = node.addChild(new Graphics());
      disc.label = 'disc';
      const pic = node.addChild(new Sprite(Texture.EMPTY));
      pic.anchor.set(0.5);
      this.animalSprites.set(a.id, pic);
      const badge = node.addChild(new Text({ text: '📷', style: { fontSize: 26, fontFamily: FONT }, resolution: 2 }));
      badge.label = 'badge';
      badge.scale.set(0.5);
      badge.position.set(12, -26);
      badge.visible = false;
      node.label = '36';
      this.layers.places.addChild(node);
      this.pointNodes.set(f.id, node);
      this.addLabel(f.id, a.name, x, y, { fontSize: 11, fill: 0x4a6b2f, fontWeight: '600' }, a.level === 1 ? 1.0 : 1.5, undefined, 0, 23);
    }
  }
  /** The pictures are only made when the family first wants to see animals. */
  private animalsLoaded = false;
  private loadAnimals() {
    if (this.animalsLoaded) return;
    this.animalsLoaded = true;
    for (const [id, pic] of this.animalSprites) {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = 264; c.height = 220;
        c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
        const t = Texture.from(c);
        t.source.autoGenerateMipmaps = true;
        t.source.scaleMode = 'linear';
        t.source.update();
        pic.texture = t;
        pic.scale.set(39 / c.width);
      };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(ANIMAL_SVG[id]);
    }
  }
  /** Where the selected animal lives: soft patches in its colour. */
  private drawHome() {
    const g = this.homeGfx.clear(), f = this.selected ? this.features.get(this.selected) : undefined;
    if (f?.kind !== 'animal') return;
    const a = f.data as Animal;
    for (const ring of a.areas ?? []) {
      const p = ring.map((q) => project(q)), n = p.length;
      const mid = (k: number): [number, number] => [(p[k % n][0] + p[(k + 1) % n][0]) / 2, (p[k % n][1] + p[(k + 1) % n][1]) / 2];
      g.moveTo(...mid(0));
      for (let k = 1; k <= n; k++) g.quadraticCurveTo(...p[k % n], ...mid(k));
      g.closePath().fill({ color: a.color, alpha: 0.5 }).stroke({ width: 3 / this.viewport.scale.x, color: a.color });
    }
  }

  private addPoint(f: MapFeature, size: number) {
    const node = new Container();
    node.position.set(...f.at!);
    const disc = node.addChild(new Graphics());
    disc.label = 'disc';
    const icon = node.addChild(new Text({ text: f.icon ?? '•', style: { fontSize: size * 2, fontFamily: FONT }, resolution: 2 }));
    icon.anchor.set(0.5);
    icon.scale.set(0.5);
    const badge = node.addChild(new Text({ text: '📷', style: { fontSize: 26, fontFamily: FONT }, resolution: 2 }));
    badge.label = 'badge';
    badge.anchor.set(0, 1);
    badge.scale.set(0.5);
    badge.position.set(size * 0.35, -size * 0.25);
    badge.visible = false;
    node.label = String(size);
    this.layers.places.addChild(node);
    this.pointNodes.set(f.id, node);
  }

  private addLabel(feature: string | undefined, name: Bi, x: number, y: number, style: TextStyleOptions, minZ: number, maxZ?: number, ox = 0, oy = 0) {
    const size = (style.fontSize as number) ?? 12;
    const t = new Text({
      // Chinese on top; German smaller underneath (user, 12/24).
      text: name.de ? name.zh + '\n<de>' + name.de + '</de>' : name.zh,
      style: {
        fontFamily: FONT, align: 'center', lineHeight: size * 2.15, stroke: { color: 0xffffff, width: 4, join: 'round' }, ...style, fontSize: size * 2,
        tagStyles: { de: { fontSize: Math.round(size * 2 * 0.72), fontWeight: '400' } },
      },
      resolution: 1.5,
    });
    t.anchor.set(0.5, 0);
    t.position.set(x, y);
    this.layers.labels.addChild(t);
    this.labels.push({ text: t, minZ, maxZ, feature, size, x, y, ox, oy });
  }

  // ---------- zoom / LOD ----------

  fit() {
    const vp = this.viewport;
    const sx = vp.screenWidth / 1700, sy = (vp.screenHeight - 90) / 2250;
    this.fitScale = Math.min(sx, sy);
    vp.clampZoom({ minScale: this.fitScale * 0.22, maxScale: this.fitScale * 14 });
    vp.setZoom(this.fitScale, true);
    vp.moveCenter(1200, 1520);
  }

  resize() {
    this.app.renderer.resize(window.innerWidth, window.innerHeight);
    this.viewport.resize(window.innerWidth, window.innerHeight, WORLD_W, WORLD_H);
    this.fit();
    this.onZoom(true);
  }

  private onZoom(force = false) {
    const s = this.viewport.scale.x;
    const z = this.zoom;
    // Labels and icons keep a constant on-screen size (slightly growing as you zoom in).
    const k = (1 / s) * Math.min(1.35, 0.8 + z * 0.08);
    for (const l of this.labels) {
      l.text.scale.set(k * 0.5);
      l.text.position.set(l.x + l.ox * k, l.y + l.oy * k);
      const forced = l.feature && (this.lit.has(l.feature) || this.selected === l.feature);
      const twoNames = l.feature?.startsWith('country:') || l.feature === 'river:donau';   // two labels for one thing: never both by force
      l.text.visible = (!!forced && !twoNames) || (!this.isOff(l.feature) && z >= l.minZ && (l.maxZ === undefined || z <= l.maxZ));
      if (l.far && this.europeOff) l.text.visible = false;
      if (this.past && !this.keptInPast(l.feature) && !(l.feature && this.lit.has(l.feature))) l.text.visible = false;
    }
    for (const [id, node] of this.pointNodes) {
      const f = this.features.get(id)!;
      node.scale.set(k);
      if (this.past) {
        // Our own stops step aside where the film writes a name or puts a person.
        const [x, y] = f.at!;
        node.visible = f.kind === 'city' && this.keptInPast(id)
          && !this.pastAvoid.some((a) => Math.abs(x - a.at[0]) * s < a.w / 2 + 8 && (y - a.at[1]) * s > a.dy - 8 && (y - a.at[1]) * s < a.dy + a.h + 8);
        continue;
      }
      if (f.kind === 'confluence') {
        node.visible = this.lit.has(id) || this.selected === id || z >= 1.6;
      } else if (f.kind === 'capital') {
        node.visible = this.lit.has(id) || this.visited.has(id) || this.selected === id || z >= ((f.data as Country).level === 3 ? 0.42 : 0.28);
      } else if (f.kind === 'poi' || f.kind === 'peak') {
        // Icons come in levels (user, 12/24): trip stops and story places first, clue spots and
        // planned visits when zoomed in a little, everything else only when zoomed in more.
        const t = f.far ? 0.8 : f.kind === 'peak' ? 2.0 : [0, FAR_ZOOM, 1.5, 2.3][this.tierOf(id)];
        const show = this.lit.has(id) || this.visited.has(id) || this.selected === id || z >= t;
        node.visible = show;
        this.stylePoint(id, node);
      } else if (f.kind === 'animal') {
        node.visible = this.lit.has(id) || this.visited.has(id) || this.selected === id || z >= ((f.data as Animal).level === 1 ? FAR_ZOOM : 1.5);
        this.stylePoint(id, node);
      } else if (f.kind === 'city') {
        const rank = (f.data as { rank: number }).rank;
        node.visible = z < FAR_ZOOM ? id === 'city:berlin' || this.lit.has(id) : rank <= 2 || z >= (this.tales.has(id) ? 1.2 : 2.0) || this.lit.has(id);
      }
      if (this.isOff(id)) node.visible = false;
    }
    this.spreadIcons(s, k * s);
    this.declutter(s, k * s);
    if (force || Math.abs(s / this.lastStrokeScale - 1) > 0.12) {
      this.lastStrokeScale = s;
      this.redrawStates();
      this.redrawWater();
      this.redrawLit();
      this.redrawRoute();
    }
  }

  private tierCache?: Map<string, number>;
  /** 1 = trip stops and places with a full story, 2 = clue spots and planned visits, 3 = the rest. */
  tierOf(id: string): number {
    if (!this.tierCache) {
      const trip = new Set(JSON.stringify(TRIP).match(/poi:[a-z-]+/g) ?? []);
      const clues = new Set(JSON.stringify(CLUES).match(/poi:[a-z-]+/g) ?? []);
      this.tierCache = new Map();
      for (const [fid, f] of this.features) {
        if (f.kind !== 'poi') continue;
        this.tierCache.set(fid, trip.has(fid) || this.tales.has(fid) ? 1 : clues.has(fid) || !f.optional ? 2 : 3);
      }
    }
    return this.tierCache.get(id) ?? 3;
  }

  private leaders?: Graphics;
  /**
   * Keep place icons from sitting on each other (user, 12/24: the Rhine was a pile of icons).
   * In rank order, an icon that would overlap one already placed moves sideways (right, left,
   * then diagonals, then further out) with a thin line back to its true spot. If there is no
   * room even then, a lower-level icon waits until the child zooms in. Lit, visited and
   * selected places always show. City dots stay where they are and count as obstacles.
   */
  private spreadIcons(s: number, m: number) {
    if (!this.leaders) { this.leaders = new Graphics(); this.layers.places.addChildAt(this.leaders, 0); }
    const g = this.leaders; g.clear();
    type C = { x: number; y: number; r: number };
    const placed: C[] = [];
    const rects: { x0: number; y0: number; x1: number; y1: number }[] = [];
    const free = (x: number, y: number, r: number) => placed.every((o) => Math.hypot(o.x - x, o.y - y) >= o.r + r + 3)
      && rects.every((q) => x + r < q.x0 || x - r > q.x1 || y + r < q.y0 || y - r > q.y1);
    // Names of the big cities keep their place: icons move out of their way.
    for (const l of this.labels) {
      const f = l.feature ? this.features.get(l.feature) : undefined;
      if (!l.text.visible || f?.kind !== 'city' || (f.data as { rank: number }).rank > 1) continue;
      const w = l.text.width * s, h = l.text.height * s, cx = (l.x + l.ox * m / s) * s, cy = (l.y + l.oy * m / s) * s;
      rects.push({ x0: cx - w / 2, y0: cy, x1: cx + w / 2, y1: cy + h });
    }
    const items: { id: string; node: Container; rank: number; r: number; fixed: boolean }[] = [];
    for (const [id, node] of this.pointNodes) {
      const f = this.features.get(id)!;
      node.position.set(...f.at!);
      if (!node.visible) continue;
      if (f.kind === 'capital') continue;
      if (f.kind === 'city') {
        // Only the big ring markers of our own stops push icons away; a small city dot may sit under an icon.
        if ((f.data as { rank: number }).rank === 1) placed.push({ x: f.at![0] * s, y: f.at![1] * s, r: 14 * m });
        continue;
      }
      const forced = this.lit.has(id) || this.visited.has(id) || this.selected === id;
      const rank = (forced ? 1000 : 0) + (f.kind === 'poi' ? 400 - this.tierOf(id) * 100 + (this.tales.has(id) ? 20 : 0) : f.kind === 'animal' ? 520 - (f.data as Animal).level * 40 : f.kind === 'peak' ? 50 : 40);
      items.push({ id, node, rank, r: Number(node.label) * 0.62 * m, fixed: f.kind !== 'poi' });
    }
    items.sort((a, b) => b.rank - a.rank);
    const dirs: [number, number][] = [[1, 0], [-1, 0], [0.7, -0.75], [-0.7, -0.75], [0.7, 0.75], [-0.7, 0.75], [0, -1], [0, 1]];
    for (const it of items) {
      const f = this.features.get(it.id)!;
      const x0 = f.at![0] * s, y0 = f.at![1] * s;
      let spot: [number, number] | undefined = free(x0, y0, it.r) ? [x0, y0] : undefined;
      // Water drops (confluences) and peaks belong exactly where they are: never moved, never a line;
      // if there is no room they wait for more zoom. Places move only as far as needed, and only
      // when zoomed in enough; every zoom starts again from the true spots.
      const z = this.zoom;
      const tier = this.tierOf(it.id);
      // Less important places don't get pushed around: they simply wait until there is room.
      const rings = it.fixed || z < 1.3 || (tier >= 2 && z < 2.5) || (tier === 3 && z < 4) ? [] : z < 2.5 ? [1.2] : [1.2, 2.2, 3.6, 5];
      for (const ring of rings) {
        if (spot) break;
        for (const [dx, dy] of dirs) {
          const x = x0 + dx * it.r * ring, y = y0 + dy * it.r * ring;
          if (free(x, y, it.r)) { spot = [x, y]; break; }
        }
      }
      if (!spot && it.rank >= 1000) spot = it.fixed ? [x0, y0] : [x0 + it.r * 2.2, y0];
      if (!spot) { it.node.visible = false; continue; }
      placed.push({ x: spot[0], y: spot[1], r: it.r });
      it.node.position.set(spot[0] / s, spot[1] / s);
      if (Math.hypot(spot[0] - x0, spot[1] - y0) > it.r * 1.5) {
        g.moveTo(x0 / s, y0 / s).lineTo(spot[0] / s, spot[1] / s).stroke({ width: 1.6 / s, color: 0x8a7a5c, alpha: 0.8 });
        g.circle(x0 / s, y0 / s, 3 / s).fill({ color: 0x8a7a5c });
      }
    }
  }

  /** Priority of a label when two would overlap: higher wins, the other moves or hides. */
  private labelRank(l: Label): number {
    const id = l.feature ?? '';
    let r = 5;
    const f = this.features.get(id);
    if (f?.kind === 'city') r = [0, 100, 80, 60][(f.data as { rank: number }).rank] ?? 60;
    else if (f?.kind === 'poi') r = this.tales.has(id) ? 58 : 50;
    else if (f?.kind === 'animal') r = 59;
    else if (f?.kind === 'country') r = [0, 88, 78, 45][(f.data as Country).level];
    else if (f?.kind === 'capital') r = [0, 70, 65, 40][(f.data as Country).level];
    else if (f?.kind === 'sea') r = (f.data as Sea).lake ? 32 : 72;
    else if (f?.kind === 'river') r = 35;
    else if (f?.kind === 'canal') r = 33;
    else if (f?.kind === 'road') r = 34;
    else if (f?.kind === 'mountain') r = 30;
    else if (f?.kind === 'peak') r = 25;
    else if (f?.kind === 'state') r = 10;
    if (this.selected === id) r += 2000;
    else if (this.lit.has(id)) r += 1000;
    return r;
  }

  /**
   * Keep map labels from sitting on top of each other or on a place icon.
   * Works in screen pixels (labels have a fixed on-screen size): labels are placed by rank;
   * a point label tries below, above, right and left of its point, and hides if all four collide.
   * Selected or lit labels always show.
   */
  private declutter(s: number, m: number) {
    type R = { x0: number; y0: number; x1: number; y1: number; f?: string; icon?: boolean };
    const placed: R[] = [];
    const hit = (r: R, area = false) => placed.some((o) => o.f !== r.f && !(area && o.icon) && r.x0 < o.x1 && r.x1 > o.x0 && r.y0 < o.y1 && r.y1 > o.y0);
    if (this.past) for (const a of this.pastAvoid) placed.push({ x0: a.at[0] * s - a.w / 2, x1: a.at[0] * s + a.w / 2, y0: a.at[1] * s + a.dy, y1: a.at[1] * s + a.dy + a.h });
    // Visible place icons are obstacles for every label but their own.
    for (const [id, node] of this.pointNodes) {
      if (!node.visible) continue;
      const f = this.features.get(id)!;
      const rad = f.kind === 'city' || f.kind === 'capital' ? 8 * m : Number(node.label) * 0.62 * m;
      const x = node.position.x * s, y = node.position.y * s;
      placed.push({ x0: x - rad, y0: y - rad, x1: x + rad, y1: y + rad, f: id, icon: true });
    }
    const vis = this.labels.filter((l) => l.text.visible).map((l) => ({ l, rank: this.labelRank(l) }));
    vis.sort((a, b) => b.rank - a.rank);
    const pad = 2;
    for (const { l, rank } of vis) {
      const t = l.text;
      const w = t.width * s, h = t.height * s;
      const node = l.feature ? this.pointNodes.get(l.feature) : undefined;
      if (node && !node.visible && rank < 1000) { t.visible = false; continue; }
      const px = (node ? node.position.x : l.x) * s, py = (node ? node.position.y : l.y) * s;
      // Candidate top-centre positions in screen pixels.
      const cands: [number, number][] = [[px + l.ox * m, py + l.oy * m]];
      if (node && l.ox === 0 && l.oy > 0) {
        const f = this.features.get(l.feature!)!;
        const rad = f.kind === 'city' || f.kind === 'capital' ? 8 * m : Number(node.label) * 0.62 * m;
        cands.push([px, py - rad - h - 2], [px + rad + 4 + w / 2, py - h / 2], [px - rad - 4 - w / 2, py - h / 2]);
      }
      // State and country names are area labels: they may cross a small icon, and can slide up or down a little.
      const area = ['state', 'country'].includes(this.features.get(l.feature ?? '')?.kind ?? '');
      if (area) cands.push([cands[0][0], cands[0][1] - h * 0.9], [cands[0][0], cands[0][1] + h * 0.9]);
      let chosen: [number, number] | undefined;
      for (const [cx, cy] of cands) {
        const r: R = { x0: cx - w / 2 - pad, y0: cy - pad, x1: cx + w / 2 + pad, y1: cy + h + pad, f: l.feature };
        if (!hit(r, area)) { chosen = [cx, cy]; placed.push(r); break; }
      }
      if (!chosen && rank >= 1000) {
        chosen = cands[0];
        placed.push({ x0: chosen[0] - w / 2, y0: chosen[1], x1: chosen[0] + w / 2, y1: chosen[1] + h, f: l.feature });
      }
      if (chosen) t.position.set(chosen[0] / s, chosen[1] / s);
      else t.visible = false;
    }
  }

  private stylePoint(id: string, node: Container) {
    const f = this.features.get(id)!;
    const size = Number(node.label);
    const disc = node.getChildByLabel('disc') as Graphics;
    const badge = node.getChildByLabel('badge') as Text;
    const done = !f.optional || this.visited.has(id) || this.lit.has(id);
    disc.clear();
    disc.circle(0, 0, size * 0.62).fill({ color: done ? 0xffffff : 0xdedede, alpha: 0.92 })
      .stroke({ width: this.visited.has(id) ? 3.5 : 2, color: this.visited.has(id) ? COLORS.gold : this.selected === id ? COLORS.gold : 0x9a8a70 });
    node.children[1].alpha = done ? 1 : 0.45;
    badge.visible = this.withPhotos.has(id);
  }

  refreshPoints() { this.onZoom(true); }

  // ---------- highlight / selection ----------

  highlight(id: string, pulse = true) {
    const f = this.features.get(id);
    if (!f) return;
    this.lit.add(id);
    if (pulse) {
      const [x, y] = this.anchorOf(f);
      const g = this.layers.fx.addChild(new Graphics());
      this.pulses.push({ g, t: 0, x, y });
    }
    this.onZoom(true);
  }

  clearLit() { this.lit.clear(); this.onZoom(true); }

  select(id: string | null) {
    this.selected = id;
    this.onZoom(true);
  }

  private redrawLit() {
    this.drawHome();
    const g = this.litGfx;
    const s = this.viewport.scale.x;
    g.clear();
    for (const id of this.lit) {
      const f = this.features.get(id)!;
      if (f.kind === 'river' || f.kind === 'canal' || f.kind === 'road') {
        for (const l of [...f.lines!, ...(f.farLines ?? [])]) {
          g.poly(l, false).stroke({ width: Math.max(10, 12 / s), color: 0x9fd8ff, alpha: 0.55, cap: 'round', join: 'round' });
          g.poly(l, false).stroke({ width: Math.max(4, 5 / s), color: COLORS.riverLit, cap: 'round', join: 'round' });
        }
      } else if (f.kind === 'mountain') {
        g.poly(f.lines![0], false).stroke({ width: 40, color: COLORS.gold, alpha: 0.35, cap: 'round', join: 'round' });
      } else if (f.kind === 'state' || f.kind === 'country') {
        for (const r of f.rings!) g.poly(r).stroke({ width: Math.max(3, 4 / s), color: COLORS.gold, alpha: 0.9 });
      }
    }
    if (this.selected) {
      const f = this.features.get(this.selected);
      if (f?.kind === 'river') {
        const down = downstream(f.id.slice(6)).slice(1);
        for (const d of down) for (const l of this.riverLines(d)) g.poly(l, false).stroke({ width: Math.max(4, 6 / s), color: COLORS.gold, alpha: 0.4, cap: 'round' });
        for (const l of this.riverLines(f.id.slice(6))) g.poly(l, false).stroke({ width: Math.max(6, 8 / s), color: COLORS.gold, alpha: 0.8, cap: 'round' });
      }
      if (f?.kind === 'country') for (const r of f.rings!) g.poly(r).stroke({ width: Math.max(4, 4 / s), color: COLORS.gold, join: 'round' });
      if (f?.kind === 'canal' || f?.kind === 'road') g.poly(f.lines![0], false).stroke({ width: Math.max(6, 8 / s), color: COLORS.gold, alpha: 0.8, cap: 'round' });
      if (f?.kind === 'mountain') g.poly(f.lines![0], false).stroke({ width: 44, color: COLORS.gold, alpha: 0.45, cap: 'round', join: 'round' });
    }
  }

  private riverLines(id: string) { const f = this.features.get('river:' + id); return f ? [...f.lines!, ...(f.farLines ?? [])] : []; }
  /** Points that show where a river goes in the end: its own course and everything after it. */
  courseOf(id: string): [number, number][] {
    const out: [number, number][] = [];
    for (const d of downstream(id)) for (const l of this.riverLines(d)) for (let i = 0; i < l.length; i += 8) out.push([l[i], l[i + 1]]);
    return out;
  }

  anchorOf(f: MapFeature): [number, number] {
    if (f.at) return f.at;
    if (f.lines) { const l = f.lines.reduce((a, b) => (b.length > a.length ? b : a)); const i = Math.floor(l.length / 4) * 2; return [l[i], l[i + 1]]; }
    if (f.rings) return centroid(f.rings.reduce((a, b) => (b.length > a.length ? b : a)));
    return [0, 0];
  }

  // ---------- route ----------

  setRoute(path: LonLat[], progress: number) {
    this.route = { pts: projectLine(path), progress };
    this.redrawRoute();
  }
  setRouteProgress(progress: number) {
    if (!this.route) return;
    this.route.progress = progress;
    this.redrawRoute();
  }
  private redrawRoute() {
    const g = this.routeGfx;
    g.clear();
    if (!this.route) return;
    const s = this.viewport.scale.x;
    const { pts, progress } = this.route;
    g.poly(pts, false).stroke({ width: Math.max(5, 6 / s), color: 0xffffff, alpha: 0.9, cap: 'round', join: 'round' });
    // Dotted planned route.
    const step = Math.max(14, 16 / s);
    const total = polylineLength(pts);
    for (let d = 0; d < total; d += step) {
      const [x, y] = pointAt(pts, d / total);
      g.circle(x, y, Math.max(2, 2.4 / s)).fill({ color: 0xd9534f, alpha: 0.7 });
    }
    if (progress > 0) {
      const done = subPolyline(pts, progress);
      g.poly(done, false).stroke({ width: Math.max(6, 7 / s), color: 0xd9534f, cap: 'round', join: 'round' });
    }
  }

  // ---------- hit testing ----------

  private handleTap(x: number, y: number) {
    if (this.onTap?.(x, y)) return;
    const f = this.hitTest(x, y);
    this.onSelect(f);
  }

  hitTest(x: number, y: number): MapFeature | null {
    const s = this.viewport.scale.x;
    const px = (n: number) => n / s; // screen px -> world units
    const z = this.zoom;
    let best: MapFeature | null = null, bestD = Infinity;
    // Points first (icons sit on top).
    for (const [id, node] of this.pointNodes) {
      if (!node.visible) continue;
      const f = this.features.get(id)!;
      const d = Math.hypot(node.position.x - x, node.position.y - y);
      const r = px(z < FAR_ZOOM ? 16 : f.kind === 'city' ? 22 : 24);
      if (d < r && d < bestD) { best = f; bestD = d; }
    }
    if (best) return best;
    for (const f of this.features.values()) {
      if ((f.kind !== 'river' && f.kind !== 'canal' && f.kind !== 'road') || this.isOff(f.id)) continue;
      if (f.kind === 'river' && !this.riverShown(f.id.slice(6))) continue;
      for (const l of f.farLines && !this.europeOff ? [...f.lines!, ...f.farLines] : f.lines!) { const d = distToPolyline(l, x, y); if (d < px(z < FAR_ZOOM ? 8 : 14) && d < bestD) { best = f; bestD = d; } }
    }
    if (best) return best;
    for (const f of this.features.values()) {
      if (f.kind !== 'mountain' || this.isOff(f.id)) continue;
      const d = distToPolyline(f.lines![0], x, y);
      if (d < Math.max(20, px(z < FAR_ZOOM ? 7 : 12)) && d < bestD) { best = f; bestD = d; }
    }
    if (best) return best;
    // States: test in reverse draw order so Berlin/Bremen win over the state around them.
    const states = [...MAP.states].reverse();
    for (const s2 of states) {
      const f = this.features.get('state:' + s2.id)!;
      if (f.rings!.some((r) => pointInRing(r, x, y))) return z < FAR_ZOOM && !this.europeOff ? this.features.get('country:de')! : f;
    }
    if (this.europeOff) return null;
    for (const s2 of SEAS) if (s2.lake) { const f = this.features.get('sea:' + s2.id)!; if (Math.hypot(f.at![0] - x, f.at![1] - y) < px(24)) return f; }
    // Smallest first, so San Marino wins over Italy.
    for (const c of COUNTRIES_BY_SIZE) { const f = this.features.get('country:' + c.id); if (f?.rings!.some((r) => pointInRing(r, x, y))) return f; }
    for (const rings of this.euRings.values()) if (rings.some((r) => pointInRing(r, x, y))) return null;
    // Water: the nearest sea.
    let sea: MapFeature | null = null, seaD = 1800;
    for (const s2 of SEAS) if (!s2.lake) for (const p of [s2.at, ...(s2.spots ?? [])]) { const [sx, sy] = project(p), d = Math.hypot(sx - x, sy - y); if (d < seaD) { seaD = d; sea = this.features.get('sea:' + s2.id)!; } }
    return sea;
  }

  // ---------- animation ----------

  private tick(dt: number) {
    this.drawFlow(dt);
    for (const p of this.pulses) {
      p.t += dt / 1000;
      const k = p.t / 1.4;
      const s = this.viewport.scale.x;
      p.g.clear();
      for (let i = 0; i < 2; i++) {
        const kk = k - i * 0.25;
        if (kk <= 0 || kk >= 1) continue;
        p.g.circle(p.x, p.y, (14 + 70 * kk) / s).stroke({ width: 5 / s, color: COLORS.gold, alpha: 1 - kk });
      }
    }
    this.pulses = this.pulses.filter((p) => { if (p.t > 1.8) { p.g.destroy(); return false; } return true; });
  }

  /** Smoothly fly the camera. */
  flyTo(x: number, y: number, zoom?: number, time = 1200) {
    this.viewport.animate({
      position: { x, y },
      scale: zoom ? this.fitScale * zoom : undefined,
      time,
      ease: 'easeInOutSine',
      removeOnInterrupt: true,
      callbackOnComplete: () => this.onZoom(true),
    });
  }

  addFx<T extends Container>(c: T): T { return this.layers.fx.addChild(c); }
  get scale() { return this.viewport.scale.x; }
}

const COUNTRIES_BY_SIZE = [...COUNTRIES].sort((a, b) => (EU.countries[a.shape]?.flat(2).length ?? 0) - (EU.countries[b.shape]?.flat(2).length ?? 0));

// ---------- geometry helpers ----------

function countryAt(x: number, y: number, features: Map<string, MapFeature>) {
  return [GERMANY, ...COUNTRIES].find((c) => features.get('country:' + c.id)?.rings!.some((r) => pointInRing(r, x, y)))?.id;
}
function reversePts(l: number[]): number[] {
  const o: number[] = [];
  for (let i = l.length - 2; i >= 0; i -= 2) o.push(l[i], l[i + 1]);
  return o;
}

function centroid(r: number[]): [number, number] {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0; i < r.length; i += 2) {
    const j = (i + 2) % r.length;
    const f = r[i] * r[j + 1] - r[j] * r[i + 1];
    a += f; cx += (r[i] + r[j]) * f; cy += (r[i + 1] + r[j + 1]) * f;
  }
  a *= 0.5;
  return a ? [cx / (6 * a), cy / (6 * a)] : [r[0], r[1]];
}
function pointInRing(r: number[], x: number, y: number) {
  let inside = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    const xi = r[i], yi = r[i + 1], xj = r[j], yj = r[j + 1];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function distToPolyline(l: number[], x: number, y: number) {
  let best = Infinity;
  for (let i = 0; i < l.length - 2; i += 2) {
    const ax = l[i], ay = l[i + 1], bx = l[i + 2], by = l[i + 3];
    const dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(ax + t * dx - x, ay + t * dy - y));
  }
  return best;
}
export function polylineLength(l: number[]) {
  let d = 0;
  for (let i = 0; i < l.length - 2; i += 2) d += Math.hypot(l[i + 2] - l[i], l[i + 3] - l[i + 1]);
  return d;
}
export function pointAt(l: number[], t: number): [number, number] {
  const total = polylineLength(l);
  let target = Math.max(0, Math.min(1, t)) * total;
  for (let i = 0; i < l.length - 2; i += 2) {
    const seg = Math.hypot(l[i + 2] - l[i], l[i + 3] - l[i + 1]);
    if (target <= seg) { const k = seg ? target / seg : 0; return [l[i] + (l[i + 2] - l[i]) * k, l[i + 1] + (l[i + 3] - l[i + 1]) * k]; }
    target -= seg;
  }
  return [l[l.length - 2], l[l.length - 1]];
}
function subPolyline(l: number[], t: number) {
  const total = polylineLength(l);
  let target = t * total;
  const out = [l[0], l[1]];
  for (let i = 0; i < l.length - 2; i += 2) {
    const seg = Math.hypot(l[i + 2] - l[i], l[i + 3] - l[i + 1]);
    if (target <= seg) { const k = seg ? target / seg : 0; out.push(l[i] + (l[i + 2] - l[i]) * k, l[i + 1] + (l[i + 3] - l[i + 1]) * k); return out; }
    out.push(l[i + 2], l[i + 3]);
    target -= seg;
  }
  return out;
}
function triangle(g: Graphics, x: number, y: number, s: number) {
  g.poly([x - s, y + s * 0.6, x, y - s * 0.9, x + s, y + s * 0.6]).fill({ color: 0x9c7b4f, alpha: 0.75 });
  g.poly([x - s * 0.35, y - s * 0.38, x, y - s * 0.9, x + s * 0.35, y - s * 0.38]).fill({ color: 0xffffff, alpha: 0.9 });
}
function brighten(c: number) {
  const r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255;
  const m = (v: number) => Math.round(v + (255 - v) * 0.15);
  // Warm gold tint for lit states.
  return (m(Math.min(255, r + 12)) << 16) | (m(g) << 8) | Math.round(b * 0.82);
}
