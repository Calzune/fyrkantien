// Djuphål: stora hål i botten av sjöar och hav, med något övergivet längst ner. Bara matematik, delas med arbetstrådarna.
import { B, SEA, hash2 } from './world.js';
const sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// Högst ett hål per ruta, och bara där det redan är vatten. w.raw är marken innan något har byggts
export function djupIn(w, cx, cz, C) {
  for (let i = 0; i < 9; i++) {
    const x = Math.floor((cx + .14 + .72 * hash2(cx * 7 + i, cz, 611)) * C), z = Math.floor((cz + .14 + .72 * hash2(cx, cz * 7 + i, 612)) * C); if (w.raw(x, z) > SEA - 2.4) continue;
    const ring = q => { let n = 0; for (let k = 0; k < 8; k++) if (w.raw(x + Math.sin(k * .785) * q, z + Math.cos(k * .785) * q) < SEA - 1.2) n++; return n; }, stor = ring(11) > 6; if (!stor && ring(6.5) < 7) continue; const R = stor ? 16 + 6 * hash2(cx, cz, 613) : 13;
    let ok = true; for (const f of w.fixed) if (Math.hypot(x - f.x, z - f.z) < (f.kind === 'grotta' ? 66 : f.kind === 'bridge' ? 24 : f.luft ? 0 : f.r * 1.55) + R + 4) { ok = false; break; } for (let a = -1; ok && a < 2; a++) for (let b = -1; ok && b < 2; b++) { const f = w.stampIn(cx + a, cz + b); if (f && f.r && Math.hypot(x - f.x, z - f.z) < (f.kind === 'grotta' ? 60 : f.r * 1.55) + R) ok = false; } if (!ok) continue;
    const D = 8 + 3 * hash2(cx, cz, 614), t = Math.floor(hash2(cx, cz, 615) * 5); return { kind: 'djup', dj: 1, x, z, r: 0, R, D, y: Math.max(3, Math.floor(w.raw(x + .5, z + .5) - D)), tema: t, id: `dy${cx}_${cz}`, seed: Math.floor(hash2(cx, cz, 616) * 1e9) };
  }
  return null;
}
export const djupa = (s, h, d2) => h < SEA - .6 && d2 < s.R * s.R ? Math.max(3.5, h - s.D * (1 - sm(s.R * .54, s.R, Math.sqrt(d2))) * Math.min(1, (SEA - .6 - h) / 1.6)) : h;

