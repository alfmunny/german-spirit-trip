// "Five minutes of German history on the map" (family wish, 2026-12-24): from the forests of
// the Germanic tribes to the end of the First World War. One step = one sentence read aloud +
// what happens on the map. Data only; the player is src/ui/historyFilm.ts, the map pieces come
// from scripts/build-history.mjs (src/data/history.json).
//
// Borders are simplified for children. Legends are called legends ("传说" / "der Sage nach").
import type { Bi, LonLat } from './types';

const T = (zh: string, de: string): Bi => ({ zh, de });

// ---------- places ----------
export const PLACES: Record<string, { name: Bi; at: LonLat; up?: true }> = {
  rom: { name: T('罗马', 'Rom'), at: [12.48, 41.9] },
  koeln: { name: T('科隆', 'Köln'), at: [6.96, 50.94] },
  mainz: { name: T('美因茨', 'Mainz'), at: [8.27, 50.0] },
  trier: { name: T('特里尔', 'Trier'), at: [6.64, 49.75] },
  varus: { name: T('条顿堡森林战役', 'Varusschlacht'), at: [8.13, 52.41] },
  aachen: { name: T('亚琛', 'Aachen'), at: [6.08, 50.78] },
  paderborn: { name: T('帕德博恩', 'Paderborn'), at: [8.75, 51.72] },
  regensburg: { name: T('雷根斯堡', 'Regensburg'), at: [12.1, 49.02] },
  augsburg: { name: T('奥格斯堡', 'Augsburg'), at: [10.9, 48.37] },
  magdeburg: { name: T('马格德堡', 'Magdeburg'), at: [11.63, 52.13] },
  kyffhaeuser: { name: T('基夫霍伊泽山', 'Kyffhäuser'), at: [11.1, 51.42] },
  luebeck: { name: T('吕贝克', 'Lübeck'), at: [10.69, 53.87] },
  hamburg: { name: T('汉堡', 'Hamburg'), at: [9.99, 53.55], up: true },
  bremen: { name: T('不来梅', 'Bremen'), at: [8.8, 53.08] },
  danzig: { name: T('但泽', 'Danzig'), at: [18.65, 54.35] },
  wittenberg: { name: T('维滕贝格', 'Wittenberg'), at: [12.65, 51.87] },
  worms: { name: T('沃尔姆斯', 'Worms'), at: [8.36, 49.63] },
  wartburg: { name: T('瓦尔特堡', 'Wartburg'), at: [10.31, 50.97] },
  prag: { name: T('布拉格', 'Prag'), at: [14.42, 50.09] },
  luetzen: { name: T('吕岑', 'Lützen'), at: [12.14, 51.26] },
  muenster: { name: T('明斯特', 'Münster'), at: [7.63, 51.96] },
  osnabrueck: { name: T('奥斯纳布吕克', 'Osnabrück'), at: [8.05, 52.28], up: true },
  berlin: { name: T('柏林', 'Berlin'), at: [13.4, 52.52] },
  wien: { name: T('维也纳', 'Wien'), at: [16.37, 48.21] },
  weimar: { name: T('魏玛', 'Weimar'), at: [11.33, 50.98] },
  paris: { name: T('巴黎', 'Paris'), at: [2.35, 48.86] },
  jena: { name: T('耶拿', 'Jena'), at: [11.59, 50.93] },
  leipzig: { name: T('莱比锡', 'Leipzig'), at: [12.37, 51.34] },
  nuernberg: { name: T('纽伦堡', 'Nürnberg'), at: [11.08, 49.45] },
  fuerth: { name: T('菲尔特', 'Fürth'), at: [10.99, 49.48] },
  frankfurt: { name: T('法兰克福', 'Frankfurt'), at: [8.68, 50.11] },
  dueppel: { name: T('迪伯尔', 'Düppel'), at: [9.75, 54.91] },
  koeniggraetz: { name: T('克尼格雷茨', 'Königgrätz'), at: [15.79, 50.25] },
  sedan: { name: T('色当', 'Sedan'), at: [4.94, 49.7] },
  versailles: { name: T('凡尔赛', 'Versailles'), at: [2.12, 48.8] },
  dortmund: { name: T('多特蒙德', 'Dortmund'), at: [7.47, 51.51] },
  essen: { name: T('埃森', 'Essen'), at: [7.01, 51.46], up: true },
  mannheim: { name: T('曼海姆', 'Mannheim'), at: [8.47, 49.49] },
  sarajevo: { name: T('萨拉热窝', 'Sarajevo'), at: [18.41, 43.86] },
  verdun: { name: T('凡尔登', 'Verdun'), at: [5.38, 49.16] },
  spa: { name: T('斯帕', 'Spa'), at: [5.87, 50.49] },
  doorn: { name: T('荷兰的多伦', 'Doorn'), at: [5.35, 52.03] },
};

