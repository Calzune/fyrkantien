// Världen: ren matematik utan grafik. Används både av huvudtråden och av arbetstrådarna,
// så samma frö ger alltid exakt samma värld.
import { GROTTOR, hugg, plan, setRas } from './grottor.js';
import { BYAR, bygg } from './byar.js';
import { LAGER, byggLager } from './lagerplats.js';
import { EFTP, byggEft } from './efterplatser.js';
import { djupIn, djupa, byggDjup } from './djuphal.js';
import { iHav, havL, oar, havRaw, havBiom, havNamn, byggO } from './havet.js';
export const CH = 32, H = 96, SEA = 18;

export const B = {
  AIR: 0, GRASS: 1, DIRT: 2, STONE: 3, SAND: 4, SNOW: 5, TRUNK: 6, LEAF: 7, LEAF2: 8, PLANK: 9,
  RUIN: 10, ROOF: 11, MESA: 12, DARK: 13, PATH: 14, CLOTH: 15, MOSS: 16, CAP: 17, STEM: 18, GLOW: 19,
  PINE: 20, CACT: 21, SPOT: 22, IRON: 23, PINK: 24, YEL: 25, STRAW: 26, CANVAS: 27, RUNE: 28, WALL: 29,
  LAVA: 30, ICE: 31, BONE: 32, BRICK: 33, HONEY: 34, GOO: 35,
  ASH: 36, OBSID: 37, KORALL: 38, KORALL2: 39, KORALL3: 40, SOCKER: 41, POLKA: 42, MINT: 43, CHOK: 44, PARLA: 45, PARLA2: 46, PALM: 47, SLY: 48, GLASS: 49,
};

export const BIOME = { GREEN: 0, GOLD: 1, SNOW: 2, MESA: 3, SHROOM: 4, SWAMP: 5, REEF: 6, FIRE: 7, CANDY: 8, ROUND: 9 }, NB = 10;
export const BIOME_NAME = ['Lummerskog', 'Gyllenmo', 'Frosthöjd', 'Rostklyfta', 'Murkelmark', 'Klafsträsk', 'Korallkust', 'Glödland', 'Godisland', 'Slätlandet'];
// Allt nytt ligger minst så här långt från lägret, så att den gamla världen aldrig ändras
const YTTRE = 900;
// Virrhålens värld ligger långt bortom allt annat: en slät bergplatta med en håla per ruta. Rutan bestämmer hur hålan ser ut
export const DJUP = 14336, VRUTA = 256, VX = 75, VZ = 20, VY = SEA + 9;

// Platser som är byggda för hand
export const CAMP = { x: 0, z: 0 };
export const TOWER = { x: 78, z: -62 };
export const BRIDGE = { x: 26, z: 14 };
export const VILLAGE = { x: 66, z: 30 };
export const PORTAL = { x: -62, z: -34 };
export const CRAG = { x: -46, z: 58 };
// Floden förbi lägret: mittlinjens x för ett visst z
export const riverX = z => 27 + 9 * Math.sin((z - 16) / 34) + 3 * Math.sin((z - 16) / 13);
export const ARENA = { x: -24, z: -300 };
// Berättelsens jättar i ordning: plats, landskap och nivå. De sex sista ligger som en ring runt den gamla världen
export const ARENOR = [{ id: 'arena', boss: 'gammelrot', x: ARENA.x, z: ARENA.z, b: 0, L: 6, n: 'Rotringen' }, { id: 'arena2', boss: 'kungsbagge', x: 440, z: -210, b: 1, L: 11, n: 'Hornborgen' }, { id: 'arena3', boss: 'snofarfar', x: -640, z: -430, b: 2, L: 17, n: 'Farfars glänta' }, { id: 'arena4', boss: 'hornkungen', x: 130, z: 860, b: 4, L: 24, n: 'Hörnsalen' },
  { id: 'arena5', boss: 'klafs', x: -560, z: 1180, b: 5, L: 30, n: 'Näckrosdammen' }, { id: 'arena6', boss: 'kaptenklo', x: -1290, z: 420, b: 6, L: 36, n: 'Vrakviken' }, { id: 'arena7', boss: 'slurp', x: -1250, z: -800, b: 3, L: 42, n: 'Maskhålet' },
  { id: 'arena8', boss: 'gele', x: -260, z: -1480, b: 8, L: 48, n: 'Sockertoppen' }, { id: 'arena9', boss: 'smaltis', x: 1050, z: -1200, b: 7, L: 54, n: 'Smältugnen' }, { id: 'arena10', boss: 'runde', x: 1500, z: 500, b: 9, L: 60, n: 'Kulbanan' }];
