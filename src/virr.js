// Virrhålen: portaler ute i världen som leder ner i en ny håla varje gång. Ritningen finns i grottor.js, dörrar och fällor i halor.js. Blandas in i Game.
import { propGeo } from './models.js';
import { Vox, shadeC, cached } from './vox.js';
import { DJUP, VX, VZ, hash2 } from './world.js';
import { iHav } from './havet.js';
import { plan, grottNamn, REGLER } from './grottor.js';
import { MINI, NYCKEL, DORR, BOSS, MITT } from './halor.js';
import { play } from './audio.js';
import { makeItem } from './items.js';
import { KLOSS } from './unika.js';
const rnd = Math.random, PI = Math.PI, fl = Math.floor;
const J = 'Virrhålet ', TV = 'Tvillinggrottan ';
export const VIRR = [
  { id: 'v1', x: -75, z: 16, L: 3, n: J + 'vid Runporten' }, { id: 'v2', x: 113, z: 5, L: 5, n: J + 'öster om Halmbo' }, { id: 'v3', x: -18, z: -409, L: 8, n: J + 'bakom Rotringen' }, { id: 'v4', x: 515, z: -288, L: 11, n: J + 'vid Hornborgen' },
  { id: 'v5', x: -714, z: -525, L: 16, n: J + 'i Farfars skog' }, { id: 'v6', x: 225, z: 824, L: 22, n: J + 'vid Hörnsalen' }, { id: 'v7', x: -571, z: 1072, L: 28, n: J + 'i Klafsträsk' }, { id: 'v8', x: -1370, z: 324, L: 34, n: J + 'vid Vrakviken' },
  { id: 'v9', x: -1155, z: -800, L: 40, n: J + 'i Rostklyftan' }, { id: 'v10', x: -193, z: -1291, L: 46, n: J + 'i Godislandet' }, { id: 'v11', x: 1082, z: -1292, L: 52, n: J + 'i Glödlandet' }, { id: 'v12', x: 1581, z: 428, L: 58, n: J + 'i Slätlandet' },
  // tvillinggrottorna: bara för två eller fler
  { id: 't1', tva: 1, x: 241, z: -19, L: 6, n: TV + 'i Lummerskogen' }, { id: 't2', tva: 1, x: 20, z: 501, L: 13, n: TV + 'på Gyllenmon' }, { id: 't3', tva: 1, x: 397, z: 761, L: 19, n: TV + 'på Frosthöjden' },
  { id: 't4', tva: 1, x: 735, z: -695, L: 31, n: TV + 'i Klafsträsket' }, { id: 't5', tva: 1, x: 670, z: 1086, L: 42, n: TV + 'i Glödlandet' }, { id: 't6', tva: 1, x: 1177, z: 371, L: 54, n: TV + 'på Slätlandet' },
];
const STOR = ['en liten håla', 'en stor håla', 'en riktigt stor håla'];
const TIPS = ['Leta upp nyckeln. Dörren till den stora salen är låst.', 'Spruckna väggar går att slå sönder.', 'Eldar i djupet minns dig. Svimmar du vaknar du vid den senaste.', 'Ingen håla ser ut som den förra.', 'Tre kistor i samma rum? Du får bara en.', 'Handlaren i källaren har dyra saker. Han har också ingen konkurrens.', 'Lyser det i väggen kommer det snart en pil.'];

