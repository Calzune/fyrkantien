// Grottorna: ritningen (vilka rum, dörrar och fällor) och hur de huggs ut ur berget.
// Bara matematik, så att arbetstrådarna och spelet alltid är överens om hur det ser ut.
import { B, hash2, rngFrom } from './world.js';
import { tvaPlan, tvaRum, BP } from './tvaplan.js';

export const GROTTOR = [
  { id: 'grotta1', n: 'Rotkällaren', x: 152, z: 142, b: 0, L: 4, skylt: ['Rotkällaren. Potatis till vänster, död till höger.', 'Någon har strukit över ”vänster”.'] },
  { id: 'grotta2', n: 'Honungsgraven', x: 356, z: 34, b: 1, L: 8, skylt: ['Honungsgraven. Torka av fötterna.', 'Nej, efteråt. Du kommer förstå.'] },
  { id: 'grotta3', n: 'Kylskåpet', x: -476, z: -64, b: 2, L: 14, skylt: ['Kylskåpet. Stäng dörren efter dig!', 'Ljuset slocknar INTE när du stänger. Vi har kollat.'] },
  { id: 'grotta4', n: 'Kungens sandlåda', x: 478, z: 88, b: 3, L: 12, skylt: ['Här vilar Farao Skramlotep. Han vilar dåligt.', 'Lämna spade och hink vid ingången.'] },
  { id: 'grotta5', n: 'Mögelkällaren', x: -30, z: 782, b: 4, L: 21, skylt: ['Mögelkällaren. Bäst före: ja.', 'Ät inget som blinkar.'] },
];
const G1 = [['Rot', 'Mull', 'Mask', 'Grävlings', 'Källar'], ['Vax', 'Honungs', 'Getinge', 'Bi', 'Kaka'], ['Frys', 'Is', 'Köld', 'Glass', 'Istapps'], ['Sand', 'Ben', 'Damm', 'Tegel', 'Mumie'], ['Mögel', 'Slem', 'Spor', 'Kletets', 'Murkel'],
  ['Göl', 'Klafs', 'Dy', 'Grod', 'Mygg'], ['Tång', 'Vrak', 'Korall', 'Krab', 'Snäck'], ['Glöd', 'Sot', 'Aska', 'Kol', 'Eld'], ['Socker', 'Kola', 'Karies', 'Pralin', 'Polka'], ['Boll', 'Klot', 'Rund', 'Kul', 'Bubbel']];
const G2 = ['hålan', 'kammaren', 'gropen', 'schaktet', 'gången', 'källaren', 'grytan', 'magen', 'labyrinten', 'gömman'];
const SK = [['Privat. Vi menar det.', 'Skrivet av någon som tydligen inte menade det tillräckligt.'], ['Välkommen in!', 'Skylten har tänder på baksidan.'], ['Se upp för trappan.', 'Det finns ingen trappa. Någon tog den.'], ['Här finns absolut ingen skatt.', 'Under med mindre text: ”sluta fråga”.'], ['Hittat: en stövel. Saknas: resten.', 'Någon har ritat en ledsen gubbe.'], ['Uthyres. Mörkt, fuktigt, många grannar.', 'Grannarna biter.']];
export const grottNamn = s => s.n || G1[s.b][s.seed % 5] + (s.tva ? 'tvillingarna' : G2[(s.seed >> 4) % (s.virr ? 10 : 6)]);
export const grottSkylt = s => s.skylt || SK[(s.seed >> 7) % SK.length];

export const RH = 7, BH = 11; // takhöjd i rum och bossal

// Hur många gånger varje grotta har rasat om. Varje ras ger en helt ny planlösning. Samma tal hos alla i rummet
let RAS = {};
export const setRas = m => { RAS = m || {}; };
export const rasad = s => s.virr ? 0 : RAS[s.id] || 0;

