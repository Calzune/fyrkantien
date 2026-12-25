// Allt som är särskilt: krafter, unika föremål, uppsättningar och kraftklossar
export const ELEM = { // element: namn, färg, mörk färg, siffrans klass
  eld: ['Eld', '#ff9a3c', '#e8542c'], is: ['Is', '#9fe4ff', '#5fb4e8'], blixt: ['Blixt', '#ffe66a', '#f0b020'], gift: ['Gift', '#a4e84a', '#4f9a2a'],
};
export const KRAFT = {
  vag: 'Var tredje attack skickar en eldvåg rakt fram.', aska: 'Var femte träff kallar ner en blixt från himlen.', svart: 'Var tolfte träff öppnar ett svart hål som suger in monster.',
  jatte: 'Tio träffar i rad utan att bli slagen gör dig till jätte i 6 sekunder.', nova: 'Kullerbyttan fryser allt runt omkring dig.', rotter: 'Var sjätte träff får rötter att skjuta upp ur marken.',
  fyrv: 'Var fjärde attack blir ett fyrverkeri som sprutar åt alla håll.', svarm: 'Besegrade monster släpper lös tre arga getingar.', eko: 'Varje träff slår en gång till efter en halv sekund, med 40 % kraft.',
  honor: 'Ungefär en träff av tolv förvandlar monstret till en höna.', regn: 'Byter mellan eld, is, blixt och gift för varje träff.', stjarn: 'Kritiska träffar drar ner en stjärna från himlen.', klot: 'Fyra lysande klot snurrar runt dig och slår det de rör vid.',
  pol: 'Besegrade monster lämnar en giftpöl efter sig.', mynt: 'Kritiska träffar slår loss mynt. Varje mynt du plockar gör dig starkare en stund.', virvel: 'Var åttonde träff lämnar en virvelvind som jagar monster.',
  horn: 'Efter en förmåga stångar ditt nästa slag allt framför dig.', frost: 'Var sjunde träff låter en istapp falla, och den spricker.', sol: 'Varje träff laddar en sol. När den är full bränner den allt runt omkring dig.',
  snal: 'Förmågor kostar 30 % mindre mana.', igel: 'När du blir slagen flyger taggar åt alla håll.', box: 'En träff av sju är en smocka som skickar iväg monstret.', studs: 'Du hoppar nästan dubbelt så högt och slår dig aldrig när du landar.',
  groda: 'Var sjunde träff ringer på en jättegroda som landar på monstret.', kanon: 'Var femte träff skjuter iväg en kanonkula som smäller.', mask: 'Var åttonde träff kommer en mask upp ur marken och tuggar.', kola: 'Var sjunde träff häller ut kola som monster fastnar i.',
  magma: 'Var åttonde träff spricker marken och börjar brinna.', klotr: 'Var tionde träff rullar en jättekula genom allt framför dig.',
  raket: 'Kullerbyttan lämnar en brinnande gata efter sig.', nio: 'Räddar dig från att svimma, en gång var 90:e sekund.', magnet: 'Drar till sig byten långt bortifrån och ger 25 % fler mynt.', spok: 'När du slår ihjäl något följer dess spöke med och slåss åt dig i 8 sekunder.',
};
// slot, kind (vapen), namn, kraft, utseende, rad under namnet, var det finns
const U = (id, slot, kind, name, k, look, txt, from) => ({ id, slot, kind, name, k, look, txt, from });
export const UNIKA = [
  U('solk', 'vapen', 'svard', 'Solklyvaren', 'vag', 'eld', 'Smitt en dag då någon glömde bort att gå in.'), U('askk', 'vapen', 'svard', 'Åskknölen', 'aska', 'blixt', 'Håll den inte högt i oväder. Eller gör det.'),
  U('berta', 'vapen', 'svard', 'Breda Berta', 'jatte', 'jarn', 'Berta var inte bred. Berta var rättvis.'), U('kyl', 'vapen', 'svard', 'Kylskåpsdörren', 'nova', 'is', 'Lampan slocknar när man slår.'), U('hal', 'vapen', 'svard', 'Hål i tillvaron', 'svart', 'natt', 'Väger ingenting, och det är problemet.'),
  U('fyrv', 'vapen', 'bage', 'Fyrverkeriet', 'fyrv', 'eld', 'Får bara användas efter klockan 18.'), U('harpa', 'vapen', 'bage', 'Åskharpan', 'aska', 'blixt', 'Spelar bara en ton. Den räcker.'), U('geting', 'vapen', 'bage', 'Getingboet', 'svarm', 'geting', 'Skaka inte.'),
  U('ekob', 'vapen', 'bage', 'Ekot', 'eko', 'runa', 'Ekot, ekot, ekot.'), U('istb', 'vapen', 'bage', 'Vinterbågen', 'frost', 'is', 'Strängen är en istapp med ambitioner.'),
  U('hons', 'vapen', 'stav', 'Hönsstaven', 'honor', 'hona', 'Kack kack, säger verkligheten.'), U('svart', 'vapen', 'stav', 'Svarta hålet på pinne', 'svart', 'natt', 'Pinnen är det dyra.'), U('regnb', 'vapen', 'stav', 'Regnbågsstaven', 'regn', 'regn', 'I slutet av den finns oftast någon som ångrar sig.'),
  U('stjar', 'vapen', 'stav', 'Stjärnfallet', 'stjarn', 'guld', 'Önska dig något. Gärna skydd.'), U('disko', 'vapen', 'stav', 'Diskokulan', 'klot', 'disko', 'Dansgolvet är där du är.'),
  U('gadd', 'vapen', 'dolk', 'Giftgaddarna', 'pol', 'gift', 'Droppar. Ställ inte på mattan.'), U('visk', 'vapen', 'dolk', 'Ekot och Viskningen', 'eko', 'runa', 'Den ena säger vad den andra menar.'), U('guldg', 'vapen', 'dolk', 'Guldgrävarna', 'mynt', 'guld', 'De luktar plånbok.'),
  U('virv', 'vapen', 'dolk', 'Virvelvindarna', 'virvel', 'vind', 'Rufsar till allt utom din frisyr.'), U('tapp', 'vapen', 'dolk', 'Istapparna', 'frost', 'is', 'Smälter inte. Vi har provat.'),
  // Jättebossarnas egna vapen, ett per klass
  U('rot1', 'vapen', 'svard', 'Rotvältan', 'rotter', 'rot', 'Var en gång Gammelrots lillfinger.', 'gammelrot'), U('rot2', 'vapen', 'bage', 'Rotslungan', 'rotter', 'rot', 'Skjuter grenar på grenar.', 'gammelrot'), U('rot3', 'vapen', 'stav', 'Rotstaven', 'rotter', 'rot', 'Vattnas varannan dag.', 'gammelrot'), U('rot4', 'vapen', 'dolk', 'Rotfruktsknivarna', 'rotter', 'rot', 'För morötter med attityd.', 'gammelrot'),
  U('bag1', 'vapen', 'svard', 'Kungshornet', 'horn', 'bagge', 'Satt fast i en kung alldeles nyss.', 'kungsbagge'), U('bag2', 'vapen', 'bage', 'Hornbågen', 'horn', 'bagge', 'Två horn, en sträng och noll tålamod.', 'kungsbagge'), U('bag3', 'vapen', 'stav', 'Spiran av skal', 'horn', 'bagge', 'Kungligt tung.', 'kungsbagge'), U('bag4', 'vapen', 'dolk', 'Käkarna', 'horn', 'bagge', 'Biter ihop åt dig.', 'kungsbagge'),
  U('sno1', 'vapen', 'svard', 'Snöskyffeln', 'frost', 'sno', 'Bäst i test sju vintrar i rad.', 'snofarfar'), U('sno2', 'vapen', 'bage', 'Spetsen', 'frost', 'sno', 'En halv skida och en hel dröm.', 'snofarfar'), U('sno3', 'vapen', 'stav', 'Farfars käpp', 'frost', 'sno', 'Pekar alltid mot kaffet.', 'snofarfar'), U('sno4', 'vapen', 'dolk', 'Skridskorna', 'frost', 'sno', 'Nyslipade. Storlek 43.', 'snofarfar'),
  U('hor1', 'vapen', 'svard', 'Hörnstenen', 'sol', 'horn', 'Allt annat är runt i jämförelse.', 'hornkungen'), U('hor2', 'vapen', 'bage', 'Vinkelhaken', 'sol', 'horn', 'Nittio grader rakt i mål.', 'hornkungen'), U('hor3', 'vapen', 'stav', 'Kubens spira', 'sol', 'horn', 'Åtta hörn. Alla är arga.', 'hornkungen'), U('hor4', 'vapen', 'dolk', 'Kantstötarna', 'sol', 'horn', 'Perfekta för smalben och bord.', 'hornkungen'),
  U('kla1', 'vapen', 'svard', 'Paddelns hämnd', 'groda', 'trask', 'Paddla inte med den. Den paddlar med dig.', 'klafs'), U('kla2', 'vapen', 'bage', 'Tungspetsen', 'groda', 'trask', 'Elastisk, blöt och skrämmande träffsäker.', 'klafs'), U('kla3', 'vapen', 'stav', 'Kaveldunet', 'groda', 'trask', 'Den som håller i den får aldrig vara ensam.', 'klafs'), U('kla4', 'vapen', 'dolk', 'Näckrosbladen', 'groda', 'trask', 'Vackra, tysta och dyngsura.', 'klafs'),
  U('klo1', 'vapen', 'svard', 'Kaptenens ankare', 'kanon', 'vrak', 'Ska egentligen ligga på botten.', 'kaptenklo'), U('klo2', 'vapen', 'bage', 'Skeppskanonen', 'kanon', 'vrak', 'En båge sa ingen någonsin.', 'kaptenklo'), U('klo3', 'vapen', 'stav', 'Rodret', 'kanon', 'vrak', 'Sväng åt sidan som smäller.', 'kaptenklo'), U('klo4', 'vapen', 'dolk', 'Klorna', 'kanon', 'vrak', 'Går bara att använda i sidled. Nästan.', 'kaptenklo'),
  U('slu1', 'vapen', 'svard', 'Tandpetaren', 'mask', 'sand', 'Satt mellan två tänder. Luktar därefter.', 'slurp'), U('slu2', 'vapen', 'bage', 'Slurpbågen', 'mask', 'sand', 'Gjord av något som en gång var hungrigt.', 'slurp'), U('slu3', 'vapen', 'stav', 'Maskhålet på pinne', 'mask', 'sand', 'Stoppa inte in handen.', 'slurp'), U('slu4', 'vapen', 'dolk', 'Kniv och gaffel', 'mask', 'sand', 'Slurp äter alltid med bestick.', 'slurp'),
  U('gel1', 'vapen', 'svard', 'Polkagrisen', 'kola', 'kola', 'Slicka inte på den mitt i en strid.', 'gele'), U('gel2', 'vapen', 'bage', 'Lakritsbågen', 'kola', 'kola', 'Salt, seg och helt utan samvete.', 'gele'), U('gel3', 'vapen', 'stav', 'Klubban', 'kola', 'kola', 'Räcker hela livet. Ditt eller deras.', 'gele'), U('gel4', 'vapen', 'dolk', 'Glasstrutarna', 'kola', 'kola', 'En i varje hand, som det ska vara.', 'gele'),
  U('sma1', 'vapen', 'svard', 'Eldgaffeln', 'magma', 'magma', 'Rör om i saker som borde lämnas i fred.', 'smaltis'), U('sma2', 'vapen', 'bage', 'Svetslågan', 'magma', 'magma', 'Titta inte rakt in i den.', 'smaltis'), U('sma3', 'vapen', 'stav', 'Ugnen på skaft', 'magma', 'magma', 'Förvärm till tvåhundra grader.', 'smaltis'), U('sma4', 'vapen', 'dolk', 'Glödtängerna', 'magma', 'magma', 'Håll i den kalla änden. Det finns ingen.', 'smaltis'),
  U('run1', 'vapen', 'svard', 'Cirkelsågen', 'klotr', 'parla', 'Det enda runda som fortfarande är vasst.', 'runde'), U('run2', 'vapen', 'bage', 'Halvcirkeln', 'klotr', 'parla', 'Den andra halvan sitter i ett monster.', 'runde'), U('run3', 'vapen', 'stav', 'Kristallkulan', 'klotr', 'parla', 'Den ser framtiden. Den är full av hörn.', 'runde'), U('run4', 'vapen', 'dolk', 'Pärlorna', 'klotr', 'parla', 'Passar till allt utom fred.', 'runde'),
  // Rustning och smycken
  U('tank', 'hjalm', 'hatt', 'Tänkarhatten', 'snal', 'natt', 'Den tänker. Du har den bara på dig.'), U('spokh', 'hjalm', 'horn', 'Spökhornen', 'spok', 'is', 'Bu, fast på riktigt.'), U('igel', 'rustning', null, 'Igelkottsvästen', 'igel', 'rot', 'Kramar undanbedes.'), U('box', 'handskar', null, 'Boxhandskarna', 'box', 'ros', 'Pling pling, första ronden.'),
  U('studs', 'skor', null, 'Studsskorna', 'studs', 'ros', 'Gummi från en mycket glad gummiko.'), U('raket', 'skor', null, 'Raketsockorna', 'raket', 'eld', 'Ett par. Det andra paret hittas i nästa by.'), U('nio', 'amulett', null, 'Nionde livet', 'nio', 'natt', 'Katten vill ha tillbaka det.'), U('magn', 'amulett', null, 'Kylskåpsmagneten', 'magnet', 'ros', 'Souvenir från Halmbo.'),
];
export const UNIK = Object.fromEntries(UNIKA.map(u => [u.id, u]));
export const SETC = '#3fe0a8';
export const SETS = {
  stubb: { name: 'Stubbrytarens', look: 'eldset', helm: 'horn', two: '+12 % skada och starkare eld', four: 'Brinnande monster exploderar när de dör.', g: { atkp: 12, eld: 3 }, n: { hjalm: 'horn', rustning: 'harnesk', handskar: 'grepp', skor: 'kängor' } },
  sno: { name: 'Snöfarfars', look: 'snoset', helm: 'luva', two: '+15 % liv och starkare is', four: 'Frusna monster tar dubbel skada och splittras.', g: { liv: 15, is: 3 }, n: { hjalm: 'mössa', rustning: 'kofta', handskar: 'vantar', skor: 'raggsockor' } },
  ask: { name: 'Åskvallarens', look: 'askset', helm: 'hjalm', two: '+8 % springfart, +8 % kritisk träff och starkare blixt', four: 'Perfekt undanrullning kallar ner blixtar på alla i närheten.', g: { fart: 8, krit: 8, blixt: 3 }, n: { hjalm: 'hjälm', rustning: 'plåtväst', handskar: 'handskar', skor: 'stövlar' } },
  stor: { name: 'Storätarens', look: 'storset', helm: 'gryta', two: '+30 % mynt och suger tillbaka 4 % av skadan som liv', four: 'Livsdrycken ger 50 % mer skada i 10 sekunder.', g: { guld: 30, livstjuv: 4 }, n: { hjalm: 'gryta', rustning: 'förkläde', handskar: 'grytlappar', skor: 'tofflor' } },
};
// Kraftklossar till vapenbygget: namn, färg, vad en kloss gör
export const KLOSS = {
  eld: ['Eldkloss', '#ff7a2b', 'Sätter eld på monster'], is: ['Iskloss', '#7fdcfe', 'Kyler, och fryser till slut'], blixt: ['Blixtkloss', '#ffe149', 'Blixten hoppar mellan monster'], gift: ['Giftkloss', '#8fe03b', 'Gift som blir starkare för varje träff'],
  hjarta: ['Hjärtkloss', '#ff5a77', 'Suger tillbaka liv'], tur: ['Turkloss', '#ffd24b', 'Fler kritiska träffar'],
};
export const KTAK = [4, 5, 6, 8, 10, 12]; // så många kraftklossar ryms, efter vapnets sällsynthet
// Mästare: monster med egna knep
export const MOD = {
  eld: ['Brinnande', '#ff7a2c'], is: ['Isande', '#7fdcff'], snabb: ['Kvick', '#ffe14a'], sten: ['Stenhård', '#b9bcc4'], dela: ['Delbar', '#f08ac0'], gift: ['Giftig', '#8fe03c'], lak: ['Läkande', '#8df07a'], jatte: ['Jättestor', '#ff5a5a'],
};
export const MNAMN = ['Arga Gunnar', 'Sura Berit', 'Store Roland', 'Envisa Kent', 'Grinige Göran', 'Farliga Fia', 'Bittra Birgit', 'Tjuriga Ture', 'Otäcka Olga', 'Vresige Verner', 'Elaka Elsa', 'Butte Bosse', 'Vilda Viola', 'Klumpiga Kurt', 'Snarkande Signe', 'Lömska Lennart'];
