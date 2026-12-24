// Chapter quiz (M5): one question at a time, everything read aloud (the kids can't read yet).
// Learning, not scoring: no points, no "wrong" counts. A wrong pick gets a gentle explanation,
// the right answer glows, and the child taps it to go on. Progress is kept per chapter, so the
// quiz can be closed any time and continues where it stopped. Finishing a chapter's quiz
// brings its book page back (nothing is mandatory: the page can also come from the story,
// the clues or a parent pass).
import { questionsFor, type Question } from '../content/questions';
import { PAGES as PAGES0 } from '../content/quests';
const PAGES: Record<number, { zh: string; de: string }> = { ...PAGES0, 6: { zh: '家之页', de: 'Seite der Heimat' } };
import { speak, stopSpeaking } from '../story/speech';
import { estimate } from './talePlayer';
import * as store from '../store';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const NUM = ['①', '②', '③', '④'];
const CHEER = [
  { zh: '答对啦！', de: 'Richtig!' }, { zh: '真棒！', de: 'Super!' }, { zh: '对了，你真会听！', de: 'Genau, gut zugehört!' },
  { zh: '太厉害了！', de: 'Toll gemacht!' },
];

// "哪里不懂点哪里": the ask panel (terminal side, src/ui/ask*) listens for this event.
// Until it exists, the tap just reads the words again.
function askBesi(id: string, text: { zh: string; de: string }) {
  const ev = new CustomEvent('besi:ask', { detail: { featureId: id, kind: 'quiz', text }, cancelable: true });
  if (window.dispatchEvent(ev)) speak(text.zh, 'zh', estimate(text.zh, 'zh'));
}

export const getQuizDone = async () => (await store.kvGet<Record<number, number>>('quizDone')) ?? {};

function shuffle<T>(a: T[], seed: string): T[] {
  // stable per question, so the order doesn't jump when the child comes back
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const r = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) / 4294967296);
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

