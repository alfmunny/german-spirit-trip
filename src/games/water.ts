// 🪣 Besi can't stop fetching water (Goethe's Zauberlehrling): catch the drops in the tub.
// Nothing is lost: missed drops only make a bigger puddle for the ducks.
import { emoji, label } from './mapCanvas';
import { pick, sfx, stage, T, type GameDef } from './kit';

export const WATER: GameDef = {
  id: 'water', icon: '🪣', color: '#c9e6f7', tale: 'tale:zauberlehrling',
  name: T('小扫停不下来啦', 'Besi hört nicht auf'),
  how: T('小扫一直打水，屋子要淹啦！用手指推着大木桶，接住水滴！', 'Besi holt immer mehr Wasser! Schieb den Bottich mit dem Finger und fang die Tropfen!'),
  start(c) {
    const DUR = c.small ? 35 : 45;
    let t = 0, x = 0.5, want = 0.5, level = 0, over = false, alive = true, next = 0.6, bx = 0.5, splash = 0, streak = 0;
    const items: { e: string; x: number; y: number; v: number; n: number }[] = [];
    const drops: { x: number; y: number; vx: number; vy: number; t: number }[] = [];
    const st = stage(c.root, (g, w, h, dt) => {
      t += dt;
      const floor = h - Math.max(60, h * 0.1), tub = c.small ? Math.min(260, w * 0.34) : Math.min(190, w * 0.24), rim = floor - tub * 0.42;
      if (!over) {
        bx = 0.5 + Math.sin(t * 0.9) * 0.36 + Math.sin(t * 2.3) * 0.06;
        next -= dt;
        if (next <= 0) {
          next = c.small ? 1.25 : Math.max(0.62, 1.1 - t / 80);
          const star = Math.random() < 0.14;
          items.push({ e: star ? '⭐' : pick(['💧', '💧', '💧', '💦']), x: Math.max(0.06, Math.min(0.94, bx + (Math.random() - 0.5) * 0.12)), y: h * 0.24, v: h * (c.small ? 0.2 : 0.27 + t / 400), n: star ? 3 : 1 });
        }
        if (t > DUR && !items.length) finish();
        if (t > DUR) next = 99;
      }
      x += (want - x) * (1 - Math.exp(-16 * dt)); splash = Math.max(0, splash - dt);
      level += ((over ? 0 : level) - level) * (1 - Math.exp(-1.5 * dt));
      // the magician's kitchen
      g.fillStyle = '#7d6652'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#8b735d'; for (let r = 0; r * 54 < h; r++) for (let q = -1; q * 110 < w; q++) { g.beginPath(); g.roundRect(q * 110 + (r % 2) * 55 + 3, r * 54 + 3, 104, 48, 8); g.fill(); }
      g.fillStyle = '#24365e'; g.beginPath(); g.moveTo(w * 0.08, h * 0.62); g.lineTo(w * 0.08, h * 0.36); g.arc(w * 0.08 + w * 0.07, h * 0.36, w * 0.07, Math.PI, 0); g.lineTo(w * 0.22, h * 0.62); g.fill();
      emoji(g, '🌙', w * 0.15, h * 0.4, Math.min(60, w * 0.07));
      g.fillStyle = '#5b4432'; g.fillRect(w * 0.7, h * 0.5, w * 0.26, 14); emoji(g, '📚', w * 0.76, h * 0.5 - 24, 48); emoji(g, '⚗️', w * 0.85, h * 0.5 - 24, 44); emoji(g, '🕯️', w * 0.92, h * 0.5 - 24, 44);
      g.fillStyle = '#5a4535'; g.fillRect(0, floor, w, h - floor);
      // puddle with ducks: rises a little with every missed drop
      const wl = floor - level;
      if (level > 1) {
        g.fillStyle = 'rgba(74,159,216,.75)'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, wl);
        for (let i = 0; i <= w; i += 24) g.lineTo(i, wl + Math.sin(i / 60 + t * 2) * 4); g.lineTo(w, h); g.fill();
        if (level > 18) emoji(g, '🦆', (w * 0.2 + t * 18) % (w + 80) - 40, wl - 10 + Math.sin(t * 2) * 3, 44, 0, true);
        if (level > 40) emoji(g, '🐟', w - ((t * 26) % (w + 80)) + 40, wl + 22, 34);
      }
      besi(g, bx * w, h * 0.15, Math.min(150, h * 0.2), t, over);
      for (const o of items) {
        const y0 = o.y; o.y += o.v * dt;
        emoji(g, o.e, o.x * w, o.y, c.small ? 62 : 48);
        if (y0 < rim && o.y >= rim && Math.abs(o.x - x) * w < tub * 0.56) {
          o.v = 0; o.y = 1e6; splash = 0.25; streak++;
          c.score(o.n, { x: o.x * w, y: rim - 20 });
          o.n > 1 ? sfx.star() : sfx.drop();
          for (let i = 0; i < 7; i++) drops.push({ x: o.x * w, y: rim, vx: (Math.random() - 0.5) * 260, vy: -160 - Math.random() * 160, t: 0 });
          if (streak === 10) void c.say(T('哇，接得真准！', 'Toll gefangen!'));
        } else if (o.y > floor && o.y < 1e5) { o.y = 1e6; level = Math.min(floor * 0.2, level + 5); sfx.boing(); for (let i = 0; i < 5; i++) drops.push({ x: o.x * w, y: floor, vx: (Math.random() - 0.5) * 200, vy: -120, t: 0 }); }
      }
      for (let i = items.length - 1; i >= 0; i--) if (items[i].y > 1e5) items.splice(i, 1);
      // tub
      const X = x * w, sq = splash > 0 ? 1.06 : 1;
      g.save(); g.translate(X, floor); g.scale(sq, 2 - sq);
      g.fillStyle = '#b8793f'; g.beginPath(); g.moveTo(-tub / 2, -tub * 0.42); g.lineTo(tub / 2, -tub * 0.42); g.lineTo(tub * 0.4, 6); g.lineTo(-tub * 0.4, 6); g.closePath(); g.fill();
      g.strokeStyle = '#8f5a2a'; g.lineWidth = 3; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * tub / 7, -tub * 0.42); g.lineTo(i * tub / 8.6, 6); g.stroke(); }
      g.strokeStyle = '#5d6670'; g.lineWidth = 9; g.beginPath(); g.moveTo(-tub * 0.47, -tub * 0.29); g.lineTo(tub * 0.47, -tub * 0.29); g.moveTo(-tub * 0.42, -tub * 0.08); g.lineTo(tub * 0.42, -tub * 0.08); g.stroke();
      g.fillStyle = '#4a9fd8'; g.beginPath(); g.ellipse(0, -tub * 0.42, tub / 2, tub * 0.07, 0, 0, 7); g.fill(); g.strokeStyle = '#8f5a2a'; g.lineWidth = 6; g.stroke();
      g.restore();
      g.fillStyle = '#7cc4ee';
      for (const p of drops) { p.t += dt; p.vy += 600 * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = Math.max(0, 1 - p.t * 1.6); g.beginPath(); g.arc(p.x, p.y, 6, 0, 7); g.fill(); }
      g.globalAlpha = 1; while (drops.length && drops[0].t > 0.7) drops.shift();
      if (over) { emoji(g, '🧙‍♂️', w * 0.5, h * 0.46, Math.min(220, h * 0.34)); label(g, '„In die Ecke, Besen! Besen!“', w * 0.5, h * 0.7, Math.min(28, w / 24), '#fff', '#3b3326'); }
    });
    const finish = () => {
      over = true;
      void c.say(T('老魔法师回来啦！他说：扫帚，扫帚，回到角落去！水就停了。', 'Der alte Meister ist da! In die Ecke, Besen! Besen! Und das Wasser hört auf.')).then(() => alive && c.finish(T('谢谢你！屋子又干干净净啦。', 'Danke! Das Haus ist wieder trocken.'), '🧹'));
    };
    const move = (e: PointerEvent) => { const r = st.canvas.getBoundingClientRect(); want = Math.max(0.08, Math.min(0.92, (e.clientX - r.left) / r.width)); };
    st.canvas.onpointerdown = move; st.canvas.onpointermove = move;
    return () => { alive = false; st.stop(); };
  },
};

