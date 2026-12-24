// Figures for the film about the arts (content/artHistory.ts), same storybook style as
// portraits.ts and historyFigures.ts: one body, one face, one easy sign to remember.
import { BACH_SVG, BEETHOVEN_SVG, body, BRAHMS_SVG, face, GOETHE_SVG, GRIMM_SVG, GUTENBERG_SVG, LISZT_SVG, LUTHER_SVG, MANN_SVG, MENDELSSOHN_SVG, SCHILLER_SVG } from './portraits';

const SKIN = '#f2cfae', CHEEK = '#e98b7a', GOLD = '#f0c040', GOLD_D = '#c9962a', INK = '#2b2118';
const fig = (id: string, label: string, inner: string) =>
  `<svg class="figure ${id}" viewBox="0 0 200 260" role="img" aria-label="${label}">${inner}</svg>`;
const head = face(SKIN, CHEEK);

const cap = (c: string) => `<path d="M64 94 Q58 50 100 48 Q142 50 136 94 Q132 68 100 66 Q68 68 64 94 Z" fill="${c}"/>`;
const parted = (c: string) => `<path d="M64 92 Q58 48 104 48 Q142 50 136 92 Q134 72 112 64 Q86 78 68 76 Q66 84 64 92 Z" fill="${c}"/>`;
const longHair = (c: string, to = 144) => `<path d="M62 78 Q52 ${to - 16} 66 ${to} L134 ${to} Q148 ${to - 16} 138 78 Z" fill="${c}"/>`;
const sideburns = (c: string) => `<path d="M64 84 Q60 112 74 124 Q74 104 71 88 Z" fill="${c}"/><path d="M136 84 Q140 112 126 124 Q126 104 129 88 Z" fill="${c}"/>`;
const glasses = (c = '#4a3b2a') => `<g fill="none" stroke="${c}" stroke-width="2.6"><circle cx="87" cy="90" r="10.5"/><circle cx="113" cy="90" r="10.5"/><path d="M97.5 90 H102.5 M76.5 88 L67 85 M123.5 88 L133 85"/></g>`;
const beard = (c: string, len = 138) => `<path d="M66 98 Q62 ${len - 8} 100 ${len} Q138 ${len - 8} 134 98 Q126 120 100 121 Q74 120 66 98 Z" fill="${c}"/><path d="M82 111 Q100 102 118 111 Q100 118 82 111 Z" fill="${c}"/>`;
const cravat = (c = '#fffaf0') => `<path d="M84 150 Q100 166 116 150 Q110 172 100 178 Q90 172 84 150 Z" fill="${c}"/>`;
const shirt = (tie = '#8f2f22') => `<path d="M82 154 L100 188 L118 154 Q100 164 82 154 Z" fill="#fffaf0"/><path d="M96 162 H104 L107 184 L100 194 L93 184 Z" fill="${tie}"/>`;
const brush = `<path d="M166 116 L182 58" stroke="#a5743f" stroke-width="5" stroke-linecap="round"/><path d="M178 62 Q180 40 190 36 Q194 50 186 64 Z" fill="#3f74c9"/>`;
const palette = `<g transform="translate(66 214)"><ellipse rx="25" ry="18" fill="#c99a5b"/><circle cx="-11" cy="-5" r="4.5" fill="#d9483b"/><circle cx="0" cy="-9" r="4.5" fill="${GOLD}"/><circle cx="11" cy="-4" r="4.5" fill="#3f74c9"/><circle cx="-8" cy="7" r="4.5" fill="#2f9e62"/></g>`;
const book = (c: string) => `<g transform="translate(54 200) rotate(-10)"><rect width="36" height="28" rx="3" fill="${c}"/><rect x="4" y="3" width="28" height="22" rx="2" fill="#fbf1d6"/><path d="M9 10 H27 M9 15 H27 M9 20 H21" stroke="#b9a77f" stroke-width="2"/></g>`;
const sheet = `<g transform="translate(52 200) rotate(-8)"><rect width="36" height="30" rx="2" fill="#fffaf0" stroke="#d8d1c2"/><path d="M4 9 H32 M4 14 H32 M4 19 H32" stroke="#b9a77f" stroke-width="1.2"/><text x="8" y="22" font-size="16" fill="${INK}">♪</text><text x="21" y="18" font-size="14" fill="${INK}">♫</text></g>`;
const baton = `<path d="M168 114 L194 66" stroke="#fffaf0" stroke-width="7" stroke-linecap="round"/><path d="M168 114 L194 66" stroke="#8a6a3a" stroke-width="4" stroke-linecap="round"/>`;
/** A long dress with a waist. */
const dress = (c: string, dark: string, hold = '', rest = '') => `
  <ellipse cx="100" cy="250" rx="70" ry="7" fill="#000" opacity=".12"/>
  <path d="M34 250 Q52 196 82 180 L118 180 Q148 196 166 250 Z" fill="${c}"/><path d="M72 182 Q74 154 100 150 Q126 154 128 182 Z" fill="${dark}"/>
  <path d="M76 168 Q58 190 74 214" stroke="${dark}" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="76" cy="214" r="7" fill="${SKIN}"/>${rest}
  <g class="arm" style="transform-origin:124px 168px"><path d="M124 168 Q154 156 162 126" stroke="${dark}" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="162" cy="120" r="7" fill="${SKIN}"/>${hold}</g>`;

