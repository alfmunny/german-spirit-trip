// Collection book + achievements (M2.5, 2026-12-24). "Score" = what you collected, never right
// or wrong. Shows book pages, crests, quizzes, clues, friend moments and every story you have
// listened to; trophies light up like on a game console. Every tile reads itself aloud on tap
// (or opens the ask panel via besi:ask), because the kids can't read yet.
import * as store from '../store';
import type { Bi } from '../content/types';
import { TALES, type Tale } from '../content/tales';
import { PAGES } from '../content/quests';
import { STATES } from '../content/geo';
import { CHARACTERS } from '../content/characters';
import { openTale, minutes, estimate } from './talePlayer';
import { speak } from '../story/speech';
import { getGames, total, type GameData } from '../games/points';
import { boardHtml, wireBoard } from '../games/board';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const T = (zh: string, de: string): Bi => ({ zh, de });

/** Story listening record: furthest scene reached and when it was finished. */
export interface Heard { max: number; of: number; doneAt?: number }
export const getHeard = async () => (await store.kvGet<Record<string, Heard>>('taleHeard')) ?? {};
/** Called by the tale player as the child listens. Not part of the parent undo history. */
let queue: Promise<unknown> = Promise.resolve();
export function markHeard(id: string, scene: number, of: number) {
  queue = queue.then(() => doMark(id, scene, of)).catch(() => {});
  return queue;
}
async function doMark(id: string, scene: number, of: number) {
  const h = await getHeard();
  const r = h[id] ?? { max: -1, of };
  if (scene <= r.max && r.doneAt) return;
  r.max = Math.max(r.max, scene); r.of = of;
  let fresh = false;
  if (!r.doneAt && r.max >= of - 1) { r.doneAt = Date.now(); fresh = true; }
  h[id] = r;
  await store.kvSet('taleHeard', h, { noHistory: true });
  if (fresh) await announceTrophies();
}

interface Stats {
  heard: Set<string>; pages: number[]; crests: number; quizzes: number; clues: number; moments: number; games: GameData;
}
async function stats(pagesNow?: () => Promise<number[]>): Promise<Stats> {
  const h = await getHeard();
  const crests = await store.getCrests();
  const quiz = (await store.kvGet<Record<number, number>>('quizDone')) ?? {};
  const finds = (await store.kvGet<Record<string, unknown>>('clueFinds')) ?? {};
  const moments = (await store.kvGet<Record<string, Record<string, number>>>('moments')) ?? {};
  const pages = pagesNow ? await pagesNow() : ((await store.kvGet<number[]>('pages')) ?? []);
  return {
    heard: new Set(Object.entries(h).filter(([, r]) => r.doneAt).map(([k]) => k)),
    pages,
    crests: Object.values(crests).filter((c) => c.litAt).length,
    quizzes: Object.keys(quiz).length,
    clues: Object.keys(finds).length,
    games: await getGames(),
    moments: Object.values(moments).reduce((a, d) => a + Object.keys(d).length, 0),
  };
}

const ofKind = (k: Tale['kind']) => TALES.filter((t) => t.kind === k);
const lives = () => ofKind('life');

