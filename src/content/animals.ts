// Animals on our map (family wish, 12/24): where they live, what happened to them, and the
// stories, crests and fairy tales people made of them. A layer of the main map (图层 → 动物,
// off by default) and the film in animalFilm.ts. Pictures: src/ui/animalFigures.ts.
//
// Facts checked 2026-12-24: NABU, DBBW (238 wolf packs 2025/26, preliminary), DAV, planet-wissen,
// Nationalpark Hainich, helgoland.de, hannover.de, museumulm.de, berlin.de, stuttgart.de.
// Home areas are simplified for children; they show the regions people know best, not every record.
// Hunting and dying out are told gently: "there were only a few left, then people helped".
import type { Bi, LonLat } from './types';

const T = (zh: string, de: string): Bi => ({ zh, de });

export interface Animal {
  id: string; name: Bi;
  at: LonLat;                 // where the picture stands
  level: 1 | 2;               // 1 = seen on the whole map, 2 = when zoomed in a little
  color: string;              // home area
  areas?: LonLat[][];         // home areas (rings; corners are rounded when drawn)
  home: Bi; story: Bi;        // where and how it lives / its past and what people tell
  winter?: Bi;                // what it does now, on our trip at Christmas
  tale?: true;                // lives in a story, a crest or a museum, not outside
}

/** A round patch around a point, a little uneven like a crayon spot; size in km. */
const spot = (lon: number, lat: number, w: number, h = w): LonLat[] =>
  Array.from({ length: 10 }, (_, k) => {
    const a = (k / 10) * Math.PI * 2, r = 1 + 0.12 * Math.sin(k * 2.4 + lon * 3);
    return [lon + (Math.cos(a) * w * r) / (111.3 * Math.cos((lat * Math.PI) / 180)), lat + (Math.sin(a) * h * r) / 111.3];
  });
const ALPS: LonLat[] = [[9.9, 47.62], [10.7, 47.68], [11.5, 47.76], [12.3, 47.78], [13.1, 47.8], [13.15, 47.42], [12.4, 47.5], [11.4, 47.3], [10.5, 47.2], [9.9, 47.3]];
const WADDEN: LonLat[] = [[6.7, 53.72], [7.6, 53.86], [8.3, 54.0], [8.2, 54.5], [8.1, 55.0], [8.75, 55.0], [8.95, 54.4], [8.9, 53.95], [8.4, 53.6], [7.4, 53.58], [6.8, 53.5]];

