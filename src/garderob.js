// Garderoben: plagg som tappas, plockas upp, provas och tas på. Blandas in i Game och Hud.
import * as T from '../lib/three.js';
import { U, beamMat } from './gfx.js';
import { propGeo } from './models.js';
import { PLATS, platsAv, nyttPlagg } from './klader.js';
import { play } from './audio.js';
const $ = id => document.getElementById(id), rnd = Math.random, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const KTAK_KL = 60; // så många plagg ryms i garderoben
export const nyId = s => { let i; do i = 1 + Math.floor(rnd() * 2e9); while (s.kl.some(q => q.id === i) || s.hin.some(q => q.id === i)); return i; };
const PN = { huvud: 'Huvudbonader', mask: 'Ansikte', kropp: 'Dräkter', mantel: 'Mantlar', rygg: 'På ryggen' };

export const Garderob = {
  // Kanske ett plagg. p är chansen
  kanskeP(p, x, y, z) { if (rnd() < p * (1 + (this.st.tur || 0) / 200)) this.dropP(x, y, z); },
  stralar(l, col, h, w = 1) { const b = new T.Mesh(this.beamGeo, beamMat.clone()); for (const k in U) b.material.uniforms[k] = U[k]; const c = parseInt(col.slice(1), 16); b.material.uniforms.uBCol.value.set((c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255); b.scale.set(w, h, w); b.renderOrder = 6; this.scene.add(b); l.b = b; },
  dropP(x, y, z, vill, typ) {
    const g = nyttPlagg(nyId(this.s), vill, typ), a = rnd() * 6.28, l = { k: 'plagg', g, m: this.mesh(propGeo.paket(g.c[0], g.c[1]), x, y, z), x, y, z, vx: Math.cos(a) * 3, vy: 8, vz: Math.sin(a) * 3, t: 0 }; this.stralar(l, g.c[0], 2.2, 1.2); this.loot.push(l); play('rare'); this.fx(0, x, y - .5, z, 3.4, g.c[0], .7);
  },
  gotP(g) { const s = this.s; g.ny = 1; s.kl.push(g); play('level'); this.hud.gotX(g.n, s.sett.klader ? 'Nytt plagg i garderoben' : 'Plagg provar du under Kläder i väskan', g.c[0], 'troja'); s.sett.klader = 1; this.persist(); },
  klaPa(g) { const s = this.s, p = platsAv(g.t); s.klp[p] = s.klp[p] === g.id ? 0 : g.id; delete g.ny; this.redress(); this.persist(); if (this.nat) this.natInfo(); },
};

export const GarderobUI = {
  klBilden(g) { const M = this.klM || (this.klM = new Map()); let u = M.get(g.id); if (!u) { u = this.klBild(g); if (M.size > 90) M.clear(); M.set(g.id, u); } return u; },
  // Bilderna ritas några i taget så att panelen öppnas direkt
  klRita(L) { clearTimeout(this.klT); const steg = () => { let n = 0; while (L.length && n++ < 4) { const [i, g] = L.shift(); i.src = this.klBilden(g); } if (L.length && this.panel === 'bag') this.klT = setTimeout(steg, 30); }; steg(); },
  drawKlad() {
    const g = this.g, s = g.s, ko = [], vs = this.klsort, sel = this.klsel; $('bag-rubrik').hidden = true; { const f = $('p-bag').querySelector('.flikar'); if (f) f.hidden = false; } $('bag-pengar').innerHTML = `<span>${s.kl.length} av ${KTAK_KL} plagg</span>`; this.vaskVal();
    const cell = (q, tom) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'ruta' + (q ? ' har klruta' : '') + (q && q === sel ? ' vald' : ''); if (q) { b.style.setProperty('--r', q.c[0]); const i = document.createElement('img'); i.alt = ''; b.append(i); ko.push([i, q]); if (s.klp[platsAv(q.t)] === q.id && !tom) b.insertAdjacentHTML('beforeend', '<i>✓</i>'); if (q.ny) b.insertAdjacentHTML('beforeend', '<u></u>'); b.setAttribute('aria-label', q.n); } return b; };
    const pa = p => s.klp[p] && s.kl.find(q => q.id === s.klp[p]);
    $('bag-pa').replaceChildren(...Object.keys(PLATS).map(p => { const d = document.createElement('div'), q = pa(p), c = cell(q, 1), n = s.kl.filter(k => platsAv(k.t) === p).length; if (!q) c.setAttribute('aria-label', PLATS[p]); if (vs === p) c.classList.add('sort'); if (n) { const b = document.createElement('b'); b.className = 'antal'; b.textContent = n; c.append(b); } c.onclick = () => { this.klsort = vs === p ? null : p; this.klsel = q || null; play('ui'); this.drawKlad(); }; d.append(c); const t = document.createElement('span'); t.textContent = PLATS[p]; d.append(t); return d; }));
    $('bag-varden').innerHTML = '<p class="klhj">Kläder syns utanpå rustningen och ändrar bara hur du ser ut.</p>';
    const G = $('bag-lista'), sc = this.klsk === (vs || '') ? G.scrollTop : 0, ut = []; this.klsk = vs || ''; for (const p in PLATS) { if (vs && vs !== p) continue; const L = s.kl.filter(k => platsAv(k.t) === p).reverse(); if (!L.length) continue; const h = document.createElement('h4'); h.textContent = PN[p]; ut.push(h); for (const q of L) { const c = cell(q); c.onclick = () => { this.klsel = q === sel ? null : q; delete q.ny; play('ui'); this.drawKlad(); }; ut.push(c); } }
    G.classList.add('klader'); G.replaceChildren(...ut); if (!ut.length) { const p = document.createElement('p'); p.textContent = vs ? 'Inget sådant i garderoben än.' : 'Garderoben är tom. Monster tappar plagg ibland, jättar och stora kistor oftare. Två likadana finns knappt.'; G.append(p); } G.scrollTop = sc;
    const D = $('bag-info'); D.innerHTML = '<canvas id="bag-3d"></canvas>'; this.vy = { t: 'jag', prov: sel }; if (!sel) { D.insertAdjacentHTML('beforeend', `<p>${s.kl.length ? 'Tryck på ett plagg så provar du det.' : 'Här ser du dig själv.'}</p>`); const n = Object.values(s.klp).some(Boolean); if (n) { const K = document.createElement('div'); K.className = 'knappar'; const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Ta av allt'; b.onclick = () => { s.klp = {}; g.redress(); g.persist(); play('ui'); this.drawKlad(); }; K.append(b); D.append(K); } }
    else {
      const p = platsAv(sel.t), pa1 = s.klp[p] === sel.id; D.insertAdjacentHTML('beforeend', `<h3>${esc(sel.n)}</h3><small>${PLATS[p]}</small><div class="fargrad">${sel.c.map(c => `<i style="background:${c}"></i>`).join('')}</div><div class="fast"></div>`); const F = D.querySelector('.fast'), kn = (t, f, c = '') => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.className = c; b.onclick = f; F.append(b); return b; };
      kn(pa1 ? 'Ta av' : 'Ta på', () => { g.klaPa(sel); play('ui'); this.drawKlad(); }, pa1 ? '' : 'bra'); let sak = 0; if (!pa1) { const b = kn('Släng', () => { if (!sak) { sak = 1; b.textContent = 'Säker?'; setTimeout(() => { sak = 0; b.textContent = 'Släng'; }, 2500); return; } s.kl.splice(s.kl.indexOf(sel), 1); this.klsel = null; play('hit'); g.persist(); this.drawKlad(); }); }
    }
    this.klRita(ko);
  },
  // Knapparna Utrustning och Kläder
  vaskVal() {
    let v = $('p-bag').querySelector('.vaskval'); if (!v) { v = document.createElement('div'); v.className = 'vaskval'; $('p-bag').querySelector('.vanster').prepend(v); } v.hidden = !!this.shop; const s = this.g.s; v.replaceChildren(...[['Utrustning', 0], ['Kläder', 1]].map(([t, k]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.className = !!this.vkl === !!k ? 'pa' : ''; if (k && !this.vkl && s.kl.some(q => q.ny)) b.insertAdjacentHTML('beforeend', '<i>!</i>'); b.onclick = () => { this.vkl = k; this.sel = null; this.vsub = null; this.klsel = null; play('ui'); this.drawBag(); }; return b; }));
  },
};
