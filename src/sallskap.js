// Sällskap: figurer som bara spelas ihop. Allt man lär sig läggs i en gemensam burk, så alla är på samma nivå.
// Burken är en räknare per medlem (c) och en lista med sådant som bara räknas en gång (q). Varje tal kan bara växa,
// så det gör inget om ett meddelande kommer två gånger, i fel ordning eller en vecka senare.
import { xpNeed, makeItem, score, SLOTS, CLASS } from './items.js';
import { mig, MAXV, salKod } from './nat.js';
import { ren } from './kompis.js';
import { fmIds } from './formagor.js';
import { jattarForst } from './ihop.js';
import { HEM, kopiera } from './vanner.js';
import { qr } from './qr.js';
import { play } from './audio.js';
import { input } from './input.js';

export const EFTER5 = 5, TAKT = .75, IKAPP = 2.5, FLER = [1, 1.6, 1.8, 2]; // så många nivåer efter man får vara, farten mot solo, och hur fort man hinner ikapp
const S = [0]; export const tillNiva = L => { while (S.length < L) S.push(S.at(-1) + xpNeed(S.length)); return S[L - 1]; }; // all erfarenhet som krävs för en nivå
export const franTot = t => { let L = 1; while (L < 400 && t >= tillNiva(L + 1)) L++; return { L, xp: Math.round(t - tillNiva(L)) }; }, minTot = s => tillNiva(s.level) + s.xp;
const summa = o => { let n = 0; for (const k in o) n += o[k]; return n; }; export const lagTot = q => summa(q.c) + summa(q.q);
const TAK = 200; // så många nummer får ett sällskap ha använt genom åren
const rensaMed = q => { const sist = new Map(); for (const [k, v] of Object.entries(q.med)) { const o = sist.get(v.n); if (!o || k === q.mig || o !== q.mig && v.t > q.med[o].t) sist.set(v.n, k); } const kvar = [...sist.values()].sort((a, b) => q.med[b].t - q.med[a].t).slice(0, 8); for (const k in q.med) if (k !== q.mig && !kvar.includes(k)) delete q.med[k]; }; // samma namn står bara en gång
const ID = /^[a-z0-9]{6}$/, NYCK = /^[sul][\w-]{1,22}$/, tal = v => typeof v === 'number' && isFinite(v) ? Math.max(0, Math.min(2e9, Math.round(v))) : 0, nyId = () => (Math.random().toString(36).slice(2) + 'aaaaaa').slice(0, 6);
const A = 'kantiga vilda hungriga modiga sömniga skramliga hemliga glada envisa vilsna livsfarliga oförstörbara'.split(' '), B = 'korvarna baggarna klossarna grisarna trollen kottarna gurkorna vafflorna tofflorna piraterna sniglarna pannkakorna'.split(' '), ur = l => l[Math.random() * l.length | 0];
export const salNamn = () => `De ${ur(A)} ${ur(B)}`;
export const nySal = (kod, n = '') => ({ kod, n, mig: nyId(), c: {}, q: {}, med: {} });

