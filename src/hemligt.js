// Hemligheter: vättar, skattkartor, önskebrunnar, sjungande stenar, flygande öar och vandrande handlare. Blandas in i Game.
import { propGeo } from './models.js';
import './saker.js';
import { SEA, TOWER, VILLAGE, PORTAL, BRIDGE } from './world.js';
import { BYAR } from './byar.js';
import { GROTTOR, plan } from './grottor.js';
import { play } from './audio.js';
import { makeItem } from './items.js';
import { beamMat, U } from './gfx.js';
import * as T from '../lib/three.js';
const rnd = Math.random, fl = Math.floor, PI = Math.PI;
const B = (i, x, z) => [BYAR[i].x + .5 + x, BYAR[i].z + .5 + z];
const gro = i => { const g = GROTTOR[i]; return s => { const r = plan(s).R.S; return [g.x + .5 + r.x - 4, g.z + .5 + r.z - 4]; }; };
// Tolv vättar. [namn, plats, höjd över marken att leta golv från, ledtråd]
export const VATTAR = [
  { id: 'v0', n: 'Tornvätten', p: [TOWER.x - 4.5, TOWER.z + 4.5], y: 70, tips: 'Bor högt och klagar på utsikten.' }, { id: 'v1', n: 'Klippvätten', p: [-46.5, 63.5], tips: 'Sitter i skuggan av något som hänger.' },
  { id: 'v2', n: 'Brovätten', p: [BRIDGE.x - 11.5, BRIDGE.z - 5.5], tips: 'Tar betalt för en bro han inte har byggt.' }, { id: 'v3', n: 'Halmvätten', p: [VILLAGE.x - 13.5, VILLAGE.z - 14], tips: 'Gömmer sig bakom ett hus i Halmbo.' },
  { id: 'v4', n: 'Lägervätten', p: [-19.5, -13.5], tips: 'Tjuvlyssnar på Moster Tröskel.' }, { id: 'v5', n: 'Portvätten', p: [PORTAL.x + 14.5, PORTAL.z + 9.5], tips: 'Tror att han vaktar Runporten.' },
  { id: 'v6', n: 'Skeppsvätten', p: B(0, 12, 15), y: 6, tips: 'Första styrman på ett torrt skepp.' }, { id: 'v7', n: 'Storstugevätten', p: B(1, 3, -19), y: 2, tips: 'Värmer sig inne i den största stugan i Brrby.' },
  { id: 'v8', n: 'Läsvätten', p: B(2, 8.5, -22.5), tips: 'Pluggar bakom lärosätet i Svampsala.' }, { id: 'v9', n: 'Molnvätten', p: B(3, 14.5, -5.5), y: 63, luft: 1, tips: 'Bakom en kvarn som mal luft.' },
  { id: 'v10', n: 'Rotvätten', p: gro(0), grotta: 0, tips: 'Bakom en sprucken vägg i Rotkällaren.' }, { id: 'v11', n: 'Frysvätten', p: gro(2), grotta: 2, tips: 'Bakom en sprucken vägg i Kylskåpet.' },
];
const VPRAT = ['Oj! Du såg mig inte. Säg att du inte såg mig.', 'Attans. Jag stod ju helt still!', 'Tyst! Jag är en sten med mössa.', 'Tre hundra år utan att bli hittad, och så kommer du.', 'Okej, du vann. Nu är det min tur att leta. Göm dig!'];

