// Game hall + points board (user, 12/24): entertainment first. No losing, no minus points, no
// time pressure for the little one; ✕ leaves any time and the points so far stay.
import { getGames, change, addPoints, total, stopIndex, PLAYERS, STOPS, type GameData, type PlayerId } from './points';
import { T, esc, sfx, type GameDef } from './kit';
import { DRIFT } from './drift';
import { DRIVE } from './drive';
import { WATER } from './water';
import { PUZZLE } from './puzzle';
import { MEMORY } from './memory';
import { MUSIC } from './music';
import type { Bi } from '../content/types';
import { speak, stopSpeaking } from '../story/speech';
import { estimate, openTale } from '../ui/talePlayer';
import { TALES } from '../content/tales';
import { announceTrophies } from '../ui/collection';
import { parentOk } from '../ui/extras';
import './games.css';

export const GAMES: GameDef[] = [DRIFT, DRIVE, WATER, PUZZLE, MEMORY, MUSIC];

export interface HubCtx { lang: () => 'zh' | 'de'; onOpen?: () => void; onClose?: () => void }

const ask = (id: string, text: Bi, lang: 'zh' | 'de') => {
  const ev = new CustomEvent('besi:ask', { detail: { featureId: id, kind: 'game', text }, cancelable: true });
  if (window.dispatchEvent(ev)) void speak(text[lang], lang, estimate(text[lang], lang));
};

/** The board itself; also shown in the collection book. */
export function boardHtml(d: GameData, lang: 'zh' | 'de'): string {
  const sum = total(d), k = stopIndex(sum), next = STOPS[k + 1];
  const part = next ? (sum - STOPS[k].at) / (next.at - STOPS[k].at) : 0;
  const pos = ((k + part) / (STOPS.length - 1)) * 100;
  return `<div class="gb">
    <div class="gb-sum"><span class="gb-star">⭐</span><b>${sum}</b><span>${next
      ? (lang === 'zh' ? `再得 ${next.at - sum} 分，小扫就飞到${next.name.zh}` : `Noch ${next.at - sum} Punkte bis ${next.name.de}`)
      : (lang === 'zh' ? '小扫飞完了整条路！' : 'Besi hat die ganze Reise geschafft!')}</span></div>
    <div class="gb-road"><div class="gb-line"><i style="width:${pos}%"></i></div><span class="gb-besi" style="left:${pos}%">🧹</span>
      ${STOPS.map((s, i) => `<button class="gb-stop ${i <= k ? 'on' : ''}" data-stop="${i}" style="left:${(i / (STOPS.length - 1)) * 100}%"><span>${i <= k ? s.icon : '🎁'}</span><small>${esc(s.name[lang])}</small></button>`).join('')}</div>
  </div>`;
}
export function wireBoard(el: HTMLElement, d: GameData, lang: 'zh' | 'de') {
  const sum = total(d);
  el.querySelectorAll<HTMLButtonElement>('[data-stop]').forEach((b) => b.onclick = () => {
    const s = STOPS[Number(b.dataset.stop)];
    ask('game:stop', sum >= s.at ? T(`${s.name.zh}，礼物是${s.gift.zh}！`, `${s.name.de}: ${s.gift.de}!`)
      : T(`${s.name.zh}。再得 ${s.at - sum} 分就到啦。`, `${s.name.de}. Noch ${s.at - sum} Punkte.`), lang);
  });
}

