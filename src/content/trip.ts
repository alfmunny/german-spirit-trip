import type { Bi } from './types';

// Day plan. 12/24–12/27 confirmed by the family on 2026-12-23; days from 12/28 are still DRAFT.
// Edit this file, not the code. Chapters: 1 发明 Stuttgart, 2 力量 Dortmund,
// 3 童话 Hannover, 4 好奇 Braunschweig, 5 诗与音乐 Weimar, 6 尾声 home.
export interface TripDay {
  date: string;            // YYYY-MM-DD, Europe/Berlin
  title: Bi;
  from: string;            // city feature id
  to: string;
  stay: Bi;
  legIds: string[];        // story legs played on this day (src/content/legs.ts)
  optionalStops: string[]; // poi/city feature ids, all optional
  mainStop?: string;       // the planned visit of the day (chosen by the family)
  chapter?: number;        // a magic book page can be found today
  dayTask: Array<'arrive' | 'story' | 'ask' | 'quiz' | 'photo'>;
}

const T = (zh: string, de: string): Bi => ({ zh, de });

export const TRIP: TripDay[] = [
  // confirmed
  { date: '2026-12-24', title: T('试玩夜：慕尼黑朋友家', 'Probenacht bei Freunden in München'), from: 'muenchen', to: 'muenchen', stay: T('慕尼黑西边的朋友家', 'bei Freunden im Münchner Westen'), legIds: [], optionalStops: [], dayTask: ['ask', 'photo'] },
  { date: '2026-12-25', title: T('出发！去斯图加特', 'Los geht’s nach Stuttgart'), from: 'muenchen', to: 'stuttgart', stay: T('朋友家（1 晚）', 'bei Freunden (1 Nacht)'), legIds: ['muenchen-stuttgart'], optionalStops: ['poi:ulmer-muenster'], chapter: 1, dayTask: ['arrive', 'story', 'ask'] },
  { date: '2026-12-26', title: T('沿莱茵河谷去多特蒙德', 'Durchs Rheintal nach Dortmund'), from: 'stuttgart', to: 'dortmund', stay: T('朋友家（2 晚），约 20:00 到', 'bei Freunden (2 Nächte), Ankunft ca. 20 Uhr'), legIds: [], optionalStops: ['poi:deutsches-eck', 'poi:loreley', 'poi:marksburg'], mainStop: 'poi:deutsches-eck', dayTask: ['arrive', 'story', 'ask'] },
  { date: '2026-12-27', title: T('煤矿和力量', 'Zechen und Kraft'), from: 'dortmund', to: 'dortmund', stay: T('朋友家', 'bei Freunden'), legIds: [], optionalStops: ['poi:zollverein', 'poi:bergbau-museum'], chapter: 2, dayTask: ['quiz', 'ask'] },
  // draft from here on (leave Dortmund 12/28)
  { date: '2026-12-28', title: T('离开多特蒙德（待定）', 'Abfahrt aus Dortmund (offen)'), from: 'dortmund', to: 'hannover', stay: T('待定', 'offen'), legIds: [], optionalStops: [], dayTask: ['arrive', 'ask'] },
  { date: '2026-12-29', title: T('去汉诺威', 'Nach Hannover'), from: 'dortmund', to: 'hannover', stay: T('朋友家', 'bei Freunden'), legIds: [], optionalStops: ['poi:bergbau-museum', 'poi:hannover-zoo'], dayTask: ['arrive', 'story', 'ask'] },
  { date: '2026-12-30', title: T('童话之路', 'Märchenstraße'), from: 'hannover', to: 'hannover', stay: T('朋友家', 'bei Freunden'), legIds: [], optionalStops: ['poi:rattenfaenger', 'poi:muenchhausen', 'poi:hannover-zoo'], chapter: 3, dayTask: ['quiz', 'ask'] },
  { date: '2026-12-31', title: T('狮子城跨年', 'Silvester in der Löwenstadt'), from: 'hannover', to: 'braunschweig', stay: T('朋友家', 'bei Freunden'), legIds: [], optionalStops: ['poi:braunschweig-loewe'], dayTask: ['arrive', 'story', 'ask'] },
  { date: '2027-01-01', title: T('新年快乐', 'Frohes neues Jahr'), from: 'braunschweig', to: 'braunschweig', stay: T('朋友家', 'bei Freunden'), legIds: [], optionalStops: [], chapter: 4, dayTask: ['quiz', 'ask'] },
  { date: '2027-01-02', title: T('翻过哈茨山去魏玛', 'Über den Harz nach Weimar'), from: 'braunschweig', to: 'weimar', stay: T('魏玛酒店', 'Hotel in Weimar'), legIds: [], optionalStops: ['poi:phaeno', 'poi:brocken'], dayTask: ['arrive', 'story', 'ask'] },
  { date: '2027-01-03', title: T('把书还给歌德', 'Das Buch zurück zu Goethe'), from: 'weimar', to: 'coburg', stay: T('科堡', 'Coburg'), legIds: [], optionalStops: ['poi:goethe-schiller', 'poi:feengrotten', 'poi:veste-coburg'], chapter: 5, dayTask: ['quiz', 'ask', 'photo'] },
  { date: '2027-01-04', title: T('回家，写成一本书', 'Heimfahrt: unser Reisebuch'), from: 'coburg', to: 'muenchen', stay: T('家', 'Zuhause'), legIds: [], optionalStops: ['city:bamberg'], chapter: 6, dayTask: ['arrive', 'ask'] },
];
