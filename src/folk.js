// Folk i byarna och deras uppdrag. Blandas in i Game.
import { MODELS, propGeo, hero } from './models.js';
import './saker.js';
import { Vox, cached } from './vox.js';
import { BYAR } from './byar.js';
import { LAGER } from './lagerplats.js';
import { VILLAGE, SEA } from './world.js';
import { GROTTOR, plan } from './grottor.js';
import { animate } from './anim.js';
import { play } from './audio.js';
import { makeItem, rollR, SLOTS } from './items.js';
import { KLOSS } from './unika.js';
import { MINI } from './halor.js';
const rnd = Math.random, fl = Math.floor, PI = Math.PI;
const angD = (a, b) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; };
const by = i => BYAR[i], P0 = { village: VILLAGE, by1: by(0), by2: by(1), by3: by(2), by4: by(3) };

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
const NPCN = Object.fromEntries(FOLK.map(f => [f.id, f.n])); NPCN.moster = 'Moster Tröskel';

// Uppdragen. mal.t: dod, sak, fanga, till, grotta, ring, prov
export const UPP = {
  hons: { vem: 'farmor', n: 'Rymliga höns', L: 2, mal: { t: 'fanga', n: 4, txt: 'Fånga höns', at: [[-22, 10], [20, 22], [-14, 26], [24, -10]] }, start: ['Hönsen har rymt igen! Fyra stycken. De tog med sig nyckeln till hönshuset också.', 'Spring ikapp dem. De är snabba men har ingen plan.'], under: ['Hör du kackel? Då är du nära. Hör du skratt är det bara jag.'], klar: ['Alla fyra! Och en av dem har värpt i din ryggsäck. Behåll det.', 'Här är lite sparpengar. Säg inget till hönsen.'], ger: { g: 40, xp: 9, kloss: 2 } },
  soppa: { vem: 'limpa', n: 'Dagens soppa', L: 2, mal: { t: 'dod', m: ['skivling'], n: 8, txt: 'Besegra skivlingar' }, start: ['Soppan behöver svamp. Svampen här omkring har börjat gå, så den kommer inte av sig själv.', 'Åtta skivlingar borde räcka. Helst utan skor.'], under: ['Vattnet kokar. Jag väntar bara på svampen.'], klar: ['Perfekt! Den sista vinkade till och med åt mig.', 'Ta en portion. Och den här, den låg i grytan när jag köpte den.'], ger: { g: 45, xp: 8, it: 1 } },
  rot: { vem: 'lykta', n: 'Ljus i Rotkällaren', L: 4, mal: { t: 'grotta', id: 'grotta1', txt: 'Besegra Storkotten i Rotkällaren' }, start: ['Jag är grottforskare. Jag har forskat på alla grottor utom de läskiga.', 'Rotkällaren ligger sydost om byn, i kullen. Något stort rullar runt där inne på nätterna.', 'Dörren till stora salen är låst. Nyckeln finns i något av rummen. Lycka till! Jag vaktar utsidan.'], under: ['Än? Jag har vaktat utsidan jättebra så här långt.'], klar: ['Du kom ut igen! Då kan jag skriva ”ofarlig” på kartan.', 'Det finns fler grottor. De har en port och ljus utanför. Och kolla efter spruckna väggar.'], ger: { g: 90, xp: 12, it: 2, kloss: 2 } },
  post: { vem: 'postis', n: 'Posten ska fram', L: 6, mal: { t: 'till', steg: ['kapten', 'frostina', 'murkla', 'vindla'], txt: 'Bär ut posten' }, start: ['Jag har fyra brev och två onda knän. Du ser var det här är på väg.', 'Torrköping, Brrby, Svampsala och Molnköping. Fyra byar, fyra brev. Ta det lugnt, de är redan tio år sena.'], under: ['Breven delar inte ut sig själva. Jag har provat.'], klar: ['Alla fyra! Då är jag i kapp med posten för första gången i mitt liv.', 'Ta reservskärmen. Den är gul så att folk ska hinna låtsas vara borta.'], ger: { g: 300, xp: 22, it: 3, segel: 'post' }, rep: { kapten: ['Ett brev! Från havet?', '”Hej. Vi har flyttat. Vänta inte. Havet.” Hm. Det är säkert ett skämt.'], frostina: ['Post? Sist det kom post var jag brunett.', '”Grattis, ni har vunnit en frys.” Ja, det kan vi alltid ha.'], murkla: ['Ett brev från läroverket: jag är antagen som student!', 'Det är sextio år sent. Jag är rektor. Jag tackar ja ändå.'], vindla: ['Hur kom du upp hit? Och varför?', '”Till Er där uppe: vill ni vara snälla och sluta tappa saker.” Oförskämt. Hör, något föll.'] } },
  skepp: { vem: 'kapten', n: 'Ett skepp till torsdag', L: 9, mal: { t: 'sak', geo: 'planka', n: 5, txt: 'Hitta skeppsplankor', label: 'Ta plankan', at: [[-34, 12], [38, -18], [-12, 40], [18, 44], [-30, -34]] }, start: ['Mitt skepp har fått hål. Det gör inget just nu, för det finns inget vatten, men på torsdag kan det bli pinsamt.', 'Fem plankor blåste bort runt byn. Hämta dem så är vi klara när havet kommer.'], under: ['Fem plankor, sjöman! Tiden och ebben väntar. Mest ebben.'], klar: ['Som ny! Känner du? Så fast mark har jag aldrig seglat på.', 'Din hyra, sjöman.'], ger: { g: 160, xp: 11, kloss: 3 } },
  napp: { vem: 'napp', n: 'Fel sorts napp', L: 9, mal: { t: 'dod', m: ['surrfia', 'knallfro'], n: 10, txt: 'Besegra surrfiar och knallfrön' }, start: ['Jag lägger ut bete, och vad får jag? Surrfiar. Och knallfrön. Ett small i hinken i går.', 'Ta bort tio stycken, så kanske fisken vågar sig fram ur sanden.'], under: ['Tyst! Det rörde sig i dynen. Nej, det var dynen.'], klar: ['Lugnt och skönt. Fortfarande ingen fisk, men nu är det tyst om det.', 'Jag fick upp den här. Den är inte ens våt.'], ger: { g: 170, xp: 11, it: 2 } },
  honung: { vem: 'kajsa', n: 'Drottningens honung', L: 8, mal: { t: 'grotta', id: 'grotta2', txt: 'Besegra Drottning Surr i Honungsgraven' }, start: ['Honung är guld här ute. Och allt guld sitter i Honungsgraven, söder om byn.', 'Drottning Surr delar inte med sig. Övertala henne. Med något vasst.'], under: ['Kom inte tillbaka utan att vara kladdig.'], klar: ['Du är helt gul! Underbart. Stå still så skrapar jag.', 'Din andel. Nästan hela, faktiskt.'], ger: { g: 260, xp: 14, it: 3 } },
  ved: { vem: 'anga', n: 'Kall bastu', L: 9, mal: { t: 'sak', geo: 'ved', n: 6, txt: 'Samla ved till bastun', label: 'Ta veden', at: [[-30, 6], [32, 12], [-6, 34], [26, -26], [-34, -24], [8, 40]] }, start: ['En bastu utan ved är bara ett skåp. Kylan har kommit in och satt sig på lavarna.', 'Det ligger ved runt byn. Sex trän, sen kan vi svettas som folk.'], under: ['Jag har börjat hacka tänder i takt. Skynda dig.'], klar: ['Nu ryker det! Hör du hur den väser? Det är lycka.', 'Ta det här. Jag kan inte ha metall i bastun ändå.'], ger: { g: 170, xp: 11, it: 2 } },
  nasa: { vem: 'gubben', n: 'Görans näsa', L: 11, mal: { t: 'sak', geo: 'morot', n: 1, vakt: 'hornbagge', txt: 'Hitta Görans näsa', label: 'Ta näsan', at: [[-46, 34]] }, start: ['Psst. Ja, jag pratar. Nej, det är inget konstigt med det. Det konstiga är att jag saknar näsa.', 'En stor hornbagge åt upp den. Eller tog den. Jag har inga händer, så jag kunde inte säga ifrån.'], under: ['Jag känner ingen lukt av att du har den.'], klar: ['Aaah! Tall. Snö. Och dig. Oj. Du borde träffa Ånga.', 'Under min fot ligger en slant. Jag har stått på den i tre vintrar.'], ger: { g: 320, xp: 10, kloss: 2 } },
  kyl: { vem: 'frostina', n: 'Stäng dörren', L: 14, mal: { t: 'grotta', id: 'grotta3', txt: 'Besegra Överkylaren i Kylskåpet' }, start: ['Det var varmare förr. Sedan lämnade någon dörren öppen till Kylskåpet, öster om byn.', 'Där inne sitter Överkylaren. Han är som ett kylskåp fast argare. Få honom att stänga.'], under: ['Det drar fortfarande.'], klar: ['Känner du? Det är bara lite kallt nu. Det är nästan för mycket.', 'Det här har vi sparat till någon modig. Eller dum. Du får välja.'], ger: { g: 420, xp: 15, it: 3, kloss: 3 } },
  prov: { vem: 'murkla', n: 'Provet', L: 18, mal: { t: 'prov', txt: 'Klara Rektor Murklas prov' }, start: ['Så du vill ha en examen? Tre frågor. Alla rätt, annars börjar vi om.'], under: ['Redo för provet?'], klar: ['Godkänd! Vi har inte haft en godkänd sedan taket var tätt.', 'Här är din examensskärm. Den räknas som finklädd.'], ger: { g: 300, xp: 9, segel: 'prov' } },
  prover: { vem: 'spore', n: 'Praktiskt arbete', L: 19, mal: { t: 'dod', m: ['slemkub'], n: 12, txt: 'Besegra slemkuber' }, start: ['Jag skriver om hur slemkuber delar sig. Problemet är att de aldrig slutar.', 'Tolv stycken borde räcka för ett kapitel. De små räknas också, det här är vetenskap.'], under: ['Jag har skrivit titeln. ”Slem: en inledning.” Den är bra.'], klar: ['Tolv! Då kan jag dra en slutsats: de gillar det inte.', 'Du får stå med i fotnoterna. Och få det här.'], ger: { g: 480, xp: 12, it: 3 } },
  mogel: { vem: 'kantarell', n: 'Lärarrummet', L: 21, mal: { t: 'grotta', id: 'grotta5', txt: 'Besegra Professor Mögel i Mögelkällaren' }, start: ['Professor Mögel blev utslängd från lärosätet för att han experimenterade på kaffet.', 'Nu håller han till i Mögelkällaren, sydväst om byn, och ger folk hemläxa. Det måste få ett slut.'], under: ['Akta dig för allt han kallar ”frivilligt”.'], klar: ['Sommarlov! För evigt!', 'Hela byn har samlat ihop till det här. Mest knappar, men ändå.'], ger: { g: 700, xp: 16, it: 3, kloss: 4 } },
  sand: { vem: 'kajsa', krav: 'honung', n: 'Kungens hink', L: 12, mal: { t: 'grotta', id: 'grotta4', txt: 'Besegra Farao Skramlotep i Kungens sandlåda' }, start: ['Du är duktig på grottor. Bra, för jag har en till. Kungens sandlåda, österut bland klipporna.', 'Farao Skramlotep ligger på en hink av rent guld. Jag vill bara titta på den. Och sälja den.'], under: ['Hinken, vännen. Tänk på hinken.'], klar: ['Hinken! Den är … plast. Med guldfärg.', 'Affärer är affärer. Här, du ska ha betalt ändå.'], ger: { g: 460, xp: 15, it: 3, kloss: 2 } },
  ring: { vem: 'vinge', n: 'Flygprovet', L: 5, mal: { t: 'ring', txt: 'Flyg genom alla ringar' }, start: ['Du flög hit, så något kan du. Men kan du svänga?', 'Tio ringar, från bryggan och nedåt. Du har tjugofem sekunder från första ringen. Rör du marken är det slut.', 'Titta nedåt för fart, uppåt för att bromsa. Hoppa när du är redo.'], under: ['Ringarna hänger kvar. Hoppa från bryggan när du är redo.'], klar: ['Tio av tio! Jag har elever som fortfarande sitter i träden.', 'Molnskärmen är din. Den syns inte mot himlen, så vinka gärna.'], ger: { g: 180, xp: 10, segel: 'moln' } },
  mjol: { vem: 'fluff', n: 'Tappat mjöl', L: 5, mal: { t: 'sak', geo: 'knyte', arg: '#f4f0e4', n: 5, mark: 1, txt: 'Hämta mjölsäckarna på marken', label: 'Ta säcken', at: [[-34, 20], [26, 30], [40, -22], [-12, -44], [-44, -18]] }, start: ['Fem säckar molnmjöl blåste över kanten. Rakt ner. Jag hörde en duns, ett ”aj” och tre dunsar till.', 'Hämta dem åt mig? Varmluften tar dig upp igen.'], under: ['Säckarna ligger under oss någonstans. Akta huvudet, jag letar också.'], klar: ['Alla fem! Lite platta, men det är mjöl.', 'Här, och hälsa den som sa aj.'], ger: { g: 140, xp: 10, it: 2 } },
};
const PROV = [
  ['Hur många hörn har en kub?', ['Åtta', 'Sex', 'Det beror på vem som frågar'], 0], ['Vad gör man när marken lyser röd?', ['Ställer sig mitt i', 'Rullar undan', 'Skriver ett klagomål'], 1], ['Vad är en skivling?', ['En svamp med ben', 'En pannkaka', 'En släkting till rektorn'], 0],
  ['Vad händer om man slår ett knallfrö?', ['Det blommar', 'Det tackar', 'Det smäller'], 2], ['Hur dödar man ett skelett?', ['En gång', 'Två gånger', 'Med mjölk'], 1], ['Varför har Molnköping ingen källare?', ['Den ramlade ner', 'De är rädda för råttor', 'Det har de visst'], 0], ['Vad gör en varm luftpelare?', ['Torkar håret', 'Lyfter den som flyger', 'Ingenting på måndagar'], 1],
];

