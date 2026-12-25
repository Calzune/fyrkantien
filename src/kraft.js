// Krafter, element, mästare och byten. Blandas in i Game (game.js).
import * as T from '../lib/three.js';
import { U, fxMat, beamMat, modelMat } from './gfx.js';
import { MODELS, propGeo, hero } from './models.js';
import { weaponGeo } from './vapen.js';
import { animate } from './anim.js';
import { play } from './audio.js';
import { input } from './input.js';
import { ELEM, MOD, MNAMN, KLOSS, UNIK } from './unika.js';
import { makeItem, makeUnik, heart, colOf, score, xpNeed, RARC, KIND } from './items.js';
const PI = Math.PI, rnd = Math.random, fl = Math.floor, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, num = c => typeof c === 'string' ? parseInt(c.slice(1), 16) : c;
const angD = (a, b) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; };
const ELS = ['eld', 'is', 'blixt', 'gift'], REGN = ['#ff6a6a', '#ffb04a', '#ffe66a', '#8fe06a', '#6ab8ff', '#c08aff'];

const JAMN = { krigare: 1, jagare: .8, magiker: 1.2, skurk: .78 };
export const Kraft = {
  // ---- märken på marken, hugg och blixtar ----
  fxStart() {
    const g = new T.PlaneGeometry(2, 2); g.rotateX(-PI / 2); this.fxp = []; this.sg = []; this.hj = []; this.kn = {};
    for (let i = 0; i < 26; i++) { const m = fxMat.clone(); for (const k in U) m.uniforms[k] = U[k]; const o = new T.Mesh(g, m); o.visible = false; o.rotation.order = 'YXZ'; this.scene.add(o); this.fxp.push({ m: o, on: 0, t: 0, T: 1 }); }
  },
  fx(form, x, y, z, r, col, time, o = {}) {
    if (this.egen && this.natNara && !o.f) this.utFx(['f', form, x, y, z, r, num(col), time, o.yaw || 0, o.arc || 0, o.dir || 0, o.tilt || 0, o.l || 0, o.a ?? 1, o.hog ? 1 : 0, o.mv ? o.mv[0] : 0, o.mv ? o.mv[1] : 0]);
    let q = this.fxp.find(q => !q.on); if (!q) { q = this.fxp.reduce((a, b) => a.t / a.T > b.t / b.T ? a : b); } const m = q.m, u = m.material.uniforms, c = num(col); q.on = 1; q.t = 0; q.T = time; q.f = o.f; q.mv = o.mv; q.x = x; q.y = y; q.z = z;
    m.visible = true; m.position.set(x, y, z); m.rotation.set(0, o.yaw || 0, o.tilt || 0); m.scale.set(r, 1, o.l || r); u.uForm.value = form; u.uT.value = 0; u.uFA.value = o.a ?? 1; u.uArc.value = o.arc || 1.2; u.uDir.value = o.dir || 1; u.uFCol.value.set((c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255);
    m.material.blending = form === 1 || form === 2 || form === 4 || form === 5 ? T.NormalBlending : T.AdditiveBlending; m.material.depthTest = form === 3 || form === 6 || !!o.hog; m.renderOrder = form === 3 ? 7 : 4; return q;
  },
  fxTick(dt) {
    for (const q of this.fxp) if (q.on) { q.t += dt; if (q.t >= q.T) { q.on = 0; q.m.visible = false; continue; } q.m.material.uniforms.uT.value = q.t / q.T; if (q.f) q.m.position.set(q.f.x + (q.fx || 0), q.f.y + (q.y - q.fy0 || 0), q.f.z); if (q.mv) q.m.position.set(q.x + q.mv[0] * q.t, q.y + (q.mv[2] ? q.mv[2](q.t) : 0), q.z + q.mv[1] * q.t); }
    for (let i = this.hj.length - 1; i >= 0; i--) { const h = this.hj[i]; h.t += dt; let end = false; this.egen = h.e; if (h.t > 0) end = h.fn(dt, h.t, h); this.egen = 0; if (end) { this.hj.splice(i, 1); if (h.m) this.scene.remove(h.m); if (h.end) h.end(); } }
  },
  later(s, fn) { this.hj.push({ t: -s, e: this.egen, fn: () => { fn(); return true; } }); },
  run(fn, m) { const h = { t: 0, fn, m, e: this.egen }; this.hj.push(h); return h; },
  clearFx() { for (const h of this.hj) if (h.m) this.scene.remove(h.m); this.hj.length = 0; for (const q of this.fxp) { q.on = 0; q.m.visible = false; } this.kn = {}; for (const m of this.klot || []) this.scene.remove(m); this.klot = null; },
  seg(ax, ay, az, bx, by, bz, w, c, t) { if (this.sg.length < 170) this.sg.push({ ax, ay, az, bx, by, bz, w, c: num(c), l: 0, t }); },
  bolt(ax, ay, az, bx, by, bz, c = '#ffe66a', w = .1) { if (this.egen && this.natNara && w > .05) this.utFx(['l', ax, ay, az, bx, by, bz, num(c), w]); const L = Math.hypot(bx - ax, by - ay, bz - az), n = Math.max(3, Math.min(14, L / 1.1 | 0)); let px = ax, py = ay, pz = az; for (let i = 1; i <= n; i++) { const u = i / n, j = i === n ? 0 : .45 + L * .012, x = lerp(ax, bx, u) + (rnd() - .5) * j * 2, y = lerp(ay, by, u) + (rnd() - .5) * j, z = lerp(az, bz, u) + (rnd() - .5) * j * 2; this.seg(px, py, pz, x, y, z, w * 1.9, c, .2 + rnd() * .1); this.seg(px, py, pz, x, y, z, w * .8, '#ffffff', .13); px = x; py = y; pz = z; } },
  each(x, y, z, r, f) { for (const e of [...this.en]) if (!e.dead && !e.sleep && Math.hypot(e.x - x, e.z - z) < r + e.r * .8 && Math.abs(e.y - y) < r + 2.5) f(e); },
  hit2(e, m, o) { this.dmg(e, m, { noT: 1, noM: 1, kb: 2, ...o }); },
  boom(x, y, z, r, mult, col, o = {}) { this.fx(0, x, y + .15, z, r * 1.12, col, .45); this.fx(6, x, y + .3, z, r * .9, '#ffffff', .16); this.burst(x, y + .5, z, o.n || 18, col, r * 1.7, { e: 1, s: .22, t: .6 }); play(o.snd || 'boom', .07); this.shake = Math.max(this.shake, o.shake || .28); this.each(x, y, z, r, e => this.hit2(e, mult, { kb: 6, heavy: 1, from: [x, z], ...o.hit })); },
  sky(e, mult) { const x = e.x, z = e.z, y = this.t.floor(e.x, e.y + 1, e.z); this.bolt(x + rnd() * 4 - 2, y + 17, z + rnd() * 4 - 2, x, y, z, '#ffe66a', .2); this.boom(x, y, z, 2.6, mult, '#ffe66a', { snd: 'zap', hit: { el: 'blixt' } }); },
  nearE(x, z, r, not) { let b = null, bd = r; for (const e of this.en) { if (e.dead || e.sleep || e === not || not && not.has && not.has(e)) continue; const d = Math.hypot(e.x - x, e.z - z) - e.r; if (d < bd) { bd = d; b = e; } } return b; },
  elCol() { const w = this.s.eq.vapen, st = this.st; if (st.k.regn !== undefined) return REGN[(this.kn.regn || 0) % 6]; if (st.el) return ELEM[st.el][1]; return ({ runa: '#a7b2ff', natt: '#a06cff', ur: '#ff8a7a', guld: '#ffe9a0', rot: '#a8e07a', horn: '#d8c8ff', bagge: '#ffd96a', sno: '#d8f0ff', ros: '#ffb0c8' })[w && w.look] || '#ffffff'; },

  // ---- skada ----
  dmg(e, mult, o = {}) {
    const p = this.jag, st = this.st, t = st.t; if (e.dead) return; if (e.sleep && !e.fj) this.bossWake(e); const stu0 = e.stun || 0;
    let d = st.atk * mult * (.92 + rnd() * .16) * (1 + Math.min(.4, (p.combo || 0) * .025)), crit = o.crit || !o.dot && !o.pet && rnd() * 100 < st.krit;
    if (p.hide > 0 && !o.noT && !o.pet) { d *= 2.5; crit = true; p.hide = 0; } if (p.bakh > 0 && !o.noT && !o.pet) { crit = true; p.bakh = 0; } if (crit) d *= 1.75 + st.kritd / 100;
    if (e.weak > 0) d *= 1.6; if (e.frys > 0) d *= st.set.sno >= 4 ? 2 : 1.3; if (e.hen > 0) d *= 1.4; if (p.big > 0) d *= 1.5; if (p.guldT > 0) d *= 1.2; if (p.mat > 0) d *= 1.5; if (p.vrede > 0) d *= 1.3; if (t.arg && p.hp < st.hp * .5) d *= 1 + t.arg / 100; if (t.lang && Math.hypot(e.x - p.x, e.z - p.z) > 10) d *= 1 + t.lang / 100; if (t.slut && e.hp < e.max * .3) d *= 1 + t.slut / 100; if (e.boss || e.mast) d *= 1 + st.jatte / 100; if (e.boss) d *= JAMN[this.s.cls]; // jämnar ut klasserna, två slår brett och två slår smalt
    if (o.pet) d = st.atk * mult * (1 + st.rav / 100); if (o.dot) d = o.dot; else d *= this.over(e.L)[0];
    d = Math.max(1, Math.round(d)); e.hp -= d; if (e.fj) this.natS(e).d += d; else if (this.nat) this.natHot(e, this.mig, d); e.flash = o.dot ? .35 : 1; e.barT = 5; e.agro = 1; if (e.st === 'idle' || e.st === 'home') { e.st = 'chase'; e.t = 0; }
    this.hud.num(e.x, e.y + e.h + 1.05, e.z, d, o.cls || (o.dot ? 'dot' : crit ? 'crit' : e.weak > 0 ? 'weak' : o.pet ? 'pet' : o.el || ''));
    if (!o.dot) {
      play(crit ? 'crit' : 'hit', .03); this.burst(e.x, e.y + e.h * .55, e.z, crit ? 12 : 6, e.col, crit ? 7 : 4.5); if (e.T.flee) this.pigHit(e);
      if (!o.pet) { p.combo = (p.combo || 0) + 1; p.comboT = 4; p.combat = 5; if (!o.noM) p.mp = Math.min(100, p.mp + (o.shot || o.melee ? 7 : 1.5) * (1 + st.mana / 100)); if (st.livstjuv || p.vrede > 0) p.hp = Math.min(st.hp, p.hp + d * (st.livstjuv + (p.vrede > 0 ? 6 : 0)) / 100); this.elem(e, mult, o); if (!o.noT) this.trig(e, mult, crit, o); }
      if (!e.boss) { const fx = o.from ? o.from[0] : p.x, fz = o.from ? o.from[1] : p.z, a = Math.atan2(e.x - fx, e.z - fz), k = (o.kb || 2) / (e.T.poise > 3 ? 4 : e.T.poise > 1 ? 1.6 : 1) / (e.mast ? 1.5 : 1); if (o.pull) { e.kx = -Math.sin(a) * o.pull; e.kz = -Math.cos(a) * o.pull; } else { e.kx = Math.sin(a) * k; e.kz = Math.cos(a) * k; } e.pz = (e.pz || 0) + (o.heavy ? 2.2 : 1); const poise = e.T.poise * (e.mast ? 2 : 1); if (o.stun) { e.stun = Math.max(e.stun || 0, o.stun * (e.T.elite || e.mast ? .6 : 1)); e.st = 'chase'; e.t = 0; } else if (e.pz >= poise * (e.st === 'wind' ? 2 : 1)) { e.pz = 0; if (e.st !== 'strike' && poise < 4) { e.stun = Math.max(e.stun || 0, .32); e.st = 'chase'; e.t = 0; } } if (e.fj) { const q = this.natS(e); q.kx = e.kx; q.kz = e.kz; if (e.stun > stu0) q.stun = e.stun; } }
    }
    if (e.hp <= 0) this.kill(e, o);
  },
  // För stark för dig: från fyra nivåer över biter du sämre och den slår hårdare. Så blir en jätte svår utan att någon port är stängd.
  over(L) { const d = L - (this.st.lyft || this.s.level) - 3; return d > 0 ? [Math.max(.3, 1 - .06 * d), 1 + .07 * d, Math.min(.92, .55 + .04 * d)] : [1, 1, .55]; },
  // Eld, is, blixt och gift. Poängen kommer från vapnet, kraftklossarna och färdigheterna.
  elem(e, mult, o) {
    const st = this.st, a = st.atk, k = Math.min(1.4, .5 + mult * .5) * (o.noT ? .5 : 1); let R = null; if (st.k.regn !== undefined && !o.noT) { R = ELS[(this.kn.regn = (this.kn.regn || 0) + 1) % 4]; } const n = q => (st[q] || 0) + (R === q ? 8 : 0) + (o.el === q ? 3 : 0);
    if (n('eld') || o.burn) { e.burn = 3; e.burnD = Math.max(e.burnD && e.burn > 0 ? e.burnD : 0, a * .04 * Math.max(n('eld'), o.burn ? 4 : 0)); }
    if (n('gift')) { e.giftN = Math.min(8, (e.giftN || 0) + 1); e.giftT = 4; e.giftD = a * .0065 * n('gift'); }
    if (n('is') || o.chill) { e.chill = 2.6; if (e.fj) this.natS(e).chill = 2.6; e.kyl = (e.kyl || 0) + (n('is') * 4.4 + (o.chill ? 18 : 0)) * k / (e.boss ? 3 : e.mast || e.T.elite ? 1.8 : 1); if (e.kyl >= 100) this.freeze(e, 1.9); }
    if (n('blixt') && rnd() < n('blixt') * .045 * k) this.chain(e, .5, 2);
  },
  freeze(e, t) { if (e.dead || e.hen > 0) return; e.kyl = 0; if (e.boss) { e.weak = Math.max(e.weak || 0, 1.8); if (e.fj) this.natS(e).weak = 1.8; this.hud.num(e.x, e.y + e.h * .7, e.z, 'Nerkyld!', 'is'); return; } e.frys = Math.max(e.frys || 0, t * (e.mast || e.T.elite ? .55 : 1)); if (e.fj) this.natS(e).frys = e.frys; e.st = 'chase'; e.t = 0; play('frys', .08); this.burst(e.x, e.y + e.h * .5, e.z, 10, '#d8f6ff', 3, { e: 1, s: .2 }); this.fx(5, e.x, e.y + .1, e.z, 1.2 + e.r, '#9fe4ff', .9); },
  chain(e, m, n) { const seen = new Set([e]); let a = e, any = 0; for (let i = 0; i < n; i++) { const q = this.nearE(a.x, a.z, 8, seen); if (!q) break; seen.add(q); this.bolt(a.x, a.y + a.h * .6, a.z, q.x, q.y + q.h * .6, q.z); a = q; any = 1; this.hit2(q, m, { el: 'blixt', cls: 'blixt' }); } if (!any && !e.dead) { this.bolt(e.x + 1, e.y + e.h + 1.6, e.z, e.x, e.y + e.h * .5, e.z, '#ffe66a', .07); this.dmg(e, 0, { dot: this.st.atk * .3, cls: 'blixt' }); } play('zap', .06); },
  // Det som pågår i kroppen på ett monster. Sant = monstret kan inte göra något.
  sjuk(e, dt) {
    if (e.brinN > 0) { e.brinN -= dt; if (!(e.burn > 0) && rnd() < dt * 14) this.burst(e.x, e.y + e.h * .5, e.z, 1, '#ffb04a', 1, { g: -4, e: 1, w: e.r * 2 }); } if (e.giftV > 0) { e.giftV -= dt; if (!(e.giftT > 0) && rnd() < dt * 8) this.burst(e.x, e.y + e.h * .6, e.z, 1, '#a4e84a', .8, { g: -2, e: 1, w: e.r * 2, s: .13 }); }
    if (e.burn > 0 || e.giftT > 0) { e.bt = (e.bt || .5) - dt; if (e.burn > 0) { e.burn -= dt; if (rnd() < dt * 14) this.burst(e.x, e.y + e.h * .5, e.z, 1, rnd() < .5 ? '#ff9a3c' : '#ffd34d', 1, { g: -4, e: 1, w: e.r * 2 }); } if (e.giftT > 0) { e.giftT -= dt; if (rnd() < dt * 8) this.burst(e.x, e.y + e.h * .6, e.z, 1, '#a4e84a', .8, { g: -2, e: 1, w: e.r * 2, s: .13 }); if (e.giftT <= 0) e.giftN = 0; } if (e.bt <= 0) { e.bt = .5; if (e.burn > 0) this.dmg(e, 0, { dot: e.burnD, cls: 'eld' }); if (!e.dead && e.giftT > 0) this.dmg(e, 0, { dot: e.giftD * e.giftN, cls: 'gift' }); if (e.dead) return true; } }
    e.chill = Math.max(0, (e.chill || 0) - dt); e.kyl = Math.max(0, (e.kyl || 0) - dt * 7); e.stun = Math.max(0, (e.stun || 0) - dt); e.weak = Math.max(0, (e.weak || 0) - dt);
    const m = e.mast && e.mods[0], c = m && num(MOD[m][1]), t = e.a.tint; if (e.frys > 0) t.set(.72, .92, 1, .95); else if (e.chill > 0) t.set(.55, .85, 1, .4); else if (e.giftT > 0) t.set(.5, .85, .25, .32); else if (m) t.set((c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255, .22 + .1 * Math.sin(this.time * 5)); else t.w = 0;
    if (e.hen > 0) { e.hen -= dt; e.ht = (e.ht || 0) - dt; if (e.ht <= 0) { e.ht = .3 + rnd() * .5; e.hy = Math.atan2(e.x - this.p.x, e.z - this.p.z) + (rnd() - .5) * 2.4; if (rnd() < .3) play('hona', .3); } e.vx = Math.sin(e.hy) * 5; e.vz = Math.cos(e.hy) * 5; e.vy -= 27 * dt; if (e.ground && rnd() < dt * 3) e.vy = 6; if (!e.fj) this.move(e, dt); const r = e.hm.root; r.position.set(e.x, e.y - e.lift, e.z); e.yaw += angD(e.yaw, e.hy) * dt * 12; r.rotation.y = e.yaw; animate(e.hm, { speed: 7 }, dt); if (e.hen <= 0) this.unhen(e); return true; }
    if (e.frys > 0) { e.frys -= dt; e.kx = e.kz = 0; e.vy -= 27 * dt; e.vx = e.vz = 0; if (!e.fj) this.move(e, dt); e.a.root.position.set(e.x, e.y, e.z); e.a.root.rotation.y = e.yaw; if (e.frys <= 0) { this.burst(e.x, e.y + e.h * .5, e.z, 14, '#d8f6ff', 5, { e: 1, s: .2 }); play('kross', .1); } return true; }
    return false;
  },
  henit(e, t, nat) { if (e.dead || e.hen > 0 || e.T.flee) return; if (e.boss) { this.hud.num(e.x, e.y + e.h, e.z, 'Kack?', 'perf'); return; } e.hen = t * (e.mast ? .6 : 1); if (e.fj && !nat) this.natS(e).hen = e.hen; e.frys = 0; e.st = 'chase'; e.t = 0; e.hy = rnd() * 6; e.hm = MODELS.hona(); this.scene.add(e.hm.root); e.a.root.visible = false; play('hona'); this.burst(e.x, e.y + .8, e.z, 20, '#ffffff', 4, { s: .24 }); this.hud.num(e.x, e.y + e.h + .6, e.z, 'Kack!', 'perf'); },
  unhen(e) { e.hen = 0; if (e.hm) { this.scene.remove(e.hm.root); e.hm = null; } e.a.root.visible = true; this.burst(e.x, e.y + .8, e.z, 12, '#ffffff', 4); },

  // ---- vapnens krafter ----
  nth(k, n) { this.kn[k] = (this.kn[k] || 0) + 1; if (this.kn[k] >= n) { this.kn[k] = 0; return true; } return false; },
  trig(e, mult, crit, o) { // vid varje riktig träff
    const K = this.st.k, p = this.p, has = k => K[k] !== undefined, B = r => 1 + (r > 4 ? .3 : 0);
    if (has('aska') && this.nth('aska', 5)) this.sky(e, 1.25 * B(K.aska));
    if (has('svart') && this.nth('svart', 12)) this.hole(e.x, this.t.floor(e.x, e.y + 1, e.z), e.z, B(K.svart));
    if (has('rotter') && this.nth('rotter', 6)) this.roots2(e, 1.2 * B(K.rotter));
    if (has('frost') && this.nth('frost', 7)) this.icicle(e, 1.15 * B(K.frost));
    if (has('virvel') && this.nth('virvel', 8)) this.tornado(e.x, e.y, e.z, B(K.virvel));
    if (has('sol')) { if (this.nth('sol', 14)) { this.boom(p.x, p.y, p.z, 7.5, 2.3 * B(K.sol), '#ffe27a', { n: 60, shake: .5, snd: 'slam' }); this.fx(0, p.x, p.y + 1.2, p.z, 7, '#fff6c8', .6, { hog: 1 }); } else if (this.kn.sol > 7) this.burst(p.x, p.y + 2.6, p.z, 1, '#ffe27a', .5, { e: 1, g: -1, s: .2 }); }
    if (has('eko')) this.later(.5, () => { if (!e.dead) { this.fx(3, e.x, e.y + e.h * .5, e.z, 1.7, '#c8ccff', .25, { yaw: rnd() * 6, arc: 1.4 }); this.hit2(e, mult * .4 * B(K.eko), { kb: 1 }); } });
    if (has('honor') && rnd() < .085) this.henit(e, 5);
    if (has('box') && rnd() < .145 && !e.dead) { play('smock'); this.hud.num(e.x, e.y + e.h + .8, e.z, 'Smock!', 'perf'); this.hit2(e, .9, { kb: 24, stun: 1.1 }); this.stop = Math.max(this.stop, .08); }
    if (crit && has('stjarn') && !(p.stjT > this.time)) { p.stjT = this.time + .8; this.star(e, 1.6 * B(K.stjarn)); }
    if (crit && has('mynt') && !(p.myT > this.time)) { p.myT = this.time + .3; this.dropC('mynt', e.x, e.y + e.h, e.z, 1 + (e.L >> 2)); }
    if (has('jatte') && !(p.big > 0) && this.nth('jatte', 10)) { p.big = 6; play('level'); this.hud.num(p.x, p.y + 3, p.z, 'JÄTTE!', 'crit'); this.fx(0, p.x, p.y + .1, p.z, 5, '#ffd34d', .5); }
  },
  onAtk(last) { // vid varje attack, även om den missar
    const K = this.st.k, p = this.p, t = this.st.t; if (K.vag !== undefined && this.nth('vag', 3)) this.wave('#ff9a3c', 1.05, 'eld'); else if (last && t.stot) this.wave('#e8e2d0', .7);
    if (this.kn.horn) { this.kn.horn = 0; const x = p.x + Math.sin(p.yaw) * 4, z = p.z + Math.cos(p.yaw) * 4; this.fx(3, p.x, p.y + .9, p.z, 7, '#ffd96a', .4, { yaw: p.yaw, arc: .8 }); this.boom(x, p.y, z, 4.2, 1.9, '#ffd96a', { hit: { kb: 16, stun: 1 } }); }
    return K.fyrv !== undefined && this.nth('fyrv', 4);
  },
  onSkill(fromS1) { const K = this.st.k; if (K.horn !== undefined) this.kn.horn = 1; },
  onRoll() {
    const K = this.st.k, p = this.p, t = this.st.t; if (K.nova !== undefined && !(p.novT > this.time)) { p.novT = this.time + 3; this.fx(5, p.x, p.y + .1, p.z, 5, '#9fe4ff', 1); play('frys'); this.each(p.x, p.y, p.z, 5, e => { this.hit2(e, .6, { el: 'is' }); this.freeze(e, 1.6); }); }
    if (K.raket !== undefined) for (let i = 0; i < 4; i++) this.later(i * .1 + .02, () => this.fire2(p.x, this.t.floor(p.x, p.y + .5, p.z), p.z, 1.7, 2.6, .28));
    if (t.kast) for (let i = 0; i < t.kast; i++) { const a = p.yaw + (i / t.kast) * 6.28; this.fire({ pow: .55, sp: 26, geo: propGeo.stjarna(), off: a - p.yaw + .001, col: '#d3dde8', max: .5, snurr: 1, noT: 1 }); } if (t.bakh) p.bakh = 2.5;
  },
  onPerfect(e) { const st = this.st, p = this.p; if (st.t.anda) this.heal(Math.round(st.hp * st.t.anda / 100)); if (st.set.ask >= 4) { let i = 0; this.each(p.x, p.y, p.z, 9, q => { if (i++ < 6) this.sky(q, 1); }); } },
  onHurt(e, d) { const K = this.st.k, p = this.p; if (K.igel !== undefined && !(p.igT > this.time)) { p.igT = this.time + .5; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; this.seg(p.x + Math.sin(a) * .5, p.y + 1, p.z + Math.cos(a) * .5, p.x + Math.sin(a) * 4, p.y + .8, p.z + Math.cos(a) * 4, .1, '#e8d2a0', .22); } this.each(p.x, p.y, p.z, 4.2, q => this.hit2(q, 1.1, { kb: 7 })); play('shot'); } if (p.sten > 0) this.boom(p.x, p.y, p.z, 4.5, .9, '#c8ccd4', { snd: 'slam' }); if (e && this.st.t.stadig && !e.boss) { e.stun = Math.max(e.stun || 0, .7); } if (this.kn.jatte) this.kn.jatte = 0; },
  wave(col, m, el) { const p = this.p, y0 = p.y, a = p.yaw, sx = Math.sin(a), cz = Math.cos(a), seen = new Set(); let x = p.x + sx, z = p.z + cz; play('cast', .1); const q = this.fx(3, p.x - sx * .8, y0 + .75, p.z - cz * .8, 2.7, col, 1, { yaw: a, arc: 1.05, mv: [sx * 17, cz * 17] }); this.run((dt, t) => { x += sx * 17 * dt; z += cz * 17 * dt; if (q.on) q.m.material.uniforms.uT.value = .5 + .3 * t; if (el && rnd() < dt * 40) this.burst(x + (rnd() - .5) * 2.4, y0 + .4, z + (rnd() - .5) * 2.4, 1, col, 1, { e: 1, g: -3 }); for (const e of [...this.en]) if (!e.dead && !seen.has(e) && Math.hypot(e.x - x, e.z - z) < 1.7 + e.r && Math.abs(e.y - y0) < 3) { seen.add(e); this.hit2(e, m, { el, kb: 5 }); } return t > .8 || this.t.voxel(fl(x), fl(y0 + 1.2), fl(z)) > 0 && (q.t = q.T, true); }); },
  hole(x, y, z, b = 1) { play('hal'); this.fx(1, x, y + .25, z, 4.6, '#a06cff', 2.6); this.fx(1, x, y + 1.6, z, 2.2, '#e0ccff', 2.6, { hog: 1 }); let n = 0; this.run((dt, t) => { this.each(x, y, z, 7, e => { if (e.boss) return; const dx = x - e.x, dz = z - e.z, l = Math.hypot(dx, dz) || 1, k = e.mast || e.T.elite ? 4 : 9; e.kx = dx / l * k * Math.min(1, l); e.kz = dz / l * k * Math.min(1, l); if (e.fj) { const q = this.natS(e); q.kx = e.kx; q.kz = e.kz; } }); if (rnd() < dt * 26) { const a = rnd() * 6.28; this.burst(x + Math.sin(a) * 4.4, y + .5 + rnd(), z + Math.cos(a) * 4.4, 1, '#c8a8ff', .2, { g: 0, up: 0, e: 1, t: .4 }); } if (t > n * .35) { n++; this.each(x, y, z, 4.6, e => this.hit2(e, .16 * b, { kb: 0, pull: 3 })); } if (t > 2.4) { this.boom(x, y, z, 4.6, 1.3 * b, '#a06cff'); return true; } }); },
  roots2(e, m) { const x = e.x, z = e.z, y = this.t.floor(e.x, e.y + 1, e.z); play('boom', .1); for (let i = 0; i < 5; i++) { const a = i * 1.26 + rnd(), q = i ? 1.4 : 0, r = this.mesh(propGeo.rot(), x + Math.sin(a) * q, y - 3, z + Math.cos(a) * q, a); r.scale.setScalar(.75); (this.roots = this.roots || []).push({ m: r, t: -i * .03, y }); } this.burst(x, y + .3, z, 12, '#8a6a48', 5); this.each(x, y, z, 2.6, q => this.hit2(q, m, { stun: .7, kb: 1 })); },
  icicle(e, m) { const h = this.mesh(propGeo.istapp(), e.x, e.y + 13, e.z); h.scale.setScalar(1.7); this.run((dt, t) => { const k = Math.min(1, t / .32), y = this.t.floor(e.x, e.y + 1, e.z); h.position.set(e.x, lerp(y + 13, y, k * k), e.z); if (k < 1) return; this.fx(5, e.x, y + .1, e.z, 3, '#9fe4ff', .9); this.burst(e.x, y + .6, e.z, 20, '#d8f6ff', 7, { e: 1, s: .22 }); play('kross'); this.each(e.x, y, e.z, 2.7, q => { this.hit2(q, m, { el: 'is' }); q.kyl = (q.kyl || 0) + 32 / (q.boss ? 3 : 1); if (q.kyl >= 100) this.freeze(q, 1.9); }); return true; }, h); },
  star(e, m) { const h = this.mesh(propGeo.stjarna(), 0, 0, 0); h.scale.setScalar(3); this.run((dt, t) => { const k = Math.min(1, t / .42), y = this.t.floor(e.x, e.y + 1, e.z); h.position.set(e.x - 5 * (1 - k), lerp(y + 15, y + .5, k), e.z - 3 * (1 - k)); h.rotation.z = t * 14; if (rnd() < .7) this.burst(h.position.x, h.position.y, h.position.z, 1, '#ffe66a', .6, { e: 1, g: -1, s: .2 }); if (k < 1) return; this.boom(e.x, y, e.z, 3, m, '#ffd34d'); return true; }, h); },
  tornado(x, y, z, b = 1) { let n = 0, f = [0, 1, 2, 3].map(i => this.fx(1, x, y + .3 + i * .8, z, 1.1 + i * .45, '#d8f4ee', 4.4, { hog: 1, a: .8 })); play('glide'); this.run((dt, t) => { const e = this.nearE(x, z, 14); if (e) { const d = Math.hypot(e.x - x, e.z - z) || 1; x += (e.x - x) / d * 5 * dt * Math.min(1, d); z += (e.z - z) / d * 5 * dt * Math.min(1, d); } y = this.t.floor(x, y + 2, z); f.forEach((q, i) => { if (q.on) q.m.position.set(x + Math.sin(t * 7 + i) * .22 * i, y + .3 + i * .8, z + Math.cos(t * 7 + i) * .22 * i); }); if (rnd() < dt * 24) { const a = rnd() * 6.28; this.burst(x + Math.sin(a) * 1.4, y + rnd() * 3, z + Math.cos(a) * 1.4, 1, '#eafff8', 1.5, { g: -5, e: 1, s: .13 }); } if (t > n * .4) { n++; this.each(x, y, z, 2.3, q => this.hit2(q, .19 * b, { kb: 0, pull: 4 })); } return t > 4.4; }); },
  fire2(x, y, z, r, time, m) { this.fx(4, x, y + .08, z, r, '#ff7a2c', time); let n = 1; this.run((dt, t) => { if (rnd() < dt * 12) this.burst(x + (rnd() - .5) * r, y + .2, z + (rnd() - .5) * r, 1, '#ffb04a', .6, { g: -5, e: 1 }); if (t > n * .4) { n++; this.each(x, y, z, r, e => this.hit2(e, m, { burn: 1, kb: 0, el: 'eld' })); } return t > time; }); },
  pool(x, y, z, r, time, m) { this.fx(2, x, y + .07, z, r, '#8fe03c', time); let n = 1; this.run((dt, t) => { if (rnd() < dt * 7) this.burst(x + (rnd() - .5) * r, y + .1, z + (rnd() - .5) * r, 1, '#c8ff7a', .4, { g: -2, e: 1, s: .15 }); if (t > n * .45) { n++; this.each(x, y, z, r, e => this.hit2(e, m, { kb: 0, el: 'gift' })); } return t > time; }); },
  wasps(x, y, z, n, b = 1) { play('surr'); for (let i = 0; i < n; i++) { const w = this.mesh(propGeo.geting(), x, y + 1.2, z); let px = x, py = y + 1.2, pz = z, vx = (rnd() - .5) * 8, vy = 5, vz = (rnd() - .5) * 8, cd = .3, st = 4; this.run((dt, t) => { const e = this.nearE(px, pz, 18), p = this.p, gx = e ? e.x : p.x + Math.sin(t * 3 + i * 2) * 2, gy = e ? e.y + e.h * .6 : p.y + 2.2, gz = e ? e.z : p.z + Math.cos(t * 3 + i * 2) * 2, k = 1 - Math.exp(-dt * 5), l = Math.hypot(gx - px, gy - py, gz - pz) || 1, v = Math.min(14, l * 6 + 3); vx = lerp(vx, (gx - px) / l * v, k); vy = lerp(vy, (gy - py) / l * v, k); vz = lerp(vz, (gz - pz) / l * v, k); px += vx * dt; py += vy * dt + Math.sin(t * 22 + i) * .02; pz += vz * dt; w.position.set(px, py, pz); w.rotation.y = Math.atan2(vx, vz); cd -= dt; if (e && cd <= 0 && l < e.r + 1) { cd = .5; st--; this.hit2(e, .34 * b, { kb: .5 }); vy = 4; } return t > 7 || st <= 0; }, w); } },
  // Vänner för en stund: spöken, spökrävar, skuggkloner
  ally(a, o) { const p = this.p, an = rnd() * 6; let x = o.x ?? p.x + Math.sin(an) * 1.6, z = o.z ?? p.z + Math.cos(an) * 1.6, y = this.t.floor(x, p.y + 2, z), yaw = p.yaw, cd = .2, atk = 0; const S = {}; this.scene.add(a.root); a.tint.set(...(o.tint || [.55, .85, 1, .62])); this.burst(x, y + .8, z, 12, '#bfeeff', 3, { e: 1, g: -1 }); this.run((dt, t) => { const e = this.nearE(x, z, 17), gx = e ? e.x : p.x - Math.sin(p.yaw + o.i) * 2.2, gz = e ? e.z : p.z - Math.cos(p.yaw + o.i) * 2.2, d = Math.hypot(gx - x, gz - z), stop = e ? e.r + .9 : 1; let v = 0; if (d > stop) { v = Math.min(o.sp || 10, d * 4); x += (gx - x) / d * v * dt; z += (gz - z) / d * v * dt; } if (d > .3) yaw += angD(yaw, Math.atan2(gx - x, gz - z)) * (1 - Math.exp(-dt * 12)); y = lerp(y, this.t.floor(x, y + 2.2, z), 1 - Math.exp(-dt * 14)); if (Math.hypot(x - p.x, z - p.z) > 26) { x = p.x; z = p.z; y = p.y; } cd -= dt; atk = Math.max(0, atk - dt * 3); if (e && d < stop + 1 && cd <= 0) { cd = o.cd || .8; atk = 1; this.hit2(e, o.m || .45, { kb: 2 }); } S.speed = v; if (a.kind === 'quad') S.bite = atk; else if (a.p.weapon) S.atk = atk > 0 ? { k: 'h1', t: 1 - atk } : null; else S.hit = atk > 0 ? 1.01 - atk : 0; a.root.position.set(x, y, z); a.root.rotation.y = yaw; a.shade = this.shV ?? 1; animate(a, S, dt); if (t > o.t) { this.burst(x, y + .8, z, 12, '#bfeeff', 3, { e: 1, g: -1 }); return true; } }, a.root); },
  // Det som alltid snurrar: klot, glöd från vapnet, tid kvar på kraften
  powTick(dt) {
    const p = this.p, st = this.st, K = st.k; for (const k of ['big', 'guldT', 'mat', 'vrede', 'sten', 'bakh', 'cdU']) p[k] = Math.max(0, (p[k] || 0) - dt);
    const want = p.big > 0 ? 1.75 : 1; p.sc = lerp(p.sc || 1, want, 1 - Math.exp(-dt * 9)); this.a.root.scale.setScalar(p.sc);
    if (K.klot !== undefined) { if (!this.klot) { this.klot = [0, 1, 2, 3].map(i => this.mesh(propGeo.kula(['#ff9ad8', '#8fe8ff', '#ffe66a', '#b9f08a'][i]), 0, 0, 0)); } this.klot.forEach((m, i) => { const a = this.time * 3.1 + i * PI / 2, r = 2.5 + Math.sin(this.time * 1.7) * .3, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r, y = p.y + 1; m.visible = !p.dead; m.position.set(x, y, z); m.scale.setScalar(1.15); m.rotation.y = a; for (const e of [...this.en]) if (!e.dead && !e.sleep && Math.hypot(e.x - x, e.z - z) < e.r + .5 && Math.abs(e.y + e.h / 2 - y) < e.h / 2 + .9 && !(e.klT > this.time)) { e.klT = this.time + .5; this.hit2(e, .42, { kb: 3 }); } }); } else if (this.klot) { this.klot.forEach(m => this.scene.remove(m)); this.klot = null; }
    // Vapnet glöder och droppar
    const w = this.s.eq.vapen, hot = st.el || w && (w.u || w.r > 3); if (hot && !p.dead && !this.riding) { this.gl0 = (this.gl0 || 0) - dt * (w.r > 3 || w.u ? 15 : 7); if (this.gl0 < 0) { this.gl0 += 1; const bow = w.kind === 'bage', h = bow ? this.a.p.off : this.a.p.weapon, u = rnd(); this.v3.set(0, bow ? (u - .5) * 2 : w.kind === 'dolk' ? .2 + u * .8 : w.kind === 'stav' ? 1.1 + u * .7 : .4 + u * 1.7, bow ? .1 : 0); h.localToWorld(this.v3); const v = this.v3, el = K.regn !== undefined ? null : st.el, c = el ? ELEM[el][1 + (rnd() < .4)] : this.elCol(); if (this.pd.length < this.PN - 60) this.pd.push({ x: v.x, y: v.y, z: v.z, vx: (rnd() - .5) * .6, vy: el === 'eld' ? 1.3 : el === 'gift' || el === 'is' ? -.4 : .3, vz: (rnd() - .5) * .6, g: el === 'eld' ? -2 : el === 'gift' ? 5 : el === 'is' ? 1.5 : 0, l: 0, t: .45 + rnd() * .3, s: .1 + rnd() * .07, c: num(c), e: 1, r: rnd() * 6 }); if (el === 'blixt' && rnd() < .3) this.bolt(v.x, v.y, v.z, v.x + (rnd() - .5) * .9, v.y + (rnd() - .5) * .9, v.z + (rnd() - .5) * .9, '#ffe66a', .03); } }
    if (p.vrede > 0 && rnd() < dt * 20) this.burst(p.x, p.y + 1, p.z, 1, '#ff5a4a', 1.4, { e: 1, g: -4, w: 1 });
  },

  // ---- ultimata förmågor ----
  ult() {
    const p = this.p, s = this.s, st = this.st, i = st.t.ult; if (i === undefined) { play('no'); return; } if (p.cdU > 0) { play('no'); return; } p.cdU = 50 * (1 - Math.min(50, st.kd) / 100); p.cdUm = p.cdU; p.combat = 5; const t = this.target, k = s.cls + i; play('ult'); this.fx(0, p.x, p.y + .1, p.z, 6, '#ffffff', .6); this.shake = .35; this.onSkill();
    if (k === 'krigare0') p.vrede = 10; else if (k === 'krigare1') p.sten = 8;
    else if (k === 'jagare0') { const x0 = t ? t.x : p.x + Math.sin(p.yaw) * 9, z0 = t ? t.z : p.z + Math.cos(p.yaw) * 9; let n = 0; this.run((dt, T1) => { while (T1 > n * .055) { n++; const q = t && !t.dead ? t : { x: x0, z: z0, y: p.y }, a = rnd() * 6.28, r = Math.sqrt(rnd()) * 6, x = q.x + Math.sin(a) * r, z = q.z + Math.cos(a) * r, y = this.t.floor(x, q.y + 4, z), m = this.mesh(propGeo.pil('#ffcf4a'), x, y + 14, z); m.rotation.x = PI / 2; this.run((d2, t2) => { m.position.y = y + 14 - t2 * 48; if (m.position.y > y + .3) return; this.burst(x, y + .2, z, 3, '#ffe9b0', 3); this.each(x, y, z, 1.5, e => this.hit2(e, .42, { kb: 1 })); if (n % 4 === 0) play('hit', .05); return true; }, m); } return T1 > 5; }); }
    else if (k === 'jagare1') for (let i2 = 0; i2 < 3; i2++) this.ally(MODELS.rav(), { t: 12, m: .6, cd: .65, sp: 12, i: i2 * 2.1 });
    else if (k === 'magiker0') { let n = 0; this.run((dt, T1) => { while (T1 > n * .3) { n++; const e = this.nearE(p.x + (rnd() - .5) * 12, p.z + (rnd() - .5) * 12, 16), a = rnd() * 6.28, r = 3 + rnd() * 7, x = e ? e.x : p.x + Math.sin(a) * r, z = e ? e.z : p.z + Math.cos(a) * r, y = this.t.floor(x, (e ? e.y : p.y) + 3, z), m = this.mesh(propGeo.kula(this.shotCol()), x - 4, y + 15, z - 3); m.scale.setScalar(3.6); this.run((d2, t2) => { const u = Math.min(1, t2 / .55); m.position.set(x - 4 * (1 - u), lerp(y + 15, y, u * u), z - 3 * (1 - u)); if (u < 1) return; this.boom(x, y, z, 3.4, 1.15, this.shotCol(), { hit: { burn: 1 } }); return true; }, m); } return T1 > 5; }); }
    else if (k === 'magiker1') { this.fx(5, p.x, p.y + .12, p.z, 14, '#9fe4ff', 1.6); this.fx(0, p.x, p.y + .6, p.z, 14, '#d8f6ff', .7); play('frys', 0); this.each(p.x, p.y, p.z, 14, e => { this.hit2(e, 1.8, { el: 'is' }); this.freeze(e, 4); }); }
    else if (k === 'skurk0') { const seen = new Set(); let n = 0, x0 = p.x, z0 = p.z, y0 = p.y; p.inv = 2.4; this.run((dt, T1) => { if (T1 < n * .14) return; n++; let e = this.nearE(p.x, p.z, 14, seen); if (!e) { seen.clear(); e = this.nearE(p.x, p.z, 14); } if (!e || n > 10) { p.inv = .6; return true; } seen.add(e); const a = rnd() * 6.28, x = e.x + Math.sin(a) * (e.r + .9), z = e.z + Math.cos(a) * (e.r + .9), y = this.t.floor(x, e.y + 1.6, z); this.seg(p.x, p.y + 1, p.z, x, y + 1, z, .14, '#c8a8ff', .25); if (!this.hits(x, y, z, p.r, p.h)) { p.x = x; p.z = z; p.y = y; p.lift = 0; } p.yaw = Math.atan2(e.x - p.x, e.z - p.z); p.act = { t: 0, d: .3, k: n % 2 ? 'h1' : 'h2', slow: 0, ev: [] }; this.fx(3, p.x, p.y + 1, p.z, 2.6, '#c8a8ff', .22, { yaw: p.yaw, dir: n % 2 ? 1 : -1 }); this.dmg(e, 1.15, { crit: 1, kb: 1 }); }); }
    else for (let i2 = 0; i2 < 2; i2++) { const a = hero(this.heroOpt()); a.p.glider.visible = false; this.ally(a, { t: 12, m: .75, cd: .6, sp: 11, i: i2 * 3, tint: [.16, .12, .3, 1.15] }); }
  },

  // ---- när något dör ----
  // o.nat: ägaren har meddelat att det är dött. o.av: vem som gjorde det, om det var en kompis
  kill(e, o = {}) { const q = this.p; this.p = this.jag; try { this.kill0(e, o); } finally { this.p = q; } },
  kill0(e, o) {
    if (e.fj && !o.nat) { e.hp = Math.max(1, e.hp); return; } if (e.dead) return; if (e.hen > 0) this.unhen(e); if (!o.nat && this.dor(e)) return; if (this.nat && !o.nat) this.natDod(e, o.av); const min = !o.av || o.av === this.mig, eg0 = this.egen; if (this.nat && !e.boss && Math.hypot(e.x - this.p.x, e.z - this.p.z) > 75) { e.dead = .001; e.hp = 0; return; } this.egen = 0; if (o.nat && e.T.bang && !e.smallt) this.later(.01, () => this.small(e)); e.dead = .001; e.hp = 0; const s = this.s, st = this.st, p = this.p, K = st.k; play('die'); this.burst(e.x, e.y + e.h * .5, e.z, e.boss ? 120 : 20, e.col, e.boss ? 14 : 6, { s: e.boss ? .5 : .2, t: e.boss ? 1.6 : .7, w: e.r * 2 });
    const L = e.L, k = clamp(1 + (L - s.level) * .12, .25, 1.6); this.xp(this.natXp(Math.round(this.eXp(L) * e.T.xp * k * (e.mast ? 3 + e.mast : 1)))); if (this.lock === e) this.lock = null;
    if (e.boss) { this.bossDead(e); this.egen = eg0; return; }
    if (min) { this.egen = this.nat ? 1 : 0; this.dodKraft(e, st, K, p); this.egen = 0; }
    if (e.mods) this.modDead(e); this.lootFrom(e); s.kills = (s.kills || 0) + 1; this.uppHand('dod', e);
    if (s.quest === 2) { s.qn++; if (s.qn >= 5) this.setQuest(3); else this.hud.quest(this); } this.egen = eg0;
  },
  dodKraft(e, st, K, p) { // krafter som vaknar när just du fäller något
    if (e.frys > 0 || e.chill > 0 && e.kyl > 60) { this.burst(e.x, e.y + e.h * .5, e.z, 26, '#d8f6ff', 8, { e: 1, s: .26 }); play('kross'); if (st.set.sno >= 4) { this.fx(5, e.x, e.y + .1, e.z, 3.6, '#9fe4ff', .8); const x = e.x, y = e.y, z = e.z; this.later(.05, () => this.each(x, y, z, 3.6, q => this.hit2(q, .8, { el: 'is' }))); } }
    if (st.set.stubb >= 4 && e.burn > 0) { const { x, y, z } = e; this.later(.08, () => this.boom(x, y, z, 3.6, .95, '#ff7a2c', { hit: { burn: 1 } })); }
    if (K.svarm !== undefined) this.wasps(e.x, e.y, e.z, 3); if (K.pol !== undefined) this.pool(e.x, this.t.floor(e.x, e.y + 1, e.z), e.z, 2.9, 5, .3); if (K.spok !== undefined && !e.T.flee && (this.spk = (this.spk || 0) < this.time ? this.time : this.spk) < this.time + 14) { this.spk += 5; const a = MODELS[e.type](e.b); this.ally(a, { t: 8, m: .5, x: e.x, z: e.z, i: 1 }); }
  },
  // ---- byten ----
  lootFrom(e) {
    const s = this.s, st = this.st, L = this.natL(e.L), x = e.x, y = e.y + .8, z = e.z, gm = 1 + (st.guld + (st.k.magnet !== undefined ? 25 : 0)) / 100, coins = (n, v) => { for (let i = 0; i < n; i++) this.dropC('mynt', x, y, z, Math.ceil(v * (.6 + rnd() * .8) * gm)); };
    if (e.T.flee) { coins(16, (4 + L) * 2.2); const it = makeItem(L, s.cls, { s, luck: 7 }); this.drop(it, x, y, z); this.dropB(x, y, z); this.hud.banner('Grisen sprack!', 'Alla mynt du kan bära'); return; }
    if (e.T.elite || e.mast) coins(3 + (rnd() * 3 | 0), 2 + L); else if (rnd() < .5) coins(1 + (rnd() * 2 | 0), (2 + L) * 2);
    // Byten ska kännas: vanliga monster lämnar sällan något, men då är det oftare värt att plocka upp
    if (rnd() < .08) this.dropC('hjarta', x, y, z); if (rnd() < .05 && s.pot < 5) this.dropC('dryck', x, y, z);
    const k = s.kills || 0, first = k === 1 || k === 3, IL = Math.max(1, L);
    if (first) this.drop(makeItem(IL, s.cls, { slot: k === 1 ? 'vapen' : 'rustning', r: 1 }), x, y, z);
    else if (e.mast) { if (e.mast > 1 || rnd() < .4) this.drop(makeItem(IL + 1, s.cls, { s, luck: e.mast > 1 ? 7 : 5 }), x, y, z); if (rnd() < (e.mast > 1 ? .45 : .2)) this.dropB(x, y, z); }
    else if (e.T.elite) { if (rnd() < .16) this.drop(makeItem(IL, s.cls, { s, luck: 4.5 }), x, y, z); if (rnd() < .08) this.dropB(x, y, z); } else { if (rnd() < .03) this.drop(makeItem(IL, s.cls, { s, luck: 3.4 }), x, y, z); if (rnd() < .01) this.dropB(x, y, z); }
    if (this.eggFrom) this.eggFrom(e);
  },
  drop(it, x, y, z) {
    const a = rnd() * 6.28, w = it.slot === 'vapen', m = this.mesh(w ? weaponGeo(it) : propGeo.kista(it.set ? 6 : it.r), x, y, z); m.scale.setScalar(w ? (it.kind === 'dolk' ? 1 : .62) : .5); if (w) m.rotation.z = .5; const b = new T.Mesh(this.beamGeo, beamMat.clone()); for (const k in U) b.material.uniforms[k] = U[k]; const c = num(colOf(it)); b.material.uniforms.uBCol.value.set((c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255); b.scale.set(1 + (it.r > 3 ? .6 : 0), [.3, .5, .8, 1.3, 3.2, 4.2][it.r], 1 + (it.r > 3 ? .6 : 0)); b.renderOrder = 6; this.scene.add(b); this.loot.push({ it, m, b, x, y, z, vx: Math.cos(a) * 3, vy: 7, vz: Math.sin(a) * 3, t: 0, w });
    if (it.r > 3) { play('legend'); this.slow = Math.max(this.slow, .5); this.fx(0, x, y - .6, z, 5, colOf(it), .8); this.burst(x, y, z, 36, colOf(it), 8, { e: 1, g: 6, t: 1 }); } else if (it.r === 3) play('rare');
  },
  dropB(x, y, z, k) { const ks = Object.keys(KLOSS), q = k || ks[rnd() * ks.length | 0], a = rnd() * 6.28, m = this.mesh(propGeo.kloss(KLOSS[q][1]), x, y, z); this.loot.push({ k: 'kloss', kk: q, n: 1, m, x, y, z, vx: Math.cos(a) * 3, vy: 7, vz: Math.sin(a) * 3, t: 0 }); },
  pick(l) {
    const s = this.s, p = this.p; if (l.k === 'mynt') { s.gold += l.n; play('coin'); if (this.st.k.mynt !== undefined) p.guldT = 4; } else if (l.k === 'hjarta') this.heal(Math.round(this.st.hp * .12)); else if (l.k === 'dryck') { s.pot = Math.min(5, s.pot + 1); play('loot'); this.hud.toast('+1 livsdryck'); }
    else if (l.k === 'kloss') { s.blk[l.kk]++; play('rare'); this.hud.gotX(KLOSS[l.kk][0], s.sett.kloss ? `Du har ${s.blk[l.kk]}` : 'Kraftkloss till vapenbygget', KLOSS[l.kk][1], 'kloss'); if (!s.sett.kloss) { s.sett.kloss = 1; this.hud.toast('Kraftklossar bygger du in i ditt vapen. Öppna ryggsäcken, välj vapnet och tryck på Bygg om.'); } } else if (l.k === 'agg') this.gotEgg(l); else this.give(l.it);
  },
  give(it) { const s = this.s, q = s.eq[it.slot]; it.new = 1; s.bag.push(it); const id = it.u || (it.set ? it.set + it.slot : 0); if (id) { const ny = !s.sam[id]; s.sam[id] = (s.sam[id] || 0) + 1; this.hud.legend(it, ny); } play(it.r > 3 ? 'legend' : it.r > 2 ? 'rare' : 'loot'); this.hud.got(it, (it.slot !== 'vapen' || it.kind === KIND[s.cls]) && score(it) > score(q)); this.persist(); },

  // ---- mästare och guldgrisen ----
  mast(e, n) { const ks = Object.keys(MOD).sort(() => rnd() - .5).slice(0, n); if (ks.includes('jatte') && e.T.elite) ks[ks.indexOf('jatte')] = 'eld'; e.mast = n; e.mods = ks; e.namn = MNAMN[rnd() * MNAMN.length | 0]; const f = n > 1 ? 4.6 : 2.7; e.max = e.hp = e.max * f * (ks.includes('sten') ? 1.35 : 1) * (ks.includes('jatte') ? 1.3 : 1); const sc = (ks.includes('jatte') ? 1.8 : 1.32) * (n > 1 ? 1.08 : 1); e.a.root.scale.setScalar(sc); e.r *= Math.min(1.5, sc); e.h *= sc; e.spk = ks.includes('snabb') ? 1.4 : 1; e.dmk = n > 1 ? 1.35 : 1.18; return e; },
  modTick(e, dt) { // knep medan mästaren lever
    const m = e.mods, p = this.p; e.mt = (e.mt ?? 2) - dt; if (rnd() < dt * 9) this.burst(e.x, e.y + e.h * .6, e.z, 1, MOD[m[rnd() * m.length | 0]][1], 1.1, { e: 1, g: -2, w: e.r * 2.4 });
    if (e.fj || e.mt > 0 || !e.agro || e.st === 'idle') return; e.mt = 3.4 + rnd() * 1.6; const d = Math.hypot(p.x - e.x, p.z - e.z);
    if (m.includes('eld') && d < 13) this.modKnep(e, 'eld', p.x, this.t.floor(p.x, p.y + 1, p.z), p.z); else if (m.includes('gift')) this.modKnep(e, 'gift', e.x, this.t.floor(e.x, e.y + 1, e.z), e.z);
    if (m.includes('lak')) { this.fx(0, e.x, e.y + .1, e.z, 8, '#8df07a', .7); this.each(e.x, e.y, e.z, 9, q => { if (q.hp < q.max && !q.boss && !q.fj) { q.hp = Math.min(q.max, q.hp + q.max * .1); this.hud.num(q.x, q.y + q.h + .3, q.z, '+', 'heal'); } }); }
  },
  modKnep(e, k, x, y, z) {
    if (this.nat && !e.fj) this.natUt(['mk', e.nid, k, x, y, z]);
    if (k === 'eld') this.tell(0, x, y, z, 2.6, 2.6, 0, 1, () => { this.hazard(4, x, y, z, 2.6, '#ff7a2c', 3, e, .45); play('boom', .1); }, { own: e }); else this.hazard(2, x, y, z, 2.6, '#8fe03c', 5, e, .3);
  },
  hazard(form, x, y, z, r, col, time, e, m) { this.fx(form, x, y + .08, z, r, col, time); let n = 0; const dm = this.eDmg(e.L) * m; this.run((dt, t) => { if (t > .15 + n * .8) { n++; const p = this.p; if (Math.hypot(p.x - x, p.z - z) < r && Math.abs(p.y - y) < 1.4) this.hurt(dm, null, { L: e.L, zon: 1 }); } return t > time; }); },
  modHit(e) { const p = this.p; if (e.mods.includes('is')) { p.kall = 1.6; this.burst(p.x, p.y + 1, p.z, 10, '#9fe4ff', 3, { e: 1 }); } if (e.mods.includes('gift')) p.etter = { t: 3, n: .5, d: this.eDmg(e.L) * .16, L: e.L }; },
  modDead(e) { if (e.mods.includes('eld')) { const { x, y, z } = e; this.tell(0, x, y, z, 3.6, 3.6, 0, 1, () => { this.boomFx(x, y, z, 3.6, '#ff7a2c'); if (Math.hypot(this.p.x - x, this.p.z - z) < 3.7 && Math.abs(this.p.y - y) < 2.4) this.hurt(this.eDmg(e.L) * 1.3, null, { L: e.L }); }); } if (e.mods.includes('dela') && e.type !== 'del' && !e.fj) for (let i = 0; i < 2; i++) { const q = this.spawn(e.type, e.x + (i ? 1 : -1), e.z, e.L, { b: e.b, sc: .72, agro: 1, st: 'chase' }); q.max = q.hp = q.max * .6; } },
  boomFx(x, y, z, r, col) { this.fx(0, x, y + .15, z, r * 1.1, col, .45); this.burst(x, y + .5, z, 26, col, r * 2, { e: 1, s: .26 }); play('boom'); this.shake = Math.max(this.shake, .4); },
  pigHit(e) { if (rnd() < .6) { this.dropC('mynt', e.x, e.y + 1, e.z, 2 + e.L); play('gris', .2); } },
};
