// Siffror, namn och mätare ute i världen. Allt ritas av grafikkortet i ett enda anrop, i stället för som webbtext:
// i en stor strid blir det annars mycket jobb för telefonen att flytta runt på allt.
import * as T from '../lib/three.js';
import { skriftMat } from './gfx.js';

const TECKEN = ' !"%&\'()*+,-./0123456789:;<=>?ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖÉÜabcdefghijklmnopqrstuvwxyzåäöéü…–×', EM = 48, RAD = 64, MAX = 1100, STEG = 16, B = 1024, H = 256;
const rgb = new Map(), farg = c => { let v = rgb.get(c); if (!v) { const n = parseInt(c.slice(1), 16); rgb.set(c, v = [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]); } return v; };
export class Skrift {
  constructor(scene) {
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.a = new Float32Array(MAX * STEG); this.b = new T.InstancedInterleavedBuffer(this.a, STEG, 1); this.b.setUsage(T.DynamicDrawUsage); ['iP', 'iR', 'iU', 'iK'].forEach((n, i) => g.setAttribute(n, new T.InterleavedBufferAttribute(this.b, 4, i * 4)));
    this.g = g; g.instanceCount = 0; this.mesh = new T.Mesh(g, skriftMat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 99; scene.add(this.mesh); this.n = 0; this.t = new Map(); this.ord = new Map();
    const f = () => { try { this.atlas(); } catch (e) { /* utan siffror går det att spela ändå */ } }; if (document.fonts && document.fonts.load) document.fonts.load(`400 ${EM}px "Jersey 15"`).then(f, f); else f();
  }
  atlas() { // rött är bokstaven, grönt är bokstaven med kant
    const c = document.createElement('canvas'); c.width = B; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, B, H); x.font = `400 ${EM}px "Jersey 15", sans-serif`; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; x.lineWidth = 8; x.globalCompositeOperation = 'lighter';
    x.fillStyle = '#ff0'; x.fillRect(2, 2, 12, 12); this.vit = [8 / B, 1 - 8 / H]; let X = 20, Y = 0;
    for (const t of TECKEN) { const w = Math.ceil(x.measureText(t).width), W = w + 10; if (X + W > B) { X = 0; Y += RAD; } x.strokeStyle = '#0f0'; x.strokeText(t, X + 5, Y + 44); x.globalCompositeOperation = 'source-over'; x.fillStyle = '#ff0'; x.fillText(t, X + 5, Y + 44); x.globalCompositeOperation = 'lighter'; this.t.set(t, { a: w / EM, w: W / EM, u: X / B, v: 1 - (Y + RAD) / H, U: (X + W) / B, V: 1 - Y / H }); X += W; }
    const tx = new T.CanvasTexture(c); tx.anisotropy = 1; skriftMat.uniforms.uAt.value = tx; this.klart = true;
  }
  // En rads tecken räknas ut en gång per text
  rad(s) { let r = this.ord.get(s); if (r) return r; if (this.ord.size > 500) this.ord.clear(); r = { q: [], w: 0 }; for (const c of s) { const t = this.t.get(c) || this.t.get('?'); if (c !== ' ') r.q.push([r.w - 5 / EM, t]); r.w += t.a; } this.ord.set(s, r); return r; }
  storlek(w, h) { skriftMat.uniforms.uRes.value.set(w, h); }
  start() { this.n = 0; }
  slut() { const g = this.g; g.instanceCount = this.n; this.mesh.visible = this.n > 0; if (this.n) { this.b.clearUpdateRanges(); this.b.addUpdateRange(0, this.n * STEG); this.b.needsUpdate = true; } }
  put(x, y, z, al, X, Y, w, h, u, v, U, V, c) { if (this.n >= MAX) return; const a = this.a; let o = this.n++ * STEG; a[o++] = x; a[o++] = y; a[o++] = z; a[o++] = al; a[o++] = X; a[o++] = Y; a[o++] = w; a[o++] = h; a[o++] = u; a[o++] = v; a[o++] = U; a[o++] = V; a[o++] = c[0]; a[o++] = c[1]; a[o++] = c[2]; }
  // Text mitt över punkten. dy är underkanten i bildpunkter uppåt
  text(x, y, z, s, px, c, al = 1, dy = 0) { if (!this.klart) return; const r = this.rad(s), k = farg(c), x0 = -r.w * px / 2, h = RAD / EM * px; for (const [q, t] of r.q) this.put(x, y, z, al, x0 + q * px, dy - 20 / EM * px, t.w * px, h, t.u, t.v, t.U, t.V, k); }
  ruta(x, y, z, X, Y, w, h, c, al = 1) { if (!this.klart) return; const [u, v] = this.vit; this.put(x, y, z, al, X, Y, w, h, u, v, u, v, farg(c)); }
}
