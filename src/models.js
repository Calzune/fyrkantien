// Alla figurer byggs här av små klossar, i kod. Framåt är +z, höger hand är -x.
import * as T from '../lib/three.js';
import { modelMat, modelU, benMat, benU, DELAR } from './gfx.js';
import { hash2 } from './world.js';
import { Vox, shadeC, cached } from './vox.js';
import { weaponGeo } from './vapen.js';
import { kladDel, kla } from './klader.js';


const HEL = new Map();
// En figur av delar. Varje del är ett nät som kan vridas kring sin led.
export class Actor {
  constructor(parts) {
    this.root = new T.Group(); this.body = new T.Group(); this.root.add(this.body); this.p = {}; this.shade = 1; this.flash = 0; this.tint = new T.Vector4(1, 1, 1, 0);
    this.obr = () => { modelU.uShade.value = this.shade; modelU.uFlash.value = this.flash; modelU.uTint.value = this.tint; modelMat.uniformsNeedUpdate = true; };
    for (const [n, g, x, y, z, par] of parts) this.add(n, g, x, y, z, par);
    this.ph = Math.random() * 6; this.sq = 0;
  }
  add(n, g, x = 0, y = 0, z = 0, par) {
    const h = new T.Group(); h.position.set(x, y, z); h.userData.rest = [x, y, z]; if (g) { const m = new T.Mesh(g, modelMat); m.onBeforeRender = this.obr; h.add(m); h.userData.mesh = m; }
    (par ? this.p[par] : this.body).add(h); this.p[n] = h; return h;
  }
  // Slår ihop alla delar till ett enda nät så att figuren ritas i ett svep. Delarna kan fortfarande vridas, men inte bytas ut.
  slim() {
    const D = Object.values(this.p).filter(h => h.userData.mesh); if (this.hel || D.length < 2 || D.length > DELAR) return this; this.root.updateMatrixWorld(true); const k = D.map(h => h.userData.mesh.geometry.uuid).join(); let g = HEL.get(k);
    if (!g) { if (HEL.size > 260) { HEL.clear(); } let v = 0, n = 0; for (const h of D) { const q = h.userData.mesh.geometry; v += q.attributes.position.count; n += q.index.count; } const P = new Float32Array(v * 3), N = new Float32Array(v * 3), C = new Uint8Array(v * 4), E = new Uint8Array(v), I = new Uint16Array(n); let o = 0, i = 0; const s = new T.Sphere(), S0 = [], inv = new T.Matrix4().copy(this.root.matrixWorld).invert(), m = new T.Matrix4();
      if (v > 65000) return this; D.forEach((h, d) => { const q = h.userData.mesh.geometry, c = q.attributes.position.count; P.set(q.attributes.position.array, o * 3); N.set(q.attributes.normal.array, o * 3); C.set(q.attributes.color.array, o * 4); E.fill(d, o, o + c); const x = q.index.array; for (let j = 0; j < x.length; j++) I[i++] = x[j] + o; o += c; if (!q.boundingSphere) q.computeBoundingSphere(); s.copy(q.boundingSphere).applyMatrix4(m.multiplyMatrices(inv, h.matrixWorld)); S0.push([s.center.x, s.center.y, s.center.z, s.radius]); });
      g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 4, true)); g.setAttribute('del', new T.BufferAttribute(E, 1)); g.setIndex(new T.BufferAttribute(I, 1)); const y = S0.reduce((a, q) => a + q[1], 0) / S0.length; g.boundingSphere = new T.Sphere(new T.Vector3(0, y, 0), Math.max(...S0.map(q => Math.hypot(q[0], q[1] - y, q[2]) + q[3])) * 1.45 + .4); HEL.set(k, g); }
    for (const h of D) { h.remove(h.userData.mesh); h.userData.mesh = null; } const M = new Float32Array(16 * DELAR), w = new T.Mesh(g, benMat); w.onBeforeRender = () => { for (let i = 0; i < D.length; i++) if (D[i].visible) M.set(D[i].matrixWorld.elements, i * 16); else M.fill(0, i * 16, i * 16 + 16); benU.uB.value = M; benU.uShade.value = this.shade; benU.uFlash.value = this.flash; benU.uTint.value = this.tint; benMat.uniformsNeedUpdate = true; }; this.root.add(w); this.hel = w; return this;
  }
  swap(n, g) { const h = this.p[n]; if (h.userData.mesh) h.remove(h.userData.mesh); h.userData.mesh = null; if (g) { const m = new T.Mesh(g, modelMat); m.onBeforeRender = this.obr; h.add(m); h.userData.mesh = m; } }
}

const S = .078; // storleken på figurernas klossar
export const LOOK = { // utseende på rustningar
  tyg: ['#3f7fc0', '#2f6296'], lappar: ['#8a7a58', '#6d5e42'], skinn: ['#9a6238', '#6f4326'], jarn: ['#9fb0c2', '#6d7f95'], guld: ['#e8b648', '#b07c26'], runa: ['#5a5fb0', '#3b3f80'], rot: ['#6a4a34', '#58a058'], ur: ['#a83048', '#ffb13c'], natt: ['#4a3d78', '#a06cff'], ros: ['#e8587a', '#ffffff'], is: ['#bfeeff', '#5fb4e8'], eld: ['#ff8a3c', '#a83020'],
  eldset: ['#8a3a2a', '#ff9a3c'], snoset: ['#eef6fc', '#6fb0e0'], askset: ['#3b4f86', '#ffe14a'], storset: ['#f4ead2', '#e8505a'], karrset: ['#4f6a34', '#b8e05a'], kapset: ['#2f3f66', '#e8b648'], slukset: ['#b8322a', '#ffd34d'], rundset: ['#f4f0ff', '#b9a0ff'],
};
const SKIN = ['#f0c39a', '#e0a878', '#b87a50', '#8a5636', '#f7d6b8'];
const HAIR = ['#6b3d22', '#2e2320', '#d9a441', '#b5502a', '#8f8f98', '#5b7fb8'];
export const LOOKS = { skin: SKIN.length, hair: HAIR.length, style: 5 };

