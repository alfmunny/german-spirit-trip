// Canals (12/24, family wish: canals are their own kind, separate from rivers).
// A river flows by itself, only downhill. A canal is dug by people and joins two waters,
// so boats can go either way. Natural Earth has no canals, so the lines are typed by hand
// (towns along the way) and are only as exact as this map needs.
// Lengths and years checked 2026-12-24 (Wikipedia; planet-wissen.de for the overview).
import type { Bi, LonLat } from './types';

const T = (zh: string, de: string): Bi => ({ zh, de });

export interface Canal {
  id: string; name: Bi; km: number; opened: number;
  path: LonLat[];
  /** Waters it meets, at a point of `path` (river:… or canal:…). */
  joins: { at: number; to: string }[];
  facts: Bi;
}

export const CANALS: Canal[] = [
  {
    id: 'main-donau', name: T('美因-多瑙运河', 'Main-Donau-Kanal'), km: 171, opened: 1992,
    path: [[10.86, 49.92], [11.06, 49.72], [10.98, 49.6], [10.98, 49.44], [11.09, 49.25], [11.19, 49.19], [11.43, 49.11], [11.47, 49.03], [11.58, 49.03], [11.69, 48.96], [11.87, 48.91]],
    joins: [{ at: 0, to: 'river:main' }, { at: 10, to: 'river:donau' }],
    facts: T('它把美因河和多瑙河连在一起，小船就能从北海一直开到黑海！一千多年前，查理大帝就想挖这条路，可是挖到一半，泥土塌了。1992 年，人们终于挖通了。船要像坐电梯一样，爬到海拔 406 米。',
      'Er verbindet Main und Donau: So kommen Schiffe von der Nordsee bis ins Schwarze Meer! Schon Karl der Große wollte hier graben, aber die Erde rutschte immer wieder nach. 1992 wurde der Kanal fertig. Die Schiffe steigen bis auf 406 Meter Höhe.'),
  },
  {
    id: 'mittelland', name: T('中部运河', 'Mittellandkanal'), km: 326, opened: 1938,
    path: [[7.6, 52.28], [7.98, 52.4], [8.34, 52.33], [8.92, 52.305], [9.2, 52.37], [9.6, 52.42], [9.75, 52.41], [9.96, 52.31], [10.23, 52.31], [10.49, 52.32], [10.6, 52.41], [10.79, 52.43], [11.1, 52.4], [11.41, 52.28], [11.7, 52.23]],
    joins: [{ at: 0, to: 'canal:dortmund-ems' }, { at: 3, to: 'river:weser' }, { at: 10, to: 'canal:elbe-seiten' }, { at: 14, to: 'river:elbe' }, { at: 14, to: 'canal:elbe-havel' }],
    facts: T('德国最长的运河，有 325 公里。它从西到东，经过我们要去的汉诺威和布伦瑞克！在明登和马格德堡，运河从桥上走，船就在大河的上面开过去。',
      'Der längste Kanal Deutschlands: 325 Kilometer. Er führt von West nach Ost, auch durch Hannover und Braunschweig, wo wir hinfahren! Bei Minden und Magdeburg fährt man auf einer Wasserbrücke über den Fluss.'),
  },
  {
    id: 'dortmund-ems', name: T('多特蒙德-埃姆斯运河', 'Dortmund-Ems-Kanal'), km: 269, opened: 1899,
    path: [[7.44, 51.53], [7.33, 51.62], [7.35, 51.66], [7.45, 51.78], [7.65, 51.96], [7.6, 52.28], [7.3, 52.52], [7.3, 52.69]],
    joins: [{ at: 1, to: 'canal:rhein-herne' }, { at: 2, to: 'canal:wesel-datteln' }, { at: 5, to: 'canal:mittelland' }, { at: 7, to: 'river:ems' }],
    facts: T('从多特蒙德的港口一直通到北边的海。1899 年开通，用来运煤和铁矿石。多特蒙德离海很远，可是因为有它，也有了自己的大港口。',
      'Er führt vom Dortmunder Hafen nach Norden Richtung Meer. Seit 1899 fahren hier Schiffe mit Kohle und Erz. So bekam Dortmund einen großen Hafen, obwohl das Meer weit weg ist.'),
  },
  {
    id: 'rhein-herne', name: T('莱茵-黑尔讷运河', 'Rhein-Herne-Kanal'), km: 45, opened: 1914,
    path: [[6.73, 51.45], [6.88, 51.49], [7.08, 51.53], [7.22, 51.56], [7.33, 51.62]],
    joins: [{ at: 0, to: 'river:rhein' }, { at: 4, to: 'canal:dortmund-ems' }],
    facts: T('它穿过鲁尔区的中间。以前，煤矿的煤就从这里坐船去莱茵河。', 'Er führt mitten durchs Ruhrgebiet. Früher fuhr hier die Kohle der Zechen zum Rhein.'),
  },
  {
    id: 'wesel-datteln', name: T('韦瑟尔-达特尔恩运河', 'Wesel-Datteln-Kanal'), km: 60, opened: 1930,
    path: [[6.61, 51.64], [6.8, 51.64], [6.97, 51.665], [7.2, 51.72], [7.35, 51.66]],
    joins: [{ at: 0, to: 'river:rhein' }, { at: 4, to: 'canal:dortmund-ems' }],
    facts: T('它就在利珀河的旁边，有六个船闸。船闸就像给船坐的电梯：放水进来，船就升高了。', 'Er läuft neben der Lippe her und hat sechs Schleusen. Eine Schleuse ist wie ein Aufzug für Schiffe: Wasser hinein, Schiff hinauf.'),
  },
  {
    id: 'elbe-seiten', name: T('易北河侧运河', 'Elbe-Seitenkanal'), km: 115, opened: 1976,
    path: [[10.6, 52.41], [10.67, 52.72], [10.6, 52.96], [10.49, 53.29], [10.49, 53.37]],
    joins: [{ at: 0, to: 'canal:mittelland' }, { at: 4, to: 'river:elbe' }],
    facts: T('在沙尔内贝克，有一个给大船坐的电梯！船开进一个装满水的大盆，整个盆升高 38 米，像十几层楼那么高。', 'In Scharnebeck gibt es einen Aufzug für große Schiffe! Das Schiff fährt in eine Wanne voll Wasser, und die ganze Wanne steigt 38 Meter hoch.'),
  },
  {
    id: 'elbe-luebeck', name: T('易北-吕贝克运河', 'Elbe-Lübeck-Kanal'), km: 64, opened: 1900,
    path: [[10.55, 53.37], [10.62, 53.48], [10.68, 53.63], [10.69, 53.86], [10.88, 53.96]],
    joins: [{ at: 0, to: 'river:elbe' }],
    facts: T('它通到我们要去的吕贝克，再到波罗的海。六百多年前，这里就有一条更老的运河，人们用小船运盐。盐那时候可珍贵了！', 'Er führt nach Lübeck, wo wir hinfahren, und zur Ostsee. Schon vor über 600 Jahren gab es hier einen Kanal, auf dem Boote kostbares Salz brachten.'),
  },
  {
    id: 'nord-ostsee', name: T('基尔运河（北海-波罗的海运河）', 'Nord-Ostsee-Kanal'), km: 98, opened: 1895,
    path: [[9.14, 53.89], [9.31, 54.1], [9.66, 54.3], [9.95, 54.36], [10.17, 54.37]],
    joins: [{ at: 0, to: 'river:elbe' }],
    facts: T('大海船也能走的运河！它把北海和波罗的海连起来，船就不用绕过丹麦，能少走大约 460 公里。每年有三万多艘船开过去。', 'Hier fahren sogar große Seeschiffe! Der Kanal verbindet Nordsee und Ostsee. So sparen die Schiffe rund 460 Kilometer um Dänemark herum. Über 30.000 Schiffe im Jahr nehmen diesen Weg.'),
  },
  {
    id: 'elbe-havel', name: T('易北-哈弗尔运河', 'Elbe-Havel-Kanal'), km: 56, opened: 1938,
    path: [[11.7, 52.23], [11.9, 52.28], [12.16, 52.41], [12.45, 52.4]],
    joins: [{ at: 0, to: 'river:elbe' }, { at: 0, to: 'canal:mittelland' }, { at: 3, to: 'river:spree' }],
    facts: T('去柏林的船走这条路。2003 年，马格德堡造好了一座水桥，船可以从易北河的上面开过去！', 'Hier geht es für Schiffe nach Berlin. Seit 2003 gibt es bei Magdeburg eine Wasserbrücke: Die Schiffe fahren über die Elbe hinweg!'),
  },
  {
    id: 'oder-havel', name: T('奥得-哈弗尔运河', 'Oder-Havel-Kanal'), km: 83, opened: 1914,
    path: [[13.2, 52.535], [13.2, 52.65], [13.27, 52.75], [13.6, 52.83], [13.94, 52.85], [14.14, 52.87]],
    joins: [{ at: 0, to: 'river:spree' }, { at: 5, to: 'river:oder' }],
    facts: T('在下菲诺，有一座 1934 年造的老升船机，能把船升高 36 米。', 'In Niederfinow steht ein altes Schiffshebewerk von 1934. Es hebt Schiffe 36 Meter hoch.'),
  },
];
