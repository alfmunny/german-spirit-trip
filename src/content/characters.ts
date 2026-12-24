// Writers and inventors who appear in the story (2026-12-23, family wish:
// "the kids should get to know what Goethe and the others were like, hear
// their life story and child-friendly versions of their works").
//
// Each character has a tappable card: portrait, short life, simple
// retellings of key works, and "ask him" (goes to the ask panel with the
// character as context). Characters met in the story go into the collection.
//
// Rules:
// - Retellings below are our own short, kid-safe versions (no scary parts).
// - Role play: when the AI speaks "as" a character, Besi first says it is a
//   pretend game, and invented words are never shown as real quotations.
//   Only `quotes` (checked, with source) may be shown as real quotes.
// - Portraits: public-domain paintings (e.g. Wikimedia Commons) or our own
//   drawings, added in the content pipeline; `icon` is the placeholder.
// - Casting is a proposal; the family can change it here.
import type { Bi } from './types';
import { COMPOSERS } from './composers';
import { RULERS } from './rulers';
import { ARTISTS, IN_ART_FILM } from './artists';

const T = (zh: string, de: string): Bi => ({ zh, de });

export interface Work {
  title: Bi;
  year?: number;
  retelling: Bi;          // 3–6 short sentences, read aloud
  tale?: string;          // id in tales.ts: the full 5–10 minute version
}

export interface Character {
  id: string;             // 'person:goethe'
  name: Bi;
  years: string;          // '1749–1832'
  icon: string;           // placeholder until portrait art exists
  places: string[];       // content ids where they "live" on the map
  role: Bi;               // how they appear in our story
  appears: { chapter?: number; date?: string; how: Bi }[];
  life: Bi;               // short life story for a 6-year-old
  lifeTale?: string;      // id in tales.ts: the long life story, played like a full story
  works: Work[];
  quotes?: { text: Bi; source: string }[];
  note?: string;          // for parents / content authors
  group?: 'writer' | 'composer' | 'painter' | 'ruler'; // default: writer / inventor; see PEOPLE_GROUPS
  she?: true;                              // card says 她 instead of 他
  history?: string;                        // actor id in content/history.ts: "⏳ 在历史动画里看他"
  arts?: string;                           // actor id in content/artHistory.ts: "🎨 在艺术史动画里看他"
  knows?: { id: string; how: Bi }[];       // "谁认识谁": people already on the characters page
  tune?: { title: Bi; notes: string; bpm: number };  // music-box clip (ui/musicBox.ts), typed from the score
}

