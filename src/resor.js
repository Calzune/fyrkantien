// Följeslagare, ägg, riddjur, badkaret och snabbresor. Blandas in i Game.
import { MODELS, propGeo } from './models.js';
import { SEA } from './world.js';
import { animate } from './anim.js';
import { play } from './audio.js';
const rnd = Math.random, fl = Math.floor, PI = Math.PI, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const angD = (a, b) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; };
export const DJUR = {
  rav: { n: 'Räven Glöd', txt: 'Biter det du slåss mot.', sc: 1.05, col: '#e07c30' }, skivling: { n: 'Skivlingen Kantarell', txt: 'Läker dig lite var femte sekund.', sc: .58, col: '#e8404a' }, hornbagge: { n: 'Baggen Buffel', txt: 'Gör monster yra.', sc: .6, col: '#a86a2c' }, kottjon: { n: 'Kotten Konrad', txt: 'Kastar kottar på långt håll.', sc: .55, col: '#a8743f' },
  stenbuse: { n: 'Stenen Sten', txt: 'Du tar 10 % mindre skada.', sc: .34, col: '#9a9ea8' }, far: { n: 'Fåret Fia', txt: 'Du läker dubbelt så fort när det är lugnt.', sc: .72, col: '#efeade' }, hona: { n: 'Hönan Hanna', txt: 'Värper mynt.', sc: 1, col: '#ffffff' }, guldgris: { n: 'Grisen Gullan', txt: '25 % fler mynt av allt.', sc: .6, col: '#ffd34d' }, drake: { n: 'Draken Dunder', txt: 'Sprutar eld på monster.', sc: 1, col: '#e8505a' },
  surrfia: { n: 'Surrfian Siv', txt: 'Sticker så att monster blir förgiftade.', sc: .7, col: '#ffd23c' }, skramlare: { n: 'Skelettet Skrammel', txt: 'Slår två gånger. Den ena är på låtsas.', sc: .55, col: '#e8e4d0' }, slemkub: { n: 'Kuben Klet', txt: 'Kladdar ner monster så att de går långsamt.', sc: .6, col: '#8fe03c' }, skuggvarg: { n: 'Vargen Vov', txt: 'Biter hårdast av alla.', sc: .7, col: '#6a5a9a' },
};
export const RID = {
  far: { n: 'Ridfåret Ulla', txt: 'Mjuk, trogen och lite för intresserad av gräs.', sp: 14.5, sc: 1.35, sits: 1.12, hur: 'Ligger i kistan i Runporten' }, hornbagge: { n: 'Stångbaggen Turbo', txt: 'Snabbare, och bromsar med pannan.', sp: 16.5, sc: 1.5, sits: 1.3, hur: 'Kungsbaggen vaktar den' },
  snoboll: { n: 'Snöbollen', txt: 'Man balanserar. Det går oftast bra.', sp: 17.5, sc: .8, sits: 1.58, std: 2, hur: 'Snöfarfar rullade den' }, kub: { n: 'Svävande kuben', txt: 'Åtta hörn, ingen friktion.', sp: 19, sc: 1.35, sits: 1.3, std: 3, hur: 'Hörnkungens favorit' },
  hona: { n: 'Jättehönan Berta', txt: 'Flaxar hela vägen. Det hjälper inte.', sp: 18, sc: 2.5, sits: 1.5, hur: 'Hitta alla tolv vättar' },
};
export const Resor = {
  // ---- ägg och följeslagare ----
  eggFrom(e) { const s = this.s, k = e.T.flee ? 'guldgris' : e.type; if (!DJUR[k] || s.pets.includes(k)) return; if (rnd() < (e.T.flee ? .14 : e.mast ? .05 : e.T.elite ? .025 : .009)) this.dropEgg(k, e.x, e.y + 1, e.z); },
  dropEgg(k, x, y, z) { if (this.s.pets.includes(k)) return; const m = this.mesh(propGeo.agg(DJUR[k].col), x, y, z), a = rnd() * 6.28; this.loot.push({ k: 'agg', pk: k, m, x, y, z, vx: Math.cos(a) * 3, vy: 8, vz: Math.sin(a) * 3, t: 0 }); play('legend'); this.fx(0, x, y - .5, z, 4, DJUR[k].col, .7); },
  gotEgg(l) { const s = this.s, d = DJUR[l.pk]; if (s.pets.includes(l.pk)) return; s.pets.push(l.pk); play('level'); this.hud.banner(d.n + ' kläcktes!', d.txt); this.hud.gotX(d.n, 'Byt följeslagare under Djur', d.col, 'agg'); this.setPet(l.pk); this.persist(); },
  setPet(k) { const f = this.pet, s = this.s; s.pet = k; const r = f.a.root; this.scene.remove(r); f.a = MODELS[k](); f.kind = k; f.a.root.scale.setScalar(DJUR[k].sc); f.a.root.position.copy(r.position); this.scene.add(f.a.root); f.on = true; f.st = {}; f.lt = 3; this.recalc(); if (this.p.ground) { f.x = this.p.x + 1; f.z = this.p.z + 1; f.y = this.p.y; } this.burst(f.x, f.y + .5, f.z, 14, DJUR[k].col, 3); },
  petTick(dt) {
    const f = this.pet, p = this.p, k = f.kind || 'rav'; f.a.flash = 0;
    f.cd -= dt; f.lt = (f.lt || 0) - dt; const far = k === 'kottjon' ? 9 : k === 'drake' ? 4 : 0, t = this.target && !this.target.dead && this.target.agro ? this.target : this.en.find(e => !e.dead && e.agro && !e.sleep && Math.hypot(e.x - p.x, e.z - p.z) < 12); let gx, gz, stop;
    if (t && !p.dead && !this.riding) { gx = t.x; gz = t.z; stop = t.r + .8 + far; } else { gx = p.x - Math.sin(p.yaw - .6) * 1.9; gz = p.z - Math.cos(p.yaw - .6) * 1.9; stop = .7; }
    const dx = gx - f.x, dz = gz - f.z, d = Math.hypot(dx, dz), dp = Math.hypot(p.x - f.x, p.z - f.z); f.st.bite = f.cd > .75 ? (1 - f.cd) * 4 : 0; if (f.a.kind === 'biped') f.st.hit = f.cd > .6 ? 1 - (f.cd - .6) * 2.5 : 0;
    if (dp > 26 || (dp > 9 && Math.abs(p.y - f.y) > 7 && !t) || p.glide && dp > 14) { if (p.ground) { f.x = p.x - Math.sin(p.yaw); f.z = p.z - Math.cos(p.yaw); f.y = p.y; f.vx = f.vz = 0; this.burst(f.x, f.y + .5, f.z, 8, DJUR[k].col, 3); } }
    else { const v = d > stop ? Math.min(this.riding ? 18 : 12, 2.5 + (d - stop) * 3.4) : 0; f.vx = damp(f.vx, d ? dx / d * v : 0, 10, dt); f.vz = damp(f.vz, d ? dz / d * v : 0, 10, dt); f.vy = f.y < SEA - .1 ? damp(f.vy, 3, 6, dt) : f.vy - 27 * dt; if (this.t.ready(fl(f.x), fl(f.z))) this.move(f, dt); if ((f.wx || f.wz) && f.ground) f.vy = 10; }
    const sp = Math.hypot(f.vx, f.vz); f.yaw += angD(f.yaw, t && d < stop + 2 ? Math.atan2(dx, dz) : sp > .6 ? Math.atan2(f.vx, f.vz) : f.yaw) * (1 - Math.exp(-dt * 10)); f.st.speed = sp; f.st.air = !f.ground; if (this.st.t.ult === undefined) f.st.air = !f.ground;
    if (t && d < t.r + 1.7 + far && f.cd <= 0 && Math.abs(t.y - f.y) < 4) {
      f.cd = 1; if (!far) f.vy = 5; play('bite'); if (k === 'kottjon') { const m = this.mesh(propGeo.fjall(), f.x, f.y + .8, f.z); this.shots.push({ m, x: f.x, y: f.y + .9, z: f.z, vx: dx / d * 20, vy: (t.y + t.h / 2 - f.y - .9) / d * 20, vz: dz / d * 20, home: 5, t, life: 0, max: 1.2, seen: new Set(), pet: 1, pow: .4, col: '#a8743f' }); }
      else if (k === 'drake') { for (let i = 0; i < 12; i++) { const a = f.yaw + (rnd() - .5) * .8, v = 7 + rnd() * 6; if (this.pd.length < this.PN - 40) this.pd.push({ x: f.x + Math.sin(f.yaw) * .6, y: f.y + .9, z: f.z + Math.cos(f.yaw) * .6, vx: Math.sin(a) * v, vy: rnd() * 1.5, vz: Math.cos(a) * v, g: -1, l: 0, t: .4, s: .28, c: rnd() < .5 ? 0xff9a3c : 0xffe27a, e: 1, r: i }); } this.each(t.x, t.y, t.z, 2, e => { this.dmg(e, .38, { pet: 1, kb: 1 }); e.burn = 3; e.burnD = Math.max(e.burnD || 0, this.st.atk * .14); }); }
      else { this.dmg(t, k === 'skuggvarg' ? .6 : k === 'rav' ? .42 : .34, { pet: 1, kb: 1.4, stun: k === 'hornbagge' && rnd() < .4 ? .9 : 0 }); if (k === 'surrfia' && !t.dead) { t.giftN = Math.min(8, (t.giftN || 0) + 1); t.giftT = 4; t.giftD = Math.max(t.giftD || 0, this.st.atk * .05); } if (k === 'slemkub') t.chill = 2; if (k === 'skramlare') this.later(.3, () => !t.dead && this.dmg(t, .3, { pet: 1, kb: .6 })); }
    }
    if (f.lt <= 0) { f.lt = 5; if (k === 'skivling' && p.hp < this.st.hp && !p.dead) this.heal(Math.max(1, Math.round(this.st.hp * .03))); if (k === 'hona' && p.combat > 0) { this.dropC('mynt', f.x, f.y + .5, f.z, 2 + this.s.level); play('hona', .2); } }
  },
  // ---- riddjur och badkar ----
  toggleRide() {
    const s = this.s, p = this.p; if (this.riding) { this.dismount(); return; } if (p.dead || p.glide || p.climb || p.act) return; if (!p.wet && !s.hast) { play('no'); this.hud.toast('Du har inget riddjur än. Runporten sägs gömma ett.'); return; }
    if (this.bossNu()) { play('no'); this.hud.toast('Inte mitt framför en jätte.'); return; } this.riding = 1; p.combat = 0; play('yip'); this.burst(p.x, p.y + .5, p.z, 16, '#e8e2d0', 4);
  },
  dismount() { if (!this.riding) return; this.riding = 0; for (const m of [this.hm, this.kar]) if (m) (m.root || m).visible = false; this.a.p.torso.position.y = this.a.p.torso.userData.rest[1]; this.burst(this.p.x, this.p.y + .5, this.p.z, 8, '#e8e2d0', 3); },
  rideTick(dt) { // flyttar djuret under spelaren
    const p = this.p, s = this.s; if (!this.riding) { this.sits = 0; return; } const boat = p.wet; if (!boat && !s.hast) { this.dismount(); return; }
    if (!this.kar) { this.kar = this.mesh(propGeo.badkar(), 0, 0, 0); this.kar.scale.setScalar(1.15); } if (this.hk !== s.hast && s.hast) { if (this.hm) this.scene.remove(this.hm.root || this.hm); const R = RID[s.hast]; if (MODELS[s.hast]) { this.hm = MODELS[s.hast](); this.hm.root.scale.setScalar(R.sc); this.scene.add(this.hm.root); } else { this.hm = this.mesh(propGeo[s.hast](), 0, 0, 0); this.hm.scale.setScalar(R.sc); } this.hk = s.hast; this.hs = {}; }
    const sp = Math.hypot(p.vx, p.vz), y = p.y - p.lift, bob = boat ? Math.sin(this.time * 2.4) * .06 : 0; this.kar.visible = boat; if (this.hm) (this.hm.root || this.hm).visible = !boat;
    if (boat) { this.kar.position.set(p.x, SEA + .28 + bob, p.z); this.kar.rotation.set(bob * .5, p.yaw, bob); this.sits = SEA + .28 + bob + .35 - y; if (sp > 5 && rnd() < dt * 40) this.burst(p.x - Math.sin(p.yaw) * 1.4, SEA + .8, p.z - Math.cos(p.yaw) * 1.4, 1, '#e8f8ff', 2.4, { up: 2.4, w: 1 }); return; }
    const R = RID[s.hast]; this.sits = R.sits; if (this.hm.root) { this.hm.root.position.set(p.x, y, p.z); this.hm.root.rotation.y = p.yaw; this.hm.shade = this.a.shade; this.hs.speed = sp; this.hs.air = !p.ground; animate(this.hm, this.hs, dt); this.sits += Math.abs(Math.sin(this.hm.ph)) * .1 * Math.min(1, sp / 6); }
    else if (s.hast === 'snoboll') { this.rl = (this.rl || 0) + sp * dt * 1.2; this.hm.position.set(p.x, y + .8, p.z); this.hm.rotation.set(this.rl, p.yaw, 0, 'YXZ'); } else { this.hm.position.set(p.x, y + .7 + Math.sin(this.time * 3) * .08, p.z); this.hm.rotation.set(sp * .008, p.yaw, 0, 'YXZ'); this.sits += Math.sin(this.time * 3) * .08; if (rnd() < dt * 20) this.burst(p.x, y + .2, p.z, 1, '#b98aff', 1, { e: 1, g: -1, w: 1 }); }
  },
  giveRide(k) { const s = this.s; if (s.rid.includes(k)) return; s.rid.push(k); s.hast = k; this.hud.banner(RID[k].n + ' är din!', RID[k].txt); this.hud.toast('Tryck på hästskon för att rida. I vatten tar du badkaret.'); play('legend'); this.persist(); },
  // ---- snabbresor ----
  travel(i) { const r = this.rest[i], p = this.p, s = this.s; if (!r || p.dead) return; if (this.bossNu()) { this.hud.toast('Inte mitt i en jättestrid.'); return; } s.rest = i; this.flytta(r.x, r.z, r.y); },
  flytta(x, z, y) { const p = this.p; this.lamna(); this.dismount(); this.stall(x, z, y); this.camInit = 0; if (this.pet.on) { this.pet.x = p.x + 1; this.pet.z = p.z; this.pet.y = p.y; } this.lugna(); play('level'); this.persist(); },
};
