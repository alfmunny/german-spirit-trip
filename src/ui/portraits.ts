// Storybook-style character figures (inline SVG, animated with CSS in style.css).
// Samples for the family to review: Goethe and Schiller first (2026-12-23).
// Each has one easy-to-remember feature: Goethe = wide grey travelling hat +
// the magic book; Schiller = red hair + quill pen. Classes used by CSS:
//   .lids  (blink)  .arm (wave)  .mouth-closed / .mouth-open (talk while .speaking)

export const face = (skin: string, cheek: string) => `
  <ellipse cx="100" cy="92" rx="34" ry="40" fill="${skin}"/>
  <ellipse cx="78" cy="104" rx="7" ry="5" fill="${cheek}" opacity=".55"/>
  <ellipse cx="122" cy="104" rx="7" ry="5" fill="${cheek}" opacity=".55"/>
  <g class="eyes">
    <ellipse cx="87" cy="90" rx="4.2" ry="5" fill="#2b2118"/>
    <ellipse cx="113" cy="90" rx="4.2" ry="5" fill="#2b2118"/>
    <circle cx="88.4" cy="88.4" r="1.4" fill="#fff"/>
    <circle cx="114.4" cy="88.4" r="1.4" fill="#fff"/>
  </g>
  <g class="lids">
    <rect x="80" y="83" width="15" height="13" rx="6" fill="${skin}"/>
    <rect x="106" y="83" width="15" height="13" rx="6" fill="${skin}"/>
  </g>
  <path class="mouth-closed" d="M91 113 Q100 120 109 113" stroke="#7a3b2a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <ellipse class="mouth-open" cx="100" cy="115" rx="6.5" ry="5" fill="#7a3b2a"/>`;

export const GOETHE_SVG = `
<svg class="figure goethe" viewBox="0 0 200 260" role="img" aria-label="歌德 Goethe">
  <ellipse cx="100" cy="250" rx="62" ry="7" fill="#000" opacity=".12"/>
  <!-- coat -->
  <path d="M52 250 Q50 170 100 150 Q150 170 148 250 Z" fill="#5b4a8a"/>
  <path d="M100 152 L86 250 M100 152 L114 250" stroke="#4a3b74" stroke-width="3"/>
  <circle cx="100" cy="190" r="3" fill="#e9c45a"/><circle cx="100" cy="208" r="3" fill="#e9c45a"/>
  <!-- cravat -->
  <path d="M86 150 Q100 166 114 150 Q108 172 100 176 Q92 172 86 150 Z" fill="#fffaf0"/>
  <!-- left arm holding the magic book -->
  <path d="M60 175 Q52 205 70 222" stroke="#5b4a8a" stroke-width="16" fill="none" stroke-linecap="round"/>
  <g transform="translate(62 204) rotate(-12)">
    <rect width="34" height="26" rx="3" fill="#a5432f"/>
    <rect x="3" y="3" width="28" height="20" rx="2" fill="#f6e7c1"/>
    <text x="17" y="18" font-size="11" text-anchor="middle">✨</text>
  </g>
  <circle cx="72" cy="222" r="7" fill="#f2cfae"/>
  <!-- right arm waves -->
  <g class="arm" style="transform-origin:140px 172px">
    <path d="M140 172 Q166 150 168 120" stroke="#5b4a8a" stroke-width="16" fill="none" stroke-linecap="round"/>
    <circle cx="168" cy="114" r="8" fill="#f2cfae"/>
  </g>
  <!-- head -->
  <path d="M68 86 Q66 52 100 50 Q134 52 132 86 Q130 70 100 68 Q70 70 68 86 Z" fill="#6b4a2f"/>
  ${face('#f2cfae', '#e98b7a')}
  <!-- hair at the sides, tied back -->
  <path d="M66 80 Q60 104 70 116 L72 92 Z" fill="#6b4a2f"/><path d="M134 80 Q140 104 130 116 L128 92 Z" fill="#6b4a2f"/>
  <!-- the wide grey travelling hat (his sign) -->
  <ellipse cx="100" cy="60" rx="62" ry="13" fill="#8f8a80"/>
  <path d="M72 58 Q74 28 100 26 Q126 28 128 58 Z" fill="#a39d92"/>
  <path d="M73 52 Q100 58 127 52 L127 58 Q100 64 73 58 Z" fill="#5b4a8a"/>
</svg>`;

