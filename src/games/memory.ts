// 🃏 Pairs: a person from our stories and what they made. For the little one: two of the same.
import { FIGURES } from '../ui/portraits';
import { CHARACTERS } from '../content/characters';
import type { Bi } from '../content/types';
import { esc, sfx, shuffle, T, type GameDef } from './kit';

const WORK: Record<string, { pic: string; name: Bi; line: Bi }> = {
  'person:goethe': { pic: '🧹', name: T('魔法师的学徒', 'Der Zauberlehrling'), line: T('歌德写了《魔法师的学徒》，小扫就是从那里来的！', 'Goethe schrieb den Zauberlehrling. Daher kommt Besi!') },
  'person:schiller': { pic: '🍎', name: T('威廉·退尔', 'Wilhelm Tell'), line: T('席勒写了《威廉·退尔》，他一箭射中了苹果。', 'Schiller schrieb Wilhelm Tell, der den Apfel traf.') },
  'person:gutenberg': { pic: '🖨️', name: T('印刷机', 'Der Buchdruck'), line: T('古腾堡发明了用铅字印书的办法。', 'Gutenberg erfand den Buchdruck mit Metallbuchstaben.') },
  'person:grimm': { pic: '🫏', name: T('不来梅的音乐家', 'Die Bremer Stadtmusikanten'), line: T('格林兄弟收集了《不来梅的音乐家》这样的童话。', 'Die Brüder Grimm sammelten Märchen wie die Bremer Stadtmusikanten.') },
  'person:busch': { pic: '👦👦', name: T('马克斯和莫里茨', 'Max und Moritz'), line: T('布施画了两个调皮蛋：马克斯和莫里茨。', 'Busch zeichnete zwei Lausbuben: Max und Moritz.') },
  'person:lessing': { pic: '💍', name: T('三枚戒指', 'Die Ringparabel'), line: T('莱辛讲了三枚戒指的故事。', 'Lessing erzählte die Geschichte von den drei Ringen.') },
  'person:thomas-mann': { pic: '🏠', name: T('布登勃洛克一家', 'Buddenbrooks'), line: T('托马斯·曼写了吕贝克的布登勃洛克一家。', 'Thomas Mann schrieb über die Familie Buddenbrook aus Lübeck.') },
  'person:luther': { pic: '📖', name: T('德语圣经', 'Die deutsche Bibel'), line: T('路德把《圣经》翻译成了德语。', 'Luther übersetzte die Bibel ins Deutsche.') },
  'person:bach': { pic: '🎄', name: T('圣诞清唱剧', 'Weihnachtsoratorium'), line: T('巴赫写了热热闹闹的《圣诞清唱剧》。', 'Bach schrieb das festliche Weihnachtsoratorium.') },
  'person:beethoven': { pic: '🎶', name: T('欢乐颂', 'Ode an die Freude'), line: T('贝多芬把席勒的诗写成了《欢乐颂》。', 'Beethoven machte aus Schillers Gedicht die Ode an die Freude.') },
  'person:mendelssohn': { pic: '💒', name: T('婚礼进行曲', 'Hochzeitsmarsch'), line: T('婚礼上常常听到的《婚礼进行曲》，是门德尔松写的。', 'Den berühmten Hochzeitsmarsch schrieb Mendelssohn.') },
  'person:liszt': { pic: '💗', name: T('爱之梦', 'Liebestraum'), line: T('李斯特写了钢琴曲《爱之梦》。', 'Liszt schrieb das Klavierstück Liebestraum.') },
  'person:brahms': { pic: '🌙', name: T('摇篮曲', 'Wiegenlied'), line: T('勃拉姆斯写了哄宝宝睡觉的《摇篮曲》。', 'Brahms schrieb das Wiegenlied zum Einschlafen.') },
};

export const MEMORY: GameDef = {
  id: 'memory', icon: '🃏', color: '#f4d9e6',
  name: T('人物翻翻看', 'Wer gehört wozu?'),
  how: T('翻开两张牌，把人物和他做的东西找到一起！', 'Dreh zwei Karten um: Wer gehört zu welchem Werk?'),
  start(c) {
    let alive = true, busy = false, left: number, open: HTMLElement[] = [];
    const who = shuffle(Object.keys(WORK).filter((id) => FIGURES[id] && CHARACTERS.some((x) => x.id === id))).slice(0, c.small ? 3 : 6);
    left = who.length;
    const person = (id: string) => CHARACTERS.find((x) => x.id === id)!;
    const face = (id: string) => `<div class="mm-fig">${FIGURES[id]}</div><b>${esc(person(id).name[c.lang])}</b>`;
    const cards = shuffle(who.flatMap((id) => [
      { id, html: face(id), say: person(id).name },
      c.small ? { id, html: face(id), say: person(id).name } : { id, html: `<div class="mm-pic">${WORK[id].pic}</div><b>${esc(WORK[id].name[c.lang])}</b>`, say: WORK[id].name },
    ]));
    if (c.small) c.hint(T('找一找，哪两个是一样的？', 'Wo sind zwei Gleiche?'));
    const box = document.createElement('div'); box.className = `mm ${c.small ? 'few' : ''}`;
    box.innerHTML = cards.map((k, i) => `<button class="mm-card" data-i="${i}" aria-label="牌"><span class="mm-in"><span class="mm-back">🧹</span><span class="mm-front">${k.html}</span></span></button>`).join('');
    c.root.appendChild(box);
    const id = (el: HTMLElement) => cards[Number(el.dataset.i)].id;
    box.querySelectorAll<HTMLElement>('.mm-card').forEach((el) => el.onclick = async () => {
      if (el.classList.contains('done')) { void c.say(WORK[id(el)].line); return; }
      if (busy || el.classList.contains('up')) return;
      el.classList.add('up'); sfx.pop(); open.push(el);
      if (open.length < 2) { void c.say(cards[Number(el.dataset.i)].say); return; }
      const [a, b] = open; open = [];
      if (id(a) !== id(b)) {
        busy = true; void c.say(cards[Number(el.dataset.i)].say);
        setTimeout(() => { a.classList.remove('up'); b.classList.remove('up'); busy = false; }, c.small ? 1900 : 1500);
        return;
      }
      left--; sfx.star();
      const r = b.getBoundingClientRect(), q = c.root.getBoundingClientRect();
      c.score(c.small ? 7 : 4, { x: r.left - q.left + r.width / 2, y: r.top - q.top + r.height / 2 });
      a.classList.add('done'); b.classList.add('done');
      const last = left === 0;
      await c.say(WORK[id(a)].line);
      if (last && alive) c.finish(T('全部找到啦！你认识这么多人！', 'Alle gefunden! So viele Leute kennst du schon!'), '🃏');
    });
    return () => { alive = false; box.remove(); };
  },
};
