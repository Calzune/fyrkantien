// Sådant man gör ihop: peka ut platser på kartan, dela uppdrag, se vem som gjorde vad när jätten föll. Och väntetiden mellan resor.
import { ARENOR } from './world.js';
import { SAGA0, SAGASLUT } from './saga.js';
import { UPP } from './uppdata.js';
import { mig } from './nat.js';
import { play } from './audio.js';
import { input } from './input.js';
import { icon } from './icons.js';
import { iHav } from './havet.js';

const rnd = Math.random, ur = l => l[rnd() * l.length | 0], esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), $ = id => document.getElementById(id), tal = (v, a, b) => typeof v === 'number' && isFinite(v) ? Math.max(a, Math.min(b, v)) : 0;
const el = (t, c, h) => { const e = document.createElement(t); if (t === 'button') e.type = 'button'; if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; };
export const RESTID = { karta: 600, van: 180 }, RESA = 4; // sekunder speltid mellan resorna, och hur länge man står still först
export const minuter = t => t < 55 ? `${Math.max(1, Math.ceil(t))} s` : `${Math.ceil(t / 60)} min`;
// Så många jättar har fallit när man är på steg q i berättelsen
export const jattarForst = q => q >= SAGASLUT ? ARENOR.length : q >= SAGA0 ? 4 + (q - SAGA0 >> 2) : q < 8 ? 0 : (q - 6) >> 1;