export const SCHILLER_SVG = `
<svg class="figure schiller" viewBox="0 0 200 260" role="img" aria-label="席勒 Schiller">
  <ellipse cx="100" cy="250" rx="62" ry="7" fill="#000" opacity=".12"/>
  <!-- coat -->
  <path d="M52 250 Q50 170 100 150 Q150 170 148 250 Z" fill="#2f6f73"/>
  <path d="M100 152 L88 250 M100 152 L112 250" stroke="#255a5d" stroke-width="3"/>
  <!-- open white collar (his look in the portraits) -->
  <path d="M80 148 L100 176 L120 148 L112 146 L100 162 L88 146 Z" fill="#fffaf0"/>
  <!-- left arm -->
  <path d="M60 175 Q54 205 74 220" stroke="#2f6f73" stroke-width="16" fill="none" stroke-linecap="round"/>
  <circle cx="76" cy="220" r="7" fill="#f5d6b8"/>
  <!-- right arm waves with the quill pen (his sign) -->
  <g class="arm" style="transform-origin:140px 172px">
    <path d="M140 172 Q166 150 168 120" stroke="#2f6f73" stroke-width="16" fill="none" stroke-linecap="round"/>
    <circle cx="168" cy="114" r="8" fill="#f5d6b8"/>
    <path d="M166 116 L182 70 Q192 74 186 92 Q182 104 168 114 Z" fill="#fffdf6" stroke="#c9b98f" stroke-width="1.5"/>
    <path d="M168 114 L182 74" stroke="#c9b98f" stroke-width="1.2"/>
  </g>
  <!-- long red hair behind the head -->
  <path d="M62 80 Q56 130 72 142 L128 142 Q144 130 138 80 Z" fill="#b5532c"/>
  ${face('#f5d6b8', '#e98b7a')}
  <!-- long nose (he had a famous long nose) -->
  <path d="M100 92 Q98 104 102 106" stroke="#d9a989" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <!-- curly red top hair -->
  <path d="M64 86 Q60 48 100 46 Q140 48 136 86 Q130 66 116 64 Q108 74 96 66 Q84 72 74 66 Q66 72 64 86 Z" fill="#c4612f"/>
  <circle cx="72" cy="64" r="8" fill="#c4612f"/><circle cx="128" cy="64" r="8" fill="#c4612f"/>
</svg>`;


// Shared body: coat colour, waving arm (optionally holding something), resting arm.
export const body = (coat: string, seam: string, skin: string, hold = '', rest = '') => `
  <ellipse cx="100" cy="250" rx="62" ry="7" fill="#000" opacity=".12"/>
  <path d="M52 250 Q50 170 100 150 Q150 170 148 250 Z" fill="${coat}"/>
  <path d="M100 152 L88 250 M100 152 L112 250" stroke="${seam}" stroke-width="3"/>
  <path d="M60 175 Q54 205 74 220" stroke="${coat}" stroke-width="16" fill="none" stroke-linecap="round"/>
  <circle cx="76" cy="220" r="7" fill="${skin}"/>${rest}
  <g class="arm" style="transform-origin:140px 172px">
    <path d="M140 172 Q166 150 168 120" stroke="${coat}" stroke-width="16" fill="none" stroke-linecap="round"/>
    <circle cx="168" cy="114" r="8" fill="${skin}"/>${hold}
  </g>`;

// Gutenberg: red fur-trimmed cap and a long forked beard (as in the old prints); holds a metal letter A.
export const GUTENBERG_SVG = `
<svg class="figure gutenberg" viewBox="0 0 200 260" role="img" aria-label="古腾堡 Gutenberg">
  ${body('#8a3b2e', '#6f2e24', '#f0ccaa', `
    <g transform="translate(160 78)"><rect width="22" height="30" rx="2" fill="#9aa3ab" stroke="#6c757d" stroke-width="2"/>
    <text x="11" y="23" font-size="20" font-weight="700" text-anchor="middle" fill="#3d4349" font-family="Georgia,serif">A</text></g>`)}
  ${face('#f0ccaa', '#e98b7a')}
  <!-- long forked beard (his sign) -->
  <path d="M70 100 Q72 150 92 176 L100 160 L108 176 Q128 150 130 100 Q124 122 100 124 Q76 122 70 100 Z" fill="#8c6a45"/>
  <path d="M90 116 Q100 112 110 116" stroke="#8c6a45" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path class="mouth-closed" d="M93 120 Q100 124 107 120" stroke="#7a3b2a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <!-- red cap with a fur brim -->
  <path d="M66 70 Q70 34 100 32 Q130 34 134 70 Z" fill="#b8402f"/>
  <rect x="62" y="62" width="76" height="16" rx="8" fill="#c9a87a"/>
  <path d="M66 66 h68" stroke="#b08d5f" stroke-width="2" stroke-dasharray="3 4"/>
</svg>`;

