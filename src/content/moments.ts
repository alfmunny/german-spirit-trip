// "和朋友" moments (2026-12-23, family wish): most nights we stay with friends, so each
// day can have small optional friend tasks: a photo together, a card game, ... Tapping one
// lights it (and counts for the day's star). Nothing is required. Friends' names are never
// in this public repo: the family can type a nickname on the iPad, stored locally only.
import type { Bi } from './types';
import { TRIP } from './trip';

const T = (zh: string, de: string): Bi => ({ zh, de });

export interface Moment {
  id: string;           // 'm:photo'
  icon: string;
  label: Bi;            // short, read aloud
  photo?: boolean;      // opens the camera
  when?: 'friends' | 'away' | 'trial' | 'map';   // default: friends; 'map' = every driving day
}

export const MOMENTS: Moment[] = [
  { id: 'm:photo', icon: '📸', label: T('和朋友拍一张合照', 'Ein Foto mit den Freunden'), photo: true },
  { id: 'm:cards', icon: '🃏', label: T('一起打牌或玩桌游', 'Zusammen Karten oder ein Spiel spielen') },
  { id: 'm:meal', icon: '🍽️', label: T('一起吃饭，说“谢谢”和“Danke”', 'Zusammen essen und „Danke“ sagen') },
  { id: 'm:tell', icon: '🗣️', label: T('给朋友讲一个今天听到的故事', 'Den Freunden eine Geschichte von heute erzählen') },
  { id: 'm:word', icon: '🔤', label: T('教朋友一个中文词，学一个德语词', 'Ein chinesisches Wort beibringen, ein deutsches lernen') },
  { id: 'm:gift', icon: '🎨', label: T('画一幅画送给朋友', 'Ein Bild für die Freunde malen') },
  // trial night at the friends' home west of Munich (12/24)
  { id: 'm:show', icon: '🧹', label: T('给朋友介绍小扫，一起试玩 App', 'Den Freunden Besi zeigen und die App ausprobieren'), when: 'trial' },
  { id: 'm:xmas', icon: '🎄', label: T('一起过平安夜，看看圣诞树', 'Zusammen Heiligabend feiern und den Baum anschauen'), when: 'trial' },
  // nights in a hotel (Lübeck, Weimar)
  { id: 'm:call', icon: '📞', label: T('给朋友打个视频电话，说说今天去了哪', 'Die Freunde anrufen und von heute erzählen'), when: 'away' },
  // the family's laminated paper map of Germany (12/24): whiteboard pen + stickers, never required
  { id: 'm:mapline', icon: '🖊️', label: T('晚上用白板笔在大地图上把今天的路线连起来，拍一张照片再擦掉', 'Abends die Strecke von heute auf der großen Karte nachmalen, fotografieren, wegwischen'), photo: true, when: 'map' },
  { id: 'm:mapfind', icon: '🗺️', label: T('在大地图上找到慕尼黑，贴上第一张小贴纸', 'München auf der großen Karte finden und den ersten Sticker kleben'), when: 'trial' },
  { id: 'm:card', icon: '✉️', label: T('给朋友写一张明信片', 'Den Freunden eine Postkarte schreiben'), when: 'away' },
];

/** Which moments fit a trip day: friends' home, the 12/24 trial night, or a hotel night. */
export function momentsFor(date: string): Moment[] {
  const day = TRIP.find((d) => d.date === date);
  if (!day) return [];
  const map = day.legIds.length ? MOMENTS.filter((m) => m.when === 'map') : [];
  return [...pick(day, date), ...map];
}
function pick(day: (typeof TRIP)[number], date: string): Moment[] {
  const atFriends = /朋友/.test(day.stay.zh);
  const kind = date === '2026-12-24' ? 'trial' : atFriends ? 'friends' : day.to === 'muenchen' ? null : 'away';
  if (!kind) return MOMENTS.filter((m) => m.id === 'm:call');   // way home: call to say thank you
  if (kind === 'trial') return MOMENTS.filter((m) => m.when === 'trial' || m.id === 'm:photo' || m.id === 'm:cards');
  return MOMENTS.filter((m) => (m.when ?? 'friends') === kind || (kind === 'away' && m.id === 'm:photo'));
}