export const ANIMALS: Animal[] = [
  // ---------- mountains ----------
  { id: 'steinbock', name: T('羱羊', 'Steinbock'), at: [11.46, 47.62], level: 1, color: '#b0805a', areas: [ALPS],
    home: T('住在阿尔卑斯山很陡的岩石上。雄羱羊的角能长到一米长，角上的圈圈会告诉我们它几岁。', 'Er lebt auf steilen Felsen in den Alpen. Die Hörner der Männchen werden bis zu einem Meter lang. An den Ringen sieht man, wie alt er ist.'),
    story: T('两百年前，全世界只剩下大约一百只，都在意大利的一座山里。国王一家保护了它们。1936 年，羱羊回到了德国，现在巴伐利亚大约有八百只。', 'Vor 200 Jahren gab es nur noch etwa hundert, alle an einem Berg in Italien. Die Königsfamilie schützte sie. 1936 kamen Steinböcke zurück nach Deutschland. Heute leben etwa 800 in Bayern.') },
  { id: 'murmeltier', name: T('土拨鼠', 'Murmeltier'), at: [12.93, 47.56], level: 1, color: '#c99c5a', areas: [ALPS],
    home: T('一大家子住在高山草地下面的洞里。看见老鹰，它就吹一声尖尖的口哨：快回家！', 'Die ganze Familie wohnt in Höhlen unter der Bergwiese. Sieht es einen Adler, pfeift es laut: Schnell nach Hause!'),
    story: T('在贝希特斯加登，人们叫它“曼凯”。', 'In Berchtesgaden nennen es die Leute „Mankei“.'),
    winter: T('正在睡觉！它从十月一直睡到四月。', 'Es schläft! Von Oktober bis April.') },
  { id: 'steinadler', name: T('金雕', 'Steinadler'), at: [10.3, 47.45], level: 2, color: '#8a6844', areas: [ALPS],
    home: T('德国的金雕只住在阿尔卑斯山，大约有五十对。翅膀张开有两米多，比爸爸还长。', 'In Deutschland lebt er nur in den Alpen, etwa 50 Paare. Seine Flügel sind ausgebreitet über zwei Meter breit, länger als Papa.'),
    story: T('很久以前，国王和皇帝就喜欢把鹰画在旗子和盾牌上，因为它飞得高，看得远。', 'Könige und Kaiser malten gern Adler auf Fahnen und Schilde, weil er hoch fliegt und weit sieht.') },
  { id: 'waldrapp', name: T('隐鹮', 'Waldrapp'), at: [12.83, 48.16], level: 2, color: '#5f8f7c', areas: [spot(12.83, 48.16, 28), spot(9.15, 47.77, 20)],
    home: T('光光的红脸，弯弯的长嘴，头上的羽毛像刚睡醒。它住在布格豪森和博登湖边。', 'Er hat ein nacktes rotes Gesicht, einen langen krummen Schnabel und Federn wie nach dem Aufstehen. Er lebt in Burghausen und am Bodensee.'),
    story: T('三百多年前，它从德国消失了。现在人们把小鸟养大，再开着小飞机在前面带路，教它们飞去南方过冬！', 'Vor über 300 Jahren verschwand er aus Deutschland. Heute ziehen Menschen Küken auf und fliegen im Leichtflugzeug voraus, um ihnen den Weg in den Süden zu zeigen!') },

  // ---------- long ago ----------
  { id: 'urvogel', name: T('始祖鸟', 'Urvogel Archaeopteryx'), at: [10.99, 48.89], level: 1, color: '#5fa3a8', tale: true,
    home: T('一亿五千万年前，这里有温暖的浅海和小岛，始祖鸟就住在这儿。它和乌鸦差不多大。', 'Vor 150 Millionen Jahren war hier ein warmes, flaches Meer mit Inseln. Dort lebte der Urvogel, so groß wie ein Rabe.'),
    story: T('它有羽毛，像小鸟；嘴里有牙齿，翅膀上有爪子，又像恐龙。人们在索伦霍芬的石头里找到了它。', 'Er hatte Federn wie ein Vogel, aber Zähne im Schnabel und Krallen an den Flügeln wie ein Dinosaurier. Man fand ihn bei Solnhofen im Stein.') },
  { id: 'mammut', name: T('猛犸象', 'Mammut'), at: [10.19, 48.56], level: 1, color: '#a9764c', tale: true,
    home: T('冰河时期，德国又冷又没有大树，长着厚毛的猛犸象在草地上走来走去。', 'In der Eiszeit war es kalt, und es gab kaum Bäume. Mammuts mit dickem Fell zogen über das Grasland.'),
    story: T('大约四万年前，有人在乌尔姆附近的山洞里，用猛犸的牙刻了小动物，还刻了一个“狮子人”。它们是世界上最古老的雕像之一，狮子人现在住在乌尔姆博物馆。', 'Vor etwa 40.000 Jahren schnitzten Menschen in Höhlen bei Ulm kleine Tiere aus Mammutzahn und einen „Löwenmenschen“. Sie gehören zu den ältesten Figuren der Welt. Der Löwenmensch ist im Museum Ulm.') },

  // ---------- south-west and Rhine ----------
  { id: 'kuckuck', name: T('布谷鸟（杜鹃）', 'Kuckuck'), at: [8.28, 48.5], level: 1, color: '#7d92a5', areas: [[[7.75, 47.65], [7.8, 48.2], [8.1, 48.8], [8.6, 48.85], [8.6, 48.3], [8.35, 47.75]]],
    home: T('春天，它在森林里喊自己的名字：“布谷，布谷！”它自己不盖窝，把蛋悄悄放进别的小鸟的窝里。', 'Im Frühling ruft er im Wald seinen Namen: „Kuckuck!“ Er baut kein Nest, sondern legt seine Eier heimlich in fremde Nester.'),
    story: T('黑森林的人把它的声音装进了木头钟。钟里有两根小管子和两个小风箱，一根吹“布”，一根吹“谷”。', 'Die Schwarzwälder bauten seinen Ruf in ihre Holzuhren ein. Darin sind zwei kleine Pfeifen mit Blasebälgen: eine für „Kuck“, eine für „uck“.'),
    winter: T('它在温暖的非洲。', 'Er ist im warmen Afrika.') },
  { id: 'lachs', name: T('鲑鱼（三文鱼）', 'Lachs'), at: [7.3, 50.79], level: 1, color: '#e98f7a',
    home: T('它在小河里出生，顺着莱茵河游到大海，长大以后，再游几百公里回到小时候的河。', 'Er wird in kleinen Flüssen geboren, schwimmt durch den Rhein ins Meer und kommt groß wieder zurück, Hunderte Kilometer weit.'),
    story: T('从前莱茵河里有好多鲑鱼。后来河水变脏了，又修了很多水坝，大约七十年前就看不到它们了。人们把水弄干净，还给鱼修了“楼梯”，现在有些鲑鱼又回来了。', 'Früher gab es im Rhein sehr viele Lachse. Dann wurde das Wasser schmutzig, und Wehre versperrten den Weg. Vor etwa 70 Jahren waren sie weg. Heute ist das Wasser sauberer, es gibt Fischtreppen, und einige Lachse kommen zurück.') },
  { id: 'elefant', name: T('大象 阿布·阿拔斯', 'Elefant Abul Abbas'), at: [6.12, 50.77], level: 1, color: '#9aa5ad', tale: true,
    home: T('802 年，一头真的大象走进了亚琛！它是巴格达的哈里发送给查理大帝的礼物。', 'Im Jahr 802 kam ein echter Elefant nach Aachen! Er war ein Geschenk des Kalifen von Bagdad an Karl den Großen.'),
    story: T('一个叫伊萨克的人陪着它，坐船过了海，又走过了阿尔卑斯山。亚琛的人从来没见过这么大的动物。', 'Ein Mann namens Isaak begleitete ihn über das Meer und über die Alpen. So ein großes Tier hatte in Aachen noch niemand gesehen.') },
  { id: 'nashorn', name: T('长翅膀的犀牛', 'Geflügeltes Nashorn'), at: [7.6, 51.47], level: 2, color: '#4f93c9', tale: true,
    home: T('它站在多特蒙德的街上，有各种颜色。走在路上数一数，你能找到几只？', 'Es steht in Dortmund auf der Straße, in vielen Farben. Wie viele findest du?'),
    story: T('2002 年，多特蒙德盖好了新的音乐厅，长翅膀的犀牛是它的标志。后来全城都喜欢上了它。', '2002 bekam Dortmund ein neues Konzerthaus. Das Nashorn mit Flügeln ist sein Zeichen. Bald mochte es die ganze Stadt.') },
  { id: 'wildpferd', name: T('迪尔门野马', 'Dülmener Wildpferd'), at: [7.16, 51.86], level: 1, color: '#b39270', areas: [spot(7.16, 51.86, 20)],
    home: T('多特蒙德北边的草地和树林里，住着三百多匹野马。它们一年四季都在外面。', 'Nördlich von Dortmund leben über 300 Wildpferde in Wald und Wiesen, das ganze Jahr draußen.'),
    story: T('七百多年前的书里就写到了它们。大约 1850 年，一位公爵给最后二十匹马留了一块安全的地方。', 'Schon vor über 700 Jahren wurden sie aufgeschrieben. Um 1850 gab ein Herzog den letzten zwanzig Pferden ein sicheres Zuhause.') },

  // ---------- forests in the middle ----------
  { id: 'wildkatze', name: T('野猫', 'Wildkatze'), at: [10.45, 51.08], level: 1, color: '#c2a06a', areas: [spot(10.45, 51.02, 40, 32), spot(10.6, 51.72, 42, 20), spot(6.9, 50.25, 50, 34), spot(7.75, 49.35, 30, 32), spot(8.3, 50.35, 26, 22), spot(9.6, 50.05, 28, 24)],
    home: T('它不是跑丢的小猫，是真正的野生动物。尾巴又粗又圆，有黑圈圈。它白天睡觉，晚上抓老鼠。', 'Sie ist keine entlaufene Hauskatze, sondern ein echtes Wildtier. Ihr Schwanz ist dick und hat schwarze Ringe. Tagsüber schläft sie, nachts fängt sie Mäuse.'),
    story: T('海尼希森林在埃森纳赫旁边，大约有六十只野猫。它们很害羞，连护林员都很少看见。', 'Im Hainich bei Eisenach leben etwa 60 Wildkatzen. Sie sind so scheu, dass selbst die Ranger sie selten sehen.') },
  { id: 'luchs', name: T('猞猁', 'Luchs'), at: [10.42, 51.78], level: 1, color: '#e0a25c', areas: [spot(10.6, 51.72, 50, 30), spot(13.2, 49.05, 45, 28), spot(7.8, 49.3, 28, 28)],
    home: T('森林里的大猫，耳朵尖上有两撮黑毛。它走路一点声音也没有。', 'Die große Katze der Wälder hat schwarze Pinsel an den Ohren. Sie schleicht ganz leise.'),
    story: T('它从哈茨山消失了大约两百年。2000 年，人们把猞猁带回了森林；2002 年，第一窝宝宝出生了。现在哈茨山里大约有九十只。', 'Etwa 200 Jahre lang gab es im Harz keine Luchse. Ab 2000 brachten Menschen sie zurück, 2002 kamen die ersten Jungen zur Welt. Heute leben im Harz rund 90.') },
  { id: 'hamster', name: T('野仓鼠', 'Feldhamster'), at: [11.12, 51.12], level: 2, color: '#d9a35e', areas: [spot(11.05, 51.15, 38, 26), spot(11.4, 51.95, 45, 26), spot(10.2, 52.3, 34, 20)],
    home: T('住在麦田下面的洞里，和豚鼠差不多大。它的脸像两个口袋，能装好多麦子。', 'Er wohnt in Höhlen unter dem Kornfeld und ist so groß wie ein Meerschweinchen. In seine Backentaschen passt viel Korn.'),
    story: T('它常常存五公斤粮食过冬。德国人把“囤东西”叫做“hamstern”，就是学仓鼠！现在它很少见了，有些农民会特意给它留一点麦子。', 'Für den Winter sammelt er oft fünf Kilo Vorrat. Darum heißt Vorräte sammeln auf Deutsch „hamstern“! Heute ist er selten. Manche Bauern lassen extra Korn für ihn stehen.'),
    winter: T('在地下睡觉，饿了就醒来吃一点存粮。', 'Er schläft unter der Erde und wacht manchmal auf, um zu essen.') },
  { id: 'wisent', name: T('欧洲野牛', 'Wisent'), at: [9.55, 52.2], level: 1, color: '#9a6a45',
    home: T('欧洲最大最重的陆地动物。汉诺威旁边的施普林格有一个很大的野牛园，冬天也开门。', 'Das größte Landtier Europas. In Springe bei Hannover gibt es ein großes Wisentgehege, auch im Winter offen.'),
    story: T('一百年前，野外一头也没有了，动物园里只剩下几十头。1928 年，施普林格的人开始照顾它们，后来在那里出生了几百头小牛。现在欧洲又有几千头野牛了。', 'Vor 100 Jahren gab es in der Natur keine mehr, nur noch ein paar Dutzend in Zoos. 1928 begann man in Springe, ihnen zu helfen. Dort kamen Hunderte Kälbchen zur Welt. Heute leben in Europa wieder Tausende.') },

  // ---------- east ----------
  { id: 'wolf', name: T('狼', 'Wolf'), at: [14.55, 51.42], level: 1, color: '#8d9297', areas: [[[14.9, 51.05], [13.6, 51.2], [12.3, 51.5], [11.0, 52.2], [9.4, 52.55], [8.4, 52.75], [8.9, 53.3], [10.3, 53.25], [11.5, 53.5], [13.2, 53.7], [14.2, 53.3], [14.6, 52.4]]],
    home: T('狼和爸爸妈妈、兄弟姐妹住在一起，叫做“狼群”。它们很怕人，听到我们就悄悄走开。', 'Wölfe leben als Familie zusammen, das heißt „Rudel“. Sie sind scheu und gehen Menschen aus dem Weg.'),
    story: T('在《小红帽》里，狼是坏蛋。真的狼一百多年前从德国消失了。2000 年，狼宝宝又在德国东边出生。现在有两百多个狼家庭。养羊的人要给羊修好篱笆，请大狗来帮忙。', 'Bei Rotkäppchen ist der Wolf böse. Die echten Wölfe waren über 100 Jahre fort. 2000 kamen im Osten wieder Welpen zur Welt. Heute gibt es über 200 Rudel. Schäfer schützen ihre Schafe mit Zäunen und großen Hunden.') },
  { id: 'biber', name: T('河狸', 'Biber'), at: [12.15, 51.9], level: 1, color: '#a9713f', areas: [spot(12.2, 51.88, 60, 26), spot(11.8, 48.75, 95, 32)],
    home: T('会盖房子的动物。它用橙色的大牙咬断树，在河里搭水坝，家门藏在水下面。', 'Der Baumeister am Fluss. Mit orangen Zähnen fällt er Bäume und baut Dämme. Seine Haustür liegt unter Wasser.'),
    story: T('从前人们想要它的皮毛，最后德国只剩下易北河中段的一小群。后来大家保护它，现在大约有四万只。', 'Früher wollten die Menschen sein Fell. Am Ende lebte in Deutschland nur noch eine kleine Gruppe an der mittleren Elbe. Dann wurde er geschützt. Heute gibt es etwa 40.000.'),
    winter: T('它不冬眠！在雪地里找一找河边被咬过的树。', 'Er hält keinen Winterschlaf! Sucht am Fluss nach angenagten Bäumen.') },
  { id: 'baer', name: T('柏林熊', 'Berliner Bär'), at: [13.55, 52.45], level: 1, color: '#a87a50', tale: true,
    home: T('它住在柏林的旗子和城徽上。街上还站着很多彩色的大熊。', 'Er wohnt auf der Fahne und dem Wappen von Berlin. In den Straßen stehen viele bunte Bären.'),
    story: T('1280 年的柏林印章上，就已经有两只熊了。从前德国的森林里也有真的熊，现在野外没有熊的家了。', 'Schon auf dem Berliner Siegel von 1280 sind zwei Bären. Früher gab es in Deutschland auch echte Bären im Wald, heute lebt hier keiner mehr dauerhaft wild.') },
  { id: 'storch', name: T('白鹳', 'Weißstorch'), at: [11.87, 52.92], level: 1, color: '#e07a63', areas: [spot(11.9, 52.9, 70, 32), spot(9.2, 53.0, 60, 36), spot(10.1, 48.2, 60, 28)],
    home: T('它在屋顶上盖大大的窝。小村子吕施泰特，每年夏天有三十对左右白鹳住在屋顶上！', 'Er baut große Nester auf Dächern. Im kleinen Dorf Rühstädt wohnen jeden Sommer rund 30 Paare!'),
    story: T('从前没人知道白鹳冬天去哪里。1822 年，一只白鹳飞回德国，身上带着一支非洲的箭，大家才明白：它去了非洲！这只“箭鹳”现在在罗斯托克。大人还爱说：小宝宝是白鹳送来的。', 'Früher wusste niemand, wo Störche im Winter sind. 1822 kam einer mit einem Pfeil aus Afrika zurück. Da war klar: Er war in Afrika! Der „Pfeilstorch“ steht heute in Rostock. Und man erzählt gern: Der Storch bringt die Babys.'),
    winter: T('大多数在非洲或西班牙。', 'Die meisten sind in Afrika oder Spanien.') },

  // ---------- lakes and sea ----------
  { id: 'seeadler', name: T('白尾海雕', 'Seeadler'), at: [12.7, 53.45], level: 1, color: '#c9b28d', areas: [spot(12.6, 53.55, 85, 36), spot(10.4, 54.15, 32, 24)],
    home: T('德国最大的鹰，翅膀张开有两米多。它在北边的湖上抓鱼。', 'Der größte Adler Deutschlands, mit über zwei Metern Spannweite. Er fängt Fische in den Seen im Norden.'),
    story: T('它以前差点消失，现在有一千多对了。鹰也是德国的标志：看看德国的一欧元硬币，上面就有一只！', 'Fast wäre er verschwunden, heute gibt es über tausend Paare. Der Adler ist auch das Zeichen Deutschlands: Schau auf die deutsche Ein-Euro-Münze!'),
    winter: T('它不走，冬天也在湖边。', 'Er bleibt auch im Winter an den Seen.') },
  { id: 'kranich', name: T('灰鹤', 'Kranich'), at: [12.95, 54.4], level: 1, color: '#8fa3b5', areas: [spot(12.95, 54.38, 45, 20), spot(12.85, 52.77, 28, 18)],
    home: T('高高的长腿，头顶有一点红。它们叫起来像在吹小号，还会跳舞。', 'Er hat lange Beine und einen roten Fleck auf dem Kopf. Sein Ruf klingt wie eine Trompete, und er tanzt gern.'),
    story: T('秋天，好多好多鹤在吕根岛旁边休息，吃饱了，再排成“人”字飞去西班牙。很多人叫它“幸运鸟”。', 'Im Herbst rasten sehr viele Kraniche bei Rügen. Satt fliegen sie in Keilform nach Spanien. Viele nennen ihn „Vogel des Glücks“.'),
    winter: T('大多数在西班牙和法国。', 'Die meisten sind in Spanien und Frankreich.') },
  { id: 'hering', name: T('鲱鱼', 'Hering'), at: [11.15, 54.13], level: 2, color: '#6f9cc0', areas: [[[10.85, 54.0], [10.95, 54.3], [11.6, 54.5], [12.4, 54.6], [12.3, 54.35], [11.5, 54.18]]],
    home: T('银色的小鱼，喜欢好多好多一起游。', 'Kleine silberne Fische, die in großen Schwärmen schwimmen.'),
    story: T('几百年前，人们用吕讷堡的盐把鲱鱼腌好，装进木桶，由吕贝克的商人卖到很远的地方。小鱼让城市变得很富有！', 'Vor Hunderten Jahren legte man Heringe mit Salz aus Lüneburg in Fässer. Kaufleute aus Lübeck verkauften sie weit weg. Der kleine Fisch machte die Stadt reich!') },
  { id: 'schweinswal', name: T('鼠海豚', 'Schweinswal'), at: [7.85, 54.98], level: 1, color: '#6d8496', areas: [[[7.2, 54.6], [7.3, 55.2], [8.15, 55.25], [8.2, 54.75], [7.8, 54.5]]],
    home: T('德国的海里也有鲸鱼！它最多一米八，和大人差不多长。叙尔特岛旁边的海是它们的育儿房。', 'Auch in Deutschland gibt es einen Wal! Er wird höchstens 1,80 Meter lang, wie ein Erwachsener. Vor Sylt ist seine Kinderstube.'),
    story: T('它一边游一边“嗒嗒嗒”，听回声就知道鱼在哪里。船太吵，它就听不清了，所以船要开慢一点。', 'Er macht Klick-Klick-Klick und hört am Echo, wo die Fische sind. Laute Schiffe stören ihn dabei.') },
  { id: 'seehund', name: T('海豹', 'Seehund'), at: [7.35, 53.72], level: 1, color: '#9aa3a8', areas: [WADDEN],
    home: T('海水退下去的时候，它们躺在沙滩上晒太阳。这里叫瓦登海。', 'Bei Ebbe liegen sie auf den Sandbänken im Wattenmeer und sonnen sich.'),
    story: T('夏天，有的海豹宝宝找不到妈妈，就“呜呜”地叫。海豹站的人把它们喂大，再送回大海。', 'Im Sommer verlieren manche Babys ihre Mutter und rufen laut. Man nennt sie „Heuler“. In der Seehundstation werden sie gefüttert und dann ins Meer zurückgebracht.') },
  { id: 'kegelrobbe', name: T('灰海豹宝宝', 'Kegelrobbe'), at: [7.9, 54.19], level: 1, color: '#e8d9ae', areas: [spot(7.9, 54.18, 16)],
    home: T('住在大海中间的黑尔戈兰岛。小时候像一团白毛，长大以后是德国最大的捕食动物。', 'Sie lebt auf der Insel Helgoland mitten im Meer. Als Baby ist sie ein weißes Fellknäuel, später das größte Raubtier Deutschlands.'),
    story: T('从前这里几乎看不到灰海豹了。现在每年冬天，沙滩上都会出生好多宝宝。人要离开三十米远，不能去摸。', 'Früher gab es hier kaum noch welche. Jetzt kommen jeden Winter viele Babys am Strand zur Welt. Menschen halten 30 Meter Abstand.'),
    winter: T('就是现在！宝宝在十一月到一月出生。', 'Genau jetzt! Die Babys kommen von November bis Januar.') },

  // ---------- heath and fairy tales ----------
  { id: 'heidschnucke', name: T('石楠羊', 'Heidschnucke'), at: [9.95, 53.12], level: 1, color: '#b98bc0', areas: [spot(9.95, 53.1, 34, 22)],
    home: T('灰色的卷毛，黑黑的脸，头上有角。它住在吕讷堡石楠草原。', 'Graue Locken, schwarzes Gesicht und Hörner. Sie lebt in der Lüneburger Heide.'),
    story: T('它们是草原的园丁：把小树苗吃掉，紫色的石楠花才有阳光。没有羊，这里就会变成森林。', 'Sie sind die Gärtner der Heide: Sie fressen die kleinen Bäume weg, damit das lila Heidekraut Sonne bekommt. Ohne Schafe würde hier Wald wachsen.') },
  { id: 'igel', name: T('兔子和刺猬', 'Hase und Igel'), at: [9.68, 53.45], level: 2, color: '#c9a36b', tale: true,
    home: T('这个童话发生在布克斯特胡德旁边的草地上。', 'Dieses Märchen spielt auf der Heide bei Buxtehude.'),
    story: T('兔子笑刺猬腿短，刺猬就说：我们赛跑！它让长得一样的太太站在终点。兔子每次跑到，都听见：“我已经在这儿啦！”', 'Der Hase lacht über die kurzen Beine des Igels. Da machen sie ein Wettrennen. Am Ziel steht die Igelfrau, die genauso aussieht. Immer hört der Hase: „Ick bün al hier!“ Ich bin schon da!'),
    winter: T('真的刺猬正在树叶堆里冬眠。', 'Echte Igel schlafen jetzt im Laubhaufen.') },
  { id: 'musikanten', name: T('不来梅的音乐家', 'Bremer Stadtmusikanten'), at: [8.68, 53.02], level: 1, color: '#a3a8ac', tale: true,
    home: T('驴、狗、猫和公鸡，一个站在一个背上。它们的铜像在不来梅市政厅旁边。', 'Esel, Hund, Katze und Hahn, einer auf dem anderen. Ihre Bronzefigur steht am Bremer Rathaus.'),
    story: T('它们老了，主人不要它们了，就一起去不来梅当音乐家。路上它们一起大叫，把强盗吓跑，住进了强盗的房子。摸摸铜驴的前腿，据说会有好运！', 'Sie sind alt, und niemand will sie mehr. Da ziehen sie los, um in Bremen Musik zu machen. Unterwegs verjagen sie mit lautem Geschrei die Räuber und bleiben in deren Haus. Wer die Vorderbeine des Esels anfasst, soll Glück haben!') },
];

