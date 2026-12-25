// Skeppet: ett däck man går på, ett roder, fem kanoner och en skärm att laga. Alla ombord hjälps åt. Blandas in i Game.
// En i taget räknar ut var skeppet är: den som står vid rodret, annars den som var först i rummet. De andra följer efter.
import * as T from '../lib/three.js';
import { propGeo } from './models.js';
import { Vox, cached, shadeC } from './vox.js';
import { SEA, hash2 } from './world.js';
import { HAV, BAND, FARV, iHav, havD, farv, utlagg } from './havet.js';
import { input, take } from './input.js';
import { play } from './audio.js';
import { icon } from './icons.js';
const PI = Math.PI, rnd = Math.random, S = Math.sin, C = Math.cos, fl = Math.floor, clamp = (v, a, b) => v < a ? a : v > b ? b : v, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const angD = (a, b) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; }, tal = (v, a, b, d = 0) => typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : d, r2 = v => Math.round(v * 100) / 100, $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Mått i skeppets egna riktningar: z är framåt, x är åt babord. Däcket ligger på hel höjd så att vanliga steg fungerar
export const DY = SEA + 2, LF = 11.5, LB = -11;
export const bredd = z => z > 11.7 || z < LB ? 0 : z > 4 ? 3.4 - 3.05 * ((z - 4) / 7.7) ** 1.7 : z < -8 ? 3.4 - (-8 - z) * .12 : 3.4;
const trapp = z => z < -5 ? 2 : z > 6.5 ? 1 : 0, golvH = (x, z) => z < -5 ? 2 : z < -4 && Math.abs(x) < 1.5 ? 1 : z > 6.5 ? 1 : 0;
export const KAN = [{ x: 2.55, z: -2.3, a: PI / 2, v: 1.05 }, { x: 2.55, z: 2.7, a: PI / 2, v: 1.05 }, { x: -2.55, z: -2.3, a: -PI / 2, v: 1.05 }, { x: -2.55, z: 2.7, a: -PI / 2, v: 1.05 }, { x: 0, z: 9.3, a: 0, v: .8 }];
export const HAL = [[1.5, 4.6], [-1.4, .5], [1.7, -7.2], [-1.8, -8.6], [0, 7.6], [1.2, .1]], RATT = { x: 0, z: -8.1 }, SPAWN = [[0, -6.6], [1.4, -6.6], [-1.4, -6.6], [0, -3.2]];
const LADOR = [[-.4, 0, -.4, .4, 15, .4], [-.7, 2, -7.9, .7, 3.2, -7.5], ...KAN.map(k => [k.x - .55, golvH(k.x, k.z), k.z - .55, k.x + .55, golvH(k.x, k.z) + 1, k.z + .55])]; // mast, ratt och kanoner
export const SKTAK = 6, SKDEL = { skrov: ['Skrovet', 'Tål mer'], segel: ['Seglen', 'Går fortare'], kanon: ['Kanonerna', 'Slår hårdare'] };

