import * as T from '../lib/three.js';
import { U, setTime, skyMat, decorMat } from './gfx.js';
import { Terrain } from './terrain.js';
import { Game } from './game.js';
import { Hud } from './hud.js';
import { input, press, take, setup } from './input.js';
import { play, unlock, setVol, snd, ljud } from './audio.js';
import { CLASS, KIND } from './items.js';
import { LOOKS, MODELS, propGeo, hero } from './models.js';
import { weaponGeo } from './vapen.js';
import { animate } from './anim.js';
import { modelMat } from './gfx.js';
import { icon } from './icons.js';
import { musik } from './musik.js';
import { Vader } from './vader.js';
import { packaUpp } from './spar.js';
import { renKod, kodOk, salKod, nySalKod } from './nat.js';
import { nySal, salNamn } from './sallskap.js';
import { ren } from './kompis.js';
import { RESTID } from './ihop.js';
import { LAST, HEM } from './vanner.js';
import { VERSION, NYHETER } from './version.js';
import { taFlik, minFlik } from './flik.js';
import { hamta, lamna, nyIn, glom, bast, forNiva, forsprang, nastaJatte, FORNIVA } from './nyfigur.js';
import { BOSSAR } from './boss.js';
import { SEA } from './world.js';

const $ = id => document.getElementById(id), store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* utan lagring går det ändå att spela */ } } };
const KEY = 'fyrkantien.spel.1', HYL = 'fyrkantien.hylla.1', PLATS = 5, OPT = 'fyrkantien.val.1';
const opt = Object.assign({ gfx: 'auto', cap: 60, sens: 1, vol: .7, mus: .55, fps: false, ui: input.touch ? .85 : 1, kn: input.touch ? .92 : 1 }, store.get(OPT));
const touch = input.touch; if (touch) document.body.classList.add('touch');

const canvas = $('duk'); let renderer;
try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', stencil: false }); } catch (e) { $('laddar').innerHTML = '<b>Webbläsaren kan inte visa 3D. Prova en nyare version av Chrome eller Safari.</b>'; throw e; }
renderer.outputColorSpace = T.LinearSRGBColorSpace; renderer.toneMapping = T.NoToneMapping; renderer.info.autoReset = false; renderer.sortObjects = true;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(58, 2, .12, 1300), terrain = new Terrain(scene), hud = new Hud(), game = new Game(scene, cam, terrain, hud); hud.bind(game); const vader = game.vader = new Vader(scene), DIS = [100, 440];
if (new URLSearchParams(location.search).has('prov')) Object.assign(window, { game, vader, musik, terrain, hud, input, press, renderer, T, cam });

// ---- bildkvalitet: håller 60 bilder per sekund genom att ändra skärpa och sikt -----------
const Q = { ratio: 1, max: 1, min: .75, frames: [], bad: 0, good: 0, ceil: 9, hz: 60 };
function quality() {
  const d = devicePixelRatio || 1, g = opt.gfx; Q.max = g === 'hog' ? Math.min(d, 2.5) : g === 'lag' ? Math.min(d, 1.1) : Math.min(d, touch ? 1.9 : 1.75); Q.min = g === 'hog' ? Math.min(d, 1.4) : Math.min(d, .8); Q.ratio = Math.min(Q.max, touch ? 1.5 : 1.75); Q.ceil = 9;
  view(g === 'hog' ? 3 : g === 'lag' ? 0 : touch ? 1 : 2); size();
}
function view(v) { Q.view = v; const V = [[3, 3, 1, 48, 330], [4, 4, 2, 66, 440], [5, 4, 2, 76, 470], [7, 6, 3, 104, 700]][v]; terrain.R = V[0]; terrain.FR = V[1]; terrain.DR = V[2]; decorMat.uniforms.uDecorR.value = V[3]; DIS[0] = V[4] * .24; DIS[1] = V[4]; vader.full = [.35, .6, .85, 1][v]; game.gn.k = [.55, .8, .9, 1][v]; game.maxE = [8, 10, 12, 13][v]; }
function size() { const w = hud.w = innerWidth, h = hud.h = innerHeight; hud.sk.storlek(w, h); renderer.setPixelRatio(Q.ratio); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
addEventListener('resize', size);
function tune(ms) { // en gång i sekunden
  if (opt.gfx === 'hog' || document.hidden) return; const slow = ms > 18.4;
  if (slow) { Q.good = 0; if (++Q.bad >= 2) { Q.bad = 0; Q.ceil = Math.min(Q.ceil, Q.ratio - .01); if (Q.ratio > Q.min + .05) { Q.ratio = Math.max(Q.min, Q.ratio - (ms > 26 ? .35 : .18)); Q.ny = 1; } else if (Q.view > 0) view(Q.view - 1); } }
  else { Q.bad = 0; if (++Q.good >= 8 && Q.ratio + .12 < Math.min(Q.max, Q.ceil)) { Q.good = 0; Q.ratio += .12; Q.ny = 1; } }
}

// ---- mätning ------------------------------------------------------------------------------
const M = { n: 0, t: 0, cpu: 0, worst: 0, fps: 0, hist: [], rows: [] };
function measure(dt, cpu) {
  M.n++; M.t += dt; M.cpu += cpu; M.worst = Math.max(M.worst, dt); M.hist.push(dt * 1000); if (M.hist.length > 1800) M.hist.shift();
  if (M.t >= 1) { const ms = M.t / M.n * 1000; M.fps = 1000 / ms; M.c = M.cpu / M.n; if (!game.title) { tune(ms); M.rows.push([Math.round(M.fps), +M.c.toFixed(1), Math.round(M.worst * 1000), +Q.ratio.toFixed(2), Q.view]); if (M.rows.length > 60) M.rows.shift(); } if (opt.fps) $('fps').textContent = `${Math.round(M.fps)} fps   beräkning ${M.c.toFixed(1)} ms   värst ${Math.round(M.worst * 1000)} ms   ${Math.round(renderer.info.render.triangles / 1000)}k trianglar   ${renderer.info.render.calls} rit   skärpa ${Q.ratio.toFixed(2)}`; M.n = 0; M.t = 0; M.cpu = 0; M.worst = 0; }
}
function report() {
  const h = [...M.hist].sort((a, b) => a - b), p = q => h.length ? h[Math.min(h.length - 1, Math.floor(h.length * q))].toFixed(1) : '-'; let gpu = '?'; try { const g = renderer.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); gpu = x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER); } catch (e) {}
  return [`Fyrkantien mätrapport`, `Skärm ${innerWidth}x${innerHeight} x${devicePixelRatio}, ${Q.hz} Hz, ${touch ? 'pek' : 'mus'}`, `Grafik ${gpu}`, `Inställning ${opt.gfx}, tak ${opt.cap || 'inget'}, skärpa ${Q.ratio.toFixed(2)}, sikt ${Q.view}, trådar ${terrain.failed ? 'reserv' : terrain.workers.length}`, `Bildtid mitten ${p(.5)} ms, 95 % ${p(.95)} ms, 99 % ${p(.99)} ms`, `Trianglar ${renderer.info.render.triangles}, rit ${renderer.info.render.calls}`, `Sekunder (fps, beräkning, värst, skärpa, sikt): ${M.rows.slice(-30).map(r => r.join('/')).join(' ')}`].join('\n');
}

