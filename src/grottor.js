// Grottorna: ritningen (vilka rum, dörrar och fällor) och hur de huggs ut ur berget.
// Bara matematik, så att arbetstrådarna och spelet alltid är överens om hur det ser ut.
import { B, hash2, rngFrom } from './world.js';

export const GROTTOR = [
  { id: 'grotta1', n: 'Rotkällaren', x: 152, z: 142, b: 0, L: 4, skylt: ['Rotkällaren. Potatis till vänster, död till höger.', 'Någon har strukit över ”vänster”.'] },
  { id: 'grotta2', n: 'Honungsgraven', x: 356, z: 34, b: 1, L: 8, skylt: ['Honungsgraven. Torka av fötterna.', 'Nej, efteråt. Du kommer förstå.'] },
  { id: 'grotta3', n: 'Kylskåpet', x: -476, z: -64, b: 2, L: 14, skylt: ['Kylskåpet. Stäng dörren efter dig!', 'Ljuset slocknar INTE när du stänger. Vi har kollat.'] },
  { id: 'grotta4', n: 'Kungens sandlåda', x: 478, z: 88, b: 3, L: 12, skylt: ['Här vilar Farao Skramlotep. Han vilar dåligt.', 'Lämna spade och hink vid ingången.'] },
  { id: 'grotta5', n: 'Mögelkällaren', x: -30, z: 782, b: 4, L: 21, skylt: ['Mögelkällaren. Bäst före: ja.', 'Ät inget som blinkar.'] },
];
const G1 = [['Rot', 'Mull', 'Mask', 'Grävlings', 'Källar'], ['Vax', 'Honungs', 'Getinge', 'Bi', 'Kaka'], ['Frys', 'Is', 'Köld', 'Glass', 'Istapps'], ['Sand', 'Ben', 'Damm', 'Tegel', 'Mumie'], ['Mögel', 'Slem', 'Spor', 'Kletets', 'Murkel']];
const G2 = ['hålan', 'kammaren', 'gropen', 'schaktet', 'gången', 'källaren'];
const SK = [['Privat. Vi menar det.', 'Skrivet av någon som tydligen inte menade det tillräckligt.'], ['Välkommen in!', 'Skylten har tänder på baksidan.'], ['Se upp för trappan.', 'Det finns ingen trappa. Någon tog den.'], ['Här finns absolut ingen skatt.', 'Under med mindre text: ”sluta fråga”.'], ['Hittat: en stövel. Saknas: resten.', 'Någon har ritat en ledsen gubbe.'], ['Uthyres. Mörkt, fuktigt, många grannar.', 'Grannarna biter.']];
export const grottNamn = s => s.n || G1[s.b][s.seed % 5] + G2[(s.seed >> 4) % 6];
export const grottSkylt = s => s.skylt || SK[(s.seed >> 7) % SK.length];

export const RH = 7, BH = 11; // takhöjd i rum och bossal

