// Photo treasure hunt ("寻宝线索"), agreed with the family on 2026-12-23.
//
// At each main stop Besi reads a clue aloud. The child finds the real place
// (outdoors or inside a museum), takes a photo, and the AI checks the photo
// against `lookFor`. A found clue lights up; enough clues bring a book page
// back, and the photos are glued into that page of the travel book.
//
// Still open with the family: how many clues per page. Current proposal:
// 3 clues per page, any 2 bring the page back (`PAGE_NEEDS`).
//
// Rules:
// - The child can't read: `clue` is spoken, `picture` is the emoji/art shown.
// - A museum clue always has an outdoor `backup`, in case it is closed.
// - Opening days are for the dates we are there; `checkOpen` = confirm before going.
// - If the AI isn't sure, or there is no signal, a parent can approve the photo.
// - Museums: no flash, and only where taking photos is allowed (Besi says so).
import type { Bi } from './types';

const T = (zh: string, de: string): Bi => ({ zh, de });

export type ClueKind = 'outdoor' | 'museum';

export interface Clue {
  id: string;              // 'clue:ch1:tower'
  chapter: number;         // which book page this clue belongs to (trip.ts chapter)
  place: string;           // content id: 'poi:…' or 'city:…'
  kind: ClueKind;
  picture: string;         // emoji shown on the clue card (kids can't read)
  clue: Bi;                // what Besi says, short, a riddle a 6-year-old can solve
  lookFor: Bi;             // for the AI photo check (and for parents): what must be in the photo
  found: Bi;               // what Besi says when the photo is accepted (story + one question)
  date: string;            // day we plan to be there (YYYY-MM-DD)
  checkOpen?: Bi;          // museum: what to check before going
  backup?: string;         // id of an outdoor clue to use instead
  bonus?: boolean;         // on the way, not counted in PAGE_NEEDS but lights a star
}

export const PAGE_NEEDS = 2;   // proposal: 2 of 3 clues bring the page back

export const PAGES: Record<number, Bi> = {
  1: T('发明之页', 'Seite der Erfindungen'),
  2: T('力量之页', 'Seite der Kraft'),
  3: T('童话之页', 'Seite der Märchen'),
  4: T('好奇之页', 'Seite der Neugier'),
  5: T('诗之页', 'Seite der Dichtung'),
};

