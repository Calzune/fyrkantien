// Händelser ute i världen: meteorregn, byar som anfalls, guldvagnen och kakregnet. Blandas in i Game.
import { MODELS, propGeo } from './models.js';
import { Vox, cached } from './vox.js';
import { SEA, VILLAGE, hash2 } from './world.js';
import { BYAR } from './byar.js';
import { play } from './audio.js';
const rnd = Math.random, fl = Math.floor, PI = Math.PI, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
// t: hur länge den pågår. vanta: hur länge den väntar på att någon kommer. r: hur nära man måste vara
export const HAND = {
  meteor: { n: 'Meteorregn', ny: 'Det regnar sten från himlen', t: 42, vanta: 170, r: 34, col: '#ff8a4a' },
  anfall: { n: 'Byn anfalls', ny: 'Tre vågor är på väg in', t: 300, vanta: 210, r: 46, col: '#ff4a4a' },
  vagn: { n: 'Guldvagnen', ny: 'En gris har stulit en hel vagn med guld', t: 80, vanta: 80, r: 90, col: '#ffd34d' },
  kakor: { n: 'Kakregn', ny: 'Det regnar pepparkakor. Fånga dem, men inte de brända', t: 36, vanta: 170, r: 30, col: '#ffb07a' },
};
const BYN = [{ id: 'village', n: 'Halmbo', x: VILLAGE.x, z: VILLAGE.z }, ...BYAR.slice(0, 3).map(b => ({ id: b.id, n: b.n, x: b.x, z: b.z }))];
const VAG = [['skivling', 'hornbagge', 'kottjon', 'surrfia'], ['hornbagge', 'skramman', 'surrfia', 'knallfro'], ['frusling', 'kottjon', 'skuggvarg', 'frusling'], ['skramlare', 'stickling', 'sandlarv', 'skramlare'], ['slemkub', 'sporpase', 'skivling', 'slemkub']];
Object.assign(propGeo, {
  kaka: b => cached('kak' + (b ? 1 : 0), () => { const v = new Vox(13, 13, 3), c = b ? '#3a2a24' : '#c8803c', d = b ? '#241a18' : '#a8642c'; for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) { const q = Math.hypot(x - 6, y - 6); if (q < 6.4) v.box(x, y, 0, 1, 1, 3, q > 5.2 ? d : c, .06); } if (!b) for (const [x, y] of [[3, 7], [6, 4], [9, 8], [6, 9], [8, 3], [3, 4]]) v.box(x, y, 0, 2, 1, 3, '#fff4e0'); return v.geo(.075, 6.5, 0, 1.5); }),
  sten: () => cached('mst', () => { const v = new Vox(12, 12, 12); v.ball(6, 6, 6, 6, 5.6, 6, '#5a4a4e', .2); for (let i = 0; i < 26; i++) { const x = hash2(i, 1, 8) * 12 | 0, y = hash2(i, 2, 8) * 12 | 0, z = hash2(i, 3, 8) * 12 | 0; if (v.get(x, y, z) >= 0) v.box(x, y, z, 2, 1, 1, '#ff9a3c'); } v.glow('#ff9a3c'); return v.geo(.1, 6, 6, 6); }),
});
// Grisen som drar en vagn med guld
MODELS.guldvagn = () => {
  const a = MODELS.guldgris(), g = cached('gvagn', () => { const v = new Vox(22, 22, 34), t = '#8a5a34', j = '#5b3a22'; v.box(2, 6, 0, 18, 2, 24, t, .12); v.box(2, 8, 0, 2, 6, 24, t, .12).box(18, 8, 0, 2, 6, 24, t, .12).box(2, 8, 0, 18, 6, 2, t, .12).box(2, 8, 22, 18, 5, 2, t, .12); for (const y of [9, 12]) v.box(1, y, 0, 20, 1, 24, j);
    v.box(4, 8, 2, 14, 5, 20, '#e8a820', .14); v.ball(11, 13, 12, 7, 6, 9, '#ffd34d', .2); for (const [x, y, z, c] of [[7, 17, 9, '#ff5a6a'], [13, 17, 14, '#6ad0ff'], [10, 18, 12, '#8df07a']]) v.box(x, y, z, 2, 2, 2, c); for (const x of [0, 20]) for (const z of [4, 18]) for (let y = 0; y < 11; y++) for (let k = -5; k < 6; k++) { const q = Math.hypot(y - 5, k); if (q < 5.6 && (q > 3.8 || !k || y === 5)) v.box(x, y, z + k, 2, 1, 1, q > 3.8 ? j : '#a87440'); }
    v.box(5, 7, 24, 1, 1, 10, j).box(16, 7, 24, 1, 1, 10, j); v.glow('#ff5a6a', '#6ad0ff', '#8df07a', '#ffd34d'); return v.geo(.095, 11, 0, 34); });
  a.add('vagn', g, 0, -.3, -.1, 'torso'); a.top = 2.1; return a;
};
export const Handelse = {
  handChef() { if (!this.nat) return true; for (const g of this.vanner.values()) if (g.sett && !g.borta && this.fore(g.pid, this.mig)) return false; return true; }, // en i sällskapet bestämmer när något händer
  handMeddela(m) { if (this.nat) this.natUt(m); },
  handD(h = this.ha) { return Math.hypot(h.x - this.jag.x, h.z - this.jag.z); },
  handTick(dt) {
    const h = this.ha, s = this.s; if (!h) { if (s.quest > 4 && this.maxE !== 0 && this.handChef() && (this.haT -= dt) < 0) { this.haT = 25; this.handForsok(); } return; }
    const H = HAND[h.typ], d = this.handD(), p = this.jag, ute = !this.G && !this.borta(p) && !p.dead; h.t += dt;
    if (!h.st) { if (ute && d < H.r && (h.typ === 'vagn' || h.typ === 'anfall' || this.t.ready(fl(h.x), fl(h.z)))) { this.handIgang(); this.handMeddela(['ha1', h.id]); } else if (h.t > H.vanta) { if (h.typ === 'anfall') this.hud.toast(`${h.by} klarade sig själva. Med stekpannor.`); this.handSlut(0); } return; }
    h.t1 += dt; this['hand_' + h.typ](h, H, dt, d, ute && d < H.r + 24);
  },
  handForsok(typ) { // hitta på något nära någon i sällskapet
    const L = this.allaP().filter(g => !g.dead && !this.borta(g) && !(g === this.jag ? this.G : g.rum)); if (!L.length || this.bossNu() || this.lagNara(50)) return; const q = L[rnd() * L.length | 0], N = q === this.jag ? this.s.level : q.L || this.s.level; let T = typ ? [typ] : Object.keys(HAND).filter(k => k !== this.haSist).sort(() => rnd() - .5);
    for (const k of T) { const P = k === 'anfall' ? this.handBy(q) : this.handPlats(q, k, N); if (!P) continue; const R = this.t.world.regionLevel(P.x, P.z); this.haSist = k; const o = [fl(rnd() * 1e9), k, P.x, P.z, Math.max(R, N - 1), fl(rnd() * 1e6), P.n || '']; this.handNy(...o); this.handMeddela(['ha', ...o, 0, 0]); return true; }
  },
  handBy(q) { const B = BYN.filter(b => this.s.sett['r_' + b.id] && Math.hypot(b.x - q.x, b.z - q.z) < 700).sort((a, b) => Math.hypot(a.x - q.x, a.z - q.z) - Math.hypot(b.x - q.x, b.z - q.z)); return B[0]; },
  handPlats(q, k, N) {
    const w = this.t.world, [a0, a1] = k === 'vagn' ? [34, 18] : [48, 50]; for (let i = 0; i < 50; i++) {
      const a = rnd() * 6.28, d = a0 + rnd() * a1, x = Math.round(q.x + Math.sin(a) * d) + .5, z = Math.round(q.z + Math.cos(a) * d) + .5, y = w.colH(fl(x), fl(z)); if (y < SEA + 2 || this.safe(x, z) || w.regionLevel(x, z) > N + 4) continue; let v = 0; for (let j = 0; j < 14; j++) { const b = j * 1.26, r1 = j < 5 ? 7 : j < 9 ? 13 : 18, i1 = Math.sin(b) * r1, k1 = Math.cos(b) * r1, h = w.colH(fl(x + i1), fl(z + k1)); v = Math.max(v, Math.abs(h - y) * (r1 > 14 ? .7 : 1), h < SEA + 1 ? 99 : 0); }
      if (v > 7 || w.fixed.some(f => Math.hypot(f.x - x, f.z - z) < f.r + 26) || w.stampsNear(x, z).some(f => Math.hypot(f.x - x, f.z - z) < f.r + 22)) continue; return { x, z };
    } return null;
  },
  handNy(id, typ, x, z, L, frö, by) {
    this.handBort(); const h = this.ha = { id, typ, x, z, L, fro: frö, by, y: this.t.world.colH(fl(x), fl(z)) + 1, t: 0, t1: 0, st: 0, i: 0, n: 0, m: [], ag: null, vag: 0, mod: 1, kvar: 0 }, H = HAND[typ], d = this.handD(); if (this.G || this.borta(this.jag)) return;
    play('rare'); const n = typ === 'anfall' ? `${by} anfalls!` : `${H.n}!`; if (d < 130) this.hud.banner(n, `${H.ny}. ${Math.round(d)} m bort`); else this.hud.toast(`${n} ${H.ny}. ${typ === 'anfall' ? 'Res dit från kartan.' : 'Leta efter ljuset.'}`);
  },
  handIgang() { const h = this.ha; if (!h || h.st) return; h.st = 1; h.t1 = 0; if (this.handD() < 140 && !this.G) { play('wind', 0); this.hud.banner(h.typ === 'anfall' ? `Försvara ${h.by}!` : HAND[h.typ].n, { meteor: 'Spring undan ringarna. Den sista är störst', anfall: 'Släpp inte fram dem till mitten', vagn: 'Slå på den så trillar det guld', kakor: 'Spring dit skuggorna syns' }[h.typ]); } },
  handBort() { const h = this.ha; if (h) for (const q of h.m) this.scene.remove(q.m || q); this.ha = null; },
  handSlut(vann, rar = 3) { // vann: får belöning om man är med
    const h = this.ha; if (!h) return; const H = HAND[h.typ], nara = this.handD() < H.r + 34 && !this.G && !this.borta(this.jag), s = this.s, X = h.x, Z = h.z; this.handBort(); this.haT = 330 + rnd() * 210; for (const e of this.en) if (e.plats && e.plats.startsWith(`h${h.id}:`)) e.noDe = 0; if (!vann || !nara) return;
    const g = Math.round((40 + h.L * 16) * (rar > 2 ? 1 : .5)); s.gold += g; s.hand = (s.hand || 0) + 1; this.xp(this.natXp(Math.round(this.eXp(h.L) * (rar > 2 ? 9 : 4))), 'h'); play('level'); const L = this.jag, a = Math.atan2(X - L.x, Z - L.z), d = Math.min(3, Math.hypot(X - L.x, Z - L.z)), x = L.x + Math.sin(a) * d, z = L.z + Math.cos(a) * d; if (rar > 0) this.chest('h_' + h.id, x, this.t.floor(x, L.y + 2.5, z), z, rar, { L: h.L + 1 }); return g;
  },
  handEgna(h) { const q = `h${h.id}:`; return this.en.filter(e => !e.dead && e.plats && e.plats.startsWith(q)); },
  // Den som är närmast styr monstren. Försvinner den så tar någon annan över
  handMin(h, nara) { const g = h.ag && h.ag !== this.mig && this.vanner.get(h.ag); if (h.ag === this.mig) return true; if (!this.nat) { h.ag = this.mig; return true; } if (nara && (!g || g.borta || Math.hypot(g.x - h.x, g.z - h.z) > 120)) { h.ag = this.mig; this.natUt(['hag', h.id]); return true; } return false; },

  // ---- meteorregn och kakor: samma frö ger samma regn hos alla ----
  hand_meteor(h, H, dt, d, med) {
    const N = fl(Math.min(h.t1, H.t - 4) / .42); while (h.i < N) { const i = h.i++; if (d > 75) continue; const a = hash2(h.fro, i, 1) * 6.283, r = Math.sqrt(hash2(h.fro, i, 2)) * 21, x = h.x + Math.sin(a) * r, z = h.z + Math.cos(a) * r, y = this.t.floor(x, h.y + 9, z); this.meteor(h, x, y, z, 2.5, 1.15, 1, .85, () => { if (!med) return; if (i % 4 === 0) for (let k = 0; k < 2; k++) this.dropC('mynt', x, y + .8, z, 3 + h.L); if (i % 24 === 11) this.dropB(x, y + .8, z); }); }
    if (h.t1 > H.t - 2.5 && !h.stor) { h.stor = 1; const y = this.t.floor(h.x, h.y + 9, h.z); if (d < 80) { play('roar'); this.hud.toast('Den största kommer nu. Spring!'); this.meteor(h, h.x, y, h.z, 9, 2.6, 4.2, 2.4, () => {}); } }
    if (h.t1 > H.t + .6) { const min = this.handMin(h, d < 60), L = h.L, X = h.x, Z = h.z; if (min && d < 90 && this.t.ready(fl(X), fl(Z))) { const e = this.spawn('stenbuse', X, Z, L + 1, { noDe: 0 }); this.mast(e, 2); e.namn = 'Rymdklumpen'; e.agro = 1; } const g = this.handSlut(1); if (g) this.hud.banner('Du överlevde regnet!', `Något följde med ner. +${g} mynt`); }
  },
  meteor(h, x, y, z, R, tid, sc, kraft, cb) { const m = this.mesh(propGeo.sten(), x - 8, y + 26, z - 6); m.scale.setScalar(sc); h.m.push(m); const t = this.tell(0, x, y, z, R, R, 0, tid, () => { this.scene.remove(m); const p = this.jag, q = Math.hypot(p.x - x, p.z - z); play('boom', .12); if (q < 45) this.shake = Math.max(this.shake, R > 5 ? .7 : .12); this.burst(x, y + .5, z, R > 5 ? 90 : 16, '#ff9a4a', R > 5 ? 14 : 7, { e: 1, s: R > 5 ? .4 : .22 }); this.burst(x, y + .3, z, R > 5 ? 50 : 8, '#7a6a5a', 6, { s: .24 }); this.fx(0, x, y + .15, z, R * 1.15, '#ff9a4a', .4); if (q < R && Math.abs(p.y - y) < 3) { this.p = p; this.hurt(this.eDmg(h.L) * kraft, null, { L: h.L }); } for (const e of this.en) if (!e.fj && !e.dead && !e.boss && Math.hypot(e.x - x, e.z - z) < R) { e.hp = Math.max(1, e.hp - e.max * .2); e.stun = Math.max(e.stun || 0, .8); } cb(); }); t.fall = m; t.f0 = [x - 8, y + 26, z - 6]; if (!t.m) this.fx(4, x, y + .08, z, R, '#ff4a2a', tid); },
  hand_kakor(h, H, dt, d, med) {
    const N = fl(Math.min(h.t1, H.t - 3) / .3), p = this.jag; while (h.i < N) { const i = h.i++; if (d > 75) continue; const a = hash2(h.fro, i, 1) * 6.283, r = Math.sqrt(hash2(h.fro, i, 2)) * 17, x = h.x + Math.sin(a) * r, z = h.z + Math.cos(a) * r, y = this.t.floor(x, h.y + 9, z), b = hash2(h.fro, i, 3) < .2 ? 1 : 0, m = this.mesh(propGeo.kaka(b), x, y + 15, z); m.scale.setScalar(1.35); h.m.push({ m, x, y, z, b, h: 15, t: 0 }); this.fx(4, x, y + .08, z, .9, b ? '#5a3a34' : '#ffd08a', 1.5); }
    for (let i = h.m.length - 1; i >= 0; i--) { const k = h.m[i]; k.h = Math.max(0, k.h - dt * 9); if (!k.h) k.t += dt; k.m.position.y = k.y + k.h + .15; k.m.rotation.y += dt * 3; const tag = med && k.h < 2 && Math.hypot(k.x - p.x, k.z - p.z) < 1.35 && Math.abs(k.y - p.y) < 2.4; if (tag) { if (k.b) { h.n = Math.max(0, h.n - 2); play('no'); this.hud.num(k.x, k.y + 2, k.z, 'Bränd! -2', 'me'); this.burst(k.x, k.y + .6, k.z, 10, '#3a2a24', 4); } else { h.n++; play('coin', .1); this.hud.num(k.x, k.y + 2, k.z, '+1', 'heal'); this.burst(k.x, k.y + .6, k.z, 8, '#c8803c', 3); if (h.n % 5 === 0) this.heal(Math.round(this.st.hp * .1)); } } if (tag || k.t > 3.2) { this.scene.remove(k.m); h.m.splice(i, 1); } }
    if (h.t1 > H.t) { const n = h.n, r = n >= 19 ? 3 : n >= 9 ? 2 : 0, g = this.handSlut(med && n > 3, r); if (med) this.hud.banner(n >= 19 ? 'Kakmästare!' : n >= 9 ? 'Bra fångat!' : `${n} kakor`, g ? `${n} kakor fångade, +${g} mynt` : 'Resten åt marken upp');  }
  },
  // ---- byn anfalls i tre vågor ----
  hand_anfall(h, H, dt, d, med) {
    const min = this.handMin(h, d < 70), E = this.handEgna(h); if (!min) return; h.kvar = E.length; h.ute = d > 95 ? (h.ute || 0) + dt : 0; if (h.ute > 30) { this.handMeddela(['hsl', h.id, 0]); this.hud.toast(`${h.by} klarade sig själva. Med stekpannor.`); this.handSlut(0); return; }
    if ((h.nt = (h.nt || 0) - dt) < 0) { h.nt = 1; this.handMeddela(['hst', h.id, h.vag, Math.round(h.mod * 100), h.kvar]); }
    if (!E.length) { h.paus = (h.paus ?? 1.5) - dt; if (h.paus > 0) return; if (h.vag >= 3) { this.handMeddela(['hsl', h.id, 1]); this.handVann(h); return; } h.paus = 3.5; h.vag++; this.handVag(h); return; }
    let n = 0; for (const e of E) if (!e.agro && Math.hypot(e.x - h.x, e.z - h.z) < 12) n++; h.mod -= n * dt * .0045; if (h.mod <= 0) { this.handMeddela(['hsl', h.id, 2]); this.handFall(h); }
  },
  handVag(h) {
    const b = this.t.world.domBiome(h.x, h.z), T = VAG[b] || VAG[0], n = 4 + h.vag + this.natAntal * 2, a0 = rnd() * 6.28; this.handRop(h);
    for (let i = 0; i < n; i++) { const a = a0 + (h.vag > 1 && i & 1 ? PI : 0) + (rnd() - .5) * 1.1; let x = h.x, z = h.z; for (let r = 33; r > 14; r -= 3) { x = h.x + Math.sin(a) * r; z = h.z + Math.cos(a) * r; if (this.t.world.colH(fl(x), fl(z)) > SEA) break; } const e = this.spawn(T[rnd() * T.length | 0], x, z, h.L, { b, noDe: 1, plats: `h${h.id}:${h.vag}:${i}` }); e.hx = h.x + (rnd() - .5) * 6; e.hz = h.z + (rnd() - .5) * 6; e.mot = 1; this.burst(e.x, e.y + 1, e.z, 12, '#8a5a4a', 5); if (h.vag === 3 && !i) { this.mast(e, h.L > 8 ? 2 : 1); e.namn = 'Bybrännaren'; } }
  },
  handRop(h) { play('roar'); if (this.handD(h) < 120) this.hud.banner(`Våg ${h.vag} av 3`, h.vag > 2 ? 'Bybrännaren är med. Han heter så av en anledning' : h.vag > 1 ? 'Nu kommer de från två håll' : 'De kommer utifrån'); },
  handVann(h) { const g = this.handSlut(1); if (g) this.hud.banner(`${h.by} är räddat!`, `Alla hus står kvar, även de fula. +${g} mynt`); },
  handFall(h) { const n = this.handD(h) < 90; this.handSlut(0); if (n) this.hud.banner(`${h.by} fick panik`, 'Alla gömde sig i brunnen. Det blir bättre nästa gång'); },
  // ---- guldvagnen ----
  hand_vagn(h, H, dt, d, med) {
    const pl = `h${h.id}:v`; let e = this.en.find(e => e.plats === pl); if (!h.fanns) { if (!e && this.handMin(h, d < H.r) && this.t.ready(fl(h.x), fl(h.z))) { e = this.spawn('guldvagn', h.x, h.z, h.L, { noDe: 1, plats: pl, lt: H.t }); const b = this.t.world.domBiome(h.x, h.z), T = VAG[b] || VAG[3]; for (let i = 0; i < 3 + this.natAntal; i++) { const a = i * 2.1, q = this.spawn(T[i % 4], h.x + Math.sin(a) * 4, h.z + Math.cos(a) * 4, h.L, { b, noDe: 1, plats: `h${h.id}:r${i}` }); q.agro = 1; q.st = 'chase'; } } if (e) h.fanns = 1; else if (h.t1 > 12) this.handSlut(0); return; }
    if (e && !e.dead) { h.borta = 0; h.x = e.x; h.z = e.z; h.y = e.y; const u = e.hp / e.max; h.u0 = h.u0 ?? u; while (med && h.u0 - u > .035) { h.u0 -= .035; this.dropC('mynt', e.x, e.y + 1.4, e.z, 4 + h.L); } if (u > h.u0) h.u0 = u; return; }
    if (e && e.dead) { const g = this.handSlut(1); if (g) this.hud.banner('Vagnen är din!', `Grisen sprang hem utan den. +${g} mynt`); return; } if ((h.borta = (h.borta || 0) + dt) > 3) this.handSlut(0);
  },

  handMal() { // uppdragsrutan visar händelsen när man är i närheten
    const h = this.ha; if (!h || this.borta(this.jag)) return null; const d = this.handD(), H = HAND[h.typ]; if (d > (h.st ? 170 : 120)) return null; const y = h.y + (h.typ === 'vagn' ? 3.4 : 5), kv = Math.max(0, Math.ceil(H.t - h.t1));
    return { t: h.typ === 'anfall' ? `Försvara ${h.by}` : H.n, x: h.x, z: h.z, y, sub: !h.st ? 'Gå dit innan det är över' : h.typ === 'anfall' ? `Våg ${Math.max(1, h.vag)} av 3, ${h.kvar} kvar. Byns mod ${Math.max(0, Math.round(h.mod * 100))} %` : h.typ === 'kakor' ? `${h.n} kakor, ${kv} sekunder kvar` : `${kv} sekunder kvar` };
  },
  // ---- från en kompis ----
  handIn(g, m) {
    const S = (v, a, b, d) => typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : d, typ = m[2]; if (!Object.hasOwn(HAND, typ) || !Number.isInteger(m[1])) return; const h = this.ha; if (h && h.id === m[1] || h && h.st && this.handD() < 90 || !this.fore(g.pid, this.mig) && h) return; const x = S(m[3], -2e4, 2e4), z = S(m[4], -2e4, 1.4e4); if (x === undefined || z === undefined) return; const by = typ === 'anfall' ? BYN.find(b => b.n === m[7]) : 0; if (typ === 'anfall' && !by) return;
    this.handNy(m[1], typ, x, z, S(m[5], 1, 400, 1) | 0, S(m[6], 0, 1e6, 1) | 0, by ? by.n : ''); this.haT = 400; if (m[8]) { this.ha.st = 1; this.ha.t1 = S(m[9], 0, 400, 0); if (typ === 'meteor') this.ha.i = fl(this.ha.t1 / .42); if (typ === 'kakor') this.ha.i = fl(this.ha.t1 / .3); }
  },
  handTillNy(pid) { const h = this.ha; if (h && this.handChef()) this.natTill(pid, ['ha', h.id, h.typ, h.x, h.z, h.L, h.fro, h.by, h.st, h.t1]); },
  handNat(g, m) { const h = this.ha; if (!h || h.id !== m[1]) return; if (m[0] === 'ha1') this.handIgang(); else if (m[0] === 'hag') { if (!(h.ag === this.mig && this.fore(this.mig, g.pid))) h.ag = g.pid; } else if (m[0] === 'hst') { if (h.ag === this.mig) return; h.ag = g.pid; const v = clamp(m[2] | 0, 0, 3); if (v > h.vag) { h.vag = v; this.handRop(h); } h.mod = clamp(m[3] / 100 || 0, 0, 1); h.kvar = clamp(m[4] | 0, 0, 60); } else if (m[0] === 'hsl' && h.typ === 'anfall') { if (m[2] === 1) this.handVann(h); else if (m[2] === 2) this.handFall(h); else this.handSlut(0); } },
};
