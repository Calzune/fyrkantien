// Allt på skärmen som har med kompisar att göra: rummet, inbjudan, namnskyltar och korta rop. Läggs till på Hud.
import { nyKod, renKod, kodOk, salKod, MAXV } from './nat.js';
import { minuter } from './ihop.js';
import { FRASER, ren } from './kompis.js';
import { icon } from './icons.js';
import { CLASS } from './items.js';
import { packa, packaUpp } from './spar.js';
import { input } from './input.js';
import { play } from './audio.js';

const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), el = (t, c, h) => { const e = document.createElement(t); if (t === 'button') e.type = 'button'; if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; };
export const LAST = /claude|anthropic/.test(location.hostname), HEM = LAST ? 'https://calzune.github.io/fyrkantien/' : location.origin + location.pathname.replace(/index\.html$/, '');
const NK = 'fyrkantien.namn.1', VARFOR = { fullt: 'Rummet är fullt. Där får bara fyra plats.', version: 'Din kompis har en annan version av spelet. Ladda om sidan båda två.', gammal: 'Den här webbläsaren klarar inte kompisspel. Prova Chrome.', natet: 'Det gick inte att få kontakt med nätet. Försök igen om en stund.' };
export async function kopiera(t, b, ok = 'Kopierad') { const f = b.textContent; try { await navigator.clipboard.writeText(t); b.textContent = ok; } catch (e) { const a = el('textarea', 'kopia'); a.value = t; a.readOnly = true; b.after(a); a.focus(); a.select(); let k = false; try { k = document.execCommand('copy'); } catch (_) { /* då får man göra det själv */ } if (k) { a.remove(); b.textContent = ok; } else b.textContent = 'Markera och kopiera'; } setTimeout(() => { b.textContent = f; }, 2500); }
const knapp = (t, f, c = '') => { const b = el('button', c, ''); b.textContent = t; b.onclick = () => f(b); return b; };