// The Brothers Grimm: two brothers side by side, Jacob (left, darker hair) and Wilhelm (right) with a book of tales.
const mini = (x: number, coat: string, hair: string, extra = '') => `
  <g transform="translate(${x} 95) scale(.62)">
    <path d="M52 250 Q50 170 100 150 Q150 170 148 250 Z" fill="${coat}"/>
    <path d="M86 150 Q100 166 114 150 Q108 172 100 176 Q92 172 86 150 Z" fill="#fffaf0"/>
    <path d="M64 92 Q58 50 100 46 Q142 50 136 92 Q132 66 100 64 Q68 66 64 92 Z" fill="${hair}"/>
    ${face('#f3d2b3', '#e98b7a')}
    <path d="M64 86 Q58 110 66 122 L70 94 Z" fill="${hair}"/><path d="M136 86 Q142 110 134 122 L130 94 Z" fill="${hair}"/>
    ${extra}
  </g>`;
export const GRIMM_SVG = `
<svg class="figure grimm" viewBox="0 0 200 260" role="img" aria-label="格林兄弟 Brüder Grimm">
  <ellipse cx="100" cy="250" rx="80" ry="7" fill="#000" opacity=".12"/>
  ${mini(-12, '#3e5a7a', '#4a3424')}
  ${mini(88, '#6a4f7a', '#7a5a3a')}
  <!-- the shared book of fairy tales (their sign) -->
  <g class="arm" style="transform-origin:100px 230px">
    <g transform="translate(77 206) rotate(-6)">
      <rect width="46" height="34" rx="3" fill="#2f6b3a"/><rect x="3" y="3" width="40" height="28" rx="2" fill="#f6e7c1"/>
      <text x="23" y="23" font-size="15" text-anchor="middle">🐸</text>
    </g>
  </g>
</svg>`;

// Wilhelm Busch: bald top, big bushy beard; holds a sketchbook with two little rascals.
export const BUSCH_SVG = `
<svg class="figure busch" viewBox="0 0 200 260" role="img" aria-label="威廉·布施 Wilhelm Busch">
  ${body('#4f5d3a', '#3e4a2d', '#f2cfae', `
    <path d="M166 116 L176 72" stroke="#c98a3a" stroke-width="5" stroke-linecap="round"/><path d="M176 72 L178 64" stroke="#333" stroke-width="3" stroke-linecap="round"/>`,
  `<g transform="translate(44 182) rotate(-8)"><rect width="44" height="34" rx="3" fill="#fffdf6" stroke="#c9b98f" stroke-width="2"/>
    <circle cx="14" cy="16" r="7" fill="none" stroke="#333" stroke-width="1.6"/><path d="M9 9 l3 -5 l2 5 M15 9 l3 -5" stroke="#333" stroke-width="1.4" fill="none"/>
    <circle cx="31" cy="17" r="7" fill="none" stroke="#333" stroke-width="1.6"/><path d="M25 11 q6 -6 12 0" stroke="#333" stroke-width="1.6" fill="none"/></g>`)}
  ${face('#f2cfae', '#e98b7a')}
  <!-- bushy beard and moustache (his sign) -->
  <path d="M68 98 Q66 146 100 152 Q134 146 132 98 Q126 120 100 122 Q74 120 68 98 Z" fill="#a08a6a"/>
  <path d="M84 112 Q100 104 116 112 Q100 118 84 112 Z" fill="#a08a6a"/>
  <path class="mouth-closed" d="M94 120 Q100 124 106 120" stroke="#7a3b2a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <!-- bald top, hair only at the sides -->
  <path d="M64 92 Q62 70 70 62 Q66 82 72 96 Z" fill="#a08a6a"/><path d="M136 92 Q138 70 130 62 Q134 82 128 96 Z" fill="#a08a6a"/>
  <path d="M86 58 Q100 54 114 58" stroke="#e8c09c" stroke-width="3" fill="none" stroke-linecap="round"/>
</svg>`;