Object.assign(propGeo, {
  virring: () => cached('vir', () => { const v = new Vox(44, 46, 9); for (let y = 0; y < 44; y++) for (let x = 0; x < 44; x++) { const d = Math.hypot(x - 21.5, y - 23), a = Math.atan2(y - 23, x - 21.5), n = Math.floor((a + PI) / 6.283 * 12); if (d < 21.6 && d > 15.4) v.box(x, y, 2, 1, 1, 5, shadeC((a + PI) / 6.283 * 12 - n < .1 ? '#3f3a52' : '#7d7a92', .88 + hash2(x >> 1, y >> 1, 3) * .26)); if (d < 19.4 && d > 17.6 && (a + PI) / 6.283 * 12 - n > .35 && (a + PI) / 6.283 * 12 - n < .75) v.box(x, y, 7, 1, 1, 1, '#c49aff').box(x, y, 1, 1, 1, 1, '#c49aff'); } v.box(6, 0, 0, 32, 3, 9, '#6a677e', .16); v.box(2, 0, 1, 5, 6, 7, '#7d7a92', .16).box(37, 0, 1, 5, 6, 7, '#7d7a92', .16); for (let i = 0; i < 9; i++) v.box(4 + hash2(i, 1, 8) * 34 | 0, 3, 1 + (hash2(i, 2, 8) * 6 | 0), 2, 1, 2, '#5f9a48'); v.glow('#c49aff'); return v.geo(.125, 22, 0, 4.5); }),
  virrskiva: () => cached('vis', () => { const v = new Vox(33, 33, 1), C = ['#2a1c4a', '#4a2f86', '#7a52c8', '#b98aff', '#f0e0ff']; for (let y = 0; y < 33; y++) for (let x = 0; x < 33; x++) { const d = Math.hypot(x - 16, y - 16); if (d > 16.4) continue; const a = Math.atan2(y - 16, x - 16), q = (((a / 6.283 * 3 + d * .16) % 1) + 1) % 1; v.set(x, y, 0, C[d < 2.6 ? 0 : Math.min(4, q * 5 | 0)]); } v.glow(...C); return v.geo(.125, 16.5, 16.5, .5); }),
  mullvad: () => cached('mul', () => { const v = new Vox(16, 22, 13); v.box(3, 0, 3, 4, 2, 6, '#ff9a8a').box(9, 0, 3, 4, 2, 6, '#ff9a8a'); v.ball(8, 8, 6, 6.6, 7, 5.6, '#4a4048', .12); v.box(3, 2, 9, 10, 8, 2, '#5f7a4a', .08); v.box(0, 5, 7, 3, 3, 5, '#ff9a8a').box(13, 5, 7, 3, 3, 5, '#ff9a8a'); v.box(6, 11, 10, 4, 2, 3, '#ff9a8a'); v.box(3, 13, 9, 4, 3, 2, '#2a2a32').box(9, 13, 9, 4, 3, 2, '#2a2a32').box(7, 14, 10, 2, 1, 1, '#2a2a32'); v.box(4, 14, 11, 1, 1, 1, '#bfeeff').box(10, 14, 11, 1, 1, 1, '#bfeeff'); v.box(3, 16, 2, 10, 3, 9, '#ffcf3c', .06).box(2, 16, 2, 12, 1, 10, '#ffcf3c', .06); v.box(7, 17, 11, 2, 2, 1, '#fff6c8'); v.glow('#fff6c8', '#bfeeff'); return v.geo(.085, 8, 0, 6.5); }),
  tapp: c => cached('tap' + c, () => { const v = new Vox(10, 14, 10); v.ball(5, 7, 5, 3, 6.6, 3, c, .1); v.ball(5, 3.4, 5, 4, 3, 4, c, .1); v.glow(c); return v.geo(.09, 5, 0, 5); }),
});

