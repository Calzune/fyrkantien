// Storhavet: ett eget hav bortom allt annat, med öar som räknas fram ruta för ruta. Ren matematik, används av world.js i alla trådar.
import { SEA, B, hash2, smooth } from './world.js';
// Allt med z under -HAV är hav. D är hur långt ut man har seglat: ju längre desto svårare
export const HAV = 14336, OR = 190, KOL = 900, BAND = 700, KMAX = 18;
export const FARV = [{ n: 'Kustvattnet', L: 8, b: [6, 0, 1], bas: 'blasse' }, { n: 'Mellanhavet', L: 20, b: [6, 4, 8], bas: 'attan' }, { n: 'Stormbältet', L: 32, b: [2, 5, 3], bas: 'lasse' }, { n: 'Svarta djupet', L: 44, b: [7, 9, 2], bas: 'smalan' }];
export const iHav = z => z < 600 - HAV; // havet fortsätter en bit bakom startplatserna, så att man aldrig ser kanten
export const havD = z => Math.max(0, -HAV - z), farv = z => Math.min(3, havD(z) / BAND | 0);
export const havL = z => Math.min(66, Math.round(8 + havD(z) / 58.3));
// Där skeppet lägger ut, och där farvattnets odjur håller till. k är vilken led man har fått, i vilket farvatten
export const utlagg = (k, i) => ({ x: k * KOL, z: -HAV - i * BAND - 70 });
export const odjurP = (k, i) => ({ x: k * KOL + (hash2(k, i, 501) < .5 ? -1 : 1) * (150 + hash2(k, i, 502) * 90), z: -HAV - i * BAND - 470 });
export const fria = (x, z) => { // hur långt det är till platser som ska vara öppet vatten
  const k = Math.round(x / KOL), D = havD(z); let m = 1e9; for (let a = k - 1; a <= k + 1; a++) for (let i = 0; i < 4; i++) { if (Math.abs(D - i * BAND - 300) > 520) continue; const u = utlagg(a, i), o = odjurP(a, i); m = Math.min(m, Math.hypot(x - u.x, z - u.z) + 30, Math.hypot(x - o.x, z - o.z)); } return m;
};
const FNAMN = ['Puttrans', 'Mumlets', 'Gammelfars', 'Krumbens', 'Sladdrans', 'Nysarens', 'Tomtens', 'Skrockets', 'Grinolles', 'Farmors', 'Snorkels', 'Bullrets'], ENAMN = ['holme', 'kobbe', 'ö', 'udde', 'klack', 'bänk'];
// En ö per ruta, eller ingen
export function oIn(w, i, j) {
  if (j < 0) return null; const key = i * 100003 + j; let s = w.oCache.get(key); if (s !== undefined) return s; s = null; const q = n => hash2(i, j, 520 + n);
  if (q(0) < .74) {
    const x = Math.round((i + .5 + .34 * (q(1) - .5)) * OR), z = Math.round(-HAV - (j + .5 + .34 * (q(2) - .5)) * OR), skar = q(3) < .2, R = skar ? 7 + q(4) * 5 : 27 + q(4) * 19, f = farv(z), fri = fria(x, z);
    if (fri > R * 1.3 + 78) {
      const n = q(5), kind = skar ? 'skar' : n < .2 ? 'nest' : n < .38 ? 'skans' : n < .52 ? 'fyr' : n < .63 ? 'house' : n < .73 ? 'vrak' : n < .82 ? 'stenar' : n < .9 ? 'shrine' : n < .95 ? 'crag' : 'brunn';
      s = { kind, hav: 1, x, z, y: SEA + 4 + (skar ? 0 : (q(6) * 5 | 0)), r: skar ? 0 : kind === 'skans' ? 15 : kind === 'vrak' ? 13 : kind === 'crag' ? 7 : 11, R, id: 'O' + i + '_' + j, seed: (q(7) * 1e9) | 0, b: FARV[f].b[(q(8) * 3) | 0], n: FNAMN[(q(9) * 12) | 0] + ' ' + ENAMN[(q(10) * 6) | 0] }; s.mark = s.y; if (s.r > R * .55) s.R = s.r / .55;
    }
  }
  w.oCache.set(key, s); return s;
}
export function oar(w, x, z) { // öarna i rutorna intill
  const i = Math.floor(x / OR), j = Math.floor((-HAV - z) / OR), k = i * 100003 + j; let l = w.oNara.get(k); if (l) return l; l = [];
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const s = oIn(w, i + a, j + b); if (s) l.push(s); } if (w.oNara.size > 900) w.oNara.clear(); w.oNara.set(k, l); return l;
}
export function havRaw(w, x, z) {
  let h = SEA - 9 + w.n2(x / 44, z / 44) * 2.6; const l = oar(w, x, z);
  for (let i = 0; i < l.length; i++) {
    const s = l[i], dx = x - s.x, dz = z - s.z, d2 = dx * dx + dz * dz; if (d2 > s.R * s.R * 3.2) continue; const t = 1 - Math.sqrt(d2) / s.R * (1 + .3 * w.n2(x / 17 + s.seed % 97, z / 17)); if (t < -.4) continue;
    if (s.kind === 'skar') { h = Math.max(h, SEA - 9 + smooth(-.3, .5, t) * 12 + w.n2(x / 3, z / 3) * 2.6); continue; }
    h = Math.max(h, SEA - 9 + smooth(-.36, .16, t) * 10.6 + smooth(.12, .75, t) * (s.y - SEA - 1 + 1.6 * w.n2(x / 12, z / 12)));
  }
  return Math.max(4, Math.min(74, h));
}
export function havBiom(w, x, z) { let b = 6; const l = oar(w, x, z), W = w.w; W.fill(0); for (const s of l) { const dx = x - s.x, dz = z - s.z; if (dx * dx + dz * dz < s.R * s.R * 1.9) { b = s.b; break; } } W[b] = 1; return W; }
export const havNamn = (w, x, z) => { for (const s of oar(w, x, z)) if (s.kind !== 'skar' && Math.hypot(x - s.x, z - s.z) < s.R * 1.05) return s.n; return havD(z) > 2800 ? 'Världens kant' : FARV[farv(z)].n; };