export const Ihop = {
  // ---- resor tar en stund, och man får vänta till nästa ----
  resKvar(typ) { const s = this.s, k = typ === 'van' ? 'resV' : 'resK', v = (s[k] || 0) - s.play; if (v > RESTID[typ]) s[k] = 0; return Math.max(0, v > RESTID[typ] ? 0 : v); },
  resBorja(typ, namn, f) {
    const p = this.jag, kvar = this.resKvar(typ); if (p.dead || this.resa) return; if (kvar > 0) { play('no'); this.hud.toast(`Du har nyss rest. Nästa resa går om ${minuter(kvar)}, till dess får du rida.`); return; } if (p.combat > 0) { play('no'); this.hud.toast('Inte mitt i en strid. Vänta tills det är lugnt.'); return; }
    this.resa = { typ, namn, f, t: 0, x: p.x, z: p.z, hp: p.hp, s: 0 }; play('ton0'); this.fx(0, p.x, p.y + .15, p.z, 3.2, '#8fe3ff', RESA); this.hud.resRuta(namn, 0);
  },
  resTick(dt) {
    const r = this.resa, p = this.jag; if (!r) return; if (p.dead || p.hp < r.hp - 1 || Math.hypot(p.x - r.x, p.z - r.z) > 1.3 || this.G !== (r.G ??= this.G)) { this.resa = null; this.hud.resRuta(); if (!p.dead) { play('no'); this.hud.toast('Resan avbröts. Stå still en liten stund.'); } return; }
    r.t += dt; if ((r.s -= dt) < 0) { r.s = .16; const a = rnd() * 6.28; this.burst(p.x + Math.sin(a) * 1.5, p.y + .2, p.z + Math.cos(a) * 1.5, 1, '#8fe3ff', 1, { g: -4, e: 1, w: .4, t: .8 }); } this.hud.resRuta(r.namn, r.t / RESA);
    if (r.t >= RESA) { this.resa = null; this.hud.resRuta(); this.s[r.typ === 'van' ? 'resV' : 'resK'] = this.s.play + RESTID[r.typ]; r.f(); }
  },

  // ---- peka ut på kartan ----
  pekPa(x, z) { // samma ställe en gång till tar bort
    const P = this.pek = this.pek || new Map(), o = P.get(mig); if (o && Math.hypot(o.x - x, o.z - z) < 26) { P.delete(mig); this.natUt(['pm']); play('ui'); return 0; }
    x = Math.round(x); z = Math.round(z); P.set(mig, { x, z, t: this.time, farg: '#ffffff', namn: '' }); this.natUt(['pm', x, z]); play('perfect'); this.s.hints.pek = 1; return 1;
  },
  pekIn(g, m) {
    const P = this.pek = this.pek || new Map(); if (typeof m[1] !== 'number') { P.delete(g.pid); return; } const x = Math.round(tal(m[1], -6e6, 6e6)), z = Math.round(tal(m[2], -6e6, 6e6)), j = this.jag, d = Math.hypot(x - j.x, z - j.z); if (P.get(g.pid) && this.time - P.get(g.pid).t < .4) return;
    P.set(g.pid, { x, z, t: this.time, farg: g.farg, namn: g.namn }); play('perfect'); this.hud.toast(`${g.namn} pekar ut en plats${this.borta(j) ? '' : `, ${d > 950 ? (d / 1000).toFixed(1).replace('.', ',') + ' km' : Math.round(d / 5) * 5 + ' m'} bort`}.`); if (this.hud.panel === 'karta') this.hud.drawMap();
  },
  pekTick() { const P = this.pek, j = this.jag; if (!P || !P.size) return; for (const [k, o] of P) if (this.time - o.t > 600 || k !== mig && this.nat && !this.vanner.has(k) || !this.G && !this.borta(j) && this.time - o.t > 2 && Math.hypot(o.x - j.x, o.z - j.z) < 9) { P.delete(k); if (this.time - o.t < 600) play('ui'); } },
  pekFyr(W) { if (this.pek) for (const [k, o] of this.pek) W.push(['pek' + k, o.x + .5, o.z + .5, o.farg, 1, 85]); },

  // ---- vem gjorde vad mot jätten? Var och en räknar sitt, och skickar det när jätten faller ----
  mat(e) { if (!this.mt || this.mt.id !== e.nid) this.mt = { id: e.nid, d: 0, u: 0, sv: 0, tg: 0 }; return this.mt; },
  matD(e, d) { if (this.nat && this.p === this.jag) this.mat(e).d += Math.max(0, Math.min(d, e.hp + d)); },
  matE(k, n = 1) { if (this.nat && this.havB) { this.mat(this.havB)[k] += n; return; } const e = this.bossNu(); if (this.nat && e && !this.boss?.sleep && this.boss && !this.boss.mini) this.mat(this.boss)[k] += n; },
  matSlut(e) {
    if (!this.nat || !this.vanner.size || Math.hypot(this.jag.x - e.x, this.jag.z - e.z) > 110) return; const m = this.mat(e); this.mt = null; const U = [Math.round(m.d), m.u, m.sv, Math.round(m.tg)]; this.natUt(['ri', e.nid, ...U]); const B = this.matB = { id: e.nid, namn: e.T.name, r: new Map([[mig, U]]) }, F = this.matF; if (F && F.id === e.nid) for (const [k, v] of F.r) B.r.set(k, v); this.matF = null; this.later(3.6, () => { if (this.matB === B && B.r.size > 1) this.hud.resultat(B); B.ute = 1; });
  },
  matIn(g, m) { const U = m.slice(2, 6).map(v => tal(v, 0, 1e9)), B = this.matB; if (U.length < 4) return; if (B && B.id === m[1]) { const ny = !B.r.has(g.pid); B.r.set(g.pid, U); if (ny && B.ute) this.hud.resultat(B); return; } if (!this.matF || this.matF.id !== m[1]) this.matF = { id: m[1], r: new Map() }; this.matF.r.set(g.pid, U); },

  // ---- dela uppdrag ----
  delaUpp(k) { const s = this.s, q = s.upp[k]; if (!this.nat || !this.vanner.size) return; this.natUt(k === '!huvud' ? ['de', '!', s.quest, s.qn] : ['de', k, q && q.s || 0]); play('talk'); this.hud.toast('Frågan är skickad.'); },
  delaIn(g, m) {
    const s = this.s, k = m[1], n = Math.round(tal(m[2], 0, 200)); let t, sub; if (k === '!') { if (n > SAGASLUT || n <= s.quest) { this.natTill(g.pid, ['ds', k, n > SAGASLUT ? 3 : 2]); return; } const J = jattarForst(n) - jattarForst(s.quest); t = 'Berättelsen'; sub = J > 0 ? `Du hoppar fram ${J === 1 ? 'en jätte' : J + ' jättar'}` : 'Du hoppar fram till samma steg'; }
    else { if (!Object.hasOwn(UPP, String(k))) return; const q = s.upp[k], U = UPP[k]; if (q && (q.st > 1 || (q.s || 0) >= n)) { this.natTill(g.pid, ['ds', k, q.st === 3 ? 3 : 2]); if (q.st === 1) { s.folj = k; this.hud.quest(this); } return; } if (n >= (U.steg ? U.steg.length : 1)) return; t = U.n; sub = `Bäst från nivå ${U.L}`; }
    this.delat = this.delat || new Map(); this.delat.set(k, { k, n, qn: Math.round(tal(m[3], 0, 99)), pid: g.pid, namn: g.namn, t, sub }); play('rare'); this.hud.delFraga(this.delat.get(k));
  },
  delaTa(D, ja) {
    this.delat.delete(D.k); this.hud.delBort(); if (!ja) { play('ui'); this.natTill(D.pid, ['ds', D.k, 0]); return; } const s = this.s; if (D.k === '!') { if (D.n > s.quest) this.berHopp(D.n, D.qn); }
    else { if (!s.upp[D.k]) this.uppStart(D.k, D.namn); const q = s.upp[D.k]; if (q.st === 1 && D.n > (q.s || 0)) { this.uppBort(D.k); q.s = D.n; q.n = 0; q.tag = []; } s.folj = D.k; this.hud.quest(this, 1); this.persist(); } this.natTill(D.pid, ['ds', D.k, 1]);
  },
  delaSvar(g, m) { const n = m[1] === '!' ? 'berättelsen' : Object.hasOwn(UPP, String(m[1])) ? UPP[m[1]].n : 0; if (n) this.hud.toast([`${g.namn} avstår från ${n}.`, `${g.namn} följer med på ${n}!`, `${g.namn} är redan där.`, `${g.namn} har redan gjort det.`][m[2]] || ''); },
  // Fram i berättelsen till steget q. Jättarna man hoppar över ger sina skatter första gången man fäller dem ändå
  berHopp(q, qn = 0) {
    const s = this.s; if (!(q > s.quest)) return; q = Math.min(q, SAGASLUT); s.ikapp = s.ikapp || []; for (const a of ARENOR.slice(0, jattarForst(q))) if (!s.klar.includes(a.boss)) { s.klar.push(a.boss); s.ikapp.push(a.boss); } if (s.klar.includes('gammelrot')) s.boss = 1; if (s.klar.includes('runde')) s.varld = Math.max(2, s.varld);
    if (q > 1 && !s.fox) { s.fox = true; if (!s.pets.includes('rav')) s.pets.push('rav'); s.pet = s.pet || 'rav'; const p = this.jag; Object.assign(this.pet, { x: p.x + 1, z: p.z, y: p.y, on: true }); this.petProp.off = 1; } if (this.uppM('!saga')) this.uppBort('!saga'); s.quest = q; s.qn = qn; s.sq = null; this.recalc(); play('level'); this.hud.quest(this, 1); this.persist();
  },
};