// Superjättarna sover tills världen har blivit hårdare
export const SUPER = [{ id: 'sup1', boss: 'rosa', x: 60, z: -740, b: 0, L: 65, n: 'Rosas hage', sup: 1 }, { id: 'sup2', boss: 'doris', x: 900, z: 1100, b: 8, L: 67, n: 'Städskåpet', sup: 1 }, { id: 'sup3', boss: 'sju', x: 1020, z: 20, b: 4, L: 69, n: 'Klocksalen', sup: 1 }], ALLA = [...ARENOR, ...SUPER];
// I hårdare världar är alla trakter svåra, men de som var svårast är det fortfarande
export const vL = (L, w) => w > 1 ? 40 + 10 * w + Math.round(Math.min(60, L) / 6) : L;

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export function hash2(x, z, s = 0) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(s | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245); h ^= h >>> 16; h = Math.imul(h, 2246822519); h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}
export function rngFrom(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const TREE_CELL = 10, STAMP_CELL = 176;

const PAL = {
  // [ljus, mörk] för gräs och löv per landskap
  grass: [[[140, 184, 78], [100, 156, 60]], [[236, 200, 92], [214, 156, 66]], [[242, 247, 252], [212, 228, 244]], [[228, 170, 104], [206, 134, 82]], [[120, 196, 150], [122, 140, 200]], [[122, 138, 66], [82, 104, 62]], [[150, 206, 116], [96, 178, 132]], [[104, 84, 82], [82, 66, 74]], [[255, 190, 214], [244, 150, 196]], [[214, 216, 244], [186, 196, 236]]],
  leaf: [[[96, 168, 66], [58, 128, 56]], [[236, 182, 62], [214, 120, 52]], [[76, 146, 122], [50, 112, 108]], [[142, 164, 82], [112, 138, 76]], [[232, 116, 158], [160, 92, 196]], [[108, 126, 60], [70, 96, 62]], [[96, 196, 104], [56, 158, 104]], [[150, 70, 50], [96, 52, 52]], [[150, 236, 206], [255, 166, 204]], [[196, 176, 246], [246, 190, 226]]],
};
const FIX = {
  [B.DIRT]: [158, 108, 68], [B.STONE]: [146, 148, 156], [B.SAND]: [238, 214, 150], [B.SNOW]: [242, 248, 253],
  [B.TRUNK]: [112, 76, 48], [B.PLANK]: [168, 118, 70], [B.RUIN]: [160, 164, 162], [B.ROOF]: [196, 84, 66],
  [B.DARK]: [104, 108, 122], [B.PATH]: [214, 176, 112], [B.CLOTH]: [72, 138, 196], [B.MOSS]: [104, 146, 78],
  [B.CAP]: [206, 58, 58], [B.STEM]: [240, 226, 200], [B.GLOW]: [255, 206, 96], [B.CACT]: [102, 158, 92],
  [B.SPOT]: [250, 242, 226], [B.IRON]: [88, 98, 118], [B.PINK]: [242, 156, 190], [B.YEL]: [240, 196, 66],
  [B.STRAW]: [218, 180, 98], [B.CANVAS]: [232, 212, 172], [B.RUNE]: [96, 222, 244], [B.WALL]: [206, 190, 160],
  [B.LAVA]: [255, 112, 40], [B.ICE]: [160, 208, 236], [B.BONE]: [232, 222, 196], [B.BRICK]: [196, 142, 88], [B.HONEY]: [255, 184, 48], [B.GOO]: [142, 220, 70],
  [B.ASH]: [98, 88, 94], [B.OBSID]: [62, 52, 78], [B.KORALL]: [255, 122, 112], [B.KORALL2]: [255, 190, 84], [B.KORALL3]: [186, 116, 236], [B.SOCKER]: [250, 226, 232], [B.POLKA]: [240, 74, 96], [B.MINT]: [136, 228, 200],
  [B.CHOK]: [118, 72, 50], [B.PARLA]: [214, 214, 236], [B.PARLA2]: [190, 178, 240], [B.PALM]: [88, 186, 96], [B.SLY]: [96, 118, 62], [B.GLASS]: [255, 220, 150],
};
export const FIXED_COLOR = FIX;

// Stigarna kring starten: x1, z1, x2, z2, bredd
const PATHS = [
  [0, 0, 14, 12, 2.6], [14, 12, 40, 16, 2.4], [40, 16, 62, 28, 2.6], [40, 14, 60, -24, 2.2], [60, -24, 78, -54, 2.2],
  [0, 0, -26, -14, 2.4], [-26, -14, -58, -22, 2.4], [-6, -4, -10, -60, 2.2], [-10, -60, -34, -140, 2], [-34, -140, -14, -210, 2], [-14, -210, -24, -262, 2.6],
];

// Varmluft: pelare som lyfter den som flyger
export const THERMALS = [{ x: TOWER.x + 15, z: TOWER.z + 6, top: 40 }, { x: 34, z: -166, top: 46, r: 5 }, { x: -20, z: 24, top: 26 }, { x: -12, z: -226, top: 34 }, { x: PORTAL.x + 26, z: PORTAL.z - 20, top: 30 }, { x: -169, z: 141, abs: 74, r: 4 }]; // den sista bär upp till Molnköping
const CLEAR = [[PORTAL.x, PORTAL.z + 17, 11], [PORTAL.x, PORTAL.z + 30, 6], [TOWER.x, TOWER.z - 17, 9], ...ALLA.map(a => [a.x, a.z + 50, 9]), ...THERMALS.map(t => [t.x, t.z, (t.r || 3) + 5])];
export class World {
  constructor(seed = 7331) {
    this.seed = seed;
    const r = rngFrom(seed), p = new Uint8Array(256);
    for (let i = 0; i < 256; i++) p[i] = i;
    for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0, t = p[i]; p[i] = p[j]; p[j] = t; }
    this.virrCache = new Map(); this.p = new Uint8Array(512); for (let i = 0; i < 512; i++) this.p[i] = p[i & 255];
    this.w = new Float32Array(NB);
    this.oCache = new Map(); this.oNara = new Map(); this.djupCache = new Map(); this.stampCache = new Map(); this.nearCache = new Map(); this.treeCache = new Map();
    this.fixed = [
      { kind: 'camp', x: CAMP.x, z: CAMP.z, r: 13, fix: true },
      { kind: 'tower', x: TOWER.x, z: TOWER.z, r: 20, fix: true },
      ...ARENOR.map(a => ({ kind: 'arena', x: a.x, z: a.z, r: 58, fix: true, id: a.id, boss: a.boss, b: a.b })),
      { kind: 'village', x: VILLAGE.x, z: VILLAGE.z, r: 19, fix: true },
      { kind: 'portal', x: PORTAL.x, z: PORTAL.z, r: 17, fix: true },
      { kind: 'crag', x: CRAG.x, z: CRAG.z, r: 7, fix: true, big: 1 },
      { kind: 'bridge', x: BRIDGE.x, z: BRIDGE.z, r: 0, fix: true },
      ...GROTTOR.map(g => ({ kind: 'grotta', r: 40, fix: true, ...g })),
      ...BYAR.map(b => ({ kind: 'by', fix: true, ...b })),
      ...LAGER.map(l => ({ kind: 'lager', fix: true, r: 17, id: l.id, x: l.x, z: l.z, b: l.b, n: l.n, L: l.L })),
      ...SUPER.map(a => ({ kind: 'arena', x: a.x, z: a.z, r: 58, fix: true, id: a.id, boss: a.boss, b: a.b, sup: 1 })),
      ...EFTP.map(e => ({ ...e })),
    ];
    for (const s of this.fixed) { s.y = s.kind === 'bridge' ? SEA + 3 : s.kind === 'camp' ? SEA + 3 : s.kind === 'village' ? SEA + 5 : s.luft ? s.luft : s.damm ? SEA : clamp(Math.round(this.raw(s.x, s.z)), SEA + (s.kind === 'lager' ? 2 : 5), 60); s.id = s.id || s.kind; s.seed = s.kind === 'grotta' ? 77 + s.b * 991 : 11; }
  }

  // Grottor har rasat om. Träden kring ingången kan flytta sig, så de räknas om
  ras(m) { setRas(m); this.treeCache.clear(); }

  n2(x, y) {
    const p = this.p; let X = Math.floor(x), Y = Math.floor(y); x -= X; y -= Y; X &= 255; Y &= 255;
    const u = x * x * x * (x * (x * 6 - 15) + 10), v = y * y * y * (y * (y * 6 - 15) + 10);
    const a = p[X] + Y, b = p[X + 1] + Y;
    const g = (h, x, y) => { h &= 7; return h < 4 ? ((h & 1) ? -x : x) + ((h & 2) ? -y : y) : h < 6 ? ((h & 1) ? -x : x) * 1.4142 : ((h & 1) ? -y : y) * 1.4142; };
    const l1 = g(p[a], x, y), l2 = g(p[b], x - 1, y), l3 = g(p[a + 1], x, y - 1), l4 = g(p[b + 1], x - 1, y - 1);
    const t1 = l1 + u * (l2 - l1), t2 = l3 + u * (l4 - l3);
    return t1 + v * (t2 - t1);
  }

  // Fyller this.w med hur mycket av varje landskap som finns i punkten (summa 1)
  biome(x, z) {
    if (z >= DJUP) { const w = this.w; w.fill(0); w[this.virr(x, z).b] = 1; return w; } if (iHav(z)) return havBiom(this, x, z);
    const far = smooth(170, 380, Math.hypot(x, z + 110));
    const t = (this.n2(x / 430 + 3.7, z / 430 - 8.1) + .35 * this.n2(x / 120, z / 120 + 40)) * 1.5 * far;
    const m = (this.n2(x / 390 - 21.3, z / 390 + 5.9) + .3 * this.n2(x / 110 + 70, z / 110)) * 1.5 * far;
    const w = this.w;
    const snow = smooth(.24, .36, -t), hot = smooth(.16, .3, t);
    const mesa = hot * smooth(-.02, .12, -m), gold = (1 - snow) * (1 - mesa) * smooth(.12, .26, Math.max(hot * .6, -m) + .02);
    const shroom = (1 - snow) * (1 - mesa) * (1 - gold) * smooth(.24, .36, m);
    w[2] = snow; w[3] = mesa * (1 - snow); w[1] = gold; w[4] = shroom;
    w[0] = Math.max(0, 1 - w[1] - w[2] - w[3] - w[4]);
    const s = w[0] + w[1] + w[2] + w[3] + w[4]; for (let i = 0; i < 5; i++) w[i] /= s; w[5] = w[6] = w[7] = w[8] = w[9] = 0;
    if (far > 0) for (let a = 1; a < 4; a++) { const A = ARENOR[a], dx = x - A.x, dz = z - A.z; if (dx * dx + dz * dz < 57600) { const k = 1 - smooth(150, 240, Math.sqrt(dx * dx + dz * dz)); for (let i = 0; i < 5; i++) w[i] = w[i] * (1 - k) + (i === A.b ? k : 0); } }
    const d0 = x * x + z * z; if (d0 > YTTRE * YTTRE) { // de nya landskapen
      const f = smooth(YTTRE, YTTRE + 190, Math.sqrt(d0)), a = this.n2(x / 510 - 60, z / 510 + 33) + .16 * this.n2(x / 90, z / 90 - 50), c = this.n2(x / 470 + 90, z / 470 - 71) + .16 * this.n2(x / 90 + 30, z / 90);
      const tr = smooth(.14, .22, -a) * f, gl = smooth(.14, .22, a) * f, ov = f - tr - gl, ko = smooth(.14, .22, c) * ov, go = smooth(.14, .22, -c) * ov, nya = tr + gl + ko + go;
      for (let i = 0; i < 5; i++) w[i] *= 1 - nya; w[5] = tr; w[7] = gl; w[6] = ko; w[8] = go;
      for (let q = 4; q < ARENOR.length; q++) { const A = ARENOR[q], dx = x - A.x, dz = z - A.z, d2 = dx * dx + dz * dz; if (d2 < 184900) { const k = 1 - smooth(290, 430, Math.sqrt(d2)); for (let i = 0; i < NB; i++) w[i] = w[i] * (1 - k) + (i === A.b ? k : 0); } }
    }
    return w;
  }
  domBiome(x, z) { const w = this.biome(x, z); let b = 0; for (let i = 1; i < NB; i++) if (w[i] > w[b]) b = i; return b; }

  // Höjden utan platser som är utplanade
  raw(x, z) {
    if (z >= DJUP) return VY + 19; if (iHav(z)) return havRaw(this, x, z);
    const d = Math.hypot(x, z), near = smooth(26, 150, d);
    const c = this.n2(x / 610 + 11, z / 610 + 5) * .62 + this.n2(x / 240 - 4, z / 240 + 17) * .38;
    let h = SEA + 5 + 4 * near + c * 15 * near;
    h += (this.n2(x / 84, z / 84) + .45 * this.n2(x / 38 + 9, z / 38)) * 6.5 * (.35 + .65 * near);
    const mm = smooth(.1, .5, this.n2(x / 460 + 77.7, z / 460 - 31.2)) * smooth(110, 260, d);
    if (mm > 0) { const r = 1 - Math.abs(this.n2(x / 150 + 2, z / 150 + 8)); h += mm * (r * r * 40 + this.n2(x / 44, z / 44) * 6); }
    const W = this.biome(x, z), w = W[3], w5 = W[5], w6 = W[6], w7 = W[7], w8 = W[8], w9 = W[9];
    if (w > .01) { // Rostklyftan har stora avsatser
      const st = 9, q = (h + 5 * this.n2(x / 60 + 5, z / 60)) / st, f = q - Math.floor(q);
      h = lerp(h, (Math.floor(q) + smooth(.72, .98, f)) * st + 4, w);
    }
    // Floder
    const rv = Math.abs(this.n2(x / 330 + 9.4, z / 330 + 4.2)), keep = 1 - smooth(70, 150, d);
    const k = Math.max(smooth(.012, .12, rv), keep);
    if (d > YTTRE) {
      if (w5 > .01) h = lerp(h, SEA + 1.1 + this.n2(x / 27, z / 27) * 4.4 + this.n2(x / 9, z / 9) * .9, w5); // pölar och tuvor
      if (w6 > .01) h = lerp(h, SEA + .9 + this.n2(x / 64 + 7, z / 64) * 11 + this.n2(x / 22, z / 22 + 5) * 3, w6); // öar och laguner
      if (w8 > .01) h = lerp(h, SEA + 9 + this.n2(x / 70, z / 70 + 9) * 11 + this.n2(x / 28, z / 28) * 3, w8 * .85); // mjuka kullar
      if (w9 > .01) h = lerp(h, SEA + 9 + this.n2(x / 110, z / 110) * 9, w9);
      if (w7 > .01) h = lerp(h, Math.max(SEA + 3, h + 5 * Math.abs(this.n2(x / 34, z / 34)) + 2), w7);
    }
    if (k < 1) h = lerp(Math.min(h, w7 > .3 ? lerp(SEA - 4, SEA + 2, smooth(.3, .6, w7)) : w9 > .5 ? SEA - 1 : SEA - 4), h, k);
    // Floden vid starten, med stigande terrasser på båda sidor
    if (d < 230) {
      const q = Math.abs(x - riverX(z)), on = 1 - smooth(170, 225, d);
      if (on > 0) { const bank = SEA + 2.6 + Math.max(0, q - 7) * .16; if (q < 60) h = lerp(h, Math.max(h, 0) > bank ? lerp(bank, h, smooth(10, 52, q)) : h, on); h = lerp(h, Math.min(h, SEA - 3), on * (1 - smooth(3.2, 6.2, q))); }
    }
    return clamp(h, 4, H - 22);
  }

  // Slumpade platser: ruiner, helgedomar, läger. En per stor ruta.
  stampIn(cx, cz) {
    const key = cx + ',' + cz; let s = this.stampCache.get(key);
    if (s !== undefined) return s;
    s = null;
    const r = hash2(cx, cz, this.seed + 1), k = hash2(cx, cz, this.seed + 4), q = hash2(cx, cz, this.seed + 7), ny = r >= .8 || k > .8, gro = ny && q < .5, mid = gro ? .06 : .6;
    {
      const x = Math.round((cx + .5 + mid * (hash2(cx, cz, this.seed + 2) - .5)) * STAMP_CELL), z = Math.round((cz + .5 + mid * (hash2(cx, cz, this.seed + 3) - .5)) * STAMP_CELL);
      const y = Math.round(this.raw(x, z)), d = Math.hypot(x, z);
      let ok = y > SEA + 2 && d > (gro ? 230 : 95) && (!gro || y < 58);
      for (const f of this.fixed) if (f.kind !== 'lager' && f.kind !== 'eft' && Math.hypot(x - f.x, z - f.z) < Math.max(f.r, f.luft ? 24 : 0) + (gro ? 74 : 34)) ok = false; // lägren kom till senare och får inte flytta på något
      if (ok) {
        const b = this.domBiome(x, z), seed = (hash2(cx, cz, this.seed + 5) * 1e9) | 0, id = 's' + key;
        const lya = !ny && k > .55 && k < .74 && d > 620;
        if (gro) s = { kind: 'grotta', x, z, y, r: 40, id: 'g' + key, seed, b, L: 0 };
        else if (ny) { const n = ['brunn', 'vagn', 'stenar', 'himmel', 'vrak'][((q - .5) * 9.999) | 0]; s = { kind: n, x, z, y: n === 'himmel' ? Math.min(66, y + 24) : y, mark: y, r: n === 'himmel' ? 0 : n === 'vrak' ? 13 : 9, id: n[0] + 'n' + key, seed, b }; }
        else { const kind = k < .2 ? 'house' : k < .4 ? 'shrine' : k < .62 ? 'nest' : k < .74 ? 'spire' : 'crag'; s = lya ? { kind: 'arena', wild: 1, x, z, y, r: 58, id, seed, b, boss: d > YTTRE + 150 && hash2(cx, cz, this.seed + 8) < .7 ? [, , , 'slurp', , 'klafs', 'kaptenklo', 'smaltis', 'gele', 'gele'][b] || 'slurp' : ['gammelrot', 'kungsbagge', 'snofarfar', 'hornkungen'][(hash2(cx, cz, this.seed + 6) * 4) | 0] } : { kind, x, z, y, r: kind === 'crag' ? 7 : 15, id, seed }; }
      }
    }
    this.stampCache.set(key, s); return s;
  }
  // Hålan i en ruta. b = tema, stor = 0 till 2
  virr(x, z) { return this.virrRuta(Math.floor(x / VRUTA), Math.floor((z - DJUP) / VRUTA)); }
  virrRuta(ix, iz) {
    const k = ix * 1009 + iz; let s = this.virrCache.get(k); if (s) return s;
    s = { kind: 'grotta', virr: 1, ix, iz, x: ix * VRUTA + 128, z: DJUP + iz * VRUTA + 128, y: VY, r: 0, id: 'W' + ix + '_' + iz, seed: (hash2(ix, iz, 4711) * 1e9) | 0, b: ((ix % 10) + 10) % 10, stor: ((iz % 3) + 3) % 3, tva: iz >= VZ - 2 && iz < VZ ? 1 : 0, L: 1 }; this.virrCache.set(k, s); return s;
  }
  stampsNear(x, z) {
    if (z >= DJUP) return [this.virr(x, z)]; if (iHav(z)) return oar(this, x, z);
    const cx = Math.floor(x / STAMP_CELL), cz = Math.floor(z / STAMP_CELL), key = cx * 100003 + cz;
    let l = this.nearCache.get(key); if (l) return l;
    l = [];
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const s = this.stampIn(cx + i, cz + j); if (s) l.push(s); }
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const s = this.djupRuta(cx + i, cz + j); if (s) l.unshift(s); }
    for (const f of this.fixed) if (Math.abs(f.x - (cx + .5) * STAMP_CELL) < STAMP_CELL * 1.5 && Math.abs(f.z - (cz + .5) * STAMP_CELL) < STAMP_CELL * 1.5) l.push(f);
    this.nearCache.set(key, l); return l;
  }

  djupRuta(cx, cz) { const k = cx * 100003 + cz; let s = this.djupCache.get(k); if (s === undefined) this.djupCache.set(k, s = djupIn(this, cx, cz, STAMP_CELL)); return s; }

  heightF(x, z) {
    if (z >= DJUP) return VY + 19.5;
    let h = this.raw(x, z);
    const l = this.stampsNear(x, z);
    for (let i = 0; i < l.length; i++) {
      const s = l[i]; if (s.dj) { const dx = x - s.x, dz = z - s.z; h = djupa(s, h, dx * dx + dz * dz); continue; } if (!s.r) continue;
      const dx = x - s.x, dz = z - s.z, d2 = dx * dx + dz * dz, R = s.r * 1.55;
      if (d2 < R * R) h = lerp(s.y + .5, h, smooth(s.r * .8, R, Math.sqrt(d2)));
      if (s.damm && d2 < s.damm * s.damm) h = lerp(SEA - 4, h, smooth(s.damm - 4, s.damm, Math.sqrt(d2)));
      if (s.kind === 'grotta' && d2 < 3481) { const d = Math.sqrt(d2) + 2.4 * this.n2(x / 9, z / 9); h = Math.max(h, s.y + .5 + (18 + 2.5 * this.n2(x / 21, z / 21)) * (1 - smooth(41.5, 57, d))); }
    }
    return h;
  }
  colH(x, z) { return Math.floor(this.heightF(x + .5, z + .5)); } // översta fasta klossen

  regionLevel(x, z) { return z >= DJUP ? 1 : iHav(z) ? vL(havL(z), this.vw || 1) : vL(this.regionLevel0(x, z), this.vw || 1); }
  regionLevel0(x, z) {
    const cx = Math.round(x / 130), cz = Math.round(z / 130), d = Math.hypot(cx * 130, cz * 130);
    let L = Math.max(1, Math.round(1 + d / 95 + (hash2(cx, cz, 91) - .5) * (d > 200 ? 2 : 0)));
    for (let i = 1; i < 4; i++) { const A = ARENOR[i], q = Math.hypot(cx * 130 - A.x, cz * 130 - A.z); L = Math.max(L, Math.round(A.L - 1 - Math.max(0, q - 60) / 32)); }
    if (d > 800) { // utanför den gamla världen bestämmer de närmaste jättarna hur farligt det är
      let a = 0, b = 0, n = 1e9; for (let i = 4; i < ARENOR.length; i++) { const A = ARENOR[i], q = Math.hypot(cx * 130 - A.x, cz * 130 - A.z), v = 1 / (q * q + 9000); a += v * A.L; b += v; n = Math.min(n, q); }
      const ut = a / b - 1 - Math.min(5, n / 110) + Math.max(0, d - 1900) / 45 + (hash2(cx, cz, 92) - .5) * 2; L = Math.max(L, Math.round(lerp(L, ut, smooth(800, 1180, d))));
    } return L;
  }
  regionName(x, z, skip) {
    if (z >= DJUP) return 'Virrhålet'; if (iHav(z)) return havNamn(this, x, z);
    const cx = Math.round(x / 390), cz = Math.round(z / 390);
    for (const a of ALLA) if (Math.hypot(x - a.x, z - a.z) < 70) return a.n;
    for (const b of BYAR) if (!(skip && b.luft) && Math.hypot(x - b.x, z - b.z) < 34) return b.n;
    if (cx === 0 && cz === 0) return 'Tröskelängen';
    const b = this.domBiome(cx * 390, cz * 390), a = ['Puttrans', 'Mumlets', 'Gammelfars', 'Krumbens', 'Sladdrans', 'Nysarens', 'Tomtens', 'Skrockets', 'Grinolles', 'Farmors', 'Snorkels', 'Bullrets'];
    const e = [['dunge', 'dal', 'äng', 'snår'], ['hed', 'fält', 'backar', 'mo'], ['drivor', 'topp', 'vidder', 'fjäll'], ['ravin', 'trappor', 'klyfta', 'gryta'], ['kärr', 'svamplund', 'dimma', 'mylla'], ['träsk', 'göl', 'gyttja', 'mosse'], ['rev', 'lagun', 'strand', 'grund'], ['gryta', 'aska', 'ugn', 'spricka'], ['konditori', 'burk', 'skål', 'kaka'], ['kulle', 'rundel', 'båge', 'cirkel']][b];
    return a[(hash2(cx, cz, 5) * a.length) | 0] + ' ' + e[(hash2(cx, cz, 6) * e.length) | 0];
  }

  // Träd, svampar och stenbumlingar: högst en per liten ruta
  treeIn(cx, cz) {
    const key = cx * 100003 + cz; let t = this.treeCache.get(key);
    if (t !== undefined) return t;
    t = null; if (cz * TREE_CELL > DJUP - 40) return t;
    const x = Math.floor((cx + .15 + .7 * hash2(cx, cz, 21)) * TREE_CELL), z = Math.floor((cz + .15 + .7 * hash2(cx, cz, 22)) * TREE_CELL);
    const r = hash2(cx, cz, 23), forest = this.n2(x / 105 + 31, z / 105 - 12) + .4 * this.n2(x / 40, z / 40);
    const w = this.biome(x, z); let b = 0; for (let i = 1; i < NB; i++) if (w[i] > w[b]) b = i;
    const dens = [.17 + .62 * smooth(-.1, .42, forest), .1 + .3 * smooth(0, .4, forest), .16 + .5 * smooth(-.1, .4, forest), .14, .2 + .5 * smooth(-.2, .3, forest), .2 + .4 * smooth(-.2, .3, forest), .34, .2, .26 + .3 * smooth(-.1, .4, forest), .2 + .24 * smooth(-.1, .4, forest)][b];
    const rock = r > .965;
    if (r < dens || rock) {
      const y = this.colH(x, z);
      let ok = y > SEA + (b === 5 ? 0 : 1) && y < SEA + 46 && Math.abs(this.colH(x + 2, z) - y) < 3 && Math.abs(this.colH(x, z + 2) - y) < 3;
      if (ok) for (const s of this.stampsNear(x, z)) { const q = Math.hypot(x - s.x, z - s.z); if (s.kind === 'grotta' ? q > 35 && q < 43 || q < 68 && z - s.z > 28 && Math.abs(x - s.x - plan(s).inx) < 11 : q < (s.kind === 'crag' ? 20 : s.r + (s.fix ? 1 : 2))) ok = false; }
      if (ok && this.pathD(x, z) < 2.2) ok = false;
      if (ok) for (const c of CLEAR) if (Math.hypot(x - c[0], z - c[1]) < c[2]) ok = false;
      if (ok) {
        const q = hash2(cx, cz, 24), k = hash2(cx, cz, 25);
        const kind = rock ? 'rock' : b === 0 ? (k < .8 ? 'oak' : 'poplar') : b === 1 ? (k < .8 ? 'acacia' : 'oak') : b === 2 ? 'pine' : b === 3 ? (k < .6 ? 'cork' : 'rock') : b === 4 ? (k < .7 ? 'shroom' : 'oak') : b === 5 ? (k < .62 ? 'pil' : 'stubbe') : b === 6 ? (k < .5 ? 'palm' : 'korall') : b === 7 ? (k < .55 ? 'kol' : 'spets') : b === 8 ? (k < .5 ? 'klubba' : k < .8 ? 'polka' : 'glass') : 'boll';
        const tint = b === 0 ? hash2(cx, cz, 27) : 0;
        t = { x, y: y + 1, z, kind, s: q, seed: (hash2(cx, cz, 26) * 1e9) | 0, b, leaf: tint > .94 ? B.PINK : tint > .88 ? B.YEL : B.LEAF };
      }
    }
    if (this.treeCache.size > 60000) this.treeCache.clear();
    this.treeCache.set(key, t); return t;
  }
  forTrees(x0, z0, x1, z1, pad, fn) {
    for (let cz = Math.floor((z0 - pad) / TREE_CELL); cz <= Math.floor((z1 + pad) / TREE_CELL); cz++)
      for (let cx = Math.floor((x0 - pad) / TREE_CELL); cx <= Math.floor((x1 + pad) / TREE_CELL); cx++) { const t = this.treeIn(cx, cz); if (t) fn(t); }
  }

  // Avstånd till närmaste stig (under 1 = på stigen)
  pathD(x, z) {
    if (x * x + z * z > 120000) return 9;
    let best = 9; const wob = 2.2 * this.n2(x / 11, z / 11);
    for (let i = 0; i < PATHS.length; i++) {
      const [ax, az, bx, bz, w] = PATHS[i], ux = bx - ax, uz = bz - az, t = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz), 0, 1);
      const d = Math.abs(Math.hypot(x - ax - ux * t, z - az - uz * t) + wob * .6) / w; if (d < best) best = d;
    }
    return best;
  }
  surface(x, z, y, slope) {
    if (z >= DJUP) return B.STONE;
    const pd = this.pathD(x, z); if (pd < 1 && y > SEA && slope < 3 && hash2(x, z, 33) > pd * pd * .8 - .1) return B.PATH;
    const w = this.biome(x, z), d = hash2(x, z, 31) * .3 - .15;
    if (x * x + z * z > YTTRE * YTTRE) {
      if (w[7] + d > .5) { const q = Math.abs(this.n2(x / 46 + 3, z / 46)); return y <= SEA + 2 || q < .022 && slope < 2 && y < SEA + 26 ? B.LAVA : slope > 2 ? B.OBSID : hash2(x >> 1, z >> 1, 34) > .93 ? B.OBSID : B.ASH; }
      if (w[6] + d > .5) return y <= SEA + 3 ? B.SAND : slope > 3 ? B.STONE : B.GRASS;
      if (w[5] + d > .5) return y <= SEA ? B.DIRT : hash2(x >> 1, z >> 1, 35) > .9 ? B.MOSS : B.GRASS;
      if (w[8] + d > .5) return y <= SEA + 1 ? B.SOCKER : slope > 2 ? B.CHOK : B.GRASS;
      if (w[9] + d > .5) return y <= SEA + 1 ? B.PARLA : slope > 3 ? B.PARLA2 : B.GRASS;
    }
    if (y <= SEA + 1) return w[2] > .6 ? B.SNOW : B.SAND;
    if (w[2] + d > .5) return slope > 3 ? B.STONE : B.SNOW;
    if (w[3] + d > .5) return slope > 1 ? B.MESA : B.GRASS;
    if (y > SEA + 44 + d * 20) return B.SNOW;
    if (slope > 3 || y > SEA + 33 + d * 24) return B.STONE;
    return B.GRASS;
  }

  genChunk(cx, cz) {
    const a = new Uint8Array(CH * CH * H), x0 = cx * CH, z0 = cz * CH, P = CH + 2, hs = this._hs || (this._hs = new Int16Array(P * P));
    for (let z = 0; z < P; z++) for (let x = 0; x < P; x++) hs[x + z * P] = this.colH(x0 + x - 1, z0 + z - 1);
    for (let z = 0; z < CH; z++) for (let x = 0; x < CH; x++) {
      const i = x + 1 + (z + 1) * P, h = hs[i];
      const slope = Math.max(Math.abs(h - hs[i - 1]), Math.abs(h - hs[i + 1]), Math.abs(h - hs[i - P]), Math.abs(h - hs[i + P]));
      const top = this.surface(x0 + x, z0 + z, h, slope), W = this.w, mesa = W[3] > .5, inre = W[7] > .5 ? B.OBSID : W[8] > .5 ? B.CHOK : W[9] > .5 ? B.PARLA2 : 0;
      const col = x + z * CH, deep = 3 + (hash2(x0 + x >> 2, z0 + z >> 2, 41) * 2 | 0);
      for (let y = 0; y <= h; y++) {
        const k = h - y;
        a[col + y * 1024] = k === 0 ? top : mesa ? B.MESA : inre ? top === B.LAVA && k < 2 ? B.LAVA : inre : top === B.SAND ? (k < 4 ? B.SAND : B.STONE) : k < deep && top !== B.STONE ? B.DIRT : B.STONE;
      }
    }
    const set = (x, y, z, b, soft) => {
      x -= x0; z -= z0; if (x < 0 || z < 0 || x >= CH || z >= CH || y < 1 || y >= H - 1) return;
      const i = x + z * CH + y * 1024; if (soft && a[i]) return; a[i] = b;
    };
    set.nara = (x, z, r) => x + r >= x0 && x - r < x0 + CH && z + r >= z0 && z - r < z0 + CH;
    this.forTrees(x0, z0, x0 + CH, z0 + CH, 11, t => this.buildTree(t, set));
    for (const s of this.stampsNear(x0 + 16, z0 + 16)) { const R = s.virr ? 200 : s.kind === 'grotta' ? 84 : s.kind === 'by' ? 48 : s.dj ? 42 : s.r + 24; if (Math.abs(s.x - x0 - 16) < R && Math.abs(s.z - z0 - 16) < R) this.buildStamp(s, set); }
    return a;
  }

  buildTree(t, set) {
    const { x, y, z } = t, r = rngFrom(t.seed), s = t.s;
    const blob = (cx, cy, cz, rx, ry, rz, b) => {
      for (let j = Math.floor(-ry); j <= ry; j++) for (let k = Math.floor(-rz); k <= rz; k++) for (let i = Math.floor(-rx); i <= rx; i++) {
        const q = (i * i) / (rx * rx) + (j * j) / (ry * ry) + (k * k) / (rz * rz);
        if (q <= 1) set(Math.round(cx) + i, Math.round(cy) + j, Math.round(cz) + k, b, true);
      }
    };
    const trunk = (h, w, b = B.TRUNK) => { for (let j = -2; j < h; j++) for (let i = 0; i < w; i++) for (let k = 0; k < w; k++) set(x + i, y + j, z + k, b); };
    if (t.kind === 'oak') {
      const h = 4 + Math.round(s * 4), R = 2.7 + s * 2.1, w = s > .55 ? 2 : 1, L = t.leaf, L2 = L === B.LEAF ? B.LEAF2 : L; trunk(h, w);
      if (w > 1) { set(x - 1, y, z, B.TRUNK); set(x + 2, y, z + 1, B.TRUNK); set(x, y, z + 2, B.TRUNK); set(x + 1, y, z - 1, B.TRUNK); }
      blob(x, y + h + R * .4, z, R, R * .72, R, L);
      for (let i = 0; i < 3; i++) { const a = i * 2.1 + r() * 1.5, q = R * .62; blob(x + Math.cos(a) * q, y + h + r() * R * .7, z + Math.sin(a) * q, R * .7, R * .5, R * .7, i ? L : L2); }
    } else if (t.kind === 'poplar') {
      const h = 4 + Math.round(s * 3), R = 2.2 + s; trunk(h + 4, 1); blob(x, y + h + 5 + s * 2, z, R, 6 + s * 3, R, B.LEAF2);
    } else if (t.kind === 'pine') {
      const h = 8 + Math.round(s * 8); trunk(h, 1);
      for (let j = 2; j <= h + 2; j++) { const u = (h + 2 - j) / h, q = (1 + u * (3 + s * 1.6)) * ((j % 3) / 3 * .45 + .62), R = Math.ceil(q); for (let i = -R; i <= R; i++) for (let k = -R; k <= R; k++) if (i * i + k * k <= q * q + .3) set(x + i, y + j, z + k, j % 3 === 2 && u < .8 ? B.SNOW : B.PINE, true); }
    } else if (t.kind === 'acacia') {
      const h = 6 + Math.round(s * 5), a = r() * 6.28; trunk(h - 2, 1);
      for (let i = 0; i < 4; i++) set(x + Math.round(Math.cos(a) * i * .7), y + h - 3 + i, z + Math.round(Math.sin(a) * i * .7), B.TRUNK);
      blob(x + Math.cos(a) * 2, y + h + 1, z + Math.sin(a) * 2, 5 + s * 2, 1.7, 5 + s * 2, B.LEAF); blob(x - Math.cos(a) * 3, y + h - 1, z - Math.sin(a) * 3, 3, 1.3, 3, B.LEAF2);
    } else if (t.kind === 'shroom') {
      const h = 5 + Math.round(s * 8), R = 3.4 + s * 3; trunk(h, s > .5 ? 2 : 1, B.STEM);
      for (let j = 0; j <= R * .7; j++) { const q = R * Math.sqrt(1 - (j / (R * .75)) ** 2), Q = Math.ceil(q); for (let i = -Q; i <= Q; i++) for (let k = -Q; k <= Q; k++) { const d = i * i + k * k; if (d <= q * q) { if (j === 0 && d < (q - 1.6) ** 2) continue; set(x + i, y + h + j - 1, z + k, hash2(((x + i) / 2) | 0, ((z + k) / 2 + j) | 0, 3) > .86 ? B.SPOT : B.CAP); } } }
    } else if (t.kind === 'cork') {
      const h = 5 + Math.round(s * 7); for (let j = -1; j < h; j++) { const a = j * .9; set(x, y + j, z, B.CACT); set(x + Math.round(Math.cos(a)), y + j, z + Math.round(Math.sin(a)), B.CACT); } set(x, y + h, z, B.CAP);
    } else if (t.kind === 'pil') { // hängande träskträd
      const h = 5 + Math.round(s * 4), R = 3 + s * 1.6; trunk(h, s > .5 ? 2 : 1); for (const [i, k] of [[-1, 0], [2, 1], [0, -1], [1, 2]]) set(x + i, y, z + k, B.TRUNK); blob(x, y + h + 1, z, R, R * .5, R, B.SLY);
      for (let i = 0; i < 18; i++) { const a = i * 2.4, q = R * (.55 + r() * .45), L = 2 + r() * (h - 1); for (let j = 0; j < L; j++) set(x + Math.round(Math.cos(a) * q), y + h + 1 - j, z + Math.round(Math.sin(a) * q), j % 3 ? B.SLY : B.LEAF2, true); }
    } else if (t.kind === 'stubbe') {
      const w = 2 + (s * 2 | 0), h = 1 + Math.round(s * 3); trunk(h, w); for (let i = 0; i < w; i++) for (let k = 0; k < w; k++) if (r() > .5) set(x + i, y + h, z + k, r() > .7 ? B.TRUNK : B.MOSS); set(x - 1, y, z + 1, B.TRUNK); set(x + w, y, z, B.TRUNK); if (s > .6) { set(x - 1, y + 1, z, B.CAP); set(x + w, y + 1, z + 1, B.GLOW); }
    } else if (t.kind === 'palm') {
      const h = 7 + Math.round(s * 5), a = r() * 6.28; let X = x, Z = z; for (let j = -1; j < h; j++) { X = x + Math.round(Math.cos(a) * (j / h) ** 2 * 3); Z = z + Math.round(Math.sin(a) * (j / h) ** 2 * 3); set(X, y + j, Z, j % 3 ? B.STRAW : B.TRUNK); }
      for (let i = 0; i < 7; i++) { const g = i / 7 * 6.283 + a; for (let q = 1; q < 5 + s; q += .7) set(X + Math.round(Math.cos(g) * q), y + h + (q < 2 ? 0 : q < 3.6 ? 0 : -1 - (q > 4.6 ? 1 : 0)), Z + Math.round(Math.sin(g) * q), i & 1 ? B.PALM : B.LEAF, true); } set(X, y + h, Z, B.PALM); set(X + 1, y + h - 1, Z, B.CHOK); set(X, y + h - 1, Z + 1, B.CHOK);
    } else if (t.kind === 'korall') {
      const c = [B.KORALL, B.KORALL2, B.KORALL3][(r() * 3) | 0], gren = (X, Y, Z, a, n, d) => { for (let j = 0; j < n; j++) { set(Math.round(X), Math.round(Y), Math.round(Z), c); set(Math.round(X), Math.round(Y) + 1, Math.round(Z), c); X += Math.cos(a) * .6; Z += Math.sin(a) * .6; Y += .95; if (d && j === (n >> 1)) { gren(X, Y, Z, a + 1.3, n - 1, d - 1); gren(X, Y, Z, a - 1.4, n - 1, d - 1); } } set(Math.round(X), Math.round(Y), Math.round(Z), B.SPOT); };
      const n = 2 + Math.round(s * 2); set(x, y - 1, z, c); for (let i = 0; i < 3; i++) gren(x, y, z, i * 2.1 + r(), n + 1, s > .4 ? 2 : 1);
    } else if (t.kind === 'kol') { // förkolnat träd som fortfarande glöder
      const h = 5 + Math.round(s * 5); trunk(h, 1, B.OBSID); for (let i = 0; i < 4; i++) { const a = i * 1.6 + r(), j0 = 2 + i + (r() * 2 | 0); for (let q = 1; q < 4 - (i > 2 ? 1 : 0); q++) set(x + Math.round(Math.cos(a) * q), y + j0 + (q > 1 ? 1 : 0), z + Math.round(Math.sin(a) * q), q === 3 ? B.LAVA : B.OBSID); } set(x, y + 1, z, B.LAVA); set(x, y + h, z, B.LAVA);
    } else if (t.kind === 'spets') {
      const h = 4 + Math.round(s * 9), R = 1.4 + s * 1.6, lx = (r() - .5) * .35, lz = (r() - .5) * .35; for (let j = -1; j < h; j++) { const q = R * (1 - j / h) + .3, Q = Math.ceil(q); for (let i = -Q; i <= Q; i++) for (let k = -Q; k <= Q; k++) if (Math.hypot(i, k) <= q) set(x + i + Math.round(lx * j), y + j, z + k + Math.round(lz * j), (i + k + j * 2) % 9 === 0 ? B.LAVA : B.OBSID); }
    } else if (t.kind === 'klubba') { // slickepinne
      const h = 5 + Math.round(s * 5), R = 2.6 + s * 1.7, ax = r() < .5, c = [B.POLKA, B.MINT, B.KORALL2, B.PINK][(r() * 4) | 0]; trunk(h, 1, B.SOCKER); const Q = Math.ceil(R); for (let i = -Q; i <= Q; i++) for (let j = -Q; j <= Q; j++) { const d = Math.hypot(i, j); if (d > R + .2) continue; const b = Math.floor((Math.atan2(j, i) / 6.283 * 2 + d * .42 + 9) * 2) % 2 ? c : B.SOCKER; for (let k = 0; k < 2; k++) set(x + (ax ? i : k), y + h + Math.round(R) + j, z + (ax ? k : i), b); }
    } else if (t.kind === 'polka') { // polkagriskrok
      const h = 6 + Math.round(s * 5), a = r() * 6.28, c = r() < .75 ? B.POLKA : B.MINT, put = (X, Y, Z, q) => set(X, Y, Z, (q >> 1) & 1 ? c : B.SOCKER); for (let j = -1; j < h; j++) { put(x, y + j, z, j + 2); put(x + 1, y + j, z, j + 3); } for (let i = 0; i < 9; i++) { const g = i / 8 * 3.14, u = 2 - Math.cos(g) * 2, X = x + Math.round(Math.cos(a) * u), Z = z + Math.round(Math.sin(a) * u), Y = y + h + Math.round(Math.sin(g) * 2); put(X, Y, Z, i + h + 2); put(X, Y - 1, Z, i + h + 2); }
    } else if (t.kind === 'glass') { // tappad glass, rån upp och kula ner
      const h = 4 + Math.round(s * 3), R = 2.4 + s, c = [B.PINK, B.MINT, B.SOCKER, B.CHOK][(r() * 4) | 0]; blob(x, y + R * .4, z, R + .6, R, R + .6, c); for (let j = 0; j < h; j++) { const q = R * (1 - j / h) + .2, Q = Math.ceil(q); for (let i = -Q; i <= Q; i++) for (let k = -Q; k <= Q; k++) if (Math.hypot(i, k) <= q) set(x + i, y + Math.round(R) + j, z + k, (i + j + 40) % 3 && (k + j + 40) % 3 ? B.STRAW : B.BRICK); }
    } else if (t.kind === 'boll') { // helt runda träd
      const h = 4 + Math.round(s * 5), R = 2.4 + s * 2; trunk(h, 1, B.PARLA); blob(x, y + h + R * .8, z, R, R, R, r() < .5 ? B.LEAF : r() < .5 ? B.PARLA2 : B.LEAF2); if (s > .55) blob(x + 3, y + 1, z + 2, 1.5, 1.5, 1.5, B.PARLA);
    } else { // stenbumling
      const R = 1.6 + s * 2.4; blob(x, y + R * .3, z, R * 1.2, R * .85, R, t.b === 3 ? B.MESA : t.b === 7 ? B.OBSID : t.b === 8 ? B.CHOK : t.b === 9 ? B.PARLA2 : B.STONE); if (t.b === 0) blob(x, y + R * 1.0, z, R * .8, .9, R * .7, B.MOSS);
    }
  }

  buildStamp(s, set, far) {
    const { x, z } = s, y = s.y + 1, r = rngFrom(s.seed);
    if (s.kind === 'grotta') { hugg(s, set, y, far); return; } if (s.kind === 'by' || BYAR.S[s.kind]) { bygg(s, set, y, r); return; } if (s.kind === 'lager') { byggLager(s, set, y, r); return; } if (s.kind === 'eft') { byggEft(s, set, y); return; } if (s.dj) { if (!far) byggDjup(s, set, this); return; } if (s.kind === 'skar') return; if (s.kind === 'fyr' || s.kind === 'skans') { byggO(s, set, y); return; }
    const box = (a, b, c, w, h, d, t) => { for (let j = 0; j < h; j++) for (let k = 0; k < d; k++) for (let i = 0; i < w; i++) set(x + a + i, y + b + j, z + c + k, t); };
    const disc = (R, dy, t, f) => { for (let k = -R; k <= R; k++) for (let i = -R; i <= R; i++) { const d = Math.hypot(i, k); if (d <= R + .3 && (!f || f(i, k, d))) set(x + i, y + dy, z + k, t); } };
    // Ett hus med halmtak. (a,c) = hörn, dörr mot +z eller -z
    const hut = (a, c, w, d, front) => {
      box(a, -1, c, w, 1, d, B.PLANK); box(a, 0, c, w, 8, d, B.AIR);
      for (let j = 0; j < 4; j++) for (let k = 0; k < d; k++) for (let i = 0; i < w; i++) {
        if (i && k && i < w - 1 && k < d - 1) continue;
        const cx = (i === 0 || i === w - 1), cz = (k === 0 || k === d - 1), fz = front > 0 ? d - 1 : 0;
        if (k === fz && Math.abs(i - (w >> 1)) < 1 + (w & 1 ? 0 : 0) && j < 3) continue;
        const win = j === 1 || j === 2 ? (cx && !cz && Math.abs(k - (d >> 1)) < 1) || (cz && !cx && (i === 1 || i === w - 2) && w > 6) : false;
        box(a + i, j, c + k, 1, 1, 1, cx && cz ? B.TRUNK : win ? B.GLOW : j === 0 ? B.STONE : j === 3 ? B.TRUNK : B.WALL);
      }
      for (let j = 0; j <= (w >> 1) + 1; j++) for (let k = -1; k <= d; k++) { const l = a - 1 + j, m = a + w - j; if (l > m) break; box(l, 3 + j, c + k, 1, 1, 1, B.STRAW); box(m, 3 + j, c + k, 1, 1, 1, B.STRAW); if (k === 0 || k === d - 1) for (let i = l + 1; i < m; i++) box(i, 3 + j, c + k, 1, 1, 1, j === 0 ? B.TRUNK : B.WALL); }
    };
    if (s.kind === 'camp') {
      disc(5, -1, B.PATH, (i, k, d) => d < 3.6 || hash2(i, k, 8) > .45);
      // Moster Tröskels tält
      for (let j = 0; j < 4; j++) for (let k = 0; k < 6; k++) { box(-11 + j, j, -7 + k, 1, 1, 1, B.CANVAS); box(-4 - j, j, -7 + k, 1, 1, 1, B.CANVAS); }
      box(-8, 4, -8, 2, 1, 8, B.TRUNK); for (let j = 0; j < 3; j++) box(-10 + j, j, -7, 6 - j * 2, 1, 1, B.CANVAS);
      box(-8, 3, -2, 1, 1, 1, B.AIR); box(-10, 0, -1, 1, 1, 1, B.TRUNK); box(-5, 0, -1, 1, 1, 1, B.TRUNK);
      for (const [i, k] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) box(i, -1, k, 1, 1, 1, B.STONE); box(0, -1, 0, 1, 1, 1, B.GLOW);
      box(-1, 0, 4, 3, 1, 1, B.TRUNK); box(-4, 0, 0, 1, 1, 1, B.TRUNK);
      box(8, 0, 6, 1, 4, 1, B.TRUNK); // vägvisare
      box(-12, 0, 3, 2, 2, 2, B.PLANK); box(-12, 2, 3, 1, 1, 1, B.CAP);
    } else if (s.kind === 'village') {
      hut(-12, -12, 8, 7, 1); hut(4, -13, 7, 8, 1); hut(6, 6, 8, 7, -1);
      disc(4, -1, B.PATH, (i, k, d) => hash2(i, k, 8) > .2);
      for (const [i, k] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]]) box(i, 0, k, 1, 1, 1, B.STONE); // brunn
      box(-1, 1, 0, 1, 2, 1, B.TRUNK); box(1, 1, 0, 1, 2, 1, B.TRUNK); box(-1, 3, -1, 3, 1, 3, B.STRAW);
      box(-11, 0, 8, 3, 2, 3, B.STRAW); box(-8, 0, 9, 2, 1, 2, B.STRAW);
      for (let a = 0; a < 6.28; a += .055) { const i = Math.round(Math.cos(a) * 18), k = Math.round(Math.sin(a) * 18); if (i < -12 || (k < -12 && Math.abs(i + 2) < 5)) continue; set(x + i, y, z + k, B.TRUNK); if ((i + k) % 3 === 0) set(x + i, y + 1, z + k, B.TRUNK); }
    } else if (s.kind === 'bridge') {
      for (let i = -8; i <= 8; i++) { const j = Math.abs(i) < 6 ? 0 : -1; box(i, j, -2, 1, 1, 5, i % 4 === 0 ? B.TRUNK : B.PLANK); if (Math.abs(i) < 6) { box(i, j + 1, -2, 1, 1, 1, i % 5 === 0 ? B.TRUNK : B.AIR); box(i, j + 1, 2, 1, 1, 1, i % 5 === 0 ? B.TRUNK : B.AIR); } box(i, 2, -2, 1, 1, 1, B.TRUNK); box(i, 2, 2, 1, 1, 1, B.TRUNK); }
      for (const i of [-8, 0, 8]) for (const k of [-2, 2]) box(i, -8, k, 1, i ? 11 : 11, 1, B.TRUNK);
    } else if (s.kind === 'portal') {
      for (let k = -13; k <= 7; k++) for (let i = -19; i <= 19; i++) {
        const q = 1 - (i / 19.5) ** 2 - (Math.min(k, 0) / 14) ** 2; if (q <= 0) continue;
        const t = Math.round(14 * Math.sqrt(q) / 3 + (hash2(i >> 2, k >> 2, 5) - .5) * .8) * 3; if (t < 1 || (k > 5 && hash2(i >> 1, 0, 6) > .6)) continue;
        for (let j = -2; j < t; j++) set(x + i, y + j, z + k, j === t - 1 ? B.GRASS : j > t - 5 ? B.DIRT : B.STONE);
      }
      box(-7, 0, -9, 15, 7, 14, B.AIR); box(-8, -1, -10, 17, 1, 22, B.RUIN); box(-2, 0, 4, 5, 6, 6, B.AIR);
      for (const i of [-5, 4]) { box(i, 0, 7, 2, 9, 2, B.RUIN); for (const j of [2, 4, 5, 7]) box(i, j, 9, 2, 1, 1, B.AIR); for (const j of [2, 4, 6]) box(i + (j === 4 ? 1 : 0), j, 8, 1, 1, 1, B.RUNE); }
      box(-7, 6, 7, 15, 3, 2, B.RUIN); box(-2, 9, 7, 5, 2, 2, B.RUIN); box(-1, 7, 8, 3, 1, 1, B.RUNE); box(0, 9, 8, 1, 1, 1, B.RUNE);
      for (let i = 0; i < 4; i++) box(-4 - i, -1, 9 + i, 9 + i * 2, 1, 1, B.RUIN);
      for (const [i, k] of [[-6, -8], [7, -8], [-6, 3], [7, 3]]) { box(i, 0, k, 1, 7, 1, B.RUIN); box(i, 3, k, 1, 1, 1, B.RUNE); }
      // Inuti: runport i väggen, runor i golvet, eldfat, mossa och rötter genom taket
      box(-1, 0, -8, 3, 1, 3, B.DARK); box(-3, 0, -9, 1, 5, 1, B.RUNE); box(3, 0, -9, 1, 5, 1, B.RUNE); box(-3, 5, -9, 7, 1, 1, B.RUNE); box(-2, 0, -9, 5, 5, 1, B.DARK);
      for (let k = -4; k < 5; k += 2) box(0, -1, k, 1, 1, 1, B.RUNE); box(-2, -1, -4, 5, 1, 1, B.RUNE);
      for (const i of [-5, 5]) { box(i, 0, -2, 1, 1, 1, B.DARK); box(i, 1, -2, 1, 1, 1, B.GLOW); }
      for (let k = -9; k < 5; k++) for (let i = -7; i < 8; i++) { const h = hash2(i, k, 41); if (h > .8 && Math.abs(i) > 1) box(i, -1, k, 1, 1, 1, B.MOSS); if (h < .1 && k > -7) for (let j = 0; j < 1 + h * 26; j++) box(i, 6 - j, k, 1, 1, 1, B.LEAF2); }
      box(-7, 0, -1, 2, 1, 2, B.RUIN); box(6, 0, -6, 1, 2, 2, B.RUIN); box(5, 0, 0, 2, 1, 1, B.MOSS);
      for (let i = -14; i < 15; i++) if (hash2(i, 1, 9) > .62 && Math.abs(i) > 6) for (let j = 0; j < 3 + hash2(i, 2, 9) * 5; j++) set(x + i, y + 10 - j, z + 8, B.LEAF2, true);
      for (const [i, h] of [[-9, 4], [9, 6], [-12, 2]]) box(i, 0, 10, 2, h, 2, B.RUIN);
    } else if (s.kind === 'crag') {
      const T = 19 + Math.round(r() * 7), R = 8 + r() * 3.5, tilt = r() * 6.28, tx = Math.cos(tilt) * 4, tz = Math.sin(tilt) * 4;
      for (let j = -4; j <= T; j++) {
        const u = clamp(j / T, 0, 1), q = lerp(5.6, 3.8, smooth(0, .35, u)) + (R - 3.8) * smooth(.4, .86, u), Q = Math.ceil(q) + 2, ox = tx * u * u, oz = tz * u * u;
        for (let i = -Q; i <= Q; i++) for (let k = -Q; k <= Q; k++) {
          const n = 1 + .16 * Math.sin(Math.atan2(k, i) * 5 + s.seed % 7 + j * .12) + .1 * (hash2(i >> 1, k >> 1, j >> 2) - .5);
          if (Math.hypot(i, k) <= q * n) set(x + i + Math.round(ox), y + j, z + k + Math.round(oz), j === T ? B.GRASS : j > T - 4 ? B.DIRT : (j + (hash2(i >> 1, k >> 1, 2) * 3 | 0)) % 7 === 0 ? B.DARK : B.STONE);
          else if (j < T && j > T - 9 && Math.hypot(i, k) <= q * n + 1 && hash2(i, k, 77) > .86) set(x + i + Math.round(ox), y + j, z + k + Math.round(oz), B.LEAF2, true);
        }
      }
      this.buildTree({ x: x + Math.round(tx) - 3, y: y + T + 1, z: z + Math.round(tz) - 3, kind: 'oak', s: .2, seed: s.seed, leaf: s.seed % 3 ? B.LEAF : B.PINK }, set);
    } else if (s.kind === 'tower') {
      const R = 6, T = 27;
      disc(10, -1, B.RUIN, (i, k, d) => hash2(i, k, 3) > d / 13);
      for (let j = 0; j < T; j++) for (let k = -R; k <= R; k++) for (let i = -R; i <= R; i++) {
        const d = Math.hypot(i, k); if (d > R + .3 || d < R - 1.1) continue;
        const door = j < 5 && k > 3 && Math.abs(i) < 2, win = j % 9 > 4 && j % 9 < 8 && (Math.abs(i) < 1 || Math.abs(k) < 1);
        const broken = j > 19 && i > 2 && hash2(i, k + j, 4) < (j - 18) / 10;
        if (!door && !win && !broken) set(x + i, y + j, z + k, (j % 9 === 8) ? B.DARK : hash2(i + j, k, 6) > .88 ? B.MOSS : B.RUIN);
      }
      for (let i = 0; i < T * 3.1; i++) { const a = i * .24 + 1.6, j = Math.floor(i / 3.1); for (let q = 2.3; q < R - .6; q += .7) set(x + Math.round(Math.cos(a) * q), y + j, z + Math.round(Math.sin(a) * q), B.PLANK); }
      disc(R + 2, T, B.RUIN, (i, k, d) => { const g = Math.atan2(k, i), e = ((T * 3.1 * .24 + 1.6) % 6.283); let q = e - g; q = ((q % 6.283) + 6.283) % 6.283; return !(d < R - .8 && q < 2.1) && !(i > 4 && hash2(i, k, 9) > .75); });
      for (let a = 0; a < 6.28; a += .1) if (Math.round(a * 10) % 8 < 4) { const i = Math.round(Math.cos(a) * (R + 2)), k = Math.round(Math.sin(a) * (R + 2)); if (!(k < -4 && Math.abs(i) < 4)) set(x + i, y + T + 1, z + k, B.RUIN); }
      box(-1, T, -R - 7, 3, 1, 6, B.PLANK); // hoppbräda mot Rotringen
      box(-7, T + 1, 0, 1, 7, 1, B.TRUNK); box(-6, T + 5, 0, 4, 3, 1, B.CAP);
    } else if (s.kind === 'arena') {
      const bi = s.b || 0, F = [B.PATH, B.SAND, B.RUIN, B.PATH, B.DARK, B.MOSS, B.SAND, B.OBSID, B.SOCKER, B.PARLA][bi], P1 = [B.RUIN, B.MESA, B.SNOW, B.MESA, B.DARK, B.TRUNK, B.KORALL, B.OBSID, B.POLKA, B.PARLA][bi], P2 = [B.MOSS, B.SAND, B.PINE, B.DIRT, B.RUNE, B.SLY, B.KORALL2, B.LAVA, B.SOCKER, B.PARLA2][bi];
      if (s.sup) { this.arena3(s, set, box, disc); return; }
      if (bi > 4 || s.boss === 'slurp') { this.arena2(s, set, box, disc, bi, F, P1, P2); return; }
      disc(34, -1, F, (i, k, d) => bi === 4 ? (((i + 300) / 3 | 0) + ((k + 300) / 3 | 0)) % 2 === 0 : (d > 31 || Math.abs(d - 18) < 1 || hash2(i, k, 12) > .93) && hash2(i, k, 13) > .12);
      for (let n = 0; n < 11; n++) {
        const a = n / 11 * 6.283 + .28, i = Math.round(Math.cos(a) * 38), k = Math.round(Math.sin(a) * 38), h = 8 + Math.round(hash2(n, 1, 14) * 7) + (bi === 4 ? 4 : 0), lean = bi === 4 ? 0 : hash2(n, 2, 14) - .5;
        for (let j = -1; j < h; j++) for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) { if (j > h - 3 && (u + v) > 0) continue; const t = (j === 4 || j === 6) && (u === 0 || v === 0) ? B.RUNE : j < 2 && hash2(u + n, v + j, 7) > .5 ? P2 : P1; set(x + i + u + Math.round(lean * j * .3), y + j, z + k + v, t); }
      }
      if (bi === 0 || bi === 3) for (let n = 0; n < 8; n++) { const a = n * .785 + .4, L = 9 + hash2(n, 3, 14) * 8; for (let q = 44; q < 44 + L; q += .6) { const b = a + Math.sin(q * .3 + n) * .1; for (let u = 0; u < 2; u++) set(x + Math.round(Math.cos(b) * q) + u, y + Math.round(Math.sin((q - 44) / L * 3.14) * 3), z + Math.round(Math.sin(b) * q), B.TRUNK); } }
      else for (let n = 0; n < 9; n++) { // guldhorn, istappar eller kuber utanför ringen
        const a = n * .698 + .5, i = Math.round(Math.cos(a) * 47), k = Math.round(Math.sin(a) * 47), H1 = 5 + (hash2(n, 4, 14) * 7 | 0);
        if (bi === 4) { const c = 2 + (hash2(n, 5, 14) * 3 | 0); box(i, 0, k, c, c, c, B.DARK); box(i + 1, c, k, Math.max(1, c - 2), 1, Math.max(1, c - 2), B.RUNE); } else for (let j = -1; j < H1; j++) { const w = Math.max(1, Math.round((1 - j / H1) * 3)), o = bi === 1 ? Math.round((j / H1) ** 2 * 4) : 0; box(i - (w >> 1) + (n & 1 ? o : -o), j, k - (w >> 1), w, 1, w, bi === 1 ? (j % 3 ? B.YEL : B.TRUNK) : (j % 4 ? B.RUNE : B.SNOW)); }
      }
      if (!s.wild) { for (const [i, k] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) box(i, -1, 50 + k, 1, 1, 1, B.STONE); box(0, -1, 50, 1, 1, 1, B.GLOW); box(-3, 0, 49, 1, 1, 3, B.TRUNK); box(3, 0, 49, 1, 1, 3, B.TRUNK); }
    } else if (s.kind === 'house') {
      const w = 9 + ((r() * 3) | 0), d = 8 + ((r() * 3) | 0), a = -(w >> 1), c = -(d >> 1);
      box(a - 1, -1, c - 1, w + 2, 1, d + 2, B.RUIN);
      for (let j = 0; j < 6; j++) for (let i = 0; i < w; i++) for (let k = 0; k < d; k++) {
        if (i && k && i < w - 1 && k < d - 1) continue;
        const corner = (i === 0 || i === w - 1) && (k === 0 || k === d - 1), gone = hash2(i + s.x, k * 3 + s.z, 5) * 7 < j - 1;
        if (gone && !corner) continue; if (k === d - 1 && Math.abs(i - (w >> 1)) < 2 && j < 4) continue;
        box(a + i, j, c + k, 1, 1, 1, corner ? B.TRUNK : hash2(i, j + k, 4) > .85 ? B.MOSS : B.RUIN);
      }
      for (let k = 0; k < d; k++) for (let i = 0; i < 4; i++) if (hash2(k, i + s.x, 6) > .35) box(a - 1 + i, 5 + i, c + k, 1, 1, 1, B.STRAW);
    } else if (s.kind === 'shrine') {
      disc(7, -1, B.RUIN, (i, k, d) => hash2(i, k, 3) > .15); disc(4, 0, B.RUIN); disc(2, 1, B.DARK);
      for (let n = 0; n < 6; n++) { const a = n / 6 * 6.283, i = Math.round(Math.cos(a) * 6), k = Math.round(Math.sin(a) * 6), h = 3 + ((r() * 6) | 0); box(i, 0, k, 1, h, 1, B.RUIN); box(i, 2, k, 1, 1, 1, B.RUNE); if (h > 5) box(i - 1, h, k - 1, 3, 1, 3, B.RUIN); else box(i, h, k, 1, 1, 1, B.MOSS); }
    } else if (s.kind === 'spire') {
      const T = 13 + ((r() * 8) | 0);
      for (let j = -1; j < T; j++) { const q = 4.6 - j * .19, Q = Math.ceil(q); for (let i = -Q; i <= Q; i++) for (let k = -Q; k <= Q; k++) if (Math.hypot(i, k) <= q) set(x + i, y + j, z + k, j % 5 === 4 ? B.RUNE : B.DARK); }
      disc(8, -1, B.DARK, (i, k, d) => hash2(i, k, 3) > d / 10);
    } else { // nest: monsterläger
      disc(8, -1, B.DIRT, (i, k, d) => hash2(i, k, 3) > d / 11);
      for (let n = 0; n < 3; n++) { const a = n * 2.1 + r(), i = Math.round(Math.cos(a) * 7), k = Math.round(Math.sin(a) * 7); for (let j = 0; j < 4; j++) for (let u = j - 3; u <= 3 - j; u++) for (let v = j - 3; v <= 3 - j; v++) if (Math.abs(u) + Math.abs(v) >= 3 - j && !(v === 3 - j && !j)) box(i + u, j, k + v, 1, 1, 1, j === 3 ? B.TRUNK : n === 1 ? B.CLOTH : B.CANVAS); }
      box(0, 0, 0, 1, 5, 1, B.TRUNK); box(-1, 4, 0, 3, 1, 1, B.TRUNK); box(0, 5, 0, 1, 1, 1, B.SPOT);
    }
  }

  // De nya jättarnas platser, var och en med eget golv och egen ring
  arena3(s, set, box, disc) { // superjättarnas platser
    const { x, z } = s, y = s.y + 1, ring = (n, R, f, o = .28) => { for (let q = 0; q < n; q++) { const a = q / n * 6.283 + o; f(q, Math.round(Math.cos(a) * R), Math.round(Math.sin(a) * R), a); } }, bur = (a, b, c, R, h, t) => { for (let i = -R; i <= R; i++) for (let k = -R; k <= R; k++) if (Math.hypot(i, k) <= R + .2) for (let j = 0; j < h; j++) set(x + a + i, y + b + j, z + c + k, typeof t === 'function' ? t(i, j, k) : t); };
    if (s.boss === 'rosa') { // en hage med staket, hö och en lada
      disc(35, -1, B.GRASS); disc(35, -1, B.DIRT, (i, k, d) => hash2(i >> 2, k >> 2, 12) > .8 || Math.abs(d - 30) < 1.2 && hash2(i, k, 13) > .3); for (let q = 0; q < 240; q++) { const a = q / 240 * 6.283, i = Math.round(Math.cos(a) * 37), k = Math.round(Math.sin(a) * 37); if (Math.abs(i) < 5 && k > 0) continue; box(i, 1, k, 1, 1, 1, B.PLANK); box(i, 3, k, 1, 1, 1, B.PLANK); if (q % 8 < 2) box(i, -1, k, 1, 6, 1, B.TRUNK); }
      ring(9, 45, (q, i, k) => { if (k < -30 && Math.abs(i) < 24 || Math.abs(i) < 7 && k > 0) return; if (q % 3 === 2) { bur(i, 0, k, 2, 6, B.IRON); bur(i, 6, k, 1, 2, B.IRON); } else { box(i - 3, 0, k - 2, 6, 4, 4, B.STRAW); box(i - 2, 4, k - 1, 4, 3, 3, B.STRAW); } });
      box(-12, -1, -58, 25, 12, 13, B.ROOF); box(-11, 0, -57, 23, 11, 11, B.AIR); for (let j = 0; j < 9; j++) { box(-13 + j + (j >> 1), 11 + j, -59, 27 - 2 * (j + (j >> 1)), 1, 15, B.SNOW); if (27 - 2 * (j + (j >> 1)) > 3) box(-12 + j + (j >> 1), 11 + j, -58, 25 - 2 * (j + (j >> 1)), 1, 13, B.ROOF); } box(-4, 0, -46, 9, 8, 1, B.SNOW); box(-3, 0, -46, 7, 7, 1, B.DARK); box(-1, 13, -46, 3, 3, 1, B.GLOW);
    } else if (s.boss === 'doris') { // kaklat golv och grejer som är alldeles för stora
      disc(35, -1, B.SNOW); disc(35, -1, B.MINT, (i, k) => (((i + 300) / 5 | 0) + ((k + 300) / 5 | 0)) % 2 === 0); disc(35, -1, B.STONE, (i, k, d) => d > 33.6); ring(12, 41, (q, i, k) => { if (Math.abs(i) < 8 && k > 0) return; const t = q % 4; if (!t) { box(i, 0, k, 2, 19, 2, B.TRUNK); box(i - 3, 0, k - 1, 8, 5, 4, B.STRAW); box(i - 2, 5, k - 1, 6, 1, 4, B.ROOF); } else if (t === 1) { bur(i, 0, k, 4, 7, (a, b, c) => b && Math.hypot(a, c) < 3.3 ? b === 5 ? B.ICE : b < 5 ? B.ICE : B.AIR : B.IRON); } else if (t === 2) { bur(i, 0, k, 3, 10, (a, b) => b > 2 && b < 7 ? B.SNOW : [B.PINK, B.YEL, B.KORALL2][q % 3]); bur(i, 10, k, 1, 4, B.IRON); } else { box(i - 4, 0, k - 3, 8, 4, 6, B.YEL); box(i - 4, 4, k - 3, 8, 1, 6, B.MOSS); } });
    } else { // golvet är en urtavla
      disc(35, -1, B.SNOW); disc(35, -1, B.DARK, (i, k, d) => d > 32.6); disc(35, -1, B.YEL, (i, k, d) => Math.abs(d - 31.5) < .8 || d < 2.4); ring(12, 27, (q, i, k, a) => { const v = q % 3 === 0; box(i - 1, -1, k - 1, v ? 4 : 2, 1, v ? 4 : 2, v ? B.RUNE : B.DARK); }, 0); ring(60, 30, (q, i, k) => box(i, -1, k, 1, 1, 1, B.DARK), 0);
      ring(12, 41, (q, i, k) => { if (Math.abs(i) < 8 && k > 0) return; const h = 10 + (q % 3) * 3; box(i - 1, -1, k - 1, 3, h, 3, B.DARK); box(i - 1, 5, k - 1, 3, 1, 3, B.RUNE); if (q % 2) { bur(i, h - 1, k, 3, 2, B.YEL); bur(i, h + 1, k, 2, 2, B.YEL); box(i, h + 3, k, 1, 1, 1, B.GLOW); } else { bur(i, h - 1, k, 4, 1, B.YEL); for (let u = 0; u < 8; u++) { const b = u * .785; box(i + Math.round(Math.cos(b) * 5), h - 1, k + Math.round(Math.sin(b) * 5), 1, 1, 1, B.YEL); } } });
    }
    for (const [i, k] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) box(i, -1, 50 + k, 1, 1, 1, B.STONE); box(0, -1, 50, 1, 1, 1, B.GLOW); box(-3, 0, 49, 1, 1, 3, B.TRUNK); box(3, 0, 49, 1, 1, 3, B.TRUNK);
  }
  arena2(s, set, box, disc, bi, F, P1, P2) {
    const { x, z } = s, y = s.y + 1, ring = (n, R, f) => { for (let q = 0; q < n; q++) { const a = q / n * 6.283 + .28; f(q, Math.round(Math.cos(a) * R), Math.round(Math.sin(a) * R), a); } }, rund = (a, b, c, R, t) => { const Q = Math.ceil(R); for (let i = -Q; i <= Q; i++) for (let j = -Q; j <= Q; j++) for (let k = -Q; k <= Q; k++) if (Math.hypot(i, j, k) <= R + .1) set(x + a + i, y + b + j, z + c + k, typeof t === 'function' ? t(i, j, k) : t); };
    disc(35, -1, F, bi === 5 ? (i, k, d) => d > 32 || hash2(i >> 1, k >> 1, 12) > .55 : bi === 6 ? null : bi === 3 ? null : null); disc(35, -2, bi === 7 ? B.OBSID : bi === 8 ? B.CHOK : bi === 9 ? B.PARLA2 : B.STONE);
    if (bi === 5) { // näckrosor stora som bord
      disc(35, -1, B.SLY, (i, k, d) => (d < 31 && Math.hypot(((i + 200) % 13) - 6, ((k + 200) % 13) - 6) < 4.6)); ring(12, 39, (q, i, k) => { const h = 7 + (hash2(q, 1, 14) * 8 | 0); for (let j = -1; j < h; j++) box(i, j, k, j < 2 ? 2 : 1, 1, j < 2 ? 2 : 1, j % 5 === 4 ? B.LEAF2 : B.SLY); box(i, h, k, 1, 4, 1, B.CHOK); }); ring(5, 46, (q, i, k) => { rund(i, 1, k, 3.4, B.SLY); rund(i, 4, k, 1.6, B.PINK); });
    } else if (bi === 6) { // ett vrak i vattenbrynet och koraller runt om
      disc(35, -1, B.PLANK, (i, k, d) => Math.abs(d - 24) < 1 || d < 5); ring(13, 39, (q, i, k) => { const c = [B.KORALL, B.KORALL2, B.KORALL3][q % 3], h = 6 + (hash2(q, 1, 14) * 7 | 0); for (let j = -1; j < h; j++) box(i, j, k, 2, 1, 2, j === h - 1 ? B.SPOT : c); for (const [a, b] of [[2, 0], [-1, 1], [0, 2], [1, -1]]) box(i + a, h >> 1, k + b, 1, 2 + (h >> 2), 1, c); });
      for (let q = -11; q < 12; q++) { const w = Math.round(4 * Math.sqrt(1 - (q / 12.5) ** 2)); for (let j = -1; j < 5; j++) { box(-46 - w - (j >> 1), j, q, 1, 1, 1, B.TRUNK); box(-46 + w + (j >> 1), j, q, 1, 1, 1, hash2(q, j, 3) > .3 ? B.TRUNK : B.AIR); } box(-46 - w, 0, q, w * 2, 1, 1, B.PLANK); } box(-46, 0, 0, 1, 16, 1, B.TRUNK); box(-46, 12, -5, 1, 1, 11, B.TRUNK); for (let q = -4; q < 5; q++) if (hash2(q, 1, 4) > .3) box(-46, 6, q, 1, 6, 1, B.CANVAS);
    } else if (bi === 3) { // sandgropar och revben
      disc(35, -1, B.SAND); disc(35, -1, B.MESA, (i, k, d) => Math.abs(Math.sin(d * .55 + Math.atan2(k, i) * 2)) < .16); ring(9, 38, (q, i, k, a) => { for (let j = -1; j < 17; j++) { const u = j / 16, R = 38 + 5 * Math.sin(u * 2.6) - 12 * u * u; box(Math.round(Math.cos(a) * R), j, Math.round(Math.sin(a) * R), j < 9 ? 2 : 1, 1, j < 9 ? 2 : 1, B.BONE); } });
    } else if (bi === 7) { // öar av sten mellan lavarännor
      disc(35, -1, B.LAVA, (i, k, d) => d > 32.6 || d < 34 && d > 8 && Math.abs(Math.sin(Math.atan2(k, i) * 3)) < .055); disc(35, -1, B.DARK, (i, k, d) => Math.abs(d - 8) < .6 || Math.abs(d - 20) < .6); ring(10, 41, (q, i, k) => { const h = 9 + (hash2(q, 1, 14) * 9 | 0); for (let j = -1; j < h; j++) { const w = Math.max(1, 4 - (j * 4 / h | 0)); box(i - (w >> 1), j, k - (w >> 1), w, 1, w, j % 6 === 5 ? B.LAVA : B.OBSID); } box(i, h, k, 1, 2, 1, B.LAVA); }); for (const a of [-3, 3]) { box(a * 4 - 2, -1, -46, 5, 22, 5, B.OBSID); box(a * 4 - 1, 21, -45, 3, 1, 3, B.LAVA); box(a * 4, 4, -41, 1, 3, 1, B.LAVA); }
    } else if (bi === 8) { // en jättetårta
      disc(35, -1, B.PINK, (i, k, d) => (Math.floor(d / 4 + Math.atan2(k, i) / 6.283 * 2 + 9)) % 2 === 0); ring(12, 39, (q, i, k) => { const h = 8 + (q % 3) * 2; for (let j = -1; j < h; j++) box(i, j, k, 2, 1, 2, (j + q >> 1) & 1 ? B.POLKA : B.SOCKER); box(i, h, k, 2, 1, 2, B.GLOW); box(i, h + 1, k, 1, 1, 1, B.LAVA); }); ring(7, 48, (q, i, k) => rund(i, 2, k, 3.2 + (q % 3) * .6, [B.POLKA, B.MINT, B.KORALL2, B.PINK][q % 4]));
    } else { // Kulbanan: bara runda saker
      disc(35, -1, B.PARLA2, (i, k, d) => [6, 13, 20, 27].some(q => Math.abs(d - q) < .9)); disc(35, -1, B.RUNE, (i, k, d) => Math.abs(d - 34) < .8); ring(12, 40, (q, i, k) => rund(i, 2, k, 3.4, (a, b, c) => b === 0 ? B.RUNE : B.PARLA)); ring(6, 52, (q, i, k) => rund(i, 5, k, 6.2, (a, b, c) => (b + 9) % 4 === 0 ? B.PARLA2 : B.PARLA));
    }
    if (!s.wild) { for (const [i, k] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) box(i, -1, 50 + k, 1, 1, 1, B.STONE); box(0, -1, 50, 1, 1, 1, B.GLOW); box(-6, 0, 46, 13, 7, 9, B.AIR); box(-3, 0, 49, 1, 1, 3, B.TRUNK); box(3, 0, 49, 1, 1, 3, B.TRUNK); }
  }

  // Färg i ett klosshörn. Mjuk över avstånd, så stora ytor kan slås ihop utan att det syns.
  color(t, x, y, z, out, g) {
    let c;
    if (t === B.GRASS || t === B.LEAF || t === B.LEAF2) {
      const o = t === B.GRASS ? 0 : 6, i = this._bil(g, x, z, o), a = this.n2(x / 23 + 7, z / 23 + y * .05) * .5 + .5;
      const m = t === B.LEAF2 ? a * .5 + .5 : t === B.LEAF ? a * .7 : a;
      for (let k = 0; k < 3; k++) out[k] = lerp(i[k], i[k + 3], m);
      return out;
    }
    if (t === B.MESA) {
      const q = (y + 2 * this.n2(x / 40, z / 40)) * .42, f = q - Math.floor(q), k = hash2(Math.floor(q), 3, 17);
      out[0] = 226 + k * 26; out[1] = 108 + k * 62 + (f > .7 ? 10 : 0); out[2] = 62 + k * 40; return out;
    }
    if (t === B.PINE) { const k = clamp((y % 3) / 3, 0, 1); out[0] = 36 + k * 22; out[1] = 118 + k * 34; out[2] = 104 + k * 18; return out; }
    c = FIX[t] || FIX[B.STONE];
    const v = 1 + .09 * this.n2(x / 9 + y * .13, z / 9 - y * .17);
    out[0] = clamp(c[0] * v, 0, 255); out[1] = clamp(c[1] * v, 0, 255); out[2] = clamp(c[2] * v, 0, 255); return out;
  }
  // Rutnät med landskapsfärger för en yta (x0,z0) med n steg om st klossar
  colorGrid(x0, z0, st, n) {
    const a = new Float32Array((n + 1) * (n + 1) * 12);
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
      const w = this.biome(x0 + i * st, z0 + j * st), o = (i + j * (n + 1)) * 12;
      for (let b = 0; b < NB; b++) if (w[b] > 0) for (let k = 0; k < 3; k++) {
        a[o + k] += w[b] * PAL.grass[b][0][k]; a[o + 3 + k] += w[b] * PAL.grass[b][1][k];
        a[o + 6 + k] += w[b] * PAL.leaf[b][0][k]; a[o + 9 + k] += w[b] * PAL.leaf[b][1][k];
      }
    }
    return { a, x0, z0, st, n };
  }
  _bil(g, x, z, off) {
    const o = this._o || (this._o = new Float32Array(6)), n = g.n + 1;
    const fx = clamp((x - g.x0) / g.st, 0, g.n - .001), fz = clamp((z - g.z0) / g.st, 0, g.n - .001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j;
    const p = (i + j * n) * 12 + off, q = p + 12, r = p + n * 12, s = r + 12, a = g.a;
    for (let k = 0; k < 6; k++) o[k] = lerp(lerp(a[p + k], a[q + k], u), lerp(a[r + k], a[s + k], u), v);
    return o;
  }
}
