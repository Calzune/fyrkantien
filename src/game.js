// Själva spelet: spelare, monster, strid, byten, uppdrag. Ritar inget själv utom att flytta figurer.
import * as T from '../lib/three.js';
import { THERMALS, H, SEA, B, TOWER, ARENA, ARENOR, CAMP, VILLAGE, PORTAL, hash2, ALLA, SUPER } from './world.js';
import { Varldar } from './varldar.js';
import { Super } from './superjattar.js';
import { Rival } from './rival.js';
import { Jattekraft } from './jattekraft.js';
import { Efter } from './efterlyst.js';
import { Djurniva } from './djurniva.js';
import { Dyk, DYKO } from './dyk.js';
import { Fiske } from './fiske.js';
import { setVarld } from './gfx.js';
import { BYAR } from './byar.js';
import { modelMat, partMat, blobMat, tellMat, beamMat, U, decorMat } from './gfx.js';
import { hero, MODELS, propGeo } from './models.js';
import './models2.js';
import { animate } from './anim.js';
import { input, take } from './input.js';
import { play, setWind } from './audio.js';
import { CLASS, KIND, KIND2, makeItem, starter, stats, xpNeed, RARC, migrate } from './items.js';
import { RUM, direkt } from './vaska.js';
import { Gnistor } from './gnistor.js';
import { Kraft } from './kraft.js';
import { Boss, BOSSAR } from './boss.js';
import { Resor, NYTTA } from './resor.js';
import { FAROR, Faror, NATT } from './faror.js';
import { Halor } from './halor.js';
import { BIOT2 } from './nyland.js';
import './jattar2.js';
import { Saga, SAGA0, SAGASLUT } from './saga.js';
import { Folk, REST2, SEGEL } from './folk.js';
import { Uppdrag } from './uppdrag.js';
import { GROTTOR, plan } from './grottor.js';
import { Smabossar } from './smabossar.js';
import { Virr } from './virr.js';
import { Tva } from './tva.js';
import { Portvakt } from './portvakt.js';
import { Jakt } from './jakt.js';
import { Klasser } from './klasser.js';
import { Klasser2 } from './klasser2.js';
import { Klasser3 } from './klasser3.js';
import { Skepnad, SKEP } from './skepnad.js';
import { Lager, LAGER, REST3 } from './lager.js';
import { Handelse } from './handelse.js';
import { Hemligt } from './hemligt.js';
import { Kompis } from './kompis.js';
import { Slag2 } from './slag2.js';
import { Smedja } from './smedja.js';
import { Formagor, fmStd } from './formagor.js';
import { Sving } from './sving.js';
import { paAv } from './klader.js';
import { Garderob, KTAK_KL } from './garderob.js';
import { Ridd, HART, HTAK } from './ridd.js';
import { Sallskap } from './sallskap.js';
import { Ihop } from './ihop.js';
import { iHav } from './havet.js';
import { Skepp } from './skepp.js';
import { Havsdjur } from './havsdjur.js';
import { Hamn, HAMN } from './hamn.js';

const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, fl = Math.floor, rnd = Math.random, PI = Math.PI;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const angD = (a, b) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; };
const G = 27, ZED = new T.Vector3(0, 0, 1);

export const TYPES = {
  skivling: { name: 'Skivling', hp: 1, dmg: 1, sp: 4.3, r: .5, h: 1.6, range: 1.75, wind: .58, rec: .95, xp: 1, poise: 1 },
  kottjon: { name: 'Kottjon', hp: .85, dmg: .85, sp: 3.9, r: .5, h: 1.7, range: 13, keep: 6.5, wind: .7, rec: 1.5, xp: 1.1, poise: 1, ranged: 1 },
  hornbagge: { name: 'Hornbagge', hp: 1.5, dmg: 1.35, sp: 4.5, r: .65, h: 1.15, range: 8, wind: .85, rec: 1.35, xp: 1.4, poise: 2, charge: 1 },
  guldgris: { name: 'Guldgris', hp: 5.5, dmg: 0, sp: 8.4, r: .55, h: 1.2, range: 0, wind: 1, rec: 1, xp: 5, poise: 2, flee: 1 },
  guldvagn: { name: 'Guldvagnen', hp: 13, dmg: 0, sp: 8.2, r: .7, h: 1.7, range: 0, wind: 1, rec: 1, xp: 9, poise: 99, flee: 1, vagn: 1 },
  stenbuse: { name: 'Stenbuse', hp: 4.3, dmg: 1.9, sp: 2.7, r: .95, h: 2.9, range: 3, wind: 1.1, rec: 1.7, xp: 4.5, poise: 6, slam: 3.5, elite: 1 },
  ...FAROR,
};
const BIOT = [['skivling', 'skivling', 'skivling', 'hornbagge', 'hornbagge', 'kottjon', 'kottjon', 'surrfia', 'igelrull', 'stenbuse'], ['hornbagge', 'surrfia', 'knallfro', 'skivling', 'surrfia', 'hornbagge', 'kottjon', 'skramman', 'skramman', 'stenbuse'], ['kottjon', 'frusling', 'frusling', 'skuggvarg', 'hornbagge', 'valross', 'stenbuse'], ['hornbagge', 'stickling', 'knallfro', 'stickling', 'skramlare', 'sandlarv', 'sandlarv', 'stenbuse'], ['skivling', 'slemkub', 'slemkub', 'sporpase', 'kottjon', 'skivling', 'sporpase', 'stenbuse'], ...BIOT2];
// Styrkan följer vad en spelare på samma nivå brukar ha på sig, så att det håller i en värld utan slut
const VARMA = BIOT.flatMap((l, b) => [...new Set(l)].map(t => [t, b])); // alla sorters monster i alla landskap
const eHp = L => (1 + Math.min(.1, L * .005)) * 2.9 * (5.5 + 4.5 * L) * (.96 + .04 * L) * (1 + Math.max(0, Math.min(40, L - 31)) * .007), /* från 32 har man mästarkrafter */ eDmg = L => (3.2 + 4.6 * L) * (1 + Math.min(.12, L * .006)), eXp = L => 8 * (1 + .28 * (L - 1));
const ELD = ARENOR.map(a => ({ id: a.id, x: a.x + 2, z: a.z + 54, n: 'elden vid ' + a.n, N: a.n }));
const REST = [{ id: 'camp', x: CAMP.x + 3, z: CAMP.z + 7, n: 'lägret', N: 'Lägret' }, { id: 'village', x: VILLAGE.x - 2, z: VILLAGE.z + 4, n: 'byn', N: 'Halmbo' }, ...ELD.slice(0, 4), ...REST2, ...ELD.slice(4), ...REST3, ...SUPER.map(a => ({ id: a.id, x: a.x + 2, z: a.z + 54, n: 'elden vid ' + a.n, N: a.n, sup: 1 }))]; // sparningar minns numret, så nytt läggs sist

const RACK = { gren: 18, slunga: 28, nave: 10, bostav: 11, spjut: 12, bumer: 20, bok: 25, kastkniv: 20, lykta: 22, skift: 11, trumma: 12, hammare: 11, skold: 21, orb: 26, piska: 14 }; // så långt bort hittar den andra vapensorten ett mål
export class Game {
  constructor(scene, cam, terrain, hud) {
    this.scene = scene; this.cam = cam; this.t = terrain; this.hud = hud; this.en = []; this.shots = []; this.loot = []; this.props = []; this.tells = []; this.traps = []; this.time = 0; this.slow = 0; this.stop = 0; this.shake = 0; this.spawnT = 0; this.tod = .4; this.paused = true;
    this.eHp = eHp; this.eDmg = eDmg; this.eXp = eXp; this.rest = REST; this.pigT = 150; this.haT = 200; this.ha = null; this.yaw = PI * .86; this.pitch = .3; this.dist = 7.4; this.camPos = new T.Vector3(); this.free = 0; this.placed = new Set();
    this.p = { x: 3, y: 30, z: 7, vx: 0, vy: 0, vz: 0, r: .34, h: 1.75, lift: 0, ground: false, yaw: PI, st: 100, mp: 30, inv: 0, hp: 60, roll: 0, climb: 0, glide: false, noClimb: 0, coy: 0, combat: 0, combo: 0, comboT: 0, push: 0, cn: 0, cnT: 0, gp: 0, gt: 0, gs: 0, hide: 0, wx: 0, wz: 0, dead: 0, act: null };
    this.jag = this.p; this.nat = null; this.vanner = new Map(); this.natAntal = 0; this.egen = 0; // jag är alltid du. p kan för en stund vara den som ett monster siktar på
    this.fxSetup(); this.fxStart(); this.buildStatic();
  }
  // ---- effekter -------------------------------------------------------------
  fxSetup() {
    this.gn = new Gnistor(this.scene); const N = this.PN = 190, g = new T.BoxGeometry(1, 1, 1); this.pc = new T.InstancedBufferAttribute(new Uint8Array(N * 4), 4, true); this.pc.setUsage(T.DynamicDrawUsage); g.setAttribute('iCol', this.pc);
    this.pm = new T.InstancedMesh(g, partMat, N); this.pm.instanceMatrix.setUsage(T.DynamicDrawUsage); this.pm.frustumCulled = false; this.pm.count = 0; this.scene.add(this.pm); this.m4 = new T.Matrix4(); this.q4 = new T.Quaternion(); this.v3 = new T.Vector3(); this.s3 = new T.Vector3(); this.eu = new T.Euler();
    const bg = new T.PlaneGeometry(1, 1); bg.rotateX(-PI / 2); this.bm = new T.InstancedMesh(bg, blobMat, 60); this.bm.instanceMatrix.setUsage(T.DynamicDrawUsage); this.bm.frustumCulled = false; this.bm.renderOrder = 3; this.scene.add(this.bm);
    const tg = new T.PlaneGeometry(2, 2); tg.rotateX(-PI / 2); this.tellPool = []; for (let i = 0; i < 28; i++) { const m = tellMat.clone(); for (const k in U) m.uniforms[k] = U[k]; const o = new T.Mesh(tg, m); o.visible = false; o.renderOrder = 4; this.scene.add(o); this.tellPool.push(o); }
    this.beamGeo = new T.BoxGeometry(.34, 4, .34); this.beamGeo.translate(0, 2, 0);
    const uv = this.beamGeo.attributes.uv, ps = this.beamGeo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setY(i, ps.getY(i) / 4);
  }
  burst(x, y, z, n, col, sp = 5, o = {}) { const c = typeof col === 'string' ? parseInt(col.slice(1), 16) : col; if (this.egen && this.natNara && n > 6) this.utFx(['b', x, y, z, n, c, sp, o.w || .4, o.g ?? 14, o.up || 2, o.t || .55, o.s || .16, o.e || 0]); if (n > 3) n = Math.max(3, Math.round(n * this.gn.k)); const w = o.w || .4, g = o.g ?? 14, up = o.up || 2, T1 = o.t || .55, S = o.s || .16, gy = g > 2 ? this.mark(x, y, z) : -99; for (let i = 0; i < n; i++) { const a = rnd() * PI * 2, b = rnd() * 1.2 - .2, s = sp * (.4 + rnd() * .8), h = s * Math.cos(b); this.gn.ny(x + (rnd() - .5) * w, y + (rnd() - .5) * w, z + (rnd() - .5) * w, Math.cos(a) * h, Math.sin(b) * s + up, Math.sin(a) * h, g, T1 * (.7 + rnd() * .6), S * (.6 + rnd() * .8), c, o.e, rnd() * 6, gy); } }
  gnista(o) { this.gn.ny(o.x, o.y, o.z, o.vx, o.vy, o.vz, o.g, o.t, o.s, o.c, o.e, o.r, o.g > 2 ? this.mark(o.x, o.y, o.z) : -99); }
  mark(x, y, z) { x = fl(x); z = fl(z); const y0 = fl(y); for (let j = y0; j > y0 - 9 && j > 0; j--) if (this.t.solid(x, j, z)) return j + 1.02; return -99; } // golvet strax under, för gnistor som studsar
  parts(dt) {
    this.gn.tick(dt); const m = this.m4; let n = 0;
    // Blixtar och strålar: klossar utdragna mellan två punkter
    for (let i = this.sg.length - 1; i >= 0; i--) { const g = this.sg[i]; g.l += dt; if (g.l > g.t) { this.sg[i] = this.sg[this.sg.length - 1]; this.sg.pop(); continue; } if (n >= this.PN) break; const dx = g.bx - g.ax, dy = g.by - g.ay, dz = g.bz - g.az, L = Math.hypot(dx, dy, dz) || .01, w = g.w * (1 - g.l / g.t * .6); this.q4.setFromUnitVectors(ZED, this.v3.set(dx / L, dy / L, dz / L)); m.compose(this.v3.set((g.ax + g.bx) / 2, (g.ay + g.by) / 2, (g.az + g.bz) / 2), this.q4, this.s3.set(w, w, L)); m.toArray(this.pm.instanceMatrix.array, n * 16); const a = this.pc.array, o = n * 4; a[o] = g.c >> 16; a[o + 1] = (g.c >> 8) & 255; a[o + 2] = g.c & 255; a[o + 3] = 255; n++; }
    this.pm.count = n; this.pm.visible = n > 0; if (n) { const a = this.pm.instanceMatrix, b = this.pc; a.clearUpdateRanges(); a.addUpdateRange(0, n * 16); b.clearUpdateRanges(); b.addUpdateRange(0, n * 4); a.needsUpdate = true; b.needsUpdate = true; }
  }
  // Varning på marken. cb körs när den fylls
  tell(form, x, y, z, w, l, yaw, time, cb, o = {}) { if (this.egen && this.natNara && o.good) this.utFx(['t', form, x, y, z, w, l, yaw, time]); const m = this.tellPool.find(m => !m.visible); const t = { m, t: 0, time, cb, x, y, z, w, l, yaw, form, own: o.own, good: o.good, e: this.egen }; if (m) { m.visible = true; m.position.set(x, y + .06, z); m.rotation.y = yaw; m.scale.set(w, 1, l); const u = m.material.uniforms; u.uForm.value = form; u.uFill.value = 0; u.uTA.value = 1; u.uTCol.value.set(...(o.good ? [.45, .85, 1] : [1, .27, .18])); } this.tells.push(t); return t; }
  tellTick(dt) { for (let i = this.tells.length - 1; i >= 0; i--) { const t = this.tells[i]; if (t.own && (t.own.dead || t.own.stun > 0) && !t.done) { t.done = 1; t.cb = null; t.t = t.time; } t.t += dt; const u = t.m && t.m.material.uniforms; if (u) { u.uFill.value = Math.min(1, t.t / t.time); if (t.done) u.uTA.value = Math.max(0, 1 - (t.t - t.time) * 5); } if (t.t >= t.time && !t.done) { t.done = 1; if (t.cb) { this.egen = t.e; t.cb(t); this.egen = 0; } } if (t.t > t.time + .2) { if (t.m) t.m.visible = false; this.tells.splice(i, 1); } } }

