import type { Bi } from './types';

// Day plan. all dates confirmed by the family on 2026-12-23; open: 2 vs 3 nights in Weimar, and the Coburg stop on the way home.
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
  { date: '2026-12-25', title: T('出发！去斯图加特', 'Los geht’s nach Stuttgart'), from: 'muenchen', to: 'stuttgart', stay: T('朋友家（1 晚）', 'bei Freunden (1 Nacht)'), legIds: ['muenchen-stuttgart'], optionalStops: ['poi:ulmer-muenster'], chapter: 1, dayTask: ['arrive', 'story', 'quiz', 'ask'] },
  { date: '2026-12-26', title: T('古腾堡和莱茵河谷，去多特蒙德', 'Gutenberg und Rheintal, nach Dortmund'), from: 'stuttgart', to: 'dortmund', stay: T('朋友家（2 晚），约 12:00 出发，20:00 到', 'bei Freunden (2 Nächte), ab ca. 12 Uhr, an ca. 20 Uhr'), legIds: ['stuttgart-dortmund'], optionalStops: ['poi:gutenberg-museum', 'poi:maeuseturm', 'poi:pfalzgrafenstein', 'poi:loreley', 'poi:marksburg', 'poi:deutsches-eck'], mainStop: 'poi:gutenberg-museum', dayTask: ['arrive', 'story', 'ask'] },
  { date: '2026-12-27', title: T('煤矿和力量', 'Zechen und Kraft'), from: 'dortmund', to: 'dortmund', stay: T('朋友家', 'bei Freunden'), legIds: [], optionalStops: ['poi:zollverein', 'poi:bergbau-museum'], chapter: 2, dayTask: ['quiz', 'ask'] },
  { date: '2026-12-28', title: T('去汉诺威', 'Nach Hannover'), from: 'dortmund', to: 'hannover', stay: T('朋友家（2 晚）', 'bei Freunden (2 Nächte)'), legIds: ['dortmund-hannover'], optionalStops: ['poi:hannover-zoo'], dayTask: ['arrive', 'story', 'ask'] },
  { date: '2026-12-29', title: T('童话之路', 'Märchenstraße'), from: 'hannover', to: 'hannover', stay: T('朋友家', 'bei Freunden'), legIds: [], optionalStops: ['poi:rattenfaenger', 'poi:muenchhausen', 'poi:hannover-zoo'], chapter: 3, dayTask: ['quiz', 'ask'] },
  { date: '2026-12-30', title: T('去狮子城布伦瑞克', 'In die Löwenstadt Braunschweig'), from: 'hannover', to: 'braunschweig', stay: T('朋友家（2 晚）', 'bei Freunden (2 Nächte)'), legIds: ['hannover-braunschweig'], optionalStops: ['poi:phaeno', 'poi:braunschweig-loewe'], dayTask: ['arrive', 'story', 'ask'] },
  { date: '2026-12-31', title: T('跨年夜', 'Silvester'), from: 'braunschweig', to: 'braunschweig', stay: T('朋友家', 'bei Freunden'), legIds: [], optionalStops: ['poi:braunschweig-loewe'], chapter: 4, dayTask: ['quiz', 'ask'] },
  // From 1/1: dates confirmed (2026-12-23); 1/1 Lübeck confirmed. Weimar: 2 nights for now; a 3rd night (Erfurt day trip, home 1/5) is under discussion.
  { date: '2027-01-01', title: T('新年！去汉萨城吕贝克', 'Neujahr: in die Hansestadt Lübeck'), from: 'braunschweig', to: 'luebeck', stay: T('吕贝克（1 晚）', 'Lübeck (1 Nacht)'), legIds: ['braunschweig-luebeck'], optionalStops: ['poi:holstentor', 'poi:niederegger'], dayTask: ['arrive', 'story', 'ask'] },
  { date: '2027-01-02', title: T('长途去魏玛', 'Lange Fahrt nach Weimar'), from: 'luebeck', to: 'weimar', stay: T('魏玛（2 晚）', 'Weimar (2 Nächte)'), legIds: ['luebeck-weimar'], optionalStops: ['poi:brocken'], dayTask: ['arrive', 'story', 'ask'] },
  { date: '2027-01-03', title: T('把书还给歌德', 'Das Buch zurück zu Goethe'), from: 'weimar', to: 'weimar', stay: T('魏玛', 'Weimar'), legIds: [], optionalStops: ['poi:goethe-schiller', 'poi:schillers-wohnhaus', 'city:erfurt', 'poi:kraemerbruecke', 'poi:erfurter-dom', 'poi:wartburg'], chapter: 5, dayTask: ['quiz', 'ask', 'photo'] },
  { date: '2027-01-04', title: T('回家，写成一本书', 'Heimfahrt: unser Reisebuch'), from: 'weimar', to: 'muenchen', stay: T('家', 'Zuhause'), legIds: ['weimar-muenchen'], optionalStops: ['poi:veste-coburg', 'poi:feengrotten'], chapter: 6, dayTask: ['arrive', 'quiz', 'ask'] },
];
