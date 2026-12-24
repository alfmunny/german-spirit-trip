// People from the film about the arts (🎨 艺术史) as characters, so the children can meet them
// again on the characters page (family wish 12/24). Same short card as everyone else: figure
// (ui/artFigures.ts), life, works, who they knew, and a jump to their moment in the film
// (`arts` = the actor id in content/artHistory.ts).
// Traditional anecdotes are told as "人们说"; the retellings are our own words.
import type { Bi } from './types';
import type { Character } from './characters';

const T = (zh: string, de: string): Bi => ({ zh, de });
const inFilm = (zh: string, de: string) => [{ how: T(zh, de) }];
const work = (zh: string, de: string, year: number | undefined, z: string, d: string) => ({ title: T(zh, de), year, retelling: T(z, d) });

/** People who already had a card before the film: card id → actor id in the film. */
export const IN_ART_FILM: Record<string, string> = {
  'person:goethe': 'goethe', 'person:schiller': 'schiller', 'person:gutenberg': 'gutenberg', 'person:grimm': 'grimm',
  'person:thomas-mann': 'mann', 'person:luther': 'luther', 'person:bach': 'bach', 'person:beethoven': 'beethoven',
  'person:mendelssohn': 'mendelssohn', 'person:liszt': 'liszt', 'person:brahms': 'brahms',
};