export const CLUES: Clue[] = [
  // Page 1 · Stuttgart, 12/25 (Christmas Day: most museums closed, so outdoor clues)
  { id: 'clue:ch1:muenster', chapter: 1, place: 'poi:ulmer-muenster', kind: 'outdoor', picture: '⛪', date: '2026-12-25',
    clue: T('路上找一座教堂，它的尖塔是全世界最高的。', 'Finde auf dem Weg die Kirche mit dem höchsten Turm der Welt.'),
    lookFor: T('乌尔姆大教堂的高尖塔', 'der hohe Turm des Ulmer Münsters'),
    found: T('找到了！161 米，比 50 层楼还高。你猜要爬多少级台阶？768 级！', 'Gefunden! 161 Meter. Rate mal, wie viele Stufen? 768!') },
  { id: 'clue:ch1:tower', chapter: 1, place: 'poi:fernsehturm-stuttgart', kind: 'outdoor', picture: '📡', date: '2026-12-25',
    clue: T('找一根插在山上的大针，它能把电视画面送到每家每户。', 'Finde die große Nadel auf dem Berg, die Fernsehbilder in alle Häuser schickt.'),
    lookFor: T('斯图加特电视塔（细高的水泥塔，顶上有圆盘）', 'der Stuttgarter Fernsehturm'),
    found: T('这是世界上第一座这样的电视塔！后来全世界都学它。', 'Das war der erste Fernsehturm dieser Art. Die ganze Welt hat ihn nachgebaut.') },
  { id: 'clue:ch1:star', chapter: 1, place: 'poi:mercedes-stern-hbf', kind: 'outdoor', picture: '⭐', date: '2026-12-25',
    clue: T('在高高的塔顶找一颗会转的星星。', 'Finde den Stern, der sich oben auf einem Turm dreht.'),
    lookFor: T('斯图加特火车站塔顶的奔驰星', 'der Mercedes-Stern auf dem Bahnhofsturm'),
    found: T('这是奔驰汽车的星星。世界上第一辆汽车就是在斯图加特旁边发明的。', 'Der Mercedes-Stern. Das erste Auto der Welt wurde hier in der Nähe erfunden.') },
  { id: 'clue:ch1:museum', chapter: 1, place: 'poi:mercedes-museum', kind: 'museum', picture: '🚗', date: '2026-12-25', backup: 'clue:ch1:star',
    clue: T('找一辆只有三个轮子的汽车。', 'Finde ein Auto mit nur drei Rädern.'),
    lookFor: T('1886 年的奔驰专利汽车（三轮）', 'der Benz Patent-Motorwagen von 1886'),
    found: T('这就是世界上第一辆汽车！它跑得比自行车还慢。', 'Das erste Auto der Welt! Es fuhr langsamer als ein Fahrrad.'),
    checkOpen: T('12/25 圣诞节很可能闭馆，出发前查官网。', 'Am 25.12. wahrscheinlich geschlossen, vorher prüfen.') },

  // On the way · Deutsches Eck, 12/26 (bonus star)
  { id: 'clue:eck', chapter: 2, place: 'poi:deutsches-eck', kind: 'outdoor', picture: '🌊', date: '2026-12-26', bonus: true,
    clue: T('找到两条大河握手的地方。', 'Finde die Stelle, wo sich zwei Flüsse die Hand geben.'),
    lookFor: T('科布伦茨德意志之角：莱茵河和摩泽尔河交汇处，或骑马的大雕像', 'Deutsches Eck: Rhein und Mosel, oder das große Reiterdenkmal'),
    found: T('左边是摩泽尔河，右边是莱茵河。它们一起流到大海。', 'Links die Mosel, rechts der Rhein. Zusammen fließen sie zum Meer.') },

  // Page 2 · Dortmund / Ruhr, 12/27 (Sunday)
  { id: 'clue:ch2:u', chapter: 2, place: 'poi:dortmunder-u', kind: 'outdoor', picture: '🅤', date: '2026-12-27',
    clue: T('找一栋楼，楼顶有一个发光的大字母。', 'Finde ein Haus mit einem leuchtenden Buchstaben auf dem Dach.'),
    lookFor: T('多特蒙德 U 塔楼顶的 U', 'das U auf dem Dortmunder U'),
    found: T('以前这里做啤酒，现在是看画和玩的地方。', 'Früher wurde hier Bier gebraut. Heute ist es ein Museum.') },
  { id: 'clue:ch2:zollverein', chapter: 2, place: 'poi:zollverein', kind: 'outdoor', picture: '⛏️', date: '2026-12-27',
    clue: T('找一个红色的大铁架子，上面有两个大轮子，以前把煤从地下拉上来。', 'Finde das rote Stahlgerüst mit zwei großen Rädern, das Kohle aus der Erde zog.'),
    lookFor: T('关税同盟煤矿 12 号井的红色井架', 'das rote Fördergerüst von Zollverein Schacht XII'),
    found: T('矿工坐电梯下到一千米深的地下挖煤，煤让机器动起来。', 'Bergleute fuhren 1000 Meter tief. Die Kohle gab den Maschinen Kraft.') },
  { id: 'clue:ch2:museum', chapter: 2, place: 'poi:bergbau-museum', kind: 'museum', picture: '🪖', date: '2026-12-27', backup: 'clue:ch2:zollverein',
    clue: T('在博物馆里找一顶矿工的头盔，上面有一盏灯。', 'Finde im Museum einen Helm mit einer Lampe.'),
    lookFor: T('矿工头盔和头灯，或博物馆里的地下坑道', 'ein Bergmannshelm mit Lampe, oder der Stollen im Museum'),
    found: T('地下很黑，矿工全靠这盏小灯。他们见面会说“Glück auf！”', 'Unter Tage ist es dunkel. Bergleute sagen „Glück auf!“'),
    checkOpen: T('周日 12/27，确认圣诞期间开放时间。', 'Sonntag 27.12., Öffnungszeiten über Weihnachten prüfen.') },

  // Page 3 · Hannover, 12/28–12/29
  { id: 'clue:ch3:rats', chapter: 3, place: 'poi:rattenfaenger', kind: 'outdoor', picture: '🐀', date: '2026-12-29',
    clue: T('在哈默尔恩的路上找小老鼠，它们藏在地上。', 'Finde in Hameln die kleinen Ratten auf dem Boden.'),
    lookFor: T('哈默尔恩人行道上的铜老鼠或捕鼠人雕像', 'die Messing-Ratten auf dem Pflaster oder der Rattenfänger'),
    found: T('吹笛人用笛声把老鼠都带走了。你会吹笛子吗？', 'Der Rattenfänger lockte die Ratten mit seiner Flöte weg.') },
  { id: 'clue:ch3:rathaus', chapter: 3, place: 'poi:neues-rathaus-hannover', kind: 'museum', picture: '🏛️', date: '2026-12-29', backup: 'clue:ch3:zoo',
    clue: T('在一座像城堡的大楼里，找到一个小小的汉诺威城。', 'Finde in einem Haus wie ein Schloss ein ganz kleines Hannover.'),
    lookFor: T('新市政厅大厅里的城市模型', 'die Stadtmodelle in der Halle des Neuen Rathauses'),
    found: T('四个模型讲了汉诺威的故事：从前、被打坏、又重新盖起来。', 'Vier Modelle: früher, zerstört und wieder aufgebaut.'),
    checkOpen: T('12/29 周二，确认节日开放时间和弯电梯是否运行。', 'Dienstag 29.12., Öffnungszeiten prüfen.') },
  { id: 'clue:ch3:zoo', chapter: 3, place: 'poi:hannover-zoo', kind: 'outdoor', picture: '🐘', date: '2026-12-28',
    clue: T('找一只用鼻子当手的大动物。', 'Finde das große Tier, das seine Nase als Hand benutzt.'),
    lookFor: T('汉诺威动物园的大象', 'ein Elefant im Zoo Hannover'),
    found: T('大象的鼻子能拿起一片叶子，也能喷水洗澡。', 'Mit dem Rüssel hebt der Elefant ein Blatt und duscht sich.'),
    checkOpen: T('冬季开放时间较短，确认。', 'Winterzeiten prüfen.') },

  // Page 4 · Braunschweig, 12/30–12/31
  { id: 'clue:ch4:lion', chapter: 4, place: 'poi:braunschweig-loewe', kind: 'outdoor', picture: '🦁', date: '2026-12-30',
    clue: T('找一只站在石头上的铜狮子，它守护这座城已经快一千年了。', 'Finde den Bronzelöwen, der die Stadt seit fast 1000 Jahren bewacht.'),
    lookFor: T('布伦瑞克城堡广场上的狮子雕像', 'der Löwe auf dem Burgplatz'),
    found: T('狮子公爵亨利让人做了它。真的那只在旁边的城堡里躲雨。', 'Heinrich der Löwe ließ ihn bauen. Der echte steht drinnen im Trockenen.') },
  { id: 'clue:ch4:till', chapter: 4, place: 'poi:eulenspiegel-brunnen', kind: 'outdoor', picture: '🦉', date: '2026-12-30',
    clue: T('找一个爱开玩笑的人，他拿着一只猫头鹰和一面镜子。', 'Finde den Spaßvogel mit Eule und Spiegel.'),
    lookFor: T('欧伦施皮格尔喷泉', 'der Eulenspiegelbrunnen'),
    found: T('蒂尔总是把别人的话当真，闹出很多笑话。你能找到旁边的小猴子吗？', 'Till nahm alles wörtlich. Siehst du die Affen?') },
  { id: 'clue:ch4:phaeno', chapter: 4, place: 'poi:phaeno', kind: 'museum', picture: '🔬', date: '2026-12-30', backup: 'clue:ch4:till',
    clue: T('找一个会转的大火龙卷风。', 'Finde den großen Feuertornado.'),
    lookFor: T('phaeno 里的任何一个实验台，最好是火龙卷风', 'eine Experimentierstation im phaeno, am besten der Feuertornado'),
    found: T('好奇的人会问“为什么”。今天你问了几个为什么？', 'Neugierige fragen „warum“. Wie oft hast du heute gefragt?'),
    checkOpen: T('12/30 周三，确认年底开放时间（12/31 可能闭馆）。', 'Mittwoch 30.12., am 31.12. evtl. geschlossen.') },

  // On the way · Lübeck, 1/1 (New Year's Day, museums closed; bonus star)
  { id: 'clue:holstentor', chapter: 5, place: 'poi:holstentor', kind: 'outdoor', picture: '🏰', date: '2027-01-01', bonus: true,
    clue: T('找一座门，它有两个胖胖的圆塔，像一对兄弟。', 'Finde das Tor mit zwei dicken runden Türmen.'),
    lookFor: T('吕贝克荷尔斯滕门', 'das Holstentor in Lübeck'),
    found: T('门上写着拉丁文：里面和睦，外面和平。', 'Auf dem Tor steht: Eintracht innen, Frieden draußen.') },

  // Page 5 · Weimar, 1/2–1/3 (Goethes Wohnhaus closed for renovation)
  { id: 'clue:ch5:statue', chapter: 5, place: 'poi:goethe-schiller', kind: 'outdoor', picture: '📜', date: '2027-01-03',
    clue: T('找两个大诗人，他们并肩站着，一起拿着一个花环。', 'Finde die zwei Dichter, die zusammen einen Kranz halten.'),
    lookFor: T('魏玛剧院前的歌德-席勒像', 'das Goethe-Schiller-Denkmal vor dem Theater'),
    found: T('左边是歌德，右边是席勒。小扫要在这里把书还给歌德！', 'Links Goethe, rechts Schiller. Hier gibt Besi das Buch zurück!') },
  { id: 'clue:ch5:schiller', chapter: 5, place: 'poi:schillers-wohnhaus', kind: 'museum', picture: '🖋️', date: '2027-01-03', backup: 'clue:ch5:garden',
    clue: T('走进一座黄色的房子，找到诗人写字的桌子。', 'Finde im gelben Haus den Schreibtisch des Dichters.'),
    lookFor: T('席勒故居里的书桌或房间，或黄色房子外观', 'Schillers Schreibtisch oder das gelbe Haus'),
    found: T('席勒写字时喜欢闻抽屉里烂苹果的味道！是不是很奇怪？', 'Schiller roch beim Schreiben gern an faulen Äpfeln in der Schublade!'),
    checkOpen: T('1/3 周日开放（冬季 9:30–16:00，周一闭馆），出发前确认；禁止闪光灯。', 'So 3.1. geöffnet (9:30–16 Uhr), vorher prüfen; kein Blitz.') },
  { id: 'clue:ch5:garden', chapter: 5, place: 'poi:goethes-gartenhaus', kind: 'outdoor', picture: '🏡', date: '2027-01-02',
    clue: T('在河边的大草地上，找一座白色的小房子。', 'Finde auf der Wiese am Fluss ein kleines weißes Haus.'),
    lookFor: T('伊尔姆公园里的歌德花园小屋', 'Goethes Gartenhaus im Park an der Ilm'),
    found: T('年轻的歌德住在这里，种花、写诗。他还写了一首关于魔法扫帚的诗，就是小扫！', 'Hier wohnte der junge Goethe und schrieb das Gedicht vom Zauberbesen: Besi!') },
];

export const cluesFor = (chapter: number) => CLUES.filter((c) => c.chapter === chapter);
