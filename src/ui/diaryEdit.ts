// Parent tools for the diary: take single photos, drawings, recordings and questions out of the
// diary and the travel book (e.g. from trying things out). Nothing is deleted: the server only
// marks them, the originals stay on this iPad, and one tap puts them back.
import { api } from '../api';
import * as store from '../store';
import { serverId, uploadAll } from '../sync/upload';

interface Item { id: string; type: 'photo' | 'drawing' | 'audio' | 'qa'; at: number; text: string | null; hidden: 0 | 1 }
const KEY = 'bookHidden';
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

/** Asks "is this left out?" for a question id or an upload key such as 'photo:12'. */
export async function leftOut() {
  const ids = new Set((await store.kvGet<string[]>(KEY)) ?? []);
  return async (key: string) => ids.has(key) || ids.has((await serverId(key)) ?? '');
}
async function remember(items: { id: string; hidden: unknown }[]) {
  const ids = new Set((await store.kvGet<string[]>(KEY)) ?? []);
  for (const i of items) if (i.hidden) ids.add(i.id); else ids.delete(i.id);
  await store.kvSet(KEY, [...ids]);
}

/** Fills `box` with everything of that day; a tap takes it out or puts it back. */
export async function pickItems(box: HTMLElement, date: string, onChange: () => void) {
  box.textContent = '正在找……';
  await uploadAll().catch(() => {});
  const items = await (await api(`/day/${date}/items`)).json() as Item[];
  await remember(items);
  if (!items.length) { box.textContent = '这一天没有照片、录音和问题。'; return; }
  const hm = (t: number) => new Date(t).toLocaleTimeString('de-DE', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit' });
  const icon = { photo: '📷', drawing: '🎨', audio: '🎙️', qa: '💬' };
  box.innerHTML = `<p>点一下就不放进日记和旅行本，再点一下放回来。原来的照片、录音和问题都不会删掉。</p>
    <div class="row"><button class="btn" data-all="1">全部不放</button><button class="btn" data-all="0">全部放回来</button></div>
    <div class="di-items">${items.map((i, k) => `<button class="di-item ${i.hidden ? 'off' : ''}" data-k="${k}" aria-pressed="${!i.hidden}"><i>${i.hidden ? '🚫' : '✅'}</i><span class="pic">${icon[i.type]}</span><span>${hm(i.at)}${i.text ? ` ${esc(i.text)}` : ''}</span></button>`).join('')}</div>`;
  const rows = [...box.querySelectorAll<HTMLButtonElement>('.di-item')];
  const set = async (some: Item[], hidden: boolean) => {
    try {
      await api('/items/hidden', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids: some.map((i) => i.id), hidden }) });
    } catch { alertRow(box, '没改成。连上网再试一次。'); return; }
    some.forEach((i) => { i.hidden = hidden ? 1 : 0; });
    await remember(some);
    rows.forEach((b, k) => { b.classList.toggle('off', !!items[k].hidden); b.setAttribute('aria-pressed', String(!items[k].hidden)); b.firstElementChild!.textContent = items[k].hidden ? '🚫' : '✅'; });
    onChange();
  };
  rows.forEach((b, k) => { b.onclick = () => void set([items[k]], !items[k].hidden); });
  box.querySelectorAll<HTMLButtonElement>('[data-all]').forEach((b) => { b.onclick = () => void set(items, b.dataset.all === '1'); });
  items.forEach(async (i, k) => {
    if (i.type !== 'photo' && i.type !== 'drawing') return;
    const blob = await api(`/photos/${i.id}/thumb`).then((r) => r.blob()).catch(() => null);
    if (!blob) return;
    const img = new Image();
    img.onload = () => URL.revokeObjectURL(img.src);
    img.alt = ''; img.src = URL.createObjectURL(blob);
    rows[k].querySelector('.pic')!.replaceChildren(img);
  });
}
function alertRow(box: HTMLElement, t: string) { box.querySelector('p')!.textContent = t; }
