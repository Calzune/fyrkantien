// Rivaler: ett monster som besegrar dig får ett namn, växer och kommer tillbaka. Och mynten som ramlar ur fickan när du svimmar.
import { MODELS, propGeo } from './models.js';
import { Vox, cached } from './vox.js';
import { SEA } from './world.js';
import { FORM, AN, makeItem } from './items.js';
import { MOD } from './unika.js';
import { play } from './audio.js';
const PI = Math.PI, rnd = Math.random, S = Math.sin, C = Math.cos, fl = Math.floor, clamp = (v, a, b) => v < a ? a : v > b ? b : v, en = l => l[rnd() * l.length | 0];
Object.assign(propGeo, {
  pokal: () => cached('rvpo', () => { const v = new Vox(9, 11, 7); v.box(3, 0, 2, 3, 1, 3, '#7a4a26'); v.box(3, 1, 2, 3, 1, 3, '#8a5a30'); v.box(4, 2, 3, 1, 3, 1, '#e8a020'); v.box(2, 5, 1, 5, 5, 5, '#ffd34d'); v.box(3, 7, 2, 3, 4, 3, null); v.box(3, 4, 2, 3, 1, 3, '#e8a020'); v.box(0, 6, 3, 2, 1, 1, '#e8a020'); v.box(0, 8, 3, 2, 1, 1, '#e8a020'); v.box(0, 7, 3, 1, 1, 1, '#e8a020'); v.box(7, 6, 3, 2, 1, 1, '#e8a020'); v.box(7, 8, 3, 2, 1, 1, '#e8a020'); v.box(8, 7, 3, 1, 1, 1, '#e8a020'); v.box(4, 6, 6, 1, 3, 1, '#fff6c8'); return v.geo(.075, 4.5, 0, 3.5); }),
  myntpase: () => cached('rvmp', () => { const v = new Vox(10, 11, 10); v.ball(5, 3.6, 5, 4.6, 3.8, 4.6, '#a5733f'); v.box(3, 7, 3, 4, 1, 4, '#8a5a30'); v.box(2, 8, 2, 6, 2, 6, '#b98248'); v.box(3, 8, 3, 4, 3, 4, '#ffd34d', .1); v.box(4, 3, 9, 2, 3, 1, '#ffd34d'); v.box(0, 0, 8, 2, 1, 2, '#ffd34d'); v.box(8, 0, 1, 2, 1, 2, '#ffd34d'); return v.geo(.075, 5, 0, 5); }),
});

const NAMN = ['Kjell-Åke', 'Gullan', 'Börje', 'Ingegerd', 'Torsten', 'Majken', 'Sven-Bertil', 'Rut', 'Hjördis', 'Egon', 'Svea', 'Folke', 'Ulla-Britt', 'Ragnvald', 'Dagny', 'Göta', 'Valter', 'Yngve', 'Barbro', 'Tage', 'Gunborg', 'Harry'], TIT = ['', '', ' den envisa', ' den outhärdliga', ' den värsta'];
const PRAT = {
  vann: ['Och stanna där!', 'Det där ska jag berätta om hemma.', 'Nästa!', 'Var det allt?', 'Jag knuffade knappt.'],
  igen: ['Jaså, du igen!', 'Jag kände igen skorna.', 'Du ramlade så fint sist. En gång till?', 'Jag har väntat. Och ätit.', 'Titta vad jag vann! Tack för den.'],
  ofta: ['Ska vi säga samma tid nästa vecka?', 'Jag har börjat sälja biljetter.', 'Du är min bästa kund.', 'Mamma frågar hur det går för dig.'],
  plast: ['Det där gjorde ont sist. Din tur!', 'Nu har jag ätit frukost.', 'Jag sprang inte. Jag tog sats.'],
  flyr: ['Jag glömde spisen på!', 'Vi säger oavgjort!', 'Jag har en tid hos tandläkaren!'],
  dor: ['Okej, det var rättvist.', 'Men jag ledde ju!', 'Ta pokalen då …'],
  jatte: ['Du igen?', 'Jag har precis borstat bort dig.', 'Har du tränat? Det syns inte.', 'Samma skor också!'],
  vakt: ['Letar du efter det här?', 'Mynten? Vilka mynt?', 'Den som hittar får behålla.'],
};
const gen = n => /[sxz]$/i.test(n) ? n : n + 's';
export const rivNamn = r => r.n + (TIT[Math.min(r.v, 4)] || '');

