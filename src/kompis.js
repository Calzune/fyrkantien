// Kompisspelet i världen. Varje spelare räknar ut monstren som dök upp hos den själv, de andra ser dockor av dem.
// Var och en kan bara själv ta skada, av det som syns på den egna skärmen. Därför känns slag och undanmanövrar rätt också på segt nät.
import './klasser.js';
import { POPP } from './klasser2.js';
import { POPP3 } from './klasser3.js';
import { skepI, SKEPL } from './skepnad.js'; // figurerna måste finnas innan skotten får namn
import { ELS } from './slag2.js';
import { rum, mig, MAXV } from './nat.js';
import { TYPES } from './game.js';
import { hero, MODELS, LOOK, LOOKS, propGeo } from './models.js';
import { NAT } from './vapen.js';
import { CLASS, KIND, kanVapen, SLOTS, AFF, FORM, FIXA, xpNeed } from './items.js';
import { UNIK, SETS, KLOSS, KTAK, MOD, STEN, HALMAX, KRAFT } from './unika.js';
import { DJUR } from './resor.js';
import { DTAK, kronDjur } from './djurniva.js';
import { SEGEL } from './folk.js';
import { rumI } from './grottor.js';
import { MITT } from './halor.js';
import { animate } from './anim.js';
import { play, eko } from './audio.js';
import { SEA, VX, VZ } from './world.js';
import { VIRR } from './virr.js';
import { iHav } from './havet.js';
import { skIn, skUt } from './skepp.js';
import { hinFig, hinRor, packaHin, packaUppHin } from './ridd.js';
import { paAv, packa, packaUpp, platsAv } from './klader.js';

