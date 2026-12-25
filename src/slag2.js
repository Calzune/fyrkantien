// Den andra vapensorten i varje klass, element som reagerar med varandra, vädret i strid, de nyaste krafterna och vapnets glans.
import * as T from '../lib/three.js';
import { fxMat, U } from './gfx.js';
import { hero, propGeo, VANSTER } from './models.js';
import { Vox, cached } from './vox.js';
import { weaponGeo } from './vapen.js';
import { play } from './audio.js';
import { ELEM } from './unika.js';
const PI = Math.PI, rnd = Math.random, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, num = c => typeof c === 'string' ? parseInt(c.slice(1), 16) : c;
export const ELS = ['eld', 'is', 'blixt', 'gift'], SJAL = '#7dffd0';

Object.assign(propGeo, {
  blad: c => cached('bld' + c, () => { const v = new Vox(9, 2, 11); v.box(0, 0, 0, 9, 1, 11, '#fff6dc', .03); for (let z = 1; z < 10; z += 2) for (let x = 1; x < 8; x++) if ((x * 5 + z * 3) % 7) v.set(x, 1, z, z % 4 === 1 ? c : '#a89a84'); v.glow(c); return v.geo(.075, 4.5, .5, 5.5); }),
  kniv: c => cached('kni' + c, () => { const v = new Vox(5, 1, 14); v.box(2, 0, 0, 1, 1, 5, '#4b3022'); v.box(1, 0, 5, 3, 1, 6, '#d3dde8'); v.box(2, 0, 11, 1, 1, 3, '#ffffff'); v.box(1, 0, 5, 3, 1, 1, c); v.glow(c); return v.geo(.07, 2.5, .5, 7); }),
  bumr: c => cached('bmr' + c, () => { const v = new Vox(13, 2, 13); for (let i = 0; i < 12; i++) { v.box(i, 0, 11 - i > 5 ? i : 11 - i, 3, 2, 3, i % 5 ? c : '#ffffff'); } return v.geo(.075, 6.5, 1, 4); }),
  fisk: () => cached('fsk', () => { const v = new Vox(7, 12, 22); v.ball(3.5, 6, 13, 3.2, 5, 8.5, '#6ab8ff', .1); v.ball(3.5, 4, 13, 2.6, 3, 7, '#e8f4ff', .05); for (let i = 0; i < 5; i++) { v.box(3, 6 - i, 5 - i, 1, 1 + i * 2, 1, '#3a7ac0'); } v.box(3, 10, 11, 1, 2, 5, '#3a7ac0'); for (const x of [0, 6]) { v.box(x, 7, 17, 1, 2, 2, '#ffffff'); v.set(x, 7, 18, '#1d1a22'); } v.box(2, 4, 21, 3, 1, 1, '#ff8a8a'); return v.geo(.1, 3.5, 6, 11); }),
  tarning: () => cached('trn', () => { const v = new Vox(9, 9, 9), k = '#1d1a22'; v.box(0, 0, 0, 9, 9, 9, '#ffffff', .03); v.box(4, 4, 8, 1, 1, 1, '#e8404a'); for (const [x, y] of [[2, 2], [6, 6]]) v.box(8, x, y, 1, 1, 1, k); for (const [x, y] of [[2, 2], [6, 6], [2, 6], [6, 2], [4, 4]]) v.box(0, x, y, 1, 1, 1, k); for (const [x, y] of [[2, 1], [6, 1], [2, 4], [6, 4], [2, 7], [6, 7]]) v.box(x, 8, y, 1, 1, 1, k); return v.geo(.085, 4.5, 4.5, 4.5); }),
  duva: () => cached('duv', () => { const v = new Vox(9, 7, 11); v.ball(4.5, 3, 5, 2.3, 2.2, 4, '#b9c4d4', .08); v.ball(4.5, 5, 9, 1.6, 1.7, 1.7, '#7f8ea8'); v.box(4, 4, 10, 1, 1, 1, '#ffb04a'); v.box(0, 3, 3, 3, 1, 4, '#93a3b6').box(6, 3, 3, 3, 1, 4, '#93a3b6'); v.box(3, 3, 0, 3, 1, 2, '#6d7f95'); return v.geo(.07, 4.5, 3, 5); }),
  juvel: c => cached('stn' + c, () => { const v = new Vox(9, 9, 9); for (let y = 0; y < 9; y++) { const r = y < 5 ? y : 4 - (y - 5) * .8; for (let x = 0; x < 9; x++) for (let z = 0; z < 9; z++) if (Math.abs(x - 4) + Math.abs(z - 4) <= r + .3) v.set(x, y, z, (x + z + y) % 4 ? c : '#ffffff'); } v.glow(c, '#ffffff'); return v.geo(.07, 4.5, 4.5, 4.5); }),
});
// Kastvapnen ska flyga med spetsen före: samma vapen, lagt på mage
const kastG = (w, col) => { const g = weaponGeo(w); if (!g.kast) { g.kast = g.clone(); g.kast.rotateX(PI / 2); g.kast.computeBoundingSphere(); } g.kast.nm = ['kniv', col]; return g.kast; };

