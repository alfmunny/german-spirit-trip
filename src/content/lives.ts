// Life stories as full stories (2026-12-24, family wish: Goethe's life was three sentences;
// make it long, most of it about his 50+ years in Weimar, played like the full-story player
// with a big picture per sentence, "like slides"). Chapters can be played one by one.
// Facts only from the documented biography; the few famous anecdotes are marked "人们说"
// (people say) where they are traditional rather than certain.
import type { Bi } from './types';
import type { Scene, Tale } from './tales';

const T = (zh: string, de: string): Bi => ({ zh, de });
const s = (pic: string, zh: string, de: string): Scene => ({ pic, zh, de });

export const LIVES: Tale[] = [
  {
    id: 'life:goethe', kind: 'life',
    title: T('歌德的一生', 'Goethes Leben'),
    places: [],
    person: 'person:goethe',
    source: T('根据歌德的自传《诗与真》和他的书信', 'nach Goethes Erinnerungen „Dichtung und Wahrheit“ und seinen Briefen'),
    chapters: [
      { at: 0, title: T('法兰克福的木偶戏', 'Puppentheater in Frankfurt') },
      { at: 9, title: T('年轻的作家', 'Der junge Dichter') },
      { at: 17, title: T('来到魏玛', 'Ankunft in Weimar') },
      { at: 28, title: T('去意大利', 'Die Reise nach Italien') },
      { at: 35, title: T('最好的朋友席勒', 'Der Freund Schiller') },
      { at: 44, title: T('石头、植物和颜色', 'Steine, Pflanzen, Farben') },
      { at: 52, title: T('老歌德', 'Der alte Goethe') },
    ],
    scenes: [
      // 1 Frankfurt
      s('🏙️', '1749 年夏天，在法兰克福一座高高的房子里，一个小男孩出生了。他叫约翰·沃尔夫冈·歌德。', 'Im Sommer 1749 kam in einem hohen Haus in Frankfurt ein Junge zur Welt: Johann Wolfgang Goethe.'),
      s('👧', '他有一个妹妹，叫科尔内莉娅。兄妹俩最要好，一起玩，一起上课。', 'Er hatte eine Schwester, Cornelia. Die beiden waren die besten Freunde und lernten zusammen.'),
      s('🍽️', '小歌德小时候可调皮了。有一次，他把家里的盘子一个一个从窗户扔到街上，听它们啪啦啪啦地碎。他自己后来在书里写了这件事！', 'Der kleine Goethe war frech. Einmal warf er das Geschirr Stück für Stück aus dem Fenster auf die Straße. Das hat er später selbst aufgeschrieben!'),
      s('🎄', '有一年圣诞节，奶奶送给孩子们一个木偶剧场，小小的舞台，还有小木偶。', 'An einem Weihnachtsabend schenkte die Großmutter den Kindern ein Puppentheater mit kleiner Bühne und Figuren.'),
      s('🎭', '歌德高兴极了。他自己拉幕布，自己给木偶配音，演给家人和朋友看。', 'Goethe war begeistert. Er zog den Vorhang, sprach für die Puppen und spielte für Familie und Freunde.'),
      s('🧸', '他还看过一出关于浮士德博士的木偶戏。这个故事他记了一辈子。', 'Er sah auch ein Puppenspiel über Doktor Faust. Diese Geschichte vergaß er sein Leben lang nicht.'),
      s('📖', '歌德没有去学校，是爸爸和家庭老师在家里教他。', 'Goethe ging nicht in die Schule. Der Vater und Hauslehrer unterrichteten ihn zu Hause.'),
      s('🌍', '他学了好多种语言：拉丁语、希腊语、法语、意大利语、英语，还有希伯来语。', 'Er lernte viele Sprachen: Latein, Griechisch, Französisch, Italienisch, Englisch und sogar Hebräisch.'),
      s('✏️', '他还学画画、学弹琴、学骑马、学击剑。他什么都想学！', 'Er lernte auch Zeichnen, Klavier, Reiten und Fechten. Er wollte alles lernen!'),
      // 2 Young writer
      s('🎒', '十六岁的时候，歌德离开家，去莱比锡上大学。爸爸要他学法律。', 'Mit sechzehn ging Goethe zum Studieren nach Leipzig. Der Vater wollte, dass er Jura lernt.'),
      s('🍺', '可是他更喜欢写诗、画画，还常常去一个叫“奥尔巴赫地窖”的地方。后来他把这个地方写进了《浮士德》。', 'Aber er schrieb lieber Gedichte, zeichnete und ging oft in Auerbachs Keller. Den hat er später in den Faust geschrieben.'),
      s('🤒', '后来他生了一场重病，只好回家，躺了好久才好起来。', 'Dann wurde er sehr krank, fuhr nach Hause und brauchte lange, um gesund zu werden.'),
      s('⛪', '病好以后，他去了斯特拉斯堡继续读书。那里有一座很高很高的大教堂。', 'Danach studierte er in Straßburg weiter. Dort steht ein riesiges Münster.'),
      s('🌹', '在斯特拉斯堡附近的村子里，他听老人唱老歌，自己也写了一首小诗，就是《野玫瑰》。', 'In den Dörfern bei Straßburg hörte er alte Lieder und schrieb selbst ein kleines Gedicht: das Heidenröslein.'),
      s('📗', '二十五岁那年，歌德写了一本书，叫《少年维特的烦恼》。', 'Mit fünfundzwanzig schrieb Goethe ein Buch: „Die Leiden des jungen Werthers“.'),
      s('📣', '这本书一下子出名了，全欧洲的人都在读。年轻人都学书里的维特，穿蓝色的外套和黄色的背心。', 'Das Buch wurde in ganz Europa berühmt. Junge Männer zogen sich an wie Werther: blauer Frack, gelbe Weste.'),
      s('🌟', '年轻的歌德，一下子成了大名人。', 'Der junge Goethe war auf einmal ein berühmter Mann.'),
      // 3 Weimar
      s('🤴', '有一位年轻的公爵，叫卡尔·奥古斯特，才十八岁，管着一个叫魏玛的小国家。', 'Ein junger Herzog, Carl August, erst achtzehn, regierte das kleine Land Sachsen-Weimar.'),
      s('✉️', '公爵很喜欢歌德的书，就请他来魏玛做客。', 'Er liebte Goethes Bücher und lud ihn nach Weimar ein.'),
      s('🐴', '1775 年 11 月，二十六岁的歌德坐着马车来到了魏玛。他本来只想住几个星期……', 'Im November 1775 kam der 26-jährige Goethe mit der Kutsche nach Weimar. Er wollte nur ein paar Wochen bleiben …'),
      s('🏡', '结果他在魏玛住了五十多年，一直住到老！', '… und blieb über fünfzig Jahre, sein ganzes restliches Leben!'),
      s('🤝', '歌德和公爵成了好朋友。他们一起骑马，一起滑冰，一起在森林里玩。', 'Goethe und der Herzog wurden Freunde. Sie ritten, liefen Schlittschuh und streiften durch die Wälder.'),
      s('🌳', '公爵送给歌德一座白色的小房子，在伊尔姆河边的草地上。这就是“歌德花园小屋”，你们在魏玛可以去看！', 'Der Herzog schenkte Goethe ein kleines weißes Haus auf der Wiese an der Ilm: Goethes Gartenhaus. Das könnt ihr in Weimar sehen!'),
      s('🌱', '歌德在小屋前面种花、种菜、种树，晚上在里面写诗。', 'Vor dem Haus pflanzte Goethe Blumen, Gemüse und Bäume, und abends schrieb er darin Gedichte.'),
      s('🏛️', '后来公爵请歌德帮他管国家。歌德管修路，管森林，还管山里的矿。', 'Später half Goethe dem Herzog beim Regieren. Er kümmerte sich um Straßen, Wälder und die Bergwerke.'),
      s('⛰️', '有一次，他爬上伊尔梅瑙附近的一座山，在山顶小木屋的墙上，用铅笔写了一首短短的诗。', 'Einmal stieg er auf einen Berg bei Ilmenau und schrieb mit Bleistift ein kurzes Gedicht an die Wand einer Holzhütte.'),
      s('🌙', '那首诗的开头是：“在所有的山顶上，一片宁静。”德语是：Über allen Gipfeln ist Ruh.', 'Es beginnt so: „Über allen Gipfeln ist Ruh.“'),
      s('😮‍💨', '可是做官的事情太多了，歌德越来越忙，越来越累，都没时间写作了。', 'Aber die Arbeit wurde immer mehr. Goethe war müde und hatte kaum Zeit zum Schreiben.'),
      // 4 Italy
      s('🌃', '1786 年的一天，凌晨三点，歌德偷偷坐上马车走了，谁都没告诉。', 'Eines Tages im Jahr 1786 fuhr Goethe um drei Uhr nachts heimlich mit der Kutsche davon. Er sagte niemandem Bescheid.'),
      s('🥸', '他用了一个假名字，假装自己是一个普通的画家，叫“默勒先生”。', 'Er reiste unter falschem Namen, als einfacher Maler „Herr Möller“.'),
      s('🇮🇹', '他去了意大利，在那里住了快两年。', 'Er fuhr nach Italien und blieb fast zwei Jahre.'),
      s('🍋', '他第一次看见柠檬树和橘子树长在外面，开心极了。后来他写道：“你知道那个柠檬花开的地方吗？”', 'Zum ersten Mal sah er Zitronen und Orangen im Freien wachsen. Später schrieb er: „Kennst du das Land, wo die Zitronen blühn?“'),
      s('🏛️', '在罗马，他看古老的神庙和雕像，每天画好多画。', 'In Rom betrachtete er alte Tempel und Statuen und zeichnete jeden Tag.'),
      s('🌋', '在那不勒斯，他还爬上了一座正在冒烟的火山，叫维苏威火山！', 'Bei Neapel stieg er sogar auf einen rauchenden Vulkan, den Vesuv!'),
      s('🎒', '回到魏玛的时候，他带回了好几百幅画，心里也充满了新的想法。', 'Zurück in Weimar hatte er Hunderte Zeichnungen dabei und den Kopf voller neuer Ideen.'),
      // 5 Schiller
      s('🖋️', '在魏玛旁边，有一座大学城叫耶拿。那里住着另一位年轻的诗人，叫席勒。', 'In Jena, nah bei Weimar, lebte ein anderer junger Dichter: Friedrich Schiller.'),
      s('😶', '他们第一次见面的时候，一点也不亲近，谁也不太喜欢谁。', 'Als sie sich das erste Mal trafen, mochten sie sich gar nicht besonders.'),
      s('🌿', '1794 年夏天，他们在耶拿听完一个讲植物的报告，一起走出来，聊着聊着，聊了好久好久。', 'Im Sommer 1794 kamen beide aus einem Vortrag über Pflanzen und redeten und redeten.'),
      s('💛', '从那天起，他们成了最好的朋友。', 'Von diesem Tag an waren sie die besten Freunde.'),
      s('✉️', '他们互相写了一千多封信，你帮我改诗，我帮你出主意。', 'Sie schrieben sich über tausend Briefe und halfen einander beim Dichten.'),
      s('🧹', '1797 年，他们两个比赛似的写了好多故事诗。歌德写的一首，就是《魔法师的学徒》，小扫就是从那里来的！', '1797 schrieben beide um die Wette Balladen. Eine von Goethe ist „Der Zauberlehrling“. Da kommt Besi her!'),
      s('🎭', '歌德还管着魏玛的剧院，席勒写的戏，就在那里上演。', 'Goethe leitete das Theater in Weimar, und dort wurden Schillers Stücke gespielt.'),
      s('😢', '1805 年，席勒生病去世了。歌德非常非常难过，他说：“我失去了我生命的一半。”', '1805 starb Schiller. Goethe war sehr traurig und schrieb: „Ich verliere nun einen Freund und in demselben die Hälfte meines Daseins.“'),
      s('🗿', '现在，在魏玛的剧院前面，歌德和席勒的铜像肩并肩站在一起，一起扶着一个桂冠。你们去的时候，可以和他们拍张照！', 'Heute stehen Goethe und Schiller Seite an Seite als Denkmal vor dem Theater in Weimar und halten zusammen einen Lorbeerkranz. Dort könnt ihr ein Foto machen!'),
      // 6 Stones, plants, colours
      s('🪨', '歌德不只是诗人，他还是一个爱研究的人。他收集了一万多块石头和矿物。', 'Goethe war nicht nur Dichter, sondern auch Forscher. Er sammelte über zehntausend Steine und Mineralien.'),
      s('🏷️', '后来有一种矿物，就用他的名字命名，叫“针铁矿”，德语叫 Goethit。', 'Ein Mineral wurde sogar nach ihm benannt: der Goethit.'),
      s('💀', '他研究骨头，发现人的上颌里也有一块小小的骨头，以前大家以为只有动物才有。', 'Er untersuchte Knochen und fand einen kleinen Knochen im Oberkiefer des Menschen, den man nur bei Tieren kannte.'),
      s('🍃', '他看植物看了好多年，想出了一个想法：花瓣、花萼，其实都是叶子慢慢变出来的。', 'Er beobachtete jahrelang Pflanzen und meinte: Blütenblätter und Kelchblätter sind eigentlich verwandelte Blätter.'),
      s('🔺', '有一天，他拿起一个三棱镜，对着白墙看，墙的边上出现了彩虹一样的颜色。', 'Eines Tages hielt er ein Prisma vor die Augen und sah an den Rändern der weißen Wand Regenbogenfarben.'),
      s('🎨', '他就开始研究颜色，画了一个漂亮的颜色圈，写了一本很厚的书，叫《颜色论》。', 'So begann er, die Farben zu erforschen, malte einen schönen Farbenkreis und schrieb ein dickes Buch: die Farbenlehre.'),
      s('😊', '他说，在他所有的作品里，他最得意的就是这本颜色的书！', 'Er sagte, auf dieses Farbenbuch sei er stolzer als auf alle seine Gedichte!'),
      s('❓', '你也可以试一试：透过一个玻璃杯看窗户的边，能不能看到彩色？', 'Probier es aus: Siehst du Farben, wenn du durch ein Glas auf den Fensterrand schaust?'),
      // 7 Old Goethe
      s('🏠', '歌德老了以后，住在魏玛市中心一座黄色的大房子里，叫“歌德故居”。现在它正在修理，要好几年才开门。', 'Als alter Mann wohnte Goethe in einem großen gelben Haus am Frauenplan in Weimar. Es wird gerade renoviert und ist ein paar Jahre geschlossen.'),
      s('🚶', '全世界的人都来魏玛看他，有作家、科学家，还有国王。', 'Aus aller Welt kamen Besucher zu ihm: Dichter, Forscher und sogar Könige.'),
      s('🎹', '有一次，来了一个十二岁的小男孩，叫费利克斯·门德尔松。他在歌德家弹钢琴，弹得好极了。', 'Einmal kam ein zwölfjähriger Junge, Felix Mendelssohn. Er spielte bei Goethe Klavier, ganz wunderbar.'),
      s('👴', '七十二岁的歌德听得好开心，让他留下来住了两个多星期，天天弹给他听。', 'Der 72-jährige Goethe freute sich so, dass der Junge über zwei Wochen bleiben und jeden Tag spielen durfte.'),
      s('👦👧', '歌德有三个孙子孙女，叫瓦尔特、沃尔夫冈和阿尔玛。他们常常在爷爷的书房里跑来跑去。', 'Goethe hatte drei Enkel: Walther, Wolfgang und Alma. Sie tobten oft durch Großvaters Zimmer.'),
      s('📜', '八十一岁的时候，歌德终于写完了《浮士德》。他把稿子包好、封起来，说要等他走了以后再印。', 'Mit einundachtzig schrieb Goethe den Faust zu Ende. Er versiegelte das Manuskript: Es sollte erst nach seinem Tod erscheinen.'),
      s('🕯️', '1832 年春天，歌德八十二岁，在魏玛安安静静地离开了世界。人们说，他最后说的话是：“多一点光！”', 'Im Frühjahr 1832 starb Goethe mit 82 Jahren friedlich in Weimar. Man erzählt, seine letzten Worte waren: „Mehr Licht!“'),
      s('🤍', '他被葬在魏玛的公爵墓里，就在他的好朋友席勒旁边。', 'Er wurde in der Fürstengruft in Weimar begraben, gleich neben seinem Freund Schiller.'),
      s('🌍', '今天，全世界有一百多个学德语的地方，都叫“歌德学院”。', 'Heute gibt es auf der ganzen Welt über hundert Goethe-Institute, wo man Deutsch lernt.'),
      s('📕', '歌德的魔法书，现在就在小扫和你的手里。我们去魏玛，把它还给歌德吧！', 'Goethes Zauberbuch ist jetzt bei Besi und dir. Bringen wir es nach Weimar zurück!'),
      s('❓', '小扫想问你：歌德什么都想学。你最想学会什么？', 'Besi fragt: Goethe wollte alles lernen. Was möchtest du am liebsten lernen?'),
    ],
  },
];