Object.assign(propGeo, {
  skrov: (l = 0) => cached('skrov' + l, () => {
    const v = new Vox(32, 30, 100), rand = ['#d8a23c', '#c8453c', '#3f8fd0', '#5aa04a', '#8a5ad0', '#e8e4f0', '#ffcf3c'][l];
    for (let k = 0; k < 100; k++) for (let j = 0; j < 30; j++) for (let i = 0; i < 32; i++) {
      const x = Math.abs((i + .5 - 16) * .25), y = (j - 12) * .25, z = (k + .5 - 50) * .25, ner = Math.max(0, -y - .5), W = bredd(z > 4 ? z + ner * .55 : z) * (1 - .4 * (ner / 3) ** 2), t = trapp(z); if (z < LB || x >= W) continue;
      if (y < t) { const topp = y >= t - .25, s = topp ? shadeC(i % 3 === 2 ? '#a9743f' : '#c08a50', .94 + hash2(i, k >> 3, 3) * .12) : y < -1.5 ? shadeC('#7c3a30', .9 + hash2(k, j, 4) * .2) : Math.abs(y + .5) < .2 ? rand : shadeC(j & 1 ? '#8c5a32' : '#7a4c29', .92 + hash2(k >> 2, j, 5) * .16); v.set(i, j, k, s); continue; }
      if (z > -5 && z < -4 && x < 1.5 && y < 1) { v.set(i, j, k, j & 1 ? '#a9743f' : '#c08a50'); continue; }
      const kant = x > W - .3 || z < LB + .27 || z > 11.2; if (!kant || y >= t + 1) continue; const h = y - t; if (h < .5 ? true : h < .75 ? k % 5 === 0 || z < LB + .27 && i % 5 === 0 : true) v.set(i, j, k, h >= .75 ? rand : h >= .5 ? '#5f3a20' : j & 1 ? '#8c5a32' : '#7f5129');
    }
    for (let i = 9; i < 23; i += 5) { v.box(i, 13, 6, 3, 4, 1, '#ffe27a'); v.box(i - 1, 12, 6, 5, 1, 1, '#5f3a20'); } // akterns fönster
    v.box(6, 12, 29, 20, 7, 1, '#6b4224', .08); v.box(5, 13, 30, 3, 4, 1, '#ffe27a').box(24, 13, 30, 3, 4, 1, '#ffe27a');
    for (const i of [4, 26]) { v.box(i, 24, 7, 2, 2, 2, '#5f3a20'); v.box(i, 26, 7, 2, 3, 2, '#ffe27a'); v.box(i, 29, 7, 2, 1, 2, '#2a2f3a'); } for (const k of KAN) if (k.a) for (let q = -2; q < 3; q++) { const z = Math.round(k.z / .25 + 50) + q; for (let j = 12; j < 16; j++) for (const i of k.x > 0 ? [28, 29, 30, 31] : [0, 1, 2, 3]) v.set(i, j, z, null); }
    v.glow('#ffe27a'); return v.geo(.25, 16, 12, 50);
  }),
  skmast: () => cached('skmast', () => { const v = new Vox(44, 72, 12), w = '#8a5e36'; v.box(20, 0, 4, 3, 66, 3, w, .1); v.box(4, 34, 4, 35, 2, 2, w, .1); v.box(6, 58, 4, 31, 2, 2, w, .1); v.box(16, 61, 0, 11, 1, 11, '#7a4c29', .1); for (let i = 16; i < 27; i += 2) for (const z of [0, 10]) v.box(i, 62, z, 1, 3, 1, '#5f3a20'); for (let z = 0; z < 11; z += 2) for (const x of [16, 26]) v.box(x, 62, z, 1, 3, 1, '#5f3a20'); v.box(16, 65, 0, 11, 1, 1, w).box(16, 65, 10, 11, 1, 1, w).box(16, 65, 0, 1, 1, 11, w).box(26, 65, 0, 1, 1, 11, w); return v.geo(.25, 21.5, 0, 5.5); }),
  sksegel: (l = 0) => cached('sksegel' + l, () => { const v = new Vox(32, 24, 8), [a, b] = [['#f6efdc', '#d8c8a4'], ['#f6efdc', '#e0604a'], ['#fbf6ea', '#4a94d8'], ['#fff6e0', '#5fae52'], ['#f4ecff', '#9a6ad8'], ['#2b3148', '#5ad0f0'], ['#fff2c4', '#f0b83c']][l]; for (let x = 0; x < 32; x++) for (let y = 0; y < 24; y++) { const u = (x - 15.5) / 16, z = 6 - Math.round(5 * (1 - u * u) * S(Math.min(1, (24 - y) / 19) * 1.9)); v.box(x, y, z, 1, 1, 1, (x >> 2) & 1 ? b : a, .05); } const q = (x, y, c) => { const u = (x - 15.5) / 16, z = 6 - Math.round(5 * (1 - u * u) * S(Math.min(1, (24 - y) / 19) * 1.9)); v.set(x, y, z - 1, c); v.set(x, y, z + 1, c); }; for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) if (i < 2 || j < 2 || i > 7 || j > 7 || (i === 4 || i === 5) && (j === 4 || j === 5)) q(11 + i, 7 + j, '#2a3148'); return v.geo(.25, 16, 24, 6); }),
  skflagga: () => cached('skflagga', () => { const v = new Vox(12, 7, 1); v.box(0, 0, 0, 12, 7, 1, '#e8404a'); v.box(0, 3, 0, 12, 1, 1, '#ffffff'); v.box(11, 0, 0, 1, 7, 1, null); return v.geo(.16, 0, 3.5, .5); }),
  skror: (l = 0) => cached('skror' + l, () => { const v = new Vox(9, 9, 24), c = l > 4 ? '#c8962c' : l > 2 ? '#8a6a48' : '#3a4150'; for (let z = 0; z < 24; z++) { const r = z < 3 ? 2 + z * .7 : z > 20 ? 4.3 : z % 7 === 3 ? 4.3 : 3.7 - z * .02; for (let x = 0; x < 9; x++) for (let y = 0; y < 9; y++) { const d = Math.hypot(x - 4, y - 4); if (d < r && !(z > 19 && d < 1.9)) v.set(x, y, z, z > 20 || z % 7 === 3 ? shadeC(c, 1.3) : c); } } return v.geo(.095, 4.5, 4.5, 8); }),
  sklav: () => cached('sklav', () => { const v = new Vox(12, 8, 14); v.box(1, 2, 0, 2, 5, 13, '#7a4c29', .1).box(9, 2, 0, 2, 5, 13, '#7a4c29', .1).box(1, 2, 2, 10, 2, 10, '#6b4224', .1); for (const x of [0, 11]) for (const z of [1, 9]) v.box(x, 0, z, 1, 4, 4, '#3a2a1c'); return v.geo(.095, 6, 0, 7); }),
  skratt: () => cached('skratt', () => { const v = new Vox(19, 19, 3); for (let x = 0; x < 19; x++) for (let y = 0; y < 19; y++) { const d = Math.hypot(x - 9, y - 9), a = Math.atan2(y - 9, x - 9), e = Math.abs(((a / (PI / 4)) % 1 + 1.5) % 1 - .5); if (d < 7 && d > 5.2 || d < 2 || d < 9.4 && e * d < .55) v.box(x, y, 0, 1, 1, d < 7 && d > 5.2 ? 3 : 2, d < 2 ? '#ffcf3c' : d > 7 ? '#c08a50' : '#8a5a30'); } return v.geo(.085, 9.5, 9.5, 1.5); }),
  skfot: () => cached('skfot', () => { const v = new Vox(6, 14, 4); v.box(1, 0, 0, 4, 12, 3, '#6b4224', .1).box(0, 0, 0, 6, 2, 4, '#5f3a20'); return v.geo(.085, 3, 0, 2); }),
  skkula: () => cached('skkula', () => { const v = new Vox(7, 7, 7); v.ball(3.5, 3.5, 3.5, 3.5, 3.5, 3.5, '#2a2f3a', .1); v.set(2, 5, 5, '#8a93a6'); return v.geo(.1, 3.5, 3.5, 3.5); }),
  skkula2: () => cached('skkula2', () => { const v = new Vox(7, 7, 7); v.ball(3.5, 3.5, 3.5, 3.5, 3.5, 3.5, '#ff8a2c', .2); v.box(2, 2, 2, 3, 5, 3, '#ffe27a'); v.glow('#ffe27a', '#ff8a2c'); return v.geo(.12, 3.5, 3.5, 3.5); }),
  skparla: () => cached('skparla', () => { const v = new Vox(9, 9, 9); v.ball(4.5, 4.5, 4.5, 4.5, 4.5, 4.5, '#f4e8ff', .04); v.glow('#ffffff'); v.box(2, 5, 7, 2, 2, 1, '#ffffff'); return v.geo(.1, 4.5, 4.5, 4.5); }),
  skhal: () => cached('skhal', () => { const v = new Vox(13, 2, 13); for (let x = 0; x < 13; x++) for (let z = 0; z < 13; z++) { const d = Math.hypot(x - 6, z - 6) + hash2(x, z, 6) * 2.4; if (d < 6) v.set(x, 0, z, d < 4 ? '#2f7ab8' : '#3a2414'); if (d >= 4.4 && d < 6.6 && hash2(x, z, 7) > .6) v.set(x, 1, z, '#8a5a30'); } return v.geo(.1, 6.5, .4, 6.5); }),
});

const ut = (s, x, z) => { const a = S(s.yaw), b = C(s.yaw); return [s.x + x * b + z * a, s.z - x * a + z * b]; }, in_ = (s, X, Z) => { const a = S(s.yaw), b = C(s.yaw), dx = X - s.x, dz = Z - s.z; return [dx * b - dz * a, dx * a + dz * b]; };
export { ut as skUt, in_ as skIn };
const LAS = [[0, 11.6], [2.4, 8], [-2.4, 8], [3.4, 2], [-3.4, 2], [3.4, -5], [-3.4, -5], [2.6, -10.8], [-2.6, -10.8]];

