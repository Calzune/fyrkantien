// Monsterlägren ute i världen: vakter, hövding och vad som händer när de är borta. Blandas in i Game.
import { propGeo } from './models.js';
import { Vox, cached } from './vox.js';
import { LAGER } from './lagerplats.js';
import { vL } from './world.js';
import { play } from './audio.js';
const rnd = Math.random, fl = Math.floor, PI = Math.PI;
const EFTER = Object.fromEntries(LAGER.map(l => [l.id, l]));
// Elden i ett läger går att resa till när det är befriat
export const REST3 = LAGER.map(l => ({ id: l.id, x: l.x + 2.5, z: l.z + 4.5, n: `elden i ${l.n}`, N: l.n, lag: 1, L: l.L }));
Object.assign(propGeo, {
  lagflagga: fri => cached('lf' + fri, () => { const v = new Vox(20, 13, 2), c = fri ? '#4aa8e8' : '#c8342e', d = fri ? '#2f7ab8' : '#8a2020', m = fri ? '#ffe27a' : '#f4ecd8'; for (let x = 0; x < 20; x++) for (let y = 0; y < 13; y++) if (x < 16 || Math.abs(y - 6) > (x - 15) * 1.4) v.box(x, y, 0, 1, 1, 2, (x + y) % 7 === 0 ? d : c, .05);
    if (fri) v.box(5, 3, 0, 7, 7, 2, m).box(7, 5, 0, 3, 3, 2, c); else v.box(4, 4, 0, 8, 6, 2, m).box(5, 2, 0, 6, 2, 2, m).box(5, 6, 0, 2, 2, 2, '#241f28').box(9, 6, 0, 2, 2, 2, '#241f28').box(6, 2, 0, 1, 1, 2, '#241f28').box(8, 2, 0, 1, 1, 2, '#241f28').box(10, 2, 0, 1, 1, 2, '#241f28'); return v.geo(.15, 0, 6, 1); }),
});
export const Lager = {
  lagRensa() { this.lagF = {}; this.lagSett = {}; this.lagIn = null; this.handBort(); this.haT = 200; },
  lagFri(id) { return (this.s.lager || []).includes(id); },
  lagNara(R = 40) { const p = this.jag; if (this.G || this.borta(p)) return null; return LAGER.find(l => Math.hypot(l.x - p.x, l.z - p.z) < R) || null; },
  lagKvar(id) { const q = `g${id}:`; return this.en.filter(e => !e.dead && e.plats && e.plats.startsWith(q)); },
  lagerPlats(s) { // man har kommit fram till ett läger
    const l = EFTER[s.id], Y = s.y + 1, fri = this.lagFri(l.id); this.lagF = this.lagF || {}; this.lagF[l.id] = this.prop({ kind: 'flagga', r: 0, x: l.x + .5, z: l.z - 5.5, y: Y + 7.6, yaw: -.5, geo: propGeo.lagflagga(fri ? 1 : 0) });
    if (fri) { this.lagVakt(l, Y); this.chest('L' + l.id, l.x + .5, Y, l.z - 8.5, 3, { L: vL(l.L, this.t.world.vw) + 1 }); return; }
    const n = l.L < 5 ? 4 : l.L < 20 ? 5 : 6, L = vL(l.L, this.t.world.vw), P = [[6, 4], [-6, 4], [2, 9], [-8, -5], [8, -6], [0, 6]];
    for (let i = 0; i < n + this.natAntal * 2; i++) { const plats = `g${l.id}:${i}`; if (this.platsFinns(plats)) continue; const q = P[i % 6], ty = l.typ[i % l.typ.length]; this.spawn(ty, l.x + q[0] + (i > 5 ? 2 : 0), l.z + q[1], L + (i & 1), { b: l.b, noDe: 1, plats }); }
    const plats = `g${l.id}:h`; if (!this.platsFinns(plats)) { const e = this.spawn(l.hov[0], l.x + .5, l.z - 4.5, L + 1, { b: l.b, noDe: 1, plats }); this.mast(e, L < 8 ? 1 : 2); e.namn = l.hov[1]; }
    this.lagSett = this.lagSett || {}; this.lagSett[l.id] = 0;
  },
  lagVakt(l, Y) { const i = LAGER.indexOf(l), f = this.folkNy({ id: 'v' + l.id, x: 0, z: 0, yaw: .6, n: l.vakt[0], o: { cls: ['krigare', 'jagare', 'skurk', 'uppfinnare'][i & 3], skin: i % 5, hair: (i * 3) % 6, style: i % 5, chest: { look: ['skinn', 'lappar', 'jarn', 'tyg'][i & 3] } }, hatt: ['stra', 'lykta', 'pals', 'flyg', 'sjal', 'post'][i % 6], bod: `Förrådet i ${l.n}`, prat: [l.vakt[1], 'Vill du köpa något? Allt är beslagtaget, så det är billigt. Nästan.', 'Elden är din så länge du vill. Res hit från kartan när som helst.'] }); f.x = l.x - 3.5; f.z = l.z + 5.5; f.y = Y; Object.assign(f.pr, { x: f.x, y: f.y, z: f.z }); (this.folk = this.folk || this.folkAlla()).push(f); },
  lagerTick(dt) {
    if ((this.lgT = (this.lgT || 0) - dt) > 0) return; this.lgT = .5; const l = this.lagNara(60); if (!l || this.lagFri(l.id) || !this.placed.has('g' + l.id)) return;
    const S = this.lagSett = this.lagSett || {}, k = this.lagKvar(l.id), d = Math.hypot(l.x - this.jag.x, l.z - this.jag.z);
    if (k.length) { S[l.id] = 1; const h = k.find(e => e.plats.endsWith(':h')); if (d < 32 && !this.jag.dead && this.lagIn !== l.id) { this.lagIn = l.id; this.hud.banner(l.n, `Befria lägret, så kan du resa hit. Nivå ${l.L}`); play('wind'); }
      if (h && !h.fj && h.agro && !h.ropat && h.hp < h.max * .5) { h.ropat = 1; play('roar'); this.hud.num(h.x, h.y + h.h + 1.4, h.z, 'Till mig!', 'alert'); for (let i = 0; i < 2 + this.natAntal; i++) { const a = rnd() * 6.28, e = this.spawn(l.typ[i % l.typ.length], h.x + Math.sin(a) * 3, h.z + Math.cos(a) * 3, l.L, { b: l.b, noDe: 1, plats: `g${l.id}:r${i}` }); e.agro = 1; e.st = 'chase'; this.burst(e.x, e.y + .6, e.z, 14, '#d8c8a0', 5); } }
      return; }
    if (S[l.id] && d < 60 && !this.jag.dead) { this.lagBefria(l.id); if (this.nat) this.natUt(['lag', l.id]); }
  },
  lagBefria(id) {
    const l = EFTER[id], s = this.s, st = this.t.world.fixed.find(f => f.id === id); if (!l || this.lagFri(id)) return; s.lager.push(id); s.sett['r_' + id] = 1; const Y = st.y + 1, F = this.lagF && this.lagF[id], n = s.lager.length, g = Math.round(60 + l.L * 26);
    if (F) { this.bort(F); this.lagF[id] = this.prop({ kind: 'flagga', r: 0, x: l.x + .5, z: l.z - 5.5, y: Y + 7.6, yaw: -.5, geo: propGeo.lagflagga(1) }); } this.lagVakt(l, Y); this.chest('L' + id, l.x + .5, Y, l.z - 8.5, 3, { L: l.L + 1 });
    s.gold += g; this.xp(this.natXp(Math.round(this.eXp(l.L) * 9)), 'l' + id); play('level'); this.hud.banner(`${l.n} är befriat!`, `Res hit från kartan. ${n} av ${LAGER.length} läger, +${g} mynt`); this.fx(0, l.x + .5, Y + .1, l.z + .5, 9, '#7fd0ff', 1); this.burst(l.x + .5, Y + 7, l.z - 5, 50, '#7fd0ff', 8, { e: 1 });
    if (n === 6) this.later(4, () => this.segel('lager')); if (n === LAGER.length) this.later(4, () => { this.hud.banner('Alla läger är befriade!', 'Nu sover hela världen lite bättre'); for (let i = 0; i < 6; i++) this.dropB(this.jag.x, this.jag.y + 1, this.jag.z); }); this.hud.quest(this, 1); this.persist();
  },
  lagMal() { const l = this.lagNara(42); if (!l || this.lagFri(l.id) || !this.lagSett || !this.lagSett[l.id]) return null; const k = this.lagKvar(l.id), h = k.find(e => e.plats.endsWith(':h')); if (!k.length) return null; return { t: `Befria ${l.n}`, x: (h || k[0]).x, z: (h || k[0]).z, y: (h || k[0]).y + (h || k[0]).h + 1, sub: `${k.length} monster kvar${h ? `, och hövdingen ${l.hov[1]}` : ''}` }; },
};
export { LAGER };
