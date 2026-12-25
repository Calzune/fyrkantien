// Uppdragen: allt från att någon ber om hjälp till att man får betalt. Texterna finns i uppdata.js. Blandas in i Game.
// Ett steg i ett uppdrag har ett mål (mal.t), och varje sorts mål har en egen funktion som heter u_ och sorten.
import { UPP, PROV, KAPMAL } from './uppdata.js';
import { FOLK, SEGEL, P0 } from './folk.js';
import { MODELS, propGeo } from './models.js';
import './saker.js';
import { Vox, cached } from './vox.js';
import { BYAR } from './byar.js';
import { LAGER } from './lagerplats.js';
import { CAMP, SEA, hash2 } from './world.js';
import { GROTTOR, plan } from './grottor.js';
import { play } from './audio.js';
import { makeItem, SLOTS, score, kanVapen } from './items.js';
import { MINI } from './halor.js';
export { UPP };
const rnd = Math.random, fl = Math.floor, PI = Math.PI, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const angD = (a, b) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; };
export const SAGA = '!saga';

// Vem som ger uppdraget och var de står
const INFO = {};
export const uppInfo = id => INFO[id] = INFO[id] || (() => {
  if (id === 'moster') return { n: 'Moster Tröskel', by: 'Lägret', bid: 'camp', x: CAMP.x, z: CAMP.z };
  const f = FOLK.find(f => f.id === id); if (f) { const b = P0[f.by] || { x: 0, z: 0 }; return { n: f.n, by: b.n || 'Halmbo', bid: f.by, x: b.x + f.x, z: b.z + f.z }; }
  const l = LAGER.find(l => 'v' + l.id === id); return l ? { n: l.vakt[0], by: l.n, bid: l.id, lag: l.id, x: l.x, z: l.z } : { n: '', by: '', x: 0, z: 0 };
})();

const lampa = (c, p) => cached('ul' + c + p, () => { const v = new Vox(11, 34, 11), s = '#5b3a22', m = '#3a3f4c'; v.box(3, 0, 3, 5, 2, 5, '#8d9198', .12); v.box(4, 2, 4, 3, 21, 3, s, .12); v.box(2, 22, 2, 7, 1, 7, m); for (const [x, z] of [[2, 2], [8, 2], [2, 8], [8, 8]]) v.box(x, 23, z, 1, 7, 1, m); v.box(3, 23, 3, 5, 6, 5, p ? c : '#4a5060', .05); v.box(1, 30, 1, 9, 1, 9, m); v.box(3, 31, 3, 5, 2, 5, m); if (p) v.glow(c); return v.geo(.085, 5.5, 0, 5.5); });
Object.assign(propGeo, {
  stolplykta: p => lampa('#ffe27a', p ? 1 : 0),
  gravljus: p => cached('ugl' + (p ? 1 : 0), () => { const v = new Vox(16, 22, 16), t = '#8d9198'; v.box(2, 0, 2, 12, 3, 12, t, .14); v.box(4, 3, 4, 8, 2, 8, '#7a8088', .14); v.box(6, 5, 6, 4, 9, 4, '#f0ead8', .05); v.box(5, 5, 7, 1, 4, 2, '#e4dcc4').box(10, 5, 5, 1, 3, 2, '#e4dcc4'); v.box(7, 14, 7, 2, 1, 2, '#241f28'); if (p) { v.box(6, 15, 6, 4, 3, 4, '#ff9a3c').box(7, 18, 7, 2, 3, 2, '#ffe27a'); v.glow('#ff9a3c', '#ffe27a'); } return v.geo(.085, 8, 0, 8); }),
  pump: p => cached('upu' + (p ? 1 : 0), () => { const v = new Vox(20, 24, 14), r = p ? '#6fae4c' : '#a8644c'; v.box(3, 0, 2, 12, 2, 10, '#6d5a48', .14); v.box(6, 2, 4, 6, 14, 6, r, .16); v.box(5, 14, 3, 8, 2, 8, '#59616e'); v.box(12, 9, 5, 6, 3, 3, r, .1).box(16, 5, 5, 2, 4, 3, r, .1); v.box(8, 16, 6, 2, 5, 2, '#59616e'); v.box(0, p ? 16 : 20, 6, 10, 2, 2, '#8a5a34'); if (p) { v.box(16, 0, 5, 2, 5, 3, '#6fc0f0'); v.glow('#6fc0f0'); } return v.geo(.09, 9, 0, 7); }),
  grop: p => cached('ugr' + (p ? 1 : 0), () => { const v = new Vox(26, 7, 26); for (let z = 0; z < 26; z++) for (let x = 0; x < 26; x++) { const d = Math.hypot(x - 12.5, z - 12.5); if (d < 13 && d > 7.5) v.box(x, 0, z, 1, 2 + (hash2(x, z, 3) * 2 | 0) - (d > 11.5 ? 1 : 0), 1, '#c48e58', .16); else if (d <= 7.5) v.box(x, 0, z, 1, 1, 1, p ? '#a87440' : '#17141c'); if (p && d <= 7.5) v.box(x, 1, z, 1, d < 4 ? 5 : 3, 1, '#d8a870', .12); } return v.geo(.09, 13, 0, 13); }),
  horn: p => cached('uho' + (p ? 1 : 0), () => { const v = new Vox(18, 20, 18), c = p ? '#e8dcff' : '#8a84a0'; if (p) { v.box(1, 0, 1, 16, 3, 16, c, .06); v.box(1, 3, 1, 3, 13, 16, c, .06).box(4, 3, 1, 13, 13, 3, c, .06); v.box(1, 16, 1, 5, 3, 5, '#fff6c8'); v.glow('#fff6c8'); } else { v.box(1, 0, 5, 16, 3, 12, c, .1); v.box(2, 3, 9, 13, 3, 7, c, .1); v.box(5, 6, 11, 7, 2, 4, c, .1); } return v.geo(.1, 9, 0, 9); }),
  provror: () => cached('upr', () => { const v = new Vox(16, 26, 16); v.box(2, 0, 2, 12, 2, 12, '#7a4c2a', .12); v.box(3, 2, 7, 1, 12, 2, '#7a4c2a').box(12, 2, 7, 1, 12, 2, '#7a4c2a').box(3, 13, 7, 10, 1, 2, '#7a4c2a'); v.box(5, 3, 5, 6, 12, 6, '#8df07a', .16); v.box(5, 15, 5, 6, 6, 6, '#d8f4f0'); v.box(4, 21, 4, 8, 1, 8, '#f4ffff'); v.box(6, 22, 7, 2, 2, 2, '#c8ff9a').box(9, 23, 6, 1, 1, 1, '#c8ff9a'); v.glow('#8df07a', '#c8ff9a'); return v.geo(.1, 8, 0, 8); }),
  skramma: () => cached('uskr', () => { const v = new Vox(28, 34, 8); v.box(13, 0, 3, 2, 20, 2, '#7a4c2a', .1); v.box(1, 18, 3, 26, 2, 2, '#7a4c2a', .1); v.box(8, 10, 1, 12, 12, 6, '#a83048', .1); v.box(3, 16, 2, 5, 6, 4, '#a83048', .1).box(20, 16, 2, 5, 6, 4, '#a83048', .1); v.box(0, 17, 2, 3, 4, 4, '#e8c860', .16).box(25, 17, 2, 3, 4, 4, '#e8c860', .16); v.box(9, 22, 0, 10, 8, 8, '#e8d8a8', .08); v.box(11, 26, 7, 2, 2, 1, '#241f28').box(15, 26, 7, 2, 2, 1, '#241f28').box(11, 23, 7, 6, 1, 1, '#241f28'); v.box(6, 30, 0, 16, 1, 8, '#c8a040').box(10, 31, 1, 8, 3, 6, '#c8a040', .1); return v.geo(.085, 14, 0, 4); }),
  hink: () => cached('uhi', () => { const v = new Vox(14, 16, 14); for (let y = 0; y < 11; y++) for (let z = 0; z < 14; z++) for (let x = 0; x < 14; x++) { const d = Math.hypot(x - 6.5, z - 6.5), R = 5 + y * .16; if (d < R && (y < 1 || d > R - 1.5)) v.box(x, y, z, 1, 1, 1, y === 9 || y === 2 ? '#59616e' : '#9aa6b4', .06); else if (d < R && y === 8) v.box(x, y, z, 1, 1, 1, '#4aa8e8', .08); } v.box(0, 11, 6, 1, 3, 1, '#59616e').box(13, 11, 6, 1, 3, 1, '#59616e').box(0, 14, 6, 14, 1, 1, '#59616e'); return v.geo(.1, 7, 0, 7); }),
  iskalle: () => cached('uis', () => { const v = new Vox(20, 32, 20); v.ball(10, 7, 10, 9.5, 8, 9.5, '#eaf4ff', .06); v.ball(10, 18, 10, 7, 6.5, 7, '#eaf4ff', .06); v.ball(10, 26, 10, 5, 4.6, 5, '#f6fbff', .04); v.box(7, 27, 14, 2, 2, 1, '#241f28').box(11, 27, 14, 2, 2, 1, '#241f28'); v.box(9, 25, 14, 2, 2, 5, '#ff8a2c'); v.box(5, 21, 5, 10, 2, 10, '#4aa8e8'); v.box(9, 17, 16, 2, 2, 1, '#241f28').box(9, 13, 16, 2, 2, 1, '#241f28'); return v.geo(.09, 10, 0, 10); }),
  snacka: () => cached('usn', () => { const v = new Vox(12, 12, 8); for (let i = 0; i < 12; i++) for (let y = 0; y < 12; y++) { const d = Math.hypot(i - 5.5, y - 5.5), a = Math.atan2(y - 5.5, i - 5.5); if (d < 5.9) v.box(i, y, 1 + (d > 4 ? 1 : 0), 1, 1, d > 4 ? 4 : 6, ((d + a / 6.283 * 2.4) | 0) & 1 ? '#ffb0a0' : '#fff0e0', .05); } return v.geo(.07, 6, 0, 4); }),
  skal: () => cached('usk', () => { const v = new Vox(12, 10, 12); for (let y = 0; y < 5; y++) for (let z = 0; z < 12; z++) for (let x = 0; x < 12; x++) { const d = Math.hypot(x - 5.5, z - 5.5), R = 3 + y * .7; if (d < R) v.box(x, y, z, 1, 1, 1, y === 4 && d < R - 1 ? '#d88a3c' : '#c8453c', .06); } v.box(4, 5, 4, 2, 1, 2, '#f0e2b8').box(7, 5, 6, 2, 1, 2, '#f0e2b8'); v.box(4, 7, 5, 1, 2, 1, '#ffffff').box(7, 8, 6, 1, 2, 1, '#ffffff'); return v.geo(.07, 6, 0, 6); }),
  fotspar: v0 => cached('ufs' + v0, () => { const v = new Vox(11, 2, 14), c = ['#7a4a2c', '#5a4a6a'][v0]; v.ball(5.5, 0, 5, 3.6, 1.6, 4.4, c); for (const x of [1, 5, 9]) v.box(x, 0, 10, 2, 1, 3, c); v.glow(c); return v.geo(.085, 5.5, 0, 7); }),
});