// Ritningen. Alla mått är i klossar från grottans mitt.
export function plan(s) {
  const n = rasad(s); if (s.pl && s.pl.n === n) return s.pl; const P = s.tva ? tvaRit(s) : s.virr ? virrPlan(s) : bergPlan(s, n); P.n = n; return s.pl = P;
}
// Grottorna i bergen: fyra gånger fyra rutor under kullen. Var härskarens sal hamnar, hur gångarna går och vad som väntar är olika i varje.
// Bygget är en slinga, en orm eller ett träd av rum. Nyckeln ligger långt från dörren och lönnrummet bakom en sprucken vägg.
const LITEN = ['strid', 'spikar', 'lava', 'horde'], BERG = ['strid', 'lava', 'spikar', 'kula', 'horde', 'gata', 'pil', 'mork', 'strid'];
function bergPlan(s, n) {
  const r = rngFrom(s.seed ^ 0x51ab7 ^ Math.imul(n, 0x3d4d51cb)); let P = null; for (let i = 0; i < 300 && !P; i++) P = bergForsok(s, n, r, i > 200); return P;
}
function bergForsok(s, n, r, enkel) {
  const y = bygge(s, r, (i, j) => i > -3 && i < 2 && j > -3 && j < 2, 8), { R, L, ruta, key, ny, gang, vaxa, blanda } = y, forsta = s.id === 'grotta1' && !n, ei = r() < .5 ? -1 : 0;
  const bi = -2 + (r() * 3 | 0), bj = -1 - (r() * 3 | 0) + 1, bc = [[bi, bj - 1], [bi + 1, bj - 1], [bi, bj], [bi + 1, bj]]; if (bc.some(([i, j]) => j < -2 || j > 1 || i === ei && j === 1)) return null;
  ny('A', 'start', [[ei, 1]], 0); ny('B', 'boss', bc, 2); let nr = 0; const vag = ['A'], ut = ['A'], vill = forsta ? 5 : enkel ? 4 : 5 + (r() * 4 | 0), orm = r();
  if (!forsta && !enkel && r() < .34) { const k = 'r' + nr++; if (vaxa(['A'], k, r() < .5 || s.L < 8 ? 'sal' : 'bro', 0, 1)) { ut.push(k); vag.push(k); } }
  for (let i = 0; i < 40 && nr < vill; i++) { const k = 'r' + nr, f = r() < orm ? [vag.at(-1)] : ut.filter(q => q !== 'A' || ut.length < 2); if (vaxa(f, k, '', 0)) { nr++; ut.push(k); vag.push(k); } else if (vaxa(ut, k, '', 0)) { nr++; ut.push(k); vag.push(k); } else break; }
  if (ut.length < 4) return null;
  const langt = fran => { const D = { [fran]: 0 }, K = [fran]; while (K.length) { const a = K.shift(); for (const l of L) { if (l.t) continue; const q = l.a === a ? l.b : l.b === a ? l.a : null; if (q && D[q] === undefined) { D[q] = D[a] + 1; K.push(q); } } } return D; }, dA = langt('A');
  // vilka rum ligger vägg i vägg med salen?
  const mot = []; for (const k of ut) if (k !== 'A') for (const [i, j] of R[k].c) for (const [a, b] of RD) if (ruta.get(key(i + a, j + b)) === 'B') mot.push([k, [i, j], [i + a, j + b]]); if (!mot.length) return null; blanda(mot); mot.sort((a, b) => dA[b[0]] - dA[a[0]]);
  const [dk, dc, db] = mot[0]; if (dA[dk] < 2) return null; gang(dk, 'B', dc, db, 'las'); R[dk].fore = 1; const kort = mot.filter(q => q[0] !== dk).at(-1); if (kort && dA[kort[0]] < dA[dk]) gang('B', kort[0], kort[2], kort[1], 'galler');
  const dD = langt(dk), stor = k => R[k].c.length > 1, sma = ut.filter(k => k !== 'A' && k !== dk && !stor(k)); if (sma.length < 2) return null;
  const grad = k => L.filter(l => (l.a === k || l.b === k) && !l.t).length, nk = blanda([...sma]).sort((a, b) => dD[b] + (grad(b) < 2 ? 1.5 : 0) - dD[a] - (grad(a) < 2 ? 1.5 : 0))[0]; if (dA[nk] < 2 && !enkel) return null; R[nk].t = 'nyckel';
  if (!vaxa(blanda(ut.filter(k => k !== 'A')), 'S', 'skatt', 3, 0, 'spricka')) return null;
  // en eld att vila vid, helst strax före salen
  const el = sma.filter(k => k !== nk); if (!vaxa([dk], 'V', 'vila', 0)) { const v = r() < .4 && !stor(dk) ? dk : el.sort((a, b) => dD[a] - dD[b])[0]; if (!v) return null; R[v].t = 'vila'; }
  const kvar = ut.filter(k => !R[k].t), bruk = blanda(forsta ? [...LITEN] : [...BERG]); if (!kvar.length) return null; if (!forsta && !enkel) { if (r() < .4) bruk.splice(1, 0, blanda(['vald', 'kalla', 'kopman'])[0]); if (s.L > 9 || n) bruk.splice(r() * 3 | 0, 0, 'mastare'); }
  const former = () => { for (const k in R) if (['strid', 'horde', 'gata', 'nyckel', 'mastare', 'kalla', 'start'].includes(R[k].t) && !stor(k) && r() < .7) R[k].form = R[k].t === 'gata' ? 2 : 1 + (r() * 3 | 0); };
  const fr = L.find(l => l.a === 'A' || l.b === 'A'), f1 = fr.a === 'A' ? fr.b : fr.a; if (!R[f1].t) { R[f1].t = 'strid'; kvar.splice(kvar.indexOf(f1), 1); const i = bruk.indexOf('strid'); if (i >= 0) bruk.splice(i, 1); } kvar.forEach((k, i) => { R[k].t = bruk[i % bruk.length]; });
  // några genvägar, så att det går att springa runt
  for (const k of ut) for (const [i, j] of R[k].c) for (const [a, b] of [[1, 0], [0, 1]]) { const q = ruta.get(key(i + a, j + b)); if (!q || q === k || !ut.includes(q) || [k, q].includes(nk) || L.some(l => l.a === k && l.b === q || l.a === q && l.b === k)) continue; if (r() < .34) gang(k, q, [i, j], [i + a, j + b]); }
  former(); return { m: 1, R, L, inx: R.A.x, rum: Object.values(R), regel: n && r() < .5 ? ['guld', 'stor', 'smal', 'mast'][r() * 4 | 0] : null };
}
// Virrhålen: rummen växer ut på en ruta i taget, så ingen håla blir den andra lik.
// Först en väg från A till väktaren M (inte i de små), sedan vidare till den låsta salen B. Nyckel, eld och annat hamnar på sidorna.
const tvaRit = s => { const r = rngFrom(s.seed ^ 0x7a31b); return tvaPlan(s, () => bygge(s, r, () => true, 0), r); };
export const REGLER = {
  guld: ['Guldfeber', 'Monstren tappar dubbelt så mycket mynt'], stor: ['Storvuxet', 'Allt som bor här är större, segare och värt mer'], smal: ['Smällnatt', 'Monstren smäller när de faller. Kliv undan!'],
  brad: ['Bråttom', 'Fäll härskaren inom åtta minuter så får du en extra kista'], mast: ['Mästerklass', 'Många mästare, och mer i kistorna'], kraft: ['Kraftkällan', 'Dina krafter laddar dubbelt så fort här inne'], latt: ['Lätt som luft', 'Du hoppar mycket högre här inne'],
};
const RD = [[1, 0], [-1, 0], [0, 1], [0, -1]], C = 16;
// Verktygen som båda sorterna byggs med: rum på ett rutnät och gångar mellan dem
function bygge(s, r, inom, off) {
  const R = {}, L = [], ruta = new Map(), key = (i, j) => i * 100 + j, fri = (i, j) => inom(i, j) && !ruta.has(key(i, j)), blanda = l => { for (let i = l.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0, t = l[i]; l[i] = l[j]; l[j] = t; } return l; };
  const ny = (k, t, c, zon) => { let x = 0, z = 0; for (const [i, j] of c) { x += i * C / c.length; z += j * C / c.length; } x += off; z += off; R[k] = { k, x, z, t, h: c.length > 1 ? 14 : 6, c, zon }; for (const [i, j] of c) ruta.set(key(i, j), k); return R[k]; };
  const gang = (a, b, ca, cb, t, bit) => { const ax = ca[0] === cb[0] ? 1 : 0, l = { a, b, x: (ca[0] + cb[0]) * C / 2 + off, z: (ca[1] + cb[1]) * C / 2 + off, ax, t }; if (bit) l.bit = bit; L.push(l); if (R[b].kors === undefined) R[b].kors = ax ? 0 : 1; return l; };
  // Ett nytt rum intill ett av rummen i listan. nog: dra helst bort från mitten
  const vaxa = (fran, k, t, zon, big, d, bit) => {
    const M = []; for (const f of fran) for (const [i, j] of R[f].c) for (const [a, b] of RD) { const I = i + a, J = j + b; if (!fri(I, J)) continue; if (!big) { M.push([f, [i, j], [I, J], [[I, J]]]); continue; } for (const [u, v] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) { const c = [[I + u, J + v], [I + u + 1, J + v], [I + u, J + v + 1], [I + u + 1, J + v + 1]]; if (c.every(q => fri(...q))) M.push([f, [i, j], [I, J], c]); } }
    if (!M.length) return null; const [f, ca, cb, c] = M[s.rak ? 0 : r() * M.length | 0]; const q = ny(k, t, c, zon); gang(f, k, ca, cb, d, bit); return q;
  };
  return { R, L, ruta, key, ny, gang, vaxa, blanda };
}
function virrPlan(s) {
  const r0 = rngFrom(s.seed ^ 0x2f6e1); let P = null; for (let n = 0; n < 80 && !P; n++) P = virrForsok(s, r0); return P || virrForsok({ ...s, stor: 0, rak: 1 }, r0);
}
function virrForsok(s, r) {
  const { R, L, ruta, key, ny, gang, vaxa, blanda } = bygge(s, r, (i, j) => Math.abs(i) < 7 && Math.abs(j) < 7, 0), stor = s.stor;
  const pool = blanda(['strid', 'lava', 'spikar', 'kula', 'horde', 'gata', 'pil', 'mork', 'mastare']); let pi = 0, nr = 0; const nasta = () => { const t = pool[pi++ % pool.length]; if (pi % pool.length === 0) blanda(pool); return t; };
  ny('A', 'start', [[0, 5]], 0); const Z = [['A'], []]; let sist = 'A';
  const steg = (n, z, big) => { for (let i = 0; i < n; i++) { const k = 'r' + nr++, st = big === i; if (!vaxa([sist], k, st ? r() < .5 ? 'sal' : 'bro' : nasta(), z, st)) return false; Z[z].push(k); sist = k; } return true; };
  if (!steg(stor ? 2 + (stor > 1) + (r() * 2 | 0) : 2 + (r() * 2 | 0), 0, stor > 1 ? 1 : -1)) return null;
  if (stor) { if (!vaxa([sist], 'M', 'boss', 0, 1)) return null; Z[0].push('M'); sist = 'M'; const k = 'r' + nr++; if (!vaxa(['M'], k, nasta(), 1, 0, 'galler', 16)) return null; Z[1].push(k); sist = k; if (!steg(1 + (stor > 1) + (r() * 2 | 0), 1, stor === 1 && r() < .6 ? 0 : -1)) return null; }
  const z = stor ? 1 : 0; if (!vaxa([sist], 'B', 'boss', 2, 1, 'las')) return null; R[sist].fore = 1;
  // nyckeln längst in på en sidoväg
  const sida = k => k !== 'A' && k !== 'M'; let kf = Z[stor && r() < .4 ? 0 : z].filter(k => k !== sist && k !== 'M'); if (!kf.length) kf = [sist]; if (stor) { const k = 'r' + nr++; if (vaxa(kf, k, nasta(), R[kf[0]].zon)) kf = [k]; } if (!vaxa(kf, 'N', 'nyckel', R[kf[0]].zon)) return null;
  if (!vaxa([sist], 'V', 'vila', z) && !vaxa(Z[z].filter(sida), 'V', 'vila', z)) return null;
  const extra = blanda(['vald', 'kalla', 'kopman', nasta(), 'vald']).slice(0, 1 + stor + (r() * 2 | 0)); for (const t of extra) { const q = Z[stor ? r() * 2 | 0 : 0].filter(sida); if (q.length) vaxa(q, 'r' + nr++, t, R[q[0]].zon); }
  const bitar = [8, 32, 64]; for (let i = 0; i < 1 + (stor > 1) + (r() < .3); i++) vaxa(Object.keys(R).filter(k => k !== 'A' && k !== 'B' && k !== 'M' && R[k].t !== 'skatt'), 'S' + i, 'skatt', 3, 0, 'spricka', bitar[i]);
  // några genvägar mellan rum i samma del
  for (const k in R) for (const [i, j] of R[k].c) for (const [a, b] of [[1, 0], [0, 1]]) { const q = ruta.get(key(i + a, j + b)); if (!q || q === k || R[q].zon !== R[k].zon || R[k].zon > 1 || [k, q].some(v => v === 'M' || v === 'N' || v === 'A' || R[v].t === 'bro') || L.some(l => l.a === k && l.b === q || l.a === q && l.b === k)) continue; if (r() < .3) gang(k, q, [i, j], [i + a, j + b]); }
  return { m: 1, R, L, mid: (s.b + 1 + (r() * 9 | 0)) % 10, inx: R.A.x, rum: Object.values(R), regel: r() < .8 ? Object.keys(REGLER)[r() * 7 | 0] : null };
}
export const kors = r => !!r.kors;
// Vilket rum en punkt ligger i (världens mått)
export function rumI(s, x, z) { const P = plan(s), a = x - s.x - .5, b = z - s.z - .5; for (const r of P.rum) if (Math.abs(a - r.x) <= r.h + .6 && Math.abs(b - r.z) <= r.h + .6) return r; return null; }

