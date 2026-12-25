// Varje klass andra vapensort, byggd av klossar: spjut, bumerang, bok, kastknivar, lykta, skiftnyckel och trumma.
const W = '#5b3a22', K = '#1d1a22', G = '#e8b648', V = '#fff6dc';
export const NAT2 = {
  spjut: { w: 11, h: 44, d: 5, p: [5.5, 13, 2.5], u: 'x' }, bumer: { w: 19, h: 19, d: 3, p: [9.5, 2.5, 1.5], u: 'x' }, bok: { w: 17, h: 13, d: 11, p: [8.5, 2, 5.5], u: 'x' },
  kastkniv: { w: 9, h: 19, d: 3, p: [4.5, 3, 1.5], u: 'x' }, lykta: { w: 9, h: 25, d: 9, p: [4.5, 23, 4.5], u: 'x' }, skift: { w: 13, h: 30, d: 5, p: [6.5, 4, 2.5], u: 'x' }, trumma: { w: 13, h: 10, d: 13, p: [6.5, 4, 6.5], u: 'x' },
};
const lin = (v, x0, y0, x1, y1, r, z, d, a, b) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; for (let p = -r; p <= r; p++) for (let q = -r; q <= r; q++) if (p * p + q * q <= r * r + .5) v.box(Math.round(x + p), Math.round(y + q), z, 1, 1, d, i > n - 3 ? b : a); } };
const cyl = (v, cx, cz, r, y, h, c) => { for (let x = 0; x < v.w; x++) for (let z = 0; z < v.d; z++) if (Math.hypot(x - cx, z - cz) < r) v.box(x, y, z, 1, h, 1, typeof c === 'function' ? c(x, z) : c); };
export const BASE2 = {
  spjut: (v, f, a, b) => { // långt skaft och en spets som når fram
    const x = 5, z = 2, blad = (y, h, r, cx = x) => { for (let j = 0; j < h; j++) { const q = Math.max(0, Math.round(j < 2 ? r * (j + 1) / 2 : r * (1 - (j - 2) / (h - 2)))); v.box(cx - q, y + j, z, q * 2 + 1, 1, 1, a); v.set(cx, y + j, z, b); } };
    for (let j = 0; j < 31; j++) v.box(x, j, z, 1, 1, 1, W, .12); v.box(x, 0, z, 1, 2, 1, b); v.box(x - 1, 29, z - 1, 3, 2, 3, b); v.box(x - 1, 11, z - 1, 3, 4, 3, '#7a5029');
    if (f === 0) blad(31, 9, 2); else if (f === 1) { v.box(1, 31, z, 9, 1, 1, b); for (const c of [1, 5, 9]) { v.box(c, 32, z, 1, c === 5 ? 10 : 7, 1, a); v.set(c, c === 5 ? 42 : 39, z, b); } }
    else if (f === 2) { blad(31, 11, 1); for (let i = 0; i < 5; i++) v.box(x + 1 + i, 27 - (i >> 1), z, 1, 5 + (i >> 1) * 2, 1, i > 3 ? b : a); v.box(x - 4, 28, z, 4, 3, 1, a); v.set(x - 5, 29, z, b); }
    else if (f === 3) { for (let j = 0; j < 20; j++) { const r = Math.max(0, Math.round(3 - j * .19)), q = Math.min(2, r); v.box(x - r, 22 + j, z - q, r * 2 + 1, 1, q * 2 + 1, j % 5 ? a : b); } v.box(x - 4, 20, z - 2, 9, 2, 5, b); }
    else if (f === 4) { for (let i = -5; i < 6; i++) { const y = 31 + Math.round(i * i * .3); v.box(x + i, y, z, 1, Math.abs(i) > 3 ? 2 : 3, 1, Math.abs(i) > 3 ? b : a); } blad(33, 9, 1); }
    else { for (const [i, k, h] of [[0, 0, 12], [-2, 0, 7], [2, 0, 8], [0, -1, 6], [0, 1, 7], [-1, 0, 10], [1, 0, 9]]) { v.box(x + i, 30, z + k, 1, h, 1, a); v.set(x + i, 30 + h, z + k, '#ffffff'); } }
  },
  bumer: (v, f, a, b) => { // greppet är alltid längst ner
    const L = (x0, y0, x1, y1, r = 1) => lin(v, x0, y0, x1, y1, r, 0, 3, a, b); if (f === 0) { L(14, 9, 9, 2); L(14, 9, 9, 16); v.box(13, 8, 0, 3, 3, 3, b); }
    else if (f === 1) { L(9, 9, 9, 1); L(9, 9, 16, 13); L(9, 9, 2, 13); v.box(8, 8, 0, 3, 3, 3, b); } else if (f === 2) { L(9, 9, 9, 1); L(9, 9, 9, 17); L(9, 9, 1, 9); L(9, 9, 17, 9); v.box(7, 7, 0, 5, 5, 3, b); v.box(8, 8, 0, 3, 3, 3, a); }
    else if (f === 3) { for (let i = 0; i < 60; i++) { const q = -2.5 + i / 59 * 5; for (let r = 0; r < 4 - Math.abs(q); r += .5) v.box(Math.round(8 + Math.cos(q) * (8 - r)), Math.round(9 + Math.sin(q) * (8 - r)), 0, 1, 1, 3, r < .6 ? b : a); } }
    else if (f === 4) for (let x = 0; x < 19; x++) for (let y = 0; y < 19; y++) { const d = Math.hypot(x - 9, y - 9); if (d < 8.6 && d > 5) v.box(x, y, d > 7.5 ? 1 : 0, 1, 1, d > 7.5 ? 1 : 3, d > 7.5 ? b : a); else if (d <= 5 && (x === 9 || y === 9)) v.box(x, y, 1, 1, 1, 1, W); }
    else for (let x = 0; x < 19; x++) for (let y = 0; y < 19; y++) { const d = Math.hypot(x - 9, y - 9), q = Math.atan2(y - 9, x - 9); if (d < 5 + 4 * Math.abs(Math.cos(q * 2.5))) v.box(x, y, 0, 1, 1, 3, d > 5.5 ? b : d < 2 ? '#ffffff' : a); }
    v.box(8, 0, 0, 3, 5, 3, W);
  },
  bok: (v, f, a, b) => { // uppslagen, ryggen nedåt
    const T = f === 1 || f === 3 ? 3 : 2; for (let x = 0; x < 17; x++) { const u = Math.abs(x - 8), y = Math.round(u * .45); v.box(x, y, 0, 1, 1, 11, u > 7 ? b : a); for (const z of [0, 10]) v.set(x, y, z, b); if (u < 8) v.box(x, y + 1, 1, 1, T, 9, V, .03); if (u > 1 && u < 7) for (let z = 2; z < 9; z += 2) if ((x * 3 + z) % 5) v.set(x, y + T, z, '#a89a84'); }
    if (f === 1) { v.box(10, 1, 9, 1, 4, 2, '#e8404a'); v.box(10, 0, 10, 1, 2, 1, '#e8404a'); } else if (f === 2) for (const x of [0, 16]) for (const z of [0, 9]) v.box(x, 3, z, 1, 3, 2, G);
    else if (f === 3) { v.ball(8.5, 6.5, 5.5, 3, 2.4, 2.4, '#ffffff'); v.box(7, 6, 7, 3, 2, 1, a); v.box(8, 6, 8, 1, 2, 1, K); } else if (f === 4) { for (const x of [2, 5, 11, 14]) v.box(x, 6, 3 + x % 4, 1, 1, 3, b); v.box(7, 1, 0, 3, 5, 2, G); v.box(8, 5, 0, 1, 3, 1, b); }
    else if (f === 5) for (const [x, z, h] of [[8, 5, 9], [6, 4, 5], [10, 6, 6], [7, 7, 4], [9, 3, 5]]) { v.box(x, 3, z, 1, h, 1, a); v.set(x, 3 + h, z, '#ffffff'); }
  },
  kastkniv: (v, f, a, b) => {
    const x = 4, ring = () => { v.box(3, 0, 1, 3, 3, 1, b); v.box(4, 1, 1, 1, 1, 1, null); }; ring(); v.box(x, 3, 1, 1, 4, 1, '#4b3022');
    if (f === 0) for (let j = 0; j < 11; j++) { const r = Math.round(Math.sin(j / 10 * 3.1) * 1.6); v.box(x - r, 7 + j, 1, r * 2 + 1, 1, 1, a); v.set(x, 7 + j, 1, b); }
    else if (f === 1) { v.box(x - 1, 6, 0, 3, 1, 3, b); for (let j = 0; j < 12; j++) { const r = j < 4 ? 1 + (j >> 1) : Math.max(0, 2 - ((j - 4) >> 2)); v.box(x - r, 7 + j, 1, r * 2 + 1, 1, 1, a); v.set(x, 7 + j, 1, b); } }
    else if (f === 2) { for (let i = 0; i < 9; i++) for (let j = 0; j < 11; j++) { const p = Math.abs(i - 4), q = Math.abs(j - 5); if (p * q < 2.5 && p + q < 6) v.box(i, 7 + j, 1, 1, 1, 1, p + q > 3 ? b : a); } v.set(4, 12, 1, K); }
    else if (f === 3) for (let j = 0; j < 11; j++) { const o = j < 6 ? 1 + (j >> 2) : 2; v.box(x - o, 7 + j, 1, 1, 1, 1, a); v.box(x + o, 7 + j, 1, 1, 1, 1, a); if (j < 5) v.set(x, 7 + j, 1, b); }
    else if (f === 4) { for (let j = 0; j < 10; j++) { const r = j < 7 ? 3 : 3 - (j - 6); v.box(x - r, 7 + j, 1, r * 2 + 1, 1, 1, a); v.set(x - r, 7 + j, 1, b); v.set(x + r, 7 + j, 1, b); } v.box(x, 9, 0, 1, 5, 3, b); }
    else for (const [i, y, h] of [[0, 7, 11], [-1, 7, 7], [1, 7, 8], [-2, 9, 4], [2, 9, 5]]) { v.box(x + i, y, 1, 1, h, 1, a); v.set(x + i, y + h, 1, '#ffffff'); }
  },
  lykta: (v, f, a, b) => { // hänger i handen
    v.box(3, 22, 4, 3, 1, 1, b); v.box(2, 19, 4, 1, 4, 1, b); v.box(6, 19, 4, 1, 4, 1, b); v.box(3, 18, 4, 3, 1, 1, b); v.box(2, 16, 2, 5, 2, 5, b); const eld = (y = 6) => { v.box(3, y, 3, 3, 4, 3, a); v.box(4, y + 4, 4, 1, 2, 1, '#ffffff'); };
    if (f === 0) { v.box(1, 3, 1, 7, 2, 7, b); eld(); for (const [x, z] of [[1, 1], [7, 1], [1, 7], [7, 7]]) v.box(x, 4, z, 1, 12, 1, b); v.box(1, 15, 1, 7, 1, 7, b); }
    else if (f === 1) { v.ball(4.5, 9, 4.5, 4.2, 5.4, 4.2, b); v.box(1, 6, 1, 7, 7, 7, null); v.box(2, 6, 2, 5, 6, 5, null); eld(7); for (const [x, z] of [[4, 0], [4, 8], [0, 4], [8, 4]]) v.box(x, 5, z, 1, 9, 1, b); v.box(1, 13, 1, 7, 3, 7, b); v.box(2, 3, 2, 5, 3, 5, b); }
    else if (f === 2) { v.box(1, 6, 1, 7, 8, 7, '#fff6e4'); v.box(2, 3, 2, 5, 3, 6, '#f0e2c8'); v.box(2, 8, 7, 2, 3, 1, a).box(5, 8, 7, 2, 3, 1, a); v.box(4, 6, 7, 1, 2, 1, K); for (const x of [2, 4, 6]) v.box(x, 3, 7, 1, 2, 1, K); v.box(1, 14, 1, 7, 2, 7, b); }
    else if (f === 3) { for (let i = 0; i < 9; i += 2) { v.box(i, 3, 0, 1, 13, 1, b); v.box(i, 3, 8, 1, 13, 1, b); v.box(0, 3, i, 1, 13, 1, b); v.box(8, 3, i, 1, 13, 1, b); } v.box(0, 2, 0, 9, 1, 9, b); v.box(0, 15, 0, 9, 1, 9, b); v.ball(4.5, 9, 4.5, 2.6, 3, 2.6, a); }
    else if (f === 4) { cyl(v, 4, 4, 4.4, 2, 2, b); cyl(v, 4, 4, 3.6, 4, 9, a); cyl(v, 4, 4, 4.4, 13, 2, b); for (const y of [7, 10]) v.box(0, y, 0, 9, 1, 9, null); for (const y of [7, 10]) cyl(v, 4, 4, 3.6, y, 1, '#ffffff'); }
    else { for (const [x, z, y, h] of [[4, 4, 1, 14], [3, 4, 4, 9], [5, 4, 3, 11], [4, 3, 5, 8], [4, 5, 3, 10], [2, 3, 7, 5], [6, 5, 6, 6]]) { v.box(x, y, z, 1, h, 1, a); v.set(x, y, z, '#ffffff'); } v.box(2, 14, 2, 5, 2, 5, b); }
  },
  skift: (v, f, a, b) => {
    const kaft = (y, s) => { for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const d = Math.hypot(i - 4, j - 4); if (d < 4.6 && !(Math.abs(i - 4) < 2 && (s > 0 ? j > 2 : j < 6))) v.box(2 + i, y + j, 1, 1, 1, 3, d > 3.4 ? b : a); } }; v.box(5, 0, 1, 3, 20, 3, a); v.box(6, 3, 0, 1, 14, 5, b); v.box(5, 0, 1, 3, 1, 3, b);
    if (f === 0) kaft(20, 1); else if (f === 1) { v.box(2, 20, 1, 9, 4, 3, a); v.box(2, 24, 1, 3, 5, 3, b); v.box(8, 24, 1, 3, 3, 3, a); v.box(5, 21, 0, 3, 2, 5, G); } else if (f === 2) { v.box(5, 0, 1, 3, 14, 3, '#e8404a'); v.box(3, 20, 1, 7, 3, 3, b); v.box(3, 23, 1, 2, 6, 3, a); v.box(3, 28, 1, 7, 2, 3, a); v.box(6, 23, 1, 4, 2, 3, b); for (let i = 0; i < 4; i++) v.box(5 + i, 27, 1, 1, 1, 3, i & 1 ? null : b); }
    else if (f === 3) { v.box(1, 20, 0, 11, 6, 5, a); v.box(1, 20, 0, 2, 6, 5, b); v.box(10, 20, 0, 2, 6, 5, b); v.box(5, 26, 1, 3, 2, 3, G); } else if (f === 4) { for (let i = 0; i < 13; i++) for (let j = 0; j < 12; j++) { const x = i - 6, y = j - 6, d = Math.hypot(x, y), q = Math.atan2(y, x); if (d < 4.7 + (Math.cos(q * 8) > 0 ? 1.4 : 0) && d > 1.6) v.box(i, 18 + j, 1, 1, 1, 3, d > 4.4 ? b : a); } }
    else { kaft(20, 1); v.box(2, 0, 1, 9, 3, 3, a); v.box(2, 0, 1, 2, 5, 3, b); v.box(9, 0, 1, 2, 5, 3, b); v.box(5, 12, 0, 3, 3, 5, '#ffffff'); }
  },
  trumma: (v, f, a, b) => {
    if (f === 3) { for (const [x, r] of [[3, 3.4], [9, 3.8]]) { cyl(v, x, 6, r, 0, 7, a); cyl(v, x, 6, r, 6, 1, b); cyl(v, x, 6, r - .8, 7, 1, V); } v.box(5, 2, 4, 3, 2, 4, W); return; }
    const R = [5, 6, 6, 0, 6.4, 6][f], h = [6, 5, 8, 0, 4, 6][f]; cyl(v, 6, 6, R, 0, h, (x, z) => Math.hypot(x - 6, z - 6) > R - 1.3 ? (f === 1 || f === 2) && (Math.round(Math.atan2(x - 6, z - 6) * 4) & 1) ? b : a : W); cyl(v, 6, 6, R + .3, 0, 1, b); cyl(v, 6, 6, R + .3, h - 1, 1, b); cyl(v, 6, 6, R - .7, h, 1, f === 4 ? a : V);
    if (f === 4) for (const [x, z] of [[4, 4], [8, 4], [6, 8], [3, 7], [9, 7]]) v.box(x, h, z, 2, 1, 2, b); if (f === 5) for (const [x, z] of [[0, 6], [12, 6], [6, 12], [2, 2], [10, 2], [2, 10], [10, 10]]) { v.box(x, 1, z, 1, h, 1, '#ffffff'); v.set(x, h + 1, z, a); } if (f === 0) v.box(5, h, 5, 3, 1, 3, a);
  },
};
export const FORM2 = {
  spjut: ['spjut', 'treudd', 'hillebard', 'lans', 'månspjut', 'kristallspjut'], bumer: ['bumerang', 'trearmad bumerang', 'korsbumerang', 'månbumerang', 'kastring', 'stjärnbumerang'], bok: ['skrivbok', 'uppslagsbok', 'låst dagbok', 'bok med öga', 'ritningsbok', 'kristallbok'],
  kastkniv: ['kastknivar', 'kunaier', 'kaststjärnor', 'tvåspetsar', 'kastspadar', 'glasskärvor'], lykta: ['stallykta', 'rund lykta', 'skallykta', 'burlykta', 'papperslykta', 'kristallykta'], skift: ['blocknyckel', 'skiftnyckel', 'rörtång', 'slägghammare', 'kugghjulsnyckel', 'dubbelnyckel'], trumma: ['bongotrumma', 'virveltrumma', 'långtrumma', 'dubbeltrumma', 'ståltrumma', 'kristalltrumma'],
};
// De unika vapnens former
export const UF2 = { fiskg: 1, askl: 0, grill: 3, friss: 4, prope: 2, kokb: 1, dagb: 2, telef: 3, korth: 4, isfl: 5, pizza: 0, natl: 1, pumpa: 1, eldfl: 4, kofot: 0, unive: 5, sjutt: 1, askt: 1, puka: 2, hink: 0 };
export const SP2 = {
  fiskg: v => { BASE2.spjut(v, 1, '#d3dde8', '#93a3b6'); v.ball(5.5, 34, 3, 3.4, 2, 1.8, '#6ab8ff'); v.box(8, 33, 2, 2, 3, 1, '#3a7ac0'); v.set(3, 34, 4, K); },
  askl: v => { BASE2.spjut(v, 0, '#ffe66a', '#e8a820'); for (const [x, y] of [[4, 27], [3, 25], [4, 24], [6, 26], [7, 24], [8, 23], [3, 21], [7, 20]]) v.box(x, y, 1, 1, 2, 3, '#ffe66a'); v.glow('#ffe66a'); },
  grill: v => { for (let j = 0; j < 43; j++) v.box(5, j, 2, 1, 1, 1, j < 12 ? W : '#d3dde8'); [['#e8404a', 3], ['#7fd45a', 2], ['#c98f4e', 4], ['#ffd34d', 2], ['#e8404a', 3], ['#a8643a', 4]].reduce((y, [c, h]) => { v.box(3, y, 0, 5, h, 5, c, .1); return y + h + 1; }, 18); },
  bana: v => { for (let i = 0; i < 50; i++) { const q = -1.5 + i / 49 * 3; const r = 1.9 - Math.abs(i - 25) * .05; for (let p = -r; p <= r; p += .7) v.box(Math.round(3 + Math.cos(q) * (10 + p)), Math.round(9 + Math.sin(q) * (8 + p)), 0, 1, 1, 3, p < -1 ? '#fff0a0' : '#ffd34d'); } v.box(3, 0, 0, 3, 2, 3, '#7a5029').box(3, 17, 0, 2, 2, 3, '#7a5029'); },
  dagb: v => { BASE2.bok(v, 2, '#5b4a8a', '#2a2148'); v.box(7, 5, 4, 3, 2, 3, '#e8404a'); v.box(6, 6, 5, 5, 1, 1, '#e8404a'); v.glow('#e8404a'); },
  korth: v => { for (const [o, c] of [[-2, '#e8404a'], [0, K], [2, '#e8404a']]) for (let j = 0; j < 13; j++) v.box(2 + Math.round(o + o * j * .08), 4 + j, 1 + (o > 0 ? 1 : o < 0 ? -1 : 0), 5, 1, 1, j % 12 && j !== 6 ? '#ffffff' : c); v.box(4, 9, 1, 1, 3, 1, '#e8404a'); v.box(3, 10, 1, 3, 1, 1, '#e8404a'); v.box(3, 0, 1, 3, 4, 1, W); },
  pizza: v => { for (let j = 0; j < 15; j++) { const r = Math.min(4, (14 - j) / 3.2); for (let i = 0; i < 9; i++) if (Math.abs(i - 4) <= r) v.box(i, 3 + j, 1, 1, 1, 1, j < 2 ? '#c98f4e' : '#ffd34d'); if (j < 2) v.box(0, 3 + j, 0, 9, 1, 3, '#c98f4e'); } for (const [x, y] of [[2, 7], [5, 8], [4, 12]]) v.box(x, y, 2, 2, 2, 1, '#e8404a'); v.set(3, 10, 2, '#5fae48'); },
  pumpa: v => { v.box(3, 22, 4, 3, 1, 1, W); v.box(2, 17, 4, 1, 6, 1, W); v.box(6, 17, 4, 1, 6, 1, W); v.ball(4.5, 10, 4.5, 4.6, 6, 4.6, '#ff8a3c', .1); v.box(4, 15, 4, 1, 4, 1, '#5fae48'); v.box(1, 10, 7, 2, 3, 2, '#fff3a0').box(6, 10, 7, 2, 3, 2, '#fff3a0'); v.box(2, 6, 7, 5, 2, 2, '#fff3a0'); v.box(3, 7, 8, 1, 1, 1, '#ff8a3c').box(5, 7, 8, 1, 1, 1, '#ff8a3c'); v.glow('#fff3a0'); },
  kofot: v => { v.box(5, 0, 1, 3, 25, 3, '#e8404a'); for (let i = 0; i < 6; i++) v.box(5 - i, 25 + (i < 3 ? i : 5 - i), 1, 3, 2, 3, '#e8404a'); v.box(0, 22, 1, 2, 4, 1, '#d3dde8').box(0, 22, 3, 2, 4, 1, '#d3dde8'); v.box(5, 0, 1, 3, 2, 3, '#d3dde8'); v.box(5, 5, 0, 3, 7, 5, K); },
  unive: v => { BASE2.skift(v, 5, '#d3dde8', '#93a3b6'); ['#ff6a6a', '#ffb04a', '#ffe66a', '#8fe06a', '#6ab8ff', '#a08aff'].forEach((c, i) => v.box(5, 4 + i * 2, 0, 3, 2, 5, c)); v.glow('#ff6a6a', '#ffb04a', '#ffe66a', '#8fe06a', '#6ab8ff', '#a08aff'); },
  hink: v => { for (let j = 0; j < 8; j++) { const R = 4 + j * .22; cyl(v, 6, 6, R, j, 1, (x, z) => Math.hypot(x - 6, z - 6) > R - 1.2 ? j === 3 ? '#e8404a' : '#9fb4c8' : j < 1 ? '#7d8ea4' : null); } cyl(v, 6, 6, 5.9, 8, 1, (x, z) => Math.hypot(x - 6, z - 6) > 4.6 ? '#d3dde8' : null); cyl(v, 6, 6, 4.4, 6, 1, '#fbf6ea'); v.box(3, 7, 5, 2, 1, 2, '#e8404a'); },
  puka: v => { BASE2.trumma(v, 2, '#d68a5a', '#9c5636'); v.box(0, 5, 6, 1, 3, 1, G).box(12, 5, 6, 1, 3, 1, G); },
  natl: v => { BASE2.lykta(v, 1, '#ffe9a0', '#8a7ac8'); v.box(3, 9, 8, 3, 3, 1, '#ffe9a0'); v.box(4, 10, 8, 2, 2, 1, '#8a7ac8'); v.glow('#ffe9a0'); },
};