export async function openQuiz(chapter: number, lang: 'zh' | 'de' = 'zh', onDone?: (chapter: number) => void) {
  const qs = questionsFor(chapter);
  if (!qs.length) return;
  stopSpeaking();
  const at = (await store.kvGet<Record<number, number>>('quizAt')) ?? {};
  let i = Math.min(at[chapter] ?? 0, qs.length - 1);
  let token = 0;
  const layer = document.createElement('div');
  layer.className = 'quiz-layer';
  document.body.appendChild(layer);
  const other = () => (lang === 'zh' ? 'de' : 'zh');
  const close = () => { token++; stopSpeaking(); layer.remove(); };

  const say = async (my: number, parts: { t: string; l: 'zh' | 'de' }[]) => {
    for (const p of parts) {
      if (my !== token || !p.t) return false;
      if (!(await speak(p.t, p.l, estimate(p.t, p.l)))) return false;
    }
    return true;
  };

  const render = () => {
    const q: Question = qs[i];
    const opts = shuffle(q.options, q.id);
    const my = ++token;
    layer.innerHTML = `<div class="quiz-sheet">
      <button class="card-close" aria-label="关闭">✕</button>
      <div class="quiz-head">🎯 ${chapter <= 5 ? `第${chapter}章` : '尾声'} · ${esc(PAGES[chapter]?.zh ?? '')}</div>
      <div class="quiz-dots">${qs.map((_, k) => `<span class="${k < i ? 'done' : k === i ? 'now' : ''}"></span>`).join('')}</div>
      ${q.paper ? '<div class="quiz-paper">🗺️ 打开我们的大地图，在地图上找答案！</div>' : ''}
      <button class="quiz-question" data-say>
        <span class="qq-main">${esc(q.q[lang])}</span>
        <span class="qq-alt">${esc(q.q[other()])}</span>
        <span class="qq-hear" aria-hidden="true">🔊</span>
      </button>
      <button class="qq-ask" aria-label="问问小扫">❓ 问问小扫</button>
      <div class="quiz-options">${opts.map((o, k) => `
        <div class="quiz-opt" data-k="${k}">
          <button class="qo-pick" aria-label="选这个"><span class="qo-num">${NUM[k]}</span>
            <span class="qo-text"><b>${esc(o.t[lang])}</b><small>${esc(o.t[other()])}</small></span></button>
          <button class="qo-hear" aria-label="听一听">🔊</button>
          <button class="qo-ask" aria-label="问问小扫">❓</button>
        </div>`).join('')}</div>
      <div class="quiz-explain" hidden></div>
      <div class="quiz-nav">
        <button class="btn" data-act="prev" ${i === 0 ? 'disabled' : ''} aria-label="上一题">⏮</button>
        <button class="btn go" data-act="next" hidden>下一题 ▶</button>
        <button class="btn" data-act="skip" aria-label="跳过这一题">跳过 ⏭</button>
      </div>
    </div>`;
    const $ = (s: string) => layer.querySelector<HTMLElement>(s)!;
    $('.card-close').onclick = close;
    const readAll = () => { const m = ++token; say(m, [{ t: q.q[lang], l: lang }, ...opts.map((o, k) => ({ t: lang === 'zh' ? `${'一二三四'[k]}，${o.t.zh}` : `${k + 1}: ${o.t.de}`, l: lang }))]); };
    $('.quiz-question').onclick = readAll;
    $('.qq-ask').onclick = () => askBesi(q.id, q.q);
    let solved = false;
    layer.querySelectorAll<HTMLElement>('.quiz-opt').forEach((el) => {
      const o = opts[Number(el.dataset.k)];
      el.querySelector<HTMLButtonElement>('.qo-ask')!.onclick = () => askBesi(q.id, o.t);
      el.querySelector<HTMLButtonElement>('.qo-hear')!.onclick = () => { const m = ++token; say(m, [{ t: o.t[lang], l: lang }]); };
      el.querySelector<HTMLButtonElement>('.qo-pick')!.onclick = async () => {
        if (solved) return;
        const m = ++token;
        const ex = $('.quiz-explain');
        ex.hidden = false;
        ex.innerHTML = `<b>🧹</b> <span>${esc(q.explain[lang])}</span><small>${esc(q.explain[other()])}</small>`;
        if (o.ok) {
          solved = true;
          el.classList.add('right');
          layer.querySelectorAll('.quiz-opt:not(.right)').forEach((x) => x.classList.add('dim'));
          $('[data-act=next]').hidden = false;
          $('[data-act=skip]').hidden = true;
          const c = CHEER[(i + chapter) % CHEER.length];
          await say(m, [{ t: c[lang], l: lang }, { t: q.explain[lang], l: lang }]);
        } else {
          el.classList.add('nope');
          const right = [...layer.querySelectorAll<HTMLElement>('.quiz-opt')].find((x) => opts[Number(x.dataset.k)].ok)!;
          right.classList.add('hint');
          const correct = opts.find((x) => x.ok)!;
          await say(m, [
            { t: lang === 'zh' ? `差一点点！正确的是：${correct.t.zh}。` : `Fast! Richtig ist: ${correct.t.de}.`, l: lang },
            { t: q.explain[lang], l: lang },
            { t: lang === 'zh' ? '你来点一下亮亮的那个吧！' : 'Tipp auf die leuchtende Antwort!', l: lang },
          ]);
        }
      };
    });
    const go = async (to: number) => {
      if (to >= qs.length) return finish();
      i = Math.max(0, to);
      at[chapter] = i;
      await store.kvSet('quizAt', at, { noHistory: true });
      render();
    };
    $('[data-act=next]').onclick = () => go(i + 1);
    $('[data-act=skip]').onclick = () => go(i + 1);
    $('[data-act=prev]').onclick = () => go(i - 1);
    // read the question and its choices when it appears
    setTimeout(() => { if (my === token) readAll(); }, 250);
  };

  const finish = async () => {
    const done = await getQuizDone();
    done[chapter] = Date.now();
    await store.kvSet('quizDone', done);
    at[chapter] = 0;
    await store.kvSet('quizAt', at, { noHistory: true });
    const pages = (await store.kvGet<number[]>('pages')) ?? [];
    if (chapter <= 5 && !pages.includes(chapter)) { pages.push(chapter); await store.kvSet('pages', pages); }
    const my = ++token;
    layer.innerHTML = `<div class="quiz-sheet quiz-end">
      <div class="quiz-burst">📜✨</div>
      <h2>${lang === 'zh' ? '这一章闯关完成！' : 'Kapitel geschafft!'}</h2>
      <p>${esc(PAGES[chapter]?.zh ?? '')} · ${esc(PAGES[chapter]?.de ?? '')}</p>
      <button class="btn go" data-act="ok">${lang === 'zh' ? '太好了！' : 'Juhu!'}</button>
    </div>`;
    layer.querySelector<HTMLButtonElement>('[data-act=ok]')!.onclick = () => { close(); onDone?.(chapter); };
    await say(my, [{ t: lang === 'zh' ? `你听得真认真！${PAGES[chapter]?.zh ?? '这一页'}飞回到魔法书里啦！` : `Du hast so gut zugehört! Die ${PAGES[chapter]?.de ?? 'Seite'} fliegt zurück ins Zauberbuch!`, l: lang }]);
  };

  render();
}
