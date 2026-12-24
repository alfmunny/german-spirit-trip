// Full-length story player (2026-12-23): one scene = one sentence + one big picture,
// read aloud one after another with subtitles. Pause, back, next. Tap any word area
// to replay the sentence. Used for place tales (童话/传说) and writers' works.
import type { Tale } from '../content/tales';
import { speak, stopSpeaking } from '../story/speech';
import { poemsFor } from '../content/poems';
import { openPoem } from './poemPlayer';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
let token = 0;   // bumps on every stop, so an old reading chain never continues

export function stopTale() { token++; stopSpeaking(); }

export function openTale(t: Tale, lang: 'zh' | 'de' = 'zh', onClose?: () => void) {
  stopTale();
  const layer = document.createElement('div');
  layer.className = 'tale-layer';
  layer.innerHTML = `<div class="tale">
    <button class="card-close" aria-label="关闭">✕</button>
    <div class="tale-title">${esc(t.title.zh)} <small>${esc(t.title.de)}</small></div>
    <div class="tale-kind">${t.kind === 'life' ? '👤 一生' : t.kind === 'work' ? '📚 作品' : t.kind === 'legend' ? '🏰 传说' : '📖 童话'} · 约 ${Math.max(1, Math.round(minutes(t)))} 分钟 · ${esc(t.source.zh)}</div>
    ${poemsFor(t.id).length ? `<div class="tale-poems">${poemsFor(t.id).map((p) => `<button class="p-chip poem-go" data-poem="${p.id}">📜 原诗：${esc(p.title.de)}</button>`).join('')}</div>` : ''}
    ${t.chapters ? `<div class="tale-chapters">${t.chapters.map((c, k) => `<button class="p-chip" data-ch="${c.at}">${k + 1}. ${esc(c.title.zh)}</button>`).join('')}</div>` : ''}
    <div class="tale-pic" aria-hidden="true"></div>
    <div class="tale-text"><div class="tale-main"></div><div class="tale-alt"></div></div>
    <div class="tale-bar"><div class="tale-progress"></div></div>
    <div class="tale-controls">
      <button class="btn" data-act="prev" aria-label="上一句">⏮</button>
      <button class="btn go" data-act="play" aria-label="播放">⏸</button>
      <button class="btn" data-act="next" aria-label="下一句">⏭</button>
      <button class="btn" data-act="lang">${lang === 'zh' ? '中文' : 'Deutsch'}</button>
    </div>
  </div>`;
  document.body.appendChild(layer);
  const $ = (s: string) => layer.querySelector<HTMLElement>(s)!;
  let i = 0;
  let playing = true;

  const show = () => {
    const sc = t.scenes[i];
    $('.tale-pic').textContent = sc.pic;
    $('.tale-pic').classList.remove('pop'); void $('.tale-pic').offsetWidth; $('.tale-pic').classList.add('pop');
    $('.tale-main').textContent = sc[lang];
    $('.tale-alt').textContent = sc[lang === 'zh' ? 'de' : 'zh'];
    layer.querySelectorAll<HTMLElement>('[data-ch]').forEach((b, k, all) => {
      const next = all[k + 1] ? Number(all[k + 1].dataset.ch) : Infinity;
      b.classList.toggle('on', i >= Number(b.dataset.ch) && i < next);
    });
    $('.tale-progress').style.width = `${((i + 1) / t.scenes.length) * 100}%`;
    if (playing) void import('./collection').then((c) => c.markHeard(t.id, i, t.scenes.length));
  };
  const run = async () => {
    const my = ++token;
    while (playing && i < t.scenes.length && my === token) {
      show();
      const text = t.scenes[i][lang];
      const ok = await speak(text, lang, estimate(text, lang));
      if (my !== token || !playing) return;
      // Something else started reading: stop here instead of reading over it.
      if (!ok) { playing = false; $('[data-act=play]').textContent = '▶'; return; }
      await new Promise((r) => setTimeout(r, 350));
      if (my !== token || !playing) return;
      if (i < t.scenes.length - 1) i++;
      else { playing = false; $('[data-act=play]').textContent = '🔁'; return; }
    }
  };
  const setPlay = (p: boolean) => {
    playing = p;
    $('[data-act=play]').textContent = p ? '⏸' : '▶';
    if (p) run(); else stopTale();
  };
  const jump = (to: number) => {
    i = Math.max(0, Math.min(t.scenes.length - 1, to));
    stopTale(); show();
    if (playing) run();
  };
  const close = () => { stopTale(); playing = false; layer.remove(); onClose?.(); };

  $('.card-close').onclick = close;
  $('[data-act=prev]').onclick = () => jump(i - 1);
  $('[data-act=next]').onclick = () => jump(i + 1);
  $('[data-act=play]').onclick = () => {
    if (!playing && i >= t.scenes.length - 1 && $('[data-act=play]').textContent === '🔁') { i = 0; }
    setPlay(!playing);
  };
  $('[data-act=lang]').onclick = () => {
    lang = lang === 'zh' ? 'de' : 'zh';
    $('[data-act=lang]').textContent = lang === 'zh' ? '中文' : 'Deutsch';
    jump(i);
  };
  layer.querySelectorAll<HTMLButtonElement>('[data-ch]').forEach((b) => b.onclick = () => { playing = true; $('[data-act=play]').textContent = '⏸'; jump(Number(b.dataset.ch)); });
  layer.querySelectorAll<HTMLButtonElement>('[data-poem]').forEach((b) => b.onclick = () => {
    playing = false; stopTale(); $('[data-act=play]').textContent = '▶';
    openPoem(poemsFor(t.id).find((p) => p.id === b.dataset.poem)!);
  });
  $('.tale-text').onclick = () => jump(i);   // tap the sentence to hear it again
  show();
  run();
}

export function estimate(text: string, lang: 'zh' | 'de') {
  return lang === 'zh' ? Math.max(1.5, text.length / 4.2) : Math.max(1.5, text.split(/\s+/).length / 2.3);
}
export function minutes(t: Tale) {
  return t.scenes.reduce((a, s) => a + estimate(s.zh, 'zh') + 0.35, 0) / 60;
}
