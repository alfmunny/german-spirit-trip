// 问问小扫: long-press anything (map, card, subtitle, story, button) or tap the round 🎤.
// Made for a child who can't read: speak the question, hear the answer.
import type { Bi } from '../content/types';
import type { MapView } from '../map/MapView';
import { allQA, askBesi, flushQuestions, type Intent, type QA } from '../db/qa';
import { getQuestions } from '../store';
import { speak, stopSpeaking } from '../story/speech';
import { ensureLogin } from './login';
import { canListen, hasRecognition, listen, retryListening, type Listening } from './talk';

export interface AskTarget { label: Bi; featureId?: string; kind?: string }
type Lang = 'zh' | 'de';
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const est = (t: string, l: Lang) => Math.max(1.5, t.length / (l === 'zh' ? 4.2 : 14));
const CJK = /[\u4e00-\u9fff]/;
let langNow: () => Lang = () => 'zh';

/** Reads a growing answer sentence by sentence, without waiting for its end. */
class Reader {
  private pos = 0; private queue: { t: string; l: Lang }[] = []; private busy = false; dead = false;
  add(t: string, l: Lang) { this.queue.push({ t, l }); void this.run(); }
  feed(full: string, l: Lang, done: boolean) {
    const rest = full.slice(this.pos);
    // German "3. Oktober" and "z. B." must not be cut: a full stop only counts after 3+ letters.
    const re = l === 'zh' ? /[^。！？!?\n]*[。！？!?\n]+[”』」]?/g : /[\s\S]*?(?:[!?\n]+|\p{L}{3}\.)(?=\s)/gu;
    let m: RegExpExecArray | null, used = 0;
    while ((m = re.exec(rest)) && m[0]) { if (m[0].trim()) this.add(m[0].trim(), l); used = m.index + m[0].length; }
    this.pos += used;
    if (done) { const last = full.slice(this.pos).trim(); if (last) this.add(last, l); this.pos = full.length; }
  }
  private async run() {
    if (this.busy) return;
    this.busy = true;
    while (this.queue.length && !this.dead) {
      const { t, l } = this.queue.shift()!;
      if (!(await speak(t, l, est(t, l)))) this.dead = true;   // something else is talking now
    }
    this.busy = false;
  }
}

/** What the child sees right now, as background for the answer. */
function screenText(): string {
  const t = (q: string) => document.querySelector<HTMLElement>(q)?.innerText.trim() ?? '';
  const vis = (id: string) => { const e = document.getElementById(id); return !!e && !e.hidden; };
  const out: string[] = [];
  if (document.querySelector('.tale-layer')) out.push(`故事《${t('.tale-title')}》：${t('.tale-main')}`);
  else if (vis('modal')) out.push(t('#modal .sheet').slice(0, 700));
  if (document.querySelector('.tour-bar')) out.push(`飞越德国：${t('.tour-zh')}`);
  if (vis('card')) out.push(`地图卡片：${t('#card .card-name')} ${t('#card .card-facts')}`);
  if (vis('subtitle')) out.push(`旅行故事：${t('#sub-main')}`);
  return out.join('\n').slice(0, 1500);
}
function cardTarget(): AskTarget | undefined {
  const c = document.getElementById('card');
  if (!c || c.hidden || document.querySelector('.tale-layer, .tour-bar') || !document.getElementById('modal')!.hidden) return;
  return { label: { zh: c.querySelector('.card-name')?.textContent ?? '', de: c.querySelector('.card-name-de')?.textContent ?? '' }, featureId: c.dataset.feature, kind: c.querySelector('.card-kind')?.textContent ?? '' };
}

let closeOpen: (() => void) | null = null;