export const Skepp = {
  havNu(o) { return iHav(o.z); },
  skeppS() { const s = this.s; return s.skepp = s.skepp || { skrov: 0, segel: 0, kanon: 0, plank: 0, bas: [], turer: 0 }; },
  // De bästa delarna gäller, vem av er som än har köpt dem
  skutLv() { const s = this.skeppS(), l = [s.skrov, s.segel, s.kanon]; if (this.nat) for (const g of this.vanner.values()) if (g.skLv) for (let i = 0; i < 3; i++) l[i] = Math.max(l[i], g.skLv[i]); return l.map(v => clamp(v | 0, 0, SKTAK)); },
  skutNy(o) { // o: id, k, b, x, z, yaw
    this.skutBort(); const lv = this.skutLv(), M = 100 * (1 + .24 * lv[0]), sk = this.skuta = { v: 0, seg: 0, rod: 0, hp: M, max: M, lv, laga: 0, boost: 0, ank: 0, hall: 0, regT: 0, klar: [], ladd: [0, 0, 0, 0, 0], ex: 0, ez: 0, ea: 0, t: 0, rull: 0, stamp: 0, spray: 0, sj: 0, gung: 0, start: this.time, ...o }, g = sk.m = new T.Group(); g.rotation.order = 'YXZ';
    const m = (geo, x, y, z, p = g) => { const q = this.mesh(geo, x, y, z); this.scene.remove(q); p.add(q); return q; }; m(propGeo.skrov(lv[0]), 0, 0, 0); m(propGeo.skmast(), 0, 0, 0); sk.duk = m(propGeo.sksegel(lv[1]), 0, 14.4, .55); sk.flag = m(propGeo.skflagga(), 0, 17.4, 0); m(propGeo.skfot(), RATT.x, 2, RATT.z + .42); sk.ratt = m(propGeo.skratt(), RATT.x, 3.15, RATT.z + .22);
    sk.kan = KAN.map(k => { const b = new T.Group(); b.position.set(k.x, golvH(k.x, k.z), k.z); b.rotation.y = k.a; g.add(b); m(propGeo.sklav(), 0, 0, 0, b); const r = m(propGeo.skror(lv[2]), 0, .74, 0, b); return { b, r, a: 0, rek: 0 }; }); sk.halm = HAL.map(([x, z]) => { const q = m(propGeo.skhal(), x, golvH(x, z) + .03, z); q.visible = false; return q; });
    this.scene.add(g); sk.box = [0, 0, 0, 0, 0, 0]; sk.box.ok = (x, z, y) => { const [a, b] = in_(sk, x + .5, z + .5); return Math.abs(a) < bredd(b) && y < DY + golvH(a, b); }; this.t.dorr.push(sk.box); this.tmpRest = { hv: 1, G: this.G, y: DY + 2.05, n: 'rodret', get x() { return ut(sk, ...SPAWN[0])[0]; }, get z() { return ut(sk, ...SPAWN[0])[1]; } }; this.skutStall(sk); return sk;
  },
  skutStall(sk) { const g = sk.m; g.position.set(sk.x, DY - (sk.sj ? sk.sj * sk.sj * 1.5 : 0) + sk.gung, sk.z); g.rotation.set(sk.stamp, sk.yaw, sk.rull); const R = 13, b = sk.box; b[0] = fl(sk.x - R); b[1] = SEA - 1; b[2] = fl(sk.z - R); b[3] = fl(sk.x + R); b[4] = DY + 1; b[5] = fl(sk.z + R); },
  skutBort() { const sk = this.skuta; if (!sk) return; this.skuta = null; this.scene.remove(sk.m); this.t.dorr = this.t.dorr.filter(d => d !== sk.box); if (this.tmpRest && this.tmpRest.hv) this.tmpRest = null; this.skutAv(1); this.p.omb = 0; for (const q of this.skSk || []) this.scene.remove(q.m); this.skSk = []; this.havRensa(); },
  // På skärmen gungar skeppet lite. Fötterna följer med
  skutGung(o) { const sk = this.skuta; if (!sk) return 0; const [x, z] = in_(sk, o.x, o.z); if (Math.abs(z) > 12.5 || Math.abs(x) > 4 || o.y < DY - .6 || o.y > DY + 6) return 0; return sk.gung - S(sk.stamp) * z + S(sk.rull) * x - (sk.sj ? sk.sj * sk.sj * 1.5 : 0); },
  skutPa(o, m = 0) { const sk = this.skuta; if (!sk) return false; const [x, z] = in_(sk, o.x, o.z); return z > LB - m && z < 11.7 + m && Math.abs(x) < bredd(clamp(z, LB, 11.6)) + m && o.y > DY - .7 && o.y < DY + 16; },
  skutHits(x, y, z, r, h) { // golv, trappor, mast och kanoner, i skeppets riktningar
    if (Math.abs(x) < bredd(z) + .05 && z > LB) for (const [a, b] of [[-r, -r], [r, -r], [-r, r], [r, r], [0, 0]]) if (y < DY + golvH(x + a, z + b) - .001) return true;
    for (const b of LADOR) if (x + r > b[0] && x - r < b[3] && z + r > b[2] && z - r < b[5] && y + h > DY + b[1] && y < DY + b[4]) return true; return false;
  },
  pMove(p, dt, step) { if (p.omb && this.skuta && !p.climb && !p.glide) this.skutMove(p, dt, step); else this.move(p, dt, step); },
  skutMove(p, dt, step) {
    const sk = this.skuta, a = S(sk.yaw), b = C(sk.yaw), vr = (x, z) => [x * b - z * a, x * a + z * b], vt = (x, z) => [x * b + z * a, z * b - x * a]; [p.x, p.z] = in_(sk, p.x, p.z); [p.vx, p.vz] = vr(p.vx, p.vz); this.skH = 1; try { this.move(p, dt, step); } finally { this.skH = 0; }
    const g = DY + golvH(p.x, p.z); if (p.y < g + 1.02 && p.y > DY - .8) { const kx = Math.max(0, bredd(clamp(p.z, LB, 11.4)) - .3 - p.r); p.x = clamp(p.x, -kx, kx); p.z = clamp(p.z, LB + .3 + p.r, 10.5); } // relingen
    [p.x, p.z] = ut(sk, p.x, p.z); [p.vx, p.vz] = vt(p.vx, p.vz); p.wx = p.wz = 0;
  },
  skutChef() { // vem räknar ut skeppet?
    let b = null, bs = 1e18; for (const q of this.allaP()) { const jag = q === this.jag, om = jag ? q.omb || this.skPl : q.omb; if (!(jag ? iHav(q.z) : q.hav)) continue; const i = jag ? (this.skPl ? this.skPl.i : -1) : q.skI, v = i === 0 ? 0 : om ? 1 : 2; if (!b || v < bs || v === bs && this.fore(q.pid, b.pid)) { b = q; bs = v; } } return b || this.jag;
  },
  skutMin() { return !!this.skuta && (!this.nat || this.skutChef() === this.jag); },
  skutTagen(i) { if (this.nat) for (const g of this.vanner.values()) if (g.hav && g.omb && g.skI === i) return g; return null; },

  // ---- varje bildruta, före spelaren ----
  skutTick(dt) {
    const p = this.jag, sk = this.skuta; if (!sk) { if ((this.hnT = (this.hnT ?? 25) - dt) < 0) { this.hnT = 5; this.hamnTips(); } if (iHav(p.z) && !this.vant && !this.title && (this.hvFel = (this.hvFel || 0) + dt) > 1.5) { this.hvFel = 0; this.skutHem(); } return; } this.hvFel = 0; if (!iHav(p.z)) { this.skutBort(); this.hud.skutRita(); return; }
    const min = this.skutMin(), x0 = sk.x, z0 = sk.z, y0 = sk.yaw; sk.t += dt; if (min !== sk.min) { sk.min = min; sk.ex = sk.ez = sk.ea = 0; }
    if (sk.sj) { sk.sj += dt; sk.v *= .97; if (rnd() < dt * 20) this.burst(sk.x + (rnd() - .5) * 12, SEA + .8, sk.z + (rnd() - .5) * 12, 4, '#e8f6ff', 4, { up: 3 }); if (sk.sj > 3.2) { this.skutHem('Skeppet är på botten. Det mesta flöt i land.'); return; } }
    const ombord = this.allaP().some(q => q === p ? q.omb : q.hav && q.omb); if (min && !sk.sj) { if (!ombord) sk.seg = 0; if (!this.skPl || this.skPl.i) sk.rod = damp(sk.rod, 0, 3, dt); }
    // farten och svängen räknar alla ut likadant
    sk.boost = Math.max(0, sk.boost - dt); sk.ank = Math.max(0, sk.ank - dt); const vm = sk.hall ? 0 : [0, 5.6, 11][sk.seg] * (1 + .07 * sk.lv[1]) * (sk.boost > 0 ? 1.7 : 1) * (sk.ank > 0 ? .55 : 1); sk.v = damp(sk.v, vm, sk.hall ? 2.6 : vm > sk.v ? sk.boost > 0 ? 1.8 : .6 : .75, dt); const gir = sk.rod * (.16 + .46 * clamp(Math.abs(sk.v) / 8, 0, 1)) * (sk.ank > 0 ? 2.7 : 1) * (sk.hall ? .15 : 1); sk.yaw -= gir * dt; sk.x += S(sk.yaw) * sk.v * dt; sk.z += C(sk.yaw) * sk.v * dt;
    if (min) this.skutGrund(sk, dt); else { const k = 1 - Math.exp(-dt * 4); sk.x += sk.ex * k; sk.z += sk.ez * k; sk.yaw += sk.ea * k; sk.ex *= 1 - k; sk.ez *= 1 - k; sk.ea *= 1 - k; }
    // allt på däck följer med
    const da = sk.yaw - y0, gam = { x: x0, z: z0, yaw: y0 }, bar = o => { const [a, b] = in_(gam, o.x, o.z);[o.x, o.z] = ut(sk, a, b); }; if (this.skutPaG(gam, p)) { bar(p); p.yaw += da; this.yaw += da; if (this.cx !== undefined) { const c = { x: this.cx, z: this.cz }; bar(c); this.cx = c.x; this.cz = c.z; } p.omb = 1; } else p.omb = 0;
    if (this.pet.on && this.skutPaG(gam, this.pet)) bar(this.pet); for (const m of this.trupp || []) if (this.skutPaG(gam, m)) bar(m); for (const l of this.loot) if (this.skutPaG(gam, l)) bar(l); for (const e of this.en) if (e.omb && !e.fj) { bar(e); e.hx = sk.x; e.hz = sk.z; e.yaw += da; } for (const t of this.tells) if (t.omb && t.m) { bar(t); t.m.position.x = t.x; t.m.position.z = t.z; }
    if (this.nat) for (const g of this.vanner.values()) if (g.hav && g.omb) { bar(g); g.yaw += da;[g.nx, g.nz] = ut(sk, g.olx, g.olz); g.nyaw = sk.yaw + g.olya; }
    if (min) this.skutLiv(sk, dt); this.skutSyn(sk, dt, gir); this.skutStall(sk); this.skutSkott(dt); this.havTick(dt, min); if ((this.skNt = (this.skNt || 0) - dt) <= 0) { this.skNt = .12; this.skutUt(min); }
    if (this.skLag) { const q = this.skLag, [a, b] = in_(sk, p.x, p.z); q.t += dt; if (!(sk.laga >> q.i & 1) || p.dead || Math.hypot(a - HAL[q.i][0], b - HAL[q.i][1]) > 2.6) this.skLag = null; else { if (rnd() < dt * 9) { play('kross', .12, .4); this.burst(p.x + S(p.yaw) * .7, p.y + .3, p.z + C(p.yaw) * .7, 3, '#c08a50', 3); } if (q.t > 1.5) { this.skLag = null; this.skutLagad(q.i, 1); } } }
  },
  skutPaG(g, o) { const [x, z] = in_(g, o.x, o.z); return z > LB - .3 && z < 11.7 && Math.abs(x) < bredd(clamp(z, LB, 11.6)) + .3 && o.y > DY - .7 && o.y < DY + 14; },
  skutGrund(sk, dt) { // land, skär och världens kant
    const w = this.t.world; let kx = 0, kz = 0, n = 0; for (const [a, b] of LAS) { const [x, z] = ut(sk, a, b); if (w.colH(fl(x), fl(z)) >= SEA - 2) { kx += sk.x - x; kz += sk.z - z; n++; } }
    if (n) { const l = Math.hypot(kx, kz) || 1, v = Math.abs(sk.v); sk.x += kx / l * (2.5 + v * 1.1) * dt; sk.z += kz / l * (2.5 + v * 1.1) * dt; if (v > 5 && this.time - (sk.sma || -9) > 1.5) { sk.sma = this.time; this.skutSkada(1.5 + v * .2, { mjuk: 1 }); this.skutSmall(.5); play('slam'); this.hud.toast('Land i sikte. Rätt nära, faktiskt.'); } sk.v = damp(sk.v, 0, 5, dt); }
    const D = -HAV - sk.z, ute = D > BAND * 4 + 160 ? 1 : D < -70 ? -1 : 0; if (ute) { sk.z += ute * 9 * dt; if (this.time - (sk.kant || -99) > 9) { sk.kant = this.time; this.hud.toast(ute > 0 ? 'Här tar världen slut. Vattnet rinner bara åt fel håll.' : 'Där borta är land. Det var ju därifrån du kom.'); } }
  },
  skutLiv(sk, dt) {
    if (sk.sj) return; let n = 0; for (let i = 0; i < HAL.length; i++) if (sk.laga >> i & 1) n++; sk.regT = Math.max(0, sk.regT - dt); if (n) sk.hp -= n * .55 * this.skutTung() * dt; else if (!sk.regT) sk.hp = Math.min(sk.max, sk.hp + sk.max * .03 * dt); const M = 100 * (1 + .24 * this.skutLv()[0]); if (M > sk.max) { sk.hp += M - sk.max; sk.max = M; } if (sk.hp <= 0) { sk.hp = 0; this.natUt(['hv', 'sj', sk.id]); this.skutSjunk(); }
  },
  skutTung() { return .72 * (1 + .3 * farv(this.skuta.z)) * (1 + .12 * this.natAntal) * (1 + .22 * ((this.t.world.vw || 1) - 1)); },
  // Bara den som räknar ut skeppet drar av något. d är procent på ett nytt skepp i det första farvattnet
  skutSkada(d, o = {}) { const sk = this.skuta; if (!sk || sk.sj || !this.skutMin() || this.time - sk.start < 6) return; sk.hp -= d * this.skutTung(); sk.regT = 8; if (!o.mjuk && rnd() < .04 + d * .022) { const F = [0, 1, 2, 3, 4, 5].filter(i => !(sk.laga >> i & 1)); if (F.length > 2) sk.laga |= 1 << F[rnd() * F.length | 0]; } this.skNt = 0; },
  skutSmall(k) { this.shake = Math.max(this.shake, k); const sk = this.skuta; if (sk) sk.stot = 1; },
  skutSjunk() { const sk = this.skuta; if (!sk || sk.sj) return; sk.sj = .01; sk.seg = 0; this.skutAv(); play('vral'); this.hud.banner('Skeppet sjunker!', 'Hattar och ägg först'); },
  skutLagad(i, jag) { const sk = this.skuta; if (!sk) return; sk.laga &= ~(1 << i); if (this.skutMin()) sk.hp = Math.min(sk.max, sk.hp + sk.max * .06); if (jag) { play('heal'); this.natUt(['hv', 'lg', i]); const p = this.p; this.hud.num(p.x, p.y + 2, p.z, 'Tätt!', 'heal'); } },

  // Gungning, segel, skum och kanoner
  skutSyn(sk, dt, gir) {
    const t = this.time, k = this.time * .8; sk.stot = Math.max(0, (sk.stot || 0) - dt * 2.2); sk.stamp = damp(sk.stamp, S(k) * .011 - sk.v * .0011 + S(t * 31) * .012 * sk.stot, 4, dt); sk.rull = damp(sk.rull, S(k * .77 + 1) * .014 + gir * .07 + S(t * 27) * .02 * sk.stot, 4, dt); sk.gung = S(k * 1.3) * .035;
    const f = [.13, .56, 1][sk.seg]; sk.sf = damp(sk.sf ?? .13, f, 3, dt); sk.duk.scale.set(1, sk.sf, .35 + .65 * sk.sf * clamp(sk.v / 8 + .35, .4, 1.15)); sk.flag.rotation.y = PI / 2 + PI + S(t * 3.4) * .3; sk.flag.scale.z = 1; sk.ratt.rotation.z = damp(sk.ratt.rotation.z, sk.rod * 3.4, 8, dt); HAL.forEach((h, i) => { const pa = !!(sk.laga >> i & 1); sk.halm[i].visible = pa; if (pa && rnd() < dt * 16) { const [x, z] = ut(sk, h[0], h[1]); this.burst(x, DY + golvH(h[0], h[1]) + .2, z, 2, '#bfe9ff', 2, { up: 5, w: .3 }); } });
    sk.kan.forEach((q, i) => { q.rek = Math.max(0, q.rek - dt * 3); q.r.position.z = -.5 * q.rek * q.rek; q.r.rotation.set(-.12 - .1 * q.rek, damp(q.r.rotation.y, q.a, 9, dt), 0); }); sk.ladd = sk.ladd.map(v => Math.max(0, v - dt));
    if ((sk.spray -= dt * Math.abs(sk.v)) < 0) { sk.spray = 1.5; for (const [a, b] of [[1.2, 11], [-1.2, 11], [3.2, 5], [-3.2, 5], [2.4, -11.3], [0, -11.6], [-2.4, -11.3]]) { const [x, z] = ut(sk, a, b); this.burst(x, SEA + .85, z, b > 8 ? 2 : 1, '#f0faff', 1.6 + sk.v * .12, { up: b > 8 ? 2.4 : .8, w: 1, t: b < 0 ? 1.1 : .6, s: b < 0 ? .3 : .2, g: b < 0 ? 1.5 : 9 }); } }
  },

  // ---- stationerna ----
  skutNear() { // det man kan göra ombord
    const sk = this.skuta, p = this.jag; if (!sk || sk.sj || p.dead) return null; if (this.skPl) return { kind: 'skut', k: 'av', label: this.skPl.i ? 'Lämna kanonen' : 'Lämna ratten' }; const [x, z] = in_(sk, p.x, p.z);
    if (!p.omb) { if (p.y < DY - .3 && p.y > SEA - 3 && Math.abs(z) < 13.5 && Math.abs(x) < bredd(clamp(z, LB, 11)) + 2.6) return { kind: 'skut', k: 'opp', label: 'Klättra ombord' }; return null; }
    if (this.skLag) return { kind: 'skut', k: 'x', label: 'Lagar …' }; for (let i = 0; i < HAL.length; i++) if (sk.laga >> i & 1 && Math.hypot(x - HAL[i][0], z - HAL[i][1]) < 1.9) return { kind: 'skut', k: 'lag', i, label: 'Laga läckan' };
    if (Math.hypot(x - RATT.x, z - RATT.z) < 1.9) { const g = this.skutTagen(0); return g ? null : { kind: 'skut', k: 'st', i: 0, label: 'Ta ratten' }; } for (let i = 0; i < 5; i++) if (Math.hypot(x - KAN[i].x, z - KAN[i].z) < 1.9) { const g = this.skutTagen(i + 1); return g ? null : { kind: 'skut', k: 'st', i: i + 1, label: 'Ta kanonen' }; } return null;
  },
  skutUse(o) {
    const sk = this.skuta, p = this.jag; if (!sk) return; if (o.k === 'av') this.skutAv(); else if (o.k === 'st') this.skutTa(o.i); else if (o.k === 'lag') { this.skLag = { i: o.i, t: 0 }; play('ui'); }
    else if (o.k === 'opp') { const [x, z] = in_(sk, p.x, p.z), Z = clamp(z, -4, 5.5), [a, b] = ut(sk, Math.sign(x || 1) * (Z > 4 ? 1.6 : 2.2) * (Math.abs(Z - 2.7) < 1.2 || Math.abs(Z + 2.3) < 1.2 ? .5 : 1), Z); p.x = a; p.z = b; p.y = DY + .05; p.vx = p.vz = 0; p.vy = 3; p.glide = false; p.climb = 0; p.wet = 0; p.omb = 1; play('splash'); this.burst(a, DY + .5, b, 14, '#bfe9ff', 4); }
  },
  skutTa(i) {
    const p = this.jag; if (this.riding) this.dismount(); this.skPl = { i }; p.act = null; p.glide = false; p.climb = 0; p.roll = 0; this.as.atk = null; this.as.roll = -1; this.target = null; play('loot'); this.hud.skutKnapp(1); const h = this.s.hints; if (i) { this.yaw = this.skuta.yaw + KAN[i - 1].a + PI; if (!h.skk) { h.skk = 1; this.hud.toast('Vänd dig mot fienden och håll inne. Kanonen siktar själv.'); } } else if (!h.skr) { h.skr = 1; this.hud.toast('Upp hissar segel, ner tar in dem. Åt sidorna styr du.'); } this.camInit = 0;
  },
  skutAv(tyst) { if (!this.skPl) return; const i = this.skPl.i, p = this.jag, sk = this.skuta; this.skPl = null; p.act = null; if (sk) { if (!i) sk.rod = 0; const [a, b] = ut(sk, ...(i ? this.skutPlatsP(i) : [1.45, RATT.z - .6])); p.x = a; p.z = b; } this.as.fisk = undefined; if (!tyst) play('ui'); this.hud.skutKnapp(0); },
  skutPlatsP(i) { if (!i) return [RATT.x, RATT.z - .95]; const k = KAN[i - 1]; return [k.x - S(k.a) * 1.25, k.z - C(k.a) * 1.25]; },
  skutPlats(dt) { // i stället för player() när man står vid rodret eller en kanon
    const p = this.jag, sk = this.skuta, st = this.st, i = this.skPl.i, A = this.as; for (const k of ['inv', 'cd2', 'pcd', 'combat', 'hide', 'kall', 'cdU']) p[k] = Math.max(0, (p[k] || 0) - dt); p.combo = 0; p.st = Math.min(100, p.st + dt * 30);
    if (!sk || sk.sj || p.dead || !iHav(p.z)) { this.skutAv(1); return; } const [a, b] = this.skutPlatsP(i);[p.x, p.z] = ut(sk, a, b); p.y = DY + golvH(a, b); p.vx = p.vy = p.vz = 0; p.lift = 0; p.ground = true; p.omb = 1; p.wet = 0; A.speed = 0; A.air = false; A.swim = A.glide = false; A.climb = 0; A.atk = null; A.roll = -1; A.fisk = undefined; p.yaw = sk.yaw + (i ? KAN[i - 1].a + sk.kan[i - 1].a : 0);
    if (take('potion')) this.potion(); if (take('jump')) { this.skutAv(); p.vy = 8.5; p.ground = false; return; } for (const k of ['roll', 'rid']) take(k, 1e9); const g = this.skutTagen(i); if (g && this.nat && this.fore(g.pid, this.mig)) { this.skutAv(); this.hud.toast(`${g.namn} hann före.`); return; }
    if (!i) {
      if (Math.abs(input.my) > .7 && Math.abs(input.my) > Math.abs(input.mx) * 1.5) { if (!this.skSpak) { this.skSpak = 1; const n = clamp(sk.seg - Math.sign(input.my), 0, 2); if (n !== sk.seg) { sk.seg = n; play(n ? 'glide' : 'land'); this.hud.num(p.x, p.y + 2.5, p.z, ['Segel in', 'Halvt segel', 'Fulla segel'][n], ''); } } } else if (Math.abs(input.my) < .4) this.skSpak = 0;
      sk.rod = damp(sk.rod, Math.abs(input.mx) > .12 ? input.mx : 0, 5, dt); if (take('s1')) { if ((this.skC1 || 0) < this.time) { this.skC1 = this.time + 13; sk.boost = 4; if (!sk.seg) sk.seg = 2; play('glide'); play('hal'); this.hud.num(p.x, p.y + 2.6, p.z, 'Medvind!', 'perf'); this.skNt = 0; } else play('no'); }
      if (take('s2')) { if ((this.skC2 || 0) < this.time) { this.skC2 = this.time + 9; sk.ank = 1.7; play('kross'); play('splash'); this.hud.num(p.x, p.y + 2.6, p.z, 'Ankarsväng!', 'perf'); this.skNt = 0; } else play('no'); } take('s3', 1e9); if (input.attack || take('attack')) this.skutEld();
    } else {
      const c = i - 1, m = this.skutMal(c, 1), k = KAN[c], q = sk.kan[c], cam = this.yaw + PI, [x, z] = ut(sk, k.x, k.z); this.skM = m; q.a = clamp(angD(sk.yaw + k.a, m ? Math.atan2(m.x + m.vx * .8 - x, m.z + m.vz * .8 - z) : cam), -k.v, k.v); const L = 1.45 * (1 - .03 * sk.lv[2]);
      if (take('s1')) { if ((this.skC1 || 0) < this.time) { this.skC1 = this.time + 9; this.skutFyr(c, m, { typ: 1, k: .8 }); } else play('no'); } if (take('s2')) { if ((this.skC2 || 0) < this.time) { this.skC2 = this.time + 12; this.skutFyr(c, m, { typ: 2, k: 1.1 }); } else play('no'); }
      if (take('s3')) { if ((this.skC3 || 0) < this.time) { this.skC3 = this.time + 28; play('level'); this.hud.num(p.x, p.y + 2.6, p.z, 'Full salva!', 'perf'); for (let n = 0; n < 8; n++) this.later(n * .16, () => { const a = this.skuta; if (!a) return; const l = KAN.map((_, j) => j).filter(j => !KAN[c].a || KAN[j].a === KAN[c].a), j = l[n % l.length]; this.skutFyr(j, this.skutMal(j, 1) || this.skM, { k: .75, spr: 1.6 }); }); } else play('no'); }
      if ((input.attack || take('attack')) && sk.ladd[c] <= 0) { sk.ladd[c] = L; this.skutFyr(c, m, {}); }
    }
  },
  skutEld() { // den som styr kan fyra av kanonerna som ingen står vid. Ensam ombord går det fortare
    const sk = this.skuta; if ((this.skE || 0) > this.time) return; let n = 0, man = 0; const l = []; for (let c = 1; c < 6; c++) if (this.skutTagen(c)) man = 1; for (let c = 0; c < 5; c++) { if (this.skutTagen(c + 1)) continue; const m = this.skutMal(c, 0); if (m) l.push([c, m]); } if (!l.length) { if ((this.skTom || 0) < this.time) { this.skTom = this.time + 1.6; play('no'); this.hud.num(this.p.x, this.p.y + 2.5, this.p.z, 'Inget mål i sikte', 'dot'); } return; }
    this.skE = this.time + (man ? 2.5 : 1.8) * (1 - .03 * sk.lv[2]); for (const [c, m] of l) this.later(n++ * .13, () => { const s = this.skuta; if (s && !m.dead) { const k = KAN[c], [x, z] = ut(s, k.x, k.z); s.kan[c].a = clamp(angD(s.yaw + k.a, Math.atan2(m.x - x, m.z - z)), -k.v, k.v); this.skutFyr(c, m, { k: man ? .85 : 1 }); } });
  },
  skutMal(c, man) { const sk = this.skuta, k = KAN[c], [x, z] = ut(sk, k.x, k.z), wa = sk.yaw + k.a, cam = this.yaw + PI; let b = null, bs = 1e9; for (const e of this.en) { if (e.dead || e.omb || e.hdold || this.havB && !e.T.hav) continue; const d = Math.hypot(e.x - x, e.z - z); if (d > (e.T.hav ? 92 : 60)) continue; const a = Math.atan2(e.x - x, e.z - z); if (Math.abs(angD(wa, a)) > k.v) continue; const s = d * .5 + (man ? Math.abs(angD(cam, a)) * 46 : 0) + (e.T.hav ? 0 : 22) - (e.weak > 0 ? 18 : 0); if (s < bs) { bs = s; b = e; } } return b; },
  skutFyr(c, m, o) {
    const sk = this.skuta, k = KAN[c], q = sk.kan[c]; if (!sk || sk.sj) return; const a = sk.yaw + k.a + q.a, [bx, bz] = ut(sk, k.x, k.z), x0 = bx + S(a) * 1.9, z0 = bz + C(a) * 1.9, y0 = DY + golvH(k.x, k.z) + 1.05; let x1, z1, T1, y1 = SEA + .9; if (m) { const d = Math.hypot(m.x - x0, m.z - z0); T1 = Math.max(.3, d / 50); x1 = m.x + (m.vx || 0) * T1; z1 = m.z + (m.vz || 0) * T1; if (!m.T.hav) y1 = m.y + .4; } else { T1 = 1.15; x1 = x0 + S(a) * 56; z1 = z0 + C(a) * 56; } if (o.spr) { x1 += (rnd() - .5) * o.spr; z1 += (rnd() - .5) * o.spr; }
    this.skutKula(c, x0, y0, z0, x1, y1, z1, T1, o.typ || 0, { k: o.k || 1, m }); this.natUt(['hv', 'k', c, r2(x1), r2(y1), r2(z1), r2(T1), o.typ || 0]); this.shake = Math.max(this.shake, .16);
  },
  skutKula(c, x0, y0, z0, x1, y1, z1, T1, typ, eg) { const sk = this.skuta, q = sk.kan[c]; q.rek = 1; play('boom', .06, eg ? 1 : .6); this.burst(x0, y0, z0, 14, '#f4f4f0', 5, { g: -1, s: .3, t: .8 }); this.burst(x0, y0, z0, 6, '#ffcf5a', 7, { e: 1, s: .2 }); const m = this.mesh(typ === 2 ? propGeo.skkula2() : propGeo.skkula(), x0, y0, z0); (this.skSk = this.skSk || []).push({ m, x0, y0, z0, x1, y1, z1, T: T1, t: 0, typ, eg, h: Math.hypot(x1 - x0, z1 - z0) * .09 }); },
  // K: hur bra kanonerna är jämfört med vad farvattnet kräver
  skutK() { const sk = this.skuta; return clamp(1 + .14 * (sk.lv[2] - 1.4 * farv(sk.z)), .5, 1.8); },
  skutSkott(dt) {
    const l = this.skSk; if (!l) return; for (let i = l.length - 1; i >= 0; i--) {
      const q = l[i]; q.t += dt; const u = Math.min(1, q.t / q.T), x = q.x0 + (q.x1 - q.x0) * u, z = q.z0 + (q.z1 - q.z0) * u, y = q.y0 + (q.y1 - q.y0) * u + 4 * u * (1 - u) * q.h; q.m.position.set(x, y, z); q.m.rotation.x += dt * 9; if (rnd() < dt * 30) this.burst(x, y, z, 1, q.typ === 2 ? '#ff9a3c' : q.typ > 8 ? '#f0e4ff' : '#d8dce4', .6, { g: -.5, e: q.typ === 2 ? 1 : 0, s: .2, t: .5 }); if (u < 1) continue; this.scene.remove(q.m); l.splice(i, 1); if (q.typ > 8) { if (q.cb) q.cb(); continue; } this.skutNed(q);
    }
  },
  skutNed(q) { // en kula landar
    const R = q.typ === 2 ? 5.4 : 2.3; let n = 0; for (const e of [...this.en]) { if (e.dead || e.omb || e.hdold || Math.hypot(e.x - q.x1, e.z - q.z1) > R + e.r || !e.T.hav && Math.abs(e.y - q.y1) > 5) continue; n++; if (!q.eg) continue; const d = this.eHp(e.L) * .34 * this.skutK() * q.eg.k * (q.typ === 2 && e !== q.eg.m ? .6 : 1) * (e.weak > 0 ? 1.6 : 1) * (e.hskal ? .3 : 1); if (q.typ === 1) { e.chill = Math.max(e.chill || 0, 4); if (e.fj) this.natS(e).chill = 2.6; if (!e.T.hb) { e.stun = Math.max(e.stun || 0, 1.4); if (e.fj) this.natS(e).stun = 1.4; } } this.dmg(e, 0, { dot: d, cls: e.weak > 0 ? 'crit' : e.hskal ? 'dot' : 'weak' }); if (q.typ === 2 && !e.dead) { e.burn = 4; e.burnD = this.eHp(e.L) * .035; } this.jag.combat = 5; }
    if (n) { play('smock', .05); this.burst(q.x1, q.y1 + .6, q.z1, 16, '#ffb04a', 7, { e: 1, s: .24 }); } this.burst(q.x1, q.y1, q.z1, 22, '#dff2ff', 6, { up: 8, s: .26, t: .9, w: 1 }); if (q.typ === 2) { this.boomFx(q.x1, q.y1, q.z1, R, '#ff7a2c'); } else play('splash', .08, .7);
  },
  // Något landar i vattnet: en röd ring först, så att den som styr hinner väja
  havBom(x, z, r, T1, d, fran, o = {}) { const y = SEA + .8; this.tell(0, x, y, z, r, r, 0, T1, null, {}); const f = fran || [x, y + 30, z], m = this.mesh(o.typ === 11 ? propGeo.skkula2() : o.typ === 10 ? propGeo.skkula() : propGeo.skparla(), ...f); if (o.typ === 12) m.visible = false; const h = Math.hypot(x - f[0], z - f[2]) * .3; (this.skSk = this.skSk || []).push({ m, x0: f[0], y0: f[1], z0: f[2], x1: x, y1: y, z1: z, T: T1, t: 0, typ: o.typ || 9, h, cb: () => this.havTraff(x, z, r, d, o) }); if (!o.nat) this.natUt(['hv', 'b', r2(x), r2(z), r2(r), r2(T1), d, f.map(r2), o.typ || 9]); },
  havTraff(x, z, r, d, o) { // slår ner vid x, z
    const sk = this.skuta, y = SEA + .9, p = this.jag; this.burst(x, y, z, 26, '#dff2ff', 7, { up: 9, s: .3, t: 1, w: r * .7 }); this.fx(1, x, y, z, r, '#dff2ff', .5); play('splash', .06); if (!sk || sk.sj) return; const [a, b] = in_(sk, x, z), nz = clamp(b, LB, 11.6), nx = clamp(a, -bredd(nz), bredd(nz)); if (Math.hypot(a - nx, b - nz) < r) { this.skutSmall(.3 + d * .02); play('slam', .08); const [X, Z] = ut(sk, nx, nz); this.burst(X, DY, Z, 18, '#a8743f', 7, { s: .28 }); this.hud.num(X, DY + 2.4, Z, 'Träff!', 'me'); this.skutSkada(d); }
    if (!p.omb && !p.dead && p.y < SEA + 2 && Math.hypot(p.x - x, p.z - z) < r) this.hurt(this.eDmg(this.t.world.regionLevel(p.x, p.z)) * 1.2, null, { L: this.t.world.regionLevel(p.x, p.z), zon: 1 });
  },

  // ---- nätet ----
  skutUt(min) {
    const sk = this.skuta; if (!this.nat || !sk) return; const lv = this.skeppS(); if (min) { const m = ['hv', 's', sk.id, r2(sk.x), r2(sk.z), Math.round(sk.yaw * 1e4) / 1e4, r2(sk.v), r2(sk.rod), sk.seg, r2(sk.hp), r2(sk.max), sk.laga, sk.hall ? 1 : 0, r2(sk.boost), r2(sk.ank), sk.klar.join('')]; for (const g of this.vanner.values()) if (g.sett && !g.borta && g.hav) this.nat.snabb(g.pid, [m]); if ((this.skNu = (this.skNu || 0) - 1) < 0) { this.skNu = 12; this.natUt(m); } } if ((this.skNl = (this.skNl || 0) - 1) < 0) { this.skNl = 24; this.natUt(['hv', 'lv', lv.skrov, lv.segel, lv.kanon]); }
  },
  skutInS(g, m) { // läget från den som räknar ut skeppet
    const id = typeof m[2] === 'string' ? m[2].slice(0, 24) : '', x = tal(m[3], -6e4, 6e4, NaN), z = tal(m[4], -6e4, 6e4, NaN), yaw = tal(m[5], -1e5, 1e5, 0); if (!/^-?\d{1,3}:[0-3]:[a-z0-9]+$/.test(id) || isNaN(x + z) || !iHav(z - 800)) return; const q = { id, x, z, yaw, v: tal(m[6], -30, 40), rod: tal(m[7], -1, 1), seg: tal(m[8], 0, 2) | 0, hp: tal(m[9], 0, 1e4, 1), max: tal(m[10], 1, 1e4, 100), laga: tal(m[11], 0, 63) | 0, hall: m[12] ? 1 : 0, boost: tal(m[13], 0, 6), ank: tal(m[14], 0, 3), klar: String(m[15] || '').replace(/[^0-3]/g, '').slice(0, 4).split('').map(Number), t: this.time, pid: g.pid }; this.hvK = q; const sk = this.skuta; if (!sk || !iHav(this.jag.z)) return;
    if (sk.id !== id) { if (!this.vant && this.fore(g.pid, this.mig) && this.time - sk.start > 1) { this.hud.toast(`${g.namn} var redan till sjöss. Ni tar samma skepp.`); this.skutKliv(q); } return; } if (this.skutMin()) return; if (q.hp < sk.hp - 1.5 && !sk.sj) sk.stot = 1; sk.v = q.v; sk.rod = q.rod; sk.seg = q.seg; sk.hp = q.hp; sk.max = q.max; sk.laga = q.laga; sk.hall = q.hall; sk.boost = q.boost; sk.ank = q.ank; for (const i of q.klar) if (!sk.klar.includes(i)) sk.klar.push(i); sk.ex = x - sk.x; sk.ez = z - sk.z; sk.ea = angD(sk.yaw, yaw); if (Math.hypot(sk.ex, sk.ez) > 40) { this.skutHopp(sk, x, z, yaw); }
  },
  skutHopp(sk, x, z, yaw) { const l = [this.jag, ...(this.pet.on ? [this.pet] : [])].filter(o => this.skutPa(o, .3)).map(o => [o, in_(sk, o.x, o.z)]); sk.x = x; sk.z = z; sk.yaw = yaw; sk.ex = sk.ez = sk.ea = 0; for (const [o, [a, b]] of l) [o.x, o.z] = ut(sk, a, b); this.camInit = 0; },
  havIn(g, m) {
    const sk = this.skuta, nara = sk && g.hav; switch (m[1]) {
      case 's': this.skutInS(g, m); break; case 'lv': g.skLv = [2, 3, 4].map(i => tal(m[i], 0, SKTAK) | 0); if (sk) this.skutLvKoll(); break; case 'bj': this.skutBjuden(g, m); break;
      case 'k': { const c = tal(m[2], 0, 4) | 0; if (!nara || (this.skSk || []).length > 60) break; const k = KAN[c], x1 = tal(m[3], -6e4, 6e4), y1 = tal(m[4], 0, 90), z1 = tal(m[5], -6e4, 6e4), [bx, bz] = ut(sk, k.x, k.z), a = Math.atan2(x1 - bx, z1 - bz); sk.kan[c].a = clamp(angD(sk.yaw + k.a, a), -k.v, k.v); this.skutKula(c, bx + S(a) * 1.9, DY + golvH(k.x, k.z) + 1.05, bz + C(a) * 1.9, x1, y1, z1, tal(m[6], .1, 4, 1), tal(m[7], 0, 2) | 0, null); break; }
      case 'b': if (nara && (this.skSk || []).length < 70) { const f = Array.isArray(m[7]) ? m[7].map(v => tal(v, -6e4, 6e4)) : null; this.havBom(tal(m[2], -6e4, 6e4), tal(m[3], -6e4, 6e4), tal(m[4], .5, 16, 3), tal(m[5], .1, 6, 1), tal(m[6], 0, 60), f && f.length === 3 ? f : null, { nat: 1, typ: tal(m[8], 9, 12, 9) | 0 }); } break;
      case 'lg': if (nara) this.skutLagad(tal(m[2], 0, 5) | 0); break; case 'sj': if (nara && m[2] === sk.id) this.skutSjunk(); break; default: this.havIn2(g, m);
    }
  },
  skutLvKoll() { const sk = this.skuta, l = this.skutLv(); if (l.join() === sk.lv.join()) return; const o = { id: sk.id, k: sk.k, b: sk.b, x: sk.x, z: sk.z, yaw: sk.yaw, v: sk.v, seg: sk.seg, rod: sk.rod, laga: sk.laga, klar: sk.klar, start: sk.start, hall: sk.hall }, h = sk.hp / sk.max, i = this.skPl && this.skPl.i, en = this.en; this.havSpar = 1; this.skutNy(o); this.havSpar = 0; this.en = en; const n = this.skuta; n.hp = n.max * h; this.p.omb = 1; if (i !== undefined && i !== null) { this.skPl = { i }; this.hud.skutKnapp(1); } },

  // ---- kameran ----
  skutKam(dt, used) { // hur långt bort och hur högt kameran sitter vid stationerna
    const sk = this.skuta, i = this.skPl.i, m = this.skM; if (!i) { if (!used && this.free > (input.touch ? .9 : 1.6)) { this.yaw += angD(this.yaw, sk.yaw + PI) * (1 - Math.exp(-dt * 1.7)); this.pitch = damp(this.pitch, .4, 1.4, dt); } return [17.5, 3.4]; } const c = KAN[i - 1]; if (!used && this.free > .7 && input.touch) { const w = m && !m.dead ? Math.atan2(m.x - this.jag.x, m.z - this.jag.z) + PI : sk.yaw + c.a + PI; this.yaw += angD(this.yaw, w) * (1 - Math.exp(-dt * 1.6)); } if (this.free > 1.6 && !used) this.pitch = damp(this.pitch, .22, 1.2, dt); return [7.6, 2.3];
  },
};