// Lessing: white wig with rolled side curls; holds the ring from the ring parable.
export const LESSING_SVG = `
<svg class="figure lessing" viewBox="0 0 200 260" role="img" aria-label="莱辛 Lessing">
  ${body('#8a6a3a', '#6f552e', '#f3d2b3', `
    <circle cx="170" cy="100" r="9" fill="none" stroke="#e1b73c" stroke-width="4"/><circle cx="170" cy="90" r="4" fill="#d9534f"/>`)}
  <path d="M86 150 Q100 166 114 150 Q108 172 100 176 Q92 172 86 150 Z" fill="#fffaf0"/>
  <!-- white wig (his sign) -->
  <path d="M64 90 Q60 46 100 44 Q140 46 136 90 Q132 64 100 62 Q68 64 64 90 Z" fill="#eeeae2"/>
  ${face('#f3d2b3', '#e98b7a')}
  <g fill="#eeeae2" stroke="#d6d0c4" stroke-width="1.5">
    <ellipse cx="64" cy="92" rx="9" ry="6"/><ellipse cx="64" cy="106" rx="9" ry="6"/>
    <ellipse cx="136" cy="92" rx="9" ry="6"/><ellipse cx="136" cy="106" rx="9" ry="6"/>
  </g>
</svg>`;

// Thomas Mann: neat dark side parting, small moustache, suit and tie; holds his thick book.
export const MANN_SVG = `
<svg class="figure mann" viewBox="0 0 200 260" role="img" aria-label="托马斯·曼 Thomas Mann">
  ${body('#3b4250', '#2c323d', '#f2cfae', '',
  `<g transform="translate(46 188) rotate(-10)"><rect width="34" height="40" rx="3" fill="#7a2f2f"/><rect x="30" y="2" width="6" height="36" fill="#f6e7c1"/>
    <text x="16" y="25" font-size="9" font-weight="700" text-anchor="middle" fill="#f6e7c1" font-family="Georgia,serif">B</text></g>`)}
  <!-- white collar and tie -->
  <path d="M84 150 L100 168 L116 150 L110 148 L100 158 L90 148 Z" fill="#fffaf0"/>
  <path d="M100 160 L95 190 L100 198 L105 190 Z" fill="#2f5b8a"/>
  ${face('#f2cfae', '#e98b7a')}
  <!-- small moustache (his sign) -->
  <path d="M88 108 Q100 102 112 108 Q100 112 88 108 Z" fill="#3a2e26"/>
  <!-- neat hair with a side parting -->
  <path d="M66 88 Q62 48 100 46 Q138 48 134 88 Q132 66 116 62 Q96 70 74 64 Q68 72 66 88 Z" fill="#3a2e26"/>
  <path d="M84 50 Q86 58 84 66" stroke="#f2cfae" stroke-width="2" fill="none" opacity=".6"/>
</svg>`;

// Luther: black scholar's cap and black gown; holds his German Bible.
export const LUTHER_SVG = `
<svg class="figure luther" viewBox="0 0 200 260" role="img" aria-label="马丁·路德 Martin Luther">
  ${body('#2b2b2e', '#1d1d20', '#f0c9a4', '',
  `<g transform="translate(42 186) rotate(-8)"><rect width="44" height="34" rx="3" fill="#6b3a1f"/><rect x="3" y="3" width="38" height="28" rx="2" fill="#f6e7c1"/>
    <path d="M22 3 V31" stroke="#c9b98f" stroke-width="1.5"/><path d="M10 12 h8 M10 17 h8 M10 22 h8 M26 12 h8 M26 17 h8 M26 22 h8" stroke="#8a7a5c" stroke-width="1.5"/></g>`)}
  <!-- round face (he looks round and friendly in Cranach's paintings) -->
  <ellipse cx="100" cy="96" rx="38" ry="42" fill="#f0c9a4"/>
  ${face('#f0c9a4', '#e98b7a')}
  <!-- short dark hair under the cap -->
  <path d="M62 96 Q60 74 68 66 L72 98 Z" fill="#3a2e26"/><path d="M138 96 Q140 74 132 66 L128 98 Z" fill="#3a2e26"/>
  <!-- black scholar's cap (his sign) -->
  <path d="M60 70 Q62 36 100 34 Q138 36 140 70 Q120 60 100 60 Q80 60 60 70 Z" fill="#1d1d20"/>
</svg>`;


