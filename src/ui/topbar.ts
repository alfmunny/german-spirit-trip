// The top bar: the title "德国精神之旅" is a home button with a small menu, and the five
// book pages answer when tapped (a missing page says where it hides and flies there,
// a found one tells its ending again). Everything is spoken: the kids can't read yet.
import type { MapView } from '../map/MapView';
import { speak, stopSpeaking } from '../story/speech';
import { CLUES, PAGES, PAGE_NEEDS } from '../content/quests';
import { TRIP } from '../content/trip';
import { LEGS } from '../content/legs';
import * as store from '../store';
import type { Bi } from '../content/types';

const T = (zh: string, de: string): Bi => ({ zh, de });
const esc = (t: string) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const CH = ['', '①', '②', '③', '④', '⑤'];

/** Where each page hides, in words a child understands. */
const WHERE: Record<number, Bi> = {
  1: T('斯图加特和美因茨', 'Stuttgart und Mainz'),
  2: T('多特蒙德和鲁尔区的煤矿', 'Dortmund und den Zechen im Ruhrgebiet'),
  3: T('汉诺威和童话小城哈默尔恩', 'Hannover und der Märchenstadt Hameln'),
  4: T('狮子城布伦瑞克', 'der Löwenstadt Braunschweig'),
  5: T('诗人的城市魏玛', 'der Dichterstadt Weimar'),
};

export interface TopbarCtx {
  map: MapView;
  lang: () => 'zh' | 'de';
  pages: () => Promise<number[]>;
  broomAt: () => [number, number];
  closeAll: () => void;            // close every card, book, film or tour that is open
  playIntro: () => void;
  showEnding: (chapter: number) => void;
}

export function setupTopbar(ctx: TopbarCtx) {
  const title = document.querySelector<HTMLElement>('#topbar .title')!;
  title.setAttribute('role', 'button');
  title.tabIndex = 0;
  title.onclick = () => openMenu(ctx, title);

  const pages = document.getElementById('pages')!;
  pages.onclick = (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('.page');
    if (!el) return;
    const n = [...pages.children].indexOf(el) + 1;
    el.classList.remove('turn'); void el.offsetWidth; el.classList.add('turn');
    void openPage(ctx, n);
  };
}

function pop(html: string, near?: HTMLElement) {
  document.getElementById('tb-pop')?.remove();
  const p = document.createElement('div');
  p.id = 'tb-pop';
  p.className = 'tb-pop';
  p.innerHTML = html;
  document.body.appendChild(p);
  const bar = document.getElementById('topbar')!.getBoundingClientRect();
  p.style.top = `${Math.round(bar.bottom + 8)}px`;
  if (near && window.innerWidth > 700) {
    const r = near.getBoundingClientRect();
    p.style.left = `${Math.max(8, Math.min(window.innerWidth - p.offsetWidth - 8, r.left))}px`;
  }
  const away = (e: PointerEvent) => { if (!p.contains(e.target as Node) && !near?.contains(e.target as Node)) close(); };
  const close = () => { p.remove(); document.removeEventListener('pointerdown', away, true); };
  setTimeout(() => document.addEventListener('pointerdown', away, true), 0);
  p.querySelector<HTMLButtonElement>('.tb-x')?.addEventListener('click', () => { stopSpeaking(); close(); });
  return { p, close };
}

function todayStop() {
  const d = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' });
  const day = TRIP.find((t) => t.date === d) ?? (d < TRIP[0].date ? TRIP[0] : TRIP[TRIP.length - 1]);
  return day;
}