export function openAsk(target?: AskTarget) {
  closeOpen?.();
  stopSpeaking();
  const screen = screenText();
  const layer = document.createElement('div');
  layer.className = 'ask-layer';
  layer.innerHTML = `<div class="ask">
    <button class="card-close" aria-label="关闭">✕</button>
    <div class="ask-head"><span class="ask-broom">🧹</span><div><b>${target ? esc(target.label.zh || target.label.de) : '问问小扫'}</b><small>${target ? esc(target.label.zh ? target.label.de : '') : 'Frag Besi'}</small></div></div>
    ${target ? `<div class="ask-quick">
      <button data-q="say"><span>🔊</span>怎么读</button><button data-q="what"><span>❓</span>这是什么</button>
      <button data-q="history"><span>📜</span>讲故事</button><button data-q="meaning"><span>🇩🇪</span>德语怎么说</button></div>` : ''}
    <div class="ask-out" hidden><div class="ask-q"></div><div class="ask-zh"></div><div class="ask-de"></div>
      <div class="row center"><button class="btn" data-again="zh">🔊 中文</button><button class="btn" data-again="de">🔊 Deutsch</button></div></div>
    <button class="ask-mic"><span>🎤</span><b></b></button>
    <form class="ask-type" hidden><textarea rows="2" enterkeyhint="send" aria-label="问题"></textarea><button class="btn go" aria-label="问">➤</button></form>
    <div class="ask-foot"><button class="btn" data-notes>📒 问过的</button><button class="btn" data-type aria-label="家长打字">⌨️</button></div>
  </div>`;
  document.body.appendChild(layer);
  const $ = <T extends HTMLElement = HTMLElement>(q: string) => layer.querySelector<T>(q)!;
  const mic = $<HTMLButtonElement>('.ask-mic'), micText = $('.ask-mic b'), form = $<HTMLFormElement>('.ask-type'), ta = $<HTMLTextAreaElement>('textarea');
  let reader = new Reader();
  let run = 0;               // bumps with every question, so a late answer can't replace a newer one
  let talk: Listening | null = null;
  let last: Bi = { zh: '', de: '' };

  const hush = () => { reader.dead = true; stopSpeaking(); reader = new Reader(); };
  const idle = () => { mic.className = 'ask-mic'; micText.textContent = canListen() ? '按住，说话 · Halten und sprechen' : '点这里，再点键盘上的 🎤 说话'; };
  const close = () => { run++; talk?.cancel(); talk = null; hush(); clearTimeout(autoSend); layer.remove(); if (closeOpen === close) closeOpen = null; };
  closeOpen = close;
  const show = (q: string, a: Bi) => {
    $('.ask-out').hidden = false;
    $('.ask-q').textContent = q;
    $('.ask-zh').textContent = a.zh; $('.ask-de').textContent = a.de;
    last = a;
  };

  async function ask(intent: Intent, question: string, audio?: Blob) {
    const my = ++run;
    const l = langNow();
    hush();
    const voice = reader;
    show(question, { zh: '', de: '' });
    $('.ask-out').classList.add('thinking');
    voice.add(l === 'zh' ? '嗯，小扫想一想。' : 'Hm, Besi denkt nach.', l);
    const q: QA = { id: crypto.randomUUID(), at: Date.now(), intent, question, status: 'queued', screen, audio, ...target };
    const both = intent === 'meaning';     // hearing the German word is the point here
    const part = (a: Bi, done: boolean) => {
      if (my !== run) return;
      show(question, a);
      if (a.zh) $('.ask-out').classList.remove('thinking');
      voice.feed(a[l], l, done || (l === 'zh' && !!a.de));
      if (done && both && l === 'zh') voice.add(a.de, 'de');
    };
    let r = await askBesi(q, (a) => part(a, false));
    if (r.outcome === 'login' && my === run && (await ensureLogin())) r = await askBesi(q, (a) => part(a, false));
    if (my === run) {
      part({ zh: r.zh, de: r.de }, true);
      $('.ask-out').classList.remove('thinking');
    }
  }

  // ---- speak the question: hold and let go, or tap once to start and once to stop ----
  let pressedAt = 0;
  const begin = () => {
    hush(); run++;
    mic.className = 'ask-mic wait'; micText.textContent = '等一下……';
    let t: Listening;
    t = listen(langNow(), (text) => { if (talk === t) micText.textContent = text; },
      () => { if (talk === t) { mic.className = 'ask-mic on'; micText.textContent = '小扫在听……'; } });
    talk = t;
  };
  const finish = async () => {
    const t = talk;
    if (!t) return;
    talk = null;
    mic.className = 'ask-mic wait';
    const heard = await t.stop();
    if (!layer.isConnected || talk) return;
    idle();
    if (heard.text) { void ask('free', heard.text, heard.audio); return; }
    if (!canListen()) { typing(true); reader.add('点一下框框，再点键盘上的话筒，就可以说话啦。', 'zh'); return; }
    reader.add(langNow() === 'zh' ? '小扫没听清，再说一次好吗？' : 'Das habe ich nicht verstanden. Sag es bitte noch einmal!', langNow());
  };
  mic.addEventListener('pointerdown', (e) => {
    if (!canListen()) return;
    e.preventDefault();
    if (talk) { pressedAt = 0; void finish(); return; }
    pressedAt = Date.now();
    try { mic.setPointerCapture(e.pointerId); } catch { /* mouse gone */ }
    begin();
  });
  const up = () => { if (pressedAt && Date.now() - pressedAt > 500) void finish(); pressedAt = 0; };
  mic.addEventListener('pointerup', up);
  mic.addEventListener('pointercancel', up);
  mic.addEventListener('contextmenu', (e) => e.preventDefault());
  mic.onclick = () => { if (!canListen()) typing(true); };

  // ---- keyboard: dictation for the child (sends itself after a pause), typing for parents ----
  let autoSend = 0, dictation = false;
  const typing = (forChild: boolean) => {
    dictation = forChild;
    form.hidden = false;
    ta.placeholder = forChild ? '点键盘上的 🎤 说话' : '家长打字……';
    ta.focus();
  };
  const submit = () => { clearTimeout(autoSend); const t = ta.value.trim(); if (!t) return; ta.value = ''; ta.blur(); void ask('free', t); };
  form.onsubmit = (e) => { e.preventDefault(); submit(); };
  ta.onkeydown = (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); submit(); } };
  ta.oninput = (e) => {
    clearTimeout(autoSend);
    if (dictation && !(e as InputEvent).isComposing && ta.value.trim().length >= 2) autoSend = window.setTimeout(submit, 2500);
  };
  $('[data-type]').onclick = () => {
    if (!form.hidden) { form.hidden = true; if (hasRecognition) { retryListening(); idle(); } return; }
    typing(false);
  };

  $('.card-close').onclick = close;
  layer.addEventListener('click', (e) => { if (e.target === layer) close(); });
  $('[data-notes]').onclick = () => { close(); void openNotes(); };
  $('.ask-head').onclick = () => { if (target) sayName(); };
  layer.querySelectorAll<HTMLButtonElement>('[data-again]').forEach((b) => b.onclick = () => {
    hush(); const l = b.dataset.again as Lang; reader.feed(last[l], l, true);
  });
  const sayName = () => { hush(); if (target!.label.zh) reader.add(target!.label.zh, 'zh'); if (target!.label.de) reader.add(target!.label.de, 'de'); };
  layer.querySelectorAll<HTMLButtonElement>('[data-q]').forEach((b) => b.onclick = () => {
    const k = b.dataset.q as 'say' | Exclude<Intent, 'free'>;
    if (k === 'say') { run++; sayName(); return; }
    const n = (target!.label.zh || target!.label.de).slice(0, 200);
    void ask(k, { what: `“${n}”是什么？`, history: `给我讲一个“${n}”的小故事。`, meaning: `“${n}”用德语怎么说？` }[k]);
  });

  idle();
  reader.add(langNow() === 'zh' ? '你想问什么？' : 'Was möchtest du wissen?', langNow());
}