interface Trophy { id: string; icon: string; name: Bi; how: Bi; ok: (s: Stats) => boolean; tier: 'bronze' | 'silver' | 'gold' }
const TROPHIES: Trophy[] = [
  { id: 't:first-tale', icon: '🎧', tier: 'bronze', name: T('第一个故事', 'Die erste Geschichte'), how: T('听完一个完整的故事', 'Eine ganze Geschichte hören'), ok: (s) => s.heard.size >= 1 },
  { id: 't:five-tales', icon: '📚', tier: 'silver', name: T('故事迷', 'Geschichtenfan'), how: T('听完 5 个故事', 'Fünf Geschichten hören'), ok: (s) => s.heard.size >= 5 },
  { id: 't:all-fairy', icon: '🧚', tier: 'gold', name: T('童话大王', 'Märchenkönig'), how: T('听完所有童话', 'Alle Märchen hören'), ok: (s) => ofKind('fairytale').every((t) => s.heard.has(t.id)) },
  { id: 't:all-legends', icon: '🏰', tier: 'gold', name: T('传说收集家', 'Sagensammler'), how: T('听完所有传说', 'Alle Sagen hören'), ok: (s) => ofKind('legend').every((t) => s.heard.has(t.id)) },
  { id: 't:goethe', icon: '🧙‍♂️', tier: 'silver', name: T('认识歌德', 'Goethe kennen'), how: T('听完歌德的一生', 'Goethes Leben hören'), ok: (s) => s.heard.has('life:goethe') },
  { id: 't:friends', icon: '🤝', tier: 'gold', name: T('认识所有人物', 'Alle Figuren kennen'), how: T('听完所有人物的一生', 'Alle Lebensgeschichten hören'), ok: (s) => lives().every((t) => s.heard.has(t.id)) },
  { id: 't:works', icon: '🎭', tier: 'gold', name: T('作品小专家', 'Werke-Experte'), how: T('听完所有作品故事', 'Alle Werke hören'), ok: (s) => ofKind('work').every((t) => s.heard.has(t.id)) },
  { id: 't:page1', icon: '📄', tier: 'bronze', name: T('第一页', 'Die erste Seite'), how: T('找回第一页魔法书', 'Die erste Zauberbuchseite finden'), ok: (s) => s.pages.length >= 1 },
  { id: 't:pages5', icon: '📕', tier: 'gold', name: T('魔法书回来了', 'Das Zauberbuch ist ganz'), how: T('找回全部五页', 'Alle fünf Seiten finden'), ok: (s) => [1, 2, 3, 4, 5].every((p) => s.pages.includes(p)) },
  { id: 't:crest1', icon: '🛡️', tier: 'bronze', name: T('第一枚州徽', 'Das erste Wappen'), how: T('点亮一枚州徽', 'Ein Wappen leuchten lassen'), ok: (s) => s.crests >= 1 },
  { id: 't:crest8', icon: '🛡️', tier: 'silver', name: T('一半的德国', 'Halb Deutschland'), how: T('点亮 8 枚州徽', 'Acht Wappen leuchten lassen'), ok: (s) => s.crests >= 8 },
  { id: 't:crest16', icon: '👑', tier: 'gold', name: T('全部十六个州', 'Alle sechzehn Länder'), how: T('点亮 16 枚州徽', 'Alle 16 Wappen'), ok: (s) => s.crests >= 16 },
  { id: 't:quiz1', icon: '🎯', tier: 'bronze', name: T('守书人的朋友', 'Freund des Buchhüters'), how: T('完成一章的闯关题', 'Ein Kapitel-Rätsel schaffen'), ok: (s) => s.quizzes >= 1 },
  { id: 't:quiz-all', icon: '🏅', tier: 'gold', name: T('闯关小勇士', 'Rätselheld'), how: T('完成所有章的闯关题', 'Alle Rätsel schaffen'), ok: (s) => s.quizzes >= 6 },
  { id: 't:clue1', icon: '📷', tier: 'bronze', name: T('小侦探', 'Kleiner Detektiv'), how: T('找到第一条线索', 'Den ersten Hinweis finden'), ok: (s) => s.clues >= 1 },
  { id: 't:clue10', icon: '🔍', tier: 'silver', name: T('大侦探', 'Großer Detektiv'), how: T('找到 10 条线索', 'Zehn Hinweise finden'), ok: (s) => s.clues >= 10 },
  { id: 't:friend1', icon: '🧑‍🤝‍🧑', tier: 'bronze', name: T('好朋友', 'Gute Freunde'), how: T('完成一个和朋友的任务', 'Eine Freunde-Aufgabe machen'), ok: (s) => s.moments >= 1 },
  { id: 't:friend10', icon: '🎉', tier: 'silver', name: T('朋友遍天下', 'Überall Freunde'), how: T('完成 10 个和朋友的任务', 'Zehn Freunde-Aufgaben'), ok: (s) => s.moments >= 10 },
  { id: 't:game1', icon: '🎮', tier: 'bronze', name: T('开始玩啦', 'Los gespielt'), how: T('在小游戏里得到第一颗星', 'Den ersten Stern im Spiel holen'), ok: (s) => total(s.games) >= 1 },
  { id: 't:game-all', icon: '🎪', tier: 'silver', name: T('样样都会', 'Alles ausprobiert'), how: T('六个小游戏都得过分', 'In allen sechs Spielen Punkte holen'), ok: (s) => ['drift', 'drive', 'water', 'puzzle', 'memory', 'music'].every((g) => (s.games.byGame[g]?.points ?? 0) > 0) },
  { id: 't:seas', icon: '🌊', tier: 'gold', name: T('三片大海', 'Drei Meere'), how: T('让小叶子船漂到北海、波罗的海和黑海', 'Das Blattboot bis in Nordsee, Ostsee und Schwarzes Meer treiben lassen'), ok: (s) => ['北海', '波罗的海', '黑海'].every((x) => s.games.seas.includes(x)) },
  { id: 't:points', icon: '🌟', tier: 'gold', name: T('小扫飞完全程', 'Besis ganze Reise'), how: T('一起得到 900 分', 'Zusammen 900 Punkte sammeln'), ok: (s) => total(s.games) >= 900 },
];

