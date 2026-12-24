// The past, drawn as a layer on the main map: old countries in crayon between today's states and
// the mountains and rivers, so the child still sees the same map underneath.
// It only draws what it is told (ui/historyFilm.ts computes every moment); it has no clock.
import { Container, Graphics, Text, Texture, type FillInput } from 'pixi.js';
import raw from '../data/history.json';
import mapData from '../data/map.json';
import { projectLine } from './projection';
import type { MapView } from './MapView';

interface Raw { extra: number[][][]; regions: Record<string, { b: number[]; r: number[][] }>; rivers: Record<string, number[]>; patches: number[][] }
export const DATA = raw as unknown as Raw;

const NEIGHBOUR = 0xf4efe2, NEIGHBOUR_LINE = 0xd8cfb8, RIVER = 0x4a9fd8, INK = 0x4a3418;
const PATCH_COLORS = [0xe9a08f, 0xefc254, 0x8fbf7d, 0x8cc8e4, 0xb79bd0, 0xee9a52, 0xf0b7c2, 0xb7cc5c, 0x7fb3c9, 0xd8bd8f];
const PATCH_GROUPS = 25;

/** One coloured piece. p = how much of it is painted (0..1), dir = crayon direction in degrees,
 *  child = coloured by the child, so it lies on top of the white waiting pieces. */
export interface Piece { region: string; color: string; p: number; dir: number; alpha: number; child?: boolean }
/** A small lamp for a work of art. on = how bright (0..1), pop = age in seconds; slot = its corner around the town. */
export interface Lamp { x: number; y: number; slot: number; color: number; on: number; pop: number }
/** A line from one place to another; p = how much of it is drawn, strong = belongs to this moment. */
export interface Link { a: [number, number]; b: [number, number]; color: number; p: number; on: number; strong: boolean }
export const LAMP_OFFSET = 11;   // px on screen
export const SLOTS: [number, number][] = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
export interface Moment {
  paper: number;                      // 0 = today's map, 1 = blank paper over today's states
  pieces: Piece[];
  patches: { p: number; alpha: number };
  hints: string[];                    // pieces waiting to be coloured
  trails: [number, number][][];       // dotted ways behind walking people
  front: [number, number][] | null;   // the trenches
  now: number;                        // ms, only for things that breathe or travel
  areas?: { pts: [number, number][]; color: string; p: number }[];   // soft patches, fading in with p
  lamps?: Lamp[];
  links?: Link[];
}

const pointIn = (r: number[], x: number, y: number) => {
  let inside = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    if ((r[i + 1] > y) !== (r[j + 1] > y) && x < ((r[j] - r[i]) * (y - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) inside = !inside;
  }
  return inside;
};
/** Even-odd test over all rings, so lakes and enclaves are not part of the piece. */
export const inRegion = (id: string, x: number, y: number) => {
  const { b, r } = DATA.regions[id];
  return x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3] && r.filter((ring) => pointIn(ring, x, y)).length % 2 === 1;
};

/** Outer rings with their holes (a ring inside an odd number of others is a hole). */
const shapes = new Map<string, { outer: number[]; holes: number[][] }[]>();
function shapeOf(id: string) {
  let s = shapes.get(id);
  if (!s) {
    const rings = DATA.regions[id].r;
    const parents = rings.map((r, i) => rings.filter((o, j) => j !== i && o.length > 6 && pointIn(o, r[0], r[1])));
    s = rings.filter((_, i) => parents[i].length % 2 === 0).map((outer) => ({ outer, holes: rings.filter((_, i) => parents[i].length % 2 === 1 && parents[i].includes(outer)) }));
    shapes.set(id, s);
  }
  return s;
}
function fillRegion(g: Graphics, id: string, style: FillInput) {
  for (const { outer, holes } of shapeOf(id)) {
    g.poly(outer).fill(style);
    if (holes.length) { for (const h of holes) g.poly(h); g.cut(); }
  }
}
const strokeRegion = (g: Graphics, id: string, width: number, color: number | string, alpha = 1) => {
  for (const r of DATA.regions[id].r) g.poly(r);
  g.stroke({ width, color, alpha, join: 'round' });
};

/** Diagonal crayon strokes, light and dark, repeating without a seam. */
function crayonTexture() {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 128;
  const c = tile.getContext('2d')!;
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 60; n++) {
    const o = rnd() * 256 - 128;
    c.strokeStyle = n % 3 ? `rgba(255,255,255,${0.07 + rnd() * 0.16})` : `rgba(60,40,20,${0.03 + rnd() * 0.05})`;
    c.lineWidth = 0.8 + rnd() * 2.6;
    for (const d of [-128, 0, 128]) { c.beginPath(); c.moveTo(o + d, 128); c.lineTo(o + d + 128, 0); c.stroke(); }
  }
  const t = Texture.from(tile);
  t.source.style.addressMode = 'repeat';
  t.source.style.update();
  return t;
}