// ---------- notes: everything asked so far, newest first ----------
const noteRow = (q: QA) => `<div class="note" data-id="${q.id}"><button class="note-main">
  <b>${q.status === 'answered' ? '💡' : '⏳'} ${esc(q.question)}</b>
  ${q.status === 'answered' ? `<span>${esc(q.zh ?? '')}</span><small>${esc(q.de ?? '')}</small>` : '<span>等小扫回来回答</span>'}</button>
  ${q.audio ? '<button class="btn" data-audio aria-label="听录音">🎙️</button>' : ''}</div>`;

function wireNotes(box: HTMLElement, list: QA[]) {
  box.querySelectorAll<HTMLElement>('.note').forEach((el) => {
    const q = list.find((x) => x.id === el.dataset.id)!;
    el.querySelector<HTMLButtonElement>('.note-main')!.onclick = () => {
      stopSpeaking();
      const r = new Reader();
      if (q.status !== 'answered') { r.add('这个问题在等网络。小扫回来就告诉你！', 'zh'); return; }
      const l = langNow(); r.add(q.question, 'zh'); r.feed(q[l] ?? '', l, true);
    };
    const a = el.querySelector<HTMLButtonElement>('[data-audio]');
    if (a) a.onclick = () => {
      stopSpeaking();
      const url = URL.createObjectURL(q.audio!), au = new Audio(url);
      au.onended = () => URL.revokeObjectURL(url);
      void au.play().catch(() => URL.revokeObjectURL(url));
    };
  });
}

export async function openNotes() {
  const list = (await allQA()).slice().reverse();
  const layer = document.createElement('div');
  layer.className = 'ask-layer';
  layer.innerHTML = `<div class="ask notes"><button class="card-close" aria-label="关闭">✕</button><h2>📒 问过小扫的 · Meine Fragen</h2>
    ${list.map(noteRow).join('') || '<p>还没有问题。按住 🎤 问小扫吧！</p>'}</div>`;
  document.body.appendChild(layer);
  const close = () => { stopSpeaking(); layer.remove(); };
  layer.querySelector<HTMLButtonElement>('.card-close')!.onclick = close;
  layer.addEventListener('click', (e) => { if (e.target === layer) close(); });
  wireNotes(layer, list);
}

