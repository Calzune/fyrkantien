// Musiken skrivs medan man spelar. Varje stämning har egna ackord, tempo och instrument.
import { ljud } from './audio.js';
const rnd = Math.random, NOT = n => 440 * 2 ** ((n - 69) / 12);
// skala i halvtoner från grundtonen, ackord som steg i skalan, slag per minut
const DUR = [0, 2, 4, 5, 7, 9, 11], MOLL = [0, 2, 3, 5, 7, 8, 10], DOR = [0, 2, 3, 5, 7, 9, 10], LYD = [0, 2, 4, 6, 7, 9, 11], FRYG = [0, 1, 4, 5, 7, 8, 10];
const ST = {
  gras: { g: 60, s: DUR, a: [0, 4, 5, 3], b: 92, mel: 'triangle', v: .9 }, guld: { g: 58, s: LYD, a: [0, 1, 4, 0], b: 86, mel: 'triangle', v: .85 }, sno: { g: 64, s: DOR, a: [0, 3, 6, 4], b: 74, mel: 'sine', v: 1 }, sten: { g: 57, s: FRYG, a: [0, 1, 0, 6], b: 84, mel: 'triangle', v: .85 }, svamp: { g: 55, s: LYD, a: [0, 1, 3, 1], b: 78, mel: 'sine', v: 1 },
  trask: { g: 53, s: DOR, a: [0, 0, 3, 6], b: 68, mel: 'triangle', v: .95 }, kust: { g: 62, s: DUR, a: [0, 5, 3, 4], b: 100, mel: 'triangle', v: .9, hopp: 1 }, glod: { g: 52, s: FRYG, a: [0, 5, 1, 0], b: 80, mel: 'triangle', v: .95 }, godis: { g: 65, s: DUR, a: [0, 3, 1, 4], b: 118, mel: 'square', v: .75, hopp: 1 }, slat: { g: 59, s: LYD, a: [0, 4, 1, 5], b: 70, mel: 'sine', v: 1, eko: 1 },
  natt: { g: 57, s: MOLL, a: [0, 5, 3, 4], b: 62, mel: 'sine', v: .9 }, by: { g: 62, s: DUR, a: [0, 3, 0, 4], b: 108, mel: 'square', v: 1, hopp: 1 }, grotta: { g: 50, s: MOLL, a: [0, 0, 5, 4], b: 58, mel: 'sine', v: .9, eko: 1 }, strid: { g: 57, s: MOLL, a: [0, 5, 3, 4], b: 138, mel: 'square', v: .7, tr: 1 }, boss: { g: 50, s: FRYG, a: [0, 1, 0, 5], b: 150, mel: 'sawtooth', v: .7, tr: 2 },
};
export const musik = {
  vol: .5, nu: null, vill: 'gras', t: 0, takt: 0, ut: null,
  start() { if (this.iv || !ljud.ac) return; const c = ljud.ac; this.ut = c.createGain(); this.ut.gain.value = 0; this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 3600; this.ek = c.createDelay(1); this.ek.delayTime.value = .36; this.ef = c.createGain(); this.ef.gain.value = .26; this.lp.connect(this.ut); this.lp.connect(this.ek); this.ek.connect(this.ef); this.ef.connect(this.ek); this.ef.connect(this.ut); this.ut.connect(ljud.slut); this.t = c.currentTime + .3; this.iv = setInterval(() => this.kor(), 110); this.setVol(this.vol); },
  setVol(v) { this.vol = v; if (this.ut) this.ut.gain.setTargetAtTime(v * v * 3, ljud.ac.currentTime, .3); },
  // ett motiv på två takter som får komma tillbaka
  motiv(S) { const m = []; let p = 4 + (rnd() * 3 | 0); for (let i = 0; i < 16; i++) { const on = i % 4 === 0 ? .72 : i % 2 === 0 ? .42 : S.hopp || S.tr ? .22 : .08; if (rnd() < on) { p += [-2, -1, -1, 0, 1, 1, 2, 3][rnd() * 8 | 0]; p = Math.max(1, Math.min(11, p)); m.push([i, p, rnd() < .3 ? 3 : 1.6]); } } return m; },
  ton(f, t, d, typ, v, ut) { const c = ljud.ac, o = c.createOscillator(), g = c.createGain(); o.type = typ; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.02, d * .2)); g.gain.exponentialRampToValueAtTime(.0006, t + d); o.connect(g); g.connect(ut || this.lp); o.start(t); o.stop(t + d + .03); },
  matta(f, t, d, v) { const c = ljud.ac, o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = rnd() * 8 - 4; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .3); g.gain.linearRampToValueAtTime(v * .7, t + d * .75); g.gain.linearRampToValueAtTime(0, t + d * 1.08); o.connect(g); g.connect(this.lp); o.start(t); o.stop(t + d * 1.1); },
  slag(t, k, v) { const c = ljud.ac; if (k === 'bas') { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(125, t); o.frequency.exponentialRampToValueAtTime(38, t + .13); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + .2); o.connect(g); g.connect(this.ut); o.start(t); o.stop(t + .22); return; } const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = ljud.brus(); f.type = 'highpass'; f.frequency.value = k === 'hatt' ? 7000 : 1700; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + (k === 'hatt' ? .04 : .12)); s.connect(f); f.connect(g); g.connect(this.ut); s.start(t, rnd() * .5); s.stop(t + .14); },
  kor() {
    const c = ljud.ac; if (!c || c.state !== 'running' || this.vol <= 0 || document.hidden) return; if (this.t < c.currentTime) this.t = c.currentTime + .1; let varv = 0;
    while (this.t < c.currentTime + .45 && varv++ < 4) this.enTakt();
  },
  byt(k) { this.vill = k; const st = k === 'strid' || k === 'boss', nu = this.nu === 'strid' || this.nu === 'boss'; if (st && !nu && this.nu && ljud.ac && this.t > ljud.ac.currentTime + .5) this.t = ljud.ac.currentTime + .25; },
  enTakt() {
    if (this.nu !== this.vill) { this.nu = this.vill; this.takt = 0; this.A = this.B = null; this.paus = 0; } const S = ST[this.nu], n8 = 30 / S.b, t0 = this.t, V = .05 * S.v, k = this.takt++; this.t += n8 * 8;
    if (!S.tr && k && k % 16 === 0) { this.A = this.B = null; if (rnd() < .6) { this.paus = 2 + (rnd() * 3 | 0); } } if (this.paus > 0) { this.paus--; this.klang(S, 0, t0, n8 * 8, V * .7); return; } // tystnad ibland är också musik
    this.A = this.A || this.motiv(S); this.B = this.B || this.motiv(S); const st = S.a[k % 4], M = [this.A, this.A, this.B, this.A][(k >> 1) % 4], h = (k & 1) * 8, hel = q => { const n = S.s.length, o = Math.floor(q / n); return S.g + S.s[((q % n) + n) % n] + o * 12; };
    this.klang(S, st, t0, n8 * 8, V); const bas = NOT(hel(st) - 24); if (S.tr) for (let i = 0; i < 8; i++) this.ton(bas * (i % 4 === 3 ? 1.5 : 1), t0 + i * n8, n8 * .85, 'sawtooth', V * .85); else { this.ton(bas, t0, n8 * 5, 'triangle', V * 1.8); if (S.hopp) this.ton(bas * 1.5, t0 + n8 * 4, n8 * 2, 'triangle', V * 1.4); }
    for (const [i, p, d] of M) if (i >= h && i < h + 8) { const q = p + (k % 4 === 3 && rnd() < .3 ? 1 : 0); this.ton(NOT(hel(q + (st > 4 ? st - 7 : st) * (S.tr ? 1 : 0)) + (S.eko ? 0 : 0)), t0 + (i - h) * n8, n8 * d * 1.25, S.mel, V * (S.mel === 'square' ? .5 : S.mel === 'sawtooth' ? .45 : 1.15)); }
    if (!S.tr && !S.eko) for (let i = S.hopp ? 0 : 1; i < 8; i += 2) if (S.hopp || rnd() < .5) this.ton(NOT(hel(st + [0, 2, 4, 2][(i >> 1) % 4]) + (S.hopp ? 0 : 12)), t0 + i * n8, n8 * 1.3, 'triangle', V * .42);
    if (S.eko && rnd() < .5) this.ton(NOT(S.g + 36 + S.s[rnd() * 7 | 0]), t0 + rnd() * n8 * 6, .5, 'sine', V * .7);
    if (S.tr) for (let i = 0; i < 8; i++) { if (i % 4 === 0 || S.tr > 1 && i === 3) this.slag(t0 + i * n8, 'bas', .15); if (i % 4 === 2) this.slag(t0 + i * n8, 'virv', .045); this.slag(t0 + i * n8, 'hatt', i & 1 ? .02 : .035); } else if (S.hopp) for (let i = 0; i < 8; i += 2) this.slag(t0 + i * n8, 'hatt', .02);
  },
  klang(S, st, t, d, V) { const n = S.s.length; for (const q of [0, 2, 4]) { const i = st + q, o = Math.floor(i / n); this.matta(NOT(S.g - 12 + S.s[i % n] + o * 12), t, d, V * (S.tr ? .28 : .5)); } },
  // Väljer stämning efter vad som händer
  tick(g, dt) {
    this.kt = (this.kt || 0) - dt; if (this.kt > 0) return; this.kt = .4; let k; const p = g.p, w = g.t.world;
    if (g.title) k = 'gras'; else if (g.bossNu() || g.havB) k = 'boss'; else { const el = g.en.some(e => !e.dead && !e.sleep && e.agro && (e.mast || e.T.elite) && Math.hypot(e.x - p.x, e.z - p.z) < 20), n = p.combat > 0 ? g.en.reduce((a, e) => a + (!e.dead && e.agro && Math.hypot(e.x - p.x, e.z - p.z) < 22 ? 1 : 0), 0) : 0; if ((el || n > 2 || g.hal && g.hal.some(G => G.bom)) && p.combat > 0) this.str = 5; this.str = Math.max(0, (this.str || 0) - .4); k = this.str > 0 ? 'strid' : g.cave > .5 ? 'grotta' : g.iBy() ? 'by' : g.natt > .6 ? 'natt' : ['gras', 'guld', 'sno', 'sten', 'svamp', 'trask', 'kust', 'glod', 'godis', 'slat'][w.domBiome(p.x, p.z)]; }
    if (k !== this.vill) { if (k === 'strid' || k === 'boss' || this.vill === 'strid' || this.vill === 'boss' || k === this.kand) { this.byt(k); this.kand = null; } else this.kand = k; }
  },
};
