// Gnistor och klossbitar. En ring med plats för 1500: den äldsta skrivs över när det blir fullt, och inget räknas om per bild.
import * as T from '../lib/three.js';
import { gnistMat } from './gfx.js';
const N = 1500, S = 16;
export class Gnistor {
  constructor(scene) {
    const b = new T.BoxGeometry(1, 1, 1), g = this.g = new T.InstancedBufferGeometry(); g.setIndex(b.index); g.setAttribute('position', b.attributes.position); g.setAttribute('normal', b.attributes.normal);
    this.a = new Float32Array(N * S); this.b = new T.InstancedInterleavedBuffer(this.a, S, 1); this.b.setUsage(T.DynamicDrawUsage); ['iA', 'iB', 'iC', 'iD'].forEach((n, i) => g.setAttribute(n, new T.InterleavedBufferAttribute(this.b, 4, i * 4)));
    this.mesh = new T.Mesh(g, gnistMat); this.mesh.frustumCulled = false; this.mesh.visible = false; scene.add(this.mesh); this.t = 0; this.i = 0; this.n = 0; this.sist = 0; this.fr = -1; this.k = 1; // k: hur många gnistor telefonen orkar med
  }
  get antal() { return this.t < this.sist ? this.n : 0; }
  ny(x, y, z, vx, vy, vz, g, t, s, c, e, r, gy) {
    const a = this.a; let o = this.i * S; if (this.fr < 0) this.fr = this.i; a[o++] = x; a[o++] = y; a[o++] = z; a[o++] = this.t; a[o++] = vx; a[o++] = vy; a[o++] = vz; a[o++] = g; a[o++] = t; a[o++] = s; a[o++] = r || 0; a[o++] = gy; a[o++] = (c >> 16) / 255; a[o++] = ((c >> 8) & 255) / 255; a[o++] = (c & 255) / 255; a[o++] = e ? 1 : 0;
    if (this.t + t > this.sist) this.sist = this.t + t; this.nya = (this.nya || 0) + 1; if (++this.i >= N) this.i = 0; this.n = Math.min(N, this.n + 1);
  }
  tick(dt) {
    this.t += dt; gnistMat.uniforms.uPT.value = this.t; const on = this.t <= this.sist; this.mesh.visible = on;
    if (!on) { if (this.n) { this.n = this.i = 0; this.fr = -1; this.nya = 0; this.t = this.sist = 0; } return; }
    if (this.fr >= 0) { const b = this.b, m = this.nya; if (m >= N) b.addUpdateRange(0, N * S); else { const s = Math.min(m, N - this.fr); b.addUpdateRange(this.fr * S, s * S); if (m > s) b.addUpdateRange(0, (m - s) * S); } b.needsUpdate = true; this.fr = -1; this.nya = 0; } this.g.instanceCount = this.n;
  }
}
