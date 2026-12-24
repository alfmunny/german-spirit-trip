// Original poem viewer (2026-12-24): the German original, stanza by stanza, read by the German
// voice, each stanza followed by Besi's plain Chinese explanation. Every line is tappable
// (opens the ask panel via besi:ask, or reads the line aloud), because the kids can't read yet.
import type { Poem } from '../content/poems';
import { speak, stopSpeaking } from '../story/speech';
import { estimate } from './talePlayer';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
let token = 0;

export function openPoem(p: Poem, onClose?: () => void) {
  token++; stopSpeaking();
  let withZh = true;
  const layer = document.createElement('div');
  layer.className = 'tale-layer poem-layer';
  layer.innerHTML = `<div class="tale poem">
    <button class="card-close" aria-label="关闭">✕</button>
    <div class="tale-title">📜 ${esc(p.title.zh)} <small>${esc(p.title.de)}</small></div>
    <div class="tale-kind">${esc(p.author)} · ${p.year} · 原文 ${p.stanzas.length} 节</div>
    <div class="poem-bar">
      <button class="btn go" data-act="all">▶ 从头听</button>
      <button class="btn" data-act="stop">⏸</button>
      <button class="btn" data-act="zh">🇨🇳 中文讲解：开</button>
    </div>
    <div class="poem-body">${p.stanzas.map((s, k) => `<div class="poem-st" data-k="${k}">
      <div class="poem-de">${s.de.split('\n').map((l, j) => `<button class="poem-line" data-l="${j}">${esc(l)}</button>`).join('')}</div>
      <div class="poem-zh"><b>🧹</b> ${esc(s.zh)}</div>
      <div class="poem-st-btns"><button class="p-chip" data-hear="${k}">🔊 德语</button><button class="p-chip" data-explain="${k}">🇨🇳 讲解</button></div>
    </div>`).join('')}</div>
    <div class="poem-src">${esc(p.source)}。${esc(p.note)}</div>
  </div>`;
  document.body.appendChild(layer);
  const $ = (s: string) => layer.querySelector<HTMLElement>(s)!;
  const mark = (k: number) => layer.querySelectorAll<HTMLElement>('.poem-st').forEach((el, i) => {
    el.classList.toggle('on', i === k);
    if (i === k) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  const readStanza = async (k: number, my: number, zh = withZh) => {
    mark(k);
    const s = p.stanzas[k];
    for (const line of s.de.split('\n')) {
      if (my !== token) return false;
      if (!(await speak(line, 'de', estimate(line, 'de')))) return false;
    }
    if (zh && my === token) return speak(s.zh, 'zh', estimate(s.zh, 'zh'));
    return my === token;
  };
  const playFrom = async (k: number) => {
    const my = ++token;
    for (let i = k; i < p.stanzas.length; i++) if (!(await readStanza(i, my))) return;
  };
  const close = () => { token++; stopSpeaking(); layer.remove(); onClose?.(); };
  $('.card-close').onclick = close;
  $('[data-act=all]').onclick = () => playFrom(0);
  $('[data-act=stop]').onclick = () => { token++; stopSpeaking(); };
  $('[data-act=zh]').onclick = (e) => { withZh = !withZh; (e.target as HTMLElement).textContent = `🇨🇳 中文讲解：${withZh ? '开' : '关'}`; };
  layer.querySelectorAll<HTMLButtonElement>('[data-hear]').forEach((b) => b.onclick = () => { const my = ++token; readStanza(Number(b.dataset.hear), my, false); });
  layer.querySelectorAll<HTMLButtonElement>('[data-explain]').forEach((b) => b.onclick = () => {
    const k = Number(b.dataset.explain); ++token; mark(k); speak(p.stanzas[k].zh, 'zh', estimate(p.stanzas[k].zh, 'zh'));
  });
  layer.querySelectorAll<HTMLElement>('.poem-st').forEach((st) => {
    const k = Number(st.dataset.k);
    st.querySelectorAll<HTMLButtonElement>('.poem-line').forEach((b) => b.onclick = () => {
      ++token; mark(k);
      const text = { de: b.textContent ?? '', zh: p.stanzas[k].zh };
      const ev = new CustomEvent('besi:ask', { detail: { featureId: `${p.id}:${k}:${b.dataset.l}`, kind: 'poem', text }, cancelable: true });
      if (window.dispatchEvent(ev)) speak(text.de, 'de', estimate(text.de, 'de'));
    });
  });
}
