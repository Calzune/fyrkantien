// Föremål: namn, värden och egenskaper. Allt du hittar behåller sitt värde överallt.
import { UNIKA, UNIK, SETS, SETC, KTAK, STEN, HALMAX, VAXP } from './unika.js';
import { FORM2 } from './vapen2.js';
import { FORM3 } from './vapen3.js';
import { tradStats } from './trad.js';
export const SLOTS = ['vapen', 'hjalm', 'rustning', 'handskar', 'skor', 'amulett'];
export const SLOT_NAME = { vapen: 'Vapen', hjalm: 'Huvud', rustning: 'Kropp', handskar: 'Händer', skor: 'Fötter', amulett: 'Hals' };
export const RAR = ['Vanlig', 'Ovanlig', 'Sällsynt', 'Episk', 'Legendarisk', 'Urgammal'];
export const RARC = ['#e9edf2', '#7fd45a', '#5aa9f2', '#c07af0', '#ffb13c', '#ff5f6a'];
export const colOf = it => it.set ? SETC : RARC[it.r], rarName = it => it.set ? 'Uppsättning' : RAR[it.r];
const MUL = [1, 1.16, 1.36, 1.62, 1.98, 2.35];
export const KIND = { krigare: 'svard', jagare: 'bage', magiker: 'stav', skurk: 'dolk', nekro: 'lie', uppfinnare: 'bossa', skald: 'luta', druid: 'gren', munk: 'nave', paladin: 'hammare', warlock: 'orb' };
export const KIND2 = { krigare: 'spjut', jagare: 'bumer', magiker: 'bok', skurk: 'kastkniv', nekro: 'lykta', uppfinnare: 'skift', skald: 'trumma', druid: 'slunga', munk: 'bostav', paladin: 'skold', warlock: 'piska' }; // varje klass andra vapensort
export const kanVapen = (cls, k) => k === KIND[cls] || k === KIND2[cls];
export const CLASS = {
  krigare: { name: 'Krigare', desc: 'Tål mest. Slår i breda svep och hoppar rakt in i bråket.', hp: 1.3, s1: 'Virvel', s2: 'Jättehopp', cd: 7, m: 30 },
  jagare: { name: 'Jägare', desc: 'Skjuter på håll. Lägger fällor och håller avståndet.', hp: 1, s1: 'Pilregn', s2: 'Fälla', cd: 8, m: 30 },
  magiker: { name: 'Magiker', desc: 'Kastar eld och läker med vatten. Skör men farlig.', hp: .9, s1: 'Meteor', s2: 'Källsprång', cd: 10, m: 35 },
  skurk: { name: 'Skurk', desc: 'Snabbast. Dyker upp bakom ryggen och försvinner i rök.', hp: 1, s1: 'Skuggsteg', s2: 'Rökbomb', cd: 10, m: 25 },
  nekro: { name: 'Nekromantiker', desc: 'Väcker skelett som slåss åt dig och skördar själar med lien.', hp: 1, s1: 'Väck skelett', s2: 'Själaskörd', cd: 9, m: 35 },
  uppfinnare: { name: 'Uppfinnare', desc: 'Skjuter bultar, bygger kanontorn och flyger iväg med en smäll.', hp: 1.05, s1: 'Kanontorn', s2: 'Raketskutt', cd: 8, m: 35 },
  skald: { name: 'Skald', desc: 'Spelar så att monstren blir yra och kompisarna slår hårdare.', hp: 1.05, s1: 'Kampsång', s2: 'Vaggvisa', cd: 10, m: 35 },
  druid: { name: 'Druid', desc: 'Blir varg, björn eller örn på riktigt. Resten sköter rötterna.', hp: 1.1, s1: 'Vargskepnad', s2: 'Snärjande rötter', cd: 8, m: 35 },
  munk: { name: 'Munk', desc: 'Snabbast händer i Fyrkantien. Slår, sparkar och andas lugnt.', hp: 1.08, s1: 'Hundra slag', s2: 'Drakspark', cd: 7, m: 30 },
  paladin: { name: 'Paladin', desc: 'Slår med hammare av ljus, blockerar med skölden och håller kompisarna på benen.', hp: 1.22, s1: 'Heliga hammare', s2: 'Handpåläggning', cd: 9, m: 35 },
  warlock: { name: 'Warlock', desc: 'Kastar förbannelser, eld och elaka ord. Demonerna gör grovjobbet.', hp: 1, s1: 'Frambesvärj', s2: 'Förbannelse', cd: 9, m: 35 },
};
// Vapnens grundformer, samma ordning som i vapen.js
export const FORM = { svard: ['svärd', 'långsvärd', 'sågsvärd', 'bredsvärd', 'yxa', 'slägga'], bage: ['kortbåge', 'båge', 'jaktbåge', 'hornbåge', 'långbåge', 'vingbåge'], stav: ['stav', 'vandringsstav', 'gaffelstav', 'månstav', 'lyktstav', 'kristallstav'], dolk: ['knivar', 'dolkar', 'krokknivar', 'klor', 'sicklar', 'sågknivar'], lie: ['lie', 'slåtterlie', 'månlie', 'bredlie', 'dubbellie', 'taggig lie'], bossa: ['bultbössa', 'långbössa', 'dubbelbössa', 'trattbössa', 'ångbössa', 'kugghjulsbössa'], luta: ['ukulele', 'luta', 'banjo', 'mandolin', 'elgitarr', 'stjärngitarr'], ...FORM2, ...FORM3 };
export const AN = {
  hjalm: ['grytlock', 'huva', 'vakthuva', 'riddarhuva', 'kungalock', 'urhjälm'], rustning: ['lapptäcksväst', 'lädertunika', 'ringbrynja', 'paradrustning', 'runskrud', 'urskal'],
  handskar: ['grytlappar', 'ridhandskar', 'järnnävar', 'guldgrepp', 'runhänder', 'urnävar'], skor: ['tofflor', 'vandrarkängor', 'järnskor', 'dansskor', 'runstövlar', 'urstövlar'], amulett: ['kapsyl på snöre', 'lyckosten', 'månbricka', 'solbricka', 'drakögon', 'urstenar'],
};
const DULL = ['Skramlande', 'Knarrande', 'Darrande', 'Sviktande', 'Luktande', 'Gnisslande', 'Rostande', 'Slokande'];
const rnd = n => Math.random() * n | 0, rr = (a, b) => a + rnd(b - a + 1);
// text, värde(nivå, sällsynthet), var den kan sitta, ord före, ord efter
const VP = ['vapen'], ALLA = null; // ALLA: får sitta var som helst
export const AFF = {
  eld: ['Eld % · sätter eld på monster', (L, r) => rr(2, 3) + r, VP, 'Brinnande', 'eld'], is: ['Is % · kyler, och fryser till slut', (L, r) => rr(2, 3) + r, VP, 'Isande', 'frost'], blixt: ['Blixt % · hoppar mellan monster', (L, r) => rr(2, 3) + r, VP, 'Blixtrande', 'åska'], gift: ['Gift % · starkare för varje träff', (L, r) => rr(2, 3) + r, VP, 'Giftdrypande', 'etter'],
  atkp: ['+% % skada', (L, r) => rr(4, 7) + r * 2, ['vapen', 'amulett', 'handskar'], 'Rasande', 'ilska'], snabb: ['+% % attackfart', (L, r) => rr(4, 6) + r * 2, ['vapen', 'handskar'], 'Ilande', 'brådska'], krit: ['+% % kritisk träff', (L, r) => rr(3, 5) + r, ALLA, 'Glittrande', 'tur'], kritd: ['+% % skada vid kritisk träff', (L, r) => rr(12, 20) + r * 6, ['vapen', 'amulett', 'hjalm'], 'Klyvande', 'bett'],
  livstjuv: ['Suger tillbaka % % av skadan som liv', (L, r) => rr(2, 4) + (r >> 1), ['vapen', 'amulett', 'handskar'], 'Törstande', 'törst'], mana: ['+% % mana per träff', (L, r) => rr(12, 22) + r * 4, ALLA, 'Sprakande', 'gnista'], jatte: ['+% % skada mot jättar och mästare', (L, r) => rr(8, 14) + r * 3, ['vapen', 'amulett'], 'Utmanande', 'mod'], kd: ['Förmågorna laddar % % snabbare', (L, r) => rr(6, 10) + r * 2, ['hjalm', 'amulett', 'handskar'], 'Tickande', 'takt'],
  liv: ['+% liv', L => 8 + L * 5 + rnd(6), ['hjalm', 'rustning', 'handskar', 'skor', 'amulett'], 'Bultande', 'hjärta'], skydd: ['+% % skydd', (L, r) => rr(8, 14) + r * 3, ['hjalm', 'rustning', 'skor'], 'Skyddande', 'pansar'], taggar: ['Den som slår dig får % % tillbaka', () => 20 + rnd(31), ['rustning', 'hjalm'], 'Stickande', 'taggar'],
  fart: ['+% % springfart', (L, r) => rr(5, 9) + r, ['skor'], 'Skuttande', 'fart'], flyg: ['Flyger % % längre', () => 15 + rnd(21), ['skor', 'rustning'], 'Svävande', 'vingar'], rulle: ['Kullerbyttan kostar % % mindre ork', () => 15 + rnd(26), ['skor'], 'Rullande', 'rull'],
  rav: ['Följeslagaren biter % % hårdare', () => 25 + rnd(51), ['handskar', 'amulett', 'rustning'], 'Morrande', 'päls'], guld: ['+% % mynt', (L, r) => rr(10, 20) + r * 4, ['skor', 'handskar', 'amulett'], 'Klirrande', 'klirr'], tur: ['+% % chans till fina byten', (L, r) => rr(5, 9) + r * 2, ['hjalm', 'amulett', 'skor'], 'Letande', 'näsa'],
};
const LOOKA = ['lappar', 'skinn', 'jarn', 'guld', 'runa', 'ur'], EL = ['eld', 'is', 'blixt', 'gift'];
let uid = Date.now() % 1e9; const cap = s => s[0].toUpperCase() + s.slice(1);
// Sällsynthet: som i de flesta ARPG. Oturen räknas, så att det alltid kommer något fint till slut.
export function rollR(s, luck = 1) {
  const q = Math.random() / (luck * (1 + (s ? s._tur || 0 : 0) / 100)), pity = s ? Math.max(0, (s.otur || 0) - 14) * .0036 : 0;
  const r = q < .0011 + pity * .06 ? 5 : q < .0095 + pity ? 4 : q < .05 ? 3 : q < .2 ? 2 : q < .57 ? 1 : 0; if (s) s.otur = r >= 4 ? 0 : (s.otur || 0) + 1; return r;
}
function affix(it, L, r, n, ban = []) {
  const pool = Object.keys(AFF).filter(k => (!AFF[k][2] || AFF[k][2].includes(it.slot)) && !ban.includes(k) && !it.aff.some(a => a[0] === k));
  for (let i = 0; i < n && pool.length; i++) { const k = pool.splice(rnd(pool.length), 1)[0]; if (EL.includes(k) && it.aff.some(a => EL.includes(a[0]))) { i--; continue; } it.aff.push([k, AFF[k][1](L, r)]); }
}
const helmK = cls => ({ krigare: 'gryta', jagare: 'luva', magiker: 'hatt', skurk: 'luva', nekro: 'luva', uppfinnare: 'gryta', skald: 'hatt', druid: 'horn', munk: 'hatt', paladin: 'hjalm', warlock: 'horn' }[cls]);
const base = (it, L, m) => { const s = it.slot; if (s === 'vapen') it.atk = Math.round((5 + 2.3 * L) * m); else if (s === 'amulett') it.hp = Math.round((8 + 5 * L) * m); else { it.def = Math.round((2.5 + 1.3 * L) * m * (s === 'rustning' ? 1.7 : 1)); it.hp = Math.round((2 + 1.6 * L) * m); } return it; };
export function makeUnik(id, L, r = 4) { const u = UNIK[id], it = base({ id: ++uid, slot: u.slot, r, L, up: 0, aff: [], u: id, k: u.k, look: u.look, name: u.name }, L, MUL[r] * (.98 + Math.random() * .1)); if (u.kind) it.kind = u.kind; affix(it, L, r, r > 4 ? 4 : 3, u.k === 'regn' ? EL : []); return it; }
export function makeSet(k, slot, L) { const t = SETS[k], it = base({ id: ++uid, slot, r: 4, L, up: 0, aff: [], set: k, look: t.look, name: `${t.name} ${t.n[slot]}` }, L, 1.85 * (.98 + Math.random() * .1)); if (slot === 'hjalm') it.kind = t.helm; affix(it, L, 3, 2); return it; }
const valjSet = L => { const l = Object.keys(SETS).filter(k => (SETS[k].L || 0) <= L + 2); return l[rnd(l.length)]; };
export function makeItem(L, cls, o = {}) {
  const r = o.r ?? rollR(o.s, o.luck), slot = o.slot || (Math.random() < .3 ? 'vapen' : SLOTS[1 + rnd(5)]), kc = o.kcls || cls, kind = o.kind || (!o.from && L > 3 && Math.random() < .4 ? KIND2[kc] : KIND[kc]);
  if (r >= 4 && !o.plain) { // legendariskt: ett unikt föremål eller en del av en uppsättning
    const own = UNIKA.filter(u => u.slot === slot && (!u.from || u.from === o.from) && (slot !== 'vapen' || u.kind === kind));
    if (slot !== 'vapen' && slot !== 'amulett' && Math.random() < .55 || !own.length) return makeSet(valjSet(L), slot === 'amulett' ? 'hjalm' : slot, L);
    const nya = o.s ? own.filter(u => !(o.s.sam || {})[u.id]) : [], l = nya.length && Math.random() < .6 ? nya : own; return makeUnik(l[rnd(l.length)].id, L, r);
  }
  const m = MUL[r] * (.93 + Math.random() * .14), it = base({ id: ++uid, slot, r, L, up: 0, aff: [] }, L, m);
  if (slot === 'vapen') { it.kind = kind; it.v = Math.min(5, r ? rnd(2 + r) + (r > 2 ? 1 : 0) : rnd(2)); it.look = [['rost', 'tra'][rnd(2)], ['jarn', 'tra', 'koppar'][rnd(3)], ['guld', 'jarn', 'bla'][rnd(3)], ['guld', 'natt', 'ros'][rnd(3)], 'runa', 'ur'][r]; } else it.look = LOOKA[r];
  if (slot === 'hjalm') it.kind = r > 1 && cls === 'krigare' ? (r > 2 && rnd(2) ? 'horn' : 'hjalm') : r > 2 && rnd(3) === 0 ? 'krona' : helmK(cls);
  if (slot === 'vapen' && r > 1 && Math.random() < .65) { const k = EL[rnd(4)]; it.aff.push([k, AFF[k][1](L, r)]); } affix(it, L, r, [0, 1, 2, 3, 4, 4][r] - it.aff.length);
  const el = it.aff.find(a => EL.includes(a[0])); if (el && r > 1) it.look = el[0];
  const b = slot === 'vapen' ? FORM[it.kind][it.v] : AN[slot][r], [a1, a2] = it.aff; it.name = !a1 ? `${DULL[rnd(DULL.length)]} ${b}` : a2 && r > 1 ? `${AFF[a1[0]][3]} ${b} med ${AFF[a2[0]][4]}` : `${AFF[a1[0]][3]} ${b}`; return it;
}
export function starter(cls) {
  return { id: ++uid, slot: 'vapen', r: 0, L: 1, up: 0, aff: [], kind: KIND[cls], atk: 3, v: 0, look: ['jagare', 'magiker', 'skald', 'druid', 'munk'].includes(cls) ? 'tra' : cls === 'nekro' || cls === 'paladin' ? 'jarn' : cls === 'warlock' ? 'natt' : 'rost', name: { krigare: 'Böjd brödkniv', jagare: 'Gren med snöre', magiker: 'Fuktig pinne', skurk: 'Två smörknivar', nekro: 'Farmors gräslie', uppfinnare: 'Läckande vattenrör', skald: 'Låda med gummiband', druid: 'Pinne med ett löv', munk: 'Gamla bandage', paladin: 'Farfars klubba', warlock: 'Repig glaskula' }[cls], start: 1 };
}
export const HJARTA = {
  gammelrot: L => ({ look: 'rot', hp: 34 + L * 6, name: 'Gammelrots hjärta', aff: [['livstjuv', 5], ['taggar', 40], ['rav', 60]] }),
  kungsbagge: L => ({ look: 'guld', hp: 34 + L * 6, name: 'Kungsbaggens hjärta', aff: [['atkp', 14], ['guld', 40], ['jatte', 15]] }),
  snofarfar: L => ({ look: 'is', hp: 34 + L * 7, name: 'Snöfarfars hjärta', aff: [['is', 5], ['kd', 18], ['skydd', 20]] }),
  hornkungen: L => ({ look: 'ur', hp: 34 + L * 8, name: 'Hörnkungens hjärta', aff: [['atkp', 22], ['krit', 12], ['snabb', 12], ['tur', 25]] }),
  klafs: L => ({ look: 'trask', hp: 34 + L * 8, name: 'Mor Klafs hjärta', aff: [['gift', 7], ['livstjuv', 6], ['fart', 12], ['taggar', 50]] }), kaptenklo: L => ({ look: 'vrak', hp: 34 + L * 9, name: 'Kapten Klos hjärta', aff: [['atkp', 20], ['guld', 60], ['skydd', 25], ['kritd', 40]] }), slurp: L => ({ look: 'sand', hp: 34 + L * 9, name: 'Slurps hjärta', aff: [['livstjuv', 8], ['jatte', 25], ['atkp', 16], ['tur', 25]] }),
  rosa: L => ({ look: 'ros', hp: 40 + L * 13, name: 'Rosas skälla', aff: [['livstjuv', 9], ['skydd', 30], ['rav', 100], ['atkp', 26]] }), doris: L => ({ look: 'blixt', hp: 40 + L * 12, name: 'Doris stickpropp', aff: [['blixt', 9], ['fart', 14], ['atkp', 28], ['krit', 16]] }), sju: L => ({ look: 'guld', hp: 40 + L * 12, name: 'Klockan Sjus fjäder', aff: [['kd', 30], ['snabb', 20], ['atkp', 26], ['kritd', 60]] }),
  gele: L => ({ look: 'kola', hp: 34 + L * 10, name: 'Gelékungens hjärta', aff: [['kd', 22], ['mana', 40], ['snabb', 14], ['rav', 80]] }), smaltis: L => ({ look: 'magma', hp: 34 + L * 10, name: 'Smältmästarens hjärta', aff: [['eld', 9], ['atkp', 24], ['krit', 14], ['taggar', 70]] }), runde: L => ({ look: 'parla', hp: 34 + L * 11, name: 'Den Rundes hjärta', aff: [['atkp', 28], ['krit', 16], ['snabb', 16], ['kd', 25], ['livstjuv', 6]] }),
};
export const heart = (b, L) => ({ id: ++uid, slot: 'amulett', r: ['hornkungen', 'runde', 'rosa', 'doris', 'sju'].includes(b) ? 5 : 4, L, up: 0, boss: 1, ...HJARTA[b](L) });
export const FIXA = 10, upM = it => 1 + it.up * .1;
export const val = (it, k) => Math.round((it[k] || 0) * upM(it));
export const affText = a => AFF[a[0]][0].replace('%', a[1]);
export const blockN = it => it.bk ? Object.values(it.bk).reduce((a, b) => a + b, 0) : 0, blockMax = it => KTAK[it.r];
export const score = it => it ? val(it, 'atk') * 3 + val(it, 'def') * 1.6 + val(it, 'hp') * .5 + (it.u || it.set ? 24 + it.L * 1.5 : 0) + (it.k2 ? 30 + it.L * 1.5 : 0) + blockN(it) * 2 + (it.st || []).reduce((a, q) => a + 6 + q[1] * 5, 0) + it.aff.reduce((s, a) => s + ({ liv: a[1] * .5 }[a[0]] || 6 + it.L * .15), 0) : 0;
export const scrapOf = it => Math.round((2 + it.L) * [2, 4, 7, 12, 20, 40][it.r] * (1 + it.up * .4));
export const upGuld = it => it.up < 5 ? 0 : Math.round((40 + it.L * 34) * (it.up - 4) * (it.r > 3 ? 1.5 : 1)); // från +6 vill smeden ha betalt
export const halMax = it => HALMAX[it.r], halPris = it => [Math.round((30 + it.L * 9) * (1 + (it.hal || 0) * 1.6)), Math.round((60 + it.L * 40) * (1 + (it.hal || 0) * 1.6))];
export const stenVal = ([k, g]) => STEN[k][4][g], stenText = ([k, g]) => STEN[k][3].replace('%', stenVal([k, g]));
export const upCost = it => Math.round((4 + it.L * 2) * [1, 1.4, 2, 3, 4.5, 6][it.r] * (1 + it.up * .9));
// Så många lika starka monster per nivå: fem i början, drygt hundra på nivå 20 och sedan flackare
export const xpNeed = L => Math.round(8 * (1 + .28 * (L - 1)) * (L < 20 ? 1 + 4.4 * L ** 1.1 : 120 + 2.6 * (L - 20)) * (1 + .5 * Math.min(1, Math.max(0, L - 10) / 3))); // efter nivå 10 tar det en och en halv gång så lång tid