export const Sallskap = {
  salMed() { return !!(this.nat && this.vanner.size); }, // är någon mer från sällskapet inne?
  // k: d ett monster och b en jätte (bara den som äger dem räknar), n någon annan räknar, h en händelse (den som var först i rummet räknar), inget något bara jag gjorde, annars en nyckel som räknas en gång
  salXp(n, k) {
    const q = this.s.sal; n = Math.round(n * TAKT); if (k === 'n' || !(n > 0)) return; if (!this.salMed()) { this.salTyst(); return; }
    const j = this.jag, V = [...this.vanner.values()], nara = V.filter(g => g.sett && Math.hypot(g.x - j.x, g.z - j.z) < 170); if (k === 'h' && nara.some(g => this.fore(g.pid, mig))) return;
    if (k && k.length > 1) { if (q.q[k] || !NYCK.test(k)) return; q.q[k] = n; this.natUt(['gq', k, n]); this.salVax(n); return; }
    if (k !== 'b' && k !== 'h') n = Math.ceil(n / FLER[Math.min(3, V.length)]); // fler hinner fälla fler, ihop eller var för sig, men nivåerna ska komma lika lugnt ändå
    q.c[q.mig] = (q.c[q.mig] || 0) + n; this.salUt = 1; this.salVax(n);
  },
  salVax(d) { const s = this.s, T = lagTot(s.sal), t = minTot(s); if (t < T) this.xpEgen(Math.max(1, Math.round(Math.min(T - t, d * IKAPP)))); },
  salTyst() { if (this.time < (this.salTT || 0)) return; this.salTT = this.time + 45; this.hud.toast('Du är ensam nu, så erfarenheten räknas inte.'); },
  salHela() { const s = this.s, q = s.sal; q.med[q.mig] = { n: this.mittNamn || CLASS[s.cls].name, cls: s.cls, L: s.level, t: Date.now() }; rensaMed(q); return ['gs', { k: q.kod, n: q.n, i: q.mig, c: q.c, q: q.q, m: q.med, u: s.quest, qn: s.qn }]; },
  salIn(g, m) { // hela burken från en kompis: första gången är det sådant man har missat, sedan sådant som tappats på vägen
    const q = this.s.sal, a = m[1]; if (!q || !a || typeof a !== 'object' || a.k !== q.kod) return; const T0 = lagTot(q), forst = !g.salS; g.salS = 1; g.quest = tal(a.u); g.qn = tal(a.qn); if (!q.n && a.n) q.n = ren(a.n, 26);
    if (a.i === q.mig && mig > g.pid) q.mig = nyId(); g.sid = a.i; let n = 0;
    if (a.c && typeof a.c === 'object') for (const k in a.c) if (ID.test(k) && ++n < TAK) q.c[k] = Math.max(q.c[k] || 0, tal(a.c[k])); n = 0; if (a.q && typeof a.q === 'object') for (const k in a.q) if (NYCK.test(k) && ++n < 500) q.q[k] = Math.max(q.q[k] || 0, tal(a.q[k]));
    n = 0; if (a.m && typeof a.m === 'object') for (const k in a.m) { const v = a.m[k], e = q.med[k]; if (ID.test(k) && ++n < 24 && v && typeof v === 'object' && Object.hasOwn(CLASS, String(v.cls)) && (!e || tal2(v.t) > e.t)) q.med[k] = { n: ren(v.n, 14), cls: v.cls, L: Math.max(1, Math.min(400, tal(v.L))), t: tal2(v.t) }; } rensaMed(q);
    const d = lagTot(q) - T0; if (forst) this.salIkT = this.time + 1.4; else if (d > 0) this.salVax(d); this.hud.natRita();
  },
  salBit(g, m) { const q = this.s.sal, [t, k, v0] = m, v = tal(v0); if (!q || !g.salS || typeof k !== 'string') return; const o = t === 'gx' ? ID.test(k) && q.c : NYCK.test(k) && q.q, d = o ? v - (o[k] || 0) : 0; if (d > 0) { o[k] = v; this.salVax(d); } },
  salTick(dt) {
    const q = this.s.sal; if ((this.salT5 = (this.salT5 || 0) - dt) < 0) { this.salT5 = .5; if (this.salUt) { this.salUt = 0; this.natUt(['gx', q.mig, q.c[q.mig] || 0]); } if (this.nat) for (const g of this.vanner.values()) if (!g.salS && (g.salF = (g.salF ?? .4) - .5) < 0) { g.salF = 2.5; this.natTill(g.pid, ['gs?']); } } // den som laddade om hann kanske aldrig försvinna hos de andra
    if ((this.salT20 = (this.salT20 || 20) - dt) < 0) { this.salT20 = 20; if (this.salMed()) this.natUt(this.salHela()); } if (this.salIkT && this.time > this.salIkT) { this.salIkT = 0; this.salIkapp(); }
  },
  // Den som har varit borta lyfts till fem nivåer under de andra, och går sedan fortare tills alla är jämna
  salIkapp() {
    const s = this.s, T = lagTot(s.sal), t = minTot(s), L0 = s.level, L = franTot(T).L, mal = Math.max(1, L - EFTER5); if (t >= T) return; let fram = null; for (const g of this.vanner.values()) if (g.salS && g.quest > s.quest && (!fram || g.quest > fram.quest)) fram = g; const hopp = fram && jattarForst(fram.quest) > jattarForst(s.quest) || fram && fram.quest > 4 && s.quest < 4;
    if (mal > L0) { s.level = mal; s.xp = 0; s.gold += (mal - L0) * (20 + mal * 2); if (mal > 7) { s.fa = s.fa || {}; for (const k of fmIds(s.cls).slice(0, 2)) s.fa[k] = Math.max(s.fa[k] || 0, 20); } const sak = mal - L0 > 2 ? this.salLada(mal) : 0; this.recalc(); this.p.hp = this.st.hp; this.p.mp = 100; play('level'); this.hud.xp(0); this.persist(); this.hud.salKort(L0, mal, L, sak, hopp ? fram : null); return; }
    if (T - t < xpNeed(L) * .35) { this.xpEgen(T - t); return; } if (hopp) this.hud.salKort(L0, L0, L, 0, fram); else this.hud.toast(`Sällskapet är nivå ${L}. Du går fortare tills du är ikapp.`);
  },
  salLada(L) { // en uppsättning kläder och ett vapen som duger. Det som är klart bättre åker på direkt
    const s = this.s; let n = 0; for (const k of SLOTS) { const it = makeItem(L, s.cls, { r: k === 'vapen' ? 3 : L > 14 ? 2 : 1, slot: k }), nu = s.eq[k]; it.new = 1; if (!nu || score(it) > score(nu) * 1.25) { s.eq[k] = it; if (nu) s.bag.push(nu); n++; } else s.bag.push(it); } return n || 1;
  },
  salLage(kod) { return this.s.sal && this.s.sal.kod === kod; },
};
const tal2 = v => typeof v === 'number' && isFinite(v) ? Math.max(0, Math.min(4e12, Math.round(v))) : 0;

