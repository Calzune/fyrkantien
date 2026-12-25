// Nya monster: figurer, siffror och knep. Blandas in i Game och läggs till bland figurerna.
import { MODELS, propGeo, Actor } from './models.js';
import { Vox, shadeC, cached } from './vox.js';
import { hash2, ARENOR } from './world.js';
import { play } from './audio.js';
const rnd = Math.random, PI = Math.PI;

export const FAROR = {
  surrfia: { name: 'Surrfia', hp: .6, dmg: .75, sp: 5.2, r: .45, h: 1.1, range: 8, wind: .55, rec: 1.25, xp: .9, poise: .8, charge: 1, fly: 1.7, col: '#ffd23c' },
  knallfro: { name: 'Knallfrö', hp: .5, dmg: 1.6, sp: 5.3, r: .45, h: 1.1, range: 1.9, wind: .75, rec: 1, xp: .9, poise: 1, bang: 3.1, col: '#e0503c' },
  frusling: { name: 'Frusling', hp: .9, dmg: .8, sp: 3.4, r: .5, h: 1.7, range: 14, keep: 7, wind: .8, rec: 1.8, xp: 1.2, poise: 1, ranged: 1, cast: 1, fly: .45, col: '#a8e4ff' },
  stickling: { name: 'Stickling', hp: 1.6, dmg: 1.1, sp: 2.6, r: .6, h: 2, range: 3.4, wind: .95, rec: 1.6, xp: 1.5, poise: 3, slam: 3.4, mitt: 1, gom: 1, col: '#5a9a48' },
  skuggvarg: { name: 'Skuggvarg', hp: .85, dmg: .95, sp: 6, r: .5, h: 1.2, range: 6.5, wind: .5, rec: 1.4, xp: 1.1, poise: 1, charge: 1, hopp: 6, col: '#3a3f58' },
  skramlare: { name: 'Skramlare', hp: .85, dmg: 1.05, sp: 3.9, r: .45, h: 1.8, range: 2, wind: .62, rec: 1, xp: 1.1, poise: 1, dubbel: 1, col: '#e8dec4' },
  bitkista: { name: 'Bitkista', hp: 3, dmg: 1.5, sp: 4.6, r: .7, h: 1.3, range: 2.2, wind: .55, rec: 1.1, xp: 4, poise: 4, elite: 1, studs: 1, col: '#a5733f' },
  slemkub: { name: 'Slemkub', hp: 1.25, dmg: .9, sp: 3.6, r: .62, h: 1.2, range: 2, wind: .6, rec: 1.1, xp: 1, poise: 1.5, dela: 1, studs: 1, col: '#8fdc46' },
};
export const NATT = ['skuggvarg', 'skuggvarg', 'skuggvarg', 'skramlare', 'skramlare', 'myggling', 'blackis', 'askande', 'pepparkaka', 'bubblan'];
// Vilka som bor i vilken grotta: vanliga, sedan tåliga
export const HALFOLK = [['kottjon', 'skivling', 'surrfia', 'slemkub'], ['surrfia', 'knallfro', 'hornbagge', 'surrfia'], ['frusling', 'skuggvarg', 'kottjon', 'frusling'], ['skramlare', 'knallfro', 'skramlare', 'hornbagge'], ['slemkub', 'skivling', 'knallfro', 'skramlare'],
  ['klafsgroda', 'myggling', 'klafsgroda', 'gyttjegubbe'], ['nypkrabba', 'blasfisk', 'nypkrabba', 'blackis'], ['glodhund', 'askande', 'glodhund', 'askande'], ['pepparkaka', 'gelebit', 'karamellburk', 'pepparkaka'], ['trillan', 'slipare', 'bubblan', 'trillan']];

