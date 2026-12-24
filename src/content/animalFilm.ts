// "Who lives here?" – the five-minute animal film (family wish, 12/24) on the same map and with
// the same player as the history film (src/ui/historyFilm.ts). It is told place by place, not by
// years: from the Alps through forests and along rivers to the sea. The bar at the bottom shows
// the way; it can be dragged like the time line. Facts: see src/content/animals.ts.
import type { Bi, LonLat } from './types';
import type { HistoryStep } from './history';
import { ANIMALS, FILM_ONLY } from './animals';
import { ANIMAL_SVG } from '../ui/animalFigures';
import type { Film } from '../ui/historyFilm';

const T = (zh: string, de: string): Bi => ({ zh, de });
const GERMANY: [number, number, number, number] = [5.4, 47.1, 15.6, 55.1];

const PLACES: Film['places'] = {
  gran: { name: T('意大利的大天堂山', 'Gran Paradiso'), at: [7.3, 45.5] },
  berchtesgaden: { name: T('贝希特斯加登', 'Berchtesgaden'), at: [13.0, 47.63], up: true },
  solnhofen: { name: T('索伦霍芬', 'Solnhofen'), at: [10.99, 48.89] },
  ulm: { name: T('乌尔姆', 'Ulm'), at: [9.99, 48.4] },
  stuttgart: { name: T('斯图加特', 'Stuttgart'), at: [9.18, 48.78] },
  koeln: { name: T('科隆', 'Köln'), at: [6.96, 50.94] },
  aachen: { name: T('亚琛', 'Aachen'), at: [6.08, 50.78] },
  dortmund: { name: T('多特蒙德', 'Dortmund'), at: [7.47, 51.51] },
  duelmen: { name: T('迪尔门', 'Dülmen'), at: [7.16, 51.86] },
  eisenach: { name: T('埃森纳赫', 'Eisenach'), at: [10.32, 50.98] },
  erfurt: { name: T('埃尔福特', 'Erfurt'), at: [11.03, 50.98] },
  braunschweig: { name: T('布伦瑞克', 'Braunschweig'), at: [10.52, 52.27] },
  hannover: { name: T('汉诺威', 'Hannover'), at: [9.73, 52.375], up: true },
  dessau: { name: T('德绍', 'Dessau'), at: [12.24, 51.84] },
  kluetz: { name: T('克吕茨', 'Klütz'), at: [11.17, 53.97] },
  berlin: { name: T('柏林', 'Berlin'), at: [13.4, 52.52] },
  mueritz: { name: T('米里茨湖', 'Müritz'), at: [12.7, 53.42] },
  ruegen: { name: T('吕根岛', 'Rügen'), at: [13.4, 54.45], up: true },
  luebeck: { name: T('吕贝克', 'Lübeck'), at: [10.69, 53.87] },
  lueneburg: { name: T('吕讷堡', 'Lüneburg'), at: [10.41, 53.25] },
  sylt: { name: T('叙尔特岛', 'Sylt'), at: [8.33, 54.9] },
  helgoland: { name: T('黑尔戈兰岛', 'Helgoland'), at: [7.89, 54.18] },
  buxtehude: { name: T('布克斯特胡德', 'Buxtehude'), at: [9.7, 53.47] },
  bremen: { name: T('不来梅', 'Bremen'), at: [8.81, 53.08] },
};

const areaOf = (id: string, delay = 0.8) => { const a = ANIMALS.find((x) => x.id === id)!; return (a.areas ?? []).map((ring, k) => ({ ring, color: a.color, delay: delay + k * 0.35 })); };

