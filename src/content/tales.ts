// Full-length stories (2026-12-23, family wish): tapping a place that has a fairy tale
// or legend, or a writer's work, plays the whole story, 5–10 minutes, one sentence per
// scene with a big picture. Our own retellings for small children: warm, no scary or
// cruel parts (softened endings are marked in `note`). Bilingual zh + de.
import type { Bi } from './types';

export interface Scene { pic: string; zh: string; de: string }
export interface Tale {
  id: string;                     // 'tale:rattenfaenger'
  title: Bi;
  kind: 'fairytale' | 'legend' | 'work' | 'life';
  chapters?: { at: number; title: Bi }[];   // scene index where each chapter starts (life stories)
  places: string[];               // map features that show the 📖 badge and the play button
  person?: string;                // 'person:goethe' for works
  source: Bi;                     // where the story comes from
  note?: string;                  // for parents / authors
  scenes: Scene[];
}

const T = (zh: string, de: string): Bi => ({ zh, de });
const s = (pic: string, zh: string, de: string): Scene => ({ pic, zh, de });

export const TALES: Tale[] = [
  // ------------------------------------------------------------------ Hameln
  {
    id: 'tale:rattenfaenger', kind: 'fairytale',
    title: T('哈默尔恩的吹笛人', 'Der Rattenfänger von Hameln'),
    places: ['poi:rattenfaenger', 'city:hameln'],
    source: T('德国传说，格林兄弟写进了《德国传说集》', 'Deutsche Sage, aufgeschrieben von den Brüdern Grimm'),
    note: 'Softened ending: the children are led to a happy meadow and come home once the town keeps its promise (a common children\'s version). The original has the children vanish.',
    scenes: [
      s('🏘️', '很久很久以前，在威悉河边，有一座漂亮的小城，叫哈默尔恩。', 'Vor langer Zeit lag an der Weser eine hübsche kleine Stadt namens Hameln.'),
      s('🌾', '城里的人种麦子、烤面包，磨坊的水车整天咕噜咕噜地转。', 'Die Leute bauten Korn an, backten Brot, und das Mühlrad drehte sich den ganzen Tag.'),
      s('🐀', '可是有一年，城里来了好多好多老鼠。', 'Doch eines Jahres kamen viele, viele Ratten in die Stadt.'),
      s('🧀', '老鼠钻进厨房，偷吃奶酪；钻进面包房，啃坏了面包。', 'Sie fraßen den Käse in den Küchen und knabberten das Brot in der Bäckerei an.'),
      s('🎩', '老鼠还跳进男人的帽子里，在小床上打滚，吱吱吱，吵得大家睡不着觉。', 'Sie sprangen in Hüte, tobten in den Betten und quiekten, sodass niemand schlafen konnte.'),
      s('🐈', '人们养了猫，可猫看见这么多老鼠，自己都吓得躲起来了。', 'Man holte Katzen, aber die Katzen versteckten sich vor so vielen Ratten.'),
      s('🏛️', '大家跑到市政厅，对市长喊：“快想想办法吧！”', 'Alle liefen zum Rathaus und riefen: „Herr Bürgermeister, tun Sie etwas!“'),
      s('😟', '市长挠挠头，说：“谁能赶走老鼠，我就给他一千个金币！”', 'Der Bürgermeister kratzte sich am Kopf: „Wer die Ratten vertreibt, bekommt tausend Goldstücke!“'),
      s('🧑‍🎤', '第二天，城门口来了一个奇怪的人。', 'Am nächsten Tag kam ein seltsamer Mann ans Stadttor.'),
      s('🎨', '他穿着一件花花绿绿的衣服，一半红，一半黄，帽子上插着一根长长的羽毛。', 'Er trug ein buntes Gewand, halb rot, halb gelb, und eine lange Feder am Hut.'),
      s('🪈', '他的腰上挂着一支小小的木笛。', 'An seinem Gürtel hing eine kleine Flöte.'),
      s('🗣️', '他对市长说：“我能赶走所有的老鼠，你真的会给我一千个金币吗？”', '„Ich vertreibe alle Ratten“, sagte er. „Bekomme ich dann wirklich tausend Goldstücke?“'),
      s('🤝', '市长连忙点头：“当然，当然，我说话算话！”', '„Natürlich!“, nickte der Bürgermeister. „Ich halte mein Wort!“'),
      s('🎶', '吹笛人走到大街上，把笛子放到嘴边，吹起了一支奇妙的曲子。', 'Der Mann ging auf die Straße und spielte eine wundersame Melodie.'),
      s('👂', '曲子轻轻的，甜甜的，像风吹过麦田。', 'Sie klang leise und süß, wie Wind über einem Kornfeld.'),
      s('🐀', '突然，一只老鼠从墙洞里探出头来，竖起耳朵听。', 'Plötzlich streckte eine Ratte den Kopf aus einem Loch und spitzte die Ohren.'),
      s('🐀🐀', '接着，两只、十只、一百只，所有的老鼠都跑了出来！', 'Dann kamen zwei, zehn, hundert, alle Ratten kamen heraus!'),
      s('🚶', '吹笛人一边吹，一边慢慢往前走，老鼠们就排着队跟在他后面。', 'Der Flötenspieler ging langsam voran, und die Ratten liefen in einer langen Reihe hinterher.'),
      s('🌊', '他一直走到威悉河边，走进浅浅的河水里。', 'Er ging bis zur Weser und hinein ins flache Wasser.'),
      s('💨', '老鼠们跟着跳进河里，河水哗啦哗啦，把它们全都冲走了，冲到很远很远的地方。', 'Die Ratten sprangen hinterher, und der Fluss trug sie weit, weit fort.'),
      s('🎉', '城里一只老鼠也没有了！大家高兴得又唱又跳。', 'Keine einzige Ratte war mehr da! Alle sangen und tanzten.'),
      s('💰', '吹笛人回到市政厅，说：“老鼠走了，请给我一千个金币吧。”', 'Der Flötenspieler kam zurück: „Die Ratten sind fort. Bitte gebt mir die tausend Goldstücke.“'),
      s('😏', '可是市长心想：老鼠已经走了，干嘛还要给这么多钱呢？', 'Doch der Bürgermeister dachte: Die Ratten sind ja schon weg. Warum so viel bezahlen?'),
      s('🪙', '他只拿出五十个金币，说：“你不过吹了一会儿笛子，这些就够了！”', 'Er gab nur fünfzig Münzen: „Du hast doch nur ein bisschen Flöte gespielt!“'),
      s('😔', '吹笛人的脸沉了下来：“你说话不算话。好，你会后悔的。”', 'Der Mann wurde ernst: „Du hältst dein Wort nicht. Das wirst du bereuen.“'),
      s('⛪', '过了几天，是一个星期天的早上，大人们都去教堂了。', 'Ein paar Tage später, an einem Sonntagmorgen, waren die Erwachsenen in der Kirche.'),
      s('🪈', '吹笛人又回来了，这一次，他吹的是另一支曲子。', 'Da kam der Flötenspieler wieder und spielte eine andere Melodie.'),
      s('🧒', '这支曲子特别欢快，城里所有的小孩子一听到，就从家里跑了出来。', 'Sie klang so fröhlich, dass alle Kinder der Stadt aus den Häusern liefen.'),
      s('💃', '孩子们拍着手，蹦蹦跳跳，跟着吹笛人出了城门。', 'Die Kinder klatschten, hüpften und folgten ihm zum Stadttor hinaus.'),
      s('⛰️', '他们走过田野，走到一座小山前。山上开了一扇门，门里是一片开满鲜花的大草地。', 'Sie gingen bis zu einem Berg. Dort öffnete sich ein Tor zu einer großen Blumenwiese.'),
      s('🌼', '孩子们在草地上玩捉迷藏、吃甜甜的苹果，玩得开心极了。', 'Dort spielten die Kinder Verstecken und aßen süße Äpfel.'),
      s('😱', '大人们从教堂出来，发现孩子们都不见了，急得哭了起来。', 'Als die Erwachsenen aus der Kirche kamen, waren alle Kinder fort. Sie weinten.'),
      s('👦', '只有一个跑得慢的小男孩回来了，他说：“我们跟着吹笛人去了山那边！”', 'Nur ein Junge, der langsam lief, kam zurück: „Wir sind dem Flötenspieler zum Berg gefolgt!“'),
      s('🏃', '市长赶紧捧着一千个金币，跑到山前，大声喊：“对不起！我错了！”', 'Der Bürgermeister rannte mit den tausend Goldstücken zum Berg: „Es tut mir leid!“'),
      s('🙇', '“我答应过的事，就应该做到。请把孩子们送回来吧！”', '„Was man verspricht, muss man halten. Bitte bring die Kinder zurück!“'),
      s('🪈', '吹笛人收下金币，又吹起了笛子，这一次曲子温柔得像晚安歌。', 'Der Flötenspieler nahm das Gold und spielte ein sanftes Lied wie ein Schlaflied.'),
      s('🤗', '孩子们一个接一个地走出山门，扑进了爸爸妈妈的怀里。', 'Ein Kind nach dem anderen kam heraus und lief in die Arme seiner Eltern.'),
      s('📜', '从那以后，哈默尔恩的人都记住了一件事：说过的话，一定要算数。', 'Seitdem wissen alle in Hameln: Was man verspricht, das muss man halten.'),
      s('🐾', '今天你去哈默尔恩，还能在路面上找到一只只铜做的小老鼠，它们会带你走过这个故事。', 'Heute findest du in Hameln kleine Ratten aus Messing auf dem Pflaster. Sie führen dich durch die Geschichte.'),
      s('❓', '小扫想问你：你答应过别人什么事吗？你做到了吗？', 'Besi fragt dich: Hast du schon einmal etwas versprochen? Hast du es gehalten?'),
    ],
  },

  // ------------------------------------------------------------------ Bremen
  {
    id: 'tale:stadtmusikanten', kind: 'fairytale',
    title: T('不来梅的音乐家', 'Die Bremer Stadtmusikanten'),
    places: ['city:bremen'],
    person: 'person:grimm',
    source: T('格林童话', 'Kinder- und Hausmärchen der Brüder Grimm'),
    scenes: [
      s('🫏', '从前，有一头驴，它给主人驮了很多很多年的麦子口袋。', 'Es war einmal ein Esel, der viele Jahre lang Kornsäcke für seinen Herrn getragen hatte.'),
      s('👴', '后来驴老了，背不动了，主人就不想再喂它了。', 'Nun war er alt und schwach, und sein Herr wollte ihn nicht mehr füttern.'),
      s('💡', '驴想：“我的嗓子还很响亮，我要去不来梅，当一个城市音乐家！”', 'Da dachte der Esel: „Meine Stimme ist noch laut. Ich gehe nach Bremen und werde Stadtmusikant!“'),
      s('🛤️', '它走啊走，看见路边躺着一条狗，累得直喘气。', 'Unterwegs fand er einen Hund, der müde am Weg lag und keuchte.'),
      s('🐕', '狗说：“我老了，跑不动，不能再帮主人打猎了，他就不要我了。”', '„Ich bin alt und kann nicht mehr jagen“, sagte der Hund. „Mein Herr will mich nicht mehr.“'),
      s('🥁', '驴说：“跟我去不来梅吧！我弹琴，你敲鼓！”狗高兴地摇起了尾巴。', '„Komm mit nach Bremen!“, sagte der Esel. „Ich spiele die Laute, du die Pauke.“ Der Hund wedelte froh.'),
      s('🐈', '没走多远，它们看见一只猫坐在路边，脸拉得长长的，像下了三天雨。', 'Bald sahen sie eine Katze am Weg sitzen, mit einem Gesicht wie drei Tage Regenwetter.'),
      s('😿', '猫说：“我的牙齿钝了，抓不到老鼠了，女主人就要赶我走。”', '„Meine Zähne sind stumpf, ich fange keine Mäuse mehr“, klagte sie. „Man will mich loswerden.“'),
      s('🎵', '“跟我们去不来梅吧！你晚上唱歌最好听了！”猫也跟上了。', '„Komm mit nach Bremen! Du singst doch so schön in der Nacht!“ Und die Katze ging mit.'),
      s('🐓', '它们走过一个农庄，看见一只公鸡站在大门上，扯着嗓子拼命地叫。', 'Bei einem Bauernhof saß ein Hahn auf dem Tor und schrie aus Leibeskräften.'),
      s('🍲', '公鸡说：“明天家里来客人，女主人想把我做成汤！我要趁今天多叫几声。”', '„Morgen kommen Gäste, und die Köchin will Suppe aus mir kochen!“, rief er.'),
      s('🤝', '驴说：“别难过，跟我们走吧，你的嗓子这么好，我们一起去当音乐家！”', '„Komm lieber mit uns“, sagte der Esel. „Mit deiner Stimme machen wir zusammen Musik!“'),
      s('🌲', '四个朋友一起往不来梅走。可是不来梅太远了，天黑的时候，它们走进了一片大森林。', 'Die vier wanderten los. Doch Bremen war weit, und am Abend kamen sie in einen großen Wald.'),
      s('🌙', '驴和狗躺在大树底下，猫爬上树枝，公鸡飞到了最高的树梢上。', 'Esel und Hund legten sich unter einen Baum, die Katze kletterte hinauf, der Hahn flog bis in die Spitze.'),
      s('💡', '公鸡往四周看，忽然叫道：“那边有一点亮光，一定有座房子！”', 'Der Hahn schaute sich um: „Dort hinten brennt ein Licht! Da muss ein Haus sein!“'),
      s('🏠', '它们悄悄走过去。驴最高，它把头伸到窗户边往里看。', 'Sie schlichen hin. Der Esel war der Größte und schaute durchs Fenster.'),
      s('🍗', '“我看见一张大桌子，上面摆满了好吃的，还有几个强盗坐在那儿大吃大喝！”', '„Ich sehe einen Tisch voller Essen, und Räuber sitzen daran und lassen es sich schmecken!“'),
      s('🤔', '四个朋友饿极了。它们凑在一起想办法，怎么才能把强盗赶走呢？', 'Die vier hatten großen Hunger. Wie konnten sie die Räuber vertreiben?'),
      s('🗼', '驴把前脚搭在窗台上，狗跳到驴的背上，猫爬到狗的背上，公鸡飞到猫的头上。', 'Der Esel stellte sich ans Fenster, der Hund sprang auf seinen Rücken, die Katze auf den Hund, der Hahn auf die Katze.'),
      s('📢', '数到三，它们一起开始“唱歌”：驴叫“嗯昂”，狗叫“汪汪”，猫叫“喵呜”，公鸡叫“喔喔喔”！', 'Auf drei machten sie Musik: Der Esel schrie, der Hund bellte, die Katze miaute, der Hahn krähte!'),
      s('💥', '它们一下子从窗户冲了进去，玻璃稀里哗啦地响。', 'Dann stürzten sie durchs Fenster hinein, dass die Scheiben klirrten.'),
      s('🏃', '强盗们以为来了一个大怪物，吓得跳起来，一口气逃进了森林深处。', 'Die Räuber dachten, ein Ungeheuer käme, und rannten in den tiefen Wald.'),
      s('😋', '四个朋友坐到桌边，美美地吃了一顿，吃得肚子圆滚滚的。', 'Die vier Freunde setzten sich an den Tisch und aßen, bis sie kugelrund waren.'),
      s('😴', '吃饱了，它们吹灭蜡烛，各自找地方睡觉：驴睡在院子的草堆上，狗睡在门后，猫睡在暖暖的炉灰旁，公鸡睡在房梁上。', 'Dann löschten sie das Licht und schliefen: der Esel im Hof, der Hund hinter der Tür, die Katze am warmen Herd, der Hahn auf dem Balken.'),
      s('🕵️', '半夜，强盗头子派一个强盗回来看看，房子里到底有什么。', 'In der Nacht schickte der Räuberhauptmann einen Räuber zurück, um nachzusehen.'),
      s('👀', '屋里黑漆漆的。强盗看见炉边有两点亮光，以为是火炭，就拿火柴去点。', 'Im Haus war es dunkel. Der Räuber sah zwei glühende Punkte am Herd und hielt sie für Kohlen.'),
      s('🐈', '原来那是猫的眼睛！猫跳起来，“喵呜”一声抓了他一下。', 'Aber es waren die Augen der Katze! Sie sprang auf und kratzte ihn.'),
      s('🐕', '强盗吓得往门口跑，狗在门后“汪”地咬住了他的裤腿。', 'Er rannte zur Tür, und der Hund zwickte ihn ins Bein.'),
      s('🫏', '跑到院子里，驴抬起后腿，轻轻踢了他一下。', 'Im Hof gab ihm der Esel einen Tritt mit dem Hinterbein.'),
      s('🐓', '公鸡也醒了，在房梁上大叫：“喔喔喔！”', 'Und der Hahn rief vom Balken: „Kikeriki!“'),
      s('😵', '强盗跑回森林，喘着气说：“屋里有个巫婆抓我的脸，门后有人用刀扎我的腿，院子里有个黑怪物用大棒打我，房顶上还有个法官大喊：把坏蛋抓过来！”', 'Der Räuber rannte zurück: „Im Haus sitzt eine Hexe, die kratzt, hinter der Tür ein Mann mit Messer, im Hof ein Ungeheuer mit Keule, und oben ruft der Richter: Bringt mir den Schelm!“'),
      s('🙅', '强盗们再也不敢回来了。', 'Da trauten sich die Räuber nie wieder zurück.'),
      s('🏡', '四个朋友很喜欢这座小房子，就一直住在那里，每天一起唱歌。', 'Den vier Freunden gefiel das Haus so gut, dass sie für immer dort blieben und jeden Tag zusammen sangen.'),
      s('🗿', '它们最后也没有走到不来梅。可是今天在不来梅市政厅旁边，有一座它们叠在一起的铜像。', 'Nach Bremen kamen sie nie. Aber heute steht in Bremen am Rathaus ein Denkmal der vier, übereinander.'),
      s('🍀', '听说摸一摸驴的前腿，就会有好运气，所以驴的腿被大家摸得亮亮的。', 'Wer die Vorderbeine des Esels anfasst, hat Glück. Darum glänzen sie ganz hell.'),
      s('❓', '小扫想问你：它们四个，谁本领最大？还是它们在一起的时候最厉害？', 'Besi fragt: Wer von den vieren war am stärksten? Oder waren sie zusammen am stärksten?'),
    ],
  },

  // ------------------------------------------------------------------ Goethe
  {
    id: 'tale:zauberlehrling', kind: 'work',
    title: T('魔法师的学徒', 'Der Zauberlehrling'),
    places: ['city:weimar', 'poi:goethes-gartenhaus'],
    person: 'person:goethe',
    source: T('歌德的诗，1797 年', 'Ballade von Goethe, 1797'),
    scenes: [
      s('🏰', '很久以前，在一座高高的石头房子里，住着一位白胡子的老魔法师。', 'Vor langer Zeit lebte in einem hohen Steinhaus ein alter Zaubermeister mit weißem Bart.'),
      s('📕', '他有一本厚厚的魔法书，书里写满了神奇的咒语。', 'Er hatte ein dickes Zauberbuch voller geheimnisvoller Sprüche.'),
      s('👦', '老魔法师收了一个小学徒。学徒每天扫地、擦桌子，还要去河边挑水，把大木桶装满。', 'Er hatte einen jungen Lehrling. Der musste fegen, putzen und Wasser vom Fluss holen, bis die große Wanne voll war.'),
      s('😩', '挑水最累了。学徒一边挑一边想：“要是我也会魔法就好了！”', 'Wasser tragen war am anstrengendsten. „Wenn ich doch zaubern könnte!“, dachte der Lehrling.'),
      s('👀', '他常常偷偷看老魔法师念咒语，把那些奇怪的话都记在心里。', 'Heimlich hörte er zu, wenn der Meister zauberte, und merkte sich die Worte.'),
      s('🚪', '有一天，老魔法师说：“我要出门一趟。你好好干活，别乱碰我的东西。”', 'Eines Tages sagte der Meister: „Ich gehe fort. Arbeite fleißig und rühr nichts an.“'),
      s('😁', '门一关上，学徒就笑了：“太好了，现在我来当魔法师！”', 'Kaum war die Tür zu, grinste der Lehrling: „Jetzt bin ich der Zaubermeister!“'),
      s('🧹', '他看见墙角有一把旧扫帚，扫帚头上的草都翘起来了。', 'In der Ecke stand ein alter Besen mit struppigen Borsten.'),
      s('✨', '学徒挥挥手，学着老魔法师的样子念道：“扫帚扫帚，快快长出两条腿！”', 'Der Lehrling hob die Hand wie der Meister und rief: „Besen, Besen, wachse Beine!“'),
      s('🦵', '扫帚抖了一下，真的长出了两条细细的腿！', 'Der Besen zitterte, und wirklich, er bekam zwei dünne Beine!'),
      s('🪣', '“再给你一个头，拿上水桶，去河边给我挑水！”', '„Und nun einen Kopf! Nimm den Eimer und hol Wasser vom Fluss!“'),
      s('🏃', '扫帚拎起水桶，噔噔噔跑到河边，舀满水，又噔噔噔跑回来，哗啦一声倒进大木桶。', 'Der Besen nahm den Eimer, lief zum Fluss, schöpfte Wasser, lief zurück und goss es in die Wanne.'),
      s('😎', '学徒坐在椅子上，翘着脚，看得可开心了：“哈哈，我可真厉害！”', 'Der Lehrling legte die Füße hoch: „Ha, bin ich ein toller Zauberer!“'),
      s('🔁', '扫帚跑过去，跑回来；又跑过去，又跑回来，快得像一阵风。', 'Der Besen lief hin und her, hin und her, schnell wie der Wind.'),
      s('🛁', '没过多久，大木桶就装满了。', 'Bald war die Wanne voll.'),
      s('✋', '“好了好了，够了！停下吧！”学徒喊。', '„Genug! Halt! Stopp!“, rief der Lehrling.'),
      s('🧹', '可是扫帚好像没听见，又拎着一桶水回来了，哗啦！', 'Aber der Besen hörte nicht und brachte noch einen Eimer. Platsch!'),
      s('😰', '学徒这才想起来：让扫帚停下来的咒语，他根本没学会！', 'Da merkte der Lehrling: Das Wort zum Aufhören hatte er nie gelernt!'),
      s('💦', '水从木桶里漫出来，流到地上，流过门槛，流进了每一个房间。', 'Das Wasser lief über die Wanne, über den Boden, über die Schwelle, in alle Zimmer.'),
      s('🗣️', '学徒急得乱喊：“扫帚停！扫帚回去！扫帚别动！”可是一句都不对。', '„Besen, halt! Besen, zurück! Besen, steh!“ Doch kein Wort war das richtige.'),
      s('🪓', '学徒没有办法，抓起一把斧头，“咔嚓”一下，把扫帚劈成了两半。', 'In seiner Not nahm der Lehrling ein Beil und spaltete den Besen in zwei Teile.'),
      s('😮', '他刚松了一口气，地上的两半扫帚却都站了起来。', 'Er atmete auf, doch da standen beide Hälften auf.'),
      s('🧹🧹', '现在变成了两把扫帚，一人拎一个桶，一起跑去挑水！', 'Jetzt waren es zwei Besen, und beide holten Wasser!'),
      s('🌊', '水越来越多，没过了学徒的脚，没过了他的膝盖，桌子椅子都漂了起来。', 'Das Wasser stieg bis zu seinen Knien, Tische und Stühle schwammen herum.'),
      s('😭', '学徒站在椅子上，大声哭喊：“师父！师父！快回来救救我吧！”', 'Der Lehrling stand auf einem Stuhl und rief: „Meister! Meister! Komm und hilf mir!“'),
      s('🧙‍♂️', '就在这时，门开了，老魔法师回来了。', 'Da öffnete sich die Tür, und der alte Meister kam herein.'),
      s('🪄', '他看了一眼，不慌不忙地举起手，说了一句短短的咒语：“回到墙角去，扫帚！”', 'Er sah sich um, hob ruhig die Hand und sprach: „In die Ecke, Besen! Besen!“'),
      s('🧹', '两把扫帚一下子停住了，变回了一把普普通通的旧扫帚，乖乖地靠在墙角。', 'Sofort standen die Besen still und wurden wieder ein einziger alter Besen in der Ecke.'),
      s('💧', '水也一点一点退了下去。', 'Und das Wasser lief langsam ab.'),
      s('🙇', '学徒低着头，红着脸说：“师父，对不起，我以为我会了。”', 'Der Lehrling sagte mit rotem Kopf: „Verzeihung, Meister. Ich dachte, ich kann es.“'),
      s('😊', '老魔法师摸摸他的头：“魔法要一步一步学。只会开始、不会停下，那可不行。”', 'Der Meister strich ihm über den Kopf: „Zaubern lernt man Schritt für Schritt. Anfangen allein reicht nicht.“'),
      s('🧽', '那天晚上，学徒老老实实地拿起抹布，把每一个房间都擦干了。', 'An diesem Abend wischte der Lehrling brav alle Zimmer trocken.'),
      s('✍️', '这个故事是诗人歌德写的一首诗。最有名的一句是：“我叫来的精灵，我再也赶不走了！”', 'Diese Geschichte ist ein Gedicht von Goethe. Berühmt ist der Satz: „Die ich rief, die Geister, werd ich nun nicht los.“'),
      s('🧹', '那把会挑水的扫帚后来去哪儿了呢？它跑出来了，变成了我们的小扫！', 'Und der Besen? Er ist entwischt und wurde unser Besi!'),
      s('😉', '小扫说：“我现在可听话了。你喊停，我就停！”', 'Besi sagt: „Ich bin jetzt ganz brav. Wenn du Stopp sagst, halte ich an!“'),
      s('❓', '小扫想问你：你有没有什么本领，是一步一步慢慢学会的？', 'Besi fragt: Was hast du schon Schritt für Schritt gelernt?'),
    ],
  },

  // ------------------------------------------------------------------ Schiller
  {
    id: 'tale:tell', kind: 'work',
    title: T('威廉·退尔', 'Wilhelm Tell'),
    places: ['poi:schillers-wohnhaus'],
    person: 'person:schiller',
    source: T('席勒的戏剧，1804 年（瑞士传说）', 'Drama von Schiller, 1804 (Schweizer Sage)'),
    scenes: [
      s('🏔️', '在瑞士的大山里，有一片蓝蓝的湖，湖边的小村子里住着一个猎人，叫威廉·退尔。', 'In den Schweizer Bergen, an einem blauen See, lebte ein Jäger namens Wilhelm Tell.'),
      s('🏹', '退尔是全村射箭最准的人，他的弓叫“十字弓”。', 'Tell war der beste Schütze im Dorf. Er hatte eine Armbrust.'),
      s('👦', '他有一个儿子叫瓦尔特，瓦尔特最喜欢跟着爸爸去山里。', 'Er hatte einen Sohn, Walter, der am liebsten mit dem Vater in die Berge ging.'),
      s('🚣', '退尔还很勇敢。湖上起大风浪的时候，别人都不敢划船，他却敢划船去救人。', 'Tell war auch mutig. Bei Sturm ruderte er über den See, um Menschen zu retten.'),
      s('😠', '那时候，这里来了一个很凶的官员，叫盖斯勒。', 'Damals herrschte dort ein strenger Vogt namens Gessler.'),
      s('💰', '盖斯勒让大家交很多很多税，谁不听话，就把谁关起来。', 'Er verlangte viel Geld von den Leuten und sperrte jeden ein, der nicht gehorchte.'),
      s('🎩', '有一天，他在村子的广场上竖起一根高高的杆子，把自己的帽子挂在上面。', 'Eines Tages ließ er auf dem Dorfplatz eine Stange aufstellen und seinen Hut daraufhängen.'),
      s('📢', '他宣布：“每个走过这里的人，都要对着这顶帽子鞠躬！”', 'Er befahl: „Jeder, der vorbeigeht, muss sich vor diesem Hut verbeugen!“'),
      s('🙇', '村里的人很害怕，走过的时候只好低头弯腰。', 'Die Leute hatten Angst und verbeugten sich.'),
      s('🚶', '可是有一天，退尔牵着瓦尔特的手走过广场，他没有鞠躬。', 'Doch eines Tages ging Tell mit Walter über den Platz und verbeugte sich nicht.'),
      s('🤔', '退尔想：“对着一顶帽子鞠躬？这太傻了。”', 'Tell dachte: „Mich vor einem Hut verbeugen? Wie dumm.“'),
      s('💂', '守卫的士兵马上抓住了他：“你没有向帽子鞠躬！”', 'Sofort packten ihn die Soldaten: „Du hast den Hut nicht gegrüßt!“'),
      s('🐎', '正好，盖斯勒骑着马过来了。', 'Da kam Gessler auf seinem Pferd vorbei.'),
      s('😏', '他听说退尔是射箭高手，就想出一个坏主意。', 'Er hörte, dass Tell ein guter Schütze war, und hatte eine böse Idee.'),
      s('🍎', '“好啊，神箭手！在你儿子的头上放一个苹果。你要是一箭射中苹果，我就放了你。”', '„Du bist ein Meisterschütze? Dann leg deinem Sohn einen Apfel auf den Kopf und triff ihn!“'),
      s('😨', '退尔的脸一下子白了：“不！我不能对着我的孩子射箭！”', 'Tell wurde blass: „Nein! Ich schieße nicht auf mein Kind!“'),
      s('😤', '“不射？那你们两个都要被关进大牢！”盖斯勒冷冷地说。', '„Dann kommt ihr beide ins Gefängnis“, sagte Gessler kalt.'),
      s('🌳', '这时，小瓦尔特走到一棵树前，站得直直的。', 'Da stellte sich der kleine Walter mutig an einen Baum.'),
      s('💪', '“爸爸，我不怕。你是最好的射手，我相信你！”', '„Vater, ich habe keine Angst. Du bist der beste Schütze. Ich vertraue dir!“'),
      s('🍎', '士兵把一个红苹果放在瓦尔特的头上。瓦尔特没有闭眼睛，也没有动。', 'Ein Soldat legte einen roten Apfel auf Walters Kopf. Walter blieb ganz still.'),
      s('🤫', '广场上安静极了，连鸟儿都不叫了。', 'Auf dem Platz war es ganz still. Sogar die Vögel schwiegen.'),
      s('🏹', '退尔拿出两支箭，一支插在腰带上，一支放到弓上。', 'Tell nahm zwei Pfeile. Einen steckte er in den Gürtel, den anderen legte er an.'),
      s('🎯', '他深深地吸了一口气，眼睛盯着那个苹果，手一点儿也不抖。', 'Er atmete tief ein, sah nur auf den Apfel, und seine Hand zitterte nicht.'),
      s('💨', '“嗖”的一声，箭飞了出去！', 'Zisch! Der Pfeil flog.'),
      s('🍏', '苹果被射成了两半，从瓦尔特的头上掉下来。瓦尔特一点儿也没受伤！', 'Der Apfel fiel in zwei Hälften von Walters Kopf. Walter war unverletzt!'),
      s('🎉', '大家都欢呼起来，瓦尔特扑进爸爸的怀里。', 'Alle jubelten, und Walter lief in die Arme seines Vaters.'),
      s('🤨', '盖斯勒却问：“你腰带上为什么还有第二支箭？”', 'Doch Gessler fragte: „Wozu hattest du einen zweiten Pfeil?“'),
      s('🗣️', '退尔说：“如果我刚才伤到了我的孩子，这第二支箭就是给你的。”', 'Tell antwortete: „Hätte ich mein Kind getroffen, wäre der zweite für dich gewesen.“'),
      s('⛓️', '盖斯勒很生气，命令士兵把退尔绑起来，带上船，要把他关进湖对岸的城堡。', 'Gessler wurde wütend und ließ Tell gefesselt auf ein Schiff bringen.'),
      s('⛈️', '船开到湖中间，突然刮起了大风暴，浪头比房子还高。', 'Mitten auf dem See kam ein großer Sturm.'),
      s('😱', '船上的士兵都不会掌舵，吓得大叫：“快让退尔来，只有他能把船划到岸边！”', 'Niemand konnte das Schiff steuern. „Bindet Tell los, nur er kann uns retten!“'),
      s('🚣', '他们解开了绳子。退尔稳稳地把船划到一块平平的大石头旁边。', 'Man band Tell los, und er steuerte das Schiff zu einer flachen Felsplatte.'),
      s('🦘', '船一靠近，退尔一跳，跳上了石头，再用脚一推，把船推回了湖里。', 'Dort sprang er ans Ufer und stieß das Boot zurück in den See.'),
      s('🌲', '他跑进了山里的森林。那块石头到今天还叫“退尔石”。', 'Er lief in die Wälder. Der Felsen heißt heute noch „Tellsplatte“.'),
      s('🤝', '后来，村子里的人们都被退尔的勇敢感动了。他们手拉着手，一起站了出来。', 'Die Menschen in den Tälern waren von Tells Mut bewegt. Sie hielten zusammen.'),
      s('🏰', '大家一起把凶恶的官员赶走了，从此山谷里的人们又自由了。', 'Gemeinsam vertrieben sie die bösen Vögte, und die Täler waren wieder frei.'),
      s('✍️', '席勒把这个瑞士的传说写成了一出戏。他自己从来没去过瑞士，是听歌德讲了很多瑞士的故事才写出来的！', 'Schiller schrieb daraus ein Theaterstück. Er war nie in der Schweiz. Goethe hatte ihm viel davon erzählt!'),
      s('❓', '小扫想问你：瓦尔特为什么不害怕？你最相信谁？', 'Besi fragt: Warum hatte Walter keine Angst? Wem vertraust du am meisten?'),
    ],
  },
];

import { LEGENDS } from './legends';
import { WORKS } from './works';
import { LIVES } from './lives';
TALES.push(...LEGENDS, ...WORKS, ...LIVES);

export const talesFor = (placeId: string) => TALES.filter((t) => t.places.includes(placeId));
export const taleById = (id: string) => TALES.find((t) => t.id === id);