const rnd = Math.random, PI = Math.PI, fl = Math.floor, clamp = (v, a, b) => v < a ? a : v > b ? b : v, r2 = v => Math.round(v * 100) / 100, nu = () => performance.now() / 1000;
const angD = (a, b) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; }, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const N = (v, a, b, d = 0) => typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : d, H = (v, a, b, d = 0) => Math.round(N(v, a, b, d)), har = (o, k) => typeof k === 'string' && Object.hasOwn(o, k), W = 6e6;
export const ren = (s, n = 26) => String(s ?? '').replace(/[<>&"'`\\\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
export const FRASER = ['Hit!', 'Hjälp!', 'Jätte här!', 'Tack!', 'Haha!', 'Vänta!'], ELF = { eld: '#ff9a3c', is: '#9be8ff', blixt: '#ffe66a', gift: '#a4e84a', runa: '#a7b2ff', natt: '#a06cff', ur: '#ff8a7a', guld: '#ffe9a0' }, VFARG = ['#ffd34d', '#ff8ad0', '#8df07a'];
const ST = ['idle', 'chase', 'home', 'wind', 'strike', 'sleep', 'roar', 'walk', 'atk'], HORS = new Set(['swing', 'hit', 'crit', 'shot', 'cast', 'boom', 'slam', 'zap', 'roll', 'jump', 'frys', 'kross', 'splash', 'fyrv', 'heal', 'glide', 'level', 'legend', 'bite', 'surr', 'hona', 'vral', 'yl', 'rot', 'skepnad', 'dunk', 'smock']);
const HJ = ['gryta', 'luva', 'hatt', 'horn', 'krona', 'hjalm'], ATK = ['h1', 'h2', 'h3', 'shot', 'cast', 'spin', 'leap', 'stot', 'kast', 'trum', 'j1', 'j2', 'spark', 'upp', 'fury', 'fspark', 'stamp', 'andas', 'tass', 'tass2', 'ram', 'bit', 'fjad', 'dyk', 'sbash', 'sbash2', 'skast', 'storm', 'orb1', 'orb2', 'drar'], HEX = /^#[0-9a-f]{6}$/i, GEO = ['pil', 'kula', 'kub', 'fjall', 'istapp', 'geting', 'snoboll', 'stenkula', 'not', 'bult', 'raket', 'benpil', 'sjal', 'blad', 'kniv', 'bumr', 'fjader', 'ekollon', 'kotten', 'kivag', 'kastskold', 'skuggbult', 'eldkula'], BYGG = /^[0-9a-z.]{0,700}![0-9a-z.]{0,700}![\w-]{2,9000}$/;
for (const k of GEO) if (propGeo[k]) { const f = propGeo[k]; propGeo[k] = (...a) => { const g = f(...a); if (!g.nm) g.nm = [k, ...a]; return g; }; } // så att en kompis kan rita samma pil

// Saker från en annan telefon litar vi inte på: allt okänt stryks och siffrorna får rimliga tak
export function rensaSak(q) {
  if (!q || typeof q !== 'object' || !SLOTS.includes(q.slot)) return null; const r = H(q.r, 0, 5), L = H(q.L, 1, 300, 1), it = { id: Math.floor(rnd() * 1e9) + 2e9, slot: q.slot, r, L, up: H(q.up, 0, FIXA), name: ren(q.name, 60) || 'Något', look: /^[a-z]{1,12}$/.test(q.look) ? q.look : 'jarn', aff: [] };
  const m = 2.7, tak = { atk: q.slot === 'vapen' ? (5 + 2.3 * L) * m : 0, def: q.slot === 'vapen' || q.slot === 'amulett' ? 0 : (2.5 + 1.3 * L) * m * 1.7, hp: q.slot === 'vapen' ? 0 : (34 + 8 * L) * m }; for (const k in tak) if (tak[k] && q[k]) it[k] = H(q[k], 0, tak[k]);
  if (Array.isArray(q.aff)) for (const a of q.aff.slice(0, 6)) if (Array.isArray(a) && har(AFF, a[0])) it.aff.push([a[0], H(a[1], 0, a[0] === 'liv' ? 20 + L * 6 : 60)]);
  if (q.slot === 'vapen') { if (!har(NAT, q.kind)) return null; it.kind = q.kind; it.v = H(q.v, 0, 5); it.atk = it.atk || 1; } else if (q.slot === 'hjalm') it.kind = HJ.includes(q.kind) ? q.kind : 'hjalm';
  if (q.slot !== 'vapen' && q.slot !== 'amulett' && !har(LOOK, it.look)) it.look = 'jarn';
  if (har(UNIK, q.u)) { const u = UNIK[q.u]; if (u.slot !== it.slot || u.kind && u.kind !== it.kind) return null; it.u = q.u; it.k = u.k; it.look = u.look; it.name = u.name; } else if (har(SETS, q.set)) { it.set = q.set; it.look = SETS[q.set].look; }
  { const h = H(q.hal, 0, HALMAX[r]); if (h) { it.hal = h; if (Array.isArray(q.st)) { const st = q.st.slice(0, h).filter(a => Array.isArray(a) && har(STEN, a[0])).map(a => [a[0], H(a[1], 0, 5)]); if (st.length) it.st = st; } } }
  if (q.slot === 'vapen' && r > 3 && har(KRAFT, q.k2) && it.k && q.k2 !== it.k) { it.k2 = q.k2; it.n2 = ren(q.n2, 40) || 'ett annat vapen'; }
  if (q.slot === 'vapen' && typeof q.bygg === 'string' && BYGG.test(q.bygg)) { it.bygg = q.bygg; if (q.bk && typeof q.bk === 'object') { const bk = {}; let n = 0; for (const k in KLOSS) { const v = Math.min(H(q.bk[k], 0, 12), KTAK[r] - n); if (v > 0) { bk[k] = v; n += v; } } if (n) it.bk = bk; } } return it;
}
const klUt = l => { let r = null; if (Array.isArray(l)) for (const q of l.slice(0, 5)) { const g = packaUpp(q); if (g) (r = r || {})[platsAv(g.t)] = g; } return r; };
function rensaInfo(p) { // hur en kompis ser ut
  const cls = har(CLASS, p.cls) ? p.cls : 'krigare', u = p.u && typeof p.u === 'object' ? p.u : {}, pl = o => o && har(LOOK, o.look) ? { look: o.look, kind: HJ.includes(o.kind) ? o.kind : 'hjalm' } : null, w = u.w && typeof u.w === 'object' ? u.w : {};
  return { namn: ren(p.namn, 14) || CLASS[cls].name, L: H(p.L, 1, 300, 1), cls, ord: N(p.ord, 0, 1e9, 1e9), vw: H(p.vw, 1, 99, 1), borta: !!p.borta, va: typeof p.va === 'string' && /^[a-z]{2,10}$/.test(p.va) ? p.va : null, vb: H(p.vb, 0, 9), vh: Array.isArray(p.vh) && p.vh.length === 4 ? [H(p.vh[0], 0, VIRR.length - 1), H(p.vh[1], -VX, VX - 1), H(p.vh[2], 0, VZ - 1), H(p.vh[3], 1, 400, 1)] : null, pet: har(DJUR, p.pet) ? p.pet : null, pl: H(p.pl, 1, 20, 1), hast: packaUppHin(p.hast),
    o: { cls, skin: H(u.skin, 0, LOOKS.skin - 1), hair: H(u.hair, 0, LOOKS.hair - 1), style: H(u.style, 0, LOOKS.style - 1), segel: har(SEGEL, u.seg) ? SEGEL[u.seg].col : undefined, kl: klUt(u.kl), helm: pl(u.he), chest: pl(u.ch), gloves: pl(u.gl), boots: pl(u.bo), weapon: { kind: kanVapen(cls, w.kind) ? w.kind : KIND[cls], gl: H(w.gl, 0, 6), look: /^[a-z]{1,12}$/.test(w.look) ? w.look : 'rost', v: H(w.v, 0, 5), u: har(UNIK, w.u) ? w.u : undefined, bygg: typeof w.bygg === 'string' && BYGG.test(w.bygg) ? w.bygg : undefined } } };
}

export const Kompis = {
  mig,
  // ---- in och ut ur rummet ----
  natStart(kod, namn) { this.jkNy();
    this.natSlut(); this.nidN = 0; this.nidB = mig + rnd().toString(36).slice(2, 5); this.nid = new Map(); this.utX = []; this.skB = new Map(); this.reB = new Map(); this.fragat = new Map(); this.dodN = new Map(); this.platsD = new Map(); this.gavor = new Map(); this.medi = new Map(); this.n1 = this.n2 = this.n3 = this.n4 = 0; this.p.pid = mig; this.mittNamn = namn; this.infoS = ''; this.atkN = 0; this.atkK = [0, .4]; this.rad = null;
    this.nat = rum(kod, { ny: (i, v) => this.vanNy(i, v), andrad: (i, v) => this.vanKla(i, v), borta: i => this.vanBort(i), data: (i, m) => this.natIn(i, m), snabb: (i, l) => { for (const m of l.slice(0, 6)) if (Array.isArray(m)) this.natIn(i, m); }, dod: w => { this.natSlut(); this.hud.natDott(w); }, uppe: ok => this.hud.natUppe(ok) });
    eko.fn = n => { if (this.egen && this.natNara && HORS.has(n)) this.utFx(['j', n]); }; this.natInfo();
  },
  natSlut() {
    if (!this.nat) return; const r = this.nat; this.lamna(); this.nat = null; eko.fn = null; r.stang(); for (const g of this.vanner.values()) this.vanStad(g); this.vanner.clear(); for (const e of [...this.en]) if (e.fj) this.taBort(e); this.natAntal = 0; this.natNara = false; this.natRef = 0; this.rad = null; for (const it of this.gavor.values()) this.s.bag.push(it.it); this.gavor.clear(); if (this.st) this.recalc(); this.hud.natRita();
  },
  natInfo() { // hur jag ser ut. Skickas bara när något har ändrats
    const s = this.s, e = s.eq, f = i => i ? { look: i.look, kind: i.kind } : 0, w = e.vapen, v = this.vader, p = { namn: this.mittNamn, L: s.level, cls: s.cls, pet: s.fox ? s.pet || 'rav' : 0, pl: this.djN(), hast: this.hinNu() ? packaHin(this.hinNu()) : 0, vw: s.vnu || 1, borta: document.hidden ? 1 : 0, va: v && v.vill || 0, vb: this.t.world.domBiome(this.jag.x, this.jag.z), vh: this.vh || 0, u: { ...s.look, seg: s.segelNu, kl: Object.values(paAv(s) || {}).map(packa), he: f(e.hjalm), ch: f(e.rustning), gl: f(e.handskar), bo: f(e.skor), w: w ? { kind: w.kind, gl: this.st ? this.st.glans : 0, look: w.look, v: w.v, u: w.u, bygg: w.bygg } : 0 } }, k = JSON.stringify(p); if (k === this.infoS) return; this.infoS = k; this.nat.visa(p);
  },
  natUt(m) { if (this.nat && this.vanner.size) this.nat.send([m]); },
  natTill(pid, m) { if (this.nat) this.nat.till(pid, [m]); },
  rang(pid) { return pid === mig ? this.nat && this.nat.ord || 1e9 : this.vanner.get(pid)?.ord ?? 2e9; },
  fore(a, b) { const x = this.rang(a), y = this.rang(b); return x < y || x === y && a < b; }, // vem bestämmer när två tycker olika
  natBorta(b) { if (!this.nat) return; if (b) this.lamna(); this.natInfo(); },

  // ---- kompisarna ----
  vanNy(pid, v) {
    const g = { pid, van: 1, x: 0, y: -60, z: 0, nx: 0, ny: -60, nz: 0, nvx: 0, nvy: 0, nvz: 0, vx: 0, vy: 0, vz: 0, r: .34, h: 1.75, yaw: 0, nyaw: 0, hp: 1, dead: 0, hide: 0, combat: 0, kall: 0, as: {}, atkN: 0, d: 999, at: 0, farg: VFARG[[0, 1, 2].find(i => ![...this.vanner.values()].some(q => q.farg === VFARG[i])) || 0] }; this.vanner.set(pid, g); this.vanKla(pid, v); this.hud.toast(`${g.namn} är med!`); play('level'); this.hud.natRita(); this.natTill(pid, ['ras', this.s.ras]); if (this.s.sal) this.natTill(pid, this.salHela()); this.hud.salKom(g); if (this.hal) for (const G of this.hal) this.natTill(pid, ['hal?', G.s.id]); this.handTillNy(pid); this.jaktUt(pid); this.skNl = this.skNu = 0;
  },
  vanKla(pid, v) {
    const g = this.vanner.get(pid); if (!g) return; const i = rensaInfo(v.p), k = JSON.stringify(i.o), L0 = g.L; Object.assign(g, { namn: i.namn, L: i.L, cls: i.cls, ord: i.ord, vw: i.vw, borta: i.borta, va: i.va, vb: i.vb, vh: i.vh }); if (L0 && i.L > L0 && g.d < 60 && !this.s.sal) { this.hud.toast(`${g.namn} gick upp till nivå ${i.L}!`); this.fx(0, g.x, g.y + .15, g.z, 5, '#ffe27a', .8); }
    if (g.k !== k) { g.k = k; const y = g.a; let a; try { a = hero(i.o); } catch (e) { try { a = hero({ ...i.o, weapon: undefined }); } catch (_) { a = hero({ cls: i.cls, skin: 0, hair: 0, style: 0 }); } } if (y) { this.svBort(y); this.scene.remove(y.root); } a.root.visible = false; g.elk = ELF[i.o.weapon.look] || '#ffffff'; this.scene.add(a.root); g.a = a; }
    if (g.petK !== i.pet + (i.pl >= DTAK ? '+' : '')) { if (g.pa) this.scene.remove(g.pa.root); g.pa = null; g.petK = i.pet + (i.pl >= DTAK ? '+' : ''); if (i.pet) { g.pa = MODELS[i.pet]().slim(); g.pa.root.scale.setScalar(DJUR[i.pet].sc); kronDjur(g.pa, i.pl, DJUR[i.pet].sc); g.pa.root.visible = false; this.scene.add(g.pa.root); g.ps = {}; g.pp = null; } } { const hk = JSON.stringify(i.hast); if (g.hastK !== hk) { if (g.hm) this.scene.remove(g.hm.root); g.hm = null; g.hast = i.hast; g.hastK = hk; } } this.hud.natRita();
  },
  vanStad(g) { if (g.a) { this.fiGast(g, 0); this.svBort(g.a); } this.vanTruppBort(g); for (const m of [g.a, g.pa, g.hm, g.kar, g.fa]) if (m) this.scene.remove(m.root || m); },
  vanBort(pid) {
    const g = this.vanner.get(pid); if (!g) return; this.vanStad(g); this.vanner.delete(pid); if (this.s.sal && !this.vanner.size) this.hud.salEnsam(g.namn); else this.hud.toast(`${g.namn} gick hem.`);
    for (const e of this.en) { if (e.mal === g) e.mal = null; if (e.fj !== pid || e.dead) continue; let b = null; for (const q of this.allaP()) if (dist(q, e) < 95 && (!b || this.fore(q.pid, b.pid))) b = q; if (b === this.jag) this.taOver(e); else if (b) { e.fj = b.pid; e.tyst = 0; } } this.hud.natRita();
  },
  allaP() { const l = [this.jag]; if (this.nat) for (const g of this.vanner.values()) if (g.sett && !g.borta) l.push(g); return l; },
  vanI(rid) { if (this.nat) for (const g of this.vanner.values()) if (g.rum === rid && g.sett && !g.borta && !g.dead) return true; return false; },
  natKvar(e) { return this.allaP().some(g => g !== this.jag && !g.dead && dist(g, e) < 74); }, // är det någon annan kvar i striden?
  kring(e) { return dist(this.jag, e) < 52 ? this.jag : this.p; }, // var ett regn av klossar ska landa

  vanTick(dt) { // flyttar och rör kompisarnas figurer
    const j = this.jag, T = nu(); let k = 1 - Math.exp(-dt * 13);
    for (const g of this.vanner.values()) {
      if (!g.sett) continue; const t = T - g.at, A = g.as; if (t < .3) { g.nx += g.nvx * dt; g.nz += g.nvz * dt; g.ny += g.nvy * dt; } const q = Math.hypot(g.nx - g.x, g.ny - g.y, g.nz - g.z); if (q > 9) { g.x = g.nx; g.y = g.ny; g.z = g.nz; } else { g.x += (g.nx - g.x) * k; g.y += (g.ny - g.y) * k; g.z += (g.nz - g.z) * k; } g.vx = g.nvx; g.vz = g.nvz; g.yaw += angD(g.yaw, g.nyaw) * (1 - Math.exp(-dt * 15)); g.d = dist(g, j); g.kall = 0;
      const F = g.f, sp = t < .4 ? Math.hypot(g.nvx, g.nvz) : 0, rid = F & 16, r = g.a.root; g.syns = g.d < 92 && this.t.ready(fl(g.x), fl(g.z)); r.visible = g.syns; if (g.dead) g.dead += dt; if (g.rollT > 0) g.rollT -= dt;
      if (!g.syns) { this.fiGast(g, 0); for (const m of [g.pa, g.hm, g.kar, g.fa]) if (m) (m.root || m).visible = false; continue; }
      A.speed = F & 6 ? 0 : sp; A.air = !(F & 1) && !(F & 14); A.swim = !!(F & 8) && !rid; A.climb = F & 4 ? sp + Math.abs(g.nvy) > .6 ? 2 : 1 : 0; A.glide = !!(F & 2); A.fisk = F & 4096 ? F & 8192 ? -.1 : .3 : undefined; A.lean = 0; A.dead = g.dead || undefined; A.roll = g.rollT > 0 ? 1 - g.rollT / .44 : -1; if (g.atkT !== undefined) { g.atkT += dt / g.atkD; A.atk = g.atkT < 1 ? { k: g.atkK, t: g.atkT } : null; if (g.atkT >= 1) g.atkT = undefined; }
      A.ride = rid ? !(F & 512) && g.hm && g.hm.std || 1 : 0; const s = this.vanRid(g, dt, sp); r.position.set(g.x, g.y + s + (g.omb ? this.skutGung(g) : 0), g.z); r.rotation.y = g.yaw; r.scale.setScalar(g.sc || 1); g.a.p.glider.visible = !!(F & 2); g.a.flash = Math.max(0, (g.a.flash || 0) - dt * 6); g.sh = (g.sh || 0) - dt; if (g.sh <= 0) { g.sh = .3; g.shT = this.t.shade(g.x, g.y, g.z); } g.a.shade += ((g.shT ?? 1) - g.a.shade) * Math.min(1, dt * 8);
      if (g.borta) g.a.tint.set(.5, .55, .7, .6); else if (F & 1024) g.a.tint.set(.72, .74, .8, .85); else if (F & 2048) g.a.tint.set(1, .3, .22, .4); else g.a.tint.set(.5, .55, .7, F & 128 ? .7 : 0); animate(g.a, A, dt); this.sving(g.a, A, dt, g.elk || '#ffffff', 3); this.skepVan(g, A, dt); this.vanDjur(g, dt); this.vanTrupp(g, dt); this.fiGast(g, F & 8192 ? 2 : F & 4096 ? 1 : 0);
    }
  },
  vanRid(g, dt, sp) { // riddjuret eller badkaret under en kompis
    const pa = g.f & 16, bat = pa && g.f & 512, R = g.hast; if (g.kar) g.kar.visible = !!bat; if (g.hm) (g.hm.root || g.hm).visible = !!pa && !bat; if (!pa) { g.a.p.torso.position.y = g.a.p.torso.userData.rest[1]; return 0; }
    if (bat) { if (!g.kar) { g.kar = this.mesh(propGeo.badkar(), 0, 0, 0); g.kar.scale.setScalar(1.15); } g.kar.position.set(g.x, SEA + .28, g.z); g.kar.rotation.y = g.yaw; return SEA + .63 - g.y; } if (!R) return 0;
    if (!g.hm) { g.hm = hinFig(R); this.scene.add(g.hm.root); } g.hm.shade = g.a.shade; return hinRor(g.hm, g.x, g.y, g.z, g.yaw, sp, !(g.f & 9), g.nvy || 0, dt);
  },
  vanDjur(g, dt) {
    if (!g.pa) return; const r = g.pa.root; if (g.d > 60 || g.f & 2) { r.visible = false; g.pp = null; return; } r.visible = true; const x = g.x - Math.sin(g.yaw - .6) * 1.9, z = g.z - Math.cos(g.yaw - .6) * 1.9; let P = g.pp; if (!P || Math.hypot(P.x - x, P.z - z) > 12) P = g.pp = { x, z, y: g.y, yaw: g.yaw };
    const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz), v = d > .7 ? Math.min(18, 2.5 + d * 3.4) : 0; if (v) { P.x += dx / d * v * dt; P.z += dz / d * v * dt; P.yaw += angD(P.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 10); } P.y += (this.t.floor(P.x, Math.max(P.y, g.y) + 1.3, P.z) - P.y) * Math.min(1, dt * 14); r.position.set(P.x, P.y, P.z); r.rotation.y = P.yaw; g.ps.speed = v; g.pa.shade = g.a.shade; animate(g.pa, g.ps, dt);
  },

  // ---- varje bildruta ----
  natTick(dt) {
    const j = this.jag; if (j.act !== this.actS) { this.actS = j.act; if (j.act && j.act.k) { this.atkN++; this.atkK = [Math.max(0, ATK.indexOf(j.act.k)), j.act.d]; } }
    if ((this.n1 -= dt) <= 0) { this.n1 = .5; this.natKoll(); } if ((this.n2 -= dt) <= 0) { this.n2 = .068; this.utLage(); this.utSkada(); } if ((this.n3 -= dt) <= 0) { this.n3 = .1; this.utFiender(); }
    const h = this.rad; if (h) { const g = h.g; if (!g.dead || !this.vanner.has(g.pid) || dist(g, j) > 3.2 || j.dead) this.rad = null; else { h.t += dt; if (rnd() < dt * 14) this.burst(g.x, g.y + .5, g.z, 1, '#8df07a', 1.4, { g: -3, e: 1, w: 1 }); if (h.t > 1.3) { this.rad = null; this.natTill(g.pid, ['upp']); this.matE('u'); this.jkFyll(12); play('heal'); this.hud.num(g.x, g.y + 2, g.z, 'Upp med dig!', 'heal'); } } }
  },
  natKoll() { // två gånger i sekunden
    const j = this.jag; let n = 0, nara = false, hog = 0, chef = null; for (const g of this.vanner.values()) { if (!g.sett || g.borta) continue; if (g.d < 80) n++; if (g.d < 52) nara = true; if (g.d < 120) hog = Math.max(hog, g.L); if (g.d < 150 && this.fore(g.pid, mig) && (!chef || this.fore(g.pid, chef.pid))) chef = g; g.rum = null; if (this.hal) for (const G of this.hal) if (g.y < G.Y + 11 && g.y > G.Y - 2.5) { const r = rumI(G.s, g.x, g.z); if (r) g.rum = G.rum[r.k].id; } }
    this.natAntal = n; this.natNara = nara;
    // Kompiskraft: den som är på lägre nivå får slåss nästan som den starkaste, men bara så starkt som trakten kräver
    const har0 = this.natRef, trakt = Math.max(this.t.world.regionLevel(j.x, j.z), this.G ? this.G.L : 0, this.bossNu() ? this.boss.L : 0, this.ha && this.ha.st && this.handD() < 90 ? this.ha.L : 0) + 1, L = Math.min(hog, trakt); this.natRef = L > this.s.level + 1 ? L : 0; if (this.natRef !== har0) { this.recalc(); if (this.natRef && !har0) this.hud.toast(`Kompiskraft! Du slåss som på nivå ${this.natRef}.`); }
    if (chef) { let d = ((chef.tod ?? this.tod) - this.tod) % 1; if (d > .5) d -= 1; if (d < -.5) d += 1; if (Math.abs(d) > .003) this.tod = (this.tod + (Math.abs(d) > .04 ? d : d * .3) + 1) % 1; const v = this.vader; if (v && chef.vb === this.t.world.domBiome(j.x, j.z) && v.vill !== chef.va) { v.vill = chef.va; v.t = 90; } }
    for (const e of this.en) if (!e.fj && !e.dead && e.nid && !e.T.hav && !e.omb) { const a = dist(e, j); if (a < 60) continue; const g = this.narmast(e); if (g && (g.d0 < 45 || a > 92 && g.d0 < a - 15) && (!e.boss || e.st === 'walk' || e.sleep)) this.geOver(e, g.pid); }
    for (const [k, e] of this.nid) if (!this.en.includes(e)) this.nid.delete(k); const T = nu(); for (const M of [this.dodN, this.fragat]) for (const [k, t] of M) if (T - t > 20) M.delete(k); for (const [k, t] of this.platsD) if (T - t > 150) this.platsD.delete(k); for (const [k, q] of this.gavor) if (T - q.t > 8) { this.gavor.delete(k); this.s.bag.push(q.it); this.hud.toast(`${q.it.name} kom tillbaka. Nätet tappade den.`); }
    const b = this.boss; if (b && !b.sleep && !b.dead) { this.natVaxer(b); const q = this.bossNu(); if (q && this.hud.be !== b) this.hud.boss(b); if (!q && this.hud.be === b) this.hud.boss(null); } this.natInfo(); this.hud.natRita();
  },
  narmast(e) { let b = null, bd = 1e9; for (const g of this.vanner.values()) if (g.sett && !g.borta) { const d = dist(g, e); if (d < bd) { bd = d; b = g; } } if (b) b.d0 = bd; return b; },
  natNar(x, z) { let n = 0; for (const g of this.vanner.values()) if (g.sett && !g.borta && Math.hypot(g.x - x, g.z - z) < 80) n++; return n; },
  // Fyra spelare slår ihop mycket mer än fyra gånger så hårt: krafterna träffar samma hög och element reagerar. Det märks mest på höga nivåer
  natHp(x, z, k, L = 1, boss) { const n = this.natNar(x, z); return 1 + n * k * (boss ? (1 + .03 * (n - 1)) * (.9 + .006 * Math.min(50, L)) : (1 + .05 * (n - 1)) * clamp(.35 + .038 * L, .5, 1.7)); },
  hugg(L) { return 1 + clamp(L - 4, 0, 30) * .04; }, // rustningen växer fortare än monstrens slag
  natSk(L = 9) { return (1 + [0, .6, 1.1, 1.6][Math.min(3, this.natAntal)] * clamp(L / 8, .35, 1)) * this.vSk(); }, // fler spelare: monstren slår hårdare, men inte på nybörjare
  natJatte(e) { return this.natHp(e.x, e.z, e.B.sup ? 1.05 : e.mini ? 1.9 : 1.35, e.L, 1); },
  natTakt() { return [1, .9, .78, .68][Math.min(3, this.natAntal)]; }, // och jättarna vilar kortare
  natVaxer(e) { // en kompis som kommer sent till jätten: den växer, så att det inte lönar sig att väcka den ensam
    if (e.fj || !e.boss || e.sleep || e.dead || !e.max0) return; const m = e.max0 * this.natJatte(e); if (m < e.max * 1.02) return; e.hp += m - e.max; e.max = m; this.natUt(['bm', e.nid, e.max]);
  },
  ropa(e) { for (const q of this.en) if (q !== e && !q.fj && !q.boss && !q.dead && q.st === 'idle' && !q.T.flee && !q.T.gom && q.rum === e.rum && dist(q, e) < 6 + 2 * this.natAntal) { q.st = 'chase'; q.t = 0; q.agro = 1; q.cd = .4 + rnd() * .8; } }, // ihop med kompisar möter man hela flocken på en gång
  lyft(st) { const L = this.natRef, l = this.s.level; if (!L) return; st.lyft = L; st.atk *= Math.max(1, this.eHp(L) / this.eHp(l) * .9); st.hp = Math.round(st.hp * Math.max(1, this.eDmg(L) * this.hugg(L) / this.eDmg(l) / this.hugg(l))); st.def = Math.round(st.def * (40 + 22 * L) / (40 + 22 * l)); },
  natXp(n) { if (this.s.sal) return n; if (this.natAntal) n = Math.ceil(n * .85); return this.st.lyft ? Math.min(n, Math.ceil(xpNeed(this.s.level) * .25)) : n; }, // annars går man upp tio nivåer på en jätte
  natL(L) { return this.nat ? Math.min(L, this.s.level + 3) : L; },

  // ---- ut på nätet ----
  utFx(m) { if (this.utX.length < 44) this.utX.push(m.map(v => typeof v === 'number' ? Math.abs(v) > 2e4 ? Math.round(v) : r2(v) : v)); },
  utLage() {
    const j = this.jag, st = this.st, X = this.utX; this.utX = []; const F = (j.ground ? 1 : 0) | (j.glide ? 2 : 0) | (j.climb ? 4 : 0) | (j.wet ? 8 : 0) | (this.riding ? 16 : 0) | (j.roll > 0 ? 32 : 0) | (j.dead ? 64 : 0) | (j.hide > 0 ? 128 : 0) | (this.paused ? 256 : 0) | (this.riding && j.wet ? 512 : 0) | (j.sten > 0 ? 1024 : 0) | (j.vrede > 0 ? 2048 : 0) | (this.fi ? this.fi.st === 'dra' ? 12288 : 4096 : 0);
    const p = ['p', r2(j.x), r2(j.y - j.lift), r2(j.z), r2(j.yaw), r2(j.vx), r2(j.vy), r2(j.vz), r2(j.hp / st.hp), F, this.atkN, this.atkK[0], r2(this.atkK[1]), j.sc || 1, Math.round(this.tod * 1e4) / 1e4, skepI(j.form) + (j.form && j.formX > 1 ? 8 : 0)]; if (this.skuta && iHav(j.z)) { const [a, b] = skIn(this.skuta, j.x, j.z); p.push(j.omb ? 2 : 1, r2(a), r2(b), r2(j.yaw - this.skuta.yaw), this.skPl ? this.skPl.i : -1, this.skuta.id); } this.fjN = (this.fjN || 0) + 1; for (const g of this.vanner.values()) { if (g.borta || (!g.sett || g.d > 140) && this.fjN % 7) continue; this.nat.snabb(g.pid, X.length && g.d < 60 ? [p, ['x', X]] : [p]); }
  },
  utFiender() {
    for (const e of this.en) if (!e.fj && !e.nid && !e.dead) { e.nid = `${this.nidB}:${++this.nidN}`; this.nid.set(e.nid, e); e.vet = new Set(); }
    for (const [k, e] of this.nid) if (!e.fj && e.vet && e.vet.size && !this.en.includes(e)) { this.nid.delete(k); if (!this.dodN.has(k)) for (const pid of e.vet) this.natTill(pid, ['bort', k]); }
    for (const g of this.vanner.values()) {
      if (!g.sett || g.borta) continue; const l = []; for (const e of this.en) {
        if (e.fj || !e.nid || e.dead) continue; const d = dist(g, e), R = e.T.hav ? 175 : e.boss ? 135 : 96, v = e.vet.has(g.pid); if (d > R + (v ? 12 : 0)) { if (v) { e.vet.delete(g.pid); this.natTill(g.pid, ['bort', e.nid]); } continue; } if (!v) { e.vet.add(g.pid); this.natTill(g.pid, this.beskriv(e)); }
        const f = (e.burn > 0 || e.brinN > 0 ? 1 : 0) | (e.giftT > 0 || e.giftV > 0 ? 2 : 0) | (e.chill > 0 ? 4 : 0) | (e.frys > 0 ? 8 : 0) | (e.stun > 0 ? 16 : 0) | (e.hen > 0 ? 32 : 0) | (e.weak > 0 ? 64 : 0) | (e.agro ? 128 : 0) | (e.mal === g ? 256 : 0) | (e.hog > 0 ? 512 : 0) | (e.vanT > .12 ? 1024 : 0); l.push([e.nid, r2(e.x), r2(e.y - e.lift), r2(e.z), r2(e.yaw), Math.round(e.hp / e.max * 1e4) / 1e4, Math.max(0, ST.indexOf(e.st)), f, ...(e.T.hav ? [e.hs || 0] : [])]);
      } for (let i = 0; i < l.length; i += 24) this.nat.snabb(g.pid, [['e', l.slice(i, i + 24)]]);
    }
  },
  beskriv(e) { const s = e.a.root.scale.x; return ['sp', e.nid, e.type, e.L, r2(e.x), r2(e.y), r2(e.z), r2(e.yaw), e.hp / e.max, Math.round(e.max), { b: e.b, s: r2(s), r: r2(e.r), h: r2(e.h), hx: r2(e.hx), hz: r2(e.hz), nd: e.noDe ? 1 : 0, ru: e.rum, ad: e.add ? 1 : 0, dl: e.del ? 1 : 0, pl: e.plats, dk: e.dmk, sk: e.spk, m: e.mods, ma: e.mast, na: e.namn, re: e.rest ? 1 : 0, bo: e.boss ? 1 : 0, sid: e.sid, mi: e.mini ? 1 : 0, rk: e.rk, sl: e.sleep ? 1 : 0, ph: e.ph, n: e.n, vw: e.vw > 1 ? e.vw : undefined, rv: e.pok ? 1 : undefined, om: e.omb ? 1 : undefined, ax: e.ax, az: e.az, hi: e.hi }]; },
  natS(e) { let q = this.skB.get(e); if (!q) this.skB.set(e, q = { d: 0 }); return q; }, // skada på en kompis monster samlas ihop
  utSkada() { const T = nu(); for (const [e, q] of this.skB) { if (e.dead || !e.fj) continue; this.natTill(e.fj, ['sk', e.nid, Math.round(q.d), r2(q.kx || 0), r2(q.kz || 0), r2(q.stun || 0), q.chill || 0, r2(q.frys || 0), q.weak || 0, r2(q.hen || 0), e.burn > 0 ? 1 : 0, e.giftT > 0 ? 1 : 0]); (e.vantar = e.vantar || []).push([T, q.d]); } this.skB.clear(); if (this.reB.size) { const l = [...this.reB].slice(0, 40); this.reB.clear(); this.natUt(['re', l]); } },
  natHot(e, pid, d) { const h = e.hot = e.hot || {}; h[pid] = (h[pid] || 0) + d; }, // vem har gjort mest skada?
  natDod(e, av) { if (!e.nid) return; const T = nu(); this.dodN.set(e.nid, T); if (e.plats) this.platsD.set(e.plats, T); this.natUt(['dod', e.nid, av || mig, r2(e.x), r2(e.y), r2(e.z)]); },
  andel(e, g) { // du var med i striden men hann svimma: en kompis fällde jätten åt er båda
    const j = this.jag, b = { ...e, x: j.x, y: j.y, z: j.z }; e.dead = 1; if (e.mini) b.G = { ...e.G, bom: null, dorr: [], at: () => [j.x + 2, j.y, j.z + 1.5] }; this.xp(this.natXp(Math.round(this.eXp(e.L) * e.T.xp * this.vTur() * clamp(1 + (e.L - this.s.level) * .12, .25, 1.6))), 'n'); this.bossDead(b); this.hud.toast(`${g.namn} fällde ${e.T.name}. Du var med, så du får din del.`);
  },
  natVack(e) { const T = nu(); if (T - (e.vackT || 0) < .8) return; e.vackT = T; this.natTill(e.fj, ['vack', e.nid]); },
  platsFinns(p) { return !!this.nat && (this.platsD.has(p) || this.en.some(e => e.plats === p && !e.dead)); },

  // ---- vems monster är det? ----
  malP(e, dt) { // vilken spelare går det efter
    let m = e.mal; if (m && (m.dead || m.hide > 0 || m === this.jag && this.paused || m !== this.jag && (m.borta || !this.vanner.has(m.pid)))) m = null; e.mt0 = (e.mt0 || 0) - dt; if (m && (e.mt0 > 0 || e.st === 'wind' || e.st === 'strike' || e.st === 'atk')) return m; e.mt0 = .6 + rnd() * .4; let b = null, bs = 1e9; const h = e.hot || {};
    for (const q of this.allaP()) { const rq = q === this.jag ? this.rumNu : q.rum, s = dist(q, e) + (q.dead || q.hide > 0 || q === this.jag && this.paused ? 1000 : 0) - (q === m ? 3 : 0) - Math.min(9, (h[q.pid] || 0) / e.max * 45) + (e.rum && rq !== e.rum ? 15 : 0) + (e.boss ? rnd() * 9 : this.natAntal > 1 ? rnd() * 8 : 0); if (s < bs) { bs = s; b = q; } } for (const k in h) h[k] *= .82; return e.mal = b || this.jag;
  },
  lamna() { if (this.nat) for (const e of this.en) if (!e.fj && !e.dead && e.nid) { const g = this.narmast(e); if (g && g.d0 < (e.T.hav ? 170 : 78)) this.geOver(e, g.pid); } }, // jag försvinner: lämna över
  geOver(e, pid) { if (!e.vet.has(pid)) { e.vet.add(pid); this.natTill(pid, this.beskriv(e)); } e.fj = pid; e.tyst = 0; e.nx = e.x; e.ny = e.y; e.nz = e.z; e.nyaw = e.yaw; e.nvx = e.nvy = e.nvz = 0; e.vantar = null; this.natUt(['ag', e.nid, pid]); },
  taOver(e) { e.fj = null; e.tagen = nu(); e.vet = new Set(); e.mal = null; e.t = 0; e.vantar = null; e.cd = e.cd || .5; if (e.boss) { if (!e.sleep && e.st !== 'atk' && e.st !== 'roar') e.st = 'walk'; e.fart = e.natPos ? null : e.fart; } else e.st = e.agro ? 'chase' : 'idle'; },
  taBort(e) { const i = this.en.indexOf(e); if (i < 0) return; this.en.splice(i, 1); this.scene.remove(e.a.root); if (e.hm) this.scene.remove(e.hm.root); if (this.boss === e) { this.boss = null; if (this.hud.be === e) this.hud.boss(null); } },

  docka(e, dt) { // ett monster som en kompis telefon styr
    const A = e.as, j = this.jag, T = nu(), t = T - (e.senast || T); if (!e.senast) e.senast = T; if (t > 4) { if (e.T.hav && this.skutMin()) { this.taOver(e); e.cd = 3; e.hdold = 0; } else this.taBort(e); return; } const dj = dist(e, j); if (t < .3) { e.nx += e.nvx * dt; e.ny += e.nvy * dt; e.nz += e.nvz * dt; }
    if (!(e.boss && e.st === 'atk' && e.fart && !e.natPos)) { const q = Math.hypot(e.nx - e.x, e.nz - e.z), k = q > 9 ? 1 : 1 - Math.exp(-dt * 12); e.x += (e.nx - e.x) * k; e.y += (e.ny - e.y) * k; e.z += (e.nz - e.z) * k; } e.lift = 0; e.vx = e.nvx; e.vz = e.nvz; e.nf = t < .4 ? Math.hypot(e.nvx, e.nvz) : 0;
    if (e.T.hav) { this.havDocka(e, dt); return; } e.a.root.visible = dj < 90 && !(e.hen > 0) || !!e.boss; if (e.hog > 0) { this.hogTick(e, dt); return; } if (this.sjuk(e, dt)) return; if (e.mast) this.modTick(e, dt); const p = e.mal && (e.mal === j || this.vanner.has(e.mal.pid) || e.mal.trupp && !e.mal.dead) ? e.mal : j, dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz);
    if (e.boss) { this.p = p; this.bossTick(e, dt, d, dx, dz); this.p = j; if (e.B.leg) this.skuggPose(e, dt); this.pose(e, dt); return; } if (e.agro && p === j && dj < 30) j.combat = Math.max(j.combat, 1.2);
    A.wind = 0; A.hit = 0; A.stun = e.stun > .4; A.speed = e.nf; if (e.st === 'wind') { const u = e.t / e.T.wind * (e.spk > 1 ? 1.2 : 1); A.wind = clamp(u * 1.4, 0, 1); A.wind2 = e.T.ranged ? 0 : 1; if (e.stun > 0 || e.frys > 0) { e.st = 'chase'; e.t = 0; } else if (u >= 1) { this.p = p; this.strike(e, d, dx, dz); this.p = j; } } else if (e.st === 'strike') { const D = e.T.charge ? .62 : .5; A.hit = clamp(e.t / D, .01, 1); if (e.T.charge) { this.ramma(e); this.p = j; } if (e.t > D) { e.st = 'chase'; e.t = 0; } }
    e.yaw += angD(e.yaw, e.nyaw) * (1 - Math.exp(-dt * 12)); this.pose(e, dt);
  },
  nyDocka(pid, m) { // en kompis berättar om ett monster
    const [, nid, type, L0, x, y, z, yaw, hp, max, o0] = m, o = o0 && typeof o0 === 'object' ? o0 : {}; if (typeof nid !== 'string' || nid.length > 24 || this.dodN.has(nid)) return; const T = nu(), gl = this.nid.get(nid); if (gl && this.en.includes(gl)) { if (!gl.fj && (T - (gl.tagen || 0) < 1.5 || !this.fore(pid, mig))) return; gl.fj = pid; gl.senast = T; gl.nx ??= gl.x; gl.ny ??= gl.y; gl.nz ??= gl.z; gl.nyaw ??= gl.yaw; gl.nvx = gl.nvy = gl.nvz = 0; return; }
    const X = N(x, -W, W, NaN), Y = N(y, -20, 400, NaN), Z = N(z, -W, W, NaN); if (isNaN(X + Y + Z) || Math.hypot(X - this.jag.x, Z - this.jag.z) > 190 || this.en.length > 70) return; const pl = typeof o.pl === 'string' ? o.pl.slice(0, 60) : undefined, q = pl && this.en.find(e => e.plats === pl && !e.dead); if (q) { const B2 = q.boss && o.bo, dh = B2 ? q.hp / q.max - N(hp, 0, 1, 1) : 0; /* den jätte som är vaken och mest slagen gäller, annars får den tillbaka allt liv när en kompis kommer */ if (B2 && !q.sleep !== !o.sl ? !q.sleep : Math.abs(dh) > .03 ? dh < 0 : this.fore(q.fj || mig, pid)) return; this.taBort(q); }
    const L = H(L0, 1, 400, 1), M = N(max, 1, 1e9, 1), hf = N(hp, 0, 1, 1); let e;
    if (o.bo) {
      const sid = String(o.sid).slice(0, 40); if (this.boss) { if (!this.boss.sleep && !this.boss.dead && dist(this.boss, this.jag) < 90) return; this.taBort(this.boss); }
      if (o.mi) { const G = (this.hal || []).find(G => G.s.id === sid); if (!G) return; this.miniKom(G, L, o.rk === 'M' && G.rum.M ? 'M' : 'B'); } else if (sid.startsWith('jk:')) { if (!this.skuggFram(sid, N(o.hx, -W, W, X), N(o.hz, -W, W, Z), L, H(o.vw, 1, 99, 1))) return; } else { const s = this.t.world.stampsNear(X, Z).find(s => s.id === sid && (s.kind === 'arena' || s.kind === 'eft')); if (!s) return; this.wakeBoss(s, L, H(o.vw, 1, 99, 1)); } e = this.boss; if (!e) return; e.ph = H(o.ph, 0, 2); e.n = H(o.n, 0, 1e6); if (!o.sl) { e.sleep = 0; e.st = 'walk'; e.t = 0; if (e.mini && !e.G.bom) this.stang(e.G, e.rk || 'B'); }
    } else {
      if (!har(TYPES, type)) return; e = this.spawn(type, X, Z, L, { b: H(o.b, 0, 9), y: Y, sc: N(o.s, .3, 4, 1), fj: pid, noDe: o.nd ? 1 : 0, hx: N(o.hx, -W, W, X), hz: N(o.hz, -W, W, Z), rum: typeof o.ru === 'string' ? o.ru.slice(0, 60) : undefined, add: o.ad ? 1 : undefined, del: o.dl ? 1 : undefined, rest: o.re ? 1 : undefined, plats: pl }); e.r = N(o.r, .1, 4, e.r); e.h = N(o.h, .2, 9, e.h); if (o.rv) this.pokal(e); if (o.om) e.omb = 1; if (e.T.hav) { e.hs = 0; e.ax = N(o.ax, -9, 9); e.az = N(o.az, -12, 12); e.hi = H(o.hi, 0, 3); if (e.a.hel) e.a.hel.frustumCulled = false; } if (o.dk) e.dmk = N(o.dk, .2, 2, 1); if (o.sk) e.spk = N(o.sk, .5, 2, 1);
      if (o.ma && Array.isArray(o.m)) { e.mods = o.m.filter(k => har(MOD, k)).slice(0, 3); if (e.mods.length) { e.mast = H(o.ma, 1, 2, 1); e.namn = ren(o.na, 30); } }
    }
    e.fj = pid; e.nid = nid; e.max = M; e.hp = Math.max(1, hf * M); e.x = e.nx = X; e.y = e.ny = Y; e.z = e.nz = Z; e.yaw = e.nyaw = N(yaw, -1e4, 1e4); e.nvx = e.nvy = e.nvz = 0; e.senast = T; this.nid.set(nid, e); this.fragat.delete(nid);
  },
  inLage(pid, m) {
    const g = this.vanner.get(pid), x = N(m[1], -W, W, NaN), y = N(m[2], -40, 500, NaN), z = N(m[3], -W, W, NaN); if (isNaN(x + y + z)) return; const T = nu(); g.nx = x; g.ny = y; g.nz = z; g.nyaw = N(m[4], -1e5, 1e5); g.nvx = N(m[5], -45, 45); g.nvy = N(m[6], -45, 45); g.nvz = N(m[7], -45, 45); g.at = T; if (!g.sett) { g.sett = 1; g.x = x; g.y = y; g.z = z; g.d = dist(g, this.jag); } if (g.d > 140) { g.x = x; g.y = y; g.z = z; }
    const hp = N(m[8], 0, 1, 1), F = H(m[9], 0, 65535); if (hp < g.hp - .005 && g.a) g.a.flash = 1; g.hp = hp; if (F & 32 && !(g.f & 32)) g.rollT = .44; g.f = F; g.ground = !!(F & 1); if (g.ground) g.fast = [x, y, z]; g.dead = F & 64 ? g.dead || .01 : 0; g.hide = F & 384 ? 1 : 0; const n = H(m[10], 0, 1e9); if (n !== g.atkN) { g.atkN = n; g.atkK = ATK[H(m[11], 0, ATK.length - 1)]; g.atkD = N(m[12], .1, 2, .4); g.atkT = 0; } g.sc = N(m[13], .5, 2, 1); g.tod = N(m[14], 0, 1, this.tod); const sk = H(m[15], 0, 15); g.formI = Math.min(SKEPL.length, sk & 7); g.formX = sk & 8 ? 1.75 : 1; const S = this.skuta, hv = H(m[16], 0, 2); g.hav = hv && S && m[21] === S.id ? 1 : 0; g.omb = g.hav && hv === 2 ? 1 : 0; g.skI = hv ? H(m[20], -1, 5, -1) : -1; if (g.omb) { g.olx = N(m[17], -9, 9); g.olz = N(m[18], -14, 14); g.olya = N(m[19], -1e4, 1e4); const [a, b] = skUt(S, g.olx, g.olz); g.nx = a; g.nz = b; g.nyaw = S.yaw + g.olya; }
  },
  inFiender(pid, l) {
    if (!Array.isArray(l)) return; const T = nu(), g = this.vanner.get(pid); for (const m of l.slice(0, 40)) {
      if (!Array.isArray(m)) continue; const nid = m[0], e = this.nid.get(nid); if (!e || !this.en.includes(e)) { if (typeof nid !== 'string' || nid.length > 24 || this.dodN.has(nid) || T - (this.fragat.get(nid) || 0) < 1) continue; this.fragat.set(nid, T); this.natTill(pid, ['vem', nid]); continue; } if (e.dead) continue;
      if (!e.fj) { if (T - (e.tagen || 0) < 1.5 || !this.fore(pid, mig)) continue; e.fj = pid; } else if (e.fj !== pid) { if (T - e.senast < .5 && !this.fore(pid, e.fj)) continue; e.fj = pid; }
      const x = N(m[1], -W, W, e.x), y = N(m[2], -40, 500, e.y), z = N(m[3], -W, W, e.z), dt = T - (e.senast || 0); if (dt > .03 && dt < .5 && e.px !== undefined) { const k = 1 / dt; e.nvx = clamp((x - e.px) * k, -32, 32); e.nvy = clamp((y - e.py0) * k, -32, 32); e.nvz = clamp((z - e.pz0) * k, -32, 32); } if (dt > .03) { e.px = x; e.py0 = y; e.pz0 = z; } e.senast = T; e.nx = x; e.ny = y; e.nz = z; e.nyaw = N(m[4], -1e5, 1e5);
      let hp = N(m[5], 0, 1, 1) * e.max; if (e.vantar) { e.vantar = e.vantar.filter(q => T - q[0] < .35); for (const q of e.vantar) hp -= q[1]; } const o = this.skB.get(e); if (o) hp -= o.d; if (hp < e.hp - e.max * .002) { e.barT = Math.max(e.barT || 0, 3); e.flash = Math.max(e.flash || 0, .5); } e.hp = Math.max(1, hp);
      const f = H(m[7], 0, 65535), st = ST[H(m[6], 0, 8)]; if (f & 1) e.brinN = .4; if (f & 2) e.giftV = .4; if (f & 4) e.chill = Math.max(e.chill || 0, .3); if (f & 1024) { e.vanT = .3; e.yr0 = 0; } else if (e.vanS) e.vanS = 0; if (f & 8) e.frys = Math.max(e.frys || 0, .22); if (f & 16) e.stun = Math.max(e.stun || 0, .22); if (f & 64) e.weak = Math.max(e.weak || 0, .3); e.agro = f & 128 ? 1 : 0; if (f & 32) { if (!(e.hen > 0)) this.henit(e, .6, 1); else e.hen = Math.max(e.hen, .4); } if (e.mal && e.mal.trupp && (e.st === 'wind' || e.st === 'strike')) ; else if (f & 256) e.mal = this.jag; else if (e.mal === this.jag) e.mal = null; if (f & 512 && !(e.hog > 0)) e.hog = 1;
      if (e.boss) { if (st === 'walk' && e.st === 'atk' && e.t > .5 && (e.natPos || e.t > e.w + .4)) { e.st = 'walk'; e.t = 0; e.fart = null; e.as.roll = -1; } if (st === 'walk' || st === 'sleep') e.natPos = 0; if (st !== 'sleep' && e.sleep) { e.sleep = 0; e.st = 'walk'; } } else if (st !== 'wind' && st !== 'strike') { if (e.st !== 'wind' && e.st !== 'strike') e.st = st; else if (e.t > .45 && e.st === 'wind') e.st = st; }
    }
  },
  inFx(pid, l) { // vad kompisarna gör, som det ser ut härifrån
    const g = this.vanner.get(pid); if (!Array.isArray(l) || g.d > 75) return; const P = v => N(v, -W, W), col = v => H(v, 0, 0xffffff, 0xffffff); let nl = 0; for (const m of l.slice(0, 48)) {
      if (!Array.isArray(m)) continue; const k = m[0], [, a, b, c, d, e, f, h] = m; if (k === 'f') this.fx(H(a, 0, 6), P(b), P(c), P(d), N(e, .1, 14, 1), col(f), N(h, .05, 8, .4), { yaw: N(m[8], -1e4, 1e4), arc: N(m[9], 0, 4), dir: N(m[10], -1, 1), tilt: N(m[11], -7, 7), l: N(m[12], 0, 40), a: N(m[13], 0, 1, 1), hog: m[14] ? 1 : 0, mv: m[15] || m[16] ? [N(m[15], -60, 60), N(m[16], -60, 60)] : undefined });
      else if (k === 'l') this.bolt(P(a), P(b), P(c), P(d), P(e), P(f), col(h), N(m[8], .03, .6, .1)); else if (k === 'b') this.burst(P(a), P(b), P(c), Math.min(26, H(d, 1, 60) * .6 | 0), col(e), N(f, 0, 16, 5), { w: N(h, 0, 6, .4), g: N(m[8], -20, 30, 14), up: N(m[9], 0, 9, 2), t: N(m[10], .1, 2, .5), s: N(m[11], .03, .6, .16), e: m[12] ? 1 : 0 });
      else if (k === 't') this.tell(H(a, 0, 3), P(b), P(c), P(d), N(e, .1, 14, 1), N(f, .1, 30, 1), N(h, -1e4, 1e4), N(m[8], .05, 4, .5), null, { good: 1 }); else if (k === 'j') { if (HORS.has(a) && nl++ < 5 && a !== 'level' && a !== 'legend') play(a, .05, .42 * (1 - g.d / 80)); }
      else if (k === 'v') this.visIn(g, a, [b, c, d, e, f, h]);
      else if (k === 'd') this.stralen(P(a), P(b), P(c), N(d, .2, 4, 1), N(e, .1, 3, .7), HEX.test(f) ? f : '#ffe27a', 1);
      else if (k === 'm') { if ((POPP.includes(a) || POPP3.includes(a)) && this.hj.length < 170) this.popp(a, P(b), P(c), P(d), N(e, .2, 3, 1), N(f, .2, 8, .6), N(h, -7, 7), 1); }
      else if (k === 's') { const q = m[7], A = Array.isArray(q) ? q.slice(1, 3) : [], C = HEX.test(m[10]) ? m[10] : '#ffffff'; let geo; try { geo = Array.isArray(q) && GEO.includes(q[0]) && A.every(v => HEX.test(v)) ? propGeo[q[0]](...A) : propGeo.kula(C); } catch (_) { geo = propGeo.kula('#ffffff'); } if (this.shots.length < 60) { const M = this.mesh(geo, P(a), P(b), P(c)); M.scale.setScalar(N(m[8], .2, 4, 1)); this.shots.push({ vis: 1, m: M, x: P(a), y: P(b), z: P(c), vx: N(d, -80, 80), vy: N(e, -80, 80), vz: N(f, -80, 80), life: 0, max: N(m[9], .1, 3, 1), seen: new Set(), col: C, pierce: m[11] ? 1 : 0, splash: m[12] ? 1 : 0, home: N(m[13], 0, 9), t: this.nid.get(m[14]) }); } }
    }
  },

  // ---- in från nätet ----
  natIn(pid, m) { const g = this.vanner.get(pid); if (!g || !this.nat || this.title) return; const f = har(IN, m[0]) && IN[m[0]]; if (!f) return; try { f.call(this, g, m); } catch (e) { if (!this.natFel) { this.natFel = 1; console.warn('nät', m[0], e); } } },
  groNat(G, b, namn) { // en kompis har öppnat något i grottan
    const ny = b & ~G.k & (G.s.tva ? 16379 : G.s.virr ? 123 : 11); if (!ny) return; this.setGro(G, ny, 1); if (G.tv) this.tvNat(G, ny, namn); if (ny & 1) { this.bort(G.sak.find(o => o.kind === 'nyckel' && this.props.includes(o))); if (namn) { this.hud.toast(`${namn} hittade nyckeln.`); play('loot'); } } for (const d of [...G.dorr]) if (ny & 2 && d.t === 'las') { this.oppna(d); if (namn) this.hud.toast(`${namn} låste upp dörren.`); } else if (ny & MITT && d.t === 'galler') this.oppna(d); else if (d.t === 'spricka' && ny & (d.l.bit || 8) && !d.opp) { d.opp = 1; d.u = 2; this.boxBort(d); this.scene.remove(d.m); if (namn) { this.burst(d.x, G.Y + 2, d.z, 40, '#8d9198', 9, { s: .45, w: 4, t: 1 }); play('boom'); this.hud.banner('Ett lönnrum!', `${namn} slog hål på väggen`); } }
  },
  valjLed(R, inne, dt) { // den som ledde bakhållet är borta: någon annan tar över
    if (R.led === mig) return; const g = this.vanner.get(R.led); if (g && !g.borta && !g.dead && g.rum === R.id) { R.lt = 0; return; } R.lt = (R.lt || 0) + dt; if (R.lt < 2 || !inne || this.jag.dead) return; for (const q of this.vanner.values()) if (q.rum === R.id && !q.dead && !q.borta && this.fore(q.pid, mig)) return; R.led = mig; R.lt = 0; R.nu = Math.max(1, R.nu); const [sid, k] = [R.id.slice(0, R.id.lastIndexOf(':')), R.r.k]; this.natUt(['led', sid, k]);
  },
  klamIn(o) { const G = o.d.G, [x, , z] = G.at(G.rum[G.bomR.split(':')[1]].r), a = Math.atan2(x - o.x, z - o.z); this.stall(o.x + Math.sin(a) * 2.8, o.z + Math.cos(a) * 2.8, G.Y + .05); play('roll'); this.burst(this.p.x, this.p.y + .8, this.p.z, 14, '#d8c9a0', 4); },

  // ---- hjälp, gåvor och prat ----
  nerTid() { const p = this.jag; if (p.gav > this.time - p.dead - .1) return 2.6; for (const g of this.vanner.values()) if (g.sett && !g.borta && !g.dead && dist(g, p) < 70) return 15; return 2.6; },
  natNear() { const j = this.jag, h = this.rad; for (const g of this.vanner.values()) if (g.dead && g.syns && dist(g, j) < 2.8 && Math.abs(g.y - j.y) < 3) { const o = g.pr = g.pr || { kind: 'van', g }; o.label = h && h.g === g ? `Hjälper ${g.namn} … ${Math.round(h.t / 1.3 * 100 / 20) * 20} %` : `Hjälp ${g.namn} upp`; return o; } return null; },
  hjalpTill(g) { if (!this.rad) { this.rad = { g, t: 0 }; play('ui'); } },
  resTill(pid) { const g = this.vanner.get(pid); if (!g || !g.sett || !g.fast || this.jag.dead) return; if (this.bossNu()) { this.hud.toast('Inte mitt i en jättestrid.'); return; } this.resBorja('van', g.namn, () => this.resHos(pid)); },
  resHos(pid) { const g = this.vanner.get(pid), j = this.jag; if (!g || !g.sett || !g.fast || j.dead) { this.s.resV = 0; return; } if (iHav(g.nz)) { if (this.skuta && this.skuta.id === (this.hvK || {}).id) { this.skutUpp(1); return; } this.skutKliv(); return; } if (this.djup({ z: g.fast[2] })) { if (!g.vh) return; if (this.vh && this.vh[1] === g.vh[1] && this.vh[2] === g.vh[2]) this.flytta(g.fast[0], g.fast[2], g.fast[1] + .05); else this.virrGa(...g.vh, [g.fast[0], g.fast[1] + .05, g.fast[2]]); } else this.flytta(...[g.fast[0], g.fast[2], g.fast[1] + .05]); j.inv = 2; this.hud.toast(`Du är hos ${g.namn}.`); this.burst(j.x, j.y + 1, j.z, 30, '#8fe3ff', 5, { e: 1 }); },
  ge(it, pid) { const g = this.vanner.get(pid), s = this.s, i = s.bag.indexOf(it); if (!g || i < 0 || g.d > 25) return false; s.bag.splice(i, 1); const id = Math.floor(rnd() * 1e9); this.gavor.set(id, { it, t: nu() }); const { new: _, ...q } = it; this.natTill(pid, ['gav', id, q]); this.hud.toast(`Du gav ${it.name} till ${g.namn}.`); play('loot'); this.persist(); return true; },
  fras(i) { if (!this.nat) return; const j = this.jag; j.sager = FRASER[i]; j.sagT = this.time + 3.5; this.natUt(['fr', i]); play('talk'); },
};

