// 日记: one page per day, written by Claude from what the kids really did that day.
// The iPad collects the day's facts and sends them along; pages are kept here for offline.
import { ApiError, api } from '../api';
import { CHARACTERS } from '../content/characters';
import { CITIES, STATES } from '../content/geo';
import { CLUES, PAGES } from '../content/quests';
import { momentsFor } from '../content/moments';
import { TALES } from '../content/tales';
import { TRIP } from '../content/trip';
import type { LonLat } from '../content/types';
import mapData from '../data/map.json';
import { allQA } from '../db/qa';
import type { MapView } from '../map/MapView';
import { project } from '../map/projection';
import * as store from '../store';
import { preferredVoice, speak, stopSpeaking, voicesFor } from '../story/speech';
import { serverId, uploadAll } from '../sync/upload';
import { forBook } from './collection';
import { pagesFromClues, parentOk } from './extras';
import { leftOut, pickItems } from './diaryEdit';
import { ensureLogin } from './login';
import { getCustom, getNotes } from './momentPanel';

interface Entry { date: string; title_zh: string; title_de: string; body_zh: string; body_de: string; updated_at: number }
type Lang = 'zh' | 'de';
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const dayOf = (t: number) => new Date(t).toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' });
const entries = async () => (await store.kvGet<Record<string, Entry>>('diary')) ?? {};
const SEND_PHOTOS = 'diaryPhotos';
/** Pages taken away: kept here, so they can be put back. */
const goneEntries = async () => (await store.kvGet<Record<string, Entry>>('diaryGone')) ?? {};
let changes = 0;   // counts local changes, so an older list from the server can't undo them
async function keepEntry(date: string, e: Entry | null) {
  changes++;
  const now = await entries(), gone = await goneEntries();
  if (e) { now[date] = e; delete gone[date]; } else if (now[date]) { gone[date] = now[date]; delete now[date]; }
  await store.kvSet('diaryGone', gone); await store.kvSet('diary', now);
}

/** Photos of a day; one added to a friends task counts for that task's day. */
async function photosOf(date: string) {
  const all = (await Promise.all((await store.photoKeys()).map((id) => store.getPhoto(id)))).filter((p) => !!p);
  const out = await leftOut();
  const gone = await Promise.all(all.map((p) => out(`photo:${p.id}`)));
  return all.filter((_, k) => !gone[k]).filter((p) => (/^moment:(\d{4}-\d\d-\d\d):/.exec(p.featureId)?.[1] ?? dayOf(p.time)) === date);
}

async function collect(date: string, map: MapView) {
  const out = await leftOut();
  const on = (t?: number) => !!t && dayOf(t) === date;
  const name = (id: string) => map.features.get(id)?.name.zh ?? CHARACTERS.find((c) => `person:${c.id}` === id)?.name.zh ?? '';
  const facts: string[] = [];
  const visits = Object.entries(await store.getVisits()).filter(([, t]) => on(t)).map(([id]) => name(id)).filter(Boolean);
  if (visits.length) facts.push(`到了这些地方（在地图上打卡）：${visits.join('、')}`);
  const finds = (await store.kvGet<Record<string, { method: string; at: number }>>('clueFinds')) ?? {};
  for (const c of CLUES) {
    const f = finds[c.id];
    if (!f || !on(f.at)) continue;
    const what = `${name(c.place) || c.place}（${c.lookFor.zh}）`;
    facts.push(f.method === 'photo' ? `寻宝：拍照找到了 ${what}` : f.method === 'spotted' ? `寻宝：在车上看到了 ${what}` : `寻宝：${what} 由爸爸妈妈放行，没有去`);
  }
  const quiz = (await store.kvGet<Record<string, number>>('quizDone')) ?? {};
  for (const [ch, t] of Object.entries(quiz)) if (on(t)) facts.push(`完成了第${ch}章的闯关题${PAGES[Number(ch)] ? `（${PAGES[Number(ch)].zh}）` : ''}`);
  const crests = Object.entries(await store.getCrests()).filter(([, c]) => on(c.litAt)).map(([id]) => STATES.find((s) => s.id === id)?.name.zh).filter(Boolean);
  if (crests.length) facts.push(`点亮了州徽：${crests.join('、')}`);
  const heard = (await store.kvGet<Record<string, { doneAt?: number }>>('taleHeard')) ?? {};
  const tales = TALES.filter((t) => on(heard[t.id]?.doneAt)).map((t) => `《${t.title.zh}》`);
  if (tales.length) facts.push(`在 App 里听完了故事：${tales.join('、')}`);
  const done = ((await store.kvGet<Record<string, Record<string, number>>>('moments')) ?? {})[date] ?? {};
  const notes = await getNotes();
  for (const mo of [...momentsFor(date), ...((await getCustom())[date] ?? [])]) {
    const n = notes[`${date}|${mo.id}`];
    if (done[mo.id]) facts.push(`做了这件事：${mo.label.zh}`);
    if (n?.text) facts.push(`爸爸妈妈写的（${mo.label.zh}）：${n.text}`);
    if ((await Promise.all((n?.drawings ?? []).map((d) => out(`drawing:${date}|${mo.id}:${d.at}`)))).includes(false)) facts.push(`孩子画了画（${mo.label.zh}）`);
  }
  for (const q of (await allQA()).filter((x) => on(x.at) && x.status === 'answered').slice(-30)) if (!(await out(q.id))) facts.push(`问小扫：${q.question} 小扫说：${q.zh}`.slice(0, 1200));
  return facts.map((f) => f.slice(0, 1200)).slice(0, 150);
}

