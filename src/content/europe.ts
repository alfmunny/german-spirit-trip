// The countries around Germany (user, 12/24: "you say the Danube flows into the Black Sea, but the Black
// Sea is not on the map"). Lighter than the German map: basic facts to tap, no stories. Shapes and river
// lines are in src/data/europe.json (npm run map:europe). Drawn by MapView as the layer 🌍 'europe'.
//   level 1 = the nine neighbours, 2 = countries tied to Germany by a river, the Alps or a sea,
//   3 = the rest of Europe: name, capital and one sentence, so that every tap gets an answer.
import type { Bi, LonLat } from './types';
import type { RiverFlow } from './rivers';

const T = (zh: string, de: string): Bi => ({ zh, de });

export interface Capital { name: Bi; at: LonLat; facts?: Bi }
export interface Country {
  id: string; shape: string;           // shape = key in europe.json
  level: 1 | 2 | 3; flag: string; name: Bi; tone: number;
  labelAt: LonLat; near?: LonLat;      // near = where the name stands while the map shows Germany
  capital: Capital;
  hello?: { word: string; tag: string; lang: Bi };
  link?: Bi;                           // what ties it to Germany: a river, a mountain, a sea
  fun: Bi;
  top?: { name: Bi; m: number };       // highest mountain
}

