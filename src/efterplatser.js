// Platserna där de efterlysta håller till. Bara matematik, delas med arbetstrådarna.
import { B, hash2 } from './world.js';

// L: nivå. p: ställen den flyttar mellan [x, z, landskap]. damm: dammens storlek. natt: syns bara i mörker. hem: hemlig tills man har hittat den
export const EFTER = [
  { id: 'honan', L: 9, hem: 1, p: [[412, -66, 1]] },
  { id: 'snigel', L: 13, p: [[196, -300, 0], [-359, -138, 0], [351, 195, 1]] },
  { id: 'nattbuss', L: 17, hem: 1, natt: 1, p: [[-132, -207, 0]] },
  { id: 'skatan', L: 21, p: [[380, -319, 1], [-410, 457, 0], [140, 642, 2]] },
  { id: 'badanka', L: 27, damm: 17, p: [[250, 797, 4], [614, -587, 1]] },
  { id: 'flyttis', L: 33, p: [[684, 733, 5], [-934, -565, 5], [-997, 682, 5]] },
  { id: 'greta', L: 40, damm: 18, p: [[89, -1059, 2], [-362, -1097, 5]] },
  { id: 'valen', L: 47, p: [[-503, -1275, 8], [27, -1648, 8]] },
];
export const EFTP = EFTER.flatMap(e => e.p.map(([x, z, b], k) => ({ kind: 'eft', fix: true, id: `ef_${e.id}${k}`, eft: e.id, boss: e.id, k, x, z, b, r: 34, damm: e.damm || 0 })));

