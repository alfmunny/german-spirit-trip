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

  // ------------------------------------------------------------ 12/28 Dortmund → Hannover
  (() => {
    const path: LonLat[] = [
      [7.465, 51.514], [7.82, 51.68], [8.10, 51.80], [8.53, 52.02], [8.75, 52.13], [8.92, 52.23], // 0 Dortmund, 3 Bielefeld, 5 Porta Westfalica
      [9.05, 52.26], [9.35, 52.32], [9.732, 52.375],                                                 // 8 Hannover
    ];
    const at = (k: number) => frac(path, k);
    return {
      id: 'dortmund-hannover', chapter: 3, noPage: true,
      title: { zh: '第③章 童话之页：多特蒙德 → 汉诺威', de: 'Kapitel 3 · Seite der Märchen: Dortmund → Hannover' },
      from: 'dortmund', to: 'hannover', path,
      cues: [
        { at: 0, highlight: ['city:dortmund'],
          text: { zh: 'Glück auf，多特蒙德！今天我们往东飞，去汉诺威。小扫听说，那边的森林里藏着好多童话。',
                  de: 'Glück auf, Dortmund! Heute fliegen wir nach Osten, nach Hannover. Besi hat gehört, dass dort in den Wäldern viele Märchen wohnen.' } },
        { at: at(3), highlight: ['mountain:teutoburger-wald'], focus: 'mountain:teutoburger-wald',
          text: { zh: '看，这一长条古老的森林叫条顿堡森林。两千年前，这里的人和古罗马的军队打过一场大仗。',
                  de: 'Dieser lange, alte Wald heißt Teutoburger Wald. Vor zweitausend Jahren kämpften hier Germanen gegen die römischen Soldaten.' } },
        { at: at(5), highlight: ['river:weser'],
          text: { zh: '前面我们要过一条河，叫威悉河。威悉河在这里穿过山，像从一扇大门里流出来一样。',
                  de: 'Jetzt überqueren wir die Weser. Hier fließt sie durch die Berge, wie durch ein großes Tor.' } },
        { at: at(5), highlight: ['river:weser', 'city:bremen'], focus: 'city:bremen',
          text: { zh: '沿着威悉河有一条“德国童话之路”，从南边的哈瑙，一直通到北边的不来梅。路上到处是格林兄弟收集的童话和传说。',
                  de: 'An der Weser entlang führt die Deutsche Märchenstraße, von Hanau im Süden bis nach Bremen im Norden. Überall gibt es Märchen und Sagen, die die Brüder Grimm gesammelt haben.' } },
        { at: at(6), highlight: ['city:bremen'],
          text: { zh: '终点不来梅，就是驴、狗、猫和公鸡想去当音乐家的地方。还记得吗？它们叠在一起大叫，把强盗吓跑了！',
                  de: 'In Bremen wollten Esel, Hund, Katze und Hahn Stadtmusikanten werden. Weißt du noch? Sie stellten sich übereinander, riefen laut, und die Räuber liefen weg!' } },
        { at: at(6), highlight: ['city:hameln', 'poi:rattenfaenger'], focus: 'poi:rattenfaenger',
          text: { zh: '威悉河边的哈默尔恩，大约 1284 年，来了一个穿花衣服的吹笛人。他一吹笛子，城里的老鼠都跟着他走进了河里。可是市长说话不算话。这个故事告诉我们：答应别人的事，一定要做到。',
                  de: 'In Hameln an der Weser kam um 1284 ein Mann in bunter Kleidung. Er spielte Flöte, und alle Ratten folgten ihm in den Fluss. Aber der Bürgermeister hielt sein Wort nicht. Die Geschichte sagt: Was man verspricht, muss man halten.' } },
        { at: at(7), highlight: ['poi:muenchhausen'], focus: 'poi:muenchhausen',
          text: { zh: '不远的博登维尔德，住过最爱吹牛的明希豪森男爵。他说自己骑着炮弹飞上了天，还说自己揪着自己的头发，从泥潭里拔了出来！',
                  de: 'In Bodenwerder wohnte Baron Münchhausen, der Lügenbaron. Er sagte, er sei auf einer Kanonenkugel geflogen und habe sich an den eigenen Haaren aus dem Sumpf gezogen!' } },
        { at: 1, highlight: ['city:hannover', 'state:ni', 'poi:neues-rathaus-hannover'], focus: 'city:hannover',
          text: { zh: '到汉诺威啦！汉诺威是下萨克森州的首府，州徽是红底上一匹奔跑的白马。很久以前，汉诺威的国王同时也当了英国的国王。',
                  de: 'Wir sind in Hannover, der Hauptstadt von Niedersachsen! Im Wappen springt ein weißes Pferd auf rotem Grund. Früher waren die Könige von Hannover auch Könige von England.' } },
        { at: 1, highlight: ['city:hannover'],
          text: { zh: '这里还住过一位聪明人，叫莱布尼茨。他想出只用 0 和 1 就能写出所有的数字。今天的电脑和 iPad，都在用这个办法！童话之页，就藏在吹笛人的笛子里。',
                  de: 'Hier lebte auch Leibniz. Er schrieb alle Zahlen nur mit 0 und 1, und so rechnen heute Computer und iPads! Die Seite der Märchen ist in der Flöte versteckt.' } },
      ],
      finale: { zh: '我们到汉诺威了！明天沿着童话之路去找线索，再来回答守书人的问题吧！',
                de: 'Wir sind in Hannover! Morgen suchen wir an der Märchenstraße Hinweise und lösen die Rätsel!' },
    } satisfies Leg;
  })(),

  // ------------------------------------------------------------ 12/30 Hannover → Braunschweig
  (() => {
    const path: LonLat[] = [[9.732, 52.375], [9.95, 52.36], [10.23, 52.32], [10.521, 52.269]];
    return {
      id: 'hannover-braunschweig', chapter: 4, noPage: true,
      title: { zh: '第④章 好奇之页：汉诺威 → 布伦瑞克', de: 'Kapitel 4 · Seite der Neugier: Hannover → Braunschweig' },
      from: 'hannover', to: 'braunschweig', path,
      cues: [
        { at: 0, highlight: ['city:hannover'],
          text: { zh: '今天的路很短，只要一个小时，我们就到狮子城布伦瑞克了。',
                  de: 'Heute ist der Weg kurz. In einer Stunde sind wir in der Löwenstadt Braunschweig.' } },
        { at: 0.6, highlight: ['poi:phaeno', 'city:wolfsburg'], focus: 'poi:phaeno',
          text: { zh: '旁边的沃尔夫斯堡有一座巨大的汽车工厂，造过圆滚滚的“甲壳虫”小车，全世界卖了两千多万辆。那里的 phaeno 科学馆，每个人都可以自己动手做实验。科学家就是这样：先好奇，再动手试一试。',
                  de: 'Im nahen Wolfsburg steht ein riesiges Autowerk. Hier wurde der runde Käfer gebaut, über 20 Millionen Stück. Im phaeno macht jeder selbst Experimente. So arbeiten Forscher: erst neugierig sein, dann ausprobieren.' } },
        { at: 1, highlight: ['city:braunschweig', 'poi:braunschweig-loewe'], focus: 'poi:braunschweig-loewe',
          text: { zh: '布伦瑞克的城堡广场上，站着一头铜狮子。大约 850 年前，一位外号叫“狮子亨利”的公爵把它立在这里，告诉大家：“这是我的城！”',
                  de: 'Auf dem Burgplatz in Braunschweig steht ein Löwe aus Bronze. Vor etwa 850 Jahren ließ ihn Herzog Heinrich der Löwe aufstellen: „Das ist meine Stadt!“' } },
        { at: 1, highlight: ['poi:eulenspiegel-brunnen'], focus: 'poi:eulenspiegel-brunnen',
          text: { zh: '布伦瑞克附近，还出生过德国最有名的淘气鬼，蒂尔·奥伊伦施皮格尔。面包师傅生气地说：“那你就烤猫头鹰和猴子吧！”他就真的烤出了猫头鹰和猴子形状的面包！',
                  de: 'In der Nähe wurde Till Eulenspiegel geboren, der berühmteste Schelm Deutschlands. Als ein Bäcker rief: „Dann back doch Eulen und Meerkatzen!“, backte Till wirklich Brote in Form von Eulen und Affen!' } },
        { at: 1, highlight: ['city:braunschweig'],
          text: { zh: '爱问“为什么”的作家莱辛，也在这附近管过一座很大的图书馆。他最喜欢讲小动物的寓言。',
                  de: 'Auch Lessing, der gern „warum?“ fragte, leitete hier in der Nähe eine große Bibliothek. Er erzählte gern kleine Tierfabeln.' } },
        { at: 1, highlight: ['mountain:harz', 'poi:brocken', 'state:st'], focus: 'poi:brocken',
          text: { zh: '往南看，那片山叫哈茨山。最高的布罗肯山有 1141 米，常常藏在雾里。传说 4 月 30 日晚上，女巫会骑着扫帚飞到山顶跳舞。小扫说：那些扫帚是我的远房亲戚！',
                  de: 'Im Süden liegt der Harz. Der höchste Berg, der Brocken, ist 1141 Meter hoch und meistens im Nebel. In der Nacht zum 1. Mai sollen Hexen auf Besen dort tanzen. Besi sagt: Das sind meine Verwandten!' } },
        { at: 1, highlight: ['poi:brocken', 'state:st'],
          text: { zh: '歌德年轻的时候，在冬天爬上过布罗肯山。今天上山可以坐冒白烟的蒸汽小火车。以前哈茨山里的人还挖银子。好奇之页，就藏在山顶的雾里！',
                  de: 'Goethe stieg als junger Mann im Winter auf den Brocken. Heute fährt eine Dampflok hinauf. Früher hat man im Harz Silber abgebaut. Die Seite der Neugier ist im Nebel versteckt!' } },
      ],
      finale: { zh: '到狮子城了！明天是跨年夜，我们去找线索、回答好奇的问题！',
                de: 'Wir sind in der Löwenstadt! Morgen ist Silvester: Wir suchen Hinweise und beantworten neugierige Fragen!' },
    } satisfies Leg;
  })(),

  // ------------------------------------------------------------ 1/1 Braunschweig → Lübeck
  (() => {
    const path: LonLat[] = [[10.521, 52.269], [10.78, 52.42], [10.56, 52.97], [10.41, 53.25], [10.45, 53.55], [10.687, 53.866]];
    const at = (k: number) => frac(path, k);
    return {
      id: 'braunschweig-luebeck', chapter: 5, noPage: true,
      title: { zh: '新年 汉萨之路：布伦瑞克 → 吕贝克', de: 'Neujahr · Hansestraße: Braunschweig → Lübeck' },
      from: 'braunschweig', to: 'luebeck', path,
      cues: [
        { at: 0, highlight: ['city:braunschweig'],
          text: { zh: '新年快乐！Frohes neues Jahr！今天我们一直往北飞，去海边的吕贝克。',
                  de: 'Frohes neues Jahr! Heute fliegen wir weit nach Norden, nach Lübeck am Meer.' } },
        { at: at(2), highlight: ['state:ni'],
          text: { zh: '这一大片平平的地方叫吕讷堡石楠草原。夏天，紫色的小花开满一地，羊群在上面吃草。',
                  de: 'Diese weite, flache Landschaft ist die Lüneburger Heide. Im Sommer blüht dort alles lila, und Schafe grasen.' } },
        { at: at(3), highlight: ['state:ni'],
          text: { zh: '吕讷堡这座城下面有盐。以前盐非常珍贵，被叫作“白色的金子”。',
                  de: 'Unter Lüneburg liegt Salz. Früher war Salz so wertvoll, dass man es „weißes Gold“ nannte.' } },
        { at: at(4), highlight: ['river:elbe', 'city:hamburg', 'poi:miniatur-wunderland'], focus: 'city:hamburg',
          text: { zh: '我们过了易北河。河的下游是大港口汉堡，那里有世界上最大的小火车模型世界。',
                  de: 'Wir überqueren die Elbe. Weiter unten liegt der große Hafen Hamburg mit der größten Modelleisenbahn der Welt.' } },
        { at: 1, highlight: ['city:luebeck', 'state:sh', 'poi:holstentor'], focus: 'poi:holstentor',
          text: { zh: '到吕贝克啦！它在石勒苏益格-荷尔斯泰因州，离波罗的海很近。很久以前，吕贝克是“汉萨同盟”的女王城，商人们的大船从这里开往很多国家。看，这座两个圆塔的老城门叫荷尔斯滕门。',
                  de: 'Wir sind in Lübeck, in Schleswig-Holstein, nah an der Ostsee! Früher war Lübeck die Königin der Hanse. Von hier fuhren die Schiffe der Kaufleute in viele Länder. Schau, das alte Stadttor mit den zwei runden Türmen heißt Holstentor.' } },
        { at: 1, highlight: ['poi:niederegger'], focus: 'poi:niederegger',
          text: { zh: '吕贝克最有名的甜点是杏仁糖，用杏仁和糖做成，可以捏成小猪、小苹果，各种样子。',
                  de: 'Berühmt ist das Lübecker Marzipan aus Mandeln und Zucker. Man kann daraus Schweinchen, Äpfel und alles Mögliche formen.' } },
        { at: 1, highlight: ['city:luebeck'],
          text: { zh: '大作家托马斯·曼就出生在吕贝克。他写过一本很厚的书，讲一个吕贝克大家庭的故事，还写过一本关于歌德的小说。他对小扫说：“快去魏玛吧，歌德在等你！”（这是游戏里的话）',
                  de: 'Der große Schriftsteller Thomas Mann wurde in Lübeck geboren. Er schrieb über eine Lübecker Familie und einen Roman über Goethe. Im Spiel sagt er zu Besi: „Fahr nach Weimar, Goethe wartet!“' } },
      ],
      finale: { zh: '我们到海边的吕贝克了！明天就要去魏玛，把魔法书还给歌德啦！',
                de: 'Wir sind in Lübeck am Meer! Morgen geht es nach Weimar, zu Goethe!' },
    } satisfies Leg;
  })(),

  // ------------------------------------------------------------ 1/2 Lübeck → over the Harz → Weimar
  (() => {
    const path: LonLat[] = [
      [10.687, 53.866], [10.2, 53.5], [10.41, 53.25], [10.56, 52.97], [10.52, 52.40], [10.54, 52.16], // 0 Lübeck … 5 Wolfenbüttel
      [10.43, 51.91], [10.62, 51.75], [10.79, 51.50], [11.10, 51.38], [11.12, 51.16], [11.33, 50.98], // 6 Goslar, 7 Harz, 8 Nordhausen, 9 Kyffhäuser, 11 Weimar
    ];
    const at = (k: number) => frac(path, k);
    return {
      id: 'luebeck-weimar', chapter: 5, noPage: true,
      title: { zh: '第⑤章 诗之页：吕贝克 → 魏玛', de: 'Kapitel 5 · Seite der Dichtung: Lübeck → Weimar' },
      from: 'luebeck', to: 'weimar', path,
      cues: [
        { at: 0, highlight: ['city:luebeck'],
          text: { zh: '今天是最后一段长长的路。我们从北边的海，一直飞到德国的中间，去魏玛。歌德正在那里等我们！',
                  de: 'Heute kommt die letzte lange Strecke: vom Meer im Norden bis in die Mitte Deutschlands, nach Weimar. Goethe wartet dort auf uns!' } },
        { at: at(6), highlight: ['poi:kaiserpfalz-goslar', 'mountain:harz'], focus: 'poi:kaiserpfalz-goslar',
          text: { zh: '这是哈茨山脚下的戈斯拉尔。一千年前，皇帝们常住在这里。山里有一座老银矿，人们在那里挖了一千多年的矿。',
                  de: 'Das ist Goslar am Rand des Harzes. Vor tausend Jahren wohnten hier oft die Kaiser. Im Berg liegt ein altes Silberbergwerk, über tausend Jahre lang wurde dort gegraben.' } },
        { at: at(7), highlight: ['poi:brocken', 'mountain:harz', 'state:st'], focus: 'poi:brocken',
          text: { zh: '我们飞过哈茨山啦！那边雾里的就是布罗肯山。山的一半属于萨克森-安哈尔特州，州徽下面画着一只站在城墙上的黑熊。',
                  de: 'Wir fliegen über den Harz! Im Nebel dort ist der Brocken. Ein Teil des Harzes gehört zu Sachsen-Anhalt. Im Wappen steht ein schwarzer Bär auf einer Mauer.' } },
        { at: at(9), highlight: ['poi:kyffhaeuser'], focus: 'poi:kyffhaeuser',
          text: { zh: '这座山叫基夫豪塞尔山。传说红胡子皇帝巴巴罗萨在山洞里睡觉，胡子长得穿过了石头桌子，每一百年醒来问一次：乌鸦还在山上飞吗？',
                  de: 'Das ist der Kyffhäuser. Der Sage nach schläft Kaiser Barbarossa in einer Höhle. Sein Bart wächst durch den Steintisch, und alle hundert Jahre fragt er: Fliegen die Raben noch um den Berg?' } },
        { at: at(10), highlight: ['state:th', 'mountain:thueringer-wald'],
          text: { zh: '我们进了图林根州。图林根到处是森林，被叫作“德国绿色的心脏”。州徽上有一头红白条纹的狮子和八颗星星。',
                  de: 'Jetzt sind wir in Thüringen. Überall Wälder, man nennt es das „grüne Herz Deutschlands“. Im Wappen ist ein rot-weiß gestreifter Löwe mit acht Sternen.' } },
        { at: 1, highlight: ['city:weimar', 'poi:goethe-schiller'], focus: 'poi:goethe-schiller',
          text: { zh: '到魏玛啦！歌德在这里住了五十多年。剧院前面站着歌德和席勒，两个好朋友。雕像里他们一样高，可是真人呢，席勒更高一点！',
                  de: 'Wir sind in Weimar! Hier lebte Goethe über fünfzig Jahre. Vor dem Theater stehen Goethe und Schiller, zwei gute Freunde. Im Denkmal sind sie gleich groß, aber in Wirklichkeit war Schiller größer!' } },
        { at: 1, highlight: ['poi:goethes-gartenhaus', 'poi:schillers-wohnhaus'], focus: 'poi:goethes-gartenhaus',
          text: { zh: '伊尔姆河边的白色小房子，是公爵送给歌德的花园小屋。席勒的黄房子就在城里。明天，我们去把魔法书还给歌德。诗之页，就藏在他们两个人中间！',
                  de: 'Das kleine weiße Haus an der Ilm schenkte der Herzog Goethe. Schillers gelbes Haus steht in der Stadt. Morgen bringen wir Goethe das Zauberbuch zurück. Die Seite der Dichtung ist zwischen den beiden versteckt!' } },
      ],
      finale: { zh: '我们到魏玛了！明天去找最后几条线索，回答诗之页的问题，把魔法书还给歌德！',
                de: 'Wir sind in Weimar! Morgen suchen wir die letzten Hinweise und bringen Goethe sein Zauberbuch zurück!' },
    } satisfies Leg;
  })(),

  // ------------------------------------------------------------ 1/4 Weimar → home to München
  (() => {
    const path: LonLat[] = [
      [11.33, 50.98], [11.59, 50.93], [11.33, 50.72], [11.37, 50.65], [10.99, 50.27], [10.89, 49.89], // 0 Weimar, 1 Jena, 2 Rudolstadt, 3 Saalfeld, 4 Coburg, 5 Bamberg
      [11.10, 49.45], [11.42, 48.76], [11.576, 48.137],                                                // 8 München
    ];
    const at = (k: number) => frac(path, k);
    return {
      id: 'weimar-muenchen', chapter: 6, noPage: true,
      title: { zh: '尾声 家之页：魏玛 → 慕尼黑', de: 'Schluss · Seite der Heimat: Weimar → München' },
      from: 'weimar', to: 'muenchen', path,
      cues: [
        { at: 0, highlight: ['city:weimar'],
          text: { zh: '再见，魏玛！再见，歌德爷爷！今天我们要回家了。小扫说，回家的路上还有最后一页：家之页。',
                  de: 'Tschüss, Weimar! Tschüss, Goethe! Heute fahren wir nach Hause. Besi sagt: Auf dem Heimweg wartet die letzte Seite, die Seite der Heimat.' } },
        { at: at(1), highlight: ['city:jena', 'river:saale', 'poi:zeiss-planetarium'], focus: 'city:jena',
          text: { zh: '这是萨勒河边的耶拿。这里有一家很有名的工厂叫蔡司，做镜头和望远镜，还有世界上最老的天文馆之一。席勒在这里当过教授。',
                  de: 'Das ist Jena an der Saale. Hier macht die Firma Zeiss Linsen und Fernrohre, und es gibt eines der ältesten Planetarien der Welt. Schiller war hier Professor.' } },
        { at: at(2), highlight: ['river:saale'],
          text: { zh: '在萨勒河边的鲁道尔施塔特，歌德和席勒第一次见面。那一次他们还没有成为好朋友，过了好几年才成了最好的朋友。',
                  de: 'In Rudolstadt an der Saale trafen sich Goethe und Schiller zum ersten Mal. Damals wurden sie noch keine Freunde. Erst Jahre später wurden sie die besten Freunde.' } },
        { at: at(3), highlight: ['poi:feengrotten'], focus: 'poi:feengrotten',
          text: { zh: '萨尔费尔德的仙女洞，以前是挖矿的矿井。洞里的石头五颜六色，是因为里面有不同的矿物。',
                  de: 'Die Feengrotten in Saalfeld waren früher ein Bergwerk. Die Steine sind bunt, weil verschiedene Mineralien darin sind.' } },
        { at: at(4), highlight: ['poi:veste-coburg', 'state:by'], focus: 'poi:veste-coburg',
          text: { zh: '我们回到巴伐利亚啦！山上的大城堡是科堡城堡。马丁·路德在这里住过半年，他把圣经翻译成德语，让普通人也能读懂。科堡的阿尔伯特王子，后来娶了英国的维多利亚女王。',
                  de: 'Wir sind wieder in Bayern! Auf dem Berg steht die Veste Coburg. Martin Luther wohnte hier ein halbes Jahr. Er übersetzte die Bibel ins Deutsche, damit alle sie verstehen. Prinz Albert aus Coburg heiratete später Königin Victoria von England.' } },
        { at: at(5), highlight: ['city:bamberg', 'river:regnitz'], focus: 'city:bamberg',
          text: { zh: '班贝格和罗马一样，建在七座小山上。它的老市政厅盖在河中间的桥上！这一带叫弗兰肯。写《胡桃夹子》故事的霍夫曼在这里住过，后来柴可夫斯基把它变成了芭蕾舞音乐。',
                  de: 'Bamberg ist wie Rom auf sieben Hügeln gebaut. Das alte Rathaus steht mitten im Fluss auf einer Brücke! Die Gegend heißt Franken. E.T.A. Hoffmann, der den „Nussknacker“ schrieb, lebte hier. Tschaikowsky machte daraus ein Ballett.' } },
        { at: at(7), highlight: ['river:donau', 'state:by'],
          text: { zh: '我们又过了一次多瑙河。还记得吗？第一天我们也过了它，它一直流到很远的黑海。',
                  de: 'Wir überqueren noch einmal die Donau. Weißt du noch? Am ersten Tag sind wir auch über sie gefahren. Sie fließt bis ins Schwarze Meer.' } },
        { at: 1, highlight: ['city:muenchen', 'river:isar'], focus: 'city:muenchen',
          text: { zh: '到家啦！我们找回了五页魔法书，认识了歌德、席勒、古腾堡、格林兄弟，还看了好多河、山和城堡。最后一页“家之页”，就是你自己的旅行书：照片、录音、画画和你问过的所有问题，都在里面！',
                  de: 'Wir sind zu Hause! Wir haben fünf Seiten gefunden, Goethe, Schiller, Gutenberg und die Brüder Grimm kennengelernt und viele Flüsse, Berge und Burgen gesehen. Die letzte Seite, die Seite der Heimat, ist dein eigenes Reisebuch: Fotos, Aufnahmen, Bilder und alle deine Fragen!' } },
      ],
      finale: { zh: '旅行结束啦！谢谢你帮小扫找回魔法书。你的旅行书，就是最后一页“家之页”。',
                de: 'Die Reise ist zu Ende! Danke, dass du Besi geholfen hast. Dein Reisebuch ist die letzte Seite, die Seite der Heimat.' },
    } satisfies Leg;
  })(),
];