export const ARTISTS: Character[] = [
  // ---------- painters and artists
  {
    id: 'person:duerer', group: 'painter', arts: 'duerer', name: T('丢勒', 'Albrecht Dürer'), years: '1471–1528', icon: '🐇', places: [],
    role: T('纽伦堡的大画家，画了全世界最有名的小兔子。', 'Der große Maler aus Nürnberg. Er malte den berühmtesten Hasen der Welt.'),
    appears: inFilm('在艺术史动画里，他从纽伦堡翻过阿尔卑斯山。', 'Im Kunstfilm wandert er von Nürnberg über die Alpen.'),
    life: T('丢勒的爸爸是做金饰的，他小时候也学过做金饰，可是他更想画画。他走了很多路去看别人的画，还喜欢画动物、小草和他自己。他在每幅画上写一个大 A 和一个 D，这样大家就知道是他画的。', 'Dürers Vater war Goldschmied, und auch er lernte das zuerst. Aber er wollte lieber malen. Er reiste weit, um Bilder zu sehen, und malte Tiere, Gräser und sich selbst. Auf seine Bilder schrieb er ein großes A und ein D.'),
    works: [
      work('小兔子', 'Der Feldhase', 1502, '他用很细很细的笔，一根一根画出兔子的毛。你仔细看兔子的眼睛，里面还有一扇小窗户的影子！', 'Mit feinem Pinsel malte er Haar für Haar. Schau genau ins Auge des Hasen: Darin spiegelt sich ein Fenster!'),
      work('犀牛', 'Das Rhinozeros', 1515, '丢勒从来没见过犀牛。他听别人讲，看了一张小图，就画出来了，看起来像穿了盔甲！', 'Dürer hatte nie ein Nashorn gesehen. Er kannte nur eine Beschreibung und eine Skizze. Sein Nashorn sieht aus, als trüge es eine Rüstung!'),
    ],
    knows: [{ id: 'person:luther', how: T('他很喜欢读路德的书，很想见见他，给他画一张像。', 'Er las Luthers Schriften gern und hätte ihn gern einmal gezeichnet.') }],
  },
  {
    id: 'person:cdfriedrich', group: 'painter', arts: 'cdfriedrich', name: T('卡斯帕·大卫·弗里德里希', 'Caspar David Friedrich'), years: '1774–1840', icon: '🌫️', places: ['city:dresden'],
    role: T('画大海、雾和月亮的画家。他画的人常常背对着我们。', 'Der Maler von Meer, Nebel und Mond. Seine Menschen zeigen uns oft den Rücken.'),
    appears: inFilm('在艺术史动画里，他从波罗的海边走到德累斯顿。', 'Im Kunstfilm zieht er von der Ostsee nach Dresden.'),
    life: T('他在波罗的海边的格赖夫斯瓦尔德出生，后来住在德累斯顿。他喜欢一个人走很远的路，看石头、树和云，回家再慢慢画。他的画很安静，好像在说：嘘，你看。', 'Er wurde in Greifswald an der Ostsee geboren und lebte später in Dresden. Er wanderte gern allein, schaute Felsen, Bäume und Wolken an und malte sie zu Hause. Seine Bilder sind ganz still.'),
    works: [
      work('吕根岛的白色悬崖', 'Kreidefelsen auf Rügen', 1818, '三个人站在高高的白色悬崖上，下面是蓝蓝的大海。你看，小船像小点点一样。', 'Drei Menschen stehen oben an den weißen Felsen. Tief unten liegt das blaue Meer, und die Boote sind winzig.'),
      work('雾海上的旅人', 'Der Wanderer über dem Nebelmeer', 1818, '一个人爬到山顶，下面全是雾，像一片白色的大海。他在想什么呢？你来猜一猜。', 'Ein Mann steht auf einem Gipfel, unter ihm liegt Nebel wie ein weißes Meer. Woran denkt er wohl?'),
    ],
    knows: [{ id: 'person:goethe', how: T('歌德看过他的画，还去他在德累斯顿的画室看过他。', 'Goethe kannte seine Bilder und besuchte ihn in seinem Atelier in Dresden.') }],
  },
  {
    id: 'person:paula', group: 'painter', she: true, arts: 'paula', name: T('葆拉·莫德松-贝克尔', 'Paula Modersohn-Becker'), years: '1876–1907', icon: '🌼', places: ['city:bremen'],
    role: T('住在沼泽小村里的女画家，最喜欢画孩子。', 'Die Malerin aus dem Dorf im Moor. Am liebsten malte sie Kinder.'),
    appears: inFilm('在艺术史动画里，她在不来梅旁边的沃普斯韦德画画。', 'Im Kunstfilm malt sie in Worpswede bei Bremen.'),
    life: T('那时候，女孩子很难去学画画，可是葆拉坚持要学。她搬到沃普斯韦德，画村里的孩子和老奶奶，还一次又一次去巴黎看新的画。她只活了三十一岁，却画了好几百幅画。', 'Damals durften Mädchen kaum Malerei studieren, aber Paula gab nicht auf. Sie zog nach Worpswede, malte Kinder und alte Frauen und fuhr immer wieder nach Paris. Sie wurde nur 31 Jahre alt und malte doch Hunderte Bilder.'),
    works: [work('她画的孩子们', 'Ihre Kinderbilder', undefined, '她画的孩子不会假装微笑，他们很安静，看着你。她把孩子画得和大人一样重要。', 'Ihre Kinder lächeln nicht extra fürs Bild. Sie sind still und schauen dich an. Paula nahm Kinder so ernst wie Erwachsene.')],
  },
  {
    id: 'person:klimt', group: 'painter', arts: 'klimt', name: T('克里姆特', 'Gustav Klimt'), years: '1862–1918', icon: '✨', places: [],
    role: T('维也纳的画家，在画上用真正的金子。', 'Der Maler aus Wien, der echtes Gold auf seine Bilder legte.'),
    appears: inFilm('在艺术史动画里，他在维也纳把贝多芬的音乐画在墙上。', 'Im Kunstfilm malt er in Wien Beethovens Musik an die Wand.'),
    life: T('克里姆特的爸爸在金子上刻花纹。克里姆特长大以后，就把金子放到画里。他和朋友们在维也纳盖了一座自己的展览馆，屋顶上有一个金色的大球，叶子做的。', 'Klimts Vater war Goldgraveur. Später brachte Klimt das Gold in seine Bilder. Mit Freunden baute er in Wien ein eigenes Ausstellungshaus. Auf dem Dach sitzt eine goldene Kugel aus Blättern.'),
    works: [
      work('贝多芬墙画', 'Der Beethovenfries', 1902, '这是一幅很长很长的墙画。最后，大家一起唱歌，两个人紧紧抱在一起。这就是贝多芬的第九交响曲！', 'Ein sehr langes Wandbild. Am Ende singt ein Chor, und zwei Menschen umarmen sich. Das ist Beethovens neunte Sinfonie als Bild!'),
      work('吻', 'Der Kuss', 1908, '两个人站在开满花的草地上，身上披着一件金光闪闪的大袍子。', 'Zwei Menschen auf einer Blumenwiese, eingehüllt in einen goldenen Mantel.'),
    ],
    knows: [{ id: 'person:beethoven', how: T('贝多芬早就去世了，可是克里姆特把他的音乐画成了画。', 'Beethoven lebte längst nicht mehr, aber Klimt machte aus seiner Musik ein Bild.') }],
  },
  {
    id: 'person:kandinsky', group: 'painter', arts: 'kandinsky', name: T('康定斯基', 'Wassily Kandinsky'), years: '1866–1944', icon: '🔴', places: ['city:muenchen', 'city:weimar'],
    role: T('把音乐画成颜色和形状的画家。', 'Der Maler, der Musik in Farben und Formen verwandelte.'),
    appears: inFilm('在艺术史动画里，他先在慕尼黑画音乐，后来在包豪斯当老师。', 'Im Kunstfilm malt er in München Musik und wird später Lehrer am Bauhaus.'),
    life: T('康定斯基是俄国人，本来学法律。三十岁的时候，他决定当画家，就来到慕尼黑。他说，颜色像钢琴的琴键，每一种都有自己的声音。后来他在包豪斯学校当老师。', 'Kandinsky kam aus Russland und hatte Jura studiert. Mit dreißig wollte er Maler werden und zog nach München. Er fand: Farben sind wie Klaviertasten, jede hat ihren Klang. Später war er Lehrer am Bauhaus.'),
    works: [
      work('印象三：音乐会', 'Impression III (Konzert)', 1911, '他听了一场音乐会，画了这幅画。大大的黑色是钢琴，黄色从钢琴里流出来，那就是声音！', 'Nach einem Konzert malte er dieses Bild. Das große Schwarz ist der Flügel, und das Gelb strömt heraus wie der Klang!'),
      work('蓝骑士', 'Der Blaue Reiter', 1912, '他和朋友马尔克做了一本书，叫《蓝骑士》。为什么是蓝色？因为他们都喜欢蓝色，马尔克喜欢马，康定斯基喜欢骑士！', 'Mit seinem Freund Franz Marc machte er das Buch „Der Blaue Reiter“. Warum blau? Beide liebten Blau, Marc mochte Pferde und Kandinsky Reiter!'),
    ],
    knows: [{ id: 'person:muenter', how: T('他们一起画画，一起住在穆尔瑙的小房子里。', 'Sie malten zusammen und wohnten zusammen in Murnau.') }],
  },
  {
    id: 'person:muenter', group: 'painter', she: true, arts: 'muenter', name: T('加布里埃莱·蒙特', 'Gabriele Münter'), years: '1877–1962', icon: '🏔️', places: ['city:muenchen'],
    role: T('画蓝色的山的女画家，还救了朋友们的画。', 'Die Malerin der blauen Berge. Sie rettete die Bilder ihrer Freunde.'),
    appears: inFilm('在艺术史动画里，她在阿尔卑斯山边的穆尔瑙画画。', 'Im Kunstfilm malt sie in Murnau am Rand der Alpen.'),
    life: T('蒙特喜欢画画、拍照，还喜欢骑自行车。她在穆尔瑙买了一座小房子，朋友们都来画画。后来纳粹不准看这些画，她就悄悄把画藏在家里，没有人找到。八十岁的时候，她把这些画送给了慕尼黑的一座博物馆，今天我们都能去看。', 'Münter malte, fotografierte und fuhr gern Rad. In Murnau kaufte sie ein Haus, in dem die Freunde zusammen malten. Als die Nazis solche Bilder verboten, versteckte sie sie bei sich, und niemand fand sie. Mit achtzig schenkte sie sie dem Lenbachhaus in München.'),
    works: [work('穆尔瑙的画', 'Bilder aus Murnau', 1909, '黄色的房子、蓝色的山、粉色的云。她把很多小东西去掉，只留下最重要的颜色，外面再画一条黑线。', 'Gelbe Häuser, blaue Berge, rosa Wolken. Sie ließ Kleinigkeiten weg, behielt die wichtigsten Farben und zog schwarze Linien darum.')],
  },
  {
    id: 'person:beuys', group: 'painter', arts: 'beuys', name: T('博伊斯', 'Joseph Beuys'), years: '1921–1986', icon: '🌳', places: ['city:duesseldorf'],
    role: T('戴毡帽的艺术家。他把种树也变成了艺术。', 'Der Künstler mit dem Filzhut. Bei ihm wurde sogar Bäumepflanzen zu Kunst.'),
    appears: inFilm('在艺术史动画里，他从杜塞尔多夫去卡塞尔种树。', 'Im Kunstfilm fährt er von Düsseldorf nach Kassel und pflanzt Bäume.'),
    life: T('博伊斯在杜塞尔多夫当老师。他不只用颜料，还用毡子、蜂蜜和黄油一样的油脂做艺术。很多人看了会问：这也是艺术吗？他很喜欢大家这样问。', 'Beuys war Lehrer in Düsseldorf. Er nahm nicht nur Farbe, sondern auch Filz, Honig und Fett. Viele fragten: Ist das Kunst? Genau solche Fragen mochte er.'),
    works: [work('七千棵橡树', '7000 Eichen', 1982, '他请大家一起在卡塞尔种七千棵树，每棵树旁边放一块石头。树越长越高，石头一直那么大。最后一棵树是在他去世以后，1987 年种下的。', 'In Kassel wurden siebentausend Bäume gepflanzt, neben jeden kam ein Stein. Die Bäume wachsen, der Stein bleibt gleich. Den letzten Baum pflanzte man 1987, nach seinem Tod.')],
  },
  // ---------- musicians
  {
    id: 'person:mozart', group: 'composer', arts: 'mozart', name: T('莫扎特', 'Wolfgang Amadeus Mozart'), years: '1756–1791', icon: '🎼', places: [],
    role: T('萨尔茨堡的小天才，坐着马车到处演出。', 'Das Wunderkind aus Salzburg, das mit der Kutsche durch Europa fuhr.'),
    appears: inFilm('在艺术史动画里，他从萨尔茨堡搬到维也纳。', 'Im Kunstfilm zieht er von Salzburg nach Wien.'),
    life: T('莫扎特五岁就会写小曲子。爸爸带着他和姐姐南内尔坐马车去很多国家，给国王和女皇演奏。姐姐也弹得特别好！长大后，他搬到维也纳，写了六百多首曲子。', 'Mit fünf schrieb Mozart kleine Stücke. Mit Vater und Schwester Nannerl reiste er durch viele Länder und spielte vor Königen. Auch Nannerl spielte wunderbar! Später zog er nach Wien und schrieb über sechshundert Werke.'),
    works: [
      work('小夜曲', 'Eine kleine Nachtmusik', 1787, '四把琴一起拉，开头像在说：你好！快来听！这首曲子就是艺术史动画里放的那一段。', 'Streicher spielen zusammen, und der Anfang ruft: Hallo, hört her! Dieses Stück klingt auch im Kunstfilm.'),
      work('魔笛', 'Die Zauberflöte', 1791, '王子拿着一支魔法笛子，去救一位公主。陪他的是满身羽毛的捕鸟人帕帕盖诺，他最怕黑，最爱吃东西！', 'Ein Prinz sucht mit einer Zauberflöte die Prinzessin. Mit ihm geht der Vogelfänger Papageno im Federkleid, der sich leicht fürchtet und gern isst!'),
    ],
    knows: [{ id: 'person:bach', how: T('他没见过巴赫，可是在莱比锡听到巴赫的合唱曲，高兴极了。', 'Er traf Bach nie, aber in Leipzig hörte er eine Motette von ihm und war begeistert.') }],
  },
  {
    id: 'person:schubert', group: 'composer', arts: 'schubert', name: T('舒伯特', 'Franz Schubert'), years: '1797–1828', icon: '👓', places: [],
    role: T('写了六百多首歌的维也纳人。', 'Der Wiener, der über sechshundert Lieder schrieb.'),
    appears: inFilm('在艺术史动画里，歌德的诗飞到维也纳，他把它变成了歌。', 'Im Kunstfilm fliegt ein Gedicht von Goethe nach Wien, und er macht ein Lied daraus.'),
    life: T('舒伯特的爸爸是老师，他小时候在维也纳的合唱团里唱歌。他和朋友们常常晚上聚在一起，他弹琴，大家唱歌、跳舞，这种聚会叫“舒伯特之夜”。他只活了三十一岁。', 'Schuberts Vater war Lehrer, er selbst sang als Kind im Chor. Abends traf er sich mit Freunden, spielte Klavier, und alle sangen und tanzten. Das nannte man „Schubertiade“. Er wurde nur 31 Jahre alt.'),
    works: [
      work('鳟鱼', 'Die Forelle', 1817, '一条小鱼在清清的小溪里游来游去。你听钢琴，好像水在闪闪发光！', 'Eine kleine Forelle flitzt durch den klaren Bach. Im Klavier hörst du das Wasser glitzern!'),
      work('野玫瑰', 'Heidenröslein', 1815, '歌德写了野玫瑰的诗，舒伯特给它配上了音乐。', 'Goethe schrieb das Gedicht vom Röslein, Schubert die Musik dazu.'),
    ],
    knows: [
      { id: 'person:goethe', how: T('他把歌德的好多首诗变成了歌，还寄给歌德，可是歌德没有回信。', 'Er vertonte viele Gedichte von Goethe und schickte ihm Lieder, bekam aber keine Antwort.') },
      { id: 'person:beethoven', how: T('他们住在同一座城市。舒伯特非常敬佩贝多芬。', 'Beide lebten in Wien. Schubert verehrte Beethoven sehr.') },
    ],
  },
  {
    id: 'person:clara', group: 'composer', she: true, arts: 'clara', name: T('克拉拉·舒曼', 'Clara Schumann'), years: '1819–1896', icon: '🎹', places: ['city:duesseldorf'],
    role: T('全欧洲都知道的女钢琴家，自己也写曲子。', 'Die in ganz Europa berühmte Pianistin. Sie komponierte auch selbst.'),
    appears: inFilm('在艺术史动画里，她和罗伯特搬到莱茵河边。', 'Im Kunstfilm zieht sie mit Robert an den Rhein.'),
    life: T('克拉拉在莱比锡出生，九岁就在大音乐厅里弹琴。她和罗伯特·舒曼结了婚，有八个孩子。她一边照顾孩子，一边到处演出，还教很多学生弹琴。以前德国的一百马克纸币上，就有她的头像。', 'Clara wurde in Leipzig geboren und spielte mit neun im großen Konzertsaal. Mit Robert Schumann hatte sie acht Kinder. Sie gab Konzerte in vielen Ländern und unterrichtete. Früher war sie auf dem 100-Mark-Schein.'),
    works: [work('钢琴协奏曲', 'Klavierkonzert a-Moll', 1835, '她十几岁就写了这首大曲子，自己坐在钢琴前，和整个乐队一起演出！', 'Dieses große Stück schrieb sie als Jugendliche und spielte es selbst mit dem ganzen Orchester!')],
    knows: [
      { id: 'person:robert', how: T('他们是夫妻，一起写日记，一起弹琴。', 'Sie waren verheiratet, schrieben zusammen Tagebuch und musizierten.') },
      { id: 'person:mendelssohn', how: T('门德尔松指挥了她的钢琴协奏曲，他们是好朋友。', 'Mendelssohn dirigierte ihr Klavierkonzert. Sie waren befreundet.') },
      { id: 'person:brahms', how: T('他们当了一辈子的好朋友，写了好多好多信。', 'Sie blieben ihr Leben lang Freunde und schrieben sich viele Briefe.') },
    ],
  },
  {
    id: 'person:robert', group: 'composer', arts: 'robert', name: T('罗伯特·舒曼', 'Robert Schumann'), years: '1810–1856', icon: '🎶', places: ['city:duesseldorf'],
    role: T('给孩子们写了很多钢琴曲的音乐家。', 'Der Komponist, der viele Klavierstücke für Kinder schrieb.'),
    appears: inFilm('在艺术史动画里，他看见科隆大教堂，写出了像教堂一样高的音乐。', 'Im Kunstfilm sieht er den Kölner Dom und schreibt Musik, die so groß ist wie er.'),
    life: T('罗伯特的爸爸开书店，所以他从小读了很多书。他又爱书又爱音乐，最后选了音乐，可是他的音乐常常像在讲故事。他给自己的女儿写了好多小曲子，今天学钢琴的小朋友还在弹。', 'Roberts Vater war Buchhändler, darum las er viel. Er liebte Bücher und Musik, und seine Musik klingt oft wie eine Geschichte. Für seine Töchter schrieb er kleine Stücke, die Kinder heute noch üben.'),
    works: [
      work('莱茵交响曲', 'Rheinische Sinfonie', 1850, '他和克拉拉刚搬到莱茵河边，就写了这首曲子。里面有一段又慢又高大，好像走进了科隆大教堂。', 'Kaum am Rhein angekommen, schrieb er diese Musik. Ein Teil klingt langsam und hoch, als ginge man in den Kölner Dom.'),
      work('快乐的农夫', 'Fröhlicher Landmann', 1848, '农夫干完活，唱着歌回家。这是给小朋友弹的钢琴曲，也许你以后也会弹！', 'Der Bauer geht nach der Arbeit singend heim. Ein Klavierstück für Kinder, vielleicht spielst du es auch einmal!'),
    ],
    knows: [{ id: 'person:brahms', how: T('二十岁的勃拉姆斯来敲门，给他弹琴。罗伯特马上写文章告诉大家：这个年轻人太棒了！', 'Der zwanzigjährige Brahms klopfte an und spielte vor. Robert schrieb gleich in der Zeitung, wie großartig er sei.') }],
  },
  {
    id: 'person:wagner', group: 'composer', arts: 'wagner', name: T('瓦格纳', 'Richard Wagner'), years: '1813–1883', icon: '🎭', places: ['city:dresden'],
    role: T('把老传说变成大歌剧的音乐家。', 'Der Komponist, der aus alten Sagen große Opern machte.'),
    appears: inFilm('在艺术史动画里，他路过瓦尔特堡，后来在拜罗伊特盖了剧院。', 'Im Kunstfilm kommt er an der Wartburg vorbei und baut später ein Theater in Bayreuth.'),
    life: T('瓦格纳在莱比锡出生。他喜欢龙、骑士和宝藏的老故事，自己写词，自己写音乐。他也写过伤害犹太人的坏话，那是错的。我们可以听他的音乐，也要记住这件事。', 'Wagner wurde in Leipzig geboren. Er liebte alte Geschichten von Drachen, Rittern und Schätzen und schrieb Text und Musik selbst. Er schrieb auch Böses über Juden, und das war falsch. Man kann seine Musik hören und das trotzdem nicht vergessen.'),
    works: [work('尼伯龙根的指环', 'Der Ring des Nibelungen', 1876, '莱茵河底有一堆金子，三个水里的女孩看着它。有人偷走金子，做成了一枚魔法戒指，大家都想要。这个故事要演四个晚上！', 'Tief im Rhein bewachen drei Wassermädchen einen Goldschatz. Jemand stiehlt ihn und macht einen Zauberring, den alle haben wollen. Die Geschichte dauert vier Abende!')],
    knows: [{ id: 'person:liszt', how: T('李斯特在魏玛演出他的歌剧。后来瓦格纳和李斯特的女儿科西玛结了婚。', 'Liszt führte in Weimar seine Opern auf. Später heiratete Wagner Liszts Tochter Cosima.') }],
  },
  {
    id: 'person:bernstein', group: 'composer', arts: 'bernstein', name: T('伯恩斯坦', 'Leonard Bernstein'), years: '1918–1990', icon: '🎄', places: ['city:berlin'],
    role: T('美国的大指挥家，在柏林墙打开以后来指挥《欢乐颂》。', 'Der große Dirigent aus Amerika. Nach dem Mauerfall dirigierte er in Berlin die „Ode an die Freude“.'),
    appears: inFilm('在艺术史动画里，1989 年圣诞节，他在柏林指挥。', 'Im Kunstfilm dirigiert er Weihnachten 1989 in Berlin.'),
    life: T('伯恩斯坦会弹琴、会写曲子、会指挥，还在电视上给孩子们讲音乐，讲得特别有趣。他说，音乐是给所有人的。', 'Bernstein spielte Klavier, komponierte, dirigierte und erklärte Kindern im Fernsehen die Musik. Er fand: Musik ist für alle da.'),
    works: [work('西区故事', 'West Side Story', 1957, '这是一部音乐剧，在纽约的街上，大家又唱又跳。', 'Ein Musical aus den Straßen von New York, in dem viel gesungen und getanzt wird.')],
    knows: [{ id: 'person:beethoven', how: T('他在柏林指挥了贝多芬的第九交响曲，把“欢乐”唱成“自由”。', 'In Berlin dirigierte er Beethovens Neunte und ließ „Freiheit“ statt „Freude“ singen.') }],
  },
  // ---------- writers
  {
    id: 'person:walther', group: 'writer', arts: 'walther', name: T('瓦尔特', 'Walther von der Vogelweide'), years: '约 1170–1230', icon: '🪕', places: ['city:eisenach'],
    role: T('八百年前骑着马唱诗的歌手。', 'Der Sänger, der vor achthundert Jahren von Burg zu Burg ritt.'),
    appears: inFilm('在艺术史动画里，他从维也纳骑马唱到瓦尔特堡。', 'Im Kunstfilm reitet er singend von Wien zur Wartburg.'),
    life: T('那时候的诗是用来唱的。瓦尔特没有自己的家，他从一座城堡走到另一座城堡，唱歌给大家听。有一次，一位主教给他钱买了一件暖和的皮大衣，账本上还写着他的名字呢！', 'Gedichte wurden damals gesungen. Walther zog lange ohne eigenes Zuhause von Hof zu Hof. Einmal gab ihm ein Bischof Geld für einen warmen Pelzmantel, das steht sogar in einem alten Rechnungsbuch!'),
    works: [work('椴树下', 'Under der linden', undefined, '在草地上的椴树下，花儿都开了，夜莺在唱歌：汤达拉代！这是瓦尔特最有名的歌。', 'Unter der Linde auf der Wiese blühen Blumen, und die Nachtigall singt „tandaradei“. Das ist sein berühmtestes Lied.')],
  },
  {
    id: 'person:kafka', group: 'writer', arts: 'kafka', name: T('卡夫卡', 'Franz Kafka'), years: '1883–1924', icon: '🪲', places: [],
    role: T('布拉格的作家，晚上写奇怪的故事。', 'Der Schriftsteller aus Prag, der nachts seltsame Geschichten schrieb.'),
    appears: inFilm('在艺术史动画里，他在布拉格写大虫子的故事。', 'Im Kunstfilm schreibt er in Prag die Geschichte vom Käfer.'),
    life: T('卡夫卡住在布拉格，说德语。他白天在保险公司上班，晚上才写故事。他去世前请朋友马克斯把没写完的书都烧掉，可是朋友没有烧，所以我们今天还能读到。', 'Kafka lebte in Prag und schrieb auf Deutsch. Tagsüber arbeitete er bei einer Versicherung, nachts schrieb er. Sein Freund Max sollte die Texte nach seinem Tod verbrennen. Er tat es nicht, darum können wir sie lesen.'),
    works: [work('变形记', 'Die Verwandlung', 1915, '有一天早上，格里高尔醒来，发现自己变成了一只大虫子！他还想去上班呢。这个故事是写给大人的，你长大了可以读。', 'Eines Morgens wacht Gregor auf und ist ein großes Ungeziefer! Dabei will er doch zur Arbeit. Eine Geschichte für später, wenn du groß bist.')],
  },
  {
    id: 'person:brecht', group: 'writer', arts: 'brecht', name: T('布莱希特', 'Bertolt Brecht'), years: '1898–1956', icon: '🎬', places: ['city:augsburg', 'city:berlin'],
    role: T('写戏的人，喜欢让演员突然唱起歌来。', 'Der Stückeschreiber, bei dem die Schauspieler plötzlich singen.'),
    appears: inFilm('在艺术史动画里，他从奥格斯堡来到柏林。', 'Im Kunstfilm kommt er von Augsburg nach Berlin.'),
    life: T('布莱希特在奥格斯堡长大，后来去柏林写戏。1933 年他只好逃走，在好多国家住过，战争以后才回来。他写戏，是想让大家看完以后动脑筋：这样公平吗？', 'Brecht wuchs in Augsburg auf und ging nach Berlin. 1933 musste er fliehen, lebte in vielen Ländern und kam erst nach dem Krieg zurück. Seine Stücke sollen uns fragen lassen: Ist das gerecht?'),
    works: [work('三分钱歌剧', 'Die Dreigroschenoper', 1928, '布莱希特写词，库尔特·魏尔写音乐。里面的歌大家都会哼，以前的柏林人走在街上都在唱。', 'Brecht schrieb den Text und Kurt Weill die Musik. Die Lieder wurden so beliebt, dass man sie überall summte.')],
  },
  {
    id: 'person:kaestner', group: 'writer', arts: 'kaestner', name: T('凯斯特纳', 'Erich Kästner'), years: '1899–1974', icon: '🕵️', places: ['city:dresden', 'city:berlin', 'city:muenchen'],
    role: T('专门给孩子写书的作家。', 'Der Schriftsteller, der so gern für Kinder schrieb.'),
    appears: inFilm('在艺术史动画里，他从德累斯顿来到柏林，写了小侦探埃米尔。', 'Im Kunstfilm kommt er von Dresden nach Berlin und erfindet Emil.'),
    life: T('凯斯特纳在德累斯顿长大，非常爱他的妈妈。1933 年，纳粹烧了他的书，他就站在旁边看着。他没有走，后来住在慕尼黑，继续给孩子写书。他觉得，孩子都很聪明，要对他们说真话。', 'Kästner wuchs in Dresden auf und liebte seine Mutter sehr. 1933 verbrannten die Nazis seine Bücher, und er stand dabei. Er blieb im Land und lebte später in München. Er fand: Kinder sind klug, man muss ihnen die Wahrheit sagen.'),
    works: [
      work('埃米尔擒贼记', 'Emil und die Detektive', 1929, '埃米尔坐火车去柏林，路上钱被偷了！一群柏林的孩子来帮忙，一起跟着小偷，最后抓住了他。', 'Emil fährt mit dem Zug nach Berlin, und unterwegs wird sein Geld gestohlen! Eine Bande Berliner Kinder hilft ihm, den Dieb zu fangen.'),
      work('两个小洛特', 'Das doppelte Lottchen', 1949, '两个女孩在夏令营见面，长得一模一样，原来她们是双胞胎！她们悄悄换了家，想让爸爸妈妈重新在一起。', 'Zwei Mädchen treffen sich im Ferienheim und sehen genau gleich aus. Sie sind Zwillinge! Heimlich tauschen sie die Rollen, damit die Eltern wieder zusammenfinden.'),
    ],
  },
  // ---------- a king who built for the arts
  {
    id: 'person:ludwig2', group: 'ruler', arts: 'ludwig2', name: T('国王路德维希二世', 'König Ludwig II.'), years: '1845–1886', icon: '🏰', places: ['poi:neuschwanstein'],
    role: T('童话国王，盖了新天鹅堡。', 'Der Märchenkönig, der Neuschwanstein baute.'),
    appears: inFilm('在艺术史动画里，他站在阿尔卑斯山边的新天鹅堡旁。', 'Im Kunstfilm steht er bei Neuschwanstein am Rand der Alpen.'),
    life: T('路德维希十八岁就当了巴伐利亚的国王。他不喜欢打仗，也不喜欢开会，最喜欢音乐、传说和山。他盖城堡花了太多钱，别人就不让他当国王了。今天，好多好多人来看他的城堡。', 'Mit achtzehn wurde Ludwig König von Bayern. Kriege und Sitzungen mochte er nicht, lieber Musik, Sagen und Berge. Seine Schlösser kosteten so viel, dass man ihn absetzte. Heute kommen Menschen aus aller Welt, um sie zu sehen.'),
    works: [work('新天鹅堡', 'Schloss Neuschwanstein', 1869, '他在高高的山石上盖了一座白色的城堡，墙上画着骑士和天鹅的传说。他自己只在里面住了大约半年。', 'Auf einem Felsen ließ er ein weißes Schloss bauen, mit Sagen von Rittern und Schwänen an den Wänden. Er selbst wohnte nur etwa ein halbes Jahr darin.')],
    knows: [{ id: 'person:wagner', how: T('国王最爱瓦格纳的音乐，给他很多钱，让他能写歌剧、盖剧院。', 'Der König liebte Wagners Musik und gab ihm viel Geld für Opern und Theater.') }],
  },
];
