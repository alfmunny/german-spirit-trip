// Our own animal drawings (12/24): the same picture stands on the map, in the card and in the
// animal film, so the child recognises each one. Storybook style: big head, flat colours, one easy
// sign to remember (ring horns, ear tufts, flat tail …). All look to the left, feet at y = 190.
const INK = '#3b3326', WHITE = '#fffaf0', BLUSH = '#e98b7a';

const svg = (id: string, label: string, inner: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" class="figure animal ${id}" viewBox="0 0 240 200" width="240" height="200" role="img" aria-label="${label}">${inner}</svg>`;
const eye = (x: number, y: number, r = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.36}" fill="#fff"/>`;
const blush = (x: number, y: number) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="5" fill="${BLUSH}" opacity=".5"/>`;
const smile = (x: number, y: number, w = 7) => `<path d="M${x - w} ${y} Q${x} ${y + w * 0.9} ${x + w} ${y}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
const leg = (x: number, top: number, c: string, w = 17, foot = c) => `<rect x="${x - w / 2}" y="${top}" width="${w}" height="${190 - top}" rx="${w / 2.4}" fill="${c}"/><rect x="${x - w / 2 - 2}" y="180" width="${w + 3}" height="10" rx="5" fill="${foot}"/>`;
const stroke = (d: string, c: string, w: number, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const fill = (d: string, c: string, more = '') => `<path d="${d}" fill="${c}" ${more}/>`;
const el = (cx: number, cy: number, rx: number, ry: number, c: string, more = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}" ${more}/>`;

interface Quad { c: string; far: string; belly?: string; muzzle?: string; nose?: string; foot?: string; legW?: number; body?: [number, number, number, number]; head?: [number, number, number]; back?: string; mid?: string; front?: string }
/** Four legs, round body, big head. `back` lies behind everything, `mid` on the body, `front` on the head. */
function quad(o: Quad) {
  const [bx, by, brx, bry] = o.body ?? [146, 126, 66, 40], [hx, hy, hr] = o.head ?? [72, 88, 38], w = o.legW ?? 17, foot = o.foot ?? o.far;
  const l = bx - brx * 0.62, r = bx + brx * 0.62;
  return `${o.back ?? ''}${leg(l + 20, by, o.far, w, foot)}${leg(r - 20, by, o.far, w, foot)}
    ${el(bx, by, brx, bry, o.c)}${o.belly ? el(bx - 4, by + bry * 0.52, brx * 0.72, bry * 0.42, o.belly) : ''}
    ${leg(l, by + 8, o.c, w, foot)}${leg(r, by + 8, o.c, w, foot)}${o.mid ?? ''}
    ${el(hx, hy, hr, hr * 0.94, o.c)}${el(hx - hr * 0.62, hy + hr * 0.42, hr * 0.56, hr * 0.42, o.muzzle ?? WHITE)}
    ${el(hx - hr * 1.02, hy + hr * 0.26, hr * 0.17, hr * 0.13, o.nose ?? INK)}${smile(hx - hr * 0.72, hy + hr * 0.54, hr * 0.17)}
    ${eye(hx - hr * 0.18, hy - hr * 0.08)}${blush(hx + hr * 0.22, hy + hr * 0.42)}${o.front ?? ''}`;
}
const pointEar = (x: number, y: number, c: string, inner: string, h = 30) =>
  `${fill(`M${x - 13} ${y} L${x} ${y - h} L${x + 14} ${y + 3} Z`, c, `stroke="${c}" stroke-width="5" stroke-linejoin="round"`)}${fill(`M${x - 6} ${y - 2} L${x} ${y - h * 0.62} L${x + 7} ${y} Z`, inner)}`;
const roundEar = (x: number, y: number, c: string, inner: string, r = 13) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y + 1}" r="${r * 0.55}" fill="${inner}"/>`;
const birdLegs = (xs: number[], top: number, c: string, w = 5) => xs.map((x) => stroke(`M${x} ${top} L${x} 187 M${x - 11} 189 L${x + 7} 189`, c, w)).join('');

// ---------- mountains ----------
const steinbock = svg('steinbock', 'Steinbock', quad({
  c: '#9a7b57', far: '#7c6143', belly: '#e9d9bd', muzzle: '#d9c3a0', foot: '#4a3a28', head: [68, 96, 31], legW: 15,
  back: stroke('M206 108 Q220 104 219 116', '#5e4830', 9),
  front: [[0, 0], [11, 5]].map(([dx, dy], k) => {
    const c = k ? '#5b4a39' : '#75614b';
    return stroke(`M${74 + dx} ${72 + dy} C${70 + dx} ${26 + dy} ${112 + dx} ${4 + dy} ${144 + dx} ${36 + dy}`, c, 12)
      + [[72, 54], [78, 38], [91, 25], [107, 19], [123, 21]].map(([x, y], n) => { const a = [0.1, 0.6, 0.95, 1.4, 1.85][n]; return stroke(`M${x + dx - Math.cos(a) * 7} ${y + dy - Math.sin(a) * 7} L${x + dx + Math.cos(a) * 7} ${y + dy + Math.sin(a) * 7}`, '#3f3225', 3.4); }).join('');
  }).reverse().join('') + fill('M92 82 Q112 78 114 90 Q102 98 90 92 Z', '#7c6143') + stroke('M52 124 L50 138', '#6b5237', 7),
}));
const murmeltier = svg('murmeltier', 'Murmeltier', `
  ${fill('M150 176 Q196 184 206 160 Q210 146 196 148 Q184 162 150 158 Z', '#5e4630')}
  ${el(122, 138, 48, 54, '#a57c50')}${el(110, 146, 30, 40, '#e2c193')}
  ${el(96, 188, 20, 8, '#5e4630')}${el(142, 188, 20, 8, '#5e4630')}
  ${roundEar(92, 38, '#8a6540', '#c99c73', 9)}${roundEar(146, 38, '#8a6540', '#c99c73', 9)}
  ${el(118, 66, 40, 36, '#a57c50')}${fill('M82 52 Q118 20 154 52 Q118 40 82 52 Z', '#6d5136')}
  ${el(108, 82, 24, 17, '#efdcbc')}${el(104, 72, 7, 5, INK)}<rect x="98" y="88" width="13" height="12" rx="2.5" fill="#fff" stroke="#cbb48f" stroke-width="1.6"/>${stroke('M104.500 89 L104.500 99', '#cbb48f', 1.6)}
  ${eye(92, 62)}${eye(126, 62)}${blush(140, 78)}
  ${stroke('M84 128 Q92 140 106 136', '#8a6540', 12)}${stroke('M154 128 Q142 142 124 136', '#8a6540', 12)}`);
const eagle = (id: string, label: string, body: string, wing: string, head: string, beak: string, tail: string) => svg(id, label, `
  ${fill('M150 118 L214 146 L198 156 L206 168 L186 166 L140 146 Z', tail)}
  ${fill('M118 92 C126 40 168 14 232 14 L218 32 L230 40 L210 52 L218 64 L196 72 L200 86 L172 104 Z', wing)}
  ${fill('M100 92 C84 50 52 26 8 22 L18 38 L6 46 L26 56 L18 68 L40 74 L38 88 L74 106 Z', wing)}
  ${el(118, 116, 46, 32, body, 'transform="rotate(16 118 116)"')}
  ${stroke('M108 142 L102 162 M130 144 L128 164', beak, 7)}${stroke('M92 166 L102 162 L108 168 M118 168 L128 164 L134 170', beak, 5)}
  ${el(78, 92, 29, 26, head)}${fill('M56 84 Q30 82 32 108 Q42 100 60 102 Z', beak)}${eye(74, 88, 5.500)}${stroke('M62 78 L82 80', INK, 3.4)}`);
const steinadler = eagle('steinadler', 'Steinadler', '#6e4a2a', '#573a20', '#b98544', '#e8b33a', '#8a6844');
const seeadler = eagle('seeadler', 'Seeadler', '#7a6048', '#5f4a37', '#c9b28d', '#f2c230', '#fffaf0');

// ---------- long ago ----------
const urvogel = svg('urvogel', 'Urvogel', `
  ${fill('M150 124 C190 128 214 146 234 134 C226 164 190 164 148 146 Z', '#3f6f78')}${stroke('M160 134 Q196 148 226 142', '#8fc0b4', 4)}
  ${birdLegs([112, 136], 146, '#c08a3e', 6)}
  ${el(124, 124, 42, 30, '#4f8a8f')}${el(112, 134, 26, 18, '#d8e3c6')}
  ${fill('M112 104 C140 60 178 44 214 50 L202 66 L212 74 L192 84 L198 96 L176 102 L178 114 Z', '#2f5d68')}${fill('M124 104 C146 80 168 72 188 72 L174 88 L180 94 L160 106 Z', '#8fc0b4')}
  ${stroke('M116 104 L104 116 M116 104 L112 120', '#c08a3e', 4.500)}
  ${fill('M94 118 C82 96 84 84 92 70 L116 82 L122 110 Z', '#4f8a8f')}
  ${el(78, 66, 29, 25, '#4f8a8f')}${fill('M58 60 Q24 64 20 74 Q40 86 66 82 Z', '#d9a65a')}${fill('M30 76 l4 7 l4 -6 l4 7 l4 -6 l4 6 l4 -6 Z', '#fff')}
  ${stroke('M84 42 Q92 26 104 26 M92 46 Q102 36 114 38', '#d9705f', 5)}${eye(74, 60)}${blush(86, 76)}`);
const mammut = svg('mammut', 'Mammut', `
  ${stroke('M214 104 Q226 128 218 144', '#5e3f28', 8)}
  ${leg(122, 130, '#5e3f28', 26, '#4a3120')}${leg(176, 130, '#5e3f28', 26, '#4a3120')}
  ${fill('M70 118 C76 54 130 46 160 62 C204 70 222 100 216 148 L206 140 L198 156 L186 142 L174 158 L160 144 L146 158 L132 144 L118 156 L104 140 Z', '#8a5f3d')}
  ${leg(102, 136, '#8a5f3d', 27, '#4a3120')}${leg(198, 134, '#8a5f3d', 27, '#4a3120')}
  ${stroke('M54 100 C40 128 46 160 34 172 Q26 180 18 170', '#7a5232', 19)}
  ${el(78, 78, 44, 42, '#8a5f3d')}${fill('M46 48 Q74 10 108 46 Q98 36 92 52 Q84 34 76 52 Q66 38 60 54 Z', '#5e3f28')}
  ${fill('M100 74 Q128 66 128 92 Q122 110 102 104 Z', '#74502f')}
  ${stroke('M66 112 C62 156 26 156 22 124', '#fff6dd', 10)}${stroke('M66 112 C62 156 26 156 22 124', '#d9c69c', 1.8, 'transform="translate(2 5)"')}
  ${eye(66, 76)}${blush(82, 96)}`);

// ---------- forest ----------
const kuckuck = svg('kuckuck', 'Kuckuck', `
  ${stroke('M30 176 Q120 164 214 178', '#8a6540', 11)}${el(196, 164, 16, 8, '#7fb56a', 'transform="rotate(-28 196 164)"')}${el(44, 164, 14, 7, '#7fb56a', 'transform="rotate(24 44 164)"')}
  ${fill('M148 122 L226 146 L220 160 L138 146 Z', '#5c6b78')}${[176, 194, 210].map((x, k) => `<circle cx="${x}" cy="${141 + k * 5}" r="3.6" fill="#fff"/>`).join('')}
  ${el(118, 122, 46, 36, '#8496a6')}${fill('M80 126 Q106 168 146 146 Q132 124 92 112 Z', WHITE)}${[130, 139, 148].map((y, k) => stroke(`M${88 + k * 8} ${y} Q${108 + k * 5} ${y + 7} ${132} ${y + 2}`, '#5c6b78', 3)).join('')}
  ${fill('M112 98 Q168 96 186 136 Q140 144 112 122 Z', '#66788a')}
  ${stroke('M106 156 L104 170 M126 156 L126 170', '#e8b33a', 6)}
  ${el(82, 84, 31, 28, '#8496a6')}${fill('M56 74 L24 68 L54 84 Z', '#4a4438')}${fill('M54 85 L30 94 L60 95 Z', '#e8b33a')}
  <circle cx="76" cy="78" r="9.500" fill="#f2c230"/>${eye(76, 78, 5.500)}${blush(92, 96)}
  <text x="6" y="46" font-size="30" fill="#c0762a">♪</text><text x="30" y="30" font-size="22" fill="#c0762a">♫</text>`);
const cat = (id: string, label: string, c: string, far: string, extra: { back: string; mid: string; front: string; muzzle?: string }) =>
  svg(id, label, quad({ c, far, belly: '#f1e2c6', muzzle: extra.muzzle ?? '#fbf1dd', nose: '#c9705f', ...extra, head: [72, 84, 36] }));
const whiskers = stroke('M32 104 L12 100 M32 110 L14 114 M62 110 L80 116', '#fff', 2.2);
const wildkatze = cat('wildkatze', 'Wildkatze', '#b39a78', '#8d7658', {
  back: `${stroke('M204 120 C234 118 232 78 214 58', '#a78d6a', 27)}${stroke('M226 104 L212 98 M229 84 L212 84', '#3f3428', 7)}${stroke('M216 62 L213 57', '#3f3428', 27)}`,
  mid: stroke('M112 94 Q118 106 114 118 M134 88 Q140 104 135 120 M158 88 Q164 104 159 120 M180 94 Q186 108 181 120', '#6b563e', 6),
  front: `${pointEar(50, 58, '#b39a78', '#e9c2ac', 26)}${pointEar(94, 58, '#8d7658', '#e9c2ac', 26)}${stroke('M66 52 L68 66 M76 51 L77 65 M58 56 L62 66', '#6b563e', 4)}${whiskers}`,
});
const luchs = cat('luchs', 'Luchs', '#d79c5b', '#b57f43', {
  back: `${stroke('M206 112 L222 100', '#d79c5b', 19)}${stroke('M221 101 L226 97', INK, 19)}`,
  mid: [[112, 102], [132, 96], [152, 100], [172, 98], [190, 110], [122, 118], [142, 114], [164, 116], [182, 128]].map(([x, y]) => el(x, y, 5, 4, '#7c5127')).join(''),
  front: `${fill('M44 100 L36 128 L58 118 Z', '#fbf1dd')}${fill('M92 104 L104 130 L78 118 Z', '#fbf1dd')}${pointEar(50, 56, '#d79c5b', '#f7dcbc', 30)}${pointEar(94, 56, '#b57f43', '#f7dcbc', 30)}${stroke('M50 28 L46 8 M94 28 L99 8', INK, 5.500)}${whiskers}`,
});
const hamster = svg('hamster', 'Feldhamster', `
  ${el(174, 176, 9, 7, '#f0b7a8')}${el(126, 140, 58, 48, '#c98a4b')}${fill('M74 148 Q78 190 126 189 Q168 189 176 160 Q128 178 74 148 Z', '#33291f')}
  ${el(92, 187, 16, 7, '#f0b7a8')}${el(148, 187, 16, 7, '#f0b7a8')}
  ${roundEar(64, 46, '#a86f38', '#f0b7a8', 14)}${roundEar(130, 46, '#a86f38', '#f0b7a8', 14)}
  ${el(96, 82, 46, 40, '#c98a4b')}${el(58, 100, 25, 21, WHITE)}${el(122, 102, 27, 22, WHITE)}${el(88, 98, 20, 15, WHITE)}
  ${el(84, 88, 6, 4.500, '#c9705f')}${smile(84, 97, 7)}${eye(68, 74)}${eye(106, 74)}
  ${stroke('M72 138 L88 130 M118 138 L100 130', '#f0b7a8', 10)}${stroke('M94 150 L94 112', '#d9a520', 3.500)}${[116, 124, 132].map((y) => el(88, y, 5, 3.500, '#f2c230', `transform="rotate(35 88 ${y})"`) + el(100, y, 5, 3.500, '#f2c230', `transform="rotate(-35 100 ${y})"`)).join('')}`);

// ---------- east ----------
const wolf = svg('wolf', 'Wolf', quad({
  c: '#8d9297', far: '#6d7277', belly: '#e8e4da', muzzle: '#f3efe6', head: [72, 88, 35],
  back: `${stroke('M202 116 Q234 124 226 160', '#7d8287', 23)}${stroke('M228 152 L226 164', '#4d5054', 21)}`,
  mid: fill('M96 100 Q140 78 206 108 Q196 88 146 85 Q110 86 96 100 Z', '#5c6065'),
  front: `${pointEar(56, 62, '#8d9297', '#e2b9a8', 32)}${pointEar(94, 62, '#6d7277', '#e2b9a8', 32)}${fill('M98 78 L118 98 L104 100 L110 116 L92 112 Z', '#e8e4da')}${fill('M62 60 Q72 74 84 60 Q74 54 62 60 Z', '#5c6065')}`,
}));
const biber = svg('biber', 'Biber', `
  ${el(200, 174, 38, 13, '#4d3a2c')}${stroke('M176 170 L220 180 M178 180 L218 168 M196 162 L200 186', '#6d5440', 2.4)}
  ${el(136, 142, 54, 47, '#8a5a35')}${el(118, 154, 34, 31, '#b98555')}${el(112, 188, 20, 7, '#4d3a2c')}${el(160, 188, 20, 7, '#4d3a2c')}
  ${roundEar(68, 52, '#6f4627', '#b98555', 10)}${roundEar(122, 52, '#6f4627', '#b98555', 10)}
  ${el(94, 82, 42, 37, '#8a5a35')}${el(74, 98, 25, 18, '#c99a6b')}${el(68, 87, 9, 6.500, INK)}
  <rect x="62" y="106" width="8" height="15" rx="2" fill="#f0912e"/><rect x="71" y="106" width="8" height="15" rx="2" fill="#f0912e"/>
  ${eye(78, 72)}${eye(110, 74)}${blush(118, 94)}
  ${stroke('M34 158 L108 136', '#a9713f', 13)}${stroke('M36 157 L44 155', '#f1dcb4', 12)}${stroke('M100 134 L82 144 M142 134 Q124 152 104 144', '#6f4627', 11)}`);
const weissstorch = svg('storch', 'Weißstorch', `
  ${birdLegs([120, 142], 134, '#d9482f', 6)}
  ${fill('M98 104 Q132 64 186 92 L216 118 L176 130 Q120 146 98 104 Z', '#fff', 'stroke="#d8cfb8" stroke-width="2"')}${fill('M136 104 L222 118 L206 128 L190 130 L172 132 Q146 126 136 104 Z', '#2f2a26')}
  ${stroke('M108 104 C82 92 96 70 86 50', '#d8cfb8', 24)}${stroke('M108 104 C82 92 96 70 86 50', '#fff', 20)}
  ${el(80, 42, 22, 19, '#fff', 'stroke="#d8cfb8" stroke-width="2"')}${fill('M62 36 L4 66 L64 52 Z', '#d9482f')}${stroke('M70 40 L82 40', INK, 7)}${eye(77, 39, 5)}`);
const baer = svg('baer', 'Bär', quad({
  c: '#8a5c38', far: '#6d4729', belly: '#a87a50', muzzle: '#d9b48a', legW: 25, body: [146, 122, 70, 47], head: [72, 84, 41], foot: '#5a3a20',
  back: `<circle cx="214" cy="106" r="9" fill="#6d4729"/>`,
  front: `${roundEar(46, 50, '#8a5c38', '#d9b48a', 14)}${roundEar(100, 50, '#8a5c38', '#d9b48a', 14)}`,
}));

// ---------- water and sea ----------
const lachs = svg('lachs', 'Lachs', `
  ${stroke('M10 178 Q34 164 58 178 T106 178 T154 178 T202 178 T236 172', '#4a9fd8', 9)}${stroke('M46 190 Q70 180 94 190 T142 190 T190 190', '#8cc8e4', 6)}
  <g transform="rotate(24 120 96)">
  ${fill('M178 92 L228 58 L216 96 L228 132 L178 104 Z', '#c9705f')}${fill('M108 56 L136 30 L148 60 Z', '#c9705f')}${fill('M112 128 L128 152 L142 124 Z', '#c9705f')}
  ${fill('M16 98 Q60 44 128 54 Q172 62 196 98 Q172 128 128 134 Q60 144 16 98 Z', '#e98f7a')}${fill('M22 104 Q70 132 128 130 Q170 126 192 102 Q168 142 118 138 Q56 142 22 104 Z', '#fbe3d2')}
  ${[[96, 72], [116, 68], [136, 74], [106, 86], [128, 88], [152, 84], [164, 94]].map(([x, y]) => el(x, y, 4, 4, '#8f4d42')).join('')}
  ${stroke('M72 64 Q84 96 70 126', '#c9705f', 4)}${eye(48, 84, 7)}${smile(30, 104, 8)}</g>
  <circle cx="28" cy="42" r="6" fill="#8cc8e4"/><circle cx="44" cy="24" r="4" fill="#8cc8e4"/><circle cx="208" cy="152" r="5" fill="#8cc8e4"/>`);
const seal = (id: string, label: string, c: string, d: string, belly: string, spots: string, snout: string) => svg(id, label, `
  ${el(120, 184, 108, 11, '#efdca8')}
  ${fill('M186 154 L230 128 L226 152 L236 170 L190 176 Z', d)}
  ${fill('M44 104 C48 150 74 182 122 182 C168 182 200 178 206 160 C176 152 150 140 126 112 C112 94 98 78 84 72 Z', c)}${fill('M56 130 C64 158 88 178 122 180 C110 160 92 146 84 122 Z', belly)}
  ${fill('M104 148 Q92 178 70 182 Q104 192 132 168 Z', d)}${spots}
  ${el(76, 76, 41, 37, c)}${el(56, 90, 23, 17, snout)}${el(48, 81, 8, 6, INK)}${smile(53, 95, 7)}
  ${eye(62, 68, 7.500)}${eye(96, 70, 7.500)}${blush(98, 90)}${stroke('M40 94 L20 90 M40 99 L22 104 M70 96 L90 100', INK, 1.8)}`);
const seehund = seal('seehund', 'Seehund', '#9aa3a8', '#7c868c', '#d5dadb', [[128, 140], [150, 156], [112, 124], [170, 166], [140, 168], [100, 56], [84, 46]].map(([x, y]) => el(x, y, 5.500, 4, '#646e74')).join(''), '#e4e8e8');
const kegelrobbe = seal('kegelrobbe', 'Kegelrobben-Baby', '#f4ead0', '#dccfae', '#fffaf0', stroke('M130 136 l7 7 M150 154 l7 6 M112 118 l6 8 M66 46 l4 -6 M80 42 l2 -7 M94 46 l5 -5', '#d2c4a0', 3), '#fffdf6');
const schweinswal = svg('schweinswal', 'Schweinswal', `
  ${fill('M176 96 L226 58 L222 92 L238 118 L182 118 Z', '#4c5a66')}${fill('M112 60 L140 34 L148 68 Z', '#4c5a66')}
  ${fill('M14 104 C16 62 62 50 110 54 C160 58 184 84 204 104 C176 140 128 152 84 148 C40 146 12 134 14 104 Z', '#5f7180')}${fill('M18 118 C48 134 100 128 158 130 C130 148 100 150 78 148 C42 146 22 136 18 118 Z', '#f3efe6')}
  ${fill('M84 126 Q92 158 118 164 Q118 142 106 124 Z', '#4c5a66')}${eye(48, 96, 7)}${stroke('M20 116 Q34 124 50 114', INK, 3)}${blush(62, 112)}
  ${stroke('M8 184 Q32 170 56 184 T104 184 T152 184 T200 184 T236 178', '#4a9fd8', 9)}${stroke('M66 42 Q62 24 48 22 M70 42 Q74 22 88 22', '#8cc8e4', 6)}`);
const hering = svg('hering', 'Heringe', [[0, 0, 1], [62, 58, 0.86], [-8, 100, 0.8]].map(([x, y, k]) => `<g transform="translate(${x + 10} ${y}) scale(${k})">
  ${fill('M128 44 L170 20 L160 46 L172 72 Z', '#5c86a8')}${fill('M6 46 Q48 10 98 22 Q126 30 142 46 Q116 72 78 74 Q36 76 6 46 Z', '#c8d9e4')}${fill('M6 46 Q48 10 98 22 Q126 30 142 46 Q100 32 60 34 Q30 36 6 46 Z', '#4f7fa6')}${fill('M70 22 L88 6 L94 24 Z', '#4f7fa6')}
  ${stroke('M46 36 Q54 50 46 64', '#8fb0c6', 3)}${eye(28, 44, 6)}${smile(14, 53, 5)}</g>`).join(''));

// ---------- plains, birds ----------
const kranich = svg('kranich', 'Kranich', `
  ${birdLegs([124, 146], 122, '#4d4a46', 6)}
  ${fill('M100 96 Q136 58 188 84 Q226 98 222 142 Q208 122 196 142 Q190 118 176 128 Q120 132 100 96 Z', '#a9b1b8')}${fill('M176 92 Q222 98 222 142 Q210 124 198 140 Q192 112 176 92 Z', '#5a6167')}
  ${stroke('M112 98 C84 88 100 60 86 40', '#4d4a46', 17)}${stroke('M100 74 C96 62 98 54 90 42', '#fff', 6)}
  ${el(80, 34, 20, 16, '#4d4a46')}${fill('M68 22 Q82 12 94 24 Q82 26 68 22 Z', '#d9482f')}${fill('M62 30 L12 42 L64 42 Z', '#c9b28d')}<circle cx="76" cy="32" r="6" fill="#e8b33a"/>${eye(76, 32, 4)}`);
const waldrapp = svg('waldrapp', 'Waldrapp', `
  ${birdLegs([118, 140], 140, '#c9604f', 6)}
  ${fill('M88 112 Q118 72 172 90 L222 134 L172 142 Q112 158 88 112 Z', '#2f3b3a')}${fill('M120 98 Q168 90 214 130 Q160 138 124 122 Z', '#3f6b5c')}${stroke('M140 108 Q172 108 198 126', '#8a5f9c', 6)}
  ${stroke('M102 108 C84 94 98 74 88 60', '#2f3b3a', 24)}
  ${fill('M84 34 Q122 30 136 62 Q124 56 120 66 Q112 58 108 74 Q98 66 90 70 Z', '#2f3b3a')}
  ${el(78, 50, 25, 22, '#d98a78')}${stroke('M58 52 Q22 58 16 98', '#c9604f', 10)}${eye(74, 46, 5.500)}${blush(86, 60)}`);
const igel = svg('igel', 'Hase und Igel', `
  <g>${fill('M34 64 Q22 14 36 6 Q52 14 50 62 Z', '#b98a5b')}${fill('M58 60 Q62 12 78 8 Q90 22 74 66 Z', '#b98a5b')}${fill('M38 56 Q32 24 38 18 Q46 26 46 56 Z', '#f0c9b4')}
  ${el(62, 142, 34, 44, '#b98a5b')}${el(56, 150, 20, 30, '#f1e2c6')}${el(42, 186, 18, 7, '#9a6f43')}${el(80, 186, 18, 7, '#9a6f43')}${el(56, 84, 31, 29, '#b98a5b')}${el(46, 96, 17, 13, '#f1e2c6')}${el(40, 90, 5, 4, '#c9705f')}${smile(44, 99, 5)}${eye(42, 78, 5.500)}${eye(66, 78, 5.500)}</g>
  ${fill('M126 186 L118 166 L128 160 L122 142 L136 138 L134 118 L150 120 L154 102 L168 110 L178 96 L188 110 L202 104 L206 122 L222 122 L220 140 L234 146 L226 160 L236 172 L226 186 Z', '#6b5138')}
  ${el(158, 160, 36, 28, '#e2c193')}${fill('M128 154 L106 164 L130 172 Z', '#e2c193')}${el(107, 164, 6, 5, INK)}${eye(144, 152, 6)}${smile(132, 173, 6)}${blush(160, 168)}${el(148, 187, 13, 6, '#8a6844')}${el(194, 187, 13, 6, '#8a6844')}`);
const heidschnucke = svg('heidschnucke', 'Heidschnucke', `
  ${[104, 130, 166, 190].map((x) => leg(x, 134, '#2f2a26', 13)).join('')}
  ${[[104, 116, 26], [128, 96, 28], [156, 92, 29], [184, 104, 27], [194, 128, 24], [168, 140, 28], [134, 142, 28], [108, 136, 22], [150, 118, 36]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#c3c0ba"/>`).join('')}
  ${stroke('M116 116 q10 10 20 0 M146 104 q10 10 20 0 M158 130 q10 10 20 0 M126 136 q9 9 18 0', '#a29e96', 3.6)}
  ${el(74, 98, 25, 33, '#2f2a26', 'transform="rotate(18 74 98)"')}${el(104, 96, 14, 7, '#2f2a26', 'transform="rotate(20 104 96)"')}
  ${stroke('M84 70 C116 40 138 76 112 90 Q100 94 98 82', '#d8c49c', 11)}${stroke('M76 68 C52 36 24 66 44 84', '#c9b286', 11)}
  <circle cx="68" cy="90" r="8.500" fill="#fff"/>${eye(68, 90, 5.500)}${el(58, 122, 8, 5, '#6b645b')}${el(30, 182, 5, 5, '#b06bb0')}${el(44, 178, 5, 5, '#c98bc9')}${el(18, 176, 5, 5, '#c98bc9')}${stroke('M18 190 L18 180 M30 190 L30 184 M44 190 L44 182', '#6f8f4f', 3)}`);
const horse = (id: string, label: string, c: string, far: string, mane: string) => svg(id, label, quad({
  c, far, muzzle: '#e2c9a8', head: [62, 72, 26], body: [148, 118, 58, 34], legW: 15, foot: '#3b3326',
  back: stroke('M204 104 Q232 120 220 164', mane, 17),
  mid: `${fill('M92 124 L66 62 L96 54 L142 98 Z', c)}${stroke('M88 48 Q104 74 128 92', mane, 17)}`,
  front: `${pointEar(74, 48, c, '#e9c2ac', 22)}${stroke('M66 44 Q58 52 60 62', mane, 9)}${el(44, 88, 15, 13, '#e2c9a8')}${el(38, 84, 3, 2.500, INK)}${smile(42, 94, 5)}`,
}));
const wildpferd = horse('wildpferd', 'Wildpferd', '#b39270', '#957656', '#4a3a2c');
const roessle = horse('roessle', 'Stuttgarter Rössle', '#57504a', '#413b36', '#211d19');
const wisent = svg('wisent', 'Wisent', `
  ${stroke('M212 112 Q226 130 218 154', '#4d3422', 8)}${leg(122, 130, '#4d3422', 21)}${leg(180, 130, '#4d3422', 19)}
  ${fill('M66 120 C70 50 120 34 150 58 C190 66 220 88 214 132 C196 154 120 162 92 152 Z', '#7d5434')}${leg(102, 140, '#5e3d25', 22, '#33241a')}${leg(200, 132, '#7d5434', 19, '#33241a')}
  ${fill('M50 96 Q40 154 72 164 Q104 160 106 104 Z', '#4d3422')}${el(74, 92, 38, 37, '#5e3d25')}${fill('M40 82 Q50 44 80 50 Q108 50 108 78 Q92 62 76 72 Q56 64 40 82 Z', '#3f2a1b')}
  ${stroke('M44 68 Q28 60 34 40 M104 66 Q122 58 116 38', '#e8dcc0', 10)}${el(58, 116, 21, 14, '#a88763')}${el(50, 110, 5, 4, INK)}${el(66, 110, 5, 4, INK)}${smile(58, 121, 6)}${eye(56, 88)}${eye(88, 90)}`);

// ---------- stories and towns ----------
const elefant = svg('elefant', 'Elefant Abul Abbas', `
  ${stroke('M216 100 Q230 124 222 144', '#7d8790', 7)}${leg(124, 130, '#7d8790', 27, '#6b747c')}${leg(178, 130, '#7d8790', 27, '#6b747c')}
  ${el(156, 108, 64, 50, '#9aa5ad')}${leg(104, 134, '#9aa5ad', 28, '#7d8790')}${leg(200, 130, '#9aa5ad', 28, '#7d8790')}
  ${fill('M122 62 Q156 50 192 64 L198 112 Q158 122 116 110 Z', '#c0453a')}${stroke('M117 110 Q158 122 198 112', '#f0c040', 6)}${[132, 156, 180].map((x) => `<circle cx="${x}" cy="86" r="6" fill="#f0c040"/>`).join('')}
  ${stroke('M52 96 C34 124 42 156 26 166 Q16 170 14 158', '#9aa5ad', 20)}${el(78, 78, 43, 41, '#9aa5ad')}
  ${fill('M86 58 Q132 36 134 82 Q130 122 92 108 Z', '#838d95')}${fill('M94 68 Q122 56 122 84 Q118 106 96 98 Z', '#d9b3ab')}
  ${stroke('M60 110 Q54 126 40 126', '#fff6dd', 9)}${fill('M50 44 Q78 26 106 44 Q78 50 50 44 Z', '#c0453a')}<circle cx="78" cy="42" r="5" fill="#f0c040"/>${eye(62, 74)}${blush(68, 94)}`);
const nashorn = svg('nashorn', 'Geflügeltes Nashorn', quad({
  c: '#4f93c9', far: '#3a78ab', muzzle: '#7fb5de', legW: 25, body: [150, 122, 66, 45], head: [74, 102, 37], foot: '#2f648f',
  back: stroke('M212 106 Q228 112 224 128', '#3a78ab', 8),
  mid: `${fill('M132 92 C128 44 166 14 214 10 L204 28 L218 36 L198 48 L206 60 L184 66 L186 82 L160 98 Z', '#fffaf0', 'stroke="#cfc3a4" stroke-width="3" stroke-linejoin="round"')}${stroke('M150 78 Q164 48 190 34 M160 84 Q174 64 190 56', '#cfc3a4', 3)}`,
  front: `${fill('M28 104 Q16 70 24 52 Q44 72 50 94 Z', '#fff3d6', 'stroke="#d8c49c" stroke-width="2"')}${fill('M52 80 Q50 64 56 56 Q66 66 68 74 Z', '#fff3d6', 'stroke="#d8c49c" stroke-width="2"')}${pointEar(98, 74, '#4f93c9', '#a8d0ee', 24)}`,
}));
const loewe = svg('loewe', 'Braunschweiger Löwe', quad({
  c: '#b98a3c', far: '#97702c', muzzle: '#d9b062', head: [74, 84, 30], foot: '#7a5a22',
  back: `${stroke('M208 116 Q236 110 226 74', '#b98a3c', 9)}${el(224, 66, 11, 14, '#7a5a22')}`,
  mid: Array.from({ length: 12 }, (_, k) => { const a = (k / 12) * Math.PI * 2; return el(78 + Math.cos(a) * 34, 86 + Math.sin(a) * 34, 17, 17, '#8f6826'); }).join('') + stroke('M106 92 q8 6 4 14 M58 124 q8 4 14 0', '#6f4f18', 3),
  front: `${roundEar(56, 56, '#b98a3c', '#7a5a22', 10)}${roundEar(94, 56, '#b98a3c', '#7a5a22', 10)}`,
}));
const musikanten = svg('musikanten', 'Bremer Stadtmusikanten', `
  ${stroke('M206 122 Q220 140 212 158', '#6d7277', 6)}${leg(112, 150, '#7d8287', 13)}${leg(182, 150, '#7d8287', 13)}${el(148, 140, 62, 26, '#a3a8ac')}${leg(100, 146, '#a3a8ac', 13)}${leg(196, 146, '#a3a8ac', 13)}
  ${fill('M84 142 L66 116 L92 106 L118 126 Z', '#a3a8ac')}${fill('M74 104 Q64 78 72 72 Q84 80 86 102 Z', '#a3a8ac')}${fill('M88 104 Q88 78 98 74 Q106 84 98 106 Z', '#8d9297')}${el(66, 124, 27, 16, '#a3a8ac', 'transform="rotate(-18 66 124)"')}${el(48, 132, 13, 11, '#ece7db')}${eye(68, 116, 4.500)}${smile(46, 137, 5)}
  ${el(152, 100, 40, 17, '#a5703f')}${el(114, 88, 17, 15, '#a5703f')}${el(101, 93, 10, 7, '#e2c193')}${el(94, 90, 3.500, 3, INK)}${el(124, 90, 6, 12, '#7c5127')}${eye(110, 85, 4)}${stroke('M190 96 Q204 88 200 78', '#a5703f', 6)}
  ${el(156, 69, 28, 13, '#4d4a46')}${el(130, 59, 13, 12, '#4d4a46')}${pointEar(123, 52, '#4d4a46', '#d98a78', 12)}${pointEar(138, 52, '#4d4a46', '#d98a78', 12)}<circle cx="126" cy="59" r="4" fill="#cfe07a"/>${eye(126, 59, 2.600)}${stroke('M182 66 Q200 58 194 44', '#4d4a46', 6)}
  ${fill('M166 32 Q190 8 196 26 Q200 38 178 48 Z', '#2f7a68')}${el(160, 38, 19, 15, '#d9793a')}${el(146, 22, 10, 11, '#e8a04a')}${fill('M138 12 q3 -9 7 -2 q4 -9 7 0 q6 -5 5 5 Z', '#d9482f')}${fill('M138 21 L126 25 L139 28 Z', '#f2c230')}${el(142, 34, 3.500, 6, '#d9482f')}${eye(145, 20, 3)}`);

export const ANIMAL_SVG: Record<string, string> = {
  steinbock, murmeltier, steinadler, seeadler, urvogel, mammut, kuckuck, wildkatze, luchs, hamster, wolf, biber, storch: weissstorch, baer,
  lachs, seehund, kegelrobbe, schweinswal, hering, kranich, waldrapp, igel, heidschnucke, wildpferd, roessle, wisent, elefant, nashorn, loewe, musikanten,
};