// ---- rutan på skärmen ----
export const SkeppHud = {
  skutKnapp(pa) { // knapparna byter bild vid rodret och kanonerna
    document.body.classList.toggle('skp', !!pa); if (!pa) { this.last = {}; this.start(); return; } const i = this.g.skPl.i, s = (id, ic, n) => { const e = $(id); e.hidden = false; e.style.setProperty('--i', `url(${icon(ic)})`); e.style.setProperty('--cd', 0); e.dataset.n = ''; e.classList.remove('nej'); e.setAttribute('aria-label', n); }; s('b-attack', 'skkula', 'Eld'); s('b-s1', i ? 'skkedja' : 'skvind', i ? 'Kedjekula' : 'Medvind'); s('b-s2', i ? 'skbrand' : 'skankar', i ? 'Brandkula' : 'Ankarsväng'); $('b-s3').hidden = !i; if (i) s('b-s3', 'sksalva', 'Full salva'); this.last.sk1 = this.last.sk2 = this.last.sk3 = null;
  },
  skutTickar() { const g = this.g, t = g.time, i = g.skPl.i, k = (id, key, till, cd) => this.set(key, Math.ceil(Math.max(0, (till || 0) - t) * 10), () => { const v = Math.max(0, (till || 0) - t), e = $(id); e.style.setProperty('--cd', v / cd); e.dataset.n = v > .05 ? Math.ceil(v) : ''; }); k('b-s1', 'sk1', g.skC1, i ? 9 : 13); k('b-s2', 'sk2', g.skC2, i ? 12 : 9); if (i) k('b-s3', 'sk3', g.skC3, 28); },
  skutRita() { // skrov, segel och plankor
    const g = this.g, sk = g.skuta; let e = $('skuta'); if (!sk || !iHav(g.jag.z)) { if (e && !e.hidden) { e.hidden = true; document.body.classList.remove('sjo'); } return; } if (!e) { e = document.createElement('div'); e.id = 'skuta'; e.innerHTML = `<img alt=""><div><b></b><i class="skm"><u></u></i></div><span></span><em></em>`; ($('hud') || document.body).append(e); e.querySelector('img').src = icon('skepp'); } if (e.hidden) e.hidden = false; document.body.classList.add('sjo'); const f = Math.round(sk.hp / sk.max * 100);
    this.set('skh', f, v => { e.querySelector('u').style.width = v + '%'; e.classList.toggle('illa', v < 30); }); let n = 0; for (let i = 0; i < 6; i++) if (sk.laga >> i & 1) n++; this.set('skt', `${Math.ceil(sk.hp)}|${n}`, () => { e.querySelector('b').textContent = n ? n === 1 ? 'En läcka!' : `${n} läckor!` : `Skrovet ${Math.ceil(sk.hp)}`; e.classList.toggle('lack', n > 0); }); this.set('sks', sk.hall ? 3 : sk.seg, v => { e.querySelector('span').innerHTML = v === 3 ? 'Fast!' : '<i></i><i></i>'; e.querySelector('span').className = 'seg' + v; }); this.set('skp', g.skeppS().plank, v => { e.querySelector('em').textContent = `${v} plank`; });
  },
  skutFraga(namn, t, sub, ja) { const e = $('fraga'); e.innerHTML = `<img src="${icon('skepp')}" alt=""><div><b>${esc(t)}</b><span>${esc(sub)}</span></div>`; const b = (x, f, c) => { const k = document.createElement('button'); k.type = 'button'; k.className = c; k.textContent = x; k.onpointerdown = ev => { ev.preventDefault(); ev.stopPropagation(); $('fraga').hidden = true; f(); }; return k; }; e.append(b('Ja', ja, 'bra'), b('Nej', () => play('ui'), '')); e.hidden = false; clearTimeout(this.frT); this.frT = setTimeout(() => { e.hidden = true; }, 40000); },
};