export const Folk = {
  // ---- figurer ----
  folkNy(d) {
    const f = { ...d, st: {}, bx: d.x, bz: d.z }; const b = P0[d.by]; if (b) { f.x = b.x + .5 + d.x; f.z = b.z + .5 + d.z; const s = this.t.world.fixed.find(s => s.id === d.by); f.y = s.y + 1 + (d.dy || 0); }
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
    const S = this.s.upp; for (const k in UPP) if (UPP[k].vem === f.id && S[k] && S[k].st === 2) return ['klar', k];
    for (const k in S) if (S[k].st === 1 && UPP[k] && UPP[k].mal.t === 'till' && UPP[k].mal.steg[S[k].n] === f.id) return ['klar', k, 1];
    for (const k in UPP) if (UPP[k].vem === f.id && !S[k] && (!UPP[k].krav || S[UPP[k].krav]?.st === 3)) return ['ny', k]; return null;
  },
  folkPrat(f) {
    const s = this.s, h = this.hud, S = s.upp, v = this.folkVill(f), bod = () => f.bod && this.oppnaBod(f), sista = L => [...L]; play('talk');
    if (v && v[0] === 'klar') {
      const k = v[1], U = UPP[k]; if (v[2]) { h.samtal(f.n, U.rep[f.id], () => { S[k].n++; if (S[k].n >= U.mal.steg.length) { S[k].st = 2; h.toast(`Alla brev är framme. Tillbaka till ${NPCN[U.vem]}.`); } else h.toast(`Nästa brev går till ${NPCN[U.mal.steg[S[k].n]]}.`); play('rare'); this.persist(); }); return; }
      h.samtal(f.n, U.klar, () => this.uppGe(k)); return;
    }
    if (v) { const k = v[1], U = UPP[k], hard = U.L > s.level + 2; h.samtal(f.n, sista(U.start), null, [[hard ? `Jag tar det (nivå ${U.L})` : 'Jag hjälper till', () => { this.uppStart(k); if (U.mal.t === 'prov') this.prov(f, k); }], ...(f.bod ? [['Visa varorna', bod]] : []), ['Inte nu', () => {}]]); return; }
    const pa = Object.keys(UPP).find(k => UPP[k].vem === f.id && S[k] && S[k].st === 1); if (pa) { const U = UPP[pa]; h.samtal(f.n, U.under, null, U.mal.t === 'prov' ? [['Fråga på', () => this.prov(f, pa)], ['Inte nu', () => {}]] : f.bod ? [['Visa varorna', bod], ['Hej då', () => {}]] : null); return; }
    h.samtal(f.n, [f.prat[rnd() * f.prat.length | 0]], bod);
  },
  oppnaBod(f) { const L = this.s.level, B = this.bodar = this.bodar || {}; let b = B[f.id]; if (!b || b.L !== L) { b = B[f.id] = { L, t: f.bod, karta: f.karta, items: Array.from({ length: f.lyx ? 5 : 6 }, (_, i) => makeItem(L + (f.lyx ? 1 : 0), this.s.cls, { slot: SLOTS[i % 6], r: Math.max(f.lyx ? 2 : 0, Math.min(f.lyx ? 4 : 3, rollR(null, f.lyx ? 4 : 2.2))) })) }; } this.hud.oppnaBod(b); },

  // ---- uppdrag ----
  uppL(U) { return Math.max(U.L, Math.min(this.s.level, U.L + 5)); },
  uppStart(k) { const s = this.s, U = UPP[k]; if (s.upp[k]) return; s.upp[k] = { st: 1, n: 0, tag: [] }; s.folj = k; if (U.mal.t === 'grotta' && this.gro(U.mal.id) & 4) s.upp[k].st = 2; this.hud.banner(U.n, s.upp[k].st === 2 ? 'Det har du redan gjort!' : 'Nytt uppdrag'); play('level'); this.hud.quest(this, 1); this.persist(); },
  uppFram(k, n = 1) { const s = this.s, q = s.upp[k], U = UPP[k]; if (!q || q.st !== 1) return; q.n += n; const N = U.mal.n || 1; if (q.n >= N) { q.st = 2; play('level'); this.hud.toast(`${U.n}: klart! Tillbaka till ${NPCN[U.vem]}.`); } else this.hud.toast(`${U.mal.txt}: ${q.n} av ${N}`); if (s.folj === k) this.hud.quest(this); this.persist(); },
  uppHand(t, v) { // något har hänt i världen
    const S = this.s.upp; if (!S) return; for (const k in S) { const U = UPP[k]; if (!U || S[k].st !== 1 || U.mal.t !== t) continue; if (t === 'dod') { if (U.mal.m.includes(v.type)) { const q = S[k]; q.n++; if (q.n >= U.mal.n) { q.n--; this.uppFram(k); } else if (this.s.folj === k) this.hud.quest(this); } } else if (t === 'grotta' && U.mal.id === v) this.uppFram(k); }
  },
  uppGe(k) {
    const s = this.s, U = UPP[k], g = U.ger, L = this.uppL(U), p = this.p; s.upp[k].st = 3; if (s.folj === k) s.folj = null; const gu = Math.round(g.g * (1 + (L - U.L) * .12)); s.gold += gu; this.xp(Math.round(this.eXp(L) * g.xp)); play('chest'); this.burst(p.x, p.y + 1.4, p.z, 30, '#ffe27a', 6, { e: 1 });
    const x = p.x + Math.sin(p.yaw) * 1.6, z = p.z + Math.cos(p.yaw) * 1.6; if (g.it) this.later(.3, () => this.drop(makeItem(L + 1, s.cls, { r: g.it }), x, p.y + 1, z)); for (let i = 0; i < (g.kloss || 0); i++) this.later(.4 + i * .15, () => this.dropB(x, p.y + 1, z)); if (g.segel) this.later(1.6, () => this.segel(g.segel));
    const n = Object.values(s.upp).filter(q => q.st === 3).length; this.hud.banner(U.n + ', klart!', `+${gu} mynt. ${n} av ${Object.keys(UPP).length} uppdrag`); this.hud.quest(this); this.persist();
  },
  segel(k) { const s = this.s; if (s.segel.includes(k)) return; s.segel.push(k); s.segelNu = k; this.redress(); play('legend'); this.hud.gotX(SEGEL[k].n, 'Byt skärm under Djur', SEGEL[k].col, 'skarm'); this.persist(); },
  // Saker, höns och ringar som hör till pågående uppdrag
  uppTick(dt) {
    const s = this.s, p = this.p, D = this.uppD = this.uppD || {}; this.upT = (this.upT || 0) - dt; const kolla = this.upT <= 0; if (kolla) this.upT = .6;
    for (const k in UPP) {
      const U = UPP[k], q = s.upp[k], b = P0[FOLK.find(f => f.id === U.vem).by], d = D[k]; if (!q || q.st !== 1) { if (d) this.uppBort(k); continue; } const M = U.mal;
      if (M.t === 'sak' || M.t === 'fanga') {
        if (kolla && Math.hypot(b.x - p.x, b.z - p.z) < 100) { const E = D[k] || (D[k] = { l: [] }); M.at.forEach(([x, z], i) => { if (q.tag.includes(i) || E.l[i]) return; const X = b.x + x + .5, Z = b.z + z + .5; if (!this.t.ready(fl(X), fl(Z))) return; const Y = this.friMark(X, Z, M.mark || 1);
          if (M.t === 'fanga') { const a = MODELS.hona(); a.root.scale.setScalar(.9); this.scene.add(a.root); E.l[i] = { a, x: X, y: Y, z: Z, hx: X, hz: Z, vx: 0, vy: 0, vz: 0, r: .3, h: .7, lift: 0, yaw: rnd() * 6, st: {}, ork: 3 }; E.l[i].pr = { kind: 'hons', k, i, x: X, y: Y, z: Z, r: 1.9, label: 'Fånga hönan' }; this.props.push(E.l[i].pr); }
          else { E.l[i] = { pr: this.prop({ kind: 'sak', k, i, x: X, y: Y, z: Z, geo: propGeo[M.geo](M.arg), sc: 1.5, r: 2.3, label: M.label, snurr: 1 }) }; if (M.vakt) this.mast(this.spawn(M.vakt, X + 3, Z, this.uppL(U), { noDe: 1 }), 1); } }); }
        if (M.t === 'fanga' && D[k]) for (const h of D[k].l) if (h && !h.bort) this.honsTick(h, dt);
      } else if (M.t === 'ring') this.ringTick(k, q, b, dt, kolla);
    }
  },
  friMark(x, z, over) { let y = this.t.world.colH(fl(x), fl(z)) + 1; for (let i = 0; i < 24 && this.t.solid(fl(x), y, fl(z)); i++) y++; return Math.max(y, SEA + 1); },
  uppBort(k) { const E = this.uppD && this.uppD[k]; if (!E) return; for (const o of E.l || []) if (o) { if (o.pr) this.bort(o.pr); if (o.a) this.scene.remove(o.a.root); } for (const m of E.r || []) this.scene.remove(m.m); delete this.uppD[k]; },
  sakTa(o) { const q = this.s.upp[o.k]; if (!q) return; q.tag.push(o.i); play('loot'); this.burst(o.x, o.y + .6, o.z, 14, '#ffe27a', 4, { e: 1 }); this.bort(o); const E = this.uppD[o.k]; if (E && E.l[o.i]) { if (E.l[o.i].a) this.scene.remove(E.l[o.i].a.root); E.l[o.i].bort = 1; } if (o.kind === 'hons') { play('hona'); this.hud.num(o.x, o.y + 1.4, o.z, ['Kack!', 'Mutter!', 'Oj!'][rnd() * 3 | 0], 'perf'); } this.uppFram(o.k); },
  honsTick(h, dt) {
    const p = this.p, dx = h.x - p.x, dz = h.z - p.z, d = Math.hypot(dx, dz), a = h.a; a.root.visible = d < 80; if (d > 80 || !this.t.ready(fl(h.x), fl(h.z))) return; let v = 0;
    if (d < 8 && h.ork > 0) { h.ork -= dt; h.pw = (h.pw || 0) - dt; if (h.pw <= 0 || h.wx || h.wz) { h.pw = .4 + rnd() * .5; h.py = Math.atan2(dx, dz) + (rnd() - .5) * (h.wx || h.wz ? 3 : 1.6); } v = 7.6; if (rnd() < dt * 1.5) play('hona', .4); } else { h.ork = Math.min(3, h.ork + dt * (h.ork <= 0 || h.vila ? .8 : .4)); h.vila = h.ork < 1.6; if (h.vila && d < 8) { v = 0; if (rnd() < dt * 5) this.burst(h.x, h.y + .8, h.z, 1, '#ffffff', 1); } else { h.t = (h.t || 0) - dt; if (h.t < 0) { h.t = 1 + rnd() * 3; h.go = rnd() < .5; h.py = Math.hypot(h.x - h.hx, h.z - h.hz) > 9 ? Math.atan2(h.hx - h.x, h.hz - h.z) : rnd() * 6.28; } v = h.go ? 1.6 : 0; } if (h.vila && h.ork < 1.55 && d < 8) h.ork += dt * .2; }
    h.vx = Math.sin(h.py || 0) * v; h.vz = Math.cos(h.py || 0) * v; h.vy -= 27 * dt; this.move(h, dt); if ((h.wx || h.wz) && h.ground && v > 2) h.vy = 8; if (v) h.yaw += angD(h.yaw, h.py) * Math.min(1, dt * 10); h.st.speed = v; h.st.air = !h.ground; h.pr.x = h.x; h.pr.y = h.y; h.pr.z = h.z; this.pose2(h, dt);
  },
  ringBana(b) { const R = []; let a = PI / 2, x = b.x + 27, z = b.z + .5, y = 62.2; for (let i = 0; i < 10; i++) { R.push([x, y, z, a]); a += i < 3 ? .34 : i < 6 ? -.62 : .5; x += Math.sin(a) * 17; z += Math.cos(a) * 17; y -= 1.75; } return R; },
  ringTick(k, q, b, dt, kolla) {
    const p = this.p, D = this.uppD, d = Math.hypot(b.x - p.x, b.z - p.z); if (!D[k]) { if (d > 150) return; D[k] = { i: 0, t: 0, r: this.ringBana(b).map(([x, y, z, a], i) => { const m = this.mesh(propGeo.ring(i === 9 ? '#8df07a' : '#ffd34d'), x, y, z, a); return { m, x, y, z, a }; }) }; }
    const E = D[k], N = E.r.length; if (d > 230) { this.uppBort(k); return; } if (E.i > 0) { E.t += dt; if (E.t > 25 || !p.glide && p.ground) { this.hud.toast(E.t > 25 ? `Tiden tog slut vid ring ${E.i + 1}.` : `Du landade efter ${E.i} ${E.i > 1 ? 'ringar' : 'ring'}. Varmluften tar dig upp igen.`); play('no'); E.i = 0; E.t = 0; } }
    E.r.forEach((r, i) => { const n = i === E.i; r.m.visible = i >= E.i && i < E.i + 4; r.m.scale.setScalar(n ? 1 + Math.sin(this.time * 6) * .05 : .8); }); const r = E.r[E.i]; if (p.glide && Math.hypot(p.x - r.x, p.y + 1 - r.y, p.z - r.z) < 4) { E.i++; play('ton' + (E.i & 3), 0); this.fx(6, r.x, r.y, r.z, 3, '#fff6c8', .2); this.burst(r.x, r.y, r.z, 22, '#ffe27a', 7, { e: 1, g: 2 }); p.gs = Math.min(24, p.gs + 2.5); if (E.i >= N) { this.hud.banner(`${E.t.toFixed(1).replace('.', ',')} sekunder!`, 'Alla ringar'); this.uppFram(k); this.uppBort(k); return; } this.hud.num(p.x, p.y + 2.6, p.z, `${E.i} av ${N}`, 'perf'); }
  },
  prov(f, k) {
    const F = [...PROV].sort(() => rnd() - .5).slice(0, 3); let i = 0; const nasta = () => { const [t, sv, r] = F[i]; this.hud.samtal(f.n, [`Fråga ${i + 1}. ${t}`], null, sv.map((x, n) => [x, () => { if (n === r) { play('perfect'); if (++i < 3) nasta(); else { const q = this.s.upp[k]; q.st = 2; this.hud.samtal(f.n, UPP[k].klar, () => this.uppGe(k)); } } else { play('no'); this.hud.samtal(f.n, [['Fel! Men svarat med självförtroende.', 'Nej. Skriv ner det, så glömmer du det ordentligt.', 'Fel. Svampen bakom dig visste.'][rnd() * 3 | 0], 'Kom tillbaka när du har pluggat. Eller gissat bättre.'], () => {}); } }])); }; nasta();
  },
  // Vart man ska i ett uppdrag
  uppMal(k) {
    const s = this.s, U = UPP[k], q = s.upp[k], p = this.p, bar = o => o && { x: o.x, z: o.z, y: o.y + 2.8 }, npc = id => id === 'moster' ? bar(this.npc) : bar((this.folk || []).find(f => f.id === id)) || null; if (!U || !q) return null; const M = U.mal;
    if (q.st === 2) return { t: `Tillbaka till ${NPCN[U.vem]}`, sub: U.n, ...npc(U.vem) };
    if (M.t === 'dod') { const e = this.en.filter(e => !e.dead && M.m.includes(e.type)).sort((a, b) => this.dTo(a) - this.dTo(b))[0]; return { t: `${M.txt} (${q.n} av ${M.n})`, sub: U.n, ...(e ? { x: e.x, z: e.z, y: e.y + e.h + 1 } : {}) }; }
    if (M.t === 'sak' || M.t === 'fanga') { const E = this.uppD && this.uppD[k], b = P0[FOLK.find(f => f.id === U.vem).by]; let bd = 1e9, m = null; M.at.forEach(([x, z], i) => { if (q.tag.includes(i)) return; const o = E && E.l[i], X = o ? o.pr.x : b.x + x, Z = o ? o.pr.z : b.z + z, d = Math.hypot(X - p.x, Z - p.z); if (d < bd) { bd = d; m = { x: X, z: Z, y: (o ? o.pr.y : this.t.world.colH(X, Z) + 1) + 1.8 }; } }); return { t: `${M.txt} (${q.n} av ${M.n})`, sub: U.n, ...m }; }
    if (M.t === 'till') return { t: `Brev till ${NPCN[M.steg[q.n]]}`, sub: `${U.n}, ${P0[FOLK.find(f => f.id === M.steg[q.n]).by].n || 'Halmbo'}`, ...npc(M.steg[q.n]) };
    if (M.t === 'grotta') { const g = GROTTOR.find(g => g.id === M.id), st = this.t.world.fixed.find(f => f.id === M.id); if (this.G && this.G.s.id === M.id) return { t: `Hitta och besegra ${MINI[g.b].name}`, sub: this.G.k & 2 ? 'Dörren är öppen' : this.G.k & 1 ? 'Du har nyckeln' : 'Leta efter nyckeln' }; return { t: M.txt, sub: `Bäst från nivå ${g.L}`, x: g.x + plan(st).inx, z: g.z + 50, y: st.y + 8 }; }
    if (M.t === 'ring') { const E = this.uppD && this.uppD[k], r = E && E.r && E.r[E.i]; return { t: r && E.i ? `Ring ${E.i + 1} av ${E.r.length}, ${Math.max(0, 25 - E.t | 0)} s` : M.txt, sub: r && E.i ? '' : 'Hoppa från bryggan i Molnköping', ...(r ? { x: r.x, z: r.z, y: r.y } : { x: by(3).x + 22, z: by(3).z, y: 66 }) }; }
    return { t: M.txt, sub: U.n, ...npc(U.vem) };
  },
};
