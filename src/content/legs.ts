import type { Leg, LonLat } from './types';

// Position 0..1 of waypoint k along a path (good enough for placing cues).
function frac(path: LonLat[], k: number) {
  const d = (a: LonLat, b: LonLat) => Math.hypot((b[0] - a[0]) * Math.cos(((a[1] + b[1]) / 2) * Math.PI / 180), b[1] - a[1]);
  let tot = 0, upto = 0;
  for (let i = 1; i < path.length; i++) { const x = d(path[i - 1], path[i]); tot += x; if (i <= k) upto += x; }
  return Math.round((upto / tot) * 1000) / 1000;
}

// Chapter 1 story text comes from the quiz doc ("小扫的故事"), split into cues.
export const LEGS: Leg[] = [
  {
    id: 'muenchen-stuttgart',
    chapter: 1,
    title: { zh: '第①章 发明之页：慕尼黑 → 斯图加特', de: 'Kapitel 1 · Seite der Erfindung: München → Stuttgart' },
    from: 'muenchen',
    to: 'stuttgart',
    // Roughly the A8 motorway.
    path: [
      [11.576, 48.137], [11.40, 48.20], [11.18, 48.30], [10.95, 48.38], [10.70, 48.42],
      [10.45, 48.44], [10.25, 48.45], [10.05, 48.44], [9.90, 48.47], [9.75, 48.52],
      [9.60, 48.60], [9.48, 48.65], [9.35, 48.72], [9.182, 48.776],
    ],
    cues: [
      { at: 0, highlight: ['city:muenchen', 'state:by', 'river:isar'],
        text: { zh: '我们从慕尼黑出发啦！慕尼黑是巴伐利亚州的首府，巴伐利亚是德国最大的州，州旗是蓝白格子。',
                de: 'Wir fahren los in München! München ist die Hauptstadt von Bayern, dem größten Bundesland Deutschlands, mit einer weiß-blauen Flagge.' } },
      { at: 0.55, highlight: ['river:donau'],
        text: { zh: '我们往西开，会过一条大河——多瑙河，它一直流到很远很远的黑海。',
                de: 'Wir fahren nach Westen und überqueren die Donau, die bis ins ferne Schwarze Meer fließt.' } },
      { at: 0.62, highlight: ['city:ulm', 'poi:ulmer-muenster', 'state:bw'],
        text: { zh: '多瑙河边的乌尔姆有一座大教堂，尖塔 161 米高，是世界上最高的教堂塔；大科学家爱因斯坦就出生在乌尔姆。',
                de: 'In Ulm an der Donau steht das Münster mit dem höchsten Kirchturm der Welt, 161 Meter hoch. Hier wurde auch Albert Einstein geboren.' } },
      { at: 0.82, highlight: ['mountain:schwaebische-alb'],
        text: { zh: '接着我们翻过一片长长的山，叫施瓦本山，',
                de: 'Dann geht es über die Schwäbische Alb' } },
      { at: 1, highlight: ['city:stuttgart', 'river:neckar'],
        text: { zh: '就到了斯图加特。斯图加特是巴登-符腾堡州的首府，州徽上有三头黑狮子，城市坐在山谷里，内卡河从旁边流过。',
                de: 'nach Stuttgart, der Hauptstadt von Baden-Württemberg. Im Wappen sind drei schwarze Löwen. Die Stadt liegt in einem Tal am Neckar.' } },
      { at: 1, highlight: ['poi:mercedes-museum'],
        text: { zh: '1886 年，卡尔·奔驰造出了世界上第一辆汽车，它只有三个轮子。两年后，他的太太贝尔塔带着两个儿子，开着这辆车走了大约 100 公里，这是世界上第一次长途公路旅行！那时候没有加油站，她是在药店里买的汽油。',
                de: '1886 baute Carl Benz das erste Auto der Welt, mit nur drei Rädern. Zwei Jahre später fuhr seine Frau Bertha mit ihren zwei Söhnen etwa 100 Kilometer weit: die erste lange Autofahrt der Welt! Tankstellen gab es noch nicht, also kaufte sie Benzin in einer Apotheke.' } },
      { at: 1, highlight: ['mountain:schwarzwald', 'poi:cuckoo'], focus: 'poi:cuckoo',
        text: { zh: '旁边的黑森林还有一种有名的钟，每到整点就会弹出一只小鸟“咕咕”叫——布谷鸟钟。',
                de: 'Im Schwarzwald gibt es eine berühmte Uhr, aus der jede Stunde ein Vogel ruft: die Kuckucksuhr.' } },
    ],
    finale: { zh: '发明之页就藏在这里！你找到了第一页：发明之页 Seite der Erfindung。',
              de: 'Hier ist die Seite der Erfindung versteckt! Du hast die erste Seite gefunden.' },
  },

  // ------------------------------------------------------------ 12/26 Stuttgart → Mainz → Rhine valley → Dortmund
  (() => {
    const path: LonLat[] = [
      [9.182, 48.776], [9.22, 49.14], [8.64, 49.30], [8.47, 49.49], [8.36, 49.63], [8.27, 50.0],   // 0–5 Mainz
      [7.90, 49.97], [7.77, 50.06], [7.765, 50.085], [7.73, 50.14], [7.59, 50.23], [7.60, 50.36],  // 6 Bingen … 11 Koblenz
      [7.10, 50.73], [6.96, 50.94], [7.0, 51.03], [7.18, 51.26], [7.465, 51.514],                  // 12 Bonn, 13 Köln … 16 Dortmund
    ];
    const at = (k: number) => frac(path, k);
    return {
      id: 'stuttgart-dortmund',
      chapter: 2,
      noPage: true,
      title: { zh: '第②章 力量之页：斯图加特 → 多特蒙德', de: 'Kapitel 2 · Seite der Kraft: Stuttgart → Dortmund' },
      from: 'stuttgart',
      to: 'dortmund',
      path,
      cues: [
        { at: 0, highlight: ['city:stuttgart', 'river:neckar'],
          text: { zh: '早上好！今天我们要从斯图加特一直飞到很远的北边，去多特蒙德。这是我们最长的一天，小扫给你讲一路的故事。',
                  de: 'Guten Morgen! Heute fliegen wir von Stuttgart weit in den Norden bis nach Dortmund. Das ist unser längster Tag, und Besi erzählt dir unterwegs Geschichten.' } },
        { at: at(3), highlight: ['river:neckar', 'city:heidelberg'],
          text: { zh: '我们先沿着内卡河往北走。内卡河边有一座老城叫海德堡，那里有德国最老的大学，已经六百多岁了。',
                  de: 'Zuerst geht es am Neckar entlang nach Norden. Am Neckar liegt Heidelberg mit der ältesten Universität Deutschlands, über 600 Jahre alt.' } },
        { at: at(5), highlight: ['city:mainz', 'state:rp', 'river:main'], focus: 'city:mainz',
          text: { zh: '到美因茨啦！美因茨是莱茵兰-普法尔茨州的首府。美因河就在这里流进莱茵河。美因河的上游是法兰克福，歌德就是在那里出生的。',
                  de: 'Wir sind in Mainz, der Hauptstadt von Rheinland-Pfalz! Hier mündet der Main in den Rhein. Weiter oben am Main liegt Frankfurt, wo Goethe geboren wurde.' } },
        { at: at(5), highlight: ['poi:gutenberg-museum'], focus: 'poi:gutenberg-museum',
          text: { zh: '很久以前，书都是用手一个字一个字抄的。美因茨的古腾堡想出了一个办法：用金属做很多小字母，排在一起，涂上墨，压在纸上。',
                  de: 'Früher schrieb man Bücher Buchstabe für Buchstabe mit der Hand ab. Gutenberg aus Mainz goss kleine Buchstaben aus Metall, setzte sie zusammen, färbte sie mit Tinte und presste sie aufs Papier.' } },
        { at: at(5), highlight: ['poi:gutenberg-museum'],
          text: { zh: '他印的第一本大书是《圣经》。从那以后，书变多了，也变便宜了，很多人都能读书了。小扫的魔法书，也是印出来的哦！',
                  de: 'Sein erstes großes Buch war die Bibel. Von da an gab es viel mehr Bücher, und viele Menschen konnten lesen. Auch Besis Zauberbuch ist gedruckt!' } },
        { at: at(6), highlight: ['river:rhein', 'poi:maeuseturm'], focus: 'poi:maeuseturm',
          text: { zh: '现在我们沿着莱茵河往下游走。莱茵河是德国境内最长的河。看，河中间的小岛上有一座塔，叫老鼠塔，传说里面有好多好多老鼠！',
                  de: 'Jetzt fahren wir den Rhein hinunter, den längsten Fluss in Deutschland. Schau, auf der kleinen Insel steht der Mäuseturm. Der Sage nach wohnten dort viele, viele Mäuse!' } },
        { at: at(7), highlight: ['river:rhein'],
          text: { zh: '这一段莱茵河谷两边都是高高的山坡，山坡上种着葡萄，山顶上有四十多座城堡。它是世界遗产。',
                  de: 'In diesem Teil des Rheintals stehen steile Hänge mit Weinbergen, und auf den Bergen über vierzig Burgen. Das Tal ist Weltkulturerbe.' } },
        { at: at(8), highlight: ['poi:pfalzgrafenstein'], focus: 'poi:pfalzgrafenstein',
          text: { zh: '河中间那座白色的城堡，像一艘石头船，叫普法尔茨城堡。以前船经过这里，都要停下来交过路钱。',
                  de: 'Die weiße Burg mitten im Fluss sieht aus wie ein Steinschiff: die Burg Pfalzgrafenstein. Früher mussten alle Schiffe hier anhalten und Zoll bezahlen.' } },
        { at: at(9), highlight: ['poi:loreley'], focus: 'poi:loreley',
          text: { zh: '这块高高的大石头叫罗蕾莱。传说山崖上坐着一位姑娘，一边梳金色的长发，一边唱歌。船夫听得入了迷，忘了看前面的石头。所以开船一定要专心！',
                  de: 'Dieser hohe Felsen heißt Loreley. Der Sage nach saß oben ein Mädchen, kämmte sein goldenes Haar und sang. Die Schiffer hörten zu und vergaßen die Felsen. Beim Steuern muss man gut aufpassen!' } },
        { at: at(10), highlight: ['poi:marksburg'], focus: 'poi:marksburg',
          text: { zh: '对岸山上的马克斯堡，是莱茵河边唯一一座从来没被打坏过的山上城堡，已经七百多岁了。',
                  de: 'Die Marksburg auf der anderen Seite ist die einzige Höhenburg am Rhein, die nie zerstört wurde. Sie ist über 700 Jahre alt.' } },
        { at: at(11), highlight: ['poi:deutsches-eck', 'river:mosel'], focus: 'poi:deutsches-eck',
          text: { zh: '在科布伦茨，摩泽尔河从左边流过来，和莱茵河碰在一起。这个尖尖的角叫“德意志之角”。科布伦茨这个名字，就是古罗马人说的“汇流的地方”。',
                  de: 'In Koblenz kommt die Mosel von links und trifft den Rhein. Die Spitze heißt Deutsches Eck. Der Name Koblenz kommt aus dem Lateinischen und bedeutet „Zusammenfluss“.' } },
        { at: at(12), highlight: ['river:rhein'],
          text: { zh: '天黑了，我们经过波恩。大音乐家贝多芬就出生在这里。他给席勒的《欢乐颂》写了一首大合唱，今天它是欧洲的歌。',
                  de: 'Es wird dunkel, wir kommen an Bonn vorbei. Hier wurde Beethoven geboren. Er machte aus Schillers „Ode an die Freude“ einen großen Chor, heute die Hymne Europas.' } },
        { at: at(13), highlight: ['city:koeln', 'poi:koelner-dom', 'state:nw'], focus: 'poi:koelner-dom',
          text: { zh: '这是科隆，有一座两座尖塔的大教堂，人们盖了六百多年才盖好。我们现在进了北莱茵-威斯特法伦州，这是德国住的人最多的州，州徽上有一匹白马。',
                  de: 'Das ist Köln mit dem Dom und seinen zwei Türmen. Man hat über 600 Jahre daran gebaut. Jetzt sind wir in Nordrhein-Westfalen, dem Land mit den meisten Einwohnern. Im Wappen ist ein weißes Pferd.' } },
        { at: at(15), highlight: ['river:ruhr', 'mountain:sauerland'],
          text: { zh: '前面就是鲁尔区。很长一段时间，矿工在地下很深的地方挖煤。煤是几亿年前的大树和植物在地下慢慢变成的，用来炼钢、发电。',
                  de: 'Vor uns liegt das Ruhrgebiet. Lange Zeit holten Bergleute tief unter der Erde Kohle herauf. Kohle entstand vor Millionen Jahren aus Bäumen und Pflanzen. Man brauchte sie für Stahl und Strom.' } },
        { at: 1, highlight: ['city:dortmund', 'poi:dortmunder-u'], focus: 'city:dortmund',
          text: { zh: '到多特蒙德啦！矿工见面会说“Glück auf!”，意思是“祝你平安回到地面”。力量之页，就藏在矿工的头盔灯下面。明天我们去找找！',
                  de: 'Wir sind in Dortmund! Bergleute grüßen sich mit „Glück auf!“, das heißt: Komm gesund wieder nach oben. Die Seite der Kraft ist unter der Grubenlampe versteckt. Morgen suchen wir sie!' } },
      ],
      finale: { zh: '我们飞过了莱茵河，到了多特蒙德！力量之页就在附近。明天去煤矿找线索，再来闯关吧！',
                de: 'Wir sind über den Rhein bis nach Dortmund geflogen! Die Seite der Kraft ist ganz nah. Morgen suchen wir Hinweise und lösen die Rätsel!' },
    } satisfies Leg;
  })(),
];
