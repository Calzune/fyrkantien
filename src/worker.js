// Arbetstråd: räknar fram världen vid sidan av, så att bilden aldrig hackar när nya delar laddas.
import { World } from './world.js';
import { meshChunk, meshFar } from './mesher.js';
let world; const cache = new Map();
const get = (cx, cz) => {
  const k = cx * 65537 + cz; let c = cache.get(k);
  if (c) { cache.delete(k); cache.set(k, c); return c; }
  c = world.genChunk(cx, cz); cache.set(k, c);
  if (cache.size > 420) { const it = cache.keys(); for (let i = 0; i < 60; i++) cache.delete(it.next().value); }
  return c;
};
export function handle(m) {
  if (m.t === 'init') { world = new World(m.seed); return null; }
  if (m.t === 'ras') { world.ras(m.ras); cache.clear(); return null; }
  if (m.t === 'chunk') {
    const o = meshChunk(world, get, m.cx, m.cz, m.decor); o.t = 'chunk'; o.cx = m.cx; o.cz = m.cz; o.vox = get(m.cx, m.cz).slice();
    return [o, [o.pos.buffer, o.col.buffer, o.vox.buffer, ...(o.dn !== undefined ? [o.dpos.buffer, o.dcol.buffer] : [])]];
  }
  if (m.t === 'far') { const o = meshFar(world, m.tx, m.tz); o.t = 'far'; o.tx = m.tx; o.tz = m.tz; return [o, [o.pos.buffer, o.col.buffer, o.ext.buffer, o.map.buffer]]; }
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) self.onmessage = e => { const r = handle(e.data); if (r) self.postMessage(r[0], r[1]); };
