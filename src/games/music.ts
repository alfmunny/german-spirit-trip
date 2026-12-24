// 🎵 Play along: the next bell glows, tap it and the tune goes on, as slowly as you like.
// For the little one every tap anywhere plays the next note, so it always sounds right.
import { CHARACTERS } from '../content/characters';
import { FIGURES } from '../ui/portraits';
import { playTune, stopMusic } from '../ui/musicBox';
import { esc, sfx, T, tone, type GameDef } from './kit';

const SEMI: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = (n: string) => { const m = /^([A-G])(#|b)?(\d)$/.exec(n)!; return SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12; };
const freq = (n: string) => 440 * 2 ** ((midi(n) - 69) / 12);
const COL = ['#e8604c', '#f0913f', '#f2c230', '#7cc46a', '#4bbfae', '#4a9fd8', '#6f7fdc', '#a779d6', '#e07ab0'];
const SONGS = () => CHARACTERS.filter((p) => p.tune && !p.tune.notes.includes('+'));   // one note at a time

export const MUSIC: GameDef = {
  id: 'music', icon: '🎵', color: '#e6dcf7',
  name: T('跟着弹音乐', 'Spiel die Melodie'),
  how: T('选一个音乐家。亮起来的铃铛，点一下，就能弹出他的曲子！', 'Such dir einen Komponisten aus. Tipp auf die leuchtende Glocke und spiel seine Melodie!'),
  start(c) {
    let alive = true;
    const box = document.createElement('div'); box.className = 'mu'; c.root.appendChild(box);
    const menu = () => {
      box.innerHTML = `<div class="mu-menu">${SONGS().map((p) => `<button data-p="${p.id}"><span class="mm-fig">${FIGURES[p.id] ?? p.icon}</span><b>${esc(p.name[c.lang])}</b><small>${esc(p.tune!.title[c.lang])}</small></button>`).join('')}</div>`;
      box.querySelectorAll<HTMLButtonElement>('[data-p]').forEach((b) => b.onclick = () => song(b.dataset.p!));
    };
    const song = (id: string) => {
      const p = SONGS().find((x) => x.id === id)!, tune = p.tune!;
      const seq = tune.notes.trim().split(/\s+/).map((x) => x.split(':')).filter(([n]) => n !== 'R').map(([n, l]) => ({ n, l: Number(l || 1) }));
      const bells = [...new Set(seq.map((x) => x.n))].sort((a, b) => midi(a) - midi(b));
      let i = 0, last = 0;
      c.hint(T(`🎵 ${p.name.zh}：${tune.title.zh}`, `🎵 ${p.name.de}: ${tune.title.de}`));
      box.innerHTML = `<div class="mu-top"><div class="mu-fig">${FIGURES[id] ?? ''}</div><div class="mu-dots">${seq.map((x) => `<i style="--c:${COL[bells.indexOf(x.n) % COL.length]};--w:${x.l}"></i>`).join('')}</div></div>
        <div class="mu-bells">${bells.map((_, k) => `<button data-k="${k}" style="--c:${COL[k % COL.length]};--h:${Math.round(100 - (k / Math.max(1, bells.length - 1)) * 42)}%" aria-label="铃铛 ${k + 1}"><span>🔔</span></button>`).join('')}</div>`;
      const els = [...box.querySelectorAll<HTMLElement>('[data-k]')], dots = [...box.querySelectorAll<HTMLElement>('.mu-dots i')], fig = box.querySelector<HTMLElement>('.mu-fig')!;
      const light = () => { els.forEach((e, k) => e.classList.toggle('next', i < seq.length && bells[k] === seq[i].n)); dots.forEach((d, k) => { d.classList.toggle('done', k < i); d.classList.toggle('now', k === i); }); };
      const ring = (k: number) => { tone(freq(bells[k]), 0.9, 0.24); tone(freq(bells[k]) * 2, 0.6, 0.06, 'sine'); const e = els[k]; e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); fig.classList.remove('hop'); void fig.offsetWidth; fig.classList.add('hop'); };
      const step = () => {
        i++; if (i % (c.small ? 3 : 2) === 0) c.score(1);
        light();
        if (i < seq.length) return;
        // Now the composer plays it himself, in time.
        setTimeout(async () => {
          if (!alive) return;
          c.hint(T(`👏 现在听${p.name.zh}自己弹！`, `👏 Jetzt spielt ${p.name.de}!`));
          fig.classList.add('dance'); await playTune(tune.notes, tune.bpm);
          if (alive) c.finish(T(`你弹了${p.name.zh}的《${tune.title.zh.replace(/^圣诞歌《|》.*$/g, '')}》！`, `Du hast „${tune.title.de}“ von ${p.name.de} gespielt!`), '🎵');
        }, 700);
      };
      box.querySelector<HTMLElement>('.mu-bells')!.onpointerdown = (e) => {
        const el = (e.target as HTMLElement).closest<HTMLElement>('[data-k]');
        if (i >= seq.length) return;
        const want = bells.indexOf(seq[i].n);
        if (c.small) { if (e.timeStamp - last < 130) return; last = e.timeStamp; ring(want); step(); return; }
        if (!el) return;
        const k = Number(el.dataset.k);
        ring(k); if (k === want) step();
      };
      light(); sfx.pop();
    };
    menu();
    return () => { alive = false; stopMusic(); box.remove(); };
  },
};