interface Node { box: Container; stroke: Graphics; mask: Graphics; strokeAt: number; region: string }

export class HistoryLayer {
  private map: MapView;
  private under = new Container();
  private over = new Container();
  private paper = new Graphics();
  private pieces = new Container();
  private coloured = new Container();
  private patchBox = new Container();
  private patchGroups: Graphics[] = [];
  private patchEdge = new Graphics();
  private patchEdgeAt = 0;
  private hints = new Container();
  private areas = new Graphics();
  private marks = new Graphics();
  private oldLinks = new Graphics();
  private oldLinksSig = '';
  private freshLinks = new Graphics();
  private lamps = new Graphics();
  private crayons: Text[] = [];
  private nodes = new Map<string, Node>();
  private hintNodes = new Map<string, { box: Container; edge: Graphics; at: number }>();
  private order = '';
  private crayon = crayonTexture();

  constructor(map: MapView) {
    this.map = map;
    // Countries and rivers the main map doesn't have, for the wide views.
    const extra = new Graphics();
    for (const country of DATA.extra) for (const r of country) extra.poly(r).fill(NEIGHBOUR).stroke({ width: 2, color: NEIGHBOUR_LINE });
    for (const poly of (mapData as unknown as { germany: number[][][][] }).germany) this.paper.poly(projectLine(poly[0])).fill(NEIGHBOUR);
    const rivers = new Graphics();
    for (const r of Object.values(DATA.rivers)) rivers.poly(r, false).stroke({ width: 5, color: RIVER, alpha: 0.8, cap: 'round', join: 'round' });
    this.under.addChild(extra, this.paper, this.pieces, this.patchBox, this.hints, this.coloured, this.areas, rivers);
    this.over.addChild(this.marks, this.oldLinks, this.freshLinks, this.lamps);
    for (const c of [this.under, this.over]) c.eventMode = 'none';
    map.historyLayers.under.addChild(this.under);
    map.historyLayers.over.addChild(this.over);
  }

  destroy() {
    for (const n of this.nodes.values()) n.box.destroy({ children: true });
    this.under.destroy({ children: true });
    this.over.destroy({ children: true });
    this.crayon.destroy(true);
  }

  private node(key: string, region: string, color: string): Node {
    let n = this.nodes.get(key);
    if (!n) {
      const box = new Container(), fill = new Graphics(), stroke = new Graphics(), mask = new Graphics();
      fillRegion(fill, region, { color });
      fillRegion(fill, region, { texture: this.crayon, textureSpace: 'global' });
      box.addChild(fill, stroke, mask);
      mask.visible = false;
      n = { box, stroke, mask, strokeAt: 0, region };
      this.nodes.set(key, n);
    }
    return n;
  }

  /** Jagged front edge of the crayon; returns where the crayon is. */
  private sweep(g: Graphics, b: number[], p: number, dir: number): [number, number] {
    const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, r = Math.hypot(b[2] - b[0], b[3] - b[1]) / 2 + 20;
    const n = 16, front = -r + 2 * r * p * 1.12, jag = r * 0.16, a = (dir * Math.PI) / 180, cos = Math.cos(a), sin = Math.sin(a);
    const at = (x: number, y: number): [number, number] => [cx + x * cos - y * sin, cy + x * sin + y * cos];
    const pts = [...at(-r - jag, -r)];
    for (let k = 0; k <= n; k++) pts.push(...at(front - (k % 2 ? jag : 0), -r + (2 * r * k) / n));
    pts.push(...at(-r - jag, r));
    g.clear().poly(pts).fill(0xffffff);
    return at(front - jag, Math.sin(p * 26) * r * 0.42);
  }

