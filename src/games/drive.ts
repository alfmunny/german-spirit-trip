// 🚐 Drive the Multivan (Yuanchen's idea, 12/24): Besi says which road we need, the child looks
// for the blue sign. A wrong turn is no mistake: we meet another town and find the way from there.
import { EDGES, STOPS, TOWNS, plan, type Edge } from './roadNet';
import { drawMap, ease, emoji, fitCam, label, toScreen, type Cam } from './mapCanvas';
import { project } from '../map/projection';
import { TRIP } from '../content/trip';
import { esc, pick, sfx, stage, T, type GameDef } from './kit';

const LEGS: [string, string, string, string][] = [
  ['muenchen', 'stuttgart', '🥨', '2026-12-25'], ['stuttgart', 'mainz', '🔤', '2026-12-26'], ['mainz', 'dortmund', '⛏️', '2026-12-26'],
  ['dortmund', 'hannover', '🐴', '2026-12-28'], ['hannover', 'braunschweig', '🦁', '2026-12-30'], ['braunschweig', 'luebeck', '🍬', '2027-01-01'],
  ['luebeck', 'weimar', '🪶', '2027-01-02'], ['weimar', 'muenchen', '🏠', '2027-01-04'],
];
const THINGS = ['🚚', '🚛', '🐄', '🐑', '🦌', '🚌', '🏍️', '🎄', '⛄', '🚜', '🚒'];
const TOWN_LABELS = TOWNS.map((t) => ({ at: t.at, zh: t.name.zh, de: t.name.de, big: t.big }));
const today = () => { const d = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' }); return TRIP.find((x) => x.date >= d && x.from !== x.to)?.date; };

export const DRIVE: GameDef = {
  id: 'drive', icon: '🚐', color: '#cfdcf5',
  name: T('开车看路牌', 'Autobahn-Fahrt'),
  how: T('今天开去哪里？选一个城市，到了路口，找对蓝色的路牌！', 'Wohin fahren wir? Such dir eine Stadt aus. An der Kreuzung suchst du das richtige blaue Schild!'),
  start(c) {
    let cam: Cam | null = null, alive = true, t0 = 0;
    let here = '', goal = '', edge: Edge | null = null, d = 0, len = 0, px: [number, number][] = [], cum: number[] = [];
    let phase: 'menu' | 'drive' | 'fork' | 'end' = 'menu', km = 0, flip = false, honk = 0, hintTimer = 0, sinceThing = 0, gift = '🎁';
    const things: { e: string; x: number; y: number; t: number; hit?: number }[] = [];
    const seen: string[] = [];
    const name = (id: string) => STOPS.get(id)!.name;

    const menu = document.createElement('div'); menu.className = 'dr-menu';
    const day = today();
    menu.innerHTML = LEGS.map(([a, b, ico, date], i) => `<button data-i="${i}" class="${date === day ? 'today' : ''}"><span>${ico}</span><b>${esc(name(b)[c.lang])}</b><small>${esc(name(a)[c.lang])} → ${esc(name(b)[c.lang])}</small></button>`).join('');
    const signs = document.createElement('div'); signs.className = 'dr-signs'; signs.hidden = true;
    c.root.append(menu, signs);
    c.hint(T('今天开去哪里？', 'Wohin fahren wir?'));
    menu.querySelectorAll<HTMLButtonElement>('[data-i]').forEach((b) => b.onclick = () => {
      const [a, z, ico] = LEGS[Number(b.dataset.i)];
      here = a; goal = z; gift = ico; menu.remove(); sfx.honk();
      seen.push(a);
      void c.say(T(`出发！从${name(a).zh}开到${name(z).zh}！`, `Los geht’s! Von ${name(a).de} nach ${name(z).de}!`)).then((ok) => { if (alive && ok) atStop(); else if (alive && phase === 'menu') atStop(); });
      const [x, y] = project(STOPS.get(a)!.at); px = [[x, y]]; cum = [0]; len = 0;
      phase = 'fork';
    });

    const go = (e: Edge) => {
      signs.hidden = true; clearTimeout(hintTimer);
      edge = e; d = 0; phase = 'drive';
      px = e.pts.map((p) => project(p)); cum = [0];
      for (let i = 1; i < px.length; i++) cum.push(cum[i - 1] + Math.hypot(px[i][0] - px[i - 1][0], px[i][1] - px[i - 1][1]));
      len = cum[cum.length - 1];
      c.hint(T(`🛣️ ${e.no} → ${e.toward.name.zh}`, `${e.no} → ${e.toward.name.de}`));
    };
    const atStop = () => {
      const s = STOPS.get(here)!;
      if (here === goal) return arrive();
      const best = plan(here, goal)[0];
      const back = edge?.from;
      // Same road in the same direction only once; turning round only when it is the best way.
      const opts = (EDGES.get(here) ?? []).filter((e) => e === best || (e.to !== back && e.no !== best.no) || (e.to !== back && e.toward.id !== best.toward.id));
      if (edge && opts.length === 1) { if (s.town) { void c.say(T(`到${s.name.zh}啦，继续开！`, `Wir sind in ${s.name.de}. Weiter geht’s!`)); c.score(1); } go(best); return; }
      ask(best, opts);
    };
    const ask = (best: Edge, opts: Edge[]) => {
      phase = 'fork';
      const show = [best, ...opts.filter((o) => o !== best).sort(() => Math.random() - 0.5).slice(0, c.small ? 1 : 2)].sort((a, b) => project(a.toward.at)[0] - project(b.toward.at)[0]);
      const q = T(`去${name(goal).zh}，要走 ${best.no}，往${best.toward.name.zh}。找一找，是哪块路牌？`, `Nach ${name(goal).de} nehmen wir die ${best.no} Richtung ${best.toward.name.de}. Welches Schild ist es?`);
      c.hint(T(`🔎 找一找：${best.no} → ${best.toward.name.zh}`, `Such: ${best.no} → ${best.toward.name.de}`));
      signs.hidden = false;
      signs.innerHTML = show.map((e, i) => {
        const [x0, y0] = project(STOPS.get(here)!.at), [x1, y1] = project(e.pts[Math.min(e.pts.length - 1, 8)]);
        return `<button data-i="${i}" class="${e === best ? 'best' : ''}"><i style="transform:rotate(${Math.round(Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI)}deg)">➜</i><b>${e.no}</b><span>${esc(e.toward.name[c.lang])}<small>${esc(e.toward.name[c.lang === 'zh' ? 'de' : 'zh'])}</small></span></button>`;
      }).join('');
      hintTimer = window.setTimeout(() => signs.classList.add('help'), c.small ? 0 : 9000);
      signs.classList.toggle('help', c.small);
      const place = here;
      signs.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.onclick = () => {
        if (here !== place || signs.hidden) return;
        const e = c.small ? best : show[Number(b.dataset.i)];
        if (e === best) { sfx.star(); c.score(3); void c.say(T(`对了，${e.no}！`, `Richtig, die ${e.no}!`)); }
        else { sfx.pop(); c.score(1); void c.say(T(`这条路去${e.toward.name.zh}。没关系，我们绕一绕，去看看${e.toward.name.zh}！`, `Diese Straße führt nach ${e.toward.name.de}. Macht nichts, wir schauen dort vorbei!`)); }
        go(e);
      });
      const s = STOPS.get(here)!;
      void c.say(edge && s.town ? T(`到${s.name.zh}啦！${q.zh}`, `Wir sind in ${s.name.de}! ${q.de}`) : q);
    };
    const arrive = () => {
      phase = 'end'; c.score(8); sfx.honk(); c.hint(T(`${gift} 到${name(goal).zh}啦！`, `Angekommen in ${name(goal).de}!`));
      const via = [...new Set(seen)].filter((x) => x !== goal && STOPS.get(x)!.town).length - 1;
      const k = Math.round(km / 10) * 10;
      setTimeout(() => alive && c.finish(T(`到${name(goal).zh}啦！一共开了大约 ${k} 公里${via > 0 ? `，路过了 ${via} 个城市` : ''}。`, `Angekommen in ${name(goal).de}! Das waren rund ${k} Kilometer.`), gift), 1200);
    };
    const posAt = (x: number): [number, number] => {
      if (px.length < 2) return px[0];
      let i = 1; while (i < cum.length - 1 && cum[i] < x) i++;
      const k = Math.min(1, (x - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]));
      return [px[i - 1][0] + (px[i][0] - px[i - 1][0]) * k, px[i - 1][1] + (px[i][1] - px[i - 1][1]) * k];
    };

    const st = stage(c.root, (g, w, h, dt) => {
      t0 += dt; honk = Math.max(0, honk - dt);
      const fit = fitCam(w, h); cam ??= { ...fit };
      if (phase === 'drive' && edge) {
        const step = Math.max(26, Math.min(62, len / 4)) * dt * (honk > 0 ? 1.7 : 1);
        d += step; km += (step / Math.max(1, len)) * edge.km;
        sinceThing += dt;
        if (sinceThing > (c.small ? 1.1 : 1.4) && d < len - 20) {
          sinceThing = 0;
          const side = Math.random() < 0.5 ? -1 : 1;
          const [ax, ay] = posAt(Math.min(len, d + 24 + Math.random() * 14));
          things.push({ e: pick(THINGS), x: ax + side * (14 + Math.random() * 10), y: ay - side * (10 + Math.random() * 8), t: 0 });
        }
        if (d >= len) { here = edge.to; seen.push(here); atStop(); }
      }
      const p = px.length ? posAt(Math.min(d, len)) : null;
      if (p) { if (phase === 'drive') { const dx = posAt(Math.min(len, d + 14))[0] - posAt(Math.max(0, d - 14))[0]; if (Math.abs(dx) > 6) flip = dx > 0; } ease(cam, phase === 'end' ? { x: p[0], y: p[1], z: fit.z * 4 } : { x: p[0], y: p[1] + (phase === 'fork' ? h * 0.12 / cam.z : 0), z: fit.z * 5 }, dt, 2.4); }
      drawMap(g, w, h, cam, { roads: true, towns: TOWN_LABELS });
      if (p) {
        const [gx, gy] = toScreen(cam, w, h, ...project(STOPS.get(goal)!.at));
        const m = 46, fx = Math.max(m, Math.min(w - m, gx)), fy = Math.max(m, Math.min(h - m - 20, gy - 26));
        emoji(g, gift, fx, fy + Math.sin(t0 * 4) * 4, 40);                         // the goal stays in sight at the edge
        if (gx < 10 || gx > w - 10 || gy < 10 || gy > h - 10) label(g, name(goal)[c.lang], Math.max(60, Math.min(w - 60, fx)), fy + 34, 15);
      }
      for (const o of things) {
        o.t += dt; const [x, y] = toScreen(cam, w, h, o.x, o.y);
        if (o.hit) { o.hit += dt; emoji(g, o.e, x, y - o.hit * 60, 46 * Math.max(0, 1 - o.hit)); }
        else emoji(g, o.e, x, y, 46 * Math.min(1, o.t * 4));
      }
      for (let i = things.length - 1; i >= 0; i--) if (things[i].t > 7 || (things[i].hit ?? 0) > 0.9) things.splice(i, 1);
      if (p) {
        const [x, y] = toScreen(cam, w, h, p[0], p[1]);
        const by = phase === 'drive' ? Math.sin(t0 * 14) * 1.5 : 0;
        g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(x, y + 16, 30, 7, 0, 0, 7); g.fill();
        emoji(g, '🚐', x, y - 6 + by, 58, 0, flip);                                 // the emoji looks to the left
        if (honk > 0.4) label(g, c.lang === 'zh' ? '嘟嘟！' : 'Tut tut!', x, y - 52, 22, '#b83227');
      }
    });
    st.canvas.onpointerdown = (e) => {
      if (!cam || phase === 'menu') return;
      const r = st.canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, { w, h } = st.size();
      const o = things.find((q) => { const [ax, ay] = toScreen(cam!, w, h, q.x, q.y); return !q.hit && Math.hypot(ax - x, ay - y) < (c.small ? 60 : 44); });
      if (o) { o.hit = 0.01; sfx.pop(); c.score(1, { x, y }); }
      else { honk = 0.9; sfx.honk(); }
    };
    return () => { alive = false; clearTimeout(hintTimer); st.stop(); };
  },
};