let TM = null;
const tema = () => TM || (TM = [
  { w: [B.STONE, B.MOSS, B.TRUNK, B.STONE], g: [B.DIRT, B.PATH, B.MOSS], p: B.TRUNK, l: B.GLOW, liq: B.GOO, hang: B.TRUNK, gold: B.CAP },
  { w: [B.YEL, B.STRAW, B.YEL, B.TRUNK], g: [B.SAND, B.STRAW, B.PATH], p: B.TRUNK, l: B.HONEY, liq: B.HONEY, hang: B.HONEY, gold: B.YEL },
  { w: [B.ICE, B.SNOW, B.ICE, B.STONE], g: [B.SNOW, B.ICE, B.SNOW], p: B.ICE, l: B.RUNE, liq: B.LAVA, hang: B.ICE, gold: B.RUNE },
  { w: [B.MESA, B.BRICK, B.BRICK, B.SAND], g: [B.SAND, B.BRICK, B.SAND], p: B.BONE, l: B.GLOW, liq: B.LAVA, hang: B.BONE, gold: B.YEL },
  { w: [B.DARK, B.DARK, B.MOSS, B.PINK], g: [B.DARK, B.MOSS, B.DARK], p: B.STEM, l: B.RUNE, liq: B.GOO, hang: B.PINK, gold: B.CAP },
  { w: [B.MOSS, B.DIRT, B.MOSS, B.SLY], g: [B.DIRT, B.MOSS, B.DIRT], p: B.TRUNK, l: B.GLOW, liq: B.GOO, hang: B.SLY, gold: B.YEL },
  { w: [B.SAND, B.KORALL3, B.SAND, B.KORALL], g: [B.SAND, B.SAND, B.PARLA2], p: B.KORALL2, l: B.RUNE, liq: B.RUNE, hang: B.KORALL, gold: B.SPOT },
  { w: [B.OBSID, B.ASH, B.OBSID, B.STONE], g: [B.ASH, B.OBSID, B.ASH], p: B.OBSID, l: B.LAVA, liq: B.LAVA, hang: B.OBSID, gold: B.BRICK },
  { w: [B.CHOK, B.PINK, B.CHOK, B.CHOK], g: [B.CHOK, B.PINK, B.STRAW], p: B.POLKA, l: B.GLOW, liq: B.HONEY, hang: B.MINT, gold: B.SOCKER },
  { w: [B.PARLA2, B.PARLA2, B.PARLA2, B.PARLA], g: [B.PARLA2, B.PARLA2, B.PARLA], p: B.PARLA, l: B.RUNE, liq: B.RUNE, hang: B.PARLA, gold: B.IRON },
]);

