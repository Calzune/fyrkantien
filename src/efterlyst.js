// De efterlysta: åtta jättar som vandrar, flyger, simmar eller gömmer sig, och affischerna om dem. Figurerna finns i eftermodeller.js. Blandas in i Game.
import { MODELS, propGeo } from './models.js';
import './eftermodeller.js';
import { BOSSAR, Boss } from './boss.js';
import { EFTER } from './efterplatser.js';
import { DJUR, NYTTA } from './resor.js';
import { BYAR } from './byar.js';
import { SEA, VILLAGE, hash2 } from './world.js';
import { makeItem, makeUnik, KIND } from './items.js';
import { UNIKA } from './unika.js';
import { play } from './audio.js';
const rnd = Math.random, fl = Math.floor, PI = Math.PI, S = Math.sin, C = Math.cos, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const angD = (a, b) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; };
export { EFTER };

// fly: hur högt den svävar. sov: [hur stor runda den går, fart, höjd] när den inte har sett dig. vak: hur nära du får komma. hem: hur långt från mitten den går
Object.assign(BOSSAR, {
  honan: { name: 'Hönsdrottningen', L: 9, hp: 235, dmg: 1.85, r: 3.6, h: 12.5, sp: 3.6, col: '#fbf7ee', add: 'skivling', sov: [6, 2, 0], vak: 40, tip: 'Hönsen springer i rader. Ställ dig mellan dem.', arg: ['Hon ropar på hela släkten!', 'Nu är hon riktigt fjädrig!'], hej: 'Någon ringde hennes mobil', fall: 'Hönorna har redan valt en ny', bet: 'Hönsen i gården får tillbaka lugnet',
    aff: 'Ingen har sett henne. Alla har hört henne. Hon kommer bara när någon stör hönsen.', led: 'Det finns en hönsgård öster om Torrköping. Klappa inte hönsen. Inte sex gånger i alla fall.' },
  snigel: { name: 'Snigelposten', L: 13, hp: 260, dmg: 1.9, r: 4, h: 11, sp: 1.7, col: '#e4bf86', add: 'hornbagge', sov: [15, 1.7, 0], vak: 9, tip: 'Paketen smäller en stund efter att de har landat.', arg: ['Allt ska ut före klockan fem!', 'Snigelposten inför expressavgift!'], hej: 'Tre veckor försenad och riktigt sur', fall: 'Breven kommer fram till slut', bet: 'Alla paket får rätt adress',
    aff: 'Tjuvlyssnar på vykort. Lämnar slem i brevlådorna. Går till fots mellan tre poststationer.', led: 'Den vandrar vidare då och då. Leta efter slemmet.' },
  nattbuss: { name: 'Nattbussen', L: 17, hp: 250, dmg: 1.95, r: 3.8, h: 9, sp: 5, col: '#8a2438', add: 'skramlare', sov: [0, 0, 0], vak: 12, tip: 'Hoppa undan när den tutar. Efteråt får den motorstopp.', arg: ['Trängsel i mittgången!', 'Nästa hållplats: du!'], hej: 'Linje 13. Biljett, tack!', fall: 'Alla får gå hem i stället', bet: 'Linje 13 läggs ner för gott',
    aff: 'Linje 13. Stannar inte för någon, utom på natten. Passagerarna har inte klagat på länge.', led: 'Hållplatsen ligger i skogen söder om Halmbo. Bussen går bara när det är mörkt.' },
  skatan: { name: 'Stor-Skatan', L: 21, hp: 265, dmg: 1.95, r: 3, h: 8, sp: 5, col: '#5a7ac0', add: 'surrfia', fly: 3.1, sov: [21, 9, 13], vak: 17, tip: 'Hon dyker efter dina mynt. Då är hon på marken.', arg: ['Skatan vill ha mer blänk!', 'Skatan har räknat dina mynt!'], hej: 'Hon såg något som glittrade', fall: 'Alla teskedar är tillbaka', bet: 'Nittio teskedar och en krona får komma hem',
    aff: 'Har stulit nittio teskedar, en krona och Farmors glasögon. Cirklar över sitt bo.', led: 'Titta uppåt. Hon byter bo när någon har varit där.' },
  badanka: { name: 'Badankan', L: 27, hp: 290, dmg: 2, r: 4.2, h: 10, sp: 3, col: '#ffd23c', add: 'surrfia', hem: 11, sov: [7, 1.6, 0], vak: 12, tip: 'När hon har glidit upp på land sitter hon fast.', arg: ['Vattnet är för kallt!', 'Någon har tagit hennes badsalt!'], hej: 'Badrummet är upptaget', fall: 'Proppen är ur', bet: 'Någon annan får bada',
    aff: 'Vägrar lämna badet. Har legat i sedan i tisdags. Ingen vet vilken tisdag.', led: 'Hon flyter i en damm med badrumsgolv. Det finns två sådana.' },
  flyttis: { name: 'Flyttlasset', L: 33, hp: 300, dmg: 2.02, r: 4.4, h: 13, sp: 2.8, col: '#7a5ac8', add: 'nypkrabba', sov: [14, 2.4, 0], vak: 10, tip: 'Akta kvasten, och stå inte under möblerna.', arg: ['Nu ska allt ut!', 'Vem har packat porslinet?!'], hej: 'Kan du ta andra änden av soffan?', fall: 'Huset är till salu', bet: 'Familjen Krabat får tillbaka sitt hus',
    aff: 'Flyttade in i ett hus där det redan bodde folk. Och flyttade sedan vidare, med huset.', led: 'Leta efter flyttlådor. Den stannar aldrig länge på samma ställe.' },
  greta: { name: 'Storsjöodjuret Greta', L: 40, hp: 310, dmg: 2.05, r: 3.4, h: 15, sp: 3.4, col: '#3f9a88', add: 'blackis', hem: 12, sov: [6, 1.8, 6], vak: 14, tip: 'Bubblorna visar var hon kommer upp.', arg: ['Greta tar av sig simglasögonen!', 'Greta gör en bomb!'], hej: 'Bad på egen risk', fall: 'Nu finns det bevis, och ingen kamera', bet: 'Badplatsen öppnar igen',
    aff: 'Alla suddiga bilder är av henne. Hon rör sig med flit när någon fotograferar.', led: 'Hon bor i två tjärnar långt söderut. Titta efter bubblor vid bryggan.' },
  valen: { name: 'Molnvalen', L: 47, hp: 325, dmg: 2.08, r: 4.8, h: 10, sp: 4, col: '#7aa4e0', add: 'gelebit', fly: 3.6, sov: [17, 3.6, 17], vak: 15, tip: 'När den landar kommer en våg. Hoppa, och slå sedan.', arg: ['Molnvalen har svalt ett åskväder!', 'Molnvalen sjunger en oktav högre!'], hej: 'Den simmar i fel hav', fall: 'Det blir uppehåll till helgen', bet: 'Solen får komma fram',
    aff: 'Glömde att det var i havet man skulle simma. Regnar på tvätt med flit.', led: 'Leta i Godislandet, under molnen som inte rör sig.' },
});
for (const E of EFTER) BOSSAR[E.id].eft = E;
Object.assign(DJUR, {
  honan: { n: 'Fickdrottningen', txt: 'Värper mynt. Kräver att bli buren.', sc: .1, col: '#fbf7ee' }, snigel: { n: 'Frimärket', txt: 'Kladdar ner monster så att de går långsamt.', sc: .115, col: '#e4bf86' }, nattbuss: { n: 'Linje 13 junior', txt: 'Kör på monster så att de blir yra.', sc: .115, col: '#e0506a' }, skatan: { n: 'Skatan Sked', txt: '25 % fler mynt av allt.', sc: .13, col: '#5a7ac0' },
  badanka: { n: 'Lilla badankan', txt: 'Läker dig lite var femte sekund. Piper.', sc: .11, col: '#ffd23c' }, flyttis: { n: 'Inneboende Ivar', txt: 'Du tar 10 % mindre skada.', sc: .1, col: '#7a5ac8' }, greta: { n: 'Gretas unge', txt: 'Sticker så att monster blir förgiftade.', sc: .09, col: '#3f9a88' }, valen: { n: 'Dimman', txt: 'Du läker dubbelt så fort när det är lugnt.', sc: .11, col: '#7aa4e0' },
});
Object.assign(NYTTA, { honan: 'hona', snigel: 'slemkub', nattbuss: 'hornbagge', skatan: 'guldgris', badanka: 'skivling', flyttis: 'stenbuse', greta: 'surrfia', valen: 'far' });

