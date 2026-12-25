// Kompisspelet, längst ner: telefoner med samma kod pratar direkt med varandra (WebRTC genom PeerJS).
// Alla är kopplade till alla, så det går bra att den som startade går hem.
export const MAXV = 4, VER = 17;
const PLATSER = 8, GAMMAL = 9000, VILA = window.__vila || 120000, PRE = 'fyrk1-', ORD = 'KORV KLOSS GRIS SVAMP KOTTE BAGGE TROLL RUNA TORN MOSSA KRONA HORN DRAKE KUB STAV DOLK KISTA NYCKEL PIRAT KANEL WAFFEL TOFFEL RAKET GURKA PANNA SPADE'.split(' ');
export const nyKod = () => ORD[Math.random() * ORD.length | 0] + (100 + Math.random() * 900 | 0);
export const nySalKod = () => { const a = ORD[Math.random() * ORD.length | 0]; let b = a; while (b === a) b = ORD[Math.random() * ORD.length | 0]; return a + b + (1000 + Math.random() * 9000 | 0); }; // ett sällskap har två ord och fyra siffror
export const renKod = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20);
export const kodOk = s => /^[A-Z]{3,8}\d{3}$/.test(s), salKod = s => /^[A-Z]{6,16}\d{4}$/.test(s);
let jag; try { jag = sessionStorage.getItem('fyrk.pid'); } catch (e) { /* går bra ändå */ } if (!/^[a-z0-9]{6}$/.test(jag || '')) { jag = (Math.random().toString(36).slice(2) + 'aaaaaa').slice(0, 6); try { sessionStorage.setItem('fyrk.pid', jag); } catch (e) { /* går bra ändå */ } }
export const mig = jag;
let lib = null; const ladda = () => lib || (lib = new Promise((ok, nej) => { if (window.Peer) return ok(window.Peer); const s = document.createElement('script'); s.src = new URL('../lib/peerjs.min.js', import.meta.url); s.onload = () => window.Peer ? ok(window.Peer) : nej(Error('peer')); s.onerror = () => { lib = null; s.remove(); nej(Error('peer')); }; document.head.append(s); }));

