// Storybook-style character figures (inline SVG, animated with CSS in style.css).
// Samples for the family to review: Goethe and Schiller first (2026-12-23).
// Each has one easy-to-remember feature: Goethe = wide grey travelling hat +
// the magic book; Schiller = red hair + quill pen. Classes used by CSS:
//   .lids  (blink)  .arm (wave)  .mouth-closed / .mouth-open (talk while .speaking)

const face = (skin: string, cheek: string) => `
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
};

export const FIGURES: Record<string, string> = {
  'person:goethe': GOETHE_SVG,
  'person:schiller': SCHILLER_SVG,
};
