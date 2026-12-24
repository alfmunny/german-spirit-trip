// Original poems behind our stories (2026-12-24, family wish: "where can the original go?").
// German text checked line by line against the printed editions transcribed on de.wikisource.org
// (edition in `source`); spelling gently modernised so the German voice reads it well. The Chinese
// lines are our own plain explanations for a 6-year-old, one per stanza, not a published translation.
// All texts are public domain (authors died before 1910).
import type { Bi } from './types';

export interface Stanza { de: string; zh: string }
export interface Poem {
  id: string; title: Bi; author: string; person?: string; year: number;
  tale: string;            // the story (or life story) whose player shows the 📜 button
  source: string; note: string; stanzas: Stanza[];
}

export const POEMS: Poem[] = [
  {
    "id": "poem:zauberlehrling",
    "title": {
      "zh": "魔法师的学徒（原诗）",
      "de": "Der Zauberlehrling"
    },
    "author": "Johann Wolfgang von Goethe",
    "person": "person:goethe",
    "year": 1797,
    "tale": "tale:zauberlehrling",
    "source": "Goethe’s Werke. Ausgabe letzter Hand, Bd. 1, Cotta 1827, S. 217–220 (de.wikisource.org)",
    "note": "Rechtschreibung behutsam modernisiert (zwey → zwei, Thu’ → Tu’ …).",
    "stanzas": [
      {
        "de": "Hat der alte Hexenmeister\nSich doch einmal wegbegeben!\nUnd nun sollen seine Geister\nAuch nach meinem Willen leben.\nSeine Wort’ und Werke\nMerkt’ ich, und den Brauch,\nUnd mit Geistesstärke\nTu’ ich Wunder auch.",
        "zh": "老魔法师终于出门啦！学徒心想：现在他的小精灵们也要听我的话了。我记住了师父的咒语和做法，我也能变魔法！"
      },
      {
        "de": "Walle! walle\nManche Strecke,\nDass, zum Zwecke,\nWasser fließe,\nUnd mit reichem vollem Schwalle\nZu dem Bade sich ergieße.",
        "zh": "这是学徒念的咒语：“流吧，流吧，流过长长的路，让水哗哗地流，把浴缸装得满满的！”"
      },
      {
        "de": "Und nun komm, du alter Besen!\nNimm die schlechten Lumpenhüllen;\nBist schon lange Knecht gewesen;\nNun erfülle meinen Willen!\nAuf zwei Beinen stehe,\nOben sei ein Kopf,\nEile nun und gehe\nMit dem Wassertopf!",
        "zh": "“来吧，老扫帚！把破衣服披上。你当了这么久的仆人，现在听我的！长出两条腿，上面长个脑袋，快拿着水桶去打水！”"
      },
      {
        "de": "Walle! walle\nManche Strecke,\nDass, zum Zwecke,\nWasser fließe,\nUnd mit reichem vollem Schwalle\nZu dem Bade sich ergieße.",
        "zh": "学徒又念了一遍咒语：“流吧，流吧……”"
      },
      {
        "de": "Seht, er läuft zum Ufer nieder;\nWahrlich! ist schon an dem Flusse,\nUnd mit Blitzesschnelle wieder\nIst er hier mit raschem Gusse.\nSchon zum zweitenmale!\nWie das Becken schwillt!\nWie sich jede Schale\nVoll mit Wasser füllt!",
        "zh": "看，扫帚跑到河边去了！像闪电一样快，一下子就提着水回来了。第二次了！浴盆越来越满，每个碗都装满了水。"
      },
      {
        "de": "Stehe! stehe!\nDenn wir haben\nDeiner Gaben\nVollgemessen! –\nAch, ich merk’ es! Wehe! wehe!\nHab’ ich doch das Wort vergessen!",
        "zh": "“停！停！水已经够啦！”可是……哎呀！糟糕！我把让它停下的那句咒语忘了！"
      },
      {
        "de": "Ach das Wort, worauf am Ende\nEr das wird, was er gewesen.\nAch, er läuft und bringt behende!\nWärst du doch der alte Besen!\nImmer neue Güsse\nBringt er schnell herein,\nAch! und hundert Flüsse\nStürzen auf mich ein.",
        "zh": "那句能让扫帚变回扫帚的咒语，到底是什么呢？扫帚还在跑，还在提水！要是你还是那把老扫帚就好了！一桶又一桶，好像一百条河冲过来了。"
      },
      {
        "de": "Nein, nicht länger\nKann ich’s lassen;\nWill ihn fassen.\nDas ist Tücke!\nAch! nun wird mir immer bänger!\nWelche Miene! welche Blicke!",
        "zh": "“不行，我不能再让它这样了！我要抓住它！这个调皮鬼！”学徒越来越害怕：“看它那副样子，那个眼神！”"
      },
      {
        "de": "O, du Ausgeburt der Hölle!\nSoll das ganze Haus ersaufen?\nSeh’ ich über jede Schwelle\nDoch schon Wasserströme laufen.\nEin verruchter Besen,\nDer nicht hören will!\nStock, der du gewesen,\nSteh doch wieder still!",
        "zh": "学徒着急地大喊：你这个闯祸的家伙！整座房子都要被水淹啦！每个门槛上都流着水。不听话的扫帚！你本来是根木棍，快停下来呀！"
      },
      {
        "de": "Willst’s am Ende\nGar nicht lassen?\nWill dich fassen,\nWill dich halten,\nUnd das alte Holz behende\nMit dem scharfen Beile spalten.",
        "zh": "“你还不停下吗？我要抓住你，用斧头把你这根老木头劈开！”（小扫说：别怕，扫帚不会疼，它只是一根木头。）"
      },
      {
        "de": "Seht, da kommt er schleppend wieder!\nWie ich mich nun auf dich werfe,\nGleich, o Kobold, liegst du nieder;\nKrachend trifft die glatte Schärfe.\nWahrlich! brav getroffen!\nSeht, er ist entzwei!\nUnd nun kann ich hoffen,\nUnd ich atme frei!",
        "zh": "扫帚又提着水回来了。学徒扑过去，咔嚓一下，把扫帚劈成了两半！“太好了！现在我可以放心了！”"
      },
      {
        "de": "Wehe! wehe!\nBeide Teile\nStehn in Eile\nSchon als Knechte\nVöllig fertig in die Höhe!\nHelft mir, ach! ihr hohen Mächte!",
        "zh": "糟糕！糟糕！两半扫帚都站了起来，变成了两个仆人！“谁来帮帮我呀！”"
      },
      {
        "de": "Und sie laufen! Nass und nässer\nWird’s im Saal und auf den Stufen.\nWelch entsetzliches Gewässer!\nHerr und Meister! hör’ mich rufen! –\nAch da kommt der Meister!\nHerr, die Not ist groß!\nDie ich rief, die Geister,\nWerd’ ich nun nicht los.",
        "zh": "两把扫帚一起跑！大厅和楼梯上的水越来越多。“师父！师父！快听我喊！”啊，师父回来了！“师父，我闯大祸了！我叫来的小精灵，现在赶不走了！”"
      },
      {
        "de": "„In die Ecke,\nBesen! Besen!\nSeid’s gewesen.\nDenn als Geister\nRuft euch nur, zu seinem Zwecke,\nErst hervor der alte Meister.“",
        "zh": "老魔法师说：“回到角落去，扫帚！扫帚！变回原来的样子！只有老师父才能叫你们出来做事。”（小扫说：还没学会的魔法，不要乱用哦。）"
      }
    ]
  },
  {
    "id": "poem:heidenroeslein",
    "title": {
      "zh": "野玫瑰（原诗）",
      "de": "Heidenröslein"
    },
    "author": "Johann Wolfgang von Goethe",
    "person": "person:goethe",
    "year": 1771,
    "tale": "tale:heidenroeslein",
    "source": "Goethe’s Schriften, Bd. 8, Göschen 1789, S. 105–106 (de.wikisource.org)",
    "note": "Rechtschreibung modernisiert (roth → rot, Daß → Dass).",
    "stanzas": [
      {
        "de": "Sah ein Knab’ ein Röslein stehn,\nRöslein auf der Heiden,\nWar so jung und morgenschön,\nLief er schnell es nah zu sehn,\nSah’s mit vielen Freuden.\nRöslein, Röslein, Röslein rot,\nRöslein auf der Heiden.",
        "zh": "一个男孩看见一朵小玫瑰，开在原野上。它那么年轻，像早晨一样美。男孩跑过去看，看得好开心。“小玫瑰，小玫瑰，红红的小玫瑰，原野上的小玫瑰。”"
      },
      {
        "de": "Knabe sprach: ich breche dich,\nRöslein auf der Heiden!\nRöslein sprach: ich steche dich,\nDass du ewig denkst an mich,\nUnd ich will’s nicht leiden.\nRöslein, Röslein, Röslein rot,\nRöslein auf der Heiden.",
        "zh": "男孩说：“我要摘下你！”小玫瑰说：“我会刺你，让你永远记住我。我可不愿意被摘！”"
      },
      {
        "de": "Und der wilde Knabe brach\n’s Röslein auf der Heiden;\nRöslein wehrte sich und stach,\nHalf ihr doch kein Weh und Ach,\nMusste es eben leiden.\nRöslein, Röslein, Röslein rot,\nRöslein auf der Heiden.",
        "zh": "在原诗里，调皮的男孩还是摘了小玫瑰。玫瑰用刺扎了他，可还是被摘下来了。（小扫说：在小扫的故事里，男孩听了玫瑰的话，没有摘。花开在原野上最美。）"
      }
    ]
  },
  {
    "id": "poem:freude",
    "title": {
      "zh": "欢乐颂（贝多芬唱的歌词）",
      "de": "An die Freude (Beethovens Fassung)"
    },
    "author": "Friedrich Schiller / Ludwig van Beethoven",
    "person": "person:schiller",
    "year": 1785,
    "tale": "tale:freude",
    "source": "Schiller, An die Freude, Text der 9. Sinfonie von Beethoven, 1824 (de.wikisource.org „An die Freude (Beethoven)“), ohne Wiederholungen",
    "note": "Erste Zeilen von Beethoven selbst; Wiederholungen weggelassen; Rechtschreibung modernisiert.",
    "stanzas": [
      {
        "de": "O Freunde, nicht diese Töne!\nsondern lasst uns angenehmere anstimmen,\nund freudenvollere.",
        "zh": "这三句是贝多芬自己写的：“朋友们，不要这样的声音！让我们唱更好听、更快乐的歌吧！”"
      },
      {
        "de": "Freude, schöner Götterfunken,\nTochter aus Elysium,\nwir betreten feuertrunken,\nHimmlische, dein Heiligtum!\nDeine Zauber binden wieder,\nwas die Mode streng geteilt;\nalle Menschen werden Brüder,\nwo dein sanfter Flügel weilt.",
        "zh": "“欢乐啊，你像神仙的火花一样闪亮！我们高高兴兴地走进你的殿堂。你的魔法让分开的人又走到一起，所有的人都变成兄弟姐妹。”"
      },
      {
        "de": "Wem der große Wurf gelungen,\neines Freundes Freund zu sein,\nwer ein holdes Weib errungen,\nmische seinen Jubel ein!\nJa, wer auch nur eine Seele\nsein nennt auf dem Erdenrund!\nUnd wer’s nie gekonnt, der stehle\nweinend sich aus diesem Bund.",
        "zh": "“谁有一个好朋友，谁有一个爱他的人，就一起来欢呼吧！哪怕世界上只有一个人和你是一条心，也来一起唱吧！”"
      },
      {
        "de": "Freude trinken alle Wesen\nan den Brüsten der Natur;\nalle Guten, alle Bösen\nfolgen ihrer Rosenspur.\nKüsse gab sie uns und Reben,\neinen Freund, geprüft im Tod;\nWollust ward dem Wurm gegeben,\nUnd der Cherub steht vor Gott!",
        "zh": "“世界上所有的生命，都从大自然那里得到快乐。好人也好，坏人也好，都跟着它玫瑰花一样的足迹走。连小虫子都有它的快乐，天使也站在神的面前。”"
      },
      {
        "de": "Froh, wie seine Sonnen fliegen\nDurch des Himmels prächt’gen Plan,\nlaufet, Brüder, eure Bahn,\nfreudig, wie ein Held zum Siegen.",
        "zh": "“就像太阳们在天空中快乐地飞，兄弟们，跑你们的路吧，像英雄去赢得胜利一样开心！”"
      },
      {
        "de": "Seid umschlungen Millionen.\nDiesen Kuss der ganzen Welt!\nBrüder! überm Sternenzelt\nmuss ein lieber Vater wohnen.\nIhr stürzt nieder Millionen?\nAhnest du den Schöpfer, Welt?\nSuch’ ihn über’m Sternenzelt!\nÜber Sternen muss er wohnen.",
        "zh": "“千千万万的人啊，我们拥抱在一起！把这个吻送给全世界！在星星的上面，一定住着一位慈爱的父亲。”（意思是：全世界的人都是一家人。）"
      }
    ]
  },
  {
    "id": "poem:loreley",
    "title": {
      "zh": "罗蕾莱（原诗）",
      "de": "Die Lore-Ley"
    },
    "author": "Heinrich Heine",
    "year": 1824,
    "tale": "tale:loreley",
    "source": "Heine, Buch der Lieder, Hoffmann und Campe 1827, S. 178–179 (de.wikisource.org „Ich weiß nicht, was soll es bedeuten“)",
    "note": "Rechtschreibung modernisiert (Mährchen → Märchen, gethan → getan).",
    "stanzas": [
      {
        "de": "Ich weiß nicht, was soll es bedeuten,\nDass ich so traurig bin;\nEin Märchen aus alten Zeiten,\nDas kommt mir nicht aus dem Sinn.",
        "zh": "诗人说：我不知道为什么，心里有点难过。有一个很老很老的故事，总是在我脑子里转来转去。"
      },
      {
        "de": "Die Luft ist kühl und es dunkelt,\nUnd ruhig fließt der Rhein;\nDer Gipfel des Berges funkelt\nIm Abendsonnenschein.",
        "zh": "空气凉凉的，天快黑了，莱茵河静静地流。山顶在傍晚的阳光里闪闪发光。"
      },
      {
        "de": "Die schönste Jungfrau sitzet\nDort oben wunderbar\nIhr gold’nes Geschmeide blitzet,\nSie kämmt ihr gold’nes Haar.",
        "zh": "在山顶上，坐着一位最美的姑娘。她的金首饰亮晶晶，她在梳她金色的长头发。"
      },
      {
        "de": "Sie kämmt es mit gold’nem Kamme,\nUnd singt ein Lied dabei;\nDas hat eine wundersame,\nGewaltige Melodei.",
        "zh": "她用金梳子梳头发，一边梳一边唱歌。那首歌好奇妙，好有力量。"
      },
      {
        "de": "Den Schiffer im kleinen Schiffe\nErgreift es mit wildem Weh;\nEr schaut nicht die Felsenriffe,\nEr schaut nur hinauf in die Höh’.",
        "zh": "小船上的船夫听见了歌声，心里好难受。他不看水里的石头，只抬头往山上看。"
      },
      {
        "de": "Ich glaube, die Wellen verschlingen\nAm Ende Schiffer und Kahn;\nUnd das hat mit ihrem Singen\nDie Lore-Ley getan.",
        "zh": "诗人说：我想，最后浪花把船夫和小船都卷走了。这都是罗蕾莱的歌声干的。（小扫说：这是传说。真正的原因是那里的河很窄、石头多，所以以前的船夫要特别小心。）"
      }
    ]
  },
  {
    "id": "poem:heinzelmaennchen",
    "title": {
      "zh": "科隆的小精灵（原诗）",
      "de": "Die Heinzelmännchen"
    },
    "author": "August Kopisch",
    "year": 1836,
    "tale": "tale:heinzelmaennchen",
    "source": "Kopisch, Gedichte, Duncker und Humblot, Berlin 1836, S. 98–102 (de.wikisource.org)",
    "note": "Rechtschreibung modernisiert (Cölln → Köln, Brodt → Brot). Die Pünktchen stehen so im Original.",
    "stanzas": [
      {
        "de": "Wie war zu Köln es doch vordem,\nMit Heinzelmännchen so bequem!\nDenn, war man faul:… man legte sich\nHin auf die Bank und pflegte sich:\nDa kamen bei Nacht,\nEhe man’s gedacht,\nDie Männlein und schwärmten\nUnd klappten und lärmten\nUnd rupften\nUnd zupften\nUnd hüpften und trabten\nUnd putzten und schabten…\nUnd eh ein Faulpelz noch erwacht,…\nWar all sein Tagewerk… bereits gemacht!",
        "zh": "以前的科隆，有小精灵帮忙，可舒服啦！人们偷懒，躺在长椅上休息。晚上，小精灵们就悄悄来了，蹦蹦跳跳、叮叮当当，又擦又刮。懒人还没醒，一天的活儿已经干完了！"
      },
      {
        "de": "Die Zimmerleute streckten sich\nHin auf die Spän’ und reckten sich;\nIndessen kam die Geisterschar\nUnd sah was da zu zimmern war:\nNahm Meißel und Beil\nUnd die Säg’ in Eil:\nSie sägten und stachen\nUnd hieben und brachen,\nBerappten\nUnd kappten,\nVisierten wie Falken\nUnd setzten die Balken…\nEh sich’s der Zimmermann versah…\nKlapp, stand das ganze Haus… schon fertig da!",
        "zh": "木匠们躺在木屑上伸懒腰。小精灵们来了，拿起凿子、斧头和锯子，锯呀、凿呀、砍呀，像老鹰一样看得准，把大木梁一根根放好。木匠还没反应过来，啪！整座房子已经盖好了！"
      },
      {
        "de": "Beim Bäckermeister war nicht Not,\nDie Heinzelmännchen backten Brot.\nDie faulen Burschen legten sich,\nDie Heinzelmännchen regten sich –\nUnd ächzten daher\nMit den Säcken schwer!\nUnd kneteten tüchtig\nUnd wogen es richtig\nUnd hoben\nUnd schoben\nUnd fegten und backten\nUnd klopften und hackten.\nDie Burschen schnarchten noch im Chor:\nDa rückte schon das Brot,… das neue, vor!",
        "zh": "面包师傅家不用发愁，小精灵来烤面包。懒伙计们躺着睡觉，小精灵们扛着沉沉的面粉袋，揉面、称面、推进烤炉。伙计们还在一起打呼噜，新鲜的面包已经烤好了！"
      },
      {
        "de": "Beim Fleischer ging es just so zu:\nGesell und Bursche lag in Ruh.\nIndessen kamen die Männlein her\nUnd hackten das Schwein die Kreuz und Quer.\nDas ging so geschwind,\nWie die Mühl’ im Wind:\nDie klappten mit Beilen,\nDie schnitzten an Speilen,\nDie spülten,\nDie wühlten\nUnd mengten und mischten\nUnd stopften und wischten.\nTat der Gesell die Augen auf:\nWapp! hing die Wurst da schon im Ausverkauf!",
        "zh": "肉铺里也一样。伙计们都在睡觉，小精灵们像风车一样快，切呀、拌呀、塞呀、擦呀。伙计一睁眼，香肠已经挂在那里等着卖了！"
      },
      {
        "de": "Beim Schenken war es so: es trank\nDer Küfer bis er niedersank,\nAm hohlen Fasse schlief er ein,\nDie Männlein sorgten um den Wein\nUnd schwefelten fein\nAlle Fässer ein.\nUnd rollten und hoben\nMit Winden und Kloben,\nUnd schwenkten\nUnd senkten\nUnd gossen und panschten\nUnd mengten und manschten.\nUnd eh der Küfer noch erwacht:\nWar schon der Wein geschönt und fein gemacht!",
        "zh": "酒馆里，管酒桶的人喝醉了，靠着空桶睡着了。小精灵们照看葡萄酒，滚酒桶、抬酒桶、倒呀、搅呀。管酒桶的人还没醒，酒已经弄得又清又香了！"
      },
      {
        "de": "Einst hatt’ ein Schneider große Pein:\nDer Staatsrock sollte fertig sein;\nWarf hin das Zeug und legte sich\nHin auf das Ohr und pflegte sich.\nDa schlüpften sie frisch\nIn den Schneidertisch;\nUnd schnitten und rückten\nUnd nähten und stickten,\nUnd fassten\nUnd passten\nUnd strichen und guckten\nUnd zupften und ruckten,\nUnd eh mein Schneiderlein erwacht:\nWar Bürgermeisters Rock bereits gemacht!",
        "zh": "有一次，裁缝很发愁：市长的礼服明天就要做好！他把布一扔，躺下睡觉了。小精灵们钻进裁缝桌，剪呀、缝呀、绣呀、量呀。裁缝还没醒，市长的礼服已经做好了！"
      },
      {
        "de": "Neugierig war des Schneiders Weib,\nUnd macht sich diesen Zeitvertreib:\nStreut Erbsen hin die andre Nacht,\nDie Heinzelmännchen kommen sacht;\nEins fähret nun aus,\nSchlägt hin im Haus,\nDie gleiten von Stufen\nUnd plumpen in Kufen,\nDie fallen\nMit Schallen,\nDie lärmen und schreien\nUnd vermaledeien!\nSie springt hinunter auf den Schall\nMit Licht: husch, husch, husch, husch! – verschwinden all!",
        "zh": "裁缝的妻子特别好奇，想看看小精灵长什么样。第二天晚上，她在楼梯上撒了豌豆。小精灵们一来，滑倒了，从楼梯上滚下去，扑通扑通，又叫又嚷！她拿着灯跑下来，嗖嗖嗖，小精灵全都不见了！"
      },
      {
        "de": "O weh nun sind sie alle fort\nUnd keines ist mehr hier am Ort!\nMan kann nicht mehr wie sonsten ruh’n,\nMan muss nun alles selber tun!\nEin jeder muss fein\nSelbst fleißig sein,\nUnd kratzen und schaben\nUnd rennen und traben\nUnd schniegeln\nUnd biegeln\nUnd klopfen und hacken\nUnd kochen und backen.\nAch, dass es noch wie damals wär!\nDoch kommt die schöne Zeit nicht wieder her!",
        "zh": "哎呀，小精灵们都走了，一个也没留下！人们再也不能偷懒了，什么都要自己做：刮呀、跑呀、打扮呀、敲呀、煮饭呀、烤面包呀。“要是还像以前那样就好了！”可是那美好的时光再也不回来了。（小扫说：所以呀，要尊重帮助我们的人，也要自己学着做事。）"
      }
    ]
  },
  {
    "id": "poem:maxmoritz",
    "title": {
      "zh": "马克斯和莫里茨（原文开头）",
      "de": "Max und Moritz – Vorwort"
    },
    "author": "Wilhelm Busch",
    "person": "person:busch",
    "year": 1865,
    "tale": "tale:maxmoritz",
    "source": "Busch, Max und Moritz (1865), Vorwort; Text nach der Historisch-kritischen Gesamtausgabe, Bd. 1 (de.wikisource.org)",
    "note": "Nur das Vorwort: die Streiche selbst gehen im Original für Tiere und Kinder schlimm aus, darum erzählt Besi sie sanfter.",
    "stanzas": [
      {
        "de": "Ach, was muss man oft von bösen\nKindern hören oder lesen!!\nWie zum Beispiel hier von diesen,\nWelche Max und Moritz hießen;",
        "zh": "“唉，我们常常听到、读到调皮的孩子！比如这两个，一个叫马克斯，一个叫莫里茨。”"
      },
      {
        "de": "Die, anstatt durch weise Lehren\nSich zum Guten zu bekehren,\nOftmals noch darüber lachten\nUnd sich heimlich lustig machten. –\n– Ja, zur Übeltätigkeit,\nJa, dazu ist man bereit! –",
        "zh": "“别人好好地教他们，他们不但不学好，还偷偷地笑，偷偷地捣蛋。做坏事，他们倒是很积极！”"
      },
      {
        "de": "– Menschen necken, Tiere quälen,\nÄpfel, Birnen, Zwetschen stehlen – –\nDas ist freilich angenehmer\nUnd dazu auch viel bequemer,\nAls in Kirche oder Schule\nFestzusitzen auf dem Stuhle. –",
        "zh": "“捉弄别人、欺负小动物、偷苹果、梨和李子，当然比在教堂和学校里乖乖坐着舒服多了。”"
      },
      {
        "de": "– Aber wehe, wehe, wehe!\nWenn ich, auf das Ende sehe!! –\n– Ach, das war ein schlimmes Ding,\nWie es Max und Moritz ging.\n– Drum ist hier, was sie getrieben,\nAbgemalt und aufgeschrieben.",
        "zh": "“可是，糟糕，糟糕，糟糕！看看结局吧，马克斯和莫里茨可倒霉啦。所以他们做过的事，都画下来、写下来了。”（小扫说：原书的结局太吓人了，小扫的故事里，他们道了歉，还帮大家把东西修好了。）"
      }
    ]
  },
  {
    "id": "poem:gipfel",
    "title": {
      "zh": "在所有的山顶上（漫游者的夜歌）",
      "de": "Wandrers Nachtlied – Ein Gleiches"
    },
    "author": "Johann Wolfgang von Goethe",
    "person": "person:goethe",
    "year": 1780,
    "tale": "life:goethe",
    "source": "Goethe’s Werke. Ausgabe letzter Hand, Bd. 1, Cotta 1827, S. 99 (de.wikisource.org „Ein gleiches“)",
    "note": "Rechtschreibung modernisiert (Ueber → Über). Goethe schrieb es 1780 an die Wand einer Hütte auf dem Kickelhahn bei Ilmenau.",
    "stanzas": [
      {
        "de": "Über allen Gipfeln\nIst Ruh’,\nIn allen Wipfeln\nSpürest du\nKaum einen Hauch;\nDie Vögelein schweigen im Walde.\nWarte nur, balde\nRuhest du auch.",
        "zh": "在所有的山顶上，都安安静静的。在所有的树梢上，你几乎感觉不到一点风。森林里的小鸟也不唱了。等一等吧，很快，你也能好好休息了。（小扫说：这是歌德在山上的小木屋里写的晚安诗，像一首摇篮曲。）"
      }
    ]
  },
  {
    "id": "poem:buergschaft",
    "title": {
      "zh": "人质（友谊的叙事诗）",
      "de": "Die Bürgschaft"
    },
    "author": "Friedrich Schiller",
    "person": "person:schiller",
    "year": 1798,
    "tale": "life:schiller",
    "source": "Schiller, Musen-Almanach für das Jahr 1799, Cotta, S. 176–182 (de.wikisource.org)",
    "note": "Rechtschreibung modernisiert (drey → drei, Kreutz → Kreuz). Die chinesischen Sätze erzählen die harten Stellen sanft.",
    "stanzas": [
      {
        "de": "Zu Dionys dem Tyrannen schlich\nMöros, den Dolch im Gewande,\nIhn schlugen die Häscher in Bande.\nWas wolltest du mit dem Dolche, sprich!\nEntgegnet ihm finster der Wüterich.\n„Die Stadt vom Tyrannen befreien!“\nDas sollst du am Kreuze bereuen.",
        "zh": "很久以前，在叙拉古城，有一个很凶的国王叫狄奥尼斯。一个叫默罗斯的年轻人想让城里的人自由，可是被士兵抓住了。国王很生气，要惩罚他。"
      },
      {
        "de": "Ich bin, spricht jener, zu sterben bereit,\nUnd bitte nicht um mein Leben,\nDoch willst du Gnade mir geben,\nIch flehe dich um drei Tage Zeit,\nBis ich die Schwester dem Gatten gefreit,\nIch lasse den Freund dir als Bürgen,\nIhn magst du, entrinn ich, erwürgen.",
        "zh": "默罗斯说：“我不怕惩罚，可是请给我三天时间。我要回家参加妹妹的婚礼。我把我最好的朋友留在这里，当作保证。”"
      },
      {
        "de": "Da lächelt der König mit arger List,\nUnd spricht nach kurzem Bedenken:\nDrei Tage will ich dir schenken.\nDoch wisse! Wenn sie verstrichen die Frist,\nEh du zurück mir gegeben bist,\nSo muss er statt deiner erblassen,\nDoch dir ist die Strafe erlassen.",
        "zh": "国王坏坏地笑了，说：“好，给你三天。可是如果三天过了你还没回来，就要惩罚你的朋友，你就自由了。”"
      },
      {
        "de": "Und er kommt zum Freunde: „der König gebeut,\nDass ich am Kreuz mit dem Leben\nBezahle das frevelnde Streben,\nDoch will er mir gönnen drei Tage Zeit,\nBis ich die Schwester dem Gatten gefreit,\nSo bleib du dem König zum Pfande,\nBis ich komme, zu lösen die Bande.",
        "zh": "默罗斯去找朋友，把国王的话告诉他：“请你替我留在国王这里，等我回来救你。”"
      },
      {
        "de": "Und schweigend umarmt ihn der treue Freund,\nUnd liefert sich aus dem Tyrannen,\nDer andere ziehet von dannen.\nUnd ehe das dritte Morgenrot scheint,\nHat er schnell mit dem Gatten die Schwester vereint,\nEilt heim mit sorgender Seele,\nDamit er die Frist nicht verfehle.",
        "zh": "朋友什么也没说，紧紧地抱了他一下，就留在了国王那里。默罗斯飞快地赶回家，参加了妹妹的婚礼，第三天一早，就急急忙忙往回赶。"
      },
      {
        "de": "Da gießt unendlicher Regen herab,\nVon den Bergen stürzen die Quellen,\nUnd die Bäche, die Ströme schwellen.\nUnd er kommt an’s Ufer mit wanderndem Stab,\nDa reisset die Brücke der Strudel hinab,\nUnd donnernd sprengen die Wogen\nDes Gewölbes krachenden Bogen.",
        "zh": "可是天下起了大雨，山上的水冲下来，小河变成了大河。他走到河边，桥被大水冲断了！"
      },
      {
        "de": "Und trostlos irrt er an Ufers Rand,\nWie weit er auch spähet und blicket\nUnd die Stimme, die rufende, schicket;\nDa stößet kein Nachen vom sichern Strand,\nDer ihn setze an das gewünschte Land,\nKein Schiffer lenket die Fähre,\nUnd der wilde Strom wird zum Meere.",
        "zh": "他在河边走来走去，大声喊，可是没有小船，也没有船夫。大河像大海一样宽。"
      },
      {
        "de": "Da sinkt er ans Ufer und weint und fleht,\nDie Hände zum Zeus erhoben:\nO hemme des Stromes Toben!\nEs eilen die Stunden, im Mittag steht\nDie Sonne und wenn sie niedergeht,\nUnd ich kann die Stadt nicht erreichen,\nSo muss der Freund mir erbleichen.",
        "zh": "他跪在河边哭着祈祷：“请让大水停下吧！太阳已经到头顶了，要是太阳落山我还到不了城里，我的朋友就危险了！”"
      },
      {
        "de": "Doch wachsend erneut sich des Stromes Wut,\nUnd Welle auf Welle zerrinnet,\nUnd Stunde an Stunde entrinnet,\nDa treibet die Angst ihn, da fasst er sich Mut\nUnd wirft sich hinein in die brausende Flut,\nUnd teilt mit gewaltigen Armen\nDen Strom, und ein Gott hat Erbarmen.",
        "zh": "可是水越来越大，时间一点一点过去。默罗斯鼓起勇气，跳进了大河，用力地游呀游，终于游过去了。"
      },
      {
        "de": "Und gewinnt das Ufer und eilet fort,\nUnd danket dem rettenden Gotte,\nDa stürzet die raubende Rotte\nHervor aus des Waldes nächtlichem Ort,\nDen Pfad ihm sperrend, und schnaubet Mord\nUnd hemmet des Wanderers Eile\nMit drohend geschwungener Keule.",
        "zh": "他上了岸，继续往前跑。突然，一群强盗从森林里冲出来，拿着大木棒挡住了他的路。"
      },
      {
        "de": "Was wollt ihr? ruft er für Schrecken bleich,\nIch habe nichts als mein Leben,\nDas muss ich dem Könige geben!\nUnd entreißt die Keule dem nächsten gleich:\nUm des Freundes Willen erbarmet euch!\nUnd drei, mit gewaltigen Streichen,\nErlegt er, die andern entweichen.",
        "zh": "“你们要干什么？我什么都没有，我必须赶回去救我的朋友！”他夺过一根木棒，把强盗们打跑了。"
      },
      {
        "de": "Und die Sonne versendet glühenden Brand\nUnd von der unendlichen Mühe\nErmattet sinken die Knie:\nO hast du mich gnädig aus Räubershand,\nAus dem Strom mich gerettet ans heilige Land,\nUnd soll hier verschmachtend verderben,\nUnd der Freund mir, der liebende, sterben!",
        "zh": "太阳火辣辣的，他累得腿都软了，跪倒在地上：“我躲过了大水，躲过了强盗，难道要在这里累倒，救不了朋友吗？”"
      },
      {
        "de": "Und horch! da sprudelt es silberhell\nGanz nahe, wie rieselndes Rauschen,\nUnd stille hält er zu lauschen,\nUnd sieh, aus dem Felsen, geschwätzig, schnell,\nSpringt murmelnd hervor ein lebendiger Quell,\nUnd freudig bückt er sich nieder,\nUnd erfrischet die brennenden Glieder.",
        "zh": "听！附近有哗哗的水声！石头缝里流出一股清清的泉水。他高兴地弯下腰，喝了水，洗了脸，又有了力气。"
      },
      {
        "de": "Und die Sonne blickt durch der Zweige Grün,\nUnd malt auf den glänzenden Matten\nDer Bäume gigantische Schatten,\nUnd zwei Wanderer sieht er die Straße ziehn,\nWill eilenden Laufes vorüber fliehn,\nDa hört er die Worte sie sagen:\nJetzt wird er ans Kreuz geschlagen.",
        "zh": "太阳从树叶间照下来，树影长长的。他听见路上两个人在说：“国王马上就要惩罚那个朋友了。”"
      },
      {
        "de": "Und die Angst beflügelt den eilenden Fuß,\nIhn jagen der Sorge Qualen,\nDa schimmern in Abendrots Strahlen\nVon ferne die Zinnen von Syrakus,\nUnd entgegen kommt ihm Philostratus,\nDes Hauses redlicher Hüter,\nDer erkennet entsetzt den Gebieter:",
        "zh": "他跑得更快了。傍晚的阳光里，远远地看见了叙拉古的城墙。他家的老管家迎面跑来，吓了一跳。"
      },
      {
        "de": "Zurück! du rettest den Freund nicht mehr,\nSo rette das eigene Leben!\nDen Tod erleidet er eben.\nVon Stunde zu Stunde gewartet’ er\nMit hoffender Seele der Wiederkehr,\nIhm konnte den mutigen Glauben\nDer Hohn des Tyrannen nicht rauben.",
        "zh": "老管家说：“回去吧！你救不了他了，快救你自己吧！可是你的朋友一直在等你，一直相信你会回来，国王怎么笑他，他都不怀疑。”"
      },
      {
        "de": "Und ist es zu spät, und kann ich ihm nicht\nEin Retter willkommen erscheinen,\nSo soll mich der Tod ihm vereinen.\nDes rühme der blutge Tyrann sich nicht,\nDass der Freund dem Freunde gebrochen die Pflicht,\nEr schlachte der Opfer zweie,\nUnd glaube an Liebe und Treue.",
        "zh": "默罗斯说：“就算晚了，我也要和朋友在一起！不能让国王说，朋友对朋友不讲信用。我要让他相信，世界上真的有爱和忠诚！”"
      },
      {
        "de": "Und die Sonne geht unter, da steht er am Tor\nUnd sieht das Kreuz schon erhöhet,\nDas die Menge gaffend umstehet,\nAn dem Seile schon zieht man den Freund empor,\nDa zertrennt er gewaltig den dichten Chor:\n„Mich Henker! ruft er, erwürget,\nDa bin ich, für den er gebürget!“",
        "zh": "太阳下山的时候，他终于跑到了城门口。人们已经围在那里，正要惩罚他的朋友。他冲进人群大喊：“我回来了！该受罚的是我！”"
      },
      {
        "de": "Und Erstaunen ergreifet das Volk umher,\nIn den Armen liegen sich beide,\nUnd weinen für Schmerzen und Freude.\nDa sieht man kein Auge tränenleer,\nUnd zum Könige bringt man die Wundermähr,\nDer fühlt ein menschliches Rühren,\nLässt schnell vor den Thron sie führen.",
        "zh": "大家都惊呆了。两个好朋友紧紧地抱在一起，又哭又笑。每个人的眼睛都湿了。有人把这件事告诉了国王，国王的心也被感动了。"
      },
      {
        "de": "Und blicket sie lange verwundert an,\nDrauf spricht er: Es ist euch gelungen,\nIhr habt das Herz mir bezwungen,\nUnd die Treue, sie ist doch kein leerer Wahn,\nSo nehmet auch mich zum Genossen an,\nIch sei, gewährt mir die Bitte,\nIn eurem Bunde der dritte.",
        "zh": "国王看了他们很久，说：“你们打动了我的心。忠诚原来是真的！请让我也做你们的朋友，做你们的第三个朋友吧！”"
      }
    ]
  }
];

export const poemsFor = (taleId: string) => POEMS.filter((p) => p.tale === taleId);