export const COUNTRIES: Country[] = [
  // ---------- the nine neighbours, clockwise from the north ----------
  { id: 'dk', shape: 'dnk', level: 1, flag: '🇩🇰', tone: 0, name: T('丹麦', 'Dänemark'), labelAt: [9.2, 56.2], near: [9.1, 55.45],
    capital: { name: T('哥本哈根', 'Kopenhagen'), at: [12.568, 55.676], facts: T('海边的城市，港口坐着一座小美人鱼铜像。', 'Eine Stadt am Meer. Am Hafen sitzt die kleine Meerjungfrau.') },
    hello: { word: 'Hej!', tag: 'da-DK', lang: T('丹麦语', 'Dänisch') },
    link: T('丹麦在德国的北边。它的一边是北海，另一边是波罗的海。九个邻国里，它和德国的边界最短。', 'Dänemark liegt nördlich von Deutschland, zwischen Nordsee und Ostsee. Von allen neun Nachbarn hat es die kürzeste Grenze zu Deutschland.'),
    fun: T('乐高积木就是丹麦人发明的，写《丑小鸭》的安徒生也是丹麦人。', 'Lego kommt aus Dänemark, und auch Andersen, der „Das hässliche Entlein“ schrieb.'), top: { name: T('默勒山', 'Møllehøj'), m: 171 } },
  { id: 'pl', shape: 'pol', level: 1, flag: '🇵🇱', tone: 1, name: T('波兰', 'Polen'), labelAt: [19.3, 52.3], near: [16.3, 52.2],
    capital: { name: T('华沙', 'Warschau'), at: [21.012, 52.230], facts: T('维斯瓦河边的城市，城徽是一条拿着剑的美人鱼。', 'Die Stadt an der Weichsel. Im Wappen ist eine Meerjungfrau mit Schwert.') },
    hello: { word: 'Cześć!', tag: 'pl-PL', lang: T('波兰语', 'Polnisch') },
    link: T('波兰在德国的东边。奥得河和尼斯河就是两个国家的边界。', 'Polen liegt östlich von Deutschland. Oder und Neiße sind die Grenze zwischen beiden Ländern.'),
    fun: T('大音乐家肖邦出生在波兰。天文学家哥白尼也是，他发现地球绕着太阳转。', 'Hier wurde der Komponist Chopin geboren, und auch Kopernikus. Er erkannte, dass sich die Erde um die Sonne dreht.'), top: { name: T('雷塞峰', 'Rysy'), m: 2499 } },
  { id: 'cz', shape: 'cze', level: 1, flag: '🇨🇿', tone: 2, name: T('捷克', 'Tschechien'), labelAt: [15.4, 49.75], near: [14.9, 49.6],
    capital: { name: T('布拉格', 'Prag'), at: [14.421, 50.088], facts: T('伏尔塔瓦河从城里流过，河上有古老的查理大桥。', 'Die Moldau fließt durch die Stadt, darüber führt die alte Karlsbrücke.') },
    hello: { word: 'Ahoj!', tag: 'cs-CZ', lang: T('捷克语', 'Tschechisch') },
    link: T('易北河就是从捷克的巨人山里流出来的，再流到德累斯顿和汉堡。', 'Die Elbe entspringt in Tschechien im Riesengebirge und fließt dann nach Dresden und Hamburg.'),
    fun: T('动画片《鼹鼠的故事》里的小鼹鼠，就是捷克来的。', 'Der kleine Maulwurf aus dem Zeichentrickfilm kommt aus Tschechien.'), top: { name: T('斯涅日卡山', 'Schneekoppe'), m: 1603 } },
  { id: 'at', shape: 'aut', level: 1, flag: '🇦🇹', tone: 3, name: T('奥地利', 'Österreich'), labelAt: [14.2, 47.55], near: [14.1, 47.6],
    capital: { name: T('维也纳', 'Wien'), at: [16.373, 48.208], facts: T('多瑙河边的音乐之城，莫扎特和贝多芬都在这里住过。', 'Die Musikstadt an der Donau. Mozart und Beethoven haben hier gelebt.') },
    hello: { word: 'Servus!', tag: 'de-AT', lang: T('德语', 'Deutsch') },
    link: T('奥地利人也说德语。多瑙河从德国流进奥地利，因河从奥地利流进德国。', 'Auch in Österreich spricht man Deutsch. Die Donau fließt von Deutschland nach Österreich, der Inn von Österreich nach Deutschland.'),
    fun: T('《平安夜》这首歌是 1818 年的圣诞夜，第一次在奥地利的一个小村子里唱起来的。', '„Stille Nacht“ wurde am Heiligen Abend 1818 zum ersten Mal gesungen, in einem kleinen Ort in Österreich.'), top: { name: T('大格洛克纳山', 'Großglockner'), m: 3798 } },
  { id: 'ch', shape: 'che', level: 1, flag: '🇨🇭', tone: 4, name: T('瑞士', 'Schweiz'), labelAt: [8.1, 46.75], near: [8.0, 46.95],
    capital: { name: T('伯尔尼', 'Bern'), at: [7.447, 46.948], facts: T('阿勒河绕着老城转了一个弯。城徽上有一只熊。', 'Die Aare macht einen Bogen um die Altstadt. Im Wappen ist ein Bär.') },
    hello: { word: 'Grüezi!', tag: 'de-CH', lang: T('瑞士德语', 'Schweizerdeutsch') },
    link: T('莱茵河的源头就在瑞士的阿尔卑斯山里。它流出来，穿过博登湖，再流进德国。', 'Der Rhein entspringt in den Schweizer Alpen, fließt durch den Bodensee und dann nach Deutschland.'),
    fun: T('瑞士有四种语言：德语、法语、意大利语和罗曼什语。', 'Die Schweiz hat vier Sprachen: Deutsch, Französisch, Italienisch und Rätoromanisch.'), top: { name: T('杜富尔峰', 'Dufourspitze'), m: 4634 } },
  { id: 'fr', shape: 'fra', level: 1, flag: '🇫🇷', tone: 0, name: T('法国', 'Frankreich'), labelAt: [2.4, 46.8], near: [5.6, 48.5],
    capital: { name: T('巴黎', 'Paris'), at: [2.352, 48.857], facts: T('塞纳河边的大城市，有高高的埃菲尔铁塔。', 'Die große Stadt an der Seine mit dem hohen Eiffelturm.') },
    hello: { word: 'Bonjour!', tag: 'fr-FR', lang: T('法语', 'Französisch') },
    link: T('莱茵河有一段是德国和法国的边界。摩泽尔河和萨尔河都从法国的孚日山流过来。', 'Ein Stück des Rheins ist die Grenze zu Frankreich. Mosel und Saar kommen aus den Vogesen in Frankreich.'),
    fun: T('法国人早上常吃牛角面包。阿尔卑斯山最高的山，勃朗峰，也在这里。', 'Zum Frühstück gibt es oft Croissants. Und hier steht der höchste Berg der Alpen, der Mont Blanc.'), top: { name: T('勃朗峰', 'Mont Blanc'), m: 4807 } },
  { id: 'lu', shape: 'lux', level: 1, flag: '🇱🇺', tone: 5, name: T('卢森堡', 'Luxemburg'), labelAt: [6.1, 49.8],
    capital: { name: T('卢森堡市', 'Luxemburg (Stadt)'), at: [6.130, 49.611], facts: T('老城建在高高的岩石上，下面是深深的山谷。', 'Die Altstadt liegt hoch auf einem Felsen über tiefen Tälern.') },
    hello: { word: 'Moien!', tag: 'lb-LU', lang: T('卢森堡语', 'Luxemburgisch') },
    link: T('摩泽尔河是德国和卢森堡的边界。', 'Die Mosel ist die Grenze zwischen Deutschland und Luxemburg.'),
    fun: T('卢森堡很小，在这里坐公共汽车和有轨电车不用买票，火车也只有一等座才要买。', 'Luxemburg ist klein. Bus und Straßenbahn kosten hier nichts, und im Zug braucht man nur für die erste Klasse eine Fahrkarte.'), top: { name: T('克奈夫山', 'Kneiff'), m: 560 } },
  { id: 'be', shape: 'bel', level: 1, flag: '🇧🇪', tone: 1, name: T('比利时', 'Belgien'), labelAt: [4.6, 50.6], near: [5.1, 50.45],
    capital: { name: T('布鲁塞尔', 'Brüssel'), at: [4.352, 50.847], facts: T('欧盟的很多大楼在这里。最有名的铜像是一个撒尿的小男孩。', 'Hier arbeiten viele Leute für die Europäische Union. Berühmt ist die Figur eines pinkelnden Jungen.') },
    hello: { word: 'Hallo! Bonjour!', tag: 'fr-BE', lang: T('荷兰语和法语', 'Niederländisch und Französisch') },
    link: T('比利时的东边，紧挨着德国，那里的人也说德语。艾费尔山过了边界，就叫阿登山。', 'Ganz im Osten, an der deutschen Grenze, spricht man auch Deutsch. Hinter der Grenze heißt das Bergland Ardennen.'),
    fun: T('比利时的华夫饼、巧克力和薯条都很有名。蓝精灵也是比利时人画出来的。', 'Berühmt sind Waffeln, Schokolade und Pommes. Auch die Schlümpfe kommen aus Belgien.'), top: { name: T('博特朗日山', 'Botrange'), m: 694 } },
  { id: 'nl', shape: 'nld', level: 1, flag: '🇳🇱', tone: 2, name: T('荷兰', 'Niederlande'), labelAt: [5.6, 52.3], near: [5.7, 52.55],
    capital: { name: T('阿姆斯特丹', 'Amsterdam'), at: [4.900, 52.372], facts: T('城里有很多条小运河，到处都是自行车。', 'Eine Stadt voller Grachten und Fahrräder.') },
    hello: { word: 'Hallo!', tag: 'nl-NL', lang: T('荷兰语', 'Niederländisch') },
    link: T('莱茵河在荷兰分成好几条，最后流进北海。', 'In den Niederlanden teilt sich der Rhein in mehrere Arme und fließt in die Nordsee.'),
    fun: T('荷兰非常平，有些地方比海面还低。人们修了堤坝，用风车把水抽出去。', 'Das Land ist sehr flach, manche Orte liegen tiefer als das Meer. Deiche halten das Wasser ab, Windmühlen pumpten es weg.'), top: { name: T('瓦尔斯堡山（欧洲部分）', 'Vaalserberg (in Europa)'), m: 322 } },

  // ---------- down the Danube ----------
  { id: 'sk', shape: 'svk', level: 2, flag: '🇸🇰', tone: 5, name: T('斯洛伐克', 'Slowakei'), labelAt: [19.5, 48.7],
    capital: { name: T('布拉迪斯拉发', 'Bratislava'), at: [17.107, 48.149], facts: T('多瑙河边的首都，离维也纳很近。', 'Die Hauptstadt an der Donau liegt ganz nah bei Wien.') },
    hello: { word: 'Ahoj!', tag: 'sk-SK', lang: T('斯洛伐克语', 'Slowakisch') },
    link: T('多瑙河离开奥地利以后，就流到斯洛伐克。', 'Nach Österreich fließt die Donau in die Slowakei.'),
    fun: T('这里的塔特拉山又高又尖，山里住着棕熊。', 'In der hohen, spitzen Tatra leben Braunbären.'), top: { name: T('格尔拉赫峰', 'Gerlsdorfer Spitze'), m: 2655 } },
  { id: 'hu', shape: 'hun', level: 2, flag: '🇭🇺', tone: 4, name: T('匈牙利', 'Ungarn'), labelAt: [19.6, 46.95],
    capital: { name: T('布达佩斯', 'Budapest'), at: [19.040, 47.498], facts: T('多瑙河从中间流过：一边叫布达，一边叫佩斯。', 'Die Donau fließt mitten hindurch: Eine Seite heißt Buda, die andere Pest.') },
    hello: { word: 'Szia!', tag: 'hu-HU', lang: T('匈牙利语', 'Ungarisch') },
    link: T('多瑙河在这里拐了一个大弯，不往东，改往南流了。', 'Hier macht die Donau einen großen Knick und fließt nach Süden statt nach Osten.'),
    fun: T('魔方是匈牙利人鲁比克发明的。', 'Der Zauberwürfel wurde vom Ungarn Ernő Rubik erfunden.'), top: { name: T('凯凯什山', 'Kékes'), m: 1014 } },
  { id: 'hr', shape: 'hrv', level: 2, flag: '🇭🇷', tone: 1, name: T('克罗地亚', 'Kroatien'), labelAt: [16.3, 45.45],
    capital: { name: T('萨格勒布', 'Zagreb'), at: [15.982, 45.815], facts: T('在萨瓦河边。萨瓦河后来流进多瑙河。', 'Zagreb liegt an der Save, die später in die Donau fließt.') },
    hello: { word: 'Bok!', tag: 'hr-HR', lang: T('克罗地亚语', 'Kroatisch') },
    link: T('多瑙河是它东边的边界。德拉瓦河在这里流进多瑙河。', 'Im Osten ist die Donau die Grenze. Hier mündet die Drau in die Donau.'),
    fun: T('克罗地亚的海边有一千多个岛。', 'Vor der Küste liegen über tausend Inseln.'), top: { name: T('迪纳拉山', 'Dinara'), m: 1831 } },
  { id: 'rs', shape: 'srb', level: 2, flag: '🇷🇸', tone: 3, name: T('塞尔维亚', 'Serbien'), labelAt: [20.8, 44.1],
    capital: { name: T('贝尔格莱德', 'Belgrad'), at: [20.457, 44.818], facts: T('萨瓦河就在这里流进多瑙河。河口的高地上有一座老城堡。', 'Hier fließt die Save in die Donau. Oben über der Mündung steht eine alte Festung.') },
    hello: { word: 'Zdravo!', tag: 'sr-RS', lang: T('塞尔维亚语', 'Serbisch') },
    link: T('蒂萨河和萨瓦河都在塞尔维亚流进多瑙河，多瑙河变得好宽好宽。', 'Theiß und Save fließen in Serbien in die Donau. Da wird sie richtig breit.'),
    fun: T('多瑙河在这里穿过一个又窄又深的峡谷，叫铁门峡。', 'Hier zwängt sich die Donau durch eine enge, tiefe Schlucht: das Eiserne Tor.') },
  { id: 'ro', shape: 'rou', level: 2, flag: '🇷🇴', tone: 5, name: T('罗马尼亚', 'Rumänien'), labelAt: [24.8, 45.95],
    capital: { name: T('布加勒斯特', 'Bukarest'), at: [26.103, 44.427], facts: T('这里有世界上最大的大楼之一：议会宫。', 'Hier steht eines der größten Gebäude der Welt, der Parlamentspalast.') },
    hello: { word: 'Bună!', tag: 'ro-RO', lang: T('罗马尼亚语', 'Rumänisch') },
    link: T('从德国流过来的多瑙河，就在这里分成好几条，流进黑海。', 'Hier teilt sich die Donau, die aus Deutschland kommt, in mehrere Arme und fließt ins Schwarze Meer.'),
    fun: T('多瑙河的入海口像一把大扇子，里面住着很多鹈鹕。', 'Die Mündung sieht aus wie ein großer Fächer. Dort leben viele Pelikane.'), top: { name: T('摩尔多韦亚努峰', 'Moldoveanu'), m: 2544 } },
  { id: 'bg', shape: 'bgr', level: 2, flag: '🇧🇬', tone: 2, name: T('保加利亚', 'Bulgarien'), labelAt: [25.2, 42.65],
    capital: { name: T('索非亚', 'Sofia'), at: [23.322, 42.698], facts: T('城市旁边就是高高的维托沙山。', 'Gleich neben der Stadt steht der hohe Berg Witoscha.') },
    hello: { word: 'Здравей!', tag: 'bg-BG', lang: T('保加利亚语', 'Bulgarisch') },
    link: T('多瑙河是保加利亚和罗马尼亚的边界。', 'Die Donau ist die Grenze zwischen Bulgarien und Rumänien.'),
    fun: T('保加利亚有一个玫瑰谷，人们摘玫瑰花做香香的玫瑰油。', 'Im Rosental pflückt man Rosen und macht duftendes Rosenöl daraus.'), top: { name: T('穆萨拉峰', 'Musala'), m: 2925 } },
  { id: 'md', shape: 'mda', level: 2, flag: '🇲🇩', tone: 1, name: T('摩尔多瓦', 'Moldau (Land)'), labelAt: [28.6, 47.2],
    capital: { name: T('基希讷乌', 'Chișinău'), at: [28.858, 47.011] },
    hello: { word: 'Bună!', tag: 'ro-MD', lang: T('罗马尼亚语', 'Rumänisch') },
    link: T('多瑙河在摩尔多瓦只有大约六百米长，走路几分钟就走完了！', 'Nur etwa 600 Meter Donau-Ufer gehören zu Moldau. Das läuft man in ein paar Minuten!'),
    fun: T('这里的山坡上种着很多很多葡萄。', 'Auf den Hügeln wachsen sehr viele Weintrauben.') },
  { id: 'ua', shape: 'ukr', level: 2, flag: '🇺🇦', tone: 0, name: T('乌克兰', 'Ukraine'), labelAt: [31.3, 49.2],
    capital: { name: T('基辅', 'Kyjiw'), at: [30.523, 50.450], facts: T('第聂伯河边的城市，有很多金色圆顶的教堂。', 'Die Stadt am Dnipro hat viele Kirchen mit goldenen Kuppeln.') },
    hello: { word: 'Привіт!', tag: 'uk-UA', lang: T('乌克兰语', 'Ukrainisch') },
    link: T('多瑙河的最后一段，北边的那条支流就在乌克兰，然后流进黑海。', 'Der nördliche Arm der Donau gehört ganz am Ende zur Ukraine. Dann kommt das Schwarze Meer.'),
    fun: T('这里的田野非常大，夏天开满了向日葵。', 'Die Felder sind riesig. Im Sommer blühen dort Sonnenblumen.'), top: { name: T('戈维尔拉峰', 'Howerla'), m: 2061 } },

  // ---------- the Alps and the seas ----------
  { id: 'li', shape: 'lie', level: 2, flag: '🇱🇮', tone: 5, name: T('列支敦士登', 'Liechtenstein'), labelAt: [9.55, 47.15],
    capital: { name: T('瓦杜兹', 'Vaduz'), at: [9.521, 47.141], facts: T('山坡上有一座城堡，侯爵一家真的住在里面。', 'Am Hang steht ein Schloss, in dem die Fürstenfamilie wirklich wohnt.') },
    hello: { word: 'Hoi!', tag: 'de-CH', lang: T('德语', 'Deutsch') },
    link: T('年轻的莱茵河从它旁边流过，再流向博登湖。', 'Der junge Rhein fließt an seiner Grenze entlang zum Bodensee.'),
    fun: T('这是一个特别小的国家，夹在瑞士和奥地利中间。', 'Ein winziges Land zwischen der Schweiz und Österreich.'), top: { name: T('格劳峰', 'Grauspitz'), m: 2599 } },
  { id: 'it', shape: 'ita', level: 2, flag: '🇮🇹', tone: 2, name: T('意大利', 'Italien'), labelAt: [12.3, 43.3], near: [10.8, 45.7],
    capital: { name: T('罗马', 'Rom'), at: [12.483, 41.894], facts: T('古罗马人的城市，有巨大的斗兽场。', 'Die Stadt der alten Römer mit dem riesigen Kolosseum.') },
    hello: { word: 'Ciao!', tag: 'it-IT', lang: T('意大利语', 'Italienisch') },
    link: T('翻过阿尔卑斯山就是意大利。歌德也去过，还写了一本《意大利游记》。', 'Hinter den Alpen liegt Italien. Auch Goethe reiste dorthin und schrieb die „Italienische Reise“.'),
    fun: T('意大利的样子像一只长靴子。披萨就是从这里来的。', 'Italien sieht aus wie ein Stiefel. Und die Pizza kommt von hier.'), top: { name: T('勃朗峰', 'Mont Blanc'), m: 4807 } },
  { id: 'si', shape: 'svn', level: 2, flag: '🇸🇮', tone: 0, name: T('斯洛文尼亚', 'Slowenien'), labelAt: [14.9, 46.05],
    capital: { name: T('卢布尔雅那', 'Ljubljana'), at: [14.506, 46.051], facts: T('城里有一座龙桥，桥头站着绿色的龙。', 'Auf der Drachenbrücke sitzen grüne Drachen.') },
    hello: { word: 'Živjo!', tag: 'sl-SI', lang: T('斯洛文尼亚语', 'Slowenisch') },
    link: T('萨瓦河从这里的阿尔卑斯山流出来，一直流进多瑙河。', 'Die Save entspringt hier in den Alpen und fließt bis zur Donau.'),
    fun: T('最高的山特里格拉夫峰，就画在国旗上。', 'Der höchste Berg, der Triglav, ist sogar auf der Flagge.'), top: { name: T('特里格拉夫峰', 'Triglav'), m: 2864 } },
  { id: 'gb', shape: 'gbr', level: 2, flag: '🇬🇧', tone: 3, name: T('英国', 'Großbritannien'), labelAt: [-1.8, 53.2],
    capital: { name: T('伦敦', 'London'), at: [-0.128, 51.507], facts: T('泰晤士河边的城市，有大本钟和红色的双层巴士。', 'Die Stadt an der Themse mit Big Ben und roten Doppeldeckerbussen.') },
    hello: { word: 'Hello!', tag: 'en-GB', lang: T('英语', 'Englisch') },
    link: T('英国和德国隔着北海。很久很久以前，那里还是陆地，人们可以走过去。', 'Zwischen Großbritannien und Deutschland liegt die Nordsee. Vor sehr langer Zeit war dort Land, und man konnte hinüberlaufen.'),
    fun: T('现在有一条很长的海底隧道，火车可以从法国开到英国。', 'Heute fahren Züge durch einen langen Tunnel unter dem Meer von Frankreich hierher.'), top: { name: T('本尼维斯山', 'Ben Nevis'), m: 1345 } },
  { id: 'se', shape: 'swe', level: 2, flag: '🇸🇪', tone: 1, name: T('瑞典', 'Schweden'), labelAt: [15.0, 59.9], near: [14.4, 56.8],
    capital: { name: T('斯德哥尔摩', 'Stockholm'), at: [18.068, 59.329], facts: T('这座城市建在十四个岛上。', 'Die Stadt liegt auf vierzehn Inseln.') },
    hello: { word: 'Hej!', tag: 'sv-SE', lang: T('瑞典语', 'Schwedisch') },
    link: T('瑞典在波罗的海的对面。从德国坐大渡船就能过去，连汽车都能开上船。', 'Schweden liegt auf der anderen Seite der Ostsee. Große Fähren bringen Menschen und Autos hinüber.'),
    fun: T('《长袜子皮皮》的故事就是在瑞典写出来的。', '„Pippi Langstrumpf“ wurde in Schweden geschrieben.') },

  // ---------- the rest of Europe: one sentence each ----------
  { id: 'no', shape: 'nor', level: 3, flag: '🇳🇴', tone: 2, name: T('挪威', 'Norwegen'), labelAt: [9.3, 61.0], capital: { name: T('奥斯陆', 'Oslo'), at: [10.752, 59.914] }, hello: { word: 'Hei!', tag: 'nb-NO', lang: T('挪威语', 'Norwegisch') }, fun: T('海水伸进高山中间，变成长长的峡湾。', 'Das Meer reicht tief zwischen die Berge: Das sind die Fjorde.') },
  { id: 'fi', shape: 'fin', level: 3, flag: '🇫🇮', tone: 0, name: T('芬兰', 'Finnland'), labelAt: [25.8, 62.3], capital: { name: T('赫尔辛基', 'Helsinki'), at: [24.938, 60.170] }, hello: { word: 'Hei!', tag: 'fi-FI', lang: T('芬兰语', 'Finnisch') }, fun: T('芬兰有成千上万个湖。很多人说，圣诞老人就住在它的北边。', 'Finnland hat viele tausend Seen. Viele sagen, ganz im Norden wohnt der Weihnachtsmann.') },
  { id: 'is', shape: 'isl', level: 3, flag: '🇮🇸', tone: 3, name: T('冰岛', 'Island'), labelAt: [-18.7, 64.9], capital: { name: T('雷克雅未克', 'Reykjavík'), at: [-21.94, 64.147] }, hello: { word: 'Halló!', tag: 'is-IS', lang: T('冰岛语', 'Isländisch') }, fun: T('这个岛上又有冰川，又有火山。', 'Auf dieser Insel gibt es Gletscher und Vulkane.') },
  { id: 'ie', shape: 'irl', level: 3, flag: '🇮🇪', tone: 2, name: T('爱尔兰', 'Irland'), labelAt: [-8.0, 53.2], capital: { name: T('都柏林', 'Dublin'), at: [-6.26, 53.35] }, hello: { word: 'Dia duit!', tag: 'ga-IE', lang: T('爱尔兰语', 'Irisch') }, fun: T('这里常常下雨，草特别绿，所以叫“绿宝石岛”。', 'Es regnet oft, darum ist alles grün. Man nennt sie die Grüne Insel.') },
  { id: 'es', shape: 'esp', level: 3, flag: '🇪🇸', tone: 3, name: T('西班牙', 'Spanien'), labelAt: [-3.8, 39.6], capital: { name: T('马德里', 'Madrid'), at: [-3.704, 40.417] }, hello: { word: '¡Hola!', tag: 'es-ES', lang: T('西班牙语', 'Spanisch') }, fun: T('夏天很热，所以很多小商店中午关门休息，傍晚再开。', 'Im Sommer ist es heiß. Viele kleine Läden machen mittags zu und öffnen am späten Nachmittag wieder.') },
  { id: 'pt', shape: 'prt', level: 3, flag: '🇵🇹', tone: 1, name: T('葡萄牙', 'Portugal'), labelAt: [-8.1, 39.8], capital: { name: T('里斯本', 'Lissabon'), at: [-9.139, 38.722] }, hello: { word: 'Olá!', tag: 'pt-PT', lang: T('葡萄牙语', 'Portugiesisch') }, fun: T('以前，葡萄牙的船从这里出发，去发现远方的海路。', 'Von hier fuhren früher Schiffe los und suchten neue Wege über das Meer.') },
  { id: 'ad', shape: 'and', level: 3, flag: '🇦🇩', tone: 5, name: T('安道尔', 'Andorra'), labelAt: [1.6, 42.55], capital: { name: T('安道尔城', 'Andorra la Vella'), at: [1.521, 42.507] }, fun: T('比利牛斯山里的一个小小国家。', 'Ein kleines Land hoch in den Pyrenäen.') },
  { id: 'sm', shape: 'smr', level: 3, flag: '🇸🇲', tone: 4, name: T('圣马力诺', 'San Marino'), labelAt: [12.46, 43.94], capital: { name: T('圣马力诺市', 'San Marino (Stadt)'), at: [12.447, 43.936] }, fun: T('一个完全被意大利包围的小国家。', 'Ein winziges Land, rundherum liegt Italien.') },
  { id: 'mt', shape: 'mlt', level: 3, flag: '🇲🇹', tone: 4, name: T('马耳他', 'Malta'), labelAt: [14.4, 35.9], capital: { name: T('瓦莱塔', 'Valletta'), at: [14.514, 35.899] }, fun: T('地中海中间的小岛国。', 'Ein kleines Inselland mitten im Mittelmeer.') },
  { id: 'ba', shape: 'bih', level: 3, flag: '🇧🇦', tone: 4, name: T('波黑', 'Bosnien und Herzegowina'), labelAt: [17.8, 44.2], capital: { name: T('萨拉热窝', 'Sarajevo'), at: [18.413, 43.856] }, hello: { word: 'Zdravo!', tag: 'bs-BA', lang: T('波斯尼亚语', 'Bosnisch') }, fun: T('这里山很多。莫斯塔尔有一座高高的老石桥，夏天有人从桥上跳进河里。', 'Ein Land mit vielen Bergen. In Mostar springen im Sommer Leute von der hohen alten Brücke in den Fluss.') },
  { id: 'me', shape: 'mne', level: 3, flag: '🇲🇪', tone: 5, name: T('黑山', 'Montenegro'), labelAt: [19.25, 42.8], capital: { name: T('波德戈里察', 'Podgorica'), at: [19.263, 42.441] }, hello: { word: 'Zdravo!', tag: 'sr-ME', lang: T('黑山语', 'Montenegrinisch') }, fun: T('国名的意思就是“黑色的山”。', 'Der Name bedeutet „Schwarzer Berg“.') },
  { id: 'xk', shape: 'kos', level: 3, flag: '🇽🇰', tone: 0, name: T('科索沃', 'Kosovo'), labelAt: [20.9, 42.55], capital: { name: T('普里什蒂纳', 'Pristina'), at: [21.166, 42.663] }, hello: { word: 'Përshëndetje!', tag: 'sq-AL', lang: T('阿尔巴尼亚语', 'Albanisch') }, fun: T('一个很年轻的国家，2008 年才宣布独立。不是所有国家都承认它。', 'Ein junges Land, erst seit 2008 selbstständig. Nicht alle Staaten erkennen es an.') },
  { id: 'al', shape: 'alb', level: 3, flag: '🇦🇱', tone: 2, name: T('阿尔巴尼亚', 'Albanien'), labelAt: [20.0, 41.1], capital: { name: T('地拉那', 'Tirana'), at: [19.819, 41.328] }, hello: { word: 'Përshëndetje!', tag: 'sq-AL', lang: T('阿尔巴尼亚语', 'Albanisch') }, fun: T('国旗上有一只双头鹰。', 'Auf der Flagge ist ein Adler mit zwei Köpfen.') },
  { id: 'mk', shape: 'mkd', level: 3, flag: '🇲🇰', tone: 1, name: T('北马其顿', 'Nordmazedonien'), labelAt: [21.7, 41.6], capital: { name: T('斯科普里', 'Skopje'), at: [21.431, 41.996] }, hello: { word: 'Здраво!', tag: 'mk-MK', lang: T('马其顿语', 'Mazedonisch') }, fun: T('这里的奥赫里德湖，是欧洲最古老的湖之一。', 'Der Ohridsee ist einer der ältesten Seen Europas.') },
  { id: 'gr', shape: 'grc', level: 3, flag: '🇬🇷', tone: 0, name: T('希腊', 'Griechenland'), labelAt: [22.2, 39.4], capital: { name: T('雅典', 'Athen'), at: [23.728, 37.984] }, hello: { word: 'Γεια σου!', tag: 'el-GR', lang: T('希腊语', 'Griechisch') }, fun: T('两千多年前，奥运会就是从这里开始的。', 'Hier begannen vor über 2000 Jahren die Olympischen Spiele.') },
  { id: 'tr', shape: 'tur', level: 3, flag: '🇹🇷', tone: 3, name: T('土耳其', 'Türkei'), labelAt: [33.0, 39.2], capital: { name: T('安卡拉', 'Ankara'), at: [32.854, 39.920] }, hello: { word: 'Merhaba!', tag: 'tr-TR', lang: T('土耳其语', 'Türkisch') }, fun: T('在黑海的南边。大城市伊斯坦布尔一半在欧洲，一半在亚洲。', 'Südlich des Schwarzen Meeres. Istanbul liegt auf zwei Kontinenten: Europa und Asien.') },
  { id: 'cy', shape: 'cyp', level: 3, flag: '🇨🇾', tone: 4, name: T('塞浦路斯', 'Zypern'), labelAt: [33.2, 34.95], capital: { name: T('尼科西亚', 'Nikosia'), at: [33.365, 35.172] }, fun: T('地中海东边的一个大岛，国旗上画着这个岛的样子。', 'Eine große Insel im östlichen Mittelmeer. Ihre Form ist auf der Flagge.') },
  { id: 'lt', shape: 'ltu', level: 3, flag: '🇱🇹', tone: 5, name: T('立陶宛', 'Litauen'), labelAt: [23.8, 55.4], capital: { name: T('维尔纽斯', 'Vilnius'), at: [25.280, 54.687] }, hello: { word: 'Labas!', tag: 'lt-LT', lang: T('立陶宛语', 'Litauisch') }, fun: T('在波罗的海边，沙滩上能捡到金黄色的琥珀。', 'An der Ostsee. Am Strand findet man goldgelben Bernstein.') },
  { id: 'lv', shape: 'lva', level: 3, flag: '🇱🇻', tone: 3, name: T('拉脱维亚', 'Lettland'), labelAt: [25.3, 56.9], capital: { name: T('里加', 'Riga'), at: [24.106, 56.950] }, hello: { word: 'Sveiki!', tag: 'lv-LV', lang: T('拉脱维亚语', 'Lettisch') }, fun: T('首都里加以前和吕贝克一样，是汉萨同盟的商人城市。', 'Riga war wie Lübeck eine Hansestadt.') },
  { id: 'ee', shape: 'est', level: 3, flag: '🇪🇪', tone: 1, name: T('爱沙尼亚', 'Estland'), labelAt: [25.8, 58.8], capital: { name: T('塔林', 'Tallinn'), at: [24.754, 59.437] }, hello: { word: 'Tere!', tag: 'et-EE', lang: T('爱沙尼亚语', 'Estnisch') }, fun: T('首都塔林的老城有城墙和尖尖的塔，像童话书一样。', 'Tallinns Altstadt hat Mauern und spitze Türme wie im Märchenbuch.') },
  { id: 'by', shape: 'blr', level: 3, flag: '🇧🇾', tone: 2, name: T('白俄罗斯', 'Belarus'), labelAt: [28.0, 53.4], capital: { name: T('明斯克', 'Minsk'), at: [27.562, 53.904] }, hello: { word: 'Прывітанне!', tag: 'be-BY', lang: T('白俄罗斯语', 'Belarussisch') }, fun: T('在古老的大森林里，住着欧洲野牛。', 'In einem uralten Wald leben Wisente, die wilden Rinder Europas.') },
  { id: 'ru', shape: 'rus', level: 3, flag: '🇷🇺', tone: 4, name: T('俄罗斯', 'Russland'), labelAt: [38.5, 55.0], capital: { name: T('莫斯科', 'Moskau'), at: [37.617, 55.756] }, hello: { word: 'Привет!', tag: 'ru-RU', lang: T('俄语', 'Russisch') }, fun: T('世界上最大的国家，从欧洲一直到亚洲的最东边。', 'Das größte Land der Welt. Es reicht von Europa bis ans Ende Asiens.') },
  { id: 'ge', shape: 'geo', level: 3, flag: '🇬🇪', tone: 5, name: T('格鲁吉亚', 'Georgien'), labelAt: [43.6, 42.15], capital: { name: T('第比利斯', 'Tiflis'), at: [44.801, 41.694] }, hello: { word: 'გამარჯობა!', tag: 'ka-GE', lang: T('格鲁吉亚语', 'Georgisch') }, fun: T('在黑海的最东边，后面是高高的高加索山。', 'Ganz im Osten des Schwarzen Meeres, dahinter der hohe Kaukasus.') },
];

