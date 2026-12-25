// Flikarna: färdighetsträd, samling, djur. Läggs till på Hud.
import { icon, itemIcon } from './icons.js';
import { UNIKA, UNIK, KRAFT, SETS, SETC, KLOSS, ELEM } from './unika.js';
import { TRAD, KRAV, VALRAD, used, left, kan, annan, nodText } from './trad.js';
import { FormagorUI } from './formagor.js';
import { DJUR } from './resor.js';
import { RARC, SLOTS, KIND, KIND2, CLASS, makeUnik } from './items.js';
import { BOSSAR } from './boss.js';
import { play } from './audio.js';
import { input } from './input.js';
import { UPP, SEGEL } from './folk.js';
import { uppInfo } from './uppdrag.js';
import { VATTAR } from './hemligt.js';
import { GROTTOR } from './grottor.js';

const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const FL = [['bag', 'Ryggsäck'], ['trad', 'Träd'], ['sam', 'Samling'], ['djur', 'Djur'], ['upp', 'Uppdrag'], ['karta', 'Karta'], ['van', 'Vänner']];
export const ULTI = { krigare0: ['Rasande storm', 'rage'], krigare1: ['Stenstaty', 'shield'], jagare0: ['Pilstorm', 'arrows'], jagare1: ['Rävflock', 'paw'], magiker0: ['Meteorregn', 'slam'], magiker1: ['Istid', 'flake'], skurk0: ['Tusen snitt', 'dolk'], skurk1: ['Skuggkloner', 'clone'], nekro0: ['Benjätten', 'skull'], nekro1: ['Spökparaden', 'sjal'], uppfinnare0: ['Robotvakten', 'robot'], uppfinnare1: ['Raketregn', 'raket'], skald0: ['Rockkonsert', 'hogt'], skald1: ['Allsång', 'hjartnot'], krigare2: ['Stora fanan', 'fana'], jagare2: ['Himlaskaran', 'falk'], magiker2: ['Åskväder', 'moln'], skurk2: ['Kortleken', 'kort'], nekro2: ['Stora pesten', 'smoke'], uppfinnare2: ['Stora experimentet', 'potion'], skald2: ['Moshpit', 'skrik'] };
const el = (t, c, h) => { const e = document.createElement(t); if (t === 'button') e.type = 'button'; if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; };