// ---- startsida -------------------------------------------------------------------------------
// installerat på telefonen: spelet hämtar själv nya versioner och byter vid startsidan
let nytt = false; if ('serviceWorker' in navigator && !LAST && (location.protocol === 'https:' || new URLSearchParams(location.search).has('sw'))) { const sw = navigator.serviceWorker, had = !!sw.controller; sw.register('sw.js').then(r => { const kolla = () => { if (!document.hidden) r.update().catch(() => {}); }; kolla(); document.addEventListener('visibilitychange', kolla); setInterval(kolla, 240000); }).catch(() => {}); if (had) sw.addEventListener('controllerchange', () => { nytt = true; if (game.title && !$('kort') && performance.now() < 15000) location.reload(); else visaNy(); }); }
// En ny version har kommit medan man spelar: visa en ruta, men avbryt ingenting
function visaNy() { $('nyver').hidden = false; play('loot'); }
$('b-uppd').onclick = () => { if (!game.title) game.persist(); const k = game.nat && game.nat.kod; if (k) history.replaceState(null, '', '#' + k); location.reload(); }; $('b-sen').onclick = () => { $('nyver').hidden = true; setTimeout(visaNy, 1200000); };
for (const e of document.querySelectorAll('.ver')) e.textContent = VERSION;
const olasta = () => { const i = NYHETER.findIndex(n => n[0] === opt.sedd); return !opt.sedd ? 0 : i < 0 ? NYHETER.length : i; }; // så många versioner har kommit sedan man sist tittade
function visaOlasta(har) { if (!opt.sedd && !har) { opt.sedd = VERSION; store.set(OPT, opt); } const n = olasta(); $('nyant').textContent = n > 1 ? `${n} nya uppdateringar` : n ? 'Ny uppdatering' : opt.sedd ? '' : 'Se nyheterna'; }
const visaNytt = () => { const n = olasta(); opt.sedd = VERSION; store.set(OPT, opt); visaOlasta(true); hud.kort('Nyheter', `<div class="nyheter">${NYHETER.map(([v, t, I], i) => `<details${i ? '' : ' open'}><summary><b>${v}</b><span>${t}</span>${i < n ? '<em>Nytt för dig</em>' : ''}</summary><ul class="nytt">${I.map(([a, b]) => `<li><b>${a}</b> ${b}</li>`).join('')}</ul></details>`).join('')}</div>`, [['Stäng', () => hud.kortBort(), 'bra']]).querySelectorAll('details').forEach(d => { d.ontoggle = () => { const L = d.parentNode, a = d.getBoundingClientRect(), b = L.getBoundingClientRect(); if (d.open && a.bottom > b.bottom - 28) L.scrollTo({ top: L.scrollTop + a.top - b.top, behavior: 'smooth' }); }; }); }; $('verrad').onclick = $('b-nytt').onclick = visaNytt;
let look = { skin: 0, hair: 0, style: 0 }, cls = 'krigare', save = store.get(KEY); if (save && save.v !== 1) save = null;
game.onSave = s => { if (game.title || !minFlik()) return; const w = s.sal ? null : lamna(store, s); store.set(KEY, s); if (w) w(); };
function preview() { const s = game.newSave(cls, look); game.load(s); game.p.x = 3.5; game.p.z = 7.5; game.p.y = terrain.floor(3.5, 30, 7.5); game.p.yaw = Math.PI * .2; }
const FORSLAG = 'Kotten Muffins Gurkan Tofflan Bullen Snurre Plutten Smulan Krumelur Fjompen Loppan Dunder Pyret Knatten Sluggo Remulad'.split(' ');
const namnFalt = () => { $('fig-namn').value = hud.mittNamn; $('fig-namn').placeholder = FORSLAG[Math.random() * FORSLAG.length | 0]; }, figNamn = () => ren($('fig-namn').value, 14) || $('fig-namn').placeholder; $('fig-namn').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
function pick(c) { cls = c; preview(); for (const b of $('klasser').children) b.setAttribute('aria-checked', b.dataset.c === c); $('klassinfo').querySelector('p').textContent = CLASS[c].desc; $('klassinfo').querySelector('small').textContent = `${CLASS[c].s1} och ${CLASS[c].s2}`; }
for (const c in CLASS) { const b = document.createElement('button'); b.type = 'button'; b.dataset.c = c; b.setAttribute('role', 'radio'); b.innerHTML = `<img alt="" src="${icon(KIND[c], '#d3dde8', '#93a3b6')}">${CLASS[c].name}`; b.onclick = () => { unlock(); play('ui'); pick(c); }; $('klasser').append(b); }
$('b-look').onclick = () => { play('ui'); const r = n => Math.random() * n | 0; look = { skin: r(LOOKS.skin), hair: r(LOOKS.hair), style: r(LOOKS.style) }; preview(); };
function showTitle() {
  if (nytt) { location.reload(); return; } hud.salBort(); if (game.nat) hud.gaHem();
  game.title = true; game.paused = true; input.on = false; $('spel').hidden = true; $('titel').hidden = false; save = store.get(KEY) && store.get(KEY).v === 1 ? store.get(KEY) : null; const has = !!save; $('fortsatt').hidden = !has; $('valj').hidden = has; $('b-ater').hidden = true; $('b-hamta').hidden = false; $('b-byt').hidden = !hylla().length; if (!has && hylla().length) { const h = hylla(); store.set(KEY, h.shift()); store.set(HYL, h); showTitle(); return; }
  visaOlasta(has); $('salrad').hidden = !(has && save.sal); if (has) { if (save.sal) $('salrad').textContent = save.sal.n || 'Ditt sällskap'; else hamta(store, solo(), save); cls = save.cls; look = save.look; game.load(JSON.parse(JSON.stringify(save))); game.p.x = 3.5; game.p.z = 7.5; game.p.y = terrain.floor(3.5, 30, 7.5); game.p.yaw = Math.PI * .2; $('b-cont').textContent = `Fortsätt, nivå ${save.level}`; } else { namnFalt(); pick(cls); }
}
// ---- flera figurer: den som spelas ligger på sin vanliga plats, de andra väntar på hyllan ----
const hylla = () => { const h = store.get(HYL); return Array.isArray(h) ? h.filter(s => s && s.v === 1 && CLASS[s.cls]) : []; };
const alla = () => [store.get(KEY), ...hylla()].filter(s => s && s.v === 1 && CLASS[s.cls]);
const solo = () => alla().filter(s => !s.sal); // sällskapens figurer delar inget med de andra
const undan = () => { const s = store.get(KEY); if (!s || s.v !== 1) return true; const h = hylla(); if (h.length >= PLATS) { hud.kort('Hyllan är full', `<p>Du har redan ${PLATS + 1} figurer. Ta bort någon under Byt figur först.</p>`, [['Stäng', () => hud.kortBort(), 'bra']]); return false; } h.unshift(s); store.set(HYL, h); try { localStorage.removeItem(KEY); } catch (e) { /* utan lagring finns inget att ta bort */ } return true; };
$('b-new').onclick = () => { play('ui'); if (hylla().length >= PLATS) { undan(); return; } $('fortsatt').hidden = true; $('valj').hidden = false; $('b-ater').hidden = false; $('b-hamta').hidden = true; namnFalt(); pick(cls); };
$('b-ater').onclick = () => { play('ui'); showTitle(); };
const taFram = i => { const h = hylla(), v = h.splice(i, 1)[0], nu = store.get(KEY); if (nu && nu.v === 1) h.unshift(nu); store.set(HYL, h); store.set(KEY, v); };
function figurer() {
  const e = hud.kort('Byt figur', '<div class="figurer"></div>', [['Stäng', () => { hud.kortBort(); showTitle(); }, 'bra']]), L = e.querySelector('.figurer');
  hylla().forEach((s, i) => { const r = document.createElement('div'), t = document.createElement('span'), a = document.createElement('button'), b = document.createElement('button'); r.innerHTML = `<img alt="" src="${icon(KIND[s.cls], '#d3dde8', '#93a3b6')}">`; t.textContent = `${s.namn ? ren(s.namn, 14) + ', ' : ''}${CLASS[s.cls].name}, nivå ${s.level | 0}`; if (s.sal) { const m = document.createElement('small'); m.textContent = s.sal.n || 'Sällskap'; t.append(m); } a.type = b.type = 'button'; a.textContent = 'Spela'; a.className = 'bra'; b.textContent = 'Ta bort';
    a.onclick = () => { play('ui'); taFram(i); hud.kortBort(); showTitle(); };
    let sak = 0; b.onclick = () => { if (!sak) { sak = 1; b.textContent = 'Säker?'; setTimeout(() => { sak = 0; b.textContent = 'Ta bort'; }, 3000); return; } const h = hylla(); h.splice(i, 1); store.set(HYL, h); play('ui'); figurer(); }; r.append(t, a, b); L.append(r); });
  if (!L.children.length) L.innerHTML = '<p>Här är det tomt. Tryck på Ny figur, så ställs den du har nu på hyllan.</p>';
}
$('b-byt').onclick = () => { play('ui'); figurer(); };
// Helskärm på telefonen: vid första trycket, och igen om den försvinner. Den som stänger av den i menyn slipper
const iHel = () => !!(document.fullscreenElement || document.webkitFullscreenElement) || matchMedia('(display-mode: fullscreen)').matches; let helPa = 0, helNej = 0, helSagt = 0;
async function full() {
  if (!iHel() && !helPa) { helPa = 1; const e = document.documentElement, f = e.requestFullscreen || e.webkitRequestFullscreen; try { if (!f) throw Error('finns inte'); await f.call(e, { navigationUI: 'hide' }); helNej = 0; } catch (_) { helNej += f ? 1 : 9; } helPa = 0; }
  try { await screen.orientation.lock('landscape'); } catch (_) { /* vissa telefoner vrider sig ändå */ }
}
const helTips = () => { if (helSagt || game.title || LAST || iHel() || helNej < 2) return; helSagt = 1; hud.toast(/iPhone|iPad/.test(navigator.userAgent) ? 'Vill du slippa webbläsarens rader? Tryck på Dela och välj Lägg till på hemskärmen.' : 'Vill du slippa webbläsarens rader? Öppna webbläsarens meny och välj Lägg till på startskärmen.'); };
const helIgen = e => { if (!touch || opt.hel === 0 || helNej > 2 || iHel() || navigator.userActivation && !navigator.userActivation.isActive || e.target.closest && e.target.closest('input,textarea,label,a,#b-full') || /INPUT|TEXTAREA/.test(document.activeElement && document.activeElement.tagName)) return; full().then(helTips); };
addEventListener('pointerup', e => { if (e.pointerType !== 'mouse' && e.target.closest && e.target.closest('#duk,[data-k]')) helIgen(e); }); addEventListener('click', helIgen); // knappar först, så att Skicka länken hinner före
const ut = () => { game.title = true; game.paused = true; input.on = false; if (document.pointerLockElement) document.exitPointerLock(); hud.salBort(); if (game.nat) hud.gaHem(); hud.kort('Spelet är öppet i en annan flik', '<p>Bara en flik åt gången kan spela, annars sparar de över varandra. Den här kan du stänga.</p>', [['Spela här i stället', () => location.reload(), 'bra']]); };
function begin(s, fresh) {
  taFlik(ut);
  unlock(); musik.start(); play('level'); if (touch && opt.hel !== 0) { full(); setTimeout(helTips, 4000); } game.halRensa(1); game.fiskeSlut(); game.dykRensa(); game.vh = null; game.folkRensa(); for (const e of game.en) scene.remove(e.a.root); game.en.length = 0; game.boss = null; hud.boss(null); game.placed.clear(); game.lagRensa(); const kvar = o => !o.kind || ['bar', 'npc', 'fox'].includes(o.kind); for (const o of game.props) if (!kvar(o)) { if (o.m) scene.remove(o.m); if (o.lid) scene.remove(o.lid); } game.props = game.props.filter(kvar); game.petProp.off = 0; Object.assign(game.pet, { x: 9.5, z: 1.5, y: game.petProp.y, on: false });
  game.dismount(); game.clearFx(); game.bossBack = {}; game.nioT = 0; for (const s of game.shots) scene.remove(s.m); game.shots.length = 0; for (const l of game.loot) { scene.remove(l.m); if (l.b) scene.remove(l.b); } game.loot.length = 0;
  glom(); game.title = false; game.load(s); if (s.sett.trny) { delete s.sett.trny; setTimeout(() => { if (s.sett.stallny) { delete s.sett.stallny; hud.toast('Dina riddjur har fått egna färger, namn och förmågor. Titta under Djur.'); } hud.toast('Trädet har fått en gren till och val där du bara får den ena. Alla dina poäng är tillbaka.'); hud.toast('Under Träd, Förmågor kan du byta vad som ligger på knapparna.'); }, 2500); } game.virrStad(); game.camInit = 0; game.pitch = .3; game.paused = false; input.on = true; input.q = {}; $('titel').hidden = true; $('spel').hidden = false; hud.start(); if (!$('inbj').hidden && !$('inbj-lab').hidden && $('inbj-namn').value) s.namn = $('inbj-namn').value; if (s.namn || hud.mittNamn) hud.setNamn(s.namn || hud.mittNamn); game.persist(); canvas.focus(); if (!fresh && !s.sett.v3 && s.quest > 1) { hud.toast('Nytt i världen: byar, grottor, uppdrag och hemligheter.'); hud.toast('Prata med folket i Halmbo. Gult utropstecken betyder uppdrag.'); } s.sett.v3 = 1; if (!fresh && !s.sett.v4) hud.toast('Nu går det att spela med kompisar. Tryck på figurerna uppe till höger.'); s.sett.v4 = 1; if (!fresh && !s.sett.v52 && s.level > 24) hud.toast('Kraftträdet har vuxit! Mästarkrafterna ligger längst ner.'); s.sett.v52 = 1; hud.salBort(); if (bjud) { if (!s.sal && kodOk(bjud)) hud.gaMed(bjud, 1); bjud = null; $('inbj').hidden = true; }
  const tips = () => tipsa(s, fresh); if (s.sal) { hud.gaMed(s.sal.kod, 1); hud.salVanta(tips); } else tips();
}
function tipsa(s, fresh) {
  if (fresh === 2) { hud.gotX(s.eq.vapen.name, 'Ditt hjältevapen', '#ffb02e', KIND[s.cls]); hud.toast(`Du har ${s.level - 1} poäng att lägga i trädet.`); } else if (fresh) { hud.toast(input.touch ? 'Vänster tumme går. Dra med höger tumme för att titta.' : 'WASD går, musen tittar, mellanslag hoppar, skift rullar.'); hud.toast(input.touch ? 'Hoppa och tryck en gång till i luften för att flyga.' : 'Tryck mellanslag en gång till i luften för att flyga.'); }
}
// ---- inbjudan och flyttade äventyr kommer i länken --------------------------------------------
let bjud = null; hud.sparad = () => { const s = store.get(KEY); return s && s.v === 1 ? s : null; };
hud.hamta = s => { const gam = store.get(KEY); try { hud.panel && hud.close(1); game.title = true; game.load(JSON.parse(JSON.stringify(s))); if (!s.sal) nyIn(store, solo(), s); if (gam && !undan()) { hud.kortBort(); store.set(KEY + '.bak', gam); } store.set(KEY, s); } catch (e) { hud.kort('Det gick inte', '<p>Äventyret i koden var trasigt. Ditt gamla är orört.</p>', [['Stäng', () => hud.kortBort(), 'bra']]); } showTitle(); };
async function lank() { // #KORV123 är en inbjudan, #spar=… ett äventyr från en annan webbläsare
  const h = decodeURIComponent(location.hash.slice(1)); if (h.startsWith('spar=')) { hud.utanKod(); try { hud.taEmot(await packaUpp(h.slice(5))); } catch (e) { hud.kort('Det gick inte', '<p>Länken till äventyret var trasig. Prova sparkoden i stället, den finns under Meny.</p>', [['Stäng', () => hud.kortBort(), 'bra']]); } return; }
  const k = renKod(h); bjud = (kodOk(k) || salKod(k)) && k === h.toUpperCase() ? k : null; $('inbj').hidden = !bjud; if (bjud && salKod(bjud)) { salLank(); return; } if (bjud) { if (save && save.sal) { const b = bjud, i = hylla().findIndex(s => !s.sal); if (i >= 0) { taFram(i); showTitle(); } else $('b-new').onclick(); bjud = b; } const har = save && !save.sal; $('inbj').querySelector('p').textContent = `Någon väntar i rum ${bjud}. ${har ? 'Tryck på Fortsätt' : 'Välj en figur'} så hamnar du där.`; namnInbj(); }
}
// En länk till ett sällskap: finns figuren redan tas den fram, annars får man skapa en
function salLank() {
  const i = hylla().findIndex(s => s.sal && s.sal.kod === bjud), nu = save && save.sal && save.sal.kod === bjud; if (!nu && i >= 0) { const b = bjud; taFram(i); showTitle(); bjud = b; } const har = nu || i >= 0; $('inbj').querySelector('p').textContent = har ? 'Ditt sällskap väntar. Tryck på Fortsätt.' : 'Välj vem du vill vara i sällskapet. Figuren spelas bara ihop med de andra, och ni går upp i nivå tillsammans.'; if (!har && save) $('b-new').onclick(); namnInbj();
}
function namnInbj() { $('inbj-namn').value = hud.mittNamn; $('inbj-lab').hidden = !$('valj').hidden || !!(save && save.namn); } // nya figurer får sitt namn där de skapas
addEventListener('hashchange', () => { if (game.title) lank(); else { const k = renKod(location.hash); if (salKod(k) || game.s.sal) { if (!game.salLage(k)) hud.toast(salKod(k) ? 'Den länken hör till ett sällskap. Öppna den från startsidan.' : 'Den här figuren spelar bara med sitt sällskap. Byt figur på startsidan.'); return; } if (kodOk(k) && !(game.nat && game.nat.kod === k)) hud.gaMed(k, 1); } });
$('b-cont').onclick = () => { if (!nytt) showTitle(); begin(save); }; // läs om sparfilen, en annan flik kan ha hunnit längre
 hud.tillStart = () => { game.persist(); hud.close(); showTitle(); };