function headGeo(o) {
  const dolj = o.kl && o.kl.huvud ? 1 : 0; return cached('h' + JSON.stringify([o.skin, o.hair, o.style, dolj ? 0 : o.helm, dolj]), () => {
    const v = new Vox(13, 16, 13), sk = SKIN[o.skin], ha = HAIR[o.hair], hd = shadeC(ha, .82);
    v.box(2, 1, 2, 9, 9, 8, sk); v.box(3, 0, 3, 7, 1, 6, shadeC(sk, .9)); v.box(1, 4, 5, 1, 2, 2, shadeC(sk, .92)); v.box(11, 4, 5, 1, 2, 2, shadeC(sk, .92));
    for (const x of [3, 8]) { v.box(x, 4, 9, 2, 2, 1, '#ffffff'); v.set(x === 3 ? 4 : 8, 4, 9, '#2b4b7a').set(x === 3 ? 4 : 8, 5, 9, '#2b4b7a'); v.box(x, 7, 9, 2, 1, 1, hd); }
    v.box(5, 2, 9, 3, 1, 1, shadeC(sk, .72)); v.set(6, 3, 10, shadeC(sk, .95));
    if (o.style !== 4) { v.box(1, 8, 1, 11, 3, 9, ha, .12); v.box(2, 11, 2, 9, 1, 8, ha, .12); v.box(1, 3, 1, 11, 6, 3, ha, .12); v.box(1, 5, 4, 1, 4, 3, ha, .1); v.box(11, 5, 4, 1, 4, 3, ha, .1); v.box(2, 8, 10, 9, 2, 1, ha, .12); }
    if (o.style === 1) { v.box(1, 0, 0, 11, 9, 3, ha, .12); v.box(2, 7, 10, 3, 1, 1, ha); } // långt
    if (o.style === 2) { for (let i = 0; i < 5; i++) v.box(2 + i * 2, 12, 2 + (i % 2) * 3, 1, 2, 4, ha, .12); v.box(3, 11, 9, 7, 2, 2, ha, .1); } // tofs
    if (o.style === 3) { v.box(4, 11, 0, 5, 4, 4, ha, .12); v.box(5, 2, 9, 3, 1, 2, null); } // knut
    if (o.style === 4) { v.box(3, 1, 9, 7, 2, 2, ha, .12); v.box(2, 1, 5, 1, 3, 5, ha, .1); v.box(10, 1, 5, 1, 3, 5, ha, .1); v.box(4, 0, 9, 5, 1, 2, ha, .12); } // skägg
    const h = dolj ? null : o.helm; if (dolj) v.box(0, 11, 0, 13, 5, 13, null); if (h) {
      const [a, b] = LOOK[h.look] || LOOK.skinn;
      if (h.kind === 'gryta') { v.box(1, 8, 1, 11, 1, 10, b); v.box(1, 9, 1, 11, 4, 10, a, .06); v.box(2, 13, 2, 9, 1, 8, a); v.box(5, 14, 5, 3, 1, 3, b); v.box(0, 10, 5, 1, 1, 3, b); v.box(12, 10, 5, 1, 1, 3, b); }
      else if (h.kind === 'luva') { v.box(1, 7, 0, 11, 5, 10, a, .08); v.box(2, 12, 1, 9, 1, 8, a, .08); v.box(4, 13, 0, 5, 2, 4, a, .08); v.box(1, 1, 0, 11, 7, 3, a, .08); v.box(1, 7, 10, 11, 1, 1, b); }
      else if (h.kind === 'hatt') { v.box(0, 9, 0, 13, 1, 12, b); v.box(2, 10, 2, 9, 2, 8, a, .08); v.box(3, 12, 2, 7, 2, 6, a, .08); v.box(5, 14, 1, 3, 2, 3, a, .08); v.box(2, 10, 10, 9, 1, 1, '#e8b648'); }
      else if (h.kind === 'horn') { v.box(1, 7, 1, 11, 5, 10, a, .05); v.box(2, 12, 2, 9, 1, 8, a); v.box(1, 7, 1, 11, 1, 10, b); v.box(6, 5, 10, 1, 4, 1, b); for (const x of [0, 12]) { v.box(x, 9, 5, 1, 3, 3, '#f4ead2'); v.box(x, 12, 6, 1, 3, 2, '#fff8e8'); } }
      else if (h.kind === 'krona') { v.box(1, 9, 1, 11, 3, 10, a); v.box(2, 9, 2, 9, 3, 8, null); v.box(2, 9, 2, 9, 2, 8, ha, .1); for (const [x, z] of [[1, 1], [6, 1], [11, 1], [1, 10], [6, 10], [11, 10], [1, 6], [11, 6]]) v.box(x, 12, z, 1, 2, 1, a); v.box(6, 10, 10, 1, 1, 1, b); v.box(3, 10, 10, 1, 1, 1, b); v.box(9, 10, 10, 1, 1, 1, b); }
      else { v.box(1, 7, 1, 11, 6, 10, a, .05); v.box(2, 13, 2, 9, 1, 8, a); v.box(3, 3, 10, 1, 5, 1, a); v.box(9, 3, 10, 1, 5, 1, a); v.box(3, 7, 10, 7, 2, 1, b); v.box(6, 5, 10, 1, 3, 1, b); v.box(6, 13, 1, 1, 3, 10, h.look === 'guld' ? '#d2483a' : b); }
    }
    return v.geo(S, 6.5, 0, 6);
  });
}
const shieldGeo = look => cached('sk' + look, () => { const [a, b] = LOOK[look] || LOOK.skinn, v = new Vox(11, 13, 3); v.ball(5.5, 6.5, 1, 5.6, 6.6, 1.4, b); v.ball(5.5, 6.5, 1.4, 4.4, 5.3, 1.2, a, .08); v.box(4, 5, 2, 3, 3, 1, b); return v.geo(S, 5.5, 6.5, 0); });
export const gliderGeo = c => cached('gl' + c, () => { const v = new Vox(41, 5, 15); for (let i = 0; i < 41; i++) { const q = Math.abs(i - 20), z0 = Math.round(q * .28), y = 4 - Math.round(q * q * .009); v.box(i, y, z0, 1, 1, 13 - Math.round(q * .42), (i >> 2) % 3 === 0 ? '#f4ead2' : c, .05); } v.box(20, 0, 3, 1, 4, 1, '#6d4526'); v.box(20, 0, 9, 1, 4, 1, '#6d4526'); return v.geo(S * 1.25, 20.5, 0, 7); });

