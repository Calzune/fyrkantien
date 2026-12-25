// Tvillinggrottorna: ritningen. Två spår sida vid sida med stora rum emellan, där man bara kommer vidare ihop.
// Bara matematik, så att arbetstrådarna och spelet alltid är överens. Används av grottor.js.
import { B, hash2 } from './world.js';
export const HALV = ['hall', 'karta', 'ljus', 'klock', 'byte', 'tvill'];
export const HB = 256; // biten för den första klarade delen. Sex delar i följd
export const FARG = ['#ff5a5a', '#5aa8ff', '#ffd23c'];
const RD = [[1, 0], [-1, 0], [0, 1], [0, -1]], M = 6;
// Höger om den som går åt hållet d
export const hoger = d => [-d[1], d[0]];

export function tvaPlan(s, nytt, r) { for (let i = 0; i < 400; i++) { const P = forsok(s, nytt(), r); if (P) return P; } return null; }
function forsok(s, y, r) {
  const { R, L, ruta, key, ny, gang, blanda } = y, fri = ([i, j]) => Math.abs(i) <= M && Math.abs(j) <= M && !ruta.has(key(i, j)), pl = (a, b, n = 1) => [a[0] + b[0] * n, a[1] + b[1] * n];
  const typ = blanda([...HALV]); if (['karta', 'klock', 'tvill'].includes(typ[0])) { const i = typ.indexOf(r() < .5 ? 'hall' : 'ljus'); [typ[0], typ[i]] = [typ[i], typ[0]]; }
  let hor = [(r() * (M * 2) | 0) - M, (r() * (M * 2) | 0) - M], block = [hor, [hor[0] + 1, hor[1]], [hor[0], hor[1] + 1], [hor[0] + 1, hor[1] + 1]], bk = 'A', d0 = null, h = 0; const rs = r() < .5 ? 1 : 0;
  ny('A', 'tstart', block, 0); R.A.d = [0, 1];
  for (let q = 0; q < 3; q++) {
    let ok = 0; for (const d of blanda([...RD])) {
      if (d0 && d[0] === -d0[0] && d[1] === -d0[1]) continue; const H = hoger(d), fram = [...block].sort((a, b) => (b[0] - a[0]) * d[0] + (b[1] - a[1]) * d[1]).slice(0, 2).sort((a, b) => (a[0] - b[0]) * H[0] + (a[1] - b[1]) * H[1]), alla = []; for (const c of fram) for (let n = 1; n < 5; n++) alla.push(pl(c, d, n)); if (!alla.every(fri)) continue;
      const nk = q < 2 ? 'K' + (q + 1) : 'B', nb = [pl(fram[0], d, 3), pl(fram[1], d, 3), pl(fram[0], d, 4), pl(fram[1], d, 4)]; let fv = [bk, fram[0]], fh = [bk, fram[1]];
      for (let n = 1; n < 3; n++, h++) {
        const cv = pl(fram[0], d, n), ch = pl(fram[1], d, n), t = typ[h], x = (h + rs) & 1; for (const [k, c, sid, roll] of [['V' + h, cv, 1, x ? 0 : 1], ['H' + h, ch, -1, x ? 1 : 0]]) Object.assign(ny(k, 't' + t, [c], 0), { typ: t, del: h, roll, sid, d, par: (sid > 0 ? 'H' : 'V') + h });
        for (const [f, k, c] of [[fv, 'V' + h, cv], [fh, 'H' + h, ch]]) gang(f[0], k, f[1], c, n > 1 ? 'port' : undefined, n > 1 ? HB << (h - 1) : 0);
        if (t !== 'karta') gang('V' + h, 'H' + h, cv, ch, 'fonster'); fv = ['V' + h, cv]; fh = ['H' + h, ch];
      }
      ny(nk, q < 2 ? 'mote' : 'boss', nb, q < 2 ? 0 : 2); R[nk].d = d; gang(fv[0], nk, fv[1], nb[0], 'port', HB << (h - 1)); gang(fh[0], nk, fh[1], nb[1], 'port', HB << (h - 1)); block = nb; bk = nk; d0 = d; ok = 1; break;
    }
    if (!ok) return null;
  }
  return { m: 1, R, L, inx: R.A.x, rum: Object.values(R), regel: null, tva: typ };
}