export const Uppdrag = {
  // ---- vad som gäller just nu ----
  uppL(k) { if (k === SAGA) { const A = this.sagaNu().A; return clamp(this.s.level, A.L - 4, A.L); } const U = UPP[k]; return Math.max(U.L, Math.min(this.s.level, U.L + 5)); },
  uppQ(k) { const s = this.s; if (k !== SAGA) return s.upp[k]; if (!s.sq || s.sq.q !== s.quest) s.sq = { q: s.quest, st: 1, n: 0, tag: [] }; return s.sq; },
  uppM(k) { if (k === SAGA) { const S = this.sagaNu(); return S && (KAPMAL[S.c] || {})[S.st] || null; } const U = UPP[k], q = this.s.upp[k]; return U.steg ? U.steg[Math.min(q ? q.s || 0 : 0, U.steg.length - 1)] : U.mal; },
  uppN(M) { return M.t === 'tand' ? M.at.length : M.t === 'till' ? M.steg.length : M.n || 1; },
  uppNyckel(k) { return k === SAGA ? 'q' + this.s.quest : String(this.s.upp[k].s || 0); },
  uppBas(k, M) { // platserna i ett uppdrag räknas härifrån
    if (k === SAGA) { const A = this.sagaNu().A, l = Math.hypot(A.x, A.z); return M.eld ? { x: A.x + 2, z: A.z + 54 } : { x: Math.round(A.x - A.x / l * 118), z: Math.round(A.z - A.z / l * 118) }; }
    const I = uppInfo(UPP[k].vem), b = P0[I.bid] || I; return { x: b.x, z: b.z };
  },
  uppBesokt(I) { const s = this.s; return I.lag ? this.lagFri(I.lag) : I.bid === 'camp' || I.bid === 'village' ? s.quest > 4 : !!s.sett['r_' + I.bid]; },
  uppFinns(k) { const S = this.s.upp, U = UPP[k]; return !S[k] && (!U.krav || !!S[U.krav] && S[U.krav].st === 3); },
  uppLediga() { return Object.keys(UPP).filter(k => this.uppFinns(k) && this.uppBesokt(uppInfo(UPP[k].vem))).sort((a, b) => UPP[a].L - UPP[b].L); }, // folk som vill ha hjälp, på platser man har varit på
  uppLon(k) { const U = UPP[k], g = U.ger, L = [`${Math.round(g.g * (1 + (this.uppL(k) - U.L) * .12))} mynt`]; if (U.val) L.push('något som beror på hur du gör'); else { if (g.it) L.push(`ett av tre ${['', 'ovanliga', 'sällsynta', 'episka', 'legendariska'][g.it]} fynd`); if (g.kloss) L.push(g.kloss > 1 ? `${g.kloss} kraftklossar` : 'en kraftkloss'); if (g.segel) L.push(SEGEL[g.segel].n); } const e = L.pop(); return `Du får ${L.length ? L.join(', ') + ' och ' : ''}${e}.`; },

  // ---- från fråga till belöning ----
  uppStart(k, av) { // av: kompisen som tog uppdraget åt er
    const s = this.s, U = UPP[k]; if (s.upp[k]) return; s.upp[k] = { st: 1, n: 0, tag: [] }; s.folj = k; const M = this.uppM(k); if (M.t === 'grotta' && this.tagen(M.id)) s.upp[k].st = 2;
    this.hud.banner(U.n, s.upp[k].st === 2 ? 'Det har du redan gjort!' : av ? `${av} tog uppdraget åt er` : 'Nytt uppdrag'); play('level'); this.hud.quest(this, 1); this.persist(); if (!av && this.nat) this.natUt(['ud', k]);
  },
  uppNat(g, m) { // kompisen: ['ud', uppdrag] nytt uppdrag, ['up', uppdrag, steg, vad, …] något hände i ett uppdrag
    const k = m[1], p = this.jag; if (k !== SAGA && !Object.hasOwn(UPP, k)) return; const d = Math.hypot(g.x - p.x, g.z - p.z); if (m[0] === 'ud') { if (d < 60 && this.uppFinns(k)) this.uppStart(k, g.namn); return; }
    const q = k === SAGA ? this.uppM(k) && this.uppQ(k) : this.s.upp[k]; if (!q || q.st !== 1 || m[2] !== this.uppNyckel(k) || d > 110) return; const M = this.uppM(k), E = this.uppD && this.uppD[k], T = this.time;
    if (m[3] === 'i' && ['sak', 'fanga', 'tand'].includes(M.t) && Number.isInteger(m[4]) && m[4] >= 0 && m[4] < M.at.length) { if (!q.tag.includes(m[4])) this.uppTag(k, m[4], 1); }
    else if (m[3] === 'f' && M.t === 'forsvar' && E) { const v = clamp(+m[4] || 0, 0, 1); E.p = Math.max(E.p, v); E.ag = g.pid; E.agT = T; if (v >= 1) this.uppFram(k); }
    else if (m[3] === 'g' && M.t === 'folj' && E && E.f) { const f = E.f, n = m.slice(4, 10).map(Number); if (n.some(v => !isFinite(v)) || Math.hypot(n[0] - p.x, n[2] - p.z) > 150) return; E.ag = g.pid; E.agT = T; E.gar = 1; f.mx = n[0]; f.my = clamp(n[1], 0, 300); f.mz = n[2]; f.myaw = n[3]; f.msp = clamp(n[4], 0, 12); while (E.sagt < Math.min(n[5], M.prat.length)) this.foljSag(M, E); }
    else if (m[3] === 'k' && M.t === 'folj' && E) this.uppFram(k);
    else if (m[3] === 's' && M.t === 'spar' && E && E.S) E.i = Math.max(E.i, clamp(m[4] | 0, 0, E.S.length));
  },
  uppFram(k, n = 1) {
    const s = this.s, q = this.uppQ(k), U = UPP[k], M = this.uppM(k); if (!q || q.st !== 1 || !M) return; q.n += n; const N = this.uppN(M);
    if (q.n < N) { const las = M.las && M.las[(q.n - 1) % M.las.length]; this.hud.toast(las || `${M.txt}: ${q.n} av ${N}`); }
    else if (k === SAGA) { this.uppBort(k); this.sagaKlar(); return; }
    else if (U.steg && (q.s || 0) < U.steg.length - 1) { this.uppBort(k); q.s = (q.s || 0) + 1; q.n = 0; q.tag = []; const Q = this.uppM(k); play('level'); this.hud.banner(U.n, `Steg ${q.s + 1} av ${U.steg.length}: ${Q.txt}`); const r = Q.mitt || Q.hamta && Q.hamta.slice(0, 1); if (r) this.later(2.6, () => r.forEach(t => this.hud.toast(`${uppInfo(U.vem).n}: ”${t}”`))); }
    else { q.st = 2; play('level'); this.hud.toast(`${M.klart || U.n + ': klart!'} Tillbaka till ${uppInfo(U.vem).n}.`); }
    if (s.folj === k || k === SAGA) this.hud.quest(this); this.persist();
  },
  uppHand(t, v) { // något har hänt i världen
    const S = this.s.upp; if (!S) return; const alla = Object.keys(S).filter(k => UPP[k] && S[k].st === 1); if (this.sagaNu() && this.uppM(SAGA)) alla.push(SAGA);
    for (const k of alla) {
      const M = this.uppM(k), q = this.uppQ(k); if (t === 'dod' && M.t === 'dod') { if (M.m.includes(v.type)) { if (q.n + 1 >= M.n) this.uppFram(k); else { q.n++; if (this.s.folj === k) this.hud.quest(this); } } }
      else if (t === 'dod' && M.t === 'spar') { if (v.plats === `u${k}:${this.uppNyckel(k)}:h`) this.uppFram(k); } else if (t === 'grotta' && M.t === 'grotta' && M.id === v) this.uppFram(k); else if (t === 'fisk' && M.t === 'fisk' && v >= M.r || t === M.t && (t === 'dyk' || t === 'parla')) this.uppFram(k);
    }
  },
  uppLamna(k) { // samtalet när allt är klart
    const U = UPP[k], h = this.hud, n = uppInfo(U.vem).n; if (this.s.sal && !this.salMed()) { h.samtal(n, ['Ni lovade att göra det här ihop, och nu ser jag bara en av er.', 'Kom tillbaka när någon mer är här, så får hela sällskapet sin belöning.']); return; } if (U.val) h.samtal(n, U.klar, null, U.val.map(([t, rader, ger]) => [t, () => h.samtal(n, rader, () => this.uppFynd(k, { ...U.ger, ...ger }))])); else h.samtal(n, U.klar, () => this.uppFynd(k, U.ger));
  },
  uppFynd(k, g) { // tre saker att välja på, helst sådant som sitter sämst just nu
    if (!g.it) { this.uppGe(k, g, null); return; } const s = this.s, L = this.uppL(k), v = sl => s.eq[sl] ? score(s.eq[sl]) : 0, T = [...SLOTS].sort((a, b) => v(a) * (.8 + rnd() * .4) - v(b) * (.8 + rnd() * .4)).slice(0, 3); if (!T.includes('vapen') && rnd() < .5) T[2] = 'vapen';
    this.hud.samtal(uppInfo(UPP[k].vem).n, ['Välj en av dem. Bara en, jag räknar.'], null, T.map(sl => { const it = makeItem(L + 1, s.cls, { r: g.it, slot: sl }); return ['', () => this.uppGe(k, g, it), it]; }));
  },
  uppGe(k, g, it) {
    const s = this.s, U = UPP[k], L = this.uppL(k), p = this.jag; if (!s.upp[k] || s.upp[k].st === 3) return; s.upp[k].st = 3; if (s.folj === k) s.folj = null; const gu = Math.round(g.g * (1 + (L - U.L) * .12)); s.gold += gu; this.xp(Math.round(this.eXp(L) * g.xp), 'u' + k); play('chest'); this.burst(p.x, p.y + 1.4, p.z, 30, '#ffe27a', 6, { e: 1 });
    const x = p.x + Math.sin(p.yaw) * 1.6, z = p.z + Math.cos(p.yaw) * 1.6; if (it) this.later(.3, () => this.give(it, 1)); for (let i = 0; i < (g.kloss || 0); i++) this.later(.4 + i * .15, () => this.dropB(x, p.y + 1, z)); if (g.segel) this.later(1.6, () => this.segel(g.segel));
    const n = Object.values(s.upp).filter(q => q.st === 3).length; this.hud.banner(U.n + ', klart!', `+${gu} mynt. ${n} av ${Object.keys(UPP).length} uppdrag`); this.hud.quest(this); this.persist(); if (k === 'post') this.later(4, () => this.hud.toast('Postis lånar dig sin brevduva. Nu kan du lämna in uppdrag direkt från uppdragslistan.'));
  },
  duva() { const q = this.s.upp.post; return !!q && q.st === 3; },
  segel(k) { const s = this.s; if (s.segel.includes(k)) return; s.segel.push(k); s.segelNu = k; this.redress(); play('legend'); this.hud.gotX(SEGEL[k].n, 'Byt skärm under Djur', SEGEL[k].col, 'skarm'); this.persist(); },

  // ---- det som finns ute i världen ----
  uppTick(dt) {
    const s = this.s, p = this.jag, D = this.uppD = this.uppD || {}; this.upT = (this.upT || 0) - dt; const kolla = this.upT <= 0; if (kolla) this.upT = .6;
    if (kolla) { this.uppA = Object.keys(s.upp).filter(k => UPP[k] && s.upp[k].st === 1); if (this.sagaNu() && this.uppM(SAGA)) this.uppA.push(SAGA); for (const k in D) if (!this.uppA.includes(k)) this.uppBort(k); }
    for (const k of this.uppA || []) {
      if (k !== SAGA && (!s.upp[k] || s.upp[k].st !== 1)) continue; const M = this.uppM(k); if (!M) continue; const q = this.uppQ(k), f = this['u_' + M.t]; if (!f) continue; const b = this.uppBas(k, M), key = this.uppNyckel(k), d = Math.hypot(b.x - p.x, b.z - p.z);
      if (M.t === 'ring') { this.ringTick(k, q, b, dt, kolla); continue; } if (D[k] && D[k].s !== key) this.uppBort(k); const R = (M.dist || 60) + 70; if (!D[k]) { if (!kolla || d > R && M.t !== 'tid') continue; D[k] = { s: key, l: [], v: {}, p: 0, i: 0, sagt: 0, pl: `u${k}:${key}:` }; } else if (d > R + 60 && M.t !== 'tid') { this.uppBort(k); continue; }
      f.call(this, k, M, b, D[k], dt, kolla, q);
    }
  },
  uppBort(k) {
    const E = this.uppD && this.uppD[k]; if (!E) return; for (const o of E.l || []) if (o) { if (o.pr) this.bort(o.pr); if (o.a) this.scene.remove(o.a.root); } for (const m of E.r || []) this.scene.remove(m.m); for (const m of E.steg || []) if (m) this.scene.remove(m); if (E.m) this.scene.remove(E.m); if (E.o) this.bort(E.o);
    if (E.f) { const f = E.f; if (E.framme) this.later(5, () => { this.burst(f.x, f.y + 1, f.z, 12, '#ffffff', 2); this.scene.remove(f.a.root); }); else this.scene.remove(f.a.root); } if (E.pl) for (const e of this.en) if (e.plats && e.plats.startsWith(E.pl)) e.noDe = 0; delete this.uppD[k];
  },
  friMark(x, z, over) { let y = this.t.world.colH(fl(x), fl(z)) + 1; for (let i = 0; i < 24 && this.t.solid(fl(x), y, fl(z)); i++) y++; return Math.max(y, SEA + 1); },
  friYta(X, Z, over) { let y = this.friMark(X, Z, over); if (over && over !== 1 || y - this.t.world.colH(fl(X), fl(Z)) < 4) return [X, y, Z]; for (let i = 1; i < 26; i++) { const a = i * 2.4, r = 1.3 * Math.sqrt(i), x = X + Math.cos(a) * r, z = Z + Math.sin(a) * r; if (this.friMark(x, z) - this.t.world.colH(fl(x), fl(z)) < 2) return [x, this.friMark(x, z), z]; } return [X, y, Z]; }, // inte uppe på ett tak eller en krona
  friPlats(x, z) { // närmaste plana fläck utan vatten, hus och träd. Räknas bara från världen, så den blir likadan hos alla
    const w = this.t.world, H = (a, b) => w.colH(fl(a), fl(b)); for (let i = 0; i < 90; i++) {
      const r = 2.1 * Math.sqrt(i), a = i * 2.4, X = Math.round(x + Math.cos(a) * r) + .5, Z = Math.round(z + Math.sin(a) * r) + .5, y = H(X, Z); if (y < SEA + 1 || [[2, 0], [-2, 0], [0, 2], [0, -2]].some(([i, k]) => Math.abs(H(X + i, Z + k) - y) > (i < 60 ? 1 : 2)) || w.fixed.some(f => Math.hypot(f.x - X, f.z - Z) < f.r + 1)) continue;
      let ok = true; w.forTrees(X - 5, Z - 5, X + 5, Z + 5, 4, t => { if (Math.hypot(t.x - X, t.z - Z) < (i < 45 ? 5 : 3)) ok = false; }); if (ok) return [X, Z];
    } return [x + .5, z + .5];
  },
  uppAt(k, M, b, E) { return E.P = E.P || M.at.map(([x, z]) => M.fri || M.t === 'tand' || M.t === 'forsvar' ? this.friPlats(b.x + x, b.z + z) : [b.x + x + .5, b.z + z + .5]); },
  // En väg ut från en plats som går att gå: inget vatten och inga branter. Samma hos alla
  uppStig(b, M, sving) {
    const w = this.t.world, r0 = 19, N = Math.round((M.dist - r0) / 2.4); let bast = null, bs = 1e9; for (let i = 0; i < 18; i++) {
      const A = ((M.ang || 0) + (i & 1 ? -1 : 1) * ((i + 1) >> 1) * 20) * PI / 180; let x = b.x + .5 + Math.sin(A) * r0, z = b.z + .5 + Math.cos(A) * r0, a = A, v = i * .4, h0 = w.colH(fl(x), fl(z)); const L = [];
      for (let j = 0; j < N; j++) { a = A + (sving ? Math.sin(j * .23 + i) * .75 : 0); x += Math.sin(a) * 2.4; z += Math.cos(a) * 2.4; const h = w.colH(fl(x), fl(z)); v += (h < SEA + 1 ? 8 : 0) + Math.max(0, Math.abs(h - h0) - 1) * 2 + (w.fixed.some(f => (f.x !== b.x || f.z !== b.z) && Math.hypot(f.x - x, f.z - z) < f.r + 3) ? 9 : 0); h0 = h; L.push([x, z, a]); if (v > bs) break; }
      if (v < bs) { bs = v; bast = L; } if (bs < 8) break;
    } return bast;
  },
  uppMonster(k, E, namn, ty, x, z, o = {}) { const plats = E.pl + namn; if (this.platsFinns(plats)) return null; const e = this.spawn(ty, x, z, this.uppL(k) + (o.L || 0), { noDe: 1, plats }); if (o.jaga) { e.agro = 1; e.st = 'chase'; this.burst(x, e.y + .6, z, 10, '#d8d0c0', 4); } return e; },
  uppTag(k, i, nat) { // en av flera saker är avklarad
    const q = this.uppQ(k), M = this.uppM(k), E = this.uppD && this.uppD[k], b = this.uppBas(k, M); q.tag.push(i); const [X, Z] = E ? this.uppAt(k, M, b, E)[i] : [0, 0], o = E && E.l[i]; if (o) { if (o.pr) this.bort(o.pr); if (o.a) this.scene.remove(o.a.root); E.l[i] = M.t === 'tand' ? null : { bort: 1 }; }
    if (E && M.t === 'tand') { const y = this.friMark(X, Z); this.burst(X, y + 1.4, Z, 30, '#ffe27a', 6, { e: 1 }); this.fx(0, X, y + .1, Z, 4, '#ffe27a', .6); } if (!nat && this.nat) this.natUt(['up', k, this.uppNyckel(k), 'i', i]); this.uppFram(k);
  },
  sakTa(o) { // plocka upp, fånga eller tända
    const q = this.uppQ(o.k), M = q && this.uppM(o.k); if (!q || !M || q.tag.includes(o.i)) return; const E = this.uppD[o.k];
    if (M.t === 'tand') { const v = this.en.filter(e => !e.dead && e.plats && e.plats.startsWith(E.pl + o.i + ':') && Math.hypot(e.x - o.x, e.z - o.z) < 26); if (v.length) { play('no'); this.hud.toast(v.length > 1 ? `Ta hand om de ${v.length} vakterna först.` : 'Ta hand om vakten först.'); for (const e of v) { e.agro = 1; if (e.st === 'idle') e.st = 'chase'; } return; } play('ton' + (q.n & 3), 0); }
    else { play('loot'); this.burst(o.x, o.y + .6, o.z, 14, '#ffe27a', 4, { e: 1 }); } if (o.kind === 'hons') { const R = M.rop || ['Kack!', 'Mutter!', 'Oj!']; play(M.ljud || 'hona'); this.hud.num(o.x, o.y + 1.4, o.z, R[rnd() * R.length | 0], 'perf'); }
    this.uppTag(o.k, o.i);
  },
  u_sak(k, M, b, E, dt, kolla, q) {
    if (kolla) this.uppAt(k, M, b, E).forEach(([X0, Z0], i) => { if (q.tag.includes(i) || E.l[i] || !this.t.ready(fl(X0), fl(Z0))) return; const [X, Y, Z] = this.friYta(X0, Z0);
      if (M.t === 'fanga') { const a = MODELS[M.modell || 'hona'](M.modell ? this.t.world.domBiome(X, Z) : undefined).slim(); a.root.scale.setScalar(M.msc || .9); this.scene.add(a.root); E.l[i] = { a, x: X, y: Y, z: Z, hx: X, hz: Z, vx: 0, vy: 0, vz: 0, r: .3, h: .7, lift: 0, yaw: rnd() * 6, st: {}, ork: 3, lj: M.ljud || 'hona' }; E.l[i].pr = { kind: 'hons', k, i, x: X, y: Y, z: Z, r: 1.9, label: M.label || 'Fånga hönan' }; this.props.push(E.l[i].pr); }
      else { E.l[i] = { pr: this.prop({ kind: 'sak', k, i, x: X, y: Y, z: Z, geo: propGeo[M.geo](M.arg), sc: 1.5, r: 2.3, label: M.label, snurr: 1 }) }; if (M.vakt) this.mast(this.spawn(M.vakt, X + 3, Z, this.uppL(k), { noDe: 1 }), 1); } });
    if (M.t === 'fanga') for (const h of E.l) if (h && !h.bort) this.honsTick(h, dt);
  },
  u_fanga(...a) { this.u_sak(...a); },
  u_tand(k, M, b, E, dt, kolla, q) {
    if (!kolla) return; const p = this.jag; this.uppAt(k, M, b, E).forEach(([X, Z], i) => {
      if (!this.t.ready(fl(X), fl(Z))) return; const klar = q.tag.includes(i); if (!E.l[i]) { const Y = this.friMark(X, Z); E.l[i] = { pr: this.prop({ kind: klar ? 'dekor' : 'sak', k, i, x: X, y: Y, z: Z, geo: propGeo[M.geo](klar ? 1 : 0), yaw: M.geo === 'horn' ? Math.atan2(b.x - X, b.z - Z) : 0, r: klar ? 0 : 2.8, label: M.label }) }; }
      if (!klar && !E.v[i] && Math.hypot(X - p.x, Z - p.z) < 48) { E.v[i] = 1; const n = Math.min(M.vakt.length, 2 + (i & 1)) + this.natAntal; for (let j = 0; j < n; j++) { const a = j * 2.3 + i, e = this.uppMonster(k, E, `${i}:${j}`, M.vakt[(i + j) % M.vakt.length], X + Math.sin(a) * 4.5, Z + Math.cos(a) * 4.5); if (e && !j && i === M.at.length - 1) this.mast(e, 1); } }
    });
  },
  // Stå kvar vid något tills det är klart, medan monster kommer i vågor
  u_forsvar(k, M, b, E, dt, kolla) {
    const p = this.jag, [X, Z] = this.uppAt(k, M, b, E)[0], d = Math.hypot(X - p.x, Z - p.z), T = this.time; if (!E.o) { if (!kolla || !this.t.ready(fl(X), fl(Z))) return; E.o = this.prop({ kind: 'dekor', x: X, y: this.friMark(X, Z), z: Z, geo: propGeo[M.geo](), sc: 1.3, r: 0, yaw: Math.atan2(p.x - X, p.z - Z) }); E.vag = 0; E.y = E.o.y; }
    const g = E.ag && this.vanner && this.vanner.get(E.ag); if (g && T - E.agT < 2.5 && !g.borta && this.fore(g.pid, this.mig)) { E.gar = d < 26; return; } // en kompis håller räkningen
    const nara = d < 13 && !p.dead && !this.G; if (nara && !E.gar) { E.gar = 1; if (!E.p) { this.hud.banner(M.txt, 'Stanna i närheten'); play('wind'); } } if (!E.gar) return;
    if (!nara) { E.p = Math.max(0, E.p - dt * .35 / M.sek); if (d > 34) E.gar = 0; } else { const n = this.en.filter(e => !e.dead && Math.hypot(e.x - X, e.z - Z) < 5).length; E.p += dt / M.sek * (n ? .45 : 1); if ((E.gn = (E.gn || 0) - dt) < 0) { E.gn = .9; this.fx(0, X, E.y + .1, Z, 13, n ? '#ff9a4a' : '#8df07a', .8); if (rnd() < .3) this.burst(X, E.y + 2, Z, 5, '#ffffff', 2); } }
    const V = [0, .28, .55, .8]; if (nara && E.vag < V.length && E.p >= V[E.vag]) { const v = E.vag++, n = 2 + (v > 1 ? 1 : 0) + this.natAntal; for (let i = 0; i < n; i++) { const a = rnd() * 6.28, x = X + Math.sin(a) * 17, z = Z + Math.cos(a) * 17; if (this.t.world.colH(fl(x), fl(z)) <= SEA) continue; const e = this.uppMonster(k, E, `v${v}:${i}`, M.vag[(v + i) % M.vag.length], x, z, { jaga: 1 }); if (e) { e.hx = X; e.hz = Z; if (v === V.length - 1 && !i) this.mast(e, this.uppL(k) > 20 ? 2 : 1); } } if (v) this.hud.toast(['', 'Fler på väg!', 'De ger sig inte.', 'Sista vågen. Den stora är med.'][v]); }
    if (this.nat && (E.nt = (E.nt || 0) - dt) < 0 && nara) { E.nt = .5; this.natUt(['up', k, this.uppNyckel(k), 'f', Math.round(Math.min(.999, E.p) * 1000) / 1000]); } if (E.p >= 1) { if (this.nat) this.natUt(['up', k, this.uppNyckel(k), 'f', 1]); this.fx(0, X, E.y + .1, Z, 12, '#ffe27a', 1); this.burst(X, E.y + 2, Z, 50, '#ffe27a', 8, { e: 1 }); this.uppFram(k); }
  },
  // Någon som ska hem. Går när man är nära, väntar när man inte är det och gömmer sig när det kommer monster
  u_folj(k, M, b, E, dt, kolla) {
    const p = this.jag, T = this.time, S = E.S = E.S || this.uppStig(b, M, 0), N = S.length; if (!E.f) { const [x, z, a] = S[N - 1]; if (!kolla || !this.t.ready(fl(x), fl(z))) return; const f = E.f = { ...M.fig, x, z, y: this.friMark(x, z), vx: 0, vy: 0, vz: 0, r: .32, h: 1.6, lift: 0, yaw: a, st: {}, j: N - 2, fast: 0 }; if (M.fig.modell) { f.a = MODELS[M.fig.modell](this.t.world.domBiome(x, z)).slim(); f.a.root.scale.setScalar(M.fig.sc || 1); this.scene.add(f.a.root); } else this.folkKropp(f); }
    const f = E.f, dp = Math.hypot(p.x - f.x, p.z - f.z); f.a.root.visible = dp < 90; if (E.framme || !this.t.ready(fl(f.x), fl(f.z))) { this.pose2(f, dt); return; }
    const g = E.ag && this.vanner && this.vanner.get(E.ag); if (g && T - E.agT < 2.5 && !g.borta && this.fore(g.pid, this.mig)) { const c = Math.min(1, dt * 8); f.x += (f.mx - f.x) * c; f.y += (f.my - f.y) * c; f.z += (f.mz - f.z) * c; f.yaw += angD(f.yaw, f.myaw) * c; f.st.speed = f.msp; this.pose2(f, dt); return; }
    if (!E.gar) { f.yaw += angD(f.yaw, Math.atan2(p.x - f.x, p.z - f.z)) * Math.min(1, dt * 4); f.st.speed = 0; if (dp < 5 && !p.dead && !this.riding) { E.gar = 1; play('talk'); this.foljSag(M, E); } this.pose2(f, dt); return; }
    const fara = this.en.find(e => !e.dead && !e.T.flee && Math.hypot(e.x - f.x, e.z - f.z) < 9 && (e.agro || e.st === 'chase')), kvar = f.j + 1; let v = 0;
    if (fara) { if ((E.rop = (E.rop || 0) - dt) < 0) { E.rop = 5; this.hud.num(f.x, f.y + 2.3, f.z, ['Monster!', 'Hjälp!', 'Inte jag!', 'Ta den!'][rnd() * 4 | 0], 'alert'); } } else if (dp > 15) { if ((E.rop = (E.rop || 0) - dt) < 0) { E.rop = 6; this.hud.num(f.x, f.y + 2.3, f.z, 'Vänta på mig!', 'perf'); } } else { const fram = f.j > 0 ? Math.hypot(S[f.j][0] - p.x, S[f.j][1] - p.z) < Math.hypot(S[f.j][0] - f.x, S[f.j][1] - f.z) : false; v = fram ? 7 : 5; }
    const [tx, tz] = f.j >= 0 ? S[f.j] : [b.x + .5, b.z + .5], a = Math.atan2(tx - f.x, tz - f.z); if (Math.hypot(tx - f.x, tz - f.z) < 1.6) { f.j--; f.fast = 0; } else if (v && (f.fast += dt) > 2.2) { f.fast = 0; f.x = tx; f.z = tz; f.y = this.friMark(tx, tz); this.burst(f.x, f.y + .8, f.z, 10, '#ffffff', 3); } if (!v) f.fast = 0;
    const L = Math.sin(a) * v, K = Math.cos(a) * v; f.vx = L; f.vz = K; f.vy -= 27 * dt; if (f.y < SEA + .4) f.vy = Math.max(f.vy, 2.5); this.move(f, dt); if ((f.wx || f.wz) && f.ground && v) f.vy = 8.4; if (v) f.yaw += angD(f.yaw, a) * Math.min(1, dt * 9); f.st.speed = v; f.st.air = !f.ground; this.pose2(f, dt);
    const u = 1 - kvar / N; while (E.sagt < M.prat.length && u >= E.sagt / M.prat.length * .97) this.foljSag(M, E); for (const [i, q] of [.22, .5, .76].entries()) if (u >= q && !E.v[i]) { E.v[i] = 1; const n = 2 + this.natAntal; for (let j = 0; j < n; j++) { const w = a + (j - (n - 1) / 2) * .7, x = f.x + Math.sin(w) * 13, z = f.z + Math.cos(w) * 13; if (this.t.world.colH(fl(x), fl(z)) <= SEA) continue; const e = this.uppMonster(k, E, `b${i}:${j}`, M.vag[(i + j) % M.vag.length], x, z, { jaga: 1 }); if (e && i === 2 && !j) this.mast(e, 1); } }
    if (this.nat && (E.nt = (E.nt || 0) - dt) < 0) { E.nt = .2; this.natUt(['up', k, this.uppNyckel(k), 'g', ...[f.x, f.y, f.z, f.yaw, v].map(q => Math.round(q * 100) / 100), E.sagt]); } if (f.j < 0) { E.framme = 1; f.st.speed = 0; this.burst(f.x, f.y + 1.6, f.z, 24, '#ffe27a', 5, { e: 1 }); if (this.nat) this.natUt(['up', k, this.uppNyckel(k), 'k']); this.uppFram(k); }
  },
  foljSag(M, E) { this.hud.toast(`${M.namn}: ”${M.prat[E.sagt]}”`); E.sagt++; play('talk'); },
  // Fotspår som dyker upp allteftersom. I slutet väntar den som gjorde dem
  u_spar(k, M, b, E, dt, kolla) {
    const p = this.jag, S = E.S = E.S || this.uppStig(b, M, 1), N = S.length; E.steg = E.steg || []; const i0 = E.i; for (let j = E.i; j < Math.min(N, E.i + 4); j++) if (Math.hypot(S[j][0] - p.x, S[j][1] - p.z) < 6) E.i = j + 1; if (E.i !== i0) { if (!i0) this.hud.toast('Spår! De går ditåt.'); if (E.i % 4 === 1) play('ton' + (E.i & 3), .1); if (this.nat && (E.i % 3 === 0 || E.i === N)) this.natUt(['up', k, this.uppNyckel(k), 's', E.i]); }
    if (kolla) for (let j = 0; j < Math.min(N, E.i + 5); j++) { const [x, z, a] = S[j], n = Math.hypot(x - p.x, z - p.z) < 70; if (n && !E.steg[j] && this.t.ready(fl(x), fl(z))) { const s = j & 1 ? .5 : -.5, X = x + Math.cos(a) * s, Z = z - Math.sin(a) * s, m = E.steg[j] = this.mesh(propGeo.fotspar(M.typ === 'hornbagge' ? 0 : 1), X, this.t.floor(X, this.t.world.colH(fl(X), fl(Z)) + 3, Z) + .02, Z, a); m.scale.setScalar(this.uppL(k) > 12 ? 1.35 : 1); } }
    if (kolla && E.i > N - 6) { const [x, z] = S[N - 1], e = this.en.find(e => e.plats === E.pl + 'h' && !e.dead); if (!e && this.t.ready(fl(x), fl(z)) && Math.hypot(x - p.x, z - p.z) < 60) { const n = this.uppMonster(k, E, 'h', M.typ, x, z, { L: 1 }); if (n) { this.mast(n, this.uppL(k) > 9 ? 2 : 1); n.namn = M.namn; if (!E.sett) { E.sett = 1; play('roar'); this.hud.banner(M.namn, 'Spåren slutar här'); } } } }
  },
  // Något ska fram innan det kallnar
  tidStart(k) { const M = this.uppM(k), D = this.uppD = this.uppD || {}; this.uppBort(k); const E = D[k] = { s: this.uppNyckel(k), l: [], v: {}, pl: 'u-', t: M.sek, hp: this.jag.hp }; E.m = this.mesh(propGeo[M.geo](), 0, -50, 0); this.hud.toast(`${M.sek} sekunder. Spring!`); play('level'); this.hud.quest(this); },
  tidGar(k) { const E = this.uppD && this.uppD[k]; return !!(E && E.t > 0); },
  u_tid(k, M, b, E, dt) {
    if (!(E.t > 0)) return; const p = this.jag, I = uppInfo(M.till), n = M.till === 'moster' ? this.npc : (this.folk || []).find(f => f.id === M.till) || I; E.t -= dt; E.m.position.set(p.x, p.y + (this.riding ? 3 : 2.15) + Math.sin(this.time * 9) * .04, p.z); E.m.rotation.y = p.yaw; if (p.hp < E.hp - 1) { E.t -= 3; this.hud.num(p.x, p.y + 2.8, p.z, 'Skvalp! −3 s', 'alert'); this.burst(p.x, p.y + 2.2, p.z, 10, '#d88a3c', 4); } E.hp = p.hp;
    if (p.dead || E.t <= 0) { E.t = 0; this.scene.remove(E.m); E.m = null; this.hud.toast(`${M.vara[0].toUpperCase() + M.vara.slice(1)} hann kallna. Hämta en ny.`); play('no'); this.hud.quest(this); return; }
    if (Math.hypot(n.x - p.x, n.z - p.z) < 4.5 && !this.hud.dlg) { E.t = 0; this.scene.remove(E.m); E.m = null; play('perfect'); this.hud.samtal(I.n, M.rep, () => this.uppFram(k)); }
  },
  honsTick(h, dt) {
    const p = this.p, dx = h.x - p.x, dz = h.z - p.z, d = Math.hypot(dx, dz), a = h.a; a.root.visible = d < 80; if (d > 80 || !this.t.ready(fl(h.x), fl(h.z))) return; let v = 0;
    if (d < 8 && h.ork > 0) { h.ork -= dt; h.pw = (h.pw || 0) - dt; if (h.pw <= 0 || h.wx || h.wz) { h.pw = .4 + rnd() * .5; h.py = Math.atan2(dx, dz) + (rnd() - .5) * (h.wx || h.wz ? 3 : 1.6); } v = 7.6; if (rnd() < dt * 1.5) play(h.lj || 'hona', .4); } else { h.ork = Math.min(3, h.ork + dt * (h.ork <= 0 || h.vila ? .8 : .4)); h.vila = h.ork < 1.6; if (h.vila && d < 8) { v = 0; if (rnd() < dt * 5) this.burst(h.x, h.y + .8, h.z, 1, '#ffffff', 1); } else { h.t = (h.t || 0) - dt; if (h.t < 0) { h.t = 1 + rnd() * 3; h.go = rnd() < .5; h.py = Math.hypot(h.x - h.hx, h.z - h.hz) > 9 ? Math.atan2(h.hx - h.x, h.hz - h.z) : rnd() * 6.28; } v = h.go ? 1.6 : 0; } if (h.vila && h.ork < 1.55 && d < 8) h.ork += dt * .2; }
    h.vx = Math.sin(h.py || 0) * v; h.vz = Math.cos(h.py || 0) * v; h.vy -= 27 * dt; this.move(h, dt); if ((h.wx || h.wz) && h.ground && v > 2) h.vy = 8; if (v) h.yaw += angD(h.yaw, h.py) * Math.min(1, dt * 10); h.st.speed = v; h.st.air = !h.ground; h.pr.x = h.x; h.pr.y = h.y; h.pr.z = h.z; this.pose2(h, dt);
  },
  ringBana(b) { const R = []; let a = PI / 2, x = b.x + 27, z = b.z + .5, y = 62.2; for (let i = 0; i < 10; i++) { R.push([x, y, z, a]); a += i < 3 ? .34 : i < 6 ? -.62 : .5; x += Math.sin(a) * 17; z += Math.cos(a) * 17; y -= 1.75; } return R; },
  ringTick(k, q, b, dt, kolla) {
    const p = this.p, D = this.uppD, d = Math.hypot(b.x - p.x, b.z - p.z); if (!D[k]) { if (d > 150) return; D[k] = { l: [], i: 0, t: 0, r: this.ringBana(b).map(([x, y, z, a], i) => { const m = this.mesh(propGeo.ring(i === 9 ? '#8df07a' : '#ffd34d'), x, y, z, a); return { m, x, y, z, a }; }) }; }
    const E = D[k], N = E.r.length; if (d > 230) { this.uppBort(k); return; } if (E.i > 0) { E.t += dt; if (E.t > 25 || !p.glide && p.ground) { this.hud.toast(E.t > 25 ? `Tiden tog slut vid ring ${E.i + 1}.` : `Du landade efter ${E.i} ${E.i > 1 ? 'ringar' : 'ring'}. Varmluften tar dig upp igen.`); play('no'); E.i = 0; E.t = 0; } }
    E.r.forEach((r, i) => { const n = i === E.i; r.m.visible = i >= E.i && i < E.i + 4; r.m.scale.setScalar(n ? 1 + Math.sin(this.time * 6) * .05 : .8); }); const r = E.r[E.i]; if (p.glide && Math.hypot(p.x - r.x, p.y + 1 - r.y, p.z - r.z) < 4) { E.i++; play('ton' + (E.i & 3), 0); this.fx(6, r.x, r.y, r.z, 3, '#fff6c8', .2); this.burst(r.x, r.y, r.z, 22, '#ffe27a', 7, { e: 1, g: 2 }); p.gs = Math.min(24, p.gs + 2.5); if (E.i >= N) { this.hud.banner(`${E.t.toFixed(1).replace('.', ',')} sekunder!`, 'Alla ringar'); this.uppFram(k); this.uppBort(k); return; } this.hud.num(p.x, p.y + 2.6, p.z, `${E.i} av ${N}`, 'perf'); }
  },
  prov(f, k) {
    const F = [...PROV].sort(() => rnd() - .5).slice(0, 3); let i = 0; const nasta = () => { const [t, sv, r] = F[i]; this.hud.samtal(f.n, [`Fråga ${i + 1}. ${t}`], null, sv.map((x, n) => [x, () => { if (n === r) { play('perfect'); if (++i < 3) nasta(); else { const q = this.s.upp[k]; q.st = 2; this.uppLamna(k); } } else { play('no'); this.hud.samtal(f.n, [['Fel! Men svarat med självförtroende.', 'Nej. Skriv ner det, så glömmer du det ordentligt.', 'Fel. Svampen bakom dig visste.'][rnd() * 3 | 0], 'Kom tillbaka när du har pluggat. Eller gissat bättre.'], () => {}); } }])); }; nasta();
  },
  // Vart man ska, och vad som står i rutan
  uppMal(k) {
    const s = this.s, p = this.p, bar = o => o && { x: o.x, z: o.z, y: (o.y ?? this.t.world.colH(fl(o.x), fl(o.z)) + 1) + 2.8 }, npc = id => { const I = uppInfo(id); return bar(id === 'moster' ? this.npc : (this.folk || []).find(f => f.id === id) || { x: I.x + .5, z: I.z + .5, ...(I.bid === 'by4' ? { y: 63 } : {}) }); };
    if (k[0] === '?') { k = k.slice(1); if (!UPP[k] || !this.uppFinns(k)) return null; const I = uppInfo(UPP[k].vem); return { t: `Prata med ${I.n}`, sub: `Vill ha hjälp, ${I.by}`, ...npc(UPP[k].vem) }; }
    const saga = k === SAGA, U = UPP[k], q = this.uppQ(k), M = q && this.uppM(k); if (!M) return null; if (q.st === 2) return { t: `Tillbaka till ${uppInfo(U.vem).n}`, sub: this.duva() ? `${U.n}. Eller skicka brevduvan` : U.n, ...npc(U.vem) };
    const E = this.uppD && this.uppD[k], b = this.uppBas(k, M), N = this.uppN(M), namn = saga ? M.sub || '' : U.steg ? `${U.n}, steg ${(q.s || 0) + 1} av ${U.steg.length}` : U.n, rak = N > 1 ? `${M.txt} (${q.n} av ${N})` : M.txt, pt = (x, z, h = 2.4) => ({ x, z, y: this.t.world.colH(fl(x), fl(z)) + 1 + h });
    switch (M.t) {
      case 'dod': { const e = this.en.filter(e => !e.dead && M.m.includes(e.type)).sort((a, b) => this.dTo(a) - this.dTo(b))[0]; return { t: rak, sub: namn, ...(e ? { x: e.x, z: e.z, y: e.y + e.h + 1 } : {}) }; }
      case 'sak': case 'fanga': case 'tand': { const P = this.uppAt(k, M, b, E || (this.uppC = this.uppC && this.uppC.k === k + this.uppNyckel(k) ? this.uppC : { k: k + this.uppNyckel(k) })); let bd = 1e9, m = null; P.forEach(([x, z], i) => { if (q.tag.includes(i)) return; const o = E && E.l[i] && E.l[i].pr, X = o ? o.x : x, Z = o ? o.z : z, d = Math.hypot(X - p.x, Z - p.z); if (d < bd) { bd = d; m = o ? { x: X, z: Z, y: o.y + (M.t === 'tand' ? 3.2 : 1.8) } : pt(X, Z, 1.8); } }); return { t: rak, sub: namn, ...m }; }
      case 'fisk': return { t: rak, sub: 'Stå stilla vid vattnet och fiska' };
      case 'dyk': case 'parla': { const h = this.djupNara(M.t === 'parla'); return h ? { t: rak, sub: h.lang ? namn : 'Dyk vid bojen', x: h.x, z: h.z, y: SEA + 3 } : { t: rak, sub: namn }; }
      case 'till': return { t: `Brev till ${uppInfo(M.steg[q.n]).n}`, sub: `${U.n}, ${uppInfo(M.steg[q.n]).by}`, ...npc(M.steg[q.n]) };
      case 'prata': return { t: M.txt, sub: `${namn}, ${uppInfo(M.med).by}`, ...npc(M.med) };
      case 'grotta': { const g = GROTTOR.find(g => g.id === M.id), st = this.t.world.fixed.find(f => f.id === M.id); if (this.G && this.G.s.id === M.id) return { t: `Hitta och besegra ${MINI[g.b].name}`, sub: this.G.k & 2 ? 'Dörren är öppen' : this.G.k & 1 ? 'Du har nyckeln' : 'Leta efter nyckeln' }; return { t: M.txt, sub: `Bäst från nivå ${g.L}`, x: g.x + plan(st).inx, z: g.z + 50, y: st.y + 8 }; }
      case 'ring': { const r = E && E.r && E.r[E.i]; return { t: r && E.i ? `Ring ${E.i + 1} av ${E.r.length}, ${Math.max(0, 25 - E.t | 0)} s` : M.txt, sub: r && E.i ? '' : 'Hoppa från bryggan i Molnköping', ...(r ? { x: r.x, z: r.z, y: r.y } : { x: BYAR[3].x + 22, z: BYAR[3].z, y: 66 }) }; }
      case 'forsvar': { const [x, z] = E && E.P ? E.P[0] : [b.x + M.at[0][0], b.z + M.at[0][1]], pr = E ? Math.floor(E.p * 100) : 0; return { t: pr ? `${M.txt}, ${pr} %` : M.txt, sub: pr && Math.hypot(x - p.x, z - p.z) > 13 ? 'För långt bort. Gå tillbaka!' : namn, ...pt(x, z, 4) }; }
      case 'folj': { const f = E && E.f, g = E && E.gar; return { t: g ? `Följ ${M.namn}` : M.txt, sub: g ? `${Math.max(0, Math.round((f.j + 1) * 2.4 + 17))} m kvar` : namn, ...(f ? { x: f.x, z: f.z, y: f.y + 2.6 } : (([x, z]) => pt(x, z))((this.uppV0 = this.uppV0 && this.uppV0.k === k + this.uppNyckel(k) ? this.uppV0 : { k: k + this.uppNyckel(k), S: this.uppStig(b, M, 0) }).S.at(-1))) }; }
      case 'spar': { const e = this.en.find(e => !e.dead && e.plats === `u${k}:${this.uppNyckel(k)}:h`); if (e) return { t: `Besegra ${M.namn}`, sub: namn, x: e.x, z: e.z, y: e.y + e.h + 1 }; const S = E && E.S || (this.uppV0 = this.uppV0 && this.uppV0.k === k + this.uppNyckel(k) ? this.uppV0 : { k: k + this.uppNyckel(k), S: this.uppStig(b, M, 1) }).S, i = Math.min(E ? E.i : 0, S.length - 1); return { t: M.txt, sub: namn, ...pt(S[i][0], S[i][1], 1.2) }; }
      case 'tid': return this.tidGar(k) ? { t: `${M.txt}, ${Math.ceil(E.t)} s`, sub: `Bli inte slagen, då skvalpar det`, ...npc(M.till) } : { t: `Hämta ${M.vara} hos ${uppInfo(U.vem).n}`, sub: namn, ...npc(U.vem) };
    }
    return { t: M.txt, sub: namn, ...(U ? npc(U.vem) : {}) };
  },
};