export const Rival = {
  // ---- när du svimmar ----
  // Vilket monster gjorde det? Det får ett namn och en pokal. Ger texten som visas.
  rivalNy(e) {
    const s = this.s; if (e && e.boss && !e.mini) { s.jf[e.id] = (s.jf[e.id] || 0) + 1; return ''; } if (!e || e.boss || e.mini || e.T.flee || e.T.vagn || e.add || !MODELS[e.type]) return ''; let r = e.riv && s.riv.find(r => r.i === e.riv); const P = this.ute || this.jag;
    if (r) { r.v++; r.L = Math.max(r.L, s.level) + 1; r.fl = 0; const ny = Object.keys(MOD).filter(k => !r.m.includes(k) && k !== 'dela' && k !== 'jatte'); if (r.m.length < 3) r.m.push(en(ny)); } else {
      if (s.riv.length > 2) { const i = s.riv.indexOf(s.riv.reduce((a, b) => b.v < a.v ? b : a)); s.riv.splice(i, 1); } const tagna = s.riv.map(r => r.n), m = (e.mods || []).filter(k => k !== 'dela').slice(0, 2);
      if (!m.length) m.push(en(Object.keys(MOD).filter(k => k !== 'dela' && k !== 'jatte'))); r = { i: (s.rivN = (s.rivN || 0) + 1), ty: e.type, tn: e.T.name, b: e.b, L: Math.max(e.L, s.level) + 1, n: e.mast && e.namn || en(NAMN.filter(n => !tagna.includes(n))), m, v: 1 }; s.riv.push(r);
    }
    r.x = Math.round(P.x); r.z = Math.round(P.z); r.w = this.t.world.vw || 1; r.at = s.play || 0; e.riv = r.i; e.namn = rivNamn(r); e.bL = -1; this.later(.5, () => this.monSag(e, en(PRAT.vann))); if (!s.sett.riv) { s.sett.riv = 1; return `${e.T.name} blev för mycket. Den heter ${r.n}, och nu är ni rivaler. Vinn nästa gång, då får du något fint.`; }
    return r.v > 1 ? `${rivNamn(r)} vann igen. Det är ${['', '', 'andra', 'tredje', 'fjärde', 'femte'][r.v] || 'ännu en'} gången.` : `${e.T.name} blev för mycket. Den heter ${r.n}. Nu har du en rival.`;
  },
  jatteMinns(e) { const n = this.s.jf[e.id]; if (!n || e.mini) return; this.later(1.9, () => { if (!e.dead && !e.sleep) this.monSag(e, n > 2 ? `Det här är gång ${n + 1}. Jag räknar.` : en(PRAT.jatte)); }); },
  // En del av mynten ligger kvar där du föll. Prylarna följer alltid med.
  tappaMynt() {
    const s = this.s, P = this.ute, n = s.gold >= 20 ? Math.min(Math.ceil(s.gold * .1), 150 + s.level * 60) : 0; if (!n || !P) return ''; const f = s.tappat; s.gold -= n; s.tappat = { x: P.x, y: P.y, z: P.z, n, w: this.t.world.vw || 1 }; this.paseBort(); return `${n} mynt ramlade ur fickan. ${f ? 'Den gamla påsen är borta. ' : ''}Hämta dem där du föll.`;
  },
  paseBort() { if (this.pase) { this.scene.remove(this.pase.m, this.pase.b); this.pase.b.material.dispose(); this.pase = null; } },
  paseTick(dt) {
    const q = this.s.tappat, p = this.jag, nar = q && q.w === (this.t.world.vw || 1) && !this.title && this.cave < .3 && Math.hypot(q.x - p.x, q.z - p.z) < 95 && this.t.ready(fl(q.x), fl(q.z)); if (!nar) { this.paseBort(); return; }
    if (!this.pase) { const y = Math.max(SEA + .2, this.t.floor(q.x, q.y + 1.2, q.z)), m = this.mesh(propGeo.myntpase(), q.x, y, q.z), l = {}; this.stralar(l, '#ffd34d', 3.4, 1.4); l.b.position.set(q.x, y, q.z); this.pase = { m, b: l.b, y, t: 0 }; }
    const P = this.pase; P.t += dt; P.m.position.y = P.y + .12 + S(P.t * 3) * .1; P.m.rotation.y = P.t; if (p.dead || Math.hypot(q.x - p.x, q.z - p.z) > 1.9 || Math.abs(P.y - p.y) > 3) return;
    this.s.gold += q.n; this.s.tappat = null; if (this.s.folj === '!mynt') this.s.folj = null; this.paseBort(); play('coin'); play('rare'); this.burst(q.x, p.y + 1, q.z, 30, '#ffd34d', 6, { e: 1 }); this.hud.toast(`Du hittade dina ${q.n} mynt.`); this.persist();
  },

  // ---- rivalen kommer tillbaka ----
  rivTick(dt) {
    if (this.title) { this.paseBort(); return; } this.paseTick(dt); const s = this.s, j = this.jag; for (const e of this.en) if (e.pok) { e.pok.rotation.y += dt * 2; e.pok.visible = !e.dead && e.a.root.visible; if (e.riv && !e.fj && !e.dead) this.rivLever(e); }
    if (this.monB) this.monBubbla(); if ((this.rivT = (this.rivT || 0) - dt) > 0) return; this.rivT = .5; const ute = this.cave < .3 && !this.G && !this.borta(j); if (ute && j.ground && !j.dead && !j.climb && !j.wet) this.ute = { x: j.x, y: j.y, z: j.z };
    if (!s.riv.length || !ute || j.dead || this.paused || this.bossNu() || this.maxE === 0) return; const vw = this.t.world.vw || 1; if (this.en.some(e => e.riv && !e.dead)) return;
    for (const r of s.riv) { // den stannar gärna där den vann, och vaktar mynten
      if (r.w !== vw) continue; const d = Math.hypot(r.x - j.x, r.z - j.z); if (d < 62 && d > 12 && !this.safe(r.x, r.z) && s.play - r.at > (r.fl ? 100 : 2)) { const y = this.torrt(r.x, r.z); if (y === null) continue; const e = this.rivFram(r, r.x, r.z); e.vakt = s.tappat && Math.hypot(s.tappat.x - r.x, s.tappat.z - r.z) < 15 ? 1 : 0; return; }
      if (s.play - r.at < 280 || j.combat > 0 || !j.ground || this.riding || this.hud.dlg || rnd() > .03) continue; // eller letar upp dig
      for (let k = 0; k < 8; k++) { const a = this.yaw + PI + (rnd() - .5) * 2.4, x = j.x + S(a) * 21, z = j.z + C(a) * 21; if (this.safe(x, z) || this.safe(j.x, j.z) || this.torrt(x, z) === null) continue; const e = this.rivFram(r, x, z); e.agro = 1; e.st = 'chase'; r.x = Math.round(x); r.z = Math.round(z); r.at = s.play; this.rivHej(e, r); return; }
    }
  },
  torrt(x, z) { if (!this.t.ready(fl(x), fl(z))) return null; const y = this.t.world.colH(fl(x), fl(z)); return y <= SEA || this.t.voxel(fl(x), y + 1, fl(z)) !== 0 ? null : y; },
  rivFram(r, x, z) {
    const s = this.s, L = clamp(Math.max(r.L, s.level), 1, s.level + 4), e = this.spawn(r.ty, x, z, L, { b: r.b, riv: r.i }), liten = s.level < 4 && r.v < 2; this.mast(e, liten ? 1 : 2, r.m); const k = (liten ? .7 : 1) * (1 + .2 * (r.v - 1)); e.max = e.hp = e.max * k; const sc = 1 + Math.min(.32, .08 * r.v); e.a.root.scale.multiplyScalar(sc); e.h *= sc; e.r *= sc; e.namn = rivNamn(r); e.flyr = !r.fl && rnd() < .35 ? 1 : 0; this.pokal(e); return e;
  },
  pokal(e) { if (e.pok) return; const m = this.mesh(propGeo.pokal(), 0, e.T.h + .42, 0); m.scale.setScalar(1.15 / (e.a.root.scale.x || 1)); e.a.root.add(m); e.pok = m; },
  rivHej(e, r) { if (e.hej) return; e.hej = 1; play('level', .4); this.hud.banner(rivNamn(r), r.v > 1 ? `Har slagit dig ${r.v} gånger` : 'Din rival är tillbaka'); this.monSag(e, en(e.vakt ? PRAT.vakt : r.fl ? PRAT.plast : r.v > 1 ? PRAT.ofta : PRAT.igen)); },
  rivLever(e) {
    const r = this.s.riv.find(r => r.i === e.riv); if (!r) return; const j = this.jag, d = Math.hypot(e.x - j.x, e.z - j.z); if (!e.hej && d < 24 && !j.dead) this.rivHej(e, r); if (e.st !== 'idle') r.at = this.s.play;
    if (e.flyr && e.hp < e.max * .24 && !j.dead) { this.monSag(e, en(PRAT.flyr), e.x, e.y, e.z); r.fl = 1; r.L++; r.at = this.s.play; for (let i = 0; i < 6; i++) this.dropC('mynt', e.x, e.y + 1, e.z, 2 + e.L); this.dropC('hjarta', e.x, e.y + 1, e.z); this.burst(e.x, e.y + 1, e.z, 46, '#c8ccd8', 6, { g: -1, s: .4, t: 1.1, w: 1.6 }); play('roll'); this.hud.toast(`${rivNamn(r)} smet. Ni ses igen.`); this.taBort(e); this.persist(); }
  },
  // Slagen, av dig eller av en kompis som hämnades
  rivalDod(e, av) {
    const s = this.s, i = s.riv.findIndex(r => r.i === e.riv); if (i < 0) return; const r = s.riv[i], n = rivNamn(r); s.riv.splice(i, 1); if (s.folj === '!riv' + r.i) s.folj = null; const v = av && av !== this.mig && this.vanner && this.vanner.get(av); this.monSag(e, en(PRAT.dor), e.x, e.y, e.z); if (!e.pok) { this.hud.toast(v ? `${v.namn} hämnades dig. ${n} är inte din rival längre.` : `${n} är inte din rival längre.`); return; }
    s.rivK = (s.rivK || 0) + 1; const L = this.natL(e.L) + 1, R = rnd() < .16 + .16 * r.v ? 4 : 3, it = makeItem(L, s.cls, { s, r: R, slot: rnd() < .4 ? 'vapen' : undefined }); if (it.r < 4 && !it.u && !it.set) it.name = `${gen(r.n)} ${it.slot === 'vapen' ? FORM[it.kind][it.v] : AN[it.slot][it.r]}`;
    this.drop(it, e.x, e.y + .8, e.z); this.dropS(e.x, e.y + .8, e.z); if (r.v > 1) this.dropB(e.x, e.y + .8, e.z); this.kanskeP(.22 + .1 * r.v, e.x, e.y + .8, e.z); this.kanskeH(.06 + .04 * r.v, e.x, e.y + .8, e.z, 1); for (let k = 0; k < 8 + r.v * 2; k++) this.dropC('mynt', e.x, e.y + .8, e.z, 3 + e.L); this.hud.banner('Rivalen är slagen!', `${n} fick lämna ifrån sig pokalen`); play('ult'); this.persist();
  },

  // ---- pratbubbla över ett monster ----
  monSag(e, t, x, y, z) { if (!this.monB) { const d = document.createElement('div'); d.className = 'vnamn'; d.innerHTML = '<q></q>'; document.getElementById('varld').append(d); this.monB = { d }; } const B = this.monB; B.d.firstChild.textContent = t; B.e = e; B.h = e.h; B.p = x === undefined ? null : [x, y, z]; B.t = this.time + 3.4; play('talk'); },
  monBubbla() { const B = this.monB; if (!B.t) return; if (this.time > B.t || this.hud.panel) { B.t = this.time > B.t ? 0 : B.t; B.d.style.transform = 'translate(-999px,0)'; return; } const [x, y, z] = B.p || [B.e.x, B.e.y, B.e.z], q = this.hud.project(x, y + B.h + 1.9, z), W = innerWidth; if (q[2] > 1) { B.d.style.transform = 'translate(-999px,0)'; return; } B.d.style.transform = `translate(${clamp(q[0], 110, W - 110) | 0}px,${Math.max(118, q[1]) | 0}px) translate(-50%,-100%)`; },

  // ---- mål, karta och lista ----
  rivMal(k) {
    const s = this.s, vw = this.t.world.vw || 1; if (k === '!mynt') { const q = s.tappat; if (!q) { s.folj = null; return null; } return q.w === vw ? { t: 'Hämta dina mynt', sub: `${q.n} mynt ligger där du föll`, x: q.x, z: q.z, y: q.y + 2.4 } : { t: 'Hämta dina mynt', sub: 'De ligger i en annan värld' }; }
    const r = s.riv.find(r => '!riv' + r.i === k); if (!r) { s.folj = null; return null; } if (r.w !== vw) return { t: `Slå ${rivNamn(r)}`, sub: 'Finns i en annan värld' }; const e = this.en.find(e => e.riv === r.i && !e.dead), x = e ? e.x : r.x, z = e ? e.z : r.z; return { t: `Slå ${rivNamn(r)}`, sub: `Din rival, nivå ${Math.max(r.L, s.level)}`, x, z, y: e ? e.y + e.h + 1 : this.t.world.colH(fl(x), fl(z)) + 3 };
  },
};
