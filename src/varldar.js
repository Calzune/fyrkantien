// Hårdare världar: samma karta, värre humör. Öppnas när berättelsen är slut. Är ni flera är det värden som bestämmer.
import { MODELS, propGeo, Actor } from './models.js';
import { Vox, cached } from './vox.js';
import { hash2, ARENOR, SUPER } from './world.js';
import { BOSSAR } from './boss.js';
import { setVarld } from './gfx.js';
import { play } from './audio.js';
const PI = Math.PI, rnd = Math.random, S = Math.sin, C = Math.cos, num = c => [parseInt(c.slice(1, 3), 16) / 255, parseInt(c.slice(3, 5), 16) / 255, parseInt(c.slice(5, 7), 16) / 255];

export const VARLD = [null, ['Fyrkantien', 'Den vanliga världen.'], ['Grannvärlden', 'Samma träd, värre humör. Jättarna har lärt sig nya saker.'], ['Dubbelvärlden', 'Fler mästare, och alla har två egenskaper.'], ['Nattvärlden', 'Nattens monster går uppe mitt på dagen.'], ['Brådskan', 'Allt som jagar dig springer fortare.'], ['Jättevärlden', 'Jättarna vaknar dubbelt så fort.']];
export const vNamn = w => VARLD[w] ? VARLD[w][0] : `Värld ${w}`, vText = w => VARLD[w] ? VARLD[w][1] : 'Allt på en gång. Lycka till.', KRAV = 5; // så många olika jättar öppnar nästa värld
export const vNiva = w => w > 1 ? [40 + 10 * w, 50 + 10 * w] : [1, 60];

// Jättarna i starkare form: nytt namn, ny färg och en sak till som de har lärt sig
export const STARK = {
  gammelrot: ['Gammelrot i höstrusk', '#ff8a2c', 'Nu skjuter rötterna upp på rad.'], kungsbagge: ['Nyvaxade Kungsbaggen', '#3ad0ff', 'Skalet skickar skärvor åt alla håll.'], snofarfar: ['Snöfarfar på dåligt humör', '#7ab8ff', 'Han har sparat snöbollar sedan i vintras.'], hornkungen: ['Nyslipade Hörnkungen', '#ff5ad0', 'Golvet spricker i kors.'],
  klafs: ['Mor Klafs på fest', '#c07af0', 'Bålen är giftig. Drick den inte.'], kaptenklo: ['Amiral Klo', '#ffd34d', 'Befordrad. Nu skjuter kanonerna i ring.'], slurp: ['Slurp efter maten', '#8fe04a', 'Magen kurrar så att marken gungar.'], gele: ['Gelékungen utan socker', '#5ac8ff', 'Kletar mer än han brukar.'], smaltis: ['Vitglödga Smältmästaren', '#cfe8ff', 'Han har skruvat upp värmen.'], runde: ['Den Fyrkantige', '#8f7bff', 'Han har tänkt om. Stå mitt i rutan.'],
};
for (const k in STARK) STARK[k].rgb = num(STARK[k][1]);

