// Plays a narrated map tour (content/tours.ts): the camera flies, things light up, a
// sentence is read per step. Tapping anything on the map pauses it; "继续" resumes.
// Never moves the broom or changes progress.
import type { MapView } from '../map/MapView';
import { project } from '../map/projection';
import { speak, stopSpeaking } from '../story/speech';
import type { Tour } from '../content/tours';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

export interface TourHandle { pause: () => void; stop: () => void; get active(): boolean }
let current: TourHandle | null = null;
export const activeTour = () => current;

export function playTour(map: MapView, tour: Tour): TourHandle {
  current?.stop();
  const bar = document.createElement('div');
  bar.className = 'tour-bar';
  bar.innerHTML = `<div class="tour-title">${tour.icon} ${esc(tour.title.zh)}</div>
    <div class="tour-text"><div class="tour-zh"></div><div class="tour-de"></div></div>
    <div class="tour-ask" hidden></div>
    <div class="tour-progress"><i></i></div>
    <div class="tour-ctl"><button class="btn" data-t="prev">⏮</button><button class="btn go" data-t="play">⏸</button><button class="btn" data-t="next">⏭</button><button class="btn" data-t="stop">✕</button></div>`;
  document.body.appendChild(bar);
  const $ = <T extends HTMLElement>(q: string) => bar.querySelector<T>(q)!;
  let i = -1, playing = true, token = 0, alive = true;

  const applyCamera = (k: number) => {
    // Re-apply light/camera state as if the tour had run up to step k.
    map.clearLit();
    let fly: (typeof tour.steps)[number]['fly'];
    for (let j = 0; j <= k; j++) {
      const s = tour.steps[j];
      if (s.clear) map.clearLit();
      for (const id of s.light ?? []) map.highlight(id, j === k);
      if (s.fly) fly = s.fly;
    }
    // Whole Germany, nudged up so the tour bar doesn't hide the south.
    if (fly === 'fit') { const [x, y] = project([10.4, 49.0]); map.flyTo(x, y, 0.7, 1600); }
    else if (fly) { const [x, y] = project(fly.at); map.flyTo(x, y, fly.zoom, 1600); }
  };

  const show = (k: number, auto = true) => {
    if (!alive) return;
    if (k >= tour.steps.length) { stop(); return; }
    i = Math.max(0, k);
    const my = ++token;
    const s = tour.steps[i];
    applyCamera(i);
    $('.tour-zh').textContent = s.text.zh;
    $('.tour-de').textContent = s.text.de;
    $<HTMLElement>('.tour-progress i').style.width = `${((i + 1) / tour.steps.length) * 100}%`;
    const ask = $<HTMLElement>('.tour-ask');
    ask.hidden = true;
    stopSpeaking();
    if (!playing || !auto) return;
    speak(s.text.zh, 'zh', Math.max(2.5, s.text.zh.length / 4.2)).then((ok) => {
      if (my !== token || !playing) return;
      if (!ok) { setPlaying(false); return; }
      if (s.ask) return showAsk(s, my);
      setTimeout(() => { if (my === token && playing) show(i + 1); }, 700);
    });
  };

  const showAsk = (s: (typeof tour.steps)[number], my: number) => {
    const a = s.ask!;
    const ask = $<HTMLElement>('.tour-ask');
    ask.hidden = false;
    ask.innerHTML = `<b>${esc(a.q.zh)}</b><div class="tour-choices">${a.choices.map((c, j) => `<button class="btn" data-c="${j}">${esc(c.t.zh)}</button>`).join('')}<button class="btn skip" data-c="skip">⏭ 跳过</button></div>`;
    speak(a.q.zh, 'zh', 4);
    ask.querySelectorAll<HTMLButtonElement>('[data-c]').forEach((b) => b.onclick = () => {
      if (my !== token) return;
      if (b.dataset.c === 'skip') { show(i + 1); return; }
      const c = a.choices[Number(b.dataset.c)];
      // Learning, not scoring: any answer gets the explanation, then the tour goes on.
      const msg = c.right ? a.explain.zh : `想一想……${a.explain.zh.replace(/^对！/, '')}`;
      ask.innerHTML = `<b>${esc(msg)}</b>`;
      speak(msg, 'zh', Math.max(3, msg.length / 4.2)).then((ok) => { if (ok && my === token && playing) setTimeout(() => show(i + 1), 600); });
    });
  };

  const setPlaying = (p: boolean) => {
    playing = p;
    $('[data-t=play]').textContent = p ? '⏸' : '▶ 继续';
    if (p) show(i); else { token++; stopSpeaking(); }
  };
  const stop = () => {
    if (!alive) return;
    alive = false; token++; stopSpeaking(); bar.remove(); map.clearLit();
    if (current === handle) current = null;
  };
  $('[data-t=play]').onclick = () => setPlaying(!playing);
  $('[data-t=prev]').onclick = () => show(i - 1);
  $('[data-t=next]').onclick = () => show(i + 1);
  $('[data-t=stop]').onclick = stop;
  $('.tour-text').onclick = () => { if (playing) show(i); else speak(tour.steps[i].text.zh, 'zh', 4); };

  const handle: TourHandle = { pause: () => playing && setPlaying(false), stop, get active() { return alive; } };
  current = handle;
  show(0);
  return handle;
}
