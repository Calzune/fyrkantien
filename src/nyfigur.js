// Ny figur: från nivå 1 eller med försprång. Riddjur, kläder, följeslagare och segel delas av alla figurer.
import { makeUnik, makeItem, heart, SLOTS, KIND, migrate } from './items.js';
import { UNIKA } from './unika.js';
import { ARENOR } from './world.js';
import { SAGA0, SAGASLUT } from './saga.js';
import { fmIds } from './formagor.js';

export const GEM = 'fyrkantien.gemensam.1', FORNIVA = 10; // försprång erbjuds när bästa figuren har nått hit
const arr = v => Array.isArray(v) ? v : [], IDL = ['hin', 'kl'], ORD = ['pets', 'rid', 'segel'];
export const bast = L => L.reduce((a, s) => !a || s.level > a.level ? s : a, null);
export const forNiva = b => Math.max(5, Math.round(b.level / 2));

// ---- det gemensamma ----
const tom = () => ({ v: 1, n: 0, hin: [], kl: [], pets: [], rid: [], segel: ['std'] });
export function slaIhop(G, s) { // lägger till det som figuren har och lådan saknar
  for (const k of IDL) for (const q of arr(s[k])) if (q && q.id && !G[k].some(o => o.id === q.id)) G[k].push(q);
  for (const k of ORD) for (const q of arr(s[k])) if (!G[k].includes(q)) G[k].push(q); if (s.fox && !G.pets.includes('rav')) G.pets.push('rav'); return G;
}
const hel = G => { if (!G || G.v !== 1) return null; for (const k of [...IDL, ...ORD]) G[k] = arr(G[k]); G.n = G.n || 0; return G; };
export function las(store, alla) { const G = hel(store.get(GEM)); if (G) return G; const N = tom(); for (const s of alla) slaIhop(N, s); return N; }
// Lådan gäller. Är figuren sparad senare än lådan har något gått fel, då läggs det ihop i stället
export function hamta(store, alla, s) {
  const har = store.get(GEM), G = las(store, alla); if (!har || (s.gn || 0) > G.n) slaIhop(G, s);
  for (const k of [...IDL, ...ORD]) s[k] = JSON.parse(JSON.stringify(G[k])); s.gn = G.n; return s;
}
let forra = '';
export function lamna(store, s) {
  const G = { hin: s.hin, kl: s.kl, pets: s.pets, rid: s.rid, segel: s.segel }, t = JSON.stringify(G); if (t === forra) return; s.gn = (s.gn || 0) + 1; forra = t; return () => store.set(GEM, { v: 1, n: s.gn, ...G });
}
export const glom = () => { forra = ''; };
export function nyIn(store, alla, s) { const G = las(store, alla); slaIhop(G, s); G.n++; s.gn = G.n; store.set(GEM, G); } // ett äventyr från en annan webbläsare

// ---- figuren med försprång ----
export function forsprang(s, b) {
  const L = forNiva(b); s.level = L; s.gold = 60 + L * 20; s.scrap = L * 2; s.pot = 5; s.quest = 6; s.fox = true; s.berries = 0; s.sett = { v3: 1 }; for (const k in b.sett) if (k.startsWith('r_') && b.sett[k]) s.sett[k] = 1; s.hints = { ...b.hints }; s.rest = 0;
  for (const k of SLOTS) if (k !== 'vapen' && k !== 'amulett') s.eq[k] = makeItem(L, s.cls, { r: L > 14 ? 2 : 1, slot: k, plain: 1 });
  const U = UNIKA.filter(u => u.slot === 'vapen' && u.kind === KIND[s.cls] && !u.from), u = U[Math.random() * U.length | 0]; if (u) s.eq.vapen = makeUnik(u.id, L);
  s.klar = []; for (const a of ARENOR) { if (a.L > L - 2 || !arr(b.klar).includes(a.boss)) break; s.klar.push(a.boss); } if (s.klar.length) { s.boss = 1; s.eq.amulett = heart(s.klar.at(-1), L); } const n = s.klar.length; s.quest = n >= ARENOR.length ? SAGASLUT : n > 3 ? SAGA0 + (n - 4) * 4 : 6 + n * 2; // berättelsen fortsätter vid nästa jätte
  migrate(s); s.sett.trny = 0; delete s.sett.trny; s.fa = {}; for (const k of fmIds(s.cls).slice(0, 2)) s.fa[k] = 20; return s;
}
export const nastaJatte = s => { const a = ARENOR.find(a => !s.klar.includes(a.boss)); return a ? a.boss : null; };