export async function openGames(ctx: HubCtx, direct?: string) {
  if (document.querySelector('.games')) return;
  const lang = ctx.lang();
  const L = (t: Bi) => esc(t[lang]);
  const el = document.createElement('div');
  el.className = 'games';
  document.body.appendChild(el);
  ctx.onOpen?.();
  stopSpeaking();
  let cleanup: (() => void) | null = null;
  const stopRound = () => { cleanup?.(); cleanup = null; stopSpeaking(); };
  const leave = () => { stopRound(); el.remove(); ctx.onClose?.(); void announceTrophies(); };

  const hall = async () => {
    stopRound();
    const d = await getGames();
    el.innerHTML = `<div class="g-hall">
      <header class="g-top"><button class="g-x" data-x aria-label="关闭">✕</button><h2>🎮 ${lang === 'zh' ? '小游戏' : 'Spiele'}</h2></header>
      ${boardHtml(d, lang)}
      <div class="g-who">${PLAYERS.map((p) => `<button class="${p.id === d.player ? 'on' : ''}" data-p="${p.id}"><span>${p.icon}</span><b>${L(p.name)}</b><em>⭐ ${d.points[p.id] ?? 0}</em></button>`).join('')}</div>
      <div class="g-cards">${GAMES.map((g) => `<div class="g-card" style="--c:${g.color}">
        <button class="g-go" data-g="${g.id}"><span class="g-ico">${g.icon}</span><b>${L(g.name)}</b><small>${esc(g.name[lang === 'zh' ? 'de' : 'zh'])}</small></button>
        <button class="g-hear" data-h="${g.id}" aria-label="怎么玩">🔊</button>
        ${g.id === 'drift' && d.best.drift ? `<em>🏅 ${d.best.drift} km</em>` : ''}</div>`).join('')}</div>
      <button class="g-reset" data-reset>🔧 ${lang === 'zh' ? '家长：积分从 0 开始' : 'Eltern: Punkte auf 0'}</button></div>`;
    wireBoard(el, d, lang);
    el.querySelector<HTMLButtonElement>('[data-x]')!.onclick = leave;
    el.querySelectorAll<HTMLButtonElement>('[data-p]').forEach((b) => b.onclick = async () => {
      const id = b.dataset.p as PlayerId, p = PLAYERS.find((x) => x.id === id)!;
      await change((x) => { x.player = id; });
      await hall();
      void speak(p.name[lang], lang, 1.5);
    });
    el.querySelectorAll<HTMLButtonElement>('[data-h]').forEach((b) => b.onclick = () => { const g = GAMES.find((x) => x.id === b.dataset.h)!; ask('game:' + g.id, T(`${g.name.zh}。${g.how.zh}`, `${g.name.de}. ${g.how.de}`), lang); });
    el.querySelectorAll<HTMLButtonElement>('[data-g]').forEach((b) => b.onclick = () => void play(GAMES.find((x) => x.id === b.dataset.g)!));
    el.querySelector<HTMLButtonElement>('[data-reset]')!.onclick = async () => {
      if (!(await parentOk())) return;
      await change((x) => { x.points = {}; x.byGame = {}; x.best = {}; x.seas = []; });
      await hall();
    };
  };

  const play = async (g: GameDef, again = false) => {
    stopRound();
    const d = await change((x) => { (x.byGame[g.id] ??= { points: 0, plays: 0 }).plays++; });
    const player = PLAYERS.find((p) => p.id === d.player)!;
    const before = total(d);
    let got = 0, over = false;
    el.innerHTML = `<div class="g-play"><header class="g-top"><button class="g-x" data-x aria-label="回到游戏厅">✕</button>
      <button class="g-hint"></button><span class="g-got">${player.icon} ⭐ <b>0</b></span></header><div class="g-stage"></div></div>`;
    const root = el.querySelector<HTMLElement>('.g-stage')!, hintEl = el.querySelector<HTMLButtonElement>('.g-hint')!;
    let hintText = g.how;
    hintEl.onclick = () => ask('game:' + g.id, hintText, lang);
    el.querySelector<HTMLButtonElement>('[data-x]')!.onclick = () => void hall();
    const stopGame = g.start({
      root, lang, small: player.level === 'small', player: player.id, data: d,
      hint: (t) => { hintText = t; hintEl.textContent = t[lang]; },
      say: (t) => speak(t[lang], lang, estimate(t[lang], lang)),
      score: (n, at) => {
        if (n <= 0) return;
        got += n; void addPoints(g.id, player.id, n);
        const b = el.querySelector<HTMLElement>('.g-got b'); if (b) { b.textContent = String(got); b.parentElement!.classList.remove('bump'); void b.offsetWidth; b.parentElement!.classList.add('bump'); }
        if (at) { const f = document.createElement('span'); f.className = 'g-plus'; f.textContent = `+${n}`; f.style.left = `${at.x}px`; f.style.top = `${at.y}px`; root.appendChild(f); setTimeout(() => f.remove(), 900); }
      },
      finish: (line, icon = '🎉') => {
        if (over) return;
        over = true; sfx.win();
        const k0 = stopIndex(before), k1 = stopIndex(before + got);
        const gift = k1 > k0 ? STOPS[k1] : null;
        const tale = g.tale ? TALES.find((t) => t.id === g.tale) : undefined;
        const box = document.createElement('div');
        box.className = 'g-end';
        box.innerHTML = `<div class="g-endbox"><div class="g-endico">${icon}</div><button class="g-line">${L(line)}</button>
          <div class="g-endpts">⭐ +${got}</div>
          ${gift ? `<div class="g-gift">${gift.icon} ${lang === 'zh' ? `小扫飞到${gift.name.zh}，得到了${gift.gift.zh}！` : `Besi ist in ${gift.name.de}: ${gift.gift.de}!`}</div>` : ''}
          <div class="g-endbtns"><button class="btn go" data-again>🔁 ${lang === 'zh' ? '再玩一次' : 'Noch mal'}</button>
          ${tale ? `<button class="btn" data-tale>📖 ${lang === 'zh' ? '听故事' : 'Geschichte'}</button>` : ''}
          <button class="btn" data-home>🎮 ${lang === 'zh' ? '别的游戏' : 'Andere Spiele'}</button></div></div>`;
        el.querySelector('.g-play')!.appendChild(box);
        box.querySelector<HTMLButtonElement>('.g-line')!.onclick = () => ask('game:' + g.id, line, lang);
        box.querySelector<HTMLButtonElement>('[data-again]')!.onclick = () => void play(g, true);
        box.querySelector<HTMLButtonElement>('[data-home]')!.onclick = () => void hall();
        const tb = box.querySelector<HTMLButtonElement>('[data-tale]');
        if (tb) tb.onclick = () => { stopSpeaking(); openTale(tale!, lang); };
        void (async () => { if (await speak(line[lang], lang, estimate(line[lang], lang)) && gift && box.isConnected) { const t = lang === 'zh' ? `小扫飞到${gift.name.zh}啦，礼物是${gift.gift.zh}！` : `Besi ist in ${gift.name.de}!`; await speak(t, lang, estimate(t, lang)); } })();
      },
    });
    cleanup = stopGame;
    if (!hintEl.textContent) hintEl.textContent = g.how[lang];
    if (!again) void speak(g.how[lang], lang, estimate(g.how[lang], lang));
  };

  const g0 = direct && GAMES.find((x) => x.id === direct);
  if (g0) await play(g0); else await hall();
}
