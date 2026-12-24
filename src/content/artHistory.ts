// "How the arts lit each other up" (family wish, 2026-12-24): literature, painting, music and
// building in the German-speaking lands from about 1200 to today, on the same map and time line
// as the history film (player: src/ui/historyFilm.ts). Every work lights a small lamp in its art's
// colour; a line shows who inspired whom; mountains, rivers and the sea glow where the landscape
// itself was the teacher. Things that are only told are marked ("据说" / "man erzählt").
import type { Bi } from './types';
import type { Art, FilmLight, FilmLink, HistoryStep, Spot } from './history';
import { COMPOSERS } from './composers';

const T = (zh: string, de: string): Bi => ({ zh, de });

export const ARTS: Record<Art, { icon: string; name: Bi; color: number }> = {
  word: { icon: '📖', name: T('文学', 'Literatur'), color: 0x3f74c9 },
  picture: { icon: '🎨', name: T('绘画', 'Malerei'), color: 0xd9483b },
  music: { icon: '🎵', name: T('音乐', 'Musik'), color: 0x2f9e62 },
  building: { icon: '🏛️', name: T('建筑', 'Baukunst'), color: 0xe0921a },
};

export const ART_PLACES: Record<string, { name: Bi; at: [number, number]; up?: true }> = {
  wartburg: { name: T('瓦尔特堡', 'Wartburg'), at: [10.31, 50.97] },
  passau: { name: T('帕绍', 'Passau'), at: [13.46, 48.57] },
  worms: { name: T('沃尔姆斯', 'Worms'), at: [8.36, 49.63] },
  koeln: { name: T('科隆', 'Köln'), at: [6.96, 50.94] },
  drachenfels: { name: T('龙岩山', 'Drachenfels'), at: [7.21, 50.665] },
  mainz: { name: T('美因茨', 'Mainz'), at: [8.27, 50.0] },
  nuernberg: { name: T('纽伦堡', 'Nürnberg'), at: [11.08, 49.45] },
  venedig: { name: T('威尼斯', 'Venedig'), at: [12.33, 45.44] },
  wittenberg: { name: T('维滕贝格', 'Wittenberg'), at: [12.65, 51.87] },
  eisenach: { name: T('埃森纳赫', 'Eisenach'), at: [10.32, 50.98] },
  arnstadt: { name: T('阿恩施塔特', 'Arnstadt'), at: [10.95, 50.84] },
  luebeck: { name: T('吕贝克', 'Lübeck'), at: [10.69, 53.87] },
  leipzig: { name: T('莱比锡', 'Leipzig'), at: [12.37, 51.34] },
  wuerzburg: { name: T('维尔茨堡', 'Würzburg'), at: [9.94, 49.79] },
  salzburg: { name: T('萨尔茨堡', 'Salzburg'), at: [13.04, 47.8] },
  wien: { name: T('维也纳', 'Wien'), at: [16.37, 48.21] },
  strassburg: { name: T('斯特拉斯堡', 'Straßburg'), at: [7.75, 48.58] },
  weimar: { name: T('魏玛', 'Weimar'), at: [11.33, 50.98] },
  brocken: { name: T('布罗肯山', 'Brocken'), at: [10.62, 51.8] },
  rom: { name: T('罗马', 'Rom'), at: [12.48, 41.9] },
  bonn: { name: T('波恩', 'Bonn'), at: [7.1, 50.73] },
  dresden: { name: T('德累斯顿', 'Dresden'), at: [13.74, 51.05] },
  heidelberg: { name: T('海德堡', 'Heidelberg'), at: [8.71, 49.41] },
  kassel: { name: T('卡塞尔', 'Kassel'), at: [9.49, 51.31] },
  greifswald: { name: T('格赖夫斯瓦尔德', 'Greifswald'), at: [13.38, 54.09] },
  ruegen: { name: T('吕根岛', 'Rügen'), at: [13.66, 54.57], up: true },
  loreley: { name: T('罗蕾莱', 'Loreley'), at: [7.73, 50.14] },
  duesseldorf: { name: T('杜塞尔多夫', 'Düsseldorf'), at: [6.78, 51.23] },
  hamburg: { name: T('汉堡', 'Hamburg'), at: [9.99, 53.55] },
  berlin: { name: T('柏林', 'Berlin'), at: [13.4, 52.52] },
  bayreuth: { name: T('拜罗伊特', 'Bayreuth'), at: [11.58, 49.95] },
  neuschwanstein: { name: T('新天鹅堡', 'Neuschwanstein'), at: [10.75, 47.56] },
  worpswede: { name: T('沃普斯韦德', 'Worpswede'), at: [8.93, 53.22] },
  paris: { name: T('巴黎', 'Paris'), at: [2.35, 48.86] },
  murnau: { name: T('穆尔瑙', 'Murnau'), at: [11.2, 47.68] },
  muenchen: { name: T('慕尼黑', 'München'), at: [11.58, 48.14], up: true },
  prag: { name: T('布拉格', 'Prag'), at: [14.42, 50.09] },
  dessau: { name: T('德绍', 'Dessau'), at: [12.23, 51.84] },
  augsburg: { name: T('奥格斯堡', 'Augsburg'), at: [10.9, 48.37] },
  rosenheim: { name: T('罗森海姆', 'Rosenheim'), at: [12.13, 47.86] },
};

