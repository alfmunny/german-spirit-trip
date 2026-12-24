// The family's big laminated paper map of Germany (12/24): Besi sends the child to it now and
// then, so the trip isn't only on the screen. Whiteboard pen + stickers; never required: every
// prompt has "skip", and a parent can turn the prompts off ("以后不提醒").
import * as store from '../store';
import { speak, stopSpeaking } from '../story/speech';

// Direction of each leg as any map shows it (destination seen from the start).
const DIR: Record<string, string> = {
  'muenchen-stuttgart': '西边', 'stuttgart-dortmund': '北边', 'dortmund-hannover': '东边', 'hannover-braunschweig': '东边',
  'braunschweig-luebeck': '北边', 'luebeck-weimar': '南边', 'weimar-muenchen': '南边',
};

async function off() { return !!(await store.kvGet<boolean>('paperMapOff')); }

function card(icon: string, zh: string, de: string, okLabel: string): Promise<boolean> {
  return new Promise((resolve) => {
    const el = document.createElement('div');
    el.className = 'paper-layer';
    el.innerHTML = `<div class="paper-card">
      <div class="paper-ico">${icon}</div>
      <button class="paper-text"><b>${zh}</b><small>${de}</small></button>
      <div class="paper-btns">
        <button class="btn go" data-a="ok">${okLabel}</button>
        <button class="btn" data-a="skip">先不了</button>
      </div>
      <button class="paper-off" data-a="off">以后不提醒地图（家长）</button>
    </div>`;
    document.body.appendChild(el);
    const done = (v: boolean) => { stopSpeaking(); el.remove(); resolve(v); };
    el.querySelector<HTMLButtonElement>('[data-a=ok]')!.onclick = () => done(true);
    el.querySelector<HTMLButtonElement>('[data-a=skip]')!.onclick = () => done(false);
    el.querySelector<HTMLButtonElement>('[data-a=off]')!.onclick = async () => { await store.kvSet('paperMapOff', true, { noHistory: true }); done(false); };
    el.querySelector<HTMLButtonElement>('.paper-text')!.onclick = () => speak(zh, 'zh', zh.length / 4);
    speak(zh, 'zh', zh.length / 4);
  });
}

/** Before a chapter's drive: find today's start and goal on the big map. */
export async function paperMapLeg(legId: string, from: string, to: string) {
  if (await off()) return;
  const dir = DIR[legId];
  await card('🗺️', `打开我们的大地图！先找到${from}，再找到${to}。${dir ? `${to}在${from}的${dir}。` : ''}找到了，用手指从${from}划到${to}吧！`,
    `Hol die große Karte! Finde den Start und das Ziel von heute und fahr mit dem Finger die Strecke.`, '✅ 找到了');
}

/** A crest lit up: put a little sticker on that state on the paper map. */
export async function paperMapSticker(stateZh: string, stateDe: string) {
  if (await off()) return;
  await card('⭐', `${stateZh}的州徽亮了！在大地图上找到${stateZh}，贴一张小贴纸吧！`,
    `Das Wappen von ${stateDe} leuchtet! Klebe einen Sticker auf ${stateDe} auf der großen Karte.`, '✅ 贴好了');
}