const TITLAR = [ // [vad, etikett, enhet, kommentarer]
  [0, 'Mest skada', v => v, ['Jätten nämnde dig vid namn.', 'Någon har sovit gott och ätit frukost.', 'De andra hejade också, på sitt sätt.', 'Vapnet vill ha semester.']],
  [1, 'Flest räddningar', v => v === 1 ? 'en gång' : v + ' gånger', ['Borde ha en egen ambulans.', 'Plåster på väg till alla.', 'Lyfter kompisar i stället för vikter.', 'Säger ”upp med dig” i sömnen.']],
  [2, 'Flest svimningar', v => v === 1 ? 'en gång' : v + ' gånger', ['Provlåg golvet noga.', 'Det var skönt i skuggan.', 'Kollade om gräset är mjukt. Det var det.', 'Räknas som avancerad vila.']],
  [3, 'Tog mest stryk', v => v + ' skada', ['Stod exakt där det small.', 'Modig, eller långsam. Vi säger modig.', 'Mötte alla slag personligen.', 'Någon måste ju känna efter.']],
];
export const IhopHud = {
  resRuta(namn, t) { const e = $('resruta'); if (namn === undefined) { e.hidden = true; return; } e.hidden = false; if (e.dataset.n !== namn) { e.dataset.n = namn; e.firstChild.textContent = `Reser till ${namn}`; } e.querySelector('u').style.transform = `scaleX(${Math.min(1, t).toFixed(3)})`; },
  // Pilar mot utpekade platser, så länge de inte syns
  pekPilar(g, j) {
    const P = this.pekP || (this.pekP = [0, 1, 2, 3].map(() => { const e = el('div', 'vpil flagga', '<i></i><b></b>'); this.vt[0].e.parentNode.append(e); return { e, i: e.firstChild, b: e.lastChild }; })); let n = 0;
    if (!this.panel && g.pek && !g.G && !g.djup(j)) for (const o of g.pek.values()) { if (n > 3) break; if (iHav(o.z) !== iHav(j.z)) continue; const D = Math.hypot(o.x - j.x, o.z - j.z), q = P[n++], a = g.yaw + Math.PI - Math.atan2(o.x - j.x, o.z - j.z), s = Math.sin(a), c = -Math.cos(a), W = innerWidth, H = innerHeight, t = `${o.namn ? o.namn + (/[sxz]$/i.test(o.namn) ? '' : 's') + ' plats ' : 'Din plats '}${D > 999 ? (D / 1000).toFixed(1).replace('.', ',') + ' km' : Math.round(D) + ' m'}`;
      if (q.t !== t || q.f !== o.farg) { q.t = t; q.f = o.farg; q.b.textContent = t; q.e.style.setProperty('--f', o.farg); } q.e.style.transform = `translate(${(W / 2 + s * W * .2) | 0}px,${(H * .45 + c * H * .23) | 0}px) translate(-50%,-50%)`; q.i.style.transform = `rotate(${a.toFixed(2)}rad)`; if (!q.on) { q.on = 1; q.e.classList.add('on'); } }
    for (; n < 4; n++) if (P[n].on) { P[n].on = 0; P[n].e.classList.remove('on'); }
  },
  pekKarta(x, at) { // flaggorna på den stora kartan
    const g = this.g, P = g.pek; if (P) for (const o of P.values()) { const [a, b] = at(o.x, o.z); x.fillStyle = '#1d2028'; x.fillRect(a - 3, b - 30, 6, 33); x.fillRect(a - 3, b - 32, 26, 19); x.fillStyle = '#f0e2b8'; x.fillRect(a - 1, b - 28, 2, 29); x.fillStyle = o.farg; x.fillRect(a + 1, b - 30, 20, 15); x.font = '17px "Jersey 15",monospace'; x.textAlign = 'center'; x.lineWidth = 4; x.strokeStyle = '#1d2028'; const t = o.namn || 'Din plats'; x.strokeText(t, a, b + 18); x.fillStyle = '#fff'; x.fillText(t, a, b + 18); }
    if (!g.s.hints.pek) { const t = g.nat ? 'Håll in på kartan för att peka ut en plats för de andra' : 'Håll in på kartan för att peka ut en plats'; x.font = '18px "Jersey 15",monospace'; x.textAlign = 'left'; const w = x.measureText(t).width, H = this.kc.getBoundingClientRect().height; x.fillStyle = '#1d2028d0'; x.fillRect(10, H - 40, w + 20, 30); x.fillStyle = '#ffe3a8'; x.fillText(t, 20, H - 19); }
  },
  kartPeka(e) { const c = this.kc.getBoundingClientRect(), k = this.kz0, X = this.kx + (e.clientX - c.left - c.width / 2) / k, Z = this.kz + (e.clientY - c.top - c.height / 2) / k; this.g.pekPa(X, Z); if (navigator.vibrate) try { navigator.vibrate(25); } catch (_) { /* går bra ändå */ } this.resV = null; this.drawMap(); this.resval(); },

  // ---- resultatet ----
  resultat(B) {
    const g = this.g, e = $('resultat'), R = [...B.r].map(([k, v]) => ({ v, namn: k === mig ? this.mittNamn || 'Du' : g.vanner.get(k)?.namn, farg: k === mig ? '#ffffff' : g.vanner.get(k)?.farg })).filter(q => q.namn).sort((a, b) => b.v[0] - a.v[0]), tot = R.reduce((a, q) => a + q.v[0], 0) || 1; if (R.length < 2) return; e.replaceChildren(el('h3', '', `Så gick det mot ${esc(B.namn)}`));
    for (const q of R) { const r = el('div', 'resrad', `<b style="color:${q.farg}">${esc(q.namn)}</b><i><u style="transform:scaleX(${(q.v[0] / R[0].v[0] || 0).toFixed(2)});background:${q.farg}"></u></i><span>${Math.round(q.v[0] / tot * 100)} %</span>`); e.append(r); }
    const T = []; for (const [k, t, f, K] of TITLAR) { const b = R.reduce((a, q) => q.v[k] > a.v[k] ? q : a, R[0]); if (!b.v[k] || k === 3 && T.length > 2) continue; if (!k) { T.push(`<p><b>${t}</b> ${esc(b.namn)}. ${ur(K)}</p>`); continue; } if (R.filter(q => q.v[k] === b.v[k]).length > 1) continue; T.push(`<p><b>${t}</b> ${esc(b.namn)}, ${f(b.v[k])}. ${ur(K)}</p>`); } if (!R.some(q => q.v[2])) T.push('<p><b>Ingen svimmade.</b> Jätten är besviken.</p>');
    const D = el('div', 'restitlar', T.slice(0, 4).join('')); e.append(D); e.hidden = false; play('level'); clearTimeout(this.resTm); const bort = () => { e.hidden = true; clearTimeout(this.resTm); }; this.resTm = setTimeout(bort, 13000); e.onpointerdown = ev => { ev.preventDefault(); ev.stopPropagation(); bort(); };
  },

  // ---- delade uppdrag ----
  delFraga(D) { const e = $('fraga'); e.innerHTML = `<img src="${icon('van')}" alt=""><div><b>${esc(D.namn)}: häng med på ${esc(D.t)}?</b><span>${esc(D.sub)}${input.touch ? '' : '. Svara under Uppdrag, J'}</span></div>`; const b = (t, ja, c) => { const k = el('button', c); k.textContent = t; k.onpointerdown = ev => { ev.preventDefault(); ev.stopPropagation(); this.g.delaTa(D, ja); }; return k; }; e.append(b('Ja', 1, 'bra'), b('Nej', 0, '')); e.hidden = false; clearTimeout(this.frT); this.frT = setTimeout(() => this.delBort(), 25000); },
  delBort() { $('fraga').hidden = true; clearTimeout(this.frT); if (this.panel === 'upp') this.drawUpp(); },
  delaPanel() { // efter att uppdragslistan har ritats
    const g = this.g, D = $('upp-info'), L = $('upp-lista'), k = this.uppV, q = g.s.upp[k]; if (g.delat && g.delat.size) { const T = [el('h3', '', 'Delat med dig')]; for (const d of g.delat.values()) { const r = el('div', 'uppkort delat', `<b>${esc(d.t)}</b><span>${esc(d.namn)} vill ha med dig</span>`), K = el('div', 'knappar'); for (const [t, ja, c] of [['Ja', 1, 'bra'], ['Nej', 0, '']]) { const b = el('button', c); b.textContent = t; b.onclick = () => { g.delaTa(d, ja); this.drawUpp(); }; K.append(b); } r.append(K); T.push(r); } L.prepend(...T); }
    if (!g.nat || !g.vanner.size || !(k === '!huvud' || q && q.st === 1)) return; const b = el('button', ''); b.textContent = 'Dela'; b.onclick = () => { g.delaUpp(k); b.disabled = true; b.textContent = 'Skickat'; }; const K = D.querySelector('.knappar'); if (K) K.append(b); else { const d = el('div', 'knappar'); d.append(b); D.append(d); }
  },
};