/** Germany itself, for when the map is zoomed out so far that its states are too small to tap. */
export const GERMANY: Country = { id: 'de', shape: 'deu', level: 1, flag: '🇩🇪', tone: 0, name: T('德国', 'Deutschland'), labelAt: [10.2, 51.2],
  capital: { name: T('柏林', 'Berlin'), at: [13.405, 52.520] }, hello: { word: 'Hallo!', tag: 'de-DE', lang: T('德语', 'Deutsch') },
  link: T('德国在欧洲的中间，有九个邻国：丹麦、波兰、捷克、奥地利、瑞士、法国、卢森堡、比利时和荷兰。', 'Deutschland liegt mitten in Europa und hat neun Nachbarn: Dänemark, Polen, Tschechien, Österreich, die Schweiz, Frankreich, Luxemburg, Belgien und die Niederlande.'),
  fun: T('我们的旅行就在这里！放大地图，就能看到我们的路。', 'Hier ist unsere Reise! Zoome hinein, dann siehst du unseren Weg.'), top: { name: T('祖格峰', 'Zugspitze'), m: 2962 } };

export interface Sea { id: string; name: Bi; icon: string; at: LonLat; spots?: LonLat[]; minZ: number; facts: Bi; lake?: true }
export const SEAS: Sea[] = [
  { id: 'nordsee', name: T('北海', 'Nordsee'), icon: '🌊', at: [4.6, 54.9], spots: [[2, 57], [7.4, 54.3], [3, 53]], minZ: 0, facts: T('德国的西北边。莱茵河、易北河和威悉河都流进这里。海水每天涨两次、退两次，退潮时可以在海底的泥滩上走路。', 'Im Nordwesten Deutschlands. Rhein, Elbe und Weser fließen hier hinein. Zweimal am Tag kommt und geht das Wasser. Bei Ebbe kann man auf dem Meeresboden laufen, dem Watt.') },
  { id: 'ostsee', name: T('波罗的海', 'Ostsee'), icon: '🌊', at: [17.2, 55.5], spots: [[11.5, 54.4], [19.5, 57.5], [20, 60], [24, 59.6]], minZ: 0, facts: T('德国的东北边。奥得河和维斯瓦河流进这里。很多大河带来淡水，所以它的水没有北海那么咸。', 'Im Nordosten Deutschlands. Oder und Weichsel fließen hier hinein. Weil viele Flüsse Süßwasser bringen, ist sie weniger salzig als die Nordsee.') },
  { id: 'schwarzes-meer', name: T('黑海', 'Schwarzes Meer'), icon: '🌊', at: [33.6, 43.4], spots: [[30.5, 44], [38, 42.5]], minZ: 0, facts: T('多瑙河的终点！从德国黑森林流出来的水，走了两千八百多公里，流到这里。黑海旁边有六个国家：罗马尼亚、保加利亚、土耳其、格鲁吉亚、俄罗斯和乌克兰。', 'Das Ziel der Donau! Das Wasser aus dem Schwarzwald ist über 2800 Kilometer gereist. Sechs Länder liegen am Schwarzen Meer: Rumänien, Bulgarien, die Türkei, Georgien, Russland und die Ukraine.') },
  { id: 'mittelmeer', name: T('地中海', 'Mittelmeer'), icon: '🌊', at: [6.4, 40.6], spots: [[18.5, 36.5], [28, 34.5], [0, 37.5], [12, 39.5]], minZ: 0, facts: T('在阿尔卑斯山的南边，水很暖和。罗讷河从瑞士流到这里。黑海的水，也经过一条窄窄的海峡流进地中海。', 'Südlich der Alpen, mit warmem Wasser. Die Rhone fließt von der Schweiz hierher. Auch das Schwarze Meer ist durch eine schmale Meerenge mit dem Mittelmeer verbunden.') },
  { id: 'adria', name: T('亚得里亚海', 'Adria'), icon: '🌊', at: [15.4, 42.9], spots: [[13, 44.8], [18.3, 41.4]], minZ: 0.3, facts: T('意大利和克罗地亚中间的一条长长的海，是地中海的一部分。威尼斯就在它的北边。', 'Ein langer Arm des Mittelmeers zwischen Italien und Kroatien. Im Norden liegt Venedig.') },
  { id: 'aegaeis', name: T('爱琴海', 'Ägäis'), icon: '🌊', at: [25.0, 38.7], minZ: 0.45, facts: T('希腊和土耳其中间的海，里面有很多很多小岛。', 'Das Meer zwischen Griechenland und der Türkei, voller kleiner Inseln.') },
  { id: 'atlantik', name: T('大西洋', 'Atlantik'), icon: '🌊', at: [-10.5, 47.5], spots: [[-15, 55], [-14, 40], [-5, 45.5], [-5, 62]], minZ: 0, facts: T('欧洲西边的大海洋。一直往西开船，就到美洲了。', 'Der große Ozean im Westen. Fährt man immer weiter, kommt man nach Amerika.') },
  { id: 'aermelkanal', name: T('英吉利海峡', 'Ärmelkanal'), icon: '🌊', at: [-1.6, 50.15], minZ: 0.45, facts: T('英国和法国中间窄窄的海。塞纳河流进这里。德语的名字意思是“袖子海峡”，因为它的样子像一只袖子。', 'Das schmale Meer zwischen England und Frankreich. Die Seine fließt hinein. Er heißt so, weil er wie ein Ärmel aussieht.') },
  { id: 'bodensee', lake: true, name: T('博登湖', 'Bodensee'), icon: '💧', at: [9.38, 47.62], minZ: 1.2, facts: T('德国最大的湖，德国、奥地利和瑞士一起围着它。莱茵河从一头流进来，从另一头流出去。', 'Der größte See Deutschlands. Auch Österreich und die Schweiz liegen am Ufer. Der Rhein fließt hinein und wieder heraus.') },
  { id: 'genfer-see', lake: true, name: T('日内瓦湖', 'Genfer See'), icon: '💧', at: [6.5, 46.43], minZ: 1.0, facts: T('瑞士和法国中间的大湖，样子像一个月牙。罗讷河从湖里流过。', 'Ein großer See zwischen der Schweiz und Frankreich, geformt wie ein Halbmond. Die Rhone fließt hindurch.') },
  { id: 'plattensee', lake: true, name: T('巴拉顿湖', 'Plattensee'), icon: '💧', at: [17.8, 46.85], minZ: 0.8, facts: T('匈牙利的大湖，又长又浅，夏天很多人来游泳。', 'Ein langer, flacher See in Ungarn. Im Sommer baden hier viele Menschen.') },
];
export const seaByName = (b?: Bi) => SEAS.find((s) => s.name.zh === b?.zh);