export const CLASS_COL = { krigare: '#3f7fc0', jagare: '#4f9450', magiker: '#7a55b8', skurk: '#3c3f52', nekro: '#4a3a5e', uppfinnare: '#c8702c', skald: '#c04a78', druid: '#5c7d3a', munk: '#dd8a2e', paladin: '#d8c48a', warlock: '#5a2f7a' };
export const VANSTER = new Set(['bage', 'slunga', 'skold']), BADA = new Set(['dolk', 'kastkniv', 'nave']); // vapen i vänster hand, och i båda
export function hero(o) {
  const col = CLASS_COL[o.cls], ch = o.chest ? LOOK[o.chest.look] : [col, shadeC(col, .78)], gl = o.gloves ? LOOK[o.gloves.look][0] : null, bo = o.boots ? LOOK[o.boots.look] : ['#6f4326', '#58341d'], sk = SKIN[o.skin];
  const kd = kladDel(o, sk, gl) || {}, pk = kd.pack ?? true;
  const tors = kd.tors || cached('t' + pk + ch + (o.chest ? o.chest.look : ''), () => { const v = new Vox(12, 12, 12); v.box(2, 0, 4, 8, 10, 5, ch[0], .06); v.box(2, 0, 4, 8, 2, 5, ch[1], .06); v.box(2, 2, 4, 8, 1, 5, '#5b3a22'); v.box(5, 2, 9, 2, 1, 1, '#e8b648'); v.box(2, 9, 4, 8, 1, 5, ch[1]); v.box(3, 3, 9, 1, 7, 1, '#7a5029'); v.box(8, 3, 9, 1, 7, 1, '#7a5029'); if (o.chest && o.chest.look !== 'lappar') { v.box(1, 8, 4, 2, 2, 5, ch[1]); v.box(9, 8, 4, 2, 2, 5, ch[1]); v.box(4, 5, 9, 4, 4, 1, ch[1]); }
    if (pk) v.box(3, 1, 1, 6, 7, 3, '#a9793f', .08); if (pk) { v.box(3, 7, 1, 6, 2, 3, '#8c6032', .06); v.box(4, 2, 0, 4, 3, 1, '#8c6032'); v.box(5, 6, 0, 2, 2, 1, '#e8b648'); } return v.geo(S, 6, 0, 6.5); });
  const arm = k => kd.arm || cached('a' + ch + gl + sk, () => { const v = new Vox(4, 10, 4); v.box(0, 6, 0, 3, 4, 4, ch[0], .06); v.box(0, 5, 0, 3, 1, 4, ch[1]); v.box(0, 3, 0, 3, 2, 4, sk); v.box(0, 0, 0, 3, 3, 4, gl || sk, gl ? .06 : 0); if (gl) v.box(0, 3, 0, 3, 1, 4, shadeC(gl, .8)); return v.geo(S, 1.5, 9, 2); });
  const leg = kd.ben || cached('l' + bo, () => { const v = new Vox(4, 9, 6); v.box(0, 3, 1, 4, 6, 4, '#4d3a30', .08); v.box(0, 0, 1, 4, 4, 4, bo[0], .06); v.box(0, 0, 5, 4, 2, 1, bo[1]); v.box(0, 3, 1, 4, 1, 4, bo[1]); return v.geo(S, 2, 9, 3); });
  const a = new Actor([
    ['legR', leg, -2 * S, 9 * S, 0], ['legL', leg, 2 * S, 9 * S, 0], ['torso', tors, 0, 9 * S, 0],
    ['armR', arm(0), -5.6 * S, 9.3 * S, 0, 'torso'], ['armL', arm(1), 5.6 * S, 9.3 * S, 0, 'torso'], ['head', headGeo(o), 0, 10 * S, 0, 'torso'],
    ['weapon', null, 0, -8 * S, .5 * S, 'armR'], ['off', null, 0, -8 * S, .5 * S, 'armL'], ['glider', gliderGeo(o.segel || (col === '#3c3f52' ? '#8a4a5a' : col)), 0, 17 * S, 0, 'torso'],
  ]);
  a.p.glider.visible = false; dress(a, o); kla(a, o); return a;
}
export function dress(a, o) {
  const w = o.weapon || { kind: 'svard', look: 'rost', v: 0 }; const left = VANSTER.has(w.kind);
  a.swap('weapon', left ? null : weaponGeo(w)); a.swap('off', left ? weaponGeo(w) : BADA.has(w.kind) ? weaponGeo(w) : w.kind === 'svard' ? shieldGeo(o.chest ? o.chest.look : 'skinn') : null);
  a.wk = w.kind; const W = a.p.weapon, O = a.p.off;
  W.rotation.set(['stav', 'lie', 'lykta', 'gren', 'nave', 'orb'].includes(w.kind) ? 0 : w.kind === 'spjut' ? .3 : 1.25, 0, 0); O.rotation.set(0, 0, 0);
  if (left) { O.rotation.set(w.kind === 'slunga' ? 1.1 : .1, 0, 0); } else if (w.kind === 'dolk' || w.kind === 'kastkniv') O.rotation.set(1.25, 0, 0); else if (w.kind === 'svard') { O.rotation.set(0, 1.3, 0); O.position.set(2.4 * S, -5 * S, 1 * S); } else if (w.kind === 'luta' || w.kind === 'trumma' || w.kind === 'bok') a.p.torso.add(W); // instrumentet hänger i en rem framför magen, boken svävar
}

