// Smedjan: ädelstenar, vapen som växer och två legendariska vapen som blir ett. Game får reglerna, Hud får rutorna.
import { propGeo } from './models.js';
import { weaponGeo } from './vapen.js';
import { icon, itemIcon } from './icons.js';
import { play } from './audio.js';
import { STEN, SLIP, VAXP, VAXF, VAXSAG, KRAFT, UNIK, ELEM } from './unika.js';
import { KIND, KIND2, AFF, FORM, SLOTS, affText, colOf, halMax, halPris, stenText, kanVapen, RARC } from './items.js';
import { RUM } from './vaska.js';
const rnd = Math.random, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), tal = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
const EL = ['eld', 'is', 'blixt', 'gift'], VMUL = [1.36, 1.55, 1.72, 1.9, 2.1, 2.45], VNAMN = ['Smulan', 'Krumelur', 'Gullan', 'Plutten', 'Tuva', 'Hugo', 'Bettan', 'Knatten', 'Majken', 'Sluggo', 'Putte', 'Greta'], VLOOK = ['tra', 'jarn', 'bla', 'guld', 'runa', 'ur'], VRAR = [2, 2, 3, 3, 4, 5];
const VKRAFT = ['aska', 'svart', 'eko', 'stjarn', 'klot', 'virvel', 'sol', 'frost', 'magma', 'spok', 'fisk', 'box', 'rotter', 'fyrv'];
export const stenIkon = (k, g) => icon('sten', STEN[k][1], '#ffffff'), stenNamn = (k, g) => `${SLIP[g]} ${STEN[k][0].toLowerCase()}`;
export const vaxVantar = it => !!it.vax && it.vax.s < 5 && it.vax.p >= VAXP[it.vax.s];
export const stenTillbaka = (s, it, d = 1) => { for (const [k, g] of it.st || []) { const L = s.sten[k] || (s.sten[k] = [0, 0, 0, 0, 0, 0]); L[g] = Math.max(0, L[g] + d); } };