$('b-go').onclick = () => {
  if (bjud) { if (salKod(bjud)) nyISal(bjud); else nySolo(); return; } play('ui');
  hud.kort('Hur vill du spela?', '<p><b>Solo.</b> Din egen figur. Spela själv när du vill, och häng med kompisar precis som vanligt.</p><p><b>Sällskap.</b> En figur som bara spelas ihop, två till fyra stycken. Alla börjar på nivå 1 och går upp i nivå tillsammans. Den som missar en kväll hinner ikapp.</p>', [['Solo', () => { hud.kortBort(); nySolo(); }, 'bra'], ['Sällskap', salVal, 'bra'], ['Tillbaka', () => hud.kortBort()]]);
};
function salVal() {
  play('ui'); if (LAST) { hud.kort('Sällskap', '<p>Sällskap spelas på spelets egen sida. Här inne på Claude får telefonerna inte prata med varandra.</p><p class="stark adress"></p>', [['Okej', () => hud.kortBort(), 'bra']]).querySelector('.adress').textContent = HEM.replace('https://', ''); return; }
  const e = hud.kort('Sällskap', '<label class="falt"><span>Sällskapet heter</span><input type="text" id="sal-lag" maxlength="26" autocomplete="off" spellcheck="false"></label><label class="falt"><span>Har du fått en kod?</span><input type="text" id="sal-kod" class="kodin" maxlength="20" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Lämna tomt annars"></label><p class="varning"></p>', [['Starta sällskapet', () => {
    const k = renKod($('sal-kod').value), n = ren($('sal-lag').value, 26); if (k && !salKod(k)) { play('no'); e.querySelector('.varning').textContent = 'Koden är två ord och fyra siffror, till exempel KORVTROLL1234.'; return; } hud.kortBort(); nyISal(k || nySalKod(), k ? '' : n || salNamn()); }, 'bra'], ['Tillbaka', () => hud.kortBort()]]); $('sal-lag').value = salNamn(); const K = e.querySelector('.knappar button'); $('sal-kod').oninput = ev => { const v = !!renKod(ev.target.value); K.textContent = v ? 'Gå med' : 'Starta sällskapet'; $('sal-lag').closest('label').hidden = v; };
}
function nyISal(kod, namn = '') { // finns det redan en figur i sällskapet tas den fram
  const i = alla().findIndex(s => s.sal && s.sal.kod === kod); if (i >= 0) { const har = store.get(KEY) && store.get(KEY).v === 1 ? 1 : 0; if (i >= har) taFram(i - har); showTitle(); begin(save); return; } if (!undan()) return; hud.kortBort(); const s = game.newSave(cls, look); s.sal = nySal(kod, namn); s.namn = figNamn(); begin(s, 1);
}
function nySolo() {
  const b = bast(solo()), ny = f => { if (!undan()) return; hud.kortBort(); const s = hamta(store, solo(), game.newSave(cls, look)); s.namn = figNamn(); begin(f ? forsprang(s, b) : s, f ? 2 : 1); }; if (!b || b.level < FORNIVA) { ny(0); return; } play('ui');
  const L = forNiva(b), t = forsprang(game.newSave(cls, look), b), J = nastaJatte(t); hud.kort('Hur vill du börja?', `<p><b>Med försprång.</b> Du är nivå ${L}, har ett eget hjältevapen och ${L - 1} poäng till trädet.${J ? ` Berättelsen fortsätter mot ${BOSSAR[J].name}.` : ''}</p><p><b>Från nivå 1.</b> Hela äventyret från början.</p><p>Riddjur, kläder och följeslagare följer med i båda fallen.</p>`, [['Med försprång', () => ny(1), 'bra'], ['Från nivå 1', () => ny(0)], ['Tillbaka', () => hud.kortBort()]]);
}