export const Paneler = {
  ...FormagorUI,
  flikar(n) { const h = $('p-' + n).querySelector('header'); let f = h.querySelector('.flikar'); if (!f) { f = el('nav', 'flikar'); h.prepend(f); } f.replaceChildren(...FL.map(([k, t]) => { const b = el('button', k === n ? 'pa' : '', t); if (k === 'trad' && left(this.g.s) > 0) b.append(el('i', '', left(this.g.s))); if (k === 'bag' && k !== n && this.g.s.bag.some(i => i.new)) b.append(el('i', '', '!')); b.onclick = () => k !== n && this.open(k); return b; })); },

  // ---- färdighetsträd ----
  drawTrad() {
    const g = this.g, s = g.s, P = left(s), Q = $('trad-kvar'); Q.replaceChildren(...[[0, 'Gren'], [1, 'Förmågor']].map(([i, t]) => { const b = el('button', (this.tradF ? 1 : 0) === i ? 'pa' : '', i ? t : `Grenar${P > 0 ? ` <b>${P}</b>` : ''}`); b.onclick = () => { this.tradF = i; play('ui'); this.drawTrad(); }; return b; })); $('trad-om').hidden = true; const om = D => { if (!Object.keys(s.tr).length) return; const b = el('button', 'omknapp', 'Ta tillbaka alla poäng'); b.onclick = () => this.tradOm(); D.append(b); }; if (this.tradF) return this.drawForm(); $('trad-yta').className = '';
    $('trad-yta').replaceChildren(...TRAD[s.cls].map((T, i) => {
      const u = used(s, i), d = el('section', 'tradet', `<h3>${T.n}<small>${T.d}</small><em>${u}</em></h3>`), rows = el('div', 'rader');
      for (let r = 0; r < KRAV.length; r++) { if (r === 4) rows.append(el('div', 'mastrad', 'Mästarkrafter')); const o = u >= KRAV[r], R = el('div', 'nodrad' + (o ? ' oppen' : '')); for (const n of T.nod.filter(n => n.rad === r)) { const v = s.tr[n.id] || 0, b = el('button', 'nod' + (v ? ' tagen' : '') + (v >= n.max ? ' full' : '') + (kan(s, i, n) ? ' kan' : '') + (this.nod === n ? ' vald' : '') + (n.k === '!ult' ? ' ult' : ''), `<img src="${icon(n.k === '!ult' ? ULTI[s.cls + i][1] : n.i)}" alt=""><span>${n.max > 99 ? v : `${v}/${n.max}`}</span>`); if (annan(s, i, n)) b.classList.add('bort'); b.setAttribute('aria-label', n.n); if (VALRAD.includes(r) && R.querySelector('.nod')) R.append(el('span', 'eller', 'eller')); b.onclick = () => { if (this.nod === n && kan(s, i, n)) this.lar(n, i); else { this.nod = n; this.nodT = i; play('ui'); this.drawTrad(); } }; R.append(b); } if (!o) R.append(el('span', 'krav', `${KRAV[r]} poäng`)); rows.append(R); } d.append(rows); return d; })); if (!this.tradS || this.tradS !== s) { this.tradS = s; const k = [...$('trad-yta').querySelectorAll('.nod.kan')]; if (k.length && s.level > 14) requestAnimationFrame(() => { const Y = $('trad-yta'), n = k.at(-1); Y.scrollTop += n.getBoundingClientRect().top - Y.getBoundingClientRect().top - Y.clientHeight / 2; }); }
    const D = $('trad-info'), n = this.nod, i = this.nodT; if (!n || !TRAD[s.cls][i].nod.includes(n)) { this.nod = null; D.innerHTML = '<p>Du får en poäng varje gång du går upp en nivå. Tryck på en ruta för att läsa, och en gång till för att lära dig den.</p><p>Där det står ”eller” får du bara den ena.</p><p>Poängen kan du flytta när du vill, gratis.</p>'; om(D); return; }
    const v = s.tr[n.id] || 0, k = kan(s, i, n), nx = Math.min(n.max, v + 1); D.innerHTML = `<h3>${n.n}</h3><small>${TRAD[s.cls][i].n} · ${n.max > 99 ? `${v} poäng, tar aldrig slut` : `${v} av ${n.max}`}</small><p class="stark">${esc(nodText(n, v || 1))}</p>${v && v < n.max && n.max > 1 ? `<p>Nästa steg: ${esc(nodText(n, nx))}</p>` : ''}<div class="knappar"></div>`; const K = D.querySelector('.knappar');
    const an = annan(s, i, n); if (an) { const b = el('button', 'bra', `Byt från ${an.n}`); b.onclick = () => { const w = s.tr[an.id]; delete s.tr[an.id]; s.tr[n.id] = Math.min(n.max, w); g.recalc(); play('level'); g.persist(); this.flikar('trad'); this.drawTrad(); }; K.append(b); }
    else if (v < n.max) { const b = el('button', 'bra', left(s) < 1 ? 'Inga poäng kvar' : k ? 'Lär dig' : `Kräver ${KRAV[n.rad]} poäng här`); b.disabled = !k; b.onclick = () => this.lar(n, i); K.append(b); }
    if (n.k === '!ult' && v && g.st.t.ult !== i) { const b = el('button', '', 'Använd den här'); b.onclick = () => { s.ult = i; g.recalc(); this.start(); this.drawTrad(); g.persist(); }; K.append(b); }
  },
  lar(n, i) { const s = this.g.s; if (!kan(s, i, n)) return; s.tr[n.id] = (s.tr[n.id] || 0) + 1; this.nod = n; this.nodT = i; this.g.recalc(); play(n.k === '!ult' ? 'legend' : 'level'); if (n.k === '!ult') { s.ult = i; this.g.recalc(); this.start(); this.toast(`${ULTI[s.cls + i][0]}: ny knapp${input.touch ? ' ovanför kullerbyttan' : ', tryck G'}.`); } this.g.persist(); this.flikar('trad'); this.drawTrad(); },
  tradOm() { const s = this.g.s; s.tr = {}; s.ult = null; this.nod = null; this.g.recalc(); this.start(); play('ui'); this.g.persist(); this.flikar('trad'); this.drawTrad(); },

  // ---- samling ----
  drawSam() {
    const s = this.g.s, S = s.sam, all = UNIKA.length + Object.keys(SETS).length * 4, n = UNIKA.filter(u => S[u.id]).length + Object.keys(SETS).reduce((a, k) => a + ['hjalm', 'rustning', 'handskar', 'skor'].filter(q => S[k + q]).length, 0); $('sam-antal').innerHTML = `<b>${n}</b> av ${all} funna`;
    const cell = (id, it, col) => { const h = S[id], b = el('button', 'ruta' + (h ? ' har' : ' dold') + (this.samV === id ? ' vald' : ''), `<img src="${itemIcon(it)}" alt="">${h > 1 ? `<em>${h}</em>` : ''}`); b.style.setProperty('--r', col); b.setAttribute('aria-label', h ? it.name : 'Inte hittad'); b.onclick = () => { this.samV = id; play('ui'); this.drawSam(); }; return b; };
    const grp = (t, sub, list) => { const d = el('section', 'samgrupp', `<h3>${t}${sub ? `<small>${sub}</small>` : ''}</h3>`), r = el('div', 'samrad'); r.append(...list); d.append(r); return d; }, ui = u => cell(u.id, { slot: u.slot, kind: u.kind, look: u.look, name: u.name }, RARC[4]);
    const my = KIND[s.cls], ord = Object.entries(KIND).sort((a, b) => (b[1] === my) - (a[1] === my)), top = $('sam-lista').scrollTop;
    $('sam-lista').replaceChildren(...ord.map(([c, k]) => grp(`${CLASS[c].name}ens vapen`.replace('Magikerens', 'Magikerns').replace('Krigareens', 'Krigarens').replace('Jägareens', 'Jägarens').replace('Nekromantikerens', 'Nekromantikerns').replace('Uppfinnareens', 'Uppfinnarens'), k === my ? 'Din klass' : '', UNIKA.filter(u => (u.kind === k || u.kind === KIND2[c]) && u.slot === 'vapen').map(ui))), grp('Rustning och smycken', '', UNIKA.filter(u => u.slot !== 'vapen').map(ui)), ...Object.entries(SETS).map(([k, t]) => grp(`${t.name} uppsättning`, `${['hjalm', 'rustning', 'handskar', 'skor'].filter(q => S[k + q]).length} av 4`, ['hjalm', 'rustning', 'handskar', 'skor'].map(q => cell(k + q, { slot: q, look: t.look, name: `${t.name} ${t.n[q]}` }, SETC)))));
    $('sam-lista').scrollTop = top; const D = $('sam-info'), id = this.samV; if (!id) { D.innerHTML = '<p>Allt särskilt som finns att hitta. Det du inte har hittat syns som skuggor.</p><p>Legendariska byten kan falla från alla monster. Mästare, guldgrisar och jättar har störst chans.</p>'; return; }
    const u = UNIK[id], h = S[id]; if (u) { D.innerHTML = h ? `<h3 style="color:${RARC[4]}">${esc(u.name)}</h3><small>Hittad ${h} ${h > 1 ? 'gånger' : 'gång'}</small><p class="kraft">${esc(KRAFT[u.k])}</p><p class="citat">${esc(u.txt)}</p>` : `<h3>Inte hittad än</h3><small>${u.from ? `Bara från ${BOSSAR[u.from].name}` : 'Kan falla från alla monster'}</small><p class="kraft">${esc(KRAFT[u.k])}</p>`; return; }
    const k = Object.keys(SETS).find(q => id.startsWith(q)), t = SETS[k]; D.innerHTML = `<h3 style="color:${SETC}">${h ? esc(`${t.name} ${t.n[id.slice(k.length)]}`) : 'Inte hittad än'}</h3><small>${t.name} uppsättning</small><p class="kraft"><b>2 delar</b> ${esc(t.two)}</p><p class="kraft"><b>4 delar</b> ${esc(t.four)}</p>`;
  },

  // ---- djur ----
  drawDjur() {
    const g = this.g, s = g.s, kort = (k, d, har, on, bild, hur, f) => { const b = el('button', 'djur' + (har ? '' : ' dold') + (on ? ' vald' : ''), `<img src="${bild}" alt=""><span><b>${har ? d.n : 'Okänd'}</b>${har ? d.txt : hur}</span>`); b.disabled = !har; b.onclick = f; return b; };
    $('djur-pet').replaceChildren(...Object.entries(DJUR).map(([k, d]) => { const har = s.pets.includes(k); return kort(k, d, har, s.pet === k, this.bild(k), k === 'rav' ? 'Bor vid lägret och gillar bär' : k === 'drake' ? 'Hörnkungen ruvar på ägget' : k === 'hona' ? 'Gammelrot har stulit ägget' : k === 'far' ? 'Snöfarfar har den i fickan' : k === 'guldgris' ? 'Guldgrisar tappar ett ägg ibland' : 'Kläcks ur ett sällsynt ägg', () => { play('yip'); if (s.pet !== k) g.setPet(k); g.persist(); this.drawDjur(); }); }));
    this.drawStall();
    this.segelRad();
  },
  segelRad() {
    const g = this.g, s = g.s; $('djur-segel').replaceChildren(...Object.entries(SEGEL).map(([k, d]) => { const har = s.segel.includes(k), b = el('button', 'djur' + (har ? '' : ' dold') + (s.segelNu === k ? ' vald' : ''), `<img src="${icon('skarm', d.col || '#3f7fc0', '#f4ead2')}" alt=""><span><b>${har ? d.n : 'Okänd'}</b>${d.hur}</span>`); b.disabled = !har; b.onclick = () => { play('ui'); s.segelNu = k; g.redress(); g.persist(); this.segelRad(); }; return b; }));
  },

  // ---- uppdrag ----
  drawUpp() {
    const g = this.g, s = g.s, S = s.upp, N = Object.keys(UPP).length, klara = Object.values(S).filter(q => q.st === 3).length; $('upp-antal').innerHTML = `<b>${klara}</b> av ${N} klara`; const nu = Object.keys(S).filter(k => S[k].st < 3 && UPP[k]).sort((a, b) => S[b].st - S[a].st), vill = g.uppLediga();
    const kort = (k, t, sub, on, c = '') => { const b = el('button', 'uppkort' + (on ? ' vald' : '') + (this.uppV === k ? ' oppen' : '') + c, `<b>${esc(t)}</b><span>${esc(sub)}</span>`); b.onclick = () => { play('ui'); this.uppV = k; this.drawUpp(); }; return b; }, f0 = s.folj; s.folj = null; const H = g.goal(); s.folj = f0;
    const L = [el('h3', '', 'Äventyret'), kort('!huvud', H.t, H.sub || '', !s.folj)]; if (nu.length || s.skatt) L.push(el('h3', '', 'Pågår')); for (const k of nu) { const m = g.uppMal(k); L.push(kort(k, UPP[k].n, m ? m.t : '', s.folj === k, S[k].st === 2 ? ' klart' : '')); } if (s.skatt) L.push(kort('!skatt', 'Skattkarta', 'Gräv vid krysset', s.folj === '!skatt'));
    if (vill.length) { L.push(el('h3', '', 'Vill ha hjälp')); for (const k of vill) { const I = uppInfo(UPP[k].vem); L.push(kort('?' + k, I.n, `${I.by}, nivå ${UPP[k].L}`, s.folj === '?' + k)); } }
    L.push(el('h3', '', 'Hemligheter'), kort('!vatt', `${s.vatt.length} av ${VATTAR.length} vättar`, 'Små typer med röd mössa'), kort('!grott', `${GROTTOR.filter(q => g.tagen(q.id)).length} av ${GROTTOR.length} stora grottor`, 'Och hur många små som helst')); if (klara) { L.push(el('h3', '', 'Klart')); for (const k in S) if (S[k].st === 3 && UPP[k]) L.push(kort(k, UPP[k].n, uppInfo(UPP[k].vem).n)); }
    const top = $('upp-lista').scrollTop; $('upp-lista').replaceChildren(...L); $('upp-lista').scrollTop = top; const D = $('upp-info'), k = this.uppV, folj = (v, t = 'Följ', extra) => { const b = el('button', 'bra', s.folj === v ? 'Följs nu' : t); b.disabled = s.folj === v; b.onclick = () => { s.folj = v; play('ui'); g.hud.quest(g); g.persist(); this.drawUpp(); }; const d = el('div', 'knappar'); if (extra) d.append(extra); d.append(b); D.append(d); }, brev = (t, fn) => { const b = el('button', 'bra', t); b.onclick = () => { if (g.boss || g.p.dead) { g.hud.toast('Duvan vägrar flyga just nu.'); play('no'); return; } this.close(1); fn(); }; return b; };
    if (k === '!huvud') { D.innerHTML = `<h3>Äventyret</h3><p class="stark">${esc(H.t)}</p><p>${esc(H.sub || '')}</p>`; folj(null, 'Följ', g.duva() && /^Prata med Moster/.test(H.t) ? brev('Läs Mosters brev', () => g.hud.talk(g, 'moster')) : null); return; } if (k === '!skatt' && s.skatt) { D.innerHTML = '<h3>Skattkarta</h3><p>Krysset är utritat på din karta. Gräv tills det säger klonk.</p>'; folj('!skatt'); return; }
    if (k === '!vatt') { D.innerHTML = '<h3>Vättar</h3><p>Tolv vättar gömmer sig i världen. Lyssna efter fniss.</p><p>4 funna: ett ovanligt fynd. 8 funna: en skärm. Alla: något stort att rida på.</p>' + VATTAR.map(v => `<p class="setrad${s.vatt.includes(v.id) ? ' pa' : ''}">${s.vatt.includes(v.id) ? esc(v.n) : esc(v.tips)}</p>`).join(''); return; }
    if (k === '!grott') { D.innerHTML = '<h3>Grottor</h3><p>Leta efter kullar med en port. Nyckeln till den stora salen finns alltid i ett av rummen. När härskaren har fallit och ni har gått därifrån rasar grottan om, och då är allt nytt.</p>' + GROTTOR.map(q => `<p class="setrad${g.tagen(q.id) ? ' pa' : ''}">${esc(q.n)}, nivå ${q.L}${g.gro(q.id) & 8 ? ', lönnrummet hittat' : ''}</p>`).join(''); return; }
    if (k && k[0] === '?' && vill.includes(k.slice(1))) { const U = UPP[k.slice(1)], I = uppInfo(U.vem); D.innerHTML = `<h3>${esc(I.n)}</h3><small>${esc(I.by)}, bäst från nivå ${U.L}</small><p class="citat">${esc(U.start[0])}</p><p>Gå dit och hör resten.</p>`; folj(k, 'Visa vägen'); return; }
    const U = UPP[k], q = S[k]; if (!U || !q) { D.innerHTML = `<p>Uppdrag får du av folk med ett gult utropstecken. Grönt frågetecken betyder att de väntar på dig.</p><p>Det du följer syns uppe till vänster och på kartan.</p>${vill.length ? '<p>Under Vill ha hjälp står alla som du kan gå till nu.</p>' : ''}`; return; }
    const m = q.st < 3 && g.uppMal(k), I = uppInfo(U.vem), steg = U.steg ? U.steg.map((M, i) => { const kl = q.st > 1 || i < (q.s || 0), nu = q.st === 1 && i === (q.s || 0); return kl || nu ? `<p class="setrad${kl ? ' pa' : ' stark'}">${esc(nu && m ? m.t : M.txt)}</p>` : '<p class="setrad">Något mer</p>'; }).join('') : '';
    D.innerHTML = `<h3>${esc(U.n)}</h3><small>${esc(I.n)}, ${esc(I.by)}. Bäst från nivå ${U.L}</small>${q.st === 1 && steg ? '' : m ? `<p class="stark">${esc(m.t)}</p>` : '<p class="stark">Klart</p>'}${steg}<p class="citat">${esc(U.start[q.st === 3 ? 0 : U.start.length - 1])}</p>${q.st < 3 ? `<p>${esc(g.uppLon(k))}</p>` : ''}`; if (q.st < 3) folj(k, 'Följ', q.st === 2 && g.duva() ? brev('Skicka brevduvan', () => g.uppLamna(k)) : null);
  },
  bild(k) { this.bk = this.bk || {}; if (!this.bk[k] && this.rita) this.bk[k] = this.rita(k); return this.bk[k] || icon('paw'); },
};
