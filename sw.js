// Sparar hela spelet på telefonen så att det startar direkt, även utan nät.
// De två raderna nedanför skrivs av tools/version.js. Kör den före varje uppladdning.
const V = '34aacb85c1';
const F = ["./","manifest.webmanifest","css/stil.css","font/jersey15.woff2","font/rubik.woff2","img/ikon-180.png","img/ikon-192.png","img/ikon-512.png","img/ikon-mask.png","lib/peerjs.min.js","lib/three.js","src/anim.js","src/audio.js","src/boss.js","src/byar.js","src/bygg.js","src/faror.js","src/folk.js","src/game.js","src/gfx.js","src/gnistor.js","src/grottor.js","src/halor.js","src/handelse.js","src/hemligt.js","src/hud.js","src/icons.js","src/input.js","src/items.js","src/jattar2.js","src/klasser.js","src/kompis.js","src/kraft.js","src/lager.js","src/lagerplats.js","src/main.js","src/mesher.js","src/models.js","src/models2.js","src/musik.js","src/nat.js","src/nyland.js","src/paneler.js","src/qr.js","src/resekarta.js","src/resor.js","src/saga.js","src/saker.js","src/skrift.js","src/smabossar.js","src/spar.js","src/terrain.js","src/trad.js","src/unika.js","src/vader.js","src/vanner.js","src/vapen.js","src/vapen2.js","src/vaska.js","src/version.js","src/virr.js","src/vox.js","src/worker.js","src/world.js"];
const NAMN = 'fyrkantien-' + V;
self.addEventListener('install', e => e.waitUntil((async () => { const c = await caches.open(NAMN); await Promise.all(F.map(async f => { const r = await fetch(f, { cache: 'no-cache' }); if (!r.ok) throw Error(f); await c.put(f, r); })); await self.skipWaiting(); })()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('fyrkantien-') && k !== NAMN) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith((async () => { const c = await caches.open(NAMN), r = await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }); return r || fetch(e.request); })());
});
