// A light picture of Germany for the map games (plain canvas, no Pixi): states, waters,
// canals, motorways and towns, with a camera that follows the boat or the van.
import mapData from '../data/map.json';
import roadData from '../data/roads.json';
import { STATES } from '../content/geo';
import { CANALS } from '../content/canals';
import { project, projectLine } from '../map/projection';
import type { LonLat } from '../content/types';

interface MapJson { states: { id: string; polygons: LonLat[][][] }[]; countries: { polygons: LonLat[][][] }[]; rivers: { id: string; lines: LonLat[][] }[]; lakes: { polygons: LonLat[][][] }[] }
const M = mapData as unknown as MapJson;
const path = (lines: LonLat[][], close = false) => {
  const p = new Path2D();
  for (const l of lines) { const a = projectLine(l); for (let i = 0; i < a.length; i += 2) i ? p.lineTo(a[i], a[i + 1]) : p.moveTo(a[0], a[1]); if (close) p.closePath(); }
  return p;
};
let cache: ReturnType<typeof make> | null = null;
function make() {
  return {
    countries: path(M.countries.flatMap((c) => c.polygons.map((p) => p[0])), true),
    states: M.states.map((s) => ({ p: path(s.polygons.map((x) => x[0]), true), c: '#' + (STATES.find((x) => x.id === s.id)!.color).toString(16).padStart(6, '0') })),
    lakes: path(M.lakes.flatMap((l) => l.polygons.map((p) => p[0])), true),
    rivers: path(M.rivers.flatMap((r) => r.lines)),
    canals: path(CANALS.map((c) => c.path)),
    roads: path(Object.values(roadData as unknown as Record<string, LonLat[]>)),
  };
}

export interface Cam { x: number; y: number; z: number }       // world centre, screen px per world unit
export const FONT = '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Helvetica Neue", Arial, sans-serif';
export interface Town { at: LonLat; zh: string; de: string; big?: boolean }

export function fitCam(w: number, h: number): Cam { return { x: 1180, y: 1600, z: Math.min(w / 1750, h / 2480) }; }
export const toScreen = (c: Cam, w: number, h: number, x: number, y: number): [number, number] => [(x - c.x) * c.z + w / 2, (y - c.y) * c.z + h / 2];
export const toWorld = (c: Cam, w: number, h: number, x: number, y: number): [number, number] => [(x - w / 2) / c.z + c.x, (y - h / 2) / c.z + c.y];
export const ease = (c: Cam, to: Cam, dt: number, k = 2.5) => { const a = 1 - Math.exp(-k * dt); c.x += (to.x - c.x) * a; c.y += (to.y - c.y) * a; c.z += (to.z - c.z) * a; };

export function drawMap(g: CanvasRenderingContext2D, w: number, h: number, cam: Cam, opt: { water?: boolean; roads?: boolean; towns?: Town[] }) {
  const m = (cache ??= make());
  g.save();
  g.fillStyle = '#bfe0ec'; g.fillRect(0, 0, w, h);
  g.translate(w / 2, h / 2); g.scale(cam.z, cam.z); g.translate(-cam.x, -cam.y);
  g.lineJoin = g.lineCap = 'round';
  g.fillStyle = '#efe9da'; g.fill(m.countries); g.strokeStyle = '#d6ccb4'; g.lineWidth = 2; g.stroke(m.countries);
  for (const s of m.states) { g.fillStyle = s.c; g.fill(s.p); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.stroke(s.p); }
  g.fillStyle = '#bfe0ec'; g.fill(m.lakes);
  const px = 1 / cam.z;
  g.strokeStyle = '#4a9fd8'; g.globalAlpha = opt.water ? 1 : 0.45; g.lineWidth = (opt.water ? 5 : 2.5) * px; g.stroke(m.rivers); g.globalAlpha = 1;
  if (opt.water) { g.strokeStyle = '#18a3a8'; g.lineWidth = 6 * px; g.stroke(m.canals); g.strokeStyle = '#fff'; g.lineWidth = 2 * px; g.stroke(m.canals); }
  if (opt.roads) { g.strokeStyle = '#2456a6'; g.lineWidth = 8 * px; g.stroke(m.roads); g.strokeStyle = '#fff'; g.lineWidth = 2.4 * px; g.stroke(m.roads); }
  g.restore();
  const boxes: number[][] = [];
  for (const t of opt.towns ?? []) {
    const [x, y] = toScreen(cam, w, h, ...project(t.at));
    if (x < -40 || y < -20 || x > w + 40 || y > h + 20) continue;
    if (!t.big && cam.z < 0.55) continue;
    g.fillStyle = '#fff'; g.strokeStyle = '#3b3326'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, t.big ? 6 : 4, 0, 7); g.fill(); g.stroke();
    const s = t.big ? 16 : 13, bw = t.zh.length * s + 6;
    const box = [x - bw / 2, y + 6, x + bw / 2, y + 10 + s];
    if (boxes.some((b) => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1])) continue;
    boxes.push(box);
    label(g, t.zh, x, y + 8 + s / 2, s);
  }
}
export function label(g: CanvasRenderingContext2D, t: string, x: number, y: number, size: number, color = '#3b3326', halo = '#fff') {
  g.font = `700 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.strokeStyle = halo; g.lineWidth = Math.max(3, size / 4); g.strokeText(t, x, y); g.fillStyle = color; g.fillText(t, x, y);
}
export function emoji(g: CanvasRenderingContext2D, e: string, x: number, y: number, size: number, rot = 0, flip = false) {
  g.save(); g.translate(x, y); g.rotate(rot); if (flip) g.scale(-1, 1);
  g.font = `${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(e, 0, 0); g.restore();
}