export const CHARACTERS: Character[] = [
  {
    id: 'person:goethe', name: T('歌德', 'Johann Wolfgang von Goethe'), years: '1749–1832', icon: '🧙‍♂️',
    places: ['city:weimar', 'poi:goethe-schiller', 'poi:goethes-gartenhaus'],
    role: T('魔法书的主人。他一路给孩子写信、出谜语，到魏玛才真正见面。', 'Besitzer des Zauberbuchs. Er schreibt unterwegs Briefe und trifft die Kinder in Weimar.'),
    appears: [
      { chapter: 1, how: T('第一封信：“我的书页飞走了，请帮帮小扫！”', 'Erster Brief: „Meine Seiten sind fortgeflogen!“') },
      { chapter: 2, how: T('每找回一页，就收到歌德的一封信和下一条提示。', 'Nach jeder Seite kommt ein Brief mit dem nächsten Hinweis.') },
      { chapter: 5, date: '2027-01-03', how: T('在歌德-席勒像前见面，孩子把书还给他。', 'Treffen am Denkmal: Die Kinder geben ihm das Buch zurück.') },
    ],
    lifeTale: 'life:goethe',
    life: T('歌德小时候住在法兰克福，最爱看木偶戏。他长大后来到魏玛，一住就是五十多年。他写诗、写故事，还研究石头、植物和颜色。他是德国最有名的作家，德国的语言学校就叫“歌德学院”。',
            'Goethe wuchs in Frankfurt auf und liebte das Puppentheater. Später lebte er über 50 Jahre in Weimar. Er schrieb Gedichte und Geschichten und erforschte Steine, Pflanzen und Farben.'),
    works: [
      { title: T('魔法师的学徒', 'Der Zauberlehrling'), year: 1797, tale: 'tale:zauberlehrling',
        retelling: T('老魔法师出门了，小学徒想偷个懒。他念了一句咒语，让扫帚去挑水。扫帚挑啊挑，水越来越多，可学徒忘了让它停下的咒语！他把扫帚劈成两半，结果变成了两把扫帚一起挑水。最后老魔法师回来，一句话就让扫帚停了。学徒明白了：还没学会的魔法，不要乱用。这把扫帚，就是我们的小扫！',
                        'Der alte Meister ist fort. Der Lehrling lässt den Besen Wasser holen, vergisst aber das Wort zum Aufhören. Es wird immer mehr Wasser! Erst der Meister macht dem Spuk ein Ende. Der Besen ist unser Besi!') },
      { title: T('野玫瑰', 'Heidenröslein'), year: 1771, tale: 'tale:heidenroeslein',
        retelling: T('一个男孩在草地上看见一朵小红玫瑰，好漂亮。他想摘下它，玫瑰说：“你摘我，我就扎你。”这首小诗后来被写成了歌，德国的小朋友都会唱。',
                        'Ein Junge sieht ein Röslein auf der Heide. „Ich steche dich“, sagt das Röslein. Das kleine Gedicht wurde ein bekanntes Lied.') },
      { title: T('浮士德', 'Faust'), year: 1831, tale: 'tale:faust',
        retelling: T('浮士德是个什么都想知道的博士。为了知道世界上所有的秘密，他和一个狡猾的魔鬼打了个赌。歌德写这个故事写了差不多六十年！等你长大可以自己读。',
                        'Faust will alles wissen und wettet mit einem listigen Teufel. Goethe schrieb fast 60 Jahre daran.') },
    ],
    note: 'Skip "Erlkönig" for the kids (a child dies). Goethes Wohnhaus is closed for renovation until ~2029.',
  },
  {
    id: 'person:schiller', name: T('席勒', 'Friedrich Schiller'), years: '1759–1805', icon: '🖋️',
    places: ['city:stuttgart', 'city:weimar', 'poi:schillers-wohnhaus'],
    role: T('歌德最好的朋友。在斯图加特出场帮忙找第一页，到魏玛和歌德重逢。', 'Goethes bester Freund. Hilft in Stuttgart und trifft Goethe in Weimar wieder.'),
    appears: [
      { chapter: 1, date: '2026-12-25', how: T('孩子从车上拍到电视塔时，席勒出场：他在斯图加特上过学，告诉小扫第一页藏在“发明”里。席勒广场上的铜像是可选的探索点。', 'Wenn die Kinder den Fernsehturm entdecken, erscheint Schiller mit dem ersten Hinweis.') },
      { chapter: 5, date: '2027-01-03', how: T('在他的黄房子里等孩子，和歌德一起迎接魔法书回家。', 'Wartet im gelben Haus und begrüßt mit Goethe das Buch.') },
    ],
    lifeTale: 'life:schiller',
    life: T('席勒在斯图加特旁边长大，上的是一所管得很严的军校，他偷偷在晚上写剧本。后来他逃走了，去当作家。在魏玛他和歌德成了好朋友，两个人一起写作、互相帮忙。他写字的时候喜欢闻抽屉里烂苹果的味道！',
            'Schiller wuchs bei Stuttgart auf, ging auf eine strenge Militärschule und schrieb heimlich Theaterstücke. In Weimar wurde er Goethes Freund. Beim Schreiben roch er an faulen Äpfeln!'),
    works: [
      { title: T('威廉·退尔', 'Wilhelm Tell'), year: 1804, tale: 'tale:tell',
        retelling: T('在瑞士的大山里，有个坏官员把帽子挂在杆子上，要所有人对帽子鞠躬。猎人退尔不肯。坏官员说：“那你用箭射中你儿子头上的苹果！”退尔非常准，一箭射中了苹果，儿子一点都没受伤。后来大家团结起来，赶走了坏官员。',
                        'Ein böser Vogt verlangt, dass alle seinen Hut grüßen. Tell tut es nicht und muss einen Apfel vom Kopf seines Sohnes schießen. Er trifft! Später werden die Menschen frei.') },
      { title: T('欢乐颂', 'An die Freude'), year: 1785, tale: 'tale:freude',
        retelling: T('这是一首关于快乐和“所有人都是朋友”的诗。后来音乐家贝多芬把它写成了一首大合唱，现在是欧洲的歌。我们可以一起听一听！',
                        'Ein Gedicht über Freude und Freundschaft. Beethoven machte daraus Musik, heute die Hymne Europas.') },
    ],
  },
  {
    id: 'person:gutenberg', name: T('古腾堡', 'Johannes Gutenberg'), years: '约 1400–1468', icon: '🖨️',
    places: ['city:mainz', 'poi:gutenberg-museum'],
    role: T('发明家。在美因茨帮小扫看出：魔法书是印出来的！', 'Erfinder. Zeigt Besi in Mainz, dass das Zauberbuch gedruckt ist.'),
    appears: [{ chapter: 1, date: '2026-12-26', how: T('在古腾堡博物馆，他教小扫怎么认金属小字母。', 'Im Museum zeigt er Besi die kleinen Metallbuchstaben.') }],
    lifeTale: 'life:gutenberg',
    life: T('很久很久以前，书都是用手一个字一个字抄的，一本书要抄好几年。古腾堡在美因茨想出一个办法：做很多金属小字母，排在一起，涂上墨，压在纸上。这样一下子就能印出很多页。从那以后，书变多了，很多人都能读书了。',
            'Früher schrieb man Bücher mit der Hand ab. Gutenberg goss kleine Buchstaben aus Metall, setzte sie zusammen und druckte. So gab es plötzlich viele Bücher.'),
    works: [
      { title: T('古腾堡圣经：一本书是怎么印出来的', 'Gutenberg-Bibel'), year: 1454, tale: 'tale:gutenberg-bibel',
        retelling: T('古腾堡印的第一本大书是《圣经》，每一页都有两栏字，有的还画了彩色的花边。现在全世界只剩下几十本，美因茨的博物馆里就有。',
                        'Sein erstes großes Buch war die Bibel. Heute gibt es nur noch wenige, eine liegt in Mainz.') },
    ],
  },
  {
    id: 'person:grimm', lifeTale: 'life:grimm', name: T('格林兄弟', 'Brüder Grimm'), years: '1785–1863 / 1786–1859', icon: '📚',
    places: ['city:hameln', 'poi:rattenfaenger', 'city:bremen'],
    role: T('童话收集人。在汉诺威一带出场，把散落的童话故事交给小扫。', 'Märchensammler. Geben Besi rund um Hannover die Märchen zurück.'),
    appears: [{ chapter: 3, how: T('兄弟俩在童话之路上等小扫，一人讲一个故事，帮孩子找回“童话之页”。', 'Auf der Märchenstraße erzählen sie je ein Märchen.') }],
    life: T('雅各布和威廉是一对兄弟，他们走遍村子，听老奶奶、讲故事的人讲故事，再把故事写下来。后来他们在哥廷根当教授，那时候哥廷根属于汉诺威王国。他们还开始编一本很大很大的德语词典。',
            'Jacob und Wilhelm hörten den Leuten Märchen ab und schrieben sie auf. Sie waren Professoren in Göttingen, damals im Königreich Hannover, und begannen ein riesiges Wörterbuch.'),
    works: [
      { title: T('不来梅的音乐家', 'Die Bremer Stadtmusikanten'), tale: 'tale:stadtmusikanten',
        retelling: T('一头驴、一只狗、一只猫和一只公鸡都老了，主人不要它们了。它们决定一起去不来梅当音乐家。晚上它们在森林里看见一座房子，里面有强盗。四个朋友叠在一起，一起大叫，强盗吓跑了！它们就在小房子里快乐地住了下来。',
                        'Esel, Hund, Katze und Hahn wollen Musikanten werden. Übereinander gestellt rufen sie laut, die Räuber laufen weg, und die vier bleiben im Haus.') },
      { title: T('星星银币', 'Die Sterntaler'), tale: 'tale:sterntaler',
        retelling: T('一个小女孩什么都没有，可她把面包、帽子、衣服都送给了更需要的人。晚上，天上的星星落下来，变成了亮闪闪的银币。',
                        'Ein Mädchen verschenkt alles. Da fallen die Sterne als Taler vom Himmel.') },
    ],
    note: 'Hameln (Rattenfänger) is in their "Deutsche Sagen"; tell only the rats part, not the lost children.',
  },
  {
    id: 'person:busch', lifeTale: 'life:busch', name: T('威廉·布施', 'Wilhelm Busch'), years: '1832–1908', icon: '✏️',
    places: ['city:hannover'],
    role: T('画漫画的诗人，汉诺威附近长大。他用画帮小扫记住童话之页。', 'Zeichner und Dichter aus der Nähe von Hannover.'),
    appears: [{ chapter: 3, how: T('汉诺威的彩蛋人物：点他会讲马克斯和莫里茨的恶作剧。', 'Extra-Figur in Hannover.') }],
    life: T('布施在汉诺威旁边的小村子长大。他又会画画又会写押韵的诗，被叫做“德国漫画的爷爷”。汉诺威有一座博物馆专门展览漫画和他的画。',
            'Busch wuchs in einem Dorf bei Hannover auf. Er zeichnete und reimte und gilt als Großvater des Comics.'),
    works: [
      { title: T('马克斯和莫里茨', 'Max und Moritz'), year: 1865, tale: 'tale:maxmoritz',
        retelling: T('马克斯和莫里茨是两个特别调皮的男孩。他们偷吃了寡妇家烤好的鸡，还把老师的烟斗里塞了火药。每次恶作剧都会被发现，大家都很生气。故事告诉我们：恶作剧会让别人难过。',
                        'Max und Moritz spielen allen Streiche. Am Ende merken alle: Streiche machen andere traurig.') },
    ],
    note: 'Do not tell the original ending (the boys are ground in the mill).',
  },
  {
    id: 'person:lessing', lifeTale: 'life:lessing', name: T('莱辛', 'Gotthold Ephraim Lessing'), years: '1729–1781', icon: '🦊',
    places: ['city:braunschweig'],
    role: T('爱提问的作家。在布伦瑞克帮孩子找回“好奇之页”。', 'Der neugierige Dichter. Hilft in Braunschweig bei der Seite der Neugier.'),
    appears: [{ chapter: 4, how: T('莱辛给孩子出“为什么”的谜语，再讲一个小动物寓言。', 'Lessing stellt Warum-Rätsel und erzählt eine Fabel.') }],
    life: T('莱辛在布伦瑞克旁边的沃尔芬比特尔管一座很大的图书馆，他最喜欢问“为什么”，也喜欢和别人讨论。他写了很多短短的动物寓言，还写了一个故事告诉大家：不同的人要互相尊重。他死后葬在布伦瑞克。',
            'Lessing leitete die große Bibliothek in Wolfenbüttel bei Braunschweig. Er fragte gern „warum“ und schrieb kurze Tierfabeln. Er liegt in Braunschweig begraben.'),
    works: [
      { title: T('莱辛的动物寓言（乌鸦和狐狸等）', 'Fabeln: Der Rabe und der Fuchs u. a.'), year: 1759, tale: 'tale:lessing-fabeln',
        retelling: T('乌鸦嘴里叼着一块肉。狐狸想要，就拼命夸乌鸦：“你真了不起！”乌鸦一高兴，张嘴说话，肉就掉了。莱辛说：别因为别人夸你，就忘了想一想。',
                        'Der Fuchs lobt den Raben, bis der sein Stück Fleisch fallen lässt. Lass dich vom Lob nicht dumm machen.') },
      { title: T('智者纳坦：三枚戒指', 'Nathan der Weise: die Ringparabel'), year: 1779, tale: 'tale:ringparabel',
        retelling: T('一个父亲有三个儿子，只有一枚宝贵的戒指。他做了两枚一模一样的，每个儿子都得到一枚。没人知道哪枚是真的，所以每个人都要做好人，来证明自己。',
                        'Ein Vater hat drei Söhne und einen Ring. Er lässt zwei gleiche machen. Jeder soll durch gute Taten zeigen, dass er ihn verdient.') },
    ],
  },
  {
    id: 'person:thomas-mann', lifeTale: 'life:thomas-mann', name: T('托马斯·曼', 'Thomas Mann'), years: '1875–1955', icon: '🏠',
    places: ['city:luebeck'],
    role: T('吕贝克出生的大作家。1/1 在吕贝克出场，给去魏玛的路上一个提示。', 'Großer Schriftsteller aus Lübeck. Gibt am 1.1. einen Hinweis für Weimar.'),
    appears: [{ date: '2027-01-01', how: T('在吕贝克，托马斯·曼说：“去魏玛吧，我也写过一本关于歌德的书。”（这是游戏里的话）', 'In Lübeck schickt er Besi nach Weimar (Spielszene).') }],
    life: T('托马斯·曼出生在吕贝克一个做生意的大家庭里，家里的房子就在老城。他写了一本很厚的书，讲一个吕贝克大家庭几代人的故事。后来他得了诺贝尔文学奖。他也很喜欢歌德，还写过一本关于歌德在魏玛的小说。',
            'Thomas Mann kam in Lübeck aus einer Kaufmannsfamilie. Er schrieb über eine Lübecker Familie, bekam den Nobelpreis und schrieb auch einen Roman über Goethe in Weimar.'),
    works: [
      { title: T('布登勃洛克一家（儿童版）', 'Buddenbrooks'), year: 1901, tale: 'tale:buddenbrooks',
        retelling: T('这本书讲一个吕贝克商人家庭，爷爷、爸爸、孩子，一代一代地生活，家里有时开心，有时难过。吕贝克老城里还有一座“布登勃洛克之家”。',
                        'Eine Lübecker Kaufmannsfamilie über mehrere Generationen. In Lübeck gibt es das Buddenbrookhaus.') },
    ],
    note: 'Died 1955, so his German texts are public domain in the EU since 2026, but translations may not be. Keep to life + our own short summary.',
  },
  {
    id: 'person:luther', lifeTale: 'life:luther', name: T('马丁·路德', 'Martin Luther'), years: '1483–1546', icon: '📖',
    places: ['poi:wartburg', 'city:erfurt', 'poi:erfurter-dom'],
    role: T('探索层人物：点瓦尔特堡或埃尔福特时出现（不在主线里）。', 'Entdecker-Figur bei Wartburg und Erfurt (nicht in der Hauptgeschichte).'),
    appears: [],
    life: T('路德在埃尔福特上大学，后来成了修士。他躲在瓦尔特堡城堡里，用不到三个月把圣经的一部分翻译成大家都听得懂的德语。靠古腾堡的印刷术，这本书传遍了德国，很多人学会了同一种德语。',
            'Luther studierte in Erfurt. Auf der Wartburg übersetzte er das Neue Testament in ein Deutsch, das alle verstanden. Dank Gutenbergs Druck las es bald ganz Deutschland.'),
    works: [
      { title: T('我从高高的天上来（圣诞歌）', 'Vom Himmel hoch, da komm ich her'), year: 1535, tale: 'tale:vomhimmelhoch',
        retelling: T('路德给自己的孩子们写了一首圣诞歌：天使从天上飞下来，告诉牧羊人，伯利恒有一个小宝宝出生了。五百年后的今天，德国人圣诞节还在唱。', 'Luther schrieb seinen Kindern ein Weihnachtslied vom Engel, der den Hirten die gute Nachricht bringt. Man singt es bis heute.') },
      { title: T('德语圣经', 'Die Lutherbibel'), year: 1522, tale: 'tale:lutherbibel',
        retelling: T('路德藏在瓦尔特堡，用十一个星期把《新约》翻译成大家都听得懂的德语。他去听市场上的人和街上的孩子怎么说话，再照着写。', 'Auf der Wartburg übersetzte Luther in elf Wochen das Neue Testament in ein Deutsch, das alle verstanden.') },
    ],
  },
  ...COMPOSERS,
  ...RULERS,
  ...ARTISTS,
];