// ---- composers (12/24) ----
// Bach: big white curly wig; holds a sheet of music.
export const BACH_SVG = `
<svg class="figure bach" viewBox="0 0 200 260" role="img" aria-label="巴赫 Bach">
  ${body('#5a4632', '#463627', '#f2cfae', `
    <g transform="translate(156 74) rotate(10)"><rect width="26" height="34" rx="2" fill="#fffdf6" stroke="#c9b98f" stroke-width="1.5"/>
    <path d="M4 9 h18 M4 15 h18 M4 21 h18 M4 27 h18" stroke="#8a7a5c" stroke-width="1"/><circle cx="9" cy="15" r="2.4" fill="#333"/><circle cx="16" cy="21" r="2.4" fill="#333"/></g>`)}
  <path d="M86 150 Q100 166 114 150 Q108 172 100 176 Q92 172 86 150 Z" fill="#fffaf0"/>
  <!-- big curly wig (his sign) -->
  <g fill="#f1ede4" stroke="#d8d1c2" stroke-width="1.5">
    <circle cx="66" cy="78" r="14"/><circle cx="62" cy="100" r="14"/><circle cx="64" cy="122" r="13"/>
    <circle cx="134" cy="78" r="14"/><circle cx="138" cy="100" r="14"/><circle cx="136" cy="122" r="13"/>
  </g>
  ${face('#f2cfae', '#e98b7a')}
  <path d="M66 80 Q64 48 100 46 Q136 48 134 80 Q128 62 100 62 Q72 62 66 80 Z" fill="#f1ede4" stroke="#d8d1c2" stroke-width="1.5"/>
</svg>`;

// Beethoven: wild dark hair and a red scarf; holds a conductor's baton.
export const BEETHOVEN_SVG = `
<svg class="figure beethoven" viewBox="0 0 200 260" role="img" aria-label="贝多芬 Beethoven">
  ${body('#2f3d5a', '#232e45', '#f3d2b3', `<path d="M166 116 L184 74" stroke="#fffdf6" stroke-width="4" stroke-linecap="round"/>`)}
  <!-- red scarf -->
  <path d="M80 148 Q100 162 120 148 L118 160 Q100 172 82 160 Z" fill="#c0392b"/><path d="M108 160 L114 190 L104 186 Z" fill="#c0392b"/>
  <!-- wild hair behind (his sign) -->
  <path d="M58 96 Q48 60 70 44 Q84 30 100 38 Q118 28 132 42 Q154 58 142 98 Q150 80 138 70 Q130 56 100 56 Q70 56 62 70 Q52 80 58 96 Z" fill="#3a2e26"/>
  ${face('#f3d2b3', '#e98b7a')}
  <path d="M66 70 Q70 52 86 54 Q78 62 80 70 Q90 56 104 58 Q96 66 100 72 Q110 58 126 60 Q120 66 122 74 Q130 64 136 74 Q132 52 100 50 Q70 50 66 70 Z" fill="#3a2e26"/>
  <path d="M84 80 L94 82 M106 82 L116 80" stroke="#3a2e26" stroke-width="3" stroke-linecap="round"/>
</svg>`;