export const Smedja = {
  // ---- ädelstenar ----
  dropS(x, y, z, k, g) { const ks = Object.keys(STEN), q = k || ks[rnd() * ks.length | 0], L = this.s.level, u = rnd(), v = g ?? (L > 34 && u < .06 ? 3 : L > 22 && u < .18 ? 2 : L > 10 && u < .38 ? 1 : 0), a = rnd() * 6.28, m = this.mesh(propGeo.juvel(STEN[q][1]), x, y, z); m.scale.setScalar(.75 + v * .12); this.loot.push({ k: 'sten', kk: q, g: v, n: 1, m, x, y, z, vx: Math.cos(a) * 3, vy: 7, vz: Math.sin(a) * 3, t: 0 }); },
  stenIn(k, g, n = 1) { const s = this.s, L = s.sten[k] || (s.sten[k] = [0, 0, 0, 0, 0, 0]); L[g] += n; play('rare'); this.hud.gotX(stenNamn(k, g), stenText([k, g]), STEN[k][1], 'sten'); if (!s.sett.sten) { s.sett.sten = 1; this.hud.toast('Ädelstenar sätter du i hål i din utrustning. Öppna ryggsäcken, välj en sak och tryck på Stenar.'); } this.persist(); },
  // ---- vapnet som växer ----
  vaxNy(kind) { const s = this.s, n = VNAMN[rnd() * VNAMN.length | 0], it = { id: Date.now() % 1e9 + (rnd() * 1e6 | 0), slot: 'vapen', r: 2, L: s.level, up: 0, aff: [], kind, v: rnd() * 3 | 0, look: 'tra', las: 1, name: n, vax: { n, p: 0, s: 0 } }; this.vaxForm(it); return it; },
  vaxForm(it) { const v = it.vax, k = v.s; it.r = VRAR[k]; it.atk = Math.round((5 + 2.3 * it.L) * VMUL[k]); it.name = v.n; const e = it.aff.find(a => EL.includes(a[0])); it.look = e && k > 1 ? e[0] : VLOOK[k]; },
  vaxNiva() { const s = this.s; for (const it of [s.eq.vapen, ...s.bag]) if (it && it.vax && (it.L !== s.level || !it.atk)) { it.L = s.level; this.vaxForm(it); } },
  vaxPo(n) { const it = this.s.eq.vapen; if (!it || !it.vax) return; const v = it.vax, f = vaxVantar(it); if (v.s < 5) v.p += n; if (!f && vaxVantar(it)) { play('legend'); const p = this.jag; this.fx(0, p.x, p.y + .2, p.z, 5, '#ffe27a', .7); this.vaxSag('lar'); this.hud.banner(`${v.n} växer!`, 'Välj vad det ska lära sig i ryggsäcken.'); this.hud.nyttVal?.(); } else if (rnd() < (n > 30 ? 1 : .012)) this.vaxSag(n > 30 ? 'jatte' : 'dod'); },
  vaxSag(k) { const it = this.s.eq.vapen; if (!it || !it.vax || this.vsT0 > this.time) return; this.vsT0 = this.time + 25; const L = VAXSAG[k]; play('talk'); this.hud.toast(`${it.vax.n}: ”${L[rnd() * L.length | 0]}”`); },
  // Tre saker att välja mellan. De ligger kvar tills du har valt.
  vaxVal(it) {
    const v = it.vax; if (v.val && v.vs === v.s) return v.val; const L = it.L, r = VRAR[v.s + 1]; v.vs = v.s;
    if (v.s === 4) { const K = [...VKRAFT].sort(() => rnd() - .5); v.val = K.slice(0, 3).map(k => ['!', k]); }
    else { const har = new Set(it.aff.map(a => a[0])), el = it.aff.some(a => EL.includes(a[0])), P = Object.keys(AFF).filter(k => (!AFF[k][2] || AFF[k][2].includes('vapen')) && !har.has(k) && !(el && EL.includes(k))).sort(() => rnd() - .5), val = P.slice(0, 3); if (!el && v.s < 2 && !val.some(k => EL.includes(k))) val[0] = EL[rnd() * 4 | 0]; v.val = val.map(k => [k, Math.round(AFF[k][1](L, r) * 1.25)]); }
    this.persist(); return v.val;
  },
  vaxValj(it, i) { const v = it.vax, q = this.vaxVal(it)[i]; if (!q || !vaxVantar(it)) return; if (q[0] === '!') it.k = q[1]; else it.aff.push(q); v.s++; delete v.val; delete v.vs; this.vaxForm(it); this.recalc(); if (this.s.eq.vapen === it) this.redress(); play('level'); this.hud.toast(v.s > 4 ? `${v.n} är fullvuxen och säger sig vara stolt över dig.` : `${v.n} är nu ${VAXF[v.s]}.`); this.persist(); },
  // ---- två blir ett ----
  smidPris(a, b) { const L = Math.max(a.L, b.L); return [1200 + L * 140, 80 + L * 12]; },
  kanSmida(a, b) { return a !== b && a.slot === 'vapen' && b.slot === 'vapen' && a.k && b.k && !a.k2 && !b.k2 && !b.vax && a.k !== b.k && a.r > 3 && b.r > 3; },
  smidIhop(a, b) {
    const s = this.s, [g, k] = this.smidPris(a, b); if (!this.kanSmida(a, b) || s.gold < g || s.scrap < k || !s.bag.includes(b)) return false; s.gold -= g; s.scrap -= k; s.bag.splice(s.bag.indexOf(b), 1); stenTillbaka(s, b); for (const q in b.bk || {}) s.blk[q] += b.bk[q];
    a.k2 = b.k; a.n2 = b.name; a.L = Math.max(a.L, b.L); a.atk = Math.round(Math.max(a.atk, b.atk) * 1.06); a.r = Math.max(a.r, b.r); a.las = 1; const own = new Set(a.aff.map(q => q[0])), el = a.aff.some(q => EL.includes(q[0])), x = b.aff.filter(q => !own.has(q[0]) && !(el && EL.includes(q[0]))).sort((p, q) => q[1] - p[1])[0]; if (x && a.aff.length < 6) a.aff.push(x); this.recalc(); this.redress(); play('legend'); play('boom'); this.persist(); return true;
  },
};