// ---- på skärmen ----
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), el = (t, c, h) => { const e = document.createElement(t); if (t === 'button') e.type = 'button'; if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; };
const knapp = (t, f, c = '') => { const b = el('button', c, ''); b.textContent = t; b.onclick = () => f(b); return b; };
const nar = t => { const d = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5 + .5); return d < 1 ? 'i dag' : d < 2 ? 'i går' : `för ${d} dagar sedan`; };

export const SallHud = {
  bjudRuta(kod, vad) { // koden, länken och rutan att rikta kameran mot
    const url = HEM + '#' + kod, q = qr(url), rad = el('div', 'bjud'); if (q) { const c = el('canvas', 'qr'), n = q.length + 8; c.width = c.height = n * 4; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, n * 4, n * 4); x.fillStyle = '#1d2028'; q.forEach((r, j) => r.forEach((v, i) => v && x.fillRect((i + 4) * 4, (j + 4) * 4, 4, 4))); c.setAttribute('aria-label', 'QR-kod'); rad.append(c); }
    const sal = salKod(kod), t = el('div', '', `<small>${sal ? 'Sällskapets kod' : 'Rumskod'}</small><b class="kod${sal ? ' lang' : ''}">${kod}</b>`), K = el('div', 'knappar'), dela = !!navigator.share; if (dela) K.append(knapp('Skicka länken', () => { navigator.share({ title: 'Fyrkantien', text: vad, url }).catch(() => {}); }, 'bra')); K.append(knapp('Kopiera länken', b => kopiera(url, b), dela ? '' : 'bra')); t.append(K); rad.append(t); return rad;
  },
  // ---- väntrummet: figuren får bara spelas när någon mer är inne ----
  salVanta(klar) {
    const g = this.g, q = g.s.sal; this.salBort(); this.salKlar = klar; this.vantar = true; g.paused = true; input.on = false; if (document.pointerLockElement) document.exitPointerLock(); const e = el('div', 'kort'); e.id = 'vantar'; e.setAttribute('role', 'dialog');
    rensaMed(q); const D = el('div', '', `<h3>Väntar på sällskapet</h3><p class="stark">${esc(q.n || 'Ditt sällskap')}</p><p id="vantar-text"></p>`), K = el('div', 'knappar fot'), M = Object.entries(q.med).filter(([k]) => k !== q.mig).sort((a, b) => b[1].t - a[1].t).slice(0, 6); D.append(this.bjudRuta(q.kod, `Häng med i ${q.n || 'vårt sällskap'} i Fyrkantien!`));
    if (M.length) D.append(el('p', 'medl', M.map(([, v]) => `<span><b>${esc(v.n)}</b> nivå ${v.L}, ${nar(v.t)}</span>`).join(''))); K.append(knapp('Försök igen', () => { this.salFel = null; this.gaMed(q.kod, 1); }), knapp('Till startsidan', () => this.tillStart())); K.firstChild.hidden = true; D.append(K); e.append(D); document.body.append(e); this.salPuls();
  },
  salText() {
    const e = $('vantar-text'); if (!e) return; const w = this.salFel, g = this.g, b = document.querySelector('#vantar .fot button'); b.hidden = !w; e.className = w ? 'varning' : ''; e.textContent = w ? this.vanMsg : !this.natKlar ? 'Öppnar dörren …' : g.nat && g.nat.varn ? 'Någon försöker komma in, men näten släpper inte fram varandra. Prova samma wifi.' : 'Den här figuren spelar ni ihop. Så fort någon mer är inne börjar äventyret.';
  },
  salPuls() { // en gång i sekunden så länge figuren spelas
    clearInterval(this.salI); let t = 0; const f = () => { const g = this.g; if (g.title || !g.s.sal) { this.salBort(); return; } if (!g.nat && !this.dold && (!this.salFel || this.salFel === 'natet') && ++t > 7) { t = 0; this.salFel = null; this.gaMed(g.s.sal.kod, 1); } this.salText(); }; this.salI = setInterval(f, 1000); f();
  },
  salKom(v) { // någon kom in
    const g = this.g; if (!g.s.sal) return; $('ensam').hidden = true; if (this.vantar) { this.vantar = false; const e = $('vantar'); if (e) e.remove(); g.paused = !!this.panel; input.on = !this.panel; input.q = {}; const f = this.salKlar; this.salKlar = null; if (f) f(); } else if (this.salEn) this.toast(`${v.namn} är tillbaka. Nu räknas erfarenheten igen.`); this.salEn = 0;
  },
  salEnsam(namn) { // den sista gick
    const g = this.g; if (!g.s.sal || g.title || this.vantar) return; this.salEn = 1; $('ensam').hidden = false; play('no'); this.banner(namn ? `${namn} har lämnat` : 'Du tappade kontakten', 'Du är ensam kvar. Ingen erfarenhet förrän någon är tillbaka'); this.vanK = ''; if (this.panel === 'van') this.drawVan();
  },
  salBort() { clearInterval(this.salI); this.salI = 0; this.vantar = false; this.salEn = 0; this.salFel = null; const e = $('vantar'); if (e) e.remove(); $('ensam').hidden = true; },
  salVan(A, B, namn) { // vännerpanelen för ett sällskap. Bara de som är inne står i listan
    const g = this.g, q = g.s.sal; A.append(el('h3', '', esc(q.n || 'Sällskapet')), el('p', '', `Två räcker för att spela, fyra får plats. Alla delar på erfarenheten, och den som har varit borta hinner ikapp.`), this.bjudRuta(q.kod, `Häng med i ${q.n || 'vårt sällskap'} i Fyrkantien!`)); if (this.vanMsg) A.append(el('p', 'varning', esc(this.vanMsg)));
    B.append(el('h3', '', `Inne nu, ${g.vanner.size + 1} av ${MAXV}`)); const L = el('div', 'vanrader'); this.vanRad(L, '#ffffff', (this.mittNamn || CLASS[g.s.cls].name) + ' (du)', `nivå ${g.s.level}`); for (const v of g.vanner.values()) this.vanRadV(L, v); B.append(L, namn);
  },
  salKort(L0, L1, L, sak, fram) { // vad som hände medan man var borta
    const g = this.g, K = []; if (fram) K.push(['Hoppa fram dit', () => { this.kortBort(); g.berHopp(fram.quest, fram.qn); }, 'bra'], ['Nej, jag tar det själv', () => this.kortBort()]); else K.push(['Okej', () => this.kortBort(), 'bra']);
    this.kort(L1 > L0 ? 'Medan du var borta' : 'Berättelsen', (L1 > L0 ? `<p>Sällskapet är nivå ${L}. Du har lyfts från nivå ${L0} till <b>nivå ${L1}</b>, och går fortare än de andra tills ni är jämna.</p><p>${L1 - L0} poäng väntar i trädet.${sak ? ' Du har också fått kläder och ett vapen som passar. Titta i ryggsäcken.' : ''}</p>` : '') + (fram ? `<p>${esc(fram.namn)} har kommit längre i berättelsen. Vill du hoppa fram dit? Jättarna du hoppar över står kvar, och ger dig sina skatter första gången du fäller dem.</p>` : ''), K);
  },
};