// Piraternas skans och fyren. De andra platserna finns redan på land
export function byggO(s, set, y) {
  const { x, z } = s, box = (a, b, c, w, h, d, t) => { for (let j = 0; j < h; j++) for (let k = 0; k < d; k++) for (let i = 0; i < w; i++) set(x + a + i, y + b + j, z + c + k, t); };
  if (s.kind === 'fyr') {
    for (let i = -5; i <= 5; i++) for (let k = -5; k <= 5; k++) if (Math.hypot(i, k) < 5.3) set(x + i, y - 1, z + k, B.RUIN);
    for (let j = 0; j < 16; j++) { const R = 3.2 - j * .075; for (let i = -4; i <= 4; i++) for (let k = -4; k <= 4; k++) if (Math.hypot(i, k) <= R) set(x + i, y + j, z + k, (j / 3 | 0) % 2 ? B.CLOTH : B.WALL); }
    for (let i = -3; i <= 3; i++) for (let k = -3; k <= 3; k++) if (Math.hypot(i, k) < 3.4) { set(x + i, y + 16, z + k, B.DARK); if (Math.hypot(i, k) > 2.4) set(x + i, y + 17, z + k, B.TRUNK); }
    box(-1, 17, -1, 3, 3, 3, B.GLASS); box(0, 17, 0, 1, 3, 1, B.GLOW); box(-2, 20, -2, 5, 1, 5, B.CLOTH); box(-1, 21, -1, 3, 1, 3, B.CLOTH); box(0, 22, 0, 1, 2, 1, B.IRON); box(-1, 0, 3, 3, 3, 1, B.TRUNK); box(0, 0, 3, 1, 2, 1, B.DARK);
  } else if (s.kind === 'skans') {
    for (let i = -11; i <= 11; i++) for (let k = -11; k <= 11; k++) { const d = Math.max(Math.abs(i), Math.abs(k)), port = k > 9 && Math.abs(i) < 3; if (d <= 9 && hash2(i, k, 531) > .5) set(x + i, y - 1, z + k, B.PLANK); if (d < 10 || port) continue; const h = d === 11 ? 3 + ((i + k) & 1) : 2; for (let j = -2; j < h; j++) set(x + i, y + j, z + k, d === 11 ? j === h - 1 && (i + k & 1) ? B.BONE : B.TRUNK : B.PLANK); }
    for (const [a, c] of [[-10, -10], [10, -10], [-10, 10], [10, 10]]) { box(a - 2, -2, c - 2, 5, 7, 5, B.RUIN); box(a - 2, 5, c - 2, 5, 1, 5, B.DARK); }
    box(0, 0, -4, 1, 12, 1, B.TRUNK); box(1, 7, -4, 6, 4, 1, B.OBSID); box(3, 8, -4, 2, 2, 1, B.BONE); box(-6, 0, -7, 3, 2, 3, B.PLANK); box(4, 0, -7, 2, 2, 2, B.PLANK); box(4, 2, -7, 1, 1, 1, B.PLANK); box(-7, 0, 3, 2, 1, 2, B.TRUNK);
  }
}
