// Grottorna: dörrar, nycklar, fällor, bakhåll och småbossar. Ritningen finns i grottor.js. Blandas in i Game.
import { MODELS, propGeo } from './models.js';
import './saker.js';
import { plan, rumI, grottNamn, grottSkylt, kors, GROTTOR, REGLER } from './grottor.js';
import { MINI2 } from './smabossar.js';
import { MINI3 } from './portvakt.js';
import { DJUP, vL } from './world.js';
import { HALFOLK } from './faror.js';
import { play } from './audio.js';
import { makeItem } from './items.js';
import { UPP } from './folk.js';
const PI = Math.PI, rnd = Math.random, fl = Math.floor, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const angD = (a, b) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; };
// Vad som är klart i en grotta sparas som ett tal: 1 nyckel, 2 dörr, 4 boss, 8 lönnrum
// I virrhålen också 16 för mellanbossen och 32 och 64 för fler lönnrum
// 128: härskaren har fallit minst en gång, i någon av grottans tidigare former
export const NYCKEL = 1, DORR = 2, BOSS = 4, LONN = 8, MITT = 16, TAGEN = 128;
export const MINI = [
  { id: 'storkotten', name: 'Storkotten', hp: 40, dmg: 1.6, r: 1.7, h: 5, sp: 3, col: '#a8743f', add: 'kottjon', tip: 'Den rullar in i väggen och blir yr. Då är det din tur.', arg: ['Storkotten skakar på barren!', 'Storkotten är riktigt spetsig nu!'] },
  { id: 'drottning', name: 'Drottning Surr', hp: 44, dmg: 1.5, r: 1.6, h: 4, sp: 4.4, col: '#ffd23c', add: 'surrfia', tip: 'Kliv ur strecken när hon dyker. Hon måste vila sedan.', arg: ['Drottningen ringer i klockan!', 'Nu surrar det på allvar!'] },
  { id: 'overkylare', name: 'Överkylaren', hp: 50, dmg: 1.6, r: 1.7, h: 5.4, sp: 2.4, col: '#dfe9f2', add: 'frusling', tip: 'Hoppa över frostvågorna. Stäng dörren när den öppnas.', arg: ['Överkylaren sänker till minus fyrtio!', 'Någon har rört termostaten!'] },
  { id: 'farao', name: 'Farao Skramlotep', hp: 50, dmg: 1.6, r: 1.4, h: 5, sp: 2.8, col: '#ffcf3c', add: 'skramlare', tip: 'Hoppa över strålarna. Rör dig när golvet lyser.', arg: ['Faraon väcker sin personal!', 'Faraon är mycket torr nu!'] },
  { id: 'mogel', name: 'Professor Mögel', hp: 56, dmg: 1.6, r: 1.7, h: 4.6, sp: 2.8, col: '#c07af0', add: 'slemkub', tip: 'Stå inte i experimenten. Slå när han har tappat flaskan.', arg: ['”Nu blir det prov!”', '”Underkänd! Allihop!”'] },
  ...MINI2, ...MINI3,
];



