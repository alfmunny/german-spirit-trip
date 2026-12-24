// Pre-generated narration (2026-12-24, family wish: a natural voice). scripts/tts/build.ts
// writes public/audio/<key>.mp3 plus public/audio/manifest.json. speak() plays a clip when
// one exists and falls back to the iPad voice otherwise, so missing files never break.
import { audioKey, type Lang } from './audioKey';

let manifest: Record<string, string> | null = null;   // key -> file name
let loading: Promise<void> | null = null;
const base: string = import.meta.env?.BASE_URL ?? '/';

export function loadClips(): Promise<void> {
  loading ??= fetch(`${base}audio/manifest.json`, { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : { files: {} }))
    .then((m: { files: Record<string, string> }) => { manifest = m.files ?? {}; })
    .catch(() => { manifest = {}; });
  return loading;
}
if (typeof window !== 'undefined') loadClips();

export function clipUrl(lang: Lang, text: string): string | null {
  const f = manifest?.[audioKey(lang, text)];
  return f ? `${base}audio/${f}` : null;
}
export const clipCount = () => Object.keys(manifest ?? {}).length;

/** Parent setting: fetch every clip once so the whole app speaks offline. Returns how many are
 *  still missing (bad network); a second tap fetches only those. */
export async function downloadAllClips(onProgress: (done: number, total: number) => void): Promise<number> {
  await loadClips();
  const files = [...new Set(Object.values(manifest ?? {}))];
  const cache = await caches.open('narration');
  const have = new Set((await cache.keys()).map((r) => new URL(r.url).pathname));
  const todo = files.filter((f) => !have.has(new URL(`${base}audio/${f}`, location.href).pathname));
  let done = files.length - todo.length, next = 0, missing = 0;
  onProgress(done, files.length);
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (next < todo.length) {
      try { await cache.add(`${base}audio/${todo[next++]}`); onProgress(++done, files.length); } catch { missing++; }
    }
  }));
  return missing;
}