// ---- meny ----------------------------------------------------------------------------------------
const putOpt = () => { store.set(OPT, opt); input.sens = +opt.sens; setVol(+opt.vol); musik.setVol(+opt.mus * Math.min(1, +opt.vol * 1.4)); $('fps').hidden = !opt.fps; const R = document.documentElement.style; R.setProperty('--ui', opt.ui); R.setProperty('--kn', opt.kn); hud.yt = null; };
$('o-gfx').value = opt.gfx; $('o-cap').value = opt.cap; $('o-sens').value = opt.sens; for (const k of ['ui', 'kn']) { $('o-' + k).value = opt[k]; $('o-' + k).oninput = e => { opt[k] = +e.target.value; putOpt(); }; } $('o-vol').value = opt.vol; $('o-mus').value = opt.mus; $('o-mus').oninput = e => { opt.mus = +e.target.value; putOpt(); }; $('o-fps').checked = opt.fps; snd.vol = +opt.vol; putOpt();
$('o-gfx').onchange = e => { opt.gfx = e.target.value; putOpt(); quality(); }; $('o-cap').onchange = e => { opt.cap = +e.target.value; putOpt(); }; $('o-sens').oninput = e => { opt.sens = +e.target.value; putOpt(); }; $('o-vol').oninput = e => { opt.vol = +e.target.value; putOpt(); }; $('o-fps').onchange = e => { opt.fps = e.target.checked; putOpt(); };
const helText = () => { $('b-full').textContent = iHel() ? 'Stäng helskärm' : 'Helskärm'; }; for (const t of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(t, helText); $('b-full').onclick = () => { if (document.fullscreenElement || document.webkitFullscreenElement) { opt.hel = 0; putOpt(); (document.exitFullscreen || document.webkitExitFullscreen).call(document); } else { opt.hel = 1; putOpt(); helNej = 0; full(); } }; $('b-rapport').onclick = async e => { const t = report(), b = e.target; try { await navigator.clipboard.writeText(t); b.textContent = 'Kopierad, klistra in i chatten'; } catch (_) { const a = document.createElement('textarea'); a.value = t; a.readOnly = true; a.style.cssText = 'width:100%;height:120px;margin-top:10px'; b.after(a); a.select(); } setTimeout(() => { b.textContent = 'Kopiera mätrapport'; }, 3000); };
$('b-stuck').onclick = () => { // till lägret om man får resa, annars upp på marken strax intill
  if (game.skuta && !game.p.dead) { hud.close(); game.skutUpp(0); hud.toast('Du ställdes på däck.'); return; }
  const p = game.p, G = game.G || game.djup(p) || game.bossNu(); hud.close(); if (p.dead) return; if (!game.bossNu() && !game.resKvar('karta')) { game.s.resK = game.s.play + RESTID.karta; game.flytta(3, 7, terrain.world.colH(3, 7) + 1.1); return; }
  if (G) { p.y = terrain.floor(p.x, p.y + 6, p.z) + .1; p.vx = p.vy = p.vz = 0; game.camInit = 0; hud.toast('Du ruskar på dig. Kommer du inte loss ändå får du ta utgången.'); return; }
  const [x, y, z] = game.friYta(p.x + 4, p.z + 4); game.stall(x, z, y + .1); game.camInit = 0; hud.toast('Du ställdes på marken strax intill.');
}; $('b-title').onclick = () => hud.tillStart();
$('b-flytt').onclick = $('b-hamta').onclick = () => hud.flyttKort(); $('b-next').onclick = () => hud.next();
hud.onMenu = () => { const t = input.touch; $('hjalp').innerHTML = '<h3>Så styr du</h3><div class="styr">' + (t ? [['Vänster tumme', 'gå och springa'], ['Höger tumme', 'titta runt'], ['Svärdet', 'slå, håll inne för kombo'], ['Löparen', 'rulla undan'], ['Pilen', 'hoppa, en gång till i luften: flyg'], ['Mot en vägg', 'klättra'], ['Hästskon', 'rid, eller bada i vattnet'], ['Ryggsäcken', 'utrustning, träd, djur och uppdrag']] : [['WASD', 'gå'], ['Mus', 'titta och slå'], ['Mellanslag', 'hoppa, en gång till i luften: flyg'], ['Skift', 'rulla undan'], ['Q och R', 'förmågor'], ['G', 'storförmåga, när du har lärt dig den'], ['F', 'livsdryck'], ['X', 'rid, eller bada i vattnet'], ['E', 'använd'], ['I och M', 'ryggsäck och karta'], ['K, C och V', 'träd, samling och djur'], ['J', 'uppdrag'], ['P och B', 'vänner och snabbprat']]).map(([a, b]) => `<b>${a}</b><span>${b}</span>`).join('') + '</div>'; };
$('b-anda').onclick = () => { document.body.classList.add('anda'); size(); };
setup(canvas, { stick: $('spak'), knob: $('spak').firstElementChild, buttons: [...document.querySelectorAll('[data-k]')] });
document.addEventListener('visibilitychange', () => { game.natBorta(document.hidden); if (!document.hidden) hud.vaken(); if (document.hidden) { if (!game.title) game.persist(); input.attack = false; } else prev = performance.now(); if (ljud.ac) ljud.ac[document.hidden ? 'suspend' : 'resume']().catch(() => {}); }); addEventListener('pagehide', () => { if (!game.title && game.s) game.persist(); });

// ---- små bilder i panelerna: vapnet, du själv och djuren -----------------------------------
const vS = new T.Scene(), vG = new T.Group(), vC = new T.PerspectiveCamera(28, 2, .1, 60); vS.add(vG); let vNu = '', vO = null, vT = 0;
function ram(w, h, bg) { const r = renderer.getPixelRatio(), W = innerWidth, H = innerHeight; w = Math.min(w, W); h = Math.min(h, H); setTime(.42); const l = U.uLamp.value.w; U.uLamp.value.w = 0; const c = renderer.getClearColor(new T.Color()); renderer.setScissorTest(true); renderer.setScissor(0, 0, w, h); renderer.setViewport(0, 0, w, h); renderer.setClearColor(bg, bg === 0 ? 0 : 1); renderer.clear(); vC.aspect = w / h; vC.updateProjectionMatrix(); renderer.render(vS, vC); renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); renderer.setClearColor(c); U.uLamp.value.w = l; return [0, Math.round((H - h) * r), Math.round(w * r), Math.round(h * r)]; }
const ladda = o => { vG.clear(); vG.rotation.set(0, 0, 0); vG.position.set(0, 0, 0); vG.scale.setScalar(1); vO = o; vG.add(o.root || o); };
const vapNat = g => { const m = new T.Mesh(g, modelMat); g.computeBoundingBox(); const b = g.boundingBox, c = b.getCenter(new T.Vector3()); m.position.set(-c.x, -c.y, -c.z); m.onBeforeRender = plain; const q = new T.Group(); q.add(m); q.userData.s = Math.max(b.max.y - b.min.y, .9); return q; };
import { modelU } from './gfx.js';
import { platsAv } from './klader.js';
import { hinFig, hinRor } from './ridd.js';
const PI2 = Math.PI;
const plain = () => { modelU.uShade.value = 1; modelU.uFlash.value = 0; modelU.uTint.value.set(1, 1, 1, 0); modelMat.uniformsNeedUpdate = true; };
let byT = 0;
function vy(dt) {
  const byg = hud.panel === 'bygg', dj = hud.panel === 'djur', c = $(byg ? 'bygg-3d' : dj ? 'djur-3d' : 'bag-3d'); if (!c) return; vT += dt; const w = c.clientWidth, h = c.clientHeight, r = Math.min(2, devicePixelRatio || 1); if (!w || !h) return; if (c.width !== Math.round(w * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); }
  if (byg) { const b = hud.by; byT -= dt; if (b.ny && byT < 0) { b.ny = 0; byT = .12; if (vO && vO.userData && vO.userData.eg) vO.userData.eg.dispose(); const g = b.v.geo(.078, 0, 0, 0), o = vapNat(g); o.userData.eg = g; ladda(o); vNu = 'bygg'; } }
  else if (dj) { if (vNu !== 'd' + hud.hinV.id) { vNu = 'd' + hud.hinV.id; hinVy(hud.hinV, 1); } }
  else { const v = hud.vy, k = v.t === 'jag' ? 'jag' + game.a.root.uuid + (v.prov ? v.prov.id : '') : 'v' + v.it.id + (v.it.bygg || ''); if (k !== vNu) { vNu = k; if (v.t === 'jag') { const o = game.heroOpt(); if (v.prov) { const P = platsAv(v.prov.t); o.kl = { ...o.kl, [P]: v.prov }; if (P === 'mantel' || P === 'rygg') vT = 4.2; } const a = hero(o); a.p.glider.visible = false; ladda(a); } else ladda(vapNat(weaponGeo(v.it))); } }
  if (!vO) return; const A = w / h; if (dj) { hinSteg(vO, 5, dt); const [y, l] = vO.ram; vG.rotation.set(0, vT * .6, 0); vC.position.set(0, y + l * .4, l * 1.75 / Math.min(1, A * .9)); vC.lookAt(0, y, 0); } else if (vO.root) { animate(vO, {}, dt); vG.rotation.set(0, vT * .7, 0); const nara = v3 => hud.vy.prov && platsAv(hud.vy.prov.t) === v3, hv = nara('huvud') || nara('mask'); vC.position.set(0, hv ? 2.1 : 1.4, (hv ? 3.6 : 6.1) / Math.min(1, A * .8)); vC.lookAt(0, hv ? 1.9 : 1.14, 0); } else { const s = vO.userData.s; vO.rotation.set(0, vT * 1.1, 0); vG.rotation.set(0, 0, -1.35); vC.position.set(0, 0, Math.max(s * 2.35 / A, 2.3) + .5); vC.lookAt(0, 0, 0); }
  const q = ram(w, h, 0x33405a), x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.drawImage(canvas, ...q, 0, 0, c.width, c.height);
}
hud.rita = k => { // en liten bild av ett djur, ritas en gång
  try { const h = !MODELS[k] && propGeo[k]; if (h) { const m = new T.Mesh(propGeo[k](), modelMat); m.onBeforeRender = plain; const g = new T.Group(); g.add(m); m.position.y = .7; m.scale.setScalar(k === 'kub' ? 1.3 : .75); ladda(g); } else ladda(MODELS[k]()); if (vO.root) animate(vO, {}, .01); vNu = ''; const t = h ? 1.5 : vO.top || 1.4; vG.rotation.set(0, .7, 0); vC.position.set(0, t * .75, t * 3.1); vC.lookAt(0, t * .47, 0); if (k.startsWith('fi_')) { vG.rotation.set(0, .5, 0); vG.updateMatrixWorld(true); vB.setFromObject(vG); const l = vB.getSize(vD).length(); vB.getCenter(vM); vC.position.set(vM.x, vM.y + l * .28, vM.z + l * 1.16); vC.lookAt(vM); } if (!h && BOSSAR[k] && BOSSAR[k].eft) { vB.setFromObject(vO.root); const y = vB.getCenter(vM).y, x = vM.x, l = vB.getSize(vD).length(); vC.position.set(x, y + l * .25, l * 1.5); vC.lookAt(x, y, 0); } const c = document.createElement('canvas'); c.width = c.height = 128; const q = ram(128, 128, 0x33405a); c.getContext('2d').drawImage(canvas, ...q, 0, 0, 128, 128); return c.toDataURL(); } catch (e) { return ''; }
};

