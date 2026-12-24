// Local, on-device storage for everything the kids create (IndexedDB).
// Photos never leave the iPad.
export interface PhotoRec { id?: number; featureId: string; blob: Blob; time: number }
export interface MyQuestion { featureId: string; text: string; time: number }
export interface CrestRec { passedAt?: number; litAt?: number }

const DB_NAME = 'german-spirit-trip';
let dbp: Promise<IDBDatabase> | null = null;

function db(): Promise<IDBDatabase> {
  if (!dbp) {
    dbp = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const d = req.result;
        const photos = d.createObjectStore('photos', { keyPath: 'id', autoIncrement: true });
        photos.createIndex('featureId', 'featureId');
        d.createObjectStore('kv');
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    // Ask the browser not to evict our data (works best once added to the home screen).
    navigator.storage?.persist?.().catch(() => {});
  }
  return dbp;
}

function tx<T>(store: string, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return db().then((d) => new Promise<T>((resolve, reject) => {
    const req = fn(d.transaction(store, mode).objectStore(store));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }));
}

export const kvGet = <T>(key: string) => tx<T | undefined>('kv', 'readonly', (s) => s.get(key));
const rawSet = (key: string, v: unknown) => tx('kv', 'readwrite', (s) => s.put(v, key));

// ---- parent rollback (2026-12-23, family wish: kids tap everything) ----
// Progress keys are snapshotted before every change, so a parent can undo step by step
// or go back to how a day started. Photos, recordings, drawings and notes are separate
// and are never touched by a rollback.
export const PROGRESS_KEYS = ['pages', 'pagePass', 'clueFinds', 'dayPass', 'moments', 'crests', 'visits', 'broomCue', 'cluePending', 'legIdx', 'quizDone'] as const;
const LABEL: Record<string, string> = {
  pages: '书页', pagePass: '家长放行书页', clueFinds: '线索', dayPass: '家长放行一天', moments: '和朋友任务',
  crests: '州徽', visits: '打卡', broomCue: '小扫的位置',
};
export interface HistoryStep { at: number; key: string; label: string; before: unknown }
export type Snapshot = Record<string, unknown>;
const berlinDay = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' });

export async function kvSet(key: string, v: unknown, opts?: { noHistory?: boolean }) {
  if (!opts?.noHistory && (PROGRESS_KEYS as readonly string[]).includes(key)) {
    const before = await kvGet(key);
    if (JSON.stringify(before) !== JSON.stringify(v)) {
      const h = (await kvGet<HistoryStep[]>('history')) ?? [];
      h.push({ at: Date.now(), key, label: LABEL[key] ?? key, before: before ?? null });
      await rawSet('history', h.slice(-80));
    }
  }
  return rawSet(key, v);
}
export async function snapshot(): Promise<Snapshot> {
  const o: Snapshot = {};
  for (const k of PROGRESS_KEYS) o[k] = (await kvGet(k)) ?? null;
  return o;
}
/** Remember how each day started (first launch of the day). */
export async function saveDaySnapshot() {
  const snaps = (await kvGet<Record<string, Snapshot>>('daySnaps')) ?? {};
  const d = berlinDay();
  if (!snaps[d]) { snaps[d] = await snapshot(); await rawSet('daySnaps', snaps); }
}
export const getHistory = async () => (await kvGet<HistoryStep[]>('history')) ?? [];
export const getDaySnaps = async () => (await kvGet<Record<string, Snapshot>>('daySnaps')) ?? {};
/** Undo the newest steps down to and including index `i` of the history. */
export async function undoTo(i: number) {
  const h = await getHistory();
  for (let j = h.length - 1; j >= i; j--) await rawSet(h[j].key, h[j].before);
  await rawSet('history', h.slice(0, i));
}
export async function restoreSnapshot(snap: Snapshot) {
  const cur = await snapshot();
  const h = await getHistory();
  for (const k of PROGRESS_KEYS) {
    if (JSON.stringify(cur[k]) !== JSON.stringify(snap[k])) h.push({ at: Date.now(), key: k, label: LABEL[k] + '（回到某天）', before: cur[k] });
    await rawSet(k, snap[k]);
  }
  await rawSet('history', h.slice(-80));
}

export async function addPhoto(featureId: string, file: Blob): Promise<number> {
  const blob = await shrink(file, 1600);
  return (await tx('photos', 'readwrite', (s) => s.add({ featureId, blob, time: Date.now() } as PhotoRec))) as number;
}
export const getPhoto = (id: number) => tx<PhotoRec | undefined>('photos', 'readonly', (s) => s.get(id));
export const photoKeys = () => tx('photos', 'readonly', (s) => s.getAllKeys()) as Promise<number[]>;
export const photosFor = (featureId: string) =>
  tx<PhotoRec[]>('photos', 'readonly', (s) => s.index('featureId').getAll(featureId));
export const allPhotoFeatureIds = async () => {
  const all = await tx<PhotoRec[]>('photos', 'readonly', (s) => s.getAll());
  return new Set(all.map((p) => p.featureId));
};
export const deletePhoto = (id: number) => tx('photos', 'readwrite', (s) => s.delete(id));

async function shrink(file: Blob, maxSide: number): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    if (k === 1) return file;
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise<Blob>((res) => c.toBlob((b) => res(b ?? file), 'image/jpeg', 0.85));
  } catch {
    return file;
  }
}

// Small JSON-backed collections in the kv store.
export async function getVisits(): Promise<Record<string, number>> { return (await kvGet('visits')) ?? {}; }
export async function setVisit(id: string, on: boolean) {
  const v = await getVisits(); if (on) v[id] = Date.now(); else delete v[id]; await kvSet('visits', v);
}
export async function getQuestions(): Promise<MyQuestion[]> { return (await kvGet('myQuestions')) ?? []; }
export async function addQuestion(q: MyQuestion) { const all = await getQuestions(); all.push(q); await kvSet('myQuestions', all); }
export async function getCrests(): Promise<Record<string, CrestRec>> { return (await kvGet('crests')) ?? {}; }
export async function updateCrest(stateId: string, patch: CrestRec) {
  const all = await getCrests(); all[stateId] = { ...all[stateId], ...patch }; await kvSet('crests', all); return all;
}
