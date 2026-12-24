// Opening animation (2026-12-23, family wish: "a beginning, like the first page of a book").
// About a minute: Goethe's study at night, the wind blows the five pages over Germany,
// Besi wakes up and asks for help, our van and the route light up, "the journey begins".
// Plays on first launch, can be skipped (✕ or "跳过") and replayed from the 🎬 chip.
import * as store from '../store';
import { speak, stopSpeaking } from '../story/speech';

interface Shot { cls: string; art: string; zh: string; de: string }

const PAGES5 = ['💡', '💪', '🧚', '🔍', '✒️'];
export const SHOTS: Shot[] = [
  { cls: 'night', art: '<div class="i-moon">🌙</div><div class="i-house">🏠</div><div class="i-stars">✨　✨　✨</div>',
    zh: '很久很久以前，在一个叫魏玛的小城里，住着一位诗人，他叫歌德。', de: 'Vor langer Zeit lebte in der kleinen Stadt Weimar ein Dichter namens Goethe.' },
  { cls: 'study', art: '<div class="i-desk">🕯️ <span class="i-book">📖</span> 🪶</div>',
    zh: '歌德有一本魔法书。书里有五页最珍贵的纸：发明、力量、童话、好奇，还有诗。', de: 'Goethe hatte ein Zauberbuch mit fünf kostbaren Seiten: Erfindung, Kraft, Märchen, Neugier und Dichtung.' },
  { cls: 'study', art: `<div class="i-desk">🕯️ <span class="i-book">📖</span> 🪶</div><div class="i-pages">${PAGES5.map((p, i) => `<span style="--i:${i}">${p}</span>`).join('')}</div>`,
    zh: '有一天夜里，窗户“砰”地开了，一阵大风吹进来，呼——！', de: 'Eines Nachts flog das Fenster auf, und ein großer Wind kam herein: Huiii!' },
  { cls: 'map', art: `<div class="i-de">🇩🇪</div><div class="i-fly">${PAGES5.map((p, i) => `<span style="--i:${i}">${p}</span>`).join('')}</div>`,
    zh: '五页书飞出窗外，飞过森林，飞过河流，落到了德国的五个地方。', de: 'Die fünf Seiten flogen hinaus, über Wälder und Flüsse, und landeten an fünf Orten in Deutschland.' },
  { cls: 'study', art: '<div class="i-broom">🧹</div><div class="i-zz">💤</div>',
    zh: '书房的角落里，有一把小扫帚，它是魔法师学徒的扫帚，名字叫小扫。', de: 'In der Ecke stand ein kleiner Besen, der Besen des Zauberlehrlings. Er heißt Besi.' },
  { cls: 'study', art: '<div class="i-broom awake">🧹</div><div class="i-bang">❗</div>',
    zh: '小扫一下子醒了：“哎呀！歌德爷爷的书页不见了！”', de: 'Besi wachte auf: „Oje! Goethes Seiten sind weg!“' },
  { cls: 'day', art: '<div class="i-broom awake big">🧹</div><div class="i-heart">💛</div>',
    zh: '“我一个人找不到。你愿意帮我吗？我们一起把五页书找回来！”', de: '„Allein schaffe ich das nicht. Hilfst du mir? Wir holen die fünf Seiten zusammen zurück!“' },
  { cls: 'road', art: '<div class="i-road"></div><div class="i-van">🚐</div><div class="i-fam">👨‍👩‍👧‍👦</div>',
    zh: '正好，你们一家要开着大车，环游德国！', de: 'Und eure Familie fährt gerade mit dem großen Bus durch Deutschland!' },
  { cls: 'road', art: '<div class="i-route"><span>慕尼黑</span>·<span>斯图加特</span>·<span>多特蒙德</span>·<span>汉诺威</span>·<span>布伦瑞克</span>·<span>吕贝克</span>·<span>魏玛</span>·<span>🏠</span></div><div class="i-van go">🚐🧹</div>',
    zh: '从慕尼黑出发，去斯图加特、多特蒙德、汉诺威、布伦瑞克、吕贝克和魏玛，最后回家。', de: 'Von München nach Stuttgart, Dortmund, Hannover, Braunschweig, Lübeck und Weimar und wieder heim.' },
  { cls: 'day', art: '<div class="i-cheer">🎉 🧹 🎉</div>',
    zh: '每到一个地方，看一看，拍一拍，问一问。我们的旅程开始啦！', de: 'An jedem Ort schauen wir, fotografieren und fragen. Unsere Reise beginnt!' },
];

let token = 0;

export async function introSeen() { return !!(await store.kvGet<number>('introSeen')); }

export function playIntro(): Promise<void> {
  return new Promise((resolve) => {
    const my = ++token;
    stopSpeaking();
    const el = document.createElement('div');
    el.className = 'intro';
    el.innerHTML = `<div class="i-stage"></div>
      <div class="i-text"><div class="i-zh"></div><div class="i-de2"></div></div>
      <div class="i-dots">${SHOTS.map(() => '<i></i>').join('')}</div>
      <button class="btn i-skip">跳过 ⏭</button>`;
    document.body.appendChild(el);
    const stage = el.querySelector<HTMLElement>('.i-stage')!;
    let i = -1;
    const end = async () => {
      if (my !== token) return;
      token++;
      stopSpeaking();
      el.classList.add('out');
      setTimeout(() => el.remove(), 700);
      await store.kvSet('introSeen', Date.now());
      resolve();
    };
    const show = (k: number) => {
      if (my !== token) return;
      if (k >= SHOTS.length) { end(); return; }
      i = k;
      const s = SHOTS[k];
      el.className = `intro ${s.cls}`;
      stage.innerHTML = s.art;
      el.querySelector('.i-zh')!.textContent = s.zh;
      el.querySelector('.i-de2')!.textContent = s.de;
      el.querySelectorAll('.i-dots i').forEach((d, j) => d.classList.toggle('on', j <= k));
      const est = Math.max(3, s.zh.length / 4.2);
      const shown = Date.now();
      speak(s.zh, 'zh', est).then((ok) => {
        if (!ok) return;
        const wait = Math.max(600, 2500 - (Date.now() - shown));   // pictures stay at least ~2.5 s
        setTimeout(() => { if (my === token && i === k) show(k + 1); }, wait);
      });
    };
    el.querySelector<HTMLButtonElement>('.i-skip')!.onclick = (e) => { e.stopPropagation(); end(); };
    // Tap anywhere: next picture.
    el.onclick = () => { stopSpeaking(); show(i + 1); };
    show(0);
  });
}
