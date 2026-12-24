// Backs up photos, drawings and recordings to our server. Everything stays on the iPad;
// this only looks for things not sent yet and tries again later when there is no network.
import { ApiError, api, getToken } from '../api';
import { allQA } from '../db/qa';
import { getPhoto, kvGet, kvSet, photoKeys } from '../store';
import { getNotes } from '../ui/momentPanel';

interface Item { key: string; kind: 'photo' | 'audio' | 'drawing'; featureId?: string; qaId?: string; at?: number; load: () => Promise<{ blob: Blob; at: number; featureId?: string } | undefined> }
// ---- deletions: remembered on the iPad until the server has done them ----
interface Gone { path: 'photos' | 'questions'; id: string }
const getGone = async () => (await kvGet<Gone[]>('deletes')) ?? [];
let chain: Promise<unknown> = Promise.resolve();
const changeGone = (f: (all: Gone[]) => Gone[]) => (chain = chain.catch(() => {}).then(async () => kvSet('deletes', f(await getGone()))));
const goneKeys = new Set<string>();      // deleted since the app started, maybe while being sent

/** Delete something on the server, now or when there is a network again. */
export async function deleteOnServer(path: Gone['path'], id: string) {
  await changeGone((all) => all.some((x) => x.id === id) ? all : [...all, { path, id }]);
  void flushDeletes();
}
export async function flushDeletes() {
  if (!navigator.onLine || !(await getToken())) return;
  for (const g of await getGone()) {
    try { await api(`/${g.path}/${g.id}`, { method: 'DELETE' }); }
    catch (e) { if (!(e instanceof ApiError) || e.status !== 400) return; }   // try again later
    await changeGone((all) => all.filter((x) => x.id !== g.id));
  }
}
/** Which local thing belongs to a server id, e.g. 'photo:12'. */
export const localKey = async (id: string) => Object.entries(await getSent()).find(([, s]) => s.id === id)?.[0];

async function onDeleted(d: { kind: string; id?: number | string; key?: string; at: number }) {
  if (d.kind === 'question') {
    if (typeof d.id !== 'string') return;     // an old written note, never sent
    goneKeys.add(`qa:${d.id}`);
    await deleteOnServer('questions', d.id);  // takes its recording along
    return;
  }
  const key = d.kind === 'photo' ? `photo:${d.id}` : `${d.kind}:${d.key}:${d.at}`;
  goneKeys.add(key);
  const s = (await getSent())[key];
  if (s) await deleteOnServer('photos', s.id);
}

interface Sent { id: string; done?: number; tries?: number }
const getSent = async () => (await kvGet<Record<string, Sent>>('uploads')) ?? {};

async function items(): Promise<Item[]> {
  const out: Item[] = (await photoKeys()).map((id) => ({
    key: `photo:${id}`, kind: 'photo' as const,
    load: async () => { const p = await getPhoto(id); return p && { blob: p.blob, at: p.time, featureId: p.featureId }; },
  }));
  for (const [k, n] of Object.entries(await getNotes())) {
    const [date, id] = k.split('|');
    const featureId = `moment:${date}:${id}`;
    for (const d of n.drawings) out.push({ key: `drawing:${k}:${d.at}`, kind: 'drawing', featureId, at: d.at, load: async () => d });
    for (const v of n.voices) out.push({ key: `voice:${k}:${v.at}`, kind: 'audio', featureId, at: v.at, load: async () => v });
  }
  for (const q of await allQA()) if (q.audio) out.push({ key: `qa:${q.id}`, kind: 'audio', featureId: q.featureId, qaId: q.id, at: q.at, load: async () => ({ blob: q.audio!, at: q.at }) });
  return out;
}

export async function uploadStatus() {
  const sent = await getSent();
  const all = await items();
  return { done: all.filter((i) => sent[i.key]?.done).length, total: all.length, deleting: (await getGone()).length };
}
/** Server id of something already uploaded, e.g. 'photo:12'. */
export const serverId = async (key: string) => { const s = (await getSent())[key]; return s?.done ? s.id : undefined; };

let running: Promise<void> | null = null;
export function uploadAll(): Promise<void> { return (running ??= run().finally(() => { running = null; })); }

async function run() {
  if (!navigator.onLine || !(await getToken())) return;
  await flushDeletes();
  for (const it of await items()) {
    const sent = await getSent();
    const s = (sent[it.key] ??= { id: crypto.randomUUID() });
    if (s.done || (s.tries ?? 0) >= 5) continue;
    await kvSet('uploads', sent);                 // remember the id first: a repeat uses the same one
    const x = await it.load();
    if (!x || goneKeys.has(it.key)) continue;
    const form = new FormData();
    form.set('id', s.id); form.set('kind', it.kind); form.set('takenAt', String(x.at));
    const f = it.featureId ?? x.featureId;
    if (f) form.set('featureId', f.slice(0, 120));
    if (it.qaId) form.set('qaId', it.qaId);
    form.set('file', x.blob, 'file');
    try {
      await api('/photos', { method: 'POST', body: form });
      s.done = Date.now();
      if (goneKeys.has(it.key)) await deleteOnServer('photos', s.id);
    } catch (e) {
      // Only a file the server refuses counts as a try; no network or no login just waits.
      if (!(e instanceof ApiError) || ![400, 413, 415].includes(e.status)) return;
      s.tries = (s.tries ?? 0) + 1;
    }
    await kvSet('uploads', sent);
  }
}

export function startUploads() {
  const go = () => void uploadAll().catch(() => {});
  window.addEventListener('besi:deleted', (e) => void onDeleted((e as CustomEvent).detail).catch(() => {}));
  window.addEventListener('online', go);
  document.addEventListener('visibilitychange', go);
  setInterval(go, 60_000);
  go();
}
