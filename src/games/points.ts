// The points board (user, 12/24). Points come only from the games, only go up, and are never
// taken away. Quizzes stay unscored (see CLAUDE.md). Everybody's points together fly Besi
// along our real route: at each stop there is a souvenir.
import * as store from '../store';
import type { Bi } from '../content/types';

const T = (zh: string, de: string): Bi => ({ zh, de });

export type PlayerId = 'fox' | 'bear' | 'all';
/** `small` = for a two-year-old: slower, fewer pieces, everything works. */
export const PLAYERS: { id: PlayerId; icon: string; name: Bi; level: 'big' | 'small' }[] = [
  { id: 'fox', icon: '🦊', name: T('小狐狸', 'Fuchs'), level: 'big' },
  { id: 'bear', icon: '🐻', name: T('小熊', 'Bär'), level: 'small' },
  { id: 'all', icon: '👨‍👩‍👧‍👦', name: T('一起玩', 'Alle zusammen'), level: 'big' },
];

export const STOPS: { at: number; icon: string; name: Bi; gift: Bi }[] = [
  { at: 0, icon: '🏠', name: T('慕尼黑', 'München'), gift: T('出发', 'Start') },
  { at: 40, icon: '🥨', name: T('斯图加特', 'Stuttgart'), gift: T('面包扭结', 'Brezel') },
  { at: 100, icon: '🔤', name: T('美因茨', 'Mainz'), gift: T('古腾堡的铅字', 'Gutenbergs Buchstabe') },
  { at: 180, icon: '⛏️', name: T('多特蒙德', 'Dortmund'), gift: T('矿工的镐子', 'Bergmannshacke') },
  { at: 280, icon: '🐴', name: T('汉诺威', 'Hannover'), gift: T('下萨克森白马', 'Niedersachsenross') },
  { at: 400, icon: '🦁', name: T('布伦瑞克', 'Braunschweig'), gift: T('铜狮子', 'Braunschweiger Löwe') },
  { at: 540, icon: '🍬', name: T('吕贝克', 'Lübeck'), gift: T('杏仁糖', 'Marzipan') },
  { at: 700, icon: '🪶', name: T('魏玛', 'Weimar'), gift: T('歌德的羽毛笔', 'Goethes Feder') },
  { at: 900, icon: '🎁', name: T('回到家', 'Wieder zu Hause'), gift: T('大礼物', 'Ein großes Geschenk') },
];

export interface GameData {
  points: Partial<Record<PlayerId, number>>;
  byGame: Record<string, { points: number; plays: number }>;
  best: Record<string, number>;       // e.g. longest drift in km
  seas: string[];                     // where the leaf boat has arrived
  player: PlayerId;
}
const EMPTY: GameData = { points: {}, byGame: {}, best: {}, seas: [], player: 'fox' };
export const getGames = async (): Promise<GameData> => ({ ...structuredClone(EMPTY), ...((await store.kvGet<GameData>('games')) ?? {}) });

// One write after the other, so quick taps never overwrite each other.
let queue: Promise<unknown> = Promise.resolve();
export function change(fn: (d: GameData) => void): Promise<GameData> {
  const p = queue.then(async () => { const d = await getGames(); fn(d); await store.kvSet('games', d, { noHistory: true }); return d; });
  queue = p.catch(() => {});
  return p;
}
export const addPoints = (game: string, player: PlayerId, n: number) => change((d) => {
  if (n <= 0) return;
  d.points[player] = (d.points[player] ?? 0) + n;
  (d.byGame[game] ??= { points: 0, plays: 0 }).points += n;
});
export const total = (d: GameData) => Object.values(d.points).reduce((a, b) => a + (b ?? 0), 0);
export const stopIndex = (pts: number) => STOPS.reduce((k, s, i) => (pts >= s.at ? i : k), 0);