export const Vanner = {
  vanSetup() {
    this.vt = []; for (let i = 0; i < 4; i++) { const e = el('div', 'vnamn', '<q></q><b></b>'); $('varld').append(e); this.vt.push({ e, q: e.firstChild, b: e.lastChild, on: false }); } let n; try { n = localStorage.getItem(NK); } catch (e) { /* inget namn sparat */ } this.mittNamn = ren(n || '', 14);
    $('ensam').onclick = () => this.open('van'); this.tryck('b-van', () => { if (this.g.nat && this.g.vanner.size) this.frasVisa(!this.frasOn); else this.open('van'); }); $('fraser').replaceChildren(...FRASER.map((t, i) => { const b = el('button', '', `<i>${i + 1}</i>${esc(t)}`); b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); this.frasVal(i); }; return b; }), knapp('Vänner', () => { this.frasVisa(false); this.open('van'); }, 'bra')); $('b-vakna').onclick = () => { if (this.g.p.dead > .8) this.g.respawn(); };
  },
  setNamn(n) { this.mittNamn = ren(n, 14); try { localStorage.setItem(NK, this.mittNamn); } catch (e) { /* går bra ändå */ } const g = this.g; if (g.s && !g.title) g.s.namn = this.mittNamn || undefined; if (g.nat) { g.mittNamn = this.mittNamn || CLASS[g.s.cls].name; g.natInfo(); } },
  gaMed(kod, mal) { const g = this.g; this.rumKod = kod; this.dold = 0; this.vanMsg = ''; this.natKlar = false; this.vantaPa = mal ? 1 : 0; g.natStart(kod, this.mittNamn || CLASS[g.s.cls].name); try { history.replaceState(null, '', '#' + kod); } catch (e) { /* vissa fönster säger nej */ } this.natRita(); },
  gaHem() { this.g.natSlut(); this.vanMsg = ''; this.utanKod(); this.natRita(); }, utanKod() { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* vissa fönster säger nej */ } },
  natUppe(ok) { this.natKlar = ok; this.natRita(); }, natDott(w) { if (w === 'dold') { this.dold = this.rumKod; this.vanMsg = ''; if (this.g.s.sal && !this.vantar) { this.salEn = 1; $('ensam').hidden = false; } this.natRita(); return; } this.vanMsg = w === 'fullt' && this.g.s.sal ? 'Det är redan fyra inne.' : VARFOR[w] || VARFOR.natet; if (this.g.s.sal) { this.salFel = w; this.salText(); if (!this.vantar) this.salEnsam(); } else { this.utanKod(); this.toast(this.vanMsg); } this.natRita(); },

  vaken() { const g = this.g, k = this.dold; this.dold = 0; if (k && !g.nat && !g.title) { this.gaMed(k); if (!this.vantar) this.toast('Du var borta en stund. Kopplar upp dig igen.'); } }, // telefonen är framme igen

  // ---- panelen ----
  natRita() {
    const g = this.g, R = !!g.nat; document.body.classList.toggle('rum', R); $('b-van').classList.toggle('pa', R && (!g.s.sal || g.vanner.size > 0)); if (!R) this.frasVisa(false); $('vanlag').hidden = !R || !g.vanner.size; if (this.panel === 'van') this.drawVan();
    if (this.vantaPa && R) for (const v of g.vanner.values()) if (v.sett && v.fast) { this.vantaPa = 0; if (v.d > 30) this.resKort(v); break; }
  },
  resKort(v) { const e = $('fynd'); e.innerHTML = `<img src="${icon('van')}" alt=""><div><b style="color:${v.farg}">${esc(v.namn)}</b><span>${this.langt(v)} bort</span></div><button type="button">Res dit</button>`; e.classList.add('on'); clearTimeout(this.ft); this.ft = setTimeout(() => e.classList.remove('on'), 14000); e.querySelector('button').onpointerdown = ev => { ev.preventDefault(); ev.stopPropagation(); this.g.resTill(v.pid); e.classList.remove('on'); }; this.gotIt = null; },
  langt: v => v.d > 950 ? (v.d / 1000).toFixed(1).replace('.', ',') + ' km' : Math.max(1, Math.round(v.d / 5) * 5) + ' m',
  lage(v) { return v.borta ? 'har lagt undan mobilen' : !v.sett ? 'är på väg in' : v.dead ? 'ligger ner, hjälp till!' : `nivå ${v.L}, ${v.d < 12 ? 'bredvid dig' : this.langt(v) + ' bort'}`; },
  drawVan() {
    const g = this.g, V = $('van-yta'), i0 = document.activeElement; if (i0 && i0.id === 'van-namn' && V.contains(i0)) { i0.onblur = () => { if (this.panel === 'van') this.drawVan(); }; return; } // den som skriver sitt namn får skriva klart
    const k = [LAST, this.mittNamn, g.nat && g.nat.kod, this.natKlar, g.nat && g.nat.varn, this.vanMsg, ...[...g.vanner.values()].map(v => v.pid + v.namn + v.cls + (v.sett ? 1 : 0) + (g.bossNu() ? 1 : 0)), Math.ceil(g.resKvar('van') / 20)].join('|'); if (k === this.vanK && V.children.length) { for (const v of g.vanner.values()) { const e = V.querySelector(`[data-v="${v.pid}"]`); if (e) e.textContent = this.lage(v); } return; } this.vanK = k;
    const A = el('section', 'infokort'), B = el('section', 'infokort'); V.replaceChildren(A, B);
    if (LAST) {
      A.innerHTML = '<h3>Spela med kompisar</h3><p>Kompisspelet finns på spelets egen sida. Här inne på Claude får telefonerna inte prata med varandra.</p><p>Tryck på Öppna så följer ditt äventyr med dit, med figur, nivå och alla saker. Det gamla ligger kvar här också.</p><div class="knappar"></div>'; const K = A.querySelector('.knappar'); K.append(knapp('Öppna med mitt äventyr', async b => { g.persist(); const kod = await packa(g.s), a = el('a'); a.href = HEM + '#spar=' + kod; a.target = '_blank'; a.rel = 'noopener'; document.body.append(a); a.click(); a.remove(); b.textContent = 'Öppnas i en ny flik'; }, 'bra'));
      B.innerHTML = `<h3>Om det inte öppnas</h3><p>Kopiera sparkoden och gå till sidan själv:</p><p class="stark adress">${esc(HEM.replace('https://', ''))}</p><p>Där trycker du på Hämta och klistrar in koden.</p><div class="knappar"></div>`; B.querySelector('.knappar').append(knapp('Kopiera sparkoden', async b => { g.persist(); kopiera(await packa(g.s), b); })); return;
    }
    const namn = () => { const l = el('label', 'falt', '<span>Ditt namn</span>'), i = el('input'); i.type = 'text'; i.maxLength = 14; i.value = this.mittNamn; i.placeholder = CLASS[g.s.cls].name; i.autocomplete = 'off'; i.spellcheck = false; i.id = 'van-namn'; i.enterKeyHint = 'done'; i.onchange = () => { this.setNamn(i.value); i.value = this.mittNamn; g.persist(); }; i.onkeydown = e => { if (e.key === 'Enter') i.blur(); }; l.append(i); return l; }; if (g.s.sal) { this.salVan(A, B, namn()); return; }
    if (!g.nat) {
      A.append(el('h3', '', 'Spela med kompisar'), el('p', '', `Upp till ${MAXV} i samma värld. Alla har sin egen figur, sitt eget byte och sin egen berättelse. Den som är på lägre nivå får kompiskraft och kan hänga med överallt.`), namn()); const K = el('div', 'knappar'); K.append(knapp('Skapa rum', () => { this.setNamn($('van-namn').value); this.gaMed(nyKod()); }, 'bra')); A.append(K); if (this.vanMsg) A.append(el('p', 'varning', esc(this.vanMsg)));
      B.innerHTML = '<h3>Har du fått en kod?</h3><p>Skriv den här, så hamnar du i samma rum.</p>'; const l = el('label', 'falt', '<span>Rumskod</span>'), i = el('input', 'kodin'); i.type = 'text'; i.maxLength = 20; i.placeholder = 'KORV123'; i.autocomplete = 'off'; i.autocapitalize = 'characters'; i.spellcheck = false; const ga = () => { const k = renKod(i.value); if (salKod(k)) { play('no'); F.textContent = 'Det där är ett sällskap. Skapa en figur för det från startsidan.'; return; } if (!kodOk(k)) { play('no'); this.vanMsg = ''; F.textContent = 'Koden är ett ord och tre siffror, till exempel KORV123.'; return; } this.setNamn($('van-namn').value); this.gaMed(k, 1); }; i.onkeydown = e => { if (e.key === 'Enter') ga(); }; l.append(i); const Q = el('div', 'knappar'); Q.append(knapp('Häng med', ga, 'bra')); const F = el('p', 'varning', ''); B.append(l, Q, F); return;
    }
    A.append(el('h3', '', 'Bjud in'), this.bjudRuta(g.nat.kod, `Häng med i Fyrkantien! Rum ${g.nat.kod}`), el('p', '', !this.natKlar ? 'Öppnar rummet …' : g.vanner.size ? 'Rummet är öppet så länge någon är kvar.' : 'Rummet är öppet. Din kompis öppnar länken, riktar kameran mot rutan eller skriver koden.')); if (g.nat.varn && !g.vanner.size) A.append(el('p', 'varning', 'Någon försöker komma in, men näten släpper inte fram varandra. Prova samma wifi.'));
    B.append(el('h3', '', `I rummet, ${g.vanner.size + 1} av ${MAXV}`)); const L = el('div', 'vanrader'); this.vanRad(L, '#ffffff', (this.mittNamn || CLASS[g.s.cls].name) + ' (du)', `nivå ${g.s.level}`); for (const v of g.vanner.values()) this.vanRadV(L, v); B.append(L, namn()); const Z = el('div', 'knappar'); Z.append(knapp('Lämna rummet', () => this.gaHem())); B.append(Z);
  },
  vanRad(L, col, n, txt, pid) { const r = el('div', 'vanrad', `<i style="background:${col}"></i><div><b>${esc(n)}</b><span${pid ? ` data-v="${pid}"` : ''}>${esc(txt)}</span></div>`); L.append(r); return r; },
  vanRadV(L, v) { const g = this.g, r = this.vanRad(L, v.farg, v.namn, this.lage(v), v.pid), w = g.resKvar('van'); if (v.sett) { const b = knapp(w ? `Om ${minuter(w)}` : 'Res dit', () => { this.close(1); g.resTill(v.pid); }); b.disabled = g.bossNu() || !!w; r.append(b); } },

  // ---- i världen ----
  frasVisa(on) { if (this.frasOn === !!on) return; this.frasOn = !!on; $('fraser').hidden = !on; if (on) play('ui'); }, frasVal(i) { this.frasVisa(false); this.g.fras(i); },
  natHud() {
    const g = this.g, j = g.jag, L = []; for (const v of g.vanner.values()) if (v.syns && v.d < 70) L.push([v, v.namn, v.farg]); if (j.sagT > g.time) L.push([j, '', '#fff']); let n = 0;
    for (const [v, namn, col] of L) { if (n >= 4) break; const q = this.project(v.x, v.y + (v.dead ? 1.1 : 2.3) + (v !== j && v.f & 16 ? .8 : 0), v.z); if (q[2] > 1) continue; const b = this.vt[n++], s = v.sagT > g.time ? v.sager : v.f & 256 && !v.dead && v !== j ? '…' : '', k = namn + '|' + col + '|' + s; if (b.k !== k) { b.k = k; b.b.textContent = namn; b.b.style.color = col; b.q.textContent = s; b.q.hidden = !s; } b.e.style.transform = `translate(${q[0] | 0}px,${q[1] | 0}px) translate(-50%,-100%)`; b.on = true; } for (; n < 4; n++) if (this.vt[n].on) { this.vt[n].on = false; this.vt[n].e.style.transform = 'translate(-999px,0)'; }
    this.pilar(g, j); const F = $('vanlag'), V = [...g.vanner.values()]; if (F.children.length !== V.length) F.replaceChildren(...V.map(() => el('div', 'chip', '<b></b><i><u></u></i>'))); V.forEach((v, i) => { const e = F.children[i], k = `${v.namn}|${v.L}|${v.farg}|${v.dead ? 1 : 0}|${v.borta ? 1 : 0}`; if (e.dataset.k !== k) { e.dataset.k = k; e.style.setProperty('--f', v.farg); e.firstChild.textContent = v.dead ? v.namn + ' ligger' : `${v.namn} ${v.L}`; e.className = 'chip' + (v.dead ? ' ner' : v.borta ? ' borta' : ''); } const h = Math.round(v.hp * 50) / 50; if (e.h !== h) { e.h = h; e.querySelector('u').style.transform = `scaleX(${v.dead ? 0 : h})`; } });
    if (this.ner) { if (!j.dead) this.nerSlut(); else { const t = Math.ceil(g.nerTid() - j.dead), nara = V.filter(v => v.sett && !v.borta && !v.dead && v.d < 70).map(v => v.namn); this.set('ner', nara.length ? `${nara.join(' eller ')} kan hjälpa dig upp. Annars vaknar du vid elden om ${Math.max(0, t)} s.` : 'Dina prylar har du kvar.', v => { $('dod').querySelector('span').textContent = v; }); $('b-vakna').hidden = !nara.length || j.dead < .8; } }
  },
  // En liten pil i kompisens färg, bara när ni inte ser varandra
  pilar(g, j) {
    const P = this.pil || (this.pil = [0, 1, 2].map(() => { const e = el('div', 'vpil', '<i></i><b></b>'); this.vt[0].e.parentNode.append(e); return { e, i: e.firstChild, b: e.lastChild }; })); let n = 0;
    if (!this.panel) for (const v of g.vanner.values()) {
      if (n > 2 || !v.sett || v.borta || v.d < 5) continue; const M = g.vanMal(v), q = this.project(v.x, v.y + 1.2, v.z), W = innerWidth, H = innerHeight, ser = v.syns && v.d < 48 && q[2] <= 1 && q[0] > 8 && q[0] < W - 8 && q[1] > 0 && q[1] < H; if (ser) { v.pilT = 0; continue; } if ((v.pilT = (v.pilT || 0) + 1) < 12) continue;
      const a = g.yaw + Math.PI - Math.atan2(M.x - j.x, M.z - j.z), s = Math.sin(a), c = -Math.cos(a), o = P[n++], D = M === v ? v.d : Math.hypot(M.x - j.x, M.z - j.z), t = (M.hal ? 'Virrhål ' : M.ut ? 'Utgång ' : '') + (D > 999 ? (D / 1000).toFixed(1).replace('.', ',') + ' km' : Math.round(D) + ' m');
      if (o.t !== t || o.f !== v.farg) { o.t = t; o.f = v.farg; o.b.textContent = t; o.e.style.setProperty('--f', v.farg); } o.e.style.transform = `translate(${(W / 2 + s * W * .25) | 0}px,${(H * .47 + c * H * .31) | 0}px) translate(-50%,-50%)`; o.i.style.transform = `rotate(${a.toFixed(2)}rad)`; if (!o.on) { o.on = 1; o.e.classList.add('on'); }
    }
    for (; n < 3; n++) if (P[n].on) { P[n].on = 0; P[n].e.classList.remove('on'); }
  },
  nerSlut() { this.ner = 0; this.last.ner = null; clearTimeout(this.dt); $('dod').classList.remove('on', 'vanta'); $('b-vakna').hidden = true; },

  // ---- små kort ovanpå allt, och flytten av ett äventyr ----
  kort(h, html, K) { this.kortBort(); const e = el('div', 'kort', `<div><h3>${esc(h)}</h3>${html}<div class="knappar"></div></div>`); e.id = 'kort'; e.setAttribute('role', 'dialog'); e.querySelector('.knappar').append(...K.map(([t, f, c]) => knapp(t, f, c))); document.body.append(e); return e; }, kortBort() { const e = $('kort'); if (e) e.remove(); },
  flyttKort() {
    const g = this.g, e = this.kort(g.title ? 'Hämta ett äventyr' : 'Flytta äventyret', `<p>${g.title ? 'Har du redan ett äventyr på en annan telefon, dator eller inne på Claude? Klistra in sparkoden därifrån.' : 'Kopiera sparkoden och klistra in den i spelet på en annan telefon eller dator.'}</p><textarea id="sparkod" rows="3" placeholder="Klistra in en sparkod här för att hämta ett äventyr hit" spellcheck="false" aria-label="Sparkod"></textarea><p class="varning"></p>`, [['Kopiera min kod', async b => { g.persist(); kopiera(await packa(g.s), b); }, 'bra'], ['Hämta hit', async () => { try { const s = await packaUpp($('sparkod').value); this.taEmot(s); } catch (x) { play('no'); e.querySelector('.varning').textContent = 'Koden gick inte att läsa. Fick du med hela?'; } }], ['Stäng', () => this.kortBort()]]); if (g.title) e.querySelector('button').remove();
  },
  taEmot(s) { const g = this.g, har = this.sparad && this.sparad(); this.kort('Ett äventyr är framme', `<p class="stark">${esc(CLASS[s.cls].name)}, nivå ${Math.round(+s.level)}, med ${(n => n === 1 ? 'en sak' : n + ' saker')(s.bag.length + Object.values(s.eq).filter(Boolean).length)}.</p>${har ? `<p>Här finns redan ${esc(CLASS[har.cls].name.toLowerCase())}, nivå ${Math.round(+har.level)}. Den ställs på hyllan, och finns kvar under Byt figur.</p>` : ''}`, [['Ta emot', () => { this.kortBort(); if (g.nat) this.gaHem(); this.hamta(s); }, 'bra'], ['Nej tack', () => { this.kortBort(); }]]); },
};
