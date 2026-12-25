// Gör trianglar av klossar. Ljus, skugga och skymda hörn bakas in här, så att telefonens
// grafikkrets slipper räkna ut skuggor varje bildruta.
import { CH, H, SEA, B, BIOME, hash2, FIXED_COLOR, rngFrom } from './world.js';

const PAD = 20, W = CH + PAD * 2, WW = W * W;
const SUN = [.52, .74, .42]; // samma riktning som i terrain.js
{ const l = Math.hypot(...SUN); for (let i = 0; i < 3; i++) SUN[i] /= l; }
export const SUN_DIR = SUN;

const EMI = new Uint8Array(64); EMI[B.GLOW] = EMI[B.RUNE] = EMI[B.LAVA] = EMI[B.HONEY] = EMI[B.GOO] = EMI[B.GLASS] = 1;

class Buf {
  constructor(n) { this.pos = new Uint8Array(n * 16); this.col = new Uint8Array(n * 16); this.ext = null; this.n = 0; this.cap = n; }
  grow() { const c = this.cap * 2, p = new Uint8Array(c * 16), q = new Uint8Array(c * 16); p.set(this.pos); q.set(this.col); this.pos = p; this.col = q; if (this.ext) { const e = new Uint8Array(c * 4); e.set(this.ext); this.ext = e; } this.cap = c; }
}
const buf = new Buf(9000);

// Riktningar: [axel, tecken]. För varje riktning anges u- och v-axel så att varvet blir rätt.
const DIRS = [
  { a: 0, s: 1, u: 2, v: 1, flip: 1 }, { a: 0, s: -1, u: 2, v: 1, flip: 0 },
  { a: 1, s: 1, u: 0, v: 2, flip: 1 }, { a: 1, s: -1, u: 0, v: 2, flip: 0 },
  { a: 2, s: 1, u: 0, v: 1, flip: 0 }, { a: 2, s: -1, u: 0, v: 1, flip: 1 },
];
const STR = [1, WW, W]; // steg i x, y, z

const vol = new Uint8Array(WW * H), topY = new Int16Array(WW);
const sunC = new Float32Array(WW * H).fill(-1), skyC = new Float32Array(WW * H).fill(-1);
const touched = new Int32Array(200000); let nt = 0;
const mask = new Int32Array(CH * H), mLight = new Uint32Array(CH * H);
const cq = new Float32Array(4), sq = new Float32Array(4), aq = new Uint8Array(4), rgb = [0, 0, 0];

// Under tak i en grotta finns ingen sol. Då bär samma siffra i stället ljuset från lyktorna.
const lampor = []; let grott = false;
function lyktAt(x, y, z) {
  let b = 0;
  for (let n = 0; n < lampor.length; n += 3) {
    const dx = lampor[n] - x, dy = lampor[n + 1] - y, dz = lampor[n + 2] - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > 110) continue; const d = Math.sqrt(d2), q = (1 - d / 10.5) ** 1.25; if (q <= b) continue;
    let fri = 1; for (let k = 1.2; k < d - .9; k += .8) { const u = k / d; if (vol[((x + .5 + dx * u) | 0) + ((z + .5 + dz * u) | 0) * W + ((y + .5 + dy * u) | 0) * WW]) { fri = 0; break; } }
    if (fri) b = q;
  }
  return Math.min(1, b);
}
function sunAt(i, x, y, z) {
  let v = sunC[i]; if (v >= 0) return v;
  if (grott && topY[x + z * W] > y + 5) { v = lyktAt(x, y, z); sunC[i] = v; if (nt < touched.length) touched[nt++] = i; return v; }
  let px = x + .5, py = y + .5, pz = z + .5; v = 1;
  for (let k = 0; k < 40; k++) {
    px += SUN[0] * .9; py += SUN[1] * .9; pz += SUN[2] * .9;
    if (py >= maxY || px >= W || pz >= W) break;
    if (vol[(px | 0) + (pz | 0) * W + (py | 0) * WW]) { v = Math.min(.55, k * .012); break; }
  }
  sunC[i] = v; if (nt < touched.length) touched[nt++] = i; return v;
}
function skyAt(i, x, y, z) {
  let v = skyC[i]; if (v >= 0) return v;
  let c = 0;
  for (let k = -4; k <= 4; k += 2) for (let j = -4; j <= 4; j += 2) { const t = topY[(x + j) + (z + k) * W]; if (t > y) c += Math.min(1, .55 + (t - y) * .09); }
  v = 1 - c / 25 * .95; if (v < .08 && !(grott && topY[x + z * W] > y + 5)) v = .1; skyC[i] = v; if (nt < touched.length) touched[nt++] = i; return v;
}
let maxY = H;

