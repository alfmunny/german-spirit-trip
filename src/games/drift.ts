// 🍃 The leaf boat drifts (Yuanchen's idea, 12/24): drop it anywhere, at every canal mouth
// chance decides the way, and the further it gets the more points. Tapping lets Besi blow.
import { at, nameAt, nearestWater, nextStop, TRACKS, type Way } from './waterNet';
import { drawMap, ease, emoji, fitCam, label, toScreen, toWorld, type Cam } from './mapCanvas';
import { project, unproject } from '../map/projection';
import { CITIES } from '../content/geo';
import type { LonLat, Bi } from '../content/types';
import { change } from './points';
import { esc, pick, sfx, stage, T, type GameDef } from './kit';

const TOWNS = CITIES.map((c) => ({ at: c.at, zh: c.name.zh, de: c.name.de, big: c.rank === 1 }));
const roundKm = (k: number) => (k < 100 ? Math.round(k) : Math.round(k / 10) * 10);

export const DRIFT: GameDef = {
  id: 'drift', icon: '🍃', color: '#cfeaf5',
  name: T('小叶子船去漂流', 'Das Blattboot treibt'),
  how: T('点一条河，把小叶子船放下去。它会漂到哪里呢？漂得越远，分越多！', 'Tipp auf einen Fluss und setz das Blattboot hinein. Wohin treibt es? Je weiter, desto mehr Punkte!'),
  start(c) {
    let cam: Cam | null = null;
    let phase: 'choose' | 'go' | 'fork' | 'end' = 'choose';
    let way: Way | null = null, stop: ReturnType<typeof nextStop> | null = null;
    let km = 0, boost = 0, forkT = 0, spin = 0, t0 = 0, sent = 0, extra = 0, alive = true;
    const used = new Set<string>();
    const trail: [number, number][] = [];
    const route: { name: Bi; canal: boolean }[] = [];
    const puffs: { x: number; y: number; t: number }[] = [];
    let options: Way[] = [], chosen = 0, forkName = '';
    const bar = document.createElement('div'); bar.className = 'drift-bar';
    const dice = document.createElement('button'); dice.className = 'btn go g-dice'; dice.innerHTML = '🎲 随便放一条河<small>Irgendwo</small>';
    c.root.append(bar, dice);
    c.hint(T('点一条河，放下小叶子船', 'Tipp auf einen Fluss'));

    const paint = () => { bar.innerHTML = `<b>${roundKm(km)} km</b><span>${route.map((r) => `<i class="${r.canal ? 'canal' : ''}">${esc(r.name[c.lang])}</i>`).join('›')}</span>`; };
    paint();
    const enter = (w: Way) => {
      way = w; if (w.track.kind === 'canal') used.add(w.track.id);
      stop = nextStop(w, used);
      announce();
    };
    const announce = () => {
      const n = nameAt(way!.track, way!.km), canal = way!.track.kind === 'canal';
      if (route[route.length - 1]?.name.zh === n.zh) return;
      const first = !route.length;
      route.push({ name: n, canal }); paint();
      c.hint(canal ? T(`🚢 ${n.zh}：人们挖出来的水路`, `${n.de}: von Menschen gegraben`) : T(`🌊 ${n.zh}`, n.de));
      void c.say(first ? T(`小叶子船从${n.zh}出发啦！`, `Das Blattboot startet: ${n.de}!`)
        : canal ? T(`拐进了${n.zh}！小扫来吹一口气。`, `Ab in den Kanal: ${n.de}! Besi pustet.`) : T(`漂进了${n.zh}！`, `Weiter auf: ${n.de}!`));
    };
    const drop = (p: LonLat) => {
      const n = nearestWater(p);
      dice.remove(); sfx.drop();
      phase = 'go'; enter(n.way);
    };
    dice.onclick = () => { const r = pick([...TRACKS.values()].filter((t) => t.kind === 'river')); drop(at(r, r.len * (0.05 + Math.random() * 0.4))); };

    const forkAt = (s: NonNullable<typeof stop>) => {
      options = s.ways; chosen = Math.floor(Math.random() * options.length);
      phase = 'fork'; forkT = 0; spin = 0;
      const other = options.find((o) => o.track !== way!.track) ?? options[0];
      forkName = nameAt(other.track, other.km)[c.lang];
      c.hint(T('🔀 岔路口！往哪边漂呢？', 'Eine Abzweigung! Wohin?'));
    };
    const arrive = () => {
      phase = 'end';
      const e = stop!.end!;
      const off = way!.track.extraKm ?? 0;
      extra = off; km += off; paint();
      settle(true);
      const k = roundKm(km), where = e.kind === 'sea' ? e.sea : e.name;
      const isSea = e.kind === 'sea';
      if (isSea) c.score(5);
      const record = k > (c.data.best.drift ?? 0);
      void change((d) => {
        d.best.drift = Math.max(d.best.drift ?? 0, k);
        if (isSea && !d.seas.includes(where.zh)) d.seas.push(where.zh);
      });
      const rec = record && c.data.best.drift ? T('这是最远的一次！', 'Das ist ein neuer Rekord!') : T('', '');
      setTimeout(() => { if (alive) c.finish(isSea
        ? T(`小叶子船漂了大约 ${k} 公里，漂到了${where.zh}！${rec.zh}`, `Das Blattboot trieb rund ${k} Kilometer, bis: ${where.de}! ${rec.de}`)
        : T(`小叶子船漂了大约 ${k} 公里，停在了${where.zh}！${rec.zh}`, `Das Blattboot trieb rund ${k} Kilometer und hielt an: ${where.de}! ${rec.de}`), isSea ? '🌊' : '⚓'); }, 1600);
    };
    /** One point for every 25 km, paid out along the way. */
    const settle = (all = false) => { const p = Math.floor(km / 25); if (p > sent) { c.score(p - sent); sent = p; } if (all && sent < 3) { c.score(3 - sent); sent = 3; } };

    const st = stage(c.root, (g, w, h, dt) => {
      t0 += dt;
      const fit = fitCam(w, h);
      cam ??= { ...fit };
      if (phase === 'go' && way && stop) {
        boost = Math.max(0, boost - dt);
        const step = (c.small ? 30 : 38) * (boost > 0 ? 2.6 : 1) * dt * Math.min(2, 1 + km / 1500);
        const left = Math.abs(stop.km - way.km), d = Math.min(step, left);
        way = { ...way, km: way.km + d * way.dir }; km += d;
        settle(); announce(); paintKm();
        if (left - d < 0.01) {
          if (stop.end) arrive();
          else if (stop.ways.length === 1) enter(stop.ways[0]);
          else forkAt(stop);
        }
      } else if (phase === 'fork') {
        forkT += dt; const before = spin;
        spin += dt * Math.max(2, 9 - forkT * 4);
        if (Math.floor(before) !== Math.floor(spin)) sfx.pop();
        if (forkT > (c.small ? 1.6 : 2)) { phase = 'go'; sfx.star(); enter(options[chosen]); }
      }
      const pos = way ? project(at(way.track, way.km)) : null;
      if (pos && phase !== 'end') { const l = trail[trail.length - 1]; if (!l || Math.hypot(l[0] - pos[0], l[1] - pos[1]) > 4) trail.push(pos); }
      if (pos) ease(cam, phase === 'end' ? fit : { x: pos[0], y: pos[1], z: fit.z * (phase === 'fork' ? 3.4 : 2.5) }, dt, phase === 'end' ? 1.6 : 2.2);
      else ease(cam, fit, dt);
      drawMap(g, w, h, cam, { water: true, towns: TOWNS });
      if (trail.length > 1) {
        g.strokeStyle = '#f4b400'; g.lineWidth = 7; g.lineCap = g.lineJoin = 'round'; g.beginPath();
        trail.forEach((p, i) => { const [x, y] = toScreen(cam!, w, h, p[0], p[1]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
      }
      if (phase === 'choose') {
        // Little waves invite a tap on the rivers.
        let i = 0;
        for (const t of TRACKS.values()) { if (t.kind !== 'river') continue; i++; const [x, y] = toScreen(cam, w, h, ...project(at(t, t.len * 0.35))); emoji(g, '💧', x, y + Math.sin(t0 * 3 + i) * 5, 22); }
      }
      if (phase === 'fork' && pos) {
        const lit = forkT > (c.small ? 1.2 : 1.6) ? chosen : Math.floor(spin) % options.length;
        options.forEach((o, i) => {
          const q = project(at(o.track, o.km + o.dir * 22));
          const [x0, y0] = toScreen(cam!, w, h, ...pos), [qx, qy] = toScreen(cam!, w, h, ...q);
          const a = Math.atan2(qy - y0, qx - x0), x = x0 + Math.cos(a) * 88, y = y0 + Math.sin(a) * 88;
          g.save(); g.translate(x, y); g.rotate(a);
          g.fillStyle = i === lit ? '#f4b400' : '#fff'; g.strokeStyle = '#3b3326'; g.lineWidth = 3;
          g.beginPath(); g.moveTo(34, 0); g.lineTo(-4, -26); g.lineTo(-4, -11); g.lineTo(-30, -11); g.lineTo(-30, 11); g.lineTo(-4, 11); g.lineTo(-4, 26); g.closePath(); g.fill(); g.stroke(); g.restore();
        });
        label(g, `${forkName}？`, w / 2, h * 0.14, 24);
      }
      for (const p of puffs) { p.t += dt; emoji(g, '💨', p.x - 60 * p.t, p.y, 40 * (1 - p.t / 2)); }
      while (puffs.length && puffs[0].t > 0.8) puffs.shift();
      if (pos) {
        const [x, y] = toScreen(cam, w, h, ...pos);
        if (phase === 'end' && extra) { const k = Math.min(1, trail.length ? (endT += dt) / 1.4 : 1); emoji(g, '🍃', x + (w + 40 - x) * k * 0.8, y + Math.sin(t0 * 6) * 5, 44); label(g, `→ ${TRACKS.get('river:donau')!.sea![c.lang]} 🌊`, Math.min(w - 90, x + 50), y - 40, 20); }
        else { g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(x, y + 10, 26, 9, 0, 0, 7); g.fill(); emoji(g, '🍃', x, y - 4 + Math.sin(t0 * 5) * 3, 46, Math.sin(t0 * 3) * 0.25); }
        if (way!.track.kind === 'canal' && phase === 'go') emoji(g, '🧹', x - 40, y - 16, 34, -0.4);
      }
    });
    let endT = 0, shown = -1;
    const paintKm = () => { const k = roundKm(km); if (k !== shown) { shown = k; bar.querySelector('b')!.textContent = `${k} km`; } };
    st.canvas.onpointerdown = (e) => {
      const r = st.canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, { w, h } = st.size();
      if (phase === 'choose' && cam) drop(unproject(...toWorld(cam, w, h, x, y)));
      else if (phase === 'go') { boost = 1; sfx.blow(); puffs.push({ x, y, t: 0 }); }
      else if (phase === 'fork') forkT = Math.max(forkT, 1.2);
    };
    return () => { alive = false; st.stop(); };
  },
};
