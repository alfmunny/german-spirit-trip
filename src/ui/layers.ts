// "图层" button (user, 12/24): big picture switches that show or hide rivers, canals, motorways,
// mountains and places, so the map never holds too much at once. The choice is remembered.
import type { LayerKey, MapView } from '../map/MapView';
import * as store from '../store';
import { speak } from '../story/speech';

const LAYERS: { key: LayerKey; icon: string; zh: string; de: string }[] = [
  { key: 'river', icon: '🌊', zh: '河流', de: 'Flüsse' },
  { key: 'canal', icon: '🚢', zh: '运河', de: 'Kanäle' },
  { key: 'road', icon: '🛣️', zh: '高速公路', de: 'Autobahnen' },
  { key: 'mountain', icon: '⛰️', zh: '山脉', de: 'Berge' },
  { key: 'poi', icon: '📍', zh: '景点', de: 'Orte' },
];

/** Extra entries that start something instead of switching a layer (e.g. the history time line). */
const actions: { icon: string; zh: string; de: string; run: () => void }[] = [];
let addToPanel: (() => void) | null = null;
export function addLayerAction(a: (typeof actions)[number]) { actions.push(a); addToPanel?.(); }

export async function mountLayers(map: MapView, lang: () => 'zh' | 'de') {
  const saved = await store.kvGet<LayerKey[]>('hiddenLayers');
  if (saved) map.setHiddenLayers(saved);
  const box = document.createElement('div');
  box.id = 'layers';
  box.innerHTML = `<button class="ly-main" aria-label="图层" aria-expanded="false">🗂️</button>
    <div class="ly-list" hidden>${LAYERS.map((l) => `<button class="ly" data-k="${l.key}"><span class="ly-ico">${l.icon}</span><span><b>${l.zh}</b><small>${l.de}</small></span><i></i></button>`).join('')}</div>`;
  document.body.appendChild(box);
  const list = box.querySelector<HTMLElement>('.ly-list')!;
  const main = box.querySelector<HTMLButtonElement>('.ly-main')!;
  const paint = () => box.querySelectorAll<HTMLButtonElement>('.ly[data-k]').forEach((b) => {
    const on = !map.hiddenLayers.has(b.dataset.k as LayerKey);
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
    b.querySelector('i')!.textContent = on ? '✅' : '⬜';
  });
  main.onclick = () => { list.hidden = !list.hidden; main.setAttribute('aria-expanded', String(!list.hidden)); };
  box.querySelectorAll<HTMLButtonElement>('.ly').forEach((b) => b.onclick = () => {
    const k = b.dataset.k as LayerKey, l = LAYERS.find((x) => x.key === k)!;
    const h = new Set(map.hiddenLayers);
    const on = h.has(k);
    if (on) h.delete(k); else h.add(k);
    map.setHiddenLayers(h);
    paint();
    void store.kvSet('hiddenLayers', [...h], { noHistory: true });
    void speak(lang() === 'zh' ? `${l.zh}，${on ? '出来啦' : '藏起来了'}` : `${l.de} ${on ? 'an' : 'aus'}`, lang(), 2);
  });
  paint();
  addToPanel = () => {
    list.querySelectorAll('.ly-act').forEach((x) => x.remove());
    for (const a of actions) {
      const b = document.createElement('button');
      b.className = 'ly on ly-act';
      b.innerHTML = `<span class="ly-ico">${a.icon}</span><span><b>${a.zh}</b><small>${a.de}</small></span><i>▶</i>`;
      b.onclick = () => { list.hidden = true; main.setAttribute('aria-expanded', 'false'); a.run(); };
      list.appendChild(b);
    }
  };
  addToPanel();
}
