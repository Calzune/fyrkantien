// Vädret: regn, snö, sand, löv, sporer och eldflugor. Allt i en enda ritning; kortet räknar ut var varje flinga är.
import * as T from '../lib/three.js';
import { U } from './gfx.js';
import { play } from './audio.js';
const rnd = Math.random, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
// n antal, s storlek [bredd, höjd], v fart, g gung, f färg, l lyser själv, gr hur grått det blir, dis hur mycket kortare man ser
const V = {
  regn: { n: 620, s: [.045, 1.05], v: [2, -27, 1], g: 0, f: [.8, .9, 1], a: .62, gr: .55, dis: .45 }, sno: { n: 460, s: [.13, .13], v: [.8, -2.2, .5], g: .8, f: [1, 1, 1], a: .95, gr: .12, dis: .15 }, storm: { n: 900, s: [.17, .17], v: [13, -6, 5], g: .7, f: [1, 1, 1], a: .95, gr: .5, dis: .68 },
  sand: { n: 800, s: [.44, .06], v: [19, -.8, 6], g: .6, f: [.95, .78, .5], a: .6, gr: .2, dis: .6, dc: [.86, .7, .47] }, lov: { n: 60, s: [.2, .13], v: [2.2, -1.5, 1], g: 1.5, f: [.52, .74, .3], a: 1, gr: 0, dis: 0 }, guld: { n: 76, s: [.2, .13], v: [2.6, -1.3, 1.2], g: 1.6, f: [.96, .66, .2], a: 1, gr: 0, dis: 0 },
  sporer: { n: 190, s: [.11, .11], v: [.3, .55, .2], g: 1.2, f: [.72, .95, .6], a: .85, gr: 0, dis: .08, l: 1 }, eldflugor: { n: 130, s: [.13, .13], v: [.1, .06, .1], g: 2.4, f: [1, .95, .4], a: 1, gr: 0, dis: 0, l: 2, lag: 1 },
};
const VAL = [['lov', 'lov', 'lov', 'regn', null], ['guld', 'guld', 'guld', 'sand', null], ['sno', 'sno', 'storm', 'sno'], ['sand', null, null, 'sand', null], ['sporer', 'sporer', 'regn', 'sporer']];
export class Vader {
  constructor(scene) {
    const N = 900, g = new T.InstancedBufferGeometry(), b = new T.BoxGeometry(1, 1, 1); g.index = b.index; g.setAttribute('position', b.attributes.position); const s = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) s[i] = rnd(); g.setAttribute('aS', new T.InstancedBufferAttribute(s, 4)); g.instanceCount = 0;
    this.u = { uT: { value: 0 }, uP: { value: new T.Vector3() }, uB: { value: new T.Vector3(34, 26, 34) }, uV: { value: new T.Vector3() }, uSz: { value: new T.Vector2(.1, .1) }, uG: { value: 0 }, uC: { value: new T.Vector3(1, 1, 1) }, uA: { value: 0 }, uL: { value: 0 }, uSky: U.uSky, uSunCol: U.uSunCol, uFar: { value: new T.Vector3() } };
    const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, transparent: true, depthWrite: false, uniforms: this.u, vertexShader: `in vec4 aS; uniform float uT,uG; uniform vec3 uP,uB,uV,uFar; uniform vec2 uSz; out float vA; out float vL; void main(){ vec3 q=aS.xyz*uB+uFar*(.75+aS.w*.5); q.x+=sin(uT*(.7+aS.w)+aS.x*40.)*uG; q.z+=cos(uT*(.6+aS.w)+aS.z*40.)*uG; q.y+=sin(uT*(.5+aS.x)+aS.w*30.)*uG*.4; vec3 r=mod(q-uP,uB)-uB*.5; float d=length(r/(uB*.5)); vA=smoothstep(1.,.75,d)*smoothstep(.02,.12,d); vL=.55+.45*sin(uT*(1.5+aS.w*2.)+aS.x*60.); vec3 up=normalize(uV+vec3(1e-4)); vec3 p=position*vec3(uSz.x,uSz.y,uSz.x); if(abs(uSz.x-uSz.y)>.2&&uSz.y>uSz.x){ vec3 a=normalize(cross(up,vec3(0.,0.,1.))),c=cross(a,up); p=a*p.x+up*p.y+c*p.z; } else { float k=uT*(1.+aS.w*2.)*uG+aS.x*6.; float s=sin(k),c=cos(k); p.xy=mat2(c,-s,s,c)*p.xy; p.xz=mat2(c,-s,s,c)*p.xz; } gl_Position=projectionMatrix*viewMatrix*vec4(uP+r+p,1.); }`, fragmentShader: `precision mediump float; in float vA; in float vL; uniform vec3 uC,uSky,uSunCol; uniform float uA,uL; out vec4 o; void main(){ vec3 c=uL>.5?uC*(uL>1.5?.3+vL:.8):uC*min(vec3(1.),uSky*.75+uSunCol*.55); o=vec4(c,vA*uA*(uL>1.5?vL:1.)); }` });
    this.m = new T.Mesh(g, m); this.m.frustumCulled = false; this.m.renderOrder = 7; this.m.visible = false; scene.add(this.m); this.k = null; this.st = 0; this.t = 60; this.gr = 0; this.dis = 0; this.dc = new T.Vector3(.5, .5, .5); this.blixt = 0; this.full = 1;
  }
  valj(g) { const p = g.p, L = VAL[g.t.world.domBiome(p.x, p.z)]; let k = L[rnd() * L.length | 0]; if (g.natt > .6 && (k === 'lov' || k === 'guld' || !k)) k = 'eldflugor'; this.vill = k; this.t = k === 'regn' || k === 'storm' ? 60 + rnd() * 60 : 80 + rnd() * 110; }
  tick(g, dt, cam) {
    const p = g.p, b = g.t.world.domBiome(p.x, p.z); this.t -= dt; const ny = b !== this.b || (g.natt > .6) !== this.n; if (ny && this.k !== 'regn' || this.t <= 0) { this.b = b; this.n = g.natt > .6; this.valj(g); } this.b = b;
    this.rt = (this.rt || 0) - dt; if (this.rt <= 0) { this.rt = .3; this.tak = g.cave > .05 || g.roof({ x: cam.position.x, y: cam.position.y - 1.5, z: cam.position.z }) && g.roof(p) ? 0 : 1; }
    if (this.k !== this.vill) { this.st = Math.max(0, this.st - dt * .5); if (this.st <= 0) { this.k = this.vill; const q = V[this.k]; if (q) { const u = this.u; u.uSz.value.set(...q.s); u.uV.value.set(...q.v).normalize(); u.uG.value = q.g; u.uC.value.set(...q.f); u.uL.value = q.l || 0; u.uB.value.set(q.lag ? 30 : 26, q.lag ? 8 : 20, q.lag ? 30 : 26); this.m.geometry.instanceCount = Math.round(q.n * this.full); } } } else this.st = Math.min(1, this.st + dt * .3);
    const q = V[this.k]; this.sy = damp(this.sy || 0, this.tak * (q ? 1 : 0), 5, dt); this.m.visible = !!q && this.st * this.sy > .01; if (!q) { this.gr = damp(this.gr, 0, 1, dt); this.dis = damp(this.dis, 0, 1, dt); return; }
    const u = this.u, F = u.uFar.value; u.uT.value = (u.uT.value + dt) % 9000; F.x += q.v[0] * dt; F.y += q.v[1] * dt; F.z += q.v[2] * dt; u.uP.value.copy(cam.position); if (q.lag) u.uP.value.y = p.y + 1.5; u.uA.value = q.a * this.st * this.sy; this.gr = q.gr * this.st; this.dis = q.dis * this.st; const c = q.dc || [.62, .68, .76]; this.dc.set(...c);
    if (this.k === 'regn' && this.st > .8) { this.bt = (this.bt ?? 12) - dt; if (this.bt <= 0) { this.bt = 9 + rnd() * 22; this.blixt = 1; setTimeout(() => play('aska', 1), 500 + rnd() * 1600); } } this.blixt = Math.max(0, this.blixt - dt * 3.2);
  }
}
