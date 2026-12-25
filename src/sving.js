// Spåret efter ett hugg. Det ritas av bladets egen väg genom luften, så spår och vapen kan aldrig hamna isär.
import * as T from '../lib/three.js';
import { svepMat, U } from './gfx.js';
import { animate } from './anim.js';
const FON = { h1: [.24, .6], h2: [.22, .6], h3: [.33, .6], stot: [.3, .5], spin: [.02, .97], leap: [.62, .84] }, NARA = new Set(['svard', 'dolk', 'lie', 'spjut', 'kastkniv', 'bumer', 'bostav', 'hammare']), N = 56, LIV = .15, TIP = new Map(), v = new T.Vector3(), w = new T.Vector3();
const num = c => typeof c === 'number' ? c : parseInt(c.slice(1), 16), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
// Var på vapnet eggen börjar och slutar: spetsen är den punkt som ligger längst från greppet
function egg(g) { let q = TIP.get(g.uuid); if (q) return q; const P = g.attributes.position, a = P.array; let m = 0, k = 0; for (let i = 0; i < P.count; i++) { const x = a[i * 3], y = a[i * 3 + 1], z = a[i * 3 + 2], d = y < 0 ? 0 : x * x * .2 + y * y + z * z; if (d > m) { m = d; k = i; } } const t = new T.Vector3(0, a[k * 3 + 1], a[k * 3 + 2]); g.computeBoundingBox(); const h = g.boundingBox.max.y, lie = Math.abs(t.z) > h * .3; TIP.set(g.uuid, q = [lie ? new T.Vector3(0, h * .92, 0) : t.clone().multiplyScalar(.34), t]); if (TIP.size > 200) TIP.delete(TIP.keys().next().value); return q; }
class Spar {
  constructor(sc) {
    const g = this.g = new T.BufferGeometry(); this.P = new Float32Array(N * 6); this.K = new Float32Array(N * 4); g.setAttribute('position', new T.BufferAttribute(this.P, 3)); g.setAttribute('uv', new T.BufferAttribute(this.K, 2)); const I = []; for (let i = 0; i < N - 1; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(I); g.boundingSphere = new T.Sphere(new T.Vector3(), 1e9);
    const m = this.mat = svepMat.clone(); for (const k in U) m.uniforms[k] = U[k]; m.uniforms.uFCol = { value: new T.Vector3(1, 1, 1) }; m.uniforms.uFA = { value: 1 }; const o = this.o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 7; o.visible = false; sc.add(o); this.sc = sc; this.L = [];
  }
  in(a, b, t) { this.L.push([a.x, a.y, a.z, b.x, b.y, b.z, t]); if (this.L.length > N) this.L.shift(); }
  rita(t, col, a) {
    const L = this.L; while (L.length && t - L[0][6] > LIV) L.shift(); if (L.length < 2) { this.o.visible = false; if (!L.length || t - L[L.length - 1][6] > LIV) L.length = 0; return; } const P = this.P, K = this.K, n = L.length;
    for (let i = 0; i < n; i++) { const q = L[i], u = clamp((t - q[6]) / LIV, 0, 1); for (let j = 0; j < 6; j++) P[i * 6 + j] = q[j]; K[i * 4] = K[i * 4 + 2] = u; K[i * 4 + 1] = 0; K[i * 4 + 3] = 1; }
    this.g.setDrawRange(0, (n - 1) * 6); this.g.attributes.position.needsUpdate = this.g.attributes.uv.needsUpdate = true; this.mat.uniforms.uFCol.value.set((col >> 16) / 255, ((col >> 8) & 255) / 255, (col & 255) / 255); this.mat.uniforms.uFA.value = a; this.o.visible = true;
  }
  bort() { this.sc.remove(this.o); this.g.dispose(); this.mat.dispose(); }
}
export const Sving = {
  // a: figuren, A: dess rörelser, r: hur långt hugget når, kol: spårets färg. Kallas efter animate
  sving(a, A, dt, kol, r = 3, styrka = 1) {
    const k = A.atk && A.atk.k, f = k && FON[k], R = a.root.position, nu = this.time, ok = f && NARA.has(a.wk) && a.p.weapon.userData.mesh && a.root.visible; let W = 0;
    if (ok) {
      const t1 = A.atk.t, t0 = a.svK === k && a.svT <= t1 ? a.svT : 0, w0 = clamp((t1 - f[0]) / .08, 0, 1), w1 = clamp((f[1] + .12 - t1) / .14, 0, 1); W = Math.min(w0, w1);
      if (t1 > f[0] && t0 < f[1]) { // flera steg per bild, annars blir bågen kantig
        const s0 = Math.max(t0, f[0]), s1 = Math.min(t1, f[1]), n = clamp(Math.ceil((s1 - s0) / .016), 1, 9), P = a.svP || R, x1 = R.x, y1 = R.y, z1 = R.z, två = (a.wk === 'dolk' || a.wk === 'kastkniv') && a.p.off.userData.mesh, D = dt / Math.max(1e-4, t1 - t0);
        a.sv = a.sv || new Spar(this.scene); if (två && !a.sv2) a.sv2 = new Spar(this.scene); if (t0 <= f[0]) { a.sv.L.length = 0; if (a.sv2) a.sv2.L.length = 0; }
        for (let i = 1; i <= n; i++) { const t = s0 + (s1 - s0) * i / n, q = clamp((t - t0) / Math.max(1e-4, t1 - t0), 0, 1); A.atk.t = t; animate(a, A, 0); this.svSkala(a, W); R.set(P.x + (x1 - P.x) * q, P.y + (y1 - P.y) * q, P.z + (z1 - P.z) * q); a.root.updateMatrixWorld(true); this.svPunkt(a.sv, a.p.weapon, nu - (t1 - t) * D, r, R); if (två) this.svPunkt(a.sv2, a.p.off, nu - (t1 - t) * D, r, R); }
        R.set(x1, y1, z1); A.atk.t = t1; animate(a, A, 0);
      }
      a.svT = t1; a.svK = k;
    } else a.svK = null;
    if (W || a.svW) this.svSkala(a, W); a.svW = W; (a.svP = a.svP || new T.Vector3()).copy(R); const c = num(kol); if (a.sv) a.sv.rita(nu, c, styrka); if (a.sv2) a.sv2.rita(nu, c, styrka * .85);
  },
  svSkala(a, W) { const s = 1 + .22 * W; a.p.weapon.scale.setScalar(s); if (a.wk === 'dolk' || a.wk === 'kastkniv') a.p.off.scale.setScalar(s); },
  svPunkt(S, h, t, r, R) { const [b, e] = egg(h.userData.mesh.geometry); v.copy(b); h.localToWorld(v); w.copy(e); h.localToWorld(w); const d = Math.hypot(w.x - R.x, w.z - R.z), L = w.distanceTo(v) || 1, k = 1 + clamp((r - d) / L, .12, .85); w.sub(v).multiplyScalar(k).add(v); S.in(v, w, t); },
  svBort(a) { if (a.sv) a.sv.bort(); if (a.sv2) a.sv2.bort(); a.sv = a.sv2 = null; },
};