// ---------- people ----------
export const PEOPLE: Record<string, { name: Bi; who: Bi }> = {
  roemer: { name: T('罗马士兵', 'Römischer Legionär'), who: T('罗马士兵很会走路、修路和盖城市。他们从很远的罗马走到了莱茵河边。', 'Römische Soldaten konnten gut marschieren, Straßen und Städte bauen. Sie kamen aus dem fernen Rom bis an den Rhein.') },
  arminius: { name: T('阿米尼乌斯', 'Arminius'), who: T('他是日耳曼的切鲁斯克人，年轻时在罗马军队里当过兵，所以很懂罗马人怎么打仗。', 'Er war Cherusker und hatte früher selbst im römischen Heer gedient. Darum kannte er die Römer gut.') },
  karl: { name: T('查理大帝', 'Karl der Große'), who: T('他最喜欢住在亚琛，因为那里有热热的温泉。他开学校，自己晚上也练习写字。', 'Er wohnte am liebsten in Aachen, wegen der warmen Quellen. Er ließ Schulen gründen und übte nachts selbst das Schreiben.') },
  lotharP: { name: T('大哥 洛塔尔', 'Lothar I.'), who: T('他是大哥，分到了中间长长的一条，还当了皇帝。', 'Er war der Älteste, bekam den langen Streifen in der Mitte und war Kaiser.') },
  ludwig: { name: T('路德维希', 'Ludwig der Deutsche'), who: T('他分到了东边。后来人们叫他“德意志人路德维希”。', 'Er bekam den Osten. Später nannte man ihn „Ludwig den Deutschen“.') },
  kahl: { name: T('小弟 秃头查理', 'Karl der Kahle'), who: T('他是最小的弟弟，分到了西边。他的外号叫“秃头”，可是他可能一点也不秃。', 'Er war der Jüngste und bekam den Westen. Er hieß „der Kahle“, aber vielleicht hatte er gar keine Glatze.') },
  otto: { name: T('奥托大帝', 'Otto der Große'), who: T('他最喜欢的城市是马格德堡，他就葬在那里的大教堂里。', 'Seine Lieblingsstadt war Magdeburg. Dort liegt er im Dom begraben.') },
  barbarossa: { name: T('红胡子 巴巴罗萨', 'Friedrich Barbarossa'), who: T('他真正的名字叫腓特烈一世。“巴巴罗萨”是意大利语，意思就是红胡子。', 'Er hieß eigentlich Friedrich I. „Barbarossa“ ist Italienisch und heißt Rotbart.') },
  gutenberg: { name: T('古腾堡', 'Johannes Gutenberg'), who: T('他用一个一个的金属字母印书。你在美因茨可以看到他印的圣经。', 'Er druckte Bücher mit einzelnen Buchstaben aus Metall. In Mainz kann man seine Bibel sehen.') },
  luther: { name: T('马丁·路德', 'Martin Luther'), who: T('他把圣经翻译成大家都听得懂的德语。', 'Er übersetzte die Bibel in ein Deutsch, das alle verstanden.') },
  gustav: { name: T('瑞典国王 古斯塔夫', 'Gustav II. Adolf'), who: T('他从瑞典坐船过海来帮新教这一边。1632年，他在吕岑的战场上死去了。', 'Er kam mit Schiffen aus Schweden, um den Protestanten zu helfen. 1632 starb er in der Schlacht bei Lützen.') },
  friedrich: { name: T('腓特烈大帝', 'Friedrich der Große'), who: T('大家叫他“老弗里茨”。他喜欢吹长笛，也喜欢小狗，死后就葬在他的小狗旁边。', 'Man nannte ihn den „Alten Fritz“. Er spielte Flöte und liebte seine Hunde. Neben ihnen liegt er begraben.') },
  theresia: { name: T('玛丽亚·特蕾西娅', 'Maria Theresia'), who: T('她在维也纳管理一个很大的国家，还生了十六个孩子！', 'Sie regierte von Wien aus ein großes Land und bekam sechzehn Kinder!') },
  goethe: { name: T('歌德', 'Goethe'), who: T('他在魏玛住了五十多年，写诗、写戏，还帮忙管理这个小国家。', 'Er lebte über fünfzig Jahre in Weimar, schrieb Gedichte und Stücke und half, das kleine Land zu regieren.') },
  schiller: { name: T('席勒', 'Schiller'), who: T('他是歌德的好朋友，写了《欢乐颂》。', 'Er war Goethes guter Freund und schrieb die „Ode an die Freude“.') },
  napoleon: { name: T('拿破仑', 'Napoleon'), who: T('他是法国的皇帝，打了很多仗，几乎占了半个欧洲。最后他输了，被送到一个很远的小岛上。', 'Er war Kaiser der Franzosen und eroberte halb Europa. Am Ende verlor er und musste auf eine ferne Insel.') },
  franz: { name: T('最后的皇帝 弗朗茨二世', 'Franz II.'), who: T('他是神圣罗马帝国的最后一位皇帝。后来他只当奥地利的皇帝。', 'Er war der letzte Kaiser des Heiligen Römischen Reiches. Danach war er nur noch Kaiser von Österreich.') },
  bismarck: { name: T('俾斯麦', 'Otto von Bismarck'), who: T('他是普鲁士的首相，很聪明，也很强硬。人们叫他“铁血宰相”。', 'Er leitete die Regierung von Preußen, war klug und sehr streng. Man nannte ihn den „Eisernen Kanzler“.') },
  wilhelm1: { name: T('威廉一世', 'Wilhelm I.'), who: T('他先是普鲁士国王，1871年成了德国皇帝。其实他更喜欢当普鲁士国王。', 'Er war König von Preußen und wurde 1871 deutscher Kaiser. Eigentlich war er lieber König.') },
  wilhelm2: { name: T('威廉二世', 'Wilhelm II.'), who: T('他是威廉一世的孙子，也是德国最后一位皇帝。', 'Er war der Enkel von Wilhelm I. und der letzte deutsche Kaiser.') },
};

