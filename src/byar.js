// Byarna och de små platserna: vad som byggs av klossar. Bara matematik, delas med arbetstrådarna.
import { B, hash2 } from './world.js';

export const BYAR = [
  { id: 'by1', n: 'Torrköping', x: 330, z: -96, b: 1, r: 25 },
  { id: 'by2', n: 'Brrby', x: -404, z: -236, b: 2, r: 25 },
  { id: 'by3', n: 'Svampsala', x: 78, z: 704, b: 4, r: 25 },
  { id: 'by4', n: 'Molnköping', x: -200, z: 130, b: 0, r: 0, luft: 62 },
];
BYAR.S = { brunn: 1, vagn: 1, stenar: 1, himmel: 1, vrak: 1 };

export function bygg(s, set, y, r) {
  const { x, z } = s;
  const box = (a, b, c, w, h, d, t) => { for (let j = 0; j < h; j++) for (let k = 0; k < d; k++) for (let i = 0; i < w; i++) set(x + a + i, y + b + j, z + c + k, t); };
  const disc = (R, dy, t, f, cx = 0, cz = 0) => { const Q = Math.ceil(R); for (let k = -Q; k <= Q; k++) for (let i = -Q; i <= Q; i++) { const d = Math.hypot(i, k); if (d <= R + .3 && (!f || f(i, k, d))) set(x + cx + i, y + dy, z + cz + k, t); } };
  // Hus: (a,c) hörn, dörr åt +z (1) eller -z (-1). o: vägg, tak, bjälke, platt
  const hus = (a, c, w, d, f, o = {}) => {
    const V = o.v || B.WALL, K = o.k || B.TRUNK, H = o.h || 4; box(a, -1, c, w, 1, d, B.PLANK); box(a, 0, c, w, H + 4, d, B.AIR);
    for (let j = 0; j < H; j++) for (let k = 0; k < d; k++) for (let i = 0; i < w; i++) {
      if (i && k && i < w - 1 && k < d - 1) continue; const cx = i === 0 || i === w - 1, cz = k === 0 || k === d - 1, fz = f > 0 ? d - 1 : 0;
      if (k === fz && Math.abs(i - (w >> 1)) < 1 && j < 3) continue;
      const win = (j === 1 || j === 2) && ((cx && !cz && Math.abs(k - (d >> 1)) < 1) || (cz && !cx && (i === 1 || i === w - 2) && w > 6));
      box(a + i, j, c + k, 1, 1, 1, cx && cz ? K : win ? B.GLOW : j === H - 1 ? K : V);
    }
    if (o.platt) { box(a, H, c, w, 1, d, V); for (let i = 0; i < w; i++) for (let k = 0; k < d; k++) if ((!i || !k || i === w - 1 || k === d - 1) && (i + k) % 2 === 0) box(a + i, H + 1, c + k, 1, 1, 1, V); for (let i = 1; i < w; i += 2) box(a + i, H - 1, c - 1, 1, 1, 1, K), box(a + i, H - 1, c + d, 1, 1, 1, K); }
    else for (let j = 0; j <= (w >> 1) + 1; j++) for (let k = -1; k <= d; k++) { const l = a - 1 + j, m = a + w - j; if (l > m) break; box(l, H - 1 + j, c + k, 1, 1, 1, o.t || B.STRAW); box(m, H - 1 + j, c + k, 1, 1, 1, o.t || B.STRAW); if (k === 0 || k === d - 1) for (let i = l + 1; i < m; i++) box(i, H - 1 + j, c + k, 1, 1, 1, j === 0 ? K : V); }
  };
  const stand = (a, c, t1, t2) => { for (const [i, k] of [[0, 0], [4, 0], [0, 3], [4, 3]]) box(a + i, 0, c + k, 1, k ? 3 : 4, 1, B.TRUNK); for (let i = -1; i < 6; i++) for (let k = -1; k < 5; k++) box(a + i, k < 2 ? 4 : 3, c + k, 1, 1, 1, i & 1 ? t1 : t2); box(a, 0, c + 3, 5, 1, 1, B.PLANK); box(a + 1, 1, c + 3, 1, 1, 1, B.YEL); box(a + 3, 1, c + 3, 1, 1, 1, B.CAP); };
  const eld = (a, c) => { for (const [i, k] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) box(a + i, -1, c + k, 1, 1, 1, B.STONE); box(a, -1, c, 1, 1, 1, B.GLOW); };
  const lykta = (a, c, h = 3, t = B.GLOW) => { box(a, 0, c, 1, h, 1, B.TRUNK); box(a, h, c, 1, 1, 1, t); };
  const trad = (a, c, h, R, t) => { box(a, 0, c, 1, h, 1, B.TRUNK); for (let j = -R; j <= R; j++) for (let k = -R; k <= R; k++) for (let i = -R; i <= R; i++) if (Math.hypot(i, j * 1.3, k) <= R + .2) set(x + a + i, y + h + j + 1, z + c + k, t, true); };
  const o = (R, d, t1, t2) => { for (let j = 0; j > -d; j--) { const q = R * Math.sqrt(Math.max(0, 1 + j / d)) * (j === 0 ? 1 : .96), Q = Math.ceil(q) + 1; for (let k = -Q; k <= Q; k++) for (let i = -Q; i <= Q; i++) if (Math.hypot(i, k) <= q * (1 + .1 * Math.sin(Math.atan2(k, i) * 5 + j * .4 + s.seed % 9)) + .3) set(x + i, y - 1 + j, z + k, j === 0 ? t1 : j > -3 ? B.DIRT : t2); } };

  if (s.id === 'by1') { // Torrköping: hamnstad som tappade bort havet
    const ad = { v: B.BRICK, platt: 1 }, a2 = { v: B.WALL, platt: 1 };
    disc(6, -1, B.PATH, (i, k, d) => hash2(i, k, 8) > .15); disc(2, 0, B.RUIN); disc(1, 0, B.SAND); box(0, 0, 0, 1, 3, 1, B.RUIN); box(-1, 3, 0, 3, 1, 1, B.YEL);
    hus(-20, -14, 9, 8, 1, ad); box(-18, 5, -13, 5, 3, 5, B.WALL); box(-17, 5, -9, 1, 2, 1, B.GLOW); hus(-6, -20, 8, 7, 1, a2); hus(7, -17, 9, 8, 1, ad); box(9, 5, -16, 5, 3, 5, B.BRICK); hus(-21, 6, 8, 8, -1, a2);
    stand(-8, 8, B.CLOTH, B.CANVAS); stand(-15, -2, B.ROOF, B.CANVAS);
    for (let i = 7; i < 23; i++) for (let k = 5; k < 9; k++) box(i, i < 9 ? -1 : 0, k, 1, 1, 1, i % 5 === 0 ? B.TRUNK : B.PLANK); // bryggan
    for (const i of [10, 16, 22]) for (const k of [4, 9]) box(i, 0, k, 1, 3, 1, B.TRUNK); lykta(23, 6, 3);
    for (let i = -5; i <= 5; i++) { const w = i < -3 ? 1 : i > 3 ? 1 : 2, h = Math.abs(i) > 3 ? 1 : 0; for (let k = -w; k <= w; k++) { box(15 + i, h, 15 + k, 1, 1, 1, B.TRUNK); if (Math.abs(k) === w) box(15 + i, h + 1, 15 + k, 1, 2, 1, i & 1 ? B.PLANK : B.TRUNK); } } box(15, 1, 15, 1, 9, 1, B.TRUNK); for (let j = 0; j < 5; j++) box(16, 4 + j, 15, 5 - j, 1, 1, B.CANVAS); // båten på torra land
    for (const [i, k, h] of [[-12, 17, 4], [3, 20, 3], [21, -5, 5]]) { box(i, 0, k, 1, h, 1, B.CACT); box(i - 1, h - 2, k, 3, 1, 1, B.CACT); box(i - 1, h - 1, k, 1, 1, 1, B.CACT); }
  } else if (s.id === 'by2') { // Brrby: igloor, storstuga och bastu
    const iglo = (a, c, R, f) => { for (let j = 0; j <= R; j++) for (let k = -R; k <= R; k++) for (let i = -R; i <= R; i++) { const d = Math.hypot(i, j, k); if (d > R + .3) continue; const dorr = Math.abs(i) < 1 && k * f > 0 && j < 3; box(a + i, j, c + k, 1, 1, 1, d < R - .8 || dorr ? B.AIR : (i + j * 2 + k + 60) % 5 === 0 ? B.ICE : B.SNOW); } box(a, -1, c, 1, 1, 1, B.GLOW); };
    disc(7, -1, B.PATH, (i, k, d) => hash2(i, k, 8) > .4); eld(0, 0); for (const [i, k, w, d] of [[-4, -1, 1, 3], [4, -1, 1, 3], [-1, -4, 3, 1]]) box(i, 0, k, w, 1, d, B.TRUNK);
    iglo(-13, -10, 5, 1); iglo(12, -13, 4, 1); iglo(-15, 11, 4, -1); hus(-5, -21, 11, 9, 1, { t: B.SNOW, v: B.PLANK, h: 5 }); hus(9, 7, 7, 7, -1, { t: B.SNOW, v: B.TRUNK, k: B.DARK }); box(13, 4, 11, 1, 6, 1, B.STONE); box(10, 0, 11, 2, 1, 2, B.STONE); box(10, 1, 11, 2, 1, 2, B.GLOW); // bastun
    disc(3.4, -1, B.ICE, null, -2, 16); box(-2, -1, 16, 1, 1, 1, B.CLOTH); box(1, 0, 17, 1, 1, 1, B.TRUNK); lykta(-7, 5); lykta(7, 3); lykta(4, 15);
    box(18, 0, -2, 3, 3, 3, B.SNOW); box(18, 3, -2, 2, 2, 2, B.SNOW); box(18, 4, 0, 1, 1, 1, B.HONEY); // snögubbe
  } else if (s.id === 'by3') { // Svampsala: lärdomsstad i svampar
    const svamp = (a, c, R, h, f, t = B.CAP) => { for (let j = -1; j < h; j++) for (let k = -R; k <= R; k++) for (let i = -R; i <= R; i++) { const d = Math.hypot(i, k); if (d > R + .3) continue; const dorr = Math.abs(i) < 1 && k * f > 0 && j < 3 && j >= 0, win = j === 2 && (i === 0 || k === 0); box(a + i, j, c + k, 1, 1, 1, j < 0 ? B.PLANK : d < R - .8 ? B.AIR : dorr ? B.AIR : win ? B.GLOW : B.STEM); } const Q = R + 3; for (let j = 0; j <= Q * .7; j++) { const q = Q * Math.sqrt(1 - (j / (Q * .75)) ** 2), W = Math.ceil(q); for (let i = -W; i <= W; i++) for (let k = -W; k <= W; k++) { const d = i * i + k * k; if (d <= q * q) box(a + i, h + j, c + k, 1, 1, 1, hash2((a + i) >> 1, ((c + k) >> 1) + j, 3) > .86 ? B.SPOT : t); } } };
    disc(6, -1, B.PATH, (i, k, d) => hash2(i, k, 8) > .2); lykta(-5, 3, 3, B.RUNE); lykta(5, -3, 3, B.RUNE); svamp(-15, -9, 4, 6, 1); svamp(15, 10, 4, 5, -1, B.PINK); svamp(-14, 13, 3, 8, -1); svamp(17, -8, 3, 5, 1, B.CLOTH);
    box(-7, -1, -22, 15, 1, 11, B.RUIN); hus(-6, -21, 13, 8, 1, { v: B.SPOT, k: B.RUIN, t: B.ROOF, h: 6 }); for (const i of [-6, -3, 3, 6]) box(i, 0, -12, 1, 6, 1, B.RUIN); box(-7, 6, -13, 15, 1, 3, B.RUIN); box(0, 7, -12, 1, 2, 1, B.RUNE); // lärosätet
    box(-2, 0, 0, 5, 1, 1, B.RUIN); box(0, 0, -2, 1, 1, 5, B.RUIN); box(0, 1, 0, 1, 2, 1, B.RUIN); box(-1, 3, -1, 3, 1, 3, B.CAP); box(0, 4, 0, 1, 1, 1, B.CAP); // statyn av grundaren, en svamp
  } else if (s.id === 'by4') { // Molnköping: byn som bor i luften
    o(21, 13, B.GRASS, B.STONE); disc(5, -1, B.PATH, (i, k) => hash2(i, k, 8) > .2); for (let i = 0; i < 16; i++) box(i, -1, (i >> 2) & 1, 1, 1, 2, B.PATH); const vit = { v: B.SPOT, t: B.CLOTH };
    hus(-15, -9, 8, 7, 1, vit); hus(3, -16, 8, 7, 1, vit); hus(-12, 7, 7, 7, -1, { v: B.SPOT, t: B.ROOF }); trad(12, 9, 5, 3, B.PINK); trad(-3, 15, 4, 2, B.YEL); lykta(4, 4); lykta(-4, -4);
    box(9, 0, -2, 4, 9, 4, B.WALL); box(8, 9, -3, 6, 1, 6, B.ROOF); box(9, 10, -2, 4, 1, 4, B.ROOF); box(10, 11, -1, 2, 1, 2, B.ROOF); box(10, 0, 1, 2, 3, 1, B.AIR); box(10, 6, 2, 1, 1, 2, B.TRUNK); // kvarnen
    for (let q = 1; q < 6; q++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { box(10 + a * q, 6 + b * q, 3, 1, 1, 1, B.TRUNK); if (q > 1) box(10 + a * q + (b ? 1 : 0), 6 + b * q + (a ? 1 : 0), 3, 1, 1, 1, B.CANVAS); }
    box(17, -1, -2, 7, 1, 4, B.PLANK); lykta(23, -2, 2); lykta(23, 1, 2); // landningsbryggan
  } else if (s.kind === 'brunn') {
    disc(6, -1, B.PATH, (i, k, d) => hash2(x + i, z + k, 8) > d / 8); disc(2, 0, B.STONE); disc(2, 1, B.MOSS, (i, k, d) => d > 1.4 && hash2(i, k, 9) > .5); disc(1, 0, B.ICE); disc(1, 1, B.AIR); box(-3, 0, 0, 1, 5, 1, B.TRUNK); box(3, 0, 0, 1, 5, 1, B.TRUNK); for (let j = 0; j < 3; j++) { box(-4, 5 + j, -2 + j, 9, 1, 1, B.ROOF); box(-4, 5 + j, 2 - j, 9, 1, 1, B.ROOF); } box(0, 3, 0, 1, 2, 1, B.TRUNK);
  } else if (s.kind === 'vagn') {
    disc(7, -1, B.PATH, (i, k, d) => hash2(x + i, z + k, 8) > d / 9); box(-3, 1, -4, 7, 1, 4, B.PLANK); for (const i of [-3, 2]) for (const k of [-5, 0]) { box(i, 0, k, 2, 2, 1, B.TRUNK); } for (let i = -3; i < 4; i++) { const t = i & 1 ? B.CANVAS : B.ROOF; box(i, 2, -4, 1, 2, 1, t); box(i, 4, -4, 1, 1, 4, t); box(i, 5, -3, 1, 1, 2, t); box(i, 4, 0, 1, 1, 2, t); } box(-3, 2, -1, 7, 1, 1, B.TRUNK); box(-2, 3, -1, 1, 1, 1, B.YEL); box(2, 3, -1, 1, 1, 1, B.RUNE); lykta(-5, 3, 2); eld(4, 4);
  } else if (s.kind === 'stenar') {
    disc(8, -1, B.MOSS, (i, k, d) => hash2(x + i, z + k, 3) > d / 11); disc(1, -1, B.RUIN); for (let n = 0; n < 4; n++) { const a = n * Math.PI / 2 + .785, i = Math.round(Math.cos(a) * 6) - 1, k = Math.round(Math.sin(a) * 6) - 1, h = 4 + n; box(i, 0, k, 2, h, 2, B.RUIN); box(i, h, k, 2, 1, 1, B.MOSS); }
  } else if (s.kind === 'himmel') {
    o(8.5, 8, s.b === 2 ? B.SNOW : B.GRASS, s.b === 3 ? B.MESA : B.STONE); trad(-4, -3, 5, 3, s.b === 1 ? B.YEL : s.b === 4 ? B.PINK : B.LEAF); box(3, 0, -4, 1, 3, 1, B.RUIN); box(5, 0, -2, 1, 5, 1, B.RUIN); box(5, 2, -2, 1, 1, 1, B.RUNE);
  } else if (s.kind === 'vrak') {
    disc(12, -1, B.SAND, (i, k, d) => hash2(x + i, z + k, 3) > d / 14);
    for (let i = -8; i <= 8; i++) { const w = i < -5 ? 2 : i > 5 ? 8 - i + 1 : 3, h = i > 5 ? (i - 5) >> 1 : 0; for (let k = -w; k <= w; k++) box(i, h - 1, k, 1, 1, 1, hash2(i, k, 5) > .85 ? B.MOSS : B.PLANK); for (const k of [-w, w]) for (let j = 0; j < 3 + (i > 5 ? 1 : 0); j++) if (hash2(i, k * 9 + j + s.seed % 99, 6) > j * .16) box(i, h + j, k, 1, 1, 1, j === 2 ? B.TRUNK : B.PLANK); }
    box(0, 0, 0, 1, 7, 1, B.TRUNK); for (let q = 0; q < 6; q++) box(1 + q, 6 - (q >> 1), 0, 1, 1, 1, B.TRUNK); for (let j = 0; j < 4; j++) for (let k = -2; k < 3; k++) if (hash2(k, j, 7) > .25) box(1, 2 + j, k, 1, 1, 1, B.CANVAS); box(-8, 0, -2, 3, 3, 5, B.PLANK); box(-7, 0, -1, 2, 2, 3, B.AIR); box(-6, 0, 0, 1, 2, 1, B.AIR);
  }
}