  draw(m: Moment) {
    const s = this.map.scale;
    // Lines keep their width on screen; they are only rebuilt when the zoom changed enough to see it.
    const bucket = 1.2 ** Math.round(Math.log(s) / Math.log(1.2));
    this.paper.alpha = 0.88 * m.paper;
    this.paper.visible = m.paper > 0;

    const seen = new Map<string, number>(), used: { n: Node; child?: boolean }[] = [];
    let held = 0;
    const order: string[] = [];
    for (const q of m.pieces) {
      if (q.p <= 0 || q.alpha <= 0) continue;
      const base = `${q.region}|${q.color}`, count = seen.get(base) ?? 0;
      seen.set(base, count + 1);
      const key = `${base}|${count}`, n = this.node(key, q.region, q.color);
      order.push(key + (q.child ? '!' : '')); used.push({ n, child: q.child });
      n.box.alpha = 0.9 * q.alpha;
      if (n.strokeAt !== bucket) { n.strokeAt = bucket; n.stroke.clear(); strokeRegion(n.stroke, q.region, 2.2 / bucket, INK, 0.62); }
      const partly = q.p < 0.999;
      n.stroke.visible = !partly;
      n.mask.visible = partly;
      n.box.mask = partly ? n.mask : null;
      if (partly) {
        const b = DATA.regions[q.region].b, [x, y] = this.sweep(n.mask, b, q.p, q.dir);
        if (Math.hypot(b[2] - b[0], b[3] - b[1]) * s > 60) this.crayonAt(held++, x, y, s);
      }
    }
    const sig = order.join();
    if (sig !== this.order) {
      this.order = sig;
      this.pieces.removeChildren(); this.coloured.removeChildren();
      for (const { n, child } of used) (child ? this.coloured : this.pieces).addChild(n.box);
    }
    for (let k = held; k < this.crayons.length; k++) this.crayons[k].visible = false;

    this.drawPatches(m.patches.p, m.patches.alpha, bucket);
    this.drawHints(m.hints, m.now, bucket);

    this.areas.clear();
    for (const a of m.areas ?? []) {
      // Through the middles of the sides, with the corners as handles: a smooth blob.
      const n = a.pts.length, mid = (k: number): [number, number] => [(a.pts[k % n][0] + a.pts[(k + 1) % n][0]) / 2, (a.pts[k % n][1] + a.pts[(k + 1) % n][1]) / 2];
      this.areas.moveTo(...mid(0));
      for (let k = 1; k <= n; k++) this.areas.quadraticCurveTo(...a.pts[k % n], ...mid(k));
      this.areas.closePath().fill({ color: a.color, alpha: 0.42 * a.p }).stroke({ width: 3 / s, color: a.color, alpha: 0.85 * a.p });
    }
    const g = this.marks.clear();
    for (const way of m.trails) dots(way, 11 / s, (x, y) => g.circle(x, y, 3 / s));
    if (m.trails.length) g.fill({ color: 0x7a3020, alpha: 0.85 });
    this.drawLamps(m.lamps ?? [], m.links ?? [], m.now, s, bucket);
    if (m.front && m.front.length > 1) {
      g.poly(m.front.flat(), false).stroke({ width: 11 / s, color: 0x6d5233, cap: 'round', join: 'round' });
      dots(m.front, 13 / s, (x, y) => g.circle(x, y, 2.6 / s));
      g.fill(0xd9c39a);
    }
  }

  /** Lamps and lines of the film about the arts. */
  private drawLamps(lamps: Lamp[], links: Link[], now: number, s: number, bucket: number) {
    const old = links.filter((l) => !l.strong), sig = old.map((l) => `${l.a}${l.b}${l.color}`).join() + bucket;
    if (sig !== this.oldLinksSig) {
      this.oldLinksSig = sig;
      this.oldLinks.clear();
      for (const l of old) this.oldLinks.poly(arc(l.a, l.b, 1), false).stroke({ width: 2.6 / bucket, color: l.color, cap: 'round', join: 'round' });
    }
    this.oldLinks.alpha = 0.32 * (old[0]?.on ?? 1);
    const f = this.freshLinks.clear();
    for (const l of links) {
      if (!l.strong || l.p <= 0) continue;
      const pts = arc(l.a, l.b, l.p);
      f.poly(pts, false).stroke({ width: 9 / s, color: 0xffffff, alpha: 0.75 * l.on, cap: 'round', join: 'round' });
      f.poly(pts, false).stroke({ width: 5 / s, color: l.color, alpha: l.on, cap: 'round', join: 'round' });
      // Sparks run from the giver to the receiver.
      const n = pts.length / 2 - 1;
      for (let k = 0; k < 3; k++) {
        const at = (((now / 1600 + k / 3) % 1) * n), i = Math.floor(at), q = at - i;
        const x = pts[i * 2] + (pts[Math.min(n, i + 1) * 2] - pts[i * 2]) * q, y = pts[i * 2 + 1] + (pts[Math.min(n, i + 1) * 2 + 1] - pts[i * 2 + 1]) * q;
        f.circle(x, y, 5.5 / s).fill({ color: 0xfff3b0, alpha: l.on }).stroke({ width: 1.6 / s, color: l.color, alpha: l.on });
      }
    }
    const g = this.lamps.clear();
    for (const l of lamps) {
      const [dx, dy] = SLOTS[l.slot], x = l.x + (dx * LAMP_OFFSET) / s, y = l.y + (dy * LAMP_OFFSET) / s;
      const grow = Math.min(1, l.pop / 0.4), burst = l.pop < 1.4 ? l.pop / 1.4 : 1;
      if (grow <= 0) continue;
      const breathe = 1 + 0.08 * Math.sin(now / 500 + l.x);
      if (l.on > 0.25) {
        g.circle(x, y, (34 * breathe) / s).fill({ color: 0xffe9a0, alpha: 0.22 * l.on * grow });
        g.circle(x, y, (20 * breathe) / s).fill({ color: 0xffdf70, alpha: 0.42 * l.on * grow });
      }
      if (burst < 1) g.circle(x, y, (12 + 46 * burst) / s).stroke({ width: 4 / s, color: 0xf4b400, alpha: 1 - burst });
      g.circle(x, y, (9.5 * (grow + 0.5 * Math.sin(Math.PI * grow))) / s).fill(mix(0x9a948a, l.color, l.on)).stroke({ width: 2.2 / s, color: mix(0xcfc9bd, 0xffffff, l.on) });
    }
  }