// ---------- map pieces: name (read when tapped), label spot, crayon colour ----------
const RED = '#d9705f', BLUE = '#5f8fc4', GOLD = '#efc254', GREEN = '#7fb56a', PURPLE = '#a585c0', ORANGE = '#ee9a52', PINK = '#e895a5', TEAL = '#5fb3a8', LIME = '#b7cc5c', SAND = '#cfae7c', SKY = '#8cc8e4';
export const PRUSSIA = BLUE;
export const EMPIRE = GOLD;
export const REGIONS: Record<string, { name: Bi; at?: LonLat; color: string }> = {
  roman: { name: T('罗马帝国', 'Römisches Reich'), at: [5.2, 46.6], color: RED },
  germania: { name: T('日耳曼人的森林', 'Germanien'), at: [11.2, 51.4], color: GREEN },
  t_sachsen: { name: T('萨克森人', 'Sachsen'), at: [9.4, 52.75], color: ORANGE },
  t_franken: { name: T('法兰克人', 'Franken'), at: [5.4, 49.6], color: BLUE },
  t_alemannen: { name: T('阿勒曼尼人', 'Alemannen'), at: [9.0, 47.75], color: PURPLE },
  t_bajuwaren: { name: T('巴伐利亚人', 'Bajuwaren'), at: [12.7, 47.95], color: SKY },
  t_thueringer: { name: T('图林根人', 'Thüringer'), at: [11.3, 51.15], color: GREEN },
  t_friesen: { name: T('弗里斯兰人', 'Friesen'), at: [5.9, 53.1], color: TEAL },
  karl: { name: T('查理大帝的帝国', 'Reich Karls des Großen'), at: [5.5, 47.2], color: GOLD },
  westfranken: { name: T('西法兰克', 'Westfrankenreich'), at: [1.9, 46.6], color: SKY },
  lothar: { name: T('中法兰克', 'Mittelreich'), at: [6.4, 45.0], color: PURPLE },
  ostfranken: { name: T('东法兰克', 'Ostfrankenreich'), at: [10.6, 50.3], color: GOLD },
  otto: { name: T('神圣罗马帝国', 'Heiliges Römisches Reich'), at: [10.6, 49.6], color: GOLD },
  barbarossa: { name: T('神圣罗马帝国', 'Heiliges Römisches Reich'), at: [9.6, 48.6], color: GOLD },
  hre: { name: T('神圣罗马帝国', 'Heiliges Römisches Reich'), at: [11.4, 49.4], color: GOLD },
  hre1648: { name: T('神圣罗马帝国', 'Heiliges Römisches Reich'), at: [10.2, 49.3], color: '#f1dca0' },
  protestantisch: { name: T('新教', 'Protestantisch'), at: [10.9, 52.3], color: BLUE },
  katholisch: { name: T('天主教', 'Katholisch'), at: [12.0, 48.2], color: GOLD },
  preussen1740: { name: T('普鲁士', 'Preußen'), at: [16.4, 53.95], color: BLUE },
  ostpreussen: { name: T('东普鲁士', 'Ostpreußen'), color: BLUE },
  schlesien: { name: T('西里西亚', 'Schlesien'), at: [17.7, 50.75], color: PINK },
  westpreussen: { name: T('西普鲁士', 'Westpreußen'), color: BLUE },
  habsburg: { name: T('奥地利', 'Österreich'), at: [19.0, 47.0], color: PINK },
  frankreich1806: { name: T('法国', 'Frankreich'), at: [2.8, 47.3], color: PURPLE },
  rheinbund: { name: T('跟着拿破仑的小国', 'Rheinbund'), at: [11.3, 50.6], color: '#cdb6de' },
  preussen1807: { name: T('普鲁士', 'Preußen'), at: [14.6, 52.9], color: BLUE },
  oesterreich: { name: T('奥地利', 'Österreich'), at: [15.6, 47.6], color: PINK },
  preussen1815: { name: T('普鲁士', 'Preußen'), at: [16.2, 53.2], color: BLUE },
  bayern: { name: T('巴伐利亚', 'Bayern'), at: [11.6, 48.7], color: SKY },
  wuerttemberg: { name: T('符腾堡', 'Württemberg'), at: [9.45, 48.55], color: RED },
  baden: { name: T('巴登', 'Baden'), at: [8.15, 48.1], color: GOLD },
  hannover: { name: T('汉诺威', 'Hannover'), at: [9.4, 52.75], color: ORANGE },
  holstein: { name: T('荷尔斯泰因', 'Holstein'), color: TEAL },
  schleswig: { name: T('石勒苏益格', 'Schleswig'), color: PINK },
  hansestaedte: { name: T('汉堡和不来梅', 'Hamburg und Bremen'), color: RED },
  oldenburg: { name: T('奥尔登堡', 'Oldenburg'), color: PURPLE },
  braunschweig: { name: T('不伦瑞克', 'Braunschweig'), color: GREEN },
  mecklenburg: { name: T('梅克伦堡', 'Mecklenburg'), at: [12.0, 53.75], color: LIME },
  sachsen: { name: T('萨克森', 'Sachsen'), at: [13.2, 50.95], color: GREEN },
  thueringen: { name: T('图林根的小国们', 'Thüringische Staaten'), at: [11.0, 50.85], color: PINK },
  anhalt: { name: T('安哈尔特', 'Anhalt'), color: ORANGE },
  lippe: { name: T('利珀', 'Lippe'), color: GOLD },
  nassau: { name: T('拿骚', 'Nassau'), color: ORANGE },
  kurhessen: { name: T('黑森-卡塞尔', 'Kurhessen'), at: [9.4, 51.2], color: PURPLE },
  hessen: { name: T('黑森-达姆施塔特', 'Hessen-Darmstadt'), color: LIME },
  elsasslothringen: { name: T('阿尔萨斯-洛林', 'Elsass-Lothringen'), color: SAND },
  reich1871: { name: T('德意志帝国', 'Deutsches Reich'), at: [10.6, 51.0], color: BLUE },
  deutschland1920: { name: T('德国（共和国）', 'Deutsche Republik'), at: [10.6, 51.0], color: GOLD },
  oesterreichungarn: { name: T('奥匈帝国', 'Österreich-Ungarn'), at: [18.4, 47.4], color: SKY },
  frankreich1914: { name: T('法国', 'Frankreich'), at: [2.4, 46.9], color: ORANGE },
  britannien: { name: T('英国', 'Großbritannien'), at: [-1.4, 52.6], color: ORANGE },
  russland1914: { name: T('俄国', 'Russland'), at: [24.6, 52.6], color: ORANGE },
  belgien: { name: T('比利时', 'Belgien'), color: ORANGE },
  serbien: { name: T('塞尔维亚', 'Serbien'), at: [20.8, 43.8], color: ORANGE },
  s_bw: { name: T('巴登-符腾堡', 'Baden-Württemberg'), at: [9.1, 48.55], color: GOLD },
  s_by: { name: T('巴伐利亚', 'Bayern'), at: [11.5, 48.95], color: SKY },
  s_be: { name: T('柏林', 'Berlin'), color: RED },
  s_bb: { name: T('勃兰登堡', 'Brandenburg'), at: [13.5, 51.95], color: PINK },
  s_hb: { name: T('不来梅', 'Bremen'), color: RED },
  s_hh: { name: T('汉堡', 'Hamburg'), color: RED },
  s_he: { name: T('黑森', 'Hessen'), at: [9.0, 50.6], color: RED },
  s_mv: { name: T('梅克伦堡-前波美拉尼亚', 'Mecklenburg-Vorpommern'), at: [12.6, 53.75], color: TEAL },
  s_ni: { name: T('下萨克森', 'Niedersachsen'), at: [9.2, 52.75], color: ORANGE },
  s_nw: { name: T('北莱茵-威斯特法伦', 'Nordrhein-Westfalen'), at: [7.5, 51.45], color: GREEN },
  s_rp: { name: T('莱茵兰-普法尔茨', 'Rheinland-Pfalz'), at: [7.4, 49.9], color: PURPLE },
  s_sl: { name: T('萨尔兰', 'Saarland'), color: BLUE },
  s_sn: { name: T('萨克森', 'Sachsen'), at: [13.3, 51.05], color: LIME },
  s_st: { name: T('萨克森-安哈尔特', 'Sachsen-Anhalt'), at: [11.7, 52.0], color: GOLD },
  s_sh: { name: T('石勒苏益格-荷尔斯泰因', 'Schleswig-Holstein'), at: [9.75, 54.2], color: BLUE },
  s_th: { name: T('图林根', 'Thüringen'), at: [11.0, 50.85], color: PURPLE },
};

export const TODAY = ['s_by', 's_bw', 's_rp', 's_sl', 's_he', 's_nw', 's_th', 's_sn', 's_st', 's_ni', 's_bb', 's_be', 's_mv', 's_sh', 's_hh', 's_hb'];
export const TRIBES = ['t_franken', 't_alemannen', 't_bajuwaren', 't_thueringer', 't_sachsen', 't_friesen'];
export const STATES_1815 = ['preussen1815', 'bayern', 'wuerttemberg', 'baden', 'hessen', 'nassau', 'kurhessen', 'thueringen', 'sachsen', 'hannover', 'oldenburg', 'braunschweig', 'lippe', 'anhalt', 'mecklenburg', 'hansestaedte', 'holstein'];
const JOINED_1871 = ['sachsen', 'thueringen', 'hessen', 'mecklenburg', 'bayern', 'wuerttemberg', 'baden'];

