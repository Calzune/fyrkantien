// Små klossar till ett nät. Används av figurer, vapen och saker.
import * as T from '../lib/three.js';
import { hash2 } from './world.js';

const hx = c => typeof c === 'number' ? c : parseInt(c.slice(1), 16);
export const shadeC = (c, f) => { c = hx(c); const g = i => Math.max(0, Math.min(255, Math.round(((c >> i) & 255) * f))); return (g(16) << 16) | (g(8) << 8) | g(0); };

export class Vox {
  constructor(w, h, d) { this.w = w; this.h = h; this.d = d; this.a = new Int32Array(w * h * d).fill(-1); this.e = null; }
  set(x, y, z, c) { x |= 0; y |= 0; z |= 0; if (x < 0 || y < 0 || z < 0 || x >= this.w || y >= this.h || z >= this.d) return this; this.a[x + z * this.w + y * this.w * this.d] = c === null ? -1 : hx(c); return this; }
  get(x, y, z) { return x < 0 || y < 0 || z < 0 || x >= this.w || y >= this.h || z >= this.d ? -1 : this.a[x + z * this.w + y * this.w * this.d]; }
  box(x, y, z, w, h, d, c, n = 0) { const k = c === null ? null : hx(c); for (let j = y; j < y + h; j++) for (let q = z; q < z + d; q++) for (let i = x; i < x + w; i++) this.set(i, j, q, k === null ? null : n ? shadeC(k, 1 + (hash2(i * 3 + j, q * 5 + j * 7, 1) - .5) * n) : k); return this; }
  ball(cx, cy, cz, rx, ry, rz, c, n = 0) { for (let j = 0; j < this.h; j++) for (let q = 0; q < this.d; q++) for (let i = 0; i < this.w; i++) if (((i + .5 - cx) / rx) ** 2 + ((j + .5 - cy) / ry) ** 2 + ((q + .5 - cz) / rz) ** 2 <= 1) this.set(i, j, q, n ? shadeC(c, 1 + (hash2(i + j * 9, q + j * 3, 2) - .5) * n) : c); return this; }
  glow(...c) { this.e = new Set(c.map(hx)); return this; }
  geo(s, px, py, pz) {
    const P = [], N = [], C = [], I = [], D = [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]; const occ = (p) => this.get(p[0], p[1], p[2]) >= 0;
    const piv = [px, py, pz], dim = [this.w, this.h, this.d];
    for (const [A, S] of D) {
      const Ua = (A + 1) % 3, Va = (A + 2) % 3, done = new Set();
      for (let k = 0; k < dim[A]; k++) for (let v = 0; v < dim[Va]; v++) for (let u = 0; u < dim[Ua]; u++) {
        const p = [0, 0, 0]; p[A] = k; p[Ua] = u; p[Va] = v; const c = this.get(p[0], p[1], p[2]); if (c < 0) continue;
        const id = k * 1e6 + v * 1000 + u; if (done.has(id)) continue; const f = [...p]; f[A] += S; if (occ(f)) continue;
        const ao = (uu, vv) => { const r = []; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const g = [0, 0, 0]; g[A] = k + S; g[Ua] = uu + a; g[Va] = vv; const s1 = occ(g); g[Ua] = uu; g[Va] = vv + b; const s2 = occ(g); g[Ua] = uu + a; const s3 = occ(g); r.push(s1 && s2 ? 0 : 3 - s1 - s2 - s3); } return r; };
        const o = ao(u, v), flat = o[0] === 3 && o[1] === 3 && o[2] === 3 && o[3] === 3; let w = 1;
        if (flat) while (u + w < dim[Ua]) { const q = [...p]; q[Ua] = u + w; if (this.get(q[0], q[1], q[2]) !== c) break; const g = [...q]; g[A] += S; if (occ(g)) break; const oo = ao(u + w, v); if (oo[0] + oo[1] + oo[2] + oo[3] !== 12) break; done.add(k * 1e6 + v * 1000 + u + w); w++; }
        const b = P.length / 3, em = this.e && this.e.has(c);
        for (const [i, [du, dv]] of [[0, 0], [w, 0], [w, 1], [0, 1]].entries()) { const q = [0, 0, 0]; q[A] = k + (S > 0 ? 1 : 0); q[Ua] = u + du; q[Va] = v + dv; P.push((q[0] - piv[0]) * s, (q[1] - piv[1]) * s, (q[2] - piv[2]) * s); const n = [0, 0, 0]; n[A] = S; N.push(...n); C.push((c >> 16) & 255, (c >> 8) & 255, c & 255, em ? 0 : 60 + o[i] * 65); }
        const fl = o[0] + o[2] < o[1] + o[3];
        if (S > 0) fl ? I.push(b + 1, b + 2, b + 3, b + 1, b + 3, b) : I.push(b, b + 1, b + 2, b, b + 2, b + 3); else fl ? I.push(b + 1, b + 3, b + 2, b + 1, b, b + 3) : I.push(b, b + 2, b + 1, b, b + 3, b + 2);
      }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(N), 3)); g.setAttribute('color', new T.BufferAttribute(new Uint8Array(C), 4, true)); g.setIndex(I); g.computeBoundingSphere(); return g;
  }
}

const cache = new Map();
export const cached = (k, f) => { let g = cache.get(k); if (!g) cache.set(k, g = f()); return g; };