// Hugger ut grottan. set(x,y,z,kloss) i världens mått, y = golvets första luftkloss.
// Rummens form: 1 rund, 2 avhuggna hörn, 3 kors. Sant där berget står kvar
const hugget = (f, i, k) => f === 1 ? i * i + k * k > 45 : f === 2 ? i + k > 9 : Math.min(i, k) > 3;
export function hugg(s, set, y, far) {
  const P = plan(s), T = tema()[s.b], X = s.x, Z = s.z, b0 = s.b, h2 = (a, b, c = 0) => hash2(X + a, Z + b, c);
  const box = (a, b, c, w, h, d, t) => { for (let j = 0; j < h; j++) for (let k = 0; k < d; k++) for (let i = 0; i < w; i++) set(X + a + i, y + b + j, Z + c + k, t); };
  const vagg = (i, j, k) => b0 === 1 ? ((j + ((i + k) >> 1 & 1)) % 3 === 0 ? B.TRUNK : B.YEL) : b0 === 3 ? (j === 3 ? B.YEL : (j * 7 + i + k) % 5 === 0 ? B.SAND : B.BRICK) : T.w[(h2(i >> 1, k + j * 13, 3) * 4) | 0];
  const golv = (i, k) => T.g[(h2(i >> 1, k >> 1, 4) * 3) | 0], ex = P.inx;
  if (!far) {
    const nara = (x, z, w) => !set.nara || set.nara(X + x, Z + z, w), rum = P.rum.filter(r => nara(r.x, r.z, r.h + 2));
    for (const r of rum) { // skal, luft och golv
      const h = r.h, H = r.h > 6 ? BH : RH, w = h + 1;
      for (let k = -w; k <= w; k++) for (let i = -w; i <= w; i++) {
        const e = r.form && Math.abs(i) <= h && Math.abs(k) <= h && hugget(r.form, Math.abs(i), Math.abs(k)) ? w : Math.max(Math.abs(i), Math.abs(k)), a = r.x + i, c = r.z + k, rough = h2(a, c, 5), top = H - (e >= h ? 1 + (rough * 2.5 | 0) : e === h - 1 && rough > .6 ? 1 : 0);
        for (let j = -2; j <= H + 1; j++) set(X + a, y + j, Z + c, e === w ? (j < 0 ? B.STONE : vagg(a, j, c)) : j < -1 ? B.STONE : j === -1 ? golv(a, c) : j < top ? B.AIR : vagg(a, j, c));
        if (e < h && e > 1 && rough < .045) { const L = 1 + (rough * 60 | 0); for (let j = 0; j < Math.min(L, H - 4); j++) set(X + a, y + H - 1 - j, Z + c, T.hang); } // hänger från taket
      }
      if (!r.form) for (const [i, k] of [[-h, -h], [h, -h], [-h, h], [h, h]]) for (let j = 0; j < H; j++) set(X + r.x + i, y + j, Z + r.z + k, T.p);
      const lm = r.t === 'mork' ? [] : r.h > 6 ? [[-h, -7], [-h, 7], [h, -7], [h, 7], [-7, -h], [7, -h], [-7, h], [7, h]] : r.t === 'start' || r.t === 'vila' ? [[-h, -3], [h, 3], [-h, 3], [h, -3]] : [[-h, -4], [h, 4], [4, -h], [-4, h]];
      for (const [i, k] of lm) { box(r.x + i, 2, r.z + k, 1, 1, 1, T.p); box(r.x + i, 3, r.z + k, 1, 1, 1, T.l); }
    }
    for (const l of P.L) if (nara(l.x, l.z, 4)) { // gångar genom väggarna
      if (l.t === 'fonster') { for (let q = -1; q <= 1; q++) for (let u = -2; u <= 2; u++) for (let j = 1; j < 4; j++) set(X + l.x + (l.ax ? u : q), y + j, Z + l.z + (l.ax ? q : u), B.AIR); continue; }
      for (let q = -2; q <= 2; q++) for (let u = -2; u <= 2; u++) { const a = l.x + (l.ax ? u : q), c = l.z + (l.ax ? q : u); for (let j = -1; j < 5; j++) set(X + a, y + j, Z + c, j < 0 ? (l.t === 'las' ? T.gold : golv(a, c)) : j < 4 || Math.abs(u) < 2 ? B.AIR : vagg(a, j, c)); }
    }
    for (const r of rum) {
      const bx = (i, j, k, w, h, d, t) => box(r.x + i, j, r.z + k, w, h, d, t);
      if (r.typ || r.t === 'tstart' || r.t === 'mote') tvaRum(r, bx, T, (a, b, c) => h2(r.x + a, r.z + b, c), RH);
      else if (r.t === 'lava') {
        for (let k = -5; k <= 5; k++) for (let i = -5; i <= 5; i++) { bx(i, -1, k, 1, 1, 1, B.AIR); bx(i, -2, k, 1, 1, 1, T.liq); }
        for (const [i, k] of [[-1, -1], [-4, -1], [3, -1], [-1, -4], [-1, 3], [-5, 4], [4, -5], [-5, -5], [4, 4]]) bx(i, -2, k, 2, 2, 2, vagg(i, 1, k));
      } else if (r.t === 'spikar') { for (const k of [-5, -2, 1, 4]) kors(r) ? bx(k, -1, -5, 2, 1, 11, B.DARK) : bx(-5, -1, k, 11, 1, 2, B.DARK); }
      else if (r.t === 'kula') { for (const k of [-4, 3]) kors(r) ? bx(k, -1, -6, 2, 1, 13, B.DARK) : bx(-6, -1, k, 13, 1, 2, B.DARK); }
      else if (r.t === 'pil') { for (const k of [-4, -1, 2, 5]) for (const q of [-6, 6]) { if (kors(r)) { bx(k, 0, q, 1, 3, 1, T.w[0]); bx(k, 1, q, 1, 1, 1, B.DARK); bx(k, -1, -5, 1, 1, 11, T.gold); } else { bx(q, 0, k, 1, 3, 1, T.w[0]); bx(q, 1, k, 1, 1, 1, B.DARK); bx(-5, -1, k, 11, 1, 1, T.gold); } } }
      else if (r.t === 'mork') { for (const [i, k] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) { bx(i, 0, k, 1, 1 + (h2(r.x + i, r.z + k, 8) * 3 | 0), 1, T.p); bx(i, 0, k + 1, 1, 1, 1, B.BONE); } }
      else if (r.t === 'mastare') { for (let k = -4; k <= 4; k++) for (let i = -4; i <= 4; i++) if (Math.max(Math.abs(i), Math.abs(k)) === 4 || Math.abs(i) === Math.abs(k)) bx(i, -1, k, 1, 1, 1, T.gold); }
      else if (r.t === 'vald') { bx(-4, -1, -1, 9, 1, 3, T.gold); for (const i of [-3, 0, 3]) bx(i, -1, 0, 1, 1, 1, T.l); }
      else if (r.t === 'kalla') { for (let k = -3; k <= 3; k++) for (let i = -3; i <= 3; i++) { const d = Math.hypot(i, k); if (d < 3.4) bx(i, d < 2.3 ? -1 : 0, k, 1, 1, 1, d < 2.3 ? T.liq : T.p); } bx(0, -1, 0, 1, 3, 1, T.p); bx(0, 2, 0, 1, 1, 1, T.l); }
      else if (r.t === 'kopman') { bx(-3, 0, -3, 7, 1, 1, B.PLANK); bx(-4, 0, -5, 1, 4, 1, B.TRUNK); bx(4, 0, -5, 1, 4, 1, B.TRUNK); for (let i = -4; i <= 4; i++) bx(i, 4, -5, 1, 1, 3, i & 1 ? B.CLOTH : B.CANVAS); bx(-5, 0, 3, 2, 2, 2, B.PLANK); bx(4, 0, 4, 1, 1, 1, B.GLOW); }
      else if (r.t === 'sal') { for (let k = -13; k <= 13; k++) for (let i = -13; i <= 13; i++) { const d = Math.hypot(i, k); if (Math.abs(d - 9) < .6 || (d < 9 && (i === 0 || k === 0))) bx(i, -1, k, 1, 1, 1, T.gold); } for (const [i, k] of [[-10, -4], [9, 4], [-4, 9], [4, -10]]) { bx(i, 0, k, 2, 3 + (h2(i, k, 6) * 5 | 0), 2, T.p); } }
      else if (r.t === 'bro') {
        for (let k = -14; k <= 14; k++) for (let i = -14; i <= 14; i++) { bx(i, -1, k, 1, 1, 1, B.AIR); bx(i, -2, k, 1, 1, 1, T.liq); }
        for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const yt = Math.max(Math.abs(a), Math.abs(b)); if (yt === 1 && a && b && h2(r.x + a, r.z + b, 14) < .55 || yt === 2 && a && b && Math.abs(a) !== Math.abs(b) && h2(r.x + a, r.z + b, 15) < .3) continue; const w = yt ? 3 : 5; bx(a * 6 - (w >> 1), -2, b * 6 - (w >> 1), w, 2, w, vagg(a, 1, b)); }
        for (const l of P.L) if (l.a === r.k || l.b === r.k) { const i = l.x - r.x, k = l.z - r.z; l.ax ? bx(i - 2, -2, k < 0 ? -14 : 12, 5, 2, 3, golv(i, k)) : bx(i < 0 ? -14 : 12, -2, k - 2, 3, 2, 5, golv(i, k)); }
      }
      else if (r.t === 'gata') { for (const [i, k] of [[-4, -4], [4, -4], [4, 4], [-4, 4]]) bx(i, -1, k, 1, 1, 1, B.IRON); bx(-1, -1, -1, 3, 1, 3, T.gold); }
      else if (r.t === 'nyckel') { bx(-2, -1, -2, 5, 1, 5, T.gold); }
      else if (r.t === 'vila') { for (const [i, k] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) bx(i, -1, k, 1, 1, 1, B.STONE); bx(0, -1, 0, 1, 1, 1, B.GLOW); bx(-3, 0, -1, 1, 1, 3, B.TRUNK); bx(3, 0, -1, 1, 1, 3, B.TRUNK); bx(4, 0, 4, 2, 2, 2, B.PLANK); bx(-5, 0, 4, 2, 1, 2, B.CANVAS); }
      else if (r.t === 'skatt') { for (let k = -5; k <= 5; k++) for (let i = -5; i <= 5; i++) if (h2(r.x + i, r.z + k, 9) > .62 && Math.abs(i) + Math.abs(k) > 3) bx(i, 0, k, 1, h2(i, k, 10) > .8 ? 2 : 1, 1, B.YEL); }
      else if (r.t === 'strid') { bx(-3, 0, -3, 1, 2, 1, T.p); bx(3, 0, 3, 1, 3, 1, T.p); }
      else if (r.t === 'horde') { for (let n = 0; n < 7; n++) { const i = -4 + (h2(n, 1, 11) * 9 | 0), k = -4 + (h2(n, 2, 11) * 9 | 0); if (Math.abs(i) > 2 && Math.abs(k) > 2) bx(i, 0, k, 1, 1, 1, B.BONE); } }
      else if (r.t === 'boss') {
        for (let k = -13; k <= 13; k++) for (let i = -13; i <= 13; i++) { const d = Math.hypot(i, k); if (Math.abs(d - 11) < .6 || Math.abs(d - 4) < .6) bx(i, -1, k, 1, 1, 1, T.gold); }
        for (const [i, k] of [[-10, -10], [9, -10], [-10, 9], [9, 9]]) { bx(i, 0, k, 2, 8, 2, T.p); bx(i, 5, k, 2, 1, 2, T.l); bx(i - 1, 0, k - 1, 4, 1, 4, B.STONE); }
        bx(-3, 0, -14, 7, 1, 3, T.gold); bx(-2, 1, -14, 5, 1, 2, T.gold); bx(-2, 2, -14, 1, 5, 1, T.p); bx(2, 2, -14, 1, 5, 1, T.p); bx(-1, 6, -14, 3, 2, 1, T.l); if (s.tva) for (const [i, k] of BP) { bx(i - 1, -1, k - 1, 3, 1, 3, T.gold); bx(i, -1, k, 1, 1, 1, T.p); }
      }
    }
  }
  if (s.virr) return;
  // Ingången: en port i bergssidan och en väg in till första rummet
  if (!far) box(ex - 2, -1, 30, 5, 1, 34, B.PATH), box(ex - 2, 0, 30, 5, 5, 18, B.AIR);
  for (let k = 47; k < 64; k++) { const w = 3 + ((k - 46) / 5 | 0); box(ex - w, 0, k, w * 2 + 1, 13, 1, B.AIR); }
  box(ex - 6, 0, 45, 4, 8, 3, T.w[0]); box(ex + 3, 0, 45, 4, 8, 3, T.w[0]); box(ex - 6, 5, 45, 13, 4, 3, b0 === 3 ? B.BRICK : T.w[1]); box(ex - 4, 9, 45, 9, 1, 3, T.p); box(ex - 1, 6, 48, 3, 2, 1, T.gold);
  for (const q of [-5, 5]) { box(ex + q, 0, 48, 1, 3, 1, T.p); box(ex + q, 3, 48, 1, 1, 1, T.l); box(ex + q, 0, 56, 1, 2, 1, T.p); box(ex + q, 2, 56, 1, 1, 1, T.l); }
  if (!far) for (const k of [34, 40]) { box(ex - 3, 2, k, 1, 1, 1, T.l); box(ex + 3, 2, k + 3, 1, 1, 1, T.l); }
}