// Mendelssohn: young, dark curly hair and sideburns; holds a little sketchbook (he loved drawing).
export const MENDELSSOHN_SVG = `
<svg class="figure mendelssohn" viewBox="0 0 200 260" role="img" aria-label="门德尔松 Mendelssohn">
  ${body('#2e5e4e', '#234a3d', '#f3d6bc', `
    <g transform="translate(156 80) rotate(8)"><rect width="28" height="22" rx="2" fill="#fffdf6" stroke="#c9b98f" stroke-width="1.5"/>
    <path d="M3 18 L10 9 L15 14 L20 7 L26 18 Z" fill="#7aa6c9"/><circle cx="21" cy="6" r="2.5" fill="#f2c14e"/></g>`)}
  <path d="M84 148 L100 166 L116 148 L110 146 L100 158 L90 146 Z" fill="#fffaf0"/>
  <path d="M94 160 Q100 166 106 160 L104 168 Q100 172 96 168 Z" fill="#1d1d20"/>
  ${face('#f3d6bc', '#e98b7a')}
  <!-- dark curls and sideburns (his sign) -->
  <g fill="#2b211b"><circle cx="72" cy="66" r="11"/><circle cx="88" cy="56" r="12"/><circle cx="106" cy="54" r="12"/><circle cx="124" cy="60" r="11"/><circle cx="132" cy="74" r="9"/><circle cx="68" cy="80" r="8"/></g>
  <path d="M66 84 Q64 104 72 114 L74 90 Z" fill="#2b211b"/><path d="M134 84 Q136 104 128 114 L126 90 Z" fill="#2b211b"/>
</svg>`;

// Liszt: long straight hair to the shoulders, black coat; plays a tiny piano keyboard.
export const LISZT_SVG = `
<svg class="figure liszt" viewBox="0 0 200 260" role="img" aria-label="李斯特 Liszt">
  <!-- long hair behind (his sign) -->
  <path d="M60 80 Q56 140 66 156 L134 156 Q144 140 140 80 Z" fill="#9a9488"/>
  ${body('#1f1f24', '#141418', '#f2cfae', '',
  `<g transform="translate(40 196)"><rect width="50" height="18" rx="3" fill="#fffdf6" stroke="#333" stroke-width="1.5"/>
    <path d="M10 0 V18 M20 0 V18 M30 0 V18 M40 0 V18" stroke="#333" stroke-width="1.2"/>
    <rect x="7" y="0" width="5" height="10" fill="#222"/><rect x="17" y="0" width="5" height="10" fill="#222"/><rect x="37" y="0" width="5" height="10" fill="#222"/></g>`)}
  <path d="M90 148 L100 160 L110 148" stroke="#fffaf0" stroke-width="5" fill="none"/>
  ${face('#f2cfae', '#e98b7a')}
  <path d="M64 92 Q60 50 100 48 Q140 50 136 92 Q132 64 100 62 Q68 64 64 92 Z" fill="#a8a296"/>
  <path d="M100 92 Q98 104 102 106" stroke="#d9a989" stroke-width="2.4" fill="none" stroke-linecap="round"/>
</svg>`;

// Brahms: big white beard and a round tummy; holds a little moon for his lullaby.
export const BRAHMS_SVG = `
<svg class="figure brahms" viewBox="0 0 200 260" role="img" aria-label="勃拉姆斯 Brahms">
  <ellipse cx="100" cy="250" rx="66" ry="7" fill="#000" opacity=".12"/>
  <path d="M46 250 Q42 160 100 150 Q158 160 154 250 Z" fill="#6b5640"/>
  <path d="M60 175 Q52 205 72 222" stroke="#6b5640" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="74" cy="222" r="7" fill="#f2cfae"/>
  <g class="arm" style="transform-origin:140px 172px">
    <path d="M140 172 Q166 150 168 120" stroke="#6b5640" stroke-width="16" fill="none" stroke-linecap="round"/>
    <circle cx="168" cy="114" r="8" fill="#f2cfae"/>
    <path d="M176 78 A16 16 0 1 0 186 104 A12 12 0 1 1 176 78 Z" fill="#f2c14e"/>
  </g>
  ${face('#f2cfae', '#e98b7a')}
  <!-- big white beard (his sign) -->
  <path d="M66 96 Q62 168 100 178 Q138 168 134 96 Q128 122 100 124 Q72 122 66 96 Z" fill="#f1ede4" stroke="#d8d1c2" stroke-width="1.5"/>
  <path d="M84 112 Q100 104 116 112 Q100 118 84 112 Z" fill="#e4ded2"/>
  <path d="M68 86 Q66 54 100 52 Q134 54 132 86 Q126 66 100 66 Q74 66 68 86 Z" fill="#e4ded2"/>
</svg>`;

