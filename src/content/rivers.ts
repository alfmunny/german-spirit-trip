// Where each river goes (2026-12-23, family wish: "which river flows into which, and where").
// mouth = the point the river runs towards; used to orient Natural Earth segments (their
// point order is not guaranteed source → mouth). into/at = the confluence marker.
import type { Bi, LonLat } from './types';
import { FAR_RIVERS } from './europe';

const T = (zh: string, de: string): Bi => ({ zh, de });

export interface RiverFlow { mouth: LonLat; into?: string; at?: LonLat; sea?: Bi; story: Bi }

export const RIVER_FLOW: Record<string, RiverFlow> = {
  rhein: { mouth: [4.1, 51.98], sea: T('北海', 'Nordsee'), story: T('莱茵河从瑞士的山里流出来，穿过博登湖，往北流，最后在荷兰流进北海。', 'Der Rhein kommt aus den Schweizer Bergen, fließt durch den Bodensee nach Norden und in den Niederlanden in die Nordsee.') },
  donau: { mouth: [29.6, 45.2], sea: T('黑海', 'Schwarzes Meer'), story: T('多瑙河是个例外：别的大河都往北流，它却从黑森林一路往东，流过十个国家，流进黑海。', 'Die Donau ist eine Ausnahme: Sie fließt vom Schwarzwald nach Osten durch zehn Länder ins Schwarze Meer.') },
  elbe: { mouth: [8.7, 53.88], sea: T('北海', 'Nordsee'), story: T('易北河从捷克的山里来，流过德累斯顿和汉堡，流进北海。', 'Die Elbe kommt aus Tschechien, fließt durch Dresden und Hamburg in die Nordsee.') },
  weser: { mouth: [8.5, 53.55], sea: T('北海', 'Nordsee'), story: T('富尔达河和维拉河在汉恩明登相遇，变成了威悉河，一直流到不来梅，流进北海。', 'Fulda und Werra treffen sich in Hann. Münden und werden zur Weser, die bei Bremen in die Nordsee fließt.') },
  oder: { mouth: [14.6, 53.6], sea: T('波罗的海', 'Ostsee'), story: T('奥得河是德国和波兰的边界，流进波罗的海。', 'Die Oder ist die Grenze zu Polen und fließt in die Ostsee.') },
  ems: { mouth: [7.0, 53.4], sea: T('北海', 'Nordsee'), story: T('埃姆斯河在德国西北边，流进北海。', 'Die Ems fließt im Nordwesten in die Nordsee.') },
  main: { mouth: [8.29, 49.99], into: 'rhein', at: [8.29, 49.99], story: T('美因河流过法兰克福，在美因茨流进莱茵河。', 'Der Main fließt durch Frankfurt und mündet bei Mainz in den Rhein.') },
  neckar: { mouth: [8.44, 49.5], into: 'rhein', at: [8.45, 49.5], story: T('内卡河流过斯图加特和海德堡，在曼海姆流进莱茵河。', 'Der Neckar fließt durch Stuttgart und Heidelberg und mündet bei Mannheim in den Rhein.') },
  mosel: { mouth: [7.6, 50.36], into: 'rhein', at: [7.605, 50.365], story: T('摩泽尔河在科布伦茨的“德意志角”流进莱茵河。', 'Die Mosel mündet in Koblenz am Deutschen Eck in den Rhein.') },
  ruhr: { mouth: [6.72, 51.45], into: 'rhein', at: [6.73, 51.45], story: T('鲁尔河在杜伊斯堡流进莱茵河，鲁尔区就是因它得名。', 'Die Ruhr mündet bei Duisburg in den Rhein. Das Ruhrgebiet trägt ihren Namen.') },
  lippe: { mouth: [6.59, 51.65], into: 'rhein', at: [6.6, 51.655], story: T('利珀河在韦瑟尔流进莱茵河。', 'Die Lippe mündet bei Wesel in den Rhein.') },
  saar: { mouth: [6.56, 49.71], into: 'mosel', at: [6.565, 49.705], story: T('萨尔河在康茨流进摩泽尔河，再一起流进莱茵河。', 'Die Saar mündet bei Konz in die Mosel und dann mit ihr in den Rhein.') },
  isar: { mouth: [12.99, 48.8], into: 'donau', at: [12.99, 48.8], story: T('伊萨尔河流过慕尼黑，在德根多夫附近流进多瑙河，最后到黑海。', 'Die Isar fließt durch München und mündet bei Deggendorf in die Donau, bis ins Schwarze Meer.') },
  inn: { mouth: [13.47, 48.57], into: 'donau', at: [13.475, 48.575], story: T('因河从瑞士的阿尔卑斯山来，在帕绍流进多瑙河。帕绍有三条河相遇！', 'Der Inn kommt aus den Schweizer Alpen und mündet in Passau in die Donau. Dort treffen sich drei Flüsse!') },
  regnitz: { mouth: [10.86, 49.92], into: 'main', at: [10.86, 49.93], story: T('雷格尼茨河在班贝格附近流进美因河。', 'Die Regnitz mündet bei Bamberg in den Main.') },
  fulda: { mouth: [9.64, 51.42], into: 'weser', at: [9.645, 51.42], story: T('富尔达河在汉恩明登和维拉河相遇，一起变成威悉河。', 'Die Fulda trifft in Hann. Münden die Werra, zusammen werden sie zur Weser.') },
  aller: { mouth: [9.19, 52.95], into: 'weser', at: [9.19, 52.95], story: T('阿勒尔河在费尔登流进威悉河。', 'Die Aller mündet bei Verden in die Weser.') },
  saale: { mouth: [11.9, 51.97], into: 'elbe', at: [11.92, 51.97], story: T('萨勒河流过耶拿和哈勒，流进易北河。', 'Die Saale fließt durch Jena und Halle und mündet in die Elbe.') },
  unstrut: { mouth: [11.8, 51.18], into: 'saale', at: [11.8, 51.185], story: T('温斯特鲁特河在瑙姆堡附近流进萨勒河。', 'Die Unstrut mündet bei Naumburg in die Saale.') },
  'weisse-elster': { mouth: [11.95, 51.44], into: 'saale', at: [11.95, 51.44], story: T('白埃尔斯特河流过莱比锡，在哈勒附近流进萨勒河。', 'Die Weiße Elster fließt durch Leipzig und mündet bei Halle in die Saale.') },
  spree: { mouth: [13.2, 52.53], into: 'elbe', at: [13.2, 52.535], story: T('施普雷河流过柏林，流进哈弗尔河，再流进易北河。', 'Die Spree fließt durch Berlin in die Havel und dann in die Elbe.') },
};

/** Also knows the rivers of the neighbouring countries. */
export const flowOf = (id: string): RiverFlow | undefined => RIVER_FLOW[id] ?? FAR_RIVERS.find((r) => r.id === id)?.flow;

/** The river and everything downstream of it, e.g. isar → donau. */
export function downstream(id: string): string[] {
  const out = [id];
  let cur = flowOf(id);
  while (cur?.into && !out.includes(cur.into)) { out.push(cur.into); cur = flowOf(cur.into); }
  return out;
}
export const seaOf = (id: string) => flowOf(downstream(id).at(-1)!)?.sea;
