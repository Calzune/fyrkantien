// Fiske: kasta, vänta, kroka och dra. Fiskarna samlas i en bok, kan säljas eller ges till följeslagaren. Blandas in i Game.
import * as T from '../lib/three.js';
import { Vox, cached } from './vox.js';
import { propGeo } from './models.js';
import { modelMat } from './gfx.js';
import { SEA } from './world.js';
import { makeItem, makeUnik, KIND } from './items.js';
import { UNIKA } from './unika.js';
import { input } from './input.js';
import { play } from './audio.js';
const rnd = Math.random, fl = Math.floor, PI = Math.PI, S = Math.sin, C = Math.cos, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
export const FRAR = ['Vanlig', 'Ovanlig', 'Sällsynt', 'Episk', 'Legendarisk'], FCOL = ['#d8dce6', '#7be06a', '#5ab8ff', '#c98aff', '#ffb13c'];
// [namn, landskap (0 = alla), sällsynthet, minsta och största vikt, form, färger, text, extra: n = bara natt, r = bara regn, d = bara i djuphål]
const D = (n, b, r, w, f, c, t, x) => ({ n, b, r, w, f, c, t, x });
export const FISK = {
  mort: D('Smörmört', 0, 0, [.1, .8], 'fisk', ['#c8d0dc', '#e8705a', '#f4f6fa'], 'Simmar baklänges när ingen tittar.'),
  rutborre: D('Rutborre', 0, 0, [.2, 2.4], 'rand', ['#7a9a4a', '#4a6430', '#f0e8c0'], 'Ränderna är egentligen rutor.'),
  gadda: D('Fyrkantsgädda', 0, 1, [1, 14], 'lang', ['#6a8a4a', '#c8d88a', '#e8ecd0'], 'Ser arg ut. Är mest hungrig.'),
  lax: D('Lagom lax', 0, 1, [2, 12], 'fisk', ['#ff9a7a', '#d87058', '#ffe0d0'], 'Inte för stor, inte för liten.'),
  halmal: D('Halmål', [1], 0, [.4, 3], 'lang', ['#dab462', '#a8843a', '#f4e4b0'], 'Kliar lite att hålla i.'),
  guldlake: D('Guldlake', [1, 3], 2, [1, 9], 'fisk', ['#ffd34d', '#e8a02c', '#fff2b8'], 'Mest förgylld. Säljs ändå per kilo.'),
  fiskpinne: D('Vild fiskpinne', [2], 1, [.05, .2], 'pinne', ['#e8a850', '#c8843a', '#f4d08a'], 'Så här ser de ut från början.'),
  roding: D('Frysröding', [2], 0, [.5, 5], 'fisk', ['#a8d8f0', '#ff8a8a', '#ffffff'], 'Redan fryst. Praktiskt.'),
  stenbit: D('Riktig stenbit', [3], 1, [4, 30], 'klot', ['#a07860', '#7a5844', '#c8a890'], 'Sjunker snabbare än de andra.'),
  svampsik: D('Svampsik', [4], 0, [.3, 2], 'fisk', ['#e8705a', '#fff6e4', '#f4d8c0'], 'Växer i ringar efter regn.'),
  murkelmal: D('Murkelmal', [4], 2, [5, 40], 'lang', ['#8a6ab0', '#5a4478', '#d8c8f0'], 'Morrhåren är äkta. Hatten är lånad.'),
  gyttjegos: D('Gyttjegös', [5], 0, [.6, 6], 'rand', ['#7a6a48', '#5a4a30', '#a89a70'], 'Badar i lera för hyns skull.'),
  klafsal: D('Klafsål', [5], 1, [.5, 4], 'al', ['#5a7a4a', '#3a5a34', '#9ab07a'], 'Tekniskt sett ett skosnöre.'),
  clownfisk: D('Clownfisken Ronny', [6], 1, [.1, .5], 'rand', ['#ff8a2c', '#ffffff', '#ffb060'], 'Skrattar inte åt andras skämt.'),
  smorkniv: D('Smörknivsfisk', [6], 2, [3, 22], 'svard', ['#5a88c8', '#c8d8f0', '#ffffff'], 'Drömmer om att bli svärdfisk.'),
  stromming: D('Färdiggrillad strömming', [7], 0, [.1, .4], 'fisk', ['#8a5a3a', '#5a3420', '#c89060'], 'Ät direkt. Serveras utan senap.'),
  lavalake: D('Lavalake', [7], 2, [2, 16], 'lang', ['#ff7a2c', '#3a2430', '#ffd34d'], 'Tål allt utom kallt vatten.', { g: 1 }),
  gelehaj: D('Geléhaj', [8], 2, [6, 60], 'haj', ['#ff7ab0', '#e0508a', '#ffd8ea'], 'Farlig för tänderna, på flera sätt.'),
  lakritsal: D('Lakritsål', [8], 0, [.3, 2], 'al', ['#2a2430', '#5a5068', '#4a4258'], 'Salt i ena änden, söt i den andra.'),
  klotfisk: D('Rund fisk', [9], 1, [1, 9], 'klot', ['#c8c0f0', '#9a90d8', '#f0ecff'], 'Den enda som inte har några hörn. Vi pratar inte om det.'),
  manmal: D('Månmal', 0, 2, [3, 26], 'lang', ['#5a6ab0', '#d8e0ff', '#a8b4e8'], 'Kommer upp och tittar på månen.', { n: 1, g: 1 }),
  sovfisk: D('Sömnfisk', 0, 1, [.5, 4], 'klot', ['#7a88b8', '#4a5688', '#b8c4e8'], 'Nappade i sömnen.', { n: 1 }),
  paraply: D('Paraplyfisk', 0, 1, [.4, 3], 'klot', ['#e8404a', '#fbf6ea', '#ffb0b0'], 'Gillar inte att bli blöt uppifrån.', { r: 1 }),
  djuping: D('Djuping', 0, 3, [8, 70], 'haj', ['#3a4a6a', '#7fe8ff', '#5a6a8a'], 'Har åsikter om livet.', { d: 1, g: 1 }),
  kejsar: D('Kejsarfisk', 0, 3, [4, 34], 'svard', ['#c03a6a', '#ffd34d', '#ffe8b0'], 'Kräver att bli tilltalad med titel.'),
  undan: D('Den som kom undan igen', 0, 4, [90, 180], 'haj', ['#4a8a7a', '#ffd34d', '#c8f0e0'], 'Precis så stor som alla sa. Det fanns två.', { g: 1 }),
};
export const FN = Object.keys(FISK).length, KORG = 40;
const SK = { sko: ['Vänsterstövel', 'Den är din storlek. Synd bara att det är en.'], sko2: ['Högerstövel', 'Den är din storlek. Synd bara att det är en.'], tidning: ['Blöt tidning', 'Fiskare Napp på förstasidan: ”Inget napp”.'], gaffel: ['En gaffel', 'Någon var före dig.'] };