const g = (k, w, h, d, s, px, py, pz, f) => cached('v2' + k, () => { const v = new Vox(w, h, d); f(v); return v.geo(s, px, py, pz); });
Object.assign(MODELS, {
  fyrkantige() { // Den Runde har bytt sida
    const s = .29, N = 26, b = g('fk', N, N, N + 3, s, N / 2, N / 2, N / 2, v => { v.box(0, 0, 0, N, N, N, '#5a4a9a', .03); for (const [a, c] of [[0, '#ffcf3c'], [N - 1, '#ffcf3c']]) for (let i = 0; i < N; i++) for (const q of [0, N - 1]) { v.set(a, i, q, c); v.set(i, a, q, c); v.set(i, q, a, c); v.set(a, q, i, c); } for (const [x, y] of [[4, 4], [18, 4], [4, 18], [18, 18]]) v.box(x, y, 0, 4, 4, 1, '#8f7bff');
      for (const x of [4, 17]) { v.box(x, 13, N, 5, 6, 1, '#ffffff'); v.box(x + (x < 9 ? 3 : 0), 14, N, 2, 3, 2, '#1d1a22'); v.box(x - 1, 20, N, 7, 1, 2, '#2a2048'); } v.box(16, 12, N, 7, 1, 1, '#ffcf3c').box(16, 19, N, 7, 1, 1, '#ffcf3c').box(16, 12, N, 1, 8, 1, '#ffcf3c').box(22, 12, N, 1, 8, 1, '#ffcf3c'); v.box(7, 7, N, 12, 1, 1, '#2a2048'); v.box(7, 8, N, 1, 1, 1, '#2a2048'); v.box(18, 8, N, 1, 1, 1, '#2a2048'); v.glow('#ffcf3c'); });
    const a = new Actor([['torso', b, 0, N / 2 * s, 0]]); a.kind = 'klot'; a.kub = 1; a.R = N / 2 * s; a.boss = 1; a.heavy = 1; a.top = 9; return a;
  },
});

