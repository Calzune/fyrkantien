// Dykning: luft, bubblor, maneter och skatterna i djuphålen. Blandas in i Game.
import * as T from '../lib/three.js';
import { Vox, cached } from './vox.js';
import { propGeo } from './models.js';
import { modelMat, U } from './gfx.js';
import { SEA, hash2 } from './world.js';
import { input } from './input.js';
import { play } from './audio.js';
import { FT } from './mesher.js';
const rnd = Math.random, fl = Math.floor, PI = Math.PI, S = Math.sin, C = Math.cos, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const LUFT = 24, DYKO = { kind: 'dyk', label: 'Dyk' };
Object.assign(propGeo, {
  boj: () => cached('dyb', () => { const v = new Vox(14, 30, 14); v.ball(7, 6, 7, 6.6, 5.6, 6.6, '#e8404a', .04); v.box(0, 5, 0, 14, 3, 14, null); for (let x = 0; x < 14; x++) for (let z = 0; z < 14; z++) if (Math.hypot(x - 6.5, z - 6.5) < 6.8) v.box(x, 5, z, 1, 3, 1, '#fbf6ea'); v.box(6, 12, 6, 2, 16, 2, '#5a5f6c'); v.box(8, 21, 6, 6, 6, 1, '#ffd34d').box(9, 23, 7, 3, 2, 1, '#25222c'); return v.geo(.075, 7, 6, 7); }),
  ostronN: () => cached('dyo1', () => { const v = new Vox(20, 7, 16); v.ball(10, 7, 8, 9.6, 6.6, 7.6, '#8a7aa8', .14); v.box(0, 6, 0, 20, 2, 16, null); v.ball(10, 6, 8, 7.6, 2.6, 5.8, '#f4d8e4', .04); v.box(0, 6, 0, 20, 1, 16, null); for (let i = 0; i < 6; i++) v.box(2 + i * 3, 5, 14 - Math.abs(i - 2.5) | 0, 2, 1, 1, '#a898c8'); return v.geo(.07, 10, 0, 8); }),
  ostronL: () => cached('dyo2', () => { const v = new Vox(20, 7, 16); v.ball(10, 0, 8, 9.6, 6.4, 7.6, '#9a8ab8', .14); for (let i = 0; i < 5; i++) v.box(3 + i * 3, 2, 3, 1, 5, 10, null); for (let i = 0; i < 5; i++) for (let z = 3; z < 13; z++) for (let y = 5; y > 0; y--) if (v.get(3 + i * 3, y - 1, z) >= 0) { v.set(3 + i * 3, y, z, '#6a5a88'); break; } return v.geo(.07, 10, 0, 1); }),
  parla: () => cached('dyp', () => { const v = new Vox(7, 7, 7); v.ball(3.5, 3.5, 3.5, 3.4, 3.4, 3.4, '#ffffff', .02); v.box(1, 4, 5, 2, 2, 1, '#e8d8ff'); v.glow('#ffffff', '#e8d8ff'); return v.geo(.07, 3.5, 3.5, 3.5); }),
  manet: (c = '#ff9ad8') => cached('dym' + c, () => { const v = new Vox(16, 26, 16); v.ball(8, 17, 8, 7.4, 7.4, 7.4, c, .06); v.box(0, 9, 0, 16, 7, 16, null); v.ball(8, 16, 8, 5.6, 5, 5.6, '#ffffff', .04); v.box(0, 9, 0, 16, 6, 16, null); for (let i = 0; i < 9; i++) { const x = 3 + (i % 3) * 4, z = 3 + (i / 3 | 0) * 4, L = 6 + (i * 7) % 8; for (let j = 0; j < L; j++) v.box(x + (j >> 1 & 1), 15 - j, z, 1, 1, 1, c); } v.box(5, 18, 14, 2, 2, 1, '#25222c').box(9, 18, 14, 2, 2, 1, '#25222c').box(7, 16, 14, 2, 1, 1, '#25222c'); v.glow(c); return v.geo(.075, 8, 13, 8); }),
});
const MAN = ['#ff9ad8', '#8fd8ff', '#c8a0ff', '#ffd07a'];