// Kartrummet: fem gånger fem plattor. En väg som hänger ihop från början till slut, samma hos alla
export function kartVag(s, h) {
  const V = new Set(); let c = hash2(s.seed & 65535, h, 61) * 5 | 0; for (let q = 0; q < 5; q++) { V.add(q * 5 + c); if (q === 4) break; const n = Math.max(0, Math.min(4, c + (hash2(s.seed & 65535, h * 7 + q, 62) * 3 | 0) - 1)); if (n !== c) V.add(q * 5 + n); c = n; } return V;
}
// Vilken platta en punkt ligger på. u åt höger, v framåt, räknat från rummets mitt
export const platta = (u, v) => { const c = Math.floor((u + 5.5) / 2), q = Math.floor((v + 5.5) / 2); return c < 0 || c > 4 || q < 0 || q > 4 ? -1 : q * 5 + c; };
export const ljusOrd = (s, h) => { const a = hash2(s.seed & 65535, h, 71) * 6 | 0; return [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]][a]; };
export const LV = [-4, 0, 4]; // var ljusväggarna står
export const BP = [[-6, -6], [6, 6], [6, -6], [-6, 6]]; // plattorna hos Portvakten

// Det som byggs av klossar i varje rum. bx: låda räknat från rummets mitt, T: temat
export function tvaRum(r, bx, T, h2, H) {
  const d = r.d || [0, 1], p = hoger(d), o = (u, j, v, t) => bx(u * p[0] + v * d[0], j, u * p[1] + v * d[1], 1, 1, 1, t), rad = (v, j, t, w = 6) => { for (let u = -w; u <= w; u++) o(u, j, v, t); }, ring = (R, t) => { for (let k = -R; k <= R; k++) for (let i = -R; i <= R; i++) if (Math.abs(Math.hypot(i, k) - R) < .6) bx(i, -1, k, 1, 1, 1, t); };
  if (r.t === 'tstart') { ring(11, T.gold); ring(4, T.gold); for (const [i, k] of [[-9, -9], [8, -9], [-9, 8], [8, 8]]) { bx(i, 0, k, 2, 3 + (h2(i, k, 6) * 4 | 0), 2, T.p); } return; }
  if (r.t === 'mote') { ring(9, T.gold); for (const [i, k] of [[-8, -8], [7, -8], [-8, 7], [7, 7]]) { bx(i, 0, k, 2, 5 + (h2(i, k, 6) * 4 | 0), 2, T.p); bx(i, 3, k, 2, 1, 2, T.l); } for (const [i, k] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) bx(i, -1, k, 1, 1, 1, B.STONE); bx(0, -1, 0, 1, 1, 1, B.GLOW); for (const [i, k] of [[-4, 0], [4, 0]]) bx(i, 0, k - 1, 1, 1, 3, B.TRUNK); return; }
  const trad = v => { for (let u = 2; u <= 6; u++) o(u * r.sid, -1, v, T.gold); }; // en guldtråd i golvet visar att rummen hör ihop
  if (r.typ === 'hall') { if (r.roll) { for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) o(u, -1, v, T.gold); trad(0); } else { for (let u = -6; u <= 6; u++) if (Math.abs(u) > 2) for (let j = 0; j < H; j++) o(u, j, -3, j === 3 ? T.p : T.w[(u + j & 3)]); for (let u = -2; u < 3; u++) for (let j = 4; j < H; j++) o(u, j, -3, T.p); rad(-3, -1, T.gold, 2); trad(0); } }
  else if (r.typ === 'karta') { for (let v = -5; v <= 4; v++) for (let u = -6; u <= 6; u++) { if (!r.roll) { o(u, -1, v, B.AIR); o(u, -2, v, T.liq); } else { const n = platta(u, v); o(u, -1, v, n < 0 ? T.p : (n + (n / 5 | 0)) & 1 ? T.g[0] : T.w[0]); } } rad(5, -1, T.gold); rad(-6, -1, T.gold); }
  else if (r.typ === 'ljus') { if (r.roll) { for (const v of LV) trad(v); } else for (const v of LV) { rad(v, -1, T.gold); for (const u of [-6, 6]) for (let j = 0; j < 4; j++) o(u, j, v, T.p); } }
  else if (r.typ === 'klock') { ring(4, T.gold); for (const u of [-2, 2]) for (let j = 0; j < 5; j++) o(u, j, 0, T.p); for (let u = -3; u <= 3; u++) o(u, 5, 0, T.p); trad(0); }
  else if (r.typ === 'byte') { ring(5, T.gold); for (let u = -1; u < 2; u++) o(u, -1, 4, T.gold); o(0, 0, 5, T.p); trad(4); }
  else if (r.typ === 'tvill') { ring(5, T.gold); ring(2, T.gold); trad(0); for (const [u, v] of [[-5, -5], [5, 5]]) for (let j = 0; j < 3; j++) o(u, j, v, T.p); }
}
