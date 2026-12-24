// Narrated map tours (2026-12-23, family wish: "like a slideshow, but on our map: zoom,
// light up, explain the mountains and rivers as one whole, so the kids get a feeling for
// where it is high and low, which river flows where, and why cities are on rivers").
// Data only: a later tour (states, composers, ...) needs no new code.
import type { Bi, LonLat } from './types';

const T = (zh: string, de: string): Bi => ({ zh, de });

export interface TourAsk { q: Bi; choices: { t: Bi; right?: boolean }[]; explain: Bi }
export interface TourStep {
  text: Bi;
  fly?: { at: LonLat; zoom: number } | 'fit';
  light?: string[];        // feature ids lit at this step
  clear?: boolean;         // clear earlier highlights first
  ask?: TourAsk;           // optional tap question; never blocks the tour
}
export interface Tour { id: string; title: Bi; icon: string; steps: TourStep[] }

const ALL_RIVERS = ['rhein', 'donau', 'elbe', 'weser', 'main', 'neckar', 'mosel', 'isar', 'inn', 'saale', 'fulda', 'aller', 'ruhr', 'lippe', 'ems', 'oder', 'spree', 'regnitz', 'unstrut', 'saar', 'weisse-elster'].map((r) => 'river:' + r);

export const TOURS: Tour[] = [
  {
    id: 'tour:land-water', icon: '🏔️', title: T('小扫带你飞越德国：山、河和城市', 'Mit Besi über Deutschland: Berge, Flüsse, Städte'),
    steps: [
      { fly: 'fit', clear: true, text: T('我们坐上小扫，飞到天上，看看整个德国。', 'Wir steigen auf Besi und fliegen hoch über ganz Deutschland.') },
      { text: T('德国像一块斜斜的大板子：南边高，北边低。', 'Deutschland ist wie ein schräges Brett: im Süden hoch, im Norden tief.') },
      { fly: { at: [11.0, 47.45], zoom: 2.4 }, light: ['mountain:alpen', 'peak:alpen'], text: T('最南边是阿尔卑斯山，山顶一年四季都有雪。', 'Ganz im Süden liegen die Alpen. Oben liegt fast immer Schnee.') },
      { light: ['peak:alpen'], text: T('德国最高的山叫楚格峰，差不多三千米高，比一千栋房子叠起来还高！', 'Der höchste Berg heißt Zugspitze, fast 3000 Meter hoch, höher als tausend Häuser übereinander!') },
      { fly: { at: [9.3, 48.4], zoom: 1.9 }, light: ['mountain:schwarzwald', 'mountain:schwaebische-alb', 'mountain:bayerischer-wald'], text: T('往北一点，是黑森林、施瓦本山和巴伐利亚森林。它们没有阿尔卑斯山那么高，是长满树的山。', 'Etwas weiter nördlich: Schwarzwald, Schwäbische Alb und Bayerischer Wald. Nicht so hoch, aber voller Bäume.') },
      { fly: { at: [10.3, 51.0], zoom: 1.7 }, light: ['mountain:harz', 'mountain:thueringer-wald', 'mountain:erzgebirge', 'mountain:sauerland', 'mountain:eifel', 'mountain:teutoburger-wald'], text: T('德国中间有很多小一点的山：哈茨山、图林根森林、绍尔兰。', 'In der Mitte gibt es viele kleinere Berge: Harz, Thüringer Wald, Sauerland.') },
      { fly: { at: [9.8, 53.4], zoom: 1.7 }, clear: true, text: T('再往北，山都不见了，地变得平平的，一直平到大海边。', 'Noch weiter nördlich gibt es keine Berge mehr. Das Land ist flach bis ans Meer.') },
      { text: T('北边有两片海：西边是北海，东边是波罗的海。', 'Im Norden liegen zwei Meere: im Westen die Nordsee, im Osten die Ostsee.') },
      { ask: { q: T('南边高，北边低。下雨了，水会往哪边流呢？', 'Im Süden hoch, im Norden tief. Wohin fließt das Regenwasser?'),
          choices: [{ t: T('往北，往低的地方', 'Nach Norden, nach unten'), right: true }, { t: T('往南，往山上', 'Nach Süden, den Berg hinauf') }],
          explain: T('对！水总是往低的地方流，所以德国大部分的河都往北流，流进大海。', 'Genau! Wasser fließt immer nach unten. Darum fließen die meisten Flüsse nach Norden ins Meer.') },
        fly: 'fit', text: T('小扫问你一个问题。', 'Besi hat eine Frage.') },
      { light: ALL_RIVERS, text: T('看，河里的小白点在动，那就是水流的方向。', 'Schau, die kleinen weißen Punkte bewegen sich. So fließt das Wasser.') },
      { clear: true, fly: { at: [7.8, 50.3], zoom: 1.5 }, light: ['river:rhein'], text: T('最重要的河是莱茵河。它从瑞士的山里来，一路往北，流进北海。', 'Der wichtigste Fluss ist der Rhein. Er kommt aus den Schweizer Bergen und fließt nach Norden in die Nordsee.') },
      { light: ['river:neckar', 'river:main', 'river:mosel', 'river:ruhr', 'river:lippe', 'confluence:neckar', 'confluence:main', 'confluence:mosel', 'confluence:ruhr'], text: T('莱茵河像一棵大树，很多小河像树枝一样流进来：内卡河、美因河、摩泽尔河、鲁尔河。', 'Der Rhein ist wie ein großer Baum. Viele Flüsse kommen wie Äste dazu: Neckar, Main, Mosel, Ruhr.') },
      { fly: { at: [8.9, 49.0], zoom: 2.3 }, light: ['river:neckar', 'city:stuttgart'], text: T('斯图加特边上的内卡河，就流进了莱茵河。明天我们就开到斯图加特！', 'Der Neckar bei Stuttgart fließt in den Rhein. Morgen fahren wir nach Stuttgart!') },
      { fly: { at: [11.0, 48.6], zoom: 1.6 }, clear: true, light: ['river:donau'], text: T('可是有一条河很特别，它不往北流，而是往东流。它叫多瑙河。', 'Aber ein Fluss ist besonders: Er fließt nicht nach Norden, sondern nach Osten. Die Donau.') },
      { fly: { at: [21, 46.2], zoom: 0.42 }, light: ['river:isar', 'river:inn', 'city:muenchen', 'sea:schwarzes-meer'], text: T('慕尼黑的伊萨尔河流进多瑙河，多瑙河流过十个国家，一直流到很远很远的黑海。', 'Die Isar aus München fließt in die Donau, und die Donau fließt durch zehn Länder bis ins Schwarze Meer.') },
      { fly: { at: [10.5, 52.3], zoom: 1.4 }, clear: true, light: ['river:elbe', 'river:weser', 'river:saale', 'river:fulda', 'river:aller'], text: T('北边还有易北河和威悉河，它们也都流进北海。', 'Im Norden fließen Elbe und Weser, auch sie in die Nordsee.') },
      { ask: { q: T('从慕尼黑放一只小叶子船进伊萨尔河，它会漂到哪片海？', 'Ein Blatt-Boot in der Isar in München. In welches Meer schwimmt es?'),
          choices: [{ t: T('黑海', 'Schwarzes Meer'), right: true }, { t: T('北海', 'Nordsee') }],
          explain: T('对！伊萨尔河流进多瑙河，多瑙河往东流进黑海。你可以点一条河，自己放一只叶子船试试！', 'Richtig! Isar → Donau → Schwarzes Meer. Tippe auf einen Fluss und lass selbst ein Blatt-Boot schwimmen!') },
        text: T('又一个问题。', 'Noch eine Frage.') },
      { fly: 'fit', clear: true, text: T('很久很久以前，人们要找地方盖房子。他们最喜欢住在河边。', 'Vor langer Zeit suchten Menschen einen Platz für ihre Häuser. Am liebsten wohnten sie an Flüssen.') },
      { text: T('为什么呢？因为河里有水喝，有鱼吃，还可以坐船运东西，去别的城市做买卖。', 'Warum? Im Fluss gibt es Wasser und Fische, und mit Schiffen kann man Waren in andere Städte bringen.') },
      { fly: { at: [7.4, 50.6], zoom: 1.8 }, light: ['river:rhein', 'city:koeln', 'city:mainz', 'city:duesseldorf'], text: T('所以莱茵河边有好多大城市：科隆、杜塞尔多夫、美因茨。', 'Darum liegen am Rhein viele große Städte: Köln, Düsseldorf, Mainz.') },
      { light: ['city:mainz', 'poi:gutenberg-museum'], text: T('美因茨就在美因河流进莱茵河的地方。古腾堡就住在那里，我们后天去看他的印刷机！', 'Mainz liegt dort, wo der Main in den Rhein fließt. Dort lebte Gutenberg. Übermorgen besuchen wir ihn!') },
      { fly: { at: [9.99, 53.55], zoom: 2.2 }, light: ['river:elbe', 'city:hamburg'], text: T('易北河边的汉堡有一个大港口，大船从大海开进来。', 'Hamburg an der Elbe hat einen großen Hafen. Dort kommen Schiffe vom Meer herein.') },
      { fly: { at: [9.6, 52.2], zoom: 2.0 }, light: ['river:weser', 'city:hameln', 'poi:rattenfaenger', 'city:bremen'], text: T('威悉河边有哈默尔恩，吹笛人的故事就发生在那里；河的尽头是不来梅，四个音乐家想去的城市。', 'An der Weser liegt Hameln mit dem Rattenfänger, und am Ende des Flusses Bremen, wo die Stadtmusikanten hinwollten.') },
      { fly: { at: [11.3, 50.95], zoom: 2.2 }, light: ['city:weimar', 'river:saale', 'mountain:thueringer-wald'], text: T('魏玛在图林根，山和河的中间。歌德和席勒就住在那里，我们的书最后要还给歌德。', 'Weimar liegt in Thüringen zwischen Bergen und Flüssen. Dort wohnten Goethe und Schiller. Am Ende bringen wir Goethe sein Buch zurück.') },
      { ask: { q: T('人们为什么喜欢住在河边？', 'Warum wohnten Menschen gern am Fluss?'),
          choices: [{ t: T('有水、有鱼，还能坐船', 'Wasser, Fische und Schiffe'), right: true }, { t: T('因为河边没有人', 'Weil dort niemand war') }],
          explain: T('对！有水喝，有鱼吃，还能坐船去别的地方。所以很多城市都在河边。', 'Genau! Wasser, Fisch und Schiffe. Darum liegen so viele Städte an Flüssen.') },
        fly: 'fit', clear: true, text: T('最后一个问题。', 'Letzte Frage.') },
      { fly: 'fit', clear: true, light: ['mountain:alpen', 'river:rhein', 'river:donau', 'river:elbe'], text: T('记住啦：南边高，北边低；水往低处流；城市喜欢住在河边。我们的旅行，就沿着这些山和河走。出发吧！', 'Merke: Süden hoch, Norden tief; Wasser fließt nach unten; Städte liegen gern am Fluss. Unsere Reise folgt diesen Bergen und Flüssen. Los geht’s!') },
    ],
  },
];