export const Halor = {
  uppVill(id) { return Object.entries(this.s.upp).some(([k, q]) => q.st === 1 && UPP[k] && this.uppM(k).id === id); },
  gro(id) { return (this.s.gro = this.s.gro || {})[id] || 0; },
  tagen(id) { return !!(this.gro(id) & (BOSS | TAGEN)); },
  // En besegrad grotta rasar om när alla har gått därifrån. Nästa gång är det nya rum, nya gångar och nya kistor.
  // Talen i s.ras växer bara, så att alla i rummet alltid kan enas om det högsta.
  rasTick(dt) {
    if ((this.raT = (this.raT || 0) - dt) > 0) return; this.raT = 2; const s = this.s, p = this.jag, U = {}; let n = 0; for (const id in s.gro || {}) { if (!(s.gro[id] & BOSS) || id[0] === 'W' || (this.hal || []).some(G => G.s.id === id)) continue; const q = this.rasPlats(id); if (!q || Math.hypot(q.x - p.x, q.z - p.z) < 150 || [...this.vanner.values()].some(g => !g.sett || Math.hypot(q.x - g.x, q.z - g.z) < 160)) continue; U[id] = (s.ras[id] || 0) + 1; n++; }
    if (n) { this.rasa(U); if (this.nat) this.natUt(['ras', U]); if (!s.sett.ras) { s.sett.ras = 1; this.hud.toast('Det mullrar långt borta. Grottan du tömde har rasat om. Nya gångar, nya kistor.'); } }
  },
  rasPlats(id) { const w = this.t.world, f = w.fixed.find(q => q.id === id && q.kind === 'grotta'); if (f) return f; const m = /^g(-?\d+),(-?\d+)$/.exec(id); if (!m) return null; const q = w.stampIn(+m[1], +m[2]); return q && q.kind === 'grotta' ? q : null; },
  rasLas(s) { rasMig(s); const g = this.t.rasNu || {}, P = [...new Set([...Object.keys(g), ...Object.keys(s.ras)])].filter(id => (g[id] || 0) !== (s.ras[id] || 0)).map(id => this.rasPlats(id)).filter(Boolean); if (P.length || !this.t.rasNu) { for (const q of P) this.placed && this.placed.delete('g' + q.id); this.t.ras(s.ras, P); } },
  rasa(U) { // U: { grotta: nytt tal }
    const s = this.s, P = []; for (const id in U) { const n = U[id]; if (!(n > (s.ras[id] || 0))) continue; const q = this.rasPlats(id); if (!q) continue; s.ras[id] = n; const G = (this.hal || []).find(G => G.s.id === id), inne = G && this.G === G; if (G) this.halSlut(G); if (s.gro[id]) s.gro[id] = this.tagen(id) ? TAGEN : 0; rensaOppna(s, id); for (const o of [...this.props]) if (o.kind === 'kista' && sammaGrotta(o.id, id)) { this.placed.delete(o.id); this.bort(o); } if (this.halBack) delete this.halBack[id]; this.placed.delete('g' + id); P.push(q); if (inne) this.rasUt = q; }
    if (!P.length) return; this.t.ras(s.ras, P); if (this.rasUt) { const q = this.rasUt, j = this.jag; this.rasUt = null; if (this.riding) this.dismount(); j.x = q.x + .5 + plan(q).inx; j.z = q.z + 62; j.y = this.t.world.colH(j.x, j.z) + 2; j.vx = j.vy = j.vz = 0; this.camInit = 0; this.hud.toast('Grottan rasade om. Du hann ut.'); play('slam'); } this.persist();
  },
  setGro(G, b, nat) { if (this.nat && !nat) this.natUt(['gro', G.s.id, b]); const g = this.s.gro = this.s.gro || {}; g[G.s.id] = G.k = (g[G.s.id] || 0) | b; this.persist(); },
  bort(o) { if (!o) return; if (o.m) this.scene.remove(o.m); if (o.lid) this.scene.remove(o.lid); const i = this.props.indexOf(o); if (i >= 0) this.props.splice(i, 1); },
  halRensa(allt) { for (const G of [...(this.hal || [])]) if (allt || (G.s.virr ? this.p.z < DJUP - 400 : Math.hypot(G.s.x - this.p.x, G.s.z - this.p.z) > 128)) this.halSlut(G); if (allt) { this.cave = 0; this.G = null; this.rumNu = null; this.tmpRest = null; } },
  halSlut(G) {
    for (const d of G.dorr) { this.scene.remove(d.m); this.boxBort(d); } for (const o of G.sak) this.bort(o); for (const f of G.fallor) for (const m of f.m) this.scene.remove(m);
    for (let i = this.en.length - 1; i >= 0; i--) { const e = this.en[i]; if (e.rum && e.rum.startsWith(G.s.id + ':')) { this.scene.remove(e.a.root); if (e.hm) this.scene.remove(e.hm.root); this.en.splice(i, 1); if (this.boss === e) { this.boss = null; this.hud.boss(null); } } }
    if (this.boss && this.boss.sid === G.s.id) { this.boss = null; this.hud.boss(null); } this.placed.delete('g' + G.s.id); this.hal.splice(this.hal.indexOf(G), 1); if (this.G === G) this.G = null; if (this.tmpRest && this.tmpRest.G === G) this.tmpRest = null;
  },
  boxBort(d) { const a = this.t.dorr, i = a.indexOf(d.box); if (i >= 0) a.splice(i, 1); },

  // ---- inredning ----
  halPlats(s) {
    if (!s.virr && !this.t.klart(s.x, s.z, 52)) { this.placed.delete('g' + s.id); return; } const V = s.virr; if (!V) for (const [a, b] of [[-34, -34], [34, -34], [-34, 34], [34, 34], [0, 60]]) if (!this.t.ready(fl(s.x + a), fl(s.z + b))) { this.placed.delete('g' + s.id); return; }
    const P = plan(s), L0 = s.L ? vL(s.L, V ? 1 : this.t.world.vw) : Math.max(3, this.t.world.regionLevel(s.x, s.z) + 1), L = !V && this.gro(s.id) & TAGEN ? Math.max(L0, Math.min(this.s.level, L0 + 8)) : L0, G = { s, P, L, Y: s.y + 1, k: this.gro(s.id), dorr: [], sak: [], fallor: [], rum: {}, n: grottNamn(s), sett: new Set(), regel: P.regel, cid: (t, k) => V ? s.id + '.' + t + k : s.id + t }; (this.hal = this.hal || []).push(G); if (this.nat) this.natUt(['hal?', s.id]);
    const X = s.x + .5, Z = s.z + .5, at = (r, a = 0, b = 0) => [X + r.x + a, G.Y, Z + r.z + b], sak = o => { G.sak.push(this.prop(o)); return o; }; G.at = at; G.saka = sak;
    for (const l of P.L) if (l.t) { if (l.t === 'las' && !(G.k & DORR)) this.dorr(G, l, 'las'); if (l.t === 'galler' && !(G.k & (l.bit || BOSS))) this.dorr(G, l, 'galler'); if (l.t === 'spricka' && !(G.k & (l.bit || LONN))) this.dorr(G, l, 'spricka'); }
    const ex = P.inx; if (!V) sak({ kind: 'skylt', x: X + ex + 3.4, y: G.Y, z: Z + 51, yaw: -.3, geo: propGeo.skylt(), sc: .8, r: 2.6, label: 'Läs skylten', text: [G.n, ...grottSkylt(s), ...(G.regel ? [`Någon har skrivit dit: ${REGLER[G.regel][0].toLowerCase()}. ${REGLER[G.regel][1]}.`] : [])] });
    for (const r of P.rum) {
      const R = G.rum[r.k] = { r, id: s.id + ':' + r.k, st: 0 }, [x, y, z] = at(r);
      if (r.t === 'spikar') { const m = [], K = kors(r); for (const k of [-4, -1, 2, 5]) { const o = this.mesh(propGeo.spikar(), K ? x - .5 + k : x, y - 1.3, K ? z : z - .5 + k, K ? PI / 2 : 0); m.push(o); } G.fallor.push({ t: 'spikar', r, m, kors: K, x, y, z }); }
      else if (r.t === 'kula') { const m = [this.mesh(propGeo.stenkula(), x, y + 1, z), this.mesh(propGeo.stenkula(), x, y + 1, z)]; G.fallor.push({ t: 'kula', r, m, kors: kors(r), x, y, z }); }
      else if (r.t === 'pil') { const m = [0, 1, 2, 3].map(() => { const o = this.mesh(propGeo.pil('#e8404a'), x, y - 9, z); o.scale.setScalar(1.5); return o; }); G.fallor.push({ t: 'pil', r, m, kors: kors(r), x, y, z }); }
      else if (r.t === 'lava' || r.t === 'bro') G.fallor.push({ t: 'lava', r, m: [], x, y, z });
      else if (r.t === 'nyckel' && !(G.k & NYCKEL)) { sak({ kind: 'nyckel', G, R, x, y: y + .9, z, geo: propGeo.nyckel(), sc: 1.3, r: 2.4, label: 'Ta nyckeln', snurr: 1 }); }
      else if (r.t === 'vila') sak({ kind: 'vila', off: 1, x, y, z, G, r: 3.4, label: '' });
      else if (r.t === 'gata' && !this.s.open.includes(G.cid('t', r.k))) this.tonGata({ id: G.cid('t', r.k), x, y, z, q: 4.5, n: 3 + (L > 10 ? 1 : 0), L, sak, rar: 2 });
      else if (r.t === 'gata') this.chest(G.cid('t', r.k), x, y, z, 2, { L });
      else if (r.t === 'skatt') { const c = G.cid('s', r.k); this.chest(c, x, y, z + 2, V ? 2 : 3, { L: L + 1, yaw: PI }); if (!this.s.open.includes(c)) for (const [a, b] of [[-3, -1], [3, 1], [-2, 3]]) this.dropC('mynt', x + a, y + 1, z + b, 5 + L * 2); }
      this.virrRum(G, R, r, x, y, z, sak);
    }
    if (V) this.virrInred(G, sak); if (s.tva) this.tvInred(G, sak);
  },
  dorr(G, l, t) {
    const s = G.s, b = s.b, th = t === 'spricka' ? 1 : 0, x = s.x + l.x, z = s.z + l.z, m = this.mesh(t === 'las' ? propGeo.dorr(b) : t === 'spricka' ? propGeo.spricka(b) : propGeo.galler(), x + .5, G.Y, z + .5, l.ax ? 0 : PI / 2);
    const d = { t, l, m, G, x: x + .5, z: z + .5, hp: 3, u: 0, box: l.ax ? [x - 2, G.Y, z - th, x + 2, G.Y + 4, z + th] : [x - th, G.Y, z - 2, x + th, G.Y + 4, z + 2] }; this.t.dorr.push(d.box); G.dorr.push(d);
    if (t === 'bom' && this.nat) { const g = this; d.sak = G.saka({ kind: 'klam', d, x: d.x, y: G.Y, z: d.z, r: 2.6, label: 'Kläm dig in', get off() { return !!d.opp || g.rumNu === G.bomR; }, set off(v) { /* styrs av dörren */ } }); }
    if (t === 'las' || t === 'galler') d.sak = G.saka({ kind: 'dorr', d, x: d.x, y: G.Y, z: d.z, r: 2.8, get label() { return t === 'galler' ? 'Rycka i gallret' : G.k & NYCKEL ? 'Lås upp' : 'Känna på dörren'; } });
    return d;
  },
  oppna(d, ljud = 1) { if (d.opp) return; d.opp = 1; this.boxBort(d); if (d.sak) d.sak.off = 1; if (ljud) play('slam', .2); },
  dorrTick(G, dt) { for (let i = G.dorr.length - 1; i >= 0; i--) { const d = G.dorr[i]; if (d.tv) this.tvDorr(G, d, dt); else if (d.opp) { d.u += dt * (d.t === 'bom' ? 2.4 : 1.1); d.m.position.y = G.Y + d.u * 5; if (d.u > 1) { this.scene.remove(d.m); G.dorr.splice(i, 1); } } else if (d.t === 'bom') { d.u = Math.min(1, d.u + dt * 4); d.m.position.y = G.Y + 5 * (1 - d.u); } } },
  stang(G, k) { // bommar för alla öppna gångar till rummet
    if (G.bom) return; G.bom = []; G.bomR = G.s.id + ':' + k; G.bomT = 0; for (const l of G.P.L) if ((l.a === k || l.b === k) && !G.dorr.some(d => d.l === l && !d.opp)) G.bom.push(this.dorr(G, l, 'bom')); play('slam', .2); this.shake = Math.max(this.shake, .3);
    const f = this.pet; if (f.on) { f.x = this.p.x; f.z = this.p.z; f.y = this.p.y; }
  },
  slapp(G) { if (!G.bom) return; for (const d of G.bom) { this.oppna(d); if (d.sak) this.bort(d.sak); } G.bom = null; },
  krossa(x, y, z, r) { // slag mot spruckna väggar
    if (!this.hal) return; if (this.G && this.G.tv) this.tvKrossa(this.G, x, y, z, r); for (const G of this.hal) for (const d of G.dorr) if (d.t === 'spricka' && !d.opp && Math.hypot(d.x - x, d.z - z) < r + 2.4 && y < G.Y + 6) {
      if (d.nasta > this.time) continue; d.nasta = this.time + .22; d.hp--; play('slam', .1); this.shake = Math.max(this.shake, .25); this.burst(d.x, G.Y + 2, d.z, 14, '#8d9198', 6, { s: .3, w: 3 });
      if (d.hp <= 0) { d.opp = 1; d.u = 2; this.boxBort(d); this.scene.remove(d.m); this.burst(d.x, G.Y + 2, d.z, 50, '#8d9198', 9, { s: .45, w: 4, t: 1 }); play('boom'); play('rare'); this.shake = .7; this.setGro(G, d.l.bit || LONN); this.hud.banner('Ett lönnrum!', 'Det syntes knappt'); }
    }
  },
  dorrUse(o) {
    const d = o.d, G = d.G; if (d.t === 'galler') { play('hit'); this.hud.toast('Gallret går bara att öppna från andra sidan.'); return; }
    if (G.k & NYCKEL) { this.setGro(G, DORR); this.oppna(d); play('chest'); this.shake = .4; this.hud.banner('Klick!', 'Dörren glider upp'); } else { play('no'); this.hud.toast(G.lasT ? 'Fortfarande låst. Nyckeln finns i ett annat rum.' : 'Låst! Nyckeln finns någonstans här inne.'); G.lasT = 1; }
  },
  nyckelTa(o) { const G = o.G; this.bort(o); this.setGro(G, NYCKEL); play('legend'); this.fx(0, o.x, G.Y + .1, o.z, 5, '#ffcf3c', .6); this.hud.gotX('Nyckeln', 'Den passar i den låsta dörren', '#ffcf3c', 'nyckel'); this.later(1.1, () => { if (this.G !== G || this.rumNu !== o.R.id || this.p.dead) return; this.hud.toast('Klart att det var en fälla.'); this.bakhall(G, o.R, 1, 0); }); },
  // Bakhåll: gångarna stängs tills alla är borta
  bakhall(G, R, vagor, kista, led) { R.st = 2; R.v = vagor; R.nu = 0; R.kista = kista; R.w = .5; R.led = led || this.mig; if (this.nat && !led) this.natUt(['bak', G.s.id, R.r.k, vagor, kista]); this.stang(G, R.r.k); },
  vagTick(G, R, dt) { // den som leder bakhållet skickar in vågorna
    R.w -= dt; if (R.w > 0 || R.nu && this.lever(R)) return; if (R.nu < R.v) { R.w = .8; this.vagKom(G, R); } else { if (this.nat) this.natUt(['klar', G.s.id, R.r.k]); this.vagKlar(G, R); }
  },
  vagKlar(G, R) { const [x, y, z] = G.at(R.r); R.st = 3; this.slapp(G); play('level'); if (R.kista) { this.burst(x, y + .8, z, 24, '#ffe27a', 5, { e: 1 }); this.chest(G.cid('h', R.r.k), x, y, z, 1, { L: G.L }); } },
  vagKom(G, R) { const n = 3 + (G.L > 9 ? 1 : 0) + this.natAntal, [x, y, z] = G.at(R.r); R.nu++; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + rnd(), X = x + Math.cos(a) * 4.3, Z = z + Math.sin(a) * 4.3; this.burst(X, y + .6, Z, 16, '#b98aff', 4, { e: 1 }); this.halFi(G, R, X, y, Z, i === 0 && R.nu === R.v && G.L > 4, 1); } play('surr'); },
  halFi(G, R, x, y, z, mast, arg) { const F = HALFOLK[G.s.b], e = this.spawn(F[rnd() * F.length | 0], x, z, Math.max(1, G.L + (rnd() * 2 | 0) - 1), { y, b: G.s.b, noDe: 1, rum: R.id, plats: arg ? undefined : R.id + ':' + (R.nr = (R.nr || 0) + 1) }); if (G.regel === 'stor') { e.max = e.hp *= 1.5; e.dmk = 1.15; e.a.root.scale.multiplyScalar(1.35); e.r *= 1.2; e.h *= 1.35; } if (!mast && G.regel === 'mast' && rnd() < .3) mast = 1; if (mast) this.mast(e, 1); if (arg) { e.st = 'chase'; e.agro = 1; e.t = 0; e.cd = .6 + rnd(); } return e; },
  mimik(G, R, x, y, z, yaw, r) { const c = G.saka({ kind: 'mimik', G, R, x, y, z, yaw, rar: r, geo: propGeo.kista(r), r: 2.2, label: 'Öppna kistan' }); c.lid = this.mesh(propGeo.lock(r), x - Math.sin(yaw) * .45, y + .63, z - Math.cos(yaw) * .45, yaw); return c; },
  mimikUse(o) { const { x, y, z, G, R } = o; this.bort(o); const e = this.spawn('bitkista', x, z, G.L + 1, { y, noDe: 1, rum: R && R.id, b: o.rar, st: 'chase', agro: 1, cd: .7 }); e.yaw = Math.atan2(this.p.x - x, this.p.z - z); play('bite'); play('roar'); this.shake = .4; this.hud.num(x, y + 2, z, 'HAPS!', 'alert'); this.burst(x, y + .8, z, 20, '#a5733f', 6); },
  lever(R) { return this.en.some(e => e.rum === R.id && !e.dead); },

  // ---- varje bildruta ----
  halTick(dt) {
    if (!this.title) this.rasTick(dt); const p = this.p; if (!this.hal || !this.hal.length) { this.cave = Math.max(0, (this.cave || 0) - dt * 2); this.rumNu = null; this.G = null; return; }
    let inne = 0, G0 = null, rum = null;
    for (const G of this.hal) {
      const s = G.s, dx = p.x - s.x - .5, dz = p.z - s.z - .5; if (s.virr) { this.dorrTick(G, dt); const r = rumI(s, p.x, p.z); if (r) rum = G.rum[r.k]; G0 = G; inne = 1; this.fallTick(G, dt); continue; } if (Math.hypot(dx, dz) > 84) continue; this.dorrTick(G, dt);
      if (p.y < G.Y + 11 && p.y > G.Y - 2.5) { const r = rumI(s, p.x, p.z); if (r) { rum = G.rum[r.k]; G0 = G; inne = 1; } else if (Math.abs(dx) < 41 && Math.abs(dz) < 40 && this.roof(p)) { inne = 1; G0 = G; } else if (Math.abs(dx - G.P.inx) < 3.2 && dz > 30 && dz < 47) { inne = clamp((47 - dz) / 12, 0, 1); G0 = G; } }
      if (Math.hypot(dx, dz) < 62) this.fallTick(G, dt);
    }
    for (const G of this.hal) if (G.bom) { const B = G.rum[G.bomR.split(':')[1]], van = this.nat && this.vanI(G.bomR); if (B.st === 2 && (rum === B || van)) { if (van) this.valjLed(B, rum === B, dt); if (!this.nat || B.led === this.mig) this.vagTick(G, B, dt); if (!G.bom) continue; } if (rum && rum.id === G.bomR || van || Math.max(Math.abs(p.x - G.s.x - .5 - B.r.x), Math.abs(p.z - G.s.z - .5 - B.r.z)) < B.r.h + 2.6 && Math.abs(p.y - G.Y) < 14) G.bomT = 0; else if ((G.bomT += dt) > 1.5) { const R = G.rum[G.bomR.split(':')[1]]; this.slapp(G); if (R.st === 2) R.st = 0; for (const e of this.en) if (e.rum === R.id && !e.boss && !e.dead && !e.fj) { e.hp = 0; e.dead = .5; } if (this.boss && this.boss.mini && !this.boss.sleep && !this.boss.dead) this.bossReset(); } }
    this.cave = (this.cave || 0) + clamp(inne - (this.cave || 0), -dt * 2.2, dt * 2.2); this.G = G0; this.rumNu = rum ? rum.id : null; if (!G0) return; const G = G0;
    if (rum && !G.sett.has(rum.r.k)) { G.sett.add(rum.r.k); if (rum.r.k === 'A' && !(G.k & BOSS) && !G.s.virr) { this.s.sett.grotta || this.later(1, () => this.hud.toast('Leta upp nyckeln. Spruckna väggar går att slå sönder.')); this.s.sett.grotta = 1; } }
    // monster dyker upp i rummen man närmar sig
    for (const k in G.rum) { const R = G.rum[k], r = R.r, [x, y, z] = G.at(r); if (R.st || Math.hypot(p.x - x, p.z - z) > 25) continue; if (this.nat && r.t !== 'horde' && r.t !== 'boss') this.natUt(['rum', G.s.id, k]);
      if (r.t === 'strid') { R.st = 1; const n = 3 + (G.L > 7 ? 1 : 0) + this.natAntal; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + .8; this.halFi(G, R, x + Math.cos(a) * 3.6, y, z + Math.sin(a) * 3.6); } }
      else if (r.t === 'nyckel') { R.st = 1; if (!(G.k & NYCKEL)) { this.halFi(G, R, x - 3.5, y, z + 1, G.L > 3); this.halFi(G, R, x + 3.5, y, z + 1); for (let i = 0; i < this.natAntal; i++) this.halFi(G, R, x - 2.5 + i * 2.5, y, z - 2.6); } }
      else if (r.t === 'gata' || r.t === 'kula' || r.t === 'spikar' || r.t === 'pil') { R.st = 1; if (rnd() < .6) this.halFi(G, R, x + 4 * Math.sign(rnd() - .5), y, z + 1); }
      else if (r.t === 'lava') { R.st = 1; for (const q of [-1, 1]) this.spawn(G.s.b === 2 ? 'frusling' : 'surrfia', x + q * 3.6, z - 4.4, G.L, { y: y + .5, b: G.s.b, noDe: 1, rum: R.id, plats: R.id + ':' + q }); }
      else if (r.t === 'skatt') { const l = G.P.L.find(l => l.b === k || l.a === k); if (G.k & (l && l.bit || LONN) && !this.s.open.includes(G.cid('s', k))) { R.st = 1; if (rnd() < (G.s.virr || G.k & TAGEN ? .5 : 1)) this.mimik(G, R, x - 3.4, y, z + 3, PI * .8, 2); } } else this.virrFolk(G, R, r, x, y, z); }
    if (rum) {
      const r = rum.r, [x, y, z] = G.at(r), mitt = Math.max(Math.abs(p.x - x), Math.abs(p.z - z)) < r.h - 1.4;
      if (r.t === 'horde' && !rum.st && mitt && !p.dead) { const c = G.cid('h', r.k); if (this.s.open.includes(c)) { rum.st = 3; this.chest(c, x, y, z, 1, {}); } else { this.hud.banner('Bakhåll!', 'Gångarna stängs'); this.bakhall(G, rum, 2, 1); } }
      if (r.t === 'vila' && Math.hypot(p.x - x, p.z - z) < 3.2 && (!this.tmpRest || this.tmpRest.G !== G || !this.tmpRest.eld)) { this.tmpRest = { eld: 1, x: x + 1.6, y, z: z + 1.6, n: 'elden i ' + G.n, G }; if (this.s.pot < 3) { this.s.pot = 3; } play('heal'); this.hud.toast('Elden värmer. Svimmar du här inne vaknar du vid den.'); }
      if (r.t === 'boss') this.halBoss(G, rum, mitt);
      if (p.dead && G.bom && !(this.nat && this.vanI(rum.id))) { this.slapp(G); for (const e of this.en) if (e.rum === rum.id && !e.boss && !e.fj) { e.hp = 0; e.dead = .5; } if (rum.st === 2) rum.st = 0; }
    }
    if (G.P.mid !== undefined && G.rum.M && !(G.k & MITT)) { if (!(this.boss && this.boss.mini) && this.cave > .8) this.miniKom(G, 0, 'M'); return; } if (G.s.virr && G.k & BOSS) return;
    if (!(this.boss && this.boss.mini) && G.k & DORR && this.cave > .8 && !((this.halBack || {})[G.s.id] > this.time)) this.miniKom(G);
  },
  fallTick(G, dt) {
    const p = this.p, t = this.time; for (const f of G.fallor) {
      const dx = p.x - f.x, dz = p.z - f.z; if (Math.abs(dx) + Math.abs(dz) > 60) continue; const i0 = Math.max(Math.abs(dx), Math.abs(dz)) < f.r.h + 1 && Math.abs(p.y - f.y) < 4, dm = this.eDmg(G.L);
      if (f.t === 'spikar') f.m.forEach((m, i) => { const u = (t / 2.7 + i * .25) % 1, h = u < .12 ? .25 : u < .2 ? .25 + (u - .12) * 12 : u < .52 ? 1.2 : Math.max(0, 1.2 - (u - .52) * 10); m.position.y = f.y - 1.3 + h; if (i0 && u > .17 && u < .5) { const q = (f.kors ? dx : dz) + .5 - [-4, -1, 2, 5][i]; if (Math.abs(q) < 1.15 && Math.abs(f.kors ? dz : dx) < 5.6 && p.y < f.y + .8) this.hurt(dm * .8, null, { L: G.L }); } if (i0 && u > .12 && u < .16 && !f['s' + i]) { f['s' + i] = 1; play('swing', .2); } if (u > .6) f['s' + i] = 0; });
      else if (f.t === 'kula') f.m.forEach((m, i) => { const T = 11, u = (t * 6.6 + i * 7) % (T * 2), q = u < T ? u - T / 2 : T * 1.5 - u, k = i ? 3.5 : -3.5, x = f.kors ? f.x + k : f.x + q, z = f.kors ? f.z + q : f.z + k; m.position.set(x, f.y + 1, z); if (f.kors) m.rotation.x = q; else m.rotation.z = -q; if (i0) { if (rnd() < dt * 8) this.burst(x, f.y + .2, z, 1, '#b9bcc4', 2); const d = Math.hypot(p.x - x, p.z - z); if (d < 1.35 && p.y < f.y + 1.9 && this.hurt(dm * .9, null, { L: G.L }) !== 'dodge') { p.vx = (p.x - x) / (d || 1) * 13; p.vz = (p.z - z) / (d || 1) * 13; p.vy = 5; } } });
      else if (f.t === 'pil') f.m.forEach((m, i) => { const u = (t / 2.6 + (i & 1) * .5 + (i >> 1) * .12) % 1, k = [-4, -1, 2, 5][i], a = i & 1 ? 1 : -1; if (u > .72 && u < .75 && !f['s' + i]) { f['s' + i] = 1; this.burst(f.kors ? f.x + k : f.x - a * 5.4, f.y + 1.1, f.kors ? f.z - a * 5.4 : f.z + k, 5, '#ffcf3c', 2, { e: 1 }); } if (u < .06) { if (f['s' + i] === 1 && i0) play('shot', .3); f['s' + i] = 0; } const g = u < .3 ? (u / .3 * 11.6 - 5.8) * a : 0, x = f.kors ? f.x + k : f.x + g, z = f.kors ? f.z + g : f.z + k; m.visible = u < .3; m.position.set(x, f.y + 1.1, z); m.rotation.y = f.kors ? (a > 0 ? 0 : PI) : a * PI / 2; if (m.visible && i0 && Math.hypot(p.x - x, p.z - z) < .75 && p.y < f.y + 1.6 && p.y > f.y - 1) this.hurt(dm * .7, null, { L: G.L }); });
      else if ((f.t === 'lava') && i0 && p.y < f.y - .55 && !p.dead) { f.n = (f.n || 0) - dt; if (rnd() < dt * 20) this.burst(p.x, p.y + .2, p.z, 1, LIQ[G.s.b], 3, { e: 1 }); if (f.n <= 0) { f.n = .65; this.hurt(this.st.hp * .1, null, { fall: 'het' }); if (![2, 3, 7].includes(G.s.b) || f.r.t === 'bro' && G.s.b === 4) p.kall = 1; else p.vy = 9.5; } }
    }
  },
  tonGata(o) { // Härma tonerna. Används också av de sjungande stenarna ute i världen
    const C = ['#ff6a6a', '#ffe27a', '#7fe08a', '#6ab8ff'], F = [392, 494, 587, 784], q = o.q, g = { ...o, st: 'vila', seq: [], i: 0 }; g.k = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b], i) => { const x = o.x + a * q, z = o.z + b * q, y = o.ute ? this.t.floor(x, o.y + 3, z) : o.y; return o.sak({ kind: 'ton', g, i, f: F[i], c: C[i], x, y, z, geo: propGeo.kristall(C[i]), sc: 1, r: 2, label: 'Slå an' }); });
    g.c = o.sak({ kind: 'lyssna', g, x: o.x, y: o.y, z: o.z, r: 1.7, label: 'Lyssna' }); return g;
  },
  tonLjus(k) { play('ton' + k.i, 0); this.fx(0, k.x, k.y + .15, k.z, 2.4, k.c, .45); this.burst(k.x, k.y + 1.2, k.z, 12, k.c, 3, { e: 1, g: -2 }); k.m.scale.setScalar(1.35); this.later(.22, () => { k.m.scale.setScalar(1); }); },
  tonSpela(g) { if (g.st === 'spelar' || g.klar) return; g.st = 'spelar'; g.i = 0; g.seq = Array.from({ length: g.n }, () => rnd() * 4 | 0); g.seq.forEach((v, i) => this.later(.5 + i * .62, () => { this.tonLjus(g.k[v]); if (i === g.n - 1) this.later(.5, () => { g.st = 'svar'; this.hud.toast('Din tur. Slå an kristallerna i samma ordning.'); }); })); },
  tonSvar(o) { const g = o.g; if (g.klar || g.st === 'spelar') return; this.tonLjus(o); if (g.st !== 'svar') { this.hud.toast('Ställ dig i mitten och lyssna först.'); return; } if (g.seq[g.i] !== o.i) { g.st = 'vila'; play('no'); this.hud.toast(['Falskt! Stenen ryser.', 'Nästan. Fast inte alls.', 'Det där var jazz. Lyssna igen.'][rnd() * 3 | 0]); return; } if (++g.i === g.n) { g.klar = 1; for (const k of g.k) k.off = 1; g.c.off = 1; play('legend'); this.fx(0, g.x, g.y + .1, g.z, 6, '#fff6c8', .8); this.hud.banner('Rent spelat!', 'Kristallerna bugar'); this.later(.6, () => this.chest(g.id, g.x, g.y, g.z, g.rar, { L: g.L })); if (g.fin) g.fin(); } },

  // ---- småbossarna ----
  miniKom(G, L0, rk = 'B') { // rk: rummet. I stora virrhål står en annan småboss i vägen halvvägs
    if (this.boss) { if (!this.boss.sleep) return; const b = this.boss; this.scene.remove(b.a.root); this.en.splice(this.en.indexOf(b), 1); this.boss = null; }
    const B = MINI[rk === 'M' ? G.P.mid : G.s.tva ? 10 : G.s.b], id = B.id, R = G.rum[rk], [x, y, z] = G.at(R.r), L = L0 || G.L + (G.k & (BOSS | TAGEN) ? 0 : 1), m = this.eHp(L) * B.hp * (.8 + .2 * Math.min(1, L / 10)) * (rk === 'M' ? .85 : G.s.virr ? 1.35 + G.s.stor * .15 : 1), a = MODELS[id](); this.scene.add(a.root);
    this.boss = { boss: 1, mini: 1, noDe: 1, id, rk, sid: G.s.id, plats: 'm' + G.s.id + rk, G, rum: R.id, B, type: id, T: { name: B.name, dmg: B.dmg, xp: rk === 'M' ? 8 : G.s.tva ? 26 : 13, poise: 99, elite: 1 }, L, hp: m, max: m, x, y, z: z - 6, hx: x, hz: z, hx0: x, hz0: z - 6, vx: 0, vy: 0, vz: 0, r: B.r, h: B.h, lift: 0, yaw: 0, a, st: 'sleep', sleep: 1, t: 0, as: {}, kx: 0, kz: 0, col: B.col, ph: 0, n: 0 }; this.en.push(this.boss);
  },
  halBoss(G, R, mitt) { const e = this.boss; if (e && e.mini && e.rum !== R.id) return; if (e && e.mini && e.sleep && mitt && !this.p.dead) this.bossWake(); if (e && e.mini && !e.sleep && !e.dead && this.p.dead > .5 && !e.fj && !(this.nat && this.vanI(R.id))) { this.slapp(G); this.bossReset(); } },
  miniDead(e) {
    if (e.G.s.virr) { this.virrDod(e); return; } const s = this.s, G = e.G, x = e.x, y = e.y + 2, z = e.z, ny = !(G.k & BOSS), first = ny && !(G.k & TAGEN), L = this.natL(e.L); play('roar'); this.shake = .9; this.slow = 1; this.hud.boss(null); (this.halBack = this.halBack || {})[G.s.id] = this.time + 600; for (const q of this.en) if (q.add && !q.dead) this.kill(q); for (const h of this.hj) if (h.bos) h.t = 99;
    this.drop(makeItem(L + 1, s.cls, first ? { r: 3 } : { s, luck: 4 }), x, y, z); this.drop(makeItem(L + 1, s.cls, { s, luck: first ? 9 : 4 }), x, y, z); for (let i = 0; i < (first ? 3 : 1); i++) this.dropB(x, y, z); for (let i = 0; i < 9; i++) this.dropC('mynt', x, y, z, 4 + L); this.kanskeP(first ? .5 : .15, x, y, z); this.kanskeH(first ? .2 : .08, x, y, z, 1); this.slapp(G);
    for (const d of G.dorr) if (d.t === 'galler') this.oppna(d); this.setGro(G, BOSS); this.hud.banner(e.T.name + ' är besegrad!', first ? `${G.n} är din` : 'Igen. Stackarn.'); if (ny) { s.grottor = (s.grottor || 0) + 1; const [a, b, c] = G.at(G.rum.B.r); this.later(1.6, () => { this.burst(a, b + .8, c, 30, '#ffb13c', 6, { e: 1 }); this.chest(G.s.id, a, b, c, first ? 3 : 2, { L: L + 1 }); }); this.uppHand('grotta', G.s.id); } if (first) { const g = GROTTOR.findIndex(q => q.id === G.s.id); if (g === 1) this.dropEgg('surrfia', x, y, z); if (g === 3) this.dropEgg('skramlare', x, y, z); if (g === 4) this.dropEgg('slemkub', x, y, z); if (g === 2) this.dropEgg('skuggvarg', x, y, z); if (g === 0) this.later(3, () => this.segel('rot')); } this.persist();
  },
  iRum(e, R) { const a = clamp(e.x, e.hx - R, e.hx + R), b = clamp(e.z, e.hz - R, e.hz + R), h = a !== e.x || b !== e.z; e.x = a; e.z = b; return h; },
  salva(e, n, bred, v, geo, col, m, sc = 1) { const f = Math.atan2(this.p.x - e.x, this.p.z - e.z); for (let i = 0; i < n; i++) { const a = f + (n > 1 ? (i / (n - 1) - .5) * bred : 0), o = this.mesh(geo, e.x, e.y + 1.2, e.z); o.scale.setScalar(sc); this.shots.push({ m: o, x: e.x + Math.sin(a) * (e.r + .4), y: e.y + 1.1, z: e.z + Math.cos(a) * (e.r + .4), vx: Math.sin(a) * v, vy: 0, vz: Math.cos(a) * v, foe: e, dmg: e.dm * m, life: 0, max: 2.2, seen: new Set(), col, plan: 1 }); } play('shot', .05); },
  ramlar(e, k) { // bossen rusar runt hos sin ägare. Här räcker det att se om den träffar dig
    let hit = 0; return dt => { const j = this.jag; hit -= dt; if (k) e.as.roll = (e.t * 1.5) % 1; if (hit <= 0 && e.nf > 7 && Math.hypot(j.x - e.x, j.z - e.z) < e.r + .7 && j.y - e.y < 3) { hit = .8; this.hurt(e.dm * (k ? 1 : .9), e); } };
  },
  storkotten(e, d, f, r) {
    const tm = e.tm, P2 = e.P2, p = this.p, j = this.jag;
    if (e.n % 3 === 1) { // rullar runt i salen och studsar mot väggarna
      const w = 1.05 * tm; e.yaw = f; this.tell(1, e.x + Math.sin(f) * 8, e.y, e.z + Math.cos(f) * 8, 1.9, 8, f + PI, w, () => play('roll')); if (e.fj) { e.natPos = 1; e.fart = this.ramlar(e, 1); return [w, 9]; } let vx = Math.sin(f) * 16, vz = Math.cos(f) * 16, st = 0, hit = 0, T0 = P2 ? 4 : 3; e.fart = (dt, q) => { if (e.stopp) return; e.as.roll = (q * 1.5) % 1; hit -= dt; const x = e.x, z = e.z; e.x += vx * dt; e.z += vz * dt; if (this.iRum(e, 9.4)) { if (e.x !== x + vx * dt) vx *= -1; if (e.z !== z + vz * dt) vz *= -1; const a = Math.atan2(p.x - e.x, p.z - e.z) + (rnd() - .5) * .5, v = 16 + st; vx = Math.sin(a) * v; vz = Math.cos(a) * v; st++; play('slam', .1); this.shake = .5; this.burst(e.x, e.y + 1, e.z, 20, '#a8743f', 7, { s: .3 }); } e.yaw = Math.atan2(vx, vz); if (hit <= 0 && Math.hypot(j.x - e.x, j.z - e.z) < e.r + .7 && j.y - e.y < 3) { hit = .8; this.hurt(e.dm, e); } if (st >= T0) { e.stopp = 1; e.as.roll = -1; e.weak = 3; e.t = e.w + e.rec - 3; this.hud.num(e.x, e.y + e.h, e.z, 'Yr! Nu!', 'perf'); } }; e.stopp = 0; return [w, 9];
    }
    if (d < 7 && r < .55) { this.smack(e, e.x, e.z, 5.2, 1, .95 * tm, { hopp: 1.2 }); return [.95 * tm, 1.1, 1.1]; }
    this.regnar(e, P2 ? 9 : 6, propGeo.fjall(), 3.6, .7, '#a8743f'); return [1.2, .8, 0, 1];
  },
  drottning(e, d, f, r) {
    const tm = e.tm, P2 = e.P2, p = this.p, j = this.jag;
    if (e.n % 2 === 1) { // dyker flera gånger i rad
      const N = P2 ? 4 : 3, w = .75 * tm; let i = 0, t0 = 0, a = f, hit = 0; const sikta = () => { a = Math.atan2(p.x - e.x, p.z - e.z); e.yaw = a; this.tell(1, e.x + Math.sin(a) * 7, e.y, e.z + Math.cos(a) * 7, 1.5, 7, a + PI, i ? .5 : w, null); if (i && this.nat) this.natUt(['tl', 1, e.x + Math.sin(a) * 7, e.y, e.z + Math.cos(a) * 7, 1.5, 7, a + PI, .5]); }; sikta(); if (e.fj) { e.natPos = 1; e.fart = this.ramlar(e, 0); return [w, 12]; } e.fart = (dt, q) => { if (i >= N) return; const u = q - t0; if (u < 0) return; if (u < .62) { e.x += Math.sin(a) * 22 * dt; e.z += Math.cos(a) * 22 * dt; this.iRum(e, 10); if (rnd() < .5) this.burst(e.x, e.y + 1.4, e.z, 1, '#ffe27a', 2, { e: 1 }); if (hit !== i + 1 && Math.hypot(j.x - e.x, j.z - e.z) < e.r + .7 && j.y - e.y < 3) { hit = i + 1; this.hurt(e.dm * .9, e); } } else { i++; if (i < N) { sikta(); t0 = q + .5; play('surr'); } else { e.weak = 2.6; e.t = e.w + e.rec - 2.6; this.hud.num(e.x, e.y + e.h, e.z, 'Andfådd! Nu!', 'perf'); } } }; return [w, 12];
    }
    if (r < .5) { const w = .8 * tm; this.later(w, () => { for (let v = 0; v < (P2 ? 3 : 2); v++) this.later(v * .4, () => !e.dead && this.salva(e, 7, 1.9, 13, propGeo.geting(), '#ffd23c', .55, 1.6)); }); return [w, 1.6, .8, 2]; }
    const w = .8, o = this.kring(e); for (let i = 0; i < (P2 ? 6 : 4); i++) { const a = rnd() * 6.28, q = i ? 2.5 + rnd() * 5 : 0, x = o.x + Math.sin(a) * q, z = o.z + Math.cos(a) * q; this.tell(0, x, e.y, z, 2.3, 2.3, 0, w + i * .08, () => { play('plopp'); this.burst(x, e.y + .3, z, 12, '#ffb830', 4); this.bra(e, 2.3, x, z, .6); this.hazard(2, x, e.y, z, 2.3, '#ffb830', 7, e, .35); }); } return [w, .9, 0, 1];
  },
  overkylare(e, d, f, r) {
    const tm = e.tm, P2 = e.P2, p = this.p, j = this.jag;
    if (d < 9 && r < .4) { const q = clamp(d, 3, 6.5); this.smack(e, e.x + Math.sin(f) * q, e.z + Math.cos(f) * q, 3.8, 1.2, 1.05 * tm, { col: '#bfe8fb' }); return [1.05 * tm, 2, 2]; }
    if (r < .6) { const w = .95 * tm; this.tell(0, e.x, e.y, e.z, 3.4, 3.4, 0, w, () => { for (let i = 0; i < (P2 ? 4 : 2); i++) this.vag(e, e.x, e.z, 18, 10.5, .85, '#9fe4ff', i * .8); this.bra(e, 3.4, e.x, e.z, 1); }); this.hud.num(e.x, e.y + e.h + .6, e.z, 'Hoppa!', 'alert'); return [w, P2 ? 3 : 1.8]; }
    if (r < .8) { // dörren öppnas och kylan väller ut
      const w = .95 * tm, R = 12; let n = 0, a0 = f; this.tell(2, e.x, e.y, e.z, R, R, f + PI, w, null); this.hud.num(e.x, e.y + e.h + .6, e.z, 'Pling!', 'alert'); e.fart = (dt, q) => { if (q > 2) { if (!e.trott) { e.trott = 1; e.weak = 1.4; } return; } e.trott = 0; a0 += angD(a0, Math.atan2(p.x - e.x, p.z - e.z)) * dt * .7; e.yaw = a0; for (let i = 0; i < 4; i++) { const a = a0 + (rnd() - .5) * 1.1, v = 15 + rnd() * 7; this.gnista({ x: e.x + Math.sin(a) * 1.6, y: e.y + 2.6 + rnd(), z: e.z + Math.cos(a) * 1.6, vx: Math.sin(a) * v, vy: -3.2, vz: Math.cos(a) * v, g: 0, l: 0, t: .7, s: .3, c: rnd() < .5 ? 0xffffff : 0xbfe8ff, e: 1, r: i }); } if (q > n * .4) { n++; play('frys', .3); if (Math.hypot(j.x - e.x, j.z - e.z) < R && Math.abs(angD(a0, Math.atan2(j.x - e.x, j.z - e.z))) < .58) { this.hurt(e.dm * .4, e, { zon: 1 }); j.kall = 1.5; } } }; return [w, 3.5];
    }
    this.regnar(e, P2 ? 9 : 6, propGeo.istapp(), 1.8, .7, '#d8f6ff', (x, z) => this.fx(5, x, e.y + .1, z, 2.3, '#9fe4ff', .9)); return [1.3, .8, 0, 1];
  },
  farao(e, d, f, r) {
    const tm = e.tm, P2 = e.P2, p = this.p, u = this.jag, k = e.n % 4;
    if (k === 2) { const w = 1 * tm, dir = r < .5 ? 1 : -1, T0 = P2 ? 4.6 : 3.4, arms = P2 ? 3 : 2; let a0 = f + .8, last = 0; this.tell(0, e.x, e.y, e.z, 3, 3, 0, w, null); this.hud.num(e.x, e.y + e.h + .6, e.z, 'Hoppa!', 'alert'); e.fart = (dt, q) => { if (q > T0) { if (!e.trott) { e.trott = 1; e.weak = 1.8; this.hud.num(e.x, e.y + e.h, e.z, 'Nu!', 'perf'); } return; } e.trott = 0; a0 += dir * dt * (P2 ? 1.15 : .95); if (q - last > .05) { last = q; for (let i = 0; i < arms; i++) { const a = a0 + i / arms * 6.283; for (const [b, c] of [[.4, '#ffb020'], [.18, '#ffffff']]) this.seg(e.x + Math.sin(a) * 1.4, e.y + .5, e.z + Math.cos(a) * 1.4, e.x + Math.sin(a) * 15, e.y + .5, e.z + Math.cos(a) * 15, b, c, .08); } if (rnd() < .3) play('zap', .3); } if (u.y - e.y < .9) for (let i = 0; i < arms; i++) { const a = a0 + i / arms * 6.283, rx = u.x - e.x, rz = u.z - e.z, al = rx * Math.sin(a) + rz * Math.cos(a), ac = Math.abs(rx * Math.cos(a) - rz * Math.sin(a)); if (al > 1 && al < 15 && ac < .5) this.hurt(e.dm * .75, e); } }; return [w, T0 + 1.9]; }
    if (k === 0) { const s = 4, w = 1.25 * tm, x0 = e.hx, z0 = e.hz; for (let o = 0; o < 2; o++) this.later(o * (w + .3) + .01, () => { if (e.dead) return; let n = 0; for (let i = -2; i <= 2; i++) for (let j = -1; j <= 2; j++) if (((i + j + 9) & 1) === o && n++ < 12) { const x = x0 + i * s, z = z0 + j * s + (u.z < z0 - 6 ? -4 : 0), q = n; this.tell(1, x, e.y, z, s / 2, s / 2, 0, w, () => { this.burst(x, e.y + .4, z, 7, '#ffcf3c', 7, { e: 1, s: .4 }); if (q === 1) { play('slam'); this.shake = .6; } if (Math.abs(u.x - x) < s / 2 && Math.abs(u.z - z) < s / 2 && u.y - e.y < 2.4) this.hurt(e.dm, e); }); } }); return [w, w + 1.4, 0, 1]; }
    if (r < .5) { // försvinner i en sandpust och dyker upp bakom dig
      const w = .9 * tm; this.burst(e.x, e.y + 2, e.z, 40, '#e8d2a0', 6, { s: .35, w: 2 }); play('hal'); const a = p.yaw + PI; e.x = p.x + Math.sin(a) * 4; e.z = p.z + Math.cos(a) * 4; this.iRum(e, 8.5); e.yaw = Math.atan2(p.x - e.x, p.z - e.z); this.burst(e.x, e.y + 2, e.z, 30, '#e8d2a0', 6, { s: .35, w: 2 }); this.smack(e, e.x + Math.sin(e.yaw) * 3, e.z + Math.cos(e.yaw) * 3, 4, 1.1, w, { col: '#ffcf3c' }); return [w, 1.9, 1.9]; }
    const w = .7 * tm; this.later(w, () => { for (let v = 0; v < (P2 ? 4 : 3); v++) this.later(v * .35, () => !e.dead && this.salva(e, v & 1 ? 4 : 5, 1.5, 12, propGeo.kula('#ffcf3c'), '#ffcf3c', .55, 1.4)); }); return [w, 1.7, .8, 2];
  },
  mogel(e, d, f, r) {
    const tm = e.tm, P2 = e.P2, p = this.kring(e);
    if (e.n % 3 === 1) { const w = 1 * tm, y = e.y; this.hud.num(e.x, y + e.h + .6, e.z, ['Experiment!', 'Häxblanding!', 'Oj då!'][rnd() * 3 | 0], 'alert'); for (let i = 0; i < (P2 ? 8 : 5); i++) { const a = rnd() * 6.28, q = i ? 2.5 + rnd() * 6 : 0, x = clamp(p.x + p.vx * .3 + Math.sin(a) * q, e.hx - 12, e.hx + 12), z = clamp(p.z + p.vz * .3 + Math.cos(a) * q, e.hz - 12, e.hz + 12), c = ['#8fe03c', '#c07af0', '#ff8a3c'][i % 3], h = this.mesh(propGeo.kula(c), e.x, y + 3, e.z); h.scale.setScalar(2.4); const t = this.tell(0, x, y, z, 2.5, 2.5, 0, w + i * .1, () => { this.scene.remove(h); play('kross', .05); this.burst(x, y + .3, z, 16, c, 6, { e: 1 }); this.bra(e, 2.5, x, z, .8); this.hazard(i % 3 === 2 ? 4 : 2, x, y, z, 2.5, c, 5, e, .4); }); t.fall = h; t.f0 = [e.x, y + 9, e.z]; } return [w, 2.4, 2]; }
    if (d < 6 && r < .5) { this.smack(e, e.x, e.z, 5, 1, .9 * tm, { col: '#c07af0', hopp: 1.2 }); return [.9 * tm, 1.2, 1]; }
    if (r < .65) { const w = .8 * tm; this.tell(0, e.x, e.y, e.z, 3, 3, 0, w, () => { for (let i = 0; i < (P2 ? 3 : 2); i++) this.vag(e, e.x, e.z, 17, 9.5, .8, '#c07af0', i * .9); }); this.hud.num(e.x, e.y + e.h + .6, e.z, 'Rökpaus!', 'alert'); return [w, 2.6, .8]; }
    const w = .7 * tm; this.later(w, () => { for (let v = 0; v < (P2 ? 5 : 3); v++) this.later(v * .3, () => !e.dead && this.salva(e, 3, .7, 14, propGeo.kub(), '#c07af0', .5, .9)); }); this.hud.num(e.x, e.y + e.h + .6, e.z, ['Fråga ett!', 'Räck upp handen!', 'Fel!'][rnd() * 3 | 0], 'alert'); return [w, 1.9, .9, 2];
  },
};
export const sammaGrotta = (o, id) => typeof o === 'string' && (o === id || o.startsWith(id) && /^[A-Za-z]/.test(o[id.length]));
export const rensaOppna = (s, id) => { s.open = s.open.filter(o => !sammaGrotta(o, id)); };
// Sparningar från tiden då grottorna alltid såg likadana ut: planlösningen är ny, så nycklar och dörrar börjar om
export function rasMig(s) { if (s.ras) return; s.ras = {}; for (const id in s.gro || {}) if (id[0] !== 'W') { s.gro[id] = s.gro[id] & BOSS ? TAGEN : 0; rensaOppna(s, id); } }
const LIQ = ['#8edc46', '#ffb830', '#ff7028', '#ff7028', '#8edc46', '#8edc46', '#5fc8f0', '#ff7028', '#ffb830', '#8fc8ff'];