// Monster, djur och folk ----------------------------------------------------
export const MODELS = {
  skivling(t = 0) { // gående flugsvamp
    const cap = ['#c8453c', '#8a5a3c', '#5f8fc8', '#c98a3a', '#a04ac0', '#7a8a3c', '#ff7a5a', '#6a3a3a', '#ff7ab0', '#a89ee4'][t], s = .085;
    const c = cached('sv1' + t, () => { const v = new Vox(16, 9, 16); for (let j = 0; j < 8; j++) { const R = [7.6, 7.9, 7.6, 6.9, 6, 4.8, 3.2, 0][j]; if (R) for (let q = 0; q < 16; q++) for (let i = 0; i < 16; i++) { const d = Math.hypot(i - 7.5, q - 7.5); if (d < R && !(j === 0 && d < 5)) v.set(i, j, q, hash2(i >> 1, (q >> 1) + (j >> 1) * 31, 4) > .87 ? '#f6efe0' : shadeC(cap, 1 + (hash2(i, q + j, 3) - .5) * .12)); } } return v.geo(s, 8, 0, 8); });
    const b = cached('sv2', () => { const v = new Vox(9, 9, 8); v.box(0, 0, 0, 9, 9, 7, '#e8d8b8', .06); v.box(0, 0, 0, 9, 2, 7, '#d2bd96', .06); v.box(1, 4, 7, 2, 3, 1, '#3a2c28'); v.box(6, 4, 7, 2, 3, 1, '#3a2c28'); v.set(2, 6, 7, '#ffffff').set(6, 6, 7, '#ffffff'); v.box(0, 7, 7, 3, 1, 1, '#a88f68'); v.box(6, 7, 7, 3, 1, 1, '#a88f68'); v.box(3, 2, 7, 3, 1, 1, '#7a4038'); return v.geo(s, 4.5, 0, 3.5); });
    const arm = cached('sv3', () => new Vox(3, 6, 3).box(0, 0, 0, 3, 6, 3, '#e8d8b8', .06).geo(s, 1.5, 5, 1.5)), leg = cached('sv4', () => new Vox(3, 3, 4).box(0, 0, 0, 3, 3, 4, '#c9b28a', .06).geo(s, 1.5, 3, 1.5));
    const a = new Actor([['legR', leg, -2.4 * s, 3 * s, 0], ['legL', leg, 2.4 * s, 3 * s, 0], ['torso', b, 0, 3 * s, 0], ['head', c, 0, 8.4 * s, 0, 'torso'], ['armR', arm, -5.6 * s, 6 * s, 0, 'torso'], ['armL', arm, 5.6 * s, 6 * s, 0, 'torso']]); a.kind = 'biped'; a.top = 1.75; return a;
  },
  kottjon() { // arg kotte med ben, kastar kottfjäll
    const s = .08, b = cached('k1', () => { const v = new Vox(15, 19, 15); for (let j = 0; j < 19; j++) { const R = 6.6 * Math.sqrt(Math.max(0, 1 - ((j - 7) / 12) ** 2)) + (j % 3 === 0 ? .8 : 0); for (let q = 0; q < 15; q++) for (let i = 0; i < 15; i++) if (Math.hypot(i - 7, q - 7) < R) v.set(i, j, q, shadeC(j % 3 === 0 ? '#a8743f' : '#7a4c2a', 1 + (hash2(i + j, q, 5) - .5) * .16)); } v.box(3, 8, 12, 3, 3, 2, '#fdf6dc'); v.box(9, 8, 12, 3, 3, 2, '#fdf6dc'); v.box(5, 8, 13, 1, 2, 1, '#2a1c14'); v.box(9, 8, 13, 1, 2, 1, '#2a1c14'); v.box(2, 11, 12, 4, 1, 2, '#4a2c18'); v.box(9, 11, 12, 4, 1, 2, '#4a2c18'); v.box(5, 5, 13, 5, 1, 1, '#2a1c14'); v.box(6, 18, 6, 3, 1, 3, '#5f9a48'); return v.geo(s, 7.5, 0, 7.5); });
    const arm = cached('k2', () => new Vox(2, 7, 2).box(0, 0, 0, 2, 7, 2, '#5b3a22').geo(s, 1, 6, 1)), leg = cached('k3', () => new Vox(3, 5, 5).box(0, 2, 1, 2, 3, 2, '#5b3a22').box(0, 0, 0, 3, 2, 5, '#4a2c18').geo(s, 1.5, 5, 2));
    const a = new Actor([['legR', leg, -2.6 * s, 5 * s, 0], ['legL', leg, 2.6 * s, 5 * s, 0], ['torso', b, 0, 4 * s, 0], ['armR', arm, -7.4 * s, 9 * s, 0, 'torso'], ['armL', arm, 7.4 * s, 9 * s, 0, 'torso']]); a.kind = 'biped'; a.top = 1.95; return a;
  },
  hornbagge(t = 0) { // skalbagge som stångas
    const c = ['#7a4030', '#a86a2c', '#5f7f98', '#8f3f30', '#5a3f80', '#4f6a30', '#c8604a', '#4a3038', '#b04a7a', '#6a6ab0'][t], s = .085;
    const b = cached('hb1' + t, () => { const v = new Vox(15, 11, 19); v.ball(7.5, 2, 9, 7.2, 8, 9.2, c, .14); v.box(7, 0, 0, 1, 11, 19, null); v.ball(7.5, 1, 9, 6.6, 7.2, 8.6, shadeC(c, .62)); v.box(0, 0, 0, 15, 1, 19, '#2b2226'); for (let i = 2; i < 16; i += 5) v.box(0, 1, i, 15, 1, 1, shadeC(c, .7)); return v.geo(s, 7.5, 0, 9); });
    const h = cached('hb2', () => { const v = new Vox(11, 13, 10); v.box(1, 0, 0, 9, 6, 6, '#2b2630', .1); v.box(2, 2, 6, 2, 2, 1, '#8ff0ff'); v.box(7, 2, 6, 2, 2, 1, '#8ff0ff'); for (const [x, d] of [[2, -1], [8, 1]]) { v.box(x, 6, 2, 1, 3, 2, '#1d1a22'); v.box(x + d, 8, 3, 1, 3, 2, '#1d1a22'); v.box(x, 10, 5, 1, 2, 2, '#1d1a22'); v.box(x + d, 9, 4, 1, 3, 1, '#1d1a22'); } v.glow('#8ff0ff'); return v.geo(s, 5.5, 1, 0); });
    const leg = cached('hb3', () => new Vox(4, 6, 2).box(0, 3, 0, 4, 2, 2, '#241f28').box(3, 0, 0, 1, 4, 2, '#1d1a22').geo(s, 0, 5, 1)), P = [['torso', b, 0, 4 * s, 0], ['head', h, 0, 3 * s, 8 * s, 'torso']];
    for (let i = 0; i < 3; i++) { P.push(['l' + i, leg, 6 * s, 5 * s, (i - 1) * 5 * s]); P.push(['r' + i, leg, -6 * s, 5 * s, (i - 1) * 5 * s]); }
    const a = new Actor(P); for (let i = 0; i < 3; i++) a.p['r' + i].scale.set(1, 1, 1), a.p['r' + i].rotation.y = Math.PI; a.kind = 'bug'; a.top = 1.3; return a;
  },
  stenbuse(t = 0) { // stengolem
    const c = ['#8d9198', '#b98a58', '#a8c0d4', '#b0623c', '#7a6a9a', '#6f7a4a', '#d8a890', '#5a4c5c', '#8a5638', '#c8c0e8'][t], s = .115, m = shadeC(c, .8);
    const b = cached('sb1' + t, () => { const v = new Vox(14, 13, 9); v.box(1, 3, 0, 12, 9, 9, c, .14); v.box(2, 0, 1, 10, 4, 7, m, .14); v.box(0, 8, 1, 14, 4, 7, c, .14); v.box(4, 5, 8, 6, 4, 1, m, .1); v.box(6, 6, 8, 2, 2, 1, '#8ff0ff'); v.box(1, 12, 1, 5, 1, 5, '#74a04a', .16); v.glow('#8ff0ff'); return v.geo(s, 7, 0, 4.5); });
    const h = cached('sb2' + t, () => { const v = new Vox(10, 8, 9); v.box(0, 0, 0, 10, 7, 8, c, .14); v.box(1, 7, 1, 8, 1, 6, m, .1); v.box(0, 5, 8, 10, 2, 1, m, .1); v.box(1, 3, 8, 3, 2, 1, '#8ff0ff'); v.box(6, 3, 8, 3, 2, 1, '#8ff0ff'); v.box(3, 1, 8, 4, 1, 1, '#4a4c54'); v.glow('#8ff0ff'); return v.geo(s, 5, 0, 4); });
    const arm = cached('sb3' + t, () => { const v = new Vox(6, 14, 6); v.box(1, 6, 1, 4, 8, 4, m, .14); v.box(0, 0, 0, 6, 7, 6, c, .14); return v.geo(s, 3, 12, 3); }), leg = cached('sb4' + t, () => new Vox(5, 6, 6).box(0, 0, 0, 5, 6, 6, m, .14).geo(s, 2.5, 6, 3));
    const a = new Actor([['legR', leg, -3 * s, 6 * s, 0], ['legL', leg, 3 * s, 6 * s, 0], ['torso', b, 0, 5.5 * s, 0], ['head', h, 0, 12 * s, 1 * s, 'torso'], ['armR', arm, -9.4 * s, 11 * s, 0, 'torso'], ['armL', arm, 9.4 * s, 11 * s, 0, 'torso']]); a.kind = 'biped'; a.top = 3.1; a.heavy = 1; return a;
  },
  far() { const s = .085, w = '#efeade', d = '#8d8178'; // får
    const b = cached('f1', () => { const v = new Vox(12, 11, 16); v.box(1, 1, 1, 10, 9, 14, w, .1); v.box(0, 2, 2, 12, 7, 12, w, .1); v.box(2, 10, 2, 8, 1, 12, w, .1); return v.geo(s, 6, 0, 8); });
    const h = cached('f2', () => { const v = new Vox(10, 8, 9); v.box(2, 0, 2, 6, 6, 7, d, .06); v.box(1, 5, 1, 8, 3, 5, w, .1); v.box(0, 3, 3, 2, 2, 2, d); v.box(8, 3, 3, 2, 2, 2, d); v.box(2, 3, 8, 1, 2, 1, '#241f28'); v.box(7, 3, 8, 1, 2, 1, '#241f28'); v.box(4, 1, 8, 2, 1, 1, '#c08a86'); return v.geo(s, 5, 2, 2); });
    const l = cached('f3', () => new Vox(3, 6, 3).box(0, 0, 0, 3, 6, 3, d, .06).geo(s, 1.5, 6, 1.5));
    const a = new Actor([['torso', b, 0, 5.4 * s, 0], ['head', h, 0, 7.5 * s, 7.5 * s, 'torso'], ['fr', l, -3.4 * s, 6 * s, 5 * s], ['fl', l, 3.4 * s, 6 * s, 5 * s], ['br', l, -3.4 * s, 6 * s, -5 * s], ['bl', l, 3.4 * s, 6 * s, -5 * s]]); a.kind = 'quad'; a.top = 1.5; return a;
  },
  rav() { const s = .062, o = '#e07c30', w = '#fbf1e2', d = '#3d2a24'; // räv
    const b = cached('r1', () => { const v = new Vox(9, 9, 17); v.box(0, 0, 0, 9, 9, 17, o, .1); v.box(2, 0, 0, 5, 1, 17, w); v.box(2, 1, 16, 5, 6, 1, w); return v.geo(s, 4.5, 0, 8.5); });
    const h = cached('r2', () => { const v = new Vox(11, 14, 14); v.box(0, 0, 1, 11, 9, 8, o, .1); v.box(3, 0, 9, 5, 4, 5, w, .03); v.box(3, 3, 9, 5, 1, 5, o); v.box(4, 3, 13, 3, 2, 1, d); v.box(0, 0, 8, 3, 4, 1, w); v.box(8, 0, 8, 3, 4, 1, w); v.box(2, 4, 9, 1, 2, 1, d).box(8, 4, 9, 1, 2, 1, d); for (const x of [0, 8]) { v.box(x, 9, 3, 3, 3, 3, o); v.box(x + (x ? 0 : 1), 12, 3, 2, 2, 2, d); v.box(x + 1, 9, 5, 1, 2, 1, '#f0b0a0'); } return v.geo(s, 5.5, 2, 3); });
    const t = cached('r3', () => { const v = new Vox(7, 7, 17); v.box(1, 1, 0, 5, 5, 17, o, .1); v.box(0, 0, 3, 7, 7, 9, o, .1); v.box(0, 0, 0, 7, 7, 4, w, .05); return v.geo(s, 3.5, 3.5, 16); });
    const l = cached('r4', () => new Vox(3, 7, 3).box(0, 3, 0, 3, 4, 3, o, .08).box(0, 0, 0, 3, 3, 3, d, .08).geo(s, 1.5, 7, 1.5));
    const a = new Actor([['torso', b, 0, 6.4 * s, 0], ['head', h, 0, 7 * s, 8 * s, 'torso'], ['tail', t, 0, 6.5 * s, -8 * s, 'torso'], ['fr', l, -2.7 * s, 7 * s, 6 * s], ['fl', l, 2.7 * s, 7 * s, 6 * s], ['br', l, -2.7 * s, 7 * s, -6 * s], ['bl', l, 2.7 * s, 7 * s, -6 * s]]); a.kind = 'quad'; a.top = 1.25; return a;
  },
  gammelrot() { // jättestubbe, världsboss
    const s = .3, k = '#6e4a30', kd = '#4e3422', m = '#6fa348', g = '#ffc247';
    const b = cached('g1', () => { const v = new Vox(26, 30, 24); for (let j = 0; j < 27; j++) { const R = 8.8 + (j < 6 ? (6 - j) * .55 : 0) + (j > 22 ? (j - 22) * .3 : 0); for (let q = 0; q < 24; q++) for (let i = 0; i < 26; i++) { const x = i - 12.5, z = q - 11.5, a = Math.atan2(z, x), r = R * (1 + .08 * Math.sin(a * 7)); const d = Math.hypot(x, z); if (d < r) { if (j > 24 && d < r - 2) continue; v.set(i, j, q, shadeC((Math.round(a * 9) & 1) ? k : kd, 1 + (hash2(i + j * 3, q, 6) - .5) * .14)); if (j > 23 && d >= r - 2 && hash2(i, q, 7) > .35) v.set(i, j, q, m); } } }
      v.box(6, 14, 18, 5, 4, 5, null); v.box(15, 14, 18, 5, 4, 5, null); v.box(6, 14, 18, 5, 4, 1, '#2a1a12'); v.box(15, 14, 18, 5, 4, 1, '#2a1a12'); v.box(8, 15, 19, 2, 2, 1, g); v.box(16, 15, 19, 2, 2, 1, g); v.box(5, 18, 18, 7, 2, 4, kd); v.box(14, 18, 18, 7, 2, 4, kd); v.box(6, 20, 18, 3, 1, 4, m); v.box(17, 20, 18, 3, 1, 4, m);
      v.box(6, 6, 17, 14, 5, 6, null); v.box(6, 6, 17, 14, 5, 1, '#24140e'); for (let i = 0; i < 5; i++) { v.box(7 + i * 3, 9, 19, 1, 2, 1, '#e9d6a8'); v.box(6 + i * 3, 6, 19, 1, 1 + (i & 1), 1, '#e9d6a8'); } v.box(11, 11, 19, 4, 4, 3, k, .1); v.box(12, 11, 21, 2, 2, 2, k, .1);
      v.glow(g); return v.geo(s, 13, 0, 12); });
    const arm = cached('g2', () => { const v = new Vox(11, 26, 11); v.box(4, 9, 4, 4, 17, 4, kd, .16); v.box(3, 18, 3, 5, 6, 5, k, .16); v.box(1, 0, 1, 9, 9, 9, k, .16); v.box(0, 2, 2, 11, 5, 7, k, .16); for (const [x, z] of [[1, 9], [5, 10], [9, 9]]) v.box(x, 0, z, 2, 4, 1, kd); v.box(2, 8, 2, 6, 2, 5, m, .1); return v.geo(s, 5.5, 23, 5.5); });
    const crown = cached('g3', () => { const v = new Vox(24, 16, 22); v.box(11, 0, 9, 2, 6, 2, k, .1); v.box(5, 0, 6, 1, 4, 1, k); v.box(18, 0, 13, 1, 5, 1, k); v.ball(12, 9, 10, 6, 5, 6, '#5f9e3c', .14); v.ball(6, 6, 7, 3.6, 3, 3.6, '#7ab54c', .14); v.ball(18, 7, 14, 4, 3.4, 4, '#4f8a38', .14); return v.geo(s, 12, 0, 11); });
    const leg = cached('g4', () => { const v = new Vox(9, 8, 11); v.box(1, 2, 1, 7, 6, 7, kd, .16); v.box(0, 0, 0, 9, 3, 10, k, .16); return v.geo(s, 4.5, 8, 5); });
    const a = new Actor([['legR', leg, -5 * s, 7 * s, 0], ['legL', leg, 5 * s, 7 * s, 0], ['torso', b, 0, 5 * s, 0], ['head', crown, 0, 24 * s, 0, 'torso'], ['armR', arm, -13.5 * s, 20 * s, 1 * s, 'torso'], ['armL', arm, 13.5 * s, 20 * s, 1 * s, 'torso']]); a.kind = 'biped'; a.top = 11.6; a.heavy = 1; a.boss = 1; return a;
  },
  moster() { // Moster Tröskel: liten, rund, jättelik ryggsäck
    const a = hero({ cls: 'jagare', skin: 0, hair: 4, style: 3, chest: { look: 'lappar' }, weapon: { kind: 'dolk', look: 'tra', v: 0 } }), s = S;
    a.swap('weapon', null); a.swap('off', null);
    const p = cached('mo1', () => { const v = new Vox(16, 20, 9); v.box(1, 0, 0, 14, 13, 8, '#9a6238', .1); v.box(2, 13, 1, 12, 3, 6, '#c8453c', .08); v.box(0, 16, 2, 16, 3, 4, '#5f8fc8', .08); v.box(3, 3, 0, 4, 4, 1, '#6f4326'); v.box(9, 3, 0, 4, 4, 1, '#6f4326'); v.box(14, 4, 2, 2, 5, 3, '#93a3b6'); v.box(0, 6, 3, 1, 6, 2, '#e8b648'); return v.geo(s, 8, 2, 9); });
    a.add('pack', p, 0, 1 * s, -2.6 * s, 'torso'); const gl = cached('mo2', () => { const v = new Vox(9, 3, 1); v.box(0, 0, 0, 4, 3, 1, '#3a3230'); v.box(5, 0, 0, 4, 3, 1, '#3a3230'); v.box(1, 1, 0, 2, 1, 1, '#cfeeff'); v.box(6, 1, 0, 2, 1, 1, '#cfeeff'); v.box(4, 2, 0, 1, 1, 1, '#3a3230'); return v.geo(s, 4.5, 0, 0); }); a.add('spec', gl, 0, 3.6 * s, 4.2 * s, 'head');
    a.root.scale.setScalar(.9); a.kind = 'biped'; a.top = 2.2; return a;
  },
  smed() { const a = hero({ cls: 'krigare', skin: 2, hair: 1, style: 4, chest: { look: 'skinn' }, gloves: { look: 'skinn' }, weapon: { kind: 'svard', look: 'jarn', v: 0 } }); a.swap('off', null); a.root.scale.setScalar(1.12); a.kind = 'biped'; a.top = 2.4; return a; },
};
export const propGeo = {
  paket: (a, b) => cached('pk' + a + b, () => { const v = new Vox(9, 9, 9); v.box(0, 0, 0, 9, 6, 9, a, .06); v.box(0, 5, 0, 9, 1, 9, shadeC(a, .8)); v.box(4, 0, 0, 1, 6, 9, b); v.box(0, 0, 4, 9, 6, 1, b); v.box(2, 6, 4, 2, 2, 1, b); v.box(5, 6, 4, 2, 2, 1, b); v.box(4, 6, 4, 1, 1, 1, b); return v.geo(.075, 4.5, 0, 4.5); }),
  kista: r => cached('ki' + r, () => { const c = ['#a5733f', '#6fae4c', '#4f8fd8', '#a45ad0', '#f0a63c'][r], v = new Vox(14, 7, 10); v.box(0, 0, 0, 14, 7, 10, '#a5733f', .08); for (const x of [0, 6, 13]) v.box(x, 0, 0, x === 6 ? 2 : 1, 7, 10, c); v.box(0, 0, 0, 14, 1, 10, '#6d4526'); v.box(6, 4, 9, 2, 3, 1, '#f4d878'); return v.geo(.09, 7, 0, 5); }),
  lock: r => cached('kl' + r, () => { const c = ['#a5733f', '#6fae4c', '#4f8fd8', '#a45ad0', '#f0a63c'][r], v = new Vox(14, 4, 10); v.box(0, 0, 0, 14, 3, 10, '#b98248', .08); v.box(1, 3, 1, 12, 1, 8, '#b98248', .08); for (const x of [0, 6, 13]) v.box(x, 0, 0, x === 6 ? 2 : 1, 3, 10, c); v.box(6, 0, 9, 2, 1, 1, '#f4d878'); return v.geo(.09, 7, 0, 0); }),
  mynt: () => cached('my', () => { const v = new Vox(6, 6, 2); v.ball(3, 3, 1, 3.1, 3.1, 1.2, '#ffd34d'); v.box(2, 2, 0, 2, 2, 2, '#e8a020'); return v.geo(.055, 3, 0, 1); }),
  hjarta: () => cached('hj', () => { const v = new Vox(7, 6, 3); const m = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...']; m.forEach((r, j) => [...r].forEach((c, i) => c === '#' && v.box(i, 5 - j, 0, 1, 1, 3, i === 1 && j === 1 ? '#ffb0b0' : '#e8404a'))); return v.geo(.06, 3.5, 0, 1.5); }),
  bar: () => cached('br', () => { const v = new Vox(10, 9, 10); v.ball(5, 4, 5, 5, 4.4, 5, '#4f8a38', .2); for (let i = 0; i < 9; i++) v.box(1 + hash2(i, 1, 8) * 8, 1 + hash2(i, 2, 8) * 7, 1 + hash2(i, 3, 8) * 8, 2, 2, 2, '#d23c58'); return v.geo(.085, 5, 0, 5); }),
  kula: c => cached('ku' + c, () => { const v = new Vox(6, 6, 6); v.ball(3, 3, 3, 3.1, 3.1, 3.1, c); v.ball(3, 3, 3, 2, 3.4, 2, '#fff3c8'); v.glow(c, '#fff3c8'); return v.geo(.075, 3, 3, 3); }),
  pil: c => cached('pi' + c, () => { const v = new Vox(3, 3, 14); v.box(1, 1, 0, 1, 1, 12, '#a5733f'); v.box(1, 1, 11, 1, 1, 3, c); v.box(0, 1, 0, 3, 1, 3, '#f6efe0'); v.box(1, 0, 0, 1, 3, 3, '#f6efe0'); return v.geo(.07, 1.5, 1.5, 7); }),
  fjall: () => cached('fj', () => { const v = new Vox(5, 4, 5); v.ball(2.5, 1.5, 2.5, 2.6, 2, 2.6, '#a8743f', .2); return v.geo(.08, 2.5, 2, 2.5); }),
  falla: () => cached('fa', () => { const v = new Vox(9, 4, 9); v.ball(4.5, 1, 4.5, 4.5, 2.6, 4.5, '#c98a3a', .15); v.box(4, 3, 4, 1, 1, 1, '#ff5a3c'); v.glow('#ff5a3c'); return v.geo(.09, 4.5, 0, 4.5); }),
  rot: () => cached('ro', () => { const v = new Vox(8, 26, 8); for (let j = 0; j < 26; j++) { const w = Math.max(1, Math.round((1 - j / 27) * 7)), o = Math.round(Math.sin(j * .3) * 1.2); v.box(4 - (w >> 1) + (w < 6 ? o : 0), j, 4 - (w >> 1), w, 1, w, j % 5 ? '#6e4a30' : '#4e3422', .14); } return v.geo(.12, 4, 0, 4); }),
  skylt: () => cached('sy', () => { const v = new Vox(20, 12, 2); v.box(0, 6, 0, 17, 5, 1, '#c08a50', .1); v.box(17, 7, 0, 2, 3, 1, '#c08a50', .1); v.box(4, 0, 0, 16, 5, 1, '#b07c44', .1); v.box(2, 1, 0, 2, 3, 1, '#b07c44'); for (const [x, y] of [[3, 8], [5, 8], [7, 8], [10, 8], [12, 8], [7, 2], [9, 2], [12, 2], [14, 2]]) v.box(x, y, 1, 1, 1 + (x % 3 ? 1 : 0), 1, '#4a2c18'); return v.geo(.1, 10, 0, 1); }),
};
