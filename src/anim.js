// Rörelser. Allt räknas fram, inga färdiga animationer.
const lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const key = (t, k) => { let i = 0; while (i < k.length - 2 && k[i + 1][0] <= t) i++; const a = k[i], b = k[i + 1], f = ease(Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0])))); return a.slice(1).map((v, j) => lerp(v, b[j + 1], f)); };
// Hugg: [tid, arm x, arm y, arm z, vapen x, bål y, bål x]
// Bössan bärs med båda händerna, instrumentet hänger i en rem
function tvahand(a, s, p, br) {
  const u = .078, fri = s.glide || s.climb || s.swim || s.ride || s.roll >= 0, t = s.atk ? s.atk.t : -1, st = s.atk && s.atk.k === 'h3';
  if (a.wk === 'luta') { const w = p.weapon; if (fri) { w.position.set(0, 3 * u, -4.5 * u); w.rotation.set(0, 0, -.6); return; } w.position.set(-1.6 * u, 2.4 * u, 6.6 * u); w.rotation.set(-.12, 0, -1.12 + br * .02); const sl = t >= 0 ? Math.sin(t * (st ? 12 : 26)) * (st ? .55 : .3) * (1 - t) : Math.sin(a.it * 5) * .05; p.armR.rotation.set(-.85 + sl, 0, .42); p.armL.rotation.set(-1.25 + sl * .2, 0, .15 + Math.sin(a.it * 3) * .05); if (t >= 0) { p.torso.rotation.x = st ? -.3 * Math.sin(t * 3.14) : .06 * Math.sin(t * 9); if (st) w.rotation.z = -1.12 + .5 * Math.sin(t * 3.14); } return; }
  if (fri) return; const r = t >= 0 ? Math.max(0, 1 - Math.abs(t - .38) * 5) : 0; p.armR.rotation.set(t >= 0 ? -1.3 - r * .15 : -.75, -.25, 0); p.armL.rotation.set(t >= 0 ? -1.35 : -1.05, .75, 0); p.weapon.rotation.set(t >= 0 ? 2.87 - r * .22 : 2.25, 0, 0); if (t >= 0) p.torso.rotation.set(-.12 * r, .1, 0);
}
const SLASH = {
  h1: [[0, -.4, 0, -.2, 1.25, 0, 0], [.28, -2.5, .2, -.5, .5, -.75, -.06], [.5, -1.2, -.7, .3, 1.7, .65, .2], [.72, -.75, -.9, .45, 1.8, .7, .16], [1, -.2, 0, 0, 1.25, 0, 0]],
  h2: [[0, -.75, -.9, .45, 1.8, .5, .1], [.26, -1.4, -1.2, .6, 1.6, .85, 0], [.5, -1.4, .7, -.5, 1.6, -.75, .12], [.72, -1.2, .9, -.7, 1.6, -.8, .1], [1, -.2, 0, 0, 1.25, 0, 0]],
  h3: [[0, -1.2, .9, -.7, 1.6, -.5, 0], [.36, -3.05, 0, -.1, .3, 0, -.28], [.52, -.95, 0, 0, 1.75, 0, .5], [.76, -.8, 0, 0, 1.8, 0, .46], [1, -.2, 0, 0, 1.25, 0, 0]],
  cast: [[0, -.3, 0, 0, 0, 0, 0], [.3, -2.3, 0, -.2, -.3, -.3, -.1], [.5, -1.45, 0, 0, .55, .2, .16], [.7, -1.4, 0, 0, .5, .1, .1], [1, -.2, 0, 0, 0, 0, 0]],
};
export function animate(a, s, dt) {
  const p = a.p, spd = s.speed || 0, w = Math.min(1, spd / 3); a.ph += dt * (a.heavy ? 2.2 + spd * .8 : 3 + spd * 1.55) * (w > .05 ? 1 : 0); a.it = (a.it || Math.random() * 9) + dt;
  a.w = lerp(a.w || 0, w, 1 - Math.exp(-dt * 12)); const W = a.w, sn = Math.sin(a.ph), cs = Math.cos(a.ph), br = Math.sin(a.it * 2.1), B = a.body;
  B.rotation.set(0, 0, 0); B.position.set(0, 0, 0); const run = Math.min(1, spd / 9);
  if (a.kind === 'quad') {
    const A = .75 * W; p.fr.rotation.x = sn * A; p.bl.rotation.x = sn * A; p.fl.rotation.x = -sn * A; p.br.rotation.x = -sn * A; B.position.y = Math.abs(cs) * .05 * W; p.torso.rotation.x = 0;
    p.head.rotation.set(s.eat ? .9 : br * .05 + (s.bite ? -.6 + s.bite * 1.2 : 0), Math.sin(a.it * .5) * .25 * (1 - W), 0); if (p.tail) p.tail.rotation.set(.35 + br * .08 - W * .25, Math.sin(a.it * 5) * .35, 0); if (p.wL) { const f = Math.sin(a.it * (W > .2 || s.air ? 16 : 4)) * (W > .2 || s.air ? .7 : .2) + .25; p.wR.rotation.z = f; p.wL.rotation.set(0, Math.PI, f); }
    if (s.air) { p.fr.rotation.x = p.fl.rotation.x = -.9; p.br.rotation.x = p.bl.rotation.x = .9; }
    if (a.boss) { const q = s.wind || 0, h = s.hit ? Math.min(1, s.hit * 3) : 0; p.torso.rotation.x = -.2 * q + .22 * h * (s.air ? 0 : 1) + br * .015; p.head.rotation.x = -.35 * q + .35 * h; B.position.y -= q * .5; }
  } else if (a.kind === 'fly') {
    const f = Math.sin(a.it * 46) * .55; if (p.wR) { p.wL.rotation.set(0, 0, .35 + f); p.wR.rotation.set(0, Math.PI, .35 + f); } B.position.y = br * .06; p.torso.rotation.set(.12 * W + (s.wind ? -.55 * s.wind : 0) + (s.hit ? .5 : 0), 0, 0); if (p.head) p.head.rotation.set(br * .06, Math.sin(a.it * .7) * .2 * (1 - W), 0);
    if (p.armR) { const q = a.it * 1.7; p.armR.position.y = p.armR.userData.rest[1] + Math.sin(q) * .08 + (s.wind || 0) * .5; p.armL.position.y = p.armL.userData.rest[1] + Math.cos(q) * .08 + (s.wind || 0) * .5; p.armR.rotation.y = p.armL.rotation.y = q; }
  } else if (a.kind === 'mask') { // en kedja av ringar som svajar, reser sig och slår i marken
    const q = s.wind || 0, h = s.hit ? Math.min(1, s.hit * 4) * Math.max(0, 1 - Math.max(0, s.hit - .85) * 6) : 0; ['torso', 's1', 's2', 's3', 'head'].forEach((k, i) => p[k].rotation.set((i ? .1 : 0) + Math.sin(a.it * 1.6 - i * .7) * .05 - .15 * q + .36 * h, 0, Math.sin(a.it * 1.1 - i * .8) * .07 * (1 - h))); p.head.rotation.x += .25 * (1 - h);
  } else if (a.kind === 'klot') { // rullar åt det håll den tittar
    a.rl = (a.rl || 0) + spd * dt / a.R; if (spd < .3) { const m = Math.round(a.rl / 6.283) * 6.283; a.rl = lerp(a.rl, m, 1 - Math.exp(-dt * 5)); } p.torso.rotation.set(a.rl - .2 * (s.wind || 0) + (s.hit ? .15 * Math.min(1, s.hit * 3) : 0), 0, br * .02); p.torso.position.y = p.torso.userData.rest[1] + br * .06;
  } else if (a.kind === 'klump') { // studsar fram
    const j = Math.abs(sn), q = 1 + (j - .5) * .22 * W + br * .02 * (1 - W) - (s.wind ? .3 * s.wind : 0) + (s.hit ? .25 * Math.max(0, 1 - s.hit * 2) : 0); p.torso.scale.set(1 / Math.sqrt(q), q, 1 / Math.sqrt(q)); B.position.y = j * .42 * W; if (a.kaft) p.head.rotation.x = -(.12 + (s.wind ? .9 * s.wind : 0) + (s.hit ? .9 * Math.max(0, 1 - s.hit * 4) : 0) + .35 * j * W);
  } else if (a.kind === 'torn') { // står still och skjuter, eller högtalare som pumpar i takt
    const q = s.puls ? 1 + .06 * Math.max(0, Math.sin(a.it * 12.57)) : 1; p.torso.scale.set(q, 2 - q, q); if (p.head) { p.head.position.z = p.head.userData.rest[2] - (s.rekyl || 0) * .22; p.head.rotation.x = -.12 * (s.rekyl || 0) + br * .02; p.legR.rotation.set(.25 + sn * .5 * W, 0, -.35); p.legL.rotation.set(.25 - sn * .5 * W, 0, .35); p.legF.rotation.set(-.4 + cs * .5 * W, 0, 0); B.position.y = Math.abs(sn) * .06 * W; }
  } else if (a.kind === 'bug') {
    for (let i = 0; i < 3; i++) { p['l' + i].rotation.z = Math.sin(a.ph * 1.6 + i * 2.1) * .35 * W; p['l' + i].rotation.y = Math.cos(a.ph * 1.6 + i * 2.1) * .4 * W; p['r' + i].rotation.y = Math.PI + Math.cos(a.ph * 1.6 + i * 2.1 + 3.1) * .4 * W; p['r' + i].rotation.z = Math.sin(a.ph * 1.6 + i * 2.1 + 3.1) * .35 * W; }
    p.torso.rotation.x = s.wind ? .12 * s.wind : 0; p.head.rotation.x = br * .05 + (s.wind ? .5 * s.wind : 0) - (s.hit && a.boss ? Math.min(1, s.hit * 3) * .55 : 0); const bz = a.boss ? 3.4 : 1; B.position.z = s.wind ? (-.35 * s.wind + Math.sin(a.it * 40) * .03) * bz : 0; B.position.y = Math.abs(sn) * .03 * W * bz;
  } else {
    const big = a.heavy ? .55 : .5 + .55 * run, A = big * W;
    p.legR.rotation.set(sn * A, 0, 0); p.legL.rotation.set(-sn * A, 0, 0); const by = Math.abs(cs) * (.03 + .06 * run) * W; const S = a.boss ? 6 : a.heavy ? 1.6 : 1;
    p.torso.position.y = p.torso.userData.rest[1] + by * S + br * .008 * S * (1 - W); p.torso.rotation.set(.05 * W + run * .16, sn * .1 * W, a.heavy ? sn * .05 * W : 0);
    p.armR.rotation.set(-sn * A * .9 - .08, 0, -.07 - br * .02); p.armL.rotation.set(sn * A * .9 - .08, 0, .07 + br * .02); if (p.head) p.head.rotation.set(-run * .1 + br * .015, Math.sin(a.it * .45) * .16 * (1 - W), 0);
    if (p.weapon) p.weapon.rotation.x = a.wk === 'stav' || a.wk === 'lie' ? 0 : 1.25 + W * .1;
    if (a.wk === 'bage' && !s.ride) { p.armL.rotation.x = lerp(p.armL.rotation.x, -.5, .6); }
    if (s.air && !s.ride) { p.legR.rotation.x = -.7; p.legL.rotation.x = .35; p.armR.rotation.z = -.9; p.armL.rotation.z = .9; }
    if (s.swim) { p.torso.rotation.x = .9 * W + .15; p.legR.rotation.x = Math.sin(a.it * 9) * .5 + .5 * W; p.legL.rotation.x = -Math.sin(a.it * 9) * .5 + .5 * W; p.armR.rotation.set(-1.6 + Math.sin(a.it * 4) * 1.1, 0, -.5); p.armL.rotation.set(-1.6 - Math.sin(a.it * 4) * 1.1, 0, .5); p.head.rotation.x = -.7 * W; }
    if (s.ride > 1) { p.torso.rotation.set(.1 + run * .14, s.ride > 2 ? .7 : 0, Math.sin(a.it * 3) * .06); p.armR.rotation.set(-.2, 0, -1.25 + Math.sin(a.it * 3.4) * .25); p.armL.rotation.set(-.2, 0, 1.25 + Math.sin(a.it * 3.4) * .25); if (s.ride > 2) { p.legR.rotation.set(-.35, 0, -.3); p.legL.rotation.set(.3, 0, .3); p.torso.position.y = p.torso.userData.rest[1] - .05; } }
    else if (s.ride) { p.legR.rotation.set(-1.25, 0, -.5); p.legL.rotation.set(-1.25, 0, .5); p.torso.rotation.set(.12 + run * .12, 0, 0); p.armR.rotation.set(-1.05 + sn * .04, .25, 0); p.armL.rotation.set(-1.05 - sn * .04, -.25, 0); p.torso.position.y = p.torso.userData.rest[1]; }
    if (s.climb) { const c = Math.sin(a.it * 9) * (s.climb > 1 ? 1 : 0); p.torso.rotation.x = .1; p.armR.rotation.set(-2.6 + c * .5, 0, 0); p.armL.rotation.set(-2.6 - c * .5, 0, 0); p.legR.rotation.x = -.7 - c * .5; p.legL.rotation.x = -.7 + c * .5; }
    if (s.glide) { p.armR.rotation.set(-3, 0, -.35); p.armL.rotation.set(-3, 0, .35); p.torso.rotation.x = .42; p.legR.rotation.x = .5 + br * .08; p.legL.rotation.x = .35 - br * .08; p.head.rotation.x = -.35; }
    if (s.wind) { const q = s.wind; if (a.heavy) { p.armR.rotation.set(-3 * q, 0, -.2); p.armL.rotation.set(-3 * q, 0, .2); p.torso.rotation.x = -.22 * q; } else { p.armR.rotation.set(-2.6 * q, 0, -.3); p.armL.rotation.set(s.wind2 ? -2.6 * q : -.4 * q, 0, .3); p.torso.rotation.x = -.2 * q; } }
    if (s.hit) { const q = s.hit; if (a.heavy) { p.armR.rotation.set(lerp(-3, -.75, Math.min(1, q * 4)), 0, 0); p.armL.rotation.set(lerp(-3, -.75, Math.min(1, q * 4)), 0, 0); p.torso.rotation.x = lerp(-.22, .42, Math.min(1, q * 4)); } else { p.armR.rotation.set(lerp(-2.6, -.6, Math.min(1, q * 4)), 0, 0); p.torso.rotation.x = lerp(-.2, .35, Math.min(1, q * 4)); } }
    if (s.atk) {
      const t = s.atk.t, k = s.atk.k;
      if (k === 'shot') { const q = t < .45 ? t / .45 : Math.max(0, 1 - (t - .45) * 6); p.torso.rotation.y = -.9; p.head.rotation.y = .8; p.armL.rotation.set(-1.5, .9, 0); p.off.rotation.set(1.55, 0, 0); p.armR.rotation.set(-1.45, .35 - q * .7, -.3 * q); }
      else if (k === 'spin') { B.rotation.y = -t * 6.283 * 2; p.armR.rotation.set(-1.45, 0, -1.2); p.armL.rotation.set(-1.45, 0, 1.2); p.weapon.rotation.x = 1.6; p.torso.rotation.x = .1; }
      else if (k === 'leap') { const q = Math.min(1, t * 1.6); p.armR.rotation.set(-3.05 + (t > .7 ? 2.2 : 0), 0, 0); p.armL.rotation.set(-2.6 + (t > .7 ? 2 : 0), 0, .2); p.torso.rotation.x = t > .7 ? .5 : -.2; p.weapon.rotation.x = t > .7 ? 1.7 : .4; p.legR.rotation.x = -.9 * (1 - q); }
      else { const K = SLASH[k] || SLASH.h1, v = key(t, K); p.armR.rotation.set(v[0], v[1], v[2]); p.weapon.rotation.x = v[3]; p.torso.rotation.y = v[4]; p.torso.rotation.x = v[5]; if (a.wk === 'dolk') { p.armL.rotation.set(k === 'h2' ? v[0] : -.8, -v[1], -v[2]); } if (a.wk === 'lie') { p.weapon.rotation.z = 0; p.weapon.rotation.y = k === 'h1' ? 1.57 : k === 'h2' ? -1.57 : 0; p.armL.rotation.set(v[0] * .8, -.5, .2); } }
    } else if (a.wk === 'bage') p.off.rotation.set(.35, 0, 0); else if (a.wk === 'lie') { p.weapon.rotation.set(.1 - p.armR.rotation.x * .7, -.35, .2); p.armR.rotation.z -= .1; }
    if (a.wk === 'luta' || a.wk === 'bossa') tvahand(a, s, p, br);
  }
  if (s.roll !== undefined && s.roll >= 0) { B.rotation.x = s.roll * 6.283; const h = .95; B.position.y = h - Math.cos(s.roll * 6.283) * h * .72 - .27 * Math.sin(s.roll * Math.PI) - (h - h * .72) * 1; B.position.z = -Math.sin(s.roll * 6.283) * h * .72; const c = Math.sin(s.roll * Math.PI); if (p.legR) { p.legR.rotation.x = -1.6 * c; p.legL.rotation.x = -1.6 * c; p.armR.rotation.x = -1.4 * c; p.armL.rotation.x = -1.4 * c; } }
  if (s.stun) { B.rotation.z = Math.sin(a.it * 9) * .08; if (p.head) p.head.rotation.z = Math.sin(a.it * 7) * .2; }
  if (s.dead !== undefined) { const q = Math.min(1, s.dead * 2.4); B.rotation.x = a.boss ? 0 : -1.45 * q; if (a.boss) { B.position.y = -s.dead * 3; B.rotation.z = Math.sin(a.it * 18) * .02; } }
  if (s.lean) B.rotation.z += s.lean;
}