const outline = () => (mapData.germany as unknown as LonLat[][][]).map((poly) => `M${poly[0].map((p) => project(p).map(Math.round).join(' ')).join('L')}Z`).join('');
const at = (id: string) => { const c = CITIES.find((x) => x.id === id); return c && { p: project(c.at), n: c.name.zh }; };

/** Names, day titles and the map for the presentation: the server has no story content. */
async function bookExtras(map: MapView) {
  const names: Record<string, string> = {};
  for (const [id, f] of map.features) names[id] = f.name.zh;
  const custom = await getCustom();
  for (const d of new Set([...TRIP.map((t) => t.date), ...Object.keys(custom)])) for (const mo of [...momentsFor(d), ...(custom[d] ?? [])]) names[`moment:${d}:${mo.id}`] = mo.label.zh;
  const stop = (id: string) => { const c = at(id); return c && { x: Math.round(c.p[0]), y: Math.round(c.p[1]), name: c.n }; };
  const pages = async () => [...new Set([...((await store.kvGet<number[]>('pages')) ?? []), ...(await pagesFromClues())])];
  const voice = (k: Lang) => preferredVoice(k) || voicesFor(k)[0]?.voiceURI;
  return { outline: outline(), names, collection: await forBook(pages), voices: { zh: voice('zh'), de: voice('de') }, days: Object.fromEntries(TRIP.map((t) => [t.date, { title_zh: t.title.zh, title_de: t.title.de, from: stop(t.from), to: stop(t.to) }])) };
}

/** Outline of Germany with the day's way on it. */
function miniMap(date: string) {
  const d = TRIP.find((t) => t.date === date);
  const a = d && at(d.from), b = d && at(d.to);
  if (!a || !b) return '';
  const dot = (x: { p: [number, number]; n: string }) => `<circle cx="${x.p[0]}" cy="${x.p[1]}" r="55"/><text x="${x.p[0]}" y="${x.p[1] - 90}">${esc(x.n)}</text>`;
  return `<svg class="di-map" viewBox="0 0 2400 3000" aria-hidden="true"><path d="${outline()}"/><line x1="${a.p[0]}" y1="${a.p[1]}" x2="${b.p[0]}" y2="${b.p[1]}"/>${dot(a)}${a.n === b.n ? '' : dot(b)}</svg>`;
}

const MSG: Record<string, string> = {
  budget: '今天的 AI 花费到上限了，明天再写。这一天的内容都还在。',
  slow_down: '写得太多次了，过一会儿再试。',
  refused: '这一页小扫没写出来，再试一次吧。',
  login_required: '请先输入家庭密码，再点一次。',
};