const IN = {
  ras(g, m) { const U = {}; let n = 0; if (m[1] && typeof m[1] === 'object') for (const id in m[1]) { if (n > 400) break; if (id.length < 24 && /^g[a-z0-9,-]+$/.test(id)) { const v = H(m[1][id], 0, 1e6); if (v > (this.s.ras[id] || 0)) { U[id] = v; n++; } } } if (n) this.rasa(U); }, // grottorna hos kompisen har rasat om
  re(g, m) { if (Array.isArray(m[1])) for (const q of m[1].slice(0, 40)) { const e = Array.isArray(q) && this.nid.get(q[0]); if (!e || e.dead) continue; const v = e.vE || (e.vE = {}), b = H(q[1], 0, 31), T1 = this.time; ELS.forEach((k, i) => { if (b & 1 << i) v[k] = T1; }); if (b & 16) { e.reT = Math.max(e.reT || 0, T1 + 1.2); for (const k in v) v[k] = -99; } } }, // kompisens element på samma monster
  'gs?'(g) { if (this.s.sal) this.natTill(g.pid, this.salHela()); }, gs(g, m) { this.salIn(g, m); }, gx(g, m) { this.salBit(g, m); }, gq(g, m) { this.salBit(g, m); }, pm(g, m) { this.pekIn(g, m); }, ri(g, m) { this.matIn(g, m); }, de(g, m) { this.delaIn(g, m); }, ds(g, m) { this.delaSvar(g, m); },
  gk(g, m) { this.jkIn(g, m); }, gt(g, m) { this.jkTryckIn(g, m); },
  ud(g, m) { this.uppNat(g, m); }, up(g, m) { this.uppNat(g, m); },
  lag(g, m) { const l = this.lagNara(70); if (l && l.id === m[1]) this.lagBefria(l.id); }, ha(g, m) { this.handIn(g, m); }, jk(g, m) { this.jaktIn(g, m); }, js(g, m) { this.jaktNat(g, m); }, je(g, m) { this.jaktNat(g, m); }, ha1(g, m) { this.handNat(g, m); }, hag(g, m) { this.handNat(g, m); }, hst(g, m) { this.handNat(g, m); }, hsl(g, m) { this.handNat(g, m); },
  tr(g, m) { this.vanTruppIn(g, m[1]); }, sang(g, m) { this.sangIn(g, m[1], m[2]); },
  hv(g, m) { this.havIn(g, m); }, p(g, m) { this.inLage(g.pid, m); }, e(g, m) { this.inFiender(g.pid, m[1]); }, x(g, m) { this.inFx(g.pid, m[1]); }, sp(g, m) { this.nyDocka(g.pid, m); },
  vem(g, m) { const e = this.nid.get(m[1]); if (e && !e.fj && !e.dead && this.en.includes(e)) this.natTill(g.pid, this.beskriv(e)); else this.natTill(g.pid, ['bort', m[1]]); },
  bort(g, m) { const e = this.nid.get(m[1]); if (e && e.fj === g.pid && !e.dead) this.taBort(e); },
  ag(g, m) { const e = this.nid.get(m[1]); if (!e || e.dead) return; if (m[2] === mig) this.taOver(e); else if (this.vanner.has(m[2])) { e.fj = m[2]; e.senast = nu(); } },
  dod(g, m) { const e = this.nid.get(m[1]), T = nu(); if (typeof m[1] === 'string') this.dodN.set(m[1].slice(0, 24), T); if (!e || !this.en.includes(e)) { const q = this.medi.get(m[1]); if (q && this.time - q.t < 180 && !q.e.dead) this.andel(q.e, g); return; } if (e.dead) return; if (e.plats) this.platsD.set(e.plats, T); e.x = e.nx = N(m[3], -W, W, e.x); e.y = e.ny = N(m[4], -40, 500, e.y); e.z = e.nz = N(m[5], -W, W, e.z); e.fj = g.pid; this.kill(e, { nat: 1, av: m[2] }); },
  sk(g, m) {
    const e = this.nid.get(m[1]); if (!e || e.dead) return; if (e.fj) { if (e.fj !== g.pid && this.vanner.has(e.fj)) this.natTill(e.fj, m.slice(0, 12)); return; } if (e.hdold) return; if (e.sleep) this.bossWake(); const d = N(m[2], 0, e.max), stun = N(m[5], 0, 4), frys = N(m[7], 0, 5), hen = N(m[9], 0, 12); this.natHot(e, g.pid, d); e.hp -= d; e.barT = 5; e.agro = 1; if (d) e.flash = Math.max(e.flash || 0, .6); if (e.st === 'idle' || e.st === 'home') { e.st = 'chase'; e.t = 0; } if (e.T.flee) e.lt = Math.max(e.lt || 0, 8);
    if (!e.boss) { const kx = N(m[3], -22, 22), kz = N(m[4], -22, 22); if (kx || kz) { e.kx = kx; e.kz = kz; } if (e.vanT > 0) ; else if (stun) { e.stun = Math.max(e.stun || 0, stun); if (e.st !== 'strike') { e.st = 'chase'; e.t = 0; } } if (frys && !(e.vanT > 0)) { e.frys = Math.max(e.frys || 0, frys); e.st = 'chase'; e.t = 0; } if (hen && !(e.hen > 0)) this.henit(e, hen); } if (m[6]) e.chill = 2.6; if (m[8]) e.weak = Math.max(e.weak || 0, N(m[8], 0, 3)); if (m[10]) e.brinN = .7; if (m[11]) e.giftV = .7; if (e.hp <= 0) this.kill(e, { av: g.pid });
  },
  hog(g, m) { const e = this.nid.get(m[1]); if (!e || !e.fj || e.dead) return; e.rest = 1; e.hog = 2.6; e.hp = 1; e.st = 'chase'; e.t = 0; play('kross'); this.burst(e.x, e.y + .8, e.z, 14, '#e8dec4', 5); this.hud.num(e.x, e.y + e.h, e.z, 'Skrammel!', 'perf'); },
  w(g, m) { const e = this.nid.get(m[1]); if (!e || !e.fj || e.dead || e.boss) return; e.mal = m[2] === mig ? m[3] && (this.trupp || []).find(q => q.id === m[3]) || this.jag : this.vanner.get(m[2]) || this.jag; this.p = e.mal; try { this.wind(e); } finally { this.p = this.jag; } },
  mk(g, m) { const e = this.nid.get(m[1]); if (e && e.fj && !e.dead) this.modKnep(e, m[2] === 'eld' ? 'eld' : 'gift', N(m[3], -W, W), N(m[4], -40, 500), N(m[5], -W, W)); },
  tl(g, m) { if (g.d < 160) this.tell(H(m[1], 0, 3), N(m[2], -W, W), N(m[3], -40, 500), N(m[4], -W, W), N(m[5], .1, 14, 1), N(m[6], .1, 30, 1), N(m[7], -1e4, 1e4), N(m[8], .1, 4, .5), null); },
  a(g, m) { // jätten slår till
    const e = this.nid.get(m[1]); if (!e || !e.fj || !e.boss || e.dead) return; e.sleep = 0; e.n = H(m[2], 0, 1e6); e.P2 = !!m[6]; e.tm = N(m[7], .5, 1.6, 1); e.dm = Math.min(N(m[8], 0, 1e6), this.eDmg(e.L) * 2.5); e.x = e.nx = N(m[9], -W, W, e.x); e.z = e.nz = N(m[10], -W, W, e.z); e.nvx = e.nvz = 0; e.fart = null; e.natPos = 0; e.as.roll = -1; e.mal = m[11] === mig ? this.jag : this.vanner.get(m[11]) || this.jag; if (dist(this.jag, e) > 95) return; this.p = e.mal; try { this.slaTill(e, N(m[3], 0, 200), N(m[4], -1e4, 1e4), N(m[5], 0, 1)); } finally { this.p = this.jag; }
  },
  fas(g, m) { const e = this.nid.get(m[1]); if (e && e.fj && e.boss && !e.dead) { const ph = H(m[2], 1, 2, 1); if (dist(this.jag, e) < 90) this.fas(e, ph); else e.ph = ph; } },
  pl(g, m) { const e = this.nid.get(m[1]); if (e && e.fj === g.pid && e.boss) this.plattKlar(e); }, // båda plattorna är upptagna
  bm(g, m) { const e = this.nid.get(m[1]); if (e && e.fj && e.boss) e.max = N(m[2], 1, 1e9, e.max); },
  bv(g, m) { const e = this.nid.get(m[1]); if (e && e.fj && e.boss && e === this.boss) { e.max = N(m[2], 1, 1e9, e.max); e.hp = e.max; this.bossWake(1); } },
  br(g, m) { const e = this.nid.get(m[1]); if (e && e.fj && e.boss && e === this.boss && !e.dead) this.bossReset(1); },
  vack(g, m) { const e = this.nid.get(m[1]); if (e && !e.fj && e.sleep && e === this.boss) this.bossWake(); },
  gro(g, m) { const G = (this.hal || []).find(G => G.s.id === m[1]); if (G) this.groNat(G, H(m[2], 0, 16383), g.namn); }, tv(g, m) { this.tvIn(g, m); }, tvin(g, m) { this.tvKom(g, m); },
  rum(g, m) { const R = hittaR(this, m); if (R && !R.st) R.st = 1; },
  bak(g, m) { const R = hittaR(this, m); if (!R || R.st === 3) return; if (R.st === 2) { if (this.fore(g.pid, R.led)) R.led = g.pid; return; } this.bakhall(R.G, R, H(m[3], 1, 4, 1), m[4] ? 1 : 0, g.pid); if (this.rumNu === R.id) this.hud.banner('Bakhåll!', 'Gångarna stängs'); },
  led(g, m) { const R = hittaR(this, m); if (R) R.led = g.pid; }, klar(g, m) { const R = hittaR(this, m); if (R && R.st === 2) this.vagKlar(R.G, R); },
  'hal?'(g, m) { const G = (this.hal || []).find(G => G.s.id === m[1]); if (G) this.natTill(g.pid, ['hal', m[1], G.k, Object.values(G.rum).filter(R => R.st).map(R => [R.r.k, R.st, R.led || '', R.v || 0, R.kista ? 1 : 0])]); },
  hal(g, m) { const G = (this.hal || []).find(G => G.s.id === m[1]); if (!G) return; this.groNat(G, H(m[2], 0, 16383)); if (Array.isArray(m[3])) for (const q of m[3].slice(0, 26)) if (Array.isArray(q) && har(G.rum, q[0])) { const R = G.rum[q[0]]; if (R.st) continue; if (q[1] === 2) this.bakhall(G, R, H(q[3], 1, 4, 1), q[4] ? 1 : 0, this.vanner.has(q[2]) ? q[2] : g.pid); else if (R.r.t !== 'horde' && R.r.t !== 'skatt') R.st = 1; } },
  upp(g) { const p = this.jag; if (!p.dead) return; p.dead = 0; p.hp = Math.round(this.st.hp * .4); p.st = 100; p.inv = 2.6; this.as.dead = undefined; play('heal'); this.burst(p.x, p.y + 1, p.z, 30, '#8df07a', 4, { g: -3, e: 1, t: .9, w: 1 }); this.hud.toast(`${g.namn} hjälpte dig upp.`); this.hud.nerSlut(); },
  gav(g, m) { const id = H(m[1], 0, 2e9), it = rensaSak(m[2]); if (!it || this.s.bag.length >= 90) { this.natTill(g.pid, ['nej', id]); return; } it.new = 1; this.s.bag.push(it); this.natTill(g.pid, ['tack', id]); this.persist(); this.hud.toast(`${g.namn} gav dig ${it.name}!`); this.hud.got(it, false); play('rare'); },
  tack(g, m) { this.gavor.delete(m[1]); }, nej(g, m) { const q = this.gavor.get(m[1]); if (!q) return; this.gavor.delete(m[1]); this.s.bag.push(q.it); this.hud.toast(`${g.namn} hade inte plats. ${q.it.name} kom tillbaka.`); this.persist(); },
  fr(g, m) { const t = FRASER[H(m[1], 0, FRASER.length - 1)]; g.sager = t; g.sagT = this.time + 3.5; if (g.d > 45 || !g.syns) this.hud.toast(`${g.namn}: ${t}`); play('talk'); },
};
const hittaR = (g, m) => { const G = (g.hal || []).find(G => G.s.id === m[1]); if (!G || !har(G.rum, m[2])) return null; const R = G.rum[m[2]]; R.G = G; return R; };
export { MAXV };