export interface FarRiver { id: string; name: Bi; big?: true; countries: string[]; flow: RiverFlow }
const R = (id: string, zh: string, de: string, countries: string, mouth: LonLat, to: { into?: string; sea?: Bi }, szh: string, sde: string, big?: true): FarRiver =>
  ({ id, name: T(zh, de), big, countries: countries.split(' '), flow: { mouth, ...to, at: to.into ? mouth : undefined, story: T(szh, sde) } });
const NORDSEE = T('北海', 'Nordsee'), OSTSEE = T('波罗的海', 'Ostsee'), SCHWARZ = T('黑海', 'Schwarzes Meer'), MITTEL = T('地中海', 'Mittelmeer'), ADRIA = T('亚得里亚海', 'Adria'), ATLANTIK = T('大西洋', 'Atlantik'), KANAL = T('英吉利海峡', 'Ärmelkanal');

/** Rivers that the German map does not have. */
export const FAR_RIVERS: FarRiver[] = [
  // to the Elbe, the Oder and the Rhine
  R('moldau', '伏尔塔瓦河', 'Moldau', 'cz', [14.473, 50.343], { into: 'elbe' }, '伏尔塔瓦河流过布拉格，再流进易北河。斯美塔那给它写了一首很有名的曲子。', 'Die Moldau fließt durch Prag und dann in die Elbe. Smetana hat über sie ein berühmtes Musikstück geschrieben.', true),
  R('eger', '奥赫热河', 'Eger', 'de cz', [14.13, 50.535], { into: 'elbe' }, '它从德国的菲希特尔山流出来，流进捷克，再流进易北河。', 'Sie entspringt im Fichtelgebirge in Deutschland, fließt nach Tschechien und dort in die Elbe.'),
  R('neisse', '尼斯河', 'Neiße', 'cz pl de', [14.761, 52.077], { into: 'oder' }, '尼斯河是德国和波兰的边界，流进奥得河。', 'Die Neiße ist die Grenze zwischen Deutschland und Polen und fließt in die Oder.'),
  R('warthe', '瓦尔塔河', 'Warthe', 'pl', [14.644, 52.577], { into: 'oder' }, '波兰的一条长河，在德国边界流进奥得河。', 'Ein langer Fluss in Polen. Er mündet an der deutschen Grenze in die Oder.', true),
  R('aare', '阿勒河', 'Aare', 'ch', [8.24, 47.6], { into: 'rhein' }, '阿勒河流过伯尔尼，在德国边界流进莱茵河。', 'Die Aare fließt durch Bern und mündet an der deutschen Grenze in den Rhein.'),
  // to the Danube
  R('salzach', '萨尔察赫河', 'Salzach', 'at de', [12.931, 48.212], { into: 'inn' }, '它流过莫扎特的家乡萨尔茨堡，后来是德国和奥地利的边界，流进因河。以前船在这条河上运盐。', 'Sie fließt durch Salzburg, die Stadt Mozarts, ist dann die Grenze zu Deutschland und mündet in den Inn. Früher fuhren hier Schiffe mit Salz.'),
  R('enns', '恩斯河', 'Enns', 'at', [14.487, 48.225], { into: 'donau' }, '奥地利山里的一条河，流进多瑙河。', 'Ein Fluss aus den österreichischen Bergen, der in die Donau fließt.'),
  R('march', '摩拉瓦河', 'March', 'cz sk at', [16.974, 48.177], { into: 'donau' }, '它从捷克来，在布拉迪斯拉发旁边流进多瑙河。', 'Sie kommt aus Tschechien und mündet bei Bratislava in die Donau.'),
  R('waag', '瓦赫河', 'Waag', 'sk', [18.14, 47.761], { into: 'donau' }, '斯洛伐克最长的河，流进多瑙河。', 'Der längste Fluss der Slowakei. Er fließt in die Donau.'),
  R('raab', '拉包河', 'Raab', 'at hu', [17.631, 47.697], { into: 'donau' }, '它从奥地利流到匈牙利，在杰尔流进多瑙河。', 'Sie fließt von Österreich nach Ungarn und bei Győr in die Donau.'),
  R('drau', '德拉瓦河', 'Drau', 'it at si hr hu', [18.928, 45.553], { into: 'donau' }, '它从阿尔卑斯山流出来，一路往东，流进多瑙河。', 'Sie kommt aus den Alpen, fließt nach Osten und mündet in die Donau.', true),
  R('mur', '穆尔河', 'Mur', 'at si hu hr', [16.878, 46.314], { into: 'drau' }, '它流过奥地利的格拉茨，流进德拉瓦河，再流进多瑙河。', 'Sie fließt durch Graz in Österreich, dann in die Drau und mit ihr in die Donau.'),
  R('theiss', '蒂萨河', 'Theiß', 'ua ro hu sk rs', [20.278, 45.142], { into: 'donau' }, '它从喀尔巴阡山来，是多瑙河最长的支流。', 'Sie kommt aus den Karpaten und ist der längste Nebenfluss der Donau.', true),
  R('save', '萨瓦河', 'Save', 'si hr ba rs', [20.447, 44.832], { into: 'donau' }, '它从斯洛文尼亚的阿尔卑斯山来，在贝尔格莱德流进多瑙河。', 'Sie kommt aus den Alpen in Slowenien und mündet in Belgrad in die Donau.', true),
  R('alt', '奥尔特河', 'Alt (Olt)', 'ro', [24.774, 43.741], { into: 'donau' }, '罗马尼亚的一条河，穿过高高的喀尔巴阡山，流进多瑙河。', 'Ein Fluss in Rumänien. Er bricht durch die hohen Karpaten und fließt in die Donau.'),
  R('sereth', '锡雷特河', 'Sereth', 'ua ro', [27.97, 45.401], { into: 'donau' }, '它从喀尔巴阡山来，在黑海前面不远的地方流进多瑙河。', 'Er kommt aus den Karpaten und mündet kurz vor dem Schwarzen Meer in die Donau.'),
  R('pruth', '普鲁特河', 'Pruth', 'ua ro md', [28.212, 45.45], { into: 'donau' }, '它是罗马尼亚和摩尔多瓦的边界，是多瑙河最后一条大支流。', 'Er ist die Grenze zwischen Rumänien und Moldau und der letzte große Nebenfluss der Donau.'),
  // other great rivers around
  R('maas', '马斯河', 'Maas', 'fr be nl', [4.812, 51.713], { sea: NORDSEE }, '它从法国来，流过比利时和荷兰，和莱茵河一起流进北海。', 'Sie kommt aus Frankreich, fließt durch Belgien und die Niederlande und mündet neben dem Rhein in die Nordsee.', true),
  R('schelde', '斯海尔德河', 'Schelde', 'fr be nl', [4.395, 51.234], { sea: NORDSEE }, '它流过比利时的大港口安特卫普，流进北海。', 'Sie fließt an der großen Hafenstadt Antwerpen vorbei in die Nordsee.'),
  R('themse', '泰晤士河', 'Themse', 'gb', [0.385, 51.453], { sea: NORDSEE }, '它流过伦敦，也流进北海，和莱茵河流进同一片海。', 'Sie fließt durch London und in die Nordsee, in dasselbe Meer wie der Rhein.'),
  R('weichsel', '维斯瓦河', 'Weichsel', 'pl', [18.946, 54.327], { sea: OSTSEE }, '波兰最长的河，流过克拉科夫和华沙，流进波罗的海。', 'Der längste Fluss Polens. Er fließt durch Krakau und Warschau in die Ostsee.', true),
  R('memel', '涅曼河', 'Memel', 'by lt ru', [21.349, 55.288], { sea: OSTSEE }, '它从白俄罗斯流到立陶宛，流进波罗的海。', 'Sie fließt von Belarus nach Litauen und in die Ostsee.'),
  R('rhone', '罗讷河', 'Rhone', 'ch fr', [4.695, 43.579], { sea: MITTEL }, '它和莱茵河都从瑞士的山里来，离得很近，可是莱茵河往北，它往南，流进地中海。', 'Rhone und Rhein entspringen nah beieinander in den Schweizer Bergen. Der Rhein fließt nach Norden, die Rhone nach Süden ins Mittelmeer.', true),
  R('saone', '索恩河', 'Saône', 'fr', [4.824, 45.745], { into: 'rhone' }, '它从孚日山旁边来，在里昂流进罗讷河。', 'Sie entspringt neben den Vogesen und fließt in Lyon in die Rhone.'),
  R('seine', '塞纳河', 'Seine', 'fr', [0.493, 49.494], { sea: KANAL }, '它从巴黎中间流过，流进英吉利海峡。', 'Sie fließt mitten durch Paris und in den Ärmelkanal.', true),
  R('loire', '卢瓦尔河', 'Loire', 'fr', [-1.735, 47.211], { sea: ATLANTIK }, '法国最长的河，河边有很多漂亮的城堡，流进大西洋。', 'Der längste Fluss Frankreichs, mit vielen schönen Schlössern am Ufer. Er fließt in den Atlantik.', true),
  R('garonne', '加龙河', 'Garonne', 'es fr', [-0.567, 44.839], { sea: ATLANTIK }, '它从比利牛斯山来，流过波尔多，流进大西洋。', 'Sie kommt aus den Pyrenäen, fließt durch Bordeaux und in den Atlantik.'),
  R('ebro', '埃布罗河', 'Ebro', 'es', [0.795, 40.708], { sea: MITTEL }, '西班牙的大河，流进地中海。', 'Ein großer Fluss in Spanien, der ins Mittelmeer fließt.'),
  R('po', '波河', 'Po', 'it', [12.534, 44.97], { sea: ADRIA }, '意大利最长的河，从阿尔卑斯山流到亚得里亚海。', 'Der längste Fluss Italiens. Er fließt von den Alpen in die Adria.', true),
  R('etsch', '阿迪杰河', 'Etsch', 'it', [12.321, 45.165], { sea: ADRIA }, '它从阿尔卑斯山来，流过维罗纳，流进亚得里亚海。', 'Sie kommt aus den Alpen, fließt durch Verona und in die Adria.'),
  R('tiber', '台伯河', 'Tiber', 'it', [12.232, 41.742], { sea: MITTEL }, '它流过罗马，流进地中海。', 'Er fließt durch Rom und ins Mittelmeer.'),
  R('dnister', '德涅斯特河', 'Dnister', 'ua md', [30.478, 46.101], { sea: SCHWARZ }, '它从喀尔巴阡山来，和多瑙河一样流进黑海。', 'Er kommt aus den Karpaten und fließt wie die Donau ins Schwarze Meer.'),
  R('dnipro', '第聂伯河', 'Dnipro', 'ru by ua', [32.646, 46.65], { sea: SCHWARZ }, '一条很长的大河，流过基辅，也流进黑海。', 'Ein sehr langer Fluss. Er fließt durch Kyjiw und auch ins Schwarze Meer.', true),
];
/** Countries along the rivers of the German map, source → mouth. */
export const RIVER_COUNTRIES: Record<string, string[]> = {
  donau: ['de', 'at', 'sk', 'hu', 'hr', 'rs', 'bg', 'ro', 'md', 'ua'],
  rhein: ['ch', 'li', 'at', 'de', 'fr', 'nl'], elbe: ['cz', 'de'], oder: ['cz', 'pl', 'de'],
  mosel: ['fr', 'lu', 'de'], saar: ['fr', 'de'], inn: ['ch', 'at', 'de'],
  ...Object.fromEntries(FAR_RIVERS.map((r) => [r.id, r.countries])),
};
export const countryById = (id: string) => (id === 'de' ? GERMANY : COUNTRIES.find((c) => c.id === id));