// Ett riddjur, med eller utan ryttare, inramat så att hela syns
const vB = new T.Box3(), vM = new T.Vector3(), vD = new T.Vector3();
function hinVy(h, med) { const a = hinFig(h), r = med ? hero(game.heroOpt()) : null; if (r) { r.p.glider.visible = false; vG.add(r.root); } ladda(a); if (r) { vG.add(r.root); a.ryt = r; } hinSteg(a, 0, .3); vB.setFromObject(a.root); if (r) vB.expandByObject(r.root); a.ram = [vB.getCenter(vM).y, vB.getSize(vD).length()]; return a; }
function hinSteg(a, sp, dt) { const s = hinRor(a, 0, 0, 0, 0, sp, a.fly ? 1 : 0, 0, dt); if (a.ryt) { a.ryt.root.position.set(0, s, 0); animate(a.ryt, { ride: a.std, speed: sp }, dt); } }
hud.hinBild = (h, med) => { try { const a = hinVy(h, med), [y, l] = a.ram; vNu = ''; vG.rotation.set(0, .75, 0); vC.position.set(0, y + l * .55, l * 1.5); vC.lookAt(0, y, 0); const c = document.createElement('canvas'); c.width = c.height = 128; const q = ram(128, 128, 0x33405a); c.getContext('2d').drawImage(canvas, ...q, 0, 0, 128, 128); return c.toDataURL(); } catch (e) { return ''; } };
hud.klBild = g => { // ett plagg på en provdocka
  try { const P = platsAv(g.t), a = hero({ cls: 'krigare', skin: 4, hair: 4, style: P === 'huvud' ? 0 : 1, chest: { look: 'lappar' }, kl: { [P]: g } }), nara = P === 'huvud' || P === 'mask'; a.swap('weapon', null); a.swap('off', null); a.p.glider.visible = false; animate(a, {}, .01); if (P === 'mantel') { a.p.mn0.rotation.set(.3, 0, 0); } ladda(a); vNu = ''; vG.rotation.set(0, P === 'mantel' || P === 'rygg' ? PI2 + .55 : .5, 0); const y = nara ? 1.98 : P === 'kropp' ? 1.02 : 1.2, z = nara ? 3.1 : g.t === 'rygg.ballong' ? 7.4 : 4.4; vC.position.set(0, y + .35, z); vC.lookAt(0, g.t === 'rygg.ballong' ? 1.7 : y, 0);
    const c = document.createElement('canvas'); c.width = c.height = 128; const q = ram(128, 128, 0x33405a); c.getContext('2d').drawImage(canvas, ...q, 0, 0, 128, 128); return c.toDataURL(); } catch (e) { return ''; }
};