export const ANIMAL_CHAPTERS: Film['chapters'] = [
  { icon: '⛰️', year: '高山', name: T('阿尔卑斯山', 'In den Alpen') },
  { icon: '🦴', year: '化石', name: T('很久很久以前', 'Vor langer Zeit') },
  { icon: '🌲', year: '黑森林', name: T('黑森林', 'Im Schwarzwald') },
  { icon: '🐟', year: '莱茵河', name: T('莱茵河边', 'Am Rhein') },
  { icon: '🌳', year: '森林', name: T('中间的森林', 'In den Wäldern') },
  { icon: '🐾', year: '东边', name: T('东边', 'Im Osten') },
  { icon: '🪶', year: '湖', name: T('湖和候鸟', 'Seen und Zugvögel') },
  { icon: '🌊', year: '大海', name: T('大海', 'Am Meer') },
  { icon: '🎵', year: '童话', name: T('童话里的动物', 'Tiere im Märchen') },
  { icon: '🗺️', year: '找一找', name: T('我们的地图', 'Unsere Karte') },
];

export const ANIMAL_STEPS: HistoryStep[] = [
  { ch: 0, year: T('德国', 'Deutschland'), cam: GERMANY, today: true,
    text: T('这是我们的地图。可是，这里不只住着人！抓紧小扫，我们去找动物！', 'Das ist unsere Karte. Aber hier wohnen nicht nur Menschen! Haltet euch fest, wir suchen Tiere!') },

  // ---------- Alps ----------
  { ch: 0, year: T('阿尔卑斯山', 'Alpen'), cam: [9.6, 46.9, 13.6, 49.0], glow: ['mountain:alpen'], areas: areaOf('steinbock'),
    actors: [{ id: 'steinbock', path: [[12.4, 47.45], [11.5, 47.55]], delay: 0.5, size: 1.25 }],
    text: T('先飞到最南边的高山。看，羱羊！它的角又弯又长，上面的圈圈会告诉我们它几岁。', 'Zuerst in die hohen Berge im Süden. Ein Steinbock! An den Ringen seiner Hörner sieht man, wie alt er ist.') },
  { ch: 0, year: T('阿尔卑斯山', 'Alpen'), cam: [6.4, 44.9, 14.4, 49.2], glow: ['mountain:alpen'], towns: ['gran', 'berchtesgaden'],
    actors: [{ id: 'steinbockR', path: ['gran', [9.2, 46.4], [10.4, 46.8], [11.7, 47.35]], delay: 0.8 }],
    text: T('两百年前，羱羊只剩下大约一百只，都在意大利的一座山里。国王一家保护了它们，后来它们又回到了德国。', 'Vor 200 Jahren gab es nur noch etwa hundert, alle an einem Berg in Italien. Die Königsfamilie schützte sie. Später kamen sie zurück.') },
  { ch: 0, year: T('阿尔卑斯山', 'Alpen'), cam: [9.6, 46.9, 13.6, 49.0], glow: ['mountain:alpen'], fx: [{ kind: 'emoji', at: [12.98, 48.25], e: '💤', delay: 2 }, { kind: 'emoji', at: [10.2, 47.4], e: '❄️', delay: 1 }, { kind: 'emoji', at: [11.7, 47.3], e: '❄️', delay: 1.4 }],
    actors: [{ id: 'murmeltier', path: [[12.75, 47.5]], delay: 0.6 }, { id: 'steinadler', path: [[11.6, 48.35], [10.5, 47.85]], delay: 3.4 }],
    text: T('嘘！土拨鼠一家正在睡觉，从十月一直睡到四月。天上飞着金雕，翅膀张开比爸爸还长。', 'Pst! Familie Murmeltier schläft, von Oktober bis April. Oben fliegt der Steinadler. Seine Flügel sind breiter, als Papa lang ist.') },

  // ---------- long ago ----------
  { ch: 1, year: T('一亿五千万年前', 'Vor 150 Millionen Jahren'), cam: [8.8, 47.6, 13.2, 50.0], towns: ['solnhofen'], areas: [{ ring: [[9.6, 48.5], [10.2, 49.0], [11.2, 49.35], [12.2, 49.1], [12.3, 48.7], [11.2, 48.55]], color: '#4fb3d0' }],
    fx: [{ kind: 'emoji', at: [10.05, 48.8], e: '🌴', delay: 1.2 }, { kind: 'emoji', at: [11.95, 49.0], e: '🌴', delay: 1.5 }, { kind: 'emoji', at: [11.7, 48.72], e: '🐚', delay: 1.8 }],
    actors: [{ id: 'urvogel', path: [[11.7, 49.4], 'solnhofen'], delay: 0.8, size: 1.15 }],
    text: T('很久很久以前，这里是温暖的海和小岛。始祖鸟就住在这儿：它有羽毛，嘴里还有牙齿！', 'Vor sehr langer Zeit waren hier warmes Meer und Inseln. Hier lebte der Urvogel: Er hatte Federn und dazu Zähne im Schnabel!') },
  { ch: 1, year: T('四万年前', 'Vor 40.000 Jahren'), cam: [8.0, 47.4, 12.4, 49.7], glow: ['mountain:schwaebische-alb'], towns: ['ulm'],
    fx: [{ kind: 'emoji', at: [9.1, 48.95], e: '❄️', delay: 0.8 }, { kind: 'emoji', at: [11.5, 49.1], e: '❄️', delay: 1.1 }, { kind: 'emoji', at: [9.1, 48.1], e: '❄️', delay: 1.4 }],
    actors: [{ id: 'mammut', path: [[11.6, 48.85], [10.55, 48.72]], delay: 0.7, size: 1.3 }],
    text: T('后来这里很冷，来了长毛的猛犸象。人们在山洞里，用它的牙刻了小动物和一个狮子人，它们现在还在！', 'Später war es kalt, und Mammuts zogen umher. In Höhlen schnitzten Menschen aus ihren Zähnen kleine Tiere und einen Löwenmenschen. Es gibt sie noch!') },

  // ---------- south-west ----------
  { ch: 2, year: T('黑森林', 'Schwarzwald'), cam: [6.6, 47.2, 10.8, 49.4], glow: ['mountain:schwarzwald'], areas: areaOf('kuckuck'),
    fx: [{ kind: 'emoji', at: [9.3, 47.95], e: '🕰️', delay: 4, size: 1.5 }],
    actors: [{ id: 'kuckuck', path: [[8.2, 48.05]], delay: 0.6, size: 1.2 }],
    text: T('黑森林里住着布谷鸟，它把蛋悄悄放进别人的窝。人们把它的歌装进了钟里：布谷，布谷！', 'Im Schwarzwald ruft der Kuckuck. Seine Eier legt er heimlich in fremde Nester. Die Leute bauten seinen Ruf in eine Uhr: Kuckuck!') },
  { ch: 2, year: T('斯图加特', 'Stuttgart'), cam: [7.2, 47.8, 11.2, 49.9], towns: ['stuttgart'], areas: [{ ring: [[8.7, 48.6], [8.6, 48.9], [9.0, 49.1], [9.6, 49.05], [9.75, 48.75], [9.4, 48.55]], color: '#8fbf5d' }],
    actors: [{ id: 'roessle', path: [[9.95, 48.95], 'stuttgart'], delay: 0.6, size: 1.15 }],
    text: T('斯图加特的名字里也藏着动物！传说一千多年前，一位公爵在这里养马。“斯图加特”就是“养马的园子”。', 'Auch im Namen Stuttgart steckt ein Tier! Vor über 1000 Jahren soll ein Herzog hier Pferde gezüchtet haben, in einem Stutengarten.') },

  // ---------- Rhine ----------
  { ch: 3, year: T('莱茵河', 'Rhein'), cam: [3.6, 49.6, 10.0, 52.8], rivers: ['rhein'], towns: ['koeln'],
    actors: [{ id: 'lachsR', path: [[4.2, 52.1], [5.4, 51.9], [6.3, 51.75], [6.75, 51.2], [7.0, 50.75], [7.6, 50.35]], delay: 0.6 }],
    text: T('鲑鱼从大海游回莱茵河，去它出生的小河。河水脏的时候，它们不见了。水变干净了，有些又回来了！', 'Lachse schwimmen vom Meer den Rhein hinauf, dorthin, wo sie geboren sind. Als das Wasser schmutzig war, fehlten sie. Jetzt kommen einige zurück!') },
  { ch: 3, year: T('亚琛', 'Aachen'), cam: [3.2, 43.8, 13.6, 52.0], towns: ['aachen'], glow: ['mountain:alpen'],
    actors: [{ id: 'elefant', path: [[9.6, 44.1], [8.4, 45.3], [7.9, 46.6], [7.6, 48.4], [7.4, 49.8], 'aachen'], delay: 0.5, size: 1.1 }],
    text: T('一千两百年前，一头真的大象走过高山，来到了亚琛！巴格达的哈里发把它送给了查理大帝。', 'Vor 1200 Jahren kam ein echter Elefant über die Berge nach Aachen! Der Kalif von Bagdad schenkte ihn Karl dem Großen.') },
  { ch: 3, year: T('多特蒙德', 'Dortmund'), cam: [5.6, 50.6, 9.6, 52.6], towns: ['dortmund'], areas: areaOf('wildpferd'),
    actors: [{ id: 'nashorn', path: [[8.3, 51.45], [7.85, 51.42]], delay: 0.4 }, { id: 'wildpferd', path: [[7.3, 52.0], [6.75, 51.82]], delay: 3.6 }],
    text: T('多特蒙德的街上，站着长翅膀的犀牛！城外不远，还有三百多匹野马，一年四季都住在外面。', 'In Dortmund stehen Nashörner mit Flügeln auf der Straße! Und nicht weit davon leben über 300 Wildpferde, das ganze Jahr draußen.') },

  // ---------- forests ----------
  { ch: 4, year: T('海尼希森林', 'Hainich'), cam: [5.8, 48.7, 13.0, 52.3], towns: ['eisenach'], areas: areaOf('wildkatze'),
    actors: [{ id: 'wildkatze', path: [[11.6, 51.35], [10.75, 51.12]], delay: 0.6, size: 1.15 }],
    text: T('这不是家里的小猫，是真正的野猫！尾巴又粗又圆，有黑圈圈。它很害羞，晚上才出来抓老鼠。', 'Das ist keine Hauskatze, sondern eine echte Wildkatze! Ihr Schwanz ist dick und geringelt. Sie ist scheu und jagt nachts Mäuse.') },
  { ch: 4, year: T('哈茨山', 'Harz'), cam: [8.6, 50.7, 12.8, 52.7], glow: ['mountain:harz'], areas: areaOf('luchs').slice(0, 1),
    actors: [{ id: 'luchs', path: [[11.5, 51.6], [10.6, 51.72]], delay: 0.6, size: 1.25 }],
    text: T('猞猁的耳朵尖上有两撮黑毛。它从哈茨山消失了两百年，后来人们把它带了回来。现在，这里又有猞猁宝宝了！', 'Der Luchs hat schwarze Pinsel an den Ohren. 200 Jahre war er aus dem Harz verschwunden. Menschen brachten ihn zurück, und nun gibt es wieder Luchskinder!') },
  { ch: 4, year: T('图林根', 'Thüringen'), cam: [9.0, 50.1, 13.2, 52.2], towns: ['erfurt'], areas: areaOf('hamster').slice(0, 1),
    fx: [[10.4, 51.35], [11.6, 51.3], [10.6, 50.75], [11.9, 50.95]].map((at, k) => ({ kind: 'emoji' as const, at: at as LonLat, e: '🌾', delay: 0.6 + k * 0.25 })),
    actors: [{ id: 'hamster', path: [[11.05, 51.2]], delay: 0.6, size: 1.15 }],
    text: T('麦田下面，野仓鼠在搬粮食。它的脸像两个大口袋，常常要存五公斤麦子过冬！', 'Unter dem Feld sammelt der Hamster Korn. Seine Backen sind wie zwei Taschen. Für den Winter bringt er oft fünf Kilo nach Hause!') },
  { ch: 4, year: T('布伦瑞克', 'Braunschweig'), cam: [8.4, 51.2, 12.6, 53.3], towns: ['braunschweig'],
    actors: [{ id: 'loewe', path: ['braunschweig'], delay: 0.6, size: 1.2 }],
    text: T('布伦瑞克有一头铜狮子，八百多岁了。传说狮子王亨利救过一头狮子，从此它就一直跟着他。', 'In Braunschweig steht ein Löwe aus Bronze, über 800 Jahre alt. Der Sage nach half Heinrich einst einem Löwen, und der blieb für immer bei ihm.') },
  { ch: 4, year: T('汉诺威旁边', 'Bei Hannover'), cam: [7.6, 51.2, 11.8, 53.3], towns: ['hannover'],
    actors: [{ id: 'wisent', path: [[10.0, 51.5], [9.1, 51.75]], delay: 0.6, size: 1.35 }],
    text: T('欧洲野牛差一点就没有了，一百年前只剩下几十头。大家一起照顾它们，现在又有几千头了。', 'Den Wisent gab es fast nicht mehr: Vor 100 Jahren waren es nur noch ein paar Dutzend. Viele halfen mit, und heute sind es wieder Tausende.') },

  // ---------- east ----------
  { ch: 5, year: T('劳西茨', 'Lausitz'), cam: [11.6, 50.2, 17.2, 53.0],
    actors: [{ id: 'wolf', path: [[16.6, 51.75], [15.6, 51.6], [14.4, 51.4]], delay: 0.5, size: 1.25 }],
    text: T('童话里的狼总是坏蛋。真的狼很怕人。它们离开德国一百多年，2000 年，这里又有了狼宝宝。', 'Im Märchen ist der Wolf immer böse. Echte Wölfe sind scheu. Über 100 Jahre waren sie fort. Im Jahr 2000 kamen hier wieder Welpen zur Welt.') },
  { ch: 5, year: T('北边和东边', 'Norden und Osten'), cam: [7.4, 50.3, 15.6, 54.6], areas: areaOf('wolf', 0.4),
    fx: [[13.4, 52.1], [12.3, 52.6], [11.4, 52.5], [10.6, 52.9], [9.6, 52.9], [12.9, 53.3]].map((at, k) => ({ kind: 'emoji' as const, at: at as LonLat, e: '🐾', delay: 0.8 + k * 0.4 })),
    actors: [{ id: 'wolf', path: [[14.2, 51.75]], delay: 0 }],
    text: T('现在，德国有两百多个狼家庭。养羊的人会修好篱笆，还请大狗来保护小羊。', 'Heute gibt es in Deutschland über 200 Wolfsfamilien. Schäfer bauen gute Zäune, und große Hunde passen auf die Lämmer auf.') },
  { ch: 5, year: T('易北河', 'Elbe'), cam: [10.0, 50.7, 14.4, 53.0], rivers: ['elbe'], towns: ['dessau'], areas: areaOf('biber').slice(0, 1), fx: [{ kind: 'emoji', at: [11.3, 52.15], e: '🪵', delay: 2.5 }, { kind: 'emoji', at: [13.2, 51.75], e: '🪵', delay: 3 }],
    actors: [{ id: 'biber', path: [[12.24, 51.95]], delay: 0.6, size: 1.2 }],
    text: T('河狸最会盖房子！它用橙色的大牙咬断树，搭起水坝。从前只剩易北河边的一小群，现在有四万只了。', 'Der Biber ist ein Baumeister! Mit orangen Zähnen fällt er Bäume und baut Dämme. Früher blieb nur eine kleine Gruppe an der Elbe, heute sind es 40.000.') },
  { ch: 5, year: T('克吕茨', 'Klütz'), cam: [5, 40.5, 25, 55.4], towns: ['kluetz'],
    actors: [{ id: 'storch', path: [[23.0, 41.6], [19.0, 47.0], [15.0, 51.4], 'kluetz'], delay: 0.4, size: 1.1 }],
    text: T('白鹳冬天去哪儿？从前没人知道。1822 年，一只白鹳飞回来，身上带着非洲的箭。原来，它去了非洲！', 'Wo sind Störche im Winter? Das wusste niemand. 1822 kam einer mit einem Pfeil aus Afrika zurück. Da war klar: Sie fliegen nach Afrika!') },
  { ch: 5, year: T('柏林', 'Berlin'), cam: [11.3, 51.4, 15.5, 53.5], towns: ['berlin'],
    actors: [{ id: 'baer', path: ['berlin'], delay: 0.6, size: 1.25 }],
    text: T('柏林的动物是熊！七百多年前，它就在柏林的印章上了。今天，街上站着好多彩色的大熊。', 'Das Tier von Berlin ist der Bär! Schon vor über 700 Jahren war er auf dem Siegel der Stadt. Heute stehen viele bunte Bären in den Straßen.') },

  // ---------- lakes ----------
  { ch: 6, year: T('北边的湖', 'Seen im Norden'), cam: [10.4, 52.4, 14.8, 54.6], towns: ['mueritz'], areas: areaOf('seeadler').slice(0, 1), fx: [{ kind: 'emoji', at: [11.3, 53.75], e: '🪙', delay: 5, size: 1.3 }],
    actors: [{ id: 'seeadler', path: [[13.9, 54.0], [12.8, 53.6]], delay: 0.6, size: 1.35 }],
    text: T('湖上飞着白尾海雕，它是德国最大的鹰。看看德国的一欧元硬币，上面也有一只鹰！', 'Über den Seen fliegt der Seeadler, der größte Adler Deutschlands. Schau dir die deutsche Ein-Euro-Münze an: Da ist auch ein Adler!') },
  { ch: 6, year: T('吕根岛', 'Rügen'), cam: [9.0, 51.8, 15.0, 55.0], towns: ['ruegen'], areas: areaOf('kranich').slice(0, 1),
    actors: [{ id: 'kranich', path: [[12.6, 54.2]], delay: 0.4 }, { id: 'kranich2', path: [[12.1, 53.9], [10.3, 52.9]], delay: 3.6, size: 0.8 }],
    text: T('秋天，好多灰鹤在海边休息，吃得饱饱的，再一起飞去西班牙。听，它们的叫声像吹小号！', 'Im Herbst rasten viele Kraniche am Meer und fressen sich satt. Dann fliegen sie nach Spanien. Ihr Ruf klingt wie eine Trompete!') },

  // ---------- sea ----------
  { ch: 7, year: T('吕贝克', 'Lübeck'), cam: [8.8, 52.8, 13.2, 55.0], towns: ['luebeck', 'lueneburg'], fx: [{ kind: 'emoji', at: [9.95, 53.35], e: '🧂', delay: 2.6, size: 1.2 }, { kind: 'emoji', at: [10.2, 53.98], e: '🛢️', delay: 4, size: 1.1 }],
    actors: [{ id: 'hering', path: [[12.6, 54.55], [11.4, 54.15]], delay: 0.5, size: 1.1 }],
    text: T('小小的鲱鱼让吕贝克变得很富有。人们用吕讷堡的盐把鱼腌好，装进木桶，卖到很远的地方。', 'Der kleine Hering machte Lübeck reich. Man legte ihn mit Salz aus Lüneburg in Fässer und verkaufte ihn weit weg.') },
  { ch: 7, year: T('北海', 'Nordsee'), cam: [5.8, 52.9, 10.4, 55.5], towns: ['sylt'], areas: areaOf('seehund').concat(areaOf('schweinswal', 0.4)),
    actors: [{ id: 'schweinswal', path: [[7.6, 55.2], [7.2, 54.85]], delay: 0.5 }, { id: 'seehund', path: [[7.7, 53.75]], delay: 4.4 }],
    text: T('北海里有小小的鲸鱼，叫鼠海豚，只有大人那么长。海水退下去的时候，海豹就躺在沙滩上晒太阳。', 'In der Nordsee lebt ein kleiner Wal, der Schweinswal, so lang wie ein Erwachsener. Bei Ebbe sonnen sich die Seehunde auf dem Sand.') },
  { ch: 7, year: T('黑尔戈兰岛', 'Helgoland'), cam: [6.0, 53.1, 9.8, 55.1], towns: ['helgoland'], fx: [{ kind: 'emoji', at: [7.0, 54.6], e: '❄️', delay: 1 }, { kind: 'emoji', at: [8.75, 54.5], e: '❄️', delay: 1.4 }],
    actors: [{ id: 'kegelrobbe', path: ['helgoland'], delay: 0.6, size: 1.35 }],
    text: T('就在现在，在冬天，灰海豹宝宝出生了！它穿着白白软软的毛衣。我们离远一点，让它好好睡。', 'Genau jetzt, im Winter, kommen die Babys der Kegelrobben zur Welt! Ihr Fell ist weiß und weich. Wir halten Abstand, damit sie gut schlafen.') },

  // ---------- fairy tales ----------
  { ch: 8, year: T('石楠草原', 'Heide'), cam: [7.6, 52.4, 11.8, 54.5], towns: ['buxtehude'], areas: areaOf('heidschnucke'),
    actors: [{ id: 'igel', path: ['buxtehude'], delay: 0.5, size: 1.1 }, { id: 'heidschnucke', path: [[11.1, 52.75], [10.55, 52.72]], delay: 1 }],
    text: T('在这片草地上，兔子和刺猬赛跑。每次兔子跑到，刺猬都说：“我已经在这儿啦！”你知道为什么吗？', 'Auf dieser Heide liefen Hase und Igel um die Wette. Immer rief der Igel: „Ich bin schon da!“ Weißt du, warum?') },
  { ch: 8, year: T('不来梅', 'Bremen'), cam: [6.8, 52.0, 11.0, 54.1], towns: ['bremen'], fx: [{ kind: 'emoji', at: [8.0, 53.65], e: '🎵', delay: 2 }, { kind: 'emoji', at: [9.6, 53.6], e: '🎶', delay: 2.6 }],
    actors: [{ id: 'musikanten', path: [[9.6, 52.8], 'bremen'], delay: 0.5, size: 1.4 }],
    text: T('驴、狗、猫和公鸡老了，没人要它们了。它们就一起去不来梅当音乐家。在一起，就什么都不怕！', 'Esel, Hund, Katze und Hahn waren alt, und niemand wollte sie mehr. Da gingen sie zusammen los, nach Bremen, um Musik zu machen. Zusammen hat man keine Angst!') },

  { ch: 9, year: T('德国', 'Deutschland'), cam: GERMANY, today: true,
    text: T('看，地图上到处都是动物！有些差点不见了，因为有人帮忙，又回来了。这次旅行，你会先找到谁？', 'Schau, überall auf der Karte sind Tiere! Manche waren fast verschwunden und kamen zurück, weil Menschen halfen. Wen findest du auf unserer Reise zuerst?') },
];

const all = [...ANIMALS, ...FILM_ONLY];
const people: Film['people'] = Object.fromEntries(all.map((a) => [a.id, { name: a.name, who: T(a.home.zh + a.story.zh, `${a.home.de} ${a.story.de}`) }]));
/** Drawings look to the left; the ones that travel to the right are turned round. */
const turned = (s: string) => s.replace(/^(<svg[^>]*>)/, '$1<g transform="translate(240 0) scale(-1 1)">').replace(/<\/svg>$/, '</g></svg>');
const figures = { ...ANIMAL_SVG };
for (const [id, of] of [['steinbockR', 'steinbock'], ['lachsR', 'lachs']]) { people[id] = people[of]; figures[id] = turned(ANIMAL_SVG[of]); }
people.kranich2 = people.kranich; figures.kranich2 = figures.kranich;

export const ANIMAL_FILM: Film = { id: 'animals', steps: ANIMAL_STEPS, chapters: ANIMAL_CHAPTERS, places: PLACES, people, figures, regions: {}, paper: 0.35 };
