// Portvakten: härskaren längst in i tvillinggrottorna. En port med armar, ben och åsikter. Den går bara att skada när någon håller den öppen.
import { MODELS, propGeo, Actor } from './models.js';
import { Vox, cached } from './vox.js';
import { hash2 } from './world.js';
import { play } from './audio.js';
const PI = Math.PI, rnd = Math.random, S = Math.sin, C = Math.cos;

export const MINI3 = [
  { id: 'portvakten', name: 'Portvakten', hp: 41, dmg: 1.6, r: 1.9, h: 6, sp: 2.8, col: '#a8743f', add: 'skramlare', tip: 'Den är låst. Ställ er på den lysande plattan, så går den upp.', arg: ['”Vi har stängt!”', '”Dubbelt låst. Och nu är jag arg.”'] },
];

Object.assign(MODELS, {
  portvakten() { // en stenport på två ben. Dörrarna sitter på gångjärn, och där inne lyser något
    const s = .2, sten = '#7d7a92', b = cached('pv1', () => { const v = new Vox(26, 30, 9); v.box(0, 0, 0, 26, 3, 9, sten, .16); v.box(0, 3, 0, 4, 22, 9, sten, .16).box(22, 3, 0, 4, 22, 9, sten, .16); v.box(0, 22, 0, 26, 5, 9, sten, .16); v.box(3, 27, 1, 20, 2, 7, sten, .16).box(8, 29, 2, 10, 1, 5, sten, .16); v.box(4, 3, 0, 18, 19, 2, '#2a2436', .1);
      for (let y = 3; y < 22; y++) for (let x = 4; x < 22; x++) { const d = Math.hypot(x - 12.5, (y - 12) * .9); if (d < 7.4) v.set(x, y, 2, d < 3 ? '#fff6c8' : d < 5.4 ? '#ffcf3c' : '#c49aff'); if (d < 2.6) v.box(x, y, 3, 1, 1, 2, '#fff6c8'); }
      v.box(4, 23, 8, 6, 3, 1, '#ffe27a').box(16, 23, 8, 6, 3, 1, '#ffe27a').box(7, 23, 8, 2, 2, 1, '#1d2028').box(17, 23, 8, 2, 2, 1, '#1d2028'); v.box(3, 26, 7, 8, 1, 2, '#4a475c').box(15, 26, 7, 8, 1, 2, '#4a475c'); for (let i = 0; i < 12; i++) v.box(hash2(i, 1, 5) * 24 | 0, 27 + (hash2(i, 2, 5) * 2 | 0), 1 + (hash2(i, 3, 5) * 6 | 0), 2, 1, 2, '#5f9a48'); v.glow('#fff6c8', '#ffcf3c', '#c49aff', '#ffe27a'); return v.geo(s, 13, 0, 4.5); });
    const dorr = vand => cached('pv2' + vand, () => { const v = new Vox(9, 19, 2); v.box(0, 0, 0, 9, 19, 2, '#8a5a34', .12); for (let x = 2; x < 9; x += 3) v.box(x, 0, 0, 1, 19, 2, '#5f3c22'); for (const y of [2, 9, 15]) v.box(0, y, 0, 9, 2, 2, '#5b6470', .08); const h = vand ? 1 : 6; v.box(h, 7, 1, 2, 1, 1, '#ffcf3c').box(h, 5, 1, 1, 2, 1, '#ffcf3c').box(h + 1, 5, 1, 1, 2, 1, '#ffcf3c').box(h, 4, 1, 2, 1, 1, '#ffcf3c'); v.box(vand ? 3 : 1, 12, 1, 5, 2, 1, '#ffcf3c').box(vand ? 4 : 2, 12, 1, 3, 1, 1, '#1d2028'); return v.geo(s, vand ? 9 : 0, 0, 0); });
    const arm = cached('pv3', () => { const v = new Vox(6, 15, 6); v.box(1, 4, 1, 4, 11, 4, '#6a677e', .14); v.box(0, 0, 0, 6, 5, 6, sten, .14); v.box(0, 11, 0, 6, 2, 6, '#ffcf3c', .06); return v.geo(s, 3, 14, 3); }), leg = cached('pv4', () => new Vox(7, 7, 9).box(1, 2, 1, 5, 5, 6, '#6a677e', .14).box(0, 0, 0, 7, 3, 9, sten, .14).geo(s, 3.5, 7, 4));
    const w = cached('pv5', () => { const v = new Vox(11, 32, 3); v.box(4, 6, 0, 3, 18, 3, '#ffcf3c', .06); v.box(7, 6, 0, 4, 3, 3, '#ffcf3c', .06).box(7, 11, 0, 3, 3, 3, '#ffcf3c', .06); for (let y = 0; y < 9; y++) for (let x = 0; x < 11; x++) { const d = Math.hypot(x - 5, y - 4 - 0) ; if (d < 5.2 && d > 2.6) v.box(x, y + 23, 0, 1, 1, 3, '#e8b030'); } return v.geo(s * .95, 5, 26, 1.5); });
    const a = new Actor([['legR', leg, -6 * s, 7 * s, 0], ['legL', leg, 6 * s, 7 * s, 0], ['torso', b, 0, 5 * s, 0], ['dorrL', dorr(0), -9 * s, 3 * s, 3.2 * s, 'torso'], ['dorrR', dorr(1), 9 * s, 3 * s, 3.2 * s, 'torso'], ['armR', arm, -15.4 * s, 19 * s, 0, 'torso'], ['armL', arm, 15.4 * s, 19 * s, 0, 'torso'], ['weapon', w, 0, -13 * s, 1.5 * s, 'armR']]); a.kind = 'biped'; a.heavy = 1; a.top = 6.4; return a;
  },
});
Object.assign(propGeo, {
  slagdorr: () => cached('pvd', () => { const v = new Vox(12, 19, 2); v.box(0, 0, 0, 12, 19, 2, '#8a5a34', .12); for (let x = 2; x < 12; x += 3) v.box(x, 0, 0, 1, 19, 2, '#5f3c22'); for (const y of [2, 9, 15]) v.box(0, y, 0, 12, 2, 2, '#5b6470', .08); v.box(9, 7, 0, 2, 2, 2, '#ffcf3c'); return v.geo(.2, 6, 0, 1); }),
  brev: () => cached('pvb', () => { const v = new Vox(8, 6, 1); v.box(0, 0, 0, 8, 6, 1, '#fff6ec', .04); v.box(0, 5, 0, 8, 1, 1, '#d8c9b0'); for (let i = 0; i < 4; i++) v.set(i, 5 - i, 0, '#d8c9b0').set(7 - i, 5 - i, 0, '#d8c9b0'); v.box(3, 1, 0, 2, 2, 1, '#e8504a'); return v.geo(.13, 4, 3, .5); }),
  storn: () => cached('pvn', () => { const v = new Vox(9, 17, 2); v.box(4, 0, 0, 2, 12, 2, '#ffcf3c', .06).box(6, 0, 0, 3, 2, 2, '#ffcf3c').box(6, 4, 0, 2, 2, 2, '#ffcf3c'); for (let y = 0; y < 7; y++) for (let x = 0; x < 9; x++) { const d = Math.hypot(x - 4.5, y - 3); if (d < 3.9 && d > 1.7) v.box(x, y + 10, 0, 1, 1, 2, '#e8b030'); } return v.geo(.15, 4.5, 0, 1); }),
});