// Två element på samma monster gör något tredje. Nyckeln är elementen i bokstavsordning.
export const REAK = {
  eldis: ['Ångsmäll!', '#eef8ff', 'Eld och is blir en ångsmäll.'], blixteld: ['Överslag!', '#ffd96a', 'Eld och blixt slår över och kallar ner en blixt.'], eldgift: ['Gasbrand!', '#c8ff5a', 'Eld antänder giftet.'],
  blixtis: ['Krosskyla!', '#9fe4ff', 'Blixt i is spräcker skyddet.'], giftis: ['Frostetter!', '#8fffd0', 'Is låser giftet på högsta styrka.'], blixtgift: ['Giftkedja!', '#d8ff4a', 'Blixten bär giftet vidare.'],
};
export const VADK = { regn: ['blixt', 'Det regnar. Blixt biter hårdare, och ibland hjälper ovädret till.'], sno: ['is', 'Det snöar. Is biter hårdare.'], storm: ['is', 'Snöstorm. Is biter hårdare.'], sand: ['eld', 'Torr och het vind. Eld biter hårdare.'], aska: ['eld', 'Askan glöder. Eld biter hårdare.'], glod: ['eld', 'Glöden yr. Eld biter hårdare.'], traskdis: ['gift', 'Kärrdimma. Gift biter hårdare.'], sporer: ['gift', 'Luften är full av sporer. Gift biter hårdare.'] };

