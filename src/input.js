// Styrning: två tummar på mobilen, tangentbord och mus på datorn
export const input = { mx: 0, my: 0, lx: 0, ly: 0, attack: false, jumpHeld: false, touch: matchMedia('(pointer:coarse)').matches, locked: false, sens: 1, on: false, q: {} };
export const press = k => { input.q[k] = performance.now(); };
export const take = (k, keep = 170) => { const t = input.q[k]; if (t && performance.now() - t < keep) { input.q[k] = 0; return true; } return false; };
const keys = new Set();
const MAP = { Space: 'jump', ShiftLeft: 'roll', ShiftRight: 'roll', KeyE: 'use', KeyQ: 's1', KeyR: 's2', Digit1: 's1', Digit2: 's2', KeyF: 'potion', KeyI: 'bag', Tab: 'bag', KeyM: 'map', Escape: 'menu', KeyT: 'target', Digit3: 's3', KeyG: 's3', KeyX: 'rid', KeyK: 'trad', KeyC: 'sam', KeyV: 'djur', KeyJ: 'upp', KeyP: 'van', KeyB: 'fras', KeyH: 'jk', Digit4: 'f4', Digit5: 'f5', Digit6: 'f6' };

export function setup(canvas, ui) {
  const stick = ui.stick, knob = ui.knob; let sid = null, sx = 0, sy = 0; const look = new Map();
  const drag = (id, x, y) => { const p = look.get(id); if (!p) return; input.lx += (x - p[0]) * .0062 * input.sens; input.ly += (y - p[1]) * .0048 * input.sens; p[0] = x; p[1] = y; };
  canvas.addEventListener('pointerdown', e => {
    if (!input.on) return; e.preventDefault();
    if (e.pointerType === 'mouse') { if (!input.locked && canvas.requestPointerLock) { try { const r = canvas.requestPointerLock(); if (r && r.catch) r.catch(() => { input.nolock = true; }); } catch (_) { input.nolock = true; } } if (e.button === 0) { input.attack = true; press('attack'); } if (e.button === 2) press('s1'); look.set(e.pointerId, [e.clientX, e.clientY]); return; }
    input.touch = true; document.body.classList.add('touch'); try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    if (e.clientX < innerWidth * .42 && sid === null) { sid = e.pointerId; const r = stick.offsetWidth / 2, m = r + 8; sx = Math.max(m, e.clientX); sy = Math.min(innerHeight - m, Math.max(m, e.clientY)); stick.style.left = sx - r + 'px'; stick.style.top = sy - r + 'px'; stick.classList.add('on'); move(e); }
    else look.set(e.pointerId, [e.clientX, e.clientY]);
  });
  const move = e => { const R = stick.offsetWidth * .4; let x = (e.clientX - sx) / R, y = (e.clientY - sy) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } const d = Math.hypot(x, y); if (d < .14) { input.mx = input.my = 0; } else { input.mx = x; input.my = y; } knob.style.transform = `translate(${x * R}px,${y * R}px)`; };
  const up = e => { if (e.pointerId === sid) { sid = null; input.mx = input.my = 0; knob.style.transform = ''; stick.classList.remove('on'); stick.style.left = stick.style.top = ''; } look.delete(e.pointerId); if (e.pointerType === 'mouse') input.attack = false; };
  canvas.addEventListener('pointermove', e => { if (e.pointerId === sid) move(e); else if (e.pointerType === 'mouse') { if (input.locked) { input.lx += e.movementX * .0026 * input.sens; input.ly += e.movementY * .0024 * input.sens; } else if (input.nolock || e.buttons) drag(e.pointerId, e.clientX, e.clientY); if (input.nolock && !look.has(e.pointerId)) look.set(e.pointerId, [e.clientX, e.clientY]); } else drag(e.pointerId, e.clientX, e.clientY); });
  for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, up);
  canvas.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('pointerlockchange', () => { input.locked = document.pointerLockElement === canvas; if (!input.locked) { input.attack = false; if (input.on) press('menu'); } });
  for (const b of ui.buttons) {
    const k = b.dataset.k; b.addEventListener('contextmenu', e => e.preventDefault());
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (e.pointerType !== 'mouse') input.touch = true; b.classList.add('ned'); try { b.setPointerCapture(e.pointerId); } catch (_) {} look.set(e.pointerId, [e.clientX, e.clientY]); if (k === 'attack') input.attack = true; press(k); if (k === 'jump') input.jumpHeld = true; if (k === 'use') input.useHeld = true; });
    b.addEventListener('pointermove', e => drag(e.pointerId, e.clientX, e.clientY)); // dra från en knapp vrider kameran
    const u = e => { b.classList.remove('ned'); look.delete(e.pointerId); if (k === 'attack') input.attack = false; if (k === 'jump') input.jumpHeld = false; if (k === 'use') input.useHeld = false; }; b.addEventListener('pointerup', u); b.addEventListener('pointercancel', u);
  }
  addEventListener('keydown', e => { if (/INPUT|TEXTAREA/.test(e.target.tagName)) return; if (MAP[e.code]) { if (input.on || e.code !== 'Tab') e.preventDefault(); if (!e.repeat) press(MAP[e.code]); if (e.code === 'Space') input.jumpHeld = true; if (MAP[e.code] === 'use') input.useHeld = true; } keys.add(e.code); axes(); });
  addEventListener('keyup', e => { keys.delete(e.code); if (e.code === 'Space') input.jumpHeld = false; if (MAP[e.code] === 'use') input.useHeld = false; axes(); });
  addEventListener('blur', () => { keys.clear(); axes(); input.attack = input.useHeld = false; });
  const axes = () => { if (sid !== null) return; let x = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0), y = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0); const l = Math.hypot(x, y) || 1; input.mx = x / l; input.my = y / l; };
}
