// Tre klasser till: nekromantikern, uppfinnaren och skalden. Allt som slåss åt dig (skelett, torn, robot) bor i "truppen".
// Kompisar ser truppen som dockor. Precis som med spelarna räknar var och en bara ut sina egna.
import { MODELS, propGeo, Actor } from './models.js';
import { Vox, shadeC, cached } from './vox.js';
import { weaponGeo } from './vapen.js';
import { animate } from './anim.js';
import { input } from './input.js';
import { play } from './audio.js';
import { SEA } from './world.js';
const PI = Math.PI, rnd = Math.random, fl = Math.floor, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, r2 = v => Math.round(v * 100) / 100;
const angD = (a, b) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; }, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), num = v => typeof v === 'number' && isFinite(v);
const NOTER = ['#ffd34d', '#ff8ad0', '#8fe8ff', '#b9f08a'], SJAL = '#9ff0d0';

Object.assign(propGeo, {
  not: c => cached('no' + c, () => { const v = new Vox(9, 10, 3); v.ball(2.5, 1.8, 1.5, 2.6, 2, 1.8, c); v.box(4, 2, 1, 1, 8, 1, c); v.box(5, 7, 1, 3, 2, 1, c); v.box(7, 5, 1, 1, 3, 1, c); v.set(2, 2, 2, '#ffffff'); v.glow(c, '#ffffff'); return v.geo(.085, 4, 4, 1.5); }),
  bult: c => cached('bu' + c, () => { const v = new Vox(3, 3, 8); v.box(1, 0, 0, 1, 3, 6, '#93a3b6'); v.box(0, 1, 0, 3, 1, 6, '#93a3b6'); v.box(0, 0, 0, 3, 3, 1, '#6d7f95'); v.box(1, 1, 6, 1, 1, 2, c); v.glow(c); return v.geo(.075, 1.5, 1.5, 4); }),
  raket: () => cached('rk', () => { const v = new Vox(7, 7, 14); v.ball(3.5, 3.5, 7, 2.6, 2.6, 7, '#f4f7fb'); v.box(2, 2, 10, 3, 3, 3, '#e8404a'); v.box(3, 3, 13, 1, 1, 1, '#ffb0b0'); v.box(3, 0, 1, 1, 7, 3, '#e8404a'); v.box(0, 3, 1, 7, 1, 3, '#e8404a'); v.box(2, 2, 0, 3, 3, 1, '#ffb04a'); v.glow('#ffb04a'); return v.geo(.075, 3.5, 3.5, 7); }),
  benpil: () => cached('bp', () => { const v = new Vox(3, 3, 12); v.box(1, 1, 1, 1, 1, 10, '#ece2c8'); v.box(0, 1, 0, 3, 1, 2, '#ece2c8'); v.box(1, 0, 10, 1, 3, 1, SJAL); v.box(1, 1, 11, 1, 1, 1, SJAL); v.glow(SJAL); return v.geo(.075, 1.5, 1.5, 6); }),
  sjal: () => cached('sj', () => { const v = new Vox(8, 9, 12); v.ball(4, 4.5, 8, 4, 4.4, 4, SJAL); v.ball(4, 4, 3.4, 2.4, 2.6, 3, '#6fd8b8'); v.box(3, 4, 0, 2, 1, 2, '#4fb89a'); v.box(2, 5, 11, 1, 2, 1, '#18342c').box(5, 5, 11, 1, 2, 1, '#18342c'); v.box(3, 3, 11, 2, 1, 1, '#18342c'); v.glow(SJAL, '#6fd8b8', '#4fb89a'); return v.geo(.07, 4, 4.5, 6); }),
  mina: () => cached('mi', () => { const v = new Vox(9, 4, 9); v.ball(4.5, 0, 4.5, 4.5, 3, 4.5, '#6d7f95', .1); v.box(3, 2, 3, 3, 1, 3, '#c2cfdd'); v.box(4, 3, 4, 1, 1, 1, '#ff5a3c'); v.glow('#ff5a3c'); return v.geo(.08, 4.5, 0, 4.5); }),
});

