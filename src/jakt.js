// Legendjakten: välj ett legendariskt vapen, följ ledtrådarna genom världen och möt den som ägde det först. Blandas in i Game.
// Alla som följer samma spår (samma frö) går framåt ihop, men var och en jagar sitt eget vapen.
import * as T from '../lib/three.js';
import { glodMat, U } from './gfx.js';
import { MODELS, propGeo, hero } from './models.js';
import { weaponGeo } from './vapen.js';
import { Vox, cached, shadeC } from './vox.js';
import { SEA, DJUP, VILLAGE, hash2, vL } from './world.js';
import { BYAR } from './byar.js';
import { BOSSAR } from './boss.js';
import { UNIKA, UNIK } from './unika.js';
import { makeItem, makeUnik, kanVapen } from './items.js';
import { play } from './audio.js';
const PI = Math.PI, rnd = Math.random, S = Math.sin, C = Math.cos, fl = Math.floor, clamp = (v, a, b) => v < a ? a : v > b ? b : v, H = (v, a, b, d = a) => Number.isInteger(v) && v >= a && v <= b ? v : d;
const angD = (a, b) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; };
export const JAKTL = 8, SIGRID = 'Sägen-Sigrid';

// De som bar vapnen först. hot: när den blir arg. fly: när spöket springer
const AGARE = [
  { n: 'Rut Rotblöta', o: { skin: 0, hair: 3, style: 1, chest: { look: 'rot' } }, be: 'tappade bort allt utom humöret', fly: ['Ta mig om du kan!', 'Jag gick faktiskt med stövlar fulla av vatten!', 'Okej, jag har håll. Spöken kan få håll.'], hot: ['”Det där är MIN pryl!”', '”Nu blir jag inte bara blöt. Nu blir jag arg.”'], hej: 'Bar vapnet först, i regn. Alltid i regn.' },
  { n: 'Sture Tvåfot', o: { skin: 1, hair: 0, style: 4, chest: { look: 'jarn' } }, be: 'vann alla strider utom den mot trappan', fly: ['Akta trappan!', 'Jag har två fötter och ingen är din!', 'Vänta, skosnöret …'], hot: ['”Jag ramlar inte. Jag anfaller nedåt!”', '”Ingen trappa här. Synd för dig.”'], hej: 'Aldrig besegrad på plan mark.' },
  { n: 'Elsa Järnnäve', o: { skin: 4, hair: 2, style: 3, chest: { look: 'guld' }, gloves: { look: 'jarn' } }, be: 'skakade hand en gång. Handen har inte setts sedan dess', fly: ['Hinner du inte med får du skaka hand!', 'Jag går ju bara raskt!', 'Bra kämpat. Nästan.'], hot: ['”Ska vi ta i hand på det?”', '”Fast grepp. Inga pengar tillbaka.”'], hej: 'Hälsar gärna. Undvik det.' },
  { n: 'Bengt den Blyge', o: { skin: 2, hair: 1, style: 0, chest: { look: 'natt' } }, be: 'bad om ursäkt före varje strid, och efter', fly: ['Förlåt! Jag måste gå!', 'Ursäkta, jag sprang visst.', 'Nej, efter dig. Eller före. Förlåt!'], hot: ['”Förlåt, men nu måste jag nog slå på riktigt.”', '”Jag ber om ursäkt i förväg för det här.”'], hej: 'Ber om ursäkt. Slår ändå.' },
  { n: 'Grevinnan Gny', o: { skin: 4, hair: 4, style: 3, chest: { look: 'ros' } }, be: 'klagade på fjorton krig och vann tretton', fly: ['Springa? I de här skorna?', 'Jag vill tala med den som bestämmer över skogen!', 'Oacceptabelt tempo.'], hot: ['”Jag ska skriva ett mycket långt brev om det här!”', '”Det här är under all kritik. Precis som du.”'], hej: 'Har synpunkter på din hållning.' },
  { n: 'Arne Halvhjälm', o: { skin: 1, hair: 3, style: 2, chest: { look: 'lappar' }, helm: { look: 'jarn', kind: 'hjalm' } }, be: 'hade bara råd med halva hjälmen, och hade ändå tur', fly: ['Halva priset, dubbla farten!', 'Jag springer på rabatt!', 'Puh. Halva jag är trött.'], hot: ['”Nu tar jag fram andra halvan!”', '”Hel ilska. Det är billigare så.”'], hej: 'Halv hjälm, hel ilska.' },
  { n: 'Mormor Åska', o: { skin: 0, hair: 4, style: 3, chest: { look: 'askset' } }, be: 'stickade en tröja åt ett helt regemente, och slog sedan regementet', fly: ['Spring lite, det är bra för dig!', 'Har du ätit något i dag?', 'Du är ju alldeles andfådd, vännen.'], hot: ['”Nu får det vara färdiglekt.”', '”Ingen efterrätt till dig!”'], hej: 'Bjuder på kaffe efteråt. Om det blir ett efteråt.' },
  { n: 'Klas Kvarglömd', o: { skin: 3, hair: 1, style: 4, chest: { look: 'skinn' } }, be: 'glömdes kvar på en skattjakt, och har varit skatten sedan dess', fly: ['Ni kom tillbaka! Efter tvåhundra år!', 'Lämna mig inte! Fast jag springer ju.', 'Är bussen kvar?'], hot: ['”Ni GLÖMDE mig!”', '”Den här gången tänker jag bli ihågkommen.”'], hej: 'Vill mest ha sällskap. Och hämnd.' },
];
const DELAR = [['Skaftet', 'Du har skaftet. Det passar i handen, och det är en början.'], ['Spännet', 'Ett spänne! Ingen vet vad det ska hålla ihop.'], ['Kärnan', 'Kärnan är din. Den surrar lite. Det ska den.'], ['Glansen', 'Du hittade glansen. Den vägde mindre än väntat.'], ['Namnet', 'Nu har du namnet. Säg det inte högt inomhus.']];
const RUNOR = ['Den som läser detta står på en sten.', 'Här låg jag bra, tills du kom.', 'Upphittat: ett vapen. Bortsprunget: allt vett.', 'Mitt i natten viskade det. Det viskade ”aj”.', 'Först var det en hjälte. Sedan var det en hög.', 'Vänd på stenen för mer information. Nej, inte så.'];
const VAKTNAMN = ['Spännets väktare', 'Den som låg ovanpå', 'Pantsättaren', 'Hittelönen', 'Upphittaren', 'Nattskiftet'];
const TYP = { sten: { n: 'Runstenen', t: 'Sök runstenen' }, spoke: { n: 'Spöket', t: 'Hinn ikapp spöket' }, vakt: { n: 'Väktaren', t: 'Besegra väktaren' }, eldar: { n: 'De tre eldarna', t: 'Tänd alla tre eldarna samtidigt' }, grav: { n: 'Högarna', t: 'Gräv i rätt hög' }, sang: { n: 'Stenarnas sång', t: 'Härma tonerna' }, strid: { n: 'Den första ägaren', t: 'Dra upp vapnet' } };
const TIPS = {
  sten: p => `Stenen ligger nedgrävd ${p}. Den blir varm när någon kommer nära. Dela på er, så går det fortare.`, spoke: p => `Ett spöke brukar stå och glo ${p}. Det vet mer än det säger. Spring ikapp det.`, vakt: p => `En bit av vapnet ligger ${p}. Något ligger ovanpå den.`,
  eldar: p => `Tre eldar ${p} måste brinna på samma gång. Vinden där är av den otrevliga sorten.`, grav: p => `Fyra högar ${p}. Tre av dem är ett dåligt skämt.`, sang: p => `Stenar som sjunger, ${p}. Sjung med, men bara rätt toner.`, strid: p => `Där är det! Vapnet står i marken ${p}. Den första ägaren står bredvid.`,
};
const HOGTIPS = [['nordligaste', (a, b) => a[1] - b[1]], ['sydligaste', (a, b) => b[1] - a[1]], ['ostligaste', (a, b) => b[0] - a[0]], ['västligaste', (a, b) => a[0] - b[0]]];
const VAD = ['norr', 'nordost', 'öster', 'sydost', 'söder', 'sydväst', 'väster', 'nordväst'];
const NARA = new Set(['svard', 'dolk', 'lie', 'spjut', 'nave', 'hammare', 'skold', 'bostav', 'skift']), LANG = new Set(['bage', 'bossa', 'kastkniv', 'slunga', 'bumer']);
const agare = f => AGARE[f % AGARE.length], jsid = J => `jk:${J.f}:${J.u}`;
export const jaktPlan = f => { const m = ['spoke', 'vakt', 'eldar', 'grav', 'sang'].map((t, i) => [hash2(f % 99991, i, 61), t]).sort((a, b) => a[0] - b[0]).map(q => q[1]); return ['sten', ...m.slice(0, 4), 'strid']; };
export const JN = 6;

