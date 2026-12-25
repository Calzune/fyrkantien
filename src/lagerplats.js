// Monsterlägren: var de ligger och vad som byggs av klossar. Bara matematik, delas med arbetstrådarna.
import { B, hash2 } from './world.js';

// hov: hövdingens sort och namn. vakt: den som flyttar in när lägret är befriat
export const LAGER = [
  { id: 'lag0', n: 'Tjuvlägret', x: -29, z: 125, L: 2, b: 0, hov: ['kottjon', 'Kott-Kurt'], typ: ['skivling', 'skivling', 'kottjon'], vakt: ['Lägervakt Lova', 'De hade stulit nittio strumpor. Bara vänstra.'] },
  { id: 'lag1', n: 'Buselägret', x: 285, z: -381, L: 6, b: 0, hov: ['hornbagge', 'Buffel-Britt'], typ: ['hornbagge', 'skivling', 'surrfia', 'kottjon'], vakt: ['Lägervakt Birk', 'Jag har städat i tre dagar. Det luktar fortfarande bagge.'] },
  { id: 'lag2', n: 'Frostlägret', x: 641, z: -460, L: 10, b: 2, hov: ['valross', 'Storvalle'], typ: ['frusling', 'kottjon', 'frusling'], vakt: ['Lägervakt Snö', 'Han låg på hela vedförrådet. Därför var de så arga.'] },
  { id: 'lag3', n: 'Benlägret', x: -822, z: -316, L: 11, b: 3, hov: ['skramlare', 'Skallerik'], typ: ['skramlare', 'stickling', 'skramlare', 'sandlarv'], vakt: ['Lägervakt Rost', 'Skelett är bra grannar. Tysta, om det inte blåser.'] },
  { id: 'lag4', n: 'Varglägret', x: 315, z: 597, L: 17, b: 2, hov: ['skuggvarg', 'Ylva Yl'], typ: ['skuggvarg', 'frusling', 'skuggvarg', 'kottjon'], vakt: ['Lägervakt Tuva', 'Jag matar en av valparna. Säg inget till någon.'] },
  { id: 'lag5', n: 'Halmlägret', x: -732, z: 619, L: 22, b: 1, hov: ['skramman', 'Halm-Hilda'], typ: ['skramman', 'surrfia', 'hornbagge', 'knallfro'], vakt: ['Lägervakt Agnar', 'De skrämde inte ens kråkorna. Det var kanske därför de blev bittra.'] },
  { id: 'lag6', n: 'Gyttjelägret', x: -241, z: 1178, L: 29, b: 5, hov: ['gyttjegubbe', 'Stor-Sörja'], typ: ['klafsgroda', 'myggling', 'klafsgroda', 'gyttjegubbe'], vakt: ['Lägervakt Pöl', 'Tälten är nya. Marken är tyvärr original.'] },
  { id: 'lag7', n: 'Strandlägret', x: -1031, z: 587, L: 31, b: 6, hov: ['nypkrabba', 'Klipp-Klara'], typ: ['nypkrabba', 'blasfisk', 'blackis'], vakt: ['Lägervakt Musslan', 'Utsikten är fin. Krabborna klagade ändå.'] },
  { id: 'lag8', n: 'Grävlägret', x: -1460, z: -840, L: 40, b: 3, hov: ['sandlarv', 'Gräv-Greta'], typ: ['sandlarv', 'stickling', 'skramlare', 'sandlarv'], vakt: ['Lägervakt Grus', 'Akta hålen. Jag har räknat till fyrtio, och ramlat i trettionio.'] },
  { id: 'lag9', n: 'Kolalägret', x: 52, z: -1405, L: 44, b: 8, hov: ['karamellburk', 'Burk-Berta'], typ: ['pepparkaka', 'gelebit', 'pepparkaka'], vakt: ['Lägervakt Lakrits', 'Allt är ätbart. Jag har sovit i samma tält i en vecka och nu är det mest tältpinnar kvar.'] },
  { id: 'lag10', n: 'Sotlägret', x: 1251, z: -1446, L: 49, b: 7, hov: ['magmabuse', 'Sot-Sture'], typ: ['glodhund', 'askande', 'glodhund'], vakt: ['Lägervakt Glöd', 'Man behöver aldrig tända elden. Man behöver mest släcka resten.'] },
  { id: 'lag11', n: 'Rullägret', x: 1395, z: 374, L: 58, b: 9, hov: ['klotbuse', 'Rull-Rune'], typ: ['trillan', 'slipare', 'trillan', 'bubblan'], vakt: ['Lägervakt Kant', 'Det enda med hörn här är jag. Och tälten, efter en del bråk.'] },
];
// stolpe, spets, tält, rand
const stil = b => [[B.TRUNK, B.TRUNK, B.ROOF, B.CANVAS], [B.TRUNK, B.STRAW, B.YEL, B.CANVAS], [B.TRUNK, B.SNOW, B.CLOTH, B.SNOW], [B.TRUNK, B.BONE, B.ROOF, B.BRICK], [B.STEM, B.CAP, B.CAP, B.STEM], [B.SLY, B.MOSS, B.GOO, B.SLY], [B.PLANK, B.KORALL2, B.KORALL, B.CANVAS], [B.OBSID, B.LAVA, B.DARK, B.ROOF], [B.POLKA, B.SOCKER, B.PINK, B.MINT], [B.PARLA, B.PARLA2, B.PARLA2, B.SPOT]][b];