// Ritningen. Alla mått är i klossar från grottans mitt.
export function plan(s) {
  if (s.pl) return s.pl;
  const r = rngFrom(s.seed ^ 0x51ab7), m = r() < .5 ? 1 : -1, v = r() < .5, R = {};
  const add = (k, x, z, t) => { R[k] = { k, x: x * m, z, t, h: 6 }; };
  const pool = ['lava', 'spikar', 'kula', 'horde', 'gata']; for (let i = 4; i > 0; i--) { const j = (r() * (i + 1)) | 0, t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
  if (s.id === 'grotta1') pool.splice(0, 5, 'spikar', 'lava', 'horde');
  add('A', -8, 24, 'start'); add('D', -8, 8, 'strid'); add('C', -24, 8, pool[0]); add('E', 8, 8, pool[1]); add('F', 24, 8, pool[2]);
  add('G', -24, -8, v ? 'nyckel' : 'vila'); add('H', 24, -8, v ? 'vila' : 'nyckel'); add('S', 8, 24, 'skatt'); R.B = { k: 'B', x: 0, z: -16, t: 'boss', h: 14 };
  const L = [], link = (a, b, t) => { const p = R[a], q = R[b]; let x, z, ax; if (b === 'B') { if (a === 'D') { x = p.x; z = 0; ax = 1; } else { x = Math.sign(p.x) * 16; z = p.z; ax = 0; } } else { x = (p.x + q.x) / 2; z = (p.z + q.z) / 2; ax = p.x === q.x ? 1 : 0; } L.push({ a, b, x, z, ax, t }); };
  link('A', 'D'); link('D', 'C'); link('C', 'G'); link('D', 'E'); link('E', 'F'); link('F', 'H'); link(v ? 'H' : 'G', 'B', 'las'); link('S', 'E', 'spricka'); link('D', 'B', 'galler');
  return (s.pl = { m, R, L, inx: R.A.x, rum: Object.values(R) });
}
// Vilket rum en punkt ligger i (världens mått)
export function rumI(s, x, z) { const P = plan(s), a = x - s.x - .5, b = z - s.z - .5; for (const r of P.rum) if (Math.abs(a - r.x) <= r.h + .6 && Math.abs(b - r.z) <= r.h + .6) return r; return null; }

let TM = null;
const tema = () => TM || (TM = [
  { w: [B.STONE, B.MOSS, B.TRUNK, B.STONE], g: [B.DIRT, B.PATH, B.MOSS], p: B.TRUNK, l: B.GLOW, liq: B.GOO, hang: B.TRUNK, gold: B.CAP },
  { w: [B.YEL, B.STRAW, B.YEL, B.TRUNK], g: [B.SAND, B.STRAW, B.PATH], p: B.TRUNK, l: B.HONEY, liq: B.HONEY, hang: B.HONEY, gold: B.YEL },
  { w: [B.ICE, B.SNOW, B.ICE, B.STONE], g: [B.SNOW, B.ICE, B.SNOW], p: B.ICE, l: B.RUNE, liq: B.LAVA, hang: B.ICE, gold: B.RUNE },
  { w: [B.MESA, B.BRICK, B.BRICK, B.SAND], g: [B.SAND, B.BRICK, B.SAND], p: B.BONE, l: B.GLOW, liq: B.LAVA, hang: B.BONE, gold: B.YEL },
  { w: [B.DARK, B.DARK, B.MOSS, B.PINK], g: [B.DARK, B.MOSS, B.DARK], p: B.STEM, l: B.RUNE, liq: B.GOO, hang: B.PINK, gold: B.CAP },
]);

// Hugger ut grottan. set(x,y,z,kloss) i världens mått, y = golvets första luftkloss.
export function hugg(s, set, y, far) {
  const P = plan(s), T = tema()[s.b], X = s.x, Z = s.z, b0 = s.b, h2 = (a, b, c = 0) => hash2(X + a, Z + b, c);
  const box = (a, b, c, w, h, d, t) => { for (let j = 0; j < h; j++) for (let k = 0; k < d; k++) for (let i = 0; i < w; i++) set(X + a + i, y + b + j, Z + c + k, t); };
  const vagg = (i, j, k) => b0 === 1 ? ((j + ((i + k) >> 1 & 1)) % 3 === 0 ? B.TRUNK : B.YEL) : b0 === 3 ? (j === 3 ? B.YEL : (j * 7 + i + k) % 5 === 0 ? B.SAND : B.BRICK) : T.w[(h2(i >> 1, k + j * 13, 3) * 4) | 0];
  const golv = (i, k) => T.g[(h2(i >> 1, k >> 1, 4) * 3) | 0], ex = P.inx;
  if (!far) {
    for (const r of P.rum) { // skal, luft och golv
      const h = r.h, H = r.t === 'boss' ? BH : RH, w = h + 1;
      for (let k = -w; k <= w; k++) for (let i = -w; i <= w; i++) {
        const e = Math.max(Math.abs(i), Math.abs(k)), a = r.x + i, c = r.z + k, rough = h2(a, c, 5), top = H - (e >= h ? 1 + (rough * 2.5 | 0) : e === h - 1 && rough > .6 ? 1 : 0);
        for (let j = -2; j <= H + 1; j++) set(X + a, y + j, Z + c, e === w ? (j < 0 ? B.STONE : vagg(a, j, c)) : j < -1 ? B.STONE : j === -1 ? golv(a, c) : j < top ? B.AIR : vagg(a, j, c));
        if (e < h && e > 1 && rough < .045) { const L = 1 + (rough * 60 | 0); for (let j = 0; j < Math.min(L, H - 4); j++) set(X + a, y + H - 1 - j, Z + c, T.hang); } // hänger från taket
      }
      for (const [i, k] of [[-h, -h], [h, -h], [-h, h], [h, h]]) for (let j = 0; j < H; j++) set(X + r.x + i, y + j, Z + r.z + k, T.p);
      const lm = r.t === 'boss' ? [[-h, -7], [-h, 7], [h, -7], [h, 7], [-7, -h], [7, -h], [-7, h], [7, h]] : r.t === 'start' || r.t === 'vila' ? [[-h, -3], [h, 3], [-h, 3], [h, -3]] : [[-h, -4], [h, 4], [4, -h], [-4, h]];
      for (const [i, k] of lm) { box(r.x + i, 2, r.z + k, 1, 1, 1, T.p); box(r.x + i, 3, r.z + k, 1, 1, 1, T.l); }
    }
    for (const l of P.L) { // gångar genom väggarna
      for (let q = -2; q <= 2; q++) for (let u = -2; u <= 2; u++) { const a = l.x + (l.ax ? u : q), c = l.z + (l.ax ? q : u); for (let j = -1; j < 5; j++) set(X + a, y + j, Z + c, j < 0 ? (l.t === 'las' ? T.gold : golv(a, c)) : j < 4 || Math.abs(u) < 2 ? B.AIR : vagg(a, j, c)); }
    }
    for (const r of P.rum) {
      const bx = (i, j, k, w, h, d, t) => box(r.x + i, j, r.z + k, w, h, d, t);
      if (r.t === 'lava') {
        for (let k = -5; k <= 5; k++) for (let i = -5; i <= 5; i++) { bx(i, -1, k, 1, 1, 1, B.AIR); bx(i, -2, k, 1, 1, 1, T.liq); }
        for (const [i, k] of [[-1, -1], [-4, -1], [3, -1], [-1, -4], [-1, 3], [-5, 4], [4, -5], [-5, -5], [4, 4]]) bx(i, -2, k, 2, 2, 2, vagg(i, 1, k));
      } else if (r.t === 'spikar') { for (const k of [-5, -2, 1, 4]) r.k === 'E' ? bx(k, -1, -5, 2, 1, 11, B.DARK) : bx(-5, -1, k, 11, 1, 2, B.DARK); }
      else if (r.t === 'kula') { for (const k of [-4, 3]) r.k === 'E' ? bx(k, -1, -6, 2, 1, 13, B.DARK) : bx(-6, -1, k, 13, 1, 2, B.DARK); }
      else if (r.t === 'gata') { for (const [i, k] of [[-4, -4], [4, -4], [4, 4], [-4, 4]]) bx(i, -1, k, 1, 1, 1, B.IRON); bx(-1, -1, -1, 3, 1, 3, T.gold); }
      else if (r.t === 'nyckel') { bx(-2, -1, -2, 5, 1, 5, T.gold); }
      else if (r.t === 'vila') { for (const [i, k] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) bx(i, -1, k, 1, 1, 1, B.STONE); bx(0, -1, 0, 1, 1, 1, B.GLOW); bx(-3, 0, -1, 1, 1, 3, B.TRUNK); bx(3, 0, -1, 1, 1, 3, B.TRUNK); bx(4, 0, 4, 2, 2, 2, B.PLANK); bx(-5, 0, 4, 2, 1, 2, B.CANVAS); }
      else if (r.t === 'skatt') { for (let k = -5; k <= 5; k++) for (let i = -5; i <= 5; i++) if (h2(r.x + i, r.z + k, 9) > .62 && Math.abs(i) + Math.abs(k) > 3) bx(i, 0, k, 1, h2(i, k, 10) > .8 ? 2 : 1, 1, B.YEL); }
      else if (r.t === 'strid') { bx(-3, 0, -3, 1, 2, 1, T.p); bx(3, 0, 3, 1, 3, 1, T.p); }
      else if (r.t === 'horde') { for (let n = 0; n < 7; n++) { const i = -4 + (h2(n, 1, 11) * 9 | 0), k = -4 + (h2(n, 2, 11) * 9 | 0); if (Math.abs(i) > 2 && Math.abs(k) > 2) bx(i, 0, k, 1, 1, 1, B.BONE); } }
      else if (r.t === 'boss') {
        for (let k = -13; k <= 13; k++) for (let i = -13; i <= 13; i++) { const d = Math.hypot(i, k); if (Math.abs(d - 11) < .6 || Math.abs(d - 4) < .6) bx(i, -1, k, 1, 1, 1, T.gold); }
        for (const [i, k] of [[-10, -10], [9, -10], [-10, 9], [9, 9]]) { bx(i, 0, k, 2, 8, 2, T.p); bx(i, 5, k, 2, 1, 2, T.l); bx(i - 1, 0, k - 1, 4, 1, 4, B.STONE); }
        bx(-3, 0, -14, 7, 1, 3, T.gold); bx(-2, 1, -14, 5, 1, 2, T.gold); bx(-2, 2, -14, 1, 5, 1, T.p); bx(2, 2, -14, 1, 5, 1, T.p); bx(-1, 6, -14, 3, 2, 1, T.l);
      }
    }
  }
  // Ingången: en port i bergssidan och en väg in till första rummet
  if (!far) box(ex - 2, -1, 30, 5, 1, 34, B.PATH), box(ex - 2, 0, 30, 5, 5, 18, B.AIR);
  for (let k = 47; k < 64; k++) { const w = 3 + ((k - 46) / 5 | 0); box(ex - w, 0, k, w * 2 + 1, 13, 1, B.AIR); }
  box(ex - 6, 0, 45, 4, 8, 3, T.w[0]); box(ex + 3, 0, 45, 4, 8, 3, T.w[0]); box(ex - 6, 5, 45, 13, 4, 3, b0 === 3 ? B.BRICK : T.w[1]); box(ex - 4, 9, 45, 9, 1, 3, T.p); box(ex - 1, 6, 48, 3, 2, 1, T.gold);
  for (const q of [-5, 5]) { box(ex + q, 0, 48, 1, 3, 1, T.p); box(ex + q, 3, 48, 1, 1, 1, T.l); box(ex + q, 0, 56, 1, 2, 1, T.p); box(ex + q, 2, 56, 1, 1, 1, T.l); }
  if (!far) for (const k of [34, 40]) { box(ex - 3, 2, k, 1, 1, 1, T.l); box(ex + 3, 2, k + 3, 1, 1, 1, T.l); }
}