export const ART_FIGURES: Record<string, string> = {
  gutenberg: GUTENBERG_SVG, luther: LUTHER_SVG, bach: BACH_SVG, goethe: GOETHE_SVG, schiller: SCHILLER_SVG, beethoven: BEETHOVEN_SVG,
  grimm: GRIMM_SVG, mendelssohn: MENDELSSOHN_SVG, brahms: BRAHMS_SVG, liszt: LISZT_SVG, mann: MANN_SVG,

  // Fiddle, a wreath of flowers and a little bird on the shoulder.
  walther: fig('walther', '瓦尔特 Walther', `
    ${longHair('#a5743f', 138)}${body('#c94634', '#9c3325', SKIN, '<path d="M160 118 L192 70" stroke="#8a6a3a" stroke-width="4" stroke-linecap="round"/>', `<g transform="translate(62 208) rotate(-32)"><ellipse rx="15" ry="22" fill="#b5713a" stroke="#7a4a22" stroke-width="2"/><rect x="-3" y="-52" width="6" height="34" rx="2" fill="#7a4a22"/><path d="M-3 -16 V16 M3 -16 V16" stroke="#fbf1d6" stroke-width="1.2"/></g>`)}
    <path d="M70 158 Q100 176 130 158 L134 170 Q100 194 66 170 Z" fill="${GOLD}"/>${head}${cap('#b5824a')}
    <path d="M66 74 Q100 58 134 74" stroke="#4f8a3f" stroke-width="7" fill="none"/>${[72, 90, 110, 128].map((x, k) => `<circle cx="${x}" cy="${k % 3 ? 65 : 70}" r="5.5" fill="${k % 2 ? '#fffaf0' : '#e895a5'}"/>`).join('')}
    <ellipse cx="62" cy="150" rx="12" ry="9" fill="#5f8fc4"/><circle cx="52" cy="142" r="7" fill="#5f8fc4"/><path d="M46 142 l-8 2 8 3 Z" fill="${GOLD_D}"/><circle cx="50" cy="140" r="1.5" fill="${INK}"/>`),

  // Long golden curls, short beard, fur collar, brush.
  duerer: fig('duerer', '丢勒 Dürer', `
    ${longHair('#b9813f', 164)}<path d="M64 100 q-10 12 0 24 q-8 12 2 26 M136 100 q10 12 0 24 q8 12 -2 26" stroke="#8f5f28" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${body('#6b4a2f', '#523722', SKIN, brush)}<path d="M64 160 Q100 190 136 160 L142 178 Q100 214 58 178 Z" fill="#a98256"/><path d="M68 174 l3 7 M84 186 l2 7 M100 190 v8 M116 186 l-2 7 M132 174 l-3 7" stroke="#86633d" stroke-width="3" stroke-linecap="round"/>
    ${head}<path d="M84 120 Q100 130 116 120 Q112 140 100 146 Q88 140 84 120 Z" fill="#a06d33"/><path d="M84 111 Q100 103 116 111 Q100 116 84 111 Z" fill="#a06d33"/>${parted('#c58e4a')}`),

  // White wig with a bow, red coat with gold.
  mozart: fig('mozart', '莫扎特 Mozart', `
    <path d="M130 108 Q152 118 146 142" stroke="#f1ede4" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M134 112 l16 -8 v18 Z" fill="${INK}"/>
    ${body('#c9402f', '#9c2f22', SKIN, baton, sheet)}<path d="M84 156 L92 250 M116 156 L108 250" stroke="${GOLD}" stroke-width="5"/>${cravat()}
    ${head}${cap('#f1ede4')}<circle cx="65" cy="98" r="9" fill="#f1ede4" stroke="#d8d1c2"/><circle cx="135" cy="98" r="9" fill="#f1ede4" stroke="#d8d1c2"/><path d="M76 58 Q100 40 124 58" stroke="#d8d1c2" stroke-width="3" fill="none"/>`),

  // Big reddish whiskers, green coat, walking stick (the wanderer above the fog).
  cdfriedrich: fig('cdfriedrich', '弗里德里希 Caspar David Friedrich', `
    ${body('#3d5f4a', '#2d4838', SKIN, '<path d="M170 108 L186 250" stroke="#7a4a22" stroke-width="6" stroke-linecap="round"/>', palette)}${cravat()}
    ${head}<path d="M62 78 Q54 128 84 140 Q92 126 82 116 Q72 108 70 88 Z" fill="#b5713a"/><path d="M138 78 Q146 128 116 140 Q108 126 118 116 Q128 108 130 88 Z" fill="#b5713a"/>
    <path d="M62 86 Q54 44 92 50 Q104 34 124 48 Q146 56 138 86 Q128 66 108 70 Q84 62 62 86 Z" fill="#c4834a"/>`),

  // Golden hair down to the ground and a golden comb.
  loreley: fig('loreley', '罗蕾莱 Loreley', `
    <path d="M60 80 Q30 170 44 250 L156 250 Q170 170 140 80 Z" fill="#f0c659"/>
    ${dress('#7fc4c0', '#5fa8a4', `<g transform="translate(158 92)"><rect width="30" height="9" rx="3" fill="${GOLD_D}"/><path d="M4 9 V24 M10 9 V24 M16 9 V24 M22 9 V24 M27 9 V24" stroke="${GOLD_D}" stroke-width="3"/></g>`)}
    <path d="M62 90 Q44 150 58 214 M138 90 Q156 150 142 214" stroke="#d9a93c" stroke-width="5" fill="none"/>
    ${head}<path d="M62 96 Q54 46 100 44 Q146 46 138 96 Q130 68 100 62 Q70 68 62 96 Z" fill="#f5d06e"/>`),

  // Round glasses and curls.
  schubert: fig('schubert', '舒伯特 Schubert', `
    ${body('#6d5137', '#523c28', SKIN, '', sheet)}${cravat()}${head}${sideburns('#5a3d26')}
    ${[[68, 72], [78, 58], [93, 51], [109, 51], [123, 58], [133, 72], [100, 62], [84, 66], [117, 66]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="#5a3d26"/>`).join('')}${glasses()}`),

  // Dark parted hair with a bun, wine-red dress, roses.
  clara: fig('clara', '克拉拉·舒曼 Clara Schumann', `
    <circle cx="100" cy="42" r="15" fill="#2f231b"/>${dress('#a04a63', '#833a50', '<text x="150" y="112" font-size="34">🌹</text>', sheet)}
    <path d="M80 154 Q100 170 120 154 L116 164 Q100 176 84 164 Z" fill="#fffaf0"/>${head}
    <path d="M62 106 Q52 46 100 46 Q148 46 138 106 Q136 78 100 58 Q64 78 62 106 Z" fill="#3a2b21"/>`),
  robert: fig('robert', '罗伯特·舒曼 Robert Schumann', `
    ${body('#2f4a4f', '#22383c', SKIN, '<path d="M166 116 Q182 84 196 74 Q188 100 172 118 Z" fill="#fffaf0" stroke="#d8d1c2"/>', sheet)}${cravat(INK)}
    ${head}<path d="M60 108 Q50 46 100 46 Q150 46 140 108 Q138 76 114 64 Q90 78 68 78 Q66 94 60 108 Z" fill="#4a3424"/>`),

  // Velvet beret and a beard only under the chin.
  wagner: fig('wagner', '瓦格纳 Wagner', `
    ${body('#5a2f4f', '#43223b', SKIN, baton, sheet)}<path d="M84 152 Q100 162 116 152 L126 178 Q112 172 100 180 Q88 172 74 178 Z" fill="#e0c9a6"/>
    ${head}<path d="M62 88 Q60 126 84 136 Q100 144 116 136 Q140 126 138 88 L131 104 Q124 126 100 128 Q76 126 69 104 Z" fill="#b9ab98"/>
    <path d="M46 72 Q48 30 102 32 Q160 34 156 66 Q130 60 100 66 Q70 72 46 72 Z" fill="${INK}"/><path d="M64 78 Q100 60 136 76 L136 68 Q100 54 62 70 Z" fill="#43322a"/>`),

  // Wavy dark hair, small beard, blue coat with an ermine cloak and a little swan.
  ludwig2: fig('ludwig2', '路德维希二世 Ludwig II.', `
    <path d="M40 250 Q44 176 78 156 L122 156 Q156 176 160 250 Z" fill="#3f6fb5"/>
    ${body('#2b4d80', '#1f3a62', SKIN, '<text x="142" y="112" font-size="42">🦢</text>')}<path d="M68 156 Q100 182 132 156 L140 172 Q100 204 60 172 Z" fill="#fffaf0"/><path d="M78 172 l2 5 M100 182 v5 M122 172 l-2 5" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    ${head}<path d="M92 122 Q100 127 108 122 L100 138 Z" fill="#2f231b"/><path d="M100 107 Q90 102 80 110 Q92 114 100 111 Q108 114 120 110 Q110 102 100 107 Z" fill="#2f231b"/>
    ${[[66, 80], [72, 64], [86, 52], [102, 48], [118, 53], [130, 66], [135, 82], [94, 60], [112, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="#33261d"/>`).join('')}`),

  // Red-brown hair in a bun, amber necklace (as in her self-portraits), brush and palette.
  paula: fig('paula', '葆拉 Paula Modersohn-Becker', `
    <circle cx="100" cy="42" r="14" fill="#8a4f2a"/>${dress('#5f8a62', '#4b704e', brush, palette)}
    ${[74, 83, 92, 100, 108, 117, 126].map((x, k) => `<circle cx="${x}" cy="${[152, 159, 164, 166, 164, 159, 152][k]}" r="5" fill="#d98a2b"/>`).join('')}
    ${head}<path d="M62 98 Q54 46 100 46 Q146 46 138 98 Q132 70 100 60 Q68 70 62 98 Z" fill="#a0602f"/><text x="118" y="66" font-size="20">🌼</text>`),

  // Blue painter's smock with gold spirals, bald forehead, cat.
  klimt: fig('klimt', '克里姆特 Klimt', `
    <ellipse cx="100" cy="250" rx="70" ry="7" fill="#000" opacity=".12"/><path d="M40 250 Q46 164 100 150 Q154 164 160 250 Z" fill="#3f64a8"/>
    ${[[72, 222], [100, 236], [128, 220], [100, 196]].map(([x, y]) => `<path d="M${x} ${y} m-9 0 a9 9 0 1 1 9 9 a6 6 0 1 1 5 -9" stroke="${GOLD}" stroke-width="3" fill="none"/>`).join('')}
    <g class="arm" style="transform-origin:140px 172px"><path d="M138 174 Q166 152 168 122" stroke="#3f64a8" stroke-width="20" fill="none" stroke-linecap="round"/><circle cx="168" cy="114" r="8" fill="${SKIN}"/>${brush}</g>
    <text x="38" y="236" font-size="40">🐈</text>${head}${beard('#6b4a2f', 136)}<path d="M62 94 Q54 66 72 56 Q70 74 72 90 Z M138 94 Q146 66 128 56 Q130 74 128 90 Z" fill="#6b4a2f"/><path d="M88 53 q12 -8 24 0" stroke="#6b4a2f" stroke-width="5" fill="none" stroke-linecap="round"/>`),

  // Neat suit, glasses, coloured circles dancing round his brush.
  kandinsky: fig('kandinsky', '康定斯基 Kandinsky', `
    ${body('#4a5568', '#384152', SKIN, `${brush}<circle cx="162" cy="50" r="9" fill="#d9483b"/><circle cx="146" cy="72" r="6" fill="${GOLD}"/><path d="M176 20 l10 16 h-20 Z" fill="#2f9e62"/>`, palette)}${shirt('#3f74c9')}
    ${head}${parted('#5a4030')}${glasses()}<path d="M84 111 Q100 103 116 111 Q100 116 84 111 Z" fill="#5a4030"/>`),

  // Big hat with a blue ribbon, painting box.
  muenter: fig('muenter', '蒙特 Gabriele Münter', `
    <path d="M62 82 Q56 124 72 130 L128 130 Q144 124 138 82 Z" fill="#6b4a2f"/>${dress('#d9a13c', '#bd8628', brush, palette)}<path d="M84 152 Q100 166 116 152 L112 164 Q100 172 88 164 Z" fill="#fffaf0"/>
    ${head}<ellipse cx="100" cy="66" rx="66" ry="14" fill="#e6cf95"/><path d="M68 64 Q70 32 100 30 Q130 32 132 64 Z" fill="#efdca8"/><path d="M68 56 Q100 66 132 56 L132 66 Q100 76 68 66 Z" fill="#3f74c9"/>`),

  // Black hair, big ears, dark suit, a friendly beetle on his hand.
  kafka: fig('kafka', '卡夫卡 Kafka', `
    <ellipse cx="64" cy="92" rx="10" ry="14" fill="${SKIN}"/><ellipse cx="136" cy="92" rx="10" ry="14" fill="${SKIN}"/>
    ${body('#33363f', '#23252c', SKIN, '<text x="148" y="104" font-size="38">🪲</text>', book('#4a5568'))}${shirt(INK)}${head}
    <path d="M65 88 Q58 46 100 46 Q142 46 135 88 Q134 70 124 64 L100 58 L76 64 Q66 70 65 88 Z" fill="#1f1a17"/><path d="M80 79 l13 2 M107 81 l13 -2" stroke="#1f1a17" stroke-width="4" stroke-linecap="round"/>`),

  // Flat cap, round glasses, leather jacket.
  brecht: fig('brecht', '布莱希特 Brecht', `
    ${body('#4b4038', '#362d27', SKIN, '', book('#c94634'))}<path d="M82 154 L100 176 L118 154 L124 164 L100 190 L76 164 Z" fill="#6b5c50"/>
    ${head}${glasses(INK)}<path d="M62 74 Q66 40 104 42 Q142 44 140 72 Q120 66 100 68 Q80 70 62 74 Z" fill="#77706a"/><path d="M60 76 Q90 62 128 70 Q104 84 60 76 Z" fill="#5d5752"/>`),

  // Friendly eyebrows, light suit, a book about children.
  kaestner: fig('kaestner', '凯斯特纳 Kästner', `
    ${body('#8a7a5c', '#6e6148', SKIN, '<path d="M168 112 L186 66" stroke="#3f74c9" stroke-width="6" stroke-linecap="round"/><path d="M184 70 l6 -14 2 12 Z" fill="#fbf1d6"/>', book(GOLD))}${shirt('#2f6f8f')}
    ${head}${parted('#4a3424')}<path d="M77 78 Q86 70 96 78 M104 78 Q114 70 123 78" stroke="#4a3424" stroke-width="5" fill="none" stroke-linecap="round"/>`),

  // The felt hat and the fishing vest, holding a small oak.
  beuys: fig('beuys', '博伊斯 Beuys', `
    ${body('#f1ede4', '#d8d1c2', SKIN, '<text x="144" y="106" font-size="44">🌳</text>')}<path d="M62 176 Q70 156 88 154 L92 250 H56 Z M138 176 Q130 156 112 154 L108 250 H144 Z" fill="#a8905f"/><path d="M66 200 h18 v16 h-18 Z M116 200 h18 v16 h-18 Z" fill="#8f7848"/>
    ${head}<ellipse cx="100" cy="64" rx="58" ry="11" fill="#6f6a62"/><path d="M68 62 Q68 26 86 28 Q100 36 114 28 Q132 26 132 62 Z" fill="#847e75"/><path d="M68 54 Q100 62 132 54 L132 62 Q100 70 68 62 Z" fill="${INK}"/>`),

  // White flying hair, tail coat, baton.
  bernstein: fig('bernstein', '伯恩斯坦 Bernstein', `
    ${body('#23252c', '#15161b', SKIN, baton)}<path d="M82 154 L100 210 L118 154 Q100 164 82 154 Z" fill="#fffaf0"/><path d="M86 156 L100 163 L114 156 V170 L100 163 L86 170 Z" fill="#fffaf0" stroke="#d8d1c2"/>
    ${head}<path d="M60 96 Q46 74 62 62 Q62 40 86 46 Q104 32 122 46 Q144 44 140 64 Q154 78 140 96 Q136 72 112 66 Q88 72 76 68 Q66 78 60 96 Z" fill="#e6e1d8"/><path d="M78 79 l15 1 M107 80 l15 -1" stroke="#c9c2b5" stroke-width="5" stroke-linecap="round"/>`),
};