  // ---- fast inredning -------------------------------------------------------
  mesh(g, x, y, z, yaw = 0) { const m = new T.Mesh(g, modelMat); m.position.set(x, y, z); m.rotation.y = yaw; this.scene.add(m); return m; }
  prop(o) { o.y = o.y ?? this.t.world.colH(fl(o.x), fl(o.z)) + 1; if (o.geo) { o.m = this.mesh(o.geo, o.x, o.y, o.z, o.yaw || 0); if (o.sc) o.m.scale.setScalar(o.sc); } this.props.push(o); return o; }
  buildStatic() {
    this.hamnNy();
    const w = this.t.world, st = {}; for (const s of w.fixed) st[s.kind] = st[s.kind] || s; this.stA = Object.fromEntries(w.fixed.filter(s => s.kind === 'arena').map(s => [s.id, s]));
    this.stY = st;
    this.prop({ geo: propGeo.skylt(), x: 8.5, z: 6.6, y: st.camp.y + 2.4, yaw: -.5 });
    for (const [x, z] of [[-14, 9], [11, -12], [-3, 17], [14, -4], [-16, -8]]) this.prop({ kind: 'bar', geo: propGeo.bar(), x, z, r: 1.9, label: 'Plocka bär', full: 1 });
    this.npc = { a: MODELS.moster().slim(), x: -2.6, z: 3.4, yaw: .7, name: 'Moster Tröskel', y: st.camp.y + 1 }; this.scene.add(this.npc.a.root);
    this.smed = { a: MODELS.smed().slim(), x: VILLAGE.x - 4.5, z: VILLAGE.z - 1.5, yaw: -1.2, name: 'Smeden Bulten', y: st.village.y + 1 }; this.scene.add(this.smed.a.root);
    this.props.push({ kind: 'npc', x: this.npc.x, z: this.npc.z, y: this.npc.y, r: 3, label: 'Prata', npc: 'moster' }, { kind: 'npc', x: this.smed.x, z: this.smed.z, y: this.smed.y, r: 3, label: 'Prata', npc: 'smed' });
    this.pet = { a: MODELS.rav().slim(), x: 9.5, z: 1.5, y: st.camp.y + 1, vx: 0, vy: 0, vz: 0, r: .3, h: .9, lift: 0, yaw: -1, on: false, cd: 0, st: {} }; this.scene.add(this.pet.a.root); this.pet.a.root.scale.setScalar(1.05);
    this.petProp = { kind: 'fox', x: 9.5, z: 1.5, y: st.camp.y + 1, r: 2.6, label: 'Ge bär' }; this.props.push(this.petProp);
    for (const t of THERMALS) { t.y = Math.max(SEA, w.colH(t.x, t.z)) + 1; if (t.abs) t.top = t.abs - t.y; t.r = t.r || 3; const g = new T.BoxGeometry(t.r * 1.9, 1, t.r * 1.9, 1, 1, 1); g.translate(0, .5, 0); g.setIndex([...g.index.array].filter((_, i) => { const f = (i / 6) | 0; return f !== 2 && f !== 3; })); const m = new T.Mesh(g, beamMat.clone()); for (const k in U) m.material.uniforms[k] = U[k]; m.material.uniforms.uBMode.value = 1; m.material.uniforms.uBCol.value.set(.75, .95, 1); m.position.set(t.x, t.y, t.z); m.scale.y = t.top; m.renderOrder = 6; this.scene.add(m); }
    this.sheep = []; for (let i = 0; i < 5; i++) { const x = VILLAGE.x - 16 + i * 5, z = VILLAGE.z + 24 + (i % 2) * 6; const s = { a: MODELS.far().slim(), x, z, y: w.colH(x, z) + 1, vx: 0, vy: 0, vz: 0, r: .4, h: 1.2, lift: 0, yaw: i, hx: x, hz: z, t: i, st: {} }; this.scene.add(s.a.root); this.sheep.push(s); }
  }
  chest(id, x, y, z, r, o = {}) { if (this.placed.has(id)) return; this.placed.add(id); const open = this.s.open.includes(id); const c = this.prop({ kind: 'kista', id, x, y, z, yaw: o.yaw || 0, geo: propGeo.kista(r), rar: r, r: 2.2, label: 'Öppna kistan', open, L: o.L }); c.lid = this.mesh(propGeo.lock(r), x, y + .63, z, c.yaw); c.lid.rotation.order = 'YXZ'; const s = Math.sin(c.yaw), k = Math.cos(c.yaw); c.lid.position.x -= s * .45; c.lid.position.z -= k * .45; if (open) c.lid.rotation.x = -1.9; if (o.top) c.goal = o.top; return c; }
  // Ställer ut kistor och vakter när man närmar sig en plats
  place() {
    if (this.djup(this.p)) return; const p = this.p, near = this.t.world.stampsNear(p.x, p.z);
    for (const s of near) {
      const d = Math.hypot(s.x - p.x, s.z - p.z); if (d > 78 || this.placed.has('g' + s.id) && !(s.kind === 'arena' && !this.boss)) continue; if (!this.t.ready(s.x, s.z)) continue; this.placed.add('g' + s.id);
      const L = this.t.world.regionLevel(s.x, s.z), Y = s.y + 1;
      if (s.kind === 'portal') { this.chest('portal', s.x + .5, Y + 1, s.z - 6.5, 2, { L: 3 }); if (!this.s.open.includes('portal') && !this.platsFinns('g_portal')) this.spawn('stenbuse', s.x + .5, s.z + 13, 3, { home: 1, noDe: 1, plats: 'g_portal' }); }
      else if (s.kind === 'tower') this.chest('tower', s.x + 5.5, Y + 28, s.z - 3.5, 2, { L: 4, yaw: -PI / 2 });
      else if (s.kind === 'arena') { if (!s.sup || this.vR(2)) this.wakeBoss(s); }
      else if (s.kind === 'camp' || s.kind === 'village' || s.kind === 'bridge' || s.kind === 'by' || s.kind === 'eft' || s.kind === 'skar') continue;
      else if (s.kind === 'fyr') { this.chest(s.id, s.x + .5, Y, s.z + 4.7, 2, { L: L + 1 }); if (!this.s.open.includes(s.id)) this.pack(s, L, 2); }
      else if (s.kind === 'skans') { this.chest(s.id, s.x + 5.5, Y, s.z - 2.5, 3, { L: L + 2 }); this.chest(s.id + 'b', s.x - 5.5, Y, s.z + 6.5, 1, { L }); if (!this.s.open.includes(s.id)) this.pack(s, L + 1, 5, 1); }
      else if (s.kind === 'grotta') this.halPlats(s);
      else if (s.kind === 'lager') this.lagerPlats(s);
      else if (BYAR.S[s.kind]) this.hemPlats(s, L, Y);
      else if (s.kind === 'crag') { let y = H - 2; const x = s.x + 2, z = s.z + 2; y = this.t.floor(x, y, z); this.chest(s.id, x + .5, y, z + .5, s.fix ? 1 : 2, { L: L + 1 }); }
      else if (s.kind === 'shrine') this.chest(s.id, s.x + .5, Y + 2, s.z + .5, 1, { L });
      else if (s.kind === 'house') { this.chest(s.id, s.x + .5, Y, s.z - 2, 1, { L }); this.pack(s, L, 2); }
      else { this.chest(s.id, s.x + 2.5, Y, s.z + 1.5, 2, { L: L + 1 }); if (!this.s.open.includes(s.id)) this.pack(s, L + 1, s.kind === 'nest' ? 4 : 2, s.kind === 'nest'); }
    }
  }
  biot(b) { return BIOT[b]; }
  pack(s, L, n, chef) { const b = this.t.world.domBiome(s.x, s.z); for (let i = 0; i < n; i++) { const plats = `g${s.id}:${i}`; if (this.platsFinns(plats)) continue; const a = i / n * 6.28 + .5, e = this.spawn(BIOT[b][(hash2(s.x + i, s.z, 3) * (BIOT[b].length - 1)) | 0], s.x + Math.cos(a) * 5.5, s.z + Math.sin(a) * 5.5, L, { b, noDe: 1, plats }); if (chef && !i) this.mast(e, L > 4 && rnd() < .3 ? 2 : 1); } }

