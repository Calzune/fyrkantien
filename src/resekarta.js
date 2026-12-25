// Resor från kartan: en lista som går att rulla, och eldar man trycker på direkt. Läggs till på Hud.
import { ALLA, vL } from './world.js';
import { vNamn, vNiva, KRAV } from './varldar.js';
import { play } from './audio.js';
import { UPP } from './uppdata.js';
import { uppInfo } from './uppdrag.js';
import { minuter } from './ihop.js';
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; if (t === 'button') e.type = 'button'; return e; };
export const Resekarta = {
  resMal() { const g = this.g, s = g.s; return g.rest.map((r, i) => ({ r, i, a: ALLA.find(a => a.id === r.id) })).filter(({ r }) => r.id === 'camp' || s.sett['r_' + r.id] && !(r.lag && !g.lagFri(r.id))); },
  resval() {
    const g = this.g, K = $('kartval'), R = this.resMal(), H = g.ha, topp = K.querySelector('.reslista')?.scrollTop || 0; K.replaceChildren(); if (g.skuta) { const b = el('button', 'resknapp hem', 'Hem till hamnen'); b.onclick = () => { this.close(1); g.skutHem(); }; K.append(b); } if (R.length < 2 && g.s.varld < 2 && !(g.t.world.vw > 1)) return; this.resOppen ??= true; K.classList.toggle('stangd', !this.resOppen);
    const kn = el('button', 'resknapp', this.resOppen ? 'Göm listan' : 'Res till'); kn.onclick = () => { play('ui'); this.resOppen = !this.resOppen; this.resval(); }; K.append(kn);
    const v = this.resV != null && R.find(q => q.i === this.resV); if (v) { const k = el('div', 'reskort', `<b>${esc(v.r.N)}</b>`), w = g.resKvar('karta'), b = el('button', 'bra', w ? `Om ${minuter(w)}` : 'Res hit'); b.disabled = !!w; b.onclick = () => this.resNu(v.i); k.append(b); K.append(k); }
    if (!this.resOppen) return; const L = el('div', 'reslista'), knapp = (q, u, c) => { const b = el('button', c || '', `${esc(q.r.N)}${u ? `<small>${esc(u)}</small>` : ''}`); b.onclick = () => this.resNu(q.i); return b; }, grupp = (t, l) => { if (l.length) L.append(el('h4', '', t), ...l); }, vt = g.resKvar('karta'); if (vt) L.append(el('p', 'vinfo', `Nästa resa går om ${minuter(vt)}. Till dess får du rida.`)); L.classList.toggle('vantar', !!vt);
    const vc = g.varldChef(), vn = g.t.world.vw || 1, S = g.s; if (S.varld > 1 || vn > 1) { // vilken värld
      const l = []; if (vc) l.push(el('p', 'vinfo', `${esc(vc.namn)} har startat rummet och väljer värld. Ni är i ${esc(vNamn(vn))}.`)); else { for (let w = 1; w <= S.varld; w++) { if (w > 1 && w < S.varld - 4) continue;  const [a, b0] = vNiva(w), b = el('button', 'vknapp' + (w === vn ? ' vald' : ''), `${esc(vNamn(w))}<small>${w === vn ? 'Du är här' : `nivå ${a}–${b0}`}</small>`); b.disabled = w === vn; b.onclick = () => g.varldVal(w); l.push(b); } l.push(el('p', 'vinfo', S.varld > 1 ? `${esc(vNamn(S.varld + 1))} öppnas när du har besegrat ${KRAV} olika jättar i ${esc(vNamn(S.varld))}. Du har ${(S.vj[S.varld] || []).length}.` : '')); } grupp('Världar', l);
    }
    if (H && H.typ === 'anfall') { const q = R.find(q => q.r.N === H.by); if (q) grupp('Händer nu', [knapp(q, 'Byn anfalls', 'brinn')]); }
    const by = R.filter(q => !q.a && !q.r.lag), lag = R.filter(q => q.r.lag), jat = R.filter(q => q.a && !q.a.sup), sup = R.filter(q => q.a && q.a.sup); grupp('Byar', by.map(q => knapp(q))); grupp('Läger', lag.map(q => knapp(q, `nivå ${vL(q.r.L, vn)}`))); grupp('Jättar', jat.map(q => knapp(q, `nivå ${g.jNiva(q.a)}`))); grupp('Superjättar', sup.map(q => knapp(q, vn > 1 ? `nivå ${g.jNiva(q.a)}` : 'Sover tills världen blir hårdare'))); K.append(L); L.scrollTop = topp;
  },
  resNu(i) { this.resV = null; this.close(1); this.g.travel(i); },
  // Eldarna ritas ovanpå kartan. Det är de som går att trycka på
  resPunkter(x, at) { this.resP = this.resMal().map(({ r, i }) => { const [a, b] = at(r.x, r.z), v = this.resV === i; x.save(); x.translate(a, b); x.rotate(Math.PI / 4); const s = v ? 11 : 7; x.fillStyle = '#1d2028'; x.fillRect(-s - 2, -s - 2, s * 2 + 4, s * 2 + 4); x.fillStyle = v ? '#fff' : '#ffb13c'; x.fillRect(-s, -s, s * 2, s * 2); x.fillStyle = v ? '#ffb13c' : '#fff0b0'; x.fillRect(-s / 2, -s / 2, s, s); x.restore(); return [a, b, i]; }); },
  // Var folk vill ha hjälp (gult) och var de väntar på dig (grönt)
  uppPunkter(x, at) {
    const g = this.g, S = g.s.upp, M = {}, lagg = (id, t) => { const I = uppInfo(id); M[I.bid] = M[I.bid] || { ...I, n: 0, k: 0 }; M[I.bid][t]++; }; for (const k of g.uppLediga()) lagg(UPP[k].vem, 'n'); for (const k in S) if (UPP[k] && S[k].st === 2) lagg(UPP[k].vem, 'k');
    x.font = '19px "Jersey 15",monospace'; x.textAlign = 'center'; for (const id in M) { const q = M[id], [a, b] = at(q.x, q.z); let X = a + 13; for (const [n, t, c] of [[q.k, '?', '#8df07a'], [q.n, '!', '#ffd34d']]) if (n) { x.fillStyle = '#1d2028'; x.fillRect(X, b + 3, 16, 20); x.fillStyle = c; x.fillText(t, X + 8, b + 19); X += 18; } }
  },
  kartTryck(e) { const c = this.kc.getBoundingClientRect(), X = e.clientX - c.left, Y = e.clientY - c.top; let b = null, bd = 34; for (const q of this.resP || []) { const d = Math.hypot(q[0] - X, q[1] - Y); if (d < bd) { bd = d; b = q; } } const i = b ? b[2] : null; if (i === this.resV) { if (i != null) this.resNu(i); return; } this.resV = i; play('ui'); this.drawMap(); this.resval(); },
};