Object.assign(MODELS, {
  surrfia(t, dr) {
    const s = .075, b = cached('fa1', () => { const v = new Vox(11, 11, 17); v.ball(5.5, 5.5, 8.5, 5.4, 5.2, 8.6, '#ffd23c', .1); for (const z of [3, 7, 11]) for (let y = 0; y < 11; y++) for (let x = 0; x < 11; x++) for (let q = 0; q < 2; q++) if (v.get(x, y, z + q) >= 0) v.set(x, y, z + q, '#2b2226'); v.box(5, 5, 0, 1, 1, 1, '#f6efe0'); return v.geo(s, 5.5, 5, 8); });
    const h = cached('fa2', () => { const v = new Vox(9, 12, 7); v.box(0, 0, 0, 9, 7, 6, '#2b2226', .08); v.box(0, 2, 5, 3, 3, 2, '#e8404a'); v.box(6, 2, 5, 3, 3, 2, '#e8404a'); v.set(1, 4, 6, '#ffffff').set(7, 4, 6, '#ffffff'); v.box(2, 7, 4, 1, 4, 1, '#2b2226'); v.box(6, 7, 4, 1, 4, 1, '#2b2226'); v.set(2, 11, 4, '#ffd23c').set(6, 11, 4, '#ffd23c'); return v.geo(s, 4.5, 3, 0); });
    const w = cached('fa3', () => { const v = new Vox(12, 1, 8); v.box(0, 0, 1, 11, 1, 6, '#eaf8ff', .04); v.box(3, 0, 0, 8, 1, 8, '#eaf8ff', .04); return v.geo(s, 0, 0, 4); });
    const a = new Actor([['torso', b, 0, .5, 0], ['head', h, 0, 1 * s, 8 * s, 'torso'], ['wL', w, 3 * s, 4.5 * s, 1 * s, 'torso'], ['wR', w, -3 * s, 4.5 * s, 1 * s, 'torso']]); a.p.wR.rotation.y = PI; a.kind = 'fly'; a.top = 1.2; return a;
  },
  knallfro() { // frö med stubin och bråttom
    const s = .075, b = cached('fb1', () => { const v = new Vox(12, 17, 12); v.ball(6, 6, 6, 5.8, 6, 5.8, '#c23a34', .12); v.box(4, 11, 4, 4, 2, 4, '#5f9a48'); v.box(5, 13, 5, 1, 3, 1, '#8a6a48'); v.box(5, 15, 5, 2, 2, 2, '#ffe27a'); v.box(2, 6, 10, 2, 3, 2, '#fff6dc'); v.box(8, 6, 10, 2, 3, 2, '#fff6dc'); v.box(3, 6, 11, 1, 2, 1, '#241a18').box(8, 6, 11, 1, 2, 1, '#241a18'); v.box(4, 3, 10, 4, 1, 2, '#3a1714'); v.glow('#ffe27a'); return v.geo(s, 6, 0, 6); });
    const arm = cached('fb2', () => new Vox(2, 5, 2).box(0, 0, 0, 2, 5, 2, '#5f9a48').geo(s, 1, 4, 1)), leg = cached('fb3', () => new Vox(3, 4, 5).box(1, 1, 1, 1, 3, 1, '#5f9a48').box(0, 0, 0, 3, 1, 5, '#4a7a38').geo(s, 1.5, 4, 2));
    const a = new Actor([['legR', leg, -2.4 * s, 4 * s, 0], ['legL', leg, 2.4 * s, 4 * s, 0], ['torso', b, 0, 3.4 * s, 0], ['armR', arm, -6 * s, 6 * s, 0, 'torso'], ['armL', arm, 6 * s, 6 * s, 0, 'torso']]); a.kind = 'biped'; a.top = 1.5; return a;
  },
  frusling() { // istapp med dålig dag
    const s = .08, b = cached('fc1', () => { const v = new Vox(13, 18, 11); for (let j = 0; j < 18; j++) { const w = Math.min(6, 1 + j * .55) - (j > 14 ? (j - 14) : 0); for (let z = 0; z < 11; z++) for (let x = 0; x < 13; x++) if (Math.abs(x - 6) + Math.abs(z - 5) * 1.1 < w + 1) v.set(x, j, z, shadeC(j > 13 ? '#ffffff' : '#9fd8f4', 1 + (hash2(x + j, z, 4) - .5) * .16)); } v.box(3, 10, 8, 2, 3, 2, '#17324a'); v.box(8, 10, 8, 2, 3, 2, '#17324a'); v.set(4, 12, 9, '#ffffff').set(9, 12, 9, '#ffffff'); v.box(5, 8, 8, 3, 1, 2, '#17324a'); v.box(2, 14, 8, 3, 1, 2, '#e8f8ff'); v.box(8, 14, 8, 3, 1, 2, '#e8f8ff'); return v.geo(s, 6.5, 0, 5.5); });
    const q = cached('fc2', () => { const v = new Vox(4, 7, 4); v.box(1, 0, 1, 2, 7, 2, '#d8f4ff'); v.box(0, 2, 0, 4, 3, 4, '#8fd0f0', .1); v.glow('#d8f4ff'); return v.geo(s, 2, 3, 2); });
    const a = new Actor([['torso', b, 0, .15, 0], ['armR', q, -8.4 * s, 9 * s, 1 * s, 'torso'], ['armL', q, 8.4 * s, 9 * s, 1 * s, 'torso']]); a.kind = 'fly'; a.top = 1.7; return a;
  },
  stickling() { // låtsas vara en kaktus
    const s = .09, g = '#4f8f42', b = cached('fd1', () => { const v = new Vox(11, 19, 11); for (let j = 0; j < 18; j++) { const R = j > 15 ? 4 - (j - 15) : 4.8; for (let z = 0; z < 11; z++) for (let x = 0; x < 11; x++) { const d = Math.hypot(x - 5, z - 5); if (d < R) v.set(x, j, z, (x + z) % 3 === 0 ? '#3f7a38' : g); if (d < R + 1 && d >= R && hash2(x + j * 3, z, 7) > .86) v.set(x, j, z, '#f4ecc8'); } } v.box(2, 11, 9, 2, 2, 2, '#fff6dc'); v.box(7, 11, 9, 2, 2, 2, '#fff6dc'); v.set(3, 11, 10, '#1d2028').set(7, 11, 10, '#1d2028'); v.box(1, 13, 9, 3, 1, 2, '#2f5f2c'); v.box(7, 13, 9, 3, 1, 2, '#2f5f2c'); v.box(4, 8, 9, 3, 1, 2, '#1f3f20'); v.box(4, 17, 4, 3, 2, 3, '#ff7ab0'); return v.geo(s, 5.5, 0, 5.5); });
    const arm = cached('fd2', () => { const v = new Vox(4, 9, 4); v.box(0, 0, 0, 4, 8, 4, g, .1); v.box(1, 8, 1, 2, 1, 2, '#ff7ab0'); return v.geo(s, 2, 8, 2); }), leg = cached('fd3', () => new Vox(3, 2, 4).box(0, 0, 0, 3, 2, 4, '#3f7a38').geo(s, 1.5, 2, 1.5));
    const a = new Actor([['legR', leg, -2.2 * s, 2 * s, 0], ['legL', leg, 2.2 * s, 2 * s, 0], ['torso', b, 0, 1.6 * s, 0], ['armR', arm, -6.4 * s, 12 * s, 0, 'torso'], ['armL', arm, 6.4 * s, 10 * s, 0, 'torso']]); a.kind = 'biped'; a.top = 2; return a;
  },
  skuggvarg() {
    const s = .075, c = '#3a3f58', d = '#262a40', b = cached('fe1', () => { const v = new Vox(10, 11, 20); v.box(1, 1, 0, 8, 8, 12, c, .14); v.box(0, 1, 9, 10, 10, 10, c, .14); v.box(3, 9, 0, 4, 2, 18, d, .1); return v.geo(s, 5, 0, 10); });
    const h = cached('fe2', () => { const v = new Vox(11, 14, 15); v.box(1, 0, 0, 9, 8, 8, c, .12); v.box(3, 0, 8, 5, 4, 6, d, .08); v.box(4, 3, 13, 3, 2, 1, '#14161f'); v.box(3, 0, 13, 1, 1, 1, '#ffffff').box(7, 0, 13, 1, 1, 1, '#ffffff'); v.box(2, 5, 8, 2, 1, 1, '#ff5a4a').box(7, 5, 8, 2, 1, 1, '#ff5a4a'); v.box(1, 8, 2, 3, 5, 2, d); v.box(7, 8, 2, 3, 5, 2, d); v.glow('#ff5a4a'); return v.geo(s, 5.5, 3, 1); });
    const t = cached('fe3', () => new Vox(4, 4, 13).box(0, 0, 0, 4, 4, 13, d, .14).geo(s, 2, 2, 12)), l = cached('fe4', () => new Vox(3, 9, 4).box(0, 0, 0, 3, 9, 3, d, .1).box(0, 0, 0, 3, 2, 4, c).geo(s, 1.5, 9, 1.5));
    const a = new Actor([['torso', b, 0, 8 * s, 0], ['head', h, 0, 7 * s, 9.5 * s, 'torso'], ['tail', t, 0, 7 * s, -9 * s, 'torso'], ['fr', l, -3.2 * s, 9 * s, 6 * s], ['fl', l, 3.2 * s, 9 * s, 6 * s], ['br', l, -3 * s, 9 * s, -7 * s], ['bl', l, 3 * s, 9 * s, -7 * s]]); a.kind = 'quad'; a.top = 1.5; return a;
  },
  skramlare() { // skelett som inte ger sig på första försöket
    const s = .08, w = '#ece2c8', d = '#cbbd9a', b = cached('ff1', () => { const v = new Vox(8, 10, 5); v.box(3, 0, 1, 2, 10, 2, d); for (const y of [3, 5, 7]) v.box(0, y, 0, 8, 1, 5, w); for (const y of [3, 5, 7]) v.box(1, y, 1, 6, 1, 3, null).box(3, y, 1, 2, 1, 2, d); v.box(1, 0, 1, 6, 2, 3, w); v.box(0, 9, 1, 8, 1, 3, w); return v.geo(s, 4, 0, 2.5); });
    const h = cached('ff2', () => { const v = new Vox(9, 9, 9); v.box(0, 2, 0, 9, 7, 8, w, .05); v.box(1, 0, 1, 7, 2, 7, w); v.box(1, 4, 7, 3, 3, 1, '#241a1e').box(5, 4, 7, 3, 3, 1, '#241a1e'); v.box(2, 5, 7, 1, 1, 1, '#8ff0ff').box(6, 5, 7, 1, 1, 1, '#8ff0ff'); v.box(4, 3, 7, 1, 1, 1, '#241a1e'); for (let i = 1; i < 8; i += 2) v.box(i, 0, 7, 1, 1, 1, '#241a1e'); v.glow('#8ff0ff'); return v.geo(s, 4.5, 0, 4); });
    const arm = cached('ff3', () => new Vox(2, 9, 2).box(0, 0, 0, 2, 9, 2, w, .08).geo(s, 1, 8.4, 1)), leg = cached('ff4', () => new Vox(3, 8, 4).box(0, 1, 1, 2, 7, 2, w, .08).box(0, 0, 0, 3, 1, 4, d).geo(s, 1, 8, 2));
    const k = cached('ff5', () => { const v = new Vox(4, 14, 4); v.box(1, 0, 1, 2, 10, 2, d, .1); v.box(0, 9, 0, 4, 4, 4, w, .1); v.box(1, 13, 1, 2, 1, 2, w); return v.geo(s, 2, 2, 2); });
    const a = new Actor([['legR', leg, -2 * s, 8 * s, 0], ['legL', leg, 2 * s, 8 * s, 0], ['torso', b, 0, 8 * s, 0], ['head', h, 0, 10 * s, 0, 'torso'], ['armR', arm, -5 * s, 9 * s, 0, 'torso'], ['armL', arm, 5 * s, 9 * s, 0, 'torso'], ['weapon', k, 0, -8 * s, .5 * s, 'armR']]); a.kind = 'biped'; a.top = 2.1; return a;
  },
  bitkista(t, r = 2) { // ser ut som en kista, tills den gör det inte
    const s = .09, c = ['#a5733f', '#6fae4c', '#4f8fd8', '#a45ad0', '#f0a63c'][r], b = cached('fg1' + r, () => { const v = new Vox(14, 8, 10); v.box(0, 0, 0, 14, 7, 10, '#a5733f', .08); for (const x of [0, 6, 13]) v.box(x, 0, 0, x === 6 ? 2 : 1, 7, 10, c); v.box(1, 3, 1, 12, 4, 8, '#5a1f28'); for (let i = 1; i < 13; i += 2) v.box(i, 7, 9, 1, 1, 1, '#fff6dc'); v.box(5, 4, 5, 4, 2, 5, '#e85a6a'); return v.geo(s, 7, 0, 5); });
    const l = cached('fg2' + r, () => { const v = new Vox(14, 6, 10); v.box(0, 2, 0, 14, 3, 10, '#b98248', .08); v.box(1, 5, 1, 12, 1, 8, '#b98248', .08); for (const x of [0, 6, 13]) v.box(x, 2, 0, x === 6 ? 2 : 1, 3, 10, c); for (let i = 0; i < 14; i += 2) v.box(i, 1, 9, 1, 1, 1, '#fff6dc'); v.box(2, 3, 9, 3, 2, 1, '#fff27a').box(9, 3, 9, 3, 2, 1, '#fff27a'); v.box(3, 3, 9, 1, 2, 1, '#1d1a22').box(10, 3, 9, 1, 2, 1, '#1d1a22'); v.glow('#fff27a'); return v.geo(s, 7, 2, 0); });
    const a = new Actor([['torso', b, 0, 0, 0], ['head', l, 0, 7 * s, -5 * s, 'torso']]); a.kind = 'klump'; a.kaft = 1; a.top = 1.4; return a;
  },
  slemkub(t = 4) {
    const c = ['#8fdc46', '#ffc23c', '#8fd8f4', '#e8885a', '#c07af0'][t] || '#8fdc46', s = .085, b = cached('fh' + t, () => { const v = new Vox(14, 13, 14); v.box(0, 0, 0, 14, 12, 14, c, .1); v.box(1, 12, 1, 12, 1, 12, shadeC(c, 1.12), .08); for (const x of [0, 13]) for (const z of [0, 13]) v.box(x, 0, z, 1, 12, 1, null); v.box(3, 5, 13, 2, 4, 1, '#1d2028').box(9, 5, 13, 2, 4, 1, '#1d2028'); v.set(3, 8, 13, '#ffffff').set(9, 8, 13, '#ffffff'); v.box(5, 3, 13, 4, 1, 1, '#1d2028'); v.box(2, 9, 0, 3, 2, 1, shadeC(c, .7)); v.box(9, 4, 0, 2, 2, 1, shadeC(c, .7)); return v.geo(s, 7, 0, 7); });
    const a = new Actor([['torso', b, 0, 0, 0]]); a.kind = 'klump'; a.top = 1.4; return a;
  },
  // Grottornas herrar
  storkotten() { const a = MODELS.kottjon(), k = cached('m1', () => { const v = new Vox(13, 9, 13); for (let i = 0; i < 12; i++) { const n = i / 12 * 6.283, x = 6 + Math.cos(n) * 5, z = 6 + Math.sin(n) * 5; v.box(x, 0, z, 2, 3 + (i & 1) * 4, 2, i & 1 ? '#6fae4c' : '#4f8a38'); } return v.geo(.08, 6.5, 0, 6.5); }), m = cached('m2', () => { const v = new Vox(11, 3, 2); v.box(0, 1, 0, 5, 2, 2, '#5f9a48'); v.box(6, 1, 0, 5, 2, 2, '#5f9a48'); v.box(0, 0, 0, 2, 1, 2, '#5f9a48'); v.box(9, 0, 0, 2, 1, 2, '#5f9a48'); return v.geo(.08, 5.5, 1, 0); }); a.add('krona', k, 0, 16 * .08, 0, 'torso'); a.add('must', m, 0, 6 * .08, 6.6 * .08, 'torso'); a.root.scale.setScalar(3); a.top = 5.8; a.heavy = 1; return a; },
  drottning() { const a = MODELS.surrfia(), k = cached('m3', () => { const v = new Vox(9, 5, 7); v.box(0, 0, 0, 9, 2, 7, '#ffcf3c'); v.box(1, 0, 1, 7, 2, 5, null); for (const [x, z] of [[0, 0], [8, 0], [0, 6], [8, 6], [4, 6], [4, 0]]) v.box(x, 2, z, 1, 2, 1, '#ffcf3c').box(x, 4, z, 1, 1, 1, '#e8404a'); v.glow('#e8404a'); return v.geo(.075, 4.5, 0, 3); }); a.add('krona', k, 0, 4 * .075, 2.6 * .075, 'head'); a.root.scale.setScalar(3.4); a.top = 4.6; return a; },
  overkylare() { // ett kylskåp som har fått nog av att stå med dörren öppen
    const s = .2, b = cached('m4', () => { const v = new Vox(15, 26, 12); v.box(1, 0, 1, 13, 25, 9, '#dfe9f2', .04); v.box(1, 15, 10, 13, 10, 1, '#f4f9fd', .03); v.box(1, 1, 10, 13, 13, 1, '#f4f9fd', .03); v.box(12, 17, 11, 1, 6, 1, '#7d8ea4'); v.box(12, 5, 11, 1, 6, 1, '#7d8ea4'); v.box(3, 19, 11, 3, 2, 1, '#8ff0ff').box(8, 19, 11, 3, 2, 1, '#8ff0ff'); v.box(3, 22, 11, 4, 1, 1, '#5b6a80').box(8, 21, 11, 3, 1, 1, '#5b6a80'); v.box(4, 16, 11, 6, 1, 1, '#5b6a80'); v.box(3, 9, 11, 3, 3, 1, '#ffe27a').box(7, 7, 11, 3, 2, 1, '#ff9ab0'); for (let i = 1; i < 14; i++) { const l = 1 + hash2(i, 3, 5) * 4 | 0; v.box(i, 25 - 0, 1, 1, 1, 9, '#ffffff'); v.box(i, 15 - l, 11, 1, l, 1, i % 3 ? '#bfe8fb' : '#ffffff'); } v.glow('#8ff0ff'); return v.geo(s, 7.5, 0, 5.5); });
    const arm = cached('m5', () => { const v = new Vox(7, 16, 7); v.box(2, 6, 2, 3, 10, 3, '#8fc8ea', .12); v.box(0, 0, 0, 7, 7, 7, '#a8dcf6', .14); v.box(1, 0, 6, 1, 2, 1, '#ffffff'); return v.geo(s, 3.5, 15, 3.5); }), leg = cached('m6', () => new Vox(5, 4, 7).box(0, 0, 0, 5, 4, 7, '#5b6a80', .08).geo(s, 2.5, 4, 3));
    const a = new Actor([['legR', leg, -3.4 * s, 4 * s, 0], ['legL', leg, 3.4 * s, 4 * s, 0], ['torso', b, 0, 3.6 * s, 0], ['armR', arm, -9.6 * s, 19 * s, 0, 'torso'], ['armL', arm, 9.6 * s, 19 * s, 0, 'torso']]); a.kind = 'biped'; a.heavy = 1; a.top = 6; return a;
  },
  farao() { const a = MODELS.skramlare(), k = cached('m7', () => { const v = new Vox(13, 14, 11); v.box(1, 6, 0, 11, 7, 9, '#3f6fd0'); for (let y = 6; y < 13; y += 2) v.box(1, y, 0, 11, 1, 9, '#ffcf3c'); v.box(2, 6, 1, 9, 6, 9, null); v.box(0, 0, 0, 3, 10, 4, '#3f6fd0').box(10, 0, 0, 3, 10, 4, '#3f6fd0'); for (let y = 0; y < 10; y += 2) v.box(0, y, 0, 3, 1, 4, '#ffcf3c').box(10, y, 0, 3, 1, 4, '#ffcf3c'); v.box(5, 11, 8, 3, 3, 2, '#ffcf3c').box(6, 13, 9, 1, 1, 2, '#e8404a'); return v.geo(.08, 6.5, 3, 4); }), c = cached('m8', () => { const v = new Vox(5, 20, 2); v.box(1, 0, 0, 1, 18, 2, '#ffcf3c'); for (let y = 1; y < 18; y += 4) v.box(1, y, 0, 1, 2, 2, '#3f6fd0'); v.box(1, 18, 0, 3, 1, 2, '#ffcf3c').box(4, 15, 0, 1, 4, 2, '#ffcf3c'); return v.geo(.08, 1.5, 6, 1); }); a.add('krona', k, 0, 0, 0, 'head'); a.swap('weapon', c); a.root.scale.setScalar(2.5); a.top = 5.6; a.heavy = 1; return a; },
  mogel() { const a = MODELS.skivling(4), g = cached('m9', () => { const v = new Vox(11, 4, 2); v.box(0, 0, 0, 5, 4, 1, '#3a3230').box(6, 0, 0, 5, 4, 1, '#3a3230').box(5, 2, 0, 1, 1, 1, '#3a3230'); v.box(1, 1, 0, 3, 2, 1, '#cfffe0').box(7, 1, 0, 3, 2, 1, '#cfffe0'); v.glow('#cfffe0'); return v.geo(.085, 5.5, 0, 0); }), r = cached('m10', () => { const v = new Vox(11, 6, 10); v.box(0, 0, 0, 11, 6, 9, '#f4f6f8', .03); v.box(1, 0, 1, 9, 6, 7, null); v.box(4, 0, 8, 3, 6, 1, null); v.box(1, 3, 9, 2, 2, 1, '#5aa9f2'); return v.geo(.085, 5.5, 0, 4.4); }), f = cached('m11', () => { const v = new Vox(5, 8, 5); v.ball(2.5, 2.4, 2.5, 2.5, 2.4, 2.5, '#8fe03c'); v.box(2, 4, 2, 1, 3, 1, '#e4f8ff'); v.box(1, 7, 1, 3, 1, 3, '#a5733f'); v.glow('#8fe03c'); return v.geo(.085, 2.5, 6, 2.5); }); a.add('glas', g, 0, 4 * .085, 4.4 * .085, 'torso'); a.add('rock', r, 0, 0, 0, 'torso'); a.add('flaska', f, 0, -5 * .085, 1 * .085, 'armR'); a.root.scale.setScalar(2.9); a.top = 4.8; a.heavy = 1; return a; },
});