export const ART_PEOPLE: Record<string, { name: Bi; who: Bi }> = {
  walther: { name: T('瓦尔特', 'Walther von der Vogelweide'), who: T('他是中世纪最有名的歌手诗人，骑着马从一座城堡走到另一座城堡。他的名字里有“鸟儿的草地”。', 'Er war der berühmteste Dichter und Sänger seiner Zeit und ritt von Burg zu Burg. „Vogelweide“ klingt nach einer Wiese voller Vögel.') },
  gutenberg: { name: T('古腾堡', 'Johannes Gutenberg'), who: T('他用一个一个的金属字母印书。有了他，一首诗可以变成几百本书。', 'Er druckte Bücher mit einzelnen Buchstaben aus Metall. So konnte aus einem Gedicht ein Buch für Hunderte werden.') },
  duerer: { name: T('丢勒', 'Albrecht Dürer'), who: T('他画的小兔子，每一根毛都看得清。他也很爱画自己，长长的卷发是他的标志。', 'Bei seinem Hasen sieht man jedes Haar. Er malte auch gern sich selbst, mit langen Locken.') },
  luther: { name: T('马丁·路德', 'Martin Luther'), who: T('他把圣经翻译成大家都听得懂的德语，还写歌，让所有人一起唱。', 'Er übersetzte die Bibel in ein Deutsch, das alle verstanden, und schrieb Lieder zum Mitsingen.') },
  bach: { name: T('巴赫', 'Johann Sebastian Bach'), who: T('他有二十个孩子，家里天天有音乐。他弹管风琴的时候，手和脚都忙个不停。', 'Er hatte zwanzig Kinder, und zu Hause war immer Musik. An der Orgel spielte er mit Händen und Füßen.') },
  mozart: { name: T('莫扎特', 'Wolfgang Amadeus Mozart'), who: T('他六岁就坐着马车到处演出，和你差不多大！他用德语写了歌剧《魔笛》。', 'Schon mit sechs Jahren reiste er in der Kutsche zu Konzerten. Auf Deutsch schrieb er die Oper „Die Zauberflöte“.') },
  goethe: { name: T('歌德', 'Johann Wolfgang von Goethe'), who: T('他写诗，也画画、爬山、收集石头。很多音乐家都把他的诗变成了歌。', 'Er schrieb Gedichte, zeichnete, stieg auf Berge und sammelte Steine. Viele Musiker machten Lieder aus seinen Gedichten.') },
  schiller: { name: T('席勒', 'Friedrich Schiller'), who: T('他写了《欢乐颂》。他的诗后来变成了全世界都会唱的歌。', 'Er schrieb die „Ode an die Freude“. Aus seinem Gedicht wurde ein Lied für die ganze Welt.') },
  beethoven: { name: T('贝多芬', 'Ludwig van Beethoven'), who: T('他耳朵慢慢听不见了，可是他在心里听见音乐，继续写。他最喜欢在树林里散步。', 'Er wurde langsam taub, aber er hörte die Musik in seinem Kopf und schrieb weiter. Am liebsten ging er im Wald spazieren.') },
  grimm: { name: T('格林兄弟', 'Brüder Grimm'), who: T('哥哥雅各布和弟弟威廉请别人讲故事，再把故事写下来。', 'Jacob und Wilhelm ließen sich Märchen erzählen und schrieben sie auf.') },
  cdfriedrich: { name: T('画家弗里德里希', 'Caspar David Friedrich'), who: T('他画的人常常背对着我们，看着大海和雾。这样，我们就能和他们一起看。', 'Seine Menschen zeigen uns oft den Rücken und schauen aufs Meer oder in den Nebel. So schauen wir mit ihnen.') },
  loreley: { name: T('罗蕾莱', 'Loreley'), who: T('她不是真的人，是诗人想出来的。她坐在莱茵河的大石头上，一边梳金色的头发，一边唱歌。', 'Sie hat nie gelebt, Dichter haben sie erfunden. Sie sitzt auf dem Felsen am Rhein, kämmt ihr goldenes Haar und singt.') },
  schubert: { name: T('舒伯特', 'Franz Schubert'), who: T('他写了六百多首歌，睡觉都舍不得摘眼镜。朋友们常常聚在一起听他弹琴。', 'Er schrieb über sechshundert Lieder. Man erzählt, dass er sogar mit Brille schlief. Seine Freunde trafen sich, um ihm zuzuhören.') },
  mendelssohn: { name: T('门德尔松', 'Felix Mendelssohn Bartholdy'), who: T('他二十岁的时候，让大家又听到了巴赫的音乐。他也很会画水彩画。', 'Mit zwanzig ließ er Bachs Musik wieder erklingen. Er malte auch schöne Aquarelle.') },
  clara: { name: T('克拉拉·舒曼', 'Clara Schumann'), who: T('她是当时最有名的钢琴家之一，九岁就上台演出，自己也写曲子，还有八个孩子。', 'Sie war eine der berühmtesten Pianistinnen, spielte schon mit neun auf der Bühne, komponierte selbst und hatte acht Kinder.') },
  robert: { name: T('罗伯特·舒曼', 'Robert Schumann'), who: T('他写了钢琴曲《童年情景》。他一直分不清自己更喜欢音乐还是更喜欢书。', 'Er schrieb die „Kinderszenen“ für Klavier. Bücher liebte er fast so sehr wie Musik.') },
  brahms: { name: T('勃拉姆斯', 'Johannes Brahms'), who: T('他来自汉堡，写了全世界最有名的摇篮曲。', 'Er kam aus Hamburg und schrieb das berühmteste Wiegenlied der Welt.') },
  wagner: { name: T('瓦格纳', 'Richard Wagner'), who: T('他自己写歌词，自己写音乐，还给自己的歌剧盖了一座剧院。他也说过、写过伤害犹太人的坏话，那是错的。', 'Er schrieb Text und Musik selbst und baute für seine Opern ein eigenes Theater. Er schrieb aber auch Böses über Juden. Das war falsch.') },
  liszt: { name: T('李斯特', 'Franz Liszt'), who: T('他弹琴弹得太厉害了，大家听了都会尖叫。他在魏玛帮助了很多音乐家。', 'Er spielte so toll Klavier, dass die Leute kreischten. In Weimar half er vielen Musikern.') },
  ludwig2: { name: T('国王路德维希二世', 'König Ludwig II.'), who: T('他是巴伐利亚的国王，最爱听故事和歌剧，所以盖了像童话一样的城堡。', 'Er war König von Bayern und liebte Sagen und Opern. Darum baute er Schlösser wie im Märchen.') },
  paula: { name: T('葆拉·莫德松-贝克尔', 'Paula Modersohn-Becker'), who: T('她画农村的孩子和老奶奶，画得很简单，也很温柔。当时很多人看不懂，今天她非常有名。', 'Sie malte Kinder und alte Frauen vom Dorf, ganz einfach und zärtlich. Damals verstanden das wenige, heute ist sie berühmt.') },
  klimt: { name: T('克里姆特', 'Gustav Klimt'), who: T('他的爸爸是做金饰的，所以他喜欢在画上贴真正的金子。他还很爱猫。', 'Sein Vater war Goldgraveur. Er selbst klebte echtes Gold auf seine Bilder und liebte Katzen.') },
  kandinsky: { name: T('康定斯基', 'Wassily Kandinsky'), who: T('他听见音乐，就会看见颜色。他从俄国来到慕尼黑学画画。', 'Wenn er Musik hörte, sah er Farben. Er kam aus Russland nach München, um malen zu lernen.') },
  muenter: { name: T('加布里埃莱·蒙特', 'Gabriele Münter'), who: T('她在穆尔瑙画蓝色的山和彩色的房子。后来，她把朋友们的画藏在地下室里，救了它们。', 'Sie malte in Murnau blaue Berge und bunte Häuser. Später versteckte sie die Bilder ihrer Freunde im Keller und rettete sie.') },
  mann: { name: T('托马斯·曼', 'Thomas Mann'), who: T('他在吕贝克的海边长大，写了一家人的大故事《布登勃洛克一家》，得了诺贝尔奖。', 'Er wuchs in Lübeck auf und schrieb den Familienroman „Buddenbrooks“. Dafür bekam er den Nobelpreis.') },
  kafka: { name: T('卡夫卡', 'Franz Kafka'), who: T('他白天上班，晚上写奇怪的故事，全都是用德语写的。', 'Tagsüber arbeitete er im Büro, nachts schrieb er seltsame Geschichten, alle auf Deutsch.') },
  kaestner: { name: T('凯斯特纳', 'Erich Kästner'), who: T('他来自德累斯顿，写了《埃米尔擒贼记》和《两个小洛特》。', 'Er kam aus Dresden und schrieb „Emil und die Detektive“ und „Das doppelte Lottchen“.') },
  brecht: { name: T('布莱希特', 'Bertolt Brecht'), who: T('他来自奥格斯堡，写戏，也写诗。他喜欢让演员在戏里突然唱起歌来。', 'Er kam aus Augsburg, schrieb Stücke und Gedichte. In seinen Stücken fangen die Leute plötzlich an zu singen.') },
  beuys: { name: T('博伊斯', 'Joseph Beuys'), who: T('他总是戴着一顶毡帽。他说：每个人都是艺术家！', 'Er trug immer einen Filzhut. Er sagte: Jeder Mensch ist ein Künstler!') },
  bernstein: { name: T('伯恩斯坦', 'Leonard Bernstein'), who: T('他是美国的指挥家，指挥的时候会高兴得跳起来。', 'Er war ein Dirigent aus Amerika. Beim Dirigieren sprang er manchmal vor Freude in die Luft.') },
};

