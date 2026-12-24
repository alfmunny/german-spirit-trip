// Figures for the history film (src/ui/historyFilm.ts), same storybook style as portraits.ts:
// one body, one face, one easy sign to remember (red beard, crown, spiked helmet …).
import { body, face, GOETHE_SVG, GUTENBERG_SVG, LUTHER_SVG, SCHILLER_SVG } from './portraits';

const SKIN = '#f2cfae', CHEEK = '#e98b7a', GOLD = '#f0c040', GOLD_D = '#c9962a';
const fig = (id: string, label: string, inner: string) =>
  `<svg class="figure ${id}" viewBox="0 0 200 260" role="img" aria-label="${label}">${inner}</svg>`;

const crown = (y = 64, gem = '#d9534f') => `
  <path d="M64 ${y} L60 ${y - 34} L80 ${y - 18} L100 ${y - 42} L120 ${y - 18} L140 ${y - 34} L136 ${y} Q100 ${y + 8} 64 ${y} Z" fill="${GOLD}" stroke="${GOLD_D}" stroke-width="2.5" stroke-linejoin="round"/>
  <circle cx="100" cy="${y - 12}" r="5" fill="${gem}"/><circle cx="78" cy="${y - 9}" r="3.5" fill="#5f8fc4"/><circle cx="122" cy="${y - 9}" r="3.5" fill="#5f8fc4"/>`;
