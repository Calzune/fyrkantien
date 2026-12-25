// Bara en flik åt gången spelar. Öppnar man länken på nytt tar den nya fliken över, annars står samma person
// flera gånger i rummet och flikarna sparar över varandra
const K = 'fyrkantien.flik.1', jag = Math.random().toString(36).slice(2, 12); let min = false, stopp = null;
const las = () => { try { return localStorage.getItem(K); } catch (e) { return null; } };
export function taFlik(f) { stopp = f; min = true; try { localStorage.setItem(K, jag); } catch (e) { /* utan lagring finns inget att spara över */ } }
export function minFlik() { if (!min) return false; const v = las(); if (!v || v === jag) return true; min = false; stopp(); return false; } // får den här fliken spela och spara?
addEventListener('storage', e => { if (e.key === K && min) minFlik(); }); document.addEventListener('visibilitychange', () => { if (min) minFlik(); });