export const Virr = {
  djup(o) { return o.z > DJUP - 400; },
  virrL(v) { return Math.max(v.L, this.s.level); },
  virrVan(i) { if (this.nat) for (const g of this.vanner.values()) if (g.vh && g.vh[0] === i && !g.borta) return g; return null; },
  // Var en kompis eller du själv är på den vanliga kartan
  ytan(o, vh) { if (!this.djup(o)) return o; const v = VIRR[vh ? vh[0] : -1]; return v ? { x: v.x + .5, z: v.z + .5, y: (v.y || 30) + 2, hal: v } : { x: 0, z: 0, y: 30 }; },
  // Dit en pil ska peka när kompisen är i en annan värld än du
  vanMal(g) {
    const j = this.jag, a = this.djup(j), b = this.djup(g); if (a === b && iHav(j.z) === iHav(g.z) && (!a || Math.hypot(g.x - j.x, g.z - j.z) < 260)) return g;
    if (!a && iHav(g.z) !== iHav(j.z)) return iHav(j.z) ? this.skuta || g : { x: 42.5, z: 36.5, y: 24 }; if (!a) return this.ytan(g, g.vh); const G = this.G, A = G && G.s.virr ? G.at(G.rum.A.r) : [j.x, j.y, j.z]; return { x: A[0], y: A[1] + 1, z: A[2], ut: 1 };
  },
  virrSlump(v) { // drar en ny håla: tema, storlek och ruta. Aldrig samma tema två gånger i rad
    const s = this.s, n = (s.virr || {})[v.id] || 0; let b; do { b = rnd() * 10 | 0; } while (b === s.sett.vb); const st = s.level < 6 || !s.virrN ? 0 : n || v.L < 12 ? [0, 0, 0, 1, 1, 1, 1, 2, 2, 2][rnd() * 10 | 0] : 1 + (rnd() < .4 ? 1 : 0);
    const k = VX / 10 | 0, ix = ((rnd() * k * 2 | 0) - k) * 10 + b, iz = (rnd() * (VZ / 3 | 0) | 0) * 3 + st; return [ix, iz];
  },
  virrUse(o) {
    const v = o.v, i = VIRR.indexOf(v), g = this.virrVan(i); if (v.tva) { this.tvaUse(o, v, i, g); return; } let [ix, iz] = g ? [g.vh[1], g.vh[2]] : this.virrSlump(v); const L = g ? g.vh[3] : this.virrL(v), s = this.t.world.virrRuta(ix, iz), P = plan(s), m = P.R.M ? ` och ${MINI[P.mid].name} halvvägs` : '', r = REGLER[P.regel]; play('surr');
    const L2 = [g ? `${g.namn} är redan där nere, i ${grottNamn(s)}. Nivå ${L}.` : `Det viskar om ${grottNamn(s)}, ${STOR[s.stor]}. Nivå ${L}. Den här hålan har ingen gått i förut.`, `Där nere väntar ${MINI[s.b].name}${m}.${r ? ` Och en regel gäller: ${r[0]}. ${r[1]}.` : ''}`];
    this.hud.samtal(v.n, L2, null, [['Hoppa in', () => this.virrGa(i, ix, iz, L)], ['Inte nu', () => {}]]);
  },
  virrStad(kvar) { // glömmer hålor man är klar med
    const s = this.s, bort = id => typeof id === 'string' && /^W-?\d+_\d+/.test(id) && id.match(/^W-?\d+_\d+/)[0] !== kvar; s.open = s.open.filter(id => !bort(id)); for (const k in s.gro || {}) if (bort(k)) delete s.gro[k]; for (const k in this.halBack || {}) if (bort(k)) delete this.halBack[k]; for (const o of [...this.props]) if (bort(o.id) || o.virr) this.bort(o); for (const k of [...this.placed]) if (/^g?W-?\d/.test(k)) this.placed.delete(k);
    for (let i = this.loot.length - 1; i >= 0; i--) { const l = this.loot[i]; if (l.z > DJUP - 400) { this.scene.remove(l.m); if (l.b) this.scene.remove(l.b); this.loot.splice(i, 1); } }
  },
  virrGa(i, ix, iz, L, plats) { // plats: en kompis att landa hos
    const w = this.t.world, v = VIRR[i], S = w.virrRuta(ix, iz), s = this.s, j = this.jag; if (!v || j.dead) return; if (this.bossNu()) { this.hud.toast('Inte mitt i en jättestrid.'); return; }
    S.L = L; plan(S); this.halRensa(1); this.virrStad(S.id); s.sett.vb = S.b; this.vh = [i, ix, iz, L]; this.vIn = this.time; this.vTid = 0;
    this.halPlats(S); const G = this.hal[this.hal.length - 1], [x, y, z] = G.at(G.rum.A.r); this.placed.add('g' + S.id); this.G = G; const l = G.P.L.find(l => l.a === 'A'), a = Math.atan2(l.x - G.rum.A.r.x, l.z - G.rum.A.r.z), X = x + Math.sin(a) * 1.5, Z = z + Math.cos(a) * 1.5; this.tmpRest = { x: X, y, z: Z, n: 'ingången till ' + G.n, G };
    this.flytta(plats ? plats[0] : X, plats ? plats[2] : Z, plats ? plats[1] : y + .05); this.p.yaw = a; this.yaw = a + PI; this.cave = 1; this.p.inv = 2.5; const r = REGLER[G.regel]; this.svep(G.n, r ? `${r[0]}. ${r[1]}` : TIPS[rnd() * TIPS.length | 0]); this.natInfo2(); this.persist();
  },
  virrHem() { const v = VIRR[this.vh ? this.vh[0] : 0]; if (this.bossNu()) { this.hud.toast('Inte mitt i en strid.'); return; } this.flytta(v.x + .5, v.z + 4.5); this.virrUt(); this.svep(v.n, 'Dagsljus. Det var det värsta.'); },
  virrUt() { this.vh = null; this.halRensa(1); this.tmpRest = null; this.natInfo2(); this.persist(); },
  natInfo2() { if (this.nat) this.natInfo(); },
  // Mörk skylt medan världen byggs färdigt
  svep(t, u) { const e = this.hud.svep(t, u); this.sv = { e, t: 0 }; },
  svepTick(dt) { const q = this.sv; if (!q) return; q.t += dt; if (q.t > 9 || q.t > .9 && !this.vant && this.t.progress(this.p.x, this.p.z, 1) >= 1) { this.sv = null; q.e.classList.remove('on'); this.camInit = 0; } },
  virrPersist() { const v = VIRR[this.vh ? this.vh[0] : -1]; return v ? [v.x + .5, v.z + 4.5] : null; },

  // ---- varje bildruta ----
  virrTick(dt) {
    const p = this.jag, s = this.s; this.svepTick(dt); for (const o of this.vPort || []) if (o.lid) o.lid.rotation.z = this.time * (o.ut ? -.9 : .7);
    if (!this.djup(p)) {
      if (this.vh && !this.vant) this.virrUt(); if ((this.vpT = (this.vpT || 0) - dt) > 0) return; this.vpT = .6;
      for (const v of VIRR) { const d = Math.hypot(v.x - p.x, v.z - p.z), har = (this.vPort || []).find(o => o.v === v); if (har && (d > 130 || !this.props.includes(har))) { this.bort(har); this.vPort = this.vPort.filter(o => o !== har); } else if (!har && d < 110 && this.t.ready(fl(v.x), fl(v.z)) && s.quest > 2) { v.y = this.t.world.colH(v.x, v.z) + 1; this.virrPort({ kind: 'virr', v, x: v.x + .5, y: v.y, z: v.z + .5, r: 3.4, label: 'Kika in' }); } }
      return;
    }
    const G = this.G; if (!G || !G.s.virr) { if (!this.vant && !G && (this.vFel = (this.vFel || 0) + dt) > 3) { this.vFel = 0; this.virrHem(); } return; } this.vFel = 0;
    // fastnar någon i en vägg trycks den uppåt genom berget: lägg tillbaka
    if (p.y > G.Y + 12.5 && !this.vant) { const t = this.vTrygg; if (t && t.G === G) this.stall(t.x, t.z, t.y + .05); else { const [x, y, z] = G.at(G.rum.A.r); this.stall(x + 2, z + 2, y + .05); } p.inv = 1; } else if (p.ground && this.rumNu && (this.vtT = (this.vtT || 0) - dt) < 0) { this.vtT = .5; if (!this.hits(p.x, p.y + .02, p.z, p.r, p.h)) this.vTrygg = { x: p.x, y: p.y, z: p.z, G }; for (const e of this.en) if (e.rum && !e.dead && !e.fj && e.y > G.Y + 12) { const R = G.rum[e.rum.split(':')[1]]; if (R) { [e.x, e.y, e.z] = G.at(R.r); e.vy = 0; } } }
    // två som hoppar in samtidigt hamnar hos samma håla
    if (this.nat && this.time - this.vIn < 7) { const g = this.virrVan(this.vh[0]); if (g && (g.vh[1] !== this.vh[1] || g.vh[2] !== this.vh[2]) && this.fore(g.pid, this.mig)) { this.virrGa(...g.vh); return; } }
    if (G.tv) this.tvTick(G, dt); const r = G.regel; if (r === 'kraft') { p.cd2 = Math.max(0, (p.cd2 || 0) - dt); p.cdU = Math.max(0, (p.cdU || 0) - dt); if (!p.dead) p.mp = Math.min(100, p.mp + dt * 4); } if (r === 'latt' && !p.ground && !p.climb && !p.glide && !p.dead) p.vy += dt * 13;
    if (r === 'brad' && !this.vant && !(G.k & BOSS)) { const f = this.vTid; this.vTid += dt; if (f < 420 && this.vTid >= 420) this.hud.toast('En minut kvar!'); if (f < 480 && this.vTid >= 480) { this.hud.toast('Tiden är ute. Extrakistan låste sig själv.'); play('no'); } }
  },
  virrPort(o) { const tv = o.v && o.v.tva || this.G && this.G.tv, k = o.v && o.v.tva ? 1.35 : 1; o.geo = propGeo.virring(); o.sc = k; this.prop(o); o.lid = this.mesh(tv ? propGeo.tvaskiva() : propGeo.virrskiva(), o.x, o.y + 2.87 * k, o.z, 0); o.lid.scale.setScalar(.95 * k); (this.vPort = (this.vPort || []).filter(q => this.props.includes(q))).push(o); return o; },
  virrMal() { // vad som står i rutan uppe till vänster
    if (this.G.tv) return this.tvMal(this.G); const G = this.G, P = G.P, B = MINI[G.s.b], r = REGLER[G.regel], [bx, by, bz] = G.at(G.rum.B.r), kvar = Math.max(0, 480 - this.vTid | 0), sub = G.regel === 'brad' && !(G.k & BOSS) && kvar ? `Bråttom: ${kvar / 60 | 0}.${String(kvar % 60).padStart(2, '0')} kvar` : r ? r[0] + ': ' + r[1].toLowerCase() : `${G.n}, nivå ${G.L}`;
    if (G.k & BOSS) return { t: 'Klart! Hoppa ut när du vill', sub: G.n, x: bx, z: bz - 7, y: by + 6 }; if (G.k & DORR) return { t: `Besegra ${B.name}`, sub, x: bx, z: bz, y: by + 5 };
    if (P.R.M && !(G.k & MITT) && [...G.sett].some(k => P.L.some(l => l.a === k && l.b === 'M'))) { const [x, y, z] = G.at(G.rum.M.r); return { t: `Besegra ${MINI[P.mid].name}`, sub, x, z, y: y + 5 }; }
    if (G.k & NYCKEL) { const l = P.L.find(l => l.t === 'las'); return { t: 'Lås upp dörren', sub, ...(G.sett.has(l.a) ? { x: G.s.x + .5 + l.x, z: G.s.z + .5 + l.z, y: by + 5 } : {}) }; } return { t: 'Leta upp nyckeln', sub };
  },

  // ---- rummen ----
  virrInred(G, sak) {
    const [x, y, z] = G.at(G.rum.A.r), r = REGLER[G.regel], L = G.P.L, fri = [[0, -4.6], [0, 4.6], [-4.6, 0], [4.6, 0]].find(([a, b]) => !L.some(l => (l.a === 'A' || l.b === 'A') && Math.sign(Math.round((l.x - G.rum.A.r.x) / 8)) === Math.sign(a) && Math.sign(Math.round((l.z - G.rum.A.r.z) / 8)) === Math.sign(b))) || [0, 0];
    const o = this.virrPort({ kind: 'virrut', virr: 1, ut: 1, x: x + fri[0], y, z: z + fri[1], yaw: 0, r: 2.4, label: 'Hoppa ut' }); if (fri[0]) { o.m.rotation.y = PI / 2; o.lid.rotation.order = 'YXZ'; o.lid.rotation.y = PI / 2; } G.sak.push(o);
    sak({ kind: 'skylt', x: x + 4.6, y, z: z - 4.6, yaw: -.6, geo: propGeo.skylt(), sc: .8, r: 2.4, label: 'Läs skylten', text: [G.n, TIPS[G.s.seed % TIPS.length], r ? `Här gäller ${r[0].toLowerCase()}. ${r[1]}.` : 'Inga särskilda regler. Utom den vanliga: dö inte.'] });
    if (G.k & BOSS) this.virrKlar(G);
  },
  virrRum(G, R, r, x, y, z, sak) {
    const L = G.L, sg = v => v < 0 ? -1 : 1, id = t => G.cid(t, r.k);
    if (['lava', 'spikar', 'kula', 'pil', 'mork'].includes(r.t)) { const a = sg(hash2(r.x, r.z, G.s.seed & 255) - .5), b = sg(hash2(r.z, r.x, G.s.seed & 255) - .5); this.chest(id('f'), x + 5.2 * a, y, z + 5.2 * b, r.t === 'mork' || G.regel === 'mast' ? 1 : 0, { L, yaw: a > 0 ? -PI / 2 : PI / 2 }); }
    else if (r.t === 'vald' && !this.s.open.includes(id('v'))) { R.val = []; [['Vapen', 'vapen'], ['Rustning', 'rustning'], ['Mynt och kloss', '']].forEach(([n, slot], i) => { const X = x - 3 + i * 3 + (i - 1) * .5, c = sak({ kind: 'valk', G, R, slot, x: X, y, z, rar: 2, geo: propGeo.kista(2), r: 1.6, label: 'Välj: ' + n.toLowerCase() }); c.lid = this.mesh(propGeo.lock(2), X, y + .63, z - .45, 0); c.lid.rotation.order = 'YXZ'; R.val.push(c); }); }
    else if (r.t === 'kalla' && !this.s.open.includes(id('k'))) sak({ kind: 'kalla', G, R, id: id('k'), x, y: y + .2, z, r: 4.2, label: 'Dricka ur källan' });
    else if (r.t === 'kopman') { sak({ kind: 'kbod', f: { id: 'k' + G.s.id, bod: 'Mullvaden Morgan', lyx: 1 }, x, y, z: z - 4.4, geo: propGeo.mullvad(), sc: 1.25, r: 4, label: 'Handla' }); }
  },
  virrFolk(G, R, r, x, y, z) { // monstren i virrhålens egna rum
    if (r.typ || r.t === 'mote') { this.tvFolk(G, R, r, x, y, z); return; }
    const ring = (n, q, m = 0) => { for (let i = 0; i < n; i++) { const a = i / n * 6.28 + .8; this.halFi(G, R, x + Math.cos(a) * q, y, z + Math.sin(a) * q, i < m); } }, mer = this.natAntal + 1 >> 1;
    if (r.t === 'sal') { R.st = 1; ring(5 + mer, 8.5, 1); } else if (r.t === 'bro') { R.st = 1; for (const [a, b] of [[-6, -6], [6, 6], [6, -6], [0, 0]].slice(0, 3 + mer)) this.halFi(G, R, x + a, y, z + b); } else if (r.t === 'mork') { R.st = 1; ring(3 + mer, 3.6); }
    else if (r.t === 'mastare') { R.st = 1; const e = this.halFi(G, R, x, y, z - 1, 1); if (G.L > 7 && !e.dead && rnd() < .5 && e.mast < 2) { e.max = e.hp *= 1.5; } this.halFi(G, R, x - 3.4, y, z + 2.4); this.halFi(G, R, x + 3.4, y, z + 2.4); }
  },
  valkTa(o) {
    const { G, R, x, y, z } = o, s = this.s, L = this.natL(Math.max(G.L, s.level)); s.open.push(G.cid('v', R.r.k)); play('chest'); for (const c of R.val) if (c !== o) { this.burst(c.x, c.y + .6, c.z, 20, '#8a93a5', 4); this.bort(c); } o.off = 1; o.anim = 0; this.burst(x, y + .8, z, 20, '#4fa8ff', 4, { e: 1 });
    this.later(.35, () => { if (o.slot) this.drop(makeItem(L + 1, s.cls, { slot: o.slot, r: rnd() < .3 ? 3 : 2 }), x, y + .9, z); else { this.dropB(x, y + .9, z); this.dropB(x, y + .9, z); for (let i = 0; i < 8; i++) this.dropC('mynt', x, y + .9, z, 5 + L * 2); } }); this.persist();
  },
  kallaUse(o) {
    const p = this.p, s = this.s, { x, y, z } = o; s.open.push(o.id); this.bort(o); play('splash'); this.burst(x, y + 1.6, z, 40, '#bfeeff', 6, { e: 1 }); const r = rnd();
    if (r < .26) { this.heal(Math.round(this.st.hp)); s.pot = 5; this.hud.banner('Friskt vatten!', 'Allt liv tillbaka, och fulla flaskor'); } else if (r < .5) { p.mat = 90; this.hud.banner('Det smakar styrka', 'Halv gång mer skada i en och en halv minut'); play('level'); }
    else if (r < .66) { this.hud.banner('Det klirrar i botten', 'Någon har önskat sig något'); for (let i = 0; i < 14; i++) this.later(i * .06, () => this.dropC('mynt', x, y + 2, z, 4 + o.G.L * 2)); } else if (r < .8) { const n = Math.round(this.eXp(o.G.L) * 14); this.xp(n); this.hud.banner('Klokt vatten', `+${n} erfarenhet`); play('level'); }
    else { this.hud.banner('Det var inte vatten', 'Något vaknar'); play('roar'); const n = 3; for (let i = 0; i < n; i++) { const a = i / n * 6.28; this.halFi(o.G, o.R, x + Math.cos(a) * 5, y, z + Math.sin(a) * 5, i === 0, 1); } this.dropB(x, y + 2, z); } this.persist();
  },
  // En småboss i ett virrhål har fallit
  virrDod(e) {
    if (e.G.s.tva) { this.tvaDod(e); return; }
    const s = this.s, G = (this.hal || []).find(q => q.s.id === e.G.s.id) || e.G, { x, z } = e, y = e.y + 2, L = this.natL(e.L), mitt = e.rk === 'M', st = G.s.stor; play('roar'); this.shake = .9; this.slow = 1; this.hud.boss(null); for (const q of this.en) if (q.add && !q.dead) this.kill(q); for (const h of this.hj) if (h.bos) h.t = 99; this.slapp(G);
    this.drop(makeItem(L + 1, s.cls, { s, luck: mitt ? 4 : 5 + st * 3 }), x, y, z); this.dropB(x, y, z); for (let i = 0; i < 9; i++) this.dropC('mynt', x, y, z, 4 + L);
    if (mitt) { this.setGro(G, MITT); for (const d of G.dorr) if (d.t === 'galler') this.oppna(d); this.hud.banner(e.T.name + ' är besegrad!', 'Gallret längre in åker upp'); return; }
    this.setGro(G, BOSS); const v = VIRR[this.vh ? this.vh[0] : 0], V = s.virr = s.virr || {}, first = !V[v.id]; V[v.id] = (V[v.id] || 0) + 1; s.virrN = (s.virrN || 0) + 1; this.hud.banner(e.T.name + ' är besegrad!', first ? `${v.n} är klart för första gången!` : `Virrhål nummer ${s.virrN}`); const [a, b, c] = G.at(G.rum.B.r), fort = G.regel === 'brad' && this.vTid < 480;
    this.later(1.6, () => { this.burst(a, b + .8, c, 30, '#ffb13c', 6, { e: 1 }); this.chest(G.s.id + '.slut', a, b, c, first || st > 1 ? 3 : 2, { L: L + 1 }); if (fort) this.chest(G.s.id + '.fort', a + 3, b, c, 3, { L: L + 1 }); if (first) this.chest(G.s.id + '.ny', a - 3, b, c, 2, { L: L + 1 }); this.virrKlar(G); if (fort) this.hud.toast('Du hann! Där står en extra kista.'); }); this.persist();
  },
  virrKlar(G) { const [a, b, c] = G.at(G.rum.B.r); if (G.sak.some(o => o.klar)) return; const o = this.virrPort({ kind: 'virrut', virr: 1, ut: 1, klar: 1, x: a, y: b, z: c - 7, r: 2.8, label: 'Hoppa ut' }); G.sak.push(o); this.burst(a, b + 2.6, c - 7, 50, '#c49aff', 8, { e: 1 }); play('hal'); },
  kbodUse(o) { if (!this.s.sett.kbod) { this.s.sett.kbod = 1; this.hud.samtal('Mullvaden Morgan', ['Hyran är låg här nere. Takhöjden också.', 'Allt är äkta. Nästan allt är ditt, om du betalar.'], () => this.oppnaBod(o.f)); } else this.oppnaBod(o.f); },
  virrSmall(e) { const { x, y, z } = e, dm = this.eDmg(e.L) * 1.1; this.tell(0, x, y, z, 2.6, 2.6, 0, .75, () => { play('boom', .15); this.fx(0, x, y + .15, z, 2.8, '#ff8a3c', .4); this.burst(x, y + .5, z, 22, '#ff8a3c', 8, { e: 1 }); const j = this.jag; if (Math.hypot(j.x - x, j.z - z) < 2.7 && Math.abs(j.y - y) < 2) this.hurt(dm, null, { L: e.L }); }); },
};
