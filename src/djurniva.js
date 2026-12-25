// Djurnivåer: följeslagaren lär sig av varje monster ni slår ihop. Blandas in i Game.
import * as T from '../lib/three.js';
import { Vox, cached } from './vox.js';
import { modelMat } from './gfx.js';
import { DJUR } from './resor.js';
import { play } from './audio.js';
export const DTAK = 20, KONST = [[5, 'Apport', 'Springer och hämtar mynt och prylar åt dig'], [10, 'Storbett', 'Var tionde sekund gör ett bett tre gånger så ont och gör monstret yrt'], [15, 'Livvakt', 'Kastar sig emellan när du är på väg att svimma. En gång var femte minut'], [20, 'Guldkrona', 'Nyttan blir ännu bättre, och alla ser vem som bestämmer']];
const behov = n => 6 + Math.round(n ** 1.75), SUM = [0]; for (let i = 1; i < DTAK; i++) SUM.push(SUM[i - 1] + behov(i));
export const djurNiva = xp => { let n = 1; while (n < DTAK && xp >= SUM[n]) n++; return n; };
export const djurDel = xp => { const n = djurNiva(xp); return n >= DTAK ? 1 : (xp - SUM[n - 1]) / (SUM[n] - SUM[n - 1]); };
const krona = () => cached('djkr', () => { const v = new Vox(9, 6, 9); for (let x = 0; x < 9; x++) for (let z = 0; z < 9; z++) { const d = Math.hypot(x - 4, z - 4); if (d > 2.9 && d < 4.6) v.box(x, 0, z, 1, 2, 1, '#ffd34d', .05); } for (const [x, z] of [[4, 0], [4, 8], [0, 4], [8, 4], [1, 1], [7, 1], [1, 7], [7, 7]]) v.box(x, 2, z, 1, 2, 1, '#ffe27a'); v.set(4, 4, 8, '#ff5a6a').set(4, 4, 0, '#7fd8ff'); v.glow('#ffe27a', '#ff5a6a', '#7fd8ff'); return v.geo(.055, 4.5, 0, 4.5); });
const bx = new T.Box3();
// Kronan svävar över huvudet på alla sorters djur
export function kronDjur(a, n, sc) { if (a.kron) { a.root.remove(a.kron); a.kron = null; } if (n < DTAK) return; const p = a.root.position.clone(), r = a.root.rotation.y; a.root.position.set(0, 0, 0); a.root.rotation.y = 0; a.root.updateMatrixWorld(true); bx.setFromObject(a.root); const m = a.kron = new T.Mesh(krona(), modelMat); m.position.y = (bx.max.y + .12) / sc; m.scale.setScalar(1 / sc); a.root.add(m); a.root.position.copy(p); a.root.rotation.y = r; }
export const Djurniva = {
  djN(k = this.s.pet || 'rav') { return this.s.fox ? djurNiva(this.s.petx[k] || 0) : 1; },
  djNytta() { const n = this.djN(); return (1 + .03 * (n - 1)) * (n >= DTAK ? 1.25 : 1); },
  djurXp(e) { this.djurLar(e.boss ? e.mini ? 15 : e.B.eft ? 60 : 40 : e.riv ? 15 : e.mast ? 8 : e.T.elite ? 4 : 1); },
  djurLar(v) {
    const s = this.s, k = s.pet || 'rav', f = this.pet; if (!s.fox || !f.on) return; const a = this.djN(k); if (a >= DTAK) return; s.petx[k] = Math.min(SUM[DTAK - 1], (s.petx[k] || 0) + v); const n = this.djN(k); if (n === a) return; this.recalc(); const K = KONST.find(q => q[0] === n); play(K ? 'level' : 'yip'); this.burst(f.x, f.y + .6, f.z, K ? 30 : 12, '#ffe27a', 4, { e: 1 }); this.hud.num(f.x, f.y + 1.8, f.z, `Nivå ${n}`, 'heal');
    if (K) { this.hud.toast(`${DJUR[k].n} är nivå ${n} och kan nu ${K[1].toLowerCase()}. ${K[2]}.`); if (n === DTAK) kronDjur(f.a, n, DJUR[k].sc); }
  },
  // Närmaste sak som är värd att springa efter
  apport(f) {
    if (this.djN() < 5 || this.riding || this.p.dead) return null; const p = this.p; let b = null, bd = 17; for (const l of this.loot) { if (l.hem || l.t < .8 || l.it && this.fullVaska() || l.k === 'agg' || l.k === 'hin' || l.k === 'plagg') continue; const d = Math.hypot(l.x - p.x, l.z - p.z); if (d > 4.4 && d < bd && Math.abs(l.y - p.y) < 6) { bd = d; b = l; } }
    if (b && Math.hypot(b.x - f.x, b.z - f.z) < 1.3) { play('yip', .2); f.vy = 4; for (const l of this.loot) if (!(l.it && this.fullVaska()) && Math.hypot(l.x - f.x, l.z - f.z) < 3.4) l.hem = 1; return null; } return b;
  },
  storbett(f, t) { if (this.djN() < 10 || (f.stT || 0) > this.time) return 1; f.stT = this.time + 10; play('crit'); this.hud.num(t.x, t.y + t.h + 1.6, t.z, 'Storbett!', 'perf'); this.fx(6, t.x, t.y + t.h * .5, t.z, 1.5, '#ffe27a', .25); if (!t.boss) t.stun = Math.max(t.stun || 0, 1); return 3; },
  djurRadda() {
    const f = this.pet, p = this.p; if (this.djN() < 15 || !f.on || (f.raT || 0) > this.time) return false; f.raT = this.time + 300; const h = Math.round(this.st.hp * .35); p.hp = 1; p.inv = 2.2; this.heal(h); f.x = p.x + Math.sin(p.yaw) * 1.2; f.z = p.z + Math.cos(p.yaw) * 1.2; f.y = p.y + .4; f.vy = 7; play('yip'); play('perfect'); this.hud.banner(DJUR[this.s.pet || 'rav'].n + ' räddade dig!', 'Det kommer du att få höra i fem minuter.'); this.fx(0, p.x, p.y + .2, p.z, 7, '#ffe27a', .7); this.each(p.x, p.y, p.z, 7, q => this.dmg(q, 1, { pet: 1, dj: 1, kb: 14, stun: 1 })); return true;
  },
};
