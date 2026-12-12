import type { Leg } from './types';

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
];
