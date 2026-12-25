// Andra halvan av berättelsen: sex kapitel i de nya landskapen. Blandas in i Game.
// Ett kapitel är fyra steg: prata, samla skärvor, fäll mästare, besegra jätten. Första steget är 14.
import { ARENOR } from './world.js';
import { BOSSAR } from './boss.js';
import * as T from '../lib/three.js';
import { beamMat, U } from './gfx.js';
import { LAGER } from './lagerplats.js';
import { HAND } from './handelse.js';
import { VIRR } from './virr.js';
const num = c => parseInt(c.slice(1), 16);
export const SAGA0 = 14, KAP = [
  { land: 'Klafsträsk', vag: 'långt söderut och lite åt väster', n: 12, av: 'Samla skärvor i Klafsträsk',
    start: ['Hörnkungen är borta! Jag firade med en kaka. Den var fyrkantig när jag bakade den. Titta nu. Den är RUND.', 'Det visar sig att han höll fast alla världens hörn. Utan honom har någon börjat slipa bort dem. Folk kallar honom Den Runde.', 'Fem kantstenar håller emot, långt utanför kartan du känner. På varje sten sitter en jätte som har glömt varför den sitter där. Hämta stenarna innan Den Runde gör det.', 'Den första ligger i Klafsträsk, långt söderut och lite åt väster. Monstren där har ätit av stenen. Skaka fram tolv skärvor ur dem.'],
    under: ['Klafsträsk ligger bortom Hörnsalen, söderut och åt väster. Monstren där klirrar när de går. Det är skärvorna.'], mitt: ['Fina skärvor! Nu ska du in i dimman. Där ute står tre gamla lyktor som visar vägen till Näckrosdammen.', 'Grodorna har släckt dem. De tycker om mörker och dålig stämning. Tänd lyktorna igen.'],
    boss: ['Mor Klafs sitter i Näckrosdammen. Hennes tunga är lång som en söndag. Slå när den ligger på marken, och spring när hon drar in luft.'] },
  { land: 'Korallkusten', vag: 'västerut så långt det går', n: 14, av: 'Samla skärvor vid Korallkusten',
    start: ['Den första kantstenen! Ställ den på bordet. Nej, inte på duken.', 'Hör här. Grannens hus har tappat ett hörn i natt. De bor i en tårtbit nu.', 'Nästa sten finns vid Korallkusten, västerut så långt det går. Kapten Klo använder den som ankare. Han har ett helt skepp på ryggen och ingen besättning som orkar säga emot.', 'Hans gamla besättning har skickat flaskpost. Fem flaskor ligger på stranden. Läs dem, så vet vi vad han är rädd för.'],
    under: ['Korallkusten ligger rakt västerut. Ta badkaret mellan öarna.'], mitt: ['Alla fem lästa! Han blir alltså yr. Det kan man leva på.', 'Men två av hans mästare vaktar stranden. De har eget namn och dåligt humör. Utan dem är han ensam.'],
    boss: ['Kapten Klo springer i sidled, så stå aldrig bredvid honom. När han har sprungit klart är han yr. Då kliver du ombord.'] },
  { land: 'Rostklyftan i nordväst', vag: 'långt åt nordväst', n: 14, av: 'Samla skärvor i klyftan',
    start: ['Två stenar. Jag har byggt en hylla till dem. Den hade fyra hörn när jag började.', 'I klyftan långt i nordväst bor något som heter Slurp. Det är inte ett namn, det är ett ljud. Det sista man hör.', 'Slurp har svalt stenen. Den kommer nog upp om du ber den. Med något hårt.', 'Larverna där omkring har fått smulorna. Fjorton skärvor till, tack.'],
    under: ['Klyftan ligger åt nordväst, bortom Farfars glänta. Akta sanden. Den är hungrig.'], mitt: ['Bra! Fast skärvorna är tuggade. Någon har smakat på dem.', 'Det går stora spår utanför klyftan. Följ dem. Det är inte Slurp själv, men det är någon i familjen.'],
    boss: ['När Slurp gräver ner sig ska du inte stå still. När den kommer upp ska du inte stå där. I övrigt är det ganska lugnt.'] },
  { land: 'Godislandet', vag: 'rakt norrut', n: 16, av: 'Samla skärvor i Godislandet',
    start: ['Tre stenar! Och min tekanna är rund. Den var i och för sig rund förut.', 'Rakt norrut ligger Godislandet. Ät inget där. Allvarligt. Allt är någon.', 'Gelékungen sitter på Sockertoppen och har klätt in kantstenen i choklad. Han tror att den är en pralin.', 'Det finns en enda snäll pepparkaka där. Per. Han åt sexton skärvor, för han trodde att det var strössel. Följ honom till elden innan någon blir kaffesugen.'],
    under: ['Godislandet ligger rakt norrut. Du känner lukten innan du ser det. Sedan ser du ingenting annat.'], mitt: ['Per är framme! Han lämnade sexton skärvor och ett ben. Benet växer ut, säger han.', 'Jag tvättar skärvorna. Du tar två av kungens mästare så länge.'],
    boss: ['Gelékungen rullar karameller. Ställ dig mellan banorna. Och stå inte där han landar, det går inte att tvätta bort.'] },
  { land: 'Glödlandet', vag: 'åt nordost', n: 16, av: 'Samla skärvor i Glödlandet',
    start: ['Fyra stenar. En kvar innan det är dags för den riktige boven.', 'Den ligger i Glödlandet, åt nordost. Smältmästaren har den i sin ugn. Han försöker göra den till en kula åt Den Runde.', 'Marken är varm. Det lysande är lava. Gå inte på det lysande. Jag säger det för att någon alltid frågar.', 'Sexton skärvor ur monstren där. Blås på dem innan du stoppar dem i fickan.'],
    under: ['Glödlandet ligger åt nordost. Kan man rida över lavan? Ja, om man rider fort och inte frågar djuret.'], mitt: ['Fortfarande varma! Nu måste någon kyla ner ugnen, annars blir han aldrig mör.', 'Snögubben Göran har en kusin, Iskalle. Han är redan där och blåser. Han är en snögubbe i ett lavalandskap, så han har lite bråttom. Vakta honom.'],
    boss: ['Smältmästaren tänder ibland hela golvet. Då finns det tre blå ringar som är svala. Spring dit direkt, inte strax.'] },
  { land: 'Slätlandet', vag: 'långt österut', n: 18, av: 'Samla skärvor i Slätlandet',
    start: ['Alla fem kantstenarna! Hör du? Det är tyst. Han vet.', 'Den Runde sitter på Kulbanan i Slätlandet, långt österut. Där finns inte ett enda hörn. Träden är bollar. Kullarna är bollar. Jag såg en fyrkantig fågel flyga in. En rund kom ut.', 'Han är inte ond. Han tycker bara att allt vore bättre utan kanter. Det är nästan värre.', 'Hans slipare bär med sig det de har slipat bort. Ta tillbaka arton skärvor, så har vi något att laga världen med.'],
    under: ['Slätlandet ligger långt österut. Allt som är runt där borta är inte snällt. Det mesta, faktiskt.'], mitt: ['Arton! Det räcker till fyra riktiga hörn. Sätt tillbaka dem där ute, så rullar han sämre.', 'Sliparna vaktar platserna. De tycker inte om kanter, så peka på dem med något vasst.'],
    boss: ['Den Runde rullar tills han blir yr. Krymper cirkeln så går du in i den. Och kom ihåg: du har något han inte har. Kanter.'] },
];
const slut = SAGA0 + KAP.length * 4;
export const SAGASLUT = slut;
const fyrGeo = () => { const g = new T.BoxGeometry(2.4, 1, 2.4); g.translate(0, .5, 0); g.setIndex([...g.index.array].filter((_, i) => { const f = (i / 6) | 0; return f !== 2 && f !== 3; })); return g; };
export const Saga = {
  // Ljus som syns långt bort över sådant som är värt att hitta: [x, z, färg]
  fyrTick(dt) {
    const p = this.p, L = this.fyrar = this.fyrar || []; if ((this.fyT = (this.fyT || 0) - dt) < 0) { this.fyT = 1; const W = []; if (!this.G && !this.title) this.fyrVill(W); for (const f of L) f.vill = 0;
      for (const [k, x, z, col, A = 1, h = 60] of W.sort((a, b) => Math.hypot(a[1] - p.x, a[2] - p.z) - Math.hypot(b[1] - p.x, b[2] - p.z)).slice(0, 8)) { let f = L.find(f => f.k === k); if (!f) { f = L.find(f => !f.vill && f.a <= 0) || null; if (!f) { const m = new T.Mesh(this.fyGeo = this.fyGeo || fyrGeo(), beamMat.clone()); for (const q in U) m.material.uniforms[q] = U[q]; m.material.uniforms.uBF = { value: .55 }; m.renderOrder = 6; m.frustumCulled = false; this.scene.add(m); f = { m }; L.push(f); } f.a = .01; f.k = k; const c = num(col); f.m.material.uniforms.uBCol.value.set((c >> 16) / 255, (c >> 8 & 255) / 255, (c & 255) / 255); f.m.position.set(x, this.t.world.colH(Math.floor(x), Math.floor(z)), z); f.m.scale.y = h; f.x = x; f.z = z; } f.vill = A; } }
    for (const f of L) { const d = Math.hypot(f.x - p.x, f.z - p.z), v = f.vill ? f.vill * Math.min(1, Math.max(0, (d - 14) / 30)) : 0; f.a += Math.max(-dt, Math.min(dt, v - f.a)); f.m.visible = f.a > .02; f.m.material.uniforms.uBA.value = f.a; }
  },
  fyrVill(W) { this.pekFyr(W); this.jaktFyr(W); const p = this.p, w = this.t.world; if (this.s.quest > 4) for (const s of [...w.fixed, ...w.stampCache.values()]) if (s && s.kind === 'grotta' && !this.tagen(s.id) && Math.hypot(s.x - p.x, s.z - p.z) < 280) W.push([s.id, s.x + (s.pl ? s.pl.inx : 0) + .5, s.z + 50, '#c49aff', s.n ? 1 : .6]); if (this.s.quest > 4) for (const v of VIRR) if (Math.hypot(v.x - p.x, v.z - p.z) < 420) W.push([v.id, v.x + .5, v.z + .5, v.tva ? '#ff9a3c' : '#7a5cff', 1, 75]); if (this.s.quest > 4) for (const l of LAGER) if (!this.lagFri(l.id) && l.L < this.s.level + 9 && Math.hypot(l.x - p.x, l.z - p.z) < 330) W.push([l.id, l.x + .5, l.z + .5, '#ff7a4a', .9]); const h = this.ha; if (h && h.typ !== 'vagn' && Math.hypot(h.x - p.x, h.z - p.z) < 900) W.push(['h' + h.id, h.x, h.z, HAND[h.typ].col, 1.2, 95]); },
  sagaNu() { const q = this.s.quest - SAGA0; return q < 0 || q >= KAP.length * 4 ? null : { c: q >> 2, st: q & 3, K: KAP[q >> 2], A: ARENOR[4 + (q >> 2)] }; },
  // Vilket steg man hamnar på när jätten b är besegrad: första jätten som fortfarande står
  sagaEfter() { const n = ARENOR.map(a => a.boss).findIndex(k => !this.s.klar.includes(k)); return n < 0 ? slut : n > 3 ? SAGA0 + (n - 4) * 4 : n ? 6 + n * 2 : 0; },
  sagaMal() {
    const S = this.sagaNu(); if (!S) return null; const { st, K, A } = S, s = this.s, p = this.p, B = BOSSAR[A.boss], dit = () => { const l = Math.hypot(A.x, A.z), x = A.x - A.x / l * 110, z = A.z - A.z / l * 110; return Math.hypot(p.x - A.x, p.z - A.z) < 260 ? {} : { x, z, y: this.t.world.colH(Math.round(x), Math.round(z)) + 8 }; };
    if (!st) return { t: 'Prata med Moster Tröskel', x: this.npc.x, z: this.npc.z, y: this.npc.y + 2.6, sub: 'Kartan kan ta dig till lägret' };
    if (st === 1 || st === 2) { const m = this.uppMal('!saga'); if (m) return m; }
    if (st === 1) return { t: `${K.av} (${s.qn} av ${K.n})`, sub: `Ligger ${K.vag}. Monstren har dem`, ...dit() };
    if (st === 2) return { t: `Besegra mästare i trakten (${s.qn} av 2)`, sub: 'De har eget namn och lyser i en färg', ...dit() };
    return { t: `Besegra ${B.name}`, x: A.x, z: A.z, y: this.stA[A.id].y + 14, sub: s.level < A.L - 3 ? `Bäst från nivå ${A.L - 3}. Du är nivå ${s.level}` : 'Du är redo' };
  },
  sagaDod(e) { // ett monster i kapitlets trakt har fallit
    const S = this.sagaNu(), s = this.s; if (!S || S.st < 1 || S.st > 2 || e.boss || e.add || this.uppM('!saga')) return; const o = this.ytan(e, this.vh); if (Math.hypot(o.x - S.A.x, o.z - S.A.z) > 520) return;
    const n = S.st === 1 ? S.K.n : 2, k = S.st === 1 ? (e.mast ? 3 : 1) : e.mast ? 1 : 0; if (!k) return; s.qn = Math.min(n, s.qn + k); if (S.st === 1) { this.hud.num(e.x, e.y + e.h + 1.6, e.z, k > 1 ? `${k} skärvor` : 'Skärva', 'perf'); this.burst(e.x, e.y + e.h, e.z, 8 * k, '#e8dcff', 5, { e: 1 }); }
    if (s.qn >= n) this.sagaKlar(); else this.hud.quest(this);
  },
  sagaKlar() { const S = this.sagaNu(); this.setQuest(this.s.quest + 1); this.hud.toast(S.st === 1 ? S.K.mitt[0] : S.K.boss[0]); }, // steg 1 eller 2 i kapitlet är gjort
  sagaPrat() { const S = this.sagaNu(), K = S.K; return S.st === 0 ? K.start : S.st === 1 ? K.under : S.st === 2 ? K.mitt : K.boss; },
  sagaVidare() { const S = this.sagaNu(); if (S && !S.st) this.setQuest(this.s.klar.includes(S.A.boss) ? Math.max(this.sagaEfter(), this.s.quest + 4) : this.s.quest + 1); },
  // Mosters tips om de fem stora grottorna
  grottTips() { const s = this.s, T = [['rot', 'Jo, en sak till. Rotkällaren, sydost om Halmbo. Något stort rullar runt där nere på nätterna, och det sitter på fina saker.'], ['honung', 'Förresten, Honungsgraven ute i öknen. Drottningen där sitter på mer än honung.'], ['sand', 'Och så finns Kungens sandlåda bland klipporna i öster. En farao, en skatt och rätt mycket sand.'], ['kyl', 'Du, Kylskåpet i nordväst står öppet igen. Det är inte jag som betalar elen, men någon borde titta till det.'], ['mogel', 'Och Mögelkällaren vid Svampsala luktar ända hit. Någon måste ner. Jag tänkte på dig.']], L = { rot: 4, honung: 8, sand: 12, kyl: 14, mogel: 21 }; return T.find(([k]) => !s.upp[k] && s.level >= L[k] - 3 && !(this.gro('grotta' + ({ rot: 1, honung: 2, kyl: 3, sand: 4, mogel: 5 })[k]) & 4)); },
};