export function initDiary(o: { map: MapView; lang: () => Lang }) {
  const btn = document.createElement('button');
  btn.id = 'btn-diary'; btn.className = 'chip'; btn.innerHTML = '📖 <span class="txt">日记</span>'; btn.setAttribute('aria-label', '日记');
  btn.onclick = () => void openDiary(o, dayOf(Date.now()));
  document.getElementById('btn-plan')!.after(btn);
}

async function openDiary(o: { map: MapView; lang: () => Lang }, date: string) {
  stopSpeaking();
  document.querySelector('.di-layer')?.remove();
  const layer = document.createElement('div');
  layer.className = 'ask-layer di-layer';
  const urls: string[] = [];
  const all = await entries(), e = all[date];
  const gone = (await goneEntries())[date];
  const today = dayOf(Date.now());
  const days = [...new Set([...TRIP.map((t) => t.date), ...Object.keys(all), today, date])].filter((d) => d <= today || d === date).sort();
  const i = days.indexOf(date);
  const plan = TRIP.find((t) => t.date === date);
  const photos = await photosOf(date);
  const l = o.lang();
  let editing = false;
  const paras = (s: string, k: Lang) => s.split(/\n+/).filter(Boolean).map((p) => `<p class="${k}" data-say="${k}">${esc(p)}</p>`).join('');
  layer.innerHTML = `<div class="ask di">
    <button class="card-close" aria-label="关闭">✕</button>
    <div class="di-nav"><button class="btn" data-go="-1" ${i > 0 ? '' : 'disabled'} aria-label="前一天">‹</button>
      <b>${Number(date.slice(5, 7))}/${Number(date.slice(8))}</b><button class="btn" data-go="1" ${i < days.length - 1 ? '' : 'disabled'} aria-label="后一天">›</button></div>
    <div class="di-top">${miniMap(date)}<div><h2 data-say="zh">${esc(e?.title_zh ?? plan?.title.zh ?? '今天')}</h2><p class="de" data-say="de">${esc(e?.title_de ?? plan?.title.de ?? '')}</p>
      ${e ? '<div class="row"><button class="btn go" data-read="zh">🔊 中文</button><button class="btn go" data-read="de">🔊 Deutsch</button></div>' : ''}</div></div>
    ${photos.length ? `<div class="di-pics">${photos.map((p) => { const u = URL.createObjectURL(p.blob); urls.push(u); return `<img src="${u}" alt="">`; }).join('')}</div>` : ''}
    ${e ? (l === 'zh' ? paras(e.body_zh, 'zh') + paras(e.body_de, 'de') : paras(e.body_de, 'de') + paras(e.body_zh, 'zh')) : ''}
    <div class="di-msg" role="status"></div>
    <button class="btn di-write ${e ? '' : 'go'}">${e ? '🔄 重新写这一页（家长）' : '✨ 请小扫写这一天的日记'}</button>
    <button class="btn di-book" data-book>📽️ 看我们的旅行本</button>
    <details><summary>👪 家长</summary>
      <div class="row">${e ? '<button class="btn" data-edit>✏️ 改文字</button><button class="btn" data-remove>🗑️ 去掉这一页日记</button>' : ''}${!e && gone ? '<button class="btn" data-back>↩️ 把去掉的日记放回来</button>' : ''}
        <button class="btn" data-pick>🧺 选照片和问题</button></div>
      <div class="di-form"></div>
      <label><input type="checkbox" data-photos> 写日记时给 Claude 看最多 6 张照片（小图）</label>
      <button class="btn" data-export>📦 导出旅行本（PDF、网页 PPT、照片、录音）</button><div class="di-link"></div></details>
  </div>`;
  document.body.appendChild(layer);
  const $ = <T extends HTMLElement = HTMLElement>(q: string) => layer.querySelector<T>(q)!;
  const msg = (t: string) => { $('.di-msg').textContent = t; };
  const close = () => { stopSpeaking(); urls.forEach((u) => URL.revokeObjectURL(u)); layer.remove(); };
  $('.card-close').onclick = close;
  layer.addEventListener('click', (ev) => { if (ev.target === layer) close(); });
  layer.querySelectorAll<HTMLButtonElement>('[data-go]').forEach((b) => b.onclick = () => { close(); void openDiary(o, days[i + Number(b.dataset.go)]); });
  const read = async (t: string, k: Lang) => {
    for (const s of t.match(k === 'zh' ? /[^。！？\n]+[。！？]?/g : /[^\n]+?(?:[.!?](?=\s|$)|$)/gm) ?? []) if (s.trim() && !(await speak(s.trim(), k, Math.max(2, s.length / (k === 'zh' ? 4.2 : 14))))) return;
  };
  layer.querySelectorAll<HTMLElement>('[data-say]').forEach((p) => p.onclick = () => void read(p.textContent!, p.dataset.say as Lang));
  layer.querySelectorAll<HTMLButtonElement>('[data-read]').forEach((b) => b.onclick = () => { const k = b.dataset.read as Lang; void read(k === 'zh' ? `${e.title_zh}。\n${e.body_zh}` : `${e.title_de}.\n${e.body_de}`, k); });

  const withPhotos = $<HTMLInputElement>('[data-photos]');
  withPhotos.checked = (await store.kvGet<boolean>(SEND_PHOTOS)) ?? true;
  withPhotos.onchange = () => void store.kvSet(SEND_PHOTOS, withPhotos.checked);

  const fail = async (err: unknown) => {
    const code = err instanceof ApiError ? err.code : '';
    msg(MSG[code] ?? (err instanceof ApiError || navigator.onLine ? '没写成，等一下再试。这一天的内容都还在。' : '现在没有网，有网再写。这一天的内容都还在。'));
    if (code === 'login_required') await ensureLogin();
  };
  const write = $<HTMLButtonElement>('.di-write');
  write.onclick = async () => {
    if (e && !(await parentOk())) return;
    const facts = await collect(date, o.map);
    if (!facts.length && !photos.length) { msg('这一天还没有内容。先拍张照片，或者问小扫一个问题吧！'); void speak('这一天还没有内容。先拍张照片，或者问小扫一个问题吧！', 'zh', 6); return; }
    if (!facts.length) facts.push('拍了照片');
    write.disabled = true;
    msg('🧹✍️ 小扫在写，大约要半分钟……');
    void speak('小扫开始写日记啦，等一等哦。', 'zh', 4);
    try {
      const photoIds: string[] = [];
      if (withPhotos.checked && photos.length) {
        await uploadAll().catch(() => {});
        const step = Math.max(1, photos.length / 6);
        for (let k = 0; k < photos.length && photoIds.length < 6; k += step) { const id = await serverId(`photo:${photos[Math.floor(k)].id}`); if (id) photoIds.push(id); }
      }
      const res = await api(`/diary/${date}/generate`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: plan?.title.zh ?? '没有计划', facts, photoIds, route: plan ? { from: plan.from, to: plan.to } : null }),
      });
      const got = await res.json() as Entry & { error?: string };
      if (got.error) throw new ApiError(200, got.error);
      await keepEntry(date, got);
      if (layer.isConnected) { close(); await openDiary(o, date); document.querySelector<HTMLButtonElement>(`.di-layer [data-read=${o.lang()}]`)?.click(); }
    } catch (err) { await fail(err); }
    write.disabled = false;
  };

  // ---- parents: change the words, take the page away, choose what goes in ----
  const form = $('.di-form');
  const again = async (open = false) => { if (!layer.isConnected) return; close(); await openDiary(o, date); if (open) document.querySelector<HTMLDetailsElement>('.di-layer details')!.open = true; };
  const put = async (p: Pick<Entry, 'title_zh' | 'title_de' | 'body_zh' | 'body_de'>) => {
    const { title_zh, title_de, body_zh, body_de } = p;
    await keepEntry(date, await (await api(`/diary/${date}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title_zh, title_de, body_zh, body_de }) })).json() as Entry);
  };
  const act = (q: string, f: (b: HTMLButtonElement) => Promise<void>) => layer.querySelector<HTMLButtonElement>(q)?.addEventListener('click', async (ev) => {
    const b = ev.currentTarget as HTMLButtonElement;
    if (!(await parentOk())) return;
    b.disabled = true; msg('');
    try { await f(b); } catch (err) {
      const code = err instanceof ApiError ? err.code : '';
      msg(code === 'login_required' ? MSG.login_required : '没改成，什么都没有变。连上网再试一次。');
      if (code === 'login_required') await ensureLogin();
    }
    b.disabled = false;
  });
  act('[data-edit]', async () => {
    editing = true;
    form.innerHTML = ([['title_zh', '中文标题', 1], ['body_zh', '中文', 8], ['title_de', 'Titel', 1], ['body_de', 'Deutsch', 8]] as const)
      .map(([k, n, rows]) => `<label class="di-field">${n}<textarea data-f="${k}" rows="${rows}">${esc(e[k])}</textarea></label>`).join('') + '<button class="btn go" data-save>✅ 存好</button>';
    act('[data-save]', async () => {
      const v = (k: string) => $<HTMLTextAreaElement>(`[data-f=${k}]`).value.trim();
      const p = { title_zh: v('title_zh'), title_de: v('title_de'), body_zh: v('body_zh'), body_de: v('body_de') };
      if (Object.values(p).some((x) => !x)) { msg('四个格子都要有字。'); return; }
      await put(p); await again();
    });
  });
  act('[data-remove]', async () => { await api(`/diary/${date}`, { method: 'DELETE' }); await keepEntry(date, null); await again(true); });
  act('[data-back]', async () => { await put(gone); await again(); });
  act('[data-pick]', async () => { editing = true; await pickItems(form, date, () => { msg('改好了。日记要重新写一次，才会去掉这些内容；旅行本马上就变。'); }); });

  const link = async () => {
    await uploadAll().catch(() => {});
    return await (await api('/export/link', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(await bookExtras(o.map)) })).json() as { url: string; book: string };
  };
  const show = $<HTMLButtonElement>('[data-book]');
  show.onclick = async () => {
    stopSpeaking(); show.disabled = true; msg('📽️ 正在翻开旅行本……');
    try {
      const { book } = await link();
      msg('');
      const view = document.createElement('div');
      view.className = 'book-layer';
      view.innerHTML = `<iframe title="旅行本" src="${esc(book)}"></iframe><button class="card-close" aria-label="关闭">✕</button>`;
      view.querySelector('button')!.onclick = () => { view.remove(); stopSpeaking(); };
      document.body.appendChild(view);
    } catch (err) { await fail(err); }
    show.disabled = false;
  };
  $('[data-export]').onclick = async () => {
    if (!(await parentOk())) return;
    $('.di-link').textContent = '准备中，先把没传的照片传上去……';
    try {
      const { url, book } = await link();
      $('.di-link').innerHTML = `<a class="btn go" href="${esc(url)}" target="_blank" rel="noopener">⬇️ 下载 zip</a> <a class="btn go" href="${esc(book)}" target="_blank" rel="noopener">🖨️ 打开后存成 PDF / 打印</a><p>链接 2 小时内有效。打开后点右下的“🖨️ PDF”，在打印窗口里选“存储为 PDF”。</p>`;
    } catch (err) { $('.di-link').textContent = ''; await fail(err); }
  };

  // A page finished on the server while the iPad was offline shows up here.
  void (async () => {
    try {
      const before = changes;
      const remote = await (await api('/diary')).json() as Entry[];
      if (changes !== before || write.disabled) return;
      let fresh = false;
      const now = await entries();
      for (const r of remote) if (!now[r.date] || now[r.date].updated_at < r.updated_at) { await keepEntry(r.date, r); fresh ||= r.date === date; }
      // Taken away on another device: also here (still kept under "put back").
      for (const d of Object.keys(now)) if (!remote.some((r) => r.date === d)) { await keepEntry(d, null); fresh ||= d === date; }
      if (fresh && layer.isConnected && !write.disabled && !editing) { close(); void openDiary(o, date); }
    } catch { /* offline: local pages are enough */ }
  })();
}