export function meshChunk(world, get, cx, cz, wantDecor) {
  // Samla ihop ytan med kanter från grannarna
  maxY = 0; const chunks = [];
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const c = get(cx + i, cz + j); chunks.push(c); }
  for (const c of chunks) { if (c.maxY === undefined) { let y = H - 1; const w = new Uint32Array(c.buffer); for (; y > 0; y--) { let any = 0; for (let k = y * 256, e = k + 256; k < e; k++) if (w[k]) { any = 1; break; } if (any) break; } c.maxY = y + 1; } if (c.maxY > maxY) maxY = c.maxY; }
  maxY = Math.min(H, maxY + 1);
  for (let y = 0; y < maxY; y++) for (let z = 0; z < W; z++) {
    const gz = z - PAD, zc = gz < 0 ? 0 : gz >= CH ? 2 : 1, lz = gz - (zc - 1) * CH, o = z * W + y * WW, q = lz * CH + y * 1024;
    const a = chunks[zc * 3], b = chunks[zc * 3 + 1], c = chunks[zc * 3 + 2];
    for (let k = 0; k < PAD; k++) { vol[o + k] = a[q + CH - PAD + k]; vol[o + PAD + CH + k] = c[q + k]; }
    vol.set(b.subarray(q, q + CH), o + PAD);
  }
  topY.fill(0);
  for (let i = 0; i < WW; i++) { let y = maxY - 1; while (y > 0 && !vol[i + y * WW]) y--; topY[i] = y; }
  for (let i = 0; i < nt; i++) { sunC[touched[i]] = -1; skyC[touched[i]] = -1; } nt = 0;

  // Lyktor behövs bara där det finns en grotta
  lampor.length = 0; grott = false; for (const s of world.stampsNear(cx * CH + 16, cz * CH + 16)) if ((s.kind === 'grotta' || s.kind === 'portal') && (s.virr || Math.abs(s.x - cx * CH - 16) < 66 && Math.abs(s.z - cz * CH - 16) < 66)) { grott = true; for (let y = s.y - 2; y < Math.min(maxY, s.y + 13); y++) for (let z = 1; z < W - 1; z++) for (let x = 1, i = 1 + z * W + y * WW; x < W - 1; x++, i++) if (EMI[vol[i]] && (y > s.y || (x + 2 * z) % 5 === 0)) lampor.push(x, y, z); break; }
  buf.n = 0; buf.ext = null;
  const x0 = cx * CH, z0 = cz * CH, g = world.colorGrid(x0, z0, 8, 4); let minY = H, topMax = 0;
  const me = chunks[4], lim = [CH, maxY, CH], cur = [0, 0, 0];

  for (let di = 0; di < 6; di++) {
    const D = DIRS[di], A = D.a, U = D.u, V = D.v, nu = lim[U], nv = lim[V], sA = STR[A] * D.s, sU = STR[U], sV = STR[V];
    for (let k = 0; k < lim[A]; k++) {
      let any = 0; cur[A] = k;
      if (A === 1 && k >= me.maxY) continue;
      for (let v = 0; v < nv; v++) for (let u = 0; u < nu; u++) {
        const mi = u + v * nu; mask[mi] = 0; cur[U] = u; cur[V] = v;
        const x = cur[0], y = cur[1], z = cur[2], i = (x + PAD) + (z + PAD) * W + y * WW, t = vol[i];
        if (!t) continue; if (y === 0) { if (di === 3) continue; }
        if (vol[i + sA]) continue;
        any = 1;
        if (EMI[t]) { mask[mi] = t; mLight[mi] = 0xffffffff; continue; }
        const f = i + sA, fx = x + PAD + (A === 0 ? D.s : 0), fy = y + (A === 1 ? D.s : 0), fz = z + PAD + (A === 2 ? D.s : 0);
        // ljus i fyra hörn: 2 bitar skymning, 3 bitar himmel, 3 bitar sol per hörn
        let L = 0;
        for (let c = 0; c < 4; c++) {
          const du = c & 1 ? 1 : -1, dv = c & 2 ? 1 : -1;
          const i1 = f + du * sU, i2 = f + dv * sV, i3 = i1 + dv * sV;
          const s1 = vol[i1] ? 1 : 0, s2 = vol[i2] ? 1 : 0, s3 = vol[i3] ? 1 : 0;
          const ao = s1 && s2 ? 0 : 3 - s1 - s2 - s3;
          let sn = sunAt(f, fx, fy, fz), sk = skyAt(f, fx, fy, fz), n = 1;
          const ux = U === 0 ? du : 0, uz = U === 2 ? du : 0, vy = V === 1 ? dv : 0, vz = V === 2 ? dv : 0;
          if (!s1) { sn += sunAt(i1, fx + ux, fy, fz + uz); sk += skyAt(i1, fx + ux, fy, fz + uz); n++; }
          if (!s2 && fy + vy >= 0) { sn += sunAt(i2, fx, fy + vy, fz + vz); sk += skyAt(i2, fx, fy + vy, fz + vz); n++; }
          if (!s3 && !(s1 && s2) && fy + vy >= 0) { sn += sunAt(i3, fx + ux, fy + vy, fz + uz + vz); sk += skyAt(i3, fx + ux, fy + vy, fz + uz + vz); n++; }
          L |= (ao | (Math.round(sk / n * 7) << 2) | (Math.round(sn / n * 7) << 5)) << (c * 8);
        }
        mask[mi] = t; mLight[mi] = L >>> 0;
      }
      if (!any) continue;
      for (let v = 0; v < nv; v++) for (let u = 0; u < nu;) {
        const mi = u + v * nu, t = mask[mi]; if (!t) { u++; continue; }
        const L = mLight[mi], b0 = L & 255, flat = b0 === ((L >>> 8) & 255) && b0 === ((L >>> 16) & 255) && b0 === (L >>> 24);
        let w = 1, h = 1; const side = A !== 1 && t === B.GRASS;
        if (flat) {
          while (u + w < nu && w < 16 && mask[mi + w] === t && mLight[mi + w] === L) w++;
          if (!side) grow: for (; v + h < nv && h < 16; h++) for (let q = 0; q < w; q++) { const j = mi + q + h * nu; if (mask[j] !== t || mLight[j] !== L) break grow; }
        }
        for (let a = 0; a < h; a++) for (let q = 0; q < w; q++) mask[mi + q + a * nu] = 0;
        // fyrkanten
        if (buf.n >= buf.cap) buf.grow();
        cur[A] = k + (D.s > 0 ? 1 : 0);
        const emi = EMI[t];
        const a0 = L & 3, a1 = (L >>> 8) & 3, a2 = (L >>> 16) & 3, a3 = (L >>> 24) & 3;
        const turn = !flat && a0 + a3 < a1 + a2 || (!flat && a0 + a3 === a1 + a2 && Math.abs(((L >>> 5) & 7) - (L >>> 29)) > Math.abs(((L >>> 13) & 7) - ((L >>> 21) & 7)));
        const ord = D.flip ? (turn ? [1, 0, 2, 3] : [0, 2, 3, 1]) : (turn ? [1, 3, 2, 0] : [0, 1, 3, 2]);
        let p = buf.n * 16;
        for (let q = 0; q < 4; q++, p += 4) {
          const c = ord[q], l = (L >>> (c * 8)) & 255;
          cur[U] = u + (c & 1 ? w : 0); cur[V] = v + (c & 2 ? h : 0);
          const X = cur[0], Y = cur[1], Z = cur[2];
          buf.pos[p] = X; buf.pos[p + 1] = Y; buf.pos[p + 2] = Z;
          buf.pos[p + 3] = emi ? 6 | (3 << 3) | (7 << 5) : di | ((l & 3) << 3) | (((l >> 2) & 7) << 5);
          world.color(t, x0 + X, Y, z0 + Z, rgb, g);
          buf.col[p] = rgb[0]; buf.col[p + 1] = rgb[1]; buf.col[p + 2] = rgb[2];
          buf.col[p + 3] = (((l >> 5) & 7) * 18) | (side ? 128 : 0);
          if (Y < minY) minY = Y; if (Y > topMax) topMax = Y;
        }
        buf.n++; u += w;
      }
    }
  }
  const out = { n: buf.n, pos: buf.pos.slice(0, buf.n * 16), col: buf.col.slice(0, buf.n * 16), minY, maxY: topMax };
  if (wantDecor) decor(world, me, cx, cz, g, out);
  return out;
}