let NU = null; // så här ska nästa skugga se ut
const vapnet = u => ({ slot: 'vapen', kind: u.kind, look: u.look, name: u.name, u: u.id, r: 5, v: 5, up: 9 });
const ELF = { eld: '#ff9a3c', is: '#9fe4ff', blixt: '#ffe66a', gift: '#a4e84a', natt: '#b98aff', guld: '#ffd34d', rot: '#8fd45a', sno: '#cfeaff', trask: '#a4d84a', magma: '#ff7a2c', kola: '#ff9ad0', vrak: '#6ab8ff', sand: '#ffcf7a', horn: '#b9a0ff', parla: '#f4e8ff', bagge: '#e8a05a', runa: '#8f9aff', geting: '#ffd34d', hona: '#fff6e8', disko: '#ff8af0', regn: '#7fe0ff', vind: '#c8f4ff', ros: '#ff8ab8', ur: '#ff5f6a' };
const farg = u => ELF[u.look] || '#ffcf5a';
BOSSAR.skugga = { leg: 1, name: 'Den första ägaren', L: 8, hp: 150, dmg: 1.75, r: 1.3, h: 4.6, sp: 5.2, col: '#cfe0ff', add: 'skramlare', tip: 'Undvik det röda. Slå när den hämtar andan.', arg: ['', ''], fall: '' };
MODELS.skugga = () => {
  const q = NU || { u: UNIK.solk, f: 0 }, A = agare(q.f), a = hero({ cls: 'krigare', skin: 0, hair: 0, style: 0, boots: { look: 'jarn' }, ...A.o, weapon: vapnet(q.u) }); a.p.glider.visible = false; a.tint.set(.55, .72, 1.05, .34); a.root.scale.setScalar(2.45); a.p.weapon.scale.setScalar(1.3); a.p.off.scale.setScalar(1.2); a.top = 5; return a;
};
Object.assign(propGeo, {
  runst: () => cached('jrs', () => { const v = new Vox(18, 30, 9), s = '#7d7a92'; for (let y = 0; y < 30; y++) { const w = y > 24 ? 30 - y : y < 3 ? 9 : 8; for (let x = 9 - w; x < 9 + w; x++) for (let z = 0; z < 7; z++) v.set(x, y, z, shadeC(s, .88 + hash2(x, y * 7 + z, 9) * .2)); } for (let i = 0; i < 26; i++) { const t = i / 25 * 5.2, r = 5.4 - i * .06; v.set(Math.round(9 + S(t) * r), Math.round(14 - C(t) * r * 1.5), 7, '#ffcf5a'); } for (const [x, y] of [[7, 12], [9, 12], [11, 12], [7, 13], [9, 13], [11, 13], [8, 15], [10, 15], [9, 16], [7, 9], [10, 9], [11, 10]]) v.set(x, y, 7, '#ffcf5a'); v.box(2, 0, 7, 14, 2, 2, '#5f9a48', .2); v.glow('#ffcf5a'); return v.geo(.12, 9, 0, 4); }),
  hog: () => cached('jhg', () => { const v = new Vox(18, 9, 18); for (let z = 0; z < 18; z++) for (let x = 0; x < 18; x++) { const d = Math.hypot(x - 8.5, z - 8.5), h = Math.max(0, 7.6 - d * d * .1 + hash2(x, z, 3)); for (let y = 0; y < h; y++) v.set(x, y, z, shadeC(y > h - 1.4 && hash2(x, z, 8) > .5 ? '#7a9a48' : '#8a5e3a', .85 + hash2(x, y + z * 5, 4) * .3)); } v.box(8, 6, 8, 1, 3, 1, '#caa05a').box(6, 8, 8, 5, 1, 1, '#caa05a'); return v.geo(.13, 9, 0, 9); }),
  eldfat: p => cached('jef' + p, () => { const v = new Vox(13, 24, 13), s = '#5f6272'; v.box(2, 0, 2, 9, 2, 9, s, .14).box(4, 2, 4, 5, 8, 5, '#6e7184', .14).box(1, 10, 1, 11, 2, 11, s, .14).box(0, 12, 0, 13, 2, 13, '#7d8194', .14); v.box(2, 13, 2, 9, 1, 9, '#2a2020'); if (p) for (let i = 0; i < 46; i++) { const a = hash2(i, 1, 6) * 6.3, r = hash2(i, 2, 6) * 4, h = 9 - r * 1.8; for (let y = 0; y < h * (.5 + hash2(i, 3, 6) * .5); y++) v.set(Math.round(6 + S(a) * r), 14 + y, Math.round(6 + C(a) * r), y < 3 ? '#fff0a0' : y < 5 ? '#ffb13c' : '#ff6a2c'); } v.glow('#fff0a0', '#ffb13c', '#ff6a2c'); return v.geo(.11, 6.5, 0, 6.5); }),
});
const rgb = c => { const n = parseInt(c.slice(1), 16); return new T.Vector3((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
const golvG = () => cached('gol1', () => { const g = new T.PlaneGeometry(1, 1); g.rotateX(-PI / 2); return g; }), stolpe = () => cached('gol2', () => { const g = new T.BoxGeometry(1, 1, 1); g.translate(0, .5, 0); return g; });
const glod = (geo, c, a, mode) => { const m = glodMat.clone(); for (const q in U) m.uniforms[q] = U[q]; m.uniforms.uGC = { value: rgb(c) }; m.uniforms.uGA = { value: a }; m.uniforms.uGM = { value: mode }; const o = new T.Mesh(geo, m); o.renderOrder = 6; return o; };

export const Jakt = {
  // ---- platserna: räknas ur fröet, likadant hos alla ----
  jaktP(J, i) { // var steg i äger rum: [x, z]
    const K = this.jaktC = this.jaktC && this.jaktC.f === J.f ? this.jaktC : { f: J.f, l: [] }; if (K.l[i]) return K.l[i]; const w = this.t.world, [px, pz] = i ? this.jaktP(J, i - 1) : [J.x, J.z], h = n => hash2(J.f % 99991, i * 211 + n, 47); let b = null, bs = 1e9;
    for (let n = 0; n < 80; n++) {
      const a = h(n) * 6.283, d = 125 + h(n + 90) * 170, x = Math.round(px + S(a) * d), z = Math.round(pz + C(a) * d), y = w.colH(x, z); if (y < SEA + 2 || y > SEA + 44 || z > DJUP - 300 || w.fixed.some(f => Math.hypot(f.x - x, f.z - z) < f.r + 34) || w.stampsNear(x, z).some(f => Math.hypot(f.x - x, f.z - z) < f.r * 1.6 + 16)) continue;
      const L = vL(w.regionLevel0(x, z), J.w || 1); let v = Math.max(0, L - J.L - 1) * 26 + Math.max(0, J.L - 14 - L) * 2 + Math.max(0, Math.hypot(x, z) - 2100) * .5 + n * .1; for (let q = 0; q < 8; q++) { const H1 = w.colH(Math.round(x + S(q * .785) * 11), Math.round(z + C(q * .785) * 11)); v += Math.max(0, Math.abs(H1 - y) - 1) * 4 + (H1 < SEA + 1 ? 22 : 0); } if (v < bs) { const R = i === JN - 1 ? 21 : 13; let tr = 0; w.forTrees(x - R, z - R, x + R, z + R, 5, t => { if (Math.hypot(t.x - x, t.z - z) < R) tr++; }); v += tr * (i === JN - 1 ? 9 : 2.5); } // slutstriden vill ha en glänta
      if (v < bs) { bs = v; b = [x, z]; } if (v < 7) break;
    } b = b || [px + 60, pz + 60]; return K.l[i] = this.friPlats(b[0], b[1]);
  },
  jaktT(J = this.s.jakt) { return jaktPlan(J.f)[J.i]; },
  jaktVar(x, z) { // ”vid Puttrans dunge, 300 meter norr om Halmbo”
    const w = this.t.world, B = [{ n: 'Halmbo', x: VILLAGE.x, z: VILLAGE.z }, ...BYAR.filter(b => !b.luft)].sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0], d = Math.hypot(B.x - x, B.z - z), v = VAD[(Math.round(Math.atan2(x - B.x, B.z - z) / (PI / 4)) + 8) % 8]; return `vid ${w.regionName(x, z)}, ${v} om ${B.n}`.replace(/^vid (.*), .* om \1$/, 'vid $1') + (d > 900 ? ', långt bort' : '');
  },
  jaktTips(J = this.s.jakt) { const t = this.jaktT(J), [x, z] = this.jaktP(J, J.i); return TIPS[t](this.jaktVar(x, z)); },
  jaktFar(u) { return kanVapen(this.s.cls, u.kind) && u.slot === 'vapen'; },
  jaktRedo() { const s = this.s; return s.level >= JAKTL && !s.jakt && !s.jaktN; }, // har aldrig jagat men skulle kunna
  jaktVanner() { const l = []; if (this.nat) for (const g of this.vanner.values()) if (g.sett && !g.borta && g.jakt) l.push(g); return l; },

  // ---- börja, byta, hänga med och ge upp ----
  jaktStart(id, g) { // g: kompisen vars spår man följer
    const s = this.s, u = UNIK[id], p = this.jag; if (!u || !this.jaktFar(u) || s.level < JAKTL && !g) return; this.jaktBort(); const q = g && g.jakt;
    s.jakt = q ? { f: q.f, x: q.x, z: q.z, L: q.L, w: q.w, i: q.i, u: id } : { f: 1 + (rnd() * 9e7 | 0), x: Math.round(p.x), z: Math.round(p.z), L: Math.max(JAKTL, Math.min(60, s.level)), w: this.t.world.vw || 1, i: 0, u: id };
    if (!q && (this.G || this.borta(p) || Math.hypot(p.x, p.z) > 1900)) { s.jakt.x = VILLAGE.x; s.jakt.z = VILLAGE.z; } s.folj = '!jakt'; play('legend'); this.hud.close(1); this.hud.banner(`Jakten på ${u.name}`, q ? `Du följer samma spår som ${g.namn}` : 'Sex ledtrådar, ett vapen'); this.later(2.2, () => this.jaktSag()); if (!q) this.jaktUt(); else this.jaktUt(g.pid); this.hud.quest(this, 1); this.persist();
  },
  jaktSag() { if (this.s.jakt) this.hud.toast(`${SIGRID}: ”${this.jaktTips()}”`); },
  jaktByt(id) { const J = this.s.jakt, u = UNIK[id]; if (!J || !u || !this.jaktFar(u)) return; J.u = id; play('ui'); this.hud.toast(`Spåren är desamma, men nu jagar du ${u.name}. Sigrid suckar och suddar.`); this.jaktBort(); this.hud.quest(this); this.persist(); },
  jaktSluta() { const s = this.s; if (!s.jakt) return; this.jaktBort(); s.jakt = null; if (s.folj === '!jakt') s.folj = null; this.hud.toast('Jakten är avblåst. Sigrid stänger boken, ganska hårt.'); play('no'); if (this.nat) this.natUt(['jk', 0]); this.hud.quest(this); this.persist(); },
  jaktUt(pid) { const J = this.s && this.s.jakt; if (!J || !this.nat) return; const m = ['jk', J.f, J.x, J.z, J.L, J.w, J.i, J.u, Math.hypot(this.jag.x - J.x, this.jag.z - J.z) < 20 && !J.i ? 1 : 0]; pid ? this.natTill(pid, m) : this.natUt(m); },
  jaktIn(g, m) { // en kompis jagar något
    const s = this.s, J = s.jakt; if (!m[1]) { g.jakt = null; return; } const f = H(m[1], 1, 1e8, 0), x = H(m[2], -4000, 4000, 1e9), z = H(m[3], -4000, 4000, 1e9); if (!f || x > 9e8 || z > 9e8 || !Object.hasOwn(UNIK, String(m[7]))) return; g.jakt = { f, x, z, L: H(m[4], 1, 400, 8), w: H(m[5], 1, 99, 1), i: H(m[6], 0, JN - 1), u: String(m[7]) };
    if (J && J.f === f) { if (g.jakt.i > J.i) this.jaktHopp(g.jakt.i, g.namn); return; } if (J || !m[8] || g.jaktF === f) return; g.jaktF = f; this.jaktV = { g, f, t: this.time + 120 }; if (!this.jaktLugn()) this.hud.toast(`${g.namn} jagar ${UNIK[g.jakt.u].name}. Du får frågan om du vill hänga med när det lugnar sig.`);
  },
  jaktLugn() { const p = this.jag; return !(this.hud.panel || this.hud.dlg || this.paused || p.dead || p.combat > 0 || this.bossNu() || this.G); },
  jaktFraga() { // vill du följa med?
    const { g, f, t } = this.jaktV, s = this.s; if (this.time > t || s.jakt || !g.jakt || g.jakt.f !== f || this.vanner.get(g.pid) !== g) { this.jaktV = null; return; } if (!this.jaktLugn()) return; this.jaktV = null; const n = `${g.namn} jagar ${UNIK[g.jakt.u].name}`;
    const my = UNIKA.filter(u => this.jaktFar(u)), ny = my.filter(u => !s.sam[u.id]), l = ny.length ? ny : my, u = l[rnd() * l.length | 0]; play('rare'); this.hud.samtal(SIGRID, [`${n}. Du kan följa samma spår, och på slutet får du ett eget vapen.`, `Jag kan slå vad om att du vill ha ${u.name}. Eller så väljer du själv.`], null, [[`Jaga ${u.name}`, () => this.jaktStart(u.id, g)], ['Välj själv', () => { this.hud.open('sam'); }], ['Inte nu', () => {}]]);
  },

  // ---- framåt ----
  jaktKlar(i, nat) {
    const s = this.s, J = s.jakt; if (!J || J.i !== i || i >= JN - 1) return; const t = jaktPlan(J.f)[i]; this.jaktBort(); J.i = i + 1; if (!nat && this.nat) this.natUt(['js', J.f, i]); const D = DELAR[i], L = J.L, gu = Math.round(30 + L * 7); s.gold += gu; this.xp(Math.round(this.eXp(L) * 7), 'h'); play('legend'); const p = this.jag; this.burst(p.x, p.y + 1.6, p.z, 34, '#ffcf5a', 7, { e: 1 });
    this.hud.banner(`${D[0]} är ditt!`, `${UNIK[J.u].name}, steg ${i + 1} av ${JN} klart. +${gu} mynt`); this.later(2.4, () => this.hud.toast(D[1])); this.later(5, () => this.jaktSag()); this.hud.quest(this, 1); this.persist(); if (this.nat) this.jaktUt();
  },
  jaktHopp(i, namn) { const J = this.s.jakt; if (!J || i <= J.i) return; this.jaktBort(); J.i = Math.min(JN - 1, i); this.hud.toast(`${namn} har kommit längre. Nu är ni på samma steg.`); this.hud.quest(this, 1); this.persist(); },
  jaktNat(g, m) { // ['js', frö, steg] steget är klart, ['je', frö, steg, vad, tal] något hände
    const J = this.s.jakt, f = m[1], i = H(m[2], 0, JN - 1, -1); if (g.jakt && g.jakt.f === f && m[0] === 'js') g.jakt.i = Math.min(JN - 1, i + 1); if (!J || J.f !== f || i < 0) return; if (m[0] === 'js') { if (J.i === i) { if (this.jaktT(J) === 'sang') { const [x, z] = this.jaktP(J, i); if (Math.hypot(this.jag.x - x, this.jag.z - z) < 50) this.chest(`jk${f}_${i}`, x, this.friMark(x, z), z, 2, { L: J.L }); } this.jaktKlar(i, 1); } else if (i + 1 > J.i) this.jaktHopp(i + 1, g.namn); return; }
    const E = this.jaE; if (!E || E.i !== i || J.i !== i) return; const v = H(m[4], 0, 999, -1); if (v < 0) return; if (m[3] === 's') E.g = Math.max(E.g || 0, v); else if (m[3] === 'e' && E.eld && E.eld[v]) this.jaktEld(E, v, 1); else if (m[3] === 'h' && E.hog && E.hog[v]) this.jaktHog(E, v, 1);
  },
  jaktSkick(E, k, v) { if (this.nat) this.natUt(['je', this.s.jakt.f, E.i, k, v]); },

  // ---- varje bildruta ----
  jaktBort() { const E = this.jaE; this.jaE = null; if (!E) return; for (const o of E.l) this.bort(o); for (const m of E.m) this.scene.remove(m); if (E.a) this.scene.remove(E.a.root); if (this.tmpRest && this.tmpRest.jk) this.tmpRest = null; },
  jaktTick(dt) {
    if (this.jaktV) this.jaktFraga(); const J = this.s && this.s.jakt, p = this.jag; let E = this.jaE; if (!J || this.borta(p)) { if (E) this.jaktBort(); return; } const [x, z] = this.jaktP(J, J.i), d = Math.hypot(x - p.x, z - p.z); if (E && (E.i !== J.i || E.f !== J.f || d > (E.t === 'spoke' ? 420 : 210))) { this.jaktBort(); E = null; }
    if (!E) { if (d > 150 || this.G || !this.t.ready(fl(x), fl(z))) return; E = this.jaE = { i: J.i, f: J.f, t: this.jaktT(J), x, z, y: this.friMark(x, z), l: [], m: [], T: 0 }; this['jb_' + E.t](E, J); }
    E.T += dt; this['jt_' + E.t](E, J, dt, d, p);
  },
  jprop(E, o) { this.prop(o); E.l.push(o); return o; },
  jmesh(E, geo, x, y, z, yaw = 0) { const m = this.mesh(geo, x, y, z, yaw); E.m.push(m); return m; },
  jaktFi(E, n, ty, x, z, o = {}) { const plats = `j${E.f}:${E.i}:${n}`; if (this.platsFinns(plats) || this.en.some(e => e.plats === plats && !e.dead)) return null; const e = this.spawn(ty, x, z, this.s.jakt.L + (o.L || 0), { noDe: 1, plats, ...(o.st || {}) }); this.burst(x, e.y + .6, z, 12, '#b98aff', 4, { e: 1 }); return e; },
  jaktUse(o) { const E = this.jaE; if (!E || this.jag.dead) return; this['ju_' + E.t](E, o); },
  jaktDod(e) { const E = this.jaE; if (E && E.t === 'vakt' && e.plats === `j${E.f}:${E.i}:0`) this.jaktKlar(E.i); },

  // Runstenen: ligger nedgrävd och blir varmare ju närmare man kommer
  jaktRing(J, R) { const [x, z] = this.jaktP(J, J.i), a = hash2(J.f % 99991, J.i, 5) * 6.283, d = R * (.3 + .4 * hash2(J.f % 99991, J.i, 6)); return [x + S(a) * d, z + C(a) * d]; },
  jb_sten(E) { E.o = this.jprop(E, { kind: 'jakt', x: E.x, y: E.y - 4.4, z: E.z, geo: propGeo.runst(), yaw: hash2(E.f % 9973, 1, 7) * 6, r: 0, label: 'Läs runorna' }); E.up = 0; E.pip = 0; },
  jt_sten(E, J, dt, d, p) {
    const n = Math.min(...this.allaP().map(q => q.dead ? 999 : Math.hypot(q.x - E.x, q.z - E.z))); if (n < 11 && !E.fram) { E.fram = 1; play('slam'); play('legend'); this.shake = .5; E.o.r = 3.4; this.hud.toast('Marken skakar. Där är den!'); }
    if (E.fram && E.up < 1) { E.up = Math.min(1, E.up + dt * .8); E.o.y = E.y - 4.4 * (1 - E.up) - .1; E.o.m.position.y = E.o.y; this.burst(E.x, E.y + .2, E.z, 2, '#8a5e3a', 5, { s: .3 }); }
    if (!E.fram && !p.dead && d < 95 && (E.pip -= dt) < 0) { const v = 1 - clamp(d / 95, 0, 1); E.pip = 1.7 - v * 1.35; play('ton' + Math.min(3, v * 4 | 0), .02); this.burst(p.x + S(p.yaw) * .6, p.y + 1.9, p.z + C(p.yaw) * .6, 1 + v * 6 | 0, v > .8 ? '#ff6a2c' : v > .6 ? '#ffb13c' : v > .35 ? '#ffe27a' : '#8fd0ff', 2 + v * 3, { e: 1, g: -1, s: .16 }); }
    if ((E.jT = (E.jT || 0) - dt) < 0) { E.jT = .9; E.tr = E.d0 === undefined ? 0 : d - E.d0; E.d0 = d; this.hud.quest(this); }
  },
  ju_sten(E) { const i = E.i, r = [...RUNOR].sort(() => rnd() - .5), A = agare(E.f); this.jaktKlar(i); this.hud.samtal('Runstenen', [`”${r[0]}”`, `”Det bars av ${A.n}, som ${A.be}.”`, '”Den som vill ha det får leta. Lycka till. Du behöver det.”']); },

  // Spöket springer när man kommer nära, och blir trött till slut
  jb_spoke(E, J) {
    const W = { x: fl(E.x), z: fl(E.z) }; E.S = this.uppStig(W, { dist: 215, ang: hash2(E.f % 9973, 2, 7) * 360 }, 1).map(q => [q[0], q[1]]); NU = { f: E.f, u: UNIK[J.u] }; E.a = MODELS.skugga(); NU = null; E.a.root.scale.setScalar(1.15); E.a.tint.set(.6, .8, 1.1, .6); this.scene.add(E.a.root); E.g = 0; E.sagt = 0; E.sk = 0; E.gi = 0; E.st = {}; const [x, z] = E.S[0]; Object.assign(E, { gx: x, gz: z, gy: this.friMark(x, z), yaw: 0, h: 1.6 });
  },
  jt_spoke(E, J, dt) {
    const N = E.S.length - 1, P = this.allaP().filter(q => !q.dead), n = Math.min(...P.map(q => Math.hypot(q.x - E.gx, q.z - E.gz))), fram = E.g >= N - .5; let v = 0; if (!fram) v = n < 13 ? 13.5 : n < 24 ? 9 : n < 36 && E.g > 0 ? 4.5 : 0; if (v && !E.gick) { E.gick = 1; this.monSag(E, agare(E.f).fly[0], E.gx, E.gy, E.gz); this.hud.toast('Spöket springer! Efter det!'); play('wind', 0); }
    E.gi = Math.max(E.gi, E.g); E.g = Math.min(N, E.gi + v * dt / 2.4); E.gi = E.g; const i = Math.min(N - 1, fl(E.g)), u = E.g - i, a = E.S[i], b = E.S[i + 1], x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u, k = 1 - Math.exp(-dt * 9); E.gx += (x - E.gx) * k; E.gz += (z - E.gz) * k; if (this.t.ready(fl(E.gx), fl(E.gz))) E.gy += (this.friMark(E.gx, E.gz) - E.gy) * k;
    const j = this.jag, vy = v ? Math.atan2(b[0] - a[0], b[1] - a[1]) : Math.atan2(j.x - E.gx, j.z - E.gz); E.yaw += angD(E.yaw, vy) * k; E.st.speed = v; E.st.jubel = 0; this.pose2({ a: E.a, x: E.gx, y: E.gy + .12 + S(this.time * 3) * .08, z: E.gz, lift: 0, yaw: E.yaw, st: E.st, sh: 1, shT: 1 }, dt); if (rnd() < dt * (v ? 22 : 5)) this.burst(E.gx, E.gy + 1, E.gz, 1, rnd() < .5 ? '#cfe0ff' : '#8fb8ff', 1.4, { e: 1, g: -1.5, s: .2 });
    if (E.g > N * .5 && E.sagt < 1) { E.sagt = 1; this.monSag(E, agare(E.f).fly[1], E.gx, E.gy, E.gz); } if (this.nat && v && n > Math.hypot(j.x - E.gx, j.z - E.gz) - .1 && fl(E.g / 5) > E.sk) { E.sk = fl(E.g / 5); this.jaktSkick(E, 's', fl(E.g)); }
    if (v && rnd() < dt * .5) this.dropC('mynt', E.gx, E.gy + 1, E.gz, 1 + (J.L >> 2)); if (fram && E.sagt < 2) { E.sagt = 2; this.monSag(E, agare(E.f).fly[2], E.gx, E.gy, E.gz); if (!E.o) E.o = this.jprop(E, { kind: 'jakt', x: E.gx, y: E.gy, z: E.gz, r: 3.6, label: 'Prata med spöket' }); }
  },
  ju_spoke(E) { const A = agare(E.f), i = E.i; this.burst(E.gx, E.gy + 1, E.gz, 50, '#cfe0ff', 6, { e: 1, g: -2 }); this.jaktKlar(i); this.hud.samtal('Spöket', [`Hff … hff … Jag är ${A.n}. Eller det som blev över.`, 'Du springer bra för att vara någon som lever. Här, ta den här biten. Den skaver ändå.', 'Resten av mig står kvar där vapnet är. Den delen är inte lika trevlig.']); },

  // Väktaren ligger ovanpå en bit av vapnet
  jb_vakt(E) { const m = this.jmesh(E, propGeo.kristall('#ffcf5a'), E.x, E.y, E.z); m.scale.setScalar(1.2); const g = glod(golvG(), '#ffcf5a', .6, 1); g.scale.setScalar(5); g.position.set(E.x, E.y + .08, E.z); this.scene.add(g); E.m.push(g); },
  jt_vakt(E, J, dt, d) {
    E.m[0].rotation.y += dt; if (E.ute || d > 62) return; const p = this.jag; if (p.dead) return; E.ute = 1; const b = this.t.world.domBiome(E.x, E.z), T1 = this.biot(b), n = 2 + this.natAntal + (J.L > 14 ? 1 : 0); for (let k = n; k >= 0; k--) { const a = k * 2.2 + E.f, r = k ? 5.5 : 1.8, e = this.jaktFi(E, k, k ? T1[(E.f + k * 3) % Math.max(1, T1.length - 1)] : J.L > 6 ? 'stenbuse' : T1[0], E.x + S(a) * r, E.z + C(a) * r, { L: k ? 0 : 1 }); if (e && !k) { this.mast(e, J.L > 12 ? 2 : 1); e.namn = VAKTNAMN[E.f % VAKTNAMN.length]; } }
  },
  ju_vakt() {},

  // Tre eldar som måste brinna på samma gång
  jb_eldar(E) { E.eld = []; const a0 = hash2(E.f % 9973, 3, 7) * 6.28; for (let k = 0; k < 3; k++) { const a = a0 + k * 2.094, [x, y, z] = this.friYta(E.x + S(a) * 14, E.z + C(a) * 14); E.eld.push({ k, x, y, z, t: -99, o: this.jprop(E, { kind: 'jakt', k, x, y, z, geo: propGeo.eldfat(0), sc: 1.3, r: 3, label: 'Tänd elden' }) }); } },
  jeldT() { return this.natAntal ? 9 : 15; },
  jt_eldar(E, J, dt) {
    let n = 0; for (const q of E.eld) { const kvar = q.t + this.jeldT() - this.time, br = kvar > 0; if (br) n++; if (br !== !!q.br) { q.br = br; q.o.off = br ? 1 : 0; this.scene.remove(q.o.m); q.o.m = this.mesh(propGeo.eldfat(br ? 1 : 0), q.x, q.y, q.z); q.o.m.scale.setScalar(1.3); if (!br) { play('wind', .1); this.burst(q.x, q.y + 2, q.z, 16, '#8a8f9c', 3, { g: -2 }); } this.hud.quest(this); } if (br && rnd() < dt * (kvar < 3 ? 5 : 16)) this.burst(q.x, q.y + 2.3, q.z, 1, rnd() < .5 ? '#ffb13c' : '#ff6a2c', 1.5, { e: 1, g: -4, s: .2 }); if (br && fl(kvar) !== q.sek && kvar < 3.5) { q.sek = fl(kvar); this.hud.num(q.x, q.y + 3.4, q.z, String(q.sek + 1), 'alert'); } }
    if (n === 3 && !E.slut) { E.slut = 1; for (const q of E.eld) { this.fx(0, q.x, q.y + .2, q.z, 5, '#ffb13c', .7); q.t = this.time + 99; } this.later(.7, () => this.jaktKlar(E.i)); }
  },
  ju_eldar(E, o) { this.jaktEld(E, o.k); },
  jaktEld(E, k, nat) { const q = E.eld[k]; if (q.t + this.jeldT() > this.time) return; q.t = this.time; play('nova', .05); this.fx(0, q.x, q.y + .2, q.z, 3.6, '#ff9a3c', .5); this.burst(q.x, q.y + 2, q.z, 26, '#ffb13c', 6, { e: 1 }); if (nat) return; this.jaktSkick(E, 'e', k); if ((E.vag || 0) < 3 && !(E.vT > this.time)) { E.vag = (E.vag || 0) + 1; E.vT = this.time + 9; const T1 = this.biot(this.t.world.domBiome(E.x, E.z)), n = 2 + this.natAntal; for (let i = 0; i < n; i++) { const a = rnd() * 6.28; this.jaktFi(E, `e${E.vag}${i}${this.mig || ''}`.slice(0, 20), T1[rnd() * (T1.length - 1) | 0], E.x + S(a) * 8, E.z + C(a) * 8, { st: { agro: 1, st: 'chase' } }); } if (E.vag === 1) this.hud.toast('Vinden vill blåsa ut dem. Skynda dig!'); } },

  // Fyra högar, en är rätt. Ledtråden är sann
  jhogar(J, i) { const [X, Z] = this.jaktP(J, i), a0 = hash2(J.f % 9973, 4, 7) * 6.28, l = [0, 1, 2, 3].map(k => { const a = a0 + k * 1.571 + (hash2(J.f % 9973, k, 8) - .5) * .7, r = 13 + hash2(J.f % 9973, k, 9) * 15; return [X + S(a) * r, Z + C(a) * r, k]; }), ord = HOGTIPS.map(t => { const o = [...l].sort(t[1]); return [-t[1](o[0], o[1]), t[0], o[0][2]]; }).filter(q => q[0] > 5), t = ord.length ? ord[J.f % ord.length] : ['', 'största', 0]; return { l, ratt: t[2], tips: t[1] }; },
  jb_grav(E, J) { const h = this.jhogar(J, E.i); E.ratt = h.ratt; E.hog = h.l.map(([x0, z0], k) => { const [x, y, z] = this.friYta(x0, z0); return { k, n: 3, x, y, z, o: this.jprop(E, { kind: 'jakt', k, x, y: y - .1, z, geo: propGeo.hog(), sc: k === h.ratt && h.tips === 'största' ? 1.5 : 1, yaw: k, r: 3, label: 'Gräv' }) }; }); },
  jt_grav() {},
  ju_grav(E, o) { const q = E.hog[o.k]; if (q.tom || this.gvT > this.time) return; this.gvT = this.time + .45; q.n--; play('slam', 0); this.shake = .2; this.burst(q.x, q.y + .5, q.z, 22, '#a8743f', 6, { s: .3 }); if (q.n > 0) { this.hud.num(q.x, q.y + 2, q.z, ['Klonk!', 'Djupare!'][q.n & 1], 'perf'); return; } this.jaktHog(E, o.k); },
  jaktHog(E, k, nat) {
    const q = E.hog[k]; if (q.tom) return; q.tom = 1; q.o.off = 1; q.o.r = 0; q.o.m.scale.set(1, .3, 1); if (!nat) this.jaktSkick(E, 'h', k); this.burst(q.x, q.y + .6, q.z, 30, '#8a5e3a', 7, { s: .3 }); if (k === E.ratt) { if (!nat) this.jaktKlar(E.i); return; } if (nat) return; const s = (k + E.f) % 3; play(s === 1 ? 'hona' : 'no');
    if (s === 0) { this.hud.toast('Fel hög. Den var upptagen.'); for (let i = 0; i < 3 + this.natAntal; i++) this.jaktFi(E, `h${k}${i}`, 'skramlare', q.x + S(i * 2.1) * 3.4, q.z + C(i * 2.1) * 3.4, { st: { agro: 1, st: 'chase' } }); } else if (s === 1) { this.hud.toast('Fel hög. Någon hade grävt ner sina småpengar.'); for (let i = 0; i < 7; i++) this.dropC('mynt', q.x, q.y + 1, q.z, 2 + this.s.jakt.L); } else { this.hud.toast('Fel hög. Det var en hög med mer hög i.'); this.boom(q.x, q.y, q.z, 3.4, .4, '#a8743f', { n: 40, shake: .5 }); const p = this.jag; if (Math.hypot(p.x - q.x, p.z - q.z) < 4) p.vy = 11; }
  },

  // Sjungande stenar
  jb_sang(E, J) { const id = `jk${E.f}_${E.i}`; if (this.placed.has(id)) this.placed.delete(id); E.gt = this.tonGata({ id, x: E.x, y: E.y, z: E.z, q: 3.4, n: J.L > 24 ? 5 : 4, L: J.L, sak: o => this.jprop(E, o), rar: 2, ute: 1, fin: () => this.later(1.4, () => this.jaktKlar(E.i)) }); const g = glod(golvG(), '#8fd0ff', .5, 1); g.scale.setScalar(3); g.position.set(E.x, E.y + .08, E.z); this.scene.add(g); E.m.push(g); },
  jt_sang() {}, ju_sang() {},

  // Vapnet står i marken, och den första ägaren vill ha det kvar
  jb_strid(E, J) {
    const u = UNIK[J.u], c = farg(u); for (let k = 0; k < 8; k++) { const a = k * .785 + .39, [x, y, z] = [E.x + S(a) * 11, 0, E.z + C(a) * 11], m = this.jmesh(E, propGeo.runst(), x, this.friMark(x, z) - .6, z, a + PI); m.scale.setScalar(.62 + hash2(k, E.f % 97, 3) * .3); } const g = glod(golvG(), c, .7, 1), s = glod(stolpe(), c, .9, 3); g.scale.setScalar(6); g.position.set(E.x, E.y + .08, E.z); s.scale.set(3, 9, 3); s.position.set(E.x, E.y, E.z); this.scene.add(g, s); E.m.push(g, s); E.g1 = g; E.s1 = s;
    const m = E.v = this.jmesh(E, weaponGeo(vapnet(u)), E.x, E.y + 2.6, E.z, .6); m.scale.setScalar(2.2); m.rotation.z = PI; E.o = this.jprop(E, { kind: 'jakt', x: E.x, y: E.y, z: E.z, r: 3.4, label: 'Dra upp vapnet' });
  },
  jt_strid(E, J, dt, d, p) {
    const B = this.boss, var_ = B && B.B.leg && B.sid.startsWith(`jk:${E.f}:`); if (var_ && B.sleep && !B.fj && !B.dead) { this.taBort(B); return; } const vis = !var_; E.v.visible = E.s1.visible = vis; E.o.off = vis ? 0 : 1; E.v.position.y = E.y + 2.6 + S(this.time * 2) * .1; if (vis && rnd() < dt * 8) this.burst(E.x + rnd() * 3 - 1.5, E.y + .2, E.z + rnd() * 3 - 1.5, 1, farg(UNIK[J.u]), 1, { e: 1, g: -4, s: .2 });
    if (d < 70 && !this.G && !(this.tmpRest && this.tmpRest.jk)) this.tmpRest = { jk: 1, x: E.x + 15, y: this.friMark(E.x + 15, E.z + 15), z: E.z + 15, n: 'stenringen', G: this.G }; else if (d > 130 && this.tmpRest && this.tmpRest.jk) this.tmpRest = null;
  },
  ju_strid(E) {
    const s = this.s, J = s.jakt; if (s.sal && !this.salMed()) { play('no'); this.hud.toast('Vapnet sitter fast. I ett sällskap drar man ihop.'); return; } if (this.boss) { if (!this.boss.sleep || this.boss.fj) return; this.placed.delete('g' + this.boss.sid); this.taBort(this.boss); }
    const e = this.skuggFram(jsid(J), E.x, E.z, J.L, this.t.world.vw || 1); if (!e) return; play('roar'); this.shake = .8; this.fx(0, E.x, E.y + .2, E.z, 9, farg(UNIK[J.u]), .8); this.burst(E.x, E.y + 2, E.z, 70, '#cfe0ff', 10, { e: 1 }); this.bossWake(); this.monSag(e, [`”${UNIK[J.u].name} är min!”`, '”Rör inte. Titta med ögonen.”', '”Jaha. En tjuv till.”'][rnd() * 3 | 0]); 
  },
  skuggFram(sid, x, z, L, vw) { // bygger den första ägaren. Samma hos alla, allt står i namnet
    const [, f0, uid] = String(sid).split(':'), f = H(+f0, 1, 1e8, 0), u = Object.hasOwn(UNIK, uid) ? UNIK[uid] : null; if (!f || !u || u.slot !== 'vapen') return null; const A = agare(f), B = BOSSAR.skugga; NU = { f, u }; if (this.bossBack) delete this.bossBack[sid]; this.wakeBoss({ id: sid, kind: 'eft', boss: 'skugga', x, z, y: this.friMark(x, z) - 1, r: 12 }, L, vw || 1); NU = null; const e = this.boss; if (!e || e.id !== 'skugga') return null;
    e.B = { ...B, arg: A.hot }; e.T.name = A.n; e.tip = A.hej; e.col = farg(u); e.u = u; e.grp = NARA.has(u.kind) ? 0 : LANG.has(u.kind) ? 1 : 2; e.kr = f % 3; e.stark = [.5, .72, 1.1]; e.hp = e.max = e.max * clamp(.75 + L / 42, .9, 2.1); return e;
  },
  skuggPose(e, dt) { const A = e.as, g = e.grp; if (!e.fj && !e.dead) { const h = Math.max(SEA, this.t.world.colH(fl(e.x), fl(e.z))) + 1; e.y += (h - e.y) * Math.min(1, dt * 7); } if (e.st !== 'atk' || e.sleep) { A.atk = null; return; } const u = e.t < e.w ? .38 * e.t / Math.max(.1, e.w) : Math.min(1, .38 + (e.t - e.w) * 1.2); A.wind = A.hit = 0; if (e.t < e.w + .55) A.atk = { k: e.an || (g === 0 ? 'h1' : g === 1 ? 'shot' : 'cast'), t: u }; else A.atk = null; },
  skugga(e, d, f, r) { // [laddning, återhämtning, sårbar, vrider sig]
    if (e.grp === 2 && e.n % 3 === 2) { const a = (r * 37 % 1) * 6.283; this.burst(e.x, e.y + 2, e.z, 40, e.col, 7, { e: 1 }); e.x = e.hx + S(a) * 11; e.z = e.hz + C(a) * 11; e.natPos = 1; const p = this.kring(e); f = e.yaw = Math.atan2(p.x - e.x, p.z - e.z); d = Math.hypot(p.x - e.x, p.z - e.z); this.burst(e.x, e.y + 2, e.z, 40, e.col, 7, { e: 1 }); play('zap', .1); } // blinkar bort
    const tm = e.tm, P2 = e.P2, c = e.col, j = this.jag, p = this.kring(e), topp = e.y + e.h + 1, bort = () => e.dead || e.sleep; e.an = null;
    if (e.n % 4 === 0) { // vapnets egen kraft
      this.hud.num(e.x, topp, e.z, e.u.name + '!', 'alert'); e.an = 'h3'; play('legend');
      if (e.kr === 0) { this.regnar(e, P2 ? 12 : 8, propGeo.kula(c), 5, .7, c); return [1.2, .9, 1, 1]; } if (e.kr === 1) { const w = 1.05 * tm, N = P2 ? 4 : 2; this.tell(0, e.x, e.y, e.z, 4.2, 4.2, 0, w, () => { for (let i = 0; i < N; i++) this.vag(e, e.x, e.z, 26, 13, .8, c, i * .8); this.bra(e, 4.2, e.x, e.z, 1); }); return [w, N * .8 + .4, 1.2]; }
      const w = 1.1 * tm; for (let i = 0; i < (P2 ? 3 : 2); i++) this.strimma(e, e.x, e.z, f + i * PI / (P2 ? 3 : 2), 1.5, 24, w, .95, c); return [w, 1.4, 1.3];
    }
    if (e.grp === 0) {
      if (d > 8 || r < .34) { // rusar rakt igenom
        const w = .85 * tm, L = clamp(d + 6, 11, 22); e.an = 'h2'; e.yaw = f; this.tell(1, e.x + S(f) * L / 2, e.y, e.z + C(f) * L / 2, 1.7, L / 2, f + PI, w, () => play('swing')); let hit = 0, s = 0; e.fart = (dt, q) => { if (s >= L) return; const v = Math.min(L - s, 34 * dt); s += v; e.x += S(f) * v; e.z += C(f) * v; this.burst(e.x, e.y + 1, e.z, 2, c, 3, { e: 1 }); if (!hit && Math.hypot(j.x - e.x, j.z - e.z) < e.r + 1.1 && j.y - e.y < 2.6) { hit = 1; this.hurt(e.dm * 1.1, e); } this.hemma(e, 24); }; return [w, P2 ? 1.2 : 1.7, 1.2];
      }
      if (r < .72) { const w = .8 * tm; e.an = 'h1'; for (let i = 0; i < (P2 ? 3 : 2); i++) this.later(i * .55, () => { if (!bort()) { const a = Math.atan2(j.x - e.x, j.z - e.z); if (i) { e.yaw = a; } this.kon(e, i ? a : f, 6.4, .85, w * (i ? .75 : 1), .85, c); } }); return [w, P2 ? 2.1 : 1.7, 1.3]; }
      const w = 1.1 * tm, x = p.x + p.vx * .4, z = p.z + p.vz * .4, x0 = e.x, z0 = e.z; e.an = 'h3'; this.tell(0, x, e.y, z, 5, 5, 0, w + .45, () => { if (bort()) return; e.lift = 0; play('slam'); this.shake = .9; this.ring(x, e.y, z, 5, c); this.burst(x, e.y + .4, z, 34, c, 9, { s: .3, e: 1 }); this.bra(e, 5.1, x, z, 1.25); if (P2) this.vag(e, x, z, 16, 12, .7, c); }); e.fart = (dt, q) => { const t = clamp(q / .45, 0, 1); if (e.ln) return; e.x = x0 + (x - x0) * t; e.z = z0 + (z - z0) * t; e.lift = -S(t * PI) * 5; if (t >= 1) { e.ln = 1; e.lift = 0; } }; e.ln = 0; return [w, 2.3, 1.7];
    }
    if (e.grp === 1) {
      if (d < 7 && r < .62) { const w = .75 * tm; e.an = 'h1'; this.kon(e, f, 5.6, .85, w, .9, c); e.fart = (dt, q) => { if (q > .55) { e.lift = 0; return; } e.x -= S(f) * 24 * dt; e.z -= C(f) * 24 * dt; e.lift = -S(q / .55 * PI) * 3; this.hemma(e, 18); }; return [w, 1, .7]; } // skaffar sig avstånd
      if (r < .45) { const w = .9 * tm, n = P2 ? 9 : 6; for (let v = 0; v < (P2 ? 3 : 2); v++) this.later(w + v * .55, () => { if (bort()) return; const a = Math.atan2(j.x - e.x, j.z - e.z); e.yaw = a; play('shot'); for (let i = 0; i < n; i++) this.skott1(e, a + (i - (n - 1) / 2) * .17 + (v & 1) * .085, 17, propGeo.kula(c), 2, .55, c); }); return [w, 2.1, .9, 2]; }
      if (r < .75) { const w = .8 * tm; for (let i = 0; i < 3; i++) this.later(i * .5, () => { if (bort()) return; const a = Math.atan2(j.x - e.x, j.z - e.z); e.yaw = a; this.strimma(e, e.x + S(a) * 14, e.z + C(a) * 14, a, 1.1, 14, w, .9, c); }); return [w + .9, 1.3, 1.2, 0]; }
      this.regnar(e, P2 ? 13 : 9, propGeo.kula(c), 3, .6, c); return [1.1, 1, 1, 1];
    }
    if (d < 5.5 && r < .5) { const w = .95 * tm; e.an = 'h3'; this.smack(e, e.x, e.z, 7, 1.05, w, { col: c }); return [w, 1.1, 1]; } if (r < .5) { const w = .8 * tm, N = P2 ? 5 : 3; for (let i = 0; i < N; i++) this.later(w + i * .42, () => { if (bort()) return; play('cast', .1); this.sol(e, 11, f + i * .29, 10.5, propGeo.kula(c), .6, c); }); return [w, N * .42 + .8, .9]; }
    if (r < .78) { const w = .7 * tm, a = f; for (const o of P2 ? [-.55, 0, .55] : [-.28, .28]) for (let i = 0; i < 7; i++) this.ner(e, e.x + S(a + o) * (4 + i * 3.2), e.z + C(a + o) * (4 + i * 3.2), 2, w + i * .13, .75, c); return [w + .5, 1.2, 1.1]; }
    this.regnar(e, P2 ? 12 : 8, propGeo.kula(c), 4, .65, c, (x, z) => { if (P2) this.hazard(2, x, e.y, z, 2, c, 4, e, .35); }); return [1.1, 1, 1, 1];
  },
  skott1(e, a, v, geo, sc, m, col) { const q = this.mesh(geo, e.x, e.y + 1.2, e.z, a); q.scale.setScalar(sc); this.shots.push({ m: q, x: e.x + S(a) * 1.6, y: e.y + 1.2, z: e.z + C(a) * 1.6, vx: S(a) * v, vy: 0, vz: C(a) * v, foe: e, dmg: e.dm * m, life: 0, max: 2.4, seen: new Set(), col, plan: 1 }); },

  skuggDod(e) { // vapnet är ditt
    const s = this.s, J = s.jakt, { x, z } = e, y = e.y + 2, f = +String(e.sid).split(':')[1], min = J && J.f === f && J.i === JN - 1, c = e.col; play('roar'); play('legend'); this.shake = 1; this.slow = 1.2; this.hud.boss(null); for (const q of this.en) if (q.add && !q.dead) this.kill(q); for (const h of this.hj) if (h.bos) h.t = 99; for (let i = 0; i < 4; i++) this.later(i * .2, () => { this.fx(0, x, y - 1.8, z, 4 + i * 2, c, .6); this.burst(x, y + 1, z, 26, c, 9, { e: 1 }); });
    const L = this.natL(Math.max(e.L, s.level)); s.jattar = (s.jattar || 0) + 1; for (let i = 0; i < 12; i++) this.dropC('mynt', x, y, z, 5 + e.L); this.drop(makeItem(L, s.cls, { s, luck: 8 }), x, y, z); this.dropB(x, y, z); this.kanskeH(.3, x, y, z, 1);
    if (min) {
      const med = this.nat ? [...this.vanner.values()].filter(g => g.sett && !g.borta && Math.hypot(g.x - x, g.z - z) < 90).map(g => g.namn).filter(Boolean) : [], it = makeUnik(J.u, Math.max(1, L), 5), K = s.jaktK = s.jaktK || {}; it.sag = `Tagen från ${agare(f).n}${med.length ? ` ihop med ${med.join(' och ')}` : ' på egen hand'}`; it.las = 1; K[J.u] = (K[J.u] || 0) + 1; s.jaktN = (s.jaktN || 0) + 1; s.jakt = null; if (s.folj === '!jakt') s.folj = null; this.tmpRest = this.tmpRest && this.tmpRest.jk ? null : this.tmpRest; if (this.nat) this.natUt(['jk', 0]);
      this.hud.banner(`${it.name} är din!`, it.sag); this.later(1.2, () => this.give(it, 1)); this.later(5, () => this.hud.toast(s.jaktN === 1 ? 'Sigrid skriver in dig i boken. Med bläck den här gången.' : `Din ${s.jaktN}:e legend. Sigrid börjar få ont om sidor.`.replace(/(\d*[12]):e/, (m, n) => /1[12]$/.test(n) ? m : n + ':a')));
      this.later(.1, () => this.jaktBort());
    } else { this.drop(makeItem(L, s.cls, { s, luck: 14 }), x, y, z); this.hud.banner(`${e.T.name} har fått ro`, 'Du hjälpte till, och det syns på bytet'); } this.hud.quest(this); this.persist();
  },

  // ---- rutan, kartan och boken ----
  jaktMal() {
    const J = this.s.jakt; if (!J) { this.s.folj = null; return null; } const E = this.jaE, t = this.jaktT(J), p = this.jag, [x, z] = this.jaktP(J, J.i), sub = `${UNIK[J.u].name}, steg ${J.i + 1} av ${JN}`, w = this.t.world, pt = (X, Z, h = 3) => ({ x: X, z: Z, y: w.colH(fl(X), fl(Z)) + 1 + h }), d = Math.hypot(x - p.x, z - p.z);
    if (t === 'sten') { if (E && E.fram) return { t: 'Läs runorna', sub, ...pt(x, z, 4.4) }; const [a, b] = this.jaktRing(J, 80); if (Math.hypot(a - p.x, b - p.z) > 82) return { t: TYP.sten.t, sub, ...pt(a, b) }; if (d < 17) return { t: 'Hett!', sub: `Sök runstenen. ${sub}` }; const T1 = d > 70 ? 'Iskallt' : d > 48 ? 'Kallt' : d > 30 ? 'Ljummet' : 'Varmt'; return { t: `${T1}${E && Math.abs(E.tr || 0) > .6 ? E.tr < 0 ? ', och varmare' : ', och kallare' : ''}`, sub: `Sök runstenen. ${sub}` }; }
    if (t === 'spoke') return E ? { t: E.o ? 'Prata med spöket' : TYP.spoke.t, sub: E.o ? sub : `${Math.max(0, Math.round((E.S.length - E.g) * 2.4))} m kvar. ${sub}`, x: E.gx, z: E.gz, y: E.gy + 3 } : { t: TYP.spoke.t, sub, ...pt(x, z) };
    if (t === 'vakt') { const e = this.en.find(e => e.plats === `j${J.f}:${J.i}:0` && !e.dead); return { t: e ? `Besegra ${e.namn || 'väktaren'}` : TYP.vakt.t, sub, ...(e ? { x: e.x, z: e.z, y: e.y + e.h + 1.4 } : pt(x, z)) }; }
    if (t === 'eldar') { const l = E ? E.eld.filter(q => !q.br) : [], q = l.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; return { t: E ? `Tänd alla tre samtidigt (${3 - l.length} brinner)` : TYP.eldar.t, sub: this.natAntal ? `Dela på er! ${sub}` : sub, ...(q ? { x: q.x, z: q.z, y: q.y + 4 } : pt(x, z)) }; }
    if (t === 'grav') { const h = this.jhogar(J, J.i); return { t: `Gräv i den ${h.tips} högen`, sub: `Norr är uppåt på kartan. ${sub}`, ...(d > 34 ? pt(x, z) : {}) }; }
    if (t === 'sang') return { t: TYP.sang.t, sub, ...pt(x, z) }; const B = this.boss, v = B && B.B.leg && !B.dead; return { t: v ? `Besegra ${B.T.name}` : TYP.strid.t, sub, ...(v ? { x: B.x, z: B.z, y: B.y + 6.4 } : pt(x, z, 6)) };
  },
  jaktKarta(x, at, k, lab) { const J = this.s.jakt; if (!J) return; const t = this.jaktT(J), P = this.jaktP(J, J.i); if (t === 'sten') { const [a, b] = this.jaktRing(J, 80), [X, Y] = at(a, b); x.beginPath(); x.arc(X, Y, 80 * k, 0, 7); x.fillStyle = 'rgba(255,207,90,.2)'; x.fill(); x.lineWidth = 3; x.strokeStyle = '#ffcf5a'; x.stroke(); lab(a, b, 'Runstenen', '#ffcf5a'); } else lab(P[0], P[1], TYP[t].n, '#ffcf5a'); },
  jaktFyr(W) { const J = this.s.jakt; if (!J || this.jaktT(J) === 'sten') return; const [x, z] = this.jaktP(J, J.i); if (Math.hypot(x - this.p.x, z - this.p.z) < 700) W.push(['jakt', x, z, '#ffcf5a', 1.2, 100]); },
  jaktRader() { const J = this.s.jakt; return jaktPlan(J.f).map((t, i) => [i < J.i ? 2 : i === J.i ? 1 : 0, i < J.i ? `${TYP[t].n}: ${DELAR[i][0].toLowerCase()}` : i === J.i ? TYP[t].n : 'Något mer']); },
  sigridPrat(f) {
    const s = this.s, h = this.hud, J = s.jakt; if (s.level < JAKTL) { h.samtal(f.n, ['Jag skriver ner sägner om vapen. De flesta slutar med ”och sedan sprang han”.', `Kom tillbaka när du är nivå ${JAKTL}. Då kanske det slutar bättre.`]); return; }
    if (J) { h.samtal(f.n, [`Du är på steg ${J.i + 1} av ${JN}. ${UNIK[J.u].name}, eller hur?`, this.jaktTips()], null, [['Följ spåret', () => { s.folj = '!jakt'; h.quest(this, 1); this.persist(); }], ['Avbryt jakten', () => this.jaktSluta()], ['Hej då', () => {}]]); return; }
    h.samtal(f.n, ['Varje legendariskt vapen har haft en första ägare. Ingen av dem lämnade tillbaka det frivilligt.', 'Välj ett i boken, så säger jag var spåret börjar. Tar du med en kompis får ni varsitt.'], null, [['Visa boken', () => h.open('sam')], ['Inte nu', () => {}]]);
  },
};