export interface FarMountain { id: string; name: Bi; ridge: LonLat[]; facts: Bi; big?: true }
export const FAR_MOUNTAINS: FarMountain[] = [
  { id: 'alpenbogen', big: true, name: T('阿尔卑斯山（整条）', 'Die ganzen Alpen'), ridge: [[7.2, 44.15], [6.9, 44.7], [7.0, 45.3], [7.0, 45.85], [7.8, 45.98], [8.5, 46.45], [9.5, 46.45], [10.5, 46.85], [11.6, 47.0], [12.7, 47.08], [13.7, 47.2], [14.6, 47.45], [15.5, 47.65]], facts: T('欧洲中间最高的山脉，像一个大弯弓，穿过法国、瑞士、意大利、奥地利和斯洛文尼亚，德国只有北边一小条。莱茵河、罗讷河、波河和因河都从这里出来。', 'Das höchste Gebirge mitten in Europa: ein großer Bogen durch Frankreich, die Schweiz, Italien, Österreich und Slowenien. Deutschland hat nur einen schmalen Rand im Norden. Rhein, Rhone, Po und Inn kommen von hier.') },
  { id: 'vogesen', name: T('孚日山', 'Vogesen'), ridge: [[6.9, 47.83], [7.03, 48.1], [7.12, 48.35], [7.2, 48.6]], facts: T('它和黑森林像一对双胞胎，中间隔着莱茵河。摩泽尔河和萨尔河从这里出来。', 'Der Zwilling des Schwarzwalds auf der anderen Seite des Rheins. Mosel und Saar entspringen hier.') },
  { id: 'jura', name: T('汝拉山', 'Jura'), ridge: [[5.75, 46.2], [6.2, 46.65], [6.75, 47.0], [7.4, 47.3]], facts: T('法国和瑞士的边界山。“侏罗纪”这个名字就是从它来的，恐龙时代的石头！', 'Das Gebirge an der Grenze von Frankreich und der Schweiz. Nach ihm heißt die Jurazeit, eine Zeit der Dinosaurier!') },
  { id: 'ardennen', name: T('阿登山', 'Ardennen'), ridge: [[4.9, 49.9], [5.5, 50.1], [6.0, 50.35]], facts: T('比利时和卢森堡的森林山地，和德国的艾费尔山连在一起。', 'Waldiges Bergland in Belgien und Luxemburg. Es geht in die deutsche Eifel über.') },
  { id: 'riesengebirge', name: T('巨人山', 'Riesengebirge'), ridge: [[15.3, 50.85], [15.6, 50.77], [15.9, 50.72]], facts: T('捷克和波兰的边界山，易北河从这里出来。传说山神“数萝卜的吕贝察尔”住在这里。', 'An der Grenze von Tschechien und Polen. Hier entspringt die Elbe. In der Sage wohnt hier der Berggeist Rübezahl.') },
  { id: 'karpaten', big: true, name: T('喀尔巴阡山', 'Karpaten'), ridge: [[17.3, 48.5], [18.8, 49.3], [20.1, 49.2], [22.0, 49.1], [23.8, 48.45], [24.9, 47.6], [25.6, 46.8], [26.2, 45.8], [25.4, 45.5], [24.0, 45.55], [22.7, 45.2]], facts: T('像一个大大的反写的 C，围着匈牙利的平原。山里有棕熊、狼和猞猁。', 'Ein großer Bogen um die ungarische Ebene. Hier leben Braunbären, Wölfe und Luchse.') },
  { id: 'dinariden', name: T('迪纳拉山', 'Dinarisches Gebirge'), ridge: [[14.5, 45.45], [15.6, 44.6], [16.8, 43.95], [18.2, 43.4], [19.4, 42.75]], facts: T('沿着亚得里亚海的一长条山，里面有很多岩洞。', 'Eine lange Bergkette an der Adria mit vielen Höhlen.') },
  { id: 'balkan', name: T('巴尔干山', 'Balkangebirge'), ridge: [[22.8, 43.3], [24.0, 42.85], [25.3, 42.72], [26.6, 42.82]], facts: T('横穿保加利亚的山。整个巴尔干半岛都是用它起的名字。', 'Das Gebirge quer durch Bulgarien. Nach ihm heißt die ganze Balkanhalbinsel.') },
  { id: 'apennin', name: T('亚平宁山', 'Apennin'), ridge: [[8.6, 44.5], [10.2, 44.3], [11.6, 43.95], [13.1, 42.9], [14.2, 41.8], [15.6, 40.5], [16.3, 39.3]], facts: T('意大利这只“靴子”的脊梁骨。', 'Das Rückgrat des italienischen Stiefels.') },
  { id: 'zentralmassiv', name: T('中央高原', 'Zentralmassiv'), ridge: [[2.9, 45.8], [2.8, 45.2], [3.4, 44.7], [3.8, 44.2]], facts: T('法国中间的老火山。卢瓦尔河从这里出来。', 'Alte Vulkane mitten in Frankreich. Hier entspringt die Loire.') },
  { id: 'pyrenaeen', name: T('比利牛斯山', 'Pyrenäen'), ridge: [[-1.4, 43.05], [-0.2, 42.8], [0.8, 42.65], [2.3, 42.45]], facts: T('法国和西班牙中间的高山，像一堵墙。', 'Hohe Berge wie eine Mauer zwischen Frankreich und Spanien.') },
  { id: 'skanden', name: T('斯堪的纳维亚山脉', 'Skanden'), ridge: [[7.3, 59.8], [8.3, 61.4], [11.5, 63.0], [14.0, 65.0], [17.5, 68.0]], facts: T('挪威和瑞典的长长的山脉。', 'Die lange Bergkette in Norwegen und Schweden.') },
  { id: 'kaukasus', name: T('高加索山', 'Kaukasus'), ridge: [[39.5, 43.9], [41.5, 43.4], [43.5, 42.9], [45.5, 42.4]], facts: T('在黑海的东边，在欧洲和亚洲的边上，比阿尔卑斯山还高。', 'Östlich des Schwarzen Meeres, am Rand von Europa und Asien. Höher als die Alpen!') },
];
export interface FarPeak { id: string; name: Bi; at: LonLat; m: number; icon?: string; fun?: Bi }
export const FAR_PEAKS: FarPeak[] = [
  { id: 'mont-blanc', name: T('勃朗峰', 'Mont Blanc'), at: [6.865, 45.833], m: 4807, fun: T('阿尔卑斯山最高的山。山顶盖着厚厚的雪，所以每次量，高度都有一点点不一样。', 'Der höchste Berg der Alpen. Oben liegt dicker Schnee, darum ist er bei jeder Messung ein bisschen anders hoch.') },
  { id: 'matterhorn', name: T('马特洪峰', 'Matterhorn'), at: [7.658, 45.976], m: 4478, fun: T('尖尖的，像一座金字塔。', 'Spitz wie eine Pyramide.') },
  { id: 'grossglockner', name: T('大格洛克纳山', 'Großglockner'), at: [12.694, 47.074], m: 3798, fun: T('奥地利最高的山。', 'Der höchste Berg Österreichs.') },
  { id: 'triglav', name: T('特里格拉夫峰', 'Triglav'), at: [13.837, 46.378], m: 2864, fun: T('斯洛文尼亚最高的山，画在国旗上。', 'Der höchste Berg Sloweniens. Er ist auf der Flagge.') },
  { id: 'schneekoppe', name: T('斯涅日卡山', 'Schneekoppe'), at: [15.740, 50.736], m: 1603, fun: T('捷克最高的山，易北河的源头就在附近。', 'Der höchste Berg Tschechiens. In der Nähe entspringt die Elbe.') },
  { id: 'gerlsdorfer', name: T('格尔拉赫峰', 'Gerlsdorfer Spitze'), at: [20.134, 49.164], m: 2655, fun: T('喀尔巴阡山最高的山。', 'Der höchste Berg der Karpaten.') },
  { id: 'musala', name: T('穆萨拉峰', 'Musala'), at: [23.585, 42.179], m: 2925, fun: T('保加利亚最高的山。', 'Der höchste Berg Bulgariens.') },
  { id: 'vesuv', icon: '🌋', name: T('维苏威火山', 'Vesuv'), at: [14.426, 40.822], m: 1281, fun: T('快两千年前，它突然喷发，把庞贝城埋在火山灰下面。', 'Vor fast 2000 Jahren brach er aus und begrub die Stadt Pompeji unter Asche.') },
  { id: 'elbrus', name: T('厄尔布鲁士山', 'Elbrus'), at: [42.438, 43.352], m: 5642, fun: T('高加索山最高的山，比勃朗峰还高。', 'Der höchste Berg im Kaukasus, höher als der Mont Blanc.') },
];