export const ART_CHAPTERS: { icon: string; year: string; name: Bi }[] = [
  { icon: '🏰', year: '1200', name: T('城堡里的歌', 'Lieder auf den Burgen') },
  { icon: '🐇', year: '1450', name: T('印书和画画', 'Druck und Bilder') },
  { icon: '🎹', year: '1685', name: T('巴赫的时代', 'Barock') },
  { icon: '🪶', year: '1770', name: T('魏玛和维也纳', 'Weimar und Wien') },
  { icon: '🌲', year: '1808', name: T('森林、大海和童话', 'Romantik') },
  { icon: '🎭', year: '1845', name: T('歌剧和城堡', 'Oper und Schlösser') },
  { icon: '🐴', year: '1900', name: T('新的颜色', 'Neue Farben') },
  { icon: '🔺', year: '1919', name: T('包豪斯和柏林', 'Bauhaus und Berlin') },
  { icon: '🕯️', year: '1933', name: T('灯灭了', 'Die Lichter gehen aus') },
  { icon: '🌳', year: '1955', name: T('灯又亮了', 'Wieder Licht') },
  { icon: '🗺️', year: '今天', name: T('我们的地图', 'Unsere Karte') },
];

const Y = (n: number | string) => T(`${n}年`, `${n}`);
const ab = (n: number) => T(`${n}年左右`, `Um ${n}`);
type Box = [number, number, number, number];
const GERMANY: Box = [5.4, 47.1, 15.6, 55.1], WIDE: Box = [5, 46.6, 17.2, 54.8];
/** A lamp: art, place, what it stands for. */
const lamp = (art: Art, at: Spot, zh: string, de: string, delay = 1.2): FilmLight => ({ art, at, name: T(zh, de), delay });
/** A line: `art` is what travels along it. */
const link = (art: Art, from: Spot, to: Spot, delay = 1.6): FilmLink => ({ art, from, to, delay });
/** The first beats of a composer's music-box tune. */
const tuneOf = (id: string, beats: number) => {
  const { notes, bpm } = COMPOSERS.find((c) => c.id === id)!.tune!;
  let left = beats;
  return { bpm, notes: notes.split(' ').filter((n) => { const ok = left > 0; left -= Number(n.split(':')[1]); return ok; }).join(' ') };
};
// Mozart, Serenade G major K. 525, first bars.
const NACHTMUSIK = { bpm: 126, notes: 'G4:1 R:0.5 D4:0.5 G4:1 R:0.5 D4:0.5 G4:0.5 D4:0.5 G4:0.5 B4:0.5 D5:2 C5:1 R:0.5 A4:0.5 C5:1 R:0.5 A4:0.5 C5:0.5 A4:0.5 F#4:0.5 A4:0.5 D4:2' };

