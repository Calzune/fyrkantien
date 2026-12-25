// Håller reda på vilka delar av världen som är laddade och ritade
import * as T from '../lib/three.js';
import { World, CH, H, SEA } from './world.js';
import { FT, FOFF } from './mesher.js';
import { terrainMat, farMat, decorMat, waterMat, skyMat, cloudMat } from './gfx.js';

export const SEED = 7331;
const key = (x, z) => x * 65537 + z;

export class Terrain {
  constructor(scene) {
    this.scene = scene; this.world = new World(SEED); this.chunks = new Map(); this.far = new Map(); this.maps = new Map();
    this.R = 5; this.FR = 4; this.DR = 2; this.jobs = 0; this.maxJobs = 3; this.inbox = []; this.workers = []; this.tris = 0; this.failed = false; this.dorr = []; // stängda dörrar: lådor som är solida
    // Alla ytor delar samma lista över hörn
    const M = 24000, ix = new Uint32Array(M * 6);
    for (let i = 0, p = 0; i < M; i++) { const v = i * 4; ix[p++] = v; ix[p++] = v + 1; ix[p++] = v + 2; ix[p++] = v; ix[p++] = v + 2; ix[p++] = v + 3; }
    this.index = new T.BufferAttribute(ix, 1);
    this.root = new T.Group(); scene.add(this.root);
    const w = new T.Mesh(new T.PlaneGeometry(1800, 1800), waterMat); w.rotation.x = -Math.PI / 2; w.position.y = SEA + .72; w.renderOrder = 5; w.frustumCulled = false; this.water = w; scene.add(w);
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const sky = new T.Mesh(sg, skyMat); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
    this.clouds(scene);
  }
  async start() {
    const n = Math.min(3, Math.max(1, (navigator.hardwareConcurrency || 4) - 2));
    const url = new URL('./worker.js', import.meta.url);
    for (let i = 0; i < n; i++) {
      try {
        const w = new Worker(url, { type: 'module' });
        await new Promise((ok, no) => { const t = setTimeout(() => no(new Error('trög')), 9000); w.onerror = e => { clearTimeout(t); no(e); }; w.onmessage = e => { clearTimeout(t); this.inbox.push(e.data); ok(); }; w.postMessage({ t: 'init', seed: SEED }); this.jobs++; w.postMessage({ t: 'far', tx: i - 1, tz: -1 }); });
        w.onmessage = e => { w.load--; this.inbox.push(e.data); }; w.load = 0; this.workers.push(w); if (this.rasNu) w.postMessage({ t: 'ras', ras: this.rasNu });
      } catch (e) { this.jobs--; break; }
    }
    if (!this.workers.length) { // reservväg: räkna på huvudtråden i små bitar
      const { handle } = await import('./worker.js'); handle({ t: 'init', seed: SEED }); this.failed = true;
      this.workers.push({ load: 0, postMessage(m) { setTimeout(() => { this.load--; const r = handle(m); if (r) this.out(r[0]); }, 0); }, out: d => this.inbox.push(d) }); this.maxJobs = 1;
    }
  }
  clouds(scene) {
    const n = 150, g = new T.BoxGeometry(1, 1, 1), m = new T.InstancedMesh(g, cloudMat, n), o = new T.Matrix4(); let i = 0, s = 5;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    while (i < n) { const x = (r() - .5) * 1100, z = (r() - .5) * 1100, y = 104 + r() * 34, k = 3 + (r() * 4 | 0), S = 12 + r() * 16; for (let q = 0; q < k && i < n; q++) { const a = S * (.6 + r() * .7), b = 5 + r() * 7, c = S * (.5 + r() * .5); o.makeScale(Math.round(a), Math.round(b), Math.round(c)); o.setPosition(x + (r() - .5) * S * 1.4, y + b / 2 + (q ? r() * 5 : 0), z + (r() - .5) * S); m.setMatrixAt(i++, o); } }
    m.frustumCulled = false; this.cloud = m; scene.add(m);
  }
  voxel(x, y, z) { // heltal; -1 = inte laddat
    if (this.dorr.length) for (const d of this.dorr) if (x >= d[0] && x <= d[3] && z >= d[2] && z <= d[5] && y >= d[1] && y <= d[4] && (!d.ok || d.ok(x, z, y))) return 3;
    const cx = x >> 5, cz = z >> 5, c = this.chunks.get(key(cx, cz)); if (!c || !c.vox) return -1; if (y < 0) return 3; if (y >= H) return 0;
    return c.vox[(x & 31) + ((z & 31) << 5) + (y << 10)];
  }
  solid(x, y, z) { const v = this.voxel(x, y, z); return v < 0 ? y <= this.world.colH(x, z) : v > 0; }
  // Första marken nedanför y (golvets höjd)
  floor(x, y, z) { x = Math.floor(x); z = Math.floor(z); let j = Math.min(H - 1, Math.floor(y)); while (j > 0 && !this.solid(x, j, z)) j--; return j + 1; }
  ready(x, z) { const c = this.chunks.get(key(x >> 5, z >> 5)); return !!(c && c.vox); }
  // Hur soligt det är i en punkt (0,35–1), för figurerna
  shade(x, y, z) { let px = x, py = y + 1.2, pz = z; for (let k = 0; k < 16; k++) { px += .55 * 1.1; py += .79 * 1.1; pz += .45 * 1.1; if (py > H) break; if (this.voxel(Math.floor(px), Math.floor(py), Math.floor(pz)) > 0) return .25; } return 1; }