  // ---- kropp mot klossar ------------------------------------------------------
  hits(x, y, z, r, h) { if (this.skH) return this.skutHits(x, y, z, r, h); const t = this.t, x0 = fl(x - r), x1 = fl(x + r), z0 = fl(z - r), z1 = fl(z + r), y0 = fl(y + .002), y1 = fl(y + h); for (let j = y0; j <= y1; j++) for (let k = z0; k <= z1; k++) for (let i = x0; i <= x1; i++) if (t.solid(i, j, k)) return true; return false; }
  move(b, dt, step = true) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b.vx), Math.abs(b.vy), Math.abs(b.vz)) * dt / .4)), h = dt / n, was = b.ground; b.wx = b.wz = 0;
    for (let i = 0; i < n; i++) {
      for (const ax of [0, 1]) {
        const d = (ax ? b.vz : b.vx) * h; if (!d) continue; const nx = ax ? b.x : b.x + d, nz = ax ? b.z + d : b.z;
        if (!this.hits(nx, b.y, nz, b.r, b.h)) { b.x = nx; b.z = nz; }
        else if (step && b.vy <= 2 && !this.hits(nx, fl(b.y + 1.01), nz, b.r, b.h) && !this.hits(b.x, fl(b.y + 1.01), b.z, b.r, b.h)) { const y = fl(b.y + 1.01); b.lift += y - b.y; b.y = y; b.x = nx; b.z = nz; b.vy = 0; b.ground = true; }
        else if (ax) b.wz = Math.sign(d); else b.wx = Math.sign(d);
      }
      const y = b.y + b.vy * h;
      if (!this.hits(b.x, y, b.z, b.r, b.h)) { b.y = y; b.ground = false; if (was && step && b.vy <= 0 && b.vy > -4 && this.hits(b.x, b.y - 1.04, b.z, b.r, b.h)) { let q = fl(b.y + .002); if (this.hits(b.x, q, b.z, b.r, b.h)) q++; if (!this.hits(b.x, q - 1, b.z, b.r, b.h) && b.y - q < 1.05) q--; b.lift -= b.y - q; b.y = q; b.vy = 0; b.ground = true; } }
      else { if (b.vy <= 0) { b.y = Math.max(y, Math.ceil(y - .002)); if (this.hits(b.x, b.y, b.z, b.r, b.h)) b.y = Math.ceil(b.y + .01); b.ground = true; } b.vy = 0; }
    }
    if (b.y < 1) b.y = this.t.world.colH(fl(b.x), fl(b.z)) + 2;
    b.lift = Math.abs(b.lift) < .01 ? 0 : b.lift * Math.exp(-dt * 15); b.lift = clamp(b.lift, -2.2, 2.2);
  }

  // ---- start ------------------------------------------------------------------
  newSave(cls, look) { const s = { v: 1, cls, look, level: 1, xp: 0, gold: 0, scrap: 0, pot: 3, eq: { vapen: starter(cls) }, bag: [], quest: 0, qn: 0, berries: 0, open: [], rest: 0, fox: false, boss: 0, x: 3, z: 7, tod: .4, play: 0, hints: {} }; return migrate(s); }
  load(s) {
    this.s = migrate(s); this.t.world.vw = s.vnu || 1; setVarld(s.vnu || 1); this.bossBack = {}; fmStd(s); if (this.hal) this.halRensa(1); this.rasLas(s); this.fickD = null; this.riding = 0; this.jag && (this.jag.solo = this.jag.lust = this.jag.marsch = 0); this.clearFx(); if (s.quest >= 5 && !s.rid.length && !this.title) s.rid.push('far'); this.hinMig(s); const p = this.p; if (this.a) { this.svBort(this.a); this.scene.remove(this.a.root); } this.a = hero(this.heroOpt()); this.scene.add(this.a.root); this.recalc(); p.hp = this.st.hp; p.mp = 30; p.st = 100; this.stall(s.x, s.z, s.y); p.big = p.vrede = p.sten = p.mat = p.cdU = 0; p.sc = 1; p.vx = p.vy = p.vz = 0; this.tod = s.tod ?? .4; this.pet.on = s.fox; if (s.fox) { this.pet.x = p.x + 1.5; this.pet.z = p.z + 1; this.pet.y = p.y; this.petProp.off = 1; if (s.pet && s.pet !== (this.pet.kind || 'rav')) this.setPet(s.pet); } else if ((this.pet.kind || 'rav') !== 'rav') { this.setPet('rav'); s.pet = null; this.pet.on = false; }
    if (p.x === 3 && p.z === 7) { this.yaw = 1; p.yaw = PI + 1; }
  }
  // Ställer spelaren någonstans. Rör sig inte förrän marken där är laddad
  stall(x, z, y) { const p = this.p; p.x = x; p.z = z; p.y = y ?? this.t.world.colH(fl(x), fl(z)) + 1.1; p.vx = p.vy = p.vz = p.lift = 0; p.glide = false; p.climb = 0; p.lyft = null; this.vant = 1; }
  heroOpt() { const s = this.s, e = s.eq; return { segel: SEGEL[s.segelNu]?.col, cls: s.cls, ...s.look, helm: e.hjalm, chest: e.rustning, gloves: e.handskar, boots: e.skor, weapon: e.vapen, kl: paAv(s) }; }
  redress() { this.svBort(this.a); const r = this.a.root, y = r.rotation.y; this.scene.remove(r); this.a = hero(this.heroOpt()); this.a.root.rotation.y = y; this.a.root.scale.setScalar(this.p.sc || 1); this.scene.add(this.a.root); }
  recalc() { const f = this.st ? this.p.hp / this.st.hp : 1; this.vaxNiva(); this.st = stats(this.s); this.st.glans = this.glansen(this.st); if (this.nat) this.lyft(this.st); const pk = NYTTA[this.s.pet] || this.s.pet; if (pk === 'stenbuse') this.st.t.tal = (this.st.t.tal || 0) + Math.round(10 * this.djNytta()); if (pk === 'guldgris') this.st.guld += Math.round(25 * this.djNytta()); this.p.hp = Math.min(this.st.hp, Math.max(1, Math.round(this.st.hp * f))); }

  // ---- spelaren -----------------------------------------------------------------
  aim(range, wide) { // närmaste rimliga mål framför
    if (this.lock && !this.lock.dead && this.lockD() < 34 && this.lockT > 0) return this.lock;
    const p = this.p; let best = null, bs = 1e9; const f = input.touch ? (Math.hypot(input.mx, input.my) > .3 ? this.inYaw : p.yaw) : this.yaw + PI;
    for (const e of this.en) { if (e.dead || e.sleep) continue; const dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz) - e.r; if (d > range || Math.abs(e.y - p.y) > range * .7 + 3) continue; const a = Math.abs(angD(f, Math.atan2(dx, dz))); if (a > wide && d > 2.5) continue; const s = d + a * 3.4 - (e === this.target ? 2 : 0); if (s < bs) { bs = s; best = e; } }
    return best;
  }
  lockD() { return Math.hypot(this.lock.x - this.p.x, this.lock.z - this.p.z); }
  player(dt) {
    const p = this.p, s = this.s, st = this.st, c = CLASS[s.cls], A = this.as || (this.as = {}); const ml = Math.min(1, Math.hypot(input.mx, input.my));
    p.inv = Math.max(0, p.inv - dt); p.cd2 = Math.max(0, (p.cd2 || 0) - dt); p.pcd = Math.max(0, (p.pcd || 0) - dt); p.combat = Math.max(0, (p.combat || 0) - dt); p.hide = Math.max(0, (p.hide || 0) - dt); p.combo = p.comboT > 0 ? p.combo : 0; p.comboT -= dt; this.lockT = Math.max(0, (this.lockT || 0) - dt);
    if (this.vant) { if (!this.t.ready(fl(p.x), fl(p.z))) { p.vx = p.vy = p.vz = 0; return; } this.vant = 0; if (this.hits(p.x, p.y, p.z, p.r, p.h)) { let n = 0; while (n++ < 4 && this.hits(p.x, p.y, p.z, p.r, p.h)) p.y = fl(p.y) + 1.05; if (this.hits(p.x, p.y, p.z, p.r, p.h)) p.y = this.t.floor(p.x, H - 2, p.z); } }
    if (p.dead) { p.dead += dt; A.dead = p.dead; p.vx *= .9; p.vz *= .9; p.vy -= G * dt; this.pMove(p, dt); if (p.dead > (this.nat ? this.nerTid() : this.dodT || 2.6)) this.respawn(); return; } A.dead = undefined;
    const fy = this.yaw + PI, wx = ml ? Math.sin(fy) * -input.my + Math.cos(fy) * -input.mx : 0, wz = ml ? Math.cos(fy) * -input.my - Math.sin(fy) * -input.mx : 0; if (ml > .05) this.inYaw = Math.atan2(wx, wz);
    const inWater = p.y < SEA - .25 && this.t.voxel(fl(p.x), fl(p.y + .4), fl(p.z)) <= 0, thr = this.therm(p);
    const ride = this.riding && !p.dead; p.kall = Math.max(0, (p.kall || 0) - dt); if (p.ground && !p.dead && this.t.voxel(fl(p.x), fl(p.y - .3), fl(p.z)) === B.LAVA) this.lavaMark(p, dt); if (p.etter) { const q = p.etter; q.t -= dt; q.n -= dt; if (rnd() < dt * 9) this.burst(p.x, p.y + 1, p.z, 1, q.col || '#a4e84a', 1, { g: -2, e: 1 }); if (q.n <= 0) { q.n = .7; this.hurt(q.d, null, { L: q.L, zon: 1, tyst: 1 }); } if (q.t <= 0) p.etter = null; }
    let max = ride ? this.hinFart() * (1 + st.fart / 200) : 7.2 * (1 + st.fart / 100) * (p.combat <= 0 && ml > .85 ? 1.32 : 1) * (p.kall > 0 ? .62 : 1) * (p.marsch > 0 ? 1.22 : 1) * (p.form ? p.formF : 1); p.st = Math.min(100, p.st + dt * (p.climb || p.glide ? 0 : p.ground || inWater ? 30 : 8));
    // Kullerbytta
    if (p.roll > 0) { p.roll -= dt; A.roll = 1 - p.roll / .44; const v = 14.5 * (.35 + .65 * p.roll / .44); p.vx = Math.sin(p.ry) * v; p.vz = Math.cos(p.ry) * v; p.yaw = p.ry; if (p.roll <= 0) A.roll = -1; }
    else {
      A.roll = -1;
      const cost = 26 * (1 - st.rulle / 100);
      if (ride) { if (input.q.roll && !p.flyg && this.hinSken()) input.q.roll = 0; if (p.flyg || p.trott && !p.ground) { input.attack = false; input.q.attack = input.q.s1 = input.q.s2 = input.q.s3 = 0; if (input.q.roll) { input.q.roll = 0; this.dismount(); p.flyg = 0; p.glide = true; p.lyft = null; p.gs = Math.max(9, Math.hypot(p.vx, p.vz)); p.gy = p.yaw; p.gp = 0; play('glide'); } } else if (input.attack || input.q.attack || input.q.roll || input.q.s1 || input.q.s2 || input.q.s3) this.dismount(); }
      if (take('roll') && !p.climb) { if (p.st >= cost && !(p.act && p.act.lock)) { p.st -= cost; p.glide = false; p.roll = .44; p.rollAt = this.time; p.inv = Math.max(p.inv, .34); p.ry = ml > .1 ? this.inYaw : p.yaw + (this.target && !this.target.dead && this.dTo(this.target) < 7 ? PI : 0); p.act = null; A.atk = null; play('roll'); this.burst(p.x, p.y + .1, p.z, 6, '#d8c9a0', 2.4, { up: 1 }); this.s.hints.roll = 1; p.yaw = p.ry; this.onRoll(); } else { play('no'); this.hud.low('st'); } }
      // Fart
      const hin = ride && !(p.wet && !this.hinVat()) ? this.hinNu() : null, fly = this.hinFlyg(dt, ml); let k = ride ? 5 : p.ground ? 13 : 4.5; if (inWater && !ride) { max *= p.dyk ? .78 : .62; k = 5; } if (p.act) max *= p.act.slow ?? .35;
      if (!p.glide && !p.climb) { const m = p.act && p.act.dash ? null : 1; if (m) { p.vx = damp(p.vx, wx * max, k, dt); p.vz = damp(p.vz, wz * max, k, dt); } if (ml > .05 && !p.act) p.yaw += angD(p.yaw, this.inYaw) * (1 - Math.exp(-dt * 13)); }
      // Hopp, flyg
      if (p.ground) { p.coy = .12; p.fallY = p.y; p.flax = 0; } else p.coy -= dt;
      if (take('jump', 140)) {
        if (p.climb) { p.climb = 0; p.vy = 8.4; p.vx = -p.cx * 5; p.vz = -p.cz * 5; p.noClimb = .35; play('jump'); }
        else if (p.form === 'orn' && p.coy <= 0 && !p.ground && (p.flax || 0) < 5) { p.flax = (p.flax || 0) + 1; p.glide = false; p.vy = 9.4; p.coy = 0; play('glide'); this.burst(p.x, p.y + .2, p.z, 8, '#f4f7fb', 3, { g: 5, s: .14 }); }
        else if (p.glide) { p.glide = false; play('land'); }
        else if (p.dyk) { p.vy = Math.max(p.vy, 4); this.dykBub(p.x, p.y, p.z, 3); } else if (inWater && !ride) { p.vy = 8.5; play('jump'); }
        else if (p.coy > 0) { p.vy = Math.max(st.k.studs !== undefined ? 14.2 : 10.2, ride && hin ? hin.hp : 0); p.hopp2 = 0; p.coy = 0; p.ground = false; p.act = p.act && p.act.lock ? p.act : null; play('jump'); }
        else if (hin && hin.e === 'hopp' && !p.hopp2) { p.hopp2 = 1; p.vy = hin.hp * .95; play('jump'); this.burst(p.x, p.y + .2, p.z, 12, hin.c[1], 3, { e: 1 }); }
        else if (hin && HART[hin.a].t === 'flyg' && !this.G) { /* flyger medan hopp hålls inne */ }
        else if (p.y - this.t.floor(p.x, p.y, p.z) > 1.4) { this.dismount(); p.glide = true; p.lyft = null; p.gs = Math.max(9, Math.hypot(p.vx, p.vz)); p.gy = ml > .1 ? this.inYaw : p.yaw; p.gp = 0; p.act = null; A.atk = null; p.vy = Math.max(p.vy, -1); play('glide'); this.s.hints.glide = 1; }
      }
      if (p.glide) this.glideTick(dt, ml, thr);
      else if (p.climb) this.climbTick(dt, ml, wx, wz);
      else {
        if (p.dyk && inWater) this.dykVy(p, dt); else if (!fly) p.vy -= (inWater ? -((SEA - .55 - p.y) * 26 - p.vy * 5) : G * (p.vy > 0 && !input.jumpHeld ? 1.35 : 1)) * dt; p.vy = Math.max(p.vy, hin && hin.e === 'fjader' ? -7 : p.form === 'orn' ? -9 : -42);
        p.noClimb = (p.noClimb || 0) - dt;
        if ((p.wx || p.wz) && ml > .4 && p.noClimb <= 0 && p.roll <= 0 && !p.act && !ride && !p.dyk && p.st > 12) { const dx = p.wx || 0, dz = p.wz || 0, along = dx * wx + dz * wz; p.push = along > .45 ? (p.push || 0) + dt * (p.ground ? 1 : 3.5) : 0; if (p.push > (p.combat > 0 ? .55 : .22) && this.hits(p.x + dx * .3, p.y + 1.2, p.z + dz * .3, p.r, .4)) { p.climb = 1; p.cx = dx; p.cz = dz; p.push = 0; p.ground = false; } } else p.push = 0;
      }
    }
    const vy0 = p.vy, g0 = p.ground; this.pMove(p, dt, !p.climb && !p.glide);
    if (!g0 && p.ground) { this.hinLand(vy0); if (vy0 < -9) { play('land'); this.burst(p.x, p.y + .1, p.z, 8, '#cdbb8c', 3, { up: 1 }); } if (vy0 < -25 && !inWater && st.k.studs === undefined) { const d = Math.round(this.st.hp * clamp((-vy0 - 25) / 26, 0, .8)); if (d > 0) this.hurt(d, null, { fall: 1 }); } if (p.glide) { p.glide = false; } }
    if (p.glide && (p.wx || p.wz)) { p.glide = false; p.vx *= .2; p.vz *= .2; }
    if (inWater && p.vy < -6) p.vy *= .8; if (inWater && !p.wet) { play('splash'); this.burst(p.x, SEA + .7, p.z, 16, '#bfe9ff', 5, { up: 4, w: .8 }); } p.wet = inWater; if (inWater) p.glide = false;
    // Strid
    if (!p.climb && !p.glide && p.roll <= 0 && !this.riding) this.fight(dt, c); else if (p.act) { p.act = null; A.atk = null; }
    if (take('potion')) this.potion();
    if (p.climb || p.glide) take('s1', 1e9), take('s2', 1e9), take('s3', 1e9); if (take('rid')) this.toggleRide();
    p.hp = Math.min(st.hp, p.hp + dt * (p.combat <= 0 ? st.hp * ((NYTTA[s.pet] || s.pet) === 'far' ? .025 + .025 * this.djNytta() : .025) : 0)); p.mp = clamp(p.mp - (p.combat <= 0 && p.mp > 50 ? dt * 1.5 : 0), 0, 100);
    A.speed = p.climb || p.glide ? 0 : Math.hypot(p.vx, p.vz); A.air = !p.ground && !p.glide && !p.climb && !inWater && Math.abs(p.vy) > 3; A.swim = inWater && !this.riding; A.ride = this.riding ? (!(p.wet && !this.hinVat()) && this.hm && this.hm.std) || 1 : 0; A.climb = p.climb ? (ml > .2 ? 2 : 1) : 0; A.glide = p.glide; A.lean = p.glide ? clamp(-(p.gt || 0) * .5, -.6, .6) : 0;
    if (p.ground && A.speed > 2) { p.stp = (p.stp || 0) + A.speed * dt; if (p.stp > 2.6) { p.stp = 0; play('step'); if (A.speed > 8.4) this.burst(p.x, p.y + .08, p.z, 1, '#c9b684', 1, { up: 1, s: .13 }); } }
    this.a.p.glider.visible = !!p.glide; setWind(p.glide ? clamp((p.gs - 6) / 16, .1, 1) : p.vy < -14 ? .5 : 0);
  }
  therm(p) { for (const t of THERMALS) if (Math.abs(p.x - t.x) < t.r && Math.abs(p.z - t.z) < t.r && p.y < t.y + t.top && p.y > t.y - 2) return t; if (this.varm) for (const t of this.varm) if (Math.abs(p.x - t.x) < t.r && Math.abs(p.z - t.z) < t.r && p.y < t.y + t.top && p.y > t.y - 2) return t; return null; }
  glideTick(dt, ml, thr) {
    const p = this.p, f = 1 + this.st.flyg / 100; const want = ml > .15 ? this.inYaw : p.gy, d = angD(p.gy, want); p.gt = damp(p.gt || 0, clamp(d * 1.6, -1, 1), 7, dt); p.gy += p.gt * 1.9 * dt; p.yaw = p.gy;
    // Tittar man nedåt dyker man och får fart, tittar man uppåt byter man fart mot höjd
    // Varmluft bär en rakt upp och släpper en med fart åt det håll man tittar
    p.thOff = Math.max(0, (p.thOff || 0) - dt); if (thr && !p.lyft && p.thOff <= 0 && p.y < thr.y + thr.top * .72) { p.lyft = thr; play('glide'); }
    if (p.lyft) { const q = p.lyft; p.vy = damp(p.vy, 12.5, 3.5, dt); p.vx = damp(p.vx, (q.x - p.x) * 1.6, 5, dt); p.vz = damp(p.vz, (q.z - p.z) * 1.6, 5, dt); p.gs = 13; p.gp = 0; if (rnd() < dt * 22) this.burst(p.x + (rnd() - .5) * 4, p.y - 1, p.z + (rnd() - .5) * 4, 1, '#eafcff', .3, { g: -12, up: 5, s: .1, t: .6, e: 1 }); if (p.y > q.y + q.top - 1.5 || Math.hypot(p.x - q.x, p.z - q.z) > q.r * 1.8) { p.lyft = null; p.thOff = 5; p.gs = 16; } return; }
    const tp = clamp((.3 - this.pitch) * 1.15, -.75, .5); p.gp = damp(p.gp || 0, tp, 4, dt);
    p.gs += (-Math.sin(p.gp) * 15 - (p.gs - 11.5) * (p.gs > 11.5 ? .3 : .8)) * dt; p.gs = clamp(p.gs, 4, 27);
    let vy = Math.sin(p.gp) * p.gs * .85 - 1.25 / f * (11.5 / Math.max(6, p.gs)); p.vy = damp(p.vy, vy, 6, dt); p.vx = Math.sin(p.gy) * p.gs * Math.cos(p.gp); p.vz = Math.cos(p.gy) * p.gs * Math.cos(p.gp);
    if (rnd() < dt * 10 && p.gs > 14) this.burst(p.x + (rnd() - .5) * 3, p.y + 1.4, p.z + (rnd() - .5) * 3, 1, '#ffffff', .4, { g: 0, up: 0, s: .07, t: .5, e: 1 });
  }
  climbTick(dt, ml, wx, wz) {
    const p = this.p, along = ml > .15 ? wx * p.cx + wz * p.cz : 0, side = wx * -p.cz + wz * p.cx; p.yaw = Math.atan2(p.cx, p.cz); p.st -= dt * (ml > .15 ? 9 : 3.5);
    p.vy = along * 4.4; p.vx = p.cx * 1.5 + -p.cz * side * 2.6; p.vz = p.cz * 1.5 + p.cx * side * 2.6;
    const wall = this.hits(p.x + p.cx * .22, p.y + .5, p.z + p.cz * .22, p.r, .5);
    if (!wall) { if (this.hits(p.x + p.cx * .22, p.y - .3, p.z + p.cz * .22, p.r, .4) || along > 0) { p.vy = 7.2; p.vx = p.cx * 4.5; p.vz = p.cz * 4.5; } p.climb = 0; p.noClimb = .25; p.push = 0; }
    else if (p.st <= 0) { p.st = 0; p.climb = 0; p.noClimb = 1.2; this.hud.low('st'); this.hud.toast('Orken tog slut! Vila lite.'); }
    else if (along < -.2 && this.hits(p.x, p.y - .15, p.z, p.r, .4)) { p.climb = 0; p.noClimb = .4; }
    else if (along > .3 && this.hits(p.x, p.y + .12, p.z, p.r, p.h)) { p.cst = (p.cst || 0) + dt; if (p.cst > .35) { p.climb = 0; p.noClimb = .7; p.cst = 0; } } else p.cst = 0; // tak ovanför: släpp taget
  }
  dTo(e) { return Math.hypot(e.x - this.p.x, e.z - this.p.z) - e.r; }

  // ---- strid ------------------------------------------------------------------------
  fight(dt, c) {
    const p = this.p, s = this.s, A = this.as, cls = s.cls, st = this.st, tr = st.t, fast = (1 + st.snabb / 100) * (p.vrede > 0 ? 1.4 : 1) * (p.sang > 0 ? 1.12 : 1) * (p.lust > 0 ? 1.2 : 1) * (p.solo > 0 && p.soloV === 2 ? 1.25 : 1), big = p.big > 0 ? 1.35 : 1;
    const vk = s.eq.vapen ? s.eq.vapen.kind : '', tva = vk === KIND2[cls];
    this.target = this.aim(p.form ? SKEP[p.form].rack : RACK[vk] || (cls === 'krigare' || cls === 'skurk' || cls === 'nekro' ? 11 : cls === 'skald' ? 21 : 27), input.touch ? 2.2 : .8);
    if (p.act) {
      const a = p.act; a.t += dt; const u = a.t / a.d; A.atk = a.k ? { k: a.k, t: Math.min(1, u) } : null;
      if (a.dash && u < a.dash[2]) { p.vx = a.dash[0]; p.vz = a.dash[1]; } else if (a.dash) { a.dash = null; }
      while (a.ev.length && u >= a.ev[0][0]) a.ev.shift()[1]();
      if (u >= 1 || (u > (a.can || .8) && (input.attack || Math.hypot(input.mx, input.my) > .5))) { p.act = null; A.atk = null; p.cn = a.next ?? 0; p.cnT = .55; if (a.end) a.end(); }
      return;
    }
    p.cnT = (p.cnT || 0) - dt; if (p.cnT <= 0) p.cn = 0;
    const t = this.target, face = r => { p.yaw = t && this.dTo(t) < r ? Math.atan2(t.x - p.x, t.z - p.z) : input.touch ? (Math.hypot(input.mx, input.my) > .2 ? this.inYaw : p.yaw) : this.yaw + PI; };
    if (take('s3')) { face(30); this.ult(); if (p.act || p.vrede > 9.9 || p.sten > 7.9) return; }
    if (take('s1')) { const m = this.fdata(0).m * (st.k.snal !== undefined ? .7 : 1), fri = this.fgratis(s.fm[0]); if (fri || p.mp >= m) { if (!fri) p.mp -= m; face(30); p.combat = 4; this.forma(0, t); this.onSkill(1); return; } play('no'); this.hud.low('mp'); this.s.hints.mana || this.hud.toast('Mer mana behövs. Du får mana av att träffa med vanliga slag.'); this.s.hints.mana = 1; }
    if (take('s2')) { const fri = p.cd2 > 0 && p.fri && p.fri.id === s.fm[1] && p.fri.t > this.time || p.cd2 <= 0 && this.fgratis(s.fm[1]); if (p.cd2 <= 0 || fri) { if (!fri) p.cd2 = this.fdata(1).cd * (1 - Math.min(50, st.kd) / 100); else if (p.fri && p.fri.id === s.fm[1]) p.fri = null; face(30); p.combat = 4; this.forma(1, t); this.onSkill(); return; } play('no'); }
    if (!input.attack && !take('attack')) return;
    const n = p.cn || 0; p.combat = Math.max(p.combat, 2.5);
    if (p.form) { this.slagForm(n, t, fast, big, face); return; } const egen = 'sl_' + (vk || KIND[cls]); if (this[egen]) { this[egen](n, t, fast, big, face); return; }
    if (tva ? this.slagTva(vk, n, t, fast, big, face) : this.slagNy(cls, n, t, fast, big, face)) return;
    if (cls === 'krigare' || cls === 'skurk') {
      const sk = cls === 'skurk', last = n === (sk ? 3 : 2), d = (sk ? (last ? .44 : .29) : (last ? .62 : .43)) / fast, m = sk ? (last ? 1.5 : .72) : (last ? 1.75 : 1), rg = (sk ? 2.5 : last ? 3.4 : 3) * big; face(9);
      const gap = t ? this.dTo(t) : 9, v = gap < 7 && gap > 1.1 ? clamp((gap - .8) / (d * .42), 0, 17) : gap >= 7 ? 5 : 1;
      p.act = { t: 0, d, k: last ? 'h3' : n % 2 ? 'h2' : 'h1', slow: .12, can: .78, next: last ? 0 : n + 1, dash: [Math.sin(p.yaw) * v, Math.cos(p.yaw) * v, .42], ev: [[.3, () => play('swing')], [last ? .5 : .44, () => { this.slashFx(last ? 'h3' : n % 2 ? 'h2' : 'h1', rg); if (this.onAtk(last)) this.fyrv(p.x + Math.sin(p.yaw) * 2, p.y + 1, p.z + Math.cos(p.yaw) * 2); this.swing(rg, last ? 1.9 : 2.2, m, last); if (last && !sk) { this.shake = .25; } }]] };
    } else {
      const last = n === 2, bow = cls === 'jagare', d = (bow ? (last ? .72 : .5) : (last ? .74 : .54)) / fast; face(30);
      p.act = { t: 0, d, k: bow ? 'shot' : 'cast', slow: .55, can: .7, next: last ? 0 : n + 1, ev: [[.44, () => { play(bow ? 'shot' : 'cast'); const fy = this.onAtk(last), shot = o => this.fire({ pow: bow ? (last ? 1.55 : .95) : (last ? 1.75 : 1.15), sp: bow ? 40 : 25, geo: bow ? propGeo.pil(st.el ? this.elCol() : last ? '#ffcf4a' : '#d3dde8') : propGeo.kula(this.shotCol()), t, home: bow ? 1.5 : 5, pierce: bow && (last || tr.genom), splash: bow ? 0 : last ? 2.6 : 1.3, col: bow ? (st.el ? this.elCol() : '#ffe9b0') : this.shotCol(), sc: (last ? 1.35 : 1) * big, fyrv: fy, ...o }); shot(); if (bow && tr.dubbel && rnd() * 100 < tr.dubbel) this.later(.09, () => { shot({ pow: .8 }); play('shot'); }); if (!bow && last && tr.gnist) for (const q of [-.3, .3]) shot({ off: q, pow: .8, sc: .9, fyrv: 0 }); }]] };
    }
  }
  shotCol() { const c = this.elCol(); return c === '#ffffff' ? '#ff8a3c' : c; }
  fyrv(x, y, z) { const C = ['#ff6a6a', '#ffd34d', '#7fe08a', '#6ab8ff', '#e08aff']; play('fyrv', .05); for (let i = 0; i < 5; i++) this.burst(x, y + .4, z, 9, C[i], 9, { e: 1, g: 6, s: .2, t: .7 }); this.fx(0, x, y - .4, z, 3.8, C[rnd() * 5 | 0], .4); this.each(x, y - 1, z, 3.5, e => this.hit2(e, .85, { kb: 4 })); }
  slashFx(k, r) { this.glansSpar(r, k === 'h3'); const p = this.p, c = this.elCol(), h = k === 'h3', y = p.y + (h ? 1.1 : 1.05) * (p.sc || 1); if (this.st.el || this.st.k.regn !== undefined) for (let i = 0; i < 7; i++) { const a = h ? p.yaw : p.yaw + (i / 6 - .5) * 2, q = r * (h ? .4 + i * .08 : .85); this.burst(p.x + Math.sin(a) * q, h ? p.y + 2 - i * .3 : y, p.z + Math.cos(a) * q, 1, c, 1.2, { e: 1, g: this.st.el === 'eld' ? -3 : 2, up: .3, t: .35 }); } }
  swing(range, arc, mult, heavy) {
    const p = this.p; let n = 0; for (const e of [...this.en]) { if (e.dead) continue; const d = this.dTo(e); if (d > range || p.y > e.y + e.h + 1 || p.y + 2.2 < e.y) continue; const a = Math.abs(angD(p.yaw, Math.atan2(e.x - p.x, e.z - p.z))); if (a > arc / 2 && d > .7) continue; this.dmg(e, mult, { heavy, kb: heavy ? 8 : 3.2, melee: 1 }); n++; }
    if (n) this.stop = Math.max(this.stop, heavy ? .085 : .045); this.breakFx(); this.krossa(this.p.x + Math.sin(this.p.yaw) * 1.6, this.p.y, this.p.z + Math.cos(this.p.yaw) * 1.6, 1);
  }
  breakFx() { const p = this.p, x = p.x + Math.sin(p.yaw) * 1.3, z = p.z + Math.cos(p.yaw) * 1.3, b = this.t.voxel(fl(x), fl(p.y + .8), fl(z)); if (b > 0) { this.burst(x, p.y + 1, z, 5, '#b9bcc4', 4); play('hit', .1); } }
  fire(o) {
    const p = this.p, y = p.y + 1.25, x = p.x + Math.sin(p.yaw) * .7, z = p.z + Math.cos(p.yaw) * .7; let dx = Math.sin(p.yaw + (o.off || 0)), dy = 0, dz = Math.cos(p.yaw + (o.off || 0));
    const t = o.t; if (t && !o.off) { const ty = t.y + t.h * .55; dx = t.x - x; dy = ty - y; dz = t.z - z; } else if (!input.touch && !o.off) { const cp = Math.cos(this.pitch - .1); dx = -Math.sin(this.yaw) * cp; dy = -Math.sin(this.pitch - .1) + .06; dz = -Math.cos(this.yaw) * cp; } else if (t) dy = clamp((t.y + t.h * .5 - y) / Math.max(3, this.dTo(t)), -.7, .9);
    const l = Math.hypot(dx, dy, dz) || 1, m = this.mesh(o.geo, x, y, z); m.scale.setScalar(o.sc || 1); if (this.natNara) this.utFx(['s', x, y, z, dx / l * o.sp, dy / l * o.sp, dz / l * o.sp, o.geo.nm || null, o.sc || 1, o.max || 1.4, o.col || '#ffffff', o.pierce ? 1 : 0, o.splash ? 1 : 0, o.home || 0, t && t.nid || '']); this.shots.push({ gl: this.st.glans, ...o, m, x, y, z, vx: dx / l * o.sp, vy: dy / l * o.sp, vz: dz / l * o.sp, life: 0, max: o.max || 1.4, seen: new Set() });
  }
  shotTick(dt) {
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const s = this.shots[i]; s.life += dt; let end = s.life > s.max; this.egen = this.nat && !s.foe && !s.vis ? 1 : 0;
      if (s.foe) { if (!s.plan) s.vy -= 7 * dt; } else if (s.home && s.t && !s.t.dead) { const v = Math.hypot(s.vx, s.vy, s.vz), tx = s.t.x - s.x, ty = s.t.y + s.t.h * .55 - s.y, tz = s.t.z - s.z, l = Math.hypot(tx, ty, tz) || 1, k = 1 - Math.exp(-dt * s.home); s.vx = lerp(s.vx, tx / l * v, k); s.vy = lerp(s.vy, ty / l * v, k); s.vz = lerp(s.vz, tz / l * v, k); }
      const n = Math.ceil(Math.hypot(s.vx, s.vy, s.vz) * dt / .5) || 1;
      for (let q = 0; q < n && !end; q++) {
        s.x += s.vx * dt / n; s.y += s.vy * dt / n; s.z += s.vz * dt / n;
        if (this.t.voxel(fl(s.x), fl(s.y), fl(s.z)) > 0) { end = true; s.hitW = 1; if (!s.foe && !s.vis) this.krossa(s.x, s.y, s.z, .6); break; }
        if (s.foe) { const p = this.p; if (!p.dead && Math.hypot(s.x - p.x, s.z - p.z) < .6 && s.y > p.y - .2 && s.y < p.y + 2) { if (this.hurt(s.dmg, s.foe) !== 'dodge') end = true; } if (!end && this.trupp) for (const m of this.trupp) if (!m.D.stum && Math.hypot(s.x - m.x, s.z - m.z) < m.r + .25 && s.y > m.y - .2 && s.y < m.y + m.h) { this.truppHurt(m, s.dmg, s.foe); end = true; break; } }
        else if (s.vis) { if (!s.pierce) for (const e of this.en) if (!e.dead && Math.hypot(s.x - e.x, s.z - e.z) < e.r + .35 && s.y > e.y - .3 && s.y < e.y + e.h + .4) { end = true; break; } }
        else for (const e of this.en) { if (e.dead || s.seen.has(e)) continue; if (Math.hypot(s.x - e.x, s.z - e.z) < e.r + .35 && s.y > e.y - .3 && s.y < e.y + e.h + .4) { s.seen.add(e); const nr = s.vol ? s.vol.get(e) || 0 : 0; if (s.vol) s.vol.set(e, nr + 1); this.dmg(e, s.pow * (nr ? .45 : 1), s.pet ? { pet: 1, kb: 2 } : { kb: 3, shot: 1, heavy: s.pierce, noT: s.noT }); if (s.traff && !nr) s.traff(e); if (s.kyl) { e.chill = Math.max(e.chill || 0, 2); if (e.fj) this.natS(e).chill = 2; } if (s.ton) this.studsa(s, e); if (!s.pierce) { end = true; break; } } }
      }
      s.m.position.set(s.x, s.y, s.z); s.m.lookAt(s.x + s.vx, s.y + s.vy, s.z + s.vz); if (s.foe || s.snurr) s.m.rotation.z = s.life * 14; if (s.splash && rnd() < dt * 40 || s.gl && rnd() < dt * s.gl * 9) this.burst(s.x, s.y, s.z, 1, s.col || '#ffffff', .6, { g: -1, up: 0, s: .11 + (s.gl || 0) * .01, t: .3, e: 1 });
      if (end) { if (s.splash && !s.vis && (s.seen.size || s.hitW)) { for (const e of [...this.en]) if (!e.dead && !s.seen.has(e) && Math.hypot(e.x - s.x, e.z - s.z) < s.splash + e.r && Math.abs(e.y + 1 - s.y) < s.splash + 1.5) this.dmg(e, s.pow * .55, s.pet ? { pet: 1, kb: 2, noT: 1 } : { kb: 2, noT: 1 }); this.burst(s.x, s.y, s.z, 10, s.col, 4, { e: 1, g: 5 }); } else this.burst(s.x, s.y, s.z, 4, s.col || '#a8743f', 3); if (s.fyrv) this.fyrv(s.x, s.y, s.z); if (s.knall && !s.vis) this.boom(s.x, s.y, s.z, 2.4, .3, '#ffb04a', { snd: 'hit' }); this.scene.remove(s.m); this.shots.splice(i, 1); }
    }
    this.egen = 0;
  }
  blast(x, y, z, r, mult, o = {}) { this.krossa(x, y, z, r * .6); for (const e of [...this.en]) if (!e.dead && Math.hypot(e.x - x, e.z - z) < r + e.r * .8 && Math.abs(e.y - y) < r + 2) this.dmg(e, mult, { kb: 7, heavy: 1, from: [x, z], ...o }); }
  skill1(t) { this.skill1b(t); const p = this.p, tr = this.st.t; if (tr.himmel) { const x0 = t ? t.x : p.x + Math.sin(p.yaw) * 8, z0 = t ? t.z : p.z + Math.cos(p.yaw) * 8, y0 = t ? t.y : p.y; this.later(.4, () => { for (let i = 0; i < 14; i++) this.later(i * .05, () => { const q = t && !t.dead ? t : { x: x0, z: z0, y: y0 }, a = rnd() * 6.28, r = Math.sqrt(rnd()) * 4, x = q.x + Math.sin(a) * r, z = q.z + Math.cos(a) * r, y = this.t.floor(x, q.y + 4, z), m = this.mesh(propGeo.pil('#ffcf4a'), x, y + 14, z); m.rotation.x = PI / 2; this.run((d2, t2) => { m.position.y = y + 14 - t2 * 48; if (m.position.y > y + .3) return; this.burst(x, y + .2, z, 3, '#ffe9b0', 3); this.each(x, y, z, 1.4, e => this.hit2(e, .34, { kb: 1 })); return true; }, m); }); }); } }
  skill1b(t) {
    const p = this.p, cls = this.s.cls, tr = this.st.t, fv = this.fV; if (this.f1Ny(t)) return;
    if (cls === 'krigare') { p.inv = Math.max(p.inv, .15); if (fv === 1) this.later(.5, () => !p.dead && this.fire2(p.x, p.y, p.z, 4, 3, .08)); p.act = { t: 0, d: fv === 2 ? 1.25 : .78, k: 'spin', slow: fv === 2 ? .6 : .95, can: .95, lock: 1, ev: (fv === 2 ? [.09, .27, .45, .63, .81] : [.14, .38, .62]).map(u => [u, () => { play('swing', 0); if (tr.drag) this.each(p.x, p.y, p.z, 8, e => { if (e.boss || this.dTo(e) < 2.4) return; const a = Math.atan2(p.x - e.x, p.z - e.z), k = Math.min(16, this.dTo(e) * 3.2) / (e.mast ? 1.6 : 1); e.kx = Math.sin(a) * k; e.kz = Math.cos(a) * k; if (e.fj) { const q = this.natS(e); q.kx = e.kx; q.kz = e.kz; } }); if (tr.torn && u > .6) this.tornado(p.x + Math.sin(p.yaw) * 2.4, p.y, p.z + Math.cos(p.yaw) * 2.4, 1.7); for (const e of [...this.en]) if (!e.dead && this.dTo(e) < 3.7 && Math.abs(e.y - p.y) < 3.5) this.dmg(e, .95 * (1 + (tr.virv || 0) / 100), { kb: tr.drag && u < .6 ? .5 : 3, heavy: u > .6 }); this.fx(3, p.x, p.y + 1, p.z, 3.9, this.elCol(), .26, { yaw: u * 20, arc: 3.1, hog: 1 }); }]) }; }
    else if (cls === 'jagare') p.act = { t: 0, d: .7, k: 'shot', slow: .3, can: .7, ev: [[.44, () => { play('shot', 0); this.shake = .12; const vol = new Map(); const N = 3 + (tr.regn || 0) / 2; for (let i = -N; i <= N; i++) this.fire({ pow: .85, sp: 38, geo: propGeo.pil('#ffcf4a'), t, off: i ? i * (fv === 1 ? .017 : .11) : 0, pierce: 1, vol, col: fv === 2 ? '#a4e84a' : '#ffe9b0', max: .9, knall: tr.knall, traff: fv === 2 ? e => { e.giftN = Math.min(8, (e.giftN || 0) + 3); e.giftT = 4.5; e.giftD = Math.max(e.giftD || 0, this.st.atk * .035); this.reakt(e, 'gift', .6); } : null }); }]] };
    else if (cls === 'magiker' && fv === 2) { const q = this.punkt(t, 9); p.act = { t: 0, d: .7, k: 'cast', slow: .3, can: .7, ev: [[.35, () => { play('cast'); for (let i = 0; i < 5; i++) this.later(i * .16, () => { const e = this.nearE(q.x + (rnd() - .5) * 6, q.z + (rnd() - .5) * 6, 6), a = rnd() * 6.28, X = e ? e.x : q.x + Math.sin(a) * 3.4, Z = e ? e.z : q.z + Math.cos(a) * 3.4; this.smaMeteor(X, q.y, Z, 3.2, .62 * (1 + (tr.meteor || 0) / 100)); if (tr.lava && i % 2) this.fire2(X, this.t.floor(X, q.y + 3, Z), Z, 2.4, 3.5, .2); }); }]] }; }
    else if (cls === 'magiker') { const x = t ? t.x : p.x + Math.sin(p.yaw) * 9, z = t ? t.z : p.z + Math.cos(p.yaw) * 9, y = this.t.floor(x, (t ? t.y : p.y) + 3, z); p.act = { t: 0, d: .7, k: 'cast', slow: .3, can: .7, ev: [[.35, () => { play('cast'); const mc = fv === 1 ? '#9fe4ff' : this.shotCol(), m = this.mesh(propGeo.kula(mc), x - 5, y + 18, z - 4); m.scale.setScalar(5.5); const R = 4.4 * (1 + (tr.meteor || 0) / 250); const tl = this.tell(0, x, y, z, R, R, 0, .75, () => { this.scene.remove(m); this.blast(x, y, z, R, (fv === 1 ? 2.3 : 2.7) * (1 + (tr.meteor || 0) / 100), fv === 1 ? { chill: 1 } : { burn: 1 }); if (fv === 1) { this.each(x, y, z, R, e => this.freeze(e, 2.4)); this.fx(5, x, y + .1, z, R, '#9fe4ff', 1.4); } this.fx(0, x, y + .2, z, R * 1.2, mc, .5); if (fv !== 1) this.fx(4, x, y + .08, z, R * .8, this.shotCol(), 1.4); play('boom'); this.shake = .5; this.burst(x, y + .6, z, 46, mc, 10, { e: 1, s: .3, t: .8 }); this.burst(x, y + .4, z, 20, '#7a6a55', 8, { s: .26 }); if (tr.lava) this.fire2(x, y, z, R * .8, 4, .3); for (let i = 0; i < (tr.svarm || 0); i++) this.later(.3 + i * .3, () => { const a = rnd() * 6.28, q = this.nearE(x + Math.sin(a) * 3, z + Math.cos(a) * 3, 7), X = q ? q.x : x + Math.sin(a) * 3, Z = q ? q.z : z + Math.cos(a) * 3; this.smaMeteor(X, y, Z, 3.4, 1.2); }); }, { good: 1 }); tl.fall = m; tl.f0 = [x - 5, y + 18, z - 4]; }]] }; }
    else if (t && this.dTo(t) < 12) { this.burst(p.x, p.y + 1, p.z, 16, '#5a5f78', 3, { g: 0, up: .5, s: .26 }); const a = Math.atan2(t.x - p.x, t.z - p.z); let nx = t.x + Math.sin(a) * (t.r + .9), nz = t.z + Math.cos(a) * (t.r + .9), ny = this.t.floor(nx, t.y + 1.6, nz); if (this.hits(nx, ny, nz, p.r, p.h)) { nx = t.x - Math.sin(a) * (t.r + .9); nz = t.z - Math.cos(a) * (t.r + .9); ny = this.t.floor(nx, t.y + 1.6, nz); } p.x = nx; p.z = nz; p.y = ny; p.lift = 0; p.inv = .4; p.yaw = Math.atan2(t.x - nx, t.z - nz); play('roll'); p.act = { t: 0, d: .45, k: 'h3', slow: .1, can: .8, ev: [[.35, () => { this.dmg(t, 2.6 * (1 + (tr.skugg || 0) / 100), { heavy: 1, kb: 5, crit: 1 }); if (t.dead && tr.kedja) p.mp = Math.min(100, p.mp + 25); this.slashFx('h3', 2.4); this.stop = .1; if (tr.hal) this.hole(t.x, this.t.floor(t.x, t.y + 1, t.z), t.z, 1); if (fv === 2) this.later(.05, () => { p.hide = 2.2; this.burst(p.x, p.y + 1, p.z, 20, '#5a5f78', 3, { g: 0, up: .5, s: .3 }); }); const sett = new Set([t]); for (let hn = 1; hn <= (tr.steg2 ? 1 : 0) + (fv === 1 ? 2 : 0); hn++) this.later(.12 * hn, () => { const q = this.nearE(p.x, p.z, 12, sett) || (t.dead ? null : t); if (!q || p.dead) return; sett.add(q); const a = rnd() * 6.28, x = q.x + Math.sin(a) * (q.r + .9), z = q.z + Math.cos(a) * (q.r + .9), y = this.t.floor(x, q.y + 1.6, z); this.seg(p.x, p.y + 1, p.z, x, y + 1, z, .14, '#c8a8ff', .25); if (!this.hits(x, y, z, p.r, p.h) && Math.abs(y - q.y) < 3) { p.x = x; p.z = z; p.y = y; p.lift = 0; } p.inv = Math.max(p.inv, .4); p.yaw = Math.atan2(q.x - p.x, q.z - p.z); this.dmg(q, 1.8 * (1 + (tr.skugg || 0) / 100), { heavy: 1, kb: 4, crit: 1 }); this.slashFx('h3', 2.4); }); }]] }; }
    else { const v = 24; p.inv = .3; play('roll'); p.act = { t: 0, d: .4, k: 'h1', dash: [Math.sin(p.yaw) * v, Math.cos(p.yaw) * v, .6], can: .8, ev: [[.4, () => this.swing(3, 3, 1.8, 1)]] }; }
  }
  skill2(t) {
    const p = this.p, cls = this.s.cls, tr = this.st.t, fv = this.fV; if (this.f2Ny(t)) return;
    if (cls === 'krigare') { const d = t ? clamp(this.dTo(t) - .6, 0, 11) : 6, v = d / .52; p.vy = 10.5; p.ground = false; p.inv = .55; play('jump'); p.act = { t: 0, d: .8, k: 'leap', slow: 0, lock: 1, can: .9, dash: [Math.sin(p.yaw) * v, Math.cos(p.yaw) * v, .66], ev: [[.7, () => { play('slam'); this.shake = .55; const R = 4.4 * (1 + (tr.skalv || 0) / 200); this.blast(p.x, p.y, p.z, R, 1.9 * (1 + (tr.skalv || 0) / 100), { stun: 1.3 }); if (fv === 2) { this.each(p.x, p.y, p.z, R, e => this.freeze(e, 2.4)); this.fx(5, p.x, p.y + .1, p.z, R, '#9fe4ff', 1.2); play('frys'); } if (fv === 1) this.studshopp(2, new Set(t ? [t] : [])); this.ring(p.x, p.y, p.z, R, '#d9c08a'); this.fx(0, p.x, p.y + .15, p.z, R * 1.15, '#ffe9b0', .5); if (tr.berg) p.sten = Math.max(p.sten || 0, tr.berg); if (tr.efter) { const { x, y, z } = p; for (const i of [1, 2]) this.later(i * .35, () => { play('slam', .1); this.shake = Math.max(this.shake, .3); this.blast(x, y, z, R + i * 1.4, .8 * (1 + (tr.skalv || 0) / 100), { stun: .5 }); this.fx(0, x, y + .15, z, (R + i * 1.4) * 1.1, '#ffe9b0', .45); this.ring(x, y, z, R + i, '#d9c08a'); }); } }]] }; }
    else if (cls === 'jagare') { const x = p.x, y = p.y, z = p.z; const m = this.mesh(propGeo.falla(), x, y, z); this.traps.push({ m, x, y, z, t: 0, v: fv, n: 3 }); if (tr.tvill) { const x2 = x + Math.sin(p.yaw) * 4, z2 = z + Math.cos(p.yaw) * 4, y2 = this.t.floor(x2, y + 2, z2); this.traps.push({ m: this.mesh(propGeo.falla(), x2, y2, z2), x: x2, y: y2, z: z2, t: 0, v: fv, n: 3 }); } p.vy = 8; p.ground = false; p.inv = .4; play('jump'); p.act = { t: 0, d: .5, k: null, slow: 0, can: .9, dash: [-Math.sin(p.yaw) * 12, -Math.cos(p.yaw) * 12, .85], ev: [] }; }
    else if (cls === 'magiker') { const h = Math.round(this.st.hp * (fv === 2 ? .14 : .28) * (1 + (tr.kalla || 0) / 100)); if (fv === 1) this.sangTill(2, .24, 16); this.heal(h); if (tr.bubb) p.bubb = 1; if (this.pet.on) this.burst(this.pet.x, this.pet.y + .6, this.pet.z, 8, '#8fe3ff', 2, { g: -2, e: 1 }); p.act = { t: 0, d: .5, k: 'cast', slow: .4, can: .8, ev: [[.3, () => { play('splash'); if (fv === 2) { this.blast(p.x, p.y, p.z, 5.6, 2 * (1 + (tr.flod || 0) / 100), { kb: 3, stun: 1.6 }); for (const e of this.en) if (!e.dead && !e.boss && this.dTo(e) < 5.6) { e.vy = 13; for (let i = 0; i < 8; i++) this.burst(e.x, e.y + i * .5, e.z, 2, '#bfeeff', 3, { e: 1, g: 6 }); } } else this.blast(p.x, p.y, p.z, 5, .8 * (1 + (tr.flod || 0) / 100), { kb: 13, chill: 1 }); this.fx(0, p.x, p.y + .2, p.z, 5.6, '#7fd6ff', .5); this.ring(p.x, p.y, p.z, 5, '#7fd6ff'); if (tr.istap) { const S = new Set(); for (let i = 0; i < tr.istap; i++) { const q = this.nearE(p.x, p.z, 13, S); if (!q) break; S.add(q); this.later(i * .08, () => !q.dead && this.icicle(q, 1.1)); } } if (tr.bad) for (let i = 1; i < 6; i++) this.later(i, () => { if (p.dead) return; this.heal(Math.round(this.st.hp * .035)); this.burst(p.x, p.y + 1, p.z, 6, '#8fe3ff', 2, { g: -2, e: 1 }); }); }]] }; }
    else { p.hide = 4.5 + (tr.rok || 0); if (fv === 1) this.fire2(p.x, this.t.floor(p.x, p.y + .5, p.z), p.z, 4.6, 5, .12); if (fv === 2) this.each(p.x, p.y, p.z, 6.5, e => { if (e.boss) { e.weak = Math.max(e.weak || 0, 1.5); return; } e.stun = Math.max(e.stun || 0, 3); if (e.fj) this.natS(e).stun = 3; this.hud.num(e.x, e.y + e.h + .6, e.z, 'Zzz', 'is'); }); if (tr.giftr) this.pool(p.x, this.t.floor(p.x, p.y + .5, p.z), p.z, 5, 4.5, .35); if (tr.dubb) { const a = hero(this.heroOpt()); a.p.glider.visible = false; this.ally(a, { t: tr.dubb, m: .7, cd: .6, sp: 11, i: 1, tint: [.16, .12, .3, 1.15] }); } if (tr.rok) this.each(p.x, p.y, p.z, 6, e => { e.chill = 4; }); play('roll'); this.burst(p.x, p.y + 1, p.z, 34, '#8b90a5', 4, { g: -.5, up: .6, s: .42, t: 1.1, w: 1.4 }); for (const e of this.en) if (!e.boss) { e.st = 'idle'; e.agro = 0; e.t = 0; } }
  }
  ring(x, y, z, r, c) { for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28; this.gnista({ x: x + Math.sin(a), y: y + .2, z: z + Math.cos(a), vx: Math.sin(a) * r * 2.6, vy: 2.5, vz: Math.cos(a) * r * 2.6, g: 9, l: 0, t: .5, s: .28, c: parseInt(c.slice(1), 16), e: 0, r: i }); } }
  trapTick(dt) { for (let i = this.traps.length - 1; i >= 0; i--) { const q = this.traps[i]; q.t += dt; let go = q.t > 12; if (q.t > .35) for (const e of this.en) if (!e.dead && !e.sleep && Math.hypot(e.x - q.x, e.z - q.z) < 1.5 + e.r && Math.abs(e.y - q.y) < 2) go = true; if (go) { if (q.t < 12 && q.v === 1) { this.boom(q.x, q.y, q.z, 4, 1.1 * (1 + (this.st.t.falla || 0) / 100), '#9fe4ff', { snd: 'frys', n: 30 }); this.fx(5, q.x, q.y + .1, q.z, 4.2, '#9fe4ff', 1.2); this.each(q.x, q.y, q.z, 4.2, e => this.freeze(e, 3)); if (this.st.t.bo) this.wasps(q.x, q.y, q.z, this.st.t.bo); } else if (q.t < 12) { const T1 = this.st.t; if (T1.klister) { this.each(q.x, q.y, q.z, 8, e => { if (e.boss) return; const a = Math.atan2(q.x - e.x, q.z - e.z), k = Math.min(15, Math.hypot(q.x - e.x, q.z - e.z) * 3); e.kx = Math.sin(a) * k; e.kz = Math.cos(a) * k; if (e.fj) { const w = this.natS(e); w.kx = e.kx; w.kz = e.kz; } }); this.pool(q.x, q.y, q.z, 4, 5, .3); } if (T1.bo) this.wasps(q.x, q.y, q.z, T1.bo); this.blast(q.x, q.y, q.z, q.min ? 2.9 : 3.8, q.min ? 1 : (q.v === 2 ? 1.05 : 1.9) * (1 + (this.st.t.falla || 0) / 100), { stun: q.min ? .4 : 1.6 }); this.fx(0, q.x, q.y + .15, q.z, 4.2, '#ffa24a', .45); play('boom'); this.shake = .4; this.burst(q.x, q.y + .5, q.z, 34, '#ffa24a', 8, { e: 1, s: .26 }); } if (q.t < 12 && q.v === 2 && --q.n > 0) { q.t = -.4; continue; } this.scene.remove(q.m); this.traps.splice(i, 1); } } }
  smaMeteor(X, y, Z, r, m) { const Y = this.t.floor(X, y + 3, Z), h = this.mesh(propGeo.kula(this.shotCol()), X - 4, Y + 15, Z - 3); h.scale.setScalar(3.6); this.run((d2, t2) => { const k = Math.min(1, t2 / .4); h.position.set(X - 4 * (1 - k), Y + 15 * (1 - k * k), Z - 3 * (1 - k)); if (k < 1) return; this.boom(X, Y, Z, r, m, this.shotCol(), { hit: { burn: 1 } }); return true; }, h); }
  studshopp(n, seen) { this.later(.14, () => { const p = this.p, e = this.nearE(p.x, p.z, 11, seen); if (!e || p.dead) return; seen.add(e); const a = Math.atan2(e.x - p.x, e.z - p.z), v = Math.max(0, this.dTo(e) - .4) / .42; p.yaw = a; p.vy = 8.6; p.ground = false; p.inv = .55; play('jump'); p.act = { t: 0, d: .62, k: 'leap', slow: 0, lock: 1, can: .95, dash: [Math.sin(a) * v, Math.cos(a) * v, .7], ev: [[.72, () => { const m = 1 + (this.st.t.skalv || 0) / 100; play('slam', .1); this.shake = Math.max(this.shake, .35); this.blast(p.x, p.y, p.z, 3.8, .75 * m, { stun: .8 }); this.fx(0, p.x, p.y + .15, p.z, 4.4, '#ffe9b0', .45); this.ring(p.x, p.y, p.z, 3.6, '#d9c08a'); if (n > 1) this.studshopp(n - 1, seen); }]] }; }); }

  heal(h) { const p = this.p; p.hp = Math.min(this.st.hp, p.hp + h); play('heal'); this.hud.num(p.x, p.y + 2.4, p.z, '+' + h, 'heal'); this.burst(p.x, p.y + 1, p.z, 14, '#8df07a', 2, { g: -3, e: 1, t: .8, w: 1 }); }
  potion() { const p = this.p, s = this.s; if (p.dead) return; if (s.pot <= 0) { play('no'); this.hud.toast('Dryckerna är slut. Vila vid en lägereld så fylls de på.'); return; } if (p.pcd > 0 || p.hp >= this.st.hp) { play('no'); return; } s.pot--; p.pcd = 6; this.heal(Math.round(this.st.hp * .45)); if (this.st.k.termos !== undefined) { p.term = 8; this.sangTill(4, 1, 18); this.fx(0, p.x, p.y + .2, p.z, 5, '#ffb04a', .6); } if (this.st.set.stor >= 4) { p.mat = 10; this.hud.num(p.x, p.y + 3, p.z, 'Mums!', 'crit'); } }
  hurt(d, e, o = {}) {
    if (this.p.trupp) { this.truppHurt(this.p, d, e); return; }
    if (this.p !== this.jag || this.nat && this.paused) return; // monstret siktade på en kompis, eller så läser du något
    const p = this.p, st = this.st, tr = st.t, K = st.k; if (p.dead || this.s.god) return;
    if (!o.fall && !o.tyst && p.inv > 0) { if (!o.zon && p.roll > 0 && this.time - p.rollAt < .26 && !p.pf) { p.pf = 1; setTimeout(() => { p.pf = 0; }, 500); this.slow = this.nat ? .12 : .5; p.mp = Math.min(100, p.mp + 25); p.st = Math.min(100, p.st + 26); this.hud.num(p.x, p.y + 2.5, p.z, 'Perfekt!', 'perf'); play('perfect'); this.burst(p.x, p.y + 1, p.z, 18, '#aef3ff', 5, { e: 1, g: 0, up: 0 }); if (e && !e.boss) { e.stun = Math.max(e.stun || 0, .9); if (e.fj) this.natS(e).stun = .9; } this.onPerfect(e); } return 'dodge'; }
    if (!o.fall && !o.tyst) { if (this.glidUndan(e)) return 'dodge'; if (p.bubb) { p.bubb = 0; p.inv = .6; play('splash'); this.burst(p.x, p.y + 1, p.z, 24, '#bfeeff', 5, { e: 1 }); this.hud.num(p.x, p.y + 2.4, p.z, 'Bubbla!', 'perf'); return; } if (tr.undan && rnd() * 100 < tr.undan) { this.hud.num(p.x, p.y + 2.4, p.z, 'Miss!', 'perf'); p.inv = .3; if (tr.motsl) this.motslag(e); return; } if (tr.block && rnd() * 100 < tr.block) { this.klang(e); return; } }
    if (!o.fall) { const Q = 40 + 22 * (o.L || (e ? e.L : this.s.level)); d *= Q / (Q + st.def); d *= 1 - Math.min(45, tr.tal || 0) / 100; if (p.sten > 0) d *= .3; if (p.form) d *= p.formS; if (p.term > 0) d *= .7; if (K.par !== undefined && this.natNarm(14)) d *= .85; const stilla = K.stopp !== undefined && Math.hypot(p.vx, p.vz) < 1.2; if (stilla) d *= .65; if (p.alls > 0) d *= .5; if (p.helgd > 0) d *= 1 - p.helgV; if (tr.hav && p.hp < st.hp * .5) d *= 1 - tr.hav / 100; const ov = this.over(o.L || (e ? e.L : this.s.level)); d = Math.min(d * ov[1], st.hp * ov[2]); if (tr.pakt) d = this.delaSkada(d); } d = Math.max(1, Math.round(d)); p.hp -= d; if (this.nat) this.matE('tg', d); if (!o.tyst) p.inv = Math.max(p.inv, .45); p.combo = 0; p.combat = 6; this.a.flash = 1; if (!o.tyst) this.shake = Math.max(this.shake, .3); play('hurt'); this.hud.num(p.x, p.y + 2.3, p.z, d, 'me'); this.hud.hurt(); p.hide = 0; if (this.riding) this.dismount(); if (navigator.vibrate) try { navigator.vibrate(35); } catch (_) {}
    if (e && st.taggar && !e.dead) this.dmg(e, 0, { dot: Math.max(1, Math.round(d * st.taggar / 100)) }); if (!o.fall && !o.tyst) { this.onHurt(e, d); if (tr.hamnd) this.hamnas(); if (e && e.mods) this.modHit(e); if (e && e.T.smitt) this.smitt(e); }
    if (e && !p.climb && !o.zon) { if (!tr.stadig && !(p.big > 0) && !(K.stopp !== undefined && Math.hypot(p.vx, p.vz) < 1.2)) { const a = Math.atan2(p.x - e.x, p.z - e.z); p.vx += Math.sin(a) * 6; p.vz += Math.cos(a) * 6; } if (p.glide) p.glide = false; } if (p.climb && d > st.hp * .1) p.climb = 0;
    if (p.hp <= 0 && tr.trots && !(this.trT > this.time)) { this.trT = this.time + 60; p.hp = 1; p.inv = 2; this.heal(Math.round(st.hp * .3)); if (this.s.cls === 'skurk') { p.hide = 3; this.burst(p.x, p.y + 1, p.z, 40, '#8b90a5', 5, { g: -.5, s: .42, t: 1.1, w: 1.4 }); } this.hud.banner({ skurk: 'Puff!', nekro: 'Inte min tur!', skald: 'Sista versen!', munk: 'Åtta gånger upp!', paladin: 'Ställ dig upp!', warlock: 'Läs kontraktet!' }[this.s.cls] || 'Vägrar ramla!', 'Den gick inte igenom. Nästa kan göra det.'); play('perfect'); this.fx(0, p.x, p.y + .2, p.z, 6, '#ffe27a', .7); }
    if (!o.fall && K.tid !== undefined) this.tidTillbaka(K, st);
    if (p.hp <= 0 && K.nio !== undefined && !(this.nioT > this.time)) { this.nioT = this.time + 90; p.hp = 1; p.inv = 2; this.heal(Math.round(st.hp * .4)); this.hud.banner('Nionde livet!', 'Räddad. Den här gången.'); play('perfect'); this.fx(0, p.x, p.y + .2, p.z, 7, '#a06cff', .7); this.each(p.x, p.y, p.z, 7, q => this.hit2(q, 1, { kb: 14, stun: 1 })); }
    if (p.hp <= 0 && !o.fall && this.djurRadda()) return;
    if (p.hp <= 0) { if (this.nat) this.matE('sv'); p.hp = 0; p.dead = .001; p.act = null; this.as.atk = null; p.glide = false; p.climb = 0; p.roll = 0; this.as.roll = -1; p.etter = null; p.kall = 0; p.dodI = this.G; const nm = e ? e.namn || e.T.name : null, forst = !this.s.sett.riv, rt = this.rivalNy(e); this.dodT = rt && forst ? 4.6 : rt ? 3.2 : 2.6; this.hud.died(nm, o.fall, rt); }
  }
  respawn() { this.hud.nerSlut(); if (this.nat) this.lamna(); this.s.dods = (this.s.dods || 0) + 1; const mynt = this.tappaMynt(); if (!this.natAntal) for (const e of [...this.en]) if (e.riv && !e.pok && !e.fj) this.taBort(e); const p = this.p, r = this.tmpRest && this.G === this.tmpRest.G ? this.tmpRest : REST[this.s.rest] || REST[0]; p.big = p.vrede = p.sten = 0; p.dead = 0; p.hp = this.st.hp; p.st = 100; p.mp = 30; this.stall(r.x, r.z, r.y); p.inv = 2; this.s.pot = Math.max(3, this.s.pot); if (this.pet.on) { this.pet.x = p.x + 1; this.pet.z = p.z; this.pet.y = p.y; } if (this.boss && !this.boss.dead && !this.natKvar(this.boss)) this.bossReset(); this.lugna(); this.hud.toast(`Du vaknar vid ${r.n}. ${mynt || 'Allt du bar har du kvar.'}`); this.camInit = 0; this.persist(); }
  xp(n, k) { if (this.s.sal) this.salXp(n, k); else this.xpEgen(n); } // k talar om hur ett sällskap ska räkna det
  xpEgen(n) { const s = this.s; s.xp += n; let up = 0; while (s.xp >= xpNeed(s.level)) { s.xp -= xpNeed(s.level); s.level++; up = 1; } this.hud.xp(n); if (up) { this.recalc(); this.p.hp = this.st.hp; this.p.mp = 100; play('level'); this.burst(this.p.x, this.p.y + 1, this.p.z, 50, '#ffe27a', 7, { e: 1, g: 4, up: 5, t: 1.1 }); this.fx(0, this.p.x, this.p.y + .15, this.p.z, 6, '#ffe27a', .8); this.hud.banner('Nivå ' + s.level, 'Du fick en färdighetspoäng'); if (s.level === 2) this.hud.toast('Färdighetspoäng använder du under Träd i ryggsäcken.'); this.persist(); } }

  // ---- byten --------------------------------------------------------------------------
  dropC(k, x, y, z, n = 1) { if (k === 'mynt' && this.G && this.G.regel === 'guld') n *= 2; const a = rnd() * 6.28, v = 1.5 + rnd() * 2.5; this.loot.push({ k, n, m: this.mesh(k === 'mynt' ? propGeo.mynt() : propGeo.hjarta(), x, y, z), x, y, z, vx: Math.cos(a) * v, vy: 5 + rnd() * 3, vz: Math.sin(a) * v, t: 0 }); }
  lootTick(dt) {
    const p = this.p, mag = this.st.k.magnet !== undefined ? 4 : 1; for (let i = this.loot.length - 1; i >= 0; i--) {
      const l = this.loot[i]; l.t += dt; const dx = p.x - l.x, dy = p.y + .8 - l.y, dz = p.z - l.z, d = Math.hypot(dx, dy, dz);
      const mg = this.riding && this.hinC && this.hinC.e === 'magnet' ? 3.5 : 1, st = l.it || l.k === 'plagg' || l.k === 'hin'; if (l.t > (l.it && l.it.r > 3 || l.k === 'agg' || l.k === 'hin' || l.k === 'plagg' ? 1.6 : .55) && d < (l.hem ? 140 : (st ? 2.6 : 4.5) * Math.max(mag, mg)) && !p.dead && !(l.it && this.s.bag.length >= RUM && !direkt(this.s, l.it)) && !(l.k === 'plagg' && this.s.kl.length >= KTAK_KL) && !(l.k === 'hin' && this.s.hin.length >= HTAK)) { const v = (13 + (mag > 1 || mg > 1 || l.hem ? 12 : 0)) * dt / d; l.x += dx * Math.min(1, v); l.y += dy * Math.min(1, v); l.z += dz * Math.min(1, v); if (d < .8) { this.pick(l); this.scene.remove(l.m); if (l.b) { this.scene.remove(l.b); l.b.material.dispose(); } this.loot.splice(i, 1); continue; } }
      else { l.vy -= 18 * dt; const f = this.t.floor(l.x, l.y + .4, l.z); l.x += l.vx * dt; l.z += l.vz * dt; l.y += l.vy * dt; if (l.y < f + .12) { l.y = f + .12; l.vy = l.vy < -3 ? -l.vy * .35 : 0; l.vx *= .5; l.vz *= .5; } if (f < SEA && l.y < SEA + .5) { l.y = SEA + .5; l.vy = 0; } }
      l.m.position.set(l.x, l.y + (l.w ? .75 + Math.sin(l.t * 2.4) * .1 : l.it ? 0 : .1 + Math.sin(l.t * 4) * .06), l.z); l.m.rotation.y = l.t * 2; if (l.b) l.b.position.set(l.x, l.y, l.z);
      if (l.t > (l.it || l.k === 'agg' || l.k === 'plagg' || l.k === 'hin' ? 300 : l.k === 'kloss' ? 180 : 60)) { this.scene.remove(l.m); if (l.b) this.scene.remove(l.b); this.loot.splice(i, 1); }
    }
  }
  fullVaska() { return this.s.bag.length >= RUM; }
  equip(it) { const s = this.s, i = s.bag.indexOf(it); if (i < 0) return; s.bag.splice(i, 1); const old = s.eq[it.slot]; if (old) s.bag.push(old); delete it.new; s.eq[it.slot] = it; this.recalc(); this.redress(); play('ui'); if (s.quest === 3) this.setQuest(4); this.persist(); }
  persist() { const s = this.s; if (!s) return; if (!this.p.dead && !this.vant) { const p = this.p, G = this.G; if (iHav(p.z)) { s.x = HAMN.x; s.z = HAMN.z; s.y = undefined; } else if (this.djup(p)) { const u = this.virrPersist(); if (u) { s.x = u[0]; s.z = u[1]; s.y = undefined; } } else if (G) { s.x = G.s.x + G.P.inx + .5; s.z = G.s.z + 56; s.y = undefined; } else { s.x = Math.round(p.x * 10) / 10; s.z = Math.round(p.z * 10) / 10; s.y = p.ground && p.y > this.t.world.colH(fl(p.x), fl(p.z)) + 9 ? p.y : undefined; } } s.tod = this.tod; this.onSave && this.onSave(s); }

  // ---- monster ---------------------------------------------------------------------------
  spawn(type, x, z, L, o = {}) {
    const T0 = TYPES[type]; if (type === 'guldgris' || type === 'guldvagn') o.sc = 1; const b = o.b ?? this.t.world.domBiome(x, z), y = o.y ?? this.t.floor(x, this.t.world.colH(fl(x), fl(z)) + 4, z), a = MODELS[type](type === 'kottjon' ? undefined : b).slim(); this.scene.add(a.root);
    const m = eHp(L) * T0.hp * (this.nat && !o.fj ? this.natHp(x, z, o.add ? .9 : 1.8, L) : 1) * (o.fj ? 1 : this.vHp()); const e = { type, T: T0, L, hp: m, max: m, x, y, z, hx: x, hz: z, vx: 0, vy: 0, vz: 0, r: T0.r, h: T0.h, lift: 0, yaw: rnd() * 6, a, st: 'idle', t: rnd() * 2, sd: rnd() < .5 ? 1 : -1, as: {}, kx: 0, kz: 0, col: T0.col || { skivling: '#e8d8b8', kottjon: '#a8743f', hornbagge: '#7a4030', stenbuse: '#9a9ea8', guldgris: '#ffd34d' }[type], ...o }; a.root.scale.setScalar(o.sc || (.94 + rnd() * .12)); this.en.push(e); return e;
  }
  // Monster byggs klart i förväg, ett i taget och bara när det är lugnt. Annars hugger det till när en ny sort dyker upp mitt i en strid
  varmUpp(dt) {
    if (this.vuR) { this.scene.remove(this.vuR); this.vuR = null; } if ((this.vuT = (this.vuT ?? 3) - dt) > 0 || this.jag.combat > 0 || this.boss) return; this.vuT = .5; const V = this.vuK = this.vuK || new Set(), b = this.t.world.domBiome(this.jag.x, this.jag.z);
    const ty = [...BIOT[b].map(t => [t, b]), [NATT[b], b], ...VARMA].find(([t, b]) => t && !V.has(t + b)); if (!ty) { this.vuT = 4; return; } V.add(ty[0] + ty[1]); try { const a = MODELS[ty[0]](ty[0] === 'kottjon' ? undefined : ty[1]).slim(); if (a.hel) a.hel.frustumCulled = false; a.root.position.set(this.jag.x, -60, this.jag.z); this.scene.add(a.root); this.vuR = a.root; } catch (e) { /* byggs när den behövs i stället */ }
  }
  spawner(dt) {
    this.spawnT -= dt; if (this.spawnT > 0) return; this.spawnT = .7; this.place(); this.halRensa(); if (this.cave > .3) return; const p = this.p, s = this.s; let n = 0; for (const e of this.en) if (!e.dead && Math.hypot(e.x - p.x, e.z - p.z) < 85) n++;
    if ((this.pigT -= .7) < 0 && s.quest > 2 && this.maxE !== 0 && !this.bossNu()) for (let k = 0; k < 6; k++) { const a = rnd() * 6.28, x = p.x + Math.sin(a) * 19, z = p.z + Math.cos(a) * 19; if (!this.t.ready(fl(x), fl(z)) || this.safe(x, z) || this.t.world.colH(fl(x), fl(z)) <= SEA + 1) continue; this.pigT = 330 + rnd() * 300; this.spawn('guldgris', x, z, Math.max(1, s.level)); this.hud.toast('Du hör ett klirrande grymt i närheten.'); play('gris'); break; }
    if (n >= (this.maxE ?? 11) + this.natAntal * 5) return;
    for (let k = 0; k < 5; k++) {
      const a = rnd() * 6.28, d = 32 + rnd() * 30, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d; if (!this.t.ready(fl(x), fl(z)) || this.safe(x, z)) continue; const y = this.t.world.colH(fl(x), fl(z)); if (y <= SEA || this.t.voxel(fl(x), y + 1, fl(z)) !== 0) continue;
      const b = this.t.world.domBiome(x, z), L = Math.max(1, this.t.world.regionLevel(x, z) + (rnd() * 3 | 0) - 1); let ty = BIOT[b][rnd() * BIOT[b].length | 0]; if (FAROR[ty] && L < 3) ty = 'skivling'; const natt = (U.uNight.value > .5 || this.vR(4)) && L > 2 && rnd() < .42; if (natt) ty = NATT[b]; if (TYPES[ty].elite && (L < 3 || this.en.some(e => e.type === ty && !e.dead))) ty = BIOT[b][0]; const c = TYPES[ty].elite || TYPES[ty].slam ? 1 : (ty === 'skuggvarg' ? 2 : 1) + (rnd() * (L < 2 ? 2 : 3) | 0) + (L > 1 ? this.natAntal : 0);
      const chef = L > 1 && s.level > 1 && rnd() < .1 + .07 * this.natAntal + .04 * Math.min(4, (this.t.world.vw || 1) - 1) && this.en.filter(e => e.mast && !e.noDe && !e.dead).length < (this.natAntal > 1 ? 2 : 1); for (let i = 0; i < c; i++) { const e = this.spawn(ty, x + i * 1.6, z + (i % 2) * 1.6, L, { b }); if (chef && !i) this.mast(e, this.vR(3) || L > 4 && rnd() < .2 + .1 * this.natAntal ? 2 : 1); } break;
    }
  }
  safe(x, z) { return Math.hypot(x, z) < 26 || Math.hypot(x - VILLAGE.x, z - VILLAGE.z) < 32 || ALLA.some(a => Math.hypot(x - a.x, z - a.z) < 58) || Math.hypot(x - TOWER.x, z - TOWER.z) < 12 || BYAR.some(b => Math.hypot(x - b.x, z - b.z) < 38) || LAGER.some(l => Math.hypot(x - l.x, z - l.z) < 27) || GROTTOR.some(g => Math.hypot(x - g.x, z - g.z) < 60) || !!(this.hal && this.hal.some(G => Math.hypot(x - G.s.x, z - G.s.z) < 60)); }
  foes(dt) { try { this.foes0(dt); } finally { this.p = this.jag; } }
  lugna() { for (const e of this.en) if (!e.boss && !e.fj && (!e.mal || e.mal === this.jag)) { e.st = 'idle'; e.agro = 0; } } // monstren som jagade dig ger upp
  foes0(dt) {
    const j = this.jag, fler = this.natAntal * 2; let act = 0; for (const e of this.en) if (!e.dead && (e.st === 'wind' || e.st === 'strike')) act++;
    for (let i = this.en.length - 1; i >= 0; i--) {
      const e = this.en[i], A = e.as; e.t += dt; e.flash = Math.max(0, (e.flash || 0) - dt * 7); e.a.flash = e.flash * .8; e.barT = Math.max(0, (e.barT || 0) - dt);
      if (e.dead) { if (e.frys > 0) { e.frys = 0; e.dead = 1.1; } e.dead += dt; A.dead = e.dead; A.wind = 0; A.speed = 0; if (e.dead > (e.boss || e.T.hb ? 3.4 : e.T.hav ? 1.6 : 1)) { this.burst(e.x, e.y + .3, e.z, 10, '#ffffff', 3, { g: -1, s: .2 }); this.scene.remove(e.a.root); this.en.splice(i, 1); if (this.boss === e) this.boss = null; continue; } this.pose(e, dt); continue; }
      if (e.fj) { this.docka(e, dt); continue; } if (e.T.hav) { this.havSteg(e, dt); continue; } const p = this.p = this.lockad(e, this.nat ? this.malP(e, dt) : j);
      const dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz) || .01, hid = p.dead || p.hide > 0;
      if (d > 105 && !e.noDe && !e.boss) { this.scene.remove(e.a.root); this.en.splice(i, 1); continue; } const dj = p === j ? d : Math.hypot(j.x - e.x, j.z - e.z); e.a.root.visible = dj < 90 || !!e.boss; if (d > 90 && !e.boss) continue; if (!this.t.ready(fl(e.x), fl(e.z))) continue;
      if (e.hog > 0) { this.hogTick(e, dt); continue; } if (this.sjuk(e, dt)) continue; if (e.mast) this.modTick(e, dt);
      if (e.boss) { this.bossTick(e, dt, d, dx, dz); if (e.B.leg) this.skuggPose(e, dt); if (e.sleep && d > 140) { this.scene.remove(e.a.root); this.en.splice(i, 1); this.boss = null; continue; } this.pose(e, dt); continue; }
      const sp = e.T.sp * (e.chill > 0 ? .5 : 1) * (e.spk || 1) * (this.vR(5) ? 1.16 : 1); let mx = 0, mz = 0; const see = d < (e.agro ? 26 : e.T.gom ? 5.5 : 12.5) && Math.abs(p.y - e.y) < (e.rum ? 4 : 9) && !hid && (!e.rum || (p === j ? this.rumNu : p.rum) === e.rum || e.agro && d < 14); A.wind = 0; A.hit = 0; A.stun = e.stun > .4;
      if (e.T.flee) { e.pt = (e.pt || 0) + dt; if (e.agro || d < 13) { e.agro = 1; e.lt = (e.lt ?? 24) - dt; e.pw = (e.pw || 0) - dt; if (e.pw <= 0 || e.wx || e.wz) { e.pw = .5 + rnd() * .7; e.py = Math.atan2(-dx, -dz) + (rnd() - .5) * (e.wx || e.wz ? 3 : 1.5); } const v = sp * (e.stun > 0 ? .25 : d < 16 ? 1 : .55); mx = Math.sin(e.py) * v; mz = Math.cos(e.py) * v; if (rnd() < dt * 9) this.burst(e.x, e.y + .4, e.z, 1, '#ffd34d', 2, { e: 1 }); if (e.lt < 0) { this.burst(e.x, e.y + .6, e.z, 40, '#ffd34d', 7, { e: 1 }); this.fx(1, e.x, e.y + .2, e.z, 2, '#ffd34d', .8); this.hud.toast(e.T.vagn ? 'Guldvagnen försvann över kullen. Den här gången.' : 'Guldgrisen kom undan. Den här gången.'); this.scene.remove(e.a.root); this.en.splice(i, 1); continue; } } }
      else if (e.stun > 0) { /* yr */ } else if (e.st === 'idle') { if (see && !this.safeP()) { e.st = 'chase'; e.t = 0; e.agro = 1; this.hud.num(e.x, e.y + e.h + .6, e.z, '!', 'alert'); if (this.natAntal) this.ropa(e); } else { if (e.t > (e.wt || 2)) { e.t = 0; e.wt = 1.5 + rnd() * 3; e.go = rnd() < .55; const hx = e.hx - e.x, hz = e.hz - e.z; e.wy = Math.hypot(hx, hz) > 9 ? Math.atan2(hx, hz) : rnd() * 6.28; } if (e.mot && Math.hypot(e.hx - e.x, e.hz - e.z) > 6) { const hx = e.hx - e.x, hz = e.hz - e.z, q = Math.hypot(hx, hz); mx = hx / q * sp * .8; mz = hz / q * sp * .8; if ((e.wx || e.wz) && (e.ground || e.T.fly)) e.vy = 9.2; } else if (e.go && !e.T.gom) { mx = Math.sin(e.wy) * sp * .3; mz = Math.cos(e.wy) * sp * .3; } } }
      else if (e.st === 'chase') {
        if (!see && d > 27 || hid || Math.hypot(e.x - e.hx, e.z - e.hz) > 70) { e.st = 'home'; e.agro = 0; }
        else { p.combat = Math.max(p.combat, 1.2); const a = Math.atan2(dx, dz), ready = e.t > (e.cd || .25), can = act < 3 + fler;
          if (e.T.ranged) { if (d < e.T.keep) { mx = -dx / d * sp * .8; mz = -dz / d * sp * .8; } else if (d > e.T.range - 1) { mx = dx / d * sp; mz = dz / d * sp; } else { mx = Math.cos(a) * sp * .35 * e.sd; mz = -Math.sin(a) * sp * .35 * e.sd; } if (ready && can && d < e.T.range) this.wind(e, act++); }
          else if (e.T.charge) { if (ready && can && d < e.T.range && d > 1.2) this.wind(e, act++); else if (d > 5 || !ready || d < 2.2) { const q = d > 5.5 ? 1 : d < 2.2 ? -.8 : -.4; mx = dx / d * sp * q + Math.cos(a) * sp * .5 * e.sd; mz = dz / d * sp * q - Math.sin(a) * sp * .5 * e.sd; } else { mx = dx / d * sp; mz = dz / d * sp; } }
          else { if (d - e.r - p.r > (can || !ready ? e.T.range * .62 : 3.4)) { mx = dx / d * sp; mz = dz / d * sp; } else if (!can) { mx = Math.cos(a) * sp * .4 * e.sd; mz = -Math.sin(a) * sp * .4 * e.sd; } if (ready && can && d - e.r < e.T.range && Math.abs(p.y - e.y) < 2.6) this.wind(e, act++); } } }
      else if (e.st === 'home') { const hx = e.hx - e.x, hz = e.hz - e.z, q = Math.hypot(hx, hz); if (!e.mot) e.hp = Math.min(e.max, e.hp + e.max * .3 * dt); else if ((e.wx || e.wz) && e.ground) e.vy = 9.2; if (q < 2 || e.t > 12) { e.st = 'idle'; e.t = 0; } else { mx = hx / q * sp; mz = hz / q * sp; } if (see && d < 9 && q < 40) { e.st = 'chase'; e.t = 0; } }
      else if (e.st === 'wind') { const u = e.t / e.T.wind * (e.spk > 1 ? 1.2 : 1); A.wind = clamp(u * 1.4, 0, 1); A.wind2 = e.T.ranged ? 0 : 1; if (u < .6 && !e.T.slam) e.yaw += angD(e.yaw, Math.atan2(dx, dz)) * (1 - Math.exp(-dt * 9)); if (u >= 1) this.strike(e, d, dx, dz); }
      else if (e.st === 'strike') { const D = e.T.charge ? .62 : .5; A.hit = clamp(e.t / D, .01, 1); if (e.T.charge) { mx = Math.sin(e.yaw) * 14.5; mz = Math.cos(e.yaw) * 14.5; this.ramma(e); if (e.wx || e.wz) { e.stun = 1.5; e.st = 'chase'; e.t = 0; e.cd = 1; this.burst(e.x, e.y + .6, e.z, 10, '#b9bcc4', 5); play('slam', .2); } } if (e.t > D) { e.st = 'chase'; e.t = 0; e.cd = e.T.rec * (.8 + rnd() * .6) * this.natTakt(); } }
      if (e.sd === undefined || rnd() < dt * .25) e.sd = rnd() < .5 ? -1 : 1;
      for (const q of this.en) if (q !== e && !q.dead) { const ax = e.x - q.x, az = e.z - q.z, m = e.r + q.r + .15, l2 = ax * ax + az * az; if (l2 < m * m && l2 > .0001) { const l = Math.sqrt(l2); mx += ax / l * 2.5; mz += az / l * 2.5; } }
      const nx = e.x + Math.sign(mx) * 1.3, nz = e.z + Math.sign(mz) * 1.3; if ((mx || mz) && !e.T.charge && this.t.world.colH(fl(nx), fl(nz)) < SEA - 1 && e.y > SEA - 1) { mx = mz = 0; }
      if (e.st === 'chase' && e.omv > 0) { e.omv -= dt; const a = e.oms * 1.45, c = Math.cos(a), q = Math.sin(a), m0 = mx; mx = m0 * c + mz * q; mz = mz * c - m0 * q; } // runt träd och stenar
      e.kx *= Math.exp(-dt * 7); e.kz *= Math.exp(-dt * 7); e.vx = damp(e.vx, mx, e.st === 'strike' ? 30 : 9, dt); e.vz = damp(e.vz, mz, e.st === 'strike' ? 30 : 9, dt); const ox = e.vx, oz = e.vz; e.vx += e.kx; e.vz += e.kz; e.vy = e.T.fly ? damp(e.vy, (this.t.floor(e.x, e.y + .6, e.z) + (e.st === 'strike' && e.T.charge ? .25 : e.T.fly * (e.mast ? 1.3 : 1) + Math.sin(this.time * 2.4 + e.hx) * .25) - e.y) * 5, 9, dt) : e.y < SEA - .6 ? damp(e.vy, 3, 5, dt) : e.vy - G * dt; this.move(e, dt); if ((e.wx || e.wz) && (e.ground || e.T.fly) && e.st === 'chase' && !e.stun && (mx || mz)) { e.vy = 9.2; if (!(this.time - e.blT < 3)) { e.blk = 0; e.oms = rnd() < .5 ? 1 : -1; } e.blT = this.time; e.blk++; if (e.blk % 5 === 0) e.oms = -e.oms; if (e.blk > 1) e.omv = .5 + e.blk * .12; } if (e.T.flee && (e.wx || e.wz) && e.ground) e.vy = 9.2; e.vx = ox; e.vz = oz;
      if (e.st !== 'wind' && e.st !== 'strike' && !e.stun) { const f = e.st === 'chase' && !e.T.flee ? Math.atan2(dx, dz) : Math.hypot(ox, oz) > .3 ? Math.atan2(ox, oz) : e.yaw; e.yaw += angD(e.yaw, f) * (1 - Math.exp(-dt * 8)); }
      A.speed = Math.hypot(ox, oz); this.pose(e, dt);
    }
  }
  ramma(e) { const j = this.jag, m = e.lm; if (m && !e.done && !m.dead && Math.hypot(m.x - e.x, m.z - e.z) < e.r + m.r + .35 && Math.abs(m.y - e.y) < 1.8) { e.done = 1; this.truppHurt(m, e.dm, e); return; } if (!e.done && Math.hypot(j.x - e.x, j.z - e.z) < e.r + j.r + .35 && Math.abs(j.y - e.y) < 1.6) { e.done = 1; this.p = j; this.hurt(e.dm, e); } }
  safeP() { return Math.hypot(this.p.x, this.p.z) < 14; }
  wind(e) { if (this.nat && !e.fj) this.natUt(['w', e.nid, this.p.pid, this.p.trupp ? this.p.id : 0]); e.st = 'wind'; e.t = 0; e.dm = eDmg(e.L) * e.T.dmg * (e.dmk || 1) * this.natSk(e.L) * this.hugg(e.L); play('wind', .15); this.hud.num(e.x, e.y + e.h + .5, e.z, '!', 'alert'); e.yaw = Math.atan2(this.p.x - e.x, this.p.z - e.z); if (e.T.slam) { const q = e.T.mitt ? 0 : 2.4, x = e.x + Math.sin(e.yaw) * q, z = e.z + Math.cos(e.yaw) * q; if (e.T.mitt) this.later(e.T.wind + .12, () => { if (!e.dead && !(e.stun > 0) && !(e.frys > 0)) { play('shot'); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + e.yaw, m = this.mesh(propGeo.pil('#f4ecc8'), e.x, e.y + 1, e.z); this.shots.push({ m, x: e.x + Math.sin(a) * .8, y: e.y + 1, z: e.z + Math.cos(a) * .8, vx: Math.sin(a) * 13, vy: 0, vz: Math.cos(a) * 13, foe: e, dmg: e.dm * .6, life: 0, max: .8, seen: new Set(), col: '#5a9a48', plan: 1 }); } } }); this.tell(0, x, e.y, z, e.T.slam, e.T.slam, 0, e.T.wind + .12, t => { play('slam'); this.shake = .4; this.ring(x, e.y, z, 3.4, '#b9bcc4'); if (Math.hypot(this.p.x - x, this.p.z - z) < e.T.slam + .2 && Math.abs(this.p.y - e.y) < 2.2) this.hurt(e.dm, e); }, { own: e }); } }
  strike(e, d, dx, dz) {
    e.st = 'strike'; e.t = 0; e.done = 0; const p = this.p;
    if (e.T.slam) return; if (this.knep(e, d)) return; if (e.T.charge) { play('roll'); return; }
    if (e.T.sol) { const c = e.T.skott || e.T.col, n = e.T.sol; play('cast', .1); for (let i = 0; i < n; i++) { const a = e.yaw + (i - (n - 1) / 2) * .2, v = 12.5, x = e.x + Math.sin(a) * .8, z = e.z + Math.cos(a) * .8, y = e.y + 1.1, m = this.mesh(propGeo.kula(c), x, y, z); m.scale.setScalar(1.15); this.shots.push({ m, x, y, z, vx: Math.sin(a) * v, vy: clamp((p.y + 1 - y) / Math.max(1, d) * v, -6, 6), vz: Math.cos(a) * v, foe: e, dmg: e.dm * (n > 3 ? .72 : .85), life: 0, max: 1.5, seen: new Set(), col: c, plan: 1 }); } return; }
    if (e.T.ranged) { const x = e.x + Math.sin(e.yaw) * .8, z = e.z + Math.cos(e.yaw) * .8, y = e.y + 1.4, v = 15, T1 = Math.max(.15, d / v), m = this.mesh(propGeo.fjall(), x, y, z); m.scale.setScalar(1.25); this.shots.push({ m, x, y, z, vx: (p.x + p.vx * T1 * .35 - x) / T1, vy: (p.y + 1 - y) / T1 + 3.5 * T1, vz: (p.z + p.vz * T1 * .35 - z) / T1, foe: e, dmg: e.dm, life: 0, max: 2.4, seen: new Set(), col: '#a8743f' }); play('shot'); return; }
    e.vx = Math.sin(e.yaw) * 6; e.vz = Math.cos(e.yaw) * 6; if (d - e.r < e.T.range + .45 && Math.abs(angD(e.yaw, Math.atan2(dx, dz))) < 1.1 && Math.abs(p.y - e.y) < 2) this.hurt(e.dm, e); else play('swing');
  }
  pose(e, dt) { if (e.T.hav) { e.y -= dt * (e.T.hb ? 2.4 : 4); this.havPose(e, dt); return; } const r = e.a.root; r.position.set(e.x, e.y - e.lift + (e.omb ? this.skutGung(e) : 0), e.z); r.rotation.y = e.yaw; e.sh = (e.sh || 0) - dt; if (e.sh <= 0) { e.sh = .3 + rnd() * .1; e.shT = this.t.shade(e.x, e.y, e.z); } e.a.shade = damp(e.a.shade, e.shT, 7, dt); animate(e.a, e.as, dt); }

  rootsTick(dt) { if (this.roots) for (let i = this.roots.length - 1; i >= 0; i--) { const r = this.roots[i]; r.t += dt; const u = r.t < 0 ? 0 : r.t < .12 ? r.t / .12 : r.t < .7 ? 1 : Math.max(0, 1 - (r.t - .7) * 3); r.m.position.y = r.y - 3 + 3 * u; if (r.t > 1.1) { this.scene.remove(r.m); this.roots.splice(i, 1); } } for (const t of this.tells) if (t.fall) { const u = clamp(t.t / t.time, 0, 1), g = t.x, h = t.z; t.fall.position.set(lerp(t.f0[0], g, u * u), lerp(t.f0[1], t.y + .5, u * u), lerp(t.f0[2], h, u * u)); t.fall.rotation.x = t.t * 5; } }

  // ---- räven, får, folk -------------------------------------------------------------------------
  critters(dt) {
    const f = this.pet, p = this.p; f.a.flash = 0;
    if (f.on) { this.petTick(dt);
    } else { f.st.speed = 0; if (this.time % 9 < .02) play('yip'); f.yaw += angD(f.yaw, Math.hypot(p.x - f.x, p.z - f.z) < 9 ? Math.atan2(p.x - f.x, p.z - f.z) : -1) * dt * 3; }
    this.pose2(f, dt);
    for (const s of this.sheep) { if (Math.hypot(s.x - p.x, s.z - p.z) > 70 || !this.t.ready(fl(s.x), fl(s.z))) { s.a.root.visible = false; continue; } s.a.root.visible = true; s.t -= dt; if (s.t < 0) { s.t = 2 + rnd() * 5; s.go = rnd() < .5; s.wy = Math.hypot(s.x - s.hx, s.z - s.hz) > 7 ? Math.atan2(s.hx - s.x, s.hz - s.z) : rnd() * 6.28; } const v = s.go ? 1.3 : 0; s.vx = Math.sin(s.wy || 0) * v; s.vz = Math.cos(s.wy || 0) * v; s.vy -= G * dt; this.move(s, dt); if (v) s.yaw += angD(s.yaw, s.wy) * dt * 4; s.st.speed = v; s.st.eat = !s.go; this.pose2(s, dt); }
    for (const n of [this.npc, this.smed]) { const d = Math.hypot(n.x - p.x, n.z - p.z); n.a.root.visible = d < 90; if (d > 90) continue; if (d < 8) n.yaw += angD(n.yaw, Math.atan2(p.x - n.x, p.z - n.z)) * dt * 4; n.a.root.position.set(n.x, n.y, n.z); n.a.root.rotation.y = n.yaw; animate(n.a, {}, dt); }
  }
  pose2(f, dt) { const r = f.a.root; r.position.set(f.x, f.y - f.lift, f.z); r.rotation.y = f.yaw; f.sh = (f.sh || 0) - dt; if (f.sh <= 0) { f.sh = .35; f.shT = this.t.shade(f.x, f.y, f.z); } f.a.shade = damp(f.a.shade, f.shT ?? 1, 7, dt); animate(f.a, f.st, dt); }

  // ---- saker att göra ------------------------------------------------------------------------------
  near() {
    const p = this.p; let b = null, bd = 9; if (this.fi) return this.fiKnapp(); if (p.dead || p.glide) return null; if (this.nat) { const v = this.natNear(); if (v) return v; } if (this.skuta) { const o = this.skutNear(); if (o || p.omb) return o; }
    for (const o of this.props) { if (!o.kind || o.off) continue; if (o.kind === 'kista' && o.open) continue; if (o.kind === 'bar' && !o.full) continue; if (o.kind === 'fox' && (this.pet.on || this.s.berries < 3)) continue; const d = Math.hypot(o.x - p.x, o.z - p.z); if (d < o.r && d < bd && Math.abs(o.y - p.y) < 2.6) { b = o; bd = d; } } return b || (this.dykKan(p) ? DYKO : this.fiKan());
  }
  use(o) {
    const s = this.s; if (!o) return; if (o.kind === 'van') { this.hjalpTill(o.g); return; } if (o.kind === 'klam') { this.klamIn(o); return; }
    if (o.kind === 'bar') { o.full = 0; o.m.scale.setScalar(.72); o.back = this.time + 90; s.berries++; play('loot'); this.burst(o.x, o.y + .5, o.z, 8, '#d23c58', 3); if (s.quest === 1) { this.hud.toast(`Bär: ${Math.min(3, s.berries)} av 3`); if (s.berries >= 3) this.hud.quest(this); } else { this.heal(Math.round(this.st.hp * .1)); } }
    else if (o.kind === 'kista') { o.open = 1; if (!o.id.startsWith('h_')) s.open.push(o.id); if (o.id.startsWith('dy')) this.dykKista(); play('chest'); o.anim = 0; this.burst(o.x, o.y + .8, o.z, 20, RARC[o.rar], 4, { e: 1 }); const L = this.natL(Math.max(o.L || 1, s.level)); setTimeout(() => { if (o.rar || !o.id.startsWith('W')) this.drop(makeItem(L, s.cls, { r: o.rar, slot: o.id === 'tower' ? 'skor' : o.id === 'portal' ? 'vapen' : undefined }), o.x, o.y + .9, o.z); if (o.rar > 1) this.drop(makeItem(L, s.cls, { s, luck: 2.4 }), o.x, o.y + .9, o.z); if (rnd() < (o.rar > 1 ? .8 : .4)) this.dropB(o.x, o.y + .9, o.z); if (o.id === 'portal') { this.dropB(o.x, o.y + .9, o.z); this.later(4, () => this.giveRide('far')); } for (let i = 0; i < 5; i++) this.dropC('mynt', o.x, o.y + .9, o.z, 4 + L * 2); this.kanskeP(o.rar > 1 ? .14 : .03, o.x, o.y + .9, o.z); this.kanskeH(o.rar > 1 ? .05 : .008, o.x, o.y + .9, o.z); if (rnd() < .5) this.dropC('dryck', o.x, o.y + .9, o.z); }, 350); if (o.id === 'portal' && s.quest === 4) this.setQuest(5); if (o.id === 'tower' && s.quest === 5) this.setQuest(6); }
    else if (o.kind === 'fox') { s.berries -= 3; s.fox = true; if (!s.pets.includes('rav')) s.pets.push('rav'); s.pet = 'rav'; this.pet.on = true; o.off = 1; play('yip'); this.burst(this.pet.x, this.pet.y + 1.2, this.pet.z, 14, '#ff7a9a', 3, { g: -2, e: 1 }); this.hud.banner('Räven Glöd följer dig!', 'Den biter det du slåss mot'); if (s.quest === 1) this.setQuest(2); this.persist(); }
    else if (o.kind === 'npc') this.hud.talk(this, o.npc);
    else if (o.kind === 'folk') this.folkPrat(o.f);
    else if (o.kind === 'lyssna') this.tonSpela(o.g);
    else if (o.kind === 'skylt') this.hud.samtal(o.text[0], o.text.slice(1));
    else if (o.kind === 'flaska') { this.bort(o); s.open.push('f' + o.id); play('loot'); this.hud.samtal('Flaskpost', ['”Till den som hittar detta: jag har grävt ner allt jag äger. Kartan ligger här, för jag litar på folk.”', '”PS. Nu när jag tänker efter: lägg tillbaka den.”'], () => this.kartaNy()); }
    else { const f = { tvk: 'tvkUse', nyckel: 'nyckelTa', dorr: 'dorrUse', mimik: 'mimikUse', ton: 'tonSvar', sak: 'sakTa', hons: 'sakTa', vatte: 'vattUse', brunn: 'brunnUse', grav: 'gravUse', virr: 'virrUse', virrut: 'virrHem', valk: 'valkTa', kalla: 'kallaUse', kbod: 'kbodUse', eftt: 'eftLas', efth: 'honsKlapp', dyk: 'dykStart', ostron: 'ostronTa', fiska: 'fiskeStart', jakt: 'jaktUse', skut: 'skutUse' }[o.kind]; if (f) this[f](o); }
  }
  setQuest(n) { const s = this.s; if (n <= s.quest) return; if (s.quest > 0) this.xp(n <= SAGA0 ? Math.round(10 + n * 7) : Math.round(xpNeed(s.level) * [.25, .1, .4, .5][(n - SAGA0) % 4]), 's' + n); if (n === SAGA0) this.later(9, () => this.hud.toast('Något känns lite … runt. Moster Tröskel i lägret vill prata.')); if (n === 3 && Object.keys(s.eq).length > 1) n = 4; if (n === 8) this.later(6, () => this.hud.toast('En jätte mindre. Moster Tröskel i lägret vill veta allt.')); s.quest = n; s.qn = 0; this.hud.quest(this, 1); this.persist(); }
  goal() {
    if (this.skuta && iHav(this.jag.z)) return this.havMal();
    if (this.G && this.G.s.virr) return this.virrMal(); if (!this.G && !this.bossNu()) { const m = this.lagMal() || this.handMal(); if (m) return m; } const s = this.s, f = this.stY; if (s.folj === '!skatt') { if (s.skatt) return { t: 'Gräv vid krysset', x: s.skatt.x + .5, z: s.skatt.z + .5, y: this.t.world.colH(s.skatt.x, s.skatt.z) + 2.6, sub: 'Skattkartan är tydlig på den punkten' }; s.folj = null; } else if (s.folj === '!jakt') { const m = this.jaktMal(); if (m) return m; } else if (s.folj && /^!(mynt|riv)/.test(s.folj)) { const m = this.rivMal(s.folj); if (m) return m; } else if (s.folj && s.folj.startsWith('!eft')) { const m = this.eftMal(s.folj); if (m) return m; } else if (s.folj) { const m = this.uppMal(s.folj); if (m) return m; } const bar = this.props.filter(o => o.kind === 'bar' && o.full).sort((a, b) => Math.hypot(a.x - this.p.x, a.z - this.p.z) - Math.hypot(b.x - this.p.x, b.z - this.p.z))[0];
    switch (s.quest) {
      case 0: return { t: 'Prata med Moster Tröskel', x: this.npc.x, z: this.npc.z, y: this.npc.y + 2.6 };
      case 1: return s.berries >= 3 ? { t: 'Ge bären till räven', x: this.pet.x, z: this.pet.z, y: this.pet.y + 1.8 } : { t: `Plocka bär till räven (${s.berries} av 3)`, x: bar?.x, z: bar?.z, y: bar?.y + 1.6 };
      case 2: { const e = this.en.filter(e => !e.dead && !e.boss).sort((a, b) => this.dTo(a) - this.dTo(b))[0]; return { t: `Besegra monster (${s.qn} av 5)`, x: e?.x, z: e?.z, y: e && e.y + e.h + 1 }; }
      case 3: return { t: 'Öppna ryggsäcken och ta på dig något nytt' };
      case 4: return { t: 'Öppna kistan i Runporten', x: PORTAL.x + .5, z: PORTAL.z - 6, y: f.portal.y + 5, sub: 'Vaktas av en Stenbuse på nivå 3' };
      case 5: return { t: 'Ta dig upp i Utsiktstornet', x: TOWER.x + .5, z: TOWER.z, y: f.tower.y + 33, sub: 'Gå trappan, klättra eller flyg på varmluften' };
      case 6: return { t: 'Flyg till Rotringen', x: ARENA.x, z: ARENA.z, y: f.arena.y + 14, sub: 'Hoppa från brädan och tryck på hopp igen' };
      case 7: return { t: 'Besegra Gammelrot', x: ARENA.x, z: ARENA.z, y: f.arena.y + 14, sub: s.level < 5 ? `Bäst från nivå 5. Du är nivå ${s.level}` : 'Du är redo' };
      case 8: case 10: case 12: return { t: 'Berätta för Moster Tröskel', x: this.npc.x, z: this.npc.z, y: this.npc.y + 2.6, sub: 'Kartan kan ta dig till lägret' };
      case 9: case 11: case 13: { const a = ARENOR[(s.quest - 7) / 2], q = this.stA[a.id]; return { t: `Besegra ${BOSSAR[a.boss].name}`, x: a.x, z: a.z, y: q.y + 14, sub: s.level < a.L ? `Bäst från nivå ${a.L}. Du är nivå ${s.level}` : 'Du är redo' }; }
      default: { const m = this.sagaMal() || this.varldMal(); if (m) return m; } return { t: 'Fri som en fågel', sub: s.klar.length > 3 ? 'Leta vilda jättar långt ute i världen' : 'Utforska världen' };
    }
  }

  // ---- varje bildruta ----------------------------------------------------------------------------------
  update(real) {
    let dt = Math.min(real, .05); this.time += dt; if (this.nat) { if (this.paused) input.q = {}; this.natTick(dt); } if (this.s.sal) this.salTick(dt); if (this.stop > 0) { this.stop -= dt; dt *= .06; } if (this.slow > 0) { this.slow -= dt; dt *= .32; }
    this.tod = (this.tod + dt / 1100) % 1; if (this.tod > .84 || this.tod < .2) this.tod = (this.tod + dt / 1100) % 1; // natten går fortare
    const p = this.p, s = this.s; s.play = (s.play || 0) + dt;
    const eg = this.nat ? 1 : 0; this.skutTick(dt); this.egen = eg; if (this.fi) this.fiskeSteg(dt); else if (this.skPl) this.skutPlats(dt); else this.player(dt); this.egen = 0; this.halTick(dt); this.virrTick(dt); this.rideTick(dt); this.egen = eg; this.powTick(dt); this.truppTick(dt); this.shotTick(dt); this.egen = eg; this.trapTick(dt); this.egen = 0; this.spawner(dt); this.rivTick(dt); this.jkTick(dt); this.eftTick(dt); this.jaktTick(dt); this.dykTick(dt); this.klossTick(dt); this.resTick(dt); this.pekTick(); if ((this.vaT = (this.vaT || 0) - dt) < 0) { this.vaT = .5; this.varldTick(); } this.varmUpp(dt); this.foes(dt); this.fxTick(dt); this.critters(dt); if (this.nat) this.vanTick(dt); this.folkTick(dt); this.vattTick(dt); this.fyrTick(dt); this.lagerTick(dt); this.handTick(dt); this.lootTick(dt); this.tellTick(dt); this.rootsTick(dt); this.parts(dt);
    const o = this.nearO = this.near(); if (take('use') && o) this.use(o); this.hud.prompt(o);
    for (const o of this.props) { if (o.snurr && o.m) { o.m.rotation.y = this.time * 1.8; o.m.position.y = o.y + .25 + Math.sin(this.time * 2.6 + o.x) * .12; } if (o.anim !== undefined && o.anim < 1) { o.anim = Math.min(1, o.anim + dt * 3); o.lid.rotation.x = -1.9 * (1 - (1 - o.anim) ** 3); } if (o.back && this.time > o.back) { o.full = 1; o.back = 0; o.m.scale.setScalar(1); } if (o.m) o.m.visible = Math.hypot(o.x - p.x, o.z - p.z) < 110; if (o.lid) o.lid.visible = o.m.visible; }
    if (s.quest === 6 && Math.hypot(p.x - ARENA.x, p.z - ARENA.z) < 50) this.setQuest(7);
    if (s.quest >= SAGASLUT && !s.sett.slut2 && s.klar.includes('runde') && !this.boss && !p.dead && !this.paused) { s.sett.slut2 = 1; this.persist(); this.hud.slut(); }
    REST.forEach((r, i) => { if (r.lag && !this.lagFri(r.id)) return; if (Math.hypot(p.x - r.x, p.z - r.z) < 7 && !(r.y && Math.abs(p.y - r.y) > 5)) { if (!s.sett['r_' + r.id]) { s.sett['r_' + r.id] = 1; if (i) this.hud.toast(`${r.N}: hit kan du resa från kartan.`); } if (s.rest !== i) { s.rest = i; this.hud.toast('Du vaknar här om du svimmar.'); } if (s.pot < 3) { s.pot = 3; this.hud.toast('Dryckerna är påfyllda.'); play('heal'); } } });
    this.svT = (this.svT || 0) + dt; if (this.svT > 12) { this.svT = 0; this.persist(); }
    // figuren
    const r = this.a.root; r.position.set(p.x, p.y - p.lift + (this.riding ? this.sits || 0 : 0) + (p.omb ? this.skutGung(p) : 0), p.z); r.rotation.y = p.yaw; this.a.flash = Math.max(0, this.a.flash - dt * 6); this.shT0 = (this.shT0 || 0) - dt; if (this.shT0 <= 0) { this.shT0 = .16; this.shV = this.t.shade(p.x, p.y, p.z); } this.a.shade = damp(this.a.shade, this.shV, 8, dt); if (p.sten > 0) this.a.tint.set(.72, .74, .8, .85); else if (p.vrede > 0) this.a.tint.set(1, .3, .22, .4 + Math.sin(this.time * 14) * .12); else if (p.kall > 0) this.a.tint.set(.6, .88, 1, .5); else if (p.etter) this.a.tint.set(.55, .85, .3, .35); else if (p.guldT > 0) this.a.tint.set(1, .85, .35, .4); else if (p.alls > 0) this.a.tint.set(1, .7, .85, .3); else this.a.tint.set(.5, .55, .7, p.hide > 0 ? .7 : 0); animate(this.a, this.as, dt); this.sving(this.a, this.as, dt, this.elCol(), this.svR || 3);
    this.natt = U.uNight.value; this.blobs(); decorMat.uniforms.uHero.value.set(p.x, p.y, p.z); const L = U.uLamp.value; L.set(p.x, p.y + 1.6, p.z, U.uNight.value * .95 + (this.shV < .5 && this.roof(p) ? .5 : 0));
  }
  roof(p) { for (let j = 2; j < 12; j++) if (this.t.voxel(fl(p.x), fl(p.y) + j, fl(p.z)) > 0) return 1; return 0; }
  blobs() { const m = this.m4, a = this.bm.instanceMatrix.array; let n = 0; const put = (o, r) => { if (n >= 60) return; const f = this.t.floor(o.x, o.y + .4, o.z), h = o.y - f; if (h > 45) return; const k = clamp(1 - h / 24, .25, 1), q = r * (1 + h * .03); m.makeScale(q * 2.7, k, q * 2.7); m.setPosition(o.x, f + .04, o.z); m.toArray(a, n++ * 16); }; put(this.p, .5); put(this.pet, .42); for (const g of this.vanner.values()) if (g.syns) { put(g, .5); if (g.tr) for (const m of g.tr.values()) put(m, m.r); } if (this.trupp) for (const m of this.trupp) put(m, m.r); for (const e of this.en) if (!e.dead && e.a.root.visible) put(e, e.r); for (const s of this.sheep) if (s.a.root.visible) put(s, .5); for (const q of [this.npc, this.smed]) if (q.a.root.visible) put(q, .5); if (this.folk) for (const q of this.folk) if (q.a && q.a.root.visible) put({ x: q.x, y: q.y + .1, z: q.z }, .5); const Hs = this.uppD && this.uppD.hons; if (Hs) for (const q of Hs.l) if (q && !q.bort) put(q, .3); this.bm.count = n; this.bm.instanceMatrix.needsUpdate = true; }

  bossNu() { const b = this.boss; return !!b && !b.sleep && !b.dead && Math.hypot(b.x - this.jag.x, b.z - this.jag.z) < 78; } // slåss du med en boss just nu?
  camera(dt) {
    const p = this.p, c = this.cam; this.yaw -= input.lx; this.pitch = clamp(this.pitch + input.ly, -.55, 1.25); const used = Math.abs(input.lx) + Math.abs(input.ly) > .0005; input.lx = input.ly = 0; this.free = used ? 0 : this.free + dt;
    if (input.touch && this.free > .5 && !this.paused && !this.skPl) { // följer mjukt efter på mobilen
      const sp = Math.hypot(p.vx, p.vz), t = this.target; let want = null, k = 0;
      if (this.bossNu()) { want = Math.atan2(p.x - this.boss.x, p.z - this.boss.z); k = 2.2; } else if (t && p.combat > 0 && this.dTo(t) < 14) { want = Math.atan2(p.x - t.x, p.z - t.z); k = .8; } else if (p.glide) { want = p.gy + PI; k = p.lyft ? 0 : 1.4; } else if (sp > 3 && !p.climb) { const a = Math.atan2(p.vx, p.vz) + PI, d = Math.abs(angD(this.yaw, a)); want = a; k = d > 2.4 ? 0 : .95; }
      if (want !== null) this.yaw += angD(this.yaw, want) * (1 - Math.exp(-dt * k)); if (this.free > 1.6) { const w = p.climb ? .1 : p.glide ? .3 : .34; this.pitch = damp(this.pitch, w, p.glide ? .5 : .9, dt); }
    }
    const sK = this.skPl && this.skuta ? this.skutKam(dt, used) : null, big = !sK && this.bossNu(), D = sK ? sK[0] : p.omb ? 9.4 : p.glide ? 9.4 : big ? this.boss.mini ? 10 : this.boss.B.sup ? 17 : this.boss.B.eft ? 16.5 : 14 : this.cave > .5 ? 6.6 : 7.4; this.dist = damp(this.dist, D, 3, dt); const ty = p.y - p.lift + (sK ? sK[1] : big ? this.boss.B.sup || this.boss.B.eft ? 4 : 3 : 1.75) + (this.riding ? (this.sits || 0) * .7 : 0);
    if (!this.camInit) { this.cx = p.x; this.cy = ty; this.cz = p.z; this.camInit = 1; this.cd = this.dist; } this.cx = damp(this.cx, p.x, 16, dt); this.cz = damp(this.cz, p.z, 16, dt); this.cy = damp(this.cy, ty, 11, dt); if (Math.hypot(this.cx - p.x, this.cz - p.z) > 6) { this.cx = p.x; this.cz = p.z; this.cy = ty; }
    // Med ryggen mot en vägg lyfts kameran så att man ser sig själv uppifrån
    const st = big && this.boss.B.sup && !this.boss.dead ? this.boss : null, sR = st ? st.r + (st.snark > 0 ? 3.4 : .8) : 0, sU = st && Math.hypot(p.x - st.x, p.z - st.z) > sR + .5; // kameran går inte in i en superjätte
    const fritt = pi => { const cp = Math.cos(pi), dx = Math.sin(this.yaw) * cp, dy = Math.sin(pi), dz = Math.cos(this.yaw) * cp; let d = 0; for (; d < this.dist; d += .22) { const x = this.cx + dx * d, y = this.cy + dy * d, z = this.cz + dz * d; if (this.t.voxel(fl(x), fl(y), fl(z)) > 0 || this.t.voxel(fl(x + dz * .24), fl(y), fl(z - dx * .24)) > 0 || this.t.voxel(fl(x - dz * .24), fl(y), fl(z + dx * .24)) > 0 || this.t.voxel(fl(x), fl(y - .25), fl(z)) > 0 || sU && y < st.y + st.h + 1 && Math.hypot(x - st.x, z - st.z) < sR) break; } return d; };
    if (this.fi) { const f = this.fi, y0 = this.yaw; if (f.cy === undefined) { let bd = -1; for (const o of [.6, -.6, .95, -.95, .3, -.3, 1.4, -1.4, 1.9, -1.9, 2.4, -2.4]) { this.yaw = f.yaw + PI + o; const d = fritt(.4); if (d > bd + .5) { bd = d; f.cy = this.yaw; } if (d > this.dist * .92) break; } this.yaw = y0; } if (used) f.fri = 1; if (!f.fri) { this.yaw += angD(this.yaw, f.cy) * (1 - Math.exp(-dt * 3.2)); this.pitch = damp(this.pitch, .4, 3.2, dt); } }
    this.plT = (this.plT || 0) - dt; if (this.plT <= 0) { this.plT = .15; this.plV = 0; if ((this.cave > .5 || big || this.fi || p.dyk) && !p.glide && !p.climb) { let bd = fritt(this.pitch); if (bd < this.dist * .62) for (const q of [.3, .55, .8]) { if (this.pitch + q > 1.35) break; const d = fritt(this.pitch + q); if (d > bd + .7) { bd = d; this.plV = q; if (d > this.dist * .72) break; } } } }
    this.pl = damp(this.pl || 0, this.plV, 5, dt); const pit = this.pitch + this.pl, cp = Math.cos(pit), dx = Math.sin(this.yaw) * cp, dy = Math.sin(pit), dz = Math.cos(this.yaw) * cp; let d = fritt(pit);
    d = clamp(d - .3, .9, this.dist); this.cd = d < this.cd ? damp(this.cd, d, 26, dt) : damp(this.cd, d, 3.2, dt); this.shake = Math.max(0, this.shake - dt * 1.5); const q = this.shake * this.shake * .5, tt = this.time * 47;
    c.position.set(this.cx + dx * this.cd + Math.sin(tt) * q, this.cy + dy * this.cd + Math.cos(tt * 1.3) * q, this.cz + dz * this.cd + Math.sin(tt * .8) * q); const side = this.cd > 3 ? .0 : 0; c.lookAt(this.cx + side, this.cy + .25, this.cz); const fov = 58 + (p.glide ? clamp((p.gs - 10) * .7, 0, 9) : 0); if (Math.abs(c.fov - fov) > .1) { c.fov = damp(c.fov, fov, 4, dt); c.updateProjectionMatrix(); }
    this.a.root.visible = this.cd > 1.9; this.skepRita(dt);
  }
}
{ const own = Object.getOwnPropertyNames(Game.prototype), m = { ...Kraft, ...Boss, ...Resor, ...Faror, ...Halor, ...Folk, ...Uppdrag, ...Hemligt, ...Kompis, ...Saga, ...Smabossar, ...Virr, ...Klasser, ...Klasser2, ...Klasser3, ...Skepnad, ...Lager, ...Handelse, ...Slag2, ...Smedja, ...Formagor, ...Sving, ...Garderob, ...Ridd, ...Varldar, ...Super, ...Rival, ...Jattekraft, ...Efter, ...Djurniva, ...Dyk, ...Fiske, ...Sallskap, ...Ihop, ...Tva, ...Portvakt, ...Jakt, ...Skepp, ...Havsdjur, ...Hamn }, dub = own.filter(k => Object.hasOwn(m, k)); if (dub.length) console.warn('dubbla', dub.join(' ')); Object.assign(Game.prototype, m); }