/** Besi with two buckets. */
function besi(g: CanvasRenderingContext2D, x: number, y: number, s: number, t: number, calm: boolean) {
  g.save(); g.translate(x, y); g.rotate(calm ? 0 : Math.sin(t * 6) * 0.12); g.scale(s / 100, s / 100);
  g.lineCap = 'round';
  g.strokeStyle = '#a56b35'; g.lineWidth = 9; g.beginPath(); g.moveTo(0, -58); g.lineTo(0, 10); g.stroke();
  g.fillStyle = '#f2c14e'; g.beginPath(); g.moveTo(-14, 6); g.lineTo(14, 6); g.quadraticCurveTo(38, 40, 32, 60); g.lineTo(-32, 60); g.quadraticCurveTo(-38, 40, -14, 6); g.fill();
  g.strokeStyle = '#c9932b'; g.lineWidth = 3; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 5, 34); g.lineTo(i * 12, 58); g.stroke(); }
  g.strokeStyle = '#d9534f'; g.lineWidth = 8; g.beginPath(); g.moveTo(-15, 9); g.lineTo(15, 9); g.stroke();
  g.fillStyle = '#2b2118'; for (const i of [-8, 8]) { g.beginPath(); g.arc(i, 24, 4, 0, 7); g.fill(); }
  g.strokeStyle = '#7a3b2a'; g.lineWidth = 3; g.beginPath(); g.arc(0, 29, 7, 0.2, Math.PI - 0.2); g.stroke();
  if (!calm) for (const i of [-1, 1]) {
    g.strokeStyle = '#a56b35'; g.lineWidth = 6; g.beginPath(); g.moveTo(i * 6, -10); g.quadraticCurveTo(i * 40, -22, i * 56, 4); g.stroke();
    g.save(); g.translate(i * 56, 8); g.rotate(i * (0.5 + Math.sin(t * 8) * 0.3)); g.fillStyle = '#8fa3b0'; g.beginPath(); g.moveTo(-16, 0); g.lineTo(16, 0); g.lineTo(12, 26); g.lineTo(-12, 26); g.fill(); g.fillStyle = '#4a9fd8'; g.beginPath(); g.ellipse(0, 0, 16, 5, 0, 0, 7); g.fill(); g.restore();
  }
  g.restore();
}