  geo(pos, col, n, ext) {
    const g = new T.BufferGeometry(); g.setAttribute('aPos', new T.BufferAttribute(pos, 4)); const c = new T.BufferAttribute(col, 4, true); g.setAttribute('aCol', c);
    if (ext) g.setAttribute('aExt', new T.BufferAttribute(ext, 1)); g.setIndex(this.index); g.setDrawRange(0, n * 6);
    for (const k in g.attributes) g.attributes[k].onUpload(function () { this.array = null; }); // släpp minnet när det ligger på grafikkretsen
    return g;
  }
  sphere(g, x, y0, y1, w) { g.boundingSphere = new T.Sphere(new T.Vector3(x + w / 2, (y0 + y1) / 2, x + w / 2), Math.hypot(w * .72, (y1 - y0) / 2)); }
  receive(d) {
    if (d.t === 'chunk') {
      const k = key(d.cx, d.cz), c = this.chunks.get(k); if (!c) return; if (c.om) { c.om = 0; c.busy = false; return; } c.gam = 0; c.vox = d.vox;
      this.drop(c); const g = this.geo(d.pos, d.col, d.n); this.sphere(g, 0, d.minY, d.maxY, CH);
      const m = new T.Mesh(g, terrainMat); m.position.set(d.cx * CH, 0, d.cz * CH); m.matrixAutoUpdate = false; m.updateMatrix(); this.root.add(m); c.mesh = m; c.n = d.n; c.busy = false; c.decor = d.dn !== undefined;
      if (d.dn) { const q = this.geo(d.dpos, d.dcol, d.dn); this.sphere(q, 0, d.minY, d.maxY + 2, CH); const e = new T.Mesh(q, decorMat); e.position.copy(m.position); e.matrixAutoUpdate = false; e.updateMatrix(); this.root.add(e); c.dm = e; }
      this.maskOf(d.cx, d.cz, 1);
    } else {
      const k = key(d.tx, d.tz); this.maps.set(k, this.mapTile(d)); const f = this.far.get(k); if (!f || f.mesh) { if (!f && this.far.size) return; }
      const t = f || { tx: d.tx, tz: d.tz, mask: 0 }; if (t.mesh) return; this.far.set(k, t);
      const g = this.geo(d.pos, d.col, d.n, d.ext); g.boundingSphere = new T.Sphere(new T.Vector3(FT / 2 + FOFF, d.maxY / 2, FT / 2 + FOFF), 100);
      const m = new T.Mesh(g, farMat); m.position.set(d.tx * FT - FOFF, 0, d.tz * FT - FOFF); m.matrixAutoUpdate = false; m.updateMatrix(); m.userData = t; t.mesh = m; t.n = d.n;
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const c = this.chunks.get(key(d.tx * 4 + i, d.tz * 4 + j)); if (c && c.mesh) t.mask |= 1 << (i + j * 4); }
      m.onBeforeRender = () => { farMat.uniforms.uMask.value = t.mask; farMat.uniformsNeedUpdate = true; }; this.root.add(m);
    }
  }
  maskOf(cx, cz, on) { const f = this.far.get(key(cx >> 2, cz >> 2)); if (!f) return; const b = 1 << ((cx & 3) + (cz & 3) * 4); f.mask = on ? f.mask | b : f.mask & ~b; }
  drop(c) { if (c.mesh) { this.root.remove(c.mesh); c.mesh.geometry.index = null; c.mesh.geometry.dispose(); c.mesh = null; } if (c.dm) { this.root.remove(c.dm); c.dm.geometry.index = null; c.dm.geometry.dispose(); c.dm = null; } }
  mapTile(d) {
    const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), im = g.createImageData(32, 32);
    for (let i = 0; i < 1024; i++) { im.data[i * 4] = d.map[i * 3]; im.data[i * 4 + 1] = d.map[i * 3 + 1]; im.data[i * 4 + 2] = d.map[i * 3 + 2]; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); return c;
  }
  // Grottorna i listan har rasat om: räkna om världen kring dem. Det gamla syns tills det nya är klart
  ras(m, platser = []) {
    this.rasNu = { ...m }; this.world.ras(m); for (const w of this.workers) { if (this.failed) w.load++; w.postMessage({ t: 'ras', ras: m }); }
    for (const s of platser) { const nara = (x, z, w) => Math.abs(x + w / 2 - s.x) < 70 + w / 2 && Math.abs(z + w / 2 - s.z) < 70 + w / 2; for (const c of this.chunks.values()) if (nara(c.cx * CH, c.cz * CH, CH)) { c.gam = 1; if (c.busy) c.om = 1; } for (const [k, f] of this.far) if (nara(f.tx * FT, f.tz * FT, FT) && f.mesh) { this.root.remove(f.mesh); f.mesh.geometry.index = null; f.mesh.geometry.dispose(); this.far.delete(k); } }
  }
  klart(x, z, r = 40) { for (const c of this.chunks.values()) if (c.gam && Math.abs(c.cx * CH + 16 - x) < r + 16 && Math.abs(c.cz * CH + 16 - z) < r + 16) return false; return this.ready(Math.floor(x), Math.floor(z)); }
  send(m) { let w = this.workers[0]; for (const q of this.workers) if (q.load < w.load) w = q; w.load++; this.jobs++; w.postMessage(m); }

  update(px, pz, dx, dz, budget = 1) {
    for (let i = 0; i < budget && this.inbox.length; i++) { this.jobs--; this.receive(this.inbox.shift()); }
    const cx = Math.floor(px / CH), cz = Math.floor(pz / CH), R = this.R;
    if (cx !== this.lx || cz !== this.lz || R !== this.lr) {
      this.lx = cx; this.lz = cz; this.lr = R;
      for (const [k, c] of this.chunks) if (Math.hypot(c.cx - cx, c.cz - cz) > R + 1.6) { this.drop(c); this.maskOf(c.cx, c.cz, 0); this.chunks.delete(k); }
      const tx = Math.floor(px / FT), tz = Math.floor(pz / FT);
      for (const [k, f] of this.far) if (Math.max(Math.abs(f.tx - tx), Math.abs(f.tz - tz)) > this.FR + 1) { if (f.mesh) { this.root.remove(f.mesh); f.mesh.geometry.index = null; f.mesh.geometry.dispose(); } this.far.delete(k); }
      if (this.maps.size > 1500) for (const k of this.maps.keys()) { this.maps.delete(k); if (this.maps.size < 1200) break; }
    }
    if (this.workers.length && this.jobs < this.workers.length * this.maxJobs) {
      let best = null, bs = 1e9;
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, j); if (d > R + .3) continue; const c = this.chunks.get(key(cx + i, cz + j));
        const wantD = d <= this.DR + .5; if (c && (c.busy || (c.mesh && !c.gam && (c.decor || !wantD)))) continue;
        const s = d - (d > 1.5 ? (i * dx + j * dz) / d * 1.6 : 0) + (c ? 1 : 0); if (s < bs) { bs = s; best = [cx + i, cz + j, wantD]; }
      }
      const tx = Math.floor(px / FT), tz = Math.floor(pz / FT), F = this.FR;
      for (let j = -F; j <= F; j++) for (let i = -F; i <= F; i++) { if (i * i + j * j > F * F + 1.5) continue; const k = key(tx + i, tz + j); if (this.far.has(k)) continue; const d = Math.hypot(i, j); const s = 1.6 + d * 1.25 - (d ? (i * dx + j * dz) / d : 0); if (s < bs) { bs = s; best = [tx + i, tz + j, 'far']; } }
      if (best) {
        if (best[2] === 'far') { this.far.set(key(best[0], best[1]), { tx: best[0], tz: best[1], mask: 0 }); this.send({ t: 'far', tx: best[0], tz: best[1] }); }
        else { const k = key(best[0], best[1]); let c = this.chunks.get(k); if (!c) this.chunks.set(k, c = { cx: best[0], cz: best[1] }); c.busy = true; this.send({ t: 'chunk', cx: best[0], cz: best[1], decor: best[2] }); }
      }
      this.idle = !best;
    }
    this.water.position.x = Math.round(px); this.water.position.z = Math.round(pz);
  }
  // Andel färdigt närmast spelaren, till laddningsskärmen
  progress(px, pz, r = 2) { const cx = Math.floor(px / CH), cz = Math.floor(pz / CH); let a = 0, b = 0; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { b++; const c = this.chunks.get(key(cx + i, cz + j)); if (c && c.mesh) a++; } return a / b; }
}