export const Hemligt = {
  // Små platser ute i världen
  hemPlats(s, L, Y) {
    const x = s.x + .5, z = s.z + .5;
    if (s.kind === 'brunn') this.prop({ kind: 'brunn', id: s.id, x, y: Y, z, r: 3.6, label: 'Kasta i mynt' });
    else if (s.kind === 'vagn') { const f = this.folkNy({ id: s.id, x: 0, z: 0, yaw: 0, n: 'Vagn-Vera', o: { cls: 'skurk', skin: 3, hair: 5, style: 3, chest: { look: 'runa' } }, hatt: 'stra', bod: 'Vagn-Veras vagn', lyx: 1, karta: 1, prat: ['Jag har allt! Utom kvitton.', 'Hittar du mig här i morgon är det en annan Vera.', 'Skattkartor? Självklart. Äkta? Nästan alla.'] }); f.x = x + 2; f.z = z + 3.5; f.y = Y; Object.assign(f.pr, { x: f.x, y: f.y, z: f.z }); (this.folk = this.folk || this.folkAlla()).push(f); }
    else if (s.kind === 'stenar') { if (this.s.open.includes(s.id)) this.chest(s.id, x, Y, z, 2, {}); else this.tonGata({ id: s.id, x, y: Y, z, q: 2.8, n: 5, L: L + 1, sak: o => this.prop(o), rar: rnd() < .4 ? 3 : 2, ute: 1 }); }
    else if (s.kind === 'himmel') { this.chest(s.id, x + 1, Y, z + 2, 3, { L: L + 1 }); this.varmluft(x + 13, z + 1, Y + 7); }
    else if (s.kind === 'vrak') { this.chest(s.id, x - 6, Y + 3, z, 2, { L: L + 1, yaw: PI / 2 }); if (!this.s.open.includes(s.id)) { for (let i = 0; i < 4; i++) { const plats = `g${s.id}:${i}`; if (this.platsFinns(plats)) continue; const e = this.spawn('skramlare', x + 2 - i * 2, z + 6 * (i & 1 ? 1 : -1), L, { noDe: 1, plats }); if (!i) { this.mast(e, 1); e.namn = 'Kapten Knota'; } } if (!this.s.open.includes('f' + s.id)) this.prop({ kind: 'flaska', id: s.id, x: x + 9.5, y: this.t.floor(x + 9.5, Y + 6, z + 3), z: z + 3, geo: propGeo.flaska(), sc: 1.4, r: 2.2, label: 'Ta flaskposten', snurr: 1 }); } }
  },
  varmluft(x, z, topp) { // en ny pelare av varm luft
    const y = Math.max(SEA, this.t.world.colH(fl(x), fl(z))) + 1, t = { x, z, y, top: topp - y, r: 3.4 }; this.varm = this.varm || []; const g = new T.BoxGeometry(t.r * 1.9, 1, t.r * 1.9, 1, 1, 1); g.translate(0, .5, 0); g.setIndex([...g.index.array].filter((_, i) => { const f = (i / 6) | 0; return f !== 2 && f !== 3; })); const m = new T.Mesh(g, beamMat.clone()); for (const k in U) m.material.uniforms[k] = U[k]; m.material.uniforms.uBMode.value = 1; m.material.uniforms.uBCol.value.set(.75, .95, 1); m.position.set(x, y, z); m.scale.y = t.top; m.renderOrder = 6; this.scene.add(m); t.m = m; this.varm.push(t); return t;
  },
  brunnUse(o) {
    const s = this.s, p = this.p, pr = 15 + s.level * 6; if (this.brT > this.time) { this.hud.toast('Brunnen smälter den förra slanten.'); return; } if (s.gold < pr) { play('no'); this.hud.toast(`Brunnen vill ha ${pr} mynt. Den har sett din plånbok.`); return; } s.gold -= pr; this.brT = this.time + 3; play('coin'); play('splash'); this.burst(o.x, o.y + 1.4, o.z, 20, '#bfeeff', 5, { up: 6 });
    this.later(.9, () => {
      const r = rnd(), L = s.level, x = o.x, y = o.y + 2.4, z = o.z; if (r < .3) { this.drop(makeItem(L, s.cls, { s, luck: 4 }), x, y, z); this.hud.toast('Brunnen rapar upp något.'); } else if (r < .5) { this.dropB(x, y, z); this.dropB(x, y, z); this.hud.toast('Plopp! Kraftklossar.'); } else if (r < .62) { for (let i = 0; i < 12; i++) this.dropC('mynt', x, y, z, Math.ceil(pr / 5)); this.hud.toast('Brunnen ger växel tillbaka. Det är nytt.'); }
      else if (r < .75) { p.mat = 60; this.hud.banner('Mums!', 'Halv gång mer skada i en minut'); play('level'); } else if (r < .84) { this.kartaNy(); } else if (r < .92) { this.hud.toast('En röst ur djupet: ”Nästa.”'); play('surr'); } else { this.hud.toast('Något tar emot myntet. Och vill ha mer.'); for (let i = 0; i < 3; i++) this.spawn('slemkub', x + Math.cos(i * 2.1) * 4, z + Math.sin(i * 2.1) * 4, Math.max(1, this.t.world.regionLevel(x, z)), { st: 'chase', agro: 1 }); } this.persist();
    });
  },
  // ---- skattkartor ----
  kartaNy() {
    const s = this.s, p = this.p; if (s.skatt) { this.hud.toast('Du har redan en skattkarta. Den nya säger samma sak, fast högre.'); s.gold += 20 + s.level * 4; return; }
    for (let i = 0; i < 60; i++) { const a = rnd() * 6.28, d = 90 + rnd() * 130, x = Math.round(p.x + Math.sin(a) * d), z = Math.round(p.z + Math.cos(a) * d), w = this.t.world, h = w.colH(x, z); if (h < SEA + 3 || h > 66 || this.safe(x, z) || w.regionLevel(x, z) > s.level + 3 || w.fixed.some(f => Math.hypot(f.x - x, f.z - z) < f.r + 30) || w.stampsNear(x, z).some(f => Math.hypot(f.x - x, f.z - z) < f.r * 1.6 + 6)) continue; s.skatt = { x, z, n: 3 }; s.folj = '!skatt'; this.hud.gotX('Skattkarta', 'Krysset är utritat på din karta', '#f0e2b8', 'karta'); play('rare'); this.hud.quest(this, 1); this.persist(); return; }
    this.hud.toast('Kartan var för blöt för att läsa.');
  },
  skattTick() {
    const s = this.s, p = this.p, k = s.skatt; if (this.krx && (!k || this.krx.x !== k.x + .5)) { this.bort(this.krx); this.krx = null; } if (!k || this.krx) return; if (Math.hypot(k.x - p.x, k.z - p.z) > 60 || !this.t.ready(k.x, k.z)) return; this.krx = this.prop({ kind: 'grav', x: k.x + .5, z: k.z + .5, y: this.t.floor(k.x + .5, 95, k.z + .5) - .1, geo: propGeo.kryss(), r: 2.6, label: 'Gräv' });
  },
  gravUse(o) {
    const s = this.s, k = s.skatt; if (!k || this.gvT > this.time) return; this.gvT = this.time + .45; k.n--; play('slam', 0); this.shake = .2; this.burst(o.x, o.y + .3, o.z, 22, '#a8743f', 6, { s: .3 }); if (k.n > 0) { this.hud.num(o.x, o.y + 1.4, o.z, ['Nästan!', 'Djupare!'][k.n & 1], 'perf'); return; }
    const L = Math.max(1, Math.min(s.level + 1, this.t.world.regionLevel(o.x, o.z) + 1)), id = 'x' + (s.skatter || 0) + '_' + k.x; s.skatt = null; if (s.folj === '!skatt') s.folj = null; s.skatter = (s.skatter || 0) + 1; this.bort(o); this.krx = null; this.chest(id, o.x, o.y + .1, o.z, 3, { L }); this.hud.banner('En skatt!', `Din ${s.skatter}:a uppgrävda`.replace(/(\d*[3-9]|\d*1\d|\d*0):a/, '$1:e')); play('legend');
    if (rnd() < .6) this.later(.8, () => { this.hud.toast('Någon hade visst inte glömt den.'); for (let i = 0; i < 3; i++) { const e = this.spawn('skramlare', o.x + Math.cos(i * 2.1) * 4, o.z + Math.sin(i * 2.1) * 4, L, { st: 'chase', agro: 1, noDe: 1 }); if (!i) this.mast(e, 1); } }); if (s.skatter === 3) this.later(4, () => this.segel('skatt')); this.persist();
  },
  // ---- vättar ----
  vattTick(dt) {
    this.vtT = (this.vtT || 0) - dt; if (this.vtT > 0) return; this.vtT = .8; const s = this.s, p = this.p, V = this.vat = this.vat || {}; this.skattTick();
    for (const v of VATTAR) { const har = s.vatt.includes(v.id); if (har && !V[v.id]) continue; if (typeof v.p === 'function') v.p = v.p(this.t.world.fixed.find(f => f.id === GROTTOR[v.grotta].id)); let [x, z] = v.p; const d = Math.hypot(x - p.x, z - p.z); if (V[v.id]) { if (har || d > 75) { this.bort(V[v.id]); delete V[v.id]; } continue; } if (d > 60 || !this.t.ready(fl(x), fl(z))) continue; let y; if (v.grotta !== undefined) y = this.t.world.fixed.find(f => f.id === GROTTOR[v.grotta].id).y + 1; else { const h = this.t.world.colH(fl(x), fl(z)) + 1; y = v.luft ? v.y : this.t.floor(x, v.y ? h + v.y : h + 1, z); } let ok = 0; for (let i = 0; i < 60 && !ok; i++) { const a = i * 2.4, q = Math.sqrt(i) * .75, X = v.p[0] + Math.cos(a) * q, Z = v.p[1] + Math.sin(a) * q, Y = v.grotta !== undefined ? y : this.t.floor(X, y + 1, Z), T = (j, b = 0, c = 0) => this.t.solid(fl(X) + b, fl(Y) + j, fl(Z) + c); if (Math.abs(Y - y) < 3 && !T(0) && !T(1) && T(-1) && !!T(0, 1) + !!T(0, -1) + !!T(0, 0, 1) + !!T(0, 0, -1) < 3) { ok = 1; x = X; z = Z; y = Y; } } V[v.id] = this.prop({ kind: 'vatte', v, x, y, z, yaw: rnd() * 6, geo: propGeo.vatte(), r: 2.2, label: 'Hittad!' }); }
    for (const k in V) if (rnd() < .3 && Math.hypot(V[k].x - p.x, V[k].z - p.z) < 16) { play('fniss', 2); break; }
  },
  vattUse(o) {
    const s = this.s, v = o.v; if (s.vatt.includes(v.id)) return; s.vatt.push(v.id); const n = s.vatt.length; play('fniss', 0); play('rare'); this.burst(o.x, o.y + .6, o.z, 30, '#e8404a', 5, { e: 1 }); this.fx(1, o.x, o.y + .1, o.z, 2, '#8df07a', .8); this.bort(o); delete this.vat[v.id]; this.hud.banner(`${v.n} hittad!`, `${n} av ${VATTAR.length} vättar`); this.hud.toast(`”${VPRAT[n % VPRAT.length]}”`); const L = s.level; this.dropB(o.x, o.y + 1, o.z); for (let i = 0; i < 4; i++) this.dropC('mynt', o.x, o.y + 1, o.z, 4 + L * 2);
    if (n === 4) this.later(1.5, () => this.drop(makeItem(L, s.cls, { r: 3 }), o.x, o.y + 1, o.z)); if (n === 8) this.later(3, () => this.segel('natt')); if (n === VATTAR.length) this.later(3, () => this.giveRide('hona')); this.persist();
  },
};