export function byggDjup(s, set, w) {
  const { x, z } = s, y = s.y + 1, H = (a, b, k) => hash2(x + a, z + b, k), box = (a, b, c, W, h, d, t) => { for (let j = 0; j < h; j++) for (let k = 0; k < d; k++) for (let i = 0; i < W; i++) set(x + a + i, y + b + j, z + c + k, t); }, golv = (a, b) => w.colH(x + a, z + b) + 1 - y;
  // tång och lysande snäckor
  for (let i = 0; i < 34; i++) { const a = H(i, 1, 1) * 6.28, q = 5 + H(i, 2, 1) * (s.R - 6), X = Math.round(Math.sin(a) * q), Z = Math.round(Math.cos(a) * q); if (!set.nara(x + X, z + Z, 1)) continue; const g = golv(X, Z); if (y + g > SEA - 4) continue; const L = Math.min(2 + H(i, 3, 1) * 6 | 0, SEA - 3 - y - g); if (i % 5 === 0) box(X, g, Z, 1, 1, 1, i % 2 ? B.GLOW : B.RUNE); else if (i % 7 === 0) { box(X, g, Z, 2, 2, 1, B.KORALL + i % 3); box(X, g + 2, Z, 1, 1 + i % 3, 1, B.KORALL + i % 3); } else for (let j = 0; j < L; j++) set(x + X + (j & 2 ? i & 1 : 0), y + g + j, z + Z, B.PALM); }
  const t = s.tema;
  if (t === 0) { // ett skepp som gick av på mitten
    for (const [Z0, u] of [[-10, 1], [3, -1]]) for (let k = 0; k < 8; k++) { const b = u > 0 ? Math.min(4, 1 + k) : Math.min(4, 8 - k), h = 3 + (u > 0 ? (7 - k) >> 2 : k >> 2); for (let i = -b; i <= b; i++) for (let j = 0; j < h + 1; j++) { const sida = Math.abs(i) === b, bott = j === 0; if (sida && !(H(i * 3 + k, j, 5) > .82) || bott) box(i, j, Z0 + k, 1, 1, 1, j === h ? B.TRUNK : B.PLANK); } }
    box(0, 0, -5, 1, 9, 1, B.TRUNK); box(-3, 7, -5, 7, 1, 1, B.TRUNK); box(-3, 4, -5, 3, 3, 1, B.CANVAS); box(1, 5, -5, 2, 2, 1, B.CANVAS); box(-5, 0, 13, 3, 2, 2, B.IRON);
  } else if (t === 1) { // ett tempel för någon som gillade att simma
    for (let i = 0; i < 8; i++) { const a = i * .785 + .39, X = Math.round(Math.sin(a) * 9), Z = Math.round(Math.cos(a) * 9), g = golv(X, Z), h = 3 + H(i, 4, 6) * 6 | 0; box(X - 1, g, Z - 1, 3, 1, 3, B.RUIN); box(X, g + 1, Z, 1, h, 1, i & 1 ? B.RUIN : B.MOSS); if (h > 5) box(X - 1, g + h, Z - 1, 3, 1, 3, B.RUIN); }
    for (let k = -4; k <= 4; k++) for (let i = -4; i <= 4; i++) { const d = Math.hypot(i, k); if (d < 4.5) set(x + i, y - 1, z + k, d > 3.4 ? B.RUNE : (i + k) & 1 ? B.RUIN : B.PATH); }
  } else if (t === 2) { // korallträdgården
    for (let i = 0; i < 13; i++) { const a = i * .483, q = 6 + H(i, 5, 7) * 6, X = Math.round(Math.sin(a) * q), Z = Math.round(Math.cos(a) * q), g = golv(X, Z), h = 2 + H(i, 6, 7) * 5 | 0, c = B.KORALL + i % 3; box(X, g, Z, 2, h, 2, c); for (const [p, r] of [[-2, 0], [2, 1], [0, -2], [1, 2]]) if (H(i + p, r, 8) > .35) { box(X + p, g + (h >> 1), Z + r, 1, 2 + (i & 1), 1, c); box(X + Math.sign(p), g + (h >> 1), Z + Math.sign(r), 1, 1, 1, c); } if (i % 4 === 0) box(X, g + h, Z, 2, 1, 2, B.GLOW); }
  } else if (t === 3) { // någons vardagsrum
    for (let k = -5; k <= 6; k++) for (let i = -6; i <= 6; i++) set(x + i, y - 1, z + k, Math.abs(i) < 4 && Math.abs(k) < 4 ? (Math.abs(i) === 3 || Math.abs(k) === 3 ? B.YEL : B.CAP) : B.PLANK);
    box(-4, 0, -5, 9, 1, 3, B.CLOTH); box(-4, 1, -5, 9, 2, 1, B.CLOTH); box(-5, 0, -5, 1, 2, 3, B.CLOTH); box(5, 0, -5, 1, 2, 3, B.CLOTH); box(-6, 0, 3, 3, 2, 2, B.TRUNK); box(-6, 2, 3, 3, 3, 1, B.IRON); box(-5, 3, 4, 1, 1, 1, B.RUNE); box(5, 0, 4, 1, 6, 1, B.TRUNK); box(4, 5, 3, 3, 2, 3, B.YEL); box(5, 5, 4, 1, 1, 1, B.GLOW); box(-6, 0, -1, 1, 5, 2, B.PLANK); box(-6, 2, -1, 1, 1, 2, B.POLKA);
  } else { // resterna av något som var väldigt stort
    for (let k = -11; k < 9; k++) { const g = golv(0, k); box(0, Math.max(g, 0) + 1 + (Math.abs(k) < 5 ? 1 : 0), k, 1, 1, 1, B.BONE); if (k % 3 === 0 && k > -8) { const h = 5 - Math.abs(k) * .3 | 0; for (const u of [-1, 1]) { box(u * 2 - (u > 0 ? 0 : 1), 3, k, 2, 1, 1, B.BONE); box(u * 4, 1, k, 1, Math.max(1, h - 2), 1, B.BONE); box(u * 3, h > 3 ? h - 1 : 2, k, 1, 1, 1, B.BONE); } } }
    box(-3, 0, 9, 7, 4, 6, B.BONE); box(-2, 1, 14, 5, 1, 2, 0); box(-3, 2, 12, 1, 1, 2, B.DARK); box(3, 2, 12, 1, 1, 2, B.DARK); for (let i = -2; i < 3; i += 2) box(i, 1, 14, 1, 1, 1, B.STEM); box(-4, 1, -14, 9, 3, 1, B.BONE); box(-2, 1, -13, 5, 2, 2, B.BONE);
  }
  for (let j = 0; j < 4; j++) box(-1, j, 1, 3, 1, 3, 0); // plats för kistan
}
