// Skepnader: druiden blir björn, varg eller örn på riktigt, med djurets egen kropp, egna slag och eget sätt att röra sig. Warlocken kan bli demon.
import { Actor, MODELS } from './models.js';
import { Vox, cached } from './vox.js';
import { animate } from './anim.js';
import { play } from './audio.js';
import { demonen } from './demoner.js';
const S = Math.sin, C = Math.cos, rnd = Math.random, clamp = (v, a, b) => v < a ? a : v > b ? b : v, LOV = ['#7fd45a', '#4fa058', '#c8f08a', '#ffd34d'];
const ben = (id, s, w, h, d, c, t, kl) => cached(id, () => { const v = new Vox(w, h, d + 1); v.box(0, 2, 0, w, h - 2, d, c, .1); v.box(0, 0, 0, w, 3, d, t, .08); if (kl) for (let x = 0; x < w; x += 2) v.box(x, 0, d, 1, 1, 1, kl); return v.geo(s, w / 2, h, d / 2); });
export function bjornen() {
  const s = .088, c = '#7a4f30', m = '#5b3820', l = '#b98a58', g = '#a4f06a', b = cached('skb1', () => { const v = new Vox(16, 15, 24); v.ball(8, 7, 12, 7.8, 7.4, 11.8, c, .12); v.ball(8, 9.5, 16, 7, 5.6, 6.4, m, .1); v.ball(8, 2.6, 12, 5, 3, 9, l, .06); for (const x of [0, 15]) { v.box(x, 7, 15, 1, 1, 4, g); v.box(x, 9, 13, 1, 1, 3, g); v.box(x, 5, 17, 1, 1, 3, g); } for (let z = 5; z < 20; z += 4) v.box(6, 14, z, 4, 1, 2, '#4fa058', .16); v.glow(g); return v.geo(s, 8, 1, 12); });
  const h = cached('skb2', () => { const v = new Vox(14, 14, 15); v.box(1, 0, 0, 12, 11, 9, c, .1); v.box(0, 2, 1, 14, 7, 7, c, .1); v.box(3, 0, 9, 8, 6, 5, l, .06); v.box(5, 4, 13, 4, 2, 2, '#1d1a22'); v.box(4, 1, 13, 6, 1, 1, '#3a2418'); v.box(3, 7, 9, 2, 2, 1, g).box(9, 7, 9, 2, 2, 1, g); for (const x of [0, 10]) { v.box(x, 10, 2, 4, 4, 3, m); v.box(x + 1, 11, 4, 2, 2, 1, l); } v.box(6, 9, 9, 2, 1, 1, g); v.box(6, 10, 8, 2, 1, 1, g); v.glow(g); return v.geo(s, 7, 4, 2); });
  const L = ben('skb3', s, 6, 9, 6, c, m, '#f0ece0'), t = cached('skb4', () => { const v = new Vox(4, 4, 4); v.ball(2, 2, 2, 2, 2, 2, m); return v.geo(s, 2, 2, 4); });
  const a = new Actor([['torso', b, 0, 7.4 * s, 0], ['head', h, 0, 9.4 * s, 10.5 * s, 'torso'], ['tail', t, 0, 9 * s, -11 * s, 'torso'], ['fr', L, -4.6 * s, 9 * s, 7.4 * s], ['fl', L, 4.6 * s, 9 * s, 7.4 * s], ['br', L, -4.6 * s, 9 * s, -7.4 * s], ['bl', L, 4.6 * s, 9 * s, -7.4 * s]]); a.kind = 'quad'; a.top = 1.9; return a;
}
export function vargen() {
  const s = .078, c = '#8a93a8', m = '#5b6478', l = '#eef2f8', g = '#8fffb0', b = cached('skv1', () => { const v = new Vox(11, 12, 22); v.box(1, 2, 0, 9, 8, 21, c, .1); v.ball(5.5, 7, 16, 5.4, 5.4, 5.6, m, .12); v.box(3, 10, 2, 5, 1, 17, m, .1); v.box(2, 1, 6, 7, 2, 14, l, .05); for (const x of [0, 10]) { v.box(x, 6, 13, 1, 1, 5, g); v.box(x, 8, 15, 1, 1, 2, g); } v.glow(g); return v.geo(s, 5.5, 1, 11); });
  const h = cached('skv2', () => { const v = new Vox(12, 15, 16); v.box(1, 0, 1, 10, 9, 8, c, .1); v.box(0, 1, 1, 12, 6, 6, m, .1); v.box(3, 0, 9, 6, 5, 6, l, .04); v.box(3, 4, 9, 6, 1, 6, c); v.box(4, 3, 14, 4, 2, 2, '#1d1a22'); v.box(3, 0, 13, 1, 1, 1, '#ffffff').box(8, 0, 13, 1, 1, 1, '#ffffff'); v.box(2, 5, 9, 2, 1, 1, g).box(8, 5, 9, 2, 1, 1, g); for (const x of [1, 8]) { v.box(x, 9, 3, 3, 3, 3, m); v.box(x + (x > 4 ? 0 : 1), 12, 3, 2, 2, 2, m); v.box(x + 1, 9, 5, 1, 3, 1, '#d8a0a0'); } v.glow(g); return v.geo(s, 6, 3, 3); });
  const t = cached('skv3', () => { const v = new Vox(6, 6, 15); v.box(1, 1, 0, 4, 4, 15, c, .1); v.box(0, 0, 3, 6, 6, 8, m, .1); v.box(1, 1, 0, 4, 4, 3, l, .05); return v.geo(s, 3, 3, 14); }), L = ben('skv4', s, 3, 9, 4, c, l, '#1d1a22');
  const a = new Actor([['torso', b, 0, 7.4 * s, 0], ['head', h, 0, 8.4 * s, 10 * s, 'torso'], ['tail', t, 0, 7.6 * s, -10 * s, 'torso'], ['fr', L, -3.2 * s, 9 * s, 7 * s], ['fl', L, 3.2 * s, 9 * s, 7 * s], ['br', L, -3.2 * s, 9 * s, -7.6 * s], ['bl', L, 3.2 * s, 9 * s, -7.6 * s]]); a.kind = 'quad'; a.top = 1.5; return a;
}
export function ornen(ask) {
  const s = .082, c = ask ? '#3a4a78' : '#6a4a30', m = ask ? '#26304e' : '#4a3220', l = ask ? '#ffe66a' : '#e8c888', g = ask ? '#ffe66a' : '#8fe8ff', id = 'sko' + (ask ? 1 : 0), b = cached(id + 'a', () => { const v = new Vox(9, 9, 19); v.ball(4.5, 4.5, 11, 4.3, 4.2, 7, c, .12); v.ball(4.5, 2.8, 12, 3, 2.4, 5, l, .08); for (let i = 0; i < 5; i++) v.box(0 + i * 2, 4, 0, 1, 1, 7, i % 2 ? c : m); v.box(1, 4, 0, 7, 1, 1, '#f4f7fb'); v.box(2, 0, 8, 2, 2, 2, '#ffb04a').box(5, 0, 8, 2, 2, 2, '#ffb04a'); return v.geo(s, 4.5, 4.5, 9); });
  const h = cached(id + 'b', () => { const v = new Vox(9, 9, 12); v.box(1, 0, 0, 7, 7, 7, '#f4f7fb', .05); v.box(2, 7, 1, 5, 1, 5, '#ffffff'); v.box(3, 1, 7, 3, 3, 3, '#ffb04a'); v.box(3, 0, 9, 3, 2, 2, '#e8902a'); v.box(1, 4, 6, 1, 2, 2, g).box(7, 4, 6, 1, 2, 2, g); v.box(1, 6, 7, 2, 1, 1, m).box(6, 6, 7, 2, 1, 1, m); v.glow(g); return v.geo(s, 4.5, 2, 1); });
  const w = cached(id + 'c', () => { const v = new Vox(22, 3, 14); for (let i = 0; i < 22; i++) { const L = i < 8 ? 9 : 9 + Math.round((i - 8) * .28), z0 = 13 - L - (i > 14 ? 0 : 1); v.box(i, 1, Math.max(0, z0), 1, 1, L, i % 3 === 2 ? m : c, .1); if (i > 3) v.box(i, 1, Math.max(0, z0), 1, 1, 2, i % 2 ? l : '#f4f7fb'); v.box(i, i < 14 ? 2 : 1, 11, 1, 1, 2, m); } v.box(4, 2, 12, 12, 1, 1, g); v.glow(g); return v.geo(s, 0, 1, 9); });
  const a = new Actor([['torso', b, 0, 8 * s, 0], ['head', h, 0, 2.6 * s, 6.4 * s, 'torso'], ['wL', w, 3.4 * s, 1.6 * s, 3 * s, 'torso'], ['wR', w, -3.4 * s, 1.6 * s, 3 * s, 'torso']]); a.kind = 'orn'; a.top = 1.7; return a;
}
const spokvarg = () => { const a = vargen(); a.root.scale.setScalar(.92); return a; };
export { spokvarg };
MODELS.skepbjorn = bjornen; MODELS.skepvarg = vargen; MODELS.skeporn = () => ornen();
// fart: springfart, tal: så stor del av skadan som går in, rack: hur långt bort slagen hittar ett mål, upp: hur högt över marken kroppen svävar
export const SKEP = {
  bjorn: { f: bjornen, n: 'Björn', fart: .97, tal: .62, rack: 12, upp: 0, col: '#ffb870' }, varg: { f: vargen, n: 'Varg', fart: 1.26, tal: .9, rack: 15, upp: 0, col: '#8fffb0' }, orn: { f: () => ornen(), n: 'Örn', fart: 1.26, tal: .88, rack: 25, upp: .75, col: '#8fe8ff' },
  demon: { f: demonen, n: 'Demon', fart: 1.12, tal: .68, rack: 14, upp: 0, col: '#ff5a2c' },
}, SKEPL = Object.keys(SKEP);
export const skepI = k => k ? SKEPL.indexOf(k) + 1 : 0;