// ---- slingan ---------------------------------------------------------------------------------------
const inv = new T.Matrix4(), dir = new T.Vector3(); let prev = performance.now(), ta = 0, skip = 0, hz = [], tp = 0, booted = false;
function frame(now) {
  requestAnimationFrame(frame); const raw = now - tp; tp = now; if (hz.length < 90) { if (raw > 2 && raw < 40) hz.push(raw); if (hz.length === 90) { hz.sort((a, b) => a - b); Q.hz = Math.round(1000 / hz[30]); } }
  if (opt.cap === 60 && Q.hz >= 110) { skip ^= 1; if (skip) return; } // 120 Hz-skärmar: varannan bild ger jämna 60
  const dt = Math.min(.1, Math.max(.001, (now - prev) / 1000)); prev = now; const c0 = performance.now(); U.uTime.value = (U.uTime.value + dt) % 3600;
  if (!booted) { terrain.update(0, 0, 0, -1, 4); renderer.info.reset(); return; }
  const p = game.p;
  if (hud.dlg) { if (take('use') || take('jump') || take('attack')) hud.next(); for (const [k, i] of [['s1', 0], ['s2', 1], ['s3', 2]]) if (take(k)) hud.valj(i); } else if (!game.title) { if (take('bag')) { hud.toggle('bag'); } if (take('map')) hud.toggle('karta'); if (take('trad')) hud.toggle('trad'); if (take('sam')) hud.toggle('sam'); if (take('djur')) hud.toggle('djur'); if (take('upp')) hud.toggle('upp'); if (take('van')) hud.toggle('van'); if (take('fras') && game.nat && !hud.panel) hud.frasVisa(!hud.frasOn); if (hud.frasOn) for (const [k, i] of [['s1', 0], ['s2', 1], ['s3', 2], ['f4', 3], ['f5', 4], ['f6', 5]]) if (take(k)) hud.frasVal(i); if (take('menu')) hud.panel ? hud.close() : hud.open('meny'); }
  if (hud.dlg && input.attack) { input.attack = false; }
  if (game.title) {
    hud.sk.mesh.visible = false; ta += dt; game.time += dt; game.tod = .4; game.critters(dt); game.parts(dt); const r = game.a.root; r.position.set(p.x, p.y, p.z); r.rotation.y = p.yaw; game.a.shade = 1; game.as = {}; animateHero(dt); game.blobs(); const a = .62 + Math.sin(ta * .22) * .16, R = 5.4, w = innerWidth / innerHeight; cam.position.set(p.x + Math.sin(a) * R, p.y + 2, p.z + Math.cos(a) * R); const lag = innerHeight < 500 && w > 1.5, s = lag ? 2.75 * Math.max(1, w / 2.15) : Math.min(1.9, w * .8); cam.lookAt(p.x - Math.cos(a) * s, p.y + 1.35, p.z + Math.sin(a) * s); terrain.update(p.x, p.z, -Math.sin(a), -Math.cos(a), 1);
  } else {
    const gar = !game.paused || game.nat && game.vanner.size > 0; if (gar) { game.update(dt); game.camera(dt); } // med kompisar står världen aldrig still
    cam.getWorldDirection(dir); const l = Math.hypot(dir.x, dir.z) || 1; const f = p.glide ? 1 : .4; terrain.update(p.x + p.vx * f, p.z + p.vz * f, dir.x / l, dir.z / l, 1); if (!hud.panel) hud.tick(gar ? dt : 0);
  }
  setTime(game.tod); luft(dt); musik.tick(game, dt); cam.updateMatrixWorld(); inv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert(); skyMat.uniforms.uInv.value.copy(inv); terrain.cloud.position.set(Math.round(p.x / 1100) * 0 + p.x * .75 + (U.uTime.value * 1.2) % 60, 0, p.z * .75);
  if (Q.ny) { Q.ny = 0; size(); } // storleken byts före ritningen, annars blinkar en tom bild till
  renderer.info.reset(); if (!hud.panel) renderer.render(scene, cam); else if (hud.panel === 'bag' && hud.vy || hud.panel === 'djur' && hud.hinV || hud.panel === 'bygg') vy(dt); measure(dt, performance.now() - c0);
}
// Grottmörker, oväder och dimma läggs ovanpå dygnets ljus
const mix = (u, r, g, b, k) => { const v = u.value; v.x += (r - v.x) * k; v.y += (g - v.y) * k; v.z += (b - v.z) * k; }, GF = [[.05, .045, .03], [.09, .06, .015], [.05, .08, .12], [.1, .06, .03], [.05, .03, .09], [.045, .06, .03], [.03, .08, .1], [.1, .035, .015], [.1, .05, .07], [.08, .08, .12]];
function luft(dt) {
  const top = skyMat.uniforms.uTop, c = game.title ? 0 : game.cave || 0; let d0 = DIS[0], d1 = DIS[1];
  if (!game.title) { vader.tick(game, game.paused ? 0 : dt, cam); const g = vader.gr, q = vader.dc, n = 1 - U.uNight.value * .8, w = Math.max(g, vader.dis * .8); if (w > .01) { mix(U.uFogCol, q.x * n, q.y * n, q.z * n, w); mix(top, q.x * .8 * n, q.y * .82 * n, q.z * .86 * n, w); U.uSunCol.value.multiplyScalar(1 - g * .55); U.uSky.value.multiplyScalar(1 - g * .12); d0 *= 1 - vader.dis * .8; d1 *= 1 - vader.dis * .72; } if (vader.blixt > 0 && c < .5) { const f = vader.blixt * vader.blixt * .7; U.uSky.value.addScalar(f); mix(top, .9, .92, 1, f); } } else vader.m.visible = false;
  if (c > 0) { const b = game.G ? game.G.s.b : luft.b || 0, F = GF[b]; luft.b = b; mix(U.uSky, .3, .3, .36, c); mix(U.uGnd, .2, .18, .2, c); mix(U.uSunCol, .3, .24, .16, c); mix(U.uFogCol, ...F, c); mix(top, ...F, c); d0 += (16 - d0) * c; d1 += (74 - d1) * c; }
  if (!game.title && (game.dykF || 0) > .02 && cam.position.y < SEA + .8) { vader.m.visible = false; const k = game.dykF, n = 1 - U.uNight.value * .62, z = Math.max(0, Math.min(1, (SEA - cam.position.y) / 15)); mix(U.uFogCol, (.1 - z * .05) * n, (.42 - z * .17) * n, (.62 - z * .18) * n, k); mix(top, .3 * n, .7 * n, .85 * n, k); mix(U.uSky, .5 * n + .12, .78 * n + .12, .95 * n + .14, k * .8); mix(U.uGnd, .2, .34, .42, k); mix(U.uSunCol, .5 * n, .6 * n, .55 * n, k * .7); d0 += (4 - d0) * k; d1 += (58 - d1) * k; }
  U.uFog.value.set(d0, d1);
}
const animateHero = dt => { game.a.p.glider.visible = false; animate(game.a, {}, dt); };

quality(); requestAnimationFrame(frame);
await terrain.start();
const bar = $('laddar').querySelector('.bar'); const wait = setInterval(() => { const q = terrain.progress(0, 0, 1); bar.style.setProperty('--v', q); if (q >= 1) { clearInterval(wait); $('laddar').hidden = true; preview(); showTitle(); lank(); booted = true; try { for (const q of game.fxp) q.m.visible = true; renderer.compile(scene, cam); } catch (e) { /* bara för jämnare start */ } for (const q of game.fxp) q.m.visible = !!q.on; } }, 60);