// Rutorna i ryggsäcken. D är informationsrutan, it saken som är vald.
const knapp = (t, f, c = '', off) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = t; b.className = c; b.disabled = !!off; b.onclick = f; return b; };
export const SmedjaUI = {
  halRad(it) { const m = halMax(it), h = it.hal || 0; if (!m) return ''; let u = ''; for (let i = 0; i < m; i++) { const q = (it.st || [])[i]; u += q ? `<i style="--c:${STEN[q[0]][1]}"><img src="${stenIkon(q[0], q[1])}" alt=""></i>` : i < h ? '<i></i>' : '<i class="las"></i>'; } return `<div class="halrad">${u}${(it.st || []).length ? `<span>${it.st.map(stenText).join(', ')}</span>` : `<span>${h ? 'Tomt hål för en ädelsten' : 'Smeden kan borra hål för ädelstenar'}</span>`}</div>`; },
  vySten(D, it) {
    const g = this.g, s = g.s, rit = () => this.drawBag(), m = halMax(it), h = it.hal || 0, st = it.st || (it.st = []); D.innerHTML = `<h3 style="color:${colOf(it)}">${esc(it.name)}</h3>${this.halRad(it)}<div class="stenlista"></div><div class="fast"></div>`; const L = D.querySelector('.stenlista'), F = D.querySelector('.fast');
    if (st.length) { const r = document.createElement('div'); r.className = 'knappar'; st.forEach((q, i) => r.append(knapp(`Ta ur ${stenNamn(q[0], q[1]).toLowerCase()}`, () => { st.splice(i, 1); (s.sten[q[0]] = s.sten[q[0]] || [0, 0, 0, 0, 0, 0])[q[1]]++; play('kross'); g.recalc(); g.persist(); rit(); }))); L.append(r); }
    if (h < m) { const [a, b] = halPris(it); const r = document.createElement('div'); r.className = 'knappar'; r.append(knapp(`Borra hål (${a} skrot, ${tal(b)} mynt)`, () => { s.scrap -= a; s.gold -= b; it.hal = h + 1; play('level'); g.persist(); rit(); }, 'bra', s.scrap < a || s.gold < b)); L.append(r); }
    let n = 0; for (const k in STEN) for (let q = 5; q >= 0; q--) { const c = (s.sten[k] || [])[q] || 0; if (!c) continue; n++; const r = document.createElement('div'); r.className = 'stenrad'; r.innerHTML = `<img src="${stenIkon(k, q)}" alt=""><span><b>${stenNamn(k, q)} <em>${c}</em></b>${stenText([k, q])}</span>`; r.append(knapp('Sätt i', () => { s.sten[k][q]--; st.push([k, q]); it.st = st; play('chest'); g.recalc(); g.persist(); rit(); }, 'bra', st.length >= h)); if (q < 5) r.append(knapp('3 till 1', () => { s.sten[k][q] -= 3; s.sten[k][q + 1]++; play('rare'); g.persist(); rit(); }, '', c < 3)); L.append(r); }
    if (!n) L.insertAdjacentHTML('beforeend', '<p>Du har inga lösa ädelstenar. De faller från mästare, kistor, läger och jättar. Tre lika blir en finare.</p>'); if (!st.length) delete it.st; F.append(knapp('Tillbaka', () => { this.vsub = null; play('ui'); rit(); }));
  },
  vyVax(D, it) {
    const g = this.g, V = g.vaxVal(it); D.innerHTML = `<h3 style="color:${colOf(it)}">${esc(it.vax.n)} vill lära sig något</h3><p>${it.vax.s === 4 ? 'Det här är det sista och största. Välj en kraft.' : 'Välj en av tre. Det går inte att ångra.'}</p><div class="knappar stapel"></div><div class="fast"></div>`; const K = D.querySelector('.knappar');
    V.forEach((q, i) => K.append(knapp(esc(q[0] === '!' ? KRAFT[q[1]] : affText(q)), () => { g.vaxValj(it, i); this.vsub = null; this.drawBag(); }, 'bra'))); D.querySelector('.fast').append(knapp('Vänta', () => { this.vsub = null; play('ui'); this.drawBag(); }));
  },
  vySmid(D, it) {
    const g = this.g, s = g.s, L = s.bag.filter(b => g.kanSmida(it, b)); D.innerHTML = `<h3 style="color:${colOf(it)}">Smid ihop</h3><p>${esc(it.name)} får kraften från ett legendariskt vapen till. Det andra vapnet smälter ner. Dess stenar och klossar får du tillbaka.</p><div class="knappar stapel"></div><div class="fast"></div>`; const K = D.querySelector('.knappar');
    for (const b of L.slice(0, 12)) { const [a, c] = g.smidPris(it, b); K.append(knapp(`<b>${esc(b.name)}</b><small>${esc(KRAFT[b.k])}</small><small>${tal(a)} mynt, ${c} skrot${b.las ? '. Låst, lås upp först' : ''}</small>`, () => { if (g.smidIhop(it, b)) { this.vsub = null; this.toast(`${it.name} har två krafter nu.`); this.drawBag(); } }, '', b.las || s.gold < a || s.scrap < c)); }
    if (!L.length) K.innerHTML = '<p>Du har inget annat legendariskt vapen med en annan kraft i väskan. Alla sorter duger, även andra klassers.</p>'; D.querySelector('.fast').append(knapp('Tillbaka', () => { this.vsub = null; play('ui'); this.drawBag(); }));
  },
  vyVaxKop(D) { // hos smeden
    const g = this.g, s = g.s, pr = 1500 + s.level * 120; D.innerHTML = `<h3>Ett vapen som växer</h3><p>Smeden har ett i en låda under disken. Det äter det du fäller och lär sig fem saker, som du väljer. Det blir lika starkt som du, hela tiden. Och det pratar.</p><div class="knappar stapel"></div><div class="fast"></div>`; const K = D.querySelector('.knappar');
    for (const k of [KIND[s.cls], KIND2[s.cls]]) K.append(knapp(`<b>Växande ${esc(FORM[k][1])}</b><small>${tal(pr)} mynt</small>`, () => { s.gold -= pr; const it = g.vaxNy(k); g.give(it, 1); this.vsub = null; play('legend'); this.toast(`${it.vax.n} hälsar. Ta på det så börjar det växa.`); this.drawBag(); }, 'bra', s.gold < pr || s.bag.length >= RUM)); D.querySelector('.fast').append(knapp('Tillbaka', () => { this.vsub = null; play('ui'); this.drawBag(); }));
  },
};