export const Skepnad = {
  spokvarg, askorn: () => ornen(1), djurAnim: animate,
  skepnad(form, T0, v = 0, k = 1, o = {}) {
    const p = this.jag, D = SKEP[form], t = this.st.t, ny = p.form !== form; if (this.riding) this.dismount(); if (p.form) this.skepAv(1); if (!o.ult) T0 *= t.evigs ? 1.5 : 1;
    if (!this.skA || this.skA.form !== form) { if (this.skA) this.scene.remove(this.skA.root); this.skA = D.f(); this.skA.form = form; this.skA.slim(); this.scene.add(this.skA.root); }
    Object.assign(p, { form, formT: T0, formM: T0, formV: v, formK: k, formF: D.fart, formS: D.tal * (o.tal || 1), formX: o.stor || 1, flax: 0, cn: 0, formN: 0 }); this.svBort(this.a);
    play('skepnad'); this.fx(0, p.x, p.y + .2, p.z, 4.4, D.col, .5); for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, r = .5 + rnd(); this.burst(p.x + S(a) * r, p.y + rnd() * 2, p.z + C(a) * r, 1, form === 'demon' ? ['#ff5a2c', '#7a2ad0', '#ffb04a'][i % 3] : LOV[i % 4], 3.4, { g: 3, up: 2, s: .2, t: .9 }); }
    if (ny) this.skepNy(form, T0, v, k, t);
  },
  skepNy(form, T0, v, k, t) { // det som händer just när man byter
    const p = this.jag; if (t.skift) { p.lust = Math.max(p.lust || 0, 4); this.each(p.x, p.y, p.z, 5.5, e => this.hit2(e, .6, { kb: 12 })); this.fx(3, p.x, p.y + .8, p.z, 6, '#d8f4ee', .35, { yaw: 0, arc: 3.1 }); }
    if (form === 'bjorn') { if (t.ryt) { play('vral'); this.shake = Math.max(this.shake, .35); for (let i = 0; i < 3; i++) this.later(i * .1, () => this.fx(0, p.x, p.y + .3 + i * .5, p.z, 7 - i, '#ffb870', .5)); this.each(p.x, p.y, p.z, 6.8, e => this.hit2(e, .7, { kb: 5, stun: 1.5 })); } if (t.unge) { const a = bjornen(); a.root.scale.setScalar(.55); this.ally(a, { t: T0, m: .42, cd: .8, sp: 11, i: 2, tint: [1, 1, 1, 0], pet: 1 }); } }
    if (form === 'varg') { const n = (v === 1 ? 2 : 0) + (t.flock ? 1 : 0); for (let i = 0; i < n; i++) this.ally(spokvarg(), { t: T0, m: .34 * k, cd: .6, sp: 14, i: i * 2.1, tint: [.5, 1, .75, .6], pet: 1 }); if (t.yl) { play('yl'); p.sang = Math.max(p.sang || 0, 6); p.sangV = Math.max(p.sangV || 0, 15); this.sangTill(1, 15, 18); this.hud.num(p.x, p.y + 2.6, p.z, 'Aoooo!', 'perf'); } }
  },
  skepAv(tyst) { const p = this.jag, D = SKEP[p.form]; if (!D) return; p.form = null; p.formT = 0; p.formF = p.formS = p.formX = 1; if (p.act && p.act.fm) p.act = null; if (this.skA) this.skA.root.visible = false; if (tyst) return; this.burst(p.x, p.y + 1, p.z, 22, D.col, 4, { e: 1, g: 2, s: .18 }); play('pil', .1); },
  skepTick(dt) { const p = this.jag; if (!p.form) return; p.formT -= dt; const t = this.st.t; if (p.form === 'bjorn' && t.dvala && !p.dead) p.hp = Math.min(this.st.hp, p.hp + this.st.hp * t.dvala / 100 * dt); if (p.formT <= 0 || p.dead || this.riding) this.skepAv(); },
  skepRita(dt) { // efter kameran: byt ut figuren mot djuret
    const p = this.jag, a = this.skA; if (!p.form || !a) { if (a) a.root.visible = false; return; } const D = SKEP[p.form], fly = p.form === 'orn', visa = !p.climb && !this.riding && (fly || p.form === 'demon' || !p.glide), r = a.root; r.visible = visa && this.cd > 1.6; if (!visa) return; this.a.root.visible = false;
    const u = clamp((p.formM - p.formT) * 5, .3, 1), q = this.as; r.position.set(p.x, p.y - p.lift + D.upp * (p.ground ? 1 : .4), p.z); r.rotation.y = p.yaw; r.scale.setScalar(u * p.formX * (p.sc || 1)); a.shade = this.a.shade; a.flash = this.a.flash; a.tint.copy(this.a.tint); if (p.formT < 1.6 && Math.sin(p.formT * 18) > .3) a.tint.set(1, 1, 1, .45); const g0 = q.glide, c0 = q.air; q.fly = p.glide ? 2 : !p.ground ? 1 : 0; q.sv = p.vy; animate(a, q, dt); q.glide = g0; q.air = c0;
  },
  // En kompis i djurform
  skepVan(g, A, dt) {
    const k = SKEPL[(g.formI || 0) - 1], vis = k && !(g.f & 20) && !g.dead && (k === 'orn' || k === 'demon' || !(g.f & 2)); if (g.fa && g.fa.form !== k) { this.scene.remove(g.fa.root); g.fa = null; } if (!vis) { if (g.fa) g.fa.root.visible = false; return; }
    const D = SKEP[k]; if (!g.fa) { g.fa = D.f(); g.fa.form = k; g.fa.slim(); this.scene.add(g.fa.root); this.burst(g.x, g.y + 1, g.z, 20, D.col, 4, { g: 2 }); } const a = g.fa, r = a.root; g.a.root.visible = false; r.visible = g.syns; r.position.set(g.x, g.y + D.upp * (g.f & 1 ? 1 : .4), g.z); r.rotation.y = g.yaw; r.scale.setScalar((g.formX || 1) * (g.sc || 1)); a.shade = g.a.shade; a.flash = g.a.flash; a.tint.copy(g.a.tint); A.fly = g.f & 2 ? 2 : g.f & 1 ? 0 : 1; A.sv = g.nvy; animate(a, A, dt);
  },

  // Samma förmåga en gång till medan man är djuret: ett eget storslag, och skepnaden håller lite längre
  formSlag(t) {
    const p = this.jag, k = p.formK || 1, v = p.formV, B = p.formX > 1 ? 1.3 : 1, sx = S(p.yaw), cz = C(p.yaw), gap = t ? this.dTo(t) : 6; p.formT = Math.min(p.formM, p.formT + 4);
    if (p.form === 'varg') { const d = .46, w = clamp((gap - .3) / (d * .55), 5, 42); p.vy = 6; p.ground = false; p.inv = Math.max(p.inv, .3); play('vral', .1); p.act = { t: 0, d, fm: 1, k: 'bit', slow: 0, can: .85, dash: [sx * w, cz * w, .55], ev: [[.55, () => { const x = p.x + sx * .8, z = p.z + cz * .8; play('bite'); play('slam', .1); this.fx(0, x, p.y + .3, z, 3 * B, '#8fffb0', .3); this.fx(3, x, p.y + 1, z, 2.6 * B, '#eafff0', .2, { yaw: p.yaw, arc: 3, hog: 1 }); this.shake = Math.max(this.shake, .22); this.each(x, p.y, z, 2.3 * B, e => { this.dmg(e, 2.5 * k, { heavy: 1, kb: 3, stun: .5 }); for (let i = 0; i < 3; i++) this.bloda(e, k); if (v === 2) p.hp = Math.min(this.st.hp, p.hp + this.st.hp * .03); }); }]] }; return; }
    if (p.form === 'bjorn') { const S0 = new Set(), d = .66, w = clamp((gap - .8) / (d * .6), 9, 21); p.inv = Math.max(p.inv, .25); play('vral'); p.act = { t: 0, d, fm: 1, k: 'ram', slow: 0, can: .88, dash: [sx * w, cz * w, .58], ev: [[.58, () => { const x = p.x + sx * 1.4, z = p.z + cz * 1.4; this.boom(x, p.y, z, 4.3 * B, 2.3 * k, v === 2 ? '#9fe4ff' : '#ffd9a0', { snd: 'slam', shake: .4, hit: { stun: .9, kb: 9 } }); this.ring(x, p.y, z, 4.2, '#a8845a'); if (v === 1) this.lak(.05); if (v === 2) this.each(x, p.y, z, 4.3, e => this.freeze(e, 1.5)); this.krossa(x, p.y, z, 1.8); }]] }; this.run((dt, T) => { if (T > d * .58 || p.dead) return true; if (rnd() < dt * 40) this.burst(p.x, p.y + .3, p.z, 1, '#c8b890', 3, { s: .28 }); this.each(p.x + sx, p.y, p.z + cz, 1.8 * B, e => { if (S0.has(e)) return; S0.add(e); this.hit2(e, 1 * k, { kb: 7, stun: .4 }); }); }); return; }
    if (p.form === 'orn') { p.vy = 7; p.ground = false; play('glide'); const c = v === 1 ? '#ffe66a' : '#d8f4ff', salva = () => { play('shot', .03); const L = this.en.filter(e => !e.dead && !e.sleep && this.dTo(e) < 22).sort((a, b) => this.dTo(a) - this.dTo(b)).slice(0, 6); for (let i = 0; i < 7; i++) this.fire({ pow: .46 * k, sp: 30, geo: this.fjaderG(c), t: L.length ? L[i % L.length] : null, off: (i - 3) * .3 || .001, home: 7, col: c, max: 1, noT: i % 3 ? 1 : 0, traff: v === 1 && i % 3 === 0 ? e => this.reakt(e, 'blixt', .5) : undefined }); }; p.act = { t: 0, d: .7, fm: 1, k: 'fjad', slow: .6, can: .85, ev: [[.35, salva], [.62, salva]] }; return; }
    if (this.demonSlag) this.demonSlag(t, v, k);
  },
  // ---- djurens slag ----
  slagForm(n, t, fast, big, face) {
    const p = this.jag, tr = this.st.t, k = p.formK || 1, v = p.formV, B = big * (p.formX > 1 ? 1.3 : 1), gap = t ? this.dTo(t) : 9; face(p.form === 'orn' ? 25 : 12); const sx = S(p.yaw), cz = C(p.yaw);
    if (p.form === 'demon') return this.slagDemon(n, t, fast, B, gap);
    if (p.form === 'bjorn') { // två tassar och sedan hela björnen
      const last = n === 2, d = (last ? .74 : .48) / fast, rg = (last ? 3.8 : 3.5) * B, vv = gap < 8 && gap > 1.4 ? clamp((gap - 1.1) / (d * .42), 0, 17) : gap >= 8 ? 5 : 1;
      p.act = { t: 0, d, fm: 1, k: last ? 'ram' : n ? 'tass2' : 'tass', slow: .16, can: .8, next: last ? 0 : n + 1, dash: [sx * vv, cz * vv, .42], ev: [[.28, () => play(last ? 'vral' : 'swing', .1)], [last ? .55 : .44, () => {
        const fy = this.onAtk(last); if (fy) this.fyrv(p.x + sx * 2, p.y + 1, p.z + cz * 2); if (!last) { for (const o of [-.35, 0, .35]) this.fx(3, p.x + sx * .5, p.y + 1 + o, p.z + cz * .5, rg * 1.02, '#ffe9c8', .2, { yaw: p.yaw, arc: 1.15, dir: n ? -1 : 1, hog: 1 }); this.bjornSlag(rg, 2.6, 1.32 * k, false, v); return; }
        const x = p.x + sx * 1.8, z = p.z + cz * 1.8, y = this.t.floor(x, p.y + 1.5, z), R = 3.7 * B; play('slam'); this.shake = Math.max(this.shake, .32); this.fx(0, x, y + .15, z, R * 1.1, v === 2 ? '#9fe4ff' : '#ffd9a0', .45); this.ring(x, y, z, R, v === 2 ? '#d8f6ff' : '#a8845a'); this.each(x, y, z, R, e => { this.dmg(e, 2.15 * k, { heavy: 1, kb: 9, melee: 1, stun: .45 }); if (v === 1) p.hp = Math.min(this.st.hp, p.hp + this.st.hp * .012); if (v === 2) { e.chill = Math.max(e.chill || 0, 3); if (rnd() < .35) this.freeze(e, 1.5); } }); this.krossa(x, p.y, z, 1.4);
        if (tr.bjordb) for (let i = 1; i < 5; i++) this.later(i * .09, () => { const X = p.x + sx * (1.8 + i * 2.3), Z = p.z + cz * (1.8 + i * 2.3), Y = this.t.floor(X, y + 2, Z); this.fx(0, X, Y + .15, Z, 2.5, '#ffd9a0', .3); this.burst(X, Y + .3, Z, 9, '#a8845a', 6, { s: .26 }); play('slam', .12); this.each(X, Y, Z, 2, e => this.hit2(e, .55 * k, { kb: 5 })); });
      }]] }; return true;
    }
    if (p.form === 'varg') { // snabba bett som blöder. Vart fjärde är ett språng
      const last = n === 3, d = (last ? .46 : .28) / fast, rg = 2.7 * B, vv = gap < 11 && gap > 1.1 ? clamp((gap - .7) / (d * .46), 0, 26) : gap >= 11 ? 6 : 1; if (last && p.ground) p.vy = 4.4;
      p.act = { t: 0, d, fm: 1, k: 'bit', slow: .2, can: .76, next: last ? 0 : n + 1, dash: [sx * vv, cz * vv, .46], ev: [[.2, () => play('bite', .05)], [.46, () => {
        const fy = this.onAtk(last); if (fy) this.fyrv(p.x + sx * 2, p.y + 1, p.z + cz * 2); this.fx(3, p.x + sx * .5, p.y + .9, p.z + cz * .5, rg, '#eafff0', .16, { yaw: p.yaw, arc: .85, dir: n % 2 ? 1 : -1, tilt: n % 2 ? .5 : -.5, hog: 1 }); let i = 0; for (const e of [...this.en]) { if (e.dead || this.dTo(e) > rg || Math.abs(e.y - p.y) > 3) continue; const w = Math.atan2(e.x - p.x, e.z - p.z) - p.yaw, a = Math.abs(Math.atan2(S(w), C(w))); if (a > .95 && this.dTo(e) > .7) continue; this.dmg(e, (last ? 1.5 : .72) * k, { heavy: last, kb: last ? 6 : 1.5, melee: 1 }); this.bloda(e, k); if (v === 2) p.hp = Math.min(this.st.hp, p.hp + this.st.hp * .008); i++; } if (i) this.stop = Math.max(this.stop, last ? .06 : .03); this.krossa(p.x + sx * 1.6, p.y, p.z + cz * 1.6, 1);
      }]] }; return true;
    }
    // örnen: två kast med fjädrar och sedan ett dyk
    const last = n === 2, dyk = last && t && gap < 15, d = (dyk ? .56 : last ? .6 : .42) / fast, c = v === 1 ? '#ffe66a' : this.st.el ? this.elCol() : '#d8f4ff';
    if (!dyk) { p.act = { t: 0, d, fm: 1, k: 'fjad', slow: .75, can: .7, next: last ? 0 : n + 1, ev: [[.36, () => { play('shot', .03); const fy = this.onAtk(last), N = last ? 3 : 1; for (let i = -N; i <= N; i++) this.fire({ pow: .52 * k, sp: 34, geo: this.fjaderG(c), t, off: i * .13, home: i ? 0 : 3, col: c, sc: B, max: .8, noT: i ? 1 : 0, fyrv: i ? 0 : fy, traff: v === 1 && !i ? e => this.reakt(e, 'blixt', .5) : undefined }); }]] }; return true; }
    const vv = clamp((gap - .4) / (d * .5), 4, 38); p.inv = Math.max(p.inv, .32); play('glide', .1); p.act = { t: 0, d, fm: 1, k: 'dyk', slow: 0, can: .8, next: 0, dash: [sx * vv, cz * vv, .5], ev: [[.5, () => { const fy = this.onAtk(true), R = v === 2 ? 4 : 2.4; if (fy) this.fyrv(p.x + sx, p.y + 1, p.z + cz); this.fx(0, p.x + sx, p.y + .2, p.z + cz, R * 1.15, c, .35); this.burst(p.x + sx, p.y + .8, p.z + cz, 14, '#f4f7fb', 6, { s: .18, g: 4 }); play('slam', .1); this.each(p.x + sx, p.y, p.z + cz, R, e => { this.dmg(e, 2 * k, { heavy: 1, kb: 5, melee: 1, crit: 0 }); if (v === 1) this.hit2(e, .3, { el: 'blixt', cls: 'blixt' }); }); if (v === 1 && t && !t.dead) this.sky(t, .35); p.vy = 7.5; p.ground = false; if (tr.fjader) for (let i = 0; i < 8; i++) { const a = i * .785; this.fire({ pow: .3 * k, sp: 30, geo: this.fjaderG(c), off: a || .001, col: c, max: .4, noT: 1 }); } }]] }; return true;
  },
  bjornSlag(rg, arc, m, heavy, v) { const p = this.jag, n0 = p.combo || 0; this.swing(rg, arc, m, heavy); if (v === 1 && (p.combo || 0) > n0) { p.hp = Math.min(this.st.hp, p.hp + this.st.hp * .012); this.burst(p.x, p.y + 1.4, p.z, 3, '#ffc247', 2, { e: 1, g: 2 }); } },
  bloda(e, k = 1) { if (e.dead) return; const bl = 1 + (this.st.t.blod || 0) / 100; e.blodN = Math.min(5, (e.blodT > this.time ? e.blodN || 0 : 0) + 1); e.blodT = this.time + 3; e.blodD = this.st.atk * .035 * bl * k; if (e.blodR) return; e.blodR = 1; let n = 1; this.run((dt, T) => { if (e.dead || e.blodT < this.time) { e.blodR = 0; return true; } if (T > n * .5) { n++; this.dmg(e, 0, { dot: e.blodD * e.blodN }); this.burst(e.x, e.y + e.h * .5, e.z, 2, '#e8404a', 2, { s: .14 }); } }); },
};