export function byggEft(s, set, y) {
  const { x, z, eft } = s, box = (a, b, c, w, h, d, t) => { for (let j = 0; j < h; j++) for (let k = 0; k < d; k++) for (let i = 0; i < w; i++) set(x + a + i, y + b + j, z + c + k, t); };
  const yta = (R, f) => { for (let k = -R; k <= R; k++) for (let i = -R; i <= R; i++) { const d = Math.hypot(i, k); if (d <= R + .3) { const t = f(i, k, d); if (t) set(x + i, y - 1, z + k, t); } } };
  if (eft === 'snigel') { // en övergiven poststation
    yta(20, (i, k, d) => Math.abs(d - 15) < 2 && hash2(i, k, 3) > .25 ? B.PATH : 0);
    box(-7, 0, -31, 15, 9, 1, B.CANVAS); for (let i = 0; i < 8; i++) { box(-7 + i, 8 - (i * .75 | 0), -30, 1, 1, 1, B.WALL); box(7 - i, 8 - (i * .75 | 0), -30, 1, 1, 1, B.WALL); } box(-1, 2, -30, 3, 3, 1, B.CAP); // jättebrevet
    for (const [i, k] of [[17, -24], [-19, -22], [24, 14]]) { box(i, 0, k, 1, 3, 1, B.TRUNK); box(i - 1, 3, k - 1, 3, 3, 3, B.ROOF); box(i - 1, 5, k - 2, 3, 1, 1, B.DARK); }
    box(-5, 0, 28, 10, 1, 2, B.PLANK); box(-5, 1, 29, 10, 1, 1, B.PLANK); box(10, 0, 27, 4, 2, 3, B.CANVAS); box(11, 2, 28, 3, 1, 2, B.STRAW);
  } else if (eft === 'skatan') { // ett dött träd med ett bo fullt av stöldgods
    const X = 24, Z = -22; for (let j = -2; j < 19; j++) { const w = j < 3 ? 3 : 2; box(X - 1, j, Z - 1, w, 1, w, B.TRUNK); } for (const [a, L, h] of [[.4, 9, 9], [2.6, 8, 12], [4.4, 10, 7], [5.4, 7, 14]]) for (let q = 0; q < L; q++) box(X + Math.round(Math.cos(a) * q), h + (q * .6 | 0), Z + Math.round(Math.sin(a) * q), 1, 1, 1, B.TRUNK);
    for (let k = -6; k <= 6; k++) for (let i = -6; i <= 6; i++) { const d = Math.hypot(i, k); if (d < 6.3) { box(X + i, 18, Z + k, 1, 1, 1, hash2(i, k, 4) > .5 ? B.TRUNK : B.STRAW); if (d > 4.3) box(X + i, 19, Z + k, 1, 1 + (hash2(i, k, 5) * 2 | 0), 1, B.TRUNK); else if (hash2(i, k, 6) > .4) box(X + i, 19, Z + k, 1, 1, 1, hash2(i, k, 7) > .75 ? B.GLOW : B.YEL); } }
    yta(24, (i, k) => hash2(i, k, 9) > .975 ? B.YEL : hash2(i, k, 8) > .95 ? B.STRAW : 0);
  } else if (eft === 'badanka') { // ett badrum utan väggar
    yta(27, (i, k, d) => d > 17.5 ? ((i + 90 >> 1) + (k + 90 >> 1)) & 1 ? B.CLOTH : B.WALL : 0);
    box(-2, 0, -27, 5, 13, 4, B.IRON); box(-2, 11, -27, 5, 4, 11, B.IRON); box(-1, 8, -19, 3, 3, 3, B.IRON); for (const i of [-7, 5]) { box(i, 5, -26, 3, 3, 3, i < 0 ? B.CLOTH : B.ROOF); box(i < 0 ? -4 : 3, 6, -25, 2, 1, 1, B.IRON); } // kranen
    box(20, 0, 8, 7, 3, 5, B.PINK); box(21, 3, 9, 5, 1, 3, B.PINK); box(-25, 0, 9, 5, 1, 9, B.STRAW); box(-25, 1, 9, 1, 1, 9, B.STRAW); box(-21, 1, 9, 1, 1, 9, B.STRAW); box(-24, 0, 19, 3, 1, 5, B.TRUNK); // tvål och badborste
  } else if (eft === 'flyttis') { // allt som ramlade av lasset
    yta(24, (i, k, d) => d > 12 && d < 18 && hash2(i, k, 3) > .4 ? B.PATH : 0);
    for (const [i, k, w] of [[21, -18, 4], [25, -14, 3], [-24, 12, 4], [-20, 16, 3], [9, 27, 3], [-27, -8, 3]]) { box(i, 0, k, w, w - 1, w, B.HONEY); box(i, w - 2, k + (w >> 1), w, 1, 1, B.CANVAS); }
    box(-9, 0, -29, 11, 2, 4, B.ROOF); box(-9, 2, -30, 11, 3, 1, B.ROOF); box(-10, 0, -30, 1, 3, 5, B.ROOF); box(2, 0, -30, 1, 3, 5, B.ROOF); // soffan
    box(8, 0, -28, 1, 7, 1, B.TRUNK); box(6, 7, -30, 5, 3, 5, B.YEL); box(8, 6, -28, 1, 1, 1, B.GLOW); box(21, 0, 14, 6, 9, 3, B.PLANK); box(23, 5, 13, 2, 1, 1, B.YEL); box(22, 1, 16, 4, 7, 1, B.CLOTH);
  } else if (eft === 'greta') { // brygga och en båt med ett bett i
    yta(27, (i, k, d) => d > 18.5 && d < 22 && hash2(i, k, 3) > .3 ? B.SAND : 0);
    box(-2, 0, 11, 4, 1, 14, B.PLANK); for (const i of [-3, 2]) for (const k of [11, 17, 23]) box(i, -5, k, 1, 8, 1, B.TRUNK);
    box(-26, 0, -12, 3, 1, 11, B.PLANK); box(-27, 1, -12, 1, 2, 8, B.PLANK); box(-23, 1, -12, 1, 2, 11, B.PLANK); box(-26, 1, -13, 3, 2, 1, B.PLANK); box(24, 0, 4, 1, 5, 1, B.TRUNK); box(22, 4, 4, 5, 3, 1, B.CANVAS); box(23, 5, 5, 1, 1, 1, B.DARK); box(25, 5, 5, 1, 1, 1, B.DARK);
  } else if (eft === 'valen') { // moln som har fastnat och vindspel
    for (let n = 0; n < 9; n++) { const a = n * .698 + .3, R = 29 + hash2(n, 1, 6) * 4, h = 5 + hash2(n, 2, 6) * 9 | 0, X = Math.round(Math.cos(a) * R), Z = Math.round(Math.sin(a) * R); for (let i = -4; i <= 4; i++) for (let k = -3; k <= 3; k++) for (let j = -1; j <= 1; j++) if (Math.hypot(i / 4.4, j / 1.6, k / 3.2) < 1) box(X + i, h + j, Z + k, 1, 1, 1, B.SNOW); if (n % 3 === 0) { box(X, 0, Z, 1, h, 1, B.TRUNK); for (const i of [-2, 0, 2]) box(X + i, h - 4 + (i >> 1), Z + 1, 1, 2, 1, B.IRON); } }
    yta(24, (i, k, d) => Math.abs(d - 13) < 1 || Math.abs(d - 22) < 1 ? B.CLOTH : 0);
  } else if (eft === 'nattbuss') { // hållplatsen och en bit väg
    for (let i = -33; i <= 33; i++) for (let k = -4; k <= 4; k++) set(x + i, y - 1, z + k, Math.abs(k) === 4 ? B.STONE : !k && (i + 66) % 6 < 3 ? B.YEL : B.DARK);
    box(-4, 0, -9, 1, 5, 1, B.IRON); box(4, 0, -9, 1, 5, 1, B.IRON); box(-4, 0, -11, 9, 5, 1, B.GLASS); box(-5, 5, -12, 11, 1, 5, B.IRON); box(-2, 0, -10, 5, 1, 1, B.PLANK); // kuren
    box(8, 0, -6, 1, 6, 1, B.IRON); box(7, 5, -6, 3, 3, 1, B.YEL); box(8, 6, -5, 1, 1, 1, B.DARK); for (const [i, k] of [[-20, 6], [14, 6], [-28, -6], [24, -6]]) { box(i, 0, k, 1, 8, 1, B.IRON); box(i, 8, k > 0 ? k - 2 : k, 1, 1, 3, B.IRON); box(i, 7, k > 0 ? k - 2 : k + 2, 1, 1, 1, B.GLOW); }
  } else if (eft === 'honan') { // hönsgård
    yta(23, (i, k, d) => hash2(i, k, 3) > .82 ? B.STRAW : d < 9 && hash2(i, k, 4) > .5 ? B.PATH : 0);
    for (let a = 0; a < 6.283; a += .04) { const i = Math.round(Math.cos(a) * 30), k = Math.round(Math.sin(a) * 30); if (k > 26 || k < -27 && Math.abs(i) < 9) continue; if ((i + k) & 1) box(i, -1, k, 1, 3, 1, B.PLANK); else box(i, 0, k, 1, 1, 1, B.PLANK); }
    for (const [i, k] of [[-6, -30], [5, -30], [-6, -25], [5, -25]]) box(i, -1, k, 1, 4, 1, B.TRUNK); box(-6, 3, -30, 12, 1, 6, B.PLANK); box(-6, 4, -30, 12, 5, 6, B.ROOF); box(-5, 4, -29, 10, 4, 4, B.AIR); box(-1, 4, -25, 3, 3, 1, B.AIR); for (let q = 0; q < 4; q++) box(-7, 9 + q, -31 + q, 14, 1, 8 - q * 2, B.STRAW); for (let q = 0; q < 6; q++) box(0, 3 - (q * .7 | 0), -24 + q, 1, 1, 1, B.PLANK);
    box(14, 0, 18, 4, 1, 2, B.TRUNK); box(-18, 0, 15, 3, 2, 3, B.STRAW);
  }
}
