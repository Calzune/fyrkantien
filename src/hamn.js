// Hamnen vid ån i Halmbo: Kapten Sillgren ror ut er, bygger ut skeppet och tar emot er när det har sjunkit. Blandas in i Game.
import { propGeo } from './models.js';
import { Vox, cached } from './vox.js';
import { SEA } from './world.js';
import { FARV, KMAX, HAV, utlagg, odjurP, iHav, oar, farv } from './havet.js';
import { DY, SKTAK, SKDEL, skUt, bredd } from './skepp.js';
import { HAVB, HBAS } from './havsdjur.js';
import { play } from './audio.js';
const rnd = Math.random, fl = Math.floor, PI = Math.PI, tal = (v, a, b, d = 0) => typeof v === 'number' && isFinite(v) ? Math.max(a, Math.min(b, v)) : d;
export const SILL = 'Kapten Sillgren', HAMN = { x: 44.5, z: 36.5 }, HAVN = 8;
export const skPris = n => ({ plank: 10 + n * 14, guld: Math.round(80 * (n + 1) ** 1.8) });
const START = [[0, -6.4], [1.5, -6.4], [-1.5, -6.4], [0, -3.4]];

Object.assign(propGeo, {
  roddbat: () => cached('roddbat', () => { const v = new Vox(16, 8, 30); for (let z = 0; z < 30; z++) { const w = z > 20 ? 7.6 - (z - 20) * .72 : z < 3 ? 6.4 : 7.6; for (let x = 0; x < 16; x++) for (let y = 0; y < 6; y++) { const d = Math.abs(x - 7.5), W = w * (.62 + y * .076); if (d < W && (y < 1 || d > W - 1.3 || z < 1)) v.set(x, y, z, y === 5 ? '#c8453c' : y & 1 ? '#a8743f' : '#96653a'); } } v.box(2, 3, 7, 12, 1, 3, '#c08a50').box(2, 3, 16, 12, 1, 3, '#c08a50'); for (const x of [0, 14]) v.box(x, 6, 12, 2, 1, 14, '#c08a50'); return v.geo(.13, 8, 2, 15); }),
  hamnskylt: () => cached('hamnskylt', () => { const v = new Vox(20, 26, 5); v.box(9, 0, 1, 2, 26, 2, '#7a4c29', .1).box(0, 14, 3, 20, 9, 1, '#c08a50', .08); const b = '#2f4a80'; v.box(9, 15, 4, 2, 1, 1, b).box(4, 16, 4, 12, 1, 1, b).box(5, 15, 4, 10, 1, 1, b).box(9, 17, 4, 1, 5, 1, b).box(10, 18, 4, 4, 1, 1, b).box(10, 19, 4, 3, 1, 1, b).box(10, 20, 4, 2, 1, 1, b).box(6, 18, 4, 3, 1, 1, b).box(7, 19, 4, 2, 1, 1, b); return v.geo(.1, 10, 0, 2); }),
});