export function stats(s) {
  const c = CLASS[s.cls], o = { atk: 6 + 1.7 * (s.level - 1), def: 0, hp: 62 + 14 * (s.level - 1), krit: s.cls === 'skurk' ? 14 : 6, livp: 0, skydd: 0, k: {}, set: {} }; for (const k in AFF) if (!(k in o)) o[k] = 0;
  for (const k of SLOTS) { const it = s.eq[k]; if (!it) continue; o.atk += val(it, 'atk'); o.def += val(it, 'def'); o.hp += val(it, 'hp'); for (const [a, v] of it.aff) if (a === 'liv') o.hp += v; else o[a] = (o[a] || 0) + v; if (it.k) o.k[it.k] = Math.max(o.k[it.k] || 0, it.r); if (it.k2) o.k[it.k2] = Math.max(o.k[it.k2] || 0, it.r); if (it.st) for (const q of it.st) o[STEN[q[0]][2]] = (o[STEN[q[0]][2]] || 0) + stenVal(q); if (it.set) o.set[it.set] = (o.set[it.set] || 0) + 1; }
  const b = s.eq.vapen && s.eq.vapen.bk; if (b) { for (const e of EL) o[e] += b[e] || 0; o.livstjuv += (b.hjarta || 0) * .6; o.krit += (b.tur || 0) * 1.4; }
  for (const k in o.set) if (o.set[k] > 1) for (const [a, v] of Object.entries(SETS[k].g)) if (a === 'liv') o.livp += v; else o[a] += v;
  o.t = tradStats(s, o); if (s.klar && s.klar.length) o.atkp += s.klar.length * 3;
  o.def = Math.round(o.def * (1 + o.skydd / 100)); o.hp = Math.round(o.hp * c.hp * (1 + o.livp / 100)); o.atk *= 1 + o.atkp / 100; o.livstjuv = Math.round(o.livstjuv * 10) / 10; o.krit = Math.round(o.krit * 10) / 10;
  let m = null, mv = 0; for (const e of EL) if (o[e] > mv) { mv = o[e]; m = e; } o.el = m; s._tur = o.tur; return o;
}
// Gamla sparningar får de nya fälten
export function migrate(s) {
  const fix = it => { if (!it) return; it.aff = it.aff.map(([k, v]) => k === 'studs' ? ['blixt', 4] : (k === 'eld' || k === 'is') && v === 1 ? [k, 4] : [k, v]).filter(a => AFF[a[0]]); };
  if (!s.tr) { for (const k in s.eq) fix(s.eq[k]); s.bag.forEach(fix); if (s.shop) s.shop = null; }
  const d = { tr: {}, blk: { eld: 0, is: 0, blixt: 0, gift: 0, hjarta: 0, tur: 0 }, sam: {}, otur: 0, klar: s.boss ? ['gammelrot'] : [], pets: s.fox ? ['rav'] : [], pet: s.fox ? 'rav' : null, rid: [], hast: null, bat: 0, sett: {}, ult: null, upp: {}, sq: null, folj: null, sten: {}, gro: {}, segel: ['std'], segelNu: 'std', vatt: [], skatt: null, skatter: 0, lager: [], trv: 0, kl: [], klp: {}, hin: [] }; for (const k in d) if (s[k] === undefined) s[k] = d[k]; if (s.fox && !s.pets.includes('rav')) s.pets.unshift('rav');
  s.varld = Math.max(s.klar.includes('runde') ? 2 : 1, s.varld || 1); s.vnu = Math.min(s.varld, s.vnu || 1); s.vj = s.vj || {}; s.supk = s.supk || []; s.riv = s.riv || []; s.tappat = s.tappat || null; s.jf = s.jf || {}; s.eft = s.eft || {}; s.petx = s.petx || {}; s.fisk = s.fisk || { r: {}, a: {}, korg: [], t: 0 };
  if (s.trv < 2) { if (Object.keys(s.tr).length) s.sett.trny = 1; s.tr = {}; s.ult = null; s.trv = 2; if (s.level > 5 && !s.fa) s.fa = { gammal: 1 }; } return s; // trädet från 6.0: alla poäng tillbaka
}