function fiskGeo(k) {
  const F = FISK[k], [a, b, m] = F.c, f = F.f; return cached('fi' + k, () => {
    const L = f === 'al' ? 34 : f === 'lang' || f === 'svard' ? 28 : f === 'klot' ? 17 : f === 'pinne' ? 20 : 24, h = f === 'al' ? 5 : f === 'klot' ? 14 : f === 'haj' ? 12 : f === 'lang' ? 8 : 11, w = f === 'klot' ? 13 : f === 'al' ? 5 : 7, X = f === 'svard' ? 9 : 1, v = new Vox(L + X + 9, h + 9, w + 8), cy = 4 + h / 2, cz = 4 + w / 2;
    if (f === 'pinne') { v.box(1, 4, 4, 20, 5, 7, a, .22); v.box(19, 5, 11, 1, 2, 1, '#25222c').box(17, 7, 11, 2, 1, 1, '#25222c'); return v.geo(.055, 11, 6.5, 7.5); }
    // nosen pekar mot x = 0
    for (let x = 0; x < L; x++) { const t = x / (L - 1), q = f === 'klot' ? Math.sqrt(Math.max(0, 1 - (t * 2 - 1) ** 2)) : f === 'al' ? Math.min(1, .5 + t * 4) * (t > .8 ? 1 - (t - .8) * 3 : 1) : Math.sin(Math.PI * Math.pow(t * .93 + .05, .72)), H = Math.max(1, h * q), W = Math.max(1, w * (f === 'klot' ? q : .45 + .55 * q)), dy = f === 'al' ? Math.round(S(x * .42) * 1.6) : 0; for (let y = 0; y < H; y++) for (let z = 0; z < W; z++) { const yy = Math.round(cy - H / 2 + y) + dy, zz = Math.round(cz - W / 2 + z), kn = Math.abs(y - H / 2 + .5) / H * 2 + Math.abs(z - W / 2 + .5) / W * 2; if (kn > 1.62) continue; const buk = y < H * .34, rand = f === 'rand' ? x % 6 < 2 && t > .24 : f === 'lang' ? (x * 7 + y * 5) % 11 < 2 : y > H * .78; v.box(X + x, yy, zz, 1, 1, 1, buk ? m : rand ? b : a, .05); } }
    const E = X + L, s1 = f === 'al' ? 3 : f === 'haj' ? 8 : 6; for (let i = 0; i < 6; i++) { const q = 1 + i * (s1 / 6); v.box(E + i - 1, Math.round(cy - q), fl(cz), 1, Math.round(q * 2), 1, i > 3 ? b : a, .05); if (i > 2) v.box(E + i - 1, Math.round(cy - 1), fl(cz), 1, 2, 1, null); } // stjärt
    const rygg = Math.round(cy + h / 2); if (f === 'haj') for (let i = 0; i < 6; i++) v.box(X + 9 + i, rygg - 1, fl(cz), 1, Math.max(1, i > 4 ? 2 : 1 + i), 1, a); else if (f !== 'al') for (let i = 0; i < 9; i++) v.box(X + (L >> 1) - 4 + i, rygg - 1, fl(cz), 1, 1 + (i < 5 ? i >> 1 : 8 - i >> 1), 1, b, .05); for (const u of [-1, 1]) v.box(X + fl(L * .36), fl(cy) - 2, Math.round(cz + u * (w / 2)) - (u < 0 ? 1 : 0), 4, 1, 2, b); // fenor
    const ex = X + Math.max(2, fl(L * (f === 'klot' ? .2 : .14))), ey = fl(cy) + (f === 'al' ? 0 : 1); for (let z = 0; z < v.d; z++) if (v.get(ex, ey, z) >= 0) { v.box(ex, ey, z, 2, 2, 1, '#ffffff', 0).set(ex, ey, z, '#1c1a22'); break; } for (let z = v.d - 1; z >= 0; z--) if (v.get(ex, ey, z) >= 0) { v.box(ex, ey, z, 2, 2, 1, '#ffffff', 0).set(ex, ey, z, '#1c1a22'); break; }
    if (f === 'svard') v.box(0, fl(cy), fl(cz), X + 2, 1, 1, b); if (k === 'undan' || k === 'kejsar') { const x = ex + 3; v.box(x, rygg - 1, fl(cz) - 2, 5, 2, 5, '#ffd34d').box(x + 1, rygg, fl(cz) - 1, 3, 2, 3, null); for (const i of [0, 2, 4]) v.box(x + i, rygg + 1, fl(cz) + 2, 1, 1, 1, '#ff5a6a'); } if (F.x && F.x.g) v.glow(b);
    return v.geo(.055, X + L / 2, cy, cz);
  });
}
for (const k in FISK) propGeo['fi_' + k] = () => fiskGeo(k);
Object.assign(propGeo, {
  spo: g => cached('fisp' + (g ? 1 : 0), () => { const v = new Vox(5, 46, 7); for (let y = 0; y < 44; y++) v.box(2, y, 3 - (y > 26 ? 0 : 0), 1, 1, 1, y < 9 ? '#5a3a24' : g ? '#ffd34d' : y % 9 === 0 ? '#c8ccd8' : '#b8844a'); v.box(1, 9, 1, 3, 4, 3, g ? '#fff2b8' : '#8a90a0'); v.box(0, 10, 2, 1, 1, 2, '#25222c'); return v.geo(.052, 2.5, 5, 3.5); }),
  flote: () => cached('fifl', () => { const v = new Vox(7, 13, 7); v.ball(3.5, 4, 3.5, 3, 3, 3, '#ffffff', 0); v.box(0, 4, 0, 7, 4, 7, null); v.ball(3.5, 4, 3.5, 3.2, 3.6, 3.2, '#e8404a', 0); for (let x = 0; x < 7; x++) for (let z = 0; z < 7; z++) for (let y = 0; y < 4; y++) if (v.get(x, y, z) >= 0) v.set(x, y, z, '#ffffff'); v.box(3, 7, 3, 1, 5, 1, '#25222c'); return v.geo(.05, 3.5, 3.5, 3.5); }),
  lina: () => cached('fili', () => { const v = new Vox(1, 1, 1); v.set(0, 0, 0, '#f4f6fa'); return v.geo(1, .5, .5, 0); }),
  stovel: () => cached('fist', () => { const v = new Vox(9, 14, 16); v.box(1, 0, 1, 7, 13, 8, '#5a7a3a', .08).box(1, 0, 8, 7, 5, 7, '#5a7a3a', .08).box(0, 0, 0, 9, 1, 16, '#2a2a30').box(2, 11, 2, 5, 3, 6, null).box(1, 10, 1, 7, 1, 8, '#7a9a4a'); return v.geo(.05, 4.5, 6, 8); }),
});