// on: ny(pid, v) någon kom, andrad(pid, v) någon bytte kläder, borta(pid), data(pid, händelse), snabb(pid, lista), dod(varför), uppe(ja/nej)
export function rum(kod, on) {
  const id = n => PRE + kod.toLowerCase() + '-' + n, lankar = new Set(), kanda = new Set(), alla = new Map(); let dold = document.hidden ? Date.now() : 0, kom = 0, peer = null, plats = -1, min = { v: VER, ord: 1e9 }, forsok = 0, slut = false, Peer = null, ord = 0;
  const skicka = (c, m) => { try { c.send({ i: jag, ...m }); return true; } catch (e) { return false; } }, bast = pid => { for (const c of lankar) if (c.open && c.pid === pid) return c; return null; }, allaL = m => { for (const pid of alla.keys()) { const c = bast(pid); if (c) skicka(c, m); } };
  const snabbK = c => { try { const q = c.peerConnection.createDataChannel('snabb', { negotiated: true, id: 77, ordered: false, maxRetransmits: 0 }); q.onmessage = e => { if (typeof e.data !== 'string' || e.data.length > 60000 || !c.pid || !alla.has(c.pid)) return; let m; try { m = JSON.parse(e.data); } catch (_) { return; } const v = alla.get(c.pid); v.at = c.at = Date.now(); if (Array.isArray(m)) on.snabb(c.pid, m); }; c.sn = q; } catch (e) { /* då går allt den långsamma vägen */ } };
  function lank(c) {
    if (slut) { c.on('open', () => c.close()); return; } if (lankar.size > 20) return c.close(); lankar.add(c); c.fodd = c.at = Date.now(); kanda.add(c.peer);
    c.on('open', () => { if (slut) { c.close(); return; } c.at = Date.now(); snabbK(c); skicka(c, { p: min }); });
    c.on('data', m => {
      if (slut) return; c.at = Date.now(); if (!m || typeof m !== 'object' || typeof m.i !== 'string' || !/^[a-z0-9]{6}$/.test(m.i) || m.i === jag) return; const pid = c.pid = m.i;
      if (m.full) { if (!ord || m.o > 0 && ord > m.o) { r.stang(); on.dod('fullt'); } return; } let v = alla.get(pid); if (m.hej) { if (v) borta(pid); return; }
      // Bara den som har en plats får säga att det är fullt, annars kastar den femte ut den fjärde
      if (!v) { if (!m.p || typeof m.p !== 'object') { if (!c.fr) { c.fr = 1; skicka(c, { vem: 1 }); } return; } if (m.p.v !== VER) { if (!c.ver) { c.ver = 1; skicka(c, { p: min }); on.dod('version'); } return; } if (alla.size >= MAXV - 1) { if (ord) skicka(c, { full: 1, o: ord }); else if (m.p.ord < 1e8 || [pid, ...alla.keys()].every(q => q < jag)) { r.stang(); on.dod('fullt'); } return; } alla.set(pid, v = { pid, p: m.p, at: 0 }); v.at = kom = Date.now(); r.varn = false; on.ny(pid, v); }
      else if (m.p && typeof m.p === 'object') { v.p = m.p; on.andrad(pid, v); }
      v.at = Date.now(); if (m.vem) skicka(c, { p: min }); if (Array.isArray(m.d)) for (const d of m.d) if (Array.isArray(d)) on.data(pid, d); if (Array.isArray(m.q)) on.snabb(pid, m.q);
    });
    c.on('iceStateChanged', s => { if (s === 'failed') { if (!c.open) r.varn = true; lankar.delete(c); try { c.close(); } catch (e) { /* redan stängd */ } } }); const av = () => lankar.delete(c); c.on('close', av); c.on('error', av);
  }
  const borta = pid => { alla.delete(pid); on.borta(pid); };
  const ring = n => { if (!peer || !peer.open || n === plats || [...lankar].some(c => c.peer === id(n))) return; const c = peer.connect(id(n), { reliable: true, serialization: 'json' }); if (c) lank(c); };
  function sitt(n) {
    if (slut) return; if (n >= PLATSER) { r.stang(); return on.dod('fullt'); } const p = peer = new Peer(id(n), window.__peer || {}); let var1 = false;
    p.on('open', () => { if (slut) return; forsok = 0; if (!var1) { var1 = true; plats = n; for (let k = 0; k < PLATSER; k++) ring(k); if (!ord) setTimeout(() => { if (slut || ord) return; ord = 1; for (const v of alla.values()) if (v.p.ord < 1e8) ord = Math.max(ord, v.p.ord + 1); r.visa({ ord }); on.uppe(true); }, 1400); } else on.uppe(true); }); p.on('connection', lank);
    p.on('disconnected', () => { if (slut || !var1 || p !== peer || p.destroyed) return; setTimeout(() => { if (!slut && !p.destroyed && p.disconnected) p.reconnect(); }, 1500); });
    p.on('error', e => {
      if (slut || p !== peer) return; const t = e.type;
      if (t === 'peer-unavailable') { const k = String(e.message).match(/fyrk1-\S+/); for (const c of lankar) if (!c.open && k && c.peer === k[0]) { lankar.delete(c); kanda.delete(c.peer); } return; }
      if (t === 'unavailable-id') { if (var1) return; p.destroy(); return sitt(n + 1); } if (t === 'browser-incompatible') { r.stang(); return on.dod('gammal'); } if (!var1) { p.destroy(); if (++forsok > 4) { r.stang(); return on.dod('natet'); } setTimeout(() => sitt(n), 1200 * forsok); }
    });
  }
  const slag = setInterval(() => { const nu = Date.now(); if (dold && alla.size && nu - Math.max(dold, kom) > VILA) { r.stang(); on.dod('dold'); return; } allaL({ b: 1 }); for (const [k, v] of alla) if (nu - v.at > GAMMAL) borta(k); for (const c of lankar) if (nu - (c.open ? c.at : c.fodd) > GAMMAL) { lankar.delete(c); try { c.close(); } catch (e) { /* redan stängd */ } } for (let n = 0; n < PLATSER; n++) if (kanda.has(id(n))) ring(n); }, 1500);
  const vakna = () => { dold = document.hidden ? Date.now() : 0; if (dold || slut) return; if (peer && !peer.destroyed && peer.disconnected) peer.reconnect(); allaL({ p: min }); }, hej = () => { for (const c of lankar) if (c.open) skicka(c, { hej: 1 }); }; document.addEventListener('visibilitychange', vakna); addEventListener('pagehide', hej); addEventListener('pageshow', vakna);
  const r = {
    kod, varn: false, alla, get ord() { return ord; }, get min() { return min; },
    visa(p) { min = { ...min, ...p, v: VER }; allaL({ p: min }); },
    send(d) { allaL({ d }); }, till(pid, d) { const c = bast(pid); return !!c && skicka(c, { d }); },
    // Lägen skickas många gånger i sekunden och får gärna tappas på vägen
    snabb(pid, l) { const c = bast(pid); if (!c) return; if (c.sn && c.sn.readyState === 'open') { if (c.sn.bufferedAmount > 60000) return; try { c.sn.send(JSON.stringify(l)); return; } catch (e) { /* den långsamma vägen */ } } const n = c.dataChannel ? c.dataChannel.bufferedAmount : 0; if (n < 60000) skicka(c, { q: l }); },
    stang() { if (slut) return; hej(); slut = true; clearInterval(slag); document.removeEventListener('visibilitychange', vakna); removeEventListener('pagehide', hej); removeEventListener('pageshow', vakna); const p = peer; setTimeout(() => p && p.destroy(), 300); },
  };
  ladda().then(P => { Peer = P; sitt(0); }).catch(() => { if (!slut) { r.stang(); on.dod('natet'); } }); return r;
}