/** Only in the film: their places already have a card on the map. */
export const FILM_ONLY: Pick<Animal, 'id' | 'name' | 'home' | 'story'>[] = [
  { id: 'loewe', name: T('布伦瑞克的狮子', 'Braunschweiger Löwe'),
    home: T('这头铜狮子大约 1166 年就站在布伦瑞克了。真的那头现在住在旁边的城堡里，广场上的是它的“双胞胎”。', 'Der Löwe aus Bronze steht seit etwa 1166 in Braunschweig. Das Original ist heute in der Burg, auf dem Platz steht sein „Zwilling“.'),
    story: T('传说狮子王亨利帮一头狮子打败了龙，从那以后，狮子一步也不离开他。', 'Der Sage nach half Heinrich der Löwe einem Löwen gegen einen Drachen. Seitdem wich der Löwe nicht mehr von seiner Seite.') },
  { id: 'roessle', name: T('斯图加特的小马', 'Stuttgarter Rössle'),
    home: T('它在斯图加特的城徽上：黄色的底，黑色的马。', 'Es springt auf dem Stuttgarter Wappen: ein schwarzes Pferd auf Gelb.'),
    story: T('传说大约一千年前，一位公爵在这里养马。“斯图加特”就是“母马的园子”的意思。', 'Um das Jahr 950 soll ein Herzog hier Pferde gezüchtet haben. „Stuttgart“ kommt von „Stutengarten“.') },
];