export const Varldar = {
  // ---- vilken värld är vi i? ----
  varldN() { if (!this.nat || !this.vanner.size) return this.s.vnu || 1; let b = null; for (const q of this.vanner.values()) if (!b || this.fore(q.pid, b.pid)) b = q; return b && this.fore(b.pid, this.mig) ? b.vw || 1 : this.s.vnu || 1; },
  varldChef() { if (!this.nat) return null; let b = null; for (const q of this.vanner.values()) if (!b || this.fore(q.pid, b.pid)) b = q; return b && this.fore(b.pid, this.mig) ? b : null; }, // den som bestämmer, om det inte är du
  vHp() { return 1 + .16 * (Math.min(12, this.t.world.vw || 1) - 1); }, vSk() { return 1 + .08 * (Math.min(12, this.t.world.vw || 1) - 1); }, vTur() { return 1 + .3 * (Math.min(8, this.t.world.vw || 1) - 1); }, vR(n) { return (this.t.world.vw || 1) >= n; },
  varldTick() { const w = this.varldN(); if (w !== (this.t.world.vw || 1) && !this.title && !this.bossNu() && !this.G && !this.borta(this.jag)) this.varldByt(w); if (this.s.varld > 1 && !this.s.sett.v2 && this.s.sett.slut2 && !this.title && !this.paused && this.jag.combat <= 0) { this.s.sett.v2 = 1; this.hud.toast(`${vNamn(2)} är öppen: samma träd, värre humör. Välj värld på kartan.`); } },
  varldByt(w) {
    const W = this.t.world, h0 = this.vHp(); W.vw = w; setVarld(w); this.bossBack = {}; this.hud.rn = null; this.vmA = null; this.halRensa(1); this.handBort(); this.haT = 120;
    for (const e of [...this.en]) if (!e.fj && !e.rum && !e.mini && !e.dead) { // lösa monster försvinner, vakterna står kvar men blir lika starka som trakten
      if (!e.plats || e.boss) { this.taBort(e); continue; } const L = Math.max(1, W.regionLevel(e.hx, e.hz)), k = this.eHp(L) * this.vHp() / (this.eHp(e.L) * h0); e.L = L; e.max *= k; e.hp = e.max; if (e.nid) { this.natUt(['bort', e.nid]); this.nid.delete(e.nid); e.nid = null; }
    }
    const j = this.jag; play('legend'); this.fx(0, j.x, j.y + .3, j.z, 16, '#ffffff', 1.1); this.burst(j.x, j.y + 1, j.z, 40, '#c9a6ff', 9, { e: 1, g: -2 }); this.shake = Math.max(this.shake, .5); this.hud.banner(vNamn(w), vText(w));
  },
  // Kallas från kartan
  varldVal(w) {
    const s = this.s, c = this.varldChef(); if (c) { this.hud.toast(`${c.namn} har startat rummet och väljer värld.`); play('no'); return; } if (w > s.varld || w === (s.vnu || 1)) return; if (this.bossNu() || this.jag.combat > 0 || this.jag.dead) { this.hud.toast('Inte mitt i en strid.'); play('no'); return; }
    s.vnu = w; if (this.nat) this.natInfo(); this.hud.close(1); const j = this.jag; if (this.G || Math.hypot(j.x - 3, j.z - 7) > 60) this.travel(0); this.varldByt(w); this.persist();
  },
  jNiva(a) { const w = this.t.world.vw || 1, i = ARENOR.indexOf(a); return i < 0 ? 48 + 10 * w + SUPER.indexOf(a) : w > 1 ? 41 + 10 * w + Math.round(i * .9) : a.L; },
  varldMal() { // målet när berättelsen är slut
    const s = this.s, w = this.t.world.vw || 1, p = this.jag, P = s.vj[w] || []; if (w === 1) return s.varld > 1 && !this.varldChef() ? { t: `${vNamn(s.varld)} väntar`, sub: 'Öppna kartan och välj värld' } : null;
    if (w === s.varld && P.length < KRAV) { let A = this.vmA; if (!A || P.includes(A.boss)) A = this.vmA = ARENOR.filter(a => !P.includes(a.boss)).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; if (A) return { t: `Besegra ${STARK[A.boss][0]}`, x: A.x, z: A.z, y: this.stA[A.id].y + 14, sub: `${P.length} av ${KRAV} jättar i ${vNamn(w)}` }; }
    const U = SUPER.find(a => !s.supk.includes(a.boss)); return U ? { t: `Besegra ${BOSSAR[U.boss].name}`, x: U.x, z: U.z, y: this.stA[U.id].y + 18, sub: 'En superjätte. Ta gärna med en kompis' } : null;
  },
  // En jätte har fallit i en hårdare värld
  varldKlar(e) {
    const s = this.s, w = e.vw; if (!(w > 1)) return; const P = s.vj[w] = s.vj[w] || []; if (!P.includes(e.id)) P.push(e.id); if (w !== s.varld) return;
    if (P.length >= KRAV) { s.varld = w + 1; this.later(4, () => { this.hud.banner(`${vNamn(w + 1)} är öppen`, vText(w + 1)); play('legend'); }); } else this.later(3, () => this.hud.toast(`${P.length} av ${KRAV} jättar. Sedan öppnas ${vNamn(w + 1)}.`));
  },

  // ---- det nya de har lärt sig: kommer efter vartannat vanligt anfall ----
  starkt(e, v, f, r) { const X = this['x_' + e.id]; if (!X || e.n % 2 || v[1] > 6) return; this.later(v[0] + Math.min(1.1, v[1] * .45), () => { if (!e.dead && !e.sleep && !e.nere) X.call(this, e, f, r); }); },
  ner(e, x, z, r, w, m, c) { this.tell(0, x, e.y, z, r, r, 0, w, () => { play('boom', .1); this.shake = Math.max(this.shake, .22); this.fx(0, x, e.y + .15, z, r * 1.1, c, .4); this.burst(x, e.y + .4, z, 12, c, 8, { s: .26, e: 1 }); this.bra(e, r + .1, x, z, m); }); },
  strimma(e, x, z, a, b, L, w, m, c) { this.tell(1, x, e.y, z, b, L, a, w, () => { play('slam', .1); this.shake = Math.max(this.shake, .3); for (let q = -L; q < L; q += 2.6) this.burst(x + S(a) * q, e.y + .3, z + C(a) * q, 3, c, 7, { e: 1, s: .28 }); const p = this.jag, rx = p.x - x, rz = p.z - z; if (Math.abs(rx * S(a) + rz * C(a)) < L && Math.abs(rx * C(a) - rz * S(a)) < b && p.y - e.y < 2.4) this.hurt(e.dm * m, e); }); },
  x_gammelrot(e, f) { for (const o of e.P2 ? [-.5, 0, .5] : [0]) for (let i = 0; i < 6; i++) { const a = f + o, R = 5 + i * 3.6; this.ner(e, e.x + S(a) * R, e.z + C(a) * R, 2, .7 + i * .13, .6, '#ff8a2c'); } },
  x_kungsbagge(e, f) { for (let i = 0; i < (e.P2 ? 3 : 2); i++) this.later(.3 + i * .45, () => { if (e.dead || e.sleep) return; play('cast', .1); this.sol(e, 10, f + i * .31, 11.5, propGeo.kula('#3ad0ff'), .6, '#3ad0ff'); }); },
  x_snofarfar(e) { this.regnar(e, e.P2 ? 7 : 5, propGeo.snoboll(), .9, .55, '#cfe8ff', (x, z) => this.klister(e, x, z, 2.8, 5, '#bfe4ff')); },
  x_hornkungen(e, f) { for (let i = 0; i < 2; i++) this.strimma(e, e.hx, e.hz, f + PI / 4 + i * PI / 2, 1.7, 32, 1, .8, '#ff5ad0'); if (e.P2) this.later(.7, () => { if (!e.dead && !e.sleep) for (let i = 0; i < 2; i++) this.strimma(e, e.hx, e.hz, f + i * PI / 2, 1.7, 32, 1, .8, '#ff5ad0'); }); },
  x_klafs(e) { this.regnar(e, e.P2 ? 7 : 5, propGeo.bubbla(), 1.6, .5, '#c07af0', (x, z) => this.hazard(2, x, e.y, z, 2.7, '#c07af0', 5, e, .4)); },
  x_kaptenklo(e) { const p = this.kring(e), x = p.x, z = p.z, n = 9; for (let q = 0; q < (e.P2 ? 2 : 1); q++) for (let i = 0; i < n; i++) { const a = i / n * 6.283, R = q ? 1 : 7; if (q && i) break; this.ner(e, x + S(a) * R, z + C(a) * R, q ? 3.4 : 2.3, .95 + q * .6, .65, '#ffd34d'); } },
  x_slurp(e) { this.vagIn(e, e.hx, e.hz, 32, 14, .6, '#8fe04a'); if (e.P2) this.vag(e, e.hx, e.hz, 32, 14, .6, '#8fe04a', 1.1); },
  x_gele(e, f, r) { for (let i = 0; i < 4; i++) { const a = f + (i - 1.5) * .7, R = 9 + hash2(e.n, i, 31) * 8, x = e.x + S(a) * R, z = e.z + C(a) * R; this.ner(e, x, z, 3.2, .9 + i * .1, .5, '#5ac8ff'); this.later(1.1, () => this.klister(e, x, z, 3.6, 6, '#8fdcff')); } },
  x_smaltis(e, f) { const p = this.kring(e), n = e.P2 ? 4 : 3; for (let i = 0; i < n; i++) this.later(i * .28, () => { if (!e.dead && !e.sleep) this.strimma(e, p.x + (p.vx || 0) * .5, p.z + (p.vz || 0) * .5, f + i * 1.05, 1.3, 15, .85, .65, '#cfe8ff'); }); },
  x_runde(e) { const p = this.kring(e), x = p.x, z = p.z, Q = 5.2; for (let i = 0; i < 4; i++) { const a = i * PI / 2; this.strimma(e, x + S(a) * Q, z + C(a) * Q, a + PI / 2, 1.5, Q + 1.5, .95, .7, '#8f7bff'); } if (e.P2) this.later(.8, () => { if (!e.dead && !e.sleep) this.ner(e, x, z, 3.4, .8, .9, '#ffcf3c'); }); },
};
