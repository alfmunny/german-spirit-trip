import { questionsFor } from '../content/questions';
import { openQuiz, getQuizDone } from './quiz';
// Demo screens added 2026-12-23: characters (人物), trip plan + photo treasure hunt (行程寻宝),
// and the parent pass (长按 + 家长密码). Local only (IndexedDB); the AI photo check and
// the iPhone tracker need the server (see docs/ARCHITECTURE.md 1.7, 8.6).
import { momentsFor, type Moment } from '../content/moments';
import { openMoment, addCustomMoment, getCustom } from './momentPanel';
import { CHARACTERS, PEOPLE_GROUPS, type Character } from '../content/characters';
import { HISTORY_FIGURES } from './historyFigures';
import { ART_FIGURES } from './artFigures';
import { CLUES, PAGES, PAGE_NEEDS, type Clue } from '../content/quests';
import { TRIP } from '../content/trip';
import { speak, stopSpeaking } from '../story/speech';
import { FIGURES, REAL_PORTRAITS } from './portraits';
import { playTune, stopMusic } from './musicBox';

/** Apple Music search link (opens the Music app on iPad/Mac); a search avoids hard-coding album ids. */
const appleMusicUrl = (q: string) => `https://music.apple.com/de/search?term=${encodeURIComponent(q.replace(/[„“”"()]/g, ' ').replace(/\s+/g, ' ').trim())}`;
import * as store from '../store';
import { taleById } from '../content/tales';
import { openTale, minutes } from './talePlayer';
import { openAsk } from './ask';

type Bi = { zh: string; de: string };
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const modal = () => document.getElementById('modal')!;
const estimate = (t: string) => Math.max(2, t.length / 4.5);

// ---------- speaking with a talking figure ----------
async function say(t: Bi, figure?: Element | null) {
  stopSpeaking();
  figure?.classList.add('speaking');
  try { await speak(t.zh, 'zh', estimate(t.zh)); } finally { figure?.classList.remove('speaking'); }
}

// ---------- characters ----------
/** The drawing for a person: writers and composers in portraits.ts, history people in historyFigures.ts. */
const figOf = (c: Character): string | undefined => FIGURES[c.id] ?? (c.history ? HISTORY_FIGURES[c.history] : c.arts ? ART_FIGURES[c.arts] : undefined);
export function openCharacters() {
  const m = modal();
  m.hidden = false;
  m.innerHTML = `<div class="sheet">
    <button class="card-close" aria-label="关闭">✕</button>
    <h2>👥 故事里的人 · Personen</h2>
    <div class="sub">点一个人，听他的故事。</div>
    ${PEOPLE_GROUPS.filter((g) => CHARACTERS.some((c) => (c.group ?? 'writer') === g.id)).map((g) => `
      <h3 class="people-group">${g.title.zh} · ${g.title.de}</h3>
      <div class="people-grid">${CHARACTERS.filter((c) => (c.group ?? 'writer') === g.id).map((c) => `
      <button class="person-cell" data-id="${c.id}">
        <div class="person-fig">${figOf(c) ?? `<span class="person-icon">${c.icon}</span>`}</div>
        <b>${esc(c.name.zh)}</b><small>${esc(c.name.de)}</small></button>`).join('')}</div>`).join('')}</div>`;
  m.querySelector<HTMLButtonElement>('.card-close')!.onclick = () => { m.hidden = true; stopSpeaking(); };
  m.onclick = (e) => { if (e.target === m) { m.hidden = true; stopSpeaking(); } };
  m.querySelectorAll<HTMLButtonElement>('.person-cell').forEach((b) => {
    b.onclick = () => openCharacter(CHARACTERS.find((c) => c.id === b.dataset.id)!);
  });
}

/** Who this person knew: their own list plus anyone who lists them (only people on the page). */
function knowsOf(c: Character) {
  const out = (c.knows ?? []).filter((k) => CHARACTERS.some((x) => x.id === k.id));
  for (const o of CHARACTERS) {
    const back = o.knows?.find((k) => k.id === c.id);
    if (back && !out.some((k) => k.id === o.id)) out.push({ id: o.id, how: back.how });
  }
  return out;
}

