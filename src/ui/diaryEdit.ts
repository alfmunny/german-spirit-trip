// Parent tools for the diary: take single photos, drawings, recordings and questions out of the
// diary and the travel book (e.g. from trying things out). Nothing is deleted: the server only
// marks them, the originals stay on this iPad, and one tap puts them back. Only 🗑️ really deletes.
import { api } from '../api';
import * as store from '../store';
import { removeQuestion } from '../db/qa';
import { deleteOnServer, localKey, serverId, uploadAll } from '../sync/upload';
import { announceDeleted, confirmDelete } from './confirmDelete';
import { getNotes } from './momentPanel';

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

/** Deletes for good, here and on the server; also things that only the server has (from another device). */
async function erase(i: Item) {
  if (i.type === 'qa') { await removeQuestion(i.id); return; }
  const key = await localKey(i.id);
  const photo = /^photo:(\d+)$/.exec(key ?? ''), note = /^(drawing|voice):(.*):(\d+)$/.exec(key ?? '');
  if (photo) { await store.deletePhoto(Number(photo[1])); announceDeleted('photo', { id: Number(photo[1]) }); }
  if (note) {
    const all = await getNotes(), n = all[note[2]], at = Number(note[3]);
    if (n) { n.drawings = n.drawings.filter((d) => d.at !== at); n.voices = n.voices.filter((v) => v.at !== at); await store.kvSet('momentNotes', all); }
    announceDeleted(note[1] as 'drawing' | 'voice', { key: note[2], at });
  }
  await deleteOnServer('photos', i.id);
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
  box.innerHTML = `<p>点一下就不放进日记和旅行本，再点一下放回来。点 🗑️ 才会真的删掉，iPad 和服务器上都删。</p>
    <div class="row"><button class="btn" data-all="1">全部不放</button><button class="btn" data-all="0">全部放回来</button></div>
    <div class="di-items">${items.map((i, k) => `<div class="di-row"><button class="di-item ${i.hidden ? 'off' : ''}" data-k="${k}" aria-pressed="${!i.hidden}"><i>${i.hidden ? '🚫' : '✅'}</i><span class="pic">${icon[i.type]}</span><span>${hm(i.at)}${i.text ? ` ${esc(i.text)}` : ''}</span></button><button class="del-btn inline" data-del="${k}" aria-label="删掉">🗑️</button></div>`).join('')}</div>`;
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
  const NAME = { photo: ['这张照片', 'Dieses Foto'], drawing: ['这张画', 'Dieses Bild'], audio: ['这段录音', 'Diese Aufnahme'], qa: ['这个问题', 'Diese Frage'] };
  box.querySelectorAll<HTMLButtonElement>('[data-del]').forEach((b) => { b.onclick = async () => {
    const i = items[Number(b.dataset.del)], [zh, de] = NAME[i.type];
    if (!(await confirmDelete({ zh, de }, i.text ? `<p>${esc(i.text)}</p>` : rows[Number(b.dataset.del)].querySelector('img')?.outerHTML))) return;
    await erase(i);
    b.parentElement!.remove();
    items[Number(b.dataset.del)].hidden = 1;
    onChange();
  }; });
  items.forEach(async (i, k) => {
    if (i.type !== 'photo' && i.type !== 'drawing') return;
    const blob = await api(`/photos/${i.id}/thumb`).then((r) => r.blob()).catch(() => null);
    if (!blob) return;
    const img = new Image();
    img.alt = ''; img.src = URL.createObjectURL(blob);
    rows[k].querySelector('.pic')!.replaceChildren(img);
  });
}
function alertRow(box: HTMLElement, t: string) { box.querySelector('p')!.textContent = t; }