// ---------- steps ----------
export type Spot = string | LonLat;   // a PLACES id or lon/lat
export interface Actor {
  id: string;                         // PEOPLE id, or any id with `emoji`
  emoji?: string;                     // a small thing instead of a person (ship, train, …)
  path: Spot[];                       // first = where it pops up, then it walks along
  delay?: number;                     // seconds after the step starts
  size?: number;                      // 1 = normal
  trail?: boolean;                    // draw the dotted way behind it (default for people that walk)
  hop?: [number, number];             // shift on screen in px, so people side by side don't overlap
}
export interface Effect { kind: 'battle' | 'emoji'; at: Spot; e?: string; delay?: number; size?: number }
/** The film about the arts (content/artHistory.ts): small lamps, and lines between them. */
export type Art = 'word' | 'picture' | 'music' | 'building';
export interface FilmLight { art: Art; at: Spot; name: Bi; delay: number }
export interface FilmLink { art: Art; from: Spot; to: Spot; delay: number }
export type Paint = string | [region: string, color: string];
export interface HistoryStep {
  ch: number;
  year: Bi;
  text: Bi;
  cam?: [west: number, south: number, east: number, north: number];
  today?: true;                       // the normal map of today: no old borders on it
  wipe?: boolean;                     // rub everything out first
  paint?: Paint[];
  dir?: number;                       // crayon direction in degrees (0 = left to right, 270 = upwards)
  patches?: boolean;                  // the patchwork of the Holy Roman Empire (true = on, false = off)
  labels?: string[];                  // region names shown on the map in this step
  towns?: string[];
  actors?: Actor[];
  fx?: Effect[];
  rivers?: string[];                  // glowing rivers
  areas?: { ring: LonLat[]; color: string; delay?: number }[];   // soft coloured patches (corners are rounded off), only in this step
  glow?: string[];                    // other map features that light up ('mountain:harz')
  lights?: FilmLight[];               // lamps that go on here and stay on
  links?: FilmLink[];                 // who inspired whom
  dark?: 'out' | 'relight';           // all lamps go out / the child lights them again
  tune?: { notes: string; bpm: number };   // music box after the sentence
  front?: LonLat[];                   // the trenches
  sad?: boolean;                      // quieter colours
  game?: { regions: string[]; colors?: Record<string, string>; auto?: string[]; ask: Bi };  // the child colours; never blocks
}

export const CHAPTERS: { icon: string; year: string; name: Bi }[] = [
  { icon: '🌲', year: '0', name: T('大森林', 'Wälder') },
  { icon: '🏛️', year: '9', name: T('罗马人', 'Römer') },
  { icon: '🛖', year: '500', name: T('部落', 'Stämme') },
  { icon: '👑', year: '800', name: T('查理大帝', 'Karl der Große') },
  { icon: '✂️', year: '843', name: T('分成三块', 'Drei Teile') },
  { icon: '🏰', year: '962', name: T('神圣罗马帝国', 'Heiliges Römisches Reich') },
  { icon: '🧩', year: '1400', name: T('几百块', 'Flickenteppich') },
  { icon: '📖', year: '1450', name: T('印书和路德', 'Buchdruck und Luther') },
  { icon: '⚔️', year: '1618', name: T('三十年战争', 'Dreißigjähriger Krieg') },
  { icon: '🥔', year: '1740', name: T('普鲁士', 'Preußen') },
  { icon: '🎩', year: '1806', name: T('拿破仑', 'Napoleon') },
  { icon: '🚂', year: '1815', name: T('四十块', 'Vierzig Staaten') },
  { icon: '🖍️', year: '1871', name: T('变成一块', 'Ein Reich') },
  { icon: '🕯️', year: '1914', name: T('第一次世界大战', 'Erster Weltkrieg') },
  { icon: '🗺️', year: '今天', name: T('我们的地图', 'Unsere Karte') },
];

const Y = (n: number | string) => T(`${n}年`, `${n}`);
const GERMANY: [number, number, number, number] = [5.4, 47.1, 15.6, 55.1];