// The history film's "🃏 他的卡牌" opens a person's card here.
window.addEventListener('besi:person', (e) => {
  const c = CHARACTERS.find((x) => x.id === (e as CustomEvent<{ id: string }>).detail?.id);
  if (c) openCharacter(c);
});

export function openCharacter(c: Character) {
  const m = modal();
  const ta = c.she ? '她' : '他';
  m.hidden = false;
  const real = REAL_PORTRAITS[c.id];
  m.innerHTML = `<div class="sheet person-sheet">
    <button class="card-close" aria-label="关闭">✕</button>
    <button class="btn back" aria-label="返回">‹ 所有人</button>
    <div class="flip" id="flip">
      <div class="flip-inner">
        <div class="flip-front">${figOf(c) ?? `<span class="person-icon big">${c.icon}</span>`}</div>
        <div class="flip-back">
          <div class="real-frame">${real ? `<img src="${real.file}" alt="" onerror="this.remove()"/><span>🖼️</span>` : '<span>🖼️</span>'}</div>
          <p>${real ? esc(real.caption.zh) : '真实画像还没加进来。'}</p>
          <p class="de">${real ? esc(real.caption.de) : ''}</p>
        </div>
      </div>
    </div>
    <div class="row center"><button class="btn" data-act="flip" hidden>🔄 看真实的样子</button></div>
    <h2>${esc(c.name.zh)} <small>${esc(c.name.de)} · ${esc(c.years)}</small></h2>
    <p class="role">${esc(c.role.zh)}</p>
    <div class="row"><button class="btn" data-act="life">🔊 简单听听</button>
      ${c.lifeTale && taleById(c.lifeTale) ? `<button class="btn go" data-tale="${c.lifeTale}">📖 听${ta}的一生（约 ${Math.round(minutes(taleById(c.lifeTale)!))} 分钟）</button>` : c.arts ? '' : '<span class="soon">⏳ 完整的一生故事快来了</span>'}</div>
    ${c.history ? `<div class="row"><button class="btn go" data-act="history">⏳ 在历史动画里看${ta}</button></div>` : ''}
    ${c.arts ? `<div class="row"><button class="btn go" data-act="arts">🎨 在艺术史动画里看${ta}</button></div>` : ''}
    ${c.tune ? `<div class="row"><button class="btn go tune-btn" data-act="tune">🎵 听一小段：${esc(c.tune.title.zh)}</button></div>` : ''}
    <p class="life">${esc(c.life.zh)}</p>
    ${c.works.length ? `<h4>${(PEOPLE_GROUPS.find((g) => g.id === (c.group ?? 'writer')) ?? PEOPLE_GROUPS[0]).works.zh.replace('他', ta)}</h4>` + c.works.map((w, i) => `
      <div class="work"><button class="btn" data-work="${i}">🔊 ${esc(w.title.zh)}${w.year ? ` <small>${w.year}</small>` : ''}</button>
      ${w.tale && taleById(w.tale) ? `<button class="btn go" data-tale="${w.tale}">📖 听完整故事（约 ${Math.round(minutes(taleById(w.tale)!))} 分钟）</button>` : c.arts || (c.group && c.group !== 'writer') ? '' : '<span class="soon">⏳ 完整故事快来了</span>'}
      ${c.group === 'composer' ? `<a class="btn apple-music" target="_blank" rel="noopener" href="${appleMusicUrl(c.name.de + ' ' + w.title.de)}">🎧 在 Apple Music 里听整首</a>` : ''}
      <p>${esc(w.retelling.zh)}</p></div>`).join('') : ''}
    ${knowsOf(c).length ? `<h4>🤝 ${ta}认识的人</h4><div class="knows">${knowsOf(c).map((k) => { const o = CHARACTERS.find((x) => x.id === k.id)!; return `
      <div class="know"><button class="know-who" data-person="${o.id}"><span class="know-fig">${figOf(o) ?? o.icon}</span><b>${esc(o.name.zh)}</b></button>
      <button class="know-how" data-how="${o.id}">${esc(k.how.zh)}</button></div>`; }).join('')}</div>` : ''}
    <div class="row"><button class="btn go" data-act="ask-him">🎤 问问小扫：他是谁？</button></div>
  </div>`;
  const fig = () => m.querySelector('.flip-front .figure');
  m.querySelector<HTMLButtonElement>('.card-close')!.onclick = () => { m.hidden = true; stopSpeaking(); stopMusic(); };
  m.querySelector<HTMLButtonElement>('.back')!.onclick = () => { stopSpeaking(); stopMusic(); openCharacters(); };
  const flipBtn = m.querySelector<HTMLButtonElement>('[data-act=flip]')!;
  flipBtn.onclick = () => m.querySelector('#flip')!.classList.toggle('flipped');
  // Only offer the real likeness when the bundled image actually loads (never an empty frame).
  if (real) { const img = new Image(); img.onload = () => { flipBtn.hidden = false; }; img.src = real.file; }
  m.querySelector<HTMLButtonElement>('[data-act=ask-him]')!.onclick = () => openAsk({ label: c.name, featureId: `person:${c.id}`, kind: '历史人物' });
  m.querySelector<HTMLButtonElement>('[data-act=life]')!.onclick = () => say(c.life, fig());
  // Opens the film at this person's first moment; closing the film brings this card back.
  for (const [act, event, actor] of [['history', 'besi:history', c.history], ['arts', 'besi:arts', c.arts]] as const) {
    const filmBtn = m.querySelector<HTMLButtonElement>(`[data-act=${act}]`);
    if (filmBtn) filmBtn.onclick = () => {
      m.hidden = true; stopSpeaking(); stopMusic();
      window.dispatchEvent(new CustomEvent(event, { detail: { actor, back: () => openCharacter(c) } }));
    };
  }
  const tuneBtn = m.querySelector<HTMLButtonElement>('[data-act=tune]');
  if (tuneBtn && c.tune) tuneBtn.onclick = async () => {
    const f = fig(); f?.classList.add('speaking');
    tuneBtn.textContent = '🎶 正在弹…（再点一下停）';
    if (tuneBtn.dataset.playing) { stopMusic(); return; }
    tuneBtn.dataset.playing = '1';
    await playTune(c.tune!.notes, c.tune!.bpm);
    delete tuneBtn.dataset.playing; f?.classList.remove('speaking');
    tuneBtn.textContent = `🎵 听一小段：${c.tune!.title.zh}`;
  };
  m.querySelectorAll<HTMLButtonElement>('[data-tale]').forEach((b) => {
    b.onclick = () => { greetCancelled = true; stopSpeaking(); openTale(taleById(b.dataset.tale!)!); };
  });
  m.querySelectorAll<HTMLButtonElement>('[data-person]').forEach((b) => {
    b.onclick = () => { stopSpeaking(); openCharacter(CHARACTERS.find((x) => x.id === b.dataset.person)!); };
  });
  m.querySelectorAll<HTMLButtonElement>('[data-how]').forEach((b) => {
    b.onclick = () => say(knowsOf(c).find((k) => k.id === b.dataset.how)!.how, fig());
  });
  m.querySelectorAll<HTMLButtonElement>('[data-work]').forEach((b) => {
    b.onclick = () => say(c.works[Number(b.dataset.work)].retelling, fig());
  });
  // greet (skipped if the child already tapped something, so two voices never overlap)
  let greetCancelled = false;
  m.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { greetCancelled = true; }, { once: true }));
  setTimeout(() => { if (!greetCancelled) say({ zh: `你好！我是${c.name.zh}。`, de: '' }, fig()); }, 300);
}

