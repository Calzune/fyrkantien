// Folk i byarna och deras uppdrag. Blandas in i Game.
import { propGeo, hero } from './models.js';
import './saker.js';
import { Vox, cached } from './vox.js';
import { BYAR } from './byar.js';
import { LAGER } from './lagerplats.js';
import { VILLAGE } from './world.js';
import { animate } from './anim.js';
import { play } from './audio.js';
import { makeItem, rollR, SLOTS } from './items.js';
import { KLOSS } from './unika.js';
import { UPP } from './uppdata.js';
import { uppInfo } from './uppdrag.js';
export { UPP };
const rnd = Math.random, fl = Math.floor, PI = Math.PI;
const angD = (a, b) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; };
const by = i => BYAR[i]; export const P0 = { village: VILLAGE, by1: by(0), by2: by(1), by3: by(2), by4: by(3) };

export const REST2 = [{ id: 'by1', x: by(0).x + 4, z: by(0).z + 11, n: 'elden i Torrköping', N: 'Torrköping' }, { id: 'by2', x: by(1).x + 3, z: by(1).z + 3, n: 'elden i Brrby', N: 'Brrby' }, { id: 'by3', x: by(2).x + 3, z: by(2).z + 6, n: 'statyn i Svampsala', N: 'Svampsala' }, { id: 'by4', x: by(3).x, z: by(3).z + 6, y: 63, n: 'torget i Molnköping', N: 'Molnköping' }];

// Färger på skärmen. rot = vad den heter i sparningen
export const SEGEL = {
  std: { n: 'Vanliga skärmen', col: null, hur: 'Har du från början' }, rot: { n: 'Rotskärmen', col: '#6fae4c', hur: 'Töm Rotkällaren' }, post: { n: 'Postskärmen', col: '#e8b023', hur: 'Bär ut all post' }, moln: { n: 'Molnskärmen', col: '#8fd0f4', hur: 'Vinn ringflygningen i Molnköping' },
  prov: { n: 'Professorsskärmen', col: '#a04ac0', hur: 'Klara provet i Svampsala' }, skatt: { n: 'Skattskärmen', col: '#e8404a', hur: 'Gräv upp tre skatter' }, natt: { n: 'Vätteskärmen', col: '#2f3a6a', hur: 'Hitta åtta vättar' }, lager: { n: 'Lägerskärmen', col: '#4aa8e8', hur: 'Befria sex monsterläger' },
};

const HATT = {
  kapten: v => { v.box(0, 0, 0, 13, 1, 13, '#1d2028'); v.box(1, 1, 1, 11, 4, 11, '#2f4a80'); v.box(1, 1, 11, 11, 3, 1, '#ffcf3c'); v.box(5, 3, 11, 3, 2, 1, '#ffffff'); },
  stra: v => { v.box(0, 0, 0, 13, 1, 13, '#e8c860', .1); v.box(3, 1, 3, 7, 3, 7, '#f0d678', .1); v.box(3, 1, 3, 7, 1, 7, '#c8453c'); },
  kock: v => { v.box(2, 0, 2, 9, 3, 9, '#ffffff'); v.box(1, 3, 1, 11, 4, 11, '#f6f6f2', .05); },
  prof: v => { v.box(2, 0, 2, 9, 2, 9, '#241f28'); v.box(0, 2, 0, 13, 1, 13, '#2f2a38'); v.box(6, 3, 6, 1, 1, 1, '#ffcf3c').box(11, 0, 6, 1, 3, 1, '#ffcf3c'); },
  pals: v => { v.box(1, 0, 1, 11, 4, 11, '#e8e2d4', .12); v.box(0, 0, 0, 13, 2, 13, '#cfc4ae', .16); v.box(5, 4, 5, 3, 2, 3, '#e8404a'); },
  flyg: v => { v.box(1, 0, 1, 11, 3, 11, '#7a4c2a', .08); v.box(1, 0, 11, 11, 3, 1, '#3a3230'); v.box(2, 1, 12, 4, 2, 1, '#8ff0ff').box(7, 1, 12, 4, 2, 1, '#8ff0ff'); },
  post: v => { v.box(1, 0, 1, 11, 3, 11, '#2f6fc0'); v.box(1, 0, 12, 11, 1, 1, '#1d2028'); v.box(5, 1, 12, 3, 2, 1, '#ffcf3c'); },
  lykta: v => { v.box(1, 0, 1, 11, 3, 11, '#d8902c', .06); v.box(5, 1, 12, 3, 3, 1, '#fff6a8'); v.glow('#fff6a8'); },
  sjal: v => { v.box(1, 0, 1, 11, 2, 11, '#a83048', .05); v.box(1, -0, 1, 11, 2, 1, '#a83048'); for (let i = 2; i < 12; i += 3) v.box(i, 1, 11, 1, 1, 1, '#ffffff'); },
};
const hatt = k => cached('hatt' + k, () => { const v = new Vox(13, 8, 13); HATT[k](v); return v.geo(.078 * .93, 6.5, 0, 6.5); });
Object.assign(propGeo, {
  utrop: (c = '#ffd34d') => cached('utr' + c, () => { const v = new Vox(3, 11, 3); v.box(0, 4, 0, 3, 7, 3, c); v.box(0, 0, 0, 3, 3, 3, c); v.glow(c); return v.geo(.075, 1.5, 0, 1.5); }),
  fraga: (c = '#8df07a') => cached('fra' + c, () => { const v = new Vox(7, 11, 3); for (const [y, r] of [[10, '.#####.'], [9, '##...##'], [8, '##...##'], [7, '.....##'], [6, '....##.'], [5, '...##..'], [4, '...##..'], [1, '...##..'], [0, '...##..']]) [...r].forEach((q, x) => q === '#' && v.box(x, y, 0, 1, 1, 3, c)); v.glow(c); return v.geo(.075, 3.5, 0, 1.5); }),
});