export const characterById = (id: string) => CHARACTERS.find((c) => c.id === id);

// "谁认识谁" for the writers (the composers carry theirs in composers.ts).
const WRITER_KNOWS: Record<string, { id: string; how: Bi }[]> = {
  'person:goethe': [
    { id: 'person:schiller', how: T('最好的朋友。他们在魏玛一起写作，十年里写了一千多封信。', 'Beste Freunde: In Weimar schrieben sie sich über tausend Briefe.') },
    { id: 'person:mendelssohn', how: T('十二岁的费利克斯来魏玛给他弹琴，在他家住了十六天。', 'Der zwölfjährige Felix spielte ihm in Weimar sechzehn Tage lang vor.') },
    { id: 'person:beethoven', how: T('1812 年夏天，他和贝多芬在特普利采见面，一起散步。', 'Im Sommer 1812 traf er Beethoven in Teplitz.') },
    { id: 'person:thomas-mann', how: T('一百年后，托马斯·曼写了一本关于老歌德的书，叫《绿蒂在魏玛》。', 'Thomas Mann schrieb später „Lotte in Weimar“ über den alten Goethe.') },
  ],
  'person:schiller': [
    { id: 'person:goethe', how: T('最好的朋友，在魏玛住得很近，常常见面。', 'Bester Freund, in Weimar nur ein paar Straßen entfernt.') },
    { id: 'person:beethoven', how: T('他们没见过面，可是贝多芬把他的《欢乐颂》写进了第九交响曲。', 'Sie trafen sich nie, aber Beethoven vertonte seine „Ode an die Freude“.') },
  ],
  'person:gutenberg': [
    { id: 'person:luther', how: T('古腾堡去世几十年后，路德的书就是用他发明的印刷术印出来的。', 'Luthers Bibel wurde mit Gutenbergs Buchdruck gedruckt.') },
  ],
  'person:lessing': [
    { id: 'person:mendelssohn', how: T('他最好的朋友摩西·门德尔松，是音乐家费利克斯·门德尔松的爷爷。', 'Sein bester Freund Moses Mendelssohn war der Großvater des Musikers Felix.') },
  ],
  'person:thomas-mann': [
    { id: 'person:goethe', how: T('他最敬佩歌德，写了一本关于老歌德的书。', 'Er verehrte Goethe und schrieb „Lotte in Weimar“.') },
  ],
  'person:luther': [
    { id: 'person:gutenberg', how: T('靠着古腾堡的印刷术，他的书很快传遍了德国。', 'Dank Gutenbergs Druck verbreiteten sich seine Schriften schnell.') },
    { id: 'person:bach', how: T('巴赫用他写的歌写了很多音乐，比如《圣诞清唱剧》。', 'Bach vertonte seine Lieder, etwa im Weihnachtsoratorium.') },
  ],
};
for (const c of CHARACTERS) { c.knows ??= WRITER_KNOWS[c.id]; c.arts ??= IN_ART_FILM[c.id]; }

/** Groups on the characters page, in this order. To add a group: add it here, give the people
 *  `group: '<id>'` in their own content file and spread that file's list into CHARACTERS. */
export const PEOPLE_GROUPS: { id: NonNullable<Character['group']>; title: Bi; works: Bi }[] = [
  { id: 'writer', title: { zh: '✍️ 作家和发明家', de: 'Dichter und Erfinder' }, works: { zh: '📚 他的作品（儿童版）', de: 'Werke' } },
  { id: 'composer', title: { zh: '🎵 音乐家', de: 'Musiker' }, works: { zh: '🎵 他的音乐', de: 'Musik' } },
  { id: 'painter', title: { zh: '🎨 画家和艺术家', de: 'Maler und Künstler' }, works: { zh: '🖼️ 他的作品', de: 'Werke' } },
  { id: 'ruler', title: { zh: '👑 国王和历史人物', de: 'Herrscher und Geschichte' }, works: { zh: '🏛️ 他做过的事', de: 'Was er getan hat' } },
];