// ---- attackerna ----
Object.assign(Boss, {
  // Ett enda skott längs marken
  skott(e, a, v, geo, m, col, max = 2.6, y = 1.1) { const q = this.mesh(geo, e.x + S(a) * 3, e.y + y, e.z + C(a) * 3, a); this.shots.push({ m: q, x: e.x + S(a) * 3, y: e.y + y, z: e.z + C(a) * 3, vx: S(a) * v, vy: 0, vz: C(a) * v, foe: e, dmg: e.dm * m, life: 0, max, seen: new Set(), col, plan: 1 }); },
  lever(e) { return !e.dead && !e.sleep; },
  // Ligger kvar en stund och smäller sedan
  smallare(e, x, z, geo, sc, T, R, m, col, efter) { const M = this.mesh(geo, x, e.y, z, rnd() * 6); M.scale.setScalar(sc); this.tell(0, x, e.y, z, R, R, 0, T, null); const h = this.run((dt, t) => { if (!this.lever(e)) return true; M.scale.setScalar(sc * (1 + (t > T * .5 ? .12 : .04) * Math.abs(S(t * (t > T * .5 ? 22 : 9))))); if (t < T) return; play('boom', .12); this.shake = Math.max(this.shake, .3); this.fx(0, x, e.y + .15, z, R * 1.1, col, .4); this.burst(x, e.y + .6, z, 20, col, 8, { s: .28 }); this.bra(e, R + .1, x, z, m); if (efter) efter(x, z); return true; }, M); h.bos = 1; },

  snigel(e, d, f, r) {
    const tm = e.tm, P2 = e.P2, k = e.n % 5;
    if (k === 2) { // kryper in i huset och snurrar iväg
      const w = 1.1 * tm, n = P2 ? 3 : 2, t = this.rusar(e, n, w, 20, 3.9, 1.15, 3, 0), fart = e.fart; let la = 0; this.hud.num(e.x, e.y + e.h + 1, e.z, 'Expressleverans!', 'alert');
      e.fart = (dt, q) => { const x = e.x, z = e.z; fart(dt, q); if (e.weak > 0) return; e.as.in = 1; e.as.snurr = q * 12; if (q - la > .2 && Math.hypot(e.x - x, e.z - z) > .01) { la = q; this.klister(e, x, z, 2.7, P2 ? 6 : 4.5, '#cfe88a'); } }; return [w, t];
    }
    if (d < 11 && r < .42) { const w = 1.15 * tm, q = clamp(d, 4.5, 8); this.smack(e, e.x + S(f) * q, e.z + C(f) * q, 5.4, 1.2, w, { col: '#e4bf86' }); return [w, 2.2, 2.2]; }
    if (r < .74) { const w = 1 * tm; this.hud.num(e.x, e.y + e.h + 1, e.z, 'Paket till dig!', 'alert'); this.regnar(e, P2 ? 10 : 6, propGeo.postpaket(), 1.7, .5, '#c89058', (x, z) => this.smallare(e, x, z, propGeo.postpaket(), 1.7, 1.15, 3.3, .95, '#ff9a4a')); return [w, P2 ? 3 : 2.4, 1.4]; }
    const w = .9 * tm, n = P2 ? 5 : 3; this.later(w, () => { for (let i = 0; i < n; i++) this.later(i * .42, () => { if (!this.lever(e)) return; play('swing', .1); this.sol(e, 10, f + (i & 1) * PI / 10, 10.5, propGeo.brev(), .65, '#fff8ea'); }); }); return [w, n * .42 + 1.1, 0, 1];
  },
  skatan(e, d, f, r) {
    const tm = e.tm, P2 = e.P2, j = this.jag, k = e.n % 4;
    if (k === 1) { // dyker och tar dina mynt
      const w = 1 * tm, n = P2 ? 3 : 2, t = this.rusar(e, n, w, 29, 3.1, 1, 3.2, 0), fart = e.fart; e.mark = 1; this.hud.num(e.x, e.y + e.h + 3, e.z, 'Blänk!', 'alert'); e.fart = (dt, q) => { const hp = j.hp; fart(dt, q); if (j.hp < hp - 1 && !j.dead) this.skatStold(e); }; return [w, t];
    }
    if (k === 3 && d < 24) { const w = 1.05 * tm, T = P2 ? 2.6 : 1.9; let n = 0; this.hud.num(e.x, e.y + e.h + 3, e.z, 'Hoppa!', 'alert'); e.fart = (dt, q) => { if (q > T) return; e.as.wind = .6 + .4 * S(q * 16); const dx = j.x - e.x, dz = j.z - e.z, l = Math.hypot(dx, dz) || 1; if (l < 28) this.knuff(dx / l * 5 * dt, dz / l * 5 * dt); if (q > n * .85) { n++; this.vag(e, e.x, e.z, 28, 15, .75, '#a8c0f0'); play('wind', .3); } if (rnd() < .8) this.gnista({ x: e.x + rnd() * 4 - 2, y: e.y + 1, z: e.z + rnd() * 4 - 2, vx: dx / l * 22, vy: 1, vz: dz / l * 22, g: 0, l: 0, t: .8, s: .3, c: 0xe8f0ff, e: 1, r: n }); }; return [w, T + 1.2, 1]; }
    if (r < .62) { const w = .8 * tm, v = P2 ? 5 : 3; this.later(w, () => { for (let i = 0; i < v; i++) this.later(i * .4, () => { if (!this.lever(e)) return; const p = this.kring(e), a = Math.atan2(p.x - e.x, p.z - e.z); play('swing', .12); for (let q = -2; q <= 2; q++) this.skott(e, a + q * .2, 17, propGeo.storfjader(), .6, '#c8d8ff', 2); }); }); return [w, v * .4 + .9, 0, 2]; }
    const w = 1 * tm, n = P2 ? 3 : 2; e.mark = 1; const t = this.hoppar(e, n, w, .85, 9, 5.6, 1.15, '#a8c0f0', i => { if (i === n) e.weak = Math.max(e.weak || 0, 2); }); return [w, t + 2.1];
  },
  skatStold(e) { const s = this.s, n = Math.min(Math.round(s.gold * .04), 30 + 5 * s.level); if (n < 1) return; s.gold -= n; e.stulet = (e.stulet || 0) + n; play('coin'); const j = this.jag; this.hud.num(j.x, j.y + 2.4, j.z, `-${n} mynt`, 'me'); this.burst(j.x, j.y + 1.2, j.z, 14, '#ffd34d', 6, { e: 1 }); this.monSag(e, 'Mitt nu!'); },
  badanka(e, d, f, r) {
    const tm = e.tm, P2 = e.P2, k = e.n % 5;
    if (k === 1) { const w = 1.1 * tm, n = P2 ? 2 : 1; this.hud.num(e.x, e.y + e.h + 1, e.z, 'Landgång!', 'alert'); return [w, this.rusar(e, n, w, 21, 4.4, 1.25, 3.6, 0)]; }
    if (k === 3) { const w = 1.1 * tm, n = P2 ? 4 : 3; this.hud.num(e.x, e.y + e.h + 1, e.z, 'Hoppa!', 'alert'); this.later(w, () => { if (!this.lever(e)) return; play('splash'); this.burst(e.x, e.y + .4, e.z, 60, '#bfe9ff', 12, { up: 8, s: .34 }); for (let i = 0; i < n; i++) this.vag(e, e.x, e.z, 34, 13, .85, '#7fd0ff', i * .8); }); return [w, n * .8 + 1.8]; }
    if (d < 15 && r < .34) { const w = 1 * tm; this.kon(e, f, 17, .62, w, 1.2, '#ffe27a'); this.later(w, () => play('vral', .3)); this.monSag(e, 'KVACK!'); return [w, 2.2, 1.8]; }
    if (r < .7) { const w = .9 * tm, v = P2 ? 5 : 3; this.later(w, () => { for (let i = 0; i < v; i++) this.later(i * .7, () => { if (!this.lever(e)) return; play('plopp', .15); this.sol(e, 11, f + i * .21, 5.6 + (i & 1) * 2.4, propGeo.bubbla(), .7, '#d8f4ff', 1.1, 4.6); }); }); return [w, v * .7 + .8, 0, 1]; }
    const w = 1 * tm; this.hud.num(e.x, e.y + e.h + 1, e.z, 'Varmvattnet är på!', 'alert'); this.regnar(e, P2 ? 11 : 7, propGeo.regnklump(), 1.5, .7, '#9fd8ff', (x, z) => this.hazard(2, x, e.y, z, 2.6, '#ffb0a0', 3.4, e, .4)); return [w, 1.6, 0, 1];
  },
  flyttis(e, d, f, r) {
    const tm = e.tm, P2 = e.P2, k = e.n % 5;
    if (k === 2) { const w = 1.1 * tm, dir = e.n & 1 ? 1 : -1, T = P2 ? 5 : 4; this.hud.num(e.x, e.y + e.h + 1, e.z, 'Akta kvasten!', 'alert'); this.visare(e, P2 ? [[f + 1.6 * dir, -1.25 * dir, 29, '#e8c860'], [f - 1.5 * dir, -1.25 * dir, 29, '#e8c860'], [f + 3.1, -1.25 * dir, 20, '#c8a050']] : [[f + 1.6 * dir, -1.2 * dir, 29, '#e8c860'], [f + 1.6 * dir + PI, -1.2 * dir, 29, '#e8c860']], w, T, .9); return [w, T + 1.2, 1.4]; }
    if (k === 4) { const w = 1 * tm; return [w, this.rusar(e, P2 ? 3 : 2, w, 24, 4.4, 1.2, 3, PI / 2)]; }
    if (d < 14 && r < .45) { const w = 1 * tm; this.kon(e, f, 14.5, .8, w, 1.25, '#d8b8ff'); this.later(w + .15, () => { if (this.lever(e) && P2) this.kon(e, f + PI, 14.5, .8, .7, 1, '#d8b8ff'); }); return [w, 2.4, 2.1]; }
    if (r < .78) { const w = 1 * tm, n = P2 ? 4 : 2.4; this.hud.num(e.x, e.y + e.h + 1, e.z, 'Se upp, möbler!', 'alert'); for (let i = 0; i < 3; i++) this.later(i * .3, () => { if (this.lever(e)) this.regnar(e, Math.round(n), propGeo.mobel(i), 1.7, .85, ['#9a6a3c', '#8fe0d0', '#b8844a'][i], (x, z, q) => { if (P2 && q & 1) this.smallare(e, x, z, propGeo.mobel(1), 1.6, 1.1, 3, .8, '#8fe0d0'); }); }); return [w, 2.2, 1.2]; }
    const w = 1 * tm, n = P2 ? 3 : 2, t = this.hoppar(e, n, w, .95, 9, 7, 1.2, '#b8a0e0', i => { this.vag(e, e.x, e.z, 24, 13, .7, '#d8b8ff'); if (i === n) e.weak = Math.max(e.weak || 0, 2.2); }); return [w, t + 2.4];
  },
  greta(e, d, f, r) {
    const tm = e.tm, P2 = e.P2, p = this.p, k = e.n % 5;
    if (k === 1 || k === 4) { // dyker och kommer upp där det bubblar
      const w = .8 * tm, n = P2 ? 3 : 2, R = 5.6, T = 1.25; let i = 0, t0 = 0, tx = e.x, tz = e.z, sagt = 0, uppe = 1; play('splash');
      e.fart = (dt, q) => { const u = q - t0; if (i >= n) { e.nere = 0; e.lift = 0; return; }
        if (u < .5) { e.lift = lerp(0, 17, u / .5); if (u > .2) e.nere = 1; uppe = 0; if (rnd() < .8) this.burst(e.x, e.y + .3, e.z, 2, '#bfe9ff', 6, { s: .3, w: 3 }); return; }
        if (u < .5 + T) { e.nere = 1; e.lift = 17; if (!sagt) { sagt = 1;[tx, tz] = this.inomH(e, p.x + p.vx * .5, p.z + p.vz * .5, 24); this.tell(0, tx, e.y, tz, R, R, 0, T, null); e.x = tx; e.z = tz; } if (rnd() < .9) this.burst(tx + rnd() * 6 - 3, e.y + .2, tz + rnd() * 6 - 3, 2, '#d8f4ff', 3, { s: .26, g: -3 }); return; }
        if (!uppe) { uppe = 1; e.nere = 0; play('slam'); play('splash'); this.shake = .9; this.fx(0, tx, e.y + .15, tz, R * 1.1, '#7fd8ff', .45); this.burst(tx, e.y + .5, tz, 50, '#bfe9ff', 12, { up: 9, s: .36 }); this.bra(e, R + .2, tx, tz, 1.25); this.vag(e, tx, tz, 20, 14, .6, '#7fd8ff'); } e.lift = Math.max(0, 17 - (u - .5 - T) * 70);
        if (u > 1.4 + T) { i++; t0 = q; sagt = 0; if (i >= n) { e.weak = Math.max(e.weak || 0, 2.4); this.hud.num(e.x, e.y + e.h * .7, e.z, 'Nu!', 'perf'); } } }; return [w, n * (1.4 + T) + 2.5];
    }
    if (d < 17 && r < .4) { const w = 1 * tm; [-.5, .5, 0].forEach((o, i) => this.klippStr(e, f + o, 20, 2.7, w + i * .38, 1.1, '#7fd8ff')); return [w, 2.9, 2]; }
    if (r < .72) { const w = 1.1 * tm, dir = e.n & 1 ? 1 : -1; this.hud.num(e.x, e.y + e.h + 1, e.z, 'Hoppa över strålen!', 'alert'); this.visare(e, P2 ? [[f - 1.4 * dir, 1.2 * dir, 32, '#7fd8ff'], [f - 1.4 * dir + PI, 1.2 * dir, 32, '#7fd8ff']] : [[f - 1.4 * dir, 1.15 * dir, 32, '#7fd8ff']], w, 3.8, .95); return [w, 4.6, 1.4]; }
    const w = 1.1 * tm, n = P2 ? 3 : 2; this.hud.num(e.x, e.y + e.h + 1, e.z, 'Flodvåg!', 'alert'); this.later(w, () => { if (!this.lever(e)) return; play('splash'); this.shake = .8; for (let i = 0; i < n; i++) { this.vag(e, e.x, e.z, 36, 14, .85, '#7fd8ff', i * 1.5); this.later(i * 1.5 + .75, () => { if (this.lever(e)) this.vagIn(e, e.x, e.z, 32, 14, .7, '#a8e8c8'); }); } }); return [w, n * 1.5 + 1.8];
  },
  valen(e, d, f, r) {
    const tm = e.tm, P2 = e.P2, j = this.jag, k = e.n % 5;
    if (k === 1 || k === 3 && P2) { const w = 1.1 * tm, n = P2 ? 3 : 2; e.mark = 1; this.hud.num(e.x, e.y + e.h + 4, e.z, 'Magplask!', 'alert'); const t = this.hoppar(e, n, w, 1.25, 15, 8, 1.35, '#a8c8ff', i => { this.vag(e, e.x, e.z, 28, 14, .75, '#bfe0ff'); if (i === n) { e.weak = Math.max(e.weak || 0, 3); this.hud.num(e.x, e.y + e.h, e.z, 'Nu!', 'perf'); } }); return [w, t + 3.1]; }
    if (r < .36) { // blåser, och vinden vrider sig
      const w = 1.1 * tm, T = P2 ? 3.6 : 2.8, dir = e.n & 1 ? 1 : -1; let a = f - dir * .5, n = 0; this.hud.num(e.x, e.y + e.h + 4, e.z, 'Håll i hatten!', 'alert'); this.tell(2, e.x, e.y, e.z, 26, 26, f + PI, w, null);
      e.fart = (dt, q) => { if (q > T) return; a += dir * dt * .45; e.yaw = a; e.as.wind = .5; for (let i = 0; i < 6; i++) { const b = a + (rnd() - .5) * 1, v = 26 + rnd() * 10; this.gnista({ x: e.x + S(b) * 4, y: e.y + .8 + rnd() * 2.4, z: e.z + C(b) * 4, vx: S(b) * v, vy: 0, vz: C(b) * v, g: 0, l: 0, t: 1, s: .3, c: rnd() < .5 ? 0xffffff : 0xbfe0ff, e: 1, r: i }); } const dx = j.x - e.x, dz = j.z - e.z, l = Math.hypot(dx, dz) || 1; if (l < 30 && Math.abs(angD(a, Math.atan2(dx, dz))) < .55) { this.knuff(dx / l * 9.5 * dt, dz / l * 9.5 * dt); if (q > n * .45) { n = q / .45 + 1; this.hurt(e.dm * .4, e, { zon: 1 }); } } }; return [w, T + 1.2, 1.2];
    }
    if (r < .72) { const w = 1 * tm; this.hud.num(e.x, e.y + e.h + 4, e.z, 'Skurar!', 'alert'); this.regnar(e, P2 ? 15 : 10, propGeo.regnklump(), 1.5, .6, '#9fd8ff', (x, z, i) => { if (i % 3 !== 1) return; this.tell(0, x, e.y, z, 3.4, 3.4, 0, .7, () => { if (!this.lever(e)) return; play('zap', .1); this.bolt(x + rnd() * 4 - 2, e.y + 18, z, x, e.y, z, '#ffe66a', .2); this.fx(0, x, e.y + .1, z, 3.6, '#ffe66a', .35); this.bra(e, 3.5, x, z, .8, 9); }); }); return [w, 2.6, 0, 1]; }
    const w = 1.1 * tm, n = P2 ? 4 : 3; this.hud.num(e.x, e.y + e.h + 4, e.z, 'Den sjunger! Hoppa!', 'alert'); this.later(w, () => { for (let i = 0; i < n; i++) this.later(i * 1.05, () => { if (!this.lever(e)) return; play('ton' + i % 4, .05); if (i & 1) this.vagIn(e, e.x, e.z, 30, 13, .75, '#ffd8f0'); else this.vag(e, e.x, e.z, 32, 13, .75, '#a8c8ff'); this.sol(e, P2 ? 9 : 6, f + i * .3, 8, propGeo.bubbla(), .55, '#d8f4ff', 1.1, 3.4); }); }); return [w, n * 1.05 + 1.6];
  },
  nattbuss(e, d, f, r) {
    const tm = e.tm, P2 = e.P2, k = e.n % 5;
    if (k === 0 || k === 3) { const w = .95 * tm; play('horn'); this.hud.num(e.x, e.y + e.h + 1, e.z, 'TUUUT!', 'alert'); return [w, this.rusar(e, P2 ? 4 : 3, w, 32, 4, 1.2, 3.4, 0)]; }
    if (k === 1 && d < 26) { const w = 1.05 * tm, T = P2 ? 4 : 3.2, dir = e.n & 2 ? 1 : -1, v = 2.1 * dir; this.hud.num(e.x, e.y + e.h + 1, e.z, 'Sladd! Hoppa!', 'alert'); this.visare(e, [[e.yaw, v, 17, '#fff8c8'], [e.yaw + PI, v, 17, '#ff4a4a']], w, T, 1); e.fart = (dt, q) => { if (q < T) { e.as.snurr = v * q * Math.min(1, .4 + q); if (rnd() < .5) this.burst(e.x + rnd() * 6 - 3, e.y + .3, e.z + rnd() * 6 - 3, 1, '#8a8690', 4, { s: .3 }); } }; return [w, T + 1.8, 1.8]; }
    if (r < .45) { const w = 1 * tm; this.kon(e, f, 27, .34, w, 1.2, '#fff8c8', () => { this.jag.kall = Math.max(this.jag.kall || 0, 1.5); }); if (P2) for (const o of [-.8, .8]) this.later(.45, () => { if (this.lever(e)) this.kon(e, f + o, 27, .3, w, 1, '#ffd34d'); }); this.monSag(e, 'Helljus!'); return [w, 2.4, 1.8]; }
    if (r < .75) { const w = .85 * tm, v = P2 ? 6 : 4; this.monSag(e, 'Biljetterna, tack!'); this.later(w, () => { for (let i = 0; i < v; i++) this.later(i * .3, () => { if (!this.lever(e)) return; const p = this.kring(e), a = Math.atan2(p.x - e.x, p.z - e.z); play('swing', .14); for (const o of [-.34, 0, .34]) this.skott(e, a + o + (i & 1 ? .17 : 0), 15, propGeo.biljett(), .6, '#ffe27a', 2.2); }); }); return [w, v * .3 + 1.2, 0, 2]; }
    const w = .9 * tm, p = this.kring(e); this.hud.num(e.x, e.y + e.h + 1, e.z, 'Avgaser!', 'alert'); for (let i = 0; i < (P2 ? 8 : 5); i++) { const a = i * 2.4 + f, q = i ? 4 + i * 1.3 : 0, x = p.x + S(a) * q, z = p.z + C(a) * q; this.tell(0, x, e.y, z, 3.2, 3.2, 0, w + i * .1, () => { if (!this.lever(e)) return; play('hal', .2); this.burst(x, e.y + .5, z, 20, '#6a6670', 4, { s: .4, g: -1 }); this.bra(e, 3.2, x, z, .6); this.hazard(2, x, e.y, z, 3.2, '#8a8690', 5, e, .4); }); } return [w, 1.6, 1, 1];
  },
  honan(e, d, f, r) {
    const tm = e.tm, P2 = e.P2, k = e.n % 5;
    if (k === 2) { // hela släkten springer förbi, i rader
      const w = 1.4 * tm, n = P2 ? 2 : 1; this.hud.num(e.x, e.y + e.h + 1, e.z, 'Släkten är här!', 'alert'); for (let i = 0; i < n; i++) this.later(i * 1.7 + .01, () => { if (this.lever(e)) this.honsRad(e, f + i * PI / 2, w); }); return [w, n * 1.7 + 1.6, 1.4];
    }
    if (d < 13 && r < .38) { const w = .9 * tm, p = this.kring(e); for (let i = 0; i < (P2 ? 4 : 3); i++) this.later(i * .5, () => { if (this.lever(e)) this.smack(e, p.x, p.z, 3.2, .85, w * .8, { col: '#ffb02c' }); }); return [w, 2.8, 1.7]; }
    if (r < .62) { const w = 1 * tm; this.hud.num(e.x, e.y + e.h + 1, e.z, 'Ägg!', 'alert'); this.regnar(e, P2 ? 12 : 8, propGeo.honsagg(), 1.8, .65, '#fff6e4', (x, z) => this.klister(e, x, z, 2.5, 5, '#ffcf3c')); return [w, 1.5, 0, 1]; }
    if (r < .82) { const w = 1 * tm; return [w, this.rusar(e, 2, w, 23, 3.8, 1.15, 2.8, 0)]; }
    const w = .95 * tm, n = P2 ? 3 : 2, t = this.hoppar(e, n, w, .9, 7, 6, 1.15, '#fbf7ee', i => { this.burst(e.x, e.y + 2, e.z, 30, '#ffffff', 7, { s: .3, g: 4 }); if (i === n) e.weak = Math.max(e.weak || 0, 2); }); return [w, t + 2.1];
  },
  honsRad(e, a, w) { // fem rader, och en eller två av dem är fria
    const p = this.kring(e), sx = S(a), sz = C(a), rx = C(a), rz = -S(a), B = 5.4, tom = fl(hash2(e.n, 3, 77) * 5), x0 = p.x, z0 = p.z, L = [], j = this.jag; for (let i = 0; i < 5; i++) { if (i === tom) continue; const o = (i - 2) * B, X = x0 + rx * o, Z = z0 + rz * o; this.tell(1, X, e.y, Z, B / 2 - .3, 25, a, w, null); L.push([X, Z, i]); }
    this.later(w, () => { if (!this.lever(e)) return; play('hona'); play('roll'); const A = L.flatMap(([X, Z, i]) => [0, 1].map(q => { const m = MODELS.hona().slim(); m.root.scale.setScalar(2.5); m.root.rotation.y = a; this.scene.add(m.root); return { m, X, Z, o: q * 7 + i * .8 }; })); let hit = 0; const h = this.run((dt, t) => { const v = 34; for (const q of A) { const s = -27 - q.o + t * v, x = q.X + sx * s, z = q.Z + sz * s; q.m.root.visible = s > -27 && s < 27; q.m.root.position.set(x, e.y + Math.abs(S(t * 18 + q.o)) * .5, z); if (q.m.root.visible && rnd() < .2) this.burst(x, e.y + .4, z, 1, '#ffffff', 3, { s: .22 }); if (!hit && q.m.root.visible && Math.hypot(j.x - x, j.z - z) < 2.2 && j.y - e.y < 1.6) { hit = 1; this.hurt(e.dm * 1.05, e); } } return t > 2.1; }); h.bos = 1; h.bort = A.map(q => q.m.root); h.end = () => { for (const q of A) this.scene.remove(q.m.root); }; });
  },
});