export const Portvakt = {
  portvakten(e, d, f, r) {
    const tm = e.tm, P2 = e.P2, p = this.p, j = this.jag, k = e.n % 4, y = e.y, topp = y + e.h + .6;
    if (k === 1) { // knackar på: ringar att hoppa över
      const w = 1 * tm, N = P2 ? 5 : 3; this.hud.num(e.x, topp, e.z, ['Knack knack!', 'Vem där?', 'Öppna!'][(e.n >> 2) % 3], 'alert'); this.tell(0, e.x, y, e.z, 3.6, 3.6, 0, w, () => { for (let i = 0; i < N; i++) this.vag(e, e.x, e.z, 19, 10, .8, '#ffcf3c', i * .8); this.bra(e, 3.6, e.x, e.z, 1); }); return [w, N * .8 + .4];
    }
    if (k === 3) { // räkningar ur brevinkastet
      const w = .9 * tm, V = P2 ? 18 : 12, A = P2 ? 3 : 2; this.hud.num(e.x, topp, e.z, 'Post!', 'alert'); this.later(w, () => { for (let v = 0; v < V; v++) this.later(v * .15, () => { if (e.dead || e.sleep) return; if (v % 3 === 0) play('shot', .1); for (let i = 0; i < A; i++) { const a = f + v * .4 + i * 6.283 / A, o = this.mesh(propGeo.brev(), e.x, y + 1.1, e.z); o.scale.setScalar(1.3); this.shots.push({ m: o, x: e.x + S(a) * (e.r + .4), y: y + 1.1, z: e.z + C(a) * (e.r + .4), vx: S(a) * 8.5, vy: 0, vz: C(a) * 8.5, foe: e, dmg: e.dm * .55, life: 0, max: 2.2, seen: new Set(), col: '#fff6ec', plan: 1 }); } }); }); return [w, V * .15 + .9, 1];
    }
    if (d < 7.5 && r < .5) { this.smack(e, e.x + S(f) * 3.4, e.z + C(f) * 3.4, 4.6, 1.2, 1 * tm, { col: '#ffcf3c' }); return [1 * tm, 1.7, 1.4]; }
    if (r < .78) { // kastar en dörr som kommer tillbaka
      const w = 1.05 * tm, V = P2 ? [-.38, .38] : [0]; this.hud.num(e.x, topp, e.z, 'Smäll igen!', 'alert'); e.yaw = f;
      for (const da of V) { const a = f + da; this.tell(1, e.x + S(a) * 8.5, y, e.z + C(a) * 8.5, 1.8, 8, a + PI, w, () => {
        play('swing'); play('roll'); const x0 = e.x, z0 = e.z, m = this.mesh(propGeo.slagdorr(), x0, y + .2, z0); let sist = -1; this.run((dt, t) => { const u = t / 1.7, q = 1.6 + S(Math.min(1, u) * PI) * 14.5, x = x0 + S(a) * q, z = z0 + C(a) * q; m.position.set(x, y + .2, z); m.rotation.y = t * 13; if (rnd() < dt * 20) this.burst(x, y + .3, z, 1, '#a8743f', 3); if (t - sist > .7 && Math.hypot(j.x - x, j.z - z) < 1.9 && j.y - y < 2.8) { sist = t; this.hurt(e.dm * .9, e); } return u >= 1; }, m); }); }
      return [w, 2, 1.2];
    }
    this.regnar(e, P2 ? 10 : 7, propGeo.storn(), 1.5, .75, '#ffcf3c'); return [1.2, .9, 0, 1];
  },
};
