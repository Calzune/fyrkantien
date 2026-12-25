// Alla ljud görs i stunden, inga ljudfiler
let ac = null, out = null, wind = null; export const snd = { vol: .7 };
// Musiken spelar på samma ljudkort men har en egen ratt
export const ljud = { get ac() { return ac; }, get slut() { return komp; }, brus: () => noise() }; let komp = null;
export function unlock() {
  if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)(); const c = komp = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = snd.vol; out.connect(c); c.connect(ac.destination);
    const n = ac.createBufferSource(); n.buffer = noise(); n.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 500; f.Q.value = .6; const g = ac.createGain(); g.gain.value = 0; n.connect(f); f.connect(g); g.connect(out); n.start(); wind = { f, g };
  } catch (e) { ac = null; }
}
export const setVol = v => { snd.vol = v; if (out) out.gain.value = v; };
let nb; const noise = () => { if (nb) return nb; nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return nb; };
export const setWind = v => { if (wind) { wind.g.gain.setTargetAtTime(v * .16, ac.currentTime, .15); wind.f.frequency.setTargetAtTime(300 + v * 700, ac.currentTime, .2); } };
let vm = 1; export const eko = { fn: null }; // eko: kompisarna hör vad du gör, lite svagare
function tone(f0, f1, d, type, v, at = 0) { v *= vm; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .02); }
function hiss(f0, f1, d, v, q = 1, at = 0, type = 'bandpass') { v *= vm; const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * .5); s.stop(t + d); }
let bT = 0, bN = 0; const last = {}, klocka = f => { tone(f, f, .7, 'sine', .2); tone(f * 2, f * 2, .4, 'sine', .07); tone(f * 3.01, f * 3, .2, 'sine', .035); };
const S = {
  swing: () => hiss(900, 2400, .13, .2, .8), shot: () => { hiss(2600, 900, .1, .16); tone(520, 180, .09, 'triangle', .1); }, cast: () => { tone(300, 760, .16, 'sine', .14); hiss(700, 2000, .16, .08); },
  hit: () => { hiss(1300, 260, .1, .32, .6); tone(190, 70, .1, 'square', .1); }, crit: () => { hiss(2200, 300, .15, .36, .5); tone(330, 90, .16, 'square', .13); tone(880, 440, .1, 'triangle', .1); },
  hurt: () => { tone(240, 90, .2, 'sawtooth', .16); hiss(500, 150, .15, .24); }, roll: () => hiss(420, 1300, .2, .16, .7), perfect: () => { tone(880, 1320, .18, 'sine', .16); tone(1320, 1980, .26, 'sine', .1, .06); },
  jump: () => tone(230, 420, .11, 'triangle', .09), step: () => hiss(420, 200, .05, .045, .9), land: () => hiss(260, 90, .1, .16, .7), glide: () => hiss(300, 1500, .3, .16, .7), splash: () => hiss(1500, 300, .35, .24, .5),
  coin: () => { tone(1180, 1180, .06, 'square', .05); tone(1570, 1570, .13, 'square', .05, .05); }, loot: () => [660, 880, 1100].forEach((f, i) => tone(f, f, .12, 'triangle', .1, i * .06)), rare: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f, .22, 'triangle', .12, i * .07)),
  level: () => [392, 523, 659, 784, 1046].forEach((f, i) => { tone(f, f, .3, 'triangle', .14, i * .08); tone(f / 2, f / 2, .3, 'square', .04, i * .08); }), heal: () => [440, 554, 659].forEach((f, i) => tone(f, f * 1.01, .22, 'sine', .12, i * .06)),
  boom: () => { hiss(900, 60, .5, .6, .4, 0, 'lowpass'); tone(110, 32, .45, 'sine', .4); }, slam: () => { hiss(500, 45, .7, .8, .4, 0, 'lowpass'); tone(80, 26, .6, 'sine', .55); }, wind: () => tone(170, 230, .22, 'square', .045), roar: () => { tone(92, 48, 1.3, 'sawtooth', .28); tone(70, 38, 1.4, 'square', .16); hiss(320, 90, 1.3, .4, .5); },
  die: () => { tone(320, 60, .26, 'square', .1); hiss(800, 160, .22, .2); }, ui: () => tone(620, 760, .05, 'square', .05), no: () => tone(190, 150, .12, 'square', .06), chest: () => { hiss(300, 700, .25, .14); [523, 784, 1046].forEach((f, i) => tone(f, f, .2, 'triangle', .1, .2 + i * .07)); }, bite: () => { hiss(1700, 700, .06, .2); }, yip: () => { tone(620, 1050, .08, 'triangle', .1); tone(900, 640, .1, 'triangle', .08, .09); }, zap: () => { hiss(5200, 1400, .12, .22, .7); tone(1700, 240, .11, 'sawtooth', .07); }, frys: () => { [1568, 2093, 2637].forEach((f, i) => tone(f, f * 1.02, .16, 'sine', .07, i * .035)); hiss(3200, 6000, .2, .07); }, kross: () => { hiss(4200, 1200, .22, .26, .5); [2400, 3100, 1900].forEach((f, i) => tone(f, f * .8, .09, 'triangle', .06, i * .03)); },
  hal: () => { tone(60, 190, 1.1, 'sine', .3); hiss(120, 900, 1.2, .2, .8); }, surr: () => tone(210, 260, .5, 'sawtooth', .06), hona: () => { tone(620, 900, .07, 'square', .07); tone(700, 520, .06, 'square', .06, .1); tone(640, 1150, .16, 'square', .08, .18); }, gris: () => { tone(260, 150, .12, 'sawtooth', .1); tone(300, 170, .14, 'sawtooth', .1, .15); tone(1570, 1570, .1, 'square', .04, .1); },
  smock: () => { hiss(700, 90, .16, .6, .5, 0, 'lowpass'); tone(150, 50, .16, 'square', .2); }, fyrv: () => { hiss(1400, 300, .3, .3, .5); [900, 1300, 1700].forEach((f, i) => tone(f, f * 1.4, .07, 'sine', .06, .06 + i * .05)); }, ult: () => { [196, 294, 392, 587].forEach((f, i) => tone(f, f * 1.5, .4, 'sawtooth', .07, i * .05)); hiss(300, 3000, .5, .25, .6); },
  legend: () => { [392, 523, 659, 784, 1046, 1318, 1568].forEach((f, i) => { tone(f, f, .5, 'triangle', .13, i * .075); tone(f * 2, f * 2, .3, 'sine', .05, i * .075 + .03); }); tone(98, 98, .9, 'sine', .22); hiss(2000, 7000, .7, .06, 1, .35); }, plopp: () => tone(420 + Math.random() * 120, 700, .05, 'triangle', .07),
  ton0: () => klocka(392), ton1: () => klocka(494), ton2: () => klocka(587), ton3: () => klocka(784), fniss: () => [900, 1100, 980, 1250, 1050].forEach((f, i) => tone(f, f * 1.25, .06, 'triangle', .07, i * .075)),
  aska: () => { hiss(260, 40, 2.2, .5, .4, 0, 'lowpass'); hiss(900, 120, .5, .2, .4, .05, 'lowpass'); tone(60, 28, 1.6, 'sine', .25); },
  blad: () => hiss(2600, 5200, .07, .12, .8), fanga: () => { hiss(900, 400, .06, .2, .7); tone(420, 260, .06, 'triangle', .09); }, dunk: () => { tone(150, 62, .16, 'sine', .34); hiss(700, 200, .05, .2, .6); },
  vral: () => { tone(130, 62, .7, 'sawtooth', .26); tone(98, 50, .8, 'sawtooth', .2, .04); hiss(420, 120, .7, .3, .6); }, yl: () => { tone(330, 620, .35, 'triangle', .15); tone(620, 600, .55, 'triangle', .14, .33); tone(600, 380, .5, 'triangle', .1, .86); }, rot: () => { hiss(300, 1100, .13, .26, .7); tone(110, 210, .12, 'square', .07); },
  skepnad: () => { tone(180, 720, .28, 'triangle', .16); tone(270, 1080, .3, 'sine', .1, .05); hiss(500, 3200, .3, .16, .7); },
  talk: () => tone(300 + Math.random() * 160, 260 + Math.random() * 120, .055, 'square', .035),
};
export function play(n, gap = .04, styrka = 1) { if (eko.fn && styrka === 1) eko.fn(n); if (!ac || snd.vol <= 0 || ac.state !== 'running') return; const t = ac.currentTime; if (last[n] && t - last[n] < gap) return; if (t - bT > .06) { bT = t; bN = 0; } if (++bN > 5) return; // i en stor strid räcker det med fem nya ljud åt gången
  last[n] = t; vm = styrka; try { S[n](); } catch (e) { /* ljud är aldrig värt en krasch */ } vm = 1; }