// ---- figurerna ----
const halsduk = () => cached('tp1', () => { const v = new Vox(10, 8, 8); v.box(0, 5, 1, 10, 2, 7, '#7a48b0', .08); v.box(6, 0, 7, 2, 6, 1, '#9a68d0', .08); return v.geo(.08, 5, 0, 4); });
function skelett(skytt) {
  const s = .08, a = MODELS.skramlare(); a.add('duk', halsduk(), 0, 5 * s, 0, 'torso'); a.add('off', null, 0, -8 * s, .5 * s, 'armL'); if (skytt) { a.swap('weapon', null); a.swap('off', weaponGeo({ kind: 'bage', look: 'tra', v: 0 })); a.wk = 'bage'; } a.tint.set(.6, 1, .82, .16); return a;
}
function tornet() {
  const s = .085, ben = cached('tp2', () => new Vox(3, 9, 3).box(0, 0, 0, 3, 2, 3, '#4f5f74').box(1, 2, 1, 1, 7, 1, '#8a5a34').geo(s, 1.5, 8.4, 1.5)), kropp = cached('tp3', () => { const v = new Vox(10, 5, 10); v.box(0, 0, 0, 10, 2, 10, '#6d7f95', .08); v.box(1, 2, 1, 8, 3, 8, '#8a9ab0', .06); v.box(4, 2, 9, 2, 2, 1, '#e8b648'); return v.geo(s, 5, 0, 5); });
  const h = cached('tp4', () => { const v = new Vox(12, 9, 18); v.box(1, 0, 0, 10, 8, 9, '#e07c30', .06); v.box(2, 8, 1, 8, 1, 7, '#b85a1c'); v.box(0, 2, 2, 1, 4, 4, '#e8b648').box(11, 2, 2, 1, 4, 4, '#e8b648'); for (const x of [2, 7]) { v.box(x, 2, 9, 3, 3, 8, '#93a3b6'); v.box(x, 2, 15, 3, 3, 1, '#4f5f74'); v.box(x + 1, 3, 17, 1, 1, 1, '#241f28'); } v.box(4, 6, 9, 4, 2, 1, '#8ff0ff'); v.glow('#8ff0ff'); return v.geo(s, 6, 1, 5); });
  const a = new Actor([['legR', ben, -3.4 * s, 9 * s, -3 * s], ['legL', ben, 3.4 * s, 9 * s, -3 * s], ['legF', ben, 0, 9 * s, 3.4 * s], ['torso', kropp, 0, 8.4 * s, 0], ['head', h, 0, 5 * s, 0, 'torso']]); a.kind = 'torn'; a.top = 1.9; return a;
}
function roboten() {
  const s = .13, m = '#c2cfdd', o = '#e07c30', d = '#6d7f95', b = cached('tp5', () => { const v = new Vox(14, 13, 10); v.box(1, 2, 0, 12, 10, 10, m, .06); v.box(3, 0, 2, 8, 2, 6, d); v.box(0, 9, 1, 14, 3, 8, o, .05); v.box(4, 4, 9, 6, 4, 1, d); v.box(5, 5, 9, 1, 2, 1, '#ff5a4a').box(7, 5, 9, 1, 2, 1, '#ffd34d').box(9, 5, 9, 1, 2, 1, '#7fd45a'); v.box(4, 3, 0, 6, 6, 1, '#4f5f74'); v.glow('#ff5a4a', '#ffd34d', '#7fd45a'); return v.geo(s, 7, 0, 5); });
  const h = cached('tp6', () => { const v = new Vox(10, 11, 9); v.box(0, 0, 0, 10, 7, 9, m, .06); v.box(1, 2, 8, 3, 3, 1, '#8ff0ff').box(6, 2, 8, 3, 3, 1, '#8ff0ff'); v.box(2, 0, 8, 6, 1, 1, '#4f5f74'); v.box(0, 7, 1, 10, 1, 7, o); v.box(4, 8, 4, 1, 2, 1, d); v.box(4, 10, 4, 1, 1, 1, '#ff5a4a'); v.glow('#8ff0ff', '#ff5a4a'); return v.geo(s, 5, 0, 4); });
  const arm = cached('tp7', () => { const v = new Vox(6, 14, 6); v.box(1, 6, 1, 4, 8, 4, d, .06); v.box(0, 0, 0, 6, 6, 6, o, .06); v.box(0, 5, 0, 6, 1, 6, m); return v.geo(s, 3, 12, 3); }), leg = cached('tp8', () => new Vox(5, 6, 7).box(1, 2, 1, 3, 4, 3, d).box(0, 0, 0, 5, 2, 7, m, .06).geo(s, 2.5, 6, 3));
  const a = new Actor([['legR', leg, -3 * s, 6 * s, 0], ['legL', leg, 3 * s, 6 * s, 0], ['torso', b, 0, 5.5 * s, 0], ['head', h, 0, 12 * s, 0, 'torso'], ['armR', arm, -9.4 * s, 11 * s, 0, 'torso'], ['armL', arm, 9.4 * s, 11 * s, 0, 'torso']]); a.kind = 'biped'; a.heavy = 1; a.top = 3.2; return a;
}
function hogtalare() {
  const s = .1, b = cached('tp9', () => { const v = new Vox(12, 20, 10); v.box(0, 0, 0, 12, 20, 9, '#3a3340', .06); for (const [y, r] of [[6, 5], [15, 3.4]]) for (let i = 0; i < 12; i++) for (let j = 0; j < 20; j++) { const q = Math.hypot(i - 5.5, j - y + .5); if (q < r) v.set(i, j, 9, q < r * .35 ? '#ffd34d' : q > r * .78 ? '#c2cfdd' : '#6a5a78'); } v.box(0, 19, 0, 12, 1, 9, '#c07af0'); v.glow('#ffd34d', '#c07af0'); return v.geo(s, 6, 0, 5); }), a = new Actor([['torso', b, 0, 0, 0]]); a.kind = 'torn'; a.top = 2; return a;
}
// hp: del av ditt liv, m: kraft per slag, cd: tid mellan slagen
export const TRUPP = {
  skel: { f: () => skelett(0), sc: .9, T: 32, hp: .36, m: .42, cd: 1, sp: 7.4, r: .4, h: 1.7 },
  skytt: { f: () => skelett(1), sc: .86, T: 32, hp: .28, m: .42, cd: 1.2, sp: 6.4, r: .4, h: 1.7, skjut: 13, lat: 'benpil', v: 26 },
  jatte: { f: () => skelett(0), sc: 2.5, T: 15, hp: 1.8, m: 1.25, cd: 1.15, sp: 7, r: 1, h: 4, yta: 3.2, lock: 3 },
  torn: { f: tornet, sc: .95, T: 20, hp: .5, m: .4, cd: .72, sp: 0, r: .55, h: 1.6, skjut: 17, lat: 'bult', v: 34, y: 1.15 },
  robot: { f: roboten, sc: .92, T: 16, hp: 2, m: 1.3, cd: 1.15, sp: 6.6, r: 1.1, h: 3, yta: 3, lock: 3 },
  hogt: { f: hogtalare, sc: 1, T: 8, hp: 9, m: 0, cd: 1, sp: 0, r: .6, h: 2, stum: 1 },
}, SLAG = Object.keys(TRUPP);