// ---- var de är, affischer och belöning ----
const TAVLOR = [{ x: VILLAGE.x + 1.5, z: VILLAGE.z + 11.5, yaw: 0 }, { x: BYAR[0].x - 12.5, z: BYAR[0].z + 12.5, yaw: .4 }, { x: BYAR[1].x - 6.5, z: BYAR[1].z + 11.5, yaw: .2 }, { x: BYAR[2].x + 1.5, z: BYAR[2].z + 11.5, yaw: 0 }];
const KLAPP = ['Kackel. Hon verkar nöjd.', 'Hon verkar fortfarande nöjd.', 'Nu tittar hon konstigt på dig.', 'De andra hönsen har slutat äta.', 'En av hönsen har plockat fram en telefon.'];
export const Efter = {
  eft(id) { const s = this.s, E = BOSSAR[id].eft; return s.eft[id] = s.eft[id] || { n: 0, at: 0, p: fl(rnd() * E.p.length), fp: 0, sett: 0 }; },
  eftL(id) { const B = BOSSAR[id], w = this.t.world.vw || 1; return w > 1 ? 41 + 10 * w + EFTER.indexOf(B.eft) : Math.max(B.L, Math.min(this.s.level + 1, B.L + 16)); },
  eftPlats(id) { const [x, z] = BOSSAR[id].eft.p[this.eft(id).p % BOSSAR[id].eft.p.length]; return { x: x + .5, z: z + .5 }; },
  eftKand(id) { const q = this.s.eft[id]; return !!q && (q.n > 0 || q.sett > 0); },
  eftSynlig(id) { const s = this.s, E = BOSSAR[id].eft; return this.eftKand(id) || s.quest > 7 && E.L <= s.level + 7; }, // affischerna sätts upp när du är nästan stark nog
  eftVilar(id) { return Math.max(0, this.eft(id).at - this.s.play); },
  eftPris(id) { const L = this.eftL(id); return Math.round((90 + L * 26) * (this.s.eft[id] && this.s.eft[id].n ? 1 : 2) / 10) * 10; },
  morkt() { return (this.natt || 0) > .45; },
  eftTick(dt) {
    if ((this.eftT = (this.eftT || 0) - dt) > 0) return; this.eftT = .4; const s = this.s, j = this.jag; if (!s || this.G || this.borta(j) || s.quest < 6) return;
    for (const T of TAVLOR) { const d = Math.hypot(T.x - j.x, T.z - j.z); if (d < 90 && !T.o && this.t.ready(fl(T.x), fl(T.z))) T.o = this.prop({ kind: 'eftt', x: T.x, z: T.z, y: this.friMark(T.x, T.z), yaw: T.yaw, geo: propGeo.anslag(), r: 3, label: 'Läs anslagen' }); else if (T.o && d > 130) { this.bort(T.o); T.o = null; } }
    for (const E of EFTER) {
      const id = E.id, q = this.eft(id), P = this.eftPlats(id), d = Math.hypot(P.x - j.x, P.z - j.z); if (d > 230 && E.p.length > 1 && s.play - q.fp > 900) { q.p = (q.p + 1) % E.p.length; q.fp = s.play; continue; } if (d > 118) continue;
      if (d < 62 && !q.sett) { q.sett = 1; if (E.hem) this.hud.toast(id === 'honan' ? 'En hönsgård. Hönsen tittar på dig.' : 'En busshållplats mitt i skogen. Tidtabellen är tom på dagen.'); }
      if (id === 'honan' && !this.boss && this.eftVilar(id) <= 0) { this.honsVakt(P, d); continue; } if (this.boss || this.eftVilar(id) > 0 || E.natt && !this.morkt() || !this.t.ready(fl(P.x), fl(P.z))) continue; this.eftFram(id);
    }
    const e = this.boss; if (e && e.B.eft && e.sleep && !e.fj && e.B.eft.natt && !this.morkt()) this.taBort(e);
    if (this.eftH && (this.boss || Math.hypot(this.eftH.x - j.x, this.eftH.z - j.z) > 110)) this.honsBort();
  },
  eftFram(id) { const P = this.eftPlats(id), q = this.eft(id), st = this.t.world.fixed.find(f => f.id === `ef_${id}${q.p % BOSSAR[id].eft.p.length}`); this.wakeBoss({ ...st, x: P.x, z: P.z }, this.eftL(id), this.t.world.vw || 1); const e = this.boss; if (!e || e.id !== id) return null; e.rs = rnd() * 6.28; this.eftRunda(e, 0); return e; },
  // Innan den har sett dig: går, simmar eller cirklar runt sin plats
  eftRunda(e, dt) { const [R, v, H] = e.B.sov; e.rs += v / Math.max(3, R) * dt; const x = e.hx + S(e.rs) * R, z = e.hz + C(e.rs) * R; if (R) { e.x = x; e.z = z; e.yaw = e.rs + PI / 2; } e.as.speed = R ? v : 0; this.eftHojd(e); },
  eftHojd(e) { const H = e.B.sov[2]; e.hj = H > 0 && e.B.fly ? H : 0; e.lift = e.id === 'greta' ? H + S(this.time * .5) * 2.4 : -e.hj; e.as.hojd = e.hj; },
  eftSover(e, dt, d) {
    const A = e.as, j = this.jag; A.wind = A.hit = 0; if (e.fj) { e.yaw += angD(e.yaw, e.nyaw || 0) * (1 - Math.exp(-dt * 8)); A.speed = e.nf || 0; this.eftHojd(e); return; } this.eftRunda(e, dt);
    if (e.id === 'snigel' && (e.slT = (e.slT || 0) - dt) < 0) { e.slT = .9; this.fx(2, e.x - S(e.yaw) * 5, e.y + .05, e.z - C(e.yaw) * 5, 2.2, '#cfe88a', 9); } if (e.id === 'greta' && d < 60 && rnd() < dt * 5) this.burst(e.x + rnd() * 4 - 2, e.y + .1, e.z + rnd() * 4 - 2, 2, '#d8f4ff', 2, { s: .24, g: -2 });
    const q = Math.hypot(j.x - e.hx, j.z - e.hz), nar = e.B.fly || e.B.eft.damm ? q : d; if (nar < e.B.vak && !j.dead && !this.riding && Math.abs(j.y - e.y) < 9) this.bossWake(e);
  },
  // Varje bild i strid: höjd, snurr och vägen hem
  eftRor(e, dt) { const A = e.as, B = e.B; A.in = 0; A.snurr = 0; if (e.st === 'walk' || e.st === 'roar') e.mark = 0; if (B.fly) { const m = e.mark || e.weak > 0 || e.dead ? 0 : B.fly * (1 + S(this.time * 1.7) * .1); e.hj = lerp(e.hj || 0, m, 1 - Math.exp(-dt * (m ? 2.6 : 6))); e.lift = -e.hj; A.hojd = e.hj; } },
  eftHem(e, dt) { const R = e.B.hem || 20, q = Math.hypot(e.x - e.hx, e.z - e.hz); if (q > R) { const k = Math.min(1, dt * 11 / q); e.x += (e.hx - e.x) * k; e.z += (e.hz - e.z) * k; e.as.speed = 6; } },
  eftDod(e) {
    const s = this.s, id = e.id, B = e.B, q = this.eft(id), first = !q.n, pris = this.eftPris(id), x = e.x, y = e.y + 3, z = e.z, n = this.natAntal, T = this.vTur() * (1 + .2 * n), L = this.natL(Math.max(e.L, Math.min(s.level, e.L + 3)) + 1), kind = KIND[s.cls]; q.n++; q.sett = 1; q.at = s.play + 1500; q.p = (q.p + 1) % B.eft.p.length; q.fp = s.play;
    play('roar'); play('legend'); this.shake = 1; this.slow = 1.2; this.hud.boss(null); for (const a of this.en) if (a.add && !a.dead) this.kill(a); for (const h of this.hj) if (h.bos) h.t = 99; for (let i = 0; i < 4; i++) this.later(i * .2, () => { const a = rnd() * 6.28; this.fx(0, x + S(a) * 3, y, z + C(a) * 3, 6, B.col, .5); this.burst(x + S(a) * 3, y + 1, z + C(a) * 3, 24, B.col, 10, { s: .36, e: 1 }); });
    s.gold += pris; s.jattar = (s.jattar || 0) + 1; if (e.stulet) { s.gold += e.stulet * 2; this.later(2.4, () => this.hud.toast(`Skatans bo: du får tillbaka ${e.stulet * 2} mynt. Dubbelt upp.`)); }
    const U = UNIKA.filter(u => u.kind === kind), ny = U.filter(u => !s.sam[u.id]); if (first && ny.length || rnd() < .16 * T) { const l = ny.length ? ny : U; this.drop(makeUnik(l[rnd() * l.length | 0].id, L, rnd() < .1 ? 5 : 4), x, y, z); } else this.drop(makeItem(L, s.cls, { s, luck: 12 * T }), x, y, z); this.drop(makeItem(L, s.cls, { s, luck: 7 * T }), x, y, z);
    this.dropS(x, y, z); this.dropB(x, y, z); if (first) { this.dropP(x, y, z); this.dropB(x, y, z); } else { this.kanskeP(.3, x, y, z); this.kanskeH(.16, x, y, z, 1); } if (e.vw > 1) for (let i = 0; i < Math.min(3, e.vw); i++) this.dropS(x, y, z); if (!s.pets.includes(id)) this.later(.8, () => this.dropEgg(id, x, y, z)); for (let i = 0; i < 14; i++) this.dropC('mynt', x, y, z, 5 + e.L);
    const k = EFTER.filter(E => s.eft[E.id] && s.eft[E.id].n).length; this.hud.banner(e.T.name + ' är fångad!', first ? `${B.fall}. Belöning: ${pris} mynt` : `Belöning: ${pris} mynt. Den rymmer nog igen`); if (s.folj === '!eft' + id) s.folj = null; if (first) this.later(5, () => this.hud.toast(k === EFTER.length ? 'Alla åtta efterlysta är fångade! Anslagstavlan ser tom ut.' : `${k} av ${EFTER.length} efterlysta fångade.`)); this.varldKlar(e); this.persist();
  },

  // ---- hönsgården ----
  honsVakt(P, d) {
    if (!this.t.ready(fl(P.x), fl(P.z))) return; let H = this.eftH; if (!H) { const y = this.t.world.colH(fl(P.x), fl(P.z)) + 1; H = this.eftH = { x: P.x, z: P.z, n: 0, l: [], t: 0 }; for (let i = 0; i < 6; i++) { const a = i * 1.05, x = P.x + S(a) * (4 + i), z = P.z + C(a) * (4 + i), h = { a: MODELS.hona().slim(), x, z, y: y + .1, vx: 0, vy: 0, vz: 0, r: .35, h: .9, lift: 0, yaw: i, hx: P.x + S(a) * 5, hz: P.z + C(a) * 5, t: i, st: {}, eft: 1 }; h.a.root.scale.setScalar(1.15); this.scene.add(h.a.root); this.sheep.push(h); H.l.push(h); } H.o = this.prop({ kind: 'efth', x: P.x, y, z: P.z, r: 3.2, label: 'Klappa hönan' }); }
    const j = this.jag; let b = H.l[0], bd = 1e9; for (const h of H.l) { const q = Math.hypot(h.x - j.x, h.z - j.z); if (q < bd) { bd = q; b = h; } } H.b = b; H.o.x = b.x; H.o.z = b.z; H.o.y = b.y;
  },
  honsBort() { const H = this.eftH; if (!H) return; for (const h of H.l) { this.scene.remove(h.a.root); const i = this.sheep.indexOf(h); if (i >= 0) this.sheep.splice(i, 1); } this.bort(H.o); this.eftH = null; },
  honsKlapp() {
    const H = this.eftH; if (!H || H.arg) return; H.n++; play('hona', .2); const h = H.b; this.burst(h.x, h.y + .8, h.z, 8, H.n < 3 ? '#ff7a9a' : '#ffffff', 3, { g: -1 }); h.vy = 5; if (H.n <= KLAPP.length) { this.hud.toast(KLAPP[H.n - 1]); return; }
    H.arg = 1; H.o.off = 1; play('horn'); this.hud.toast('”Mamma? Det är en människa här igen.”'); this.shake = .5; for (const q of H.l) q.vy = 7; for (let i = 0; i < 4; i++) this.later(.5 + i * .55, () => { play('slam', .1); this.shake = .4 + i * .14; });
    this.later(2.9, () => { if (this.boss || this.jag.dead) { H.arg = 0; H.n = 4; if (H.o) H.o.off = 0; return; } const e = this.eftFram('honan'); if (!e) return; const a = Math.atan2(this.jag.x - e.hx, this.jag.z - e.hz) + PI, [X, Z] = [e.hx + S(a) * 14, e.hz + C(a) * 14]; e.x = X; e.z = Z; e.yaw = a + PI; play('slam'); this.shake = 1; this.ring(X, e.y, Z, 8, '#fbf7ee'); this.burst(X, e.y + 3, Z, 70, '#ffffff', 11, { s: .34, g: 5 }); this.bossWake(e); });
  },

  // ---- mål, karta och lista ----
  eftLas() { play('ui'); const l = EFTER.filter(E => this.eftSynlig(E.id)), n = l.find(E => !this.eft(E.id).n) || l[0]; if (!l.length) { this.hud.toast('”Efterlyst: någon som är starkare än nivå 5.” Kom tillbaka lite senare.'); return; } this.hud.uppV = '!eft' + n.id; this.hud.open('upp'); },
  eftMal(k) {
    const id = k.slice(4), B = BOSSAR[id]; if (!B || !B.eft) { this.s.folj = null; return null; } const q = this.eft(id), v = this.eftVilar(id), e = this.boss && this.boss.id === id ? this.boss : null, P = e || this.eftPlats(id), t = `Fånga ${this.eftKand(id) || !B.eft.hem ? B.name : 'den hemliga'}`;
    if (B.eft.hem && !q.sett && !q.n) return { t, sub: B.led }; if (v > 0) return { t, sub: `Sitter inne. Rymmer om ungefär ${Math.max(1, Math.round(v / 60))} minuter` }; return { t, sub: B.eft.natt && !this.morkt() ? 'Går bara när det är mörkt' : `Sågs senast här. Nivå ${this.eftL(id)}`, x: P.x, z: P.z, y: this.t.world.colH(fl(P.x), fl(P.z)) + (e ? B.h + 3 : 6) };
  },
  eftKarta(lab) { for (const E of EFTER) { const id = E.id; if (!this.s.eft[id] || !this.eftSynlig(id) || E.hem && !this.eftKand(id)) continue; const P = this.eftPlats(id), v = this.eftVilar(id) > 0; if (!v) lab(P.x, P.z, `${BOSSAR[id].name}, nivå ${this.eftL(id)}`, '#ff9ad0'); } },
};