function openMenu(ctx: TopbarCtx, title: HTMLElement) {
  const { map } = ctx;
  ctx.closeAll();
  map.select(null);
  map.fit();
  const day = todayStop();
  const items: [string, Bi, () => void][] = [
    ['🧹', T('飞到小扫这里', 'Zu Besi fliegen'), () => { const [x, y] = ctx.broomAt(); map.flyTo(x, y, 1.6, 1200); }],
    ['📍', T(`今天这一站：${map.features.get('city:' + day.to)?.name.zh ?? ''}`, `Heute: ${map.features.get('city:' + day.to)?.name.de ?? ''}`), () => {
      const f = map.features.get('city:' + day.to); if (f?.at) { map.flyTo(f.at[0], f.at[1], 1.8, 1200); map.select(f.id); }
    }],
    ['🗺️', T('看整个德国', 'Ganz Deutschland'), () => map.fit()],
    ['🌍', T('看德国和邻国', 'Deutschland und Nachbarn'), () => map.showEurope()],
    ['🎬', T('再看一遍开头', 'Den Anfang nochmal'), () => ctx.playIntro()],
  ];
  const l = ctx.lang();
  const { p, close } = pop(`<div class="tb-head"><b>🏠 ${l === 'zh' ? '回到地图' : 'Zurück zur Karte'}</b><button class="tb-x" aria-label="关闭">✕</button></div>
    ${items.map(([ico, t], i) => `<button class="tb-item" data-i="${i}"><span>${ico}</span><span>${esc(t[l])}<small>${esc(t[l === 'zh' ? 'de' : 'zh'])}</small></span></button>`).join('')}`, title);
  p.querySelectorAll<HTMLButtonElement>('.tb-item').forEach((b) => b.onclick = () => {
    const [, t, run] = items[Number(b.dataset.i)];
    speak(t[ctx.lang()], ctx.lang(), 2);
    close(); run();
  });
  speak(l === 'zh' ? '回到地图啦。想去哪里？' : 'Zurück zur Karte. Wohin möchtest du?', l, 2);
}

async function openPage(ctx: TopbarCtx, n: number) {
  const { map } = ctx;
  const l = ctx.lang();
  const got = (await ctx.pages()).includes(n);
  const clues = CLUES.filter((c) => c.chapter === n && !c.bonus);
  const finds = (await store.kvGet<Record<string, unknown>>('clueFinds')) ?? {};
  const found = clues.filter((c) => finds[c.id]).length;
  const name = PAGES[n];
  const ending = LEGS.find((g) => g.chapter === n && !g.noPage) ? n : 0;
  const say: Bi = got
    ? T(`这是找回来的第${CH[n]}页，${name.zh}！${ending ? '想再听一遍这一章的结尾吗？' : ''}`, `Das ist Seite ${n}, die ${name.de}! Wir haben sie wieder.${ending ? ' Möchtest du das Ende des Kapitels nochmal hören?' : ''}`)
    : T(`第${CH[n]}页，${name.zh}，还藏在${WHERE[n].zh}。到那里去找小扫的线索，拍下照片，找到${PAGE_NEEDS}个，这一页就回来了！`,
        `Seite ${n}, die ${name.de}, versteckt sich in ${WHERE[n].de}. Finde dort Besis Hinweise und mach Fotos. Bei ${PAGE_NEEDS} Funden kommt die Seite zurück!`);
  const pics = clues.map((c) => `<span class="tb-clue${finds[c.id] ? ' got' : ''}">${c.picture}</span>`).join('');
  const { p, close } = pop(`<div class="tb-head"><b>${got ? '📜' : '📄'} ${esc(name[l])}</b><button class="tb-x" aria-label="关闭">✕</button></div>
    <p data-say>${esc(say[l])}</p><p class="tb-alt">${esc(say[l === 'zh' ? 'de' : 'zh'])}</p>
    ${got ? '' : `<div class="tb-clues">${pics}<small>${found}/${PAGE_NEEDS}</small></div>`}
    <div class="tb-btns">${got && ending ? `<button class="btn go" data-a="end">📖 ${l === 'zh' ? '再听结尾' : 'Ende hören'}</button>` : ''}
    ${got ? '' : `<button class="btn" data-a="fly">🗺️ ${l === 'zh' ? '在地图上看' : 'Auf der Karte'}</button>`}</div>`, document.getElementById('pages')!);
  p.querySelector<HTMLElement>('[data-say]')!.onclick = () => speak(say[ctx.lang()], ctx.lang(), 2);
  const fly = () => {
    const pts = clues.map((c) => map.features.get(c.place)?.at).filter((a): a is [number, number] => !!a);
    if (pts.length) map.flyToSee(pts);
  };
  p.querySelector<HTMLButtonElement>('[data-a=fly]')?.addEventListener('click', () => { close(); fly(); });
  p.querySelector<HTMLButtonElement>('[data-a=end]')?.addEventListener('click', () => { close(); ctx.showEnding(n); });
  if (!got) fly();
  speak(say[l], l, 2);
}