// Småsaker på marken: grästuvor, blommor, svampar, småsten. Allt i ett eget lätt nät.
const dp = new Uint16Array(4 * 4 * 9000), dc = new Uint8Array(4 * 4 * 9000);
function decor(world, vox, cx, cz, g, out) {
  let n = 0; const x0 = cx * CH, z0 = cz * CH;
  // Låda i sextondelar av en kloss. sway = om toppen ska vaja i vinden
  const quad = (v, nrm, c0, c1, base, sun) => {
    if (n >= 8990) return; let p = n * 16;
    for (let i = 0; i < 4; i++, p += 4) { const q = v[i]; dp[p] = q[0]; dp[p + 1] = q[1]; dp[p + 2] = q[2]; dp[p + 3] = nrm | (Math.min(255, Math.max(0, q[1] - base)) << 3); const c = q[1] - base > 2 ? c1 : c0; dc[p] = c[0]; dc[p + 1] = c[1]; dc[p + 2] = c[2]; dc[p + 3] = sun; }
    n++;
  };
  const box = (x, y, z, w, h, d, c0, c1, base, sun, bottom) => {
    const X = x + w, Y = y + h, Z = z + d;
    quad([[X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z]], 0, c0, c1, base, sun); quad([[x, y, Z], [x, Y, Z], [x, Y, z], [x, y, z]], 1, c0, c1, base, sun);
    quad([[x, Y, z], [x, Y, Z], [X, Y, Z], [X, Y, z]], 2, c1, c1, base, sun);
    quad([[X, y, Z], [X, Y, Z], [x, Y, Z], [x, y, Z]], 4, c0, c1, base, sun); quad([[x, y, z], [x, Y, z], [X, Y, z], [X, y, z]], 5, c0, c1, base, sun);
  };
  const col = [0, 0, 0];
  for (let z = 0; z < CH; z++) for (let x = 0; x < CH; x++) {
    const wx = x0 + x, wz = z0 + z, r = hash2(wx, wz, 51); if (r > .2) continue;
    let y = topY[(x + PAD) + (z + PAD) * W]; const i0 = x + z * CH; let guard = 0;
    while (y > SEA && guard++ < 40) { const t = vox[i0 + y * 1024]; if (t === B.GRASS && !vox[i0 + (y + 1) * 1024]) break; y--; }
    if (y <= SEA || vox[i0 + y * 1024] !== B.GRASS || vox[i0 + (y + 1) * 1024]) continue;
    const vi = (x + PAD) + (z + PAD) * W + (y + 1) * WW, sun = Math.round(sunAt(vi, x + PAD, y + 1, z + PAD) * 126);
    const patch = world.n2(wx / 14 + 60, wz / 14), base = (y + 1) * 16, k = hash2(wx, wz, 52), X = x * 16, Z = z * 16;
    world.color(B.GRASS, wx, y, wz, col, g);
    const dark = [col[0] * .62, col[1] * .72, col[2] * .6], lite = [Math.min(255, col[0] * .98), Math.min(255, col[1] * 1.02), col[2] * .9];
    if (r < .06 + .1 * patch) { // tuva
      const m = 5 + (k * 5 | 0);
      for (let q = 0; q < m; q++) { const a = hash2(wx * 7 + q, wz, 53), b = hash2(wx, wz * 7 + q, 54), h = 6 + hash2(wx + q, wz + q, 55) * 12 | 0; box(X + a * 14 | 0, base, Z + b * 14 | 0, 2, h, 2, dark, lite, base, sun); }
    } else if (r > .186 && patch > -.2) { // blomma
      const b = world.domBiome(wx, wz), px = X + 4 + (k * 6 | 0), pz = Z + 5, h = 7 + (k * 5 | 0);
      const petals = [[[252, 250, 240], [250, 206, 70], [196, 130, 214], [252, 250, 240]], [[250, 120, 70], [250, 232, 120], [250, 250, 240], [230, 90, 90]], [[150, 200, 255], [255, 255, 255], [150, 200, 255], [220, 200, 255]], [[240, 110, 90], [250, 206, 70], [240, 110, 90], [250, 206, 70]], [[120, 220, 250], [250, 160, 220], [120, 220, 250], [250, 240, 255]], [[240, 150, 190], [252, 250, 240], [190, 220, 90], [240, 150, 190]], [[255, 140, 90], [255, 220, 90], [255, 120, 170], [120, 220, 250]], [[255, 140, 50], [255, 90, 40], [255, 140, 50], [255, 200, 80]], [[255, 255, 255], [240, 74, 96], [136, 228, 200], [255, 214, 90]], [[255, 255, 255], [190, 178, 240], [255, 255, 255], [170, 220, 255]]][b][hash2(wx >> 3, wz >> 3, 56) * 4 | 0];
      box(px + 2, base, pz + 2, 1, h, 1, dark, lite, base, sun);
      box(px + 1, base + h, pz, 3, 1, 5, petals, petals, base, sun); box(px, base + h, pz + 1, 5, 1, 3, petals, petals, base, sun);
      const mid = petals[2] < 100 ? [250, 246, 220] : [246, 196, 60]; box(px + 1, base + h + 1, pz + 1, 3, 1, 3, mid, mid, base, sun);
    } else if (r > .178 && r < .183 && sun < 100) { // liten svamp
      const s = [240, 228, 206], c = [206, 58, 58]; box(X + 6, base, Z + 6, 4, 5, 4, s, s, base + 200, sun); box(X + 3, base + 5, Z + 3, 10, 4, 10, c, c, base + 200, sun); box(X + 5, base + 9, Z + 5, 6, 2, 6, c, c, base + 200, sun);
    } else if (r > .174 && r < .178) { const s = [150, 152, 158]; box(X + 2, base, Z + 3, 8 + k * 5 | 0, 3, 7 + k * 4 | 0, s, s, base + 200, sun); }
  }
  out.dn = n; out.dpos = dp.slice(0, n * 16); out.dcol = dc.slice(0, n * 16);
}