export const HISTORY: HistoryStep[] = [
  // 0 ---------- opening
  // The film opens on today's map just as the child knows it; then the time line runs back.
  { ch: 0, year: T('今天', 'Heute'), cam: GERMANY, today: true,
    text: T('这是今天的德国，有十六个州。抓紧小扫，我们飞回两千年前！', 'Das ist Deutschland heute, mit sechzehn Bundesländern. Haltet euch fest, wir fliegen zweitausend Jahre zurück!') },
  { ch: 0, year: T('两千年前', 'Vor 2000 Jahren'), cam: [4.5, 46.8, 16.5, 55.3], wipe: true, paint: ['germania'], dir: 90,
    fx: ([[8.9, 52.9], [10.6, 53.3], [12.6, 53.0], [9.7, 51.6], [11.6, 52.0], [13.6, 51.7], [10.9, 50.4], [8.7, 50.7], [12.4, 50.0], [9.4, 49.3], [7.4, 52.2], [14.2, 50.2]] as LonLat[]).map((at, i) => ({ kind: 'emoji' as const, e: i % 4 === 3 ? '🌳' : '🌲', at, delay: 0.9 + i * 0.12 })),
    text: T('可是两千年前，这里没有国家，只有大森林，住着日耳曼人。', 'Aber vor zweitausend Jahren gab es hier kein Land mit Grenzen, nur große Wälder. Dort lebten die Germanen.') },

  // 1 ---------- Romans
  { ch: 1, year: T('两千年前', 'Vor 2000 Jahren'), cam: [-2, 41, 20, 54.5], paint: ['roman'], dir: 290, labels: ['roman'], towns: ['rom'],
    actors: [{ id: 'roemer', path: ['rom', [11.2, 43.8], [9.2, 45.5], [7.2, 46.4], [7.4, 48.6], 'mainz'], delay: 0.4 }],
    text: T('南边来了强大的罗马人，他们一路走到莱茵河，把地图涂成了红色。', 'Von Süden kamen die mächtigen Römer. Sie marschierten bis zum Rhein und malten die Karte rot an.') },
  { ch: 1, year: T('两千年前', 'Vor 2000 Jahren'), cam: [3.5, 47.6, 12.5, 53.2], rivers: ['rhein'], towns: ['koeln', 'mainz', 'trier'],
    fx: [{ kind: 'emoji', e: '🏛️', at: [6.0, 49.5], delay: 0.8 }, { kind: 'emoji', e: '🏛️', at: [6.3, 51.15], delay: 1.2 }, { kind: 'emoji', e: '🏛️', at: [7.75, 49.75], delay: 1.6 }],
    text: T('科隆、美因茨、特里尔，都是罗马人盖起来的城市。', 'Köln, Mainz und Trier: Diese Städte haben die Römer gebaut.') },
  { ch: 1, year: T('公元9年', '9 n. Chr.'), cam: [4.8, 49.6, 12.2, 54.0], towns: ['varus'],
    actors: [{ id: 'roemer', path: ['mainz', [7.2, 51.35]], delay: 0.2 }, { id: 'arminius', path: [[10.4, 51.9], [9.35, 52.2]], delay: 0.6 }],
    fx: [{ kind: 'battle', at: 'varus', delay: 3 }],
    text: T('他们还想往前走。可是公元9年，日耳曼人的首领阿米尼乌斯，在森林里打败了他们。', 'Sie wollten noch weiter. Aber im Jahr 9 besiegte Arminius, ein Anführer der Germanen, sie im Wald.') },
  { ch: 1, year: T('公元100年左右', 'Um 100 n. Chr.'), cam: [2.5, 45.6, 17.5, 54.2], rivers: ['rhein', 'donau'], labels: ['roman', 'germania'],
    text: T('于是莱茵河和多瑙河，差不多就成了边界：一边是罗马，一边是日耳曼。', 'So wurden Rhein und Donau ungefähr die Grenze: hier die Römer, dort die Germanen.') },

  // 2 ---------- tribes
  { ch: 2, year: T('公元500年左右', 'Um 500 n. Chr.'), cam: [0.5, 46.2, 16.2, 54.6], wipe: true, paint: TRIBES, labels: TRIBES,
    text: T('几百年后，罗马没有力气了。许多部落搬来搬去，找到了自己的家。', 'Einige hundert Jahre später war Rom schwach geworden. Viele Stämme zogen umher und fanden eine neue Heimat.') },
  { ch: 2, year: T('公元500年左右', 'Um 500 n. Chr.'), cam: GERMANY, labels: TRIBES,
    text: T('萨克森、图林根、巴伐利亚，这些部落的名字，今天还在地图上！', 'Sachsen, Thüringer, Bayern: Diese Namen stehen noch heute auf der Karte!') },

  // 3 ---------- Charlemagne
  { ch: 3, year: T('公元800年左右', 'Um 800'), cam: [-3.5, 42.5, 17, 54.6], wipe: true, paint: ['karl'], dir: 20, labels: ['karl'], towns: ['aachen'],
    actors: [{ id: 'karl', path: ['aachen', 'paderborn', 'regensburg', [8.4, 48.2], 'aachen'], delay: 0.6 }],
    text: T('法兰克人有一位很厉害的国王，叫查理大帝。他打了很多仗，国家变得好大好大。', 'Die Franken hatten einen sehr mächtigen König: Karl den Großen. Er führte viele Kriege, und sein Reich wurde riesengroß.') },
  { ch: 3, year: T('800年圣诞节', 'Weihnachten 800'), cam: [0, 40.9, 18, 53.2], towns: ['aachen', 'rom'],
    actors: [{ id: 'karl', path: ['aachen', [7.6, 48.2], [8.8, 46.2], [10.8, 44.4], 'rom'], delay: 0.2 }],
    fx: [{ kind: 'emoji', e: '👑', at: [14.3, 42.9], delay: 4.4, size: 1.6 }, { kind: 'emoji', e: '🎄', at: [10.2, 42.3], delay: 3.6 }],
    text: T('公元800年的圣诞节，教皇在罗马给他戴上了皇冠，他成了皇帝！', 'An Weihnachten im Jahr 800 setzte ihm der Papst in Rom die Krone auf. Jetzt war er Kaiser!') },

  // 4 ---------- Verdun
  { ch: 4, year: Y(843), cam: [-4.5, 41.8, 17.5, 54.8],
    actors: [{ id: 'kahl', path: [[1.2, 47.6]], delay: 0.2, size: 0.85 }, { id: 'lotharP', path: [[6.0, 47.6]], delay: 0.6, size: 0.85 }, { id: 'ludwig', path: [[11.0, 49.8]], delay: 1, size: 0.85 }],
    game: { regions: ['westfranken', 'lothar', 'ostfranken'], ask: T('点一点地图，帮三兄弟涂颜色！', 'Tippe auf die Karte und male die drei Teile an!') },
    text: T('他的三个孙子都想要这块地，吵个不停。最后，他们把它分成了三块。', 'Seine drei Enkel wollten alle das Land haben und stritten sich. Am Ende teilten sie es in drei Stücke.') },
  { ch: 4, year: Y(843), labels: ['westfranken', 'ostfranken'],
    text: T('西边那块，后来慢慢变成了法国。东边那块，后来慢慢变成了德国。', 'Aus dem Westen wurde langsam Frankreich. Aus dem Osten wurde langsam Deutschland.') },

  // 5 ---------- Holy Roman Empire
  { ch: 5, year: Y(955), cam: [6, 45.8, 18.5, 53.6], towns: ['augsburg', 'magdeburg'],
    actors: [{ id: 'otto', path: ['magdeburg', [11.2, 50.3], [9.9, 49.05]], delay: 0.2 }, { id: 'reiter', emoji: '🏇', path: [[18, 47.6], [14.5, 48.0], [11.6, 48.2]], delay: 0.4, size: 1.3 }],
    fx: [{ kind: 'battle', at: [10.95, 48.2], delay: 3.6 }],
    text: T('东边的国王叫奥托大帝。他在奥格斯堡旁边，挡住了骑马来的匈牙利人。', 'Im Osten herrschte Otto der Große. Bei Augsburg stoppte er die ungarischen Reiter.') },
  { ch: 5, year: Y(962), cam: [0.5, 41, 19.5, 55], wipe: true, paint: ['otto'], dir: 80, labels: ['otto'], towns: ['rom'],
    actors: [{ id: 'otto', path: ['augsburg', [11.4, 46.6], [11.2, 44.4], 'rom'], delay: 0.6 }],
    fx: [{ kind: 'emoji', e: '👑', at: [14.6, 42.9], delay: 4.2, size: 1.6 }],
    text: T('后来他也在罗马当上了皇帝。这个大帝国，就叫神圣罗马帝国。', 'Später wurde auch er in Rom Kaiser. Dieses große Reich nennt man das Heilige Römische Reich.') },
  { ch: 5, year: T('1190年左右', 'Um 1190'), cam: [6.6, 48.9, 15.4, 53.4], paint: ['barbarossa'], towns: ['kyffhaeuser'],
    actors: [{ id: 'barbarossa', path: ['kyffhaeuser'], delay: 0.4, size: 1.35 }],
    fx: [{ kind: 'emoji', e: '⛰️', at: [12.75, 51.35], delay: 0.8, size: 1.8 }, { kind: 'emoji', e: '💤', at: [12.4, 52.35], delay: 2.2, size: 1.3 }],
    text: T('有一位皇帝长着红胡子。传说他没有死，在山里睡觉，胡子都长穿了桌子！', 'Ein Kaiser hatte einen roten Bart: Barbarossa. Der Sage nach schläft er in einem Berg, und sein Bart ist durch den Tisch gewachsen!') },
  { ch: 5, year: T('1300年左右', 'Um 1300'), cam: [6.2, 51.6, 20.5, 56.6], towns: ['luebeck', 'hamburg', 'bremen', 'danzig'],
    actors: [{ id: 'kogge1', emoji: '⛵', path: ['luebeck', [11.6, 54.35], [13.6, 54.95], [16.4, 55.0], [18.6, 54.7]], delay: 0.4, size: 1.3, trail: true }, { id: 'kogge2', emoji: '⛵', path: ['bremen', [8.3, 53.8], [7.3, 54.2], [6.6, 54.6]], delay: 1, size: 1.2, trail: true }],
    fx: [{ kind: 'emoji', e: '🐟', at: [15.2, 55.6], delay: 2.4 }, { kind: 'emoji', e: '🧂', at: [11.9, 53.4], delay: 2.8 }],
    text: T('海边的吕贝克和汉堡手拉手，组成了汉萨同盟，坐船去卖盐和鱼。', 'Am Meer taten sich Lübeck, Hamburg und andere Städte zur Hanse zusammen und handelten mit Salz und Fisch.') },

  // 6 ---------- patchwork
  { ch: 6, year: T('1400年左右', 'Um 1400'), cam: [2.8, 45.4, 19, 55.2], wipe: true, patches: true,
    text: T('可是皇帝管不住所有人。公爵、主教、城市都要自己说了算，帝国碎成了几百块！', 'Aber der Kaiser konnte nicht alle regieren. Herzöge, Bischöfe und Städte wollten selbst bestimmen. Das Reich zerfiel in Hunderte Stücke!') },
  { ch: 6, year: T('1400年左右', 'Um 1400'), cam: [6.6, 47.3, 12.6, 51.4], patches: true,
    text: T('看，像不像一条花花绿绿的拼布被子？', 'Schau, sieht das nicht aus wie eine bunte Flickendecke?') },

  // 7 ---------- printing and Luther
  { ch: 7, year: T('1450年左右', 'Um 1450'), cam: [6, 48.6, 12.4, 51.8], patches: true, towns: ['mainz'],
    actors: [{ id: 'gutenberg', path: ['mainz'], delay: 0.2, size: 1.2 }],
    fx: [[7.0, 50.7], [9.8, 50.6], [10.3, 49.6], [6.9, 49.4]].map((at, i) => ({ kind: 'emoji' as const, e: '📚', at: at as LonLat, delay: 1.6 + i * 0.4 })),
    text: T('在美因茨，古腾堡用金属字母印书，书一下子多了起来。', 'In Mainz druckte Gutenberg Bücher mit Buchstaben aus Metall. Auf einmal gab es viel mehr Bücher.') },
  { ch: 7, year: Y(1517), cam: [6.4, 48.8, 15.2, 53], patches: true, towns: ['wittenberg', 'worms', 'wartburg'],
    actors: [{ id: 'luther', path: ['wittenberg', [11, 50.8], 'worms', 'wartburg'], delay: 0.4 }],
    text: T('路德在维滕贝格说：教会要改一改！后来他躲进瓦尔特堡，把圣经翻译成德语。', 'In Wittenberg sagte Luther: Die Kirche muss sich ändern! Später versteckte er sich auf der Wartburg und übersetzte die Bibel ins Deutsche.') },
  { ch: 7, year: T('1600年左右', 'Um 1600'), cam: [3.2, 45.6, 18.6, 55.2], wipe: true, patches: false, paint: ['protestantisch', 'katholisch'], labels: ['protestantisch', 'katholisch'],
    text: T('从此有了两种教会：新教和天主教。大家为了谁对谁错，吵了起来。', 'Nun gab es zwei Kirchen: evangelisch und katholisch. Und alle stritten, wer recht hat.') },

  // 8 ---------- Thirty Years' War
  { ch: 8, year: Y(1618), cam: [5.2, 47.4, 17, 55.6], towns: ['prag', 'luetzen'], sad: true,
    actors: [{ id: 'gustav', path: [[15.6, 56.0], [13.9, 54.1], [13.2, 52.8], [13.0, 51.75]], delay: 1.4 }],
    fx: [{ kind: 'battle', at: 'prag', delay: 0.6 }, { kind: 'battle', at: 'magdeburg', delay: 2.6 }, { kind: 'battle', at: 'luetzen', delay: 5 }],
    text: T('1618年，打起了一场很长的仗，整整三十年！连瑞典国王也坐船来了。', 'Im Jahr 1618 begann ein sehr langer Krieg, dreißig Jahre lang! Sogar der König von Schweden kam mit Schiffen.') },
  { ch: 8, year: Y(1648), cam: [5, 49.6, 13, 54], towns: ['muenster', 'osnabrueck'], sad: true, wipe: true, paint: ['hre1648'],
    fx: [{ kind: 'emoji', e: '🕊️', at: [8.6, 51.6], delay: 2.4, size: 2 }],
    text: T('很多村子没有了，很多人饿肚子。1648年，大家终于说：不打了，和平吧！', 'Viele Dörfer waren zerstört, viele Menschen hungerten. 1648 sagten endlich alle: Schluss, wir machen Frieden!') },

  // 9 ---------- Prussia
  { ch: 9, year: Y(1740), cam: [5.4, 46.8, 23, 56], paint: ['habsburg', 'preussen1740'], labels: ['preussen1740', 'habsburg'], towns: ['berlin', 'wien'],
    actors: [{ id: 'friedrich', path: ['berlin'], delay: 1.2 }, { id: 'theresia', path: ['wien'], delay: 1.8 }],
    text: T('北边有个国家慢慢长大，叫普鲁士。南边的奥地利，由玛丽亚·特蕾西娅管着。', 'Im Norden wuchs langsam ein Land heran: Preußen. Im Süden regierte Maria Theresia Österreich.') },
  { ch: 9, year: Y(1740), cam: [10, 47.2, 21, 54.6], paint: [['schlesien', PRUSSIA]], labels: ['schlesien'], towns: ['berlin', 'wien'], dir: 135,
    actors: [{ id: 'friedrich', path: ['berlin', [14.6, 52.05]], delay: 0.2 }, { id: 'theresia', path: ['wien'] }],
    fx: [{ kind: 'battle', at: [15.9, 51.05], delay: 2.4 }],
    text: T('普鲁士国王腓特烈会吹笛子，也爱打仗。他抢走了奥地利的西里西亚。', 'König Friedrich spielte Flöte, führte aber auch Kriege. Er nahm Österreich das Land Schlesien weg.') },
  { ch: 9, year: Y(1756), cam: [9.6, 50.6, 17.4, 54.6], towns: ['berlin'],
    actors: [{ id: 'friedrich', path: ['berlin'], size: 1.2 }],
    fx: [[11.6, 53.2], [12.2, 51.9], [14.9, 53.3], [15.2, 52.0], [13.6, 51.4], [10.9, 52.4]].map((at, i) => ({ kind: 'emoji' as const, e: '🥔', at: at as LonLat, delay: 0.4 + i * 0.3 })),
    text: T('他还让农民种土豆。今天，还有人把土豆放在他的墓上呢！', 'Er wollte auch, dass die Bauern Kartoffeln pflanzen. Noch heute legen Leute Kartoffeln auf sein Grab!') },
  { ch: 9, year: T('1800年左右', 'Um 1800'), cam: [8.6, 49.5, 14.4, 52.6], towns: ['weimar'],
    actors: [{ id: 'goethe', path: ['weimar'], size: 1.15, hop: [-52, 0], delay: 0.2 }, { id: 'schiller', path: ['weimar'], size: 1.15, hop: [52, 0], delay: 0.7 }],
    fx: [{ kind: 'emoji', e: '🎵', at: [9.7, 51.7], delay: 2 }, { kind: 'emoji', e: '📜', at: [13.2, 51.6], delay: 2.5 }],
    text: T('小国家也有好处：小小的魏玛请来了歌德和席勒，写出了好多好诗。', 'Kleine Länder hatten auch etwas Gutes: Ins winzige Weimar kamen Goethe und Schiller und schrieben wunderbare Gedichte.') },

  // 10 ---------- Napoleon
  { ch: 10, year: Y(1806), cam: [-2, 43.4, 21, 55.4], wipe: true, paint: ['frankreich1806', 'oesterreich', 'preussen1807', 'rheinbund'], labels: ['frankreich1806', 'rheinbund'], towns: ['paris', 'wien'],
    actors: [{ id: 'napoleon', path: ['paris', [4.4, 48.7], [6.3, 48.8]], delay: 0.3 }, { id: 'franz', path: ['wien'], delay: 1 }],
    fx: [{ kind: 'emoji', e: '👑', at: [18.4, 49.0], delay: 4.4, size: 1.5 }],
    text: T('这时，法国的拿破仑来了！1806年，最后一位皇帝摘下皇冠，八百多年的帝国结束了。', 'Da kam Napoleon aus Frankreich! 1806 legte der letzte Kaiser die Krone ab. Das Reich war nach über achthundert Jahren zu Ende.') },
  { ch: 10, year: Y(1806), cam: [5.6, 49, 17, 54.6], towns: ['jena', 'berlin'],
    actors: [{ id: 'napoleon', path: ['mainz', [10.2, 50.4], 'jena', [12.6, 51.6], 'berlin'], delay: 0.2 }],
    fx: [{ kind: 'battle', at: 'jena', delay: 1.8 }],
    text: T('他在耶拿打败了普鲁士，骑着马走进了柏林。', 'Bei Jena besiegte er Preußen und ritt in Berlin ein.') },
  { ch: 10, year: Y(1813), cam: [1, 47.4, 16, 53.8], towns: ['leipzig', 'paris'],
    actors: [{ id: 'napoleon', path: ['leipzig', [10, 50.5], 'mainz', [5, 49], 'paris'], delay: 2.2 }],
    fx: [{ kind: 'battle', at: 'leipzig', delay: 0.6, size: 1.5 }],
    text: T('可是1813年，好几个国家一起，在莱比锡打败了他。拿破仑回家了！', 'Aber 1813 besiegten ihn mehrere Länder gemeinsam bei Leipzig. Napoleon musste nach Hause!') },

  // 11 ---------- 1815 to 1848
  { ch: 11, year: Y(1815), cam: [5, 46.9, 21.5, 55.6], wipe: true, paint: STATES_1815, labels: ['preussen1815', 'bayern', 'hannover', 'wuerttemberg', 'sachsen', 'baden', 'mecklenburg'],
    text: T('地图重新画了一遍：几百块，变成了大约四十块。', 'Die Karte wurde neu gezeichnet: Aus Hunderten Stücken wurden ungefähr vierzig.') },
  { ch: 11, year: Y(1835), cam: [10.35, 49.1, 11.75, 49.85], towns: ['nuernberg', 'fuerth'],
    actors: [{ id: 'adler', emoji: '🚂', path: ['nuernberg', 'fuerth'], delay: 0.6, size: 1.4, trail: true }],
    text: T('1835年，德国的第一列火车从纽伦堡开到了菲尔特，城市慢慢连了起来。', '1835 fuhr die erste deutsche Eisenbahn von Nürnberg nach Fürth. Langsam rückten die Städte zusammen.') },
  { ch: 11, year: Y(1848), cam: [5.6, 47.8, 14, 53], towns: ['frankfurt'],
    fx: [{ kind: 'emoji', e: '🏛️', at: [8.68, 50.75], delay: 0.4, size: 1.6 }, { kind: 'emoji', e: '🙋', at: [7.6, 50.1], delay: 1 }, { kind: 'emoji', e: '🙋‍♀️', at: [9.8, 50.1], delay: 1.3 }, { kind: 'emoji', e: '🙋‍♂️', at: [8.7, 49.5], delay: 1.6 }],
    text: T('1848年，人们在法兰克福开大会：我们要自由，要一个国家！可是国王们不答应。', '1848 trafen sich Menschen in Frankfurt: Wir wollen Freiheit und ein gemeinsames Land! Aber die Könige sagten Nein.') },

  // 12 ---------- unification
  { ch: 12, year: Y(1862), cam: [7, 49.4, 18, 54.8], towns: ['berlin'], labels: ['preussen1815'],
    actors: [{ id: 'bismarck', path: ['berlin'], size: 1.25, delay: 0.2 }],
    text: T('普鲁士的首相俾斯麦想：我要把它们拼成一块，由普鲁士来带头！', 'Bismarck, der Regierungschef von Preußen, dachte: Ich füge sie zusammen, und Preußen führt!') },
  { ch: 12, year: T('1864–1866年', '1864–1866'), cam: [5.6, 47.6, 18.4, 56], paint: ['schleswig', ...['schleswig', 'holstein', 'hannover', 'kurhessen', 'nassau'].map((r): Paint => [r, PRUSSIA])], towns: ['dueppel', 'koeniggraetz'],
    actors: [{ id: 'bismarck', path: ['berlin'] }],
    fx: [{ kind: 'battle', at: 'dueppel', delay: 1.2 }, { kind: 'battle', at: 'koeniggraetz', delay: 2.8 }],
    text: T('他打了三场仗。先打赢了丹麦，再打赢了奥地利，普鲁士变得更大了。', 'Er führte drei Kriege. Erst siegte Preußen gegen Dänemark, dann gegen Österreich, und es wurde größer.') },
  { ch: 12, year: Y(1870), cam: [0.6, 46.9, 14.4, 53.6], towns: ['sedan'],
    actors: [{ id: 'soldat1', emoji: '🐎', path: [[11.6, 48.4], [8.6, 49.0], [5.6, 49.4]], delay: 0.3, size: 1.2, trail: true }, { id: 'soldat2', emoji: '🐎', path: [[13, 52.3], [9, 50.8], [5.5, 50.0]], delay: 0.3, size: 1.2, trail: true }],
    fx: [{ kind: 'battle', at: 'sedan', delay: 3.4, size: 1.3 }],
    text: T('第三场是和法国打。这一次，南边的巴伐利亚也来帮忙。', 'Der dritte Krieg war gegen Frankreich. Diesmal half auch Bayern im Süden mit.') },
  { ch: 12, year: Y(1871), cam: [1.6, 46.9, 21.5, 55.7],
    actors: [{ id: 'wilhelm1', path: ['versailles'], delay: 0.4 }, { id: 'bismarck', path: ['berlin'] }], towns: ['versailles'],
    game: { regions: JOINED_1871, colors: Object.fromEntries([...JOINED_1871, 'oldenburg', 'braunschweig', 'lippe', 'anhalt', 'hansestaedte', 'elsasslothringen'].map((r) => [r, PRUSSIA])), auto: ['oldenburg', 'braunschweig', 'lippe', 'anhalt', 'hansestaedte', 'elsasslothringen'], ask: T('点一点，把它们都涂成一个颜色！', 'Tippe sie an und male alle in einer Farbe!') },
    text: T('1871年，威廉一世当上了皇帝，德意志帝国成立了！', '1871 wurde Wilhelm der Erste Kaiser, und das Deutsche Reich entstand!') },
  { ch: 12, year: Y(1871), cam: [4.6, 46.8, 23, 56], wipe: true, paint: ['reich1871'], labels: ['reich1871'],
    fx: ([[7.2, 53.0], [12.6, 53.2], [17.8, 52.6], [9.2, 48.8], [13.2, 50.0]] as LonLat[]).map((at, i) => ({ kind: 'emoji' as const, e: '🎉', at, delay: 1.2 + i * 0.25 })),
    text: T('从一块，变成几百块，又变成了一块！', 'Aus einem Stück wurden Hunderte, und nun wieder eins!') },
  { ch: 12, year: T('1886年左右', 'Um 1886'), cam: [5.4, 48.4, 14.6, 53.4], towns: ['dortmund', 'mannheim'],
    actors: [{ id: 'benz', emoji: '🚗', path: ['mannheim', [9.6, 49.3]], delay: 2.6, size: 1.3, trail: true }, { id: 'zug', emoji: '🚂', path: ['dortmund', [9.7, 52.35], 'berlin'], delay: 1, size: 1.3, trail: true }],
    fx: [{ kind: 'emoji', e: '🏭', at: [6.95, 51.75], delay: 0.4, size: 1.4 }, { kind: 'emoji', e: '⚒️', at: [8.05, 51.2], delay: 0.8 }],
    text: T('鲁尔区挖煤炼钢，火车到处跑，曼海姆还开出了第一辆汽车。', 'Im Ruhrgebiet gab es Kohle und Stahl, überall fuhren Züge, und in Mannheim rollte das erste Auto.') },

  // 13 ---------- First World War
  { ch: 13, year: Y(1914), cam: [-5.5, 42.4, 28, 57], wipe: true, sad: true, paint: ['reich1871', ['oesterreichungarn', BLUE], 'russland1914', 'britannien', 'frankreich1914', 'belgien', 'serbien'], labels: ['reich1871', 'oesterreichungarn', 'russland1914', 'frankreich1914', 'britannien'], towns: ['sarajevo'],
    fx: [{ kind: 'battle', at: 'sarajevo', delay: 4.6 }],
    text: T('可是欧洲的国家互相害怕，分成了两队。1914年，第一次世界大战开始了。', 'Doch die Länder Europas hatten Angst voreinander und bildeten zwei Gruppen. 1914 begann der Erste Weltkrieg.') },
  { ch: 13, year: T('1914–1918年', '1914–1918'), cam: [0.6, 46.8, 10.4, 52.2], sad: true, towns: ['verdun'],
    front: [[2.75, 51.15], [2.9, 50.8], [2.8, 50.35], [2.7, 49.95], [2.95, 49.6], [3.45, 49.4], [4.1, 49.3], [4.8, 49.2], [5.38, 49.27], [5.55, 48.95], [6.0, 48.92], [6.6, 48.65], [7.0, 48.3], [7.05, 47.85], [7.1, 47.5]],
    fx: [{ kind: 'emoji', e: '🕯️', at: [2.0, 49.6], delay: 2.6 }, { kind: 'emoji', e: '🕯️', at: [4.4, 48.6], delay: 3.2 }, { kind: 'emoji', e: '🕯️', at: [6.2, 50.2], delay: 3.8 }],
    text: T('士兵们躲在长长的壕沟里，打了四年。很多很多爸爸再也没有回家。真让人难过。', 'Die Soldaten lagen in langen Gräben, vier Jahre lang. Sehr viele Väter kamen nie mehr nach Hause. Das ist sehr traurig.') },
  { ch: 13, year: Y(1918), cam: [2, 46.8, 23, 56], sad: true, wipe: true, paint: ['deutschland1920'], labels: ['deutschland1920'], towns: ['doorn'],
    actors: [{ id: 'wilhelm2', path: ['spa', 'doorn'], delay: 1.4 }],
    fx: [{ kind: 'emoji', e: '🕊️', at: [9.2, 52.6], delay: 3, size: 1.8 }],
    text: T('1918年，战争结束了。皇帝去了荷兰，从此德国再也没有皇帝了。', '1918 war der Krieg zu Ende. Der Kaiser ging nach Holland. Seitdem hat Deutschland keinen Kaiser mehr.') },

  // 14 ---------- end
  { ch: 14, year: T('今天', 'Heute'), cam: GERMANY, wipe: true, today: true,
    text: T('现在又回到今天的地图了！它涂了又擦，擦了又涂。后面的故事，下次再讲。现在，轮到你来涂啦！', 'Und da ist wieder unsere Karte von heute! Sie wurde immer wieder neu gemalt. Wie es weiterging, erzählen wir ein andermal. Jetzt bist du mit Malen dran!') },
];

/** Free colouring after the film: pick a time, pick a crayon, tap. */
export const COLOURING: { icon: string; name: Bi; cam: [number, number, number, number]; regions: string[] }[] = [
  { icon: '🛖', name: T('部落', 'Stämme'), cam: [0.5, 46.2, 16.2, 54.6], regions: TRIBES },
  { icon: '✂️', name: T('三兄弟', 'Drei Brüder'), cam: [-4.5, 41.8, 17.5, 54.8], regions: ['westfranken', 'lothar', 'ostfranken'] },
  { icon: '🚂', name: T('四十块', 'Um 1815'), cam: [5, 46.9, 21.5, 55.6], regions: [...STATES_1815, 'schleswig'] },
  { icon: '🌈', name: T('今天', 'Heute'), cam: GERMANY, regions: TODAY },
];
export const CRAYONS = [RED, ORANGE, GOLD, GREEN, TEAL, SKY, BLUE, PURPLE, PINK];