// ---------- parent pass: long press + 4-digit code, 5-minute unlock ----------
let unlockedUntil = 0;
async function sha(s: string) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('besi:' + s));
  return Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, '0')).join('');
}
function keypad(title: string): Promise<string | null> {
  return new Promise((resolve) => {
    const layer = document.createElement('div');
    layer.className = 'pin-layer';
    const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].sort(() => Math.random() - 0.5);
    let code = '';
    layer.innerHTML = `<div class="pin"><b>${title}</b><div class="pin-dots">○○○○</div>
      <div class="pin-keys">${digits.map((d) => `<button data-d="${d}">${d}</button>`).join('')}<button data-x>✕</button></div></div>`;
    document.body.appendChild(layer);
    const dots = layer.querySelector('.pin-dots')!;
    layer.querySelectorAll<HTMLButtonElement>('[data-d]').forEach((b) => {
      b.onclick = () => {
        code += b.dataset.d; dots.textContent = '●'.repeat(code.length) + '○'.repeat(4 - code.length);
        if (code.length === 4) { layer.remove(); resolve(code); }
      };
    });
    layer.querySelector<HTMLButtonElement>('[data-x]')!.onclick = () => { layer.remove(); resolve(null); };
  });
}
export async function parentOk(): Promise<boolean> {
  if (Date.now() < unlockedUntil) return true;
  const saved = await store.kvGet<string>('parentPin');
  if (!saved) {
    const a = await keypad('设置家长密码（4 位）');
    if (!a) return false;
    const b = await keypad('再输一次');
    if (a !== b) { alertSoft('两次不一样，再试一次'); return false; }
    await store.kvSet('parentPin', await sha(a));
    unlockedUntil = Date.now() + 5 * 60_000;
    return true;
  }
  const c = await keypad('家长密码');
  if (!c) return false;
  if ((await sha(c)) !== saved) { alertSoft('密码不对'); return false; }
  unlockedUntil = Date.now() + 5 * 60_000;
  return true;
}
function alertSoft(t: string) {
  const el = document.getElementById('toast')!;
  el.textContent = t; el.hidden = false;
  setTimeout(() => { el.hidden = true; }, 2200);
}
/** Long press (≥ 1.2 s) on an element runs `fn`. A short tap does nothing. */
export function onLongPress(el: HTMLElement, fn: () => void) {
  let t: number | undefined;
  let fired = false;
  const start = () => { fired = false; el.classList.add('pressing'); t = window.setTimeout(() => { el.classList.remove('pressing'); fired = true; fn(); }, 1200); };
  // The click that ends a long press must not also run the button's normal tap action.
  el.addEventListener('click', (e) => { if (fired) { fired = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  const end = () => { el.classList.remove('pressing'); clearTimeout(t); };
  el.addEventListener('pointerdown', start);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => el.addEventListener(ev, end));
}

// ---------- trip plan + treasure hunt ----------
interface Find { method: 'photo' | 'parent' | 'spotted'; at: number }
const getFinds = async () => (await store.kvGet<Record<string, Find>>('clueFinds')) ?? {};
const getMoments = async () => (await store.kvGet<Record<string, Record<string, number>>>('moments')) ?? {};
// Photo clues are checked by a parent (12/24 decision, no AI photo check in this round):
// the photo waits in `cluePending` until a parent taps 找到了 (lights the clue) or 再找找.
interface Pending { photoId: number; at: number }
const getPending = async () => (await store.kvGet<Record<string, Pending>>('cluePending')) ?? {};
const getDayPass = async () => (await store.kvGet<Record<string, number>>('dayPass')) ?? {};

export async function pagesFromClues(): Promise<number[]> {
  const finds = await getFinds();
  const passed = (await store.kvGet<number[]>('pagePass')) ?? [];
  const got: number[] = [];
  for (const ch of Object.keys(PAGES).map(Number)) {
    const n = CLUES.filter((c) => c.chapter === ch && !c.bonus && finds[c.id]).length;
    if (n >= PAGE_NEEDS || passed.includes(ch)) got.push(ch);
  }
  return got;
}

const KIND: Record<string, string> = { outdoor: '🌳 户外', museum: '🏛️ 博物馆', car: '🚗 车上看' };
const fmt = (d: string) => `${Number(d.slice(5, 7))}/${Number(d.slice(8, 10))}`;

export async function openPlan(onPages: (p: number[]) => void, onFly: (placeId: string) => void, keepScroll = 0) {
  const m = modal();
  m.hidden = false;
  const finds = await getFinds();
  const pending = await getPending();
  const quizDone = await getQuizDone();
  const dayPass = await getDayPass();
  const moments = await getMoments();
  const custom = await getCustom();
  const dayMoments = (date: string): Moment[] => [...momentsFor(date), ...(custom[date] ?? [])];
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' });
  const starOf = (date: string) => !!dayPass[date] || Object.keys(moments[date] ?? {}).length > 0 || CLUES.some((c) => c.date === date && finds[c.id]);
  const stars = TRIP.filter((d) => starOf(d.date)).length;
  m.innerHTML = `<div class="sheet plan-sheet">
    <button class="card-close" aria-label="关闭">✕</button>
    <h2>📅 旅行计划 · Reiseplan</h2>
    <div class="sub">⭐ ${stars} / ${TRIP.length}　每天找到一条线索就点亮一颗星。去不了也没关系：家长<b>长按</b>任何一格或线索，输入家长密码就算通过。</div>
    ${Object.keys(pending).length ? `<button class="btn go review-btn" data-act="review">👀 ${Object.keys(pending).length} 张照片等爸爸妈妈看一眼（家长）</button>` : ''}
    ${TRIP.map((d) => {
      const clues = CLUES.filter((c) => c.date === d.date);
      return `<section class="day ${d.date === today ? 'today' : ''}">
        <div class="day-head" data-day="${d.date}">
          <span class="star ${starOf(d.date) ? 'lit' : ''}">${starOf(d.date) ? '⭐' : '☆'}</span>
          <b>${fmt(d.date)}</b> <span>${esc(d.title.zh)}</span>
          <small>${esc(d.stay.zh)}</small>
          ${dayPass[d.date] ? '<em class="passed">家长放行</em>' : ''}
        </div>
        ${d.dayTask.includes('quiz') && d.chapter && questionsFor(d.chapter).length ? `<button class="btn quiz-go ${quizDone[d.chapter] ? 'done' : ''}" data-quiz="${d.chapter}">🎯 闯关：守书人的 ${questionsFor(d.chapter).length} 个问题${quizDone[d.chapter] ? ' ✓' : ''}</button>` : ''}
        ${clues.map((c) => clueRow(c, finds[c.id], !!pending[c.id])).join('')}
        <div class="moments" data-day="${d.date}"><span class="m-head">${d.date === '2026-12-24' ? '👫 朋友家试玩夜' : '👫 和朋友'}</span>${dayMoments(d.date).map((mo) => `<button class="moment ${moments[d.date]?.[mo.id] ? 'done' : ''}" data-id="${mo.id}" aria-label="${esc(mo.label.zh)}"><span class="mo-ico">${mo.icon}</span><span class="mo-t">${esc(mo.label.zh)}</span>${moments[d.date]?.[mo.id] ? '<span class="mo-ok">✓</span>' : ''}</button>`).join('')}<button class="moment add" aria-label="自己加一个任务"><span class="mo-ico">＋</span><span class="mo-t">自己加</span></button></div>
      </section>`;
    }).join('')}
  </div>`;
  m.querySelector<HTMLButtonElement>('.card-close')!.onclick = () => { m.hidden = true; stopSpeaking(); };
  m.onclick = (e) => { if (e.target === m) { m.hidden = true; stopSpeaking(); } };
  const sheet = m.querySelector<HTMLElement>('.sheet')!;
  sheet.scrollTop = keepScroll;

  const refresh = async () => { onPages(await pagesFromClues()); await openPlan(onPages, onFly, sheet.scrollTop); };
  const setFind = async (id: string, f: Find | null) => {
    const all = await getFinds();
    if (f) all[id] = f; else delete all[id];
    await store.kvSet('clueFinds', all);
  };

  m.querySelectorAll<HTMLElement>('.day-head').forEach((el) => onLongPress(el, async () => {
    if (!(await parentOk())) return;
    const all = await getDayPass();
    if (all[el.dataset.day!]) delete all[el.dataset.day!]; else all[el.dataset.day!] = Date.now();
    await store.kvSet('dayPass', all);
    refresh();
  }));
  m.querySelectorAll<HTMLElement>('.moments').forEach((row) => {
    const date = row.dataset.day!;
    row.querySelector<HTMLButtonElement>('.moment.add')!.onclick = async () => { if (await addCustomMoment(date)) refresh(); };
    row.querySelectorAll<HTMLButtonElement>('.moment[data-id]').forEach((b) => {
      const mo = dayMoments(date).find((x) => x.id === b.dataset.id)!;
      const setDone = async (on: boolean) => {
        const all = await getMoments();
        const day = (all[date] ??= {});
        if (on) day[mo.id] = Date.now(); else delete day[mo.id];
        await store.kvSet('moments', all);
      };
      b.onclick = async () => {
        // Ticking alone is enough; the panel to add your own things opens right after.
        const wasDone = b.classList.contains('done');
        if (!wasDone) { await setDone(true); say({ zh: `太好了！${mo.label.zh}，小扫记下来啦。想的话，可以加照片、录一段话，或者画一画。`, de: '' }); }
        await openMoment(date, mo, { onUntick: async () => { await setDone(false); }, custom: mo.id.startsWith('c:') });
        refresh();
      };
    });
  });
  m.querySelectorAll<HTMLButtonElement>('[data-quiz]').forEach((b) => b.onclick = () => {
    m.hidden = true; stopSpeaking();
    openQuiz(Number(b.dataset.quiz), 'zh', async () => { await refresh(); });
  });
  const reviewBtn = m.querySelector<HTMLButtonElement>('[data-act=review]');
  if (reviewBtn) reviewBtn.onclick = async () => {
    if (!(await parentOk())) return;
    await openReview(async () => { await refresh(); });
  };
  m.querySelectorAll<HTMLElement>('.clue').forEach((el) => {
    const c = CLUES.find((x) => x.id === el.dataset.id)!;
    el.querySelector<HTMLButtonElement>('[data-act=hear]')!.onclick = () => say(c.clue);
    el.querySelector<HTMLButtonElement>('[data-act=map]')!.onclick = () => { m.hidden = true; onFly(c.place); };
    const input = el.querySelector<HTMLInputElement>('input[type=file]');
    if (input) input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      const photoId = await store.addPhoto(c.place, file);
      const all = await getPending();
      all[c.id] = { photoId, at: Date.now() };
      await store.kvSet('cluePending', all);
      await refresh();
      say({ zh: '拍得真棒！小扫把照片收好了。等爸爸妈妈看一眼，线索就会亮起来！', de: 'Tolles Foto! Gleich schauen Mama oder Papa es sich an.' });
    };
    const seen = el.querySelector<HTMLButtonElement>('[data-act=seen]');
    if (seen) onLongPress(seen, async () => {
      if (!(await parentOk())) return;
      await setFind(c.id, { method: 'spotted', at: Date.now() });
      await refresh();
      say(c.found);
    });
    onLongPress(el.querySelector<HTMLElement>('.clue-pic')!, async () => {
      if (!(await parentOk())) return;
      const cur = (await getFinds())[c.id];
      await setFind(c.id, cur ? null : { method: 'parent', at: Date.now() });
      await refresh();
      if (!cur) say(c.found);
    });
  });
}

// Parent review: every waiting photo large, 找到了 / 再找找 each, or all at once.
async function openReview(onDone: () => Promise<void>) {
  const pending = await getPending();
  const ids = Object.keys(pending).filter((id) => CLUES.some((c) => c.id === id));
  const layer = document.createElement('div');
  layer.className = 'review-layer';
  const urls: string[] = [];
  const items = await Promise.all(ids.map(async (id) => {
    const c = CLUES.find((x) => x.id === id)!;
    const rec = await store.getPhoto(pending[id].photoId);
    const url = rec ? URL.createObjectURL(rec.blob) : '';
    if (url) urls.push(url);
    return `<div class="review-item" data-id="${id}">
      ${url ? `<img src="${url}" alt="">` : '<div class="review-missing">照片找不到了</div>'}
      <div class="review-q"><b>${c.picture} 要找的：</b>${esc(c.lookFor.zh)}</div>
      <div class="row"><button class="btn go" data-ok>✅ 找到了</button><button class="btn" data-no>🔍 再找找</button></div>
    </div>`;
  }));
  layer.innerHTML = `<div class="sheet review-sheet">
    <button class="card-close" aria-label="关闭">✕</button>
    <h2>👀 家长看照片</h2>
    ${ids.length > 1 ? '<button class="btn go" data-all>✅ 全部都找到了</button>' : ''}
    ${items.join('') || '<p>没有等着看的照片。</p>'}
  </div>`;
  document.body.appendChild(layer);
  const close = async () => { urls.forEach((u) => URL.revokeObjectURL(u)); layer.remove(); await onDone(); };
  layer.querySelector<HTMLButtonElement>('.card-close')!.onclick = close;
  const decide = async (id: string, ok: boolean) => {
    const all = await getPending();
    delete all[id];
    await store.kvSet('cluePending', all);
    const c = CLUES.find((x) => x.id === id)!;
    if (ok) {
      const f = await getFinds();
      f[id] = { method: 'photo', at: Date.now() };
      await store.kvSet('clueFinds', f);
    }
    layer.querySelector(`.review-item[data-id="${id}"]`)?.remove();
    return c;
  };
  layer.querySelectorAll<HTMLElement>('.review-item').forEach((el) => {
    el.querySelector<HTMLButtonElement>('[data-ok]')!.onclick = async () => {
      const c = await decide(el.dataset.id!, true);
      say(c.found);
      if (!layer.querySelector('.review-item')) await close();
    };
    el.querySelector<HTMLButtonElement>('[data-no]')!.onclick = async () => {
      const c = await decide(el.dataset.id!, false);
      say({ zh: `差一点点！我们再找找：${c.clue.zh}`, de: `Fast! Suchen wir noch einmal: ${c.clue.de}` });
      if (!layer.querySelector('.review-item')) await close();
    };
  });
  const allBtn = layer.querySelector<HTMLButtonElement>('[data-all]');
  if (allBtn) allBtn.onclick = async () => {
    for (const id of ids) await decide(id, true);
    say({ zh: '全部找到啦！线索一个一个亮起来了！', de: 'Alle gefunden! Die Hinweise leuchten auf!' });
    await close();
  };
}

function clueRow(c: Clue, f?: Find, waiting = false) {
  const done = !!f;
  const how = f ? (f.method === 'photo' ? '📷 拍到了' : f.method === 'spotted' ? '👀 看到了' : '🤝 家长放行（这次没去）') : '';
  return `<div class="clue ${done ? 'done' : ''}" data-id="${c.id}">
    <div class="clue-pic" title="家长长按放行">${c.picture}</div>
    <div class="clue-body">
      <div class="clue-meta">${KIND[c.kind]}${c.bonus ? ' · ⭐ 额外' : ` · ${esc(PAGES[c.chapter]?.zh ?? '')}`}${done ? ` · <b>${how}</b>` : ''}${!done && waiting ? ' · <b class="waiting">⏳ 等爸爸妈妈看一眼</b>' : ''}</div>
      <div class="clue-text">${esc(c.clue.zh)}</div>
      ${c.checkOpen ? `<div class="clue-note">ℹ️ ${esc(c.checkOpen.zh)}</div>` : ''}
      <div class="row">
        <button class="btn" data-act="hear">🔊 听线索</button>
        <button class="btn" data-act="map">🗺️ 在地图上</button>
        ${done ? '' : `<label class="btn go">📷 ${waiting ? '再拍一张' : '拍照'}<input type="file" accept="image/*" capture="environment" hidden></label>`}
        ${!done && c.kind === 'car' ? `<button class="btn" data-act="seen" title="家长长按">👀 看到了（家长长按）</button>` : ''}
      </div>
    </div>
  </div>`;
}