export function byggLager(s, set, y, r) {
  const { x, z } = s, [P, S, T1, T2] = stil(s.b), box = (a, b, c, w, h, d, t) => { for (let j = 0; j < h; j++) for (let k = 0; k < d; k++) for (let i = 0; i < w; i++) set(x + a + i, y + b + j, z + c + k, t); };
  for (let k = -12; k <= 12; k++) for (let i = -12; i <= 12; i++) { const d = Math.hypot(i, k); if (d < 5.4 && hash2(i, k, 8) > .16 || Math.abs(i) < 2 && k > 0 && hash2(i, k, 9) > .3) set(x + i, y - 1, z + k, s.b === 7 ? B.ASH : B.PATH); }
  // pålverk med öppning åt söder och åt nordväst
  for (let a = 0; a < 6.283; a += .035) { const i = Math.round(Math.cos(a) * 14), k = Math.round(Math.sin(a) * 14); if (k > 9 && Math.abs(i) < 4 || k < -6 && i < -6 && Math.abs(k - i) < 5) continue; const h = 2 + ((i * 7 + k * 3) & 1); for (let j = -3; j < h; j++) set(x + i, y + j, z + k, P); set(x + i, y + h, z + k, h > 2 ? S : P); }
  for (const i of [-4, 4]) { box(i, -2, 13, 1, 7, 1, P); box(i, 5, 13, 1, 1, 1, B.BONE); } box(-4, 4, 13, 9, 1, 1, P); // porten
  // tält: gavel åt sidan q, längd d
  const talt = (a, c, w, d, led) => { const W = (w >> 1) + 1; for (let j = 0; j < W; j++) for (let k = 0; k < d; k++) for (const e of [j, w - 1 - j]) { const t = (k >> 1) & 1 ? T2 : T1; if (led) box(a + k, j, c + e, 1, 1, 1, t); else box(a + e, j, c + k, 1, 1, 1, t); } for (let k = -1; k <= d; k++) { if (led) box(a + k, W - 1, c + (w >> 1), 1, 1, 1, P); else box(a + (w >> 1), W - 1, c + k, 1, 1, 1, P); } };
  talt(-4, -12, 9, 6, 0); talt(-12, -1, 7, 5, 1); talt(7, -3, 7, 5, 1);
  box(-1, 0, -11, 3, 1, 2, B.STRAW); box(0, 0, -6, 1, 9, 1, P); // hövdingens tält och flaggstången
  for (const [i, k] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) box(i, -1, k, 1, 1, 1, B.STONE); box(0, -1, 0, 1, 1, 1, B.GLOW); for (const [i, k, w, d] of [[-4, -1, 1, 3], [4, -1, 1, 3], [-1, -4, 3, 1]]) box(i, 0, k, w, 1, d, B.TRUNK);
  for (const i of [8, 11]) for (const k of [7, 10]) box(i, -1, k - 1, 1, 6, 1, P); box(7, 5, 5, 6, 1, 6, B.PLANK); for (let i = 0; i < 6; i++) for (let k = 0; k < 6; k++) if ((!i || !k || i > 4 || k > 4) && (i + k) & 1) box(7 + i, 6, 5 + k, 1, 1, 1, P); box(9, 0, 5, 2, 5, 1, B.PLANK); // utkikstornet
  box(-9, 0, 7, 2, 2, 2, B.PLANK); box(-7, 0, 8, 1, 1, 1, B.PLANK); box(-8, 2, 7, 1, 1, 1, T1); for (const [i, k] of [[5, 9], [-5, 5], [6, -7], [-6, -5]]) if (r() < .8) box(i, 0, k, 1, 1, 1, B.BONE);
}
