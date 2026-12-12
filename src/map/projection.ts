import { geoConicConformal, type GeoProjection } from 'd3-geo';
import type { LonLat } from '../content/types';

// Lambert conformal conic centred on Germany: shapes look the way kids know them
// from the poster, and lon/lat stays the source of truth for content and GPS.
export const WORLD_W = 2400;
export const WORLD_H = 3000;

const proj: GeoProjection = geoConicConformal()
  .parallels([48.67, 53.67])
  .rotate([-10.45, 0])
  .center([0, 51.15])
  .scale(15500)
  .translate([WORLD_W / 2, WORLD_H / 2]);

export function project(p: LonLat): [number, number] {
  const r = proj(p)!;
  return [r[0], r[1]];
}
export function unproject(x: number, y: number): LonLat {
  const r = proj.invert!([x, y])!;
  return [r[0], r[1]];
}
export function projectLine(line: LonLat[] | number[][]): number[] {
  const out: number[] = [];
  for (const p of line) { const [x, y] = project(p as LonLat); out.push(x, y); }
  return out;
}