// Var de står räknas från byns mitt. bod = säljer saker
export const FOLK = [
  { id: 'farmor', by: 'village', x: -6, z: 6, yaw: .6, n: 'Farmor Ägg', o: { cls: 'krigare', skin: 0, hair: 4, style: 3, chest: { look: 'ros' } }, hatt: 'sjal', sc: .86, prat: ['Hönsen är hemma. Alla utom förståndet.', 'Ät något. Du ser ut som ett streck.'] },
  { id: 'postis', by: 'village', x: 3, z: 5, yaw: PI, n: 'Postis Brev', o: { cls: 'jagare', skin: 1, hair: 0, style: 1, chest: { look: 'tyg' } }, hatt: 'post', prat: ['Regn, snö och jättar. Posten kommer fram, bara inte av mig.'] },
  { id: 'lykta', by: 'village', x: 7, z: 2, yaw: -1.8, n: 'Grottis Lykta', o: { cls: 'skurk', skin: 2, hair: 1, style: 0, chest: { look: 'skinn' } }, hatt: 'lykta', prat: ['Alla kullar med en port i är inbjudningar. Gå bara inte in utan livsdryck.', 'Spruckna väggar är väggar som vill bli dörrar.'] },
  { id: 'limpa', by: 'village', x: 3, z: -5, yaw: .4, n: 'Bagare Limpa', o: { cls: 'magiker', skin: 4, hair: 3, style: 1, chest: { look: 'storset' } }, hatt: 'kock', sc: 1.08, prat: ['Bröd är bara deg som har gett upp.'] },
  { id: 'sigrid', by: 'village', x: -3, z: 9, yaw: 2.6, n: 'Sägen-Sigrid', o: { cls: 'magiker', skin: 2, hair: 4, style: 3, chest: { look: 'natt' } }, hatt: 'prof', prat: ['Alla sägner är sanna. Utom de jag har hittat på.'] },
  { id: 'sill', by: '', x: 42.5, z: 36.5, yaw: PI / 2, n: 'Kapten Sillgren', o: { cls: 'krigare', skin: 0, hair: 4, style: 4, chest: { look: 'tyg' } }, hatt: 'kapten', sc: 1.06, prat: ['Skeppet flyter.'] },
  { id: 'kapten', by: 'by1', x: 19.5, z: 6.6, dy: 1, yaw: -PI / 2, n: 'Kapten Torrdocka', o: { cls: 'krigare', skin: 1, hair: 4, style: 4, chest: { look: 'natt' } }, hatt: 'kapten', prat: ['Havet kommer tillbaka på torsdag. Det sa det själv, för fyrtio år sedan.', 'Ser du horisonten? Den är också torr.'] },
  { id: 'kajsa', by: 'by1', x: -5.5, z: 9.6, yaw: 0, n: 'Handlar-Kajsa', o: { cls: 'skurk', skin: 2, hair: 2, style: 3, chest: { look: 'guld' } }, hatt: 'stra', bod: 'Kajsas stånd', prat: ['Vatten är dyrt här. Svärd är billigare.'] },
  { id: 'napp', by: 'by1', x: 7, z: 11.5, yaw: 1.2, n: 'Fiskare Napp', o: { cls: 'jagare', skin: 0, hair: 3, style: 0, chest: { look: 'lappar' } }, hatt: 'stra', prat: ['Inget napp i dag heller. Kan bero på sanden.'] },
  { id: 'frostina', by: 'by2', x: 2, z: -9, yaw: .2, n: 'Byäldste Frostina', o: { cls: 'magiker', skin: 4, hair: 4, style: 3, chest: { look: 'snoset' } }, hatt: 'pals', prat: ['Kallt? Nej, i dag är det fläskvarmt. Bara tre istappar i skägget.'] },
  { id: 'anga', by: 'by2', x: 8, z: 4, yaw: -1.4, n: 'Bastuvakt Ånga', o: { cls: 'krigare', skin: 0, hair: 1, style: 4, chest: { look: 'skinn' } }, hatt: null, sc: 1.1, prat: ['Nu är den varm. Nittio grader, minst. Gå in du, så håller jag i dörren.'] },
  { id: 'kall', by: 'by2', x: -9, z: 0, yaw: 1.2, n: 'Kall-Kalle', o: { cls: 'jagare', skin: 4, hair: 2, style: 1, chest: { look: 'is' } }, hatt: 'pals', bod: 'Kall-Kalles kista', prat: ['Allt är fryst. Priserna också.'] },
  { id: 'gubben', by: 'by2', x: 19, z: 1.4, yaw: 0, osynlig: 1, h: 5.4, n: 'Snögubben Göran', prat: ['Jag luktar igen! Det var bättre förr.'] },
  { id: 'murkla', by: 'by3', x: 2, z: -8.5, yaw: .1, n: 'Rektor Murkla', o: { cls: 'magiker', skin: 1, hair: 4, style: 4, chest: { look: 'natt' } }, hatt: 'prof', prat: ['Kunskap växer bäst i mörker och fukt.'] },
  { id: 'spore', by: 'by3', x: -6, z: 5, yaw: 1, n: 'Studenten Spore', o: { cls: 'jagare', skin: 3, hair: 5, style: 1, chest: { look: 'lappar' } }, hatt: 'prof', sc: .92, prat: ['Tentan är på måndag. Eller var. Jag vågar inte fråga.'] },
  { id: 'kantarell', by: 'by3', x: 8, z: 3, yaw: -1.2, n: 'Kantarella', o: { cls: 'skurk', skin: 0, hair: 2, style: 3, chest: { look: 'ros' } }, hatt: 'stra', bod: 'Kantarellas korg', prat: ['Allt här är plockat för hand. Mest ur andras fickor.'] },
  { id: 'vinge', by: 'by4', x: 20, z: .4, yaw: -PI / 2, n: 'Fröken Vinge', o: { cls: 'jagare', skin: 2, hair: 3, style: 3, chest: { look: 'skinn' } }, hatt: 'flyg', prat: ['Bra flygare tittar framåt. Dåliga flygare också, men kortare tid.'] },
  { id: 'fluff', by: 'by4', x: 6, z: 3, yaw: -2, n: 'Mjölnar Fluff', o: { cls: 'krigare', skin: 4, hair: 4, style: 4, chest: { look: 'storset' } }, hatt: 'kock', sc: 1.1, bod: 'Fluffs luftslott', prat: ['Kvarnen mal moln. Mjölet är gott men man blir lätt av det.'] },
  { id: 'vindla', by: 'by4', x: -3, z: 2.5, yaw: .8, n: 'Fru Vindla', o: { cls: 'magiker', skin: 0, hair: 5, style: 3, chest: { look: 'is' } }, hatt: 'sjal', prat: ['Vi byggde byn här uppe för att slippa grannar. Och så kom du.'] },
];

