// Vapenbygget: måla vapnet kloss för kloss. Formen är fri, kraftklossarna är få. Läggs till på Hud.
import { NAT, vapenVox, pack, KFARG, KC, countK, shadeC } from './vapen.js';
import { KLOSS, KTAK } from './unika.js';
import { RARC, colOf } from './items.js';
import { icon } from './icons.js';
import { play } from './audio.js';
const $ = id => document.getElementById(id), css = c => '#' + c.toString(16).padStart(6, '0');
const FARG = ['#ffffff', '#c2cfdd', '#7d8ea4', '#3c4354', '#1d2028', '#f4e6c0', '#c98f4e', '#7a5029', '#ffd34e', '#ff9a3d', '#e8404b', '#8a2438', '#ff9ab8', '#b07ae0', '#4b3f8a', '#4aa8ef', '#7fe0d0', '#5fae48'].map(c => parseInt(c.slice(1), 16));
const VERK = [['rita', 'Rita'], ['sudda', 'Sudda'], ['plocka', 'Plocka färg']];

export const Bygg = {
  openBygg(it) { this.bit = it; this.open('bygg'); },
  startBygg() {
    const it = this.bit, n = NAT[it.kind]; this.by = { it, n, v: vapenVox(it), w: 'rita', c: FARG[1], k: null, lag: -1, sp: it.kind !== 'bage', un: [], fr: this.g.s.blk, mid: (n.u === 'x' ? n.d : n.w) >> 1 };
    const b = this.by; if (!it.bygg) for (let i = 0; i < b.v.a.length; i++) if (KC.includes(b.v.a[i])) b.v.a[i] ^= 1; // lika färg är ingen kraft
    b.U = n.u === 'x' ? n.w : n.d; b.D = n.u === 'x' ? n.d : n.w; b.tot = {}; for (const k in KLOSS) b.tot[k] = (this.g.s.blk[k] || 0) + (it.bk ? it.bk[k] || 0 : 0); b.tak = KTAK[it.r]; $('bygg-namn').value = it.name; this.ritaBygg();
  },
  bget(u, y, l) { const b = this.by; return b.n.u === 'x' ? b.v.get(u, y, l) : b.v.get(l, y, u); }, bset(u, y, l, c) { const b = this.by; b.n.u === 'x' ? b.v.set(u, y, l, c) : b.v.set(l, y, u, c); },
  ytan(u, y) { const b = this.by; for (let l = b.D - 1; l >= 0; l--) { const c = this.bget(u, y, l); if (c >= 0) return [c, l]; } return null; },
  ritaBygg() {
    const b = this.by, C = $('bygg-verktyg'), nu = b.nu = countK(b.v), sum = Object.values(nu).reduce((a, q) => a + q, 0), btn = (t, on, f, x = '') => { const e = document.createElement('button'); e.type = 'button'; e.innerHTML = t; e.className = (on ? 'pa ' : '') + x; e.onclick = () => { play('ui'); f(); this.ritaBygg(); }; return e; };
    C.replaceChildren(...VERK.map(([k, t]) => btn(t, b.w === k, () => { b.w = k; })), btn('Spegla', b.sp, () => { b.sp = !b.sp; }), btn('Ångra', 0, () => { const u = b.un.pop(); if (u) b.v.a = u; })); const d = document.createElement('div'); d.className = 'djup'; d.append(btn('−', 0, () => { b.lag = b.lag < 0 ? b.D - 1 : Math.max(-1, b.lag - 1); })); const s = document.createElement('span'); s.textContent = b.lag < 0 ? 'Alla lager' : `Lager ${b.lag + 1} av ${b.D}`; d.append(s, btn('+', 0, () => { b.lag = b.lag >= b.D - 1 ? -1 : b.lag + 1; })); C.append(d);
    $('bygg-farg').replaceChildren(...FARG.map(c => { const e = btn('', !b.k && b.c === c && b.w !== 'sudda', () => { b.c = c; b.k = null; b.w = 'rita'; }, 'farg'); e.style.setProperty('--f', css(c)); e.setAttribute('aria-label', 'Färg'); return e; }));
    $('bygg-kraft').replaceChildren(...Object.entries(KLOSS).map(([k, q]) => { const kv = b.tot[k] - (nu[k] || 0), e = btn(`<img src="${icon('kloss', q[1], css(shadeC(q[1], .6)))}" alt=""><i>${kv}</i>`, b.k === k, () => { b.k = k; b.w = 'rita'; }, 'kk' + (kv < 1 && !nu[k] ? ' slut' : '')); e.setAttribute('aria-label', q[0]); return e; }));
    const q = b.k && KLOSS[b.k]; $('bygg-text').innerHTML = `<b style="color:${sum >= b.tak ? '#ffd34d' : '#fff'}">${sum} av ${b.tak} kraftklossar</b> ${q ? `${q[0]}: ${q[2].toLowerCase()}. Du har ${b.tot[b.k] - (nu[b.k] || 0)} kvar.` : 'Ovanliga klossar ger kraft. Bättre vapen rymmer fler.'}`; this.malaBygg(); b.ny = 1;
  },
  malaBygg() {
    const b = this.by, c = $('bygg-duk'), R = c.parentNode.getBoundingClientRect(), H = b.n.h, port = b.port = R.height > R.width * 1.05, W = R.width - 4, HH = R.height - 4, z = b.z = Math.max(8, Math.floor(Math.min(port ? W / b.U : W / H, port ? HH / H : HH / b.U, 30))), q = Math.min(2, devicePixelRatio || 1), cw = (port ? b.U : H) * z, ch = (port ? H : b.U) * z;
    if (c.width !== cw * q || c.height !== ch * q) { c.width = cw * q; c.height = ch * q; c.style.width = cw + 'px'; c.style.height = ch + 'px'; } const x = c.getContext('2d'); x.setTransform(q, 0, 0, q, 0, 0); x.fillStyle = '#161a22'; x.fillRect(0, 0, cw, ch); const p = b.n.p, gu = Math.floor(b.n.u === 'x' ? p[0] : p[2]), gy = Math.floor(p[1]);
    for (let y = 0; y < H; y++) for (let u = 0; u < b.U; u++) { const [X, Y] = port ? [u * z, (H - 1 - y) * z] : [y * z, u * z], t = this.ytan(u, y), v = b.lag < 0 ? t && t[0] : this.bget(u, y, b.lag), gh = b.lag >= 0 && v < 0 && t; x.fillStyle = (u + y) & 1 ? '#1d222d' : '#212735'; x.fillRect(X, Y, z, z); if (gh) { x.globalAlpha = .22; x.fillStyle = css(t[0]); x.fillRect(X, Y, z, z); x.globalAlpha = 1; } if (v !== null && v >= 0) { x.fillStyle = css(v); x.fillRect(X, Y, z, z); x.fillStyle = '#ffffff38'; x.fillRect(X, Y, z, 2); x.fillStyle = '#00000038'; x.fillRect(X, Y + z - 2, z, 2); if (KC.includes(v)) { x.strokeStyle = '#fff'; x.lineWidth = 2; x.strokeRect(X + 2, Y + 2, z - 4, z - 4); } } if (y >= gy - 1 && y <= gy + 1 && u === gu) { x.fillStyle = '#ffffff'; x.globalAlpha = .75; x.fillRect(X + z / 2 - 2, Y + z / 2 - 2, 4, 4); x.globalAlpha = 1; } }
  },
  byggSetup() {
    const c = $('bygg-duk'); let ner = false, lu = 0, ly = 0; const at = e => { const r = c.getBoundingClientRect(), b = this.by, X = Math.floor((e.clientX - r.left) / b.z), Y = Math.floor((e.clientY - r.top) / b.z); return b.port ? [X, b.n.h - 1 - Y] : [Y, X]; };
    const prick = (u, y) => { const b = this.by; if (u < 0 || y < 0 || u >= b.U || y >= b.n.h) return; const one = u => {
        if (b.w === 'sudda') { if (b.lag < 0) for (let l = 0; l < b.D; l++) this.bset(u, y, l, null); else this.bset(u, y, b.lag, null); return; }
        if (b.k) { const t = this.ytan(u, y), l = b.lag >= 0 ? b.lag : t ? t[1] : b.mid; if (this.bget(u, y, l) === KFARG[b.k]) return; const nu = countK(b.v), sum = Object.values(nu).reduce((a, q) => a + q, 0) - (KC.includes(this.bget(u, y, l)) ? 1 : 0); if ((nu[b.k] || 0) >= b.tot[b.k]) { if (!b.nej) { b.nej = 1; play('no'); this.byggMsg(`Du har inga fler ${KLOSS[b.k][0].toLowerCase()}ar. Mästare och kistor brukar ha dem.`); } return; } if (sum >= b.tak) { if (!b.nej) { b.nej = 1; play('no'); this.byggMsg(`Det här vapnet rymmer ${b.tak} kraftklossar.`); } return; } this.bset(u, y, l, KFARG[b.k]); (b.v.e = b.v.e || new Set()).add(KFARG[b.k]); play('rare', .1); return; }
        if (b.lag >= 0) this.bset(u, y, b.lag, b.c); else { let any = 0; for (let l = 0; l < b.D; l++) { const q = this.bget(u, y, l); if (q >= 0) { any = 1; if (!KC.includes(q)) this.bset(u, y, l, b.c); } } if (!any) for (let l = b.mid - 1; l <= b.mid + 1; l++) this.bset(u, y, l, b.c); } };
      if (b.w === 'plocka') { const t = b.lag < 0 ? this.ytan(u, y) : [this.bget(u, y, b.lag)]; if (t && t[0] >= 0) { const k = Object.keys(KFARG).find(k => KFARG[k] === t[0]); if (k) b.k = k; else { b.c = t[0]; b.k = null; } b.w = 'rita'; play('ui'); this.ritaBygg(); ner = false; } return; }
      one(u); if (b.sp && !b.k) { const m = b.U - 1 - u; if (m !== u) one(m); } };
    c.addEventListener('pointerdown', e => { e.preventDefault(); const b = this.by; b.un.push(b.v.a.slice()); if (b.un.length > 40) b.un.shift(); ner = true; b.nej = 0; try { c.setPointerCapture(e.pointerId); } catch (_) {} [lu, ly] = at(e); prick(lu, ly); if (this.by.w !== 'plocka') play('plopp', .05); this.malaBygg(); b.ny = 1; });
    c.addEventListener('pointermove', e => { if (!ner) return; const [u, y] = at(e); if (u === lu && y === ly) return; if (this.by.k) return; const n = Math.max(Math.abs(u - lu), Math.abs(y - ly)); for (let i = 1; i <= n; i++) prick(Math.round(lu + (u - lu) * i / n), Math.round(ly + (y - ly) * i / n)); lu = u; ly = y; play('plopp', .07); this.malaBygg(); this.by.ny = 1; });
    const up = () => { if (ner) { ner = false; const m = this.by.msg; this.ritaBygg(); if (m) this.byggMsg(m); this.by.msg = null; } }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); addEventListener('resize', () => { if (this.panel === 'bygg') this.malaBygg(); });
    $('bygg-spara').onclick = () => this.sparaBygg(); $('bygg-om').onclick = () => { const b = this.by, it = b.it; b.un.push(b.v.a.slice()); const n = vapenVox({ ...it, bygg: undefined }); for (let i = 0; i < n.a.length; i++) if (KC.includes(n.a[i])) n.a[i] ^= 1; b.v = n; play('ui'); this.ritaBygg(); }; $('bygg-ur').onclick = () => { const b = this.by; b.un.push(b.v.a.slice()); b.v.a.fill(-1); play('ui'); this.ritaBygg(); };
  },
  byggMsg(t) { this.by.msg = t; $('bygg-text').innerHTML = `<b style="color:#ffd34d">${t}</b>`; },
  sparaBygg() {
    const b = this.by, it = b.it, s = this.g.s; let n = 0; for (const c of b.v.a) if (c >= 0) n++; if (n < 10) { play('no'); this.byggMsg('Ett vapen behöver minst tio klossar. Annars är det bara en åsikt.'); return; }
    const k = countK(b.v); for (const q in KLOSS) s.blk[q] = b.tot[q] - (k[q] || 0); it.bygg = pack(b.v); it.bk = Object.keys(k).length ? k : undefined; const nm = $('bygg-namn').value.replace(/\s+/g, ' ').trim().slice(0, 26); if (nm) it.name = nm; this.g.recalc(); if (s.eq.vapen === it) this.g.redress(); this.g.persist(); play('level'); this.sel = it; this.open('bag'); this.sel = it; this.drawBag();
  },
};