export const Hamn = {
  hamnNy() { if (this.hamnK) return; this.hamnK = 1; const w = this.t.world, y = (x, z) => w.colH(fl(x), fl(z)) + 1; this.prop({ geo: propGeo.roddbat(), x: 36.6, z: 36.5, y: SEA + .72, yaw: 0 }); this.prop({ geo: propGeo.hamnskylt(), x: 42.5, z: 39.5, y: y(42.5, 39.5), yaw: PI / 2 }); this.prop({ geo: propGeo.skgods(0), x: 41.4, z: 33.4, y: y(41.4, 33.4) + .5, yaw: .4 }); this.prop({ geo: propGeo.skgods(1), x: 43, z: 32.6, y: y(43, 32.6) + .5, yaw: 1 }); },
  borta(o) { return this.djup(o) || iHav(o.z); }, // i en annan värld än den vanliga kartan
  sillVill() { const s = this.s; return s.level >= HAVN && !this.skeppS().turer ? ['ny', 'hav'] : null; },
  hamnTips() { const s = this.s; if (this.title || s.level < HAVN || s.hints.hamn || !this.jaktLugn() || this.borta(this.jag)) return; s.hints.hamn = 1; this.hud.toast(`${SILL} vid ån i Halmbo har ett skepp och ingen besättning. Hamnen finns på kartan.`); },
  vanTillHavs() { if (this.nat) for (const g of this.vanner.values()) if (g.sett && !g.borta && iHav(g.nz)) return g; return null; },

  sillPrat() {
    const s = this.s, h = this.hud, M = this.skeppS(), g = this.vanTillHavs(), V = []; V.push(g ? [`Ro ut till ${g.namn}`, () => this.skutKliv()] : ['Lägg ut', () => this.sillKarta()], ['Bygg ut skeppet', () => this.sillBygg()], ['Hur gör man?', () => this.sillHjalp()], ['Hej då', () => {}]);
    const L = !M.turer ? ['Skeppet är klart. Besättningen är … på väg. Du ser ut som en besättning.', 'En styr och resten skjuter. Är du ensam gör du båda, fast sämre.'] : [M.bas.length > 3 ? 'Havet är tomt på hemskheter. Tack. Nu har jag ingenting att skylla på.' : ['Skeppet flyter. Jag är lika förvånad som du.', 'Du luktar sill. Det klär dig.', 'Det finns bara två sorters sjömän: våta och nyblivna.'][rnd() * 3 | 0]]; h.samtal(SILL, L, null, V, `Du har ${M.plank} plankor`);
  },
  sillKarta() {
    const s = this.s, M = this.skeppS(), vw = this.t.world.vw || 1, V = FARV.map((f, i) => { const L = this.t.world.regionLevel(utlagg(0, i).x, utlagg(0, i).z) + 2, kl = M.bas.includes(HBAS[i]); return [`${f.n}, nivå ${L}${kl ? ' ✓' : s.level < L - 3 ? ' (tufft)' : ''}`, () => this.hamnUt(i)]; }); void vw;
    this.hud.samtal(SILL, [s.level < HAVN ? `Jag brukar säga nivå ${HAVN} och uppåt. Men det är ditt skrov, inte mitt. Eller tvärtom.` : 'Vart bär det av? Ju längre ut, desto större tänder. Er vän där ute ligger alltid längst bort i farvattnet.'], null, [...V, ['Stanna i land', () => {}]], 'Skeppet blir helt varje gång ni lägger ut');
  },
  sillHjalp() { this.hud.samtal(SILL, ['Vid ratten styr du åt sidorna. Upp hissar segel, ner tar in dem. Elda med anfallsknappen, så skjuter alla kanoner som är tomma.', 'Kanonerna slår hårdare när någon står vid dem. De siktar själva, du väljer bara åt vilket håll.', 'Röda ringar i vattnet betyder att något kommer dit. Var inte där.', 'Läcker det? Ställ dig på hålet och laga. Kliver någon ombord? Kasta av dem. Skeppet sitter fast så länge.', 'Plankor och skatter flyter omkring. Segla nära. Öarna får ni simma till själva.'], () => this.sillPrat()); },
  sillBygg() {
    const s = this.s, M = this.skeppS(), V = Object.keys(SKDEL).map(k => { const n = M[k], p = skPris(n); return n >= SKTAK ? [`${SKDEL[k][0]} är färdigt`, () => this.sillBygg()] : [`${SKDEL[k][0]} ${n} → ${n + 1}: ${p.plank} plank, ${p.guld} mynt`, () => { if (M.plank < p.plank || s.gold < p.guld) { play('no'); this.hud.toast(M.plank < p.plank ? `Det fattas ${p.plank - M.plank} plankor. De flyter omkring till havs.` : `Det fattas ${p.guld - s.gold} mynt.`); } else { M.plank -= p.plank; s.gold -= p.guld; M[k]++; play('level'); this.hud.toast(`${SKDEL[k][0]}: nivå ${M[k]}. ${SKDEL[k][1]}.`); this.persist(); this.skNl = 0; } this.sillBygg(); }]; });
    this.hud.samtal(SILL, [M.plank < 10 ? 'Utan plankor bygger jag bara luftslott. De läcker.' : 'Vad ska vi spika på?'], null, [...V, ['Klart', () => this.sillPrat()]], `Du har ${M.plank} plankor och ${s.gold} mynt${this.natAntal ? '. Ombord gäller det bästa någon av er har byggt' : ''}`);
  },

  // ---- ut och hem ----
  hamnUt(b) {
    const s = this.s, k = (rnd() * (KMAX * 2 + 1) | 0) - KMAX, id = `${k}:${b}:${(rnd() * 1e9 | 0).toString(36)}`, u = utlagg(k, b); this.skeppS().turer++; this.havBlad(); this.skutNy({ id, k, b, x: u.x, z: u.z, yaw: PI }); this.skutUpp(0); this.natUt(['hv', 'bj', id, b]); this.havT = 9; this.skNt = this.skNu = this.skNl = 0; this.hud.banner(FARV[b].n, 'Alle man på däck!'); play('horn'); this.persist(); if (!s.hints.hav) { s.hints.hav = 1; this.later(4, () => this.hud.toast('Ställ dig vid ratten längst bak och ta den.')); }
  },
  havBlad() { const s = this.s, O = /^(g|h_|f)?O-?\d+_/; s.open = s.open.filter(q => !O.test(q)); for (const q of [...this.placed]) if (O.test(q)) this.placed.delete(q); for (const o of [...this.props]) if (o.id && O.test(String(o.id))) this.bort(o); }, // nya kistor på öarna varje tur
  skutUpp(i) { // ställ mig på däck
    const sk = this.skuta, [a, b] = START[i % 4], [x, z] = skUt(sk, a, b); if (this.riding) this.dismount(); this.flytta(x, z, DY + (b < -5 ? 2.05 : .05)); this.p.omb = 1; this.p.yaw = sk.yaw; this.yaw = sk.yaw + PI; this.pitch = .34; this.p.inv = 3;
  },
  skutBjuden(g, m) { const b = tal(m[3], 0, 3) | 0, id = String(m[2]).slice(0, 24); if (iHav(this.jag.z) || this.title) return; this.hvBj = { id, b, t: this.time, namn: g.namn }; play('horn'); this.hud.skutFraga(g.namn, `${g.namn} lägger ut mot ${FARV[b].n}`, 'Kliva ombord? Du kan också ro ut senare från hamnen.', () => this.skutKliv()); },
  skutKliv(q = this.hvK) { // ombord på en kompis skepp
    const p = this.jag; if (p.dead) return; if (this.bossNu()) { this.hud.toast('Inte mitt i en jättestrid.'); return; } if (!q || this.time - q.t > 9 || !this.vanner.has(q.pid)) { play('no'); this.hud.toast('Skeppet syns inte till. Försök igen om en liten stund.'); return; }
    const [k, b] = q.id.split(':').map(Number), till = iHav(p.z); if (!till) this.havBlad(); if (!till) this.skeppS().turer++; this.skutNy({ id: q.id, k, b, x: q.x, z: q.z, yaw: q.yaw, v: q.v, seg: q.seg }); const sk = this.skuta; sk.hp = q.hp; sk.max = q.max; sk.laga = q.laga; sk.hall = q.hall; sk.klar = [...q.klar]; let n = 1; for (const g of this.vanner.values()) if (g.pid !== q.pid && this.fore(g.pid, this.mig)) n++; this.skutUpp(n); this.hud.banner(FARV[b].n, 'Alle man på däck!');
  },
  skutHem(txt) { const p = this.jag, i = this.nat ? [...this.vanner.values()].filter(g => this.fore(g.pid, this.mig)).length : 0; this.skutBort(); if (p.dead) { p.dead = 0; p.hp = this.st.hp * .5; this.hud.nerSlut(); } this.flytta(HAMN.x + i * 1.2, HAMN.z); this.hud.skutRita(); this.hud.boss(null); this.hud.toast(txt || 'Tillbaka i hamnen. Marken gungar fortfarande.'); },
  hamnKarta(lab, k) { // skrivs på kartan
    const s = this.s; lab(HAMN.x - 2, HAMN.z, k > .4 ? 'Hamnen' : '', '#7fd0ff'); const sk = this.skuta; if (!sk || !iHav(this.jag.z)) return; lab(sk.x, sk.z, 'Skeppet', '#ffcf3c'); const M = this.skeppS(); for (let i = 0; i < 4; i++) for (let q = -1; q < 2; q++) { const o = odjurP(sk.k + q, i); if (Math.hypot(o.x - sk.x, o.z - sk.z) < 900 && !sk.klar.includes(i)) lab(o.x, o.z, M.bas.includes(HBAS[i]) ? this.typ(HAVB[HBAS[i]].typ).name : 'Något stort', '#ff6a5a'); }
    const set = new Set(); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (const o of oar(this.t.world, sk.x + a * 190, Math.min(-HAV - 1, sk.z + b * 190))) { if (set.has(o.id) || o.kind === 'skar') continue; set.add(o.id); const tom = s.open.includes(o.id); lab(o.x, o.z, k > .6 ? { skans: 'Piratskans', fyr: 'Fyr', nest: 'Monsternäste', vrak: 'Vrak', house: 'Stuga', shrine: 'Helgedom', brunn: 'Brunn', crag: 'Klippa', stenar: 'Sjungande stenar' }[o.kind] || o.n : '', tom ? '#8df07a' : '#fff6c8'); }
    void farv; void bredd;
  },
};
