// The points board: Besi's flight along our route. Shown in the game hall and the collection book.
import { total, stopIndex, STOPS, type GameData } from './points';
import { T, esc } from './kit';
import type { Bi } from '../content/types';
import { speak } from '../story/speech';
import { estimate } from '../ui/talePlayer';

export const ask = (id: string, text: Bi, lang: 'zh' | 'de') => {
  const ev = new CustomEvent('besi:ask', { detail: { featureId: id, kind: 'game', text }, cancelable: true });
  if (window.dispatchEvent(ev)) void speak(text[lang], lang, estimate(text[lang], lang));
};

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