export const Klasser = {
  // ---- truppen ----
  truppNy(k, x, z, o = {}) {
    const p = this.jag, D = TRUPP[k], st = this.st, y = this.t.floor(x, p.y + 1.8, z), a = D.f().slim(), t = this.trupp = this.trupp || []; if (this.hits(x, y, z, .3, 1)) { x = p.x; z = p.z; } const h = Math.round(st.hp * D.hp * (o.hp || 1)), m = { trupp: 1, k, D, a, x, y: Math.abs(y - p.y) < 6 ? y : p.y, z, yaw: p.yaw, vx: 0, vy: 0, vz: 0, r: D.r, h: D.h, lift: 0, hp: h, max: h, t: 0, T: o.T || D.T, cd: .5 + rnd() * .3, atk: 0, n: 0, S: {}, dead: 0, hide: 0, combat: 0, pid: this.mig, id: this.truppN = (this.truppN || 0) % 9999 + 1, upp: k === 'torn' || k === 'hogt' ? .25 : .6 };
    a.root.scale.setScalar(D.sc); a.root.position.set(m.x, m.y, m.z); this.scene.add(a.root); t.push(m); this.burst(m.x, m.y + .3, m.z, k === 'jatte' ? 40 : 14, k === 'torn' || k === 'robot' ? '#ffd34d' : k === 'hogt' ? '#c07af0' : '#8a7a58', 5, { s: .22 }); return m;
  },
  truppAv(k) { return (this.trupp || []).filter(m => m.k === k); },
  truppBort(m, slagen) {
    const i = this.trupp.indexOf(m), t = this.st.t, p = this.jag; if (i < 0) return; this.trupp.splice(i, 1); m.dead = 1; this.scene.remove(m.a.root); this.burst(m.x, m.y + m.h * .4, m.z, m.D.yta ? 40 : 14, m.k === 'torn' || m.k === 'robot' ? '#93a3b6' : m.k === 'hogt' ? '#c07af0' : '#ece2c8', m.D.yta ? 8 : 5, { s: .2 });
    if (m.k === 'torn' && t.ater && !m.bytt) p.mp = Math.min(100, p.mp + t.ater); if (slagen && t.spril && (m.k === 'skel' || m.k === 'skytt')) { const { x, y, z } = m; this.later(.05, () => this.boom(x, y, z, 3, t.spril / 100 * 1.2, '#ece2c8', { snd: 'kross' })); } else if (slagen) play('kross', .1);
  },
  truppRens() { for (const m of this.trupp || []) this.scene.remove(m.a.root); this.trupp = []; this.fallna = []; if (this.vanner) for (const g of this.vanner.values()) this.vanTruppBort(g); },
  truppHurt(m, d, e) { // bara den som äger skelettet räknar ut om det går sönder
    if (m.van || m.dead || m.upp > 0 || m.D.stum) return; const L = e ? e.L : this.s.level, Q = 40 + 22 * L; d *= Q / (Q + this.st.def) * this.over(L)[1] * .85; m.hp -= d; m.a.flash = 1; this.hud.num(m.x, m.y + m.h + .3, m.z, Math.max(1, Math.round(d)), 'dot'); play('hit', .06); if (m.hp <= 0) this.truppBort(m, 1);
  },
  lockad(e, p) { // monstren tar gärna det som står närmast
    const T = this.trupp && this.trupp.length, V = this.nat && this.vanTr; if (!T && !V) { e.lm = null; return p; } let m = e.lm; if (m && (m.dead || dist(m, e) > 16)) m = e.lm = null; if (m && (e.st === 'wind' || e.st === 'strike' || e.lmT > this.time)) return m; if (e.st === 'wind' || e.st === 'strike' || e.T.flee) return p; if (e.lmT > this.time) return p;
    e.lmT = this.time + .7 + rnd() * .5; let b = null, bs = dist(p, e) + (p.dead || p.hide > 0 ? 60 : 0) - .8; const se = q => { if (q.dead || q.D.stum || Math.abs(q.y - e.y) > 4) return; const d = dist(q, e) - (q === m ? 1.5 : 0) - (q.D.lock || 0); if (d < bs && d < 10) { bs = d; b = q; } };
    if (T) this.trupp.forEach(se); if (V) for (const g of this.vanner.values()) if (g.tr) for (const q of g.tr.values()) se(q); return (e.lm = b) || p;
  },
  truppSkott(m, t, o = {}) {
    const D = m.D, a = m.yaw, y = m.y + (D.y || 1.15), x = m.x + Math.sin(a) * .7, z = m.z + Math.cos(a) * .7, dx = t.x - x, dy = t.y + t.h * .5 - y, dz = t.z - z, l = Math.hypot(dx, dy, dz) || 1, v = o.v || D.v, geo = o.geo || propGeo[D.lat]('#ffd34d'), M = this.mesh(geo, x, y, z), col = o.col || '#ffe9b0'; if (o.sc) M.scale.setScalar(o.sc);
    if (this.egen && this.natNara) this.utFx(['s', x, y, z, dx / l * v, dy / l * v, dz / l * v, geo.nm || null, o.sc || 1, .9, col, 0, o.splash ? 1 : 0, 3, t.nid || '']); this.shots.push({ m: M, x, y, z, vx: dx / l * v, vy: dy / l * v, vz: dz / l * v, t, home: 3, pet: 1, pow: o.pow, splash: o.splash || 0, col, kyl: o.kyl, sc: o.sc || 1, life: 0, max: .9, seen: new Set() });
  },
  truppTraff(m, e, mult) { const t = this.st.t; this.hit2(e, mult, { pet: 1, kb: m.D.yta ? 6 : 1.5, from: [m.x, m.z], ...(m.D.yta ? { stun: .4 } : {}) }); if (t.marg && m.k !== 'robot' && !this.jag.dead) { const p = this.jag; p.hp = Math.min(this.st.hp, p.hp + this.st.hp * t.marg / 100); } },
  truppTick(dt) {
    const p = this.jag, st = this.st, t = st.t, eg = this.egen; this.egen = this.nat ? 1 : 0; this.klassTick(dt);
    for (const q of this.tells) if (!q.good && !q.done && !q.tr && q.time - q.t < .06) { q.tr = 1; for (const m of [...this.trupp]) if (dist(m, q) < Math.max(q.w, q.l) * .85 + m.r && Math.abs(m.y - q.y) < 4 && !m.D.stum && !(m.upp > 0)) { m.hp -= m.max * (m.D.yta ? .16 : .45); m.a.flash = 1; if (m.hp <= 0) this.truppBort(m, 1); } }
    for (const m of [...this.trupp]) {
      if (m.dead) continue; const D = m.D, S = m.S; m.t += dt; m.upp -= dt; m.rum = this.rumNu; m.a.flash = Math.max(0, m.a.flash - dt * 6); m.cd -= dt * (m.ras > this.time ? 1.8 : 1); m.atk = Math.max(0, m.atk - dt * (D.yta ? 1.6 : 2.6)); if (m.t > m.T) { this.truppBort(m); continue; }
      const d0 = dist(m, p); if (d0 > 28 || Math.abs(m.y - p.y) > 14 && d0 > 8) { if (!D.sp && !t.ben || D.stum) { this.truppBort(m); continue; } const a = rnd() * 6.28; m.x = p.x + Math.sin(a) * 1.4; m.z = p.z + Math.cos(a) * 1.4; m.y = p.y + .3; m.lift = 0; m.vx = m.vy = m.vz = 0; if (this.hits(m.x, m.y, m.z, .3, 1)) { m.x = p.x; m.z = p.z; } }
      const T0 = this.target, strid = p.combat > 0, vandra = m.k === 'torn' && t.ben, e = D.stum ? null : strid && T0 && !T0.dead && !T0.sleep && dist(T0, m) - T0.r < (D.skjut || 13) && d0 < 18 ? T0 : this.nearE(m.x, m.z, strid || !D.sp ? D.skjut || 12 : 7), sp = (vandra ? 6 : D.sp) * (m.ras > this.time ? 1.25 : 1); let mx = 0, mz = 0;
      if (sp && m.upp <= 0) {
        let gx, gz, stopp; if (e && D.skjut) { const d = dist(e, m); if (d0 > 9 || vandra && d0 > 5) { gx = p.x; gz = p.z; stopp = 3; } else if (d > D.skjut - 3) { gx = e.x; gz = e.z; stopp = D.skjut - 3; } else if (d < 4.5 && !vandra) { gx = m.x * 2 - e.x; gz = m.z * 2 - e.z; stopp = 0; } } else if (e) { gx = e.x; gz = e.z; stopp = e.r + m.r + (D.yta ? .7 : .45); }
        else { const i = this.trupp.indexOf(m), a = p.yaw + PI + (i % 2 ? 1 : -1) * (.5 + (i >> 1) * .45); gx = p.x + Math.sin(a) * 2.6; gz = p.z + Math.cos(a) * 2.6; stopp = .8; }
        if (gx !== undefined) { const dx = gx - m.x, dz = gz - m.z, d = Math.hypot(dx, dz) || 1; if (d > stopp) { const v = Math.min(e ? sp : Math.max(sp, Math.hypot(p.vx, p.vz) + 1), (d - stopp) * 5 + 1); mx = dx / d * v; mz = dz / d * v; } }
        for (const q of this.trupp) if (q !== m) { const ax = m.x - q.x, az = m.z - q.z, n = m.r + q.r + .1, l = Math.hypot(ax, az); if (l < n && l > .01) { mx += ax / l * 2.2; mz += az / l * 2.2; } }
      }
      const k = 1 - Math.exp(-dt * 9); m.vx += (mx - m.vx) * k; m.vz += (mz - m.vz) * k; m.vy = m.y < SEA - .6 ? 3 : m.vy - 27 * dt; this.move(m, dt); if ((m.wx || m.wz) && m.ground && (mx || mz)) m.vy = 9.4; const v = Math.hypot(m.vx, m.vz), face = e ? Math.atan2(e.x - m.x, e.z - m.z) : v > .6 ? Math.atan2(m.vx, m.vz) : m.yaw; m.yaw += angD(m.yaw, face) * (1 - Math.exp(-dt * 11));
      if (e && m.cd <= 0 && m.upp <= 0 && Math.abs(e.y - m.y) < (D.skjut ? 12 : 3.5)) {
        const d = dist(e, m) - e.r, sk = m.k === 'torn' ? 1 + (t.tornk || 0) / 100 : m.k === 'robot' ? 1 : 1 + (t.skel || 0) / 100, fart = m.k === 'torn' ? 1 + (t.tornf || 0) / 100 : m.k === 'robot' ? 1 : 1 + (t.skfart || 0) / 100;
        if (D.skjut && d < D.skjut) { m.cd = D.cd / fart; m.atk = 1; m.n++; if (m.k === 'torn' && t.rak && m.n % 4 === 0) { this.truppSkott(m, e, { pow: .8 * sk, geo: propGeo.raket(), splash: 2.4, v: 20, col: '#ffb04a' }); play('fyrv', .15); } else { this.truppSkott(m, e, { pow: D.m * sk, kyl: m.k === 'torn' && t.kyla }); play('shot', .09); } }
        else if (!D.skjut && d < m.r + (D.yta ? 1.6 : 1)) { m.cd = D.cd / fart; m.atk = 1; m.n++; if (D.yta) this.later(.22, () => { if (m.dead) return; const x = m.x + Math.sin(m.yaw) * 1.3, z = m.z + Math.cos(m.yaw) * 1.3; play('slam', .1); this.shake = Math.max(this.shake, .22); this.fx(0, x, m.y + .15, z, D.yta * 1.1, m.k === 'robot' ? '#ffd34d' : SJAL, .4); this.each(x, m.y, z, D.yta, q => this.truppTraff(m, q, D.m * sk)); }); else this.truppTraff(m, e, D.m * sk); }
      }
      S.speed = v; if (m.a.kind === 'torn') { S.rekyl = m.atk; S.puls = m.k === 'hogt' ? 1 : 0; } else if (D.yta) S.hit = m.atk > 0 ? 1.01 - m.atk : 0; else S.atk = m.atk > 0 ? { k: D.skjut ? 'shot' : m.n % 2 ? 'h1' : 'h2', t: 1 - m.atk } : null;
      m.sh = (m.sh || 0) - dt; if (m.sh <= 0) { m.sh = .4; m.shT = this.t.shade(m.x, m.y, m.z); } m.a.shade = lerp(m.a.shade, m.shT ?? 1, Math.min(1, dt * 8)); const ner = m.upp > 0 ? m.upp / (m.k === 'torn' ? .25 : .6) * D.h * .9 : m.T - m.t < .5 ? (1 - (m.T - m.t) / .5) * D.h * .8 : 0; m.a.root.position.set(m.x, m.y - m.lift - ner, m.z); m.a.root.rotation.y = m.yaw; animate(m.a, S, dt); if (m.upp > 0 && rnd() < dt * 30) this.burst(m.x, m.y + .1, m.z, 2, '#8a7a58', 3, { s: .18 });
    }
    this.egen = eg; if (this.nat && (this.trN = (this.trN || 0) - dt) <= 0) { this.trN = .14; const n = this.trupp.length; if (n || this.trS > 0) { this.trS = n ? 4 : this.trS - 1; const l = this.trupp.map(m => [m.id, SLAG.indexOf(m.k), r2(m.x), r2(m.y - m.lift), r2(m.z), r2(m.yaw), m.n % 1000]); for (const g of this.vanner.values()) if (g.sett && !g.borta && g.d < 100) this.nat.snabb(g.pid, [['tr', l]]); } }
  },
  // ---- kompisarnas trupper ----
  vanTruppIn(g, l) {
    if (!Array.isArray(l) || g.d > 110) return; const T = performance.now() / 1000; g.tr = g.tr || new Map(); const nu = new Set(); for (const q of l.slice(0, 9)) {
      if (!Array.isArray(q) || !q.slice(0, 7).every(num) || !SLAG[q[1]] || Math.hypot(q[2] - g.nx, q[4] - g.nz) > 60) continue; const id = q[0] | 0; nu.add(id); let m = g.tr.get(id); if (!m) { const k = SLAG[q[1]], D = TRUPP[k], a = D.f().slim(); a.root.scale.setScalar(D.sc); this.scene.add(a.root); m = { trupp: 1, van: g, pid: g.pid, id, k, D, a, x: q[2], y: q[3], z: q[4], yaw: q[5], r: D.r, h: D.h, vx: 0, vz: 0, S: {}, atk: 0, n: q[6], dead: 0, hide: 0, combat: 0 }; g.tr.set(id, m); this.burst(m.x, m.y + .3, m.z, 12, '#8a7a58', 4); }
      m.nx = q[2]; m.ny = q[3]; m.nz = q[4]; m.nyaw = q[5]; if (q[6] !== m.n) { m.n = q[6]; m.atk = 1; } m.at = T; }
    for (const [id, m] of g.tr) if (!nu.has(id)) { this.scene.remove(m.a.root); m.dead = 1; g.tr.delete(id); this.burst(m.x, m.y + .6, m.z, 10, '#ece2c8', 4); } this.vanTr = 0; for (const q of this.vanner.values()) if (q.tr && q.tr.size) this.vanTr = 1;
  },
  vanTruppBort(g) { if (g.tr) for (const m of g.tr.values()) { this.scene.remove(m.a.root); m.dead = 1; } g.tr = null; },
  vanTrupp(g, dt) {
    if (!g.tr) return; const T = performance.now() / 1000, k = 1 - Math.exp(-dt * 11); for (const [id, m] of g.tr) { if (T - m.at > 1.6) { this.scene.remove(m.a.root); m.dead = 1; g.tr.delete(id); continue; } const x0 = m.x, z0 = m.z; if (Math.hypot(m.nx - m.x, m.nz - m.z) > 9) { m.x = m.nx; m.y = m.ny; m.z = m.nz; } else { m.x += (m.nx - m.x) * k; m.y += (m.ny - m.y) * k; m.z += (m.nz - m.z) * k; } m.yaw += angD(m.yaw, m.nyaw) * k; const v = Math.hypot(m.x - x0, m.z - z0) / Math.max(dt, .001), S = m.S; S.speed = lerp(S.speed || 0, v, .2); m.atk = Math.max(0, m.atk - dt * (m.D.yta ? 1.6 : 2.6)); if (m.a.kind === 'torn') { S.rekyl = m.atk; S.puls = m.k === 'hogt' ? 1 : 0; } else if (m.D.yta) S.hit = m.atk > 0 ? 1.01 - m.atk : 0; else S.atk = m.atk > 0 ? { k: m.D.skjut ? 'shot' : m.n % 2 ? 'h1' : 'h2', t: 1 - m.atk } : null; m.a.root.visible = g.syns; m.a.shade = g.a.shade; m.a.root.position.set(m.x, m.y, m.z); m.a.root.rotation.y = m.yaw; animate(m.a, S, dt); }
  },
  sangTill(typ, v, r) { if (this.nat) for (const g of this.vanner.values()) if (g.sett && !g.borta && !g.dead && g.d < r) this.natTill(g.pid, ['sang', typ, v]); },
  sangIn(g, typ, v) { // en kompis spelar för dig
    const p = this.jag; if (p.dead || g.d > 40 || !num(v)) return; if (typ === 1) { if (!(p.sang > 0)) { this.hud.num(p.x, p.y + 2.6, p.z, 'Kampsång!', 'perf'); play('ton2'); } p.sang = Math.max(p.sang || 0, 2.6); p.sangV = Math.max(0, Math.min(45, v)); } else if (typ === 2) { this.heal(Math.round(this.st.hp * clamp(v, 0, .4))); this.burst(p.x, p.y + 1, p.z, 10, '#8fe8ff', 2, { g: -2, e: 1 }); } else if (typ === 3) { p.alls = Math.max(p.alls || 0, 1.4); this.heal(Math.round(this.st.hp * clamp(v, 0, .08))); }
  },

  klassTick(dt) {
    const p = this.jag, st = this.st, t = st.t; if (!this.trupp) this.trupp = []; for (const k of ['sang', 'alls']) p[k] = Math.max(0, (p[k] || 0) - dt); if (p.sang > 0 && rnd() < dt * 5) this.burst(p.x, p.y + 1.6, p.z, 1, NOTER[rnd() * 4 | 0], 1.6, { e: 1, g: -3, w: 1.2, s: .2 });
    if (p.alls > 0 && rnd() < dt * 8) this.burst(p.x, p.y + .4, p.z, 1, '#ff9ac8', 1, { e: 1, g: -4, w: 1.4, s: .18 }); if (t.nynna && p.combat > 0 && !p.dead) p.hp = Math.min(st.hp, p.hp + st.hp * t.nynna / 100 * dt);
    if (this.trupp.length && !['nekro', 'uppfinnare', 'skald'].includes(this.s.cls)) this.truppRens();
  },

  // ---- vanliga slag ----
  slagNy(cls, n, t, fast, big, face) {
    const p = this.jag, tr = this.st.t;
    if (cls === 'nekro') { // liens breda svep tar allt framför dig
      const last = n === 2, d = (last ? .7 : .5) / fast, m = last ? 1.7 : .98, rg = (last ? 4 : 3.5) * big; face(9); const gap = t ? this.dTo(t) : 9, v = gap < 7 && gap > 1.6 ? clamp((gap - 1.3) / (d * .42), 0, 15) : gap >= 7 ? 5 : 1, k = last ? 'h3' : n % 2 ? 'h2' : 'h1';
      p.act = { t: 0, d, k, slow: .14, can: .78, next: last ? 0 : n + 1, dash: [Math.sin(p.yaw) * v, Math.cos(p.yaw) * v, .42], ev: [[.3, () => play('swing')], [last ? .5 : .44, () => { this.slashFx(k, rg); if (this.onAtk(last)) this.fyrv(p.x + Math.sin(p.yaw) * 2, p.y + 1, p.z + Math.cos(p.yaw) * 2); this.swing(rg, last ? 2 : 2.7, m, last); if (last) this.shake = .2; }]] }; return true;
    }
    if (cls === 'uppfinnare') { // tre bultar och sen hela påsen
      const last = n === 3, d = (last ? .62 : .32) / fast; face(30);
      p.act = { t: 0, d, k: 'cast', slow: .6, can: .7, next: last ? 0 : n + 1, ev: [[.3, () => { const fy = this.onAtk(last), c = this.st.el ? this.elCol() : '#ffd34d', sk = o => this.fire({ sp: 42, geo: propGeo.bult(c), t, home: 1.5, col: '#ffe9b0', sc: big, ...o }); play(last ? 'boom' : 'shot', .02); this.burst(p.x + Math.sin(p.yaw) * 1.4, p.y + 1.25, p.z + Math.cos(p.yaw) * 1.4, last ? 12 : 4, '#ffd34d', last ? 6 : 3, { e: 1, g: 2, t: .25 }); if (last) { this.shake = Math.max(this.shake, .18); for (let i = -2; i <= 2; i++) sk({ pow: .5, off: i * .1 || .001, max: .45, pierce: 1, sc: 1.1 * big, fyrv: i ? 0 : fy, noT: i % 2 ? 1 : 0 }); } else { sk({ pow: .72, fyrv: fy }); if (tr.dubbel && rnd() * 100 < tr.dubbel) this.later(.08, () => { sk({ pow: .6 }); play('shot'); }); } }]] }; return true;
    }
    if (cls === 'skald') { // två toner och ett ackord. Tonerna studsar till nästa monster
      const last = n === 2, d = (last ? .66 : .46) / fast; face(24);
      p.act = { t: 0, d, k: last ? 'h3' : 'cast', slow: .65, can: .7, next: last ? 0 : n + 1, ev: [[.36, () => { const fy = this.onAtk(last); play('ton' + (last ? 3 : n), .02); if (last) play('cast', .02); const ton = o => { const c = this.st.el ? this.elCol() : NOTER[rnd() * 4 | 0]; this.fire({ sp: 23, geo: propGeo.not(c), t, home: 4, col: c, sc: big, max: .95, ton: 1, ...o }); }; if (last) for (const q of [0, -.26, .26]) ton({ pow: q ? .72 : 1.05, off: q, sc: 1.25 * big, splash: q ? 0 : 1.6, fyrv: q ? 0 : fy, noT: q ? 1 : 0 }); else ton({ pow: 1, fyrv: fy }); }]] }; return true;
    }
  },
  studsa(s, e) { const q = this.nearE(e.x, e.z, 8, new Set([e, ...s.seen])); if (!q) return; const m = this.mesh(s.m.geometry, s.x, s.y, s.z), dx = q.x - s.x, dy = q.y + q.h * .5 - s.y, dz = q.z - s.z, l = Math.hypot(dx, dy, dz) || 1; m.scale.setScalar((s.sc || 1) * .8); this.shots.push({ m, x: s.x, y: s.y, z: s.z, vx: dx / l * 20, vy: dy / l * 20 + 3, vz: dz / l * 20, t: q, home: 7, pow: s.pow * .55, col: s.col, life: 0, max: .8, seen: new Set([e]), noT: 1 }); },

  // ---- förmåga 1 och 2 ----
  f1Ny(t) {
    const p = this.jag, cls = this.s.cls, tr = this.st.t;
    if (cls === 'nekro') { p.act = { t: 0, d: .62, k: 'cast', slow: .35, can: .7, ev: [[.4, () => {
      const max = 3 + (tr.antal || 0), T = tr.evig ? 1e9 : TRUPP.skel.T, L = this.truppAv('skel'), n = Math.min(2, max - L.length); play('hal', .1); play('kross', .1); this.fx(4, p.x, p.y + .08, p.z, 3.2, SJAL, 1); for (const m of this.trupp) { m.hp = m.max; if (m.k !== 'jatte') m.t = 0; if (n < 2) m.ras = this.time + 6; } if (n < 1) this.hud.num(p.x, p.y + 2.6, p.z, 'Raseri!', 'perf');
      const upp = (k, i) => { const a = p.yaw + [-.7, .7, 2.6][i], x = p.x + Math.sin(a) * 1.9, z = p.z + Math.cos(a) * 1.9, m = this.truppNy(k, x, z, { T }); this.fx(4, m.x, m.y + .08, m.z, 1.4, SJAL, .9); if (tr.grav) this.later(.3, () => this.boom(m.x, m.y, m.z, 3, .85, SJAL, { snd: 'slam', hit: { stun: .9 } })); }; for (let i = 0; i < n; i++) upp('skel', i); if (tr.skytt && !this.truppAv('skytt').length) upp('skytt', 2);
    }]] }; return true; }
    if (cls === 'uppfinnare') { p.act = { t: 0, d: .5, k: 'cast', slow: .4, can: .7, ev: [[.35, () => {
      const max = 2 + (tr.torna || 0), L = this.truppAv('torn'), g = [this.dTo(t || p) < 4 ? -1.4 : 1.7]; while (L.length >= max) { const m = L.shift(); m.bytt = 1; this.truppBort(m); } const m = this.truppNy('torn', p.x + Math.sin(p.yaw + .5) * g[0], p.z + Math.cos(p.yaw + .5) * g[0]); play('chest', .1); play('kross', .1); this.fx(0, m.x, m.y + .1, m.z, 2.4, '#ffd34d', .4);
    }]] }; return true; }
    if (cls === 'skald') { p.act = { t: 0, d: .6, k: 'h3', slow: .45, can: .7, ev: [[.4, () => {
      const v = 25 + (tr.kamp || 0), ny = !(p.sang > 0); p.sang = 8; p.sangV = v; for (const [i, q] of [0, 2, 3].entries()) this.later(i * .09, () => play('ton' + q, .02)); this.hud.num(p.x, p.y + 2.6, p.z, 'Kampsång!', 'perf'); const slag = () => { play('cast', .1); this.fx(0, p.x, p.y + .3, p.z, 6.4, NOTER[rnd() * 4 | 0], .5); for (let i = 0; i < 6; i++) { const a = i * 1.05; this.burst(p.x + Math.sin(a) * 2, p.y + 1, p.z + Math.cos(a) * 2, 1, NOTER[i % 4], 4, { e: 1, g: -2, s: .24 }); } this.each(p.x, p.y, p.z, 5.8, e => this.hit2(e, .7 * (1 + (tr.puls || 0) / 100), { kb: 4 })); this.sangTill(1, v, 18); if (tr.pyro) { const S = new Set(); for (let i = 0; i < 2; i++) { const e = this.nearE(p.x, p.z, 13, S); if (!e) break; S.add(e); this.later(.15 + i * .15, () => this.fyrv(e.x, e.y + 1, e.z)); } } };
      slag(); if (ny) { let n = 1; this.run((dt, T) => { if (p.sang <= 0 || p.dead) return true; if (T > n * 2) { n++; slag(); } }); }
    }]] }; return true; }
  },
  f2Ny(t) {
    const p = this.jag, cls = this.s.cls, tr = this.st.t, st = this.st;
    if (cls === 'nekro') { const R = 4.8 * (1 + (tr.skord || 0) / 200), slag = (k, sista) => { play('swing', 0); this.fx(3, p.x, p.y + 1, p.z, R * 1.05, SJAL, .34, { yaw: p.yaw, arc: 3.1, hog: 1 }); this.fx(0, p.x, p.y + .15, p.z, R, SJAL, .45); let n = 0; this.each(p.x, p.y, p.z, R, e => { if (tr.forb) { e.forbT = this.time + 6; e.forbV = tr.forb; } const x = e.x, y = e.y + e.h * .6, z = e.z; this.dmg(e, 1.6 * k * (1 + (tr.skord || 0) / 100), { heavy: 1, kb: tr.grepp ? .5 : 3, noT: sista }); if (n++ < 6) this.sjalHem(x, y, z, k); }); };
      p.act = { t: 0, d: .66, k: 'spin', slow: .5, can: .85, lock: 1, ev: [[.1, () => { if (tr.grepp) { play('hal', .1); this.fx(1, p.x, p.y + .25, p.z, 9, SJAL, .5); this.each(p.x, p.y, p.z, 11, e => { if (e.boss) return; const a = Math.atan2(p.x - e.x, p.z - e.z), k = Math.min(18, this.dTo(e) * 3.6) / (e.mast ? 1.6 : 1); e.kx = Math.sin(a) * k; e.kz = Math.cos(a) * k; if (e.fj) { const q = this.natS(e); q.kx = e.kx; q.kz = e.kz; } }); } }], [.48, () => { slag(1, 0); this.shake = Math.max(this.shake, .25); if (tr.dskord) this.later(.5, () => { if (!p.dead) slag(.7, 1); }); }]] }; return true; }
    if (cls === 'uppfinnare') { const nara = t && this.dTo(t) < 5, inp = Math.hypot(input.mx, input.my) > .3, a = inp ? this.inYaw : nara ? p.yaw + PI : p.yaw, { x, y, z } = p, small = (x, y, z, m) => { play('boom'); this.shake = Math.max(this.shake, .4); this.blast(x, y, z, 4.2, m, { burn: 1 }); this.fx(0, x, y + .15, z, 4.8, '#ffb04a', .45); this.fx(4, x, y + .08, z, 3, '#ff7a2c', 1.2); this.burst(x, y + .4, z, 34, '#ffb04a', 9, { e: 1, s: .26 }); this.burst(x, y + .3, z, 14, '#7a6a55', 6, { s: .3 }); };
      small(x, y, z, 1.8 * (1 + (tr.raks || 0) / 100)); if (tr.minor) for (let i = 0; i < 3; i++) { const b = p.yaw + i * 2.09, mx = x + Math.sin(b) * 1.7, mz = z + Math.cos(b) * 1.7, my = this.t.floor(mx, y + 1.5, mz); this.traps.push({ m: this.mesh(propGeo.mina(), mx, my, mz), x: mx, y: my, z: mz, t: 0, min: 1 }); }
      p.vy = 14; p.ground = false; p.inv = .55; p.act = { t: 0, d: .5, k: null, slow: 0, can: .9, dash: [Math.sin(a) * 14, Math.cos(a) * 14, .85], ev: [] }; this.run((dt, T) => { if (T < .5 && rnd() < dt * 60) this.burst(p.x, p.y, p.z, 1, '#ffb04a', 1, { e: 1, g: 4, s: .24 }); if (!tr.land) return T > .5; if (T > .3 && p.ground) { if (T < 6 && !p.dead) small(p.x, p.y, p.z, 1.2 * (1 + (tr.raks || 0) / 100)); return true; } return T > 6 || p.glide; }); return true; }
    if (cls === 'skald') { const sov = k => { for (const [i, q] of [3, 1, 0].entries()) this.later(i * .16, () => play('ton' + q, .02)); this.heal(Math.round(st.hp * .16 * k * (1 + (tr.vagg || 0) / 100))); this.sangTill(2, r2(.16 * k * (1 + (tr.vagg || 0) / 100)), 16); this.fx(0, p.x, p.y + .2, p.z, 7.4, '#8fb8ff', .8); this.fx(5, p.x, p.y + .1, p.z, 6.8, '#8fb8ff', 1); let n = 0; this.each(p.x, p.y, p.z, 6.8, e => { this.hit2(e, .5 * k, { stun: 2.4, kb: 1 }); if (tr.somn && !e.dead) { e.weak = Math.max(e.weak || 0, e.boss ? 2 : 4); if (e.fj) this.natS(e).weak = e.weak; } if (n++ < 5 && !e.dead) this.hud.num(e.x, e.y + e.h + .6, e.z, 'Zzz', 'is'); }); };
      p.act = { t: 0, d: .7, k: 'cast', slow: .4, can: .75, ev: [[.4, () => { sov(1); if (tr.bis) this.later(3, () => { if (!p.dead) sov(.6); }); }]] }; return true; }
  },
  sjalHem(x, y, z, k = 1) { const p = this.jag, m = this.mesh(propGeo.sjal(), x, y, z), a = rnd() * 6.28; this.run((dt, t) => { const u = Math.min(1, t / .7), s = Math.sin(u * PI) * 1.6; m.position.set(lerp(x, p.x, u * u) + Math.sin(a) * s, lerp(y, p.y + 1.1, u * u) + s, lerp(z, p.z, u * u) + Math.cos(a) * s); m.lookAt(p.x, p.y + 1.1, p.z); if (u < 1) return; if (!p.dead) { p.hp = Math.min(this.st.hp, p.hp + this.st.hp * .025 * k); if (this.st.t.manas) p.mp = Math.min(100, p.mp + this.st.t.manas * k); } this.burst(p.x, p.y + 1.1, p.z, 4, SJAL, 2, { e: 1, g: -2 }); return true; }, m); },
  sjalUt(x, y, z, m0 = .95) { const m = this.mesh(propGeo.sjal(), x, y, z); let vx = 0, vy = 5, vz = 0; this.run((dt, t) => { const e = this.nearE(x, z, 17), p = this.jag, gx = e ? e.x : p.x, gy = e ? e.y + e.h * .5 : p.y + 2.4, gz = e ? e.z : p.z, l = Math.hypot(gx - x, gy - y, gz - z) || 1, k = 1 - Math.exp(-dt * 4), v = e ? 15 : Math.min(12, l * 3); vx = lerp(vx, (gx - x) / l * v, k); vy = lerp(vy, (gy - y) / l * v, k); vz = lerp(vz, (gz - z) / l * v, k); x += vx * dt; y += vy * dt; z += vz * dt; m.position.set(x, y, z); m.lookAt(x + vx, y + vy, z + vz); if (rnd() < dt * 20) this.burst(x, y, z, 1, SJAL, .3, { e: 1, g: -1, s: .14 }); if (e && t > .25 && l < e.r + .9) { this.hit2(e, m0, { kb: 2, pet: 1 }); this.burst(x, y, z, 10, SJAL, 4, { e: 1 }); return true; } return t > 9; }, m); },

  // ---- ultimata ----
  ultNy(k, u0, u1, t) {
    const p = this.jag, tr = this.st.t;
    if (k === 'nekro0') { this.truppAv('jatte').forEach(m => this.truppBort(m)); const m = this.truppNy('jatte', p.x + Math.sin(p.yaw) * 3, p.z + Math.cos(p.yaw) * 3, { T: 15 + u0 }); play('slam'); this.shake = .6; this.boom(m.x, m.y, m.z, 5, 1.4, SJAL, { snd: 'slam', hit: { stun: 1 } }); return true; }
    if (k === 'nekro1') { const F = this.fallna && this.fallna.length ? this.fallna : [['skramlare', 0]], n = 6 + u1; for (let i = 0; i < n; i++) this.later(i * .12, () => { const [ty, b] = F[(F.length - 1 - i % F.length)], a = MODELS[ty](b), g = p.yaw + i / n * 6.28; a.root.scale.setScalar(.85); this.ally(a, { t: 12, m: .4, cd: .75, sp: 11, i, x: p.x + Math.sin(g) * 2.4, z: p.z + Math.cos(g) * 2.4, tint: [.45, 1, .8, .72], pet: 1 }); }); return true; }
    if (k === 'uppfinnare0') { this.truppAv('robot').forEach(m => this.truppBort(m)); const x = p.x + Math.sin(p.yaw) * 3, z = p.z + Math.cos(p.yaw) * 3, m = this.truppNy('robot', x, z, { T: 16 + u0 }); play('slam'); this.shake = .6; this.boom(m.x, m.y, m.z, 5, 1.4, '#ffd34d', { snd: 'slam', hit: { stun: 1 } }); return true; }
    if (k === 'uppfinnare1') { const n = 18 + u1; for (let i = 0; i < n; i++) this.later(.1 + i * .13, () => { if (p.dead) return; const m = this.mesh(propGeo.raket(), p.x, p.y + 2, p.z), S = this.en.filter(e => !e.dead && !e.sleep && this.dTo(e) < 20), e = S.length ? S[i % S.length] : null, a = rnd() * 6.28, x0 = p.x, y0 = p.y + 1.8, z0 = p.z, gx = e ? e.x : p.x + Math.sin(a) * 7, gz = e ? e.z : p.z + Math.cos(a) * 7, sx = Math.sin(a) * 3, sz = Math.cos(a) * 3; play('fyrv', .08); this.run((dt, T) => { const u = Math.min(1, T / .75), q = e && !e.dead ? e : { x: gx, z: gz, y: p.y }, y1 = this.t.floor(q.x, q.y + 2, q.z), b = Math.sin(u * PI), X = lerp(x0, q.x, u * u) + sx * b, Y = lerp(y0, y1 + .4, u * u) + 7 * b, Z = lerp(z0, q.z, u * u) + sz * b; m.lookAt(X * 2 - m.position.x, Y * 2 - m.position.y, Z * 2 - m.position.z); m.position.set(X, Y, Z); if (rnd() < .5) this.burst(X, Y, Z, 1, '#ffb04a', .5, { e: 1, g: 1, s: .16 }); if (u < 1) return; this.boom(q.x, y1, q.z, 2.8, .68, '#ffb04a', { n: 10, shake: .16, hit: { burn: 1 } }); return true; }, m); }); return true; }
    if (k === 'skald0') { const T1 = 8 + u0, y = p.y, x = p.x, z = p.z; this.truppAv('hogt').forEach(m => this.truppBort(m)); for (const s of [-1, 1]) { const a = p.yaw + s * 1.5, m = this.truppNy('hogt', x + Math.sin(a) * 2.6, z + Math.cos(a) * 2.6, { T: T1 }); m.yaw = p.yaw + s * .3; } let n = 0; this.run((dt, T) => { if (T > n * .5) { n++; const c = NOTER[n % 4]; play('ton' + (n * 3 % 4), .02); if (n % 2) play('slam', .1); this.shake = Math.max(this.shake, .14); this.fx(0, x, y + .3, z, 9.6, c, .5); for (let i = 0; i < 5; i++) { const a = rnd() * 6.28, r = 2 + rnd() * 6; this.burst(x + Math.sin(a) * r, y + 1.4, z + Math.cos(a) * r, 2, NOTER[i % 4], 3, { e: 1, g: -3, s: .22 }); } this.each(x, y, z, 9, e => this.hit2(e, .5, { kb: 2 })); if (n % 2) { if (Math.hypot(p.x - x, p.z - z) < 11 && !(p.sang > 1.5)) { p.sang = Math.max(p.sang || 0, 1.6); p.sangV = Math.max(p.sangV || 0, 25 + (tr.kamp || 0)); } this.sangTill(1, 25 + (tr.kamp || 0), 16); } } return T > T1; }); return true; }
    if (k === 'skald1') { const T1 = 6 + u1; let n = 0; this.run((dt, T) => { if (p.dead) return true; p.alls = Math.max(p.alls || 0, .4); if (T > n) { play('ton' + [0, 1, 2, 3, 2, 1][n % 6], .02); n++; this.heal(Math.round(this.st.hp * .06)); this.sangTill(3, .06, 20); this.fx(0, p.x, p.y + .2, p.z, 8, '#ff9ac8', .8); for (let i = 0; i < 6; i++) { const a = rnd() * 6.28, r = rnd() * 4; this.burst(p.x + Math.sin(a) * r, p.y + .6, p.z + Math.cos(a) * r, 1, NOTER[i % 4], 1.5, { e: 1, g: -4, s: .24 }); } } return T > T1; }); return true; }
  },
  klassDod(e, t, p) { // när just du fäller något
    if (this.s.cls === 'nekro' && !e.T.flee && MODELS[e.type]) { const F = this.fallna = this.fallna || []; F.push([e.type, e.b]); if (F.length > 6) F.shift(); }
    if (t.sjal && rnd() * 100 < t.sjal) this.sjalUt(e.x, e.y + e.h * .6, e.z); if (t.kedjs) { const { x, y, z } = e; this.later(.1, () => this.boom(x, y, z, 3, .75, '#ffb04a', { n: 12, shake: .15, hit: { burn: 1 } })); } if (t.extra && p.sang > 0) p.sang = Math.min(14, p.sang + t.extra);
  },
};