// Real likenesses for the back of the card. Both paintings are public domain
// (artists died long ago). The image files are added by the content pipeline
// from Wikimedia Commons into public/portraits/ (not fetched at runtime).
export const REAL_PORTRAITS: Record<string, { file: string; caption: { zh: string; de: string } }> = {
  'person:goethe': {
    file: 'portraits/goethe-stieler-1828.jpg',
    caption: { zh: '约瑟夫·卡尔·施蒂勒 1828 年画的歌德，那年歌德 79 岁。（公有领域）', de: 'Goethe, gemalt von Joseph Karl Stieler, 1828 (gemeinfrei).' },
  },
  'person:schiller': {
    file: 'portraits/schiller-graff-1786.jpg',
    caption: { zh: '安东·格拉夫 1786 年开始画的席勒，那时他 27 岁左右。（公有领域）', de: 'Schiller, gemalt von Anton Graff, ab 1786 (gemeinfrei).' },
  },
  'person:gutenberg': {
    file: 'portraits/gutenberg.jpg',
    caption: { zh: "尼古拉·德·拉梅森在 17 世纪刻的古腾堡像。古腾堡真正长什么样，其实没人知道。（公有领域）", de: "Gutenberg, Kupferstich von Nicolas de Larmessin, 17. Jh. – wie er wirklich aussah, weiß niemand (gemeinfrei)." },
  },
  'person:luther': {
    file: 'portraits/luther.jpg',
    caption: { zh: "老卢卡斯·克拉纳赫 1528 年画的路德，这幅画就在科堡城堡里！（公有领域）", de: "Luther, gemalt von Lucas Cranach d. Ä., 1528 – das Bild hängt auf der Veste Coburg (gemeinfrei)." },
  },
  'person:lessing': {
    file: 'portraits/lessing.jpg',
    caption: { zh: "安东·格拉夫 1771 年画的莱辛。（公有领域）", de: "Lessing, gemalt von Anton Graff, 1771 (gemeinfrei)." },
  },
  'person:grimm': {
    file: 'portraits/grimm.jpg',
    caption: { zh: "伊丽莎白·耶里绍-鲍曼 1855 年画的格林兄弟。（公有领域）", de: "Die Brüder Grimm, gemalt von Elisabeth Jerichau-Baumann, 1855 (gemeinfrei)." },
  },
  'person:busch': {
    file: 'portraits/busch.jpg',
    caption: { zh: "1860 年的照片，那时布施 28 岁。（公有领域）", de: "Wilhelm Busch, Foto von Edgar Hanfstaengl, 1860 (gemeinfrei)." },
  },
  'person:bach': {
    file: 'portraits/bach.jpg',
    caption: { zh: "埃利亚斯·戈特洛布·豪斯曼 1748 年画的巴赫，他手里拿着一张乐谱。（公有领域）", de: "Bach, gemalt von Elias Gottlob Haußmann, 1748 – mit einem Notenblatt in der Hand (gemeinfrei)." },
  },
  'person:beethoven': {
    file: 'portraits/beethoven.jpg',
    caption: { zh: "约瑟夫·卡尔·施蒂勒 1820 年画的贝多芬，他正在写《庄严弥撒》。（公有领域）", de: "Beethoven, gemalt von Joseph Karl Stieler, 1820 (gemeinfrei)." },
  },
  'person:mendelssohn': {
    file: 'portraits/mendelssohn.jpg',
    caption: { zh: "爱德华·马格努斯 1846 年画的门德尔松。（公有领域）", de: "Mendelssohn, gemalt von Eduard Magnus, 1846 (gemeinfrei)." },
  },
};

export const FIGURES: Record<string, string> = {
  'person:goethe': GOETHE_SVG,
  'person:schiller': SCHILLER_SVG,
  'person:gutenberg': GUTENBERG_SVG,
  'person:grimm': GRIMM_SVG,
  'person:busch': BUSCH_SVG,
  'person:lessing': LESSING_SVG,
  'person:thomas-mann': MANN_SVG,
  'person:luther': LUTHER_SVG,
  'person:bach': BACH_SVG,
  'person:beethoven': BEETHOVEN_SVG,
  'person:mendelssohn': MENDELSSOHN_SVG,
  'person:liszt': LISZT_SVG,
  'person:brahms': BRAHMS_SVG,
};