export const Dyk = {
  // Kan man dyka just här?
  dykKan(p) { return p === this.jag && !this.bossNu() && p.wet && !p.dyk && !this.riding && !p.dead && this.t.floor(p.x, p.y, p.z) < SEA - 3.2; },
  dykStart() { const p = this.p; if (!this.dykKan(p)) return; p.dyk = 1; p.luft = LUFT; p.vy = -5; p.act = null; play('splash'); this.burst(p.x, SEA + .7, p.z, 22, '#bfe9ff', 5, { up: 4, w: .8 }); if (!this.s.hints.dyk) { this.s.hints.dyk = 1; this.hud.toast(input.touch ? 'Håll hoppknappen för att simma upp. Bubblorna ger luft.' : 'Håll mellanslag för att simma upp. Bubblorna ger luft.'); } },
  dykUpp() { const p = this.p; if (!p.dyk) return; p.dyk = 0; play('splash'); this.burst(p.x, SEA + .7, p.z, 14, '#bfe9ff', 4, { up: 4, w: .8 }); },
  dykVy(p, dt) { const v = input.jumpHeld ? 6.2 : p.y > SEA - 1.6 && !(p.luft < LUFT - .6) ? -5 : -2.6; p.vy = damp(p.vy, v, 5, dt); if (input.jumpHeld && p.y > SEA - 1) this.dykUpp(); },
  dykTick(dt) {
    const p = this.jag, s = this.s; if (!s) return; if (p.dyk && (p.dead || this.riding || this.G || !p.wet && p.y > SEA - .3)) p.dyk = 0; this.dykF = damp(this.dykF || 0, p.dyk ? 1 : 0, 6, dt); U.uDyk.value = this.dykF;
    if (p.dyk) {
      const b = this.dykBubbel(p); if (b) { p.luft = Math.min(LUFT, p.luft + dt * 13); if (!b.ljud || this.time > b.ljud) { b.ljud = this.time + .5; play('plopp', .1); } } else p.luft -= dt;
      if ((p.bubT = (p.bubT || 0) - dt) < 0) { p.bubT = .5 + rnd() * .5; this.dykBub(p.x, p.y + 1.6, p.z, 3); } if (p.luft < 6 && p.luft > 0 && fl(p.luft * 1.5) !== fl((p.luft + dt) * 1.5)) play('low');
      if (p.luft <= 0) { p.luft = 0; if ((p.kvT = (p.kvT || 0) - dt) < 0) { p.kvT = .9; this.hurt(Math.ceil(this.st.hp * .13), null, { fall: 'luft' }); if (!p.dead) this.hud.num(p.x, p.y + 2.6, p.z, 'Luft!', 'alert'); } } else p.kvT = 0;
    } this.hud.luft(p.dyk ? p.luft / LUFT : -1);
    if ((this.dyT = (this.dyT || 0) - dt) < 0) { this.dyT = .6; this.dykHal(); } if (!this.djh) return;
    for (const h of this.djh.values()) {
      h.d = Math.hypot(h.s.x - p.x, h.s.z - p.z); if (h.d < 34 && !this.s.hints.dj && !this.riding) { this.s.hints.dj = 1; this.hud.toast('En boj över ett djuphål. Det blänker till på botten.'); } if (h.d > 80) { for (const m of h.man) m.m.visible = false; continue; }
      h.boj.position.y = SEA + .72 + S(this.time * 1.7 + h.s.x) * .12; h.boj.rotation.z = S(this.time * 1.3) * .12; h.boj.rotation.x = C(this.time * 1.1) * .1;
      for (const v of h.vent) if (rnd() < dt * 9) this.dykBub(v[0] + rnd() * 1.2 - .6, v[1] + rnd() * (SEA - v[1]) * (rnd() < .5 ? .2 : 1), v[2] + rnd() * 1.2 - .6, 1);
      for (const m of h.man) { m.m.visible = true; const t = this.time * m.v + m.f, y = m.y + S(t) * m.H, x = m.x + S(t * .37) * 2.2, z = m.z + C(t * .31) * 2.2; m.m.position.set(x, y, z); m.m.scale.set(1 + C(t * 2) * .1, 1 - C(t * 2) * .14, 1 + C(t * 2) * .1); m.m.rotation.y = t * .3; if (p.dyk && !(p.inv > 0) && Math.hypot(p.x - x, p.y + .9 - y, p.z - z) < 1.25) { play('zap', .1); const k = Math.hypot(p.x - x, p.z - z) || 1; p.vx = (p.x - x) / k * 11; p.vz = (p.z - z) / k * 11; this.burst(x, y, z, 14, m.c, 4, { e: 1, g: 0 }); this.hurt(Math.ceil(this.st.hp * .1), null, { fall: 'manet' }); p.inv = Math.max(p.inv, 1); p.luft = Math.max(1, p.luft - 2); } }
      for (const o of h.ost) { if (o.off) continue; const t = (this.time * .32 + o.f) % 1, u = t < .4 ? 0 : t < .5 ? (t - .4) * 10 : t < .88 ? 1 : (1 - t) / .12; o.gap = u; o.lock.rotation.x = -u * 1.15; o.pm.visible = u > .1; o.label = u > .35 ? 'Ta pärlan' : 'Vänta tills den gapar'; }
    }
  },
  dykBub(x, y, z, n) { for (let i = 0; i < n; i++) { const Y = y + rnd() * .3; this.gnista({ x: x + rnd() * .4 - .2, y: Y, z: z + rnd() * .4 - .2, vx: rnd() * .6 - .3, vy: 2.4 + rnd(), vz: rnd() * .6 - .3, g: -1.5, l: 0, t: clamp((SEA + .5 - Y) / 3.2, .2, 2.4), s: .1 + rnd() * .14, c: 0xe8f8ff, e: 1, r: i }); } },
  dykBubbel(p) { if (this.djh) for (const h of this.djh.values()) if (h.d < 40) for (const v of h.vent) if (Math.hypot(v[0] - p.x, v[2] - p.z) < 1.7) return v; return null; },
  dykRensa(R = -1) { const p = this.jag; if (this.djh) for (const [k, h] of this.djh) if (Math.hypot(h.s.x - p.x, h.s.z - p.z) > R) { this.scene.remove(h.boj); for (const m of h.man) this.scene.remove(m.m); for (const o of h.ost) { this.scene.remove(o.lock); this.scene.remove(o.pm); this.bort(o); } this.djh.delete(k); } },
  dykHal() { // sakerna i hålen närmast dig
    const p = this.jag, w = this.t.world; if (this.G || this.borta(p)) return; this.djh = this.djh || new Map(); this.dykRensa(150);
    for (const s of w.stampsNear(p.x, p.z)) { if (!s.dj || this.djh.has(s.id) || Math.hypot(s.x - p.x, s.z - p.z) > 105 || !this.t.ready(s.x, s.z) || !this.t.ready(s.x + 12, s.z) || !this.t.ready(s.x - 12, s.z) || !this.t.ready(s.x, s.z + 12) || !this.t.ready(s.x, s.z - 12)) continue; this.dykByggt(s); }
  },
  dykByggt(s) {
    const L = this.t.world.regionLevel(s.x, s.z), q = (i, k) => hash2(s.x + i, s.z, k), golv = (x, z) => this.t.floor(x, SEA - 4, z), h = { s, L, d: 0, vent: [], man: [], ost: [], boj: this.mesh(propGeo.boj(), s.x + .5, SEA + .7, s.z + .5) }; this.djh.set(s.id, h);
    this.chest(s.id, s.x + .5, golv(s.x + .5, s.z + 2.5), s.z + 2.5, 2 + (q(0, 71) < .3), { L: L + 2 }); const fri = (i, k, r0, r1) => { for (let n = 0; n < 14; n++) { const a = (q(i * 14 + n, k)) * 6.28, R = r0 + q(i * 14 + n, k + 1) * (r1 - r0), x = s.x + .5 + S(a) * R, z = s.z + .5 + C(a) * R, y = golv(x, z); if (y < SEA - 5 && y > s.y - 1 && !this.hits(x, y + .05, z, .5, 1.6)) return [x, y, z]; } return null; };
    for (let i = 0; i < 2; i++) { const v = fri(i, 72, 3, s.R * .62); if (v) h.vent.push(v); } const N = 3 + (q(1, 74) * 3 | 0); for (let i = 0; i < N; i++) { const a = q(i, 75) * 6.28, R = 2 + q(i, 76) * s.R * .5, c = MAN[(q(i, 77) * 4) | 0], y0 = s.y + 3, y1 = SEA - 2.5; h.man.push({ m: this.mesh(propGeo.manet(c), 0, -50, 0), c, x: s.x + S(a) * R, z: s.z + C(a) * R, y: (y0 + y1) / 2, H: (y1 - y0) / 2, v: .45 + q(i, 78) * .4, f: i * 1.9 }); }
    for (let i = 0; i < 3; i++) { const id = `${s.id}o${i}`, v = fri(i + 3, 79, 4, s.R * .66); if (!v) continue; const tagen = this.s.open.includes(id), yaw = q(i, 81) * 6.28, o = this.prop({ kind: 'ostron', id, x: v[0], y: v[1], z: v[2], yaw, geo: propGeo.ostronN(), r: 2, label: 'Ta pärlan', off: tagen ? 1 : 0, L, f: i * .37 }); o.lock = this.mesh(propGeo.ostronL(), v[0] - S(yaw) * .49, v[1] + .4, v[2] - C(yaw) * .49, yaw); o.lock.rotation.order = 'YXZ'; o.lock.rotation.x = tagen ? -1.3 : 0; o.pm = this.mesh(propGeo.parla(), v[0], v[1] + .55, v[2]); o.pm.visible = false; h.ost.push(o); }
  },
  ostronTa(o) {
    const p = this.p, s = this.s; if (o.off) return; if (o.gap < .35) { play('no'); this.hud.toast('Den nöp. Vänta tills den gapar.'); this.hurt(Math.ceil(this.st.hp * .06), null, { fall: 'manet' }); return; }
    o.off = 1; o.pm.visible = false; o.lock.rotation.x = -1.3; s.open.push(o.id); s.parl = (s.parl || 0) + 1; const v = Math.round((26 + o.L * 7) * (rnd() < .12 ? 4 : 1)), svart = v > (26 + o.L * 7) * 2; s.gold += v; play('legend'); this.burst(o.x, o.y + .6, o.z, 26, svart ? '#6a5a9a' : '#ffffff', 4, { e: 1, g: -1 }); this.hud.num(p.x, p.y + 2.5, p.z, `+${v} mynt`, 'crit'); this.hud.toast(svart ? `En svart pärla! Värd ${v} mynt.` : `En pärla! Värd ${v} mynt.`); if (rnd() < .2) this.dropS(o.x, o.y + .6, o.z); this.uppHand('parla'); this.persist();
  },
  // Närmaste djuphål med något kvar i, för uppdragen
  djupNara(parla) {
    const p = this.jag, w = this.t.world, o = this.s.open; if (this.djN0 && this.djN0.t > this.time && this.djN0.p === parla) return this.djN0.h; const cx = fl(p.x / 176), cz = fl(p.z / 176); let b = null, bd = 1e9; for (let i = -4; i < 5; i++) for (let j = -4; j < 5; j++) { const s = w.djupRuta(cx + i, cz + j); if (!s || (parla ? [0, 1, 2].every(n => o.includes(`${s.id}o${n}`)) : o.includes(s.id))) continue; const d = Math.hypot(s.x - p.x, s.z - p.z) * (w.regionLevel(s.x, s.z) > this.s.level + 4 ? 3 : 1); if (d < bd) { bd = d; b = s; } }
    const h = b && { x: b.x, z: b.z, lang: Math.hypot(b.x - p.x, b.z - p.z) > 60 }; this.djN0 = { t: this.time + 2.5, p: parla, h }; return h;
  },
  dykKista() { const s = this.s; s.dykn = (s.dykn || 0) + 1; this.uppHand('dyk'); if (s.dykn === 1) { this.dropP(this.p.x, this.p.y + 1.4, this.p.z, 'huvud', 'dyk'); this.hud.banner('Första sjunkna skatten!', 'Någon har glömt sin dykarhjälm bredvid'); } else if (s.dykn === 5) { this.dropP(this.p.x, this.p.y + 1.4, this.p.z, 'mask', 'cyklop'); this.hud.toast('Fem sjunkna skatter. Någon annan verkar också leta.'); } else this.kanskeP(.18, this.p.x, this.p.y + 1.4, this.p.z); },
  dykKarta(lab, k) { const w = this.t.world; for (const s of w.djupCache.values()) if (s && this.t.maps.has(fl(s.x / FT) * 65537 + fl(s.z / FT))) { const klar = this.s.open.includes(s.id); lab(s.x, s.z, k > .5 ? klar ? 'Djuphål' : `Djuphål, nivå ${w.regionLevel(s.x, s.z)}` : '', klar ? '#8a93a5' : '#5ab8ff'); } },
};
