// Rörelser. Allt räknas fram, inga färdiga animationer.
import * as T from '../lib/three.js';
import { klRor } from './klader.js';
const lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const key = (t, k) => { let i = 0; while (i < k.length - 2 && k[i + 1][0] <= t) i++; const a = k[i], b = k[i + 1], f = ease(Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0])))); return a.slice(1).map((v, j) => lerp(v, b[j + 1], f)); };
// Hugg: [tid, arm x, arm y, arm z, vapen x, bål y, bål x]
// Bössan bärs med båda händerna, instrumentet hänger i en rem
function tvahand(a, s, p, br) {
  if (a.wk === 'trumma') { const w = p.weapon, u = .078, t = s.atk ? s.atk.t : -1, tr = s.atk && s.atk.k === 'trum'; if (s.glide || s.climb || s.swim || s.ride || s.roll >= 0) { w.position.set(0, 3 * u, -5 * u); w.rotation.set(-1.5, 0, 0); return; } w.position.set(0, 1.2 * u, 9.5 * u); w.rotation.set(.22 + br * .02, 0, 0); const q = tr ? Math.max(0, 1 - Math.abs(t - .4) * 4.5) : 0, l = tr ? Math.max(0, 1 - Math.abs(t - .15) * 6) : 0; p.armR.rotation.set(-1.5 + (tr ? .75 * q - .5 * l : Math.sin(a.it * 3) * .04), .3, 0); p.armL.rotation.set(-1.5 + (tr ? .75 * q - .3 * (1 - q) : -Math.sin(a.it * 3) * .04), -.3, 0); if (tr) p.torso.rotation.x = .16 * q; return; }
  if (a.wk === 'bok') { const w = p.weapon, u = .078, t = s.atk && s.atk.k === 'cast' ? s.atk.t : -1; if (s.glide || s.climb || s.swim || s.ride || s.roll >= 0) { w.position.set(0, 3 * u, -5 * u); w.rotation.set(-1.4, 0, 0); return; } w.position.set(2.6 * u, (6.4 + br * .5) * u, (8.6 + (t >= 0 ? Math.sin(t * 3.14) * 1.6 : 0)) * u); w.rotation.set(.75, -.12, br * .05); p.armL.rotation.set(-1.15, .1, .05); return; }
  const u = .078, fri = s.glide || s.climb || s.swim || s.ride || s.roll >= 0, t = s.atk ? s.atk.t : -1, st = s.atk && s.atk.k === 'h3';
  if (a.wk === 'luta') { const w = p.weapon; if (fri) { w.position.set(0, 3 * u, -4.5 * u); w.rotation.set(0, 0, -.6); return; } w.position.set(-1.6 * u, 2.4 * u, 6.6 * u); w.rotation.set(-.12, 0, -1.12 + br * .02); const sl = t >= 0 ? Math.sin(t * (st ? 12 : 26)) * (st ? .55 : .3) * (1 - t) : Math.sin(a.it * 5) * .05; p.armR.rotation.set(-.85 + sl, 0, .42); p.armL.rotation.set(-1.25 + sl * .2, 0, .15 + Math.sin(a.it * 3) * .05); if (t >= 0) { p.torso.rotation.x = st ? -.3 * Math.sin(t * 3.14) : .06 * Math.sin(t * 9); if (st) w.rotation.z = -1.12 + .5 * Math.sin(t * 3.14); } return; }
  if (fri) return; const r = t >= 0 ? Math.max(0, 1 - Math.abs(t - .38) * 5) : 0; p.armR.rotation.set(t >= 0 ? -1.3 - r * .15 : -.75, -.25, 0); p.armL.rotation.set(t >= 0 ? -1.35 : -1.05, .75, 0); p.weapon.rotation.set(t >= 0 ? 2.87 - r * .22 : 2.25, 0, 0); if (t >= 0) p.torso.rotation.set(-.12 * r, .1, 0);
}
// Hugg med blad. Varje rad säger vart armen och bladet pekar: [tid, arm sida, arm höjd, blad sida, blad höjd, bål y, bål x].
// Sida 0 är rakt fram och plus är åt vänster. Höjd 0 är vågrätt, över 1.57 är bakåt över huvudet
const HUGG = {
  h1: [[0, -.35, -1.15, -.15, .35, 0, 0], [.27, -1.55, .42, -2.3, .85, -.62, -.05], [.5, .7, -.12, .95, -.12, .55, .2], [.7, .95, -.32, 1.5, -.3, .66, .16], [1, -.35, -1.15, -.15, .35, 0, 0]],
  h2: [[0, .8, -.3, 1.3, -.15, .5, .1], [.25, 1.05, .1, 2.15, .3, .78, 0], [.5, -.85, .02, -1.1, .02, -.55, .14], [.7, -1.15, -.1, -1.75, -.05, -.66, .1], [1, -.35, -1.15, -.15, .35, 0, 0]],
  h3: [[0, -.9, -.2, -1.2, .2, -.4, 0], [.35, -.12, 1.3, 0, 2.5, -.12, -.3], [.51, .06, -.3, .06, -.42, .06, .5], [.76, .06, -.42, .06, -.55, .06, .46], [1, -.35, -1.15, -.15, .35, 0, 0]],
  l1: [[0, -.5, -.7, -.5, .5, 0, 0], [.27, -1.25, -.2, -1.95, .3, -.7, -.04], [.5, .5, -.42, .85, -.1, .6, .22], [.7, .7, -.5, 1.25, -.12, .72, .18], [1, -.5, -.7, -.5, .5, 0, 0]],
  l2: [[0, .5, -.45, 1.1, 0, .5, .12], [.25, .75, -.3, 1.85, .28, .8, 0], [.5, -.7, -.35, -.95, -.05, -.55, .16], [.7, -.95, -.45, -1.5, -.08, -.68, .12], [1, -.5, -.7, -.5, .5, 0, 0]],
  leap: [[0, -.4, .2, -.6, .8, -.2, 0], [.3, -.05, 1.35, 0, 2.5, 0, -.28], [.62, -.05, 1.3, 0, 2.5, 0, -.3], [.78, .06, -.42, .06, -.55, 0, .52], [1, .06, -.42, .06, -.55, 0, .5]],
};
const VAK = [[0, -.35, -.55, -.1, .55], [.27, -.3, -.4, .1, .75], [.7, -.3, -.4, .1, .75], [1, -.35, -.9, -.1, .4]], mA = new T.Vector3(), mB = new T.Vector3(), mN = new T.Vector3(), mX = new T.Vector3(), mZ = new T.Vector3(), mM = new T.Matrix4(), qA = new T.Quaternion(), qW = new T.Quaternion(), NER = new T.Vector3(0, -1, 0);
const rikt = (o, s, h, m) => o.set(Math.sin(s) * Math.cos(h) * m, Math.sin(h), Math.cos(s) * Math.cos(h));
// Ställer arm och vapen efter riktningarna. m: -1 speglar till andra handen. sned: huggets plan, lie: bladet leder rörelsen
function hall(arm, vap, v, m, upp, lie) {
  rikt(mA, v[0], v[1], m); rikt(mB, v[2], v[3], m); qA.setFromUnitVectors(NER, mA); arm.quaternion.copy(qA); if (upp) mN.set(-m, 0, 0); else mN.set(0, 1, 0); mX.crossVectors(mB, mN); if (mX.lengthSq() < 1e-4) mX.set(1, 0, 0); mX.normalize(); mZ.crossVectors(mX, mB).normalize();
  if (lie) { mN.copy(mX).multiplyScalar(lie); mX.crossVectors(mB, mN).normalize(); mZ.copy(mN); } mM.makeBasis(mX, mB, mZ); qW.setFromRotationMatrix(mM); vap.quaternion.copy(qA.invert().multiply(qW));
}
function hugg(a, k, t, p) {
  const tv = a.wk === 'dolk' || a.wk === 'kastkniv', lie = a.wk === 'lie', upp = k === 'h3' || k === 'leap'; a.fri = 1;
  if (tv && !upp) { const v = key(t, HUGG.h1), g = key(t, VAK), m = k === 'h2' ? -1 : 1; hall(p.armR, p.weapon, m > 0 ? v : g, 1); hall(p.armL, p.off, m > 0 ? g : v, -1); p.torso.rotation.y = v[4] * m; p.torso.rotation.x = v[5]; return; }
  const v = key(t, HUGG[lie && k === 'h1' ? 'l1' : lie && k === 'h2' ? 'l2' : k]); if (tv) { const w = v.slice(); v[0] += .25 * Math.sin(Math.min(1, t * 1.6) * 3.14) - .1; v[2] -= .3; w[0] = v[0]; w[2] = v[2]; hall(p.armR, p.weapon, v, 1, 1); hall(p.armL, p.off, w, -1, 1); }
  else { hall(p.armR, p.weapon, v, 1, upp, lie ? (upp ? 1 : k === 'h2' ? -1 : 1) : 0); if (lie || upp || a.wk === 'hammare') { rikt(mA, v[0] * .6 + (upp ? -.35 : -.75), v[1] - .1, 1); p.armL.quaternion.setFromUnitVectors(NER, mA); } else p.armL.rotation.set(-.25 + v[4] * .5, 0, .35); }
  p.torso.rotation.y = v[4]; p.torso.rotation.x = v[5];
}
// Munkens rörelser: rak höger, rak vänster, rundspark, uppercut, hundra slag, flygande spark, stamp och andetag
const puls = (t, a, b, c) => t <= a || t >= c ? 0 : t < b ? ease((t - a) / (b - a)) : 1 - ease((t - b) / (c - b));
const MUNK = {
  j1(p, t) { const q = puls(t, .08, .42, .95), r = Math.max(0, 1 - t * 5) * .25; p.armR.rotation.set(lerp(-1.25, -1.62, q) + r, lerp(.35, -.55, q), 0); p.armR.position.z += .3 * q - .12 * (1 - q); p.armL.rotation.set(-1.7, -.55, .15); p.armL.position.z -= .06; p.torso.rotation.set(.1 + .12 * q, .62 * q - .3 * (1 - q), 0); p.legR.rotation.x = -.35 * q; p.legL.rotation.x = .4 * q; },
  j2(p, t) { const q = puls(t, .08, .42, .95); p.armL.rotation.set(lerp(-1.25, -1.62, q), lerp(-.35, .55, q), 0); p.armL.position.z += .3 * q - .12 * (1 - q); p.armR.rotation.set(-1.7, .55, -.15); p.armR.position.z -= .06; p.torso.rotation.set(.1 + .12 * q, -.62 * q + .3 * (1 - q), 0); p.legL.rotation.x = -.35 * q; p.legR.rotation.x = .4 * q; },
  spark(p, t, B) { const q = puls(t, .1, .42, .85); B.rotation.y = -6.283 * ease(Math.min(1, t / .82)); B.position.y = .12 * q; p.legR.rotation.set(-1.55 * q, 0, -.25 * q); p.legL.rotation.x = .12 * q; p.torso.rotation.set(-.4 * q, 0, .15 * q); p.armR.rotation.set(-.5, 0, -1.1 * q - .1); p.armL.rotation.set(-.6, 0, 1.1 * q + .1); },
  upp(p, t, B) { const a = puls(t, 0, .24, .44), q = puls(t, .3, .52, 1); B.position.y = -.12 * a + .42 * q; p.torso.rotation.set(.42 * a - .28 * q, -.6 * a + .55 * q, 0); p.armR.rotation.set(lerp(-.2 + .7 * a, -3, q), 0, -.1); p.armR.position.y += .1 * q; p.armL.rotation.set(-1.2 * (1 - q), -.5, .3 + .4 * q); p.legR.rotation.x = -.5 * a - 1.1 * q; p.legL.rotation.x = .3 * a + .3 * q; },
  fury(p, t) { const u = t * 40, s = Math.sin(u), r = Math.max(0, s), l = Math.max(0, -s), y = Math.sin(u * .37) * .3; p.armR.rotation.set(-1.35 - .25 * r + y * r, .3 - .8 * r, 0); p.armR.position.z += .34 * r - .1; p.armL.rotation.set(-1.35 - .25 * l - y * l, -.3 + .8 * l, 0); p.armL.position.z += .34 * l - .1; p.torso.rotation.set(.22, .5 * s, 0); p.legR.rotation.x = -.45; p.legL.rotation.x = .55; },
  fspark(p, t, B) { const q = puls(t, -.1, .2, 1.3); B.rotation.x = -.62 * q; B.position.y = .35 * q; p.legR.rotation.set(-1.05 * q, 0, 0); p.legL.rotation.set(.75 * q, 0, 0); p.torso.rotation.set(.2 * q, .35 * q, 0); p.armR.rotation.set(.7 * q, 0, -.7 * q); p.armL.rotation.set(-1.1 * q, 0, .3 * q); },
  stamp(p, t, B) { const a = puls(t, 0, .36, .5), q = puls(t, .44, .56, 1.1); B.position.y = .3 * a - .1 * q; p.legR.rotation.x = -1.5 * a - .2 * q; p.torso.rotation.set(-.15 * a + .4 * q, 0, 0); p.armR.rotation.set(-2.6 * a - .5 * q, 0, -.4 - .6 * q); p.armL.rotation.set(-2.6 * a - .5 * q, 0, .4 + .6 * q); },
  andas(p, t) { const q = Math.sin(Math.min(1, t) * 3.14); p.armR.rotation.set(-.4 - 2.2 * q, .3 * q, -1.2 * q * (1 - q) * 2 - .1); p.armL.rotation.set(-.4 - 2.2 * q, -.3 * q, 1.2 * q * (1 - q) * 2 + .1); p.torso.rotation.set(-.14 * q, 0, 0); if (p.head) p.head.rotation.x = -.25 * q; },
};
// Paladinens och warlockens rörelser: smäll med skölden åt båda håll, kast, stormning, klotets två stötar och livet som sugs ut
Object.assign(MUNK, {
  sbash(p, t) { const a = puls(t, -.1, .2, .4), q = puls(t, .26, .44, 1); p.armL.rotation.set(-1.05 - .5 * q, .95 * a - .35 * q + .3, .25 * a); p.armL.position.z += .26 * q - .1 * a; p.torso.rotation.set(.05 + .2 * q, .55 * a - .62 * q, 0); p.armR.rotation.set(.5 * q - .3, 0, -.4 * q - .1); p.legL.rotation.x = -.45 * q; p.legR.rotation.x = .45 * q; },
  sbash2(p, t) { const a = puls(t, -.1, .2, .4), q = puls(t, .26, .44, 1); p.armL.rotation.set(-1.1 - .4 * q, -.7 * a + .75 * q, .5 * q); p.armL.position.z += .2 * q; p.torso.rotation.set(.05 + .16 * q, -.7 * a + .7 * q, 0); p.armR.rotation.set(-.6, .4, -.2); p.legR.rotation.x = -.4 * q; p.legL.rotation.x = .4 * q; },
  skast(p, t, B) { const a = puls(t, 0, .3, .5), q = puls(t, .36, .5, 1); p.armL.rotation.set(-1.4 + .1 * q, -1 * a + 1.05 * q, .2 * a + .5 * q); p.torso.rotation.set(.1 * q, -.95 * a + .8 * q, 0); p.armR.rotation.set(-.4 - .5 * a, .5 * a, -.6 * q - .1); p.legR.rotation.x = -.5 * q; p.legL.rotation.x = .5 * q; B.position.y = -.06 * a; },
  storm(p, t) { const u = t < .6 ? 1 : Math.max(0, 1 - (t - .6) * 3), s = Math.sin(t * 34); p.torso.rotation.set(.42 * u, .3 * u, 0); if (p.head) p.head.rotation.x = -.3 * u; p.armL.rotation.set(-1.45 * u - .2, .1, 0); p.armL.position.z += .16 * u; p.armR.rotation.set(.8 * u, 0, -.25 * u); p.legR.rotation.x = s * 1.05 * u; p.legL.rotation.x = -s * 1.05 * u; },
  orb1(p, t) { const a = puls(t, -.2, .16, .38), q = puls(t, .24, .42, 1); p.armR.rotation.set(-1.15 - .42 * q + .35 * a, -.3 * q, -.2 * a); p.armR.position.z += .26 * q - .1 * a; p.torso.rotation.set(.12 * q - .06 * a, -.3 * a + .5 * q, 0); p.armL.rotation.set(-.5 - .3 * a, .3, .35 + .3 * q); p.legR.rotation.x = -.25 * q; p.legL.rotation.x = .3 * q; },
  orb2(p, t, B) { const a = puls(t, 0, .28, .42), q = puls(t, .32, .45, 1); B.position.y = .1 * a - .05 * q; p.armR.rotation.set(-1.1 - 1.7 * a - .4 * q, 0, -.15 * a); p.armL.rotation.set(-.7 - 2 * a - .75 * q, 0, .15 * a); p.torso.rotation.set(-.24 * a + .32 * q, 0, 0); p.armR.position.z += .2 * q; p.armL.position.z += .2 * q; p.legR.rotation.x = -.4 * q; p.legL.rotation.x = .35 * q; },
  drar(p, t) { const u = Math.min(1, t * 9) * Math.min(1, (1 - t) * 9), s = Math.sin(t * 90) * .04; p.armR.rotation.set(-1.4 * u + s - .1, -.12, 0); p.armL.rotation.set(-1.4 * u - s - .1, .12, 0); p.torso.rotation.set(-.16 * u, 0, 0); if (p.head) p.head.rotation.x = .1 * u; p.legR.rotation.x = -.25 * u; p.legL.rotation.x = .25 * u; },
});
// Skölden hålls upprätt framför kroppen, klotet svävar rakt ovanför handen
const qE = new T.Euler(0, 0, 0, 'YXZ'), qU = new T.Quaternion(), UPP = new T.Vector3();
function skolden(a, s, p, W, sn) {
  const k = s.atk && s.atk.k, t = s.atk ? s.atk.t : 0, fri = s.ride || s.climb || s.swim || s.glide || s.roll >= 0; let y = .62, x = -.06; p.off.visible = !(k === 'skast' && t > .47 && t < .95);
  if (!k && !fri && !s.wind) p.armL.rotation.set(-1 + sn * .05 * W, .5, .06); if (fri) y = 1.5; else if (k === 'sbash') { const q = puls(t, .26, .44, 1); y = .7 - .7 * q; x = .1 * q; } else if (k === 'sbash2') { const q = puls(t, .26, .44, 1); y = .1 + .7 * q; } else if (k === 'skast') { x = -1.25 * puls(t, .05, .3, .9); y = 0; } else if (k === 'storm') { y = -.15; x = -.3; } else if (k) y = .9;
  qE.set(x, y, 0); qU.setFromEuler(qE); p.off.quaternion.copy(p.armL.quaternion).invert().multiply(qU); a.nv = 1;
}
function klotet(a, s, p, W, sn) {
  const k = s.atk && s.atk.k, t = s.atk ? s.atk.t : 0; if (!k && !(s.ride || s.climb || s.swim || s.glide || s.roll >= 0 || s.wind)) p.armR.rotation.set(-1.12 + sn * .06 * W, -.22, -.05);
  qU.copy(p.torso.quaternion).multiply(p.armR.quaternion).invert(); p.weapon.quaternion.copy(qU); qE.set(0, a.it * .7, 0); p.weapon.quaternion.multiply(qA.setFromEuler(qE)); const st = k === 'orb1' || k === 'orb2' ? puls(t, .24, .43, .95) : k === 'drar' ? .5 : 0; UPP.set(0, .1 + Math.sin(a.it * 2.6) * .035 + st * .12, .34 * st).applyQuaternion(qU); p.weapon.position.fromArray(p.weapon.userData.rest).add(UPP); p.weapon.scale.setScalar(1 + .35 * st);
}
// Druidens djur: tassar, ramslag, bett. Björnen reser sig på bakbenen
function djurslag(a, k, t, p, B) {
  const res = q => { B.rotation.x = -q; B.position.y += Math.sin(Math.max(0, q)) * .62; };
  if (k === 'tass' || k === 'tass2') { const u = puls(t, 0, .3, .52), h = puls(t, .36, .5, 1), f = k === 'tass' ? p.fr : p.fl, g = k === 'tass' ? p.fl : p.fr, m = k === 'tass' ? 1 : -1; res(.5 * u + .16 * h); f.rotation.set(-2 * u - .2 * h, 0, m * (-.5 * u + .7 * h)); g.rotation.x = -.5 * u; B.rotation.y = m * (-.3 * u + .42 * h); p.head.rotation.set(-.1 * u + .2 * h, 0, 0); }
  else if (k === 'ram') { const u = puls(t, 0, .42, .56), h = puls(t, .5, .6, 1.05); res(1.05 * u - .12 * h); p.fr.rotation.set(-2.2 * u + .2 * h, 0, -.3 * u); p.fl.rotation.set(-2.2 * u + .2 * h, 0, .3 * u); p.head.rotation.set(-.35 * u + .5 * h, 0, 0); }
  else if (k === 'bit') { const u = puls(t, 0, .24, .5), h = puls(t, .3, .5, 1); B.rotation.x = -.18 * u + .16 * h; B.position.z = -.12 * u + .42 * h; p.head.rotation.set(-.75 * u + .4 * h, 0, .5 * h * (a.sida = t < .05 ? -(a.sida || 1) : a.sida || 1)); p.fr.rotation.x = p.fl.rotation.x = -.9 * u - .5 * h; p.br.rotation.x = p.bl.rotation.x = .7 * h; }
  else { const u = puls(t, 0, .45, 1); res(.6 * u); p.fr.rotation.x = p.fl.rotation.x = -1.3 * u; p.head.rotation.x = -.7 * u; }
}
const SLASH = {
  h1: [[0, -.4, 0, -.2, 1.25, 0, 0], [.28, -2.5, .2, -.5, .5, -.75, -.06], [.5, -1.2, -.7, .3, 1.7, .65, .2], [.72, -.75, -.9, .45, 1.8, .7, .16], [1, -.2, 0, 0, 1.25, 0, 0]],
  stot: [[0, -.3, 0, -.1, 1.2, 0, 0], [.27, .6, 0, -.2, .95, -.7, -.05], [.44, -1.55, 0, .1, 3.05, .6, .28], [.7, -1.4, 0, .1, 2.9, .5, .2], [1, -.2, 0, 0, .5, 0, 0]],
  kast: [[0, -.3, 0, 0, 1.25, 0, 0], [.25, -2.8, 0, -.35, .5, -.7, -.14], [.42, -1.15, 0, .25, 1.2, .6, .24], [.7, -.75, 0, .25, 1.2, .42, .1], [1, -.2, 0, 0, 1.25, 0, 0]],
  cast: [[0, -.3, 0, 0, 0, 0, 0], [.3, -2.3, 0, -.2, -.3, -.3, -.1], [.5, -1.45, 0, 0, .55, .2, .16], [.7, -1.4, 0, 0, .5, .1, .1], [1, -.2, 0, 0, 0, 0, 0]],
};
export function animate(a, s, dt) {
  const p = a.p, spd = s.speed || 0, w = Math.min(1, spd / 3); a.ph += dt * (a.heavy ? 2.2 + spd * .8 : 3 + spd * 1.55) * (w > .05 ? 1 : 0); a.it = (a.it || Math.random() * 9) + dt;
  a.w = lerp(a.w || 0, w, 1 - Math.exp(-dt * 12)); const W = a.w, sn = Math.sin(a.ph), cs = Math.cos(a.ph), br = Math.sin(a.it * 2.1), B = a.body;
  B.rotation.set(0, 0, 0); B.position.set(0, 0, 0); const run = Math.min(1, spd / 9);
  if (a.kind === 'egen') a.ror(a, s, { B, W, br, sn, cs, spd, dt });
  else if (a.kind === 'quad') {
    const A = .75 * W; p.fr.rotation.x = sn * A; p.bl.rotation.x = sn * A; p.fl.rotation.x = -sn * A; p.br.rotation.x = -sn * A; B.position.y = Math.abs(cs) * .05 * W; p.torso.rotation.x = 0;
    p.head.rotation.set(s.eat ? .9 : br * .05 + (s.bite ? -.6 + s.bite * 1.2 : 0), Math.sin(a.it * .5) * .25 * (1 - W), 0); if (p.tail) p.tail.rotation.set(.35 + br * .08 - W * .25, Math.sin(a.it * 5) * .35, 0); if (p.wL) { const f = Math.sin(a.it * (W > .2 || s.air ? 16 : 4)) * (W > .2 || s.air ? .7 : .2) + .25; p.wR.rotation.z = f; p.wL.rotation.set(0, Math.PI, f); }
    if (s.air) { p.fr.rotation.x = p.fl.rotation.x = -.9; p.br.rotation.x = p.bl.rotation.x = .9; }
    if (s.atk && p.fr) djurslag(a, s.atk.k, s.atk.t, p, B);
    if (a.boss) { const q = s.wind || 0, h = s.hit ? Math.min(1, s.hit * 3) : 0; p.torso.rotation.x = -.2 * q + .22 * h * (s.air ? 0 : 1) + br * .015; p.head.rotation.x = -.35 * q + .35 * h; B.position.y -= q * .5; }
  } else if (a.kind === 'orn') { // svävar strax över marken, flaxar uppåt och glider med spända vingar
    const upp = s.fly === 1 && (s.sv || 0) > 1, glid = s.fly === 2 || s.fly === 1 && !upp, k = s.atk ? s.atk.k : '', t = s.atk ? s.atk.t : 0; a.fl = (a.fl || 0) + dt * (upp ? 19 : glid ? 3 : 7.5 + spd * .5); let f = glid ? .14 + Math.sin(a.fl) * .07 : Math.sin(a.fl) * (upp ? .85 : .6) + .12, fr = 0, dyk = 0;
    if (k === 'dyk') { dyk = puls(t, -.15, .3, .95); f = lerp(f, -.1, dyk); fr = -1.05 * dyk; } else if (k === 'fjad') { const u = puls(t, 0, .24, .42), h = puls(t, .3, .44, 1); f = lerp(f, 1.15, u) - .75 * h; fr = -.35 * u + .5 * h; } else if (k) { const u = puls(t, 0, .4, 1); f = lerp(f, 1, u); }
    p.wL.rotation.set(0, -fr, f); p.wR.rotation.set(0, -fr, Math.PI - f); p.torso.rotation.set((glid ? .12 : .2 + W * .3) + .85 * dyk - (k === 'fjad' ? .35 * puls(t, 0, .25, .5) : 0), 0, 0); p.head.rotation.set(-p.torso.rotation.x * .7 + br * .04, Math.sin(a.it * .5) * .25 * (1 - W), 0); B.position.y = (glid ? 0 : -Math.cos(a.fl) * .1) + br * .05;
  } else if (a.kind === 'fly') {
    const f = Math.sin(a.it * 46) * .55; if (p.wR) { p.wL.rotation.set(0, 0, .35 + f); p.wR.rotation.set(0, Math.PI, .35 + f); } B.position.y = br * .06; p.torso.rotation.set(.12 * W + (s.wind ? -.55 * s.wind : 0) + (s.hit ? .5 : 0), 0, 0); if (p.head) p.head.rotation.set(br * .06, Math.sin(a.it * .7) * .2 * (1 - W), 0);
    if (p.armR) { const q = a.it * 1.7; p.armR.position.y = p.armR.userData.rest[1] + Math.sin(q) * .08 + (s.wind || 0) * .5; p.armL.position.y = p.armL.userData.rest[1] + Math.cos(q) * .08 + (s.wind || 0) * .5; p.armR.rotation.y = p.armL.rotation.y = q; }
  } else if (a.kind === 'mask') { // en kedja av ringar som svajar, reser sig och slår i marken
    const q = s.wind || 0, h = s.hit ? Math.min(1, s.hit * 4) * Math.max(0, 1 - Math.max(0, s.hit - .85) * 6) : 0; ['torso', 's1', 's2', 's3', 'head'].forEach((k, i) => p[k].rotation.set((i ? .1 : 0) + Math.sin(a.it * 1.6 - i * .7) * .05 - .15 * q + .36 * h, 0, Math.sin(a.it * 1.1 - i * .8) * .07 * (1 - h))); p.head.rotation.x += .25 * (1 - h);
  } else if (a.kind === 'klot') { // rullar åt det håll den tittar
    a.rl = (a.rl || 0) + spd * dt / a.R; if (spd < .3) { const m = Math.round(a.rl / 6.283) * 6.283; a.rl = lerp(a.rl, m, 1 - Math.exp(-dt * 5)); } p.torso.rotation.set(a.rl - .2 * (s.wind || 0) + (s.hit ? .15 * Math.min(1, s.hit * 3) : 0), 0, br * .02); p.torso.position.y = p.torso.userData.rest[1] + br * .06 + (a.kub ? a.R * (Math.abs(Math.sin(a.rl)) + Math.abs(Math.cos(a.rl)) - 1) : 0);
  } else if (a.kind === 'klump') { // studsar fram
    const j = Math.abs(sn), q = 1 + (j - .5) * .22 * W + br * .02 * (1 - W) - (s.wind ? .3 * s.wind : 0) + (s.hit ? .25 * Math.max(0, 1 - s.hit * 2) : 0); p.torso.scale.set(1 / Math.sqrt(q), q, 1 / Math.sqrt(q)); B.position.y = j * .42 * W; if (a.kaft) p.head.rotation.x = -(.12 + (s.wind ? .9 * s.wind : 0) + (s.hit ? .9 * Math.max(0, 1 - s.hit * 4) : 0) + .35 * j * W);
  } else if (a.kind === 'torn') { // står still och skjuter, eller högtalare som pumpar i takt
    const q = s.puls ? 1 + .06 * Math.max(0, Math.sin(a.it * 12.57)) : 1; p.torso.scale.set(q, 2 - q, q); if (p.head) { p.head.position.z = p.head.userData.rest[2] - (s.rekyl || 0) * .22; p.head.rotation.x = -.12 * (s.rekyl || 0) + br * .02; p.legR.rotation.set(.25 + sn * .5 * W, 0, -.35); p.legL.rotation.set(.25 - sn * .5 * W, 0, .35); p.legF.rotation.set(-.4 + cs * .5 * W, 0, 0); B.position.y = Math.abs(sn) * .06 * W; }
  } else if (a.kind === 'bug') {
    for (let i = 0; i < 3; i++) { p['l' + i].rotation.z = Math.sin(a.ph * 1.6 + i * 2.1) * .35 * W; p['l' + i].rotation.y = Math.cos(a.ph * 1.6 + i * 2.1) * .4 * W; p['r' + i].rotation.y = Math.PI + Math.cos(a.ph * 1.6 + i * 2.1 + 3.1) * .4 * W; p['r' + i].rotation.z = Math.sin(a.ph * 1.6 + i * 2.1 + 3.1) * .35 * W; }
    p.torso.rotation.x = s.wind ? .12 * s.wind : 0; p.head.rotation.x = br * .05 + (s.wind ? .5 * s.wind : 0) - (s.hit && a.boss ? Math.min(1, s.hit * 3) * .55 : 0); const bz = a.boss ? 3.4 : 1; B.position.z = s.wind ? (-.35 * s.wind + Math.sin(a.it * 40) * .03) * bz : 0; B.position.y = Math.abs(sn) * .03 * W * bz;
  } else {
    const big = a.heavy ? .55 : .5 + .55 * run, A = big * W; if (a.nv) { a.nv = 0; for (const q of ['armR', 'armL']) p[q].position.fromArray(p[q].userData.rest); }
    p.legR.rotation.set(sn * A, 0, 0); p.legL.rotation.set(-sn * A, 0, 0); const by = Math.abs(cs) * (.03 + .06 * run) * W; const S = a.boss ? 6 : a.heavy ? 1.6 : 1;
    p.torso.position.y = p.torso.userData.rest[1] + by * S + br * .008 * S * (1 - W); p.torso.rotation.set(.05 * W + run * .16, sn * .1 * W, a.heavy ? sn * .05 * W : 0);
    p.armR.rotation.set(-sn * A * .9 - .08, 0, -.07 - br * .02); p.armL.rotation.set(sn * A * .9 - .08, 0, .07 + br * .02); if (p.head) p.head.rotation.set(-run * .1 + br * .015, Math.sin(a.it * .45) * .16 * (1 - W), 0);
    if (a.fri) { a.fri = 0; p.weapon.rotation.set(a.wk === 'nave' ? 0 : 1.25, 0, 0); if (a.wk === 'dolk' || a.wk === 'kastkniv') p.off.rotation.set(1.25, 0, 0); }
    if (p.weapon) p.weapon.rotation.x = a.wk === 'stav' || a.wk === 'lie' || a.wk === 'gren' || a.wk === 'nave' || a.wk === 'orb' ? 0 : a.wk === 'spjut' ? .42 : 1.25 + W * .1;
    if ((a.wk === 'bage' || a.wk === 'slunga') && !s.ride) { p.armL.rotation.x = lerp(p.armL.rotation.x, -.5, .6); }
    if (s.air && !s.ride) { p.legR.rotation.x = -.7; p.legL.rotation.x = .35; p.armR.rotation.z = -.9; p.armL.rotation.z = .9; }
    if (s.swim) { p.torso.rotation.x = .9 * W + .15; p.legR.rotation.x = Math.sin(a.it * 9) * .5 + .5 * W; p.legL.rotation.x = -Math.sin(a.it * 9) * .5 + .5 * W; p.armR.rotation.set(-1.6 + Math.sin(a.it * 4) * 1.1, 0, -.5); p.armL.rotation.set(-1.6 - Math.sin(a.it * 4) * 1.1, 0, .5); p.head.rotation.x = -.7 * W; }
    if (s.ride > 1) { p.torso.rotation.set(.1 + run * .14, s.ride > 2 ? .7 : 0, Math.sin(a.it * 3) * .06); p.armR.rotation.set(-.2, 0, -1.25 + Math.sin(a.it * 3.4) * .25); p.armL.rotation.set(-.2, 0, 1.25 + Math.sin(a.it * 3.4) * .25); if (s.ride > 2) { p.legR.rotation.set(-.35, 0, -.3); p.legL.rotation.set(.3, 0, .3); p.torso.position.y = p.torso.userData.rest[1] - .05; } }
    else if (s.ride) { p.legR.rotation.set(-1.25, 0, -.5); p.legL.rotation.set(-1.25, 0, .5); p.torso.rotation.set(.12 + run * .12, 0, 0); p.armR.rotation.set(-1.05 + sn * .04, .25, 0); p.armL.rotation.set(-1.05 - sn * .04, -.25, 0); p.torso.position.y = p.torso.userData.rest[1]; }
    if (s.climb) { const c = Math.sin(a.it * 9) * (s.climb > 1 ? 1 : 0); p.torso.rotation.x = .1; p.armR.rotation.set(-2.6 + c * .5, 0, 0); p.armL.rotation.set(-2.6 - c * .5, 0, 0); p.legR.rotation.x = -.7 - c * .5; p.legL.rotation.x = -.7 + c * .5; }
    if (s.glide) { p.armR.rotation.set(-3, 0, -.35); p.armL.rotation.set(-3, 0, .35); p.torso.rotation.x = .42; p.legR.rotation.x = .5 + br * .08; p.legL.rotation.x = .35 - br * .08; p.head.rotation.x = -.35; }
    if (s.wind) { const q = s.wind; if (a.heavy) { p.armR.rotation.set(-3 * q, 0, -.2); p.armL.rotation.set(-3 * q, 0, .2); p.torso.rotation.x = -.22 * q; } else { p.armR.rotation.set(-2.6 * q, 0, -.3); p.armL.rotation.set(s.wind2 ? -2.6 * q : -.4 * q, 0, .3); p.torso.rotation.x = -.2 * q; } }
    if (s.hit) { const q = s.hit; if (a.heavy) { p.armR.rotation.set(lerp(-3, -.75, Math.min(1, q * 4)), 0, 0); p.armL.rotation.set(lerp(-3, -.75, Math.min(1, q * 4)), 0, 0); p.torso.rotation.x = lerp(-.22, .42, Math.min(1, q * 4)); } else { p.armR.rotation.set(lerp(-2.6, -.6, Math.min(1, q * 4)), 0, 0); p.torso.rotation.x = lerp(-.2, .35, Math.min(1, q * 4)); } }
    if (s.fisk !== undefined) { const q = s.fisk; p.armR.rotation.set(-1.05 + q * .55, -.12, .1); p.armL.rotation.set(-1.1 + q * .5, .55, 0); p.torso.rotation.x = -.05 + q * .1; } else if (s.jubel) { p.armR.rotation.set(-2.85, 0, -.25); p.armL.rotation.set(-2.85, 0, .25); }
    if (s.atk) {
      const t = s.atk.t, k = s.atk.k;
      if (k === 'shot') { const q = t < .45 ? t / .45 : Math.max(0, 1 - (t - .45) * 6); p.torso.rotation.y = -.9; p.head.rotation.y = .8; p.armL.rotation.set(-1.5, .9, 0); p.off.rotation.set(a.wk === 'slunga' ? 1.7 : 1.55, 0, 0); p.armR.rotation.set(-1.45, .35 - q * .7, -.3 * q); }
      else if (k === 'spin') { B.rotation.y = -t * 6.283 * 2; a.fri = 1; hall(p.armR, p.weapon, [-1.5, .05, -1.45, .04], 1, 0, a.wk === 'lie' ? 1 : 0); if (a.wk === 'dolk') hall(p.armL, p.off, [-1.5, .05, -1.45, .04], -1); else p.armL.rotation.set(-.4, 0, 1.3); p.torso.rotation.x = .1; }
      else if (k === 'leap') { hugg(a, k, t, p); p.legR.rotation.x = -.9 * (1 - Math.min(1, t * 1.6)); }
      else if (MUNK[k]) { a.nv = 1; MUNK[k](p, t, B); }
      else if (HUGG[k]) hugg(a, k, t, p);
      else { const K = SLASH[k] || SLASH.h1, v = key(t, K); p.armR.rotation.set(v[0], v[1], v[2]); p.weapon.rotation.x = v[3]; p.torso.rotation.y = v[4]; p.torso.rotation.x = v[5]; if (a.wk === 'dolk' || a.wk === 'kastkniv') { p.armL.rotation.set(k === 'h2' ? v[0] : -.8, -v[1], -v[2]); } }
    } else if (a.wk === 'bage') p.off.rotation.set(.35, 0, 0); else if (a.wk === 'slunga') p.off.rotation.set(1.1, 0, 0); else if (a.wk === 'nave') { const g = Math.max(0, 1 - W * 1.4); p.armR.rotation.x -= .75 * g; p.armL.rotation.x -= .95 * g; p.armR.rotation.y = .3 * g; p.armL.rotation.y = -.3 * g; } else if (a.wk === 'lie') { p.weapon.rotation.set(.1 - p.armR.rotation.x * .7, -.35, .2); p.armR.rotation.z -= .1; }
    if (a.wk === 'luta' || a.wk === 'bossa' || a.wk === 'trumma' || a.wk === 'bok') tvahand(a, s, p, br); else if (a.wk === 'skold') skolden(a, s, p, W, sn); else if (a.wk === 'orb') klotet(a, s, p, W, sn); else if (a.wk === 'hammare' && !s.atk && !(s.ride || s.climb || s.swim || s.glide || s.roll >= 0 || s.wind)) { a.fri = 1; hall(p.armR, p.weapon, [-.22, -.72 + sn * .05 * W, -.12, 2.06 + br * .02], 1, 1); } else if (a.wk === 'lykta') p.weapon.rotation.set(-p.armR.rotation.x - p.torso.rotation.x + Math.sin(a.it * 2.7) * .08, 0, -p.armR.rotation.z);
  }
  if (p.vL) { const f = s.fly ? (s.sv > .5 ? 13 : 4) : s.atk ? 9 : 2.2, u = Math.sin(a.it * f) * (s.fly ? .5 : .16), b = s.fly ? -.15 : .55 - (s.atk ? .4 : 0); p.vL.rotation.set(0, b - u * .5, .22 + u); p.vR.rotation.set(0, -b + u * .5 + Math.PI, -.22 - u); }
  if (s.roll !== undefined && s.roll >= 0) { B.rotation.x = s.roll * 6.283; const h = .95; B.position.y = h - Math.cos(s.roll * 6.283) * h * .72 - .27 * Math.sin(s.roll * Math.PI) - (h - h * .72) * 1; B.position.z = -Math.sin(s.roll * 6.283) * h * .72; const c = Math.sin(s.roll * Math.PI); if (p.legR) { p.legR.rotation.x = -1.6 * c; p.legL.rotation.x = -1.6 * c; p.armR.rotation.x = -1.4 * c; p.armL.rotation.x = -1.4 * c; } }
  if (s.fall > 0) { const q = s.fall; if (a.kind === 'quad') { B.rotation.z = 1.32 * q; B.position.y += 4.6 * q; B.position.x = 2.4 * q; p.head.rotation.x = .3 * q; } else if (a.kind === 'mask') { B.rotation.x = .1 * q; p.s1.rotation.x = .55 * q; p.s2.rotation.x = .6 * q; p.s3.rotation.x = .5 * q; } else { B.rotation.x = -1.42 * q; B.position.y += 3.1 * q; p.armR.rotation.x = p.armL.rotation.x = -2.2 * q; } } // superjätte som har somnat en stund
  if (s.stun) { B.rotation.z = Math.sin(a.it * 9) * .08; if (p.head) p.head.rotation.z = Math.sin(a.it * 7) * .2; }
  if (s.dead !== undefined) { const q = Math.min(1, s.dead * 2.4); B.rotation.x = a.boss ? 0 : -1.45 * q; if (a.boss) { B.position.y = -s.dead * 3; B.rotation.z = Math.sin(a.it * 18) * .02; } }
  if (s.lean) B.rotation.z += s.lean;
  if (a.kl) klRor(a, s, dt);
}