export const ART_STEPS: HistoryStep[] = [
  { ch: 0, year: T('今天', 'Heute'), cam: GERMANY, today: true,
    text: T('这张地图上，藏着很多小灯：故事、图画、音乐和房子。它们会互相点亮。抓紧小扫，我们飞回八百年前！', 'Auf dieser Karte sind viele kleine Lampen versteckt: Geschichten, Bilder, Musik und Häuser. Sie zünden sich gegenseitig an. Haltet euch fest, wir fliegen achthundert Jahre zurück!') },

  // ---------- Middle Ages
  { ch: 0, year: ab(1200), cam: [8, 47.2, 17.2, 52.2], towns: ['wartburg'], glow: ['mountain:thueringer-wald'],
    actors: [{ id: 'walther', path: ['wien', 'passau', 'nuernberg', 'wartburg'], delay: 0.4 }],
    lights: [lamp('music', 'wartburg', '瓦尔特堡：歌手们的城堡', 'Wartburg: Burg der Sänger', 3.6), lamp('word', 'wartburg', '瓦尔特的诗', 'Walthers Gedichte', 4)],
    text: T('那时候，诗就是歌。瓦尔特骑着马，从一座城堡唱到另一座城堡，也来到森林里的瓦尔特堡。', 'Damals waren Gedichte Lieder. Walther ritt singend von Burg zu Burg und kam auch auf die Wartburg im Thüringer Wald.') },
  { ch: 0, year: ab(1200), cam: [6.2, 47.6, 15.2, 51.6], rivers: ['donau', 'rhein'], towns: ['passau', 'worms'],
    fx: [{ kind: 'emoji', e: '🐉', at: [7.6, 50.55], delay: 2.4 }, { kind: 'emoji', e: '💰', at: [8.75, 49.95], delay: 3.2 }],
    lights: [lamp('word', 'passau', '《尼伯龙根之歌》，大概在多瑙河边写成', 'Das Nibelungenlied, wohl an der Donau geschrieben')], links: [link('word', 'worms', 'passau')],
    text: T('在多瑙河边，大概在帕绍，有人写下了屠龙英雄的故事。故事里的宝藏，沉进了又深又宽的莱茵河。', 'An der Donau, wohl in Passau, schrieb jemand die Sage vom Drachentöter auf. Der Schatz darin versinkt im tiefen, breiten Rhein.') },
  { ch: 0, year: Y(1248), cam: [5.6, 49.9, 9.2, 51.6], rivers: ['rhein'], towns: ['koeln', 'drachenfels'],
    actors: [{ id: 'steinschiff', emoji: '⛵', path: ['drachenfels', 'bonn', 'koeln'], delay: 1 }],
    fx: [{ kind: 'emoji', e: '⛪', at: [6.62, 51.03], delay: 2.6, size: 1.7 }],
    lights: [lamp('building', 'koeln', '科隆大教堂', 'Kölner Dom', 2.6)],
    text: T('科隆开始盖一座像天空一样高的大教堂。石头从龙岩山来，坐着船，顺着莱茵河漂到科隆。', 'In Köln begann man einen himmelhohen Dom zu bauen. Die Steine kamen vom Drachenfels, mit dem Schiff den Rhein hinunter.') },

  // ---------- printing and pictures
  { ch: 1, year: ab(1450), cam: [6.2, 48.8, 11.4, 51.2], rivers: ['rhein'], towns: ['mainz'], actors: [{ id: 'gutenberg', path: ['mainz'], delay: 0.4 }],
    fx: [{ kind: 'emoji', e: '🍇', at: [7.55, 50.0], delay: 1.2 }, { kind: 'emoji', e: '🍇', at: [8.3, 49.45], delay: 1.5 }, { kind: 'emoji', e: '📚', at: [9.4, 50.1], delay: 3 }],
    lights: [lamp('word', 'mainz', '古腾堡印的书', 'Gutenbergs Bücher')],
    text: T('莱茵河边种葡萄，人们用大木头机器压葡萄汁。古腾堡的印刷机，就很像这种机器！', 'Am Rhein wächst Wein, und die Trauben presste man mit großen Holzpressen. Gutenbergs Druckerpresse sah fast genauso aus!') },
  { ch: 1, year: ab(1495), cam: [7.2, 45, 16, 50.6], glow: ['mountain:alpen'], towns: ['nuernberg', 'venedig'], actors: [{ id: 'duerer', path: ['nuernberg', 'augsburg', [11.4, 47.26], [11.12, 46.07], 'venedig'], delay: 0.4 }],
    lights: [lamp('picture', 'nuernberg', '丢勒的画', 'Dürers Bilder', 3)], links: [link('picture', 'venedig', 'nuernberg', 4.4)],
    text: T('纽伦堡的丢勒翻过阿尔卑斯山，去威尼斯看新的画。路上的大山和小城，他也画了下来。', 'Albrecht Dürer aus Nürnberg wanderte über die Alpen nach Venedig, um neue Bilder zu sehen. Unterwegs malte er Berge und Städtchen.') },
  { ch: 1, year: Y(1498), cam: [6.4, 48.2, 13, 51.3], towns: ['mainz', 'nuernberg'], actors: [{ id: 'duerer', path: ['nuernberg'] }],
    fx: [{ kind: 'emoji', e: '🖼️', at: [9.8, 50.4], delay: 2.6 }, { kind: 'emoji', e: '🐇', at: [12.3, 49.6], delay: 3.2 }, { kind: 'emoji', e: '🖼️', at: [9.6, 48.8], delay: 2.9 }],
    links: [link('word', 'mainz', 'nuernberg', 0.8)],
    text: T('有了印刷机，画也能印了！丢勒的画变成很多很多张，飞到大家家里。', 'Mit der Druckerpresse konnte man auch Bilder drucken! Dürers Bilder flogen hundertfach in die Häuser.') },
  { ch: 1, year: Y(1522), cam: [8.6, 49.8, 14.6, 52.9], towns: ['wartburg', 'wittenberg'], actors: [{ id: 'luther', path: ['wartburg', 'wittenberg'], delay: 0.6 }],
    fx: [{ kind: 'emoji', e: '🖌️', at: [13.5, 51.8], delay: 3.6 }, { kind: 'emoji', e: '🎶', at: [11.8, 52.3], delay: 4.4 }],
    lights: [lamp('word', 'wartburg', '路德翻译的圣经', 'Luthers Bibel', 0.6), lamp('picture', 'wittenberg', '克拉纳赫的画', 'Cranachs Bilder', 3.6), lamp('music', 'wittenberg', '路德写的歌', 'Luthers Lieder', 4.4)],
    text: T('还是那座瓦尔特堡！路德在这里翻译圣经。维滕贝格的画家克拉纳赫给书配上图，路德还写了大家一起唱的歌。', 'Wieder die Wartburg! Hier übersetzte Luther die Bibel. Der Maler Cranach in Wittenberg machte die Bilder dazu, und Luther schrieb Lieder für alle.') },

  // ---------- baroque
  { ch: 2, year: Y(1685), cam: [9, 50.1, 12.6, 51.8], glow: ['mountain:thueringer-wald'], towns: ['eisenach'], actors: [{ id: 'bach', path: ['eisenach'], delay: 0.6, size: 0.8 }],
    fx: ([[10.75, 50.72], [11.2, 50.95], [10.6, 51.2]] as [number, number][]).map((at, k) => ({ kind: 'emoji' as const, e: '🎶', at, delay: 1.8 + k * 0.5 })),
    lights: [lamp('music', 'eisenach', '巴赫出生的城市', 'Bachs Geburtsstadt')],
    text: T('就在瓦尔特堡的山脚下，巴赫出生了。图林根的小镇上到处有管风琴，巴赫家差不多人人都是乐手。', 'Direkt unter der Wartburg wurde Bach geboren. In den Städtchen Thüringens gab es überall Orgeln, und fast alle Bachs waren Musiker.') },
  { ch: 2, year: Y(1705), cam: [7.6, 50.4, 14, 54.4], towns: ['arnstadt', 'luebeck'], actors: [{ id: 'bach', path: ['arnstadt', [10.6, 51.8], [10.5, 52.3], [10.4, 53.2], 'luebeck'], delay: 0.4 }],
    lights: [lamp('music', 'luebeck', '布克斯特胡德的管风琴', 'Buxtehudes Orgel', 0.6)], links: [link('music', 'luebeck', 'arnstadt', 4.6)], tune: tuneOf('person:bach', 16),
    text: T('二十岁的巴赫想听吕贝克的管风琴大师，就走路去，走了四百多公里！', 'Mit zwanzig wollte Bach den großen Orgelmeister in Lübeck hören. Er ging zu Fuß, über vierhundert Kilometer weit!') },
  { ch: 2, year: Y(1723), cam: [9.2, 50.2, 15, 52.8], towns: ['wittenberg', 'leipzig'], actors: [{ id: 'bach', path: ['leipzig'], delay: 0.2 }],
    lights: [lamp('music', 'leipzig', '巴赫在莱比锡', 'Bach in Leipzig')], links: [link('music', 'wittenberg', 'leipzig', 1.2)],
    text: T('后来巴赫住在莱比锡。他把路德的歌，编成了又大又美的音乐。两百年前的灯，又点亮了一盏新灯。', 'Später lebte Bach in Leipzig. Aus Luthers Liedern machte er große, schöne Musik. Eine alte Lampe zündete eine neue an.') },
  { ch: 2, year: Y(1752), cam: [6.6, 45, 15.6, 51], glow: ['river:main', 'mountain:alpen'], towns: ['venedig', 'wuerzburg'],
    actors: [{ id: 'kutsche', emoji: '🐎', path: ['venedig', [11.12, 46.07], [11.4, 47.26], 'augsburg', 'wuerzburg'], delay: 0.6 }],
    fx: [{ kind: 'emoji', e: '🏰', at: [9.2, 50.1], delay: 0.8, size: 1.5 }, { kind: 'emoji', e: '🖌️', at: [10.6, 50.1], delay: 5 }],
    lights: [lamp('building', 'wuerzburg', '维尔茨堡宫', 'Würzburger Residenz', 0.8), lamp('picture', 'wuerzburg', '提埃坡罗画的天空', 'Tiepolos gemalter Himmel', 5)], links: [link('picture', 'venedig', 'wuerzburg', 4.2)],
    text: T('美因河边盖了一座大宫殿。画家提埃坡罗从威尼斯赶来，在楼梯上面画了一片超级大的天空。', 'Am Main entstand ein großes Schloss. Der Maler Tiepolo kam aus Venedig und malte über die Treppe einen riesigen Himmel.') },

  // ---------- classic
  { ch: 3, year: Y(1770), cam: [5.6, 47.4, 12.4, 51.6], rivers: ['rhein'], towns: ['strassburg'], actors: [{ id: 'goethe', path: ['strassburg'], delay: 0.4 }],
    fx: [{ kind: 'emoji', e: '👵', at: [6.6, 48.9], delay: 1.6 }, { kind: 'emoji', e: '🎶', at: [6.9, 49.3], delay: 2.2 }, { kind: 'emoji', e: '🌹', at: [8.7, 48.7], delay: 3.2 }],
    lights: [lamp('word', 'strassburg', '歌德收集民歌', 'Goethe sammelt Volkslieder', 2.6)],
    text: T('歌德在斯特拉斯堡上大学。朋友赫尔德对他说：去听听老奶奶们唱的歌！歌德就去村子里，把歌记了下来。', 'Goethe studierte in Straßburg. Sein Freund Herder sagte: Hör zu, was die alten Leute singen! Da ging Goethe in die Dörfer und schrieb die Lieder auf.') },
  { ch: 3, year: Y(1777), cam: [8.8, 50.5, 12.8, 52.5], glow: ['mountain:harz'], towns: ['brocken', 'weimar'], actors: [{ id: 'goethe', path: ['weimar', 'brocken'], delay: 0.4 }],
    fx: [{ kind: 'emoji', e: '❄️', at: [10.1, 52.0], delay: 2 }, { kind: 'emoji', e: '🧙‍♀️', at: [11.3, 52.05], delay: 4, size: 1.3 }],
    lights: [lamp('word', 'brocken', '《浮士德》里女巫跳舞的山', 'Der Hexenberg in Goethes „Faust“', 4)], links: [link('word', 'brocken', 'weimar', 4.4)],
    text: T('冬天，歌德踩着雪爬上布罗肯山。传说女巫在山顶跳舞，他就把女巫写进了《浮士德》。是大山给了他故事！', 'Im Winter stieg Goethe durch den Schnee auf den Brocken. Der Sage nach tanzen dort die Hexen. Sie kamen in seinen „Faust“. Der Berg schenkte ihm eine Geschichte!') },
  { ch: 3, year: Y(1786), cam: [4.5, 41, 19, 52.6], glow: ['mountain:alpen'], towns: ['weimar', 'rom'], actors: [{ id: 'goethe', path: ['weimar', 'muenchen', [11.4, 47.26], 'venedig', 'rom'], delay: 0.3 }],
    fx: [{ kind: 'emoji', e: '🍋', at: [14.3, 42.6], delay: 4.4 }, { kind: 'emoji', e: '🏛️', at: [10.7, 42.4], delay: 4.8 }],
    lights: [lamp('word', 'weimar', '歌德和席勒在魏玛', 'Goethe und Schiller in Weimar', 5)], links: [link('building', 'rom', 'weimar', 5)],
    text: T('歌德也翻过阿尔卑斯山，去看罗马的老房子和柠檬树。回到魏玛，他的诗和家里的屋子都变了样。', 'Auch Goethe reiste über die Alpen, zu den alten Bauten Roms und den Zitronenbäumen. Zurück in Weimar war vieles anders: seine Gedichte und sogar sein Haus.') },
  { ch: 3, year: Y('1781–1787'), cam: [9.6, 46.6, 18, 50], rivers: ['donau'], towns: ['salzburg', 'wien'], actors: [{ id: 'mozart', path: ['salzburg', [14.29, 48.31], 'wien'], delay: 0.4 }],
    lights: [lamp('music', 'salzburg', '莫扎特出生的城市', 'Mozarts Geburtsstadt', 0.6), lamp('music', 'wien', '维也纳：音乐家的城市', 'Wien: Stadt der Musiker', 3)], tune: NACHTMUSIK,
    text: T('山边的萨尔茨堡有个小天才，叫莫扎特。他搬到多瑙河边的维也纳，那里是音乐家的城市。', 'In Salzburg am Rand der Berge lebte das Wunderkind Mozart. Er zog nach Wien an der Donau, in die Stadt der Musiker.') },
  { ch: 3, year: Y(1808), cam: [5.4, 47, 17.6, 52.2], rivers: ['rhein', 'donau'], towns: ['bonn', 'wien'], actors: [{ id: 'beethoven', path: ['bonn', 'mainz', 'nuernberg', 'passau', 'wien'], delay: 0.3 }],
    fx: [{ kind: 'emoji', e: '🌳', at: [15.4, 48.7], delay: 4.4 }, { kind: 'emoji', e: '🐦', at: [15.9, 49.1], delay: 5 }, { kind: 'emoji', e: '⛈️', at: [14.8, 49.1], delay: 5.6 }],
    lights: [lamp('music', 'bonn', '贝多芬出生的城市', 'Beethovens Geburtsstadt', 0.4)],
    text: T('贝多芬从莱茵河搬到多瑙河。他天天在维也纳的树林里散步，把小鸟、小溪和雷雨都写进了《田园交响曲》。', 'Beethoven zog vom Rhein an die Donau. Jeden Tag ging er im Wienerwald spazieren. Vögel, Bach und Gewitter wurden zu seiner „Pastorale“.') },

  // ---------- romantic
  { ch: 4, year: Y('1805–1808'), cam: [5.8, 48.2, 12.2, 52.2], glow: ['river:neckar'], towns: ['strassburg', 'heidelberg'],
    fx: [{ kind: 'emoji', e: '🏰', at: [9.3, 49.6], delay: 0.8, size: 1.4 }, { kind: 'emoji', e: '📯', at: [8.1, 49.75], delay: 2.4 }],
    lights: [lamp('word', 'heidelberg', '民歌书《男孩的神奇号角》', '„Des Knaben Wunderhorn“', 2.4)], links: [link('word', 'strassburg', 'heidelberg', 1)],
    text: T('在内卡河边的海德堡，两位年轻诗人也收集老歌，做成一本厚厚的歌书，还送给了歌德。', 'In Heidelberg am Neckar sammelten zwei junge Dichter alte Lieder. Daraus wurde ein dickes Buch, und sie widmeten es Goethe.') },
  { ch: 4, year: Y(1812), cam: [6.8, 49, 12.4, 52.6], towns: ['heidelberg', 'kassel'], actors: [{ id: 'grimm', path: ['kassel'], delay: 0.8 }],
    fx: [{ kind: 'emoji', e: '🐺', at: [8.4, 51.55], delay: 2.6 }, { kind: 'emoji', e: '🌲', at: [8.2, 51.05], delay: 2 }, { kind: 'emoji', e: '🌲', at: [10.5, 51.6], delay: 2.2 }, { kind: 'emoji', e: '👧', at: [10.6, 51.15], delay: 3 }],
    lights: [lamp('word', 'kassel', '格林童话', 'Grimms Märchen')], links: [link('word', 'heidelberg', 'kassel', 0.8)],
    text: T('他们的朋友格林兄弟帮忙找歌，又找到了好多童话。卡塞尔旁边都是大森林，所以童话里总有森林！', 'Ihre Freunde, die Brüder Grimm, halfen beim Sammeln und fanden dabei lauter Märchen. Rund um Kassel ist viel Wald, und im Märchen auch!') },
  { ch: 4, year: Y(1815), cam: [8.4, 46.9, 17.8, 52.2], towns: ['weimar', 'wien'], actors: [{ id: 'goethe', path: ['weimar'], delay: 0 }, { id: 'schubert', path: ['wien'], delay: 0.8 }],
    fx: [{ kind: 'emoji', e: '🐎', at: [14.0, 50.0], delay: 2.4, size: 1.3 }, { kind: 'emoji', e: '🌙', at: [14.8, 50.4], delay: 2.8 }],
    lights: [lamp('music', 'wien', '舒伯特的歌', 'Schuberts Lieder', 1.6)], links: [link('word', 'weimar', 'wien', 1)],
    text: T('歌德的诗飞到了维也纳。十八岁的舒伯特读了《魔王》，马上写成歌，钢琴里能听见马在跑！', 'Goethes Gedichte flogen bis nach Wien. Der achtzehnjährige Schubert las den „Erlkönig“ und machte ein Lied daraus. Im Klavier hört man das Pferd galoppieren!') },
  { ch: 4, year: Y(1818), cam: [9.4, 50.2, 16.6, 55], rivers: ['elbe'], towns: ['greifswald', 'ruegen', 'dresden'], actors: [{ id: 'cdfriedrich', path: ['greifswald', 'berlin', 'dresden'], delay: 0.6 }],
    fx: [{ kind: 'emoji', e: '🌊', at: [14.6, 54.5], delay: 1.2 }, { kind: 'emoji', e: '🌫️', at: [14.9, 50.75], delay: 4 }],
    lights: [lamp('picture', 'ruegen', '弗里德里希画的白色悬崖', 'Friedrichs Kreidefelsen', 1), lamp('picture', 'dresden', '弗里德里希在德累斯顿', 'Friedrich in Dresden', 4)],
    text: T('画家弗里德里希在波罗的海边长大。他画白色的悬崖和大海，也画易北河边雾里的石头山。', 'Der Maler Caspar David Friedrich wuchs an der Ostsee auf. Er malte weiße Kreidefelsen, das Meer und die Felsen an der Elbe im Nebel.') },
  { ch: 4, year: Y(1824), cam: [5.8, 49.3, 9.8, 51.6], rivers: ['rhein'], towns: ['loreley', 'duesseldorf'], actors: [{ id: 'loreley', path: ['loreley'], delay: 1 }],
    fx: [{ kind: 'emoji', e: '⛵', at: [7.3, 50.35], delay: 1.6 }, { kind: 'emoji', e: '🎶', at: [8.3, 50.5], delay: 2.6 }],
    lights: [lamp('word', 'loreley', '海涅的诗《罗蕾莱》', 'Heines „Loreley“'), lamp('music', 'loreley', '大家都会唱的《罗蕾莱》', 'Das Lied von der Loreley', 3.4)], links: [link('word', 'duesseldorf', 'loreley', 1.4)],
    text: T('莱茵河在这里又窄又急，船很容易撞上石头。诗人就想出了唱歌的罗蕾莱。海涅写成诗，后来又变成了歌。', 'Hier ist der Rhein eng und gefährlich für Schiffe. Da erfanden Dichter die singende Loreley. Heine schrieb das Gedicht, und bald wurde ein Lied daraus.') },
  { ch: 4, year: Y(1824), cam: [8, 46.9, 17.8, 52.4], towns: ['leipzig', 'wien'],
    actors: [{ id: 'schiller', path: ['leipzig'], delay: 0.2 }, { id: 'beethoven', path: ['wien'], delay: 1.4 }],
    lights: [lamp('word', 'leipzig', '席勒的《欢乐颂》', 'Schillers „Ode an die Freude“', 0.4)], links: [link('word', 'leipzig', 'wien', 1.4)], tune: tuneOf('person:beethoven', 16),
    text: T('席勒在莱比锡旁边开始写一首诗，叫《欢乐颂》。快四十年以后，贝多芬把它变成了歌。你听！', 'Bei Leipzig hatte Schiller mit der „Ode an die Freude“ begonnen. Fast vierzig Jahre später machte Beethoven daraus ein Lied. Hör mal!') },
  { ch: 4, year: Y(1829), cam: [9, 50, 16, 53.4], towns: ['leipzig', 'berlin'], actors: [{ id: 'mendelssohn', path: ['berlin'], delay: 0.6 }],
    lights: [lamp('music', 'berlin', '门德尔松让巴赫回来了', 'Mendelssohn holt Bach zurück', 2)], links: [link('music', 'leipzig', 'berlin', 0.8)],
    text: T('巴赫的音乐差点被忘了。二十岁的门德尔松在柏林指挥演出，大家才说：啊，太美了！', 'Bachs große Musik war fast vergessen. Da führte der zwanzigjährige Mendelssohn sie in Berlin auf, und alle staunten.') },
  { ch: 4, year: Y(1850), cam: [5.2, 49.9, 10.2, 52], rivers: ['rhein'], towns: ['koeln', 'duesseldorf'], actors: [{ id: 'clara', path: ['duesseldorf'], delay: 0.4, hop: [38, 0] }, { id: 'robert', path: ['duesseldorf'], delay: 0.7, hop: [-38, 0] }],
    fx: [{ kind: 'emoji', e: '⛪', at: [7.6, 50.85], delay: 1, size: 1.5 }],
    lights: [lamp('music', 'duesseldorf', '舒曼的《莱茵交响曲》', 'Schumanns „Rheinische“', 2.4)], links: [link('building', 'koeln', 'duesseldorf', 1.4)],
    text: T('克拉拉和罗伯特·舒曼搬到莱茵河边。看见科隆大教堂，罗伯特写出了像教堂一样高大的音乐。房子也能变成音乐！', 'Clara und Robert Schumann zogen an den Rhein. Der Kölner Dom beeindruckte Robert so sehr, dass seine Musik klang wie ein Dom. Auch ein Haus kann Musik werden!') },
  { ch: 4, year: Y(1868), cam: [5.4, 47, 17.4, 54.4], towns: ['hamburg', 'heidelberg', 'wien'], actors: [{ id: 'brahms', path: ['hamburg', 'duesseldorf', 'wien'], delay: 0.2 }],
    lights: [lamp('music', 'hamburg', '勃拉姆斯出生的城市', 'Brahms’ Geburtsstadt', 0.3)], links: [link('word', 'heidelberg', 'wien', 3)], tune: tuneOf('person:brahms', 13),
    text: T('汉堡的勃拉姆斯去看过舒曼夫妇，他们成了好朋友。他从海德堡那本老歌书里，找到了摇篮曲的歌词。嘘，听！', 'Brahms aus Hamburg besuchte die Schumanns, und sie wurden Freunde. Im alten Liederbuch aus Heidelberg fand er die Worte für sein Wiegenlied. Pst, hör mal!') },

  // ---------- opera and castles
  { ch: 5, year: Y(1845), cam: [8.6, 49.2, 15, 52.2], towns: ['wartburg', 'dresden', 'weimar'], actors: [{ id: 'wagner', path: ['wartburg', 'dresden'], delay: 0.6 }, { id: 'liszt', path: ['weimar'], delay: 3.4, size: 0.8 }],
    lights: [lamp('music', 'dresden', '瓦格纳的《汤豪瑟》', 'Wagners „Tannhäuser“', 3)], links: [link('word', 'wartburg', 'dresden', 1.8)],
    text: T('瓦格纳路过瓦尔特堡，想起了从前的歌手，写成歌剧，在德累斯顿演出。后来，李斯特在魏玛帮了他很多忙。', 'Wagner kam an der Wartburg vorbei und dachte an die alten Sänger. Daraus wurde eine Oper für Dresden. Später half ihm Liszt in Weimar.') },
  { ch: 5, year: Y(1876), cam: [6.6, 47.6, 15, 51.4], rivers: ['rhein'], towns: ['passau', 'bayreuth'], actors: [{ id: 'wagner', path: ['bayreuth'], delay: 0.4 }],
    fx: [{ kind: 'emoji', e: '🐉', at: [9.4, 50.6], delay: 2 }, { kind: 'emoji', e: '💍', at: [8.4, 49.9], delay: 2.6 }],
    lights: [lamp('music', 'bayreuth', '瓦格纳的《尼伯龙根的指环》', 'Wagners „Ring“', 2), lamp('building', 'bayreuth', '节日剧院', 'Festspielhaus', 3)], links: [link('word', 'passau', 'bayreuth', 1)],
    text: T('还记得莱茵河里的宝藏吗？六百多年以后，瓦格纳把它写成了四个晚上才演得完的歌剧，还在拜罗伊特专门盖了剧院。', 'Erinnerst du dich an den Schatz im Rhein? Über sechshundert Jahre später machte Wagner daraus Opern für vier Abende und baute dafür in Bayreuth ein Theater.') },
  { ch: 5, year: Y(1886), cam: [8.6, 46.9, 13.4, 50.4], glow: ['mountain:alpen'], towns: ['neuschwanstein', 'bayreuth'], actors: [{ id: 'ludwig2', path: ['neuschwanstein'], delay: 0.6, hop: [-70, 0] }],
    fx: [{ kind: 'emoji', e: '🏰', at: [11.2, 47.75], delay: 1, size: 1.9 }, { kind: 'emoji', e: '🦢', at: [10.2, 47.35], delay: 2 }],
    lights: [lamp('building', 'neuschwanstein', '新天鹅堡', 'Schloss Neuschwanstein', 1), lamp('picture', 'neuschwanstein', '墙上的传说图画', 'Sagenbilder an den Wänden', 3)], links: [link('music', 'bayreuth', 'neuschwanstein', 1.6)],
    text: T('国王路德维希二世最爱瓦格纳。他在阿尔卑斯山边盖了新天鹅堡，墙上画满了歌剧里的传说。', 'König Ludwig II. liebte Wagners Musik. Am Rand der Alpen baute er Schloss Neuschwanstein. An den Wänden sieht man die Sagen aus den Opern.') },

  // ---------- new colours
  { ch: 6, year: Y(1900), cam: [5.6, 51.4, 12, 54.4], glow: ['river:weser'], towns: ['worpswede'], actors: [{ id: 'paula', path: ['worpswede'], delay: 0.6 }],
    fx: [{ kind: 'emoji', e: '☁️', at: [8, 53.8], delay: 1 }, { kind: 'emoji', e: '☁️', at: [9.9, 53.85], delay: 1.3 }, { kind: 'emoji', e: '🎨', at: [10, 53.1], delay: 2 }, { kind: 'emoji', e: '🪶', at: [7.9, 53.1], delay: 3 }],
    lights: [lamp('picture', 'worpswede', '葆拉和沃普斯韦德的画家', 'Paula und die Maler von Worpswede'), lamp('word', 'worpswede', '诗人里尔克来做客', 'Der Dichter Rilke zu Besuch', 3)],
    text: T('不来梅旁边的沼泽又平又湿，天空特别大。画家们为了这里的光搬到村子里，诗人里尔克也来了。', 'Im Moor bei Bremen ist das Land flach und nass und der Himmel riesig. Wegen dieses Lichts zogen Maler ins Dorf, und auch der Dichter Rilke kam.') },
  { ch: 6, year: Y(1902), cam: [11.2, 46.6, 18.4, 50], towns: ['wien'], actors: [{ id: 'klimt', path: ['wien'], delay: 0.8 }],
    fx: [{ kind: 'emoji', e: '✨', at: [15.4, 48.7], delay: 2 }, { kind: 'emoji', e: '🎶', at: [17.3, 48.7], delay: 1.2 }, { kind: 'emoji', e: '🖼️', at: [15.2, 48.0], delay: 2.6, size: 1.4 }],
    lights: [lamp('picture', 'wien', '克里姆特画的贝多芬', 'Klimts Beethovenfries', 1.8)], links: [link('music', 'bonn', 'wien', 0.6)],
    text: T('在维也纳，克里姆特把贝多芬的《欢乐颂》画在了墙上，还贴了金子！诗变成歌，歌又变成了画。', 'In Wien malte Klimt Beethovens „Ode an die Freude“ an die Wand, mit echtem Gold! Aus dem Gedicht wurde Musik, aus der Musik ein Bild.') },
  { ch: 6, year: Y(1911), cam: [9, 46.8, 14, 49.6], glow: ['mountain:alpen'], towns: ['muenchen', 'murnau'], actors: [{ id: 'kandinsky', path: ['muenchen'], delay: 0.4, size: 0.85 }, { id: 'muenter', path: ['murnau'], delay: 1, size: 0.85 }],
    fx: [{ kind: 'emoji', e: '<i class="h-blue">🐎</i>', at: [12.4, 47.75], delay: 3, size: 1.4 }, { kind: 'emoji', e: '🎶', at: [12.7, 48.4], delay: 1.4 }],
    lights: [lamp('picture', 'murnau', '蓝骑士的画家们', 'Der Blaue Reiter', 1.4), lamp('picture', 'muenchen', '康定斯基画出音乐', 'Kandinsky malt Musik', 2.6)], links: [link('music', 'wien', 'muenchen', 1)],
    text: T('在我们的慕尼黑，康定斯基听了一场音乐会，回家就画出了声音！他和蒙特在山边画画，朋友马尔克还画蓝色的马。', 'In unserem München hörte Kandinsky ein Konzert und malte danach die Klänge! Mit Münter malte er am Rand der Berge, und ihr Freund Marc malte blaue Pferde.') },
  { ch: 6, year: Y(1912), cam: [8, 47.4, 16.6, 54.4], towns: ['luebeck', 'muenchen', 'prag'], actors: [{ id: 'mann', path: ['luebeck', 'muenchen'], delay: 0.3 }, { id: 'kafka', path: ['prag'], delay: 2.4 }],
    fx: [{ kind: 'emoji', e: '🪲', at: [15.4, 50.5], delay: 3.4 }, { kind: 'emoji', e: '⚓', at: [11.6, 54.1], delay: 0.8 }],
    lights: [lamp('word', 'luebeck', '托马斯·曼的《布登勃洛克一家》', 'Thomas Manns „Buddenbrooks“', 0.5), lamp('word', 'prag', '卡夫卡的故事', 'Kafkas Geschichten', 3)],
    text: T('海边的吕贝克有很多做生意的人家，托马斯·曼把它们写进了书里。布拉格的卡夫卡，写了一个人变成大虫子的故事。', 'In der Hafenstadt Lübeck lebten viele Kaufleute. Thomas Mann machte daraus einen dicken Roman. In Prag schrieb Kafka von einem Mann, der ein Käfer wird.') },

  // ---------- Bauhaus, Berlin
  { ch: 7, year: Y(1919), cam: [8.8, 50, 15, 53.2], towns: ['weimar', 'dessau', 'berlin'], actors: [{ id: 'kandinsky', path: ['weimar', 'dessau'], delay: 1 }],
    fx: [{ kind: 'emoji', e: '🔺', at: [10.4, 51.4], delay: 1.6 }, { kind: 'emoji', e: '🟦', at: [10.9, 51.75], delay: 1.9 }, { kind: 'emoji', e: '🟡', at: [10.3, 51.95], delay: 2.2 }, { kind: 'emoji', e: '🪑', at: [13.2, 51.5], delay: 3 }],
    lights: [lamp('building', 'weimar', '包豪斯学校', 'Das Bauhaus'), lamp('picture', 'weimar', '克利和康定斯基当老师', 'Klee und Kandinsky als Lehrer', 2), lamp('building', 'dessau', '德绍的包豪斯大楼', 'Bauhaus Dessau', 3.6)], links: [link('picture', 'murnau', 'weimar', 0.8), link('building', 'weimar', 'dessau', 3)],
    text: T('又是魏玛！包豪斯学校在这里开学：画画的、盖房子的、做椅子的，一起上课。三角形、方块和圆，什么都能做。', 'Wieder Weimar! Hier begann das Bauhaus: Maler, Baumeister und Tischler lernten zusammen. Aus Dreieck, Quadrat und Kreis kann man alles bauen.') },
  { ch: 7, year: Y('1928–1929'), cam: [8.4, 47.8, 16, 53.6], towns: ['berlin', 'augsburg', 'dessau', 'dresden'], actors: [{ id: 'brecht', path: ['augsburg', 'berlin'], delay: 0.3, hop: [-42, 0] }, { id: 'kaestner', path: ['dresden', 'berlin'], delay: 1, hop: [42, 0] }],
    fx: [{ kind: 'emoji', e: '🎬', at: [12.2, 52.9], delay: 3.6, size: 1.2 }, { kind: 'emoji', e: '🎷', at: [14.9, 52.9], delay: 3.2, size: 1.2 }],
    lights: [lamp('word', 'berlin', '《埃米尔擒贼记》和《三分钱歌剧》', '„Emil“ und „Dreigroschenoper“', 3)], links: [link('music', 'dessau', 'berlin', 1.6)],
    text: T('大家都往柏林跑！布莱希特写戏，魏尔写歌，凯斯特纳写了小侦探埃米尔。还有一种新艺术：电影！', 'Alle wollten nach Berlin! Brecht schrieb Stücke, Weill die Musik dazu, und Kästner erfand Emil und die Detektive. Und es gab eine neue Kunst: den Film!') },

  // ---------- dark years
  { ch: 8, year: Y(1933), cam: [3, 46, 19, 55.6], sad: true, dark: 'out', towns: ['berlin'],
    actors: ([['berlin', [3.4, 53.6]], ['dessau', [7.45, 46.95]], ['muenchen', [8.5, 46.6]], ['berlin', [11.5, 55.6]], ['wien', [4.4, 49.2]]] as Spot[][]).map((path, k) => ({ id: 'koffer' + k, emoji: '🧳', path, delay: 3 + k * 0.5, size: 0.8 })),
    text: T('1933年，希特勒和纳粹夺走了权力。他们烧书，摘掉画，伤害了很多人，特别是犹太人。许多艺术家只好逃走。灯，一盏一盏灭了。', '1933 kamen Hitler und die Nazis an die Macht. Sie verbrannten Bücher, hängten Bilder ab und taten vielen Menschen Schlimmes an, vor allem den Juden. Viele Künstler mussten fliehen. Eine Lampe nach der anderen ging aus.') },
  { ch: 8, year: Y(1945), cam: GERMANY, dark: 'relight',
    game: { regions: [], ask: T('点一点地图，把灯重新点亮！', 'Tipp auf die Karte und mach die Lampen wieder an!') },
    text: T('战争结束了，很多城市都坏了。可是书、画和歌没有消失，有人偷偷把它们藏了起来。我们帮忙，把灯重新点亮吧！', 'Der Krieg war vorbei, viele Städte waren zerstört. Aber Bücher, Bilder und Lieder waren nicht weg. Manche Menschen hatten sie versteckt. Hilf mit, die Lampen wieder anzuzünden!') },

  // ---------- after the war
  { ch: 9, year: Y(1955), cam: [6.6, 49.6, 12.6, 52.8], towns: ['kassel'],
    fx: [{ kind: 'emoji', e: '🖼️', at: [8.6, 51.6], delay: 1.6, size: 1.3 }, { kind: 'emoji', e: '🖼️', at: [10.4, 51.65], delay: 2, size: 1.3 }, { kind: 'emoji', e: '🖼️', at: [9.5, 51.9], delay: 2.4, size: 1.3 }],
    lights: [lamp('picture', 'kassel', '卡塞尔文献展', 'documenta')], links: [link('picture', 'murnau', 'kassel', 1)],
    text: T('在格林兄弟的卡塞尔，人们在一座被炸坏的房子里办了大画展。从前不准看的画，又挂出来了！', 'In Kassel, der Stadt der Brüder Grimm, gab es in einem zerbombten Haus eine große Ausstellung. Die verbotenen Bilder hingen wieder an der Wand!') },
  { ch: 9, year: Y(1957), cam: [8, 46.9, 14.4, 52.6], glow: ['mountain:harz'], towns: ['brocken', 'rosenheim'],
    actors: [{ id: 'hexe', emoji: '🧙‍♀️', path: ['brocken', 'bayreuth', 'rosenheim'], delay: 0.8, size: 1.3 }],
    fx: [{ kind: 'emoji', e: '📖', at: [12.9, 48.2], delay: 3.6, size: 1.4 }],
    lights: [lamp('word', 'rosenheim', '普鲁士勒的《小女巫》', 'Preußlers „Kleine Hexe“', 3.4)], links: [link('word', 'brocken', 'rosenheim', 1)],
    text: T('还记得女巫跳舞的那座山吗？普鲁士勒写了一个小女巫，她也好想去那里跳舞。同一座山，又给了一个新故事！', 'Erinnerst du dich an den Berg der Hexen? Otfried Preußler schrieb von einer kleinen Hexe, die dort so gern mittanzen will. Derselbe Berg, eine neue Geschichte!') },
  { ch: 9, year: Y(1974), cam: [5, 49.6, 11.4, 52.8], rivers: ['rhein'], towns: ['duesseldorf', 'kassel'], actors: [{ id: 'auto', emoji: '🚗', path: ['koeln', 'duesseldorf', 'kassel'], delay: 0.6 }, { id: 'beuys', path: ['kassel'], delay: 3.2 }],
    fx: [{ kind: 'emoji', e: '🎛️', at: [6.1, 51.55], delay: 1.4, size: 1.3 }, { kind: 'emoji', e: '🌳', at: [8.9, 51.75], delay: 4 }, { kind: 'emoji', e: '🌳', at: [10.2, 51.75], delay: 4.3 }],
    lights: [lamp('music', 'duesseldorf', '“发电站”乐队的《高速公路》', 'Kraftwerks „Autobahn“', 1.4), lamp('picture', 'kassel', '博伊斯的七千棵橡树', 'Beuys’ 7000 Eichen', 4)], links: [link('picture', 'duesseldorf', 'kassel', 3)],
    text: T('在杜塞尔多夫，“发电站”乐队用电子琴写了一首高速公路的歌。博伊斯后来在卡塞尔种了七千棵树，他说：种树也是艺术！', 'In Düsseldorf machte die Band Kraftwerk Musik über die Autobahn, mit elektrischen Klängen. Joseph Beuys ließ später in Kassel siebentausend Eichen pflanzen: Auch Bäume pflanzen ist Kunst!') },
  { ch: 9, year: T('1989年圣诞节', 'Weihnachten 1989'), cam: [8, 47.4, 17.4, 53.8], towns: ['leipzig', 'wien', 'berlin'], actors: [{ id: 'bernstein', path: ['berlin'], delay: 0.6 }],
    fx: [{ kind: 'emoji', e: '🎄', at: [12.3, 53.0], delay: 1 }, { kind: 'emoji', e: '🎉', at: [14.6, 53.0], delay: 2 }],
    lights: [lamp('music', 'berlin', '自由的《欢乐颂》', 'Die „Ode an die Freiheit“')], links: [link('word', 'leipzig', 'wien', 0.4), link('music', 'wien', 'berlin', 1.8)], tune: tuneOf('person:beethoven', 16),
    text: T('柏林墙打开了！圣诞节那天，伯恩斯坦在柏林指挥《欢乐颂》。他请大家把“欢乐”唱成“自由”。', 'Die Berliner Mauer war offen! An Weihnachten dirigierte Bernstein in Berlin die „Ode an die Freude“. Statt „Freude“ ließ er „Freiheit“ singen.') },
  { ch: 9, year: Y(2017), cam: [6.6, 52, 13.6, 55], rivers: ['elbe'], towns: ['hamburg'],
    fx: [{ kind: 'emoji', e: '🌊', at: [9.1, 53.95], delay: 1.2, size: 1.4 }, { kind: 'emoji', e: '🎻', at: [10.9, 53.95], delay: 2, size: 1.3 }, { kind: 'emoji', e: '🚢', at: [9.0, 53.35], delay: 1.6 }],
    lights: [lamp('building', 'hamburg', '易北爱乐音乐厅', 'Elbphilharmonie')],
    text: T('汉堡的港口有一座旧仓库。人们在它上面盖了一座音乐厅，屋顶像波浪，也像船帆。河、房子和音乐，变成了一个！', 'Im Hamburger Hafen stand ein alter Speicher. Obendrauf baute man ein Konzerthaus mit einem Dach wie Wellen und Segel. Fluss, Haus und Musik wurden eins!') },

  // ---------- end
  { ch: 10, year: T('今天', 'Heute'), cam: GERMANY, today: true,
    text: T('看，八百年的灯，都亮在我们的地图上！点一点小灯，听听它是谁点的。下一盏灯，也许就是你点亮的！', 'Schau, die Lampen aus achthundert Jahren leuchten auf unserer Karte! Tipp eine an und hör, wer sie angezündet hat. Die nächste zündest vielleicht du an!') },
];
