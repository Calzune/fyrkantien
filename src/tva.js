// Tvillinggrottorna: två spår sida vid sida där man bara kommer vidare om man hjälper varandra. Ritningen finns i tvaplan.js, bossen i portvakt.js. Blandas in i Game.
// Plattor och portar räknas ut av var alla står, likadant hos alla, så ingenting behöver skickas för dem.
import * as T from '../lib/three.js';
import { glodMat, U } from './gfx.js';
import { propGeo } from './models.js';
import { Vox, cached, shadeC } from './vox.js';
import { VX } from './world.js';
import { plan, grottNamn } from './grottor.js';
import { hoger, HB, FARG, LV, BP, kartVag, platta, ljusOrd } from './tvaplan.js';
import { BOSS, DORR } from './halor.js';
import { VIRR } from './virr.js';
import { UNIKA } from './unika.js';
import { makeItem, makeUnik, KIND } from './items.js';
import { play } from './audio.js';
const rnd = Math.random, PI = Math.PI, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), H = (v, a, b, d = a) => Number.isInteger(v) && v >= a && v <= b ? v : d;
const RING = 2.2, SKOLD = 7, LADDA = 5, SAMT = 14, HALL = 8;

Object.assign(propGeo, {
  tplatta: c => cached('tpl' + c, () => { const v = new Vox(15, 2, 15); v.box(0, 0, 0, 15, 1, 15, '#4a475c', .1); v.box(1, 1, 1, 13, 1, 13, '#7d7a92', .1); v.box(3, 1, 3, 9, 1, 9, c, .08); v.box(6, 1, 6, 3, 1, 3, '#ffffff'); v.glow(c, '#ffffff'); return v.geo(.2, 7.5, 0, 7.5); }),
  tflisa: c => cached('tfl' + c, () => { const v = new Vox(16, 6, 16); v.box(0, 1, 0, 16, 5, 16, shadeC(c, .8), .16); v.box(1, 5, 1, 14, 1, 14, c, .14); v.box(3, 0, 3, 10, 1, 10, shadeC(c, .6), .1); return v.geo(.121, 8, 6, 8); }),
  tklocka: () => cached('tkl', () => { const v = new Vox(15, 18, 15); for (let y = 0; y < 14; y++) { const R = y < 2 ? 7 : y < 5 ? 6 : 5.4 - Math.max(0, y - 9) * .6; for (let z = 0; z < 15; z++) for (let x = 0; x < 15; x++) { const d = Math.hypot(x - 7, z - 7); if (d < R && (d > R - 1.8 || y > 11)) v.set(x, y + 2, z, shadeC(y === 1 || y === 5 ? '#e8a020' : '#ffcf3c', .94 + rnd() * .1)); } } v.box(6, 16, 6, 3, 2, 3, '#5b6470'); v.box(6, 0, 6, 3, 5, 3, '#8a98aa'); return v.geo(.16, 7.5, 18, 7.5); }),
  tvaskiva: () => cached('tvs', () => { const v = new Vox(33, 33, 1), A = ['#3a2008', '#a85a14', '#ff9a3c', '#ffd28a', '#fff6dc'], K = ['#08263a', '#14689a', '#3cc0ff', '#a8e8ff', '#f0ffff']; for (let y = 0; y < 33; y++) for (let x = 0; x < 33; x++) { const d = Math.hypot(x - 16, y - 16); if (d > 16.4) continue; const a = Math.atan2(y - 16, x - 16), w = a + d * .16, q = (((a / 6.283 * 4 + d * .16) % 1) + 1) % 1; v.set(x, y, 0, (Math.sin(w) > 0 ? A : K)[d < 2.6 ? 4 : Math.min(4, q * 5 | 0)]); } v.glow(...A, ...K); return v.geo(.125, 16.5, 16.5, .5); }),
});
const rgb = c => { const n = parseInt(c.slice(1), 16); return new T.Vector3((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
const glod = (geo, c, a, mode) => { const m = glodMat.clone(); for (const q in U) m.uniforms[q] = U[q]; m.uniforms.uGC = { value: rgb(c) }; m.uniforms.uGA = { value: a }; m.uniforms.uGM = { value: mode }; const o = new T.Mesh(geo, m); o.renderOrder = 6; return o; };
const golvG = () => cached('gol1', () => { const g = new T.PlaneGeometry(1, 1); g.rotateX(-PI / 2); return g; }), stolpe = () => cached('gol2', () => { const g = new T.BoxGeometry(1, 1, 1); g.translate(0, .5, 0); return g; }), vaggG = () => cached('gol3', () => { const g = new T.PlaneGeometry(1, 1); g.translate(0, .5, 0); return g; });
const samma = (a, b) => a && b && a[1] === b[1] && a[2] === b[2];

export const Tva = {
  // Plats i ett rum: u åt höger, v framåt. Och tillbaka igen
  tvP(G, r, u, v) { const d = r.d || [0, 1], p = hoger(d); return [G.s.x + .5 + r.x + u * p[0] + v * d[0], G.s.z + .5 + r.z + u * p[1] + v * d[1]]; },
  tvUV(G, r, x, z) { const d = r.d || [0, 1], p = hoger(d), a = x - G.s.x - .5 - r.x, b = z - G.s.z - .5 - r.z; return [a * p[0] + b * p[1], a * d[0] + b * d[1]]; },
  tvAlla() { return this.allaP().filter(q => !q.dead && this.djup(q)); },
  tvI(q, r) { const G = this.G; return G && Math.abs(q.x - G.s.x - .5 - r.x) <= r.h + .5 && Math.abs(q.z - G.s.z - .5 - r.z) <= r.h + .5; },
  tvLed() { if (this.nat) for (const g of this.vanner.values()) if (samma(g.vh, this.vh) && g.sett && !g.borta && this.fore(g.pid, this.mig)) return false; return true; },
  tvFler() { if (this.nat) for (const g of this.vanner.values()) if (samma(g.vh, this.vh) && !g.borta) return true; return false; },

  // ---- porten ute i världen ----
  tvaUse(o, v, i, g) {
    const w = this.t.world, nara = this.nat ? [...this.vanner.values()].filter(q => q.sett && !q.borta && !q.dead && dist(q, o) < 34) : [];
    if (g) { const [, ix, iz, L] = g.vh, s = w.virrRuta(ix, iz); play('surr'); this.hud.samtal(v.n, [`${g.namn} är redan där nere, i ${grottNamn(s)}. Nivå ${L}.`], null, [['Hoppa in', () => this.virrGa(i, ix, iz, L)], ['Inte nu', () => {}]]); return; }
    if (!nara.length) { play('no'); const van = this.nat && [...this.vanner.values()][0]; this.hud.samtal(v.n, ['Två gångar, två portar och en meter sten emellan. Ingen kommer igenom ensam.', van ? `${van.namn} är för långt bort. Stå här båda två, så öppnar sig hålet.` : 'Kom tillbaka med en kompis. Två räcker.']); return; }
    const b = [...Array(10).keys()].filter(b => b !== this.s.sett.vb)[rnd() * 9 | 0], k = VX / 10 | 0, ix = ((rnd() * k * 2 | 0) - k) * 10 + b, iz = 18 + (rnd() * 2 | 0), L = this.virrL(v), s = w.virrRuta(ix, iz); play('surr');
    this.hud.samtal(v.n, [`Det viskar om ${grottNamn(s)}. Nivå ${L}.`, 'Ni får varsin gång och måste hjälpa varandra genom väggen. Längst in står Portvakten.'], null, [['Hoppa in ihop', () => { for (const q of nara) this.natTill(q.pid, ['tvin', i, ix, iz, L]); this.virrGa(i, ix, iz, L); }], ['Inte nu', () => {}]]);
  },
  tvKom(g, m) { // en kompis vid samma port hoppade in
    const i = H(m[1], 0, VIRR.length - 1, -1), v = VIRR[i], j = this.jag; if (!v || !v.tva || j.dead || this.djup(j) || Math.hypot(j.x - v.x, j.z - v.z) > 60 || this.bossNu()) return; if (this.hud.dlg) this.hud.slutPrat(); this.hud.close(); this.virrGa(i, H(m[2], -VX, VX - 1), H(m[3], 18, 19, 18), H(m[4], 1, 400)); this.hud.toast(`${g.namn} hoppade in, och du följde med.`);
  },

  // ---- inredning ----
  tvInred(G, sak) {
    const V = G.tv = { pl: [], opp: {}, sist: {}, n: {}, tid: {}, har: {}, tw: {}, krist: {}, kart: {}, skold: {}, bi: 0, bH: 0, bOpp: 0, ens: 0 }, Y = G.Y, s = G.s, mitt = (r, u, v) => { const [x, z] = this.tvP(G, r, u, v); return [x, Y, z]; }, box = (r, u0, v0, u1, v1, y0, y1) => { const a = this.tvP(G, r, u0, v0), b = this.tvP(G, r, u1, v1); return [Math.floor(Math.min(a[0], b[0])), y0, Math.floor(Math.min(a[1], b[1])), Math.floor(Math.max(a[0], b[0])), y1, Math.floor(Math.max(a[1], b[1]))]; };
    const vag = (d, till) => { d.tv = 1; d.G = G; if (till) this.t.dorr.push(d.box); if (!G.dorr.includes(d)) G.dorr.push(d); return d; };
    for (const l of G.P.L) if (l.t === 'port' || l.t === 'fonster') { const d = vag(this.dorr(G, l, l.t)); d.bit = l.bit; }
    const lagg = (r, u, v, c, o) => { const [x, y, z] = mitt(r, u, v), m = this.mesh(propGeo.tplatta(c), x, y - .3, z), g = glod(golvG(), c, .5, 1), st = glod(stolpe(), c, 0, 3); g.scale.setScalar(2.9); g.position.y = .43; st.scale.set(2.4, 2.6, 2.4); st.position.y = .4; m.add(g, st); const p = { x, z, y, m, g, st, c, r: 1.75, kvar: .35, on: false, ...o }; V.pl.push(p); vag({ t: 'platta', m, box: null }); return p; };
    for (const k in G.P.R) {
      const r = G.P.R[k], h = r.del, X = r.roll; if (!r.typ) continue;
      if (r.typ === 'hall') { if (X) lagg(r, 0, 0, '#ffcf3c', { del: h }); else { const [x, , z] = mitt(r, 0, -3), d = vag(this.dorr(G, { x: x - s.x - .5, z: z - s.z - .5, ax: r.d[0] ? 0 : 1 }, 'rida')); d.del = h; } }
      else if (r.typ === 'ljus') { const ord = ljusOrd(s, h); if (X) LV.forEach((v, i) => lagg(r, 0, v, FARG[i], { del: h, i })); else LV.forEach((v, q) => { const i = ord[q], [x, y, z] = mitt(r, 0, v), m = glod(vaggG(), FARG[i], 1, 0); m.scale.set(13, 7, 1); m.position.set(x, y, z); m.rotation.y = r.d[0] ? PI / 2 : 0; this.scene.add(m); vag({ t: 'ljus', m, del: h, i, x, z, box: box(r, -6, v, 6, v, Y, Y + 6) }, 1); }); }
      else if (r.typ === 'klock') { const [x, y, z] = mitt(r, 0, 0), o = sak({ kind: 'tvk', G, k, del: h, x, y, z, r: 3, label: 'Ring i klockan' }); o.m = this.mesh(propGeo.tklocka(), x, y + 5, z, r.d[0] ? PI / 2 : 0); }
      else if (r.typ === 'byte') { const [x, y, z] = mitt(r, 0, 5), o = sak({ kind: 'tvk', G, k, del: h, x, y: y + .4, z, r: 2.6, geo: propGeo.kristall('#c49aff'), sc: 2.1, label: 'Slå på kristallen' }); V.krist[k] = o; }
      else if (r.typ === 'karta') this.tvKarta(G, r, h, X, box, vag);
    }
    const B = G.P.R.B; for (const [u, v] of BP) { const q = lagg({ ...B, d: [0, 1] }, u, v, '#ffcf3c', { bp: V.pl.length, kvar: .3 }); q.bp = V.pl.filter(p => p.bp !== undefined).length - 1; }
  },
  tvKarta(G, r, h, X, box, vag) {
    const V = G.tv, K = V.kart[h] = V.kart[h] || { vag: kartVag(G.s, h) }, grp = new T.Group(), Y = G.Y; this.scene.add(grp);
    const pos = n => this.tvP(G, r, (n % 5) * 2 - 4.5, (n / 5 | 0) * 2 - 4.5);
    if (X) { for (const n of K.vag) { const [x, z] = pos(n), m = glod(golvG(), '#7fe08a', .8, 1); m.scale.setScalar(1.8); m.position.set(x, Y + .06, z); grp.add(m); } K.X = r; K.gubbe = [0, 1, 2].map(() => { const m = this.mesh(propGeo.kristall('#ff9a3c'), 0, -99, 0); m.scale.setScalar(.55); this.scene.remove(m); grp.add(m); return m; }); vag({ t: 'platta', m: grp, box: null }); return; }
    K.Y = r; K.fl = []; for (let n = 0; n < 25; n++) { const [x, z] = pos(n), m = this.mesh(propGeo.tflisa(n + (n / 5 | 0) & 1 ? '#8a86a0' : '#9d99b4'), x, Y, z); this.scene.remove(m); grp.add(m); K.fl.push({ m, t: -99, x, z }); }
    K.ljus = [0, 1, 2].map(() => { const g = new T.Group(), m = glod(golvG(), '#7fe08a', 1, 1), q = glod(stolpe(), '#7fe08a', .6, 3); m.scale.setScalar(1.9); q.scale.set(1.5, 1.4, 1.5); g.add(m, q); g.position.set(0, -99, 0); grp.add(g); return g; });
    vag({ t: 'platta', m: grp, box: box(r, -5, -5, 4, 4, Y - 1, Y - 1) }, 1); G.dorr.at(-1).box.ok = (x, z) => { const [u, v] = this.tvUV(G, r, x + .5, z + .5), n = platta(u, v); return n >= 0 && !(this.time - K.fl[n].t < 2.6); };
  },

  // ---- portar som går upp och ner ----
  tvOpp(G, d) { const V = G.tv, klar = d.del !== undefined && G.k & HB << d.del; if (d.t === 'port') return !!(G.k & d.bit); if (d.t === 'rida') return !!klar || V.pl.some(p => p.del === d.del && p.on); if (d.t === 'ljus') return !!klar || V.pl.some(p => p.del === d.del && p.i === d.i && p.on); return false; },
  tvDorr(G, d, dt) {
    if (d.t === 'platta' || d.t === 'fonster') return; const vill = this.tvOpp(G, d), j = this.jag, b = d.box;
    if (vill && !d.opp) { d.opp = 1; this.boxBort(d); if (dist(j, d) < 40) play(d.t === 'ljus' ? 'glide' : 'slam', .1); } else if (!vill && d.opp && !(j.x > b[0] - .5 && j.x < b[3] + 1.5 && j.z > b[2] - .5 && j.z < b[5] + 1.5)) { d.opp = 0; this.t.dorr.push(b); if (dist(j, d) < 40) play(d.t === 'ljus' ? 'zap' : 'slam', .1); }
    d.u = Math.max(0, Math.min(1, d.u === undefined ? d.opp ? 1 : 0 : d.u + (d.opp ? dt : -dt) * (d.t === 'ljus' ? 5 : 2.6))); if (d.t === 'ljus') { d.m.material.uniforms.uGA.value = 1 - d.u; d.m.visible = d.u < .98; } else { d.m.position.y = G.Y + d.u * 4.6; d.m.visible = d.u < .98; }
  },

  // ---- varje bildruta ----
  tvTick(G, dt) {
    const V = G.tv, A = this.tvAlla(), T0 = this.time, j = this.jag, Y = G.Y; for (const p of V.pl) {
      const bp = p.bp !== undefined, lyser = bp ? p.bp === V.bi && this.tvBoss() : !(G.k & HB << p.del), P = lyser ? A.filter(q => Math.hypot(q.x - p.x, q.z - p.z) < p.r && q.y - Y < 1.7 && q.y > Y - 1) : []; if (P.length) { p.t = T0; p.vem = P[0]; } const on = lyser && (P.length > 0 || T0 - (p.t ?? -99) < p.kvar); if (on !== p.on) { p.on = on; if (dist(j, p) < 40) play(on ? 'kross' : 'ui', .05); if (on) this.burst(p.x, Y + .4, p.z, 14, p.c, 4, { e: 1 }); }
      p.jag = P.includes(j); const q = p.m.position; q.y += ((on ? Y - .42 : lyser || !bp ? Y - .3 : Y - .62) - q.y) * Math.min(1, dt * 10); p.g.material.uniforms.uGA.value = lyser ? on ? 1.2 : .5 + .25 * Math.sin(T0 * 4) : 0; p.st.material.uniforms.uGA.value = lyser ? on ? .5 : bp ? .9 : .3 : 0;
    }
    for (const k of ['K1', 'K2']) { const R = G.rum[k], [x, y, z] = G.at(R.r); if (Math.hypot(j.x - x, j.z - z) < 3.4 && !(this.tmpRest && this.tmpRest.k === k + G.s.id) && !j.dead) { this.tmpRest = { eld: 1, k: k + G.s.id, x: x + 1.8, y, z: z + 1.8, n: 'elden i ' + G.n, G }; if (this.s.pot < 3) this.s.pot = 3; play('heal'); this.hud.toast('Elden värmer. Svimmar du här inne vaknar du vid den.'); } if (this.tvI(j, R.r) && R.st === 1 && this.tvRens(G, [k], k, dt)) { R.st = 3; const c = this.tvP(G, R.r, 0, 6); this.burst(c[0], y + .8, c[1], 24, '#ffe27a', 5, { e: 1 }); this.chest(G.cid('m', k), c[0], y, c[1], 2, { L: G.L }); play('level'); } }
    for (let h = 0; h < 6; h++) if (!(G.k & HB << h)) { const a = G.P.R['V' + h], b = G.P.R['H' + h], X = a.roll ? a : b, Q = a.roll ? b : a, jX = this.tvI(j, X), jY = this.tvI(j, Q), nara = Math.hypot(j.x - G.s.x - X.x, j.z - G.s.z - X.z) < 34; if (jX || jY || nara) this['tv_' + a.typ](G, h, X, Q, jX, jY, dt, A); }
    this.tvBossT(G, dt, A);
    // har alla andra gått? då öppnas en nödutgång
    if (this.tvFler() || G.k & BOSS) { V.ens = 0; if (V.nod) { this.bort(V.nod); V.nod = null; } } else if ((V.ens += dt) > 14 && !V.nod && j.ground && !j.dead) { const o = V.nod = this.virrPort({ kind: 'virrut', virr: 1, ut: 1, x: j.x + 1.5, y: j.y, z: j.z + 1.5, r: 3, label: 'Hoppa ut' }); G.sak.push(o); this.hud.toast('Du är ensam här nere, och då går det inte att komma vidare. En nödutgång öppnade sig bredvid dig.'); play('hal'); }
  },
  // Är rummen tomma på monster, och har de varit det en stund?
  tvRens(G, ks, id, dt) { const V = G.tv, R = ks.map(k => G.rum[k]); for (const q of R) { if (!q.st) { V.tid[id] = 0; return false; } q.t0 = q.t0 ?? this.time; } if (R.some(q => this.time - q.t0 < 3 || this.lever(q))) { V.tid[id] = 0; return false; } return (V.tid[id] = (V.tid[id] || 0) + dt) > .8; },
  tvKlar(G, h) { if (G.k & HB << h) return; this.setGro(G, HB << h | (h === 5 ? DORR : 0)); this.tvFira(G, h); },
  tvFira(G, h) { const r = G.P.R['V' + h], q = G.P.R['H' + h], j = this.jag, [x, y, z] = G.at(r), [a, , c] = G.at(q); play('legend'); for (const [X, Z] of [[x, z], [a, c]]) { this.fx(0, X, y + .2, Z, 7, '#ffe27a', .8); this.burst(X, y + 1.4, Z, 34, '#ffe27a', 7, { e: 1 }); } if (Math.min(Math.hypot(j.x - x, j.z - z), Math.hypot(j.x - a, j.z - c)) < 60) { this.xp(Math.round(this.eXp(G.L) * 5), 'h'); this.hud.banner(['Snyggt samarbete!', 'Två är fler än en!', 'High five genom väggen!', 'Portarna ger upp!', 'Som ett gammalt par!', 'Klick!'][(h + G.s.seed) % 6], h === 5 ? 'Portvakten väntar i nästa sal' : h & 1 ? 'Vägen till nästa sal är öppen' : 'Båda portarna är öppna'); } },
  tvNat(G, ny) { for (let h = 0; h < 6; h++) if (ny & HB << h) this.tvFira(G, h); },
  // Den som håller en platta får inte bara stå och titta på
  tvStor(G, h, X, max, var_) { const V = G.tv, R = G.rum[X.k]; if (!V.pl.some(p => p.del === h && p.jag)) { V.har[h] = Math.max(V.har[h] || 0, this.time + 3.5); return; } if (this.time < (V.har[h] || 0)) return; V.har[h] = this.time + var_; if (this.en.filter(e => e.rum === R.id && !e.dead).length >= max) return; const [x, z] = this.tvP(G, X, rnd() < .5 ? -5 : 5, rnd() < .5 ? -5 : 5); this.burst(x, G.Y + .6, z, 16, '#b98aff', 4, { e: 1 }); this.halFi(G, R, x, G.Y, z, 0, 1); play('surr'); },
  tv_hall(G, h, X, Q, jX, jY, dt) { this.tvStor(G, h, X, 1 + (this.natAntal > 1 ? 1 : 0), 8); if ((jX || jY) && this.tvRens(G, [Q.k], h, dt)) this.tvKlar(G, h); },
  tv_ljus(G, h, X, Q, jX, jY) { this.tvStor(G, h, X, 1, 9); if (jY && this.jag.ground && this.tvUV(G, Q, this.jag.x, this.jag.z)[1] > 4.8) this.tvKlar(G, h); },
  tv_karta(G, h, X, Q, jX, jY, dt, A) {
    const K = G.tv.kart[h], j = this.jag, T0 = this.time, Y = G.Y; if (!K.X || !K.Y) return; let i = 0; for (const q of A) if (this.tvI(q, X)) { const [u, v] = this.tvUV(G, X, q.x, q.z), n = platta(u, v), g = K.ljus[i++]; if (!g) break; if (n < 0) g.position.y = -99; else g.position.set(K.fl[n].x, Y + .07, K.fl[n].z); } for (; i < 3; i++) K.ljus[i].position.y = -99;
    i = 0; for (const q of A) if (this.tvI(q, Q)) { const [u, v] = this.tvUV(G, Q, q.x, q.z), [x, z] = this.tvP(G, X, u, v), g = K.gubbe[i++]; if (!g) break; g.position.set(x, Y + .1, z); g.rotation.y = T0 * 3; } for (; i < 3; i++) K.gubbe[i].position.y = -99;
    for (const q of A) if (this.tvI(q, Q) && Math.abs(q.y - Y) < .25) { const [u, v] = this.tvUV(G, Q, q.x, q.z), n = platta(u, v); if (n >= 0 && !K.vag.has(n)) { const f = K.fl[n]; if (T0 - f.t > 3.4) { f.t = T0 + .22; if (q === j) { play('kross'); this.hud.num(j.x, j.y + 2.4, j.z, 'Oj!', 'me'); } this.burst(f.x, Y, f.z, 12, '#9d99b4', 4); } } }
    for (const f of K.fl) { const t = T0 - f.t; f.m.position.y = t < 0 ? Y - .06 * rnd() : t < 2.6 ? Y - Math.min(9, t * t * 14) : Y; f.m.visible = !(t > .7 && t < 2.6); }
    if (jY) { const [u, v] = this.tvUV(G, Q, j.x, j.z); if (j.y < Y - .55 && !j.dead) { const [x, z] = this.tvP(G, Q, 0, -6.4); play('splash'); this.burst(j.x, Y - .4, j.z, 40, '#bfeeff', 7, { e: 1 }); this.stall(x, z, Y + .05); this.vant = 0; this.hurt(this.st.hp * .07, null, { fall: 'het' }); if (T0 - (K.tst || -99) > 9) { K.tst = T0; this.hud.toast(['Plask! Tillbaka till början. Kompisen har kartan.', 'Fel platta. Fråga din kompis om vägen.', 'Den plattan satt visst inte fast.'][rnd() * 3 | 0]); } } else if (v > 4.7 && j.ground && j.y > Y - .2) this.tvKlar(G, h); }
    if (jX) this.tvStor(G, h, X, 0, 9);
  },
  tv_klock(G, h, X, Q, jX, jY, dt) { for (const o of G.sak) if (o.kind === 'tvk' && o.del === h && o.m) { const t = this.time - (G.tv.sist[o.k] ?? -99); o.m.rotation.x = t < 3 ? Math.sin(t * 7) * .5 * (1 - t / 3) : 0; } },
  tv_byte(G, h, X, Q, jX, jY, dt) {
    const V = G.tv; for (const r of [X, Q]) { const o = V.krist[r.k], t = this.time - (V.sist[r.k] ?? -99); if (o && o.m) { const s = t < SKOLD + LADDA ? .9 + .5 * Math.min(1, t / (SKOLD + LADDA)) : 2.1 + .12 * Math.sin(this.time * 3); o.m.scale.setScalar(s); o.m.rotation.y += dt * (t < SKOLD ? 5 : .7); }
      const e = this.en.find(e => e.rum === G.rum[r.k].id && e.mast && !e.dead); let m = V.skold[r.k]; if (e && this.tvSkold(e)) { if (!m) { m = V.skold[r.k] = glod(stolpe(), '#c49aff', 1, 2); this.scene.add(m); G.dorr.push({ t: 'platta', tv: 1, m, box: null }); } m.visible = true; const w = e.r * 2 + 1.1; m.scale.set(w, e.h + .7, w); m.position.set(e.x, e.y - .1, e.z); m.rotation.y = this.time * .6; } else if (m) m.visible = false; }
    if ((jX || jY) && this.tvRens(G, [X.k, Q.k], h, dt)) this.tvKlar(G, h);
  },
  tv_tvill(G, h, X, Q, jX, jY, dt) {
    const V = G.tv, W = V.tw[h] = V.tw[h] || { sett: {}, t: 0 }, L = [X, Q].map(r => this.en.some(e => e.rum === G.rum[r.k].id && e.mast && !e.dead)); [X, Q].forEach((r, i) => { if (L[i]) W.sett[r.k] = 1; }); if (!W.sett[X.k] || !W.sett[Q.k]) { if (!L[0] && !L[1] && (jX || jY) && this.tvRens(G, [X.k, Q.k], h, dt)) this.tvKlar(G, h); return; }
    if (L[0] !== L[1]) { if (!W.t) this.hud.toast(`Den andra tvillingen måste falla inom ${SAMT} sekunder!`); W.t += dt; if (W.t > SAMT) { W.t = 0; const r = L[0] ? Q : X, R = G.rum[r.k], [x, y, z] = G.at(r); this.hud.toast('Tvillingen reste sig igen. Fäll dem samtidigt!'); play('roar'); this.burst(x, y + 1, z, 40, '#c49aff', 7, { e: 1 }); if (this.tvLed()) this.halFi(G, R, x, y, z, 1, 1); W.sett[r.k] = 0; W.vt = this.time; } } else W.t = 0;
    if (!L[0] && !L[1] && (jX || jY) && this.tvRens(G, [X.k, Q.k], h, dt)) this.tvKlar(G, h);
  },

  // ---- klockor och kristaller: ett slag skickas till de andra ----
  tvkUse(o) { this.tvSla(o.G, o.k); },
  tvKrossa(G, x, y, z, r) { for (const o of G.sak) if (o.kind === 'tvk' && !(G.k & HB << o.del) && Math.hypot(o.x - x, o.z - z) < r + 2 && Math.abs(y - G.Y) < 5) this.tvSla(G, o.k); },
  tvSla(G, k, nat) {
    const V = G.tv, r = G.P.R[k], T0 = this.time, h = r.del, x = G.sak.find(o => o.kind === 'tvk' && o.k === k); if (!x || G.k & HB << h) return; const t = T0 - (V.sist[k] ?? -99);
    if (r.typ === 'klock') {
      if (t < 1.2) return; V.sist[k] = T0; if (!nat && this.nat) this.natUt(['tv', G.s.id, 's', k]); if (dist(this.jag, x) < 50) play('ton' + (r.roll ? 0 : 2), 0); this.fx(0, x.x, G.Y + .2, x.z, 5, '#ffcf3c', .6); this.burst(x.x, G.Y + 3.4, x.z, 16, '#ffcf3c', 5, { e: 1 });
      if (T0 - (V.sist[r.par] ?? -99) > RING || T0 - (V.nt || -99) < 2.5) { if (!nat && !(this.tvTip > T0)) { this.tvTip = T0 + 25; this.later(RING, () => { if (!(G.k & HB << h) && T0 - (V.sist[r.par] ?? -99) > RING && (V.sist[r.par] ?? -99) < T0) this.hud.toast('Klockorna måste ringa samtidigt. Räkna till tre ihop!'); }); } return; }
      V.nt = T0; const n = V.n[h] = (V.n[h] || 0) + 1; if (this.nat) this.natUt(['tv', G.s.id, 'n', h, n]); this.tvRing(G, h, n); if (n >= 3) { if (!nat || this.tvLed()) this.tvKlar(G, h); } else if (this.tvLed()) for (const q of [k, r.par]) this.tvVag(G, q, 2 + (n > 1 ? 1 : 0) + (this.natAntal > 1 ? 1 : 0)); return;
    }
    if (t < SKOLD + LADDA) { if (!nat) { if (t > .6 && !(this.tvLa > T0)) { this.tvLa = T0 + 3; this.hud.num(x.x, G.Y + 3, x.z, 'Laddar …', 'dot'); play('no'); } } return; }
    V.sist[k] = T0; V.opp[r.par] = T0 + SKOLD; if (!nat && this.nat) this.natUt(['tv', G.s.id, 's', k]); play('kross'); this.burst(x.x, G.Y + 1.6, x.z, 30, '#c49aff', 7, { e: 1 }); const e = this.en.find(e => e.rum === G.rum[r.par].id && e.mast && !e.dead); if (e) { this.hud.num(e.x, e.y + e.h + .6, e.z, 'Nu!', 'perf'); this.burst(e.x, e.y + e.h * .5, e.z, 26, '#c49aff', 7, { e: 1 }); } if (this.rumNu === G.rum[r.par].id) { this.hud.toast('Skölden är nere! Slå nu!'); play('perfect'); }
  },
  tvRing(G, h, n) { const V = G.tv; for (const k of ['V' + h, 'H' + h]) { const [x, y, z] = G.at(G.P.R[k]); this.fx(0, x, y + .2, z, 7, '#fff6c8', .7); } play('level'); if (this.rumNu && [G.rum['V' + h].id, G.rum['H' + h].id].includes(this.rumNu) && n < 3) this.hud.toast(`Samtidigt! ${n} av 3.`); },
  tvVag(G, k, n) { const R = G.rum[k]; for (let i = 0; i < n; i++) { const [x, z] = this.tvP(G, R.r, Math.cos(i * 2.4 + 1) * 4.8, Math.sin(i * 2.4 + 1) * 4.8); this.burst(x, G.Y + .6, z, 16, '#b98aff', 4, { e: 1 }); this.halFi(G, R, x, G.Y, z, 0, 1); } play('surr'); },
  tvIn(g, m) {
    const G = (this.hal || []).find(q => q.s.id === m[1] && q.tv); if (!G) return; const V = G.tv; if (m[2] === 's') { if (Object.hasOwn(G.P.R, m[3]) && G.P.R[m[3]].typ) this.tvSla(G, m[3], 1); }
    else if (m[2] === 'n') { const h = H(m[3], 0, 5), n = H(m[4], 1, 3, 1); if (n > (V.n[h] || 0)) { V.n[h] = n; V.nt = this.time; this.tvRing(G, h, n); } } else if (m[2] === 'p') { const i = H(m[3], 0, 3); if (i !== V.bi) { V.bi = i; V.bH = 0; } }
  },

  // ---- sköldar ----
  tvBoss() { const e = this.boss; return e && e.id === 'portvakten' && !e.sleep && !e.dead ? e : null; },
  tvSkold(e) { const G = this.G, V = G.tv; if (!e.rum || !e.rum.startsWith(G.s.id + ':')) return false; if (e.id === 'portvakten') return !e.sleep && !(V.bOpp > this.time); if (!e.mast) return false; const r = G.P.R[e.rum.slice(G.s.id.length + 1)]; return !!r && r.typ === 'byte' && !(V.opp[r.k] > this.time); },
  tvStuds(e, o) { if (e.st === 'idle' || e.st === 'home') { e.st = 'chase'; e.t = 0; e.agro = 1; } if (o.dot || e.stT > this.time) return; e.stT = this.time + .5; play('kross', .1); this.hud.num(e.x, e.y + e.h + 1, e.z, e.boss ? 'Låst!' : 'Sköld!', 'dot'); this.burst(e.x, e.y + e.h * .5, e.z, 8, '#c49aff', 5, { e: 1 }); },
  tvBossT(G, dt, A) {
    const V = G.tv, e = this.tvBoss(), B = this.boss, D = B && B.id === 'portvakten' && B.a.p.dorrL ? B.a.p : null, T0 = this.time; if (e && e.G.s.id === G.s.id) {
      const p = V.pl.find(p => p.bp === V.bi); if (p.on) { if (!(V.bOpp > T0)) { this.hud.num(e.x, e.y + e.h + .8, e.z, 'Öppet!', 'perf'); play('chest'); } V.bOpp = T0 + 2.6; V.bH += dt; }
      if (!e.fj && this.nat && (V.bS = (V.bS || 0) - dt) < 0) { V.bS = 3; this.natUt(['tv', G.s.id, 'p', V.bi]); }
      if (!e.fj && V.bH > (e.P2 ? HALL * .7 : HALL)) { const q = p.vem || this.jag, L = V.pl.filter(o => o.bp !== undefined && o !== p).sort((a, b) => dist(b, q) - dist(a, q)); V.bi = L[rnd() < .7 ? 0 : 1].bp; V.bH = 0; if (this.nat) this.natUt(['tv', G.s.id, 'p', V.bi]); } if (V.bv !== V.bi) { if (V.bv !== undefined) { this.hud.toast('Plattan flyttade sig!'); play('surr'); } V.bv = V.bi; }
    }
    if (D) { const v = V.bOpp > T0 || B.sleep || B.dead ? 2 : 0; V.dv = (V.dv || 0) + (v - (V.dv || 0)) * Math.min(1, dt * 7); D.dorrL.rotation.y = -V.dv; D.dorrR.rotation.y = V.dv; }
  },

  // ---- monstren ----
  tvFolk(G, R, r, x, y, z) {
    R.st = 1; R.t0 = this.time; const mer = this.natAntal, sta = (u, v, m) => { const [a, b] = this.tvP(G, r, u, v); return this.halFi(G, R, a, y, b, m); };
    if (r.t === 'mote') { const n = 4 + mer; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + .4; sta(Math.cos(a) * 8, Math.sin(a) * 8, i === 0 && G.L > 5); } return; }
    if (r.typ === 'hall' && !r.roll) { const n = 3 + mer; for (let i = 0; i < n; i++) sta((i % 3 - 1) * 3.4, i < 3 ? 1.5 : 4.5, i === 1 && G.L > 9); } else if (r.typ === 'karta' && r.roll) { sta(-6, -3); if (G.L > 9 || mer > 1) sta(6, 3); } else if (r.typ === 'ljus' && !r.roll) { sta(-2, -2); sta(2, 2); if (mer > 1 || G.L > 12) sta(3, -2); } else if (r.typ === 'byte') { sta(0, 1, 1); sta(-4, -1); if (mer > 1) sta(4, -1); } else if (r.typ === 'tvill') { sta(0, 1, 1); if (mer > 1 || G.L > 9) sta(-4, 0); }
  },

  // ---- rutan uppe till vänster ----
  tvMal(G) {
    const V = G.tv, R = G.P.R, j = this.jag, [bx, by, bz] = G.at(R.B), k = this.rumNu ? this.rumNu.slice(G.s.id.length + 1) : null, r = k && R[k]; if (G.k & BOSS) return { t: 'Klart! Hoppa ut när du vill', sub: G.n, x: bx, z: bz - 7, y: by + 6 };
    if (G.k & DORR) { const p = V.pl.find(p => p.bp === V.bi), e = this.tvBoss(); return e ? { t: V.bOpp > this.time ? 'Porten är öppen. Slå!' : 'Någon måste stå på plattan', sub: 'Portvakten går bara att skada när plattan hålls nere', x: p.x, y: G.Y + 2.4, z: p.z } : { t: 'Besegra Portvakten', sub: `${G.n}, nivå ${G.L}`, x: bx, z: bz, y: by + 5 }; }
    const van = this.nat && [...this.vanner.values()].find(g => samma(g.vh, this.vh) && g.rum), vk = van && van.rum.slice(G.s.id.length + 1); let h = 0; while (G.k & HB << h) h++; const T1 = { hall: [['Stå på plattan', 'Då är gallret hos din kompis öppet'], ['Rensa rummet bakom gallret', 'Det är öppet så länge din kompis står på plattan']], karta: [['Gå på de gröna plattorna', 'Din kompis ser var du står'], ['Följ ljuset över golvet', 'Din kompis har kartan. Fel platta faller']], ljus: [['Stå på samma färg som väggen', 'Då släcks den hos din kompis'], ['Gå genom ljusväggarna', 'Din kompis släcker dem med sina plattor']], klock: [['Ring samtidigt', `${V.n[h] || 0} av 3. Räkna till tre ihop`], 0], byte: [['Slå på kristallen', 'Då faller skölden i din kompis rum. Och tvärtom'], 0], tvill: [['Fäll båda tvillingarna samtidigt', V.tw[h] && V.tw[h].t ? `${Math.ceil(SAMT - V.tw[h].t)} sekunder kvar` : 'En i varje rum'], 0] };
    if (r && r.del === h && vk === k && this.tvAlla().every(q => this.tvI(q, r))) { const q = R[(k[0] === 'V' ? 'H' : 'V') + h]; return { t: 'En av er ska ta andra gången', sub: 'Här behövs en på varje sida', x: G.s.x + .5 + q.x, y: G.Y + 3, z: G.s.z + .5 + q.z }; }
    if (r && r.del === h) { const a = T1[r.typ][r.roll ? 0 : 1] || T1[r.typ][0]; return { t: a[0], sub: a[1] }; }
    const sida = vk === 'V' + h ? 'H' : vk === 'H' + h ? 'V' : null, q = sida ? R[sida + h] : null; if (r && r.del !== undefined && r.del < h || r && r.t === 'mote' || r && r.t === 'tstart' || !r) return { t: sida ? 'Ta den andra gången' : 'Ta varsin gång', sub: `${G.n}, nivå ${G.L}. Del ${h + 1} av 6`, ...(q ? { x: G.s.x + .5 + q.x, y: G.Y + 3, z: G.s.z + .5 + q.z } : {}) }; return { t: 'Hjälp varandra framåt', sub: `Del ${h + 1} av 6` };
  },

  // ---- krafterna i sakerna från Portvakten ----
  natNarm(r) { if (this.nat) for (const g of this.vanner.values()) if (g.sett && !g.borta && !g.dead && g.d < r) return true; return false; },
  dingdong(k) { const p = this.jag; play('ton1', 0); this.later(.22, () => play('ton0', 0)); this.fx(0, p.x, p.y + .2, p.z, 6, '#ffcf3c', .6); this.heal(Math.round(this.st.hp * .05 * k)); this.sangTill(2, .05 * k, 12); this.each(p.x, p.y, p.z, 5, e => { if (!e.boss) this.hit2(e, .15, { kb: 1, stun: .7, noT: 1 }); }); },

  // ---- Portvakten har fallit ----
  tvaDod(e) {
    const s = this.s, G = (this.hal || []).find(q => q.s.id === e.G.s.id) || e.G, { x, z } = e, y = e.y + 2, L = this.natL(e.L), v = VIRR[this.vh ? this.vh[0] : 12], V = s.virr = s.virr || {}, first = !V[v.id], own = UNIKA.filter(u => u.from === 'portvakten'), nya = own.filter(u => !s.sam[u.id]); play('roar'); this.shake = .9; this.slow = 1; this.hud.boss(null); for (const q of this.en) if (q.add && !q.dead) this.kill(q); for (const h of this.hj) if (h.bos) h.t = 99; this.slapp(G);
    V[v.id] = (V[v.id] || 0) + 1; s.virrN = (s.virrN || 0) + 1; s.tvN = (s.tvN || 0) + 1; if (first && nya.length || rnd() < .35) { const l = nya.length ? nya : own; this.drop(makeUnik(l[rnd() * l.length | 0].id, L + 1, rnd() < .12 ? 5 : 4), x, y, z); } else this.drop(makeItem(L + 1, s.cls, { s, luck: 12 }), x, y, z);
    this.drop(makeItem(L + 1, s.cls, { s, luck: 8 }), x, y, z); for (let i = 0; i < 2; i++) this.dropB(x, y, z); for (let i = 0; i < 14; i++) this.dropC('mynt', x, y, z, 5 + L); this.kanskeP(first ? 1 : .35, x, y, z); this.kanskeH(first ? .35 : .15, x, y, z, 1);
    this.setGro(G, BOSS); this.hud.banner('Portvakten är besegrad!', first ? `${v.n} är klar för första gången!` : 'Den hade stängt för dagen'); const [a, b, c] = G.at(G.rum.B.r); this.later(1.6, () => { this.burst(a, b + .8, c, 30, '#ffb13c', 6, { e: 1 }); this.chest(G.s.id + '.slut', a, b, c, 3, { L: L + 1 }); if (first) this.chest(G.s.id + '.ny', a - 3, b, c, 3, { L: L + 1 }); this.virrKlar(G); }); this.persist();
  },
};