const hairCap = (c: string) => `<path d="M64 94 Q58 50 100 48 Q142 50 136 94 Q132 68 100 66 Q68 68 64 94 Z" fill="${c}"/>`;
const longHair = (c: string) => `<path d="M62 78 Q54 128 68 144 L132 144 Q146 128 138 78 Z" fill="${c}"/>`;
const fullBeard = (c: string, len = 150) => `
  <path d="M66 98 Q62 ${len - 12} 100 ${len} Q138 ${len - 12} 134 98 Q126 120 100 121 Q74 120 66 98 Z" fill="${c}"/>
  <path d="M82 111 Q100 102 118 111 Q100 118 82 111 Z" fill="${c}"/>
  <path class="mouth-closed" d="M94 119 Q100 123 106 119" stroke="#7a3b2a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
const moustache = (c: string, up = 0) => `<path d="M100 107 Q88 101 74 ${110 - up} Q86 117 100 111 Q114 117 126 ${110 - up} Q112 101 100 107 Z" fill="${c}"/>`;
const ermine = `<path d="M70 156 Q100 182 130 156 L138 172 Q100 204 62 172 Z" fill="#fffaf0"/>
  <path d="M78 170 l2 5 M92 180 l1 5 M108 180 l-1 5 M122 170 l-2 5" stroke="#3b3326" stroke-width="2.4" stroke-linecap="round"/>`;
const buttons = `<circle cx="92" cy="186" r="3" fill="${GOLD}"/><circle cx="108" cy="186" r="3" fill="${GOLD}"/><circle cx="91" cy="204" r="3" fill="${GOLD}"/><circle cx="109" cy="204" r="3" fill="${GOLD}"/><circle cx="90" cy="222" r="3" fill="${GOLD}"/><circle cx="110" cy="222" r="3" fill="${GOLD}"/>`;
const sceptre = `<path d="M170 122 L178 62" stroke="${GOLD_D}" stroke-width="5" stroke-linecap="round"/><circle cx="179" cy="56" r="8" fill="${GOLD}" stroke="${GOLD_D}" stroke-width="2"/>`;
const sword = `<path d="M170 116 L180 44" stroke="#cdd5da" stroke-width="7" stroke-linecap="round"/><path d="M158 104 L184 108" stroke="${GOLD_D}" stroke-width="5" stroke-linecap="round"/>`;

const king = (coat: string, seam: string, hair: string, gem: string, extra = '') =>
  `${longHair(hair)}${body(coat, seam, SKIN)}${ermine}${face(SKIN, CHEEK)}${extra}${hairCap(hair)}${crown(66, gem)}`;

const spikedHelmet = `
  <path d="M64 74 Q62 34 100 32 Q138 34 136 74 Z" fill="#2f3440"/>
  <path d="M58 74 Q100 62 142 74 Q120 84 100 82 Q80 84 58 74 Z" fill="#23262f"/>
  <path d="M95 34 L100 6 L105 34 Z" fill="${GOLD}"/><circle cx="100" cy="34" r="6" fill="${GOLD_D}"/>
  <path d="M100 46 l5 8 9 1 -7 6 2 9 -9 -5 -9 5 2 -9 -7 -6 9 -1 Z" fill="${GOLD}"/>`;

export const HISTORY_FIGURES: Record<string, string> = {
  goethe: GOETHE_SVG, schiller: SCHILLER_SVG, gutenberg: GUTENBERG_SVG, luther: LUTHER_SVG,

  // Red crest, iron helmet, big red shield.
  roemer: fig('roemer', '罗马士兵 Römer', `
    ${body('#b8402f', '#8f2f22', SKIN, `<path d="M168 126 L176 30" stroke="#8a6a3a" stroke-width="5" stroke-linecap="round"/><path d="M170 32 L177 8 L183 32 Z" fill="#cdd5da"/>`)}
    <path d="M66 168 Q100 156 134 168 L130 214 Q100 224 70 214 Z" fill="#b9c2c8"/><path d="M68 184 H132 M69 199 H131" stroke="#8b959c" stroke-width="3"/>
    <rect x="34" y="178" width="44" height="66" rx="8" fill="#c94634" stroke="${GOLD}" stroke-width="4"/><circle cx="56" cy="211" r="8" fill="${GOLD}"/>
    ${face(SKIN, CHEEK)}
    <path d="M62 84 Q60 44 100 42 Q140 44 138 84 L130 84 Q126 70 100 70 Q74 70 70 84 L72 116 L62 112 Z" fill="#b9c2c8" stroke="#8b959c" stroke-width="2"/><path d="M130 84 L128 116 L138 112 L138 84 Z" fill="#b9c2c8" stroke="#8b959c" stroke-width="2"/>
    <path d="M70 42 Q100 6 130 42 Q100 32 70 42 Z" fill="#d9382a"/>`),

  // Long blond hair, green cloak, bear-brown fur.
  arminius: fig('arminius', '阿米尼乌斯 Arminius', `
    ${longHair('#d9a441')}${body('#4f7a3f', '#3d6030', SKIN, sword)}
    <path d="M62 160 Q100 190 138 160 L142 182 Q100 212 58 182 Z" fill="#8a6440"/><path d="M66 178 l4 8 M84 188 l2 8 M116 188 l-2 8 M134 178 l-4 8" stroke="#6b4a2c" stroke-width="3" stroke-linecap="round"/>
    ${face(SKIN, CHEEK)}${fullBeard('#d9a441', 140)}${hairCap('#e0b050')}
    <path d="M66 76 Q100 66 134 76" stroke="#8a6440" stroke-width="5" fill="none"/>`),

  // Big golden crown, grey moustache, blue cloak, orb.
  karl: fig('karl', '查理大帝 Karl der Große', `
    ${longHair('#a08a6a')}${body('#2f5f9e', '#244a7d', SKIN, sceptre, `<circle cx="70" cy="214" r="13" fill="${GOLD}" stroke="${GOLD_D}" stroke-width="2"/><path d="M57 214 H83 M70 201 V194 M65 197 H75" stroke="${GOLD_D}" stroke-width="3"/>`)}${ermine}
    ${face(SKIN, CHEEK)}${fullBeard('#a08a6a', 146)}${hairCap('#a08a6a')}${crown(66)}`),
  kahl: fig('kahl', '秃头查理 Karl der Kahle', king('#4d9cc4', '#3a7d9f', '#6b4a2f', '#4d9cc4')),
  lotharP: fig('lothar', '洛塔尔 Lothar', king('#8a68ab', '#6d4f8a', '#3a2e26', '#8a68ab', moustache('#3a2e26'))),
  ludwig: fig('ludwig', '路德维希 Ludwig', king('#d9a22e', '#b38320', '#c98a3a', '#3a9d5d')),

  // Tall crown with a cross, brown beard, green cloak.
  otto: fig('otto', '奥托大帝 Otto der Große', `
    ${longHair('#7a5a3a')}${body('#3f7f5a', '#2f6345', SKIN, sword)}${ermine}
    ${face(SKIN, CHEEK)}${fullBeard('#7a5a3a', 148)}${hairCap('#7a5a3a')}${crown(66, '#5f8fc4')}<path d="M100 26 V8 M92 16 H108" stroke="${GOLD_D}" stroke-width="4" stroke-linecap="round"/>`),

  // Red beard growing through the table; he sleeps (eyes closed).
  barbarossa: fig('barbarossa', '红胡子 Barbarossa', `
    ${longHair('#c2502a')}
    <path d="M52 250 Q50 170 100 150 Q150 170 148 250 Z" fill="#7a3f6b"/>
    ${face(SKIN, CHEEK)}
    <rect x="78" y="82" width="44" height="16" fill="${SKIN}"/><path d="M80 91 Q87 97 94 91 M106 91 Q113 97 120 91" stroke="#2b2118" stroke-width="3" fill="none" stroke-linecap="round"/>
    <rect x="16" y="196" width="168" height="14" rx="4" fill="#9a6b3a"/><path d="M30 210 V252 M170 210 V252" stroke="#7d5429" stroke-width="10" stroke-linecap="round"/>
    <path d="M66 98 Q58 160 78 200 Q82 236 74 256 Q92 246 100 258 Q110 246 126 256 Q118 236 122 200 Q142 160 134 98 Q126 120 100 121 Q74 120 66 98 Z" fill="#d0582c"/>
    <path d="M86 140 Q82 180 90 232 M100 140 V240 M114 140 Q118 180 110 232" stroke="#a9431f" stroke-width="2.5" fill="none"/>
    <path d="M82 111 Q100 102 118 111 Q100 118 82 111 Z" fill="#a9431f"/>
    ${hairCap('#c2502a')}${crown(66)}`),

  // Big hat with a feather, pointed yellow beard, Swedish blue and yellow.
  gustav: fig('gustav', '古斯塔夫 Gustav Adolf', `
    ${body('#2f69a8', '#24527f', SKIN, sword)}<path d="M62 168 L132 238" stroke="#f2c230" stroke-width="12"/>
    <path d="M70 152 Q100 184 130 152 L136 164 Q100 196 64 164 Z" fill="#fffaf0"/>
    ${longHair('#d9a441')}${face(SKIN, CHEEK)}${moustache('#c98f2e', 8)}<path d="M92 124 L108 124 L100 146 Z" fill="#c98f2e"/>
    <ellipse cx="100" cy="66" rx="60" ry="12" fill="#4a3a2c"/><path d="M72 64 Q74 34 100 32 Q126 34 128 64 Z" fill="#5a4736"/>
    <path d="M126 58 Q160 44 158 16 Q138 24 122 50 Z" fill="#f2c230"/>`),

  // Three-cornered hat, white wig, Prussian blue coat, flute.
  friedrich: fig('friedrich', '腓特烈大帝 Friedrich der Große', `
    ${body('#2b4d80', '#1f3a62', SKIN, `<path d="M140 92 L192 116" stroke="#8a5a2e" stroke-width="7" stroke-linecap="round"/><circle cx="160" cy="101" r="1.8" fill="#fff"/><circle cx="170" cy="106" r="1.8" fill="#fff"/>`)}
    <path d="M84 156 L100 250 L116 156 Z" fill="#d9534f"/>${buttons}<path d="M86 150 Q100 166 114 150 Q108 172 100 176 Q92 172 86 150 Z" fill="#fffaf0"/>
    <circle cx="66" cy="102" r="10" fill="#eeeae2"/><circle cx="134" cy="102" r="10" fill="#eeeae2"/>
    ${face(SKIN, CHEEK)}<path d="M64 90 Q60 52 100 50 Q140 52 136 90 Q132 68 100 66 Q68 68 64 90 Z" fill="#eeeae2"/>
    <path d="M44 66 Q60 30 100 40 Q140 30 156 66 Q128 56 100 66 Q72 56 44 66 Z" fill="#23262f" stroke="${GOLD}" stroke-width="3"/>`),

  // Blue-white gown, high grey hair, small crown, fan.
  theresia: fig('theresia', '玛丽亚·特蕾西娅 Maria Theresia', `
    <ellipse cx="100" cy="250" rx="78" ry="7" fill="#000" opacity=".12"/>
    <path d="M22 250 Q40 190 78 176 L122 176 Q160 190 178 250 Z" fill="#d97a92"/><path d="M80 250 Q86 200 92 178 H108 Q114 200 120 250 Z" fill="#fbe3e8"/>
    <path d="M74 178 Q76 154 100 150 Q124 154 126 178 Z" fill="#c25f79"/>
    <path d="M78 168 Q58 190 74 212" stroke="#d97a92" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="76" cy="212" r="7" fill="${SKIN}"/>
    <g class="arm" style="transform-origin:124px 168px"><path d="M124 168 Q154 156 160 128" stroke="#d97a92" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="160" cy="122" r="7" fill="${SKIN}"/>
      <path d="M160 122 L144 92 Q160 80 178 92 Z" fill="#fff6e2" stroke="${GOLD_D}" stroke-width="2"/></g>
    <path d="M62 96 Q52 40 100 34 Q148 40 138 96 L134 122 L126 90 H74 L66 122 Z" fill="#ded8cc"/>
    ${face(SKIN, CHEEK)}<path d="M68 82 Q74 62 100 62 Q126 62 132 82 Q120 72 100 72 Q80 72 68 82 Z" fill="#ded8cc"/>
    <path d="M80 82 l8 -3 M112 79 l8 3" stroke="#8a7a5c" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M82 40 L80 20 L91 30 L100 14 L109 30 L120 20 L118 40 Z" fill="${GOLD}" stroke="${GOLD_D}" stroke-width="2"/>`),

  // The sideways hat and the hand in the waistcoat.
  napoleon: fig('napoleon', '拿破仑 Napoleon', `
    <ellipse cx="100" cy="250" rx="62" ry="7" fill="#000" opacity=".12"/>
    <path d="M52 250 Q50 170 100 150 Q150 170 148 250 Z" fill="#2f4a6e"/><path d="M80 158 Q100 172 120 158 L124 250 H76 Z" fill="#fffaf0"/>
    <path d="M60 175 Q52 205 66 226" stroke="#2f4a6e" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="68" cy="226" r="7" fill="${SKIN}"/>
    <path d="M140 174 Q152 206 108 208" stroke="#2f4a6e" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="105" cy="208" r="7" fill="${SKIN}"/>
    <path d="M58 166 h20 M122 166 h20" stroke="${GOLD}" stroke-width="8" stroke-linecap="round"/><path d="M126 184 l3 6 6 1 -4 5 1 6 -6 -3 -6 3 1 -6 -4 -5 6 -1 Z" fill="#d9534f"/>
    ${face(SKIN, CHEEK)}<path d="M66 88 Q66 60 100 60 Q134 60 134 88 Q124 72 112 72 Q104 84 96 72 Q78 70 66 88 Z" fill="#4a3424"/>
    <path d="M36 68 Q56 20 100 22 Q144 20 164 68 Q132 52 100 56 Q68 52 36 68 Z" fill="#23262f"/><circle cx="100" cy="40" r="8" fill="#5f8fc4"/><circle cx="100" cy="40" r="5" fill="#fff"/><circle cx="100" cy="40" r="2.4" fill="#d9534f"/>`),

  // The last emperor: holds his crown in his hand.
  franz: fig('franz', '弗朗茨二世 Franz II.', `
    ${body('#c9c3b4', '#a59f90', SKIN, `<g transform="translate(118 62) scale(.5)">${crown(66)}</g>`)}
    <path d="M72 164 L126 236" stroke="#c0392b" stroke-width="12"/><path d="M84 150 Q100 166 116 150 L112 170 H88 Z" fill="#fffaf0"/>
    ${face(SKIN, CHEEK)}${hairCap('#e4ded2')}<path d="M66 88 Q62 108 70 116 L73 92 Z" fill="#e4ded2"/><path d="M134 88 Q138 108 130 116 L127 92 Z" fill="#e4ded2"/>`),

  // Spiked helmet and a big walrus moustache.
  bismarck: fig('bismarck', '俾斯麦 Bismarck', `
    ${body('#3a4660', '#2b3549', SKIN)}${buttons}<path d="M80 152 Q100 164 120 152 L120 164 Q100 176 80 164 Z" fill="#d9534f"/><path d="M58 166 h20 M122 166 h20" stroke="${GOLD}" stroke-width="8" stroke-linecap="round"/>
    ${face(SKIN, CHEEK)}<path d="M100 104 Q80 98 68 122 Q88 124 100 113 Q112 124 132 122 Q120 98 100 104 Z" fill="#c9c0b0"/><path d="M78 82 l14 -3 M108 79 l14 3" stroke="#c9c0b0" stroke-width="5" stroke-linecap="round"/>
    ${spikedHelmet}`),

  // White whiskers meeting the moustache, crown.
  wilhelm1: fig('wilhelm1', '威廉一世 Wilhelm I.', `
    ${body('#2b4d80', '#1f3a62', SKIN, sceptre)}${buttons}<path d="M58 166 h20 M122 166 h20" stroke="${GOLD}" stroke-width="8" stroke-linecap="round"/><path d="M70 164 L128 238" stroke="#e08a3a" stroke-width="11"/>
    ${face(SKIN, CHEEK)}<path d="M64 88 Q58 132 82 132 Q84 116 100 110 Q116 116 118 132 Q142 132 136 88 Q132 108 118 108 Q100 98 82 108 Q68 108 64 88 Z" fill="#f1ede4" stroke="#d8d1c2" stroke-width="1.5"/>
    ${hairCap('#f1ede4')}${crown(66)}`),

  // The moustache with its tips turned up.
  wilhelm2: fig('wilhelm2', '威廉二世 Wilhelm II.', `
    ${body('#6b7280', '#535967', SKIN)}${buttons}<path d="M80 152 Q100 164 120 152 L120 164 Q100 176 80 164 Z" fill="#d9534f"/><path d="M58 166 h20 M122 166 h20" stroke="${GOLD}" stroke-width="8" stroke-linecap="round"/>
    ${face(SKIN, CHEEK)}<path d="M100 104 Q88 100 78 106 Q70 104 68 88 Q62 112 78 116 Q92 118 100 110 Q108 118 122 116 Q138 112 132 88 Q130 104 122 106 Q112 100 100 104 Z" fill="#5a4030"/>
    ${spikedHelmet}`),
};
