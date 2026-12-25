// Druidens, munkens, paladinens och warlockens vapen, byggda av klossar: gren, slangbella, nävar, bostav, hammare, sköld, klot och piska.
const W = '#5b3a22', T = '#7a5029', K = '#1d1a22', G = '#e8b648', V = '#ffffff';
export const NAT3 = {
  gren: { w: 15, h: 38, d: 9, p: [7.5, 11, 4.5], u: 'x' }, slunga: { w: 15, h: 22, d: 5, p: [7.5, 3, 2.5], u: 'x' }, nave: { w: 9, h: 12, d: 9, p: [4.5, 7, 4.5], u: 'x' }, bostav: { w: 7, h: 48, d: 7, p: [3.5, 23, 3.5], u: 'x' },
  hammare: { w: 17, h: 38, d: 11, p: [8.5, 7, 5.5], u: 'x' }, skold: { w: 17, h: 21, d: 5, p: [8.5, 10.5, 0], u: 'x' }, orb: { w: 13, h: 15, d: 13, p: [6.5, 3, 6.5], u: 'x' }, piska: { w: 7, h: 26, d: 15, p: [3.5, 5, 3.5], u: 'z' },
};
const kristaller = (v, L, a) => { for (const [x, y, z, h] of L) { v.box(x, y, z, 1, h, 1, a); v.set(x, y + h, z, V); } };
const skiva = (v, f, z, d, c) => { for (let x = 0; x < v.w; x++) for (let y = 0; y < v.h; y++) if (f(x, y)) v.box(x, y, z, 1, 1, d, typeof c === 'function' ? c(x, y) : c); };
export const BASE3 = {
  gren: (v, f, a, b) => { // en levande gren: skaftet är krokigt och något växer alltid i toppen
    for (let y = 0; y < 26; y++) { const x = 7 + Math.round(Math.sin(y * .31) * .9); v.box(x, y, 4, 1, 1, 1, W, .14); if (y % 7 === 3) v.box(x + (y % 2 ? 1 : -1), y, 4, 1, 2, 1, T); } v.box(6, 9, 3, 3, 4, 3, T);
    if (f === 0) { for (const [x, y] of [[5, 25], [9, 26], [4, 28], [10, 29], [7, 29]]) { v.box(x, y, 4, 1, 4, 1, T); v.box(x - 1, y + 3, 3, 3, 2, 3, a, .1); } }
    else if (f === 1) { for (let i = 0; i < 26; i++) { const q = i * .5; v.box(Math.round(7 + Math.sin(q) * 2.6), 12 + i * .9 | 0, Math.round(4 + Math.cos(q) * 2.6), 1, 1, 1, i % 3 ? a : b); } for (const [x, y] of [[4, 16], [10, 21], [5, 27], [9, 32]]) v.box(x, y, 4, 1, 1, 1, V); v.box(6, 32, 3, 3, 3, 3, a); }
    else if (f === 2) { v.box(6, 26, 3, 3, 5, 3, '#f0e2c8'); v.ball(7.5, 31, 4.5, 6, 4.4, 4.4, a, .06); v.box(0, 26, 0, 15, 5, 9, null); v.box(6, 26, 3, 3, 5, 3, '#f0e2c8'); for (const [x, y, z] of [[3, 33, 6], [10, 33, 5], [6, 35, 4], [8, 32, 8]]) v.box(x, y, z, 2, 1, 1, b); }
    else if (f === 3) { for (const s of [-1, 1]) for (let i = 0; i < 11; i++) v.box(7 + s * Math.round(Math.sin(i * .27) * 6), 25 + i, 4, 1, 2, 1, i > 8 ? b : a); v.ball(7.5, 27, 4.5, 2.4, 2.4, 2.4, b); }
    else if (f === 4) { v.ball(7.5, 29, 4.5, 4.4, 5.6, 4, a, .08); v.box(7, 24, 3, 1, 11, 3, b); v.box(5, 34, 3, 5, 1, 3, T); v.box(7, 35, 4, 1, 3, 1, T); v.ball(7.5, 28, 7.6, 1.6, 2, 1.4, '#fff6a8'); v.glow('#fff6a8'); }
    else { kristaller(v, [[7, 25, 4, 10], [6, 25, 4, 7], [8, 25, 4, 8], [7, 25, 3, 6], [7, 25, 5, 6], [5, 26, 4, 3], [9, 26, 5, 4]], a); v.box(5, 23, 3, 5, 3, 3, T); }
  },
  slunga: (v, f, a, b) => { // slangbella: skaft, klyka och gummiband
    v.box(6, 0, 1, 3, 9, 3, f === 2 ? '#f0ece0' : W, .1); v.box(6, 2, 1, 3, 1, 3, b); v.box(6, 6, 1, 3, 1, 3, b); const arm = (dx, y0, y1, c, r = 0) => { for (let i = 0; i <= y1 - y0; i++) { const q = i / (y1 - y0), x = 7 + dx * Math.sin(q * 1.5); v.box(Math.round(x) - r, y0 + i, 2, 1 + r * 2, 2, 1, c); } }, band = (x0, x1, y) => { for (let x = x0; x <= x1; x++) v.set(x, y - Math.round(2.6 * Math.sin((x - x0) / (x1 - x0) * 3.14)), 3, '#e8404a'); v.box(6, y - 4, 3, 3, 2, 1, K); };
    if (f === 0) { arm(-5, 8, 18, W, 0); arm(5, 8, 18, W, 0); v.box(1, 17, 1, 3, 2, 3, a); v.box(11, 17, 1, 3, 2, 3, a); band(3, 11, 19); }
    else if (f === 1) { arm(-5, 8, 18, a, 1); arm(5, 8, 18, a, 1); v.box(1, 18, 1, 3, 2, 3, b); v.box(11, 18, 1, 3, 2, 3, b); band(3, 11, 20); }
    else if (f === 2) { arm(-5, 8, 17, '#f0ece0', 1); arm(5, 8, 17, '#f0ece0', 1); for (const [x, y] of [[4, 11], [10, 13], [2, 15], [12, 16]]) v.box(x, y, 1, 2, 1, 3, K); v.box(1, 18, 1, 3, 2, 3, a); v.box(11, 18, 1, 3, 2, 3, a); band(3, 11, 20); }
    else if (f === 3) { arm(-6, 8, 19, a, 1); arm(6, 8, 19, a, 1); v.box(1, 19, 2, 1, 2, 1, b); v.box(13, 19, 2, 1, 2, 1, b); v.ball(7.5, 9, 2.5, 2.4, 2, 2, b); band(2, 12, 18); }
    else if (f === 4) { arm(-6, 8, 19, a, 0); arm(6, 8, 19, a, 0); arm(-3, 8, 16, b, 0); arm(3, 8, 16, b, 0); v.box(0, 18, 1, 3, 2, 3, G); v.box(12, 18, 1, 3, 2, 3, G); band(2, 12, 19); band(5, 9, 17); }
    else { arm(-5, 8, 15, a, 1); arm(5, 8, 15, a, 1); kristaller(v, [[2, 15, 2, 5], [3, 15, 2, 3], [1, 15, 2, 3], [12, 15, 2, 5], [11, 15, 2, 3], [13, 15, 2, 3]], a); band(3, 11, 17); }
  },
  nave: (v, f, a, b) => { // sitter runt handen. y neråt är knogarna
    v.box(2, 8, 2, 5, 3, 5, b, .06); v.box(1, 3, 1, 7, 5, 7, a, .06);
    if (f === 0) for (let y = 2; y < 11; y += 2) v.box(1, y, 1, 7, 1, 7, V); else if (f === 1) { v.ball(4.5, 4.5, 4.5, 4.4, 4.2, 4.4, a, .04); v.box(1, 9, 1, 7, 1, 7, V); }
    else if (f === 2) { v.box(1, 1, 1, 7, 3, 7, b); for (const x of [1, 3, 5, 7]) for (const z of [2, 5]) v.box(x, 0, z, 1, 2, 2, a); }
    else if (f === 3) { v.box(0, 2, 0, 9, 6, 9, a, .14); for (const x of [1, 4, 7]) v.box(x, 0, 7, 1, 3, 1, V); v.box(3, 1, 2, 3, 1, 3, '#f0b0a0'); }
    else if (f === 4) { for (const x of [1, 4, 7]) { v.box(x, 0, 6, 1, 4, 2, b); v.set(x, 0, 8, V); v.box(x, 1, 8, 1, 2, 1, b); } for (let y = 4; y < 12; y += 2) v.box(1, y, 0, 7, 1, 1, b); }
    else kristaller(v, [[1, 0, 1, 3], [7, 0, 2, 3], [4, 0, 7, 4], [2, 0, 6, 3], [6, 0, 5, 4], [0, 4, 4, 4], [8, 5, 3, 4]], a);
  },
  bostav: (v, f, a, b) => { // lika lång åt båda håll
    const x = 3; v.box(x, 0, 3, 1, 47, 1, W, .1); v.box(x - 1, 19, 2, 3, 8, 3, T); const topp = fn => { for (const s of [0, 1]) fn((y, h) => s ? 47 - y - h : y, s); };
    if (f === 0) topp(Y => { v.box(x - 1, Y(0, 3), 2, 3, 3, 3, a); }); else if (f === 1) { v.box(x - 1, 0, 2, 3, 47, 3, '#b8d06a', .06); for (let y = 4; y < 46; y += 7) v.box(x - 1, y, 2, 3, 1, 3, '#7a9a3a'); topp(Y => v.box(x - 1, Y(0, 2), 2, 3, 2, 3, a)); }
    else if (f === 2) topp(Y => { v.box(x - 1, Y(0, 9), 2, 3, 9, 3, a); v.box(x - 2, Y(2, 2), 1, 5, 2, 5, b); v.box(x - 2, Y(6, 1), 1, 5, 1, 5, b); }); else if (f === 3) topp(Y => { skiva(v, (i, j) => { const d = Math.hypot(i - 3, j - Y(3, 1)); return d < 3.8 && d > 1.8; }, 3, 1, a); v.box(0, Y(3, 1), 3, 1, 1, 1, b); v.box(6, Y(3, 1), 3, 1, 1, 1, b); v.box(x, Y(7, 3), 2, 1, 3, 3, b); });
    else if (f === 4) { topp((Y, s) => { v.box(x - 1, Y(0, 6), 1, 3, 6, 4, a); v.box(x - 1, Y(4, 2), 5, 1, 1, 1, V); v.box(x + 1, Y(4, 2), 5, 1, 1, 1, V); v.box(x - 2, Y(5, 2), 1, 1, 2, 1, b); v.box(x + 2, Y(5, 2), 1, 1, 2, 1, b); }); for (let i = 0; i < 24; i++) v.box(Math.round(3 + Math.sin(i * .8) * 1.4), 7 + (i * 1.4 | 0), Math.round(3 + Math.cos(i * .8) * 1.4), 1, 1, 1, i % 3 ? a : b); }
    else topp((Y, s) => { for (const [i, z, h] of [[3, 3, 9], [2, 3, 6], [4, 3, 6], [3, 2, 5], [3, 4, 7]]) { v.box(i, Y(0, h), z, 1, h, 1, a); v.set(i, s ? 46 : 0, z, V); } v.box(1, Y(8, 2), 1, 5, 2, 5, b); });
  },
  hammare: (v, f, a, b) => {
    v.box(8, 0, 5, 1, 27, 1, W, .1); v.box(7, 4, 4, 3, 8, 3, T); v.box(7, 0, 4, 3, 2, 3, b); const Y = 25;
    if (f === 0) { v.box(2, Y, 2, 13, 9, 7, a, .1); v.box(2, Y, 2, 13, 1, 7, b); v.box(7, Y - 1, 4, 3, 1, 3, b); for (const y of [Y + 2, Y + 6]) v.box(6, y, 1, 5, 1, 9, T); }
    else if (f === 1) { v.box(3, Y + 1, 3, 11, 6, 5, a, .05); v.box(1, Y, 2, 3, 8, 7, b); v.box(13, Y, 2, 3, 8, 7, b); v.box(0, Y + 1, 3, 1, 6, 5, V); v.box(16, Y + 1, 3, 1, 6, 5, V); v.box(7, Y + 7, 4, 3, 3, 3, G); }
    else if (f === 2) { for (let j = 0; j < 11; j++) { const r = 3 + (j < 2 ? 2.6 : j < 6 ? 1.6 : j < 9 ? 1 : 0); for (let x = 0; x < 17; x++) for (let z = 0; z < 11; z++) if (Math.hypot(x - 8, z - 5) < r) v.set(x, Y - 1 + j, z, j === 1 || j === 8 ? b : a); } v.box(7, Y + 10, 4, 3, 2, 3, b); v.box(7, Y - 2, 4, 3, 1, 3, K); }
    else if (f === 3) { v.box(3, Y + 1, 3, 11, 8, 5, a, .04); skiva(v, (x, y) => { const d = Math.hypot(x - 8, y - Y - 5), q = Math.atan2(y - Y - 5, x - 8); return d < 5.4 + (Math.cos(q * 8) > .3 ? 2 : 0) && d > 4.2; }, 4, 3, b); v.ball(8.5, Y + 5.5, 5.5, 2.6, 2.6, 3.6, '#fff6a8'); v.glow('#fff6a8'); }
    else if (f === 4) { v.box(2, Y, 2, 13, 8, 7, a, .08); for (const x of [2, 5, 8, 11, 14]) v.box(x, Y + 8, 2, 1, 2, 7, b); v.box(7, Y + 2, 1, 3, 4, 9, K); v.box(2, Y, 1, 13, 1, 9, b); v.box(3, Y + 4, 1, 2, 2, 9, '#ffd96a'); v.box(12, Y + 4, 1, 2, 2, 9, '#ffd96a'); v.glow('#ffd96a'); }
    else { v.box(5, Y + 1, 3, 7, 6, 5, b); kristaller(v, [[4, Y - 1, 5, 9], [3, Y, 4, 8], [2, Y + 1, 5, 6], [12, Y - 1, 5, 9], [13, Y, 6, 8], [14, Y + 1, 5, 6], [4, Y, 6, 7], [12, Y, 3, 7], [8, Y + 7, 5, 4]], a); }
  },
  skold: (v, f, a, b) => {
    const m = [8, 10], R = (x, y, rx, ry) => Math.hypot((x - m[0]) / rx, (y - m[1]) / ry); v.box(7, 8, 0, 3, 5, 1, W);
    if (f === 0) { skiva(v, (x, y) => R(x, y, 8.4, 8.4) < 1, 1, 1, (x, y) => R(x, y, 8.4, 8.4) > .84 ? b : (x + y >> 2) % 2 ? a : T); v.ball(8.5, 10.5, 2, 2.4, 2.4, 2.4, b); }
    else if (f === 1) { skiva(v, (x, y) => y > 9 ? x > 0 && x < 16 : Math.abs(x - 8) < 7.6 * Math.sqrt(Math.max(0, y / 10)), 1, 2, (x, y) => x < 2 || x > 14 || y > 18 || Math.abs(x - 8) > 7.6 * Math.sqrt(Math.max(0, y / 10)) - 1.8 ? b : a); v.box(7, 4, 3, 3, 13, 1, V); v.box(3, 11, 3, 11, 3, 1, V); }
    else if (f === 2) { v.box(2, 0, 1, 13, 21, 2, a, .06); for (const y of [0, 7, 14, 20]) v.box(2, y, 1, 13, 1, 3, b); v.box(2, 0, 1, 1, 21, 3, b); v.box(14, 0, 1, 1, 21, 3, b); v.box(6, 10, 3, 5, 2, 1, K); }
    else if (f === 3) { skiva(v, (x, y) => { const q = Math.atan2(y - m[1], x - m[0]); return Math.hypot(x - m[0], y - m[1]) < 6.4 + (Math.cos(q * 8) > .2 ? 2.2 : 0); }, 1, 2, (x, y) => Math.hypot(x - 8, y - 10) > 6 ? b : a); v.ball(8.5, 10.5, 2.4, 3, 3, 2.2, '#fff6a8'); v.glow('#fff6a8'); }
    else if (f === 4) { skiva(v, (x, y) => R(x, y, 7, 8.6) < 1, 1, 2, (x, y) => R(x, y, 7, 8.6) > .8 ? b : a); for (const [x, y] of [[8, 10], [4, 6], [12, 6], [4, 14], [12, 14], [8, 17], [8, 3]]) { v.box(x, y, 3, 1, 1, 2, b); v.set(x, y, 4, V); } v.box(0, 9, 1, 2, 2, 1, V); v.box(15, 9, 1, 2, 2, 1, V); }
    else { skiva(v, (x, y) => Math.abs(x - 8) + Math.abs(y - 10) * .82 < 8.4, 1, 2, (x, y) => (Math.abs(x - 8) + Math.abs(y - 10)) % 4 < 1 ? V : a); v.box(5, 7, 3, 7, 7, 1, b); v.box(7, 9, 3, 3, 3, 2, V); }
  },
  orb: (v, f, a, b) => { // svävar ovanför handen
    const cy = 8.5, boll = (r, c) => v.ball(6.5, cy, 6.5, r, r, r, c, .06);
    if (f === 0) { boll(4.4, a); v.ball(5.4, cy + 1.6, 8, 1.4, 1.4, 1.4, V); } else if (f === 1) { boll(4.6, '#ffffff'); v.ball(6.5, cy, 9.4, 2.4, 2.6, 2, a); v.ball(6.5, cy, 10.6, 1, 1.8, 1.2, K); }
    else if (f === 2) { boll(4.2, K); for (let i = 0; i < 40; i++) { const q = i * 2.4, h = -1 + i / 20, r = Math.sqrt(1 - h * h) * 5.2; v.set(Math.round(6 + Math.cos(q) * r), Math.round(cy - .5 + h * 5.2), Math.round(6 + Math.sin(q) * r), i % 3 ? a : b); } }
    else if (f === 3) { boll(3.2, a); for (let x = 0; x < 13; x++) for (let z = 0; z < 13; z++) { const d = Math.hypot(x - 6, z - 6); if (d < 6.5 && d > 5) v.set(x, 8 + Math.round((x - 6) * .35), z, b); } }
    else if (f === 4) { v.ball(6.5, cy + .6, 6.5, 4.2, 4, 4.2, '#f0e6d0', .06); v.box(4, 4, 6, 5, 3, 4, '#e0d2b4'); v.box(3, 8, 9, 3, 2, 2, a).box(7, 8, 9, 3, 2, 2, a); v.box(6, 6, 10, 1, 2, 1, K); for (const x of [4, 6, 8]) v.box(x, 4, 9, 1, 2, 1, K); }
    else kristaller(v, [[6, 3, 6, 11], [5, 4, 6, 8], [7, 4, 6, 9], [6, 4, 5, 8], [6, 4, 7, 8], [4, 6, 6, 4], [8, 6, 7, 5], [5, 5, 5, 5], [7, 5, 7, 6]], a);
    v.glow(a);
  },
  piska: (v, f, a, b) => { // skaftet och en rulle rem. När man slår rätas remmen ut
    const c = f === 1 ? '#93a3b6' : f === 3 ? a : f === 4 ? '#c0303a' : a; v.box(2, 0, 2, 3, 11, 3, W); for (const y of [2, 5, 8]) v.box(2, y, 2, 3, 1, 3, T); v.box(2, 0, 2, 3, 1, 3, b); v.box(1, 11, 1, 5, 1, 5, b);
    for (let i = 0; i < 64; i++) { const q = i * .22, r = 5.6 - i * .03, y = 17 + Math.sin(q) * r, z = 8 + Math.cos(q) * r * .95; const col = f === 1 ? i % 3 ? c : null : i % 5 ? c : b; if (col) v.box(i < 32 ? 2 : 4, Math.round(y), Math.round(z), 1, 1, 1, col); } for (let i = 0; i < 6; i++) v.box(3, 11 + i, 3 - (i >> 2), 1, 1, 1, c);
    if (f === 2) for (let i = 0; i < 10; i++) { const q = i * .63; v.set(3, Math.round(17 + Math.sin(q) * 7), Math.round(8 + Math.cos(q) * 6.6), V); } else if (f === 3) { v.box(1, 12, 1, 5, 2, 5, '#ffe27a'); v.glow('#ffe27a', a); } else if (f === 4) { v.box(3, 21, 12, 1, 4, 2, c); v.box(2, 24, 11, 3, 1, 4, K); } else if (f === 5) kristaller(v, [[3, 22, 5, 3], [3, 21, 12, 3], [2, 8, 13, 3], [4, 17, 14, 4]], a);
  },
};
export const FORM3 = {
  gren: ['lövgren', 'törngren', 'svampgren', 'horngren', 'fröklubba', 'kristallgren'], slunga: ['slangbella', 'gaffelslunga', 'björkslunga', 'hornslunga', 'dubbelslunga', 'kristallslunga'], nave: ['lindade nävar', 'boxhandskar', 'knogjärn', 'björntassar', 'drakklor', 'kristallnävar'], bostav: ['vandrarkäpp', 'bambustav', 'järnskodd stav', 'ringstav', 'drakstav', 'kristallkäpp'],
  hammare: ['stenhammare', 'stridshammare', 'klockhammare', 'solhammare', 'tornhammare', 'kristallhammare'], skold: ['rundsköld', 'riddarsköld', 'tornsköld', 'solsköld', 'taggsköld', 'kristallsköld'], orb: ['glaskula', 'ögonklot', 'skuggklot', 'ringklot', 'skallklot', 'kristallklot'], piska: ['läderpiska', 'kedja', 'taggpiska', 'glödpiska', 'svans', 'kristallpiska'],
};
// De unika vapnens former
export const UF3 = {
  paras: 2, julg: 0, gront: 4, alrun: 1, matl: 2, kaste: 1, tugg: 4, konfe: 5, degn: 0, julk: 1, tassar: 3, hogtr: 2, spagn: 0, barrs: 1, flagg: 3, tandt: 2, klubb: 0, kyrkk: 2, tupps: 3, varpa: 1, grytl: 0, stopp: 5, midnats: 3, bowlk: 0, ogat: 1, planet: 3, snokul: 0, spark: 4, hopp: 0, lakri: 2, jordg: 1,
};
export const SP3 = {
  paras: v => { BASE3.gren(v, 2, '#e8404a', '#ffffff'); }, julg: v => { for (let y = 0; y < 14; y++) v.box(7, y, 4, 1, 1, 1, W, .1); for (let j = 0; j < 20; j++) { const r = 4.4 * (1 - (j % 7) / 11) * (1 - j / 26); for (let x = 0; x < 15; x++) for (let z = 0; z < 9; z++) if (Math.hypot(x - 7, z - 4) < r) v.set(x, 14 + j, z, (x * 3 + j * 5 + z * 7) % 13 === 0 ? ['#e8404a', '#ffd34d', '#6ab8ff'][j % 3] : j % 2 ? '#3f8a48' : '#4fa058'); } v.box(6, 34, 4, 3, 1, 1, '#ffe66a'); v.box(7, 33, 4, 1, 3, 1, '#ffe66a'); v.glow('#ffe66a', '#e8404a', '#ffd34d', '#6ab8ff'); },
  barrs: v => { v.box(3, 0, 3, 1, 47, 1, '#c8a070'); for (let i = 0; i < 7; i++) for (let k = 0; k < 6; k++) v.box(i, k, 1 + (i * 3 + k) % 5, 1, 1, 1, (i + k) % 3 ? '#e8c878' : '#c8a050'); v.box(1, 6, 1, 5, 2, 5, '#e8404a'); v.box(2, 44, 2, 3, 3, 3, '#e8404a'); },
  degn: v => { v.box(2, 8, 2, 5, 3, 5, '#c89858'); v.ball(4.5, 4.5, 4.5, 4.4, 4.2, 4.4, '#f4e2b8', .06); for (const [x, y, z] of [[2, 3, 8], [6, 5, 8], [4, 1, 4], [8, 4, 4]]) v.set(x, y, z, '#ffffff'); },
  klubb: v => { v.box(8, 0, 5, 1, 24, 1, '#f4f4f4'); for (let i = 0; i < 17; i++) for (let j = 0; j < 14; j++) { const d = Math.hypot(i - 8, j - 7), q = Math.atan2(j - 7, i - 8); if (d < 6.8) v.box(i, 23 + j, 3, 1, 1, 5, (Math.floor((q + d * .55) * 2.2) & 1) ? '#ff5a8a' : '#ffffff'); } },
  stopp: v => { for (let x = 0; x < 17; x++) for (let y = 0; y < 21; y++) { const p = Math.abs(x - 8), q = Math.abs(y - 10); if (p < 8.2 && q < 8.2 && p + q < 12) v.box(x, y, 1, 1, 1, 2, p > 6.8 || q > 6.8 || p + q > 10.4 ? '#ffffff' : '#e8303a'); } for (const [x, w] of [[2, 3], [6, 1], [9, 2], [12, 2]]) v.box(x, 8, 3, w, 5, 1, '#ffffff'); },
  grytl: v => { for (let x = 0; x < 17; x++) for (let y = 0; y < 21; y++) { const d = Math.hypot(x - 8, y - 10); if (d < 8.4) v.box(x, y, d > 7.4 ? 1 : 2, 1, 1, 1, d > 7.4 ? '#7d8ea4' : d % 3 < 1 ? '#a8b8c8' : '#c8d4e0'); } v.ball(8.5, 10.5, 3.4, 1.8, 1.8, 1.6, '#1d1a22'); },
  snokul: v => { v.ball(6.5, 8.5, 6.5, 5, 5, 5, '#bfeeff'); v.box(2, 1, 2, 9, 3, 9, '#8a4a2a'); v.box(3, 4, 3, 7, 2, 7, '#ffffff'); v.box(6, 6, 9, 1, 4, 3, '#3f8a48'); v.box(5, 6, 9, 3, 2, 3, '#4fa058'); for (const [x, y, z] of [[3, 9, 10], [9, 10, 9], [6, 12, 9], [2, 7, 8], [10, 7, 9]]) v.set(x, y, z, '#ffffff'); v.glow('#ffffff'); },
  bowlk: v => { v.ball(6.5, 8.5, 6.5, 5.2, 5.2, 5.2, '#2a2f6a', .1); for (const [x, y] of [[5, 11], [8, 11], [6, 8]]) v.box(x, y, 9, 1, 1, 4, '#0c0e1c'); },
  lakri: v => { BASE3.piska(v, 0, '#241f28', '#3a3340'); }, jordg: v => { BASE3.piska(v, 0, '#4fa058', '#e8404a'); },
};
export const PLATT = new Set(['nave', 'skold', 'orb']);