/** What the travel book shows of the collection: pages, crests, and trophies already won. */
export async function forBook(pagesNow: () => Promise<number[]>) {
  const s = await stats(pagesNow);
  const crests = await store.getCrests();
  return {
    pages: [1, 2, 3, 4, 5].map((p) => ({ icon: PAGE_ICON[p], ...PAGES[p], got: s.pages.includes(p) })),
    crests: STATES.map((x) => ({ zh: x.name.zh, colors: x.crest.colors, symbol: x.crest.symbol, lit: !!crests[x.id]?.litAt })),
    trophies: TROPHIES.filter((t) => t.ok(s)).map((t) => ({ icon: t.icon, ...t.name })),
  };
}

/** Show a cheer for trophies that are new since the last look. */
export async function announceTrophies(pagesNow?: () => Promise<number[]>) {
  const s = await stats(pagesNow);
  const seen = (await store.kvGet<string[]>('trophiesSeen')) ?? [];
  const fresh = TROPHIES.filter((t) => t.ok(s) && !seen.includes(t.id));
  if (!fresh.length) return;
  await store.kvSet('trophiesSeen', [...seen, ...fresh.map((t) => t.id)], { noHistory: true });
  const t = fresh[0];
  const el = document.createElement('div');
  el.className = 'trophy-pop';
  el.innerHTML = `<span class="tp-ico">${t.icon}</span><span><b>🏆 新成就：${esc(t.name.zh)}</b><small>${esc(t.name.de)}</small></span>`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 4200);
  speak(`新成就！${t.name.zh}！`, 'zh', 2.5);
}

function tap(id: string, text: Bi) {
  const ev = new CustomEvent('besi:ask', { detail: { featureId: id, kind: 'collection', text }, cancelable: true });
  if (window.dispatchEvent(ev)) speak(text.zh, 'zh', estimate(text.zh, 'zh'));
}

const KIND: Record<Tale['kind'], Bi> = {
  fairytale: T('📖 童话', 'Märchen'), legend: T('🏰 传说', 'Sagen'), work: T('🎭 作品', 'Werke'), life: T('👤 人物的一生', 'Lebensgeschichten'),
};
const PAGE_ICON = ['', '💡', '⚙️', '🧚', '❓', '🖋️'];

export interface CollectionCtx { pages: () => Promise<number[]>; openCrests: () => void; lang: () => 'zh' | 'de' }