export const Folk = {
  // ---- figurer ----
  folkNy(d) {
    const f = { ...d, st: {}, bx: d.x, bz: d.z }; const b = P0[d.by]; if (b) { f.x = b.x + .5 + d.x; f.z = b.z + .5 + d.z; const s = this.t.world.fixed.find(s => s.id === d.by); f.y = s.y + 1 + (d.dy || 0); } else f.y = this.t.world.colH(fl(f.x), fl(f.z)) + 1;
    f.pr = { kind: 'folk', f, x: f.x, z: f.z, y: f.y, r: 2.9, label: 'Prata' }; this.props.push(f.pr); return f;
  },
  iBy() { const p = this.p; return BYAR.find(b => Math.hypot(b.x - p.x, b.z - p.z) < 36 && (!b.luft || p.y > b.luft - 3)) || (Math.hypot(VILLAGE.x - p.x, VILLAGE.z - p.z) < 26 ? { id: 'village', n: 'Halmbo' } : null) || LAGER.find(l => Math.hypot(l.x - p.x, l.z - p.z) < 17 && this.lagFri(l.id)) || null; },
  folkAlla() { return FOLK.map(d => this.folkNy(d)); },
  folkRensa() { for (const k in this.uppD || {}) this.uppBort(k); for (const f of this.folk || []) { if (f.a) this.scene.remove(f.a.root); if (f.m) this.scene.remove(f.m); } this.folk = null; this.bodar = null; this.krx = null; this.vat = null; if (this.varm) { for (const t of this.varm) this.scene.remove(t.m); this.varm = null; } },
  folkKropp(f) { const a = hero({ weapon: { kind: 'dolk', look: 'tra', v: 0 }, ...f.o }); a.swap('weapon', null); a.swap('off', null); a.p.glider.visible = false; if (f.hatt) a.add('hatt', hatt(f.hatt), 0, 8 * .078, .3 * .078, 'head'); a.slim(); a.root.scale.setScalar(f.sc || 1); a.kind = 'biped'; a.top = 2; f.a = a; this.scene.add(a.root); },
  folkTick(dt) {
    if (!this.folk) this.folk = this.folkAlla(); const p = this.p;
    for (const f of this.folk) {
      const d = Math.hypot(f.x - p.x, f.z - p.z), syns = d < 58; if (!syns) { if (f.a) f.a.root.visible = false; if (f.m) f.m.visible = false; continue; }
      if (!f.osynlig) { if (!f.a) this.folkKropp(f); f.a.root.visible = true; const ty = d < 7 ? Math.atan2(p.x - f.x, p.z - f.z) : f.yaw; f.vy = (f.vy ?? f.yaw) + angD(f.vy ?? f.yaw, ty) * Math.min(1, dt * 4); f.a.root.position.set(f.x, f.y, f.z); f.a.root.rotation.y = f.vy; f.sh = (f.sh || 0) - dt; if (f.sh <= 0) { f.sh = 1; f.a.shade = this.t.shade(f.x, f.y, f.z); } animate(f.a, f.st, dt); }
      f.mt = (f.mt || 0) - dt; if (f.mt <= 0) { f.mt = .5; const q = this.folkVill(f), k = q ? q[0] : 0; if (k !== f.mk) { f.mk = k; if (f.m) { this.scene.remove(f.m); f.m = null; } if (k) f.m = this.mesh(k === 'ny' ? propGeo.utrop() : propGeo.fraga(), f.x, f.y + (f.h || 2.15 * (f.sc || 1)), f.z); if (k) f.m.scale.setScalar(1.35); } }
      if (f.m) { f.m.visible = true; f.m.position.y = f.y + (f.h || 2.15 * (f.sc || 1)) + Math.sin(this.time * 2.4) * .07; f.m.rotation.y = this.time * 1.6; }
    }
    this.uppTick(dt);
  },
  // Vad personen vill just nu: ['klar'|'ny', uppdrag]
  folkVill(f) {
    if (f.id === 'sigrid') return this.jaktRedo() ? ['ny', 'jakt'] : null; if (f.id === 'sill') return this.sillVill();
    const S = this.s.upp; for (const k in UPP) if (UPP[k].vem === f.id && S[k] && S[k].st === 2) return ['klar', k];
    for (const k in S) if (S[k].st === 1 && UPP[k]) { const M = this.uppM(k); if (M.t === 'till' && M.steg[S[k].n] === f.id) return ['klar', k, 1]; if (M.t === 'prata' && M.med === f.id) return ['klar', k, 2]; if (M.t === 'tid' && UPP[k].vem === f.id && !this.tidGar(k)) return ['klar', k, 3]; }
    for (const k in UPP) if (UPP[k].vem === f.id && this.uppFinns(k)) return ['ny', k]; return null;
  },
  folkPrat(f) {
    const s = this.s, h = this.hud, S = s.upp, v = this.folkVill(f), bod = () => f.bod && this.oppnaBod(f); play('talk'); if (f.id === 'sigrid') { this.sigridPrat(f); return; } if (f.id === 'sill') { this.sillPrat(); return; }
    if (v && v[0] === 'klar') {
      const k = v[1], U = UPP[k], M = this.uppM(k); if (!v[2]) { this.uppLamna(k); return; } if (v[2] === 2) { h.samtal(f.n, M.sag, () => this.uppFram(k)); return; } if (v[2] === 3) { h.samtal(f.n, M.hamta, () => this.tidStart(k)); return; }
      h.samtal(f.n, U.rep[f.id], () => { S[k].n++; if (S[k].n >= M.steg.length) { S[k].st = 2; h.toast(`Alla brev är framme. Tillbaka till ${uppInfo(U.vem).n}.`); } else h.toast(`Nästa brev går till ${uppInfo(M.steg[S[k].n]).n}.`); play('rare'); h.quest(this); this.persist(); }); return;
    }
    if (v) { const k = v[1], U = UPP[k], hard = U.L > s.level + 2; h.samtal(f.n, U.start, null, [[hard ? `Jag tar det (nivå ${U.L})` : 'Jag hjälper till', () => { this.uppStart(k); if (this.uppM(k).t === 'prov') this.prov(f, k); }], ...(f.bod ? [['Visa varorna', bod]] : []), ['Inte nu', () => {}]], this.uppLon(k)); return; }
    const pa = Object.keys(UPP).find(k => UPP[k].vem === f.id && S[k] && S[k].st === 1); 
    if (f.id === 'napp' && (!pa || s.fisk.korg.length)) { const n = s.fisk.korg.length; h.samtal(f.n, [n ? 'Du har ju fisk! Riktig fisk! Får jag köpa?' : f.prat[rnd() * f.prat.length | 0]], null, [...(n ? [[`Sälj ${n} ${n === 1 ? 'fisk' : 'fiskar'}, ${this.fiSumma()} mynt`, () => this.fiSalj()]] : []), ['Hur gör man?', () => h.samtal(f.n, ['Ställ dig stilla vid vattnet. Kasta. Vänta. När flötet dyker rycker du.', 'Sen håller du inne för att dra. Rusar den så släpper du. Annars går linan av. Det är hela hemligheten.', 'Jag har aldrig provat själv.'])], ['Hej då', () => {}]]); return; }
    if (pa) { const U = UPP[pa]; h.samtal(f.n, U.under, null, this.uppM(pa).t === 'prov' ? [['Fråga på', () => this.prov(f, pa)], ['Inte nu', () => {}]] : f.bod ? [['Visa varorna', bod], ['Hej då', () => {}]] : null); return; }
    h.samtal(f.n, [f.prat[rnd() * f.prat.length | 0]], bod);
  },
  oppnaBod(f) { const L = this.s.level, B = this.bodar = this.bodar || {}; let b = B[f.id]; if (!b || b.L !== L) { b = B[f.id] = { L, t: f.bod, karta: f.karta, items: Array.from({ length: f.lyx ? 5 : 6 }, (_, i) => makeItem(L + (f.lyx ? 1 : 0), this.s.cls, { slot: SLOTS[i % 6], r: Math.max(f.lyx ? 2 : 0, Math.min(f.lyx ? 4 : 3, rollR(null, f.lyx ? 4 : 2.2))) })) }; } this.hud.oppnaBod(b); },

};
