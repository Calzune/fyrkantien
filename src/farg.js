// Färger och mönster som slumpas. Samma form kan få hur många utseenden som helst: grundfärgerna A, B och C byts mot dina egna.
import * as T from '../lib/three.js';
import { hash2 } from './world.js';
export const A = '#c86464', B = '#64c864', C = '#6464c8'; // grundfärgerna som formerna byggs i
const hx = c => typeof c === 'number' ? c : parseInt(c.slice(1), 16), sp = c => [(c >> 16) & 255, (c >> 8) & 255, c & 255], klam = v => v < 0 ? 0 : v > 255 ? 255 : v;
export const FARG = [ // färg, namnets början, namnets slut
  ['#e23b3b', '', 'röd'], ['#8f2434', 'vin', 'röd'], ['#ff6f91', '', 'rosa'], ['#ffb3cc', 'ljus', 'rosa'], ['#ff8a2b', '', 'orange'], ['#c8682c', 'rost', 'röd'], ['#ffd23c', '', 'gul'], ['#f2e6a0', 'vanilj', 'gul'], ['#a8d948', 'lime', 'grön'], ['#3f9d4a', '', 'grön'], ['#23583a', 'gran', 'grön'], ['#2fb8a0', 'hav', 'grön'], ['#7fe0e8', 'is', 'blå'], ['#3b82e0', '', 'blå'], ['#27408f', 'natt', 'blå'], ['#8a5ae0', '', 'lila'], ['#4a2a70', 'plommon', 'lila'], ['#c06ae0', 'syren', 'lila'],
  ['#f4f0e6', '', 'vit'], ['#25262e', '', 'svart'], ['#8a90a0', '', 'grå'], ['#8a5a34', '', 'brun'], ['#d8b07a', 'sand', 'gul'], ['#e8b648', 'guld', 'gul'], ['#6d7f3a', 'mossa', 'grön'], ['#e04898', 'hallon', 'röd'],
].map(([h, a, b]) => [h, a.replace('mossa', 'moss') + b]);
export const MONSTER = ['', 'randig', 'streckad', 'rutig', 'prickig', 'skotskrutig', 'stjärnig', 'hjärtprickig', 'zebrarandig', 'leopardfläckig', 'eldsflammig', 'regnbågsfärgad', 'lappad', 'tvåfärgad', 'dimmig', 'kosmisk', 'taggmönstrad', 'marmorerad'];
// böj: 0 en, 1 ett, 2 flera
export const boj = (o, n) => { if (!n) return o; if (/(rosa|lila|orange)$/.test(o)) return o; if (/blå$|grå$/.test(o)) return n === 1 ? o + 'tt' : o + 'a'; if (/vit$/.test(o)) return n === 1 ? o + 't' : o + 'a'; if (/röd$/.test(o)) return n === 1 ? o.slice(0, -1) + 'tt' : o + 'a'; if (/svart$/.test(o)) return n === 1 ? o : o + 'a'; if (/ad$/.test(o)) return n === 1 ? o.slice(0, -1) + 't' : o + 'e'; return n === 1 ? o + 't' : o + 'a'; };
const HJ = ['.....', '.#.#.', '#####', '#####', '.###.', '..#..'].reverse();
// Vilken av de tre färgerna en kloss får
export function pat(m, u, v, s, L) {
  switch (m) {
    case 1: return ((v + (s & 3)) & 3) < 2 ? 0 : 1; case 2: return ((u + 60) % 4 | 0) < 2 ? 0 : 1; case 3: return (((u + 60) >> 1) + ((v + 60) >> 1)) & 1; case 4: { const a = (u + 60) & 3, b = (v + 60) & 7; return b === 1 && a === 1 || b === 5 && a === 3 || b === 2 && a === 1 || b === 6 && a === 3 ? 1 : 0; }
    case 5: { const a = (u + 60) % 5 === 0, b = (v + 60) % 5 === 0; return a && b ? 2 : a || b ? 1 : 0; } case 6: return hash2(u + s, v * 3, 41) > .9 ? 2 : hash2(u, v + s, 42) > .93 ? 1 : 0; case 7: { const a = (u + 60 + (((v + 60) / 7 | 0) & 1) * 3) % 7, b = (v + 60) % 7; return b < 6 && a < 5 && HJ[b][a] === '#' ? 1 : 0; }
    case 8: return Math.sin(v * 1.25 + Math.sin(u * .55 + s) * 1.6) > .25 ? 1 : 0; case 9: { const a = hash2((u + s) >> 1, v >> 1, 43); return a > .72 ? 1 : a > .62 ? 2 : 0; } case 10: { const h = 2.5 + hash2(u, s, 44) * L * .55; return v < h - 2 ? 2 : v < h ? 1 : 0; }
    case 12: { const a = hash2((u + s) / 3 | 0, v / 3 | 0, 45); return a > .66 ? 2 : a > .33 ? 1 : 0; } case 13: return u < 0 ? 0 : 1; case 14: return hash2(u, v, s) < v / L ? 0 : 1; case 15: { const a = hash2(u + s, v, 46); return a > .95 ? 2 : Math.sin(u * .5 + s) + Math.sin(v * .6 - u * .2) > .7 ? 1 : 0; }
    case 16: return ((v + 60) % 6) < Math.abs(((u + 60) % 6) - 3) ? 1 : 0; case 17: return Math.abs(Math.sin(u * .4 + v * .35 + Math.sin(v * .7 + s) * 1.3)) < .22 ? 1 : 0; default: return 0;
  }
}
const REGN = [[232, 72, 72], [255, 150, 50], [255, 214, 60], [110, 206, 90], [80, 160, 240], [160, 100, 230]];
// Byter grundfärger mot egna. bas: [[grundfärg, index]], mal: tre färger, s: klossarnas storlek, g: 1 lyser färg tre, 2 även färg två
export function farga(geo, bas, mal, m, fro, s, g = 0) {
  const P = geo.attributes.position.array, Q = geo.attributes.normal.array, c0 = geo.attributes.color.array, n = c0.length / 4, c = new Uint8Array(c0), Bs = bas.map(([h, i]) => [...sp(hx(h)), i]), M = mal.map(h => sp(hx(h))); geo.computeBoundingBox(); const y0 = geo.boundingBox.min.y, L = Math.max(4, (geo.boundingBox.max.y - y0) / s);
  for (let i = 0; i < n; i += 4) {
    const o = i * 4, r = c0[o], gr = c0[o + 1], b = c0[o + 2]; let be = 18, bi = -1, bf = 1; for (const q of Bs) { const f = (r * q[0] + gr * q[1] + b * q[2]) / (q[0] * q[0] + q[1] * q[1] + q[2] * q[2]); if (f < .5 || f > 1.32) continue; const e = Math.abs(r - q[0] * f) + Math.abs(gr - q[1] * f) + Math.abs(b - q[2] * f); if (e < be) { be = e; bi = q[3]; bf = f; } } if (bi < 0) continue;
    let k = bi, rgn = 0; if (bi === 0 && m) { let x = 0, y = 0, z = 0; for (let j = 0; j < 4; j++) { const a = (i + j) * 3; x += P[a]; y += P[a + 1]; z += P[a + 2]; } const nx = Math.abs(Q[i * 3]) > .5, ny = Math.abs(Q[i * 3 + 1]) > .5; x = Math.floor(x / 4 / s + .01); y = Math.floor((y / 4 - y0) / s + .01); z = Math.floor(z / 4 / s + .01); const u = nx ? z : x, v = ny ? z + 40 : y; if (m === 11) rgn = REGN[((ny ? z + 60 : y) >> 1) % 6]; else k = pat(m, u, v, fro, L); }
    const t = rgn || M[k]; for (let j = 0; j < 4; j++) { const a = (i + j) * 4; c[a] = klam(t[0] * bf); c[a + 1] = klam(t[1] * bf); c[a + 2] = klam(t[2] * bf); if (g && (k === 2 || g > 1 && k === 1)) c[a + 3] = 0; }
  }
  const G = new T.BufferGeometry(); G.setAttribute('position', geo.attributes.position); G.setAttribute('normal', geo.attributes.normal); G.setAttribute('color', new T.BufferAttribute(c, 4, true)); G.setIndex(geo.index); G.boundingSphere = geo.boundingSphere; return G;
}
const rnd = Math.random, ri = n => rnd() * n | 0, ljus = h => { const [r, g, b] = sp(hx(h)); return r * .3 + g * .59 + b * .11; }, av = (a, b) => { const x = sp(hx(a)), y = sp(hx(b)); return Math.abs(x[0] - y[0]) + Math.abs(x[1] - y[1]) + Math.abs(x[2] - y[2]); };
const vrid = h => { const q = sp(hx(h)), k = .9 + rnd() * .2; return '#' + q.map(v => klam(Math.round(v * k + (rnd() - .5) * 18)).toString(16).padStart(2, '0')).join(''); };
// Tre färger som syns mot varandra, och ett mönster
export function slumpa(tak = 1) {
  const a = ri(FARG.length); let b = ri(FARG.length), c = ri(FARG.length), n = 0; while (av(FARG[a][0], FARG[b][0]) < 190 && n++ < 40) b = ri(FARG.length); n = 0; while ((av(FARG[a][0], FARG[c][0]) < 170 || av(FARG[b][0], FARG[c][0]) < 150 || ljus(FARG[c][0]) < 90) && n++ < 60) c = ri(FARG.length);
  const g = rnd() < .22 * tak ? rnd() < .25 ? 2 : 1 : 0; return { c: [vrid(FARG[a][0]), vrid(FARG[b][0]), vrid(FARG[c][0])], m: rnd() < .34 ? 0 : 1 + ri(MONSTER.length - 1), s: ri(1000), g, f: a };
}