const FIO = { kind: 'fiska', label: 'Fiska' }, RYCK = { kind: 'fi', label: 'Ryck!' }, HALL = { kind: 'fi', label: 'Håll inne' }, UT = new T.Vector3();
export const fiskVarde = (k, kg, L) => { const F = FISK[k], q = clamp((kg - F.w[0]) / (F.w[1] - F.w[0]), 0, 1); return Math.round((5 + L * 1.1) * [1, 2.2, 5, 12, 45][F.r] * (.6 + .9 * q)); }, fiskMat = k => [3, 6, 14, 36, 120][FISK[k].r];

export const Fiske = {
  fiBok() { return this.s.fisk; },
  // Står du still vid vattnet? Leta upp en plats att kasta till
  fiKan() {
    const p = this.p; if (this.fi || this.G || p.form || this.riding || p.dead || p.wet || !p.ground || p.combat > 0 || p.act || p.dyk || this.boss && this.bossNu() || Math.hypot(p.vx, p.vz) > .6 || this.s.quest < 3) { this.fiSt = this.time; return null; } if (this.time - (this.fiSt || 0) < .55) return null;
    if ((this.fiLT || 0) < this.time || this.fiX !== p.x || this.fiZ !== p.z) { this.fiLT = this.time + 1; this.fiX = p.x; this.fiZ = p.z; this.fiP = this.fiLeta(p); } if (!this.fiP) return null; if (!this.s.hints.fiske) { this.s.hints.fiske = 1; this.hud.toast('Här går det att fiska.'); } return FIO;
  },
  fiKnapp() { const f = this.fi; return f.st === 'napp' ? RYCK : f.st === 'dra' && !f.ru ? HALL : null; },
  fiVatten(x, z) { const X = fl(x), Z = fl(z), h = this.t.world.colH(X, Z); return h < SEA - 1 && this.t.voxel(X, SEA + 1, Z) <= 0 && this.t.voxel(X, SEA + 2, Z) <= 0 && this.t.voxel(X, SEA, Z) <= 0; },
  fiLeta(p) { if (p.y > SEA + 9) return null; for (const o of [0, .5, -.5, 1, -1, 1.7, -1.7]) for (const r of [5.5, 4.4, 6.8, 3.4]) { const a = p.yaw + o, x = p.x + S(a) * r, z = p.z + C(a) * r; if (this.fiVatten(x, z) && this.fiVatten(x + S(a) * .8, z + C(a) * .8)) return [x, z, a]; } return null; },
  fiskeStart() {
    const p = this.p, P = this.fiP; if (this.fi || !P) return; const a = this.a, W = a.p.weapon, s = this.s, f = this.fi = { st: 'kast', t: 0, till: 1e9, x: P[0], z: P[1], yaw: P[2], hp: p.hp, dj: this.t.world.colH(fl(P[0]), fl(P[1])) < SEA - 7, vis: [W.visible, a.p.off.visible], bi: this.t.world.domBiome(P[0], P[1]) }; p.yaw = P[2]; W.visible = a.p.off.visible = false; p.act = null; this.as.atk = null;
    f.spo = new T.Mesh(propGeo.spo(s.sett.guldspo), modelMat); this.scene.add(f.spo); f.flo = this.mesh(propGeo.flote(), p.x, p.y + 2, p.z); f.lin = this.mesh(propGeo.lina(), 0, 0, 0); play('swing', .1); input.q.use = 0; input.q.attack = 0; this.hud.fiskUi(null);
  },
  fiskeSlut(txt) { const f = this.fi; if (!f) return; this.fi = null; f.till = this.time + 2.7; for (const m of [f.spo, f.flo, f.lin]) this.scene.remove(m); this.as.fisk = undefined; input.q.use = input.q.attack = 0; const a = this.a; a.p.weapon.visible = true; a.p.off.visible = true; this.hud.fiskUi(-1); if (txt) this.hud.toast(txt); this.fiSt = this.time; },
  // Körs i stället för player() medan spöet är ute
  fiskeSteg(dt) {
    const p = this.p, f = this.fi, I = input, halla = I.attack || I.jumpHeld || I.useHeld, ryck = ['use', 'attack', 'jump'].some(k => I.q[k]); const ml = Math.hypot(I.mx, I.my), mx = I.mx, my = I.my, at = I.attack, jh = I.jumpHeld; for (const k of ['use', 'attack', 'jump', 's1', 's2', 's3', 'potion', 'rid']) I.q[k] = 0; const rulla = I.q.roll;
    f.ga = ml > .55 ? (f.ga || 0) + dt : 0; if (f.ga > .22 || rulla || p.dead || this.G || this.riding || p.wet || p.hp < f.hp - 1) { this.fiskeSlut(p.hp < f.hp - 1 && !p.dead ? 'Du tappade spöet när det gjorde ont.' : null); this.player(dt); return; } f.hp = p.hp;
    I.mx = I.my = 0; I.attack = false; I.jumpHeld = false; this.player(dt); I.mx = mx; I.my = my; I.attack = at; I.jumpHeld = jh; if (this.fi !== f) return; this.fiE = f; p.yaw = f.yaw; p.combat = 0; f.t += dt; this.fiskeTick(dt, f, halla, ryck);
  },
  fiskeTick(dt, f, halla, ryck) {
    const p = this.p, st = f.st, Y = SEA + .74; let x = f.x, y = Y + S(this.time * 2.2) * .05, z = f.z, bojd = 0;
    if (st === 'kast') { const t = Math.min(1, f.t / .75), u = clamp((t - .35) / .65, 0, 1); this.as.fisk = t < .35 ? -t / .35 : lerp(-1, .3, Math.min(1, u * 3)); x = lerp(p.x, f.x, u); z = lerp(p.z, f.z, u); y = lerp(p.y + 2.4, Y, u) + S(u * PI) * 1.8; if (t >= 1) { f.st = 'vanta'; f.t = 0; f.T = this.fiVanta(); play('plopp', .1); this.burst(f.x, Y, f.z, 9, '#d8f4ff', 3, { up: 3 }); } }
    else if (st === 'vanta') { this.as.fisk = .3; const v = f.nyp || (f.nyp = f.T * (.35 + rnd() * .3)); if (Math.abs(f.t - v) < .13) { y -= .16; if (!f.nl) { f.nl = 1; this.burst(x, Y, z, 2, '#d8f4ff', 1.6, { up: 2 }); } } if (ryck && f.t > .3) { f.t = 0; f.T = this.fiVanta() * .8; f.nyp = f.nl = 0; play('no'); this.hud.num(x, Y + 1.2, z, 'För tidigt', 'dot'); } if (f.t > f.T) { f.st = 'napp'; f.t = 0; f.k = this.fiVal(f); const r = this.fiR(f.k); f.fon = 1.25 - r * .12; play('splash'); play('perfect'); this.burst(x, Y, z, 22, '#d8f4ff', 4.5, { up: 4 }); this.hud.num(x, Y + 1.6, z, '!', 'alert'); try { navigator.vibrate && navigator.vibrate(60); } catch (e) {} } }
    else if (st === 'napp') { y -= .4 + S(this.time * 40) * .06; this.as.fisk = .5; if (ryck) { f.st = 'dra'; f.t = 0; f.pr = .34; f.sp = .2; f.rT = 1.5 + rnd() * 1.2; f.ru = 0; play('swing', .1); if (!SK[f.k] && f.k[0] !== '_') this.hud.num(x, Y + 1.6, z, 'Kroken sitter!', 'perf'); } else if (f.t > f.fon) { f.st = 'vanta'; f.t = 0; f.T = this.fiVanta(); f.nyp = f.nl = 0; this.hud.num(x, Y + 1.2, z, 'Den släppte', 'dot'); } }
    else if (st === 'dra') {
      const r = this.fiR(f.k), g = this.s.sett.guldspo ? .85 : 1; f.rT -= dt; if (f.rT < 0) { if (f.ru) { f.ru = 0; f.rT = 1.3 + rnd() * 1.5 - r * .12; } else { f.ru = 1; f.rT = .75 + rnd() * .55 + r * .1; f.va = .28; play('splash', .3); this.burst(x, Y, z, 14, '#d8f4ff', 5, { up: 5 }); } } f.va = Math.max(0, (f.va || 0) - dt); const ru = f.ru && f.va <= 0;
      if (halla) { f.pr += dt * (f.ru ? .03 : .235 / (1 + r * .13)); f.sp += dt * (ru ? (1.15 + r * .22) * g : .27 * g); } else { f.sp -= dt * .85; f.pr -= dt * (ru ? .1 + r * .008 : .035); } f.sp = Math.max(0, f.sp); bojd = halla ? .4 + f.sp * .6 : .2; this.as.fisk = .3 - bojd * .9; const q = clamp(1 - f.pr, .12, 1), sv = S(this.time * (f.ru ? 5 : 1.6)) * (f.ru ? 1.1 : .5); x = lerp(p.x + S(f.yaw) * 2, f.x, q) + C(f.yaw) * sv; z = lerp(p.z + C(f.yaw) * 2, f.z, q) - S(f.yaw) * sv; y -= .3; if (rnd() < dt * (f.ru ? 40 : 9)) this.burst(x, Y, z, 1, '#d8f4ff', f.ru ? 4 : 2, { up: 3 }); if (halla && (f.kl = (f.kl || 0) - dt) < 0) { f.kl = .13; play('step'); }
      this.hud.fiskUi({ pr: f.pr, sp: f.sp, ru: f.ru, forst: !this.s.fisk.t }); if (f.sp >= 1) { play('no'); play('swing', .2); this.fiskeSlut(r > 2 ? 'Linan gick av. Den var SÅ stor.' : 'Linan gick av. Släpp när fisken rusar.'); return; } if (f.pr <= 0) { this.fiskeSlut('Den simmade iväg med betet.'); return; } if (f.pr >= 1) { this.fiFick(f, x, z); return; }
    }
    this.fiSpo(this.a, f, this.as.fisk || 0, x, y, z, st === 'dra');
  },
  // Spö, flöte och lina, samma för dig och för en kompis som fiskar
  fiSpo(a, f, q, x, y, z, dra) {
    a.root.updateMatrixWorld(true); UT.set(0, -.62, .06); a.p.armR.localToWorld(UT); f.spo.position.copy(UT); const lut = 1.02 + q * .75, H = 2.05; f.spo.rotation.order = 'YXZ'; f.spo.rotation.set(lut, f.yaw, 0); const tx = UT.x + S(f.yaw) * S(lut) * H, ty = UT.y + C(lut) * H, tz = UT.z + C(f.yaw) * S(lut) * H; f.flo.position.set(x, y, z); f.flo.rotation.set(dra ? .7 : S(this.time * 1.7) * .1, 0, S(this.time * 2) * .1);
    const dx = x - tx, dy = y + .3 - ty, dz = z - tz, l = Math.hypot(dx, dy, dz); f.lin.position.set(tx, ty, tz); f.lin.scale.set(.022, .022, l); f.lin.rotation.order = 'YXZ'; f.lin.rotation.set(-Math.asin(clamp(dy / l, -1, 1)), Math.atan2(dx, dz), 0);
  },
  fiGast(g, on) {
    const a = g.a; if (!on || !a.root.visible) { if (g.fi) { for (const m of [g.fi.spo, g.fi.flo, g.fi.lin]) this.scene.remove(m); g.fi = null; a.p.weapon.visible = a.p.off.visible = true; } return; }
    const f = g.fi || (g.fi = { spo: this.mesh(propGeo.spo(), 0, -50, 0), flo: this.mesh(propGeo.flote(), 0, -50, 0), lin: this.mesh(propGeo.lina(), 0, 0, 0) }); a.p.weapon.visible = a.p.off.visible = false; f.yaw = g.yaw; const dra = on > 1, q = dra ? 3.4 + S(this.time * 1.3) : 5.5, v = dra ? S(this.time * 4) * .6 : 0; this.fiSpo(a, f, dra ? -.1 : .3, g.x + S(g.yaw) * q + C(g.yaw) * v, SEA + .74 + S(this.time * 2.2) * .05 - (dra ? .3 : 0), g.z + C(g.yaw) * q - S(g.yaw) * v, dra); if (dra && rnd() < .2) this.burst(f.flo.position.x, SEA + .7, f.flo.position.z, 1, '#d8f4ff', 3, { up: 3 });
  },
  fiVanta() { const v = this.vader, regn = v && v.st > .5 && (v.k === 'regn' || v.k === 'storm'); return (1.6 + rnd() * 4.2) * (regn ? .65 : 1) * (this.s.sett.guldspo ? .7 : 1); },
  fiR(k) { return FISK[k] ? FISK[k].r : 0; },
  // Vad som nappar. Annat än fisk börjar med _ eller står i SK
  fiVal(f) {
    const s = this.s, n = s.fisk.t || 0, u = rnd(); if (n > 1) { if (u < .05) return ['sko', 'sko2', 'tidning', 'gaffel'][rnd() * 4 | 0]; if (u < .085) return '_kista'; if (u < .1 && !s.skatt) return '_flaska'; if (u < .135 && s.level > 4 && this.maxE !== 0) return '_monster'; }
    const tur = 1 + (f.dj ? .8 : 0) + (s.sett.guldspo ? .5 : 0) + Math.min(.6, n / 160) + (this.st.tur || 0) / 250, v = this.vader, regn = v && v.st > .4 && (v.k === 'regn' || v.k === 'storm'), natt = (this.natt || 0) > .45; let w = rnd() * 100, r = w < .55 * tur ? 4 : w < 3.6 * tur ? 3 : w < 15 * tur ? 2 : w < 45 * tur ? 1 : 0;
    for (; r >= 0; r--) { const L = Object.keys(FISK).filter(k => { const F = FISK[k], x = F.x || {}; return F.r === r && (!F.b || F.b.includes(f.bi)) && (!x.n || natt) && (!x.r || regn) && (!x.d || f.dj); }); if (L.length) { const ny = L.filter(k => !s.fisk.r[k]), M = ny.length && rnd() < .5 ? ny : L; return M[rnd() * M.length | 0]; } } return 'mort';
  },
  fiFick(f, x, z) {
    const s = this.s, p = this.p, k = f.k, L = this.natL(Math.max(1, s.level)); this.fiskeSlut(); this.burst(x, SEA + .8, z, 30, '#d8f4ff', 6, { up: 6 });
    if (k === '_monster') { play('roar'); this.hud.toast('Du fick napp. Det tyckte den också.'); const e = this.spawn(['klafsgroda', 'nypkrabba', 'blackis'][rnd() * 3 | 0], p.x + S(f.yaw) * 2.4, p.z + C(f.yaw) * 2.4, Math.max(1, Math.min(s.level + 1, this.t.world.regionLevel(p.x, p.z) + 2))); if (e) { e.agro = 1; if (rnd() < .4 && this.mast) this.mast(e, 1); } this.fiRak(3); return; }
    if (k === '_kista') { play('chest'); this.hud.banner('En sjunken låda!', 'Blöt, men stängd'); this.drop(makeItem(L, s.cls, { s, luck: f.dj ? 5 : 3 }), p.x + S(f.yaw), p.y + 1, p.z + C(f.yaw)); if (rnd() < .5) this.dropB(p.x + S(f.yaw), p.y + 1, p.z + C(f.yaw)); this.fiRak(3); return; }
    if (k === '_flaska') { play('loot'); this.hud.toast('En flaska med en karta i. Någon litar på folk.'); this.kartaNy(); this.fiRak(3); return; }
    if (SK[k]) { play('no'); this.fiVisa(propGeo.stovel(), '#8a93a5', k === 'sko2'); s.fisk.sk = s.fisk.sk || {}; s.fisk.sk[k] = (s.fisk.sk[k] || 0) + 1; this.hud.banner(SK[k][0], SK[k][1]); if (k.startsWith('sko') && s.fisk.sk.sko && s.fisk.sk.sko2 && !s.fisk.sk.par) { s.fisk.sk.par = 1; const v = 400 + s.level * 40; s.gold += v; this.later(2.6, () => this.hud.banner('Ett helt par!', `En samlare köpte dem för ${v} mynt`)); } this.fiRak(1); return; }
    const F = FISK[k], u = rnd(), kg = Math.round((F.w[0] + (F.w[1] - F.w[0]) * Math.pow(u, 1.8)) * 100) / 100, B = s.fisk, ny = !B.r[k], rek = !ny && kg > B.r[k]; B.r[k] = Math.max(B.r[k] || 0, kg); B.a[k] = (B.a[k] || 0) + 1; B.t = (B.t || 0) + 1; this.uppHand('fisk', F.r); B.korg.push([k, kg]); if (B.korg.length > KORG) { const [q, w] = B.korg.shift(), v = fiskVarde(q, w, s.level); s.gold += v; this.hud.toast(`Korgen är full. En ${FISK[q].n} såldes för ${v} mynt.`); }
    play(F.r > 2 ? 'legend' : F.r ? 'rare' : 'loot'); this.fiVisa(fiskGeo(k), FCOL[F.r], 0, clamp(.75 + (kg - F.w[0]) / (F.w[1] - F.w[0]) * .8 + F.r * .1, .7, 1.7)); this.hud.banner(F.n, `${String(kg).replace('.', ',')} kg${ny ? '. Ny i boken!' : rek ? '. Nytt rekord!' : ''} ${F.t}`); this.xp(this.natXp(Math.round(this.eXp(s.level) * [.8, 1.4, 3, 8, 30][F.r]))); if (F.r > 2) { this.shake = .4; this.fx(0, p.x, p.y + .2, p.z, 5, FCOL[F.r], .7); } if (ny) this.later(2.8, () => this.fiBelon()); this.persist();
  },
  fiRak(n) { this.djurLar(n); this.persist(); },
  // Fisken hålls upp i luften en stund
  fiVisa(geo, col, sp, sc = 1) { const m = this.mesh(geo, 0, -50, 0), p = this.p; if (sp) m.scale.x = -1; m.scale.multiplyScalar(sc); this.as.jubel = 1; const h = this.run((dt, t) => { m.position.set(p.x, p.y + 2.55 + Math.min(1, t * 5) * .25 + S(t * 5) * .04, p.z); m.rotation.y = t * 1.6 + p.yaw + PI / 2; if (rnd() < dt * 14) this.gnista({ x: p.x + rnd() * 2 - 1, y: p.y + 2.2 + rnd() * 1.2, z: p.z + rnd() * 2 - 1, vx: 0, vy: 1, vz: 0, g: 0, l: 0, t: .6, s: .12, c: parseInt(col.slice(1), 16), e: 1, r: 0 }); return t > 2.3 || p.dead || Math.hypot(p.vx, p.vz) > 5; }, m); h.end = () => { this.as.jubel = 0; }; },
  fiAntal() { return Object.keys(this.s.fisk.r).length; },
  fiBelon() {
    const s = this.s, n = this.fiAntal(), p = this.p, B = s.fisk; if (n >= 5 && !B.b1) { B.b1 = 1; this.dropP(p.x, p.y + 1.4, p.z, 'huvud', 'fisk'); this.hud.banner('Fem sorters fisk!', 'En fiskarhatt. Nu tror folk att du kan'); }
    else if (n >= 11 && !B.b2) { B.b2 = 1; this.dropP(p.x, p.y + 1.4, p.z, 'rygg', 'storfisk'); this.hud.banner('Elva sorters fisk!', 'En av dem vill följa med på ryggen'); } else if (n >= 17 && !B.b3) { B.b3 = 1; s.sett.guldspo = 1; play('level'); this.hud.banner('Sjutton sorters fisk!', 'Guldspöet: snabbare napp, starkare lina och finare fisk'); }
    else if (n >= FN && !B.b4) { B.b4 = 1; const U = UNIKA.filter(u => u.kind === KIND[s.cls]), ny = U.filter(u => !s.sam[u.id]), l = ny.length ? ny : U; this.drop(makeUnik(l[rnd() * l.length | 0].id, this.natL(s.level + 1), 5), p.x, p.y + 1, p.z); s.gold += 10000; this.hud.banner('Hela fiskeboken!', 'Den här gången kom ingen undan. 10 000 mynt och ett särskilt fynd'); }
  },
  fiSumma() { return this.s.fisk.korg.reduce((a, [k, w]) => a + fiskVarde(k, w, this.s.level), 0); },
  fiSalj() { const s = this.s, n = s.fisk.korg.length, v = this.fiSumma(); if (!n) return 0; s.gold += v; s.fisk.korg.length = 0; play('coin'); play('chest'); this.hud.toast(`${n} ${n === 1 ? 'fisk' : 'fiskar'} såld${n === 1 ? '' : 'a'} för ${v} mynt.`); this.persist(); return v; },
  fiMata() { const s = this.s, n = s.fisk.korg.length; if (!n || !s.fox) return; const a = this.djN(), v = s.fisk.korg.reduce((q, [k]) => q + fiskMat(k), 0); s.fisk.korg.length = 0; const on = this.pet.on; this.pet.on = true; this.djurLar(v); this.pet.on = on; play('yip'); this.persist(); return [a, this.djN()]; },
};