export async function openCollection(ctx: CollectionCtx) {
  const m = document.getElementById('modal')!;
  const s = await stats(ctx.pages);
  const h = await getHeard();
  const seen = (await store.kvGet<string[]>('trophiesSeen')) ?? [];
  const got = TROPHIES.filter((t) => t.ok(s));
  const personOf = (t: Tale) => CHARACTERS.find((c) => c.id === t.person);
  const tile = (t: Tale) => {
    const r = h[t.id];
    const cls = r?.doneAt ? 'done' : r && r.max >= 0 ? 'some' : '';
    const pct = r ? Math.round(((r.max + 1) / t.scenes.length) * 100) : 0;
    const pic = t.kind === 'life' ? (personOf(t)?.icon ?? '👤') : t.scenes[Math.min(2, t.scenes.length - 1)].pic;
    return `<button class="col-tale ${cls}" data-tale="${t.id}">
      <span class="ct-pic">${pic}</span><b>${esc(t.title.zh)}</b><small>${esc(t.title.de)}</small>
      <span class="ct-st">${r?.doneAt ? '✅ 听完了' : cls ? `听了 ${pct}%` : `约 ${Math.max(1, Math.round(minutes(t)))} 分钟`}</span></button>`;
  };
  m.hidden = false;
  m.innerHTML = `<div class="sheet col-sheet">
    <button class="card-close" aria-label="关闭">✕</button>
    <h2>🏆 我的收集册 · Meine Sammlung</h2>
    <div class="col-sum">
      <button class="col-n" data-say="pages"><b>${s.pages.filter((p) => p <= 5).length}/5</b><span>📕 书页</span></button>
      <button class="col-n" data-say="crests"><b>${s.crests}/16</b><span>🛡️ 州徽</span></button>
      <button class="col-n" data-say="tales"><b>${s.heard.size}/${TALES.length}</b><span>🎧 故事</span></button>
      <button class="col-n" data-say="trophies"><b>${got.length}/${TROPHIES.length}</b><span>🏆 成就</span></button>
      <button class="col-n" data-say="clues"><b>${s.clues}</b><span>📷 线索</span></button>
    </div>
    <h3>📕 魔法书 · Zauberbuch</h3>
    <div class="col-pages">${[1, 2, 3, 4, 5].map((p) => `<button class="col-page ${s.pages.includes(p) ? 'on' : ''}" data-page="${p}">
      <span>${s.pages.includes(p) ? PAGE_ICON[p] : '❔'}</span><b>${esc(PAGES[p].zh)}</b><small>${esc(PAGES[p].de)}</small></button>`).join('')}</div>
    <h3>⭐ 积分牌 · Punktetafel</h3>
    ${boardHtml(s.games, ctx.lang())}
    <h3>🏆 成就 · Erfolge</h3>
    <div class="col-trophies">${TROPHIES.map((t) => {
      const ok = t.ok(s);
      return `<button class="col-trophy ${ok ? 'on ' + t.tier : ''} ${ok && !seen.includes(t.id) ? 'new' : ''}" data-trophy="${t.id}">
        <span class="tr-ico">${ok ? t.icon : '🔒'}</span><b>${esc(t.name.zh)}</b><small>${esc(t.how.zh)}</small></button>`;
    }).join('')}</div>
    <h3>🛡️ 州徽 · Wappen <button class="p-chip" data-act="crests">打开州徽册</button></h3>
    <div class="col-crestbar"><i style="width:${(s.crests / 16) * 100}%"></i></div>
    <div class="sub">${STATES.length} 个州，已经点亮 ${s.crests} 个。</div>
    ${(['fairytale', 'legend', 'work', 'life'] as const).map((k) => `<h3>${KIND[k].zh} · ${KIND[k].de}
      <small>${ofKind(k).filter((t) => s.heard.has(t.id)).length}/${ofKind(k).length}</small></h3>
      <div class="col-tales">${ofKind(k).map(tile).join('')}</div>`).join('')}
  </div>`;
  const close = () => { m.hidden = true; };
  wireBoard(m, s.games, ctx.lang());
  m.querySelector<HTMLButtonElement>('.card-close')!.onclick = close;
  m.onclick = (e) => { if (e.target === m) close(); };
  const SAY: Record<string, Bi> = {
    pages: T(`魔法书一共五页，你已经找回了 ${s.pages.filter((p) => p <= 5).length} 页。`, `Du hast ${s.pages.length} von fünf Seiten gefunden.`),
    crests: T(`德国有十六个州，你点亮了 ${s.crests} 枚州徽。`, `Du hast ${s.crests} von 16 Wappen.`),
    tales: T(`你已经听完了 ${s.heard.size} 个故事。`, `Du hast ${s.heard.size} Geschichten gehört.`),
    trophies: T(`你得到了 ${got.length} 个成就。`, `Du hast ${got.length} Erfolge.`),
    clues: T(`你找到了 ${s.clues} 条线索。`, `Du hast ${s.clues} Hinweise gefunden.`),
  };
  m.querySelectorAll<HTMLButtonElement>('[data-say]').forEach((b) => b.onclick = () => tap('collection:' + b.dataset.say, SAY[b.dataset.say!]));
  m.querySelectorAll<HTMLButtonElement>('[data-page]').forEach((b) => b.onclick = () => {
    const p = Number(b.dataset.page);
    const have = s.pages.includes(p);
    tap('page:' + p, T(`${PAGES[p].zh}。${have ? '你已经找回来了！' : '还没有找回来，跟着小扫去找吧！'}`, `${PAGES[p].de}. ${have ? 'Gefunden!' : 'Noch nicht gefunden.'}`));
  });
  m.querySelectorAll<HTMLButtonElement>('[data-trophy]').forEach((b) => b.onclick = () => {
    const t = TROPHIES.find((x) => x.id === b.dataset.trophy)!;
    const ok = t.ok(s);
    tap(t.id, T(`${t.name.zh}。${ok ? '你已经得到啦！' : '怎么得到呢？'}${t.how.zh}。`, `${t.name.de}. ${t.how.de}.`));
  });
  m.querySelectorAll<HTMLButtonElement>('[data-tale]').forEach((b) => b.onclick = () => {
    const t = TALES.find((x) => x.id === b.dataset.tale)!;
    close();
    openTale(t, ctx.lang(), () => openCollection(ctx));
  });
  m.querySelector<HTMLButtonElement>('[data-act=crests]')!.onclick = () => { close(); ctx.openCrests(); };
}