export const Slag2 = {
  // ---- slagen ----
  slagTva(k, n, t, fast, big, face) {
    const p = this.jag, w = this.s.eq.vapen, ec = () => this.st.el || this.st.k.regn !== undefined ? this.elCol() : null, sx = () => Math.sin(p.yaw), cz = () => Math.cos(p.yaw), gap = t ? this.dTo(t) : 9;
    if (k === 'spjut') { // långa stötar som går rakt igenom allt på linje
      const last = n === 2, d = (last ? .66 : .42) / fast, L = (last ? 6.4 : 5.1) * big; face(12); const v = gap < 9 && gap > 3.4 ? clamp((gap - 3) / (d * .42), 0, 15) : gap >= 9 ? 4 : 0;
      p.act = { t: 0, d, k: 'stot', slow: .2, can: .76, next: last ? 0 : n + 1, dash: [sx() * v, cz() * v, .42], ev: [[.26, () => play('swing')], [.44, () => { if (this.onAtk(last)) this.fyrv(p.x + sx() * 3, p.y + 1, p.z + cz() * 3); this.stot(L, last ? 2 : 1.08, last, ec() || '#ffffff'); if (last) this.shake = Math.max(this.shake, .22); }]] }; return true;
    }
    if (k === 'skift') { // tunga slag, och ett dunk i marken som lagar det du byggt
      const last = n === 2, d = (last ? .72 : .44) / fast, rg = (last ? 3.4 : 3) * big; face(9); const v = gap < 7 && gap > 1.2 ? clamp((gap - .9) / (d * .42), 0, 16) : gap >= 7 ? 5 : 1, kk = last ? 'h3' : n % 2 ? 'h2' : 'h1';
      p.act = { t: 0, d, k: kk, slow: .14, can: .78, next: last ? 0 : n + 1, dash: [sx() * v, cz() * v, .42], ev: [[.3, () => play('swing')], [last ? .5 : .44, () => { this.slashFx(kk, rg); if (this.onAtk(last)) this.fyrv(p.x + sx() * 2, p.y + 1, p.z + cz() * 2); if (!last) { this.swing(rg, 2.2, 1.06, false); return; } const x = p.x + sx() * 2, z = p.z + cz() * 2, y = this.t.floor(x, p.y + 1.5, z); this.swing(rg, 1.9, 1.5, true); this.boom(x, y, z, 3.1, .3, ec() || '#ffd34d', { snd: 'slam', hit: { stun: .6 } }); this.ring(x, y, z, 3, '#d9c08a'); let l = 0; for (const m of this.trupp || []) if (Math.hypot(m.x - p.x, m.z - p.z) < 11) { m.hp = m.max; m.ras = this.time + 5; if (m.k !== 'robot') m.t = Math.max(0, m.t - 4); this.burst(m.x, m.y + 1, m.z, 10, '#ffd34d', 4, { e: 1 }); l++; } if (l) this.hud.num(p.x, p.y + 2.6, p.z, 'Lagat!', 'perf'); }]] }; return true;
    }
    if (k === 'bumer') { // går ut, vänder och kommer hem. Träffar på båda vägarna
      const last = n === 2, d = (last ? .74 : .52) / fast; face(20);
      p.act = { t: 0, d, k: 'kast', slow: .55, can: .7, next: last ? 0 : n + 1, ev: [[.4, () => { play('swing', .02); const fy = this.onAtk(last); if (last) for (const q of [0, -.42, .42]) this.bumer(q, t, .48, 1.15 * big, q ? 0 : fy, q); else this.bumer(0, t, .62, big, fy, 0); }]] }; return true;
    }
    if (k === 'bok') { // tre blad som hittar fram själva, sedan hela kapitlet
      const last = n === 2, d = (last ? .76 : .52) / fast, N = last ? 7 : 3; face(26);
      p.act = { t: 0, d, k: 'cast', slow: .6, can: .7, next: last ? 0 : n + 1, ev: [[.34, () => { play('cast', .02); const fy = this.onAtk(last), c = ec() || '#7a6ae0', S = this.en.filter(e => !e.dead && !e.sleep && this.dTo(e) < 26 && Math.abs(e.y - p.y) < 14).sort((a, b) => (a === t ? -9 : this.dTo(a)) - (b === t ? -9 : this.dTo(b))); for (let i = 0; i < N; i++) this.later(i * .045, () => { if (p.dead) return; const q = S.length ? S[last ? i % Math.min(3, S.length) : 0] : null, o = (i - (N - 1) / 2) * (last ? .34 : .42); this.fire({ pow: last ? .34 : .4, sp: 19, geo: propGeo.blad(c), t: q && !q.dead ? q : t, off: o || .001, home: 7.5, col: c, sc: big, max: 1.7, snurr: 1, noT: i % 2, fyrv: i ? 0 : fy }); play('blad', .02); }); }]] }; return true;
    }
    if (k === 'kastkniv') { // två i taget, och var fjärde gång en hel solfjäder
      const last = n === 3, d = (last ? .5 : .3) / fast; face(20);
      p.act = { t: 0, d, k: n % 2 ? 'h2' : 'kast', slow: .7, can: .68, next: last ? 0 : n + 1, ev: [[.34, () => { play('shot', .02); const fy = this.onAtk(last), c = ec() || '#d3dde8', g = kastG(w, c), sk = (off, pow, i) => this.fire({ pow, sp: 34, geo: g, t, off, home: off ? 0 : 2, col: c, sc: .9 * big, max: .62, snurr: 1, noT: i, fyrv: i ? 0 : fy }); if (last) for (let i = -3; i < 4; i++) sk(i * .13, .46, Math.abs(i) % 2); else { sk(0, .4, 0); this.later(.06, () => { if (!p.dead) sk(.02, .4, 1); }); } }]] }; return true;
    }
    if (k === 'lykta') { // långsamma själar som söker sig fram och tar med sig lite liv hem
      const last = n === 2, d = (last ? .72 : .54) / fast; face(24);
      p.act = { t: 0, d, k: 'cast', slow: .6, can: .7, next: last ? 0 : n + 1, ev: [[.42, () => { play('cast', .02); const fy = this.onAtk(last), c = ec() || SJAL, sug = e => { p.hp = Math.min(this.st.hp, p.hp + this.st.hp * .006); if (last) { const y = this.t.floor(e.x, e.y + 1, e.z); this.fx(4, e.x, y + .08, e.z, 2.8, c, 3); let j = 0; this.run((dt, T1) => { if (T1 > .3 + j * .5) { j++; this.each(e.x, y, e.z, 2.7, q => { this.hit2(q, .2, { kb: 0 }); p.hp = Math.min(this.st.hp, p.hp + this.st.hp * .002); }); } return T1 > 3; }); } }; for (const q of last ? [0] : [-.18, .18]) this.fire({ pow: last ? 1.3 : .56, sp: last ? 15 : 17, geo: propGeo.sjal(), t, off: q, home: 6, col: c, sc: (last ? 1.7 : 1.05) * big, max: 2, splash: last ? 2.4 : 1, traff: sug, noT: q > 0 ? 1 : 0, fyrv: q > 0 ? 0 : fy }); }]] }; return true;
    }
    if (k === 'trumma') { // ringar runt dig. Varje virvel slutar med en smäll som gör dem yra
      const last = n === 3, d = (last ? .66 : .38) / fast; face(12);
      p.act = { t: 0, d, k: 'trum', slow: .75, can: .74, next: last ? 0 : n + 1, ev: [[.4, () => { play(last ? 'slam' : 'dunk', .02); play('ton' + n % 4, .02); const c = ec() || ['#ff9ad8', '#8fe8ff', '#ffe66a', '#b9f08a'][n], R = (last ? 6 : 4.2) * big; if (this.onAtk(last)) this.fyrv(p.x, p.y + 1, p.z); this.fx(0, p.x, p.y + .2, p.z, R * 1.08, c, last ? .5 : .34); if (last) { this.fx(0, p.x, p.y + .5, p.z, R * .7, '#ffffff', .3); this.shake = Math.max(this.shake, .24); } let i = 0; this.each(p.x, p.y, p.z, R - .4, e => this.dmg(e, (last ? 1.3 : .64) * Math.max(.4, 1 - i * .14), { kb: last ? 9 : 2.4, heavy: last, stun: last ? .8 : 0, melee: i++ < 2, noT: i > 3 })); }]] }; return true;
    }
  },
  stot(L, m, heavy, c) {
    const p = this.p, s = Math.sin(p.yaw), z = Math.cos(p.yaw), y = p.y + 1.1; let n = 0; this.fx(3, p.x + s * .4, y, p.z + z * .4, L * 1.05, c, heavy ? .3 : .2, { yaw: p.yaw, arc: .3, dir: heavy ? 1 : -1, hog: 1 }); this.seg(p.x + s * 1.2, y, p.z + z * 1.2, p.x + s * L, y, p.z + z * L, heavy ? .16 : .09, c, .16);
    for (const e of [...this.en]) { if (e.dead) continue; const dx = e.x - p.x, dz = e.z - p.z, f = dx * s + dz * z, l = Math.abs(dx * z - dz * s); if (f < -.4 || f > L + e.r || l > .85 + e.r || p.y > e.y + e.h + 1 || p.y + 2.2 < e.y) continue; this.dmg(e, m, { heavy, kb: heavy ? 9 : 2.6, melee: 1 }); n++; }
    if (n) this.stop = Math.max(this.stop, heavy ? .08 : .04); this.glansSpar(L, heavy); this.breakFx(); this.krossa(p.x + s * 2, p.y, p.z + z * 2, 1);
  },
  bumer(off, t, m, sc, fy, bi) {
    const p = this.jag, a0 = t ? Math.atan2(t.x - p.x, t.z - p.z) : p.yaw, a = a0 + off, h = new T.Group(), q = this.mesh(weaponGeo(this.s.eq.vapen), 0, 0, 0), R = t ? clamp(this.dTo(t) + 3, 7, 19) : 12, V = 27, seen = new Set(), c = this.elCol(); this.scene.remove(q); q.rotation.x = PI / 2; q.position.z = -.5; h.add(q); h.scale.setScalar(sc * 1.15); this.scene.add(h);
    let x = p.x + Math.sin(a) * .8, y = p.y + 1.2, z = p.z + Math.cos(a) * .8, vx = Math.sin(a) * V, vz = Math.cos(a) * V, vy = t ? (t.y + t.h * .5 - y) / Math.max(4, this.dTo(t)) * V : input_ned(this) * V, d = 0, back = 0; vy = clamp(vy, -14, 16);
    const ut = () => { if (this.natNara) this.utFx(['s', x, y, z, vx, vy, vz, ['bumr', c], sc, .5, c, 1, 0, 0, '']); }; this.egen = this.nat ? 1 : 0; ut(); this.egen = 0;
    this.run((dt, T1) => {
      if (!back) { if (t && !t.dead && !bi) { const l = Math.hypot(t.x - x, t.z - z) || 1; if (l > 1.5) { const k = 1 - Math.exp(-dt * 4); vx = lerp(vx, (t.x - x) / l * V, k); vz = lerp(vz, (t.z - z) / l * V, k); } } d += V * dt; if (d > R || this.t.voxel(Math.floor(x + vx * dt), Math.floor(y), Math.floor(z + vz * dt)) > 0) { back = 1; seen.clear(); ut(); } }
      else { const gx = p.x - x, gy = p.y + 1.2 - y, gz = p.z - z, l = Math.hypot(gx, gy, gz) || 1, k = 1 - Math.exp(-dt * (6 + T1 * 6)), v = V * 1.1; vx = lerp(vx, gx / l * v, k); vy = lerp(vy, gy / l * v, k); vz = lerp(vz, gz / l * v, k); if (l < 1.3 || T1 > 3) { p.mp = Math.min(100, p.mp + 2); if (!bi) play('fanga', .05); return true; } }
      x += vx * dt; y += vy * dt; z += vz * dt; h.position.set(x, y, z); h.rotation.y -= dt * 24; if (rnd() < dt * (this.st.el ? 34 : 14)) this.burst(x, y, z, 1, c, .5, { e: 1, g: 0, up: 0, s: .11, t: .3 });
      for (const e of this.en) { if (e.dead || seen.has(e) || Math.hypot(x - e.x, z - e.z) > e.r + .75 * sc || y < e.y - .5 || y > e.y + e.h + .7) continue; seen.add(e); this.dmg(e, m * Math.max(.35, 1 - Math.max(0, seen.size - 2) * .18), { shot: 1, kb: back ? 1.2 : 3, noT: bi && !back }); if (fy && !back) { this.fyrv(x, y, z); fy = 0; } }
    }).end = () => this.scene.remove(h);
  },

  // ---- element som möts ----
  reakt(e, el, mult) {
    const T1 = this.time, m = e.mE || (e.mE = {}), v = e.vE, bi = b => { if (this.nat && this.vanner.size && e.nid) this.reB.set(e.nid, (this.reB.get(e.nid) || 0) | b); }; m[el] = T1; bi(1 << ELS.indexOf(el)); if (e.dead || e.reT > T1 || this.reG > T1) return; let o = null, van = 0;
    for (const q of ELS) if (q !== el) { if (T1 - (m[q] ?? -99) < 3.2) { o = q; van = 0; break; } if (v && T1 - (v[q] ?? -99) < 2.6) { o = q; van = 1; } } if (!o) return;
    const k = [el, o].sort().join(''), R = REAK[k], st = this.st, w = (.75 + Math.min(.75, .025 * ((st[el] || 0) + (st[o] || 0)))) * (van ? 1.6 : 1) * (1 + (st.t.reak || 0) / 100), { x, z } = e, y = this.t.floor(x, e.y + 1, z), hit = h => ({ re: 1, ...h }); e.reT = T1 + (e.boss ? 1.5 : 1.8); this.reG = T1 + .1; m[el] = m[o] = -99; if (van) { v[o] = -99; this.jkFyll(3); } bi(16);
    if (!this.s.sett['re_' + k]) { this.s.sett['re_' + k] = 1; this.hud.toast(R[2]); } this.hud.num(x, e.y + e.h + 1.7, z, van ? 'Ihop: ' + R[0] : R[0], 'perf'); this.s.reak = (this.s.reak || 0) + 1;
    if (k === 'eldis') { e.kyl = 0; e.frys = Math.min(e.frys || 0, .1); this.boom(x, y, z, 3.8, 1.15 * w, R[1], { n: 34, shake: .34, hit: hit({ kb: 10 }) }); this.burst(x, y + 1, z, 22, '#ffffff', 3, { g: -5, up: 2, s: .34, t: 1, w: 1.6 }); }
    else if (k === 'blixteld') { this.bolt(x + rnd() * 3 - 1.5, y + 17, z + rnd() * 3 - 1.5, x, y, z, '#ffe66a', .24); this.boom(x, y, z, 2.9, 1.3 * w, '#ffc04a', { snd: 'zap', hit: hit({ burn: 1, stun: .4 }) }); }
    else if (k === 'eldgift') { this.boom(x, y, z, 3.2, .75 * w, R[1], { n: 26, hit: hit({ kb: 4 }) }); this.fx(4, x, y + .08, z, 3, '#b8e03c', 3); let n = 1; this.run((dt, t2) => { if (rnd() < dt * 14) this.burst(x + (rnd() - .5) * 4, y + .2, z + (rnd() - .5) * 4, 1, rnd() < .5 ? '#c8ff5a' : '#ffb04a', .6, { g: -5, e: 1 }); if (t2 > n * .45) { n++; this.each(x, y, z, 3, q => this.hit2(q, .22 * w, hit({ kb: 0 }))); } return t2 > 3; }); }
    else if (k === 'blixtis') { this.fx(5, x, y + .1, z, 3.6, '#9fe4ff', .9); this.boom(x, y, z, 3.2, .7 * w, R[1], { snd: 'kross', hit: hit({ kb: 3 }) }); this.each(x, y, z, 3.4, q => { q.weak = Math.max(q.weak || 0, q.boss ? 1.6 : 3); if (q.fj) this.natS(q).weak = q.weak; }); }
    else if (k === 'giftis') { let n = 0; this.fx(5, x, y + .1, z, 4, '#8fffd0', .9); play('frys', .08); this.each(x, y, z, 4, q => { if (n++ > 7) return; q.giftN = 8; q.giftT = 5; q.giftD = Math.max(q.giftD || 0, st.atk * .03 * w); q.chill = 3; if (q.fj) this.natS(q).chill = 2.6; this.hit2(q, .45 * w, hit({ kb: 1 })); }); }
    else { const S = new Set([e]); let a = e; for (let i = 0; i < 5; i++) { const q = this.nearB(a.x, a.z, 8, S); if (!q) break; S.add(q); this.bolt(a.x, a.y + a.h * .6, a.z, q.x, q.y + q.h * .6, q.z, '#d8ff4a', .12); a = q; } play('zap', .06); for (const q of S) { q.giftN = Math.max(4, Math.min(8, (q.giftN || 0) + 4)); q.giftT = 4; q.giftD = Math.max(q.giftD || 0, st.atk * .025 * w); this.hit2(q, .8 * w, hit({ kb: 2, cls: 'gift' })); } }
  },
  vadK(q) { const v = this.vader; return v && v.st > .5 && v.tak && VADK[v.k] && VADK[v.k][0] === q ? q === 'blixt' ? 1.25 : 1.5 : 1; }, // blixt träffar flera på en gång och behöver mindre hjälp
  vaderStrid(dt) { // ovädret lägger sig i
    const v = this.vader, p = this.jag; if (!v || p.dead || !(p.combat > 1) || v.st < .8 || !v.tak) return; const k = VADK[v.k]; if (!k) return; if (this.st[k[0]] > 0 && !this.s.sett['va_' + v.k]) { this.s.sett['va_' + v.k] = 1; this.hud.toast(k[1]); }
    if (v.k !== 'regn') return; this.vsT = (this.vsT ?? 6) - dt; if (this.vsT > 0) return; this.vsT = 6 + rnd() * 7; const e = this.nearB(p.x + (rnd() - .5) * 14, p.z + (rnd() - .5) * 14, 18); if (e) { v.blixt = .8; this.sky(e, .9); }
  },

  // ---- de nyaste krafterna ----
  trigNy(e, mult, crit, K, B) {
    if (K.fisk !== undefined && this.nth('fisk', 7)) { const h = this.mesh(propGeo.fisk(), e.x, e.y + 5, e.z), a = rnd() * 6.28; let ner = 0; h.scale.setScalar(1.25); this.burst(e.x, e.y + e.h + 2, e.z, 14, '#8fd8ff', 4, { e: 1 }); this.run((dt, t) => { const u = Math.min(1, t / .3), w = 2.4 - u * 3.1; h.position.set(e.x - Math.sin(a) * 2.1 * Math.cos(w), e.y + e.h * .7 + 2.1 * Math.sin(w) + .6, e.z - Math.cos(a) * 2.1 * Math.cos(w)); h.rotation.set(1.6 - w, a, 0, 'YXZ'); if (u < 1) return; if (!ner) { ner = 1; play('smock'); this.hud.num(e.x, e.y + e.h + 1, e.z, 'Dask!', 'perf'); this.burst(e.x, e.y + e.h, e.z, 20, '#8fd8ff', 6, { e: 1 }); this.each(e.x, e.y, e.z, 2.4, q => this.hit2(q, 1.45 * B(K.fisk), { kb: 8, stun: .7, heavy: 1 })); } h.position.y += (t - .3) * 5; return t > .7; }, h); }
    if (crit && this.st.set.rund >= 4 && !(this.ruT > this.time)) { this.ruT = this.time + .22; const S = new Set([e]); let a = e; for (let i = 0; i < 2; i++) { const q = this.nearE(a.x, a.z, 9, S); if (!q) break; S.add(q); this.seg(a.x, a.y + a.h * .6, a.z, q.x, q.y + q.h * .6, q.z, .13, '#e0ccff', .24); this.hit2(q, .75, { kb: 3, crit: 1 }); a = q; } }
  },
  skillNy(K, st) {
    const p = this.jag; if (K.spegel !== undefined && !(this.spgT > this.time)) { this.spgT = this.time + 5; const a = hero(this.heroOpt()); a.p.glider.visible = false; this.ally(a, { t: 5, m: .62, cd: .55, sp: 11, i: 4, tint: [.7, .95, 1, .7] }); play('perfect', .1); }
    if (st.set.kap >= 4) { const S = new Set(); for (let i = 0; i < 3; i++) { const q = this.nearE(p.x, p.z, 17, S); if (!q) break; S.add(q); this.later(.1 + i * .12, () => !q.dead && this.kanon(q, .8)); } }
    if (K.tarning !== undefined) this.kasta(1 + rnd() * 6 | 0, K.tarning > 4 ? 1.3 : 1);
  },
  kasta(n, b) { // tärningen avgör
    const p = this.jag, h = this.mesh(propGeo.tarning(), p.x, p.y + 3, p.z), st = this.st; play('plopp', .02); this.run((dt, t) => {
      h.position.set(p.x, p.y + 2.6 + Math.abs(Math.sin(t * 9)) * (.5 - t * .5), p.z); if (t < .5) { h.rotation.set(t * 19, t * 23, t * 13); return; } if (!h.klar) { h.klar = 1; h.rotation.set(0, 0, 0); this.hud.num(p.x, p.y + 3.6, p.z, n === 1 ? 'Etta. Attans.' : ['', '', 'Tvåa: liv', 'Trea: mana', 'Fyra: laddat', 'Femma: glöd', 'SEXA!'][n], n > 5 ? 'crit' : 'perf');
        if (n === 1) play('no'); else if (n === 2) this.heal(Math.round(st.hp * .12)); else if (n === 3) { p.mp = Math.min(100, p.mp + 45); play('heal'); } else if (n === 4) { p.cd2 *= .25; p.cdU = Math.max(0, p.cdU - 8); play('perfect'); } else if (n === 5) { p.mat = Math.max(p.mat || 0, 5); play('ult'); } else { this.boom(p.x, p.y, p.z, 7.5, 2.6 * b, '#ffffff', { n: 60, shake: .5, snd: 'slam', hit: { stun: 1.2 } }); this.fyrv(p.x, p.y + 1, p.z); } } return t > 1; }, h);
  },
  rullNy(K, st) {
    const p = this.jag; if (K.gris !== undefined && p.gris > st.atk * 1.2) { const m = Math.min(9, p.gris / st.atk); p.gris = 0; this.boom(p.x, p.y, p.z, 5.5, m * (K.gris > 4 ? 1.25 : 1), '#ff9ac8', { n: 40, shake: .4 }); this.hud.num(p.x, p.y + 2.8, p.z, 'Krasch!', 'crit'); for (let i = 0; i < 12; i++) this.burst(p.x, p.y + 1, p.z, 1, '#ffd34d', 7, { e: 1, s: .2, t: .8 }); play('coin'); play('kross'); }
    if (K.duva !== undefined && !(this.duT > this.time)) { this.duT = this.time + 1.6; this.wasps(p.x, p.y, p.z, 3, K.duva > 4 ? 1.5 : 1.2, propGeo.duva()); }
  },
  kraftTick(dt, K, st) {
    const p = this.jag; p.term = Math.max(0, (p.term || 0) - dt); if (K.syd !== undefined && p.combat > 0 && !p.dead) { this.syT = (this.syT || 0) + dt; if (this.syT > 4) { const e = this.nearE(p.x, p.z, 14); if (e) { this.syT = 0; this.sky(e, 1.15 * (K.syd > 4 ? 1.3 : 1)); } } if (rnd() < dt * 6) this.burst(p.x, p.y + 2.8, p.z, 1, '#9fb4c8', .4, { g: 8, up: 0, w: 1, s: .1 }); }
    if (K.tid !== undefined) { this.tiL = (this.tiL || 0) - dt; if (this.tiL <= 0) { this.tiL = .5; const L = this.tiH || (this.tiH = []); L.push(p.hp); if (L.length > 7) L.shift(); } }
    if (p.term > 0 && rnd() < dt * 5) this.burst(p.x, p.y + 1, p.z, 1, '#ffb04a', .8, { e: 1, g: -3, w: 1, s: .13 });
    this.haloTick(dt); this.vaderStrid(dt);
  },
  tidTillbaka(K, st) { // sant om uret räddade dig
    const p = this.jag; if (K.tid === undefined || p.hp > st.hp * .25 || this.tidT > this.time) return false; this.tidT = this.time + 60; p.hp = Math.min(st.hp, Math.max(st.hp * .45, (this.tiH || [])[0] || 0)); p.inv = Math.max(p.inv, 1.2); this.hud.banner('Tick, tack, bak', 'Uret vred tillbaka tiden.'); play('perfect'); this.fx(1, p.x, p.y + .2, p.z, 4, '#ffe9a0', .9); this.fx(0, p.x, p.y + .2, p.z, 6, '#ffe9a0', .7); return true;
  },
  giftHopp(e) { const { x, y, z } = e, N = e.giftN || 3, D = e.giftD || this.st.atk * .03; this.fx(2, x, this.t.floor(x, y + 1, z) + .07, z, 4.4, '#8fe03c', 1); this.burst(x, y + 1, z, 18, '#a4e84a', 6, { e: 1 }); this.each(x, y, z, 5.5, q => { if (q === e) return; q.giftN = Math.max(q.giftN || 0, N); q.giftT = 4.5; q.giftD = Math.max(q.giftD || 0, D); this.hit2(q, .35, { kb: 1, cls: 'gift' }); }); },

  // ---- glansen växer med vapnet: 0 till 6 ----
  glansen(st) { const w = this.s.eq.vapen; if (!w) return 0; return Math.min(6, (w.r > 3 || w.set ? 1 : 0) + (w.up > 4 ? 1 : 0) + (w.up > 7 ? 1 : 0) + (w.up > 9 ? 1 : 0) + ((w.st || []).length > 1 ? 1 : 0) + (w.k2 ? 1 : 0) + (w.vax ? w.vax.s >> 1 : 0) + (w.r > 4 ? 1 : 0) + (Math.max(...ELS.map(e => st[e])) > 9 ? 1 : 0)); },
  glansSpar(r, heavy) { // gnistor och eftersken i huggets spår
    const g = this.st.glans || 0; if (!g) return; const p = this.p, c = this.elCol(); for (let i = 0; i < g + (heavy ? 3 : 0); i++) { const q = p.yaw + (rnd() - .5) * 1.6, d = r * (.55 + rnd() * .45); this.burst(p.x + Math.sin(q) * d, p.y + .7 + rnd() * .9, p.z + Math.cos(q) * d, 1, rnd() < .3 ? '#ffffff' : c, 1.6, { e: 1, g: 1, up: .6, s: .1 + g * .012, t: .45 }); }
    if (heavy && g > 2) { const y = this.t.floor(p.x + Math.sin(p.yaw) * r * .6, p.y + 1, p.z + Math.cos(p.yaw) * r * .6); this.fx(6, p.x + Math.sin(p.yaw) * r * .7, y + .1, p.z + Math.cos(p.yaw) * r * .7, r * .8, c, .5, { a: .35 + g * .06 }); }
  },
  haloTick(dt) {
    const g = this.st.glans || 0, p = this.jag, on = g > 1 && !p.dead && !this.riding && !p.glide && !p.swim && this.a.root.visible; if (!this.halo) { if (!on) return; const m = fxMat.clone(); for (const k in U) m.uniforms[k] = U[k]; m.uniforms.uForm.value = 6; m.uniforms.uT.value = .3; m.blending = T.AdditiveBlending; m.depthTest = true; const o = new T.Mesh(new T.PlaneGeometry(2, 2), m); o.renderOrder = 6; this.halo = o; this.scene.add(o); }
    const o = this.halo; o.visible = on; if (!on) return; const w = this.s.eq.vapen, h = VANSTER.has(w.kind) ? this.a.p.off : this.a.p.weapon, L = { gren: 1.5, slunga: .9, nave: -.1, bostav: 1.5, bage: 0, dolk: .5, stav: 1.5, lie: 1.4, luta: .5, bossa: .8, spjut: 1.7, bok: .3, lykta: -1, trumma: .3, bumer: .6, kastkniv: .5, hammare: 1.8, skold: .1, orb: .4, piska: .8 }[w.kind] ?? .9; this.v3.set(0, L, 0); h.localToWorld(this.v3); o.position.copy(this.v3); o.quaternion.copy(this.cam.quaternion);
    const c = num(this.elCol()), u = o.material.uniforms, k = .75 + Math.sin(this.time * 3.1) * .12; u.uFCol.value.set((c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255); u.uFA.value = (.16 + g * .055) * k; o.scale.setScalar(.8 + g * .2);
  },
};
const input_ned = g => clamp(-Math.sin(g.pitch - .1) + .06, -.5, .6);