/** The questions part of a map card. */
export async function renderAskBlock(box: HTMLElement, target: AskTarget) {
  const list = (await allQA()).filter((q) => q.featureId === target.featureId).reverse().slice(0, 8);
  const old = (await getQuestions()).filter((q) => q.featureId === target.featureId);
  box.innerHTML = `<button class="ask-card">🎤 <span><b>问问小扫</b><br>Frag Besi</span></button>
    ${list.map(noteRow).join('')}${old.map((q) => `<div class="note"><div class="note-main"><b>✏️ ${esc(q.text)}</b></div></div>`).join('')}`;
  box.querySelector<HTMLButtonElement>('.ask-card')!.onclick = () => openAsk(target);
  wireNotes({ querySelectorAll: (s: string) => box.querySelectorAll(`${s}[data-id]`) } as unknown as HTMLElement, list);
}

// ---------- long press anywhere ----------
// Left alone: the ask panel itself, inputs, and everything where a long press already means
// "parent" (extras.ts onLongPress) or "record".
const SKIP = '#map, .ask-layer, .login-layer, .pin-layer, .parent-sheet, .review-layer, input, textarea, select, #btn-play, .day-head, .clue-pic, [data-act=seen], #btn-ask';
const PAIRS = ['.sub-body', '.tale-text', '.tour-text', '.i-text', '.card-facts'];

function textTarget(el: HTMLElement): AskTarget | undefined {
  const clean = (s: string) => s.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 300);
  const pair = el.closest<HTMLElement>(PAIRS.join(','));
  if (pair && pair.children.length >= 2) {
    const t = Array.from(pair.children, (c) => clean(c.textContent ?? '')).filter(Boolean);
    const zh = t.find((x) => CJK.test(x)) ?? '';
    return { label: { zh, de: t.find((x) => !CJK.test(x)) ?? '' }, featureId: feature(el), kind: '一句话' };
  }
  const box = el.closest<HTMLElement>('button, [data-say], p, h2, h3, h4, li') ?? el;
  const text = clean(box.innerText || '') || box.getAttribute('aria-label') || '';
  if (!text || (box === el && el.children.length > 4)) return;   // empty space of a big panel
  return { label: CJK.test(text) ? { zh: text, de: '' } : { zh: '', de: text }, featureId: feature(el), kind: box.tagName === 'BUTTON' ? 'App 里的按钮' : '一句话' };
}
const feature = (el: HTMLElement) => el.closest<HTMLElement>('#card')?.dataset.feature;

export function initAsk(o: { lang: () => Lang; map: MapView; canvas: HTMLCanvasElement; kindName: (k: string) => string }) {
  langNow = o.lang;
  const btn = document.createElement('button');
  btn.id = 'btn-ask';
  btn.setAttribute('aria-label', '问问小扫');
  btn.innerHTML = '<span>🎤</span><b>问小扫</b>';
  btn.onclick = () => openAsk(cardTarget());
  document.body.appendChild(btn);

  let timer = 0, x = 0, y = 0, fired = false;
  const stop = () => clearTimeout(timer);
  document.addEventListener('pointerdown', (e) => {
    stop(); fired = false;
    if (!e.isPrimary) return;                 // two fingers = zooming the map
    const el = e.target as HTMLElement;
    x = e.clientX; y = e.clientY;
    const onMap = el === o.canvas;
    if (!onMap && el.closest?.(SKIP)) return;
    timer = window.setTimeout(() => {
      let t: AskTarget | undefined;
      if (onMap) {
        const r = o.canvas.getBoundingClientRect();
        const p = o.map.viewport.toWorld(x - r.left, y - r.top);
        const f = o.map.hitTest(p.x, p.y);
        if (f) t = { label: f.name, featureId: f.id, kind: o.kindName(f.kind) };
      } else t = textTarget(el);
      if (t) { fired = !onMap; openAsk(t); }
    }, 650);
  }, true);
  document.addEventListener('pointermove', (e) => { if (Math.hypot(e.clientX - x, e.clientY - y) > 12) stop(); }, true);
  document.addEventListener('pointerup', stop, true);
  document.addEventListener('pointercancel', stop, true);
  // The tap that ends a long press must not also press the button.
  document.addEventListener('click', (e) => { if (fired) { fired = false; e.stopPropagation(); e.preventDefault(); } }, true);

  // Quiz words and collection tiles ask through this event (quiz.ts, collection.ts).
  window.addEventListener('besi:ask', (e) => {
    const d = (e as CustomEvent<{ featureId: string; kind: string; text: Bi }>).detail;
    e.preventDefault();
    openAsk({ label: d.text, featureId: d.featureId, kind: d.kind === 'quiz' ? '答题里的一句话' : '收集册里的东西' });
  });

  const flush = () => void flushQuestions();
  window.addEventListener('online', flush);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) flush(); });
  setInterval(flush, 2 * 60_000);
  flush();
}