// Avlägsna ytor: 128 x 128 klossar i steg om 4, ritade som grova klossar med enkla träd.
export const FT = 128, FS = 4, FOFF = 16;
export function meshFar(world, tx, tz) {
  const N = FT / FS, P = N + 2, x0 = tx * FT, z0 = tz * FT, hs = new Int16Array(P * P), g = world.colorGrid(x0, z0, 16, 8);
  for (let j = 0; j < P; j++) for (let i = 0; i < P; i++) hs[i + j * P] = world.colH(x0 + (i - 1) * FS + 2, z0 + (j - 1) * FS + 2) + 1;
  buf.n = 0; if (!buf.ext) buf.ext = new Uint8Array(buf.cap * 4); const map = new Uint8Array(N * N * 3); let top = 0;
  const quad = (v, nrm, ao, sky, sun, cid, fn, side) => {
    if (buf.n >= buf.cap) buf.grow(); let p = buf.n * 16;
    for (let q = 0; q < 4; q++, p += 4) {
      buf.pos[p] = v[q][0] + FOFF; buf.pos[p + 1] = v[q][1]; buf.pos[p + 2] = v[q][2] + FOFF; buf.pos[p + 3] = nrm | (ao << 3) | (sky << 5);
      fn(v[q]); buf.col[p] = rgb[0]; buf.col[p + 1] = rgb[1]; buf.col[p + 2] = rgb[2]; buf.col[p + 3] = sun * 18 | (side ? 128 : 0); if (v[q][1] > top) top = v[q][1];
    }
    const e = buf.n * 4; buf.ext[e] = buf.ext[e + 1] = buf.ext[e + 2] = buf.ext[e + 3] = cid; buf.n++;
  };
  const DN = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const o = i + 1 + (j + 1) * P, h = hs[o], wx = x0 + i * FS + 2, wz = z0 + j * FS + 2;
    const slope = Math.max(Math.abs(h - hs[o + 1]), Math.abs(h - hs[o - 1]), Math.abs(h - hs[o + P]), Math.abs(h - hs[o - P])) / 2 | 0;
    const t = world.surface(wx, wz, h - 1, slope), mesa = world.w[BIOME.MESA] > .5, inre = world.w[7] > .5 ? B.OBSID : world.w[8] > .5 ? B.CHOK : world.w[9] > .5 ? B.PARLA2 : 0, cid = (i >> 3) + (j >> 3) * 4;
    let sun = 7; for (let k = 1; k < 7; k++) { const a = i + 1 + Math.round(SUN[0] * k * 1.1), b = j + 1 + Math.round(SUN[2] * k * 1.1); if (a >= P || b >= P) break; if (hs[a + b * P] > h + k * 1.1 * FS * SUN[1] + 1) { sun = 1; break; } }
    const X = i * FS, Z = j * FS, X1 = X + FS, Z1 = Z + FS, c = v => world.color(t, x0 + v[0], h, z0 + v[2], rgb, g);
    quad([[X, h, Z], [X, h, Z1], [X1, h, Z1], [X1, h, Z]], 2, 3, 7, sun, cid, c);
    // kartbild
    c([X + 2, h, Z + 2]); const dd = (h - hs[o - 1]) * .05 + (h - hs[o - P]) * .05, sh = Math.max(.7, Math.min(1.25, 1 + dd)), m = (i + j * N) * 3, wet = h - 1 < SEA;
    map[m] = wet ? 70 - (SEA - h) * 3 : Math.min(255, rgb[0] * sh); map[m + 1] = wet ? 150 - (SEA - h) * 5 : Math.min(255, rgb[1] * sh); map[m + 2] = wet ? 214 - (SEA - h) * 4 : Math.min(255, rgb[2] * sh);
    for (let d = 0; d < 4; d++) {
      const [a, b] = DN[d], nh = hs[o + a + b * P], edge = (a > 0 && (i & 7) === 7) || (a < 0 && !(i & 7)) || (b > 0 && (j & 7) === 7) || (b < 0 && !(j & 7));
      const y = edge ? Math.min(nh, h - 5) : nh; if (y >= h) continue; const lo = Math.max(0, y);
      const cut = Math.max(lo, h - 5), side = v => { if (mesa) world.color(B.MESA, x0 + v[0], v[1], z0 + v[2], rgb, g); else { const f = FIXED_COLOR[inre ? inre : t === B.STONE || v.deep ? B.STONE : t === B.SAND ? B.SAND : B.DIRT]; rgb[0] = f[0]; rgb[1] = f[1]; rgb[2] = f[2]; } };
      const strip = (y0, y1, deep) => {
        const q = a > 0 ? [[X1, y0, Z], [X1, y1, Z], [X1, y1, Z1], [X1, y0, Z1]] : a < 0 ? [[X, y0, Z1], [X, y1, Z1], [X, y1, Z], [X, y0, Z]] : b > 0 ? [[X1, y0, Z1], [X1, y1, Z1], [X, y1, Z1], [X, y0, Z1]] : [[X, y0, Z], [X, y1, Z], [X1, y1, Z], [X1, y0, Z]];
        if (deep) for (const v of q) v.deep = 1; quad(q, d < 2 ? d : d + 2, 3, 6, sun, cid, side);
      };
      strip(cut, h, 0); if (cut > lo) strip(lo, cut, 1);
    }
  }
  const cube = (a, b, c, w, h, d, cid, f, sun) => {
    const X = a + w, Y = Math.min(H + 30, b + h), Z = c + d; if (a < -FOFF || c < -FOFF) return;
    quad([[a, Y, c], [a, Y, Z], [X, Y, Z], [X, Y, c]], 2, 3, 7, 7, cid, f); quad([[X, b, c], [X, Y, c], [X, Y, Z], [X, b, Z]], 0, 3, 5, 6, cid, f); quad([[a, b, Z], [a, Y, Z], [a, Y, c], [a, b, c]], 1, 3, 4, 2, cid, f);
    quad([[X, b, Z], [X, Y, Z], [a, Y, Z], [a, b, Z]], 4, 3, 5, 6, cid, f); quad([[a, b, c], [a, Y, c], [X, Y, c], [X, b, c]], 5, 3, 4, 2, cid, f); quad([[a, b, Z], [a, b, c], [X, b, c], [X, b, Z]], 3, 2, 2, 0, cid, f);
  };
  world.forTrees(x0, z0, x0 + FT - 1, z0 + FT - 1, 0, t => {
    const x = t.x - x0, z = t.z - z0; if (x < 0 || z < 0 || x >= FT || z >= FT) return;
    const cid = (x >> 5) + (z >> 5) * 4, s = t.s, m = (x >> 2) + (z >> 2) * N, col = b => v => world.color(b, x0 + v[0], v[1], z0 + v[2], rgb, g);
    let leaf = B.LEAF;
    if (t.kind === 'oak') { const h = 4 + Math.round(s * 4), R = Math.round(2.7 + s * 2.1); leaf = t.leaf || B.LEAF; cube(x, t.y - 1, z, 1, h + 1, 1, cid, col(B.TRUNK)); cube(x - R, t.y + h - 1, z - R, R * 2 + 1, R + 1, R * 2 + 1, cid, col(leaf)); cube(x - R + 1, t.y + h + R, z - R + 1, R * 2 - 1, 2, R * 2 - 1, cid, col(leaf)); }
    else if (t.kind === 'poplar') { const h = 4 + Math.round(s * 3); cube(x, t.y - 1, z, 1, h, 1, cid, col(B.TRUNK)); cube(x - 2, t.y + h - 1, z - 2, 5, 11 + s * 6 | 0, 5, cid, col(B.LEAF2)); }
    else if (t.kind === 'pine') { leaf = B.PINE; const h = 8 + Math.round(s * 8); cube(x - 3, t.y + 2, z - 3, 7, h * .45 | 0, 7, cid, col(B.PINE)); cube(x - 2, t.y + 2 + (h * .45 | 0), z - 2, 5, h * .35 | 0, 5, cid, col(B.PINE)); cube(x - 1, t.y + 2 + (h * .45 | 0) + (h * .35 | 0), z - 1, 3, 3, 3, cid, col(B.SNOW)); }
    else if (t.kind === 'acacia') { const h = 6 + Math.round(s * 5); cube(x, t.y - 1, z, 1, h, 1, cid, col(B.TRUNK)); cube(x - 5, t.y + h, z - 5, 11, 3, 11, cid, col(B.LEAF)); }
    else if (t.kind === 'shroom') { const h = 5 + Math.round(s * 8), R = Math.round(3.4 + s * 3); leaf = B.CAP; cube(x, t.y - 1, z, 1, h, 1, cid, col(B.STEM)); cube(x - R, t.y + h - 2, z - R, R * 2 + 1, 2, R * 2 + 1, cid, col(B.CAP)); cube(x - R + 1, t.y + h, z - R + 1, R * 2 - 1, 2, R * 2 - 1, cid, col(B.CAP)); }
    else if (t.kind === 'pil') { const h = 5 + Math.round(s * 4), R = Math.round(3 + s * 1.6); leaf = B.SLY; cube(x, t.y - 1, z, 1, h, 1, cid, col(B.TRUNK)); cube(x - R, t.y + h - 3, z - R, R * 2 + 1, 5, R * 2 + 1, cid, col(B.SLY)); }
    else if (t.kind === 'stubbe') { leaf = 0; cube(x, t.y - 1, z, 3, 3 + s * 2 | 0, 3, cid, col(B.TRUNK)); }
    else if (t.kind === 'palm') { const h = 7 + Math.round(s * 5); leaf = B.PALM; cube(x, t.y - 1, z, 1, h, 1, cid, col(B.STRAW)); cube(x - 3, t.y + h - 1, z - 3, 8, 1, 8, cid, col(B.PALM)); }
    else if (t.kind === 'korall') { leaf = [B.KORALL, B.KORALL2, B.KORALL3][(rngFrom(t.seed)() * 3) | 0]; const n = 3 + Math.round(s * 4); cube(x, t.y - 1, z, 1, n + 2, 1, cid, col(leaf)); cube(x - 2, t.y + n - 1, z - 1, 2, n, 2, cid, col(leaf)); cube(x + 1, t.y + n - 2, z, 2, n, 2, cid, col(leaf)); }
    else if (t.kind === 'kol' || t.kind === 'spets') { leaf = 0; const h = 5 + Math.round(s * 7); cube(x - 1, t.y - 1, z - 1, 2, h, 2, cid, col(B.OBSID)); cube(x, t.y + h - 1, z, 1, 2, 1, cid, col(B.LAVA)); }
    else if (t.kind === 'klubba') { const h = 5 + Math.round(s * 5), R = Math.round(2.6 + s * 1.7); leaf = B.POLKA; cube(x, t.y - 1, z, 1, h + 1, 1, cid, col(B.SOCKER)); cube(x - R, t.y + h, z, R * 2 + 1, R * 2 + 1, 2, cid, col([B.POLKA, B.MINT, B.KORALL2, B.PINK][t.seed & 3])); }
    else if (t.kind === 'polka') { leaf = 0; const h = 6 + Math.round(s * 5); cube(x, t.y - 1, z, 2, h + 2, 1, cid, col(B.POLKA)); }
    else if (t.kind === 'glass') { leaf = 0; const R = Math.round(2.4 + s); cube(x - R, t.y - 1, z - R, R * 2 + 1, R + 1, R * 2 + 1, cid, col(B.PINK)); cube(x - 1, t.y + R, z - 1, 3, 4, 3, cid, col(B.STRAW)); }
    else if (t.kind === 'boll') { const h = 4 + Math.round(s * 5), R = Math.round(2.4 + s * 2); cube(x, t.y - 1, z, 1, h + 1, 1, cid, col(B.PARLA)); cube(x - R + 1, t.y + h - 1, z - R + 1, R * 2 - 1, R * 2 + 1, R * 2 - 1, cid, col(B.LEAF)); cube(x - R, t.y + h, z - R, R * 2 + 1, R * 2 - 1, R * 2 + 1, cid, col(B.LEAF)); }
    else { const R = Math.round(1.6 + s * 2); leaf = 0; cube(x - R, t.y - 1, z - R, R * 2 + 1, R + 2, R * 2 + 1, cid, col(t.b === 3 ? B.MESA : t.b === 7 ? B.OBSID : t.b === 8 ? B.CHOK : t.b === 9 ? B.PARLA2 : B.STONE)); }
    if (leaf) { world.color(leaf, t.x, 0, t.z, rgb, g); for (let k = 0; k < 3; k++) map[m * 3 + k] = rgb[k] * .85; }
  });
  // Byggnader i halv upplösning
  for (const s of [...world.stampsNear(x0 + 64, z0 + 64)]) {
    if (Math.floor(s.x / FT) !== tx || Math.floor(s.z / FT) !== tz) continue;
    const cells = new Map(), ox = Math.floor(s.x / 2) - 40, oz = Math.floor(s.z / 2) - 40, cid = Math.floor((s.x - x0) / 32) + Math.floor((s.z - z0) / 32) * 4;
    world.buildStamp(s, (x, y, z, b) => { const a = Math.floor(x / 2) - ox, c = Math.floor(z / 2) - oz, k = a + c * 80 + (y >> 1) * 6400; if (b && (y > s.y || s.luft || s.kind === 'himmel')) cells.set(k, b); }, 1);
    for (const [k, b] of cells) {
      const a = k % 80, c = ((k / 80) | 0) % 80, y = (k / 6400) | 0, X = (a + ox) * 2 - x0, Z = (c + oz) * 2 - z0, Y = y * 2; if (X < -14 || Z < -14 || X > 138 || Z > 138) continue;
      const f = v => { const e = FIXED_COLOR[b]; if (e) { rgb[0] = e[0]; rgb[1] = e[1]; rgb[2] = e[2]; } else world.color(b, x0 + v[0], v[1], z0 + v[2], rgb, g); };
      if (!cells.has(k + 6400)) quad([[X, Y + 2, Z], [X, Y + 2, Z + 2], [X + 2, Y + 2, Z + 2], [X + 2, Y + 2, Z]], 2, 3, 7, 7, cid, f);
      if (!cells.has(k - 6400)) quad([[X, Y, Z + 2], [X, Y, Z], [X + 2, Y, Z], [X + 2, Y, Z + 2]], 3, 2, 3, 0, cid, f);
      if (!cells.has(k + 1)) quad([[X + 2, Y, Z], [X + 2, Y + 2, Z], [X + 2, Y + 2, Z + 2], [X + 2, Y, Z + 2]], 0, 3, 6, 6, cid, f);
      if (!cells.has(k - 1)) quad([[X, Y, Z + 2], [X, Y + 2, Z + 2], [X, Y + 2, Z], [X, Y, Z]], 1, 3, 5, 2, cid, f);
      if (!cells.has(k + 80)) quad([[X + 2, Y, Z + 2], [X + 2, Y + 2, Z + 2], [X, Y + 2, Z + 2], [X, Y, Z + 2]], 4, 3, 6, 6, cid, f);
      if (!cells.has(k - 80)) quad([[X, Y, Z], [X, Y + 2, Z], [X + 2, Y + 2, Z], [X + 2, Y, Z]], 5, 3, 5, 2, cid, f);
    }
  }
  return { n: buf.n, pos: buf.pos.slice(0, buf.n * 16), col: buf.col.slice(0, buf.n * 16), ext: buf.ext.slice(0, buf.n * 4), map, maxY: top };
}