export const Faror = {
  // Ett knep när monstret slår till. Sant = klart, inget vanligt slag
  knep(e, d) {
    const T = e.T, p = this.p, j = this.jag;
    if (T.bang) { this.small(e); return true; }
    if (T.cast) { const x = p.x + p.vx * .35, z = p.z + p.vz * .35, y = this.t.floor(x, p.y + 1, z); play('frys', .1); this.tell(0, x, y, z, 2.5, 2.5, 0, .85, () => { this.fx(5, x, y + .1, z, 2.7, '#9fe4ff', .9); this.burst(x, y + .4, z, 14, '#d8f6ff', 5, { e: 1, s: .2 }); play('kross', .1); if (Math.hypot(j.x - x, j.z - z) < 2.6 && Math.abs(j.y - y) < 2) { if (this.hurt(e.dm, e) !== 'dodge') j.kall = 2; } }, { own: e }); return true; }
    if (T.hopp) e.vy = T.hopp;
    return false;
  },
  small(e) { // Knallfröet smäller. Skadar alla, även andra monster
    if (e.smallt) return; e.smallt = 1; const { x, y, z } = e, R = e.T.bang * (e.mast ? 1.4 : 1), dm = this.eDmg(e.L) * e.T.dmg, L = e.L; if (!e.dead) { e.hp = 0; this.kill(e); }
    this.tell(0, x, this.t.floor(x, y + .5, z), z, R, R, 0, .32, () => { if (e.fj) this.boomFx(x, y, z, R, '#ff8a3c'); else this.boom(x, y, z, R, 1.6, '#ff8a3c', { n: 26, hit: { burn: 1 } }); const p = this.p; if (Math.hypot(p.x - x, p.z - z) < R + .2 && Math.abs(p.y - y) < 3) this.hurt(dm, null, { L }); });
  },
  // Gift, eld eller kyla på den som blev träffad
  smitt(e) { const p = this.p, k = e.T.smitt; if (k === 'is') { p.kall = 1.6; this.burst(p.x, p.y + 1, p.z, 8, e.T.col, 3); } else p.etter = { t: 2.6, n: .6, d: this.eDmg(e.L) * .13, L: e.L, col: k === 'eld' ? '#ff8a3c' : undefined }; },
  lavaMark(p, dt) { // öppen lava: man bränner sig men hinner hoppa därifrån
    if (this.riding || p.inv > 1.2) return; p.lavT = (p.lavT || 0) - dt; if (rnd() < dt * 24) this.burst(p.x, p.y + .2, p.z, 1, '#ff8a3c', 3, { e: 1 }); if (p.lavT > 0) return; p.lavT = .55; if (!this.s.sett.lava) { this.s.sett.lava = 1; this.hud.toast('Lava är varmt. Hoppa över eller spring fort.'); }
    const h = Math.max(1, Math.round(this.st.hp * .07)); p.hp -= h; p.combat = Math.max(p.combat, 2); play('hurt'); this.hud.num(p.x, p.y + 2.3, p.z, h, 'me'); this.hud.hurt(); p.vy = Math.max(p.vy, 7); p.ground = false; if (p.hp <= 0) { p.hp = 1; this.hurt(9999, null, { fall: 0, tyst: 1, zon: 1 }); }
  },
  // Sant = monstret var inte riktigt färdigt
  dor(e) {
    const T = e.T; if (T.dubbel && !e.rest && !e.mini && !(e.burn > 0) && !e.add) { if (this.nat && !e.fj) this.natUt(['hog', e.nid]); e.rest = 1; e.hog = 2.6; e.hp = 1; e.st = 'chase'; e.t = 0; play('kross'); this.burst(e.x, e.y + .8, e.z, 14, T.col, 5); this.hud.num(e.x, e.y + e.h, e.z, e.type === 'pepparkaka' ? 'Smulor!' : 'Skrammel!', 'perf'); return true; }
    if (T.bang && !e.smallt) { const q = e; this.later(.01, () => this.small(q)); }
    if (T.dela && !e.del) { const { x, y, z, L, b } = e; this.later(.15, () => { for (const k of [-1, 1]) { const q = this.spawn(e.type, x + k * .9, z + k * .3, L, { b, y, sc: .62, del: 1, noDe: e.noDe, st: 'chase', agro: 1, rum: e.rum }); q.max = q.hp = q.max * .38; q.r *= .65; q.h *= .65; q.dmk = .7; q.vy = 6; q.kx = k * 7; } play('plopp'); }); }
    return false;
  },
  hogTick(e, dt) { // en hög ben som strax reser sig igen
    e.hog -= dt; const r = e.a.root, u = e.hog; e.as.wind = 0; e.as.speed = 0; e.vx = e.vz = e.kx = e.kz = 0; e.vy -= 27 * dt; this.move(e, dt); r.position.set(e.x, e.y, e.z); r.scale.y = u > .5 ? .22 : 1 - .78 * u / .5; r.rotation.z = u > .5 ? Math.sin(this.time * 30) * (u < 1 ? .08 : 0) : 0; if (u <= 0) { r.scale.y = r.scale.x; r.rotation.z = 0; e.hp = e.max * .5; e.hog = 0; play('wind'); this.hud.num(e.x, e.y + e.h, e.z, 'Igen!', 'alert'); }
  },
};