  private crayonAt(k: number, x: number, y: number, s: number) {
    let t = this.crayons[k];
    if (!t) {
      t = this.over.addChild(new Text({ text: '🖍️', style: { fontSize: 68 }, resolution: 1 }));
      t.anchor.set(0.1, 0.9);
      this.crayons[k] = t;
    }
    t.visible = true;
    t.position.set(x, y);
    t.scale.set(0.5 / s);
  }

  /** The "hundreds of pieces" of the Holy Roman Empire: they pop up group by group. */
  private drawPatches(p: number, alpha: number, bucket: number) {
    const on = p > 0 && alpha > 0;
    this.patchBox.visible = on;
    if (!on) return;
    if (!this.patchGroups.length) {
      const inner = new Container(), mask = new Graphics(), grain = new Graphics();
      fillRegion(mask, 'hre', { color: 0xffffff });
      this.patchGroups = Array.from({ length: PATCH_GROUPS }, () => inner.addChild(new Graphics()));
      DATA.patches.forEach((ring, k) => {
        this.patchGroups[(k * 37) % PATCH_GROUPS].poly(ring).fill(PATCH_COLORS[(k * 7 + (k >> 3)) % PATCH_COLORS.length]).stroke({ width: 2.4, color: INK, alpha: 0.5 });
      });
      fillRegion(grain, 'hre', { texture: this.crayon, textureSpace: 'global' });
      inner.addChild(grain);
      inner.mask = mask;
      this.patchBox.addChild(mask, inner, this.patchEdge);
    }
    if (this.patchEdgeAt !== bucket) { this.patchEdgeAt = bucket; this.patchEdge.clear(); strokeRegion(this.patchEdge, 'hre', 3 / bucket, INK, 0.7); }
    this.patchBox.alpha = alpha * 0.93;
    this.patchEdge.alpha = Math.min(1, p * 2);
    this.patchGroups.forEach((g, k) => { g.alpha = Math.max(0, Math.min(1, p * 5 - (k * 4) / PATCH_GROUPS)); });
  }

  /** A piece waiting to be coloured: white with a breathing orange edge. */
  private drawHints(ids: string[], now: number, bucket: number) {
    for (const [id, h] of this.hintNodes) h.box.visible = ids.includes(id);
    for (const id of ids) {
      let h = this.hintNodes.get(id);
      if (!h) {
        const box = this.hints.addChild(new Container()), fill = new Graphics(), edge = new Graphics();
        fillRegion(fill, id, { color: 0xfffdf6, alpha: 0.95 });
        box.addChild(fill, edge);
        h = { box, edge, at: 0 };
        this.hintNodes.set(id, h);
      }
      if (h.at !== bucket) { h.at = bucket; h.edge.clear(); strokeRegion(h.edge, id, 3.2 / bucket, 0xc0762a); }
      h.edge.alpha = 0.7 + 0.3 * Math.sin(now / 260);
    }
  }
}

function dots(pts: [number, number][], gap: number, put: (x: number, y: number) => void) {
  let next = 0;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], len = Math.hypot(bx - ax, by - ay);
    for (; next <= len; next += gap) put(ax + ((bx - ax) * next) / len, ay + ((by - ay) * next) / len);
    next -= len;
  }
}

/** The first part (p) of a gently bent line from a to b. */
function arc(a: [number, number], b: [number, number], p: number): number[] {
  const dx = b[0] - a[0], dy = b[1] - a[1], side = dx >= 0 ? 1 : -1;   // always bends upwards
  const cx = (a[0] + b[0]) / 2 + dy * 0.22 * side, cy = (a[1] + b[1]) / 2 - dx * 0.22 * side;
  const pts: number[] = [], n = 24;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * p, u = 1 - t;
    pts.push(u * u * a[0] + 2 * u * t * cx + t * t * b[0], u * u * a[1] + 2 * u * t * cy + t * t * b[1]);
  }
  return pts;
}
const mix = (a: number, b: number, t: number) => [16, 8, 0].reduce((c, sh) => c | (Math.round(((a >> sh) & 255) + (((b >> sh) & 255) - ((a >> sh) & 255)) * t) << sh), 0);
