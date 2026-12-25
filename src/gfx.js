// Delat ljus och alla material. Färgerna räknas direkt i skärmens färgrymd för ett klart, målat uttryck.
import * as T from '../lib/three.js';
import { SUN_DIR } from './mesher.js';
import { SEA } from './world.js';
T.ColorManagement.enabled = false;

export const U = {
  uSun: { value: new T.Vector3(...SUN_DIR) }, uSunCol: { value: new T.Vector3(1, .95, .8) },
  uSky: { value: new T.Vector3() }, uGnd: { value: new T.Vector3() },
  uFogCol: { value: new T.Vector3() }, uFog: { value: new T.Vector2(120, 420) },
  uTime: { value: 0 }, uLamp: { value: new T.Vector4(0, 0, 0, 0) }, uNight: { value: 0 }, uDetail: { value: 1 }, uTorch: { value: new T.Vector3(1.15, .74, .4) }, uDyk: { value: 0 },
};
const COMMON = /* glsl */`
precision highp float;
uniform vec3 uSun,uSunCol,uSky,uGnd,uFogCol; uniform vec2 uFog; uniform float uTime,uNight,uDetail,uDyk; uniform vec4 uLamp; uniform vec3 uTorch;
const vec3 NS[8]=vec3[8](vec3(1,0,0),vec3(-1,0,0),vec3(0,1,0),vec3(0,-1,0),vec3(0,0,1),vec3(0,0,-1),vec3(0,1,0),vec3(0,1,0));
vec3 lit(vec3 n,float ao,float sky,float sun,vec3 wp){
  vec3 amb=mix(uGnd,uSky,n.y*.5+.5)*(.32+.68*sky)*ao;
  amb*=1.+.06*n.x-.07*n.z;
  vec3 l=amb+uSunCol*max(dot(n,uSun),0.)*sun*(.6+.4*ao);
  float d=distance(wp,uLamp.xyz); float k=max(0.,1.-d/15.); return l+vec3(1.,.72,.42)*k*k*uLamp.w*(.4+.6*max(0.,dot(n,normalize(uLamp.xyz-wp+vec3(0.,.01,0.)))));
}
float fogAt(float d){ float f=clamp((d-uFog.x)/(uFog.y-uFog.x),0.,1.); return f*f*(3.-2.*f); }
float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
`;
const mk = (o) => new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: { ...U, ...(o.uniforms || {}) }, vertexShader: o.vs, fragmentShader: o.fs, transparent: !!o.transparent, depthWrite: o.depthWrite !== false, depthTest: o.depthTest !== false, side: o.side ?? T.FrontSide, blending: o.blending ?? T.NormalBlending });

const TERRAIN_VS = far => /* glsl */`${COMMON}
in vec4 aPos; in vec4 aCol; ${far ? 'in float aExt; uniform float uMask;' : ''}
out vec3 vCol; out vec3 vL; out vec3 vP; out float vF; flat out vec3 vN; flat out float vSide;
void main(){
  float k=aPos.w; float n=mod(k,8.); float ao=mod(floor(k/8.),4.)/3.; float sky=floor(k/32.)/7.;
  float s=aCol.a*255.; vSide=step(127.5,s); s-=128.*vSide; float sun=clamp(s/126.,0.,1.);
  vec3 N=NS[int(n+.5)]; vN=N; vec3 p=aPos.xyz; vP=p;
  vec4 wp=modelMatrix*vec4(p,1.); vec4 mv=viewMatrix*wp;
  vCol=aCol.rgb;
  float grott=step(sky,.01); vL=n>5.5?vec3(1.15+.12*sin(uTime*2.+wp.y*2.)):lit(N,.42+.58*ao,sky,sun*(1.-grott),wp.xyz)+uTorch*(grott*sun*(.45+.55*ao)*(.94+.06*sin(uTime*7.+wp.x*.7+wp.z)));
  float deep=${SEA}.72-wp.y; if(deep>0.){ float q=clamp(deep/6.,0.,1.); vCol=mix(vCol,vec3(.16,.42,.62),(.35+.6*q)*(1.-.68*uDyk)); vCol*=1.-.62*(1.-uDyk)*smoothstep(4.6,11.,deep); vL*=1.+uDyk*(.16*sin(wp.x*1.3+uTime*1.4)*sin(wp.z*1.1-uTime*1.1)); vSide*=step(.5,uDyk); }
  vF=fogAt(length(mv.xyz));
  gl_Position=projectionMatrix*mv;
  ${far ? 'if(mod(floor(uMask/exp2(aExt)),2.)>.5) gl_Position=vec4(2.,2.,2.,0.);' : ''}
}`;
const TERRAIN_FS = far => /* glsl */`${COMMON}
in vec3 vCol; in vec3 vL; in vec3 vP; in float vF; flat in vec3 vN; flat in float vSide; out vec4 o;
void main(){
  vec3 c=vCol; vec3 q=vP-vN*.02; if(vN.y>.5) c*=.945+.075*mod(floor(q.y+.5),2.);
  ${far ? `if(vSide>.5) c=c;` : `
  float near=clamp(1.-vF*3.,0.,1.)*uDetail;
  vec3 px=floor(q*8.);
  if(vSide>.5){ float u=floor((vP.x+vP.z)*8.); float e=.3+.34*h31(vec3(u,floor(vP.y-.001),3.)); float f=1.-fract(vP.y-.0001); if(f>e) c=vec3(.62,.424,.267); else c*=f>e-.13?.86:.97; }
  float g=h31(px)-.5, b=h31(floor(q))-.5;
  c*=1.+(g*.085+b*.06)*near;`}
  vec3 col=c*vL; col=mix(col,uFogCol,vF); o=vec4(col,1.);
}`;
export const terrainMat = mk({ vs: TERRAIN_VS(false), fs: TERRAIN_FS(false) });
export const farMat = mk({ vs: TERRAIN_VS(true), fs: TERRAIN_FS(true), uniforms: { uMask: { value: 0 } } });

export const decorMat = mk({
  side: T.DoubleSide,
  vs: /* glsl */`${COMMON} uniform vec3 uHero; uniform float uDecorR; in vec4 aPos; in vec4 aCol; out vec3 vC; out float vF;
  void main(){ float n=mod(aPos.w,8.); float h=floor(aPos.w/8.)/16.; vec3 p=aPos.xyz/16.; vec4 wp=modelMatrix*vec4(p,1.);
    float d=distance(wp.xz,cameraPosition.xz); float s=clamp((uDecorR-d)/14.,0.,1.); wp.y-=h*(1.-s);
    float w=min(h,1.2); wp.x+=sin(uTime*1.7+wp.x*.6+wp.z*.4)*.09*w; wp.z+=cos(uTime*1.3+wp.z*.7)*.06*w;
    vec2 t=wp.xz-uHero.xz; float r=length(t); if(r<1.1&&abs(wp.y-uHero.y)<2.) wp.xz+=t/max(r,.05)*(1.1-r)*.6*w;
    vec3 N=NS[int(n+.5)]; vC=aCol.rgb*lit(normalize(N+vec3(0.,1.2,0.)),1.,.95,aCol.a*2.02,wp.xyz)*(N.y>.5?1.08:.97);
    vec4 mv=viewMatrix*wp; vF=fogAt(length(mv.xyz)); gl_Position=s<=0.?vec4(2.,2.,2.,0.):projectionMatrix*mv; }`,
  fs: /* glsl */`${COMMON} in vec3 vC; in float vF; out vec4 o; void main(){ o=vec4(mix(vC,uFogCol,vF),1.); }`,
  uniforms: { uHero: { value: new T.Vector3() }, uDecorR: { value: 70 } },
});

export const waterMat = mk({
  transparent: true, depthWrite: false, side: T.DoubleSide,
  vs: /* glsl */`${COMMON} out vec3 vW; void main(){ vec4 wp=modelMatrix*vec4(position,1.); vW=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp; }`,
  fs: /* glsl */`${COMMON} in vec3 vW; out vec4 o;
  void main(){ float d=distance(vW,cameraPosition); vec2 c=floor(vW.xz*2.); vec3 V=normalize(cameraPosition-vW); if(V.y<0.){ float w=sin(c.x*.55+uTime*1.1)+sin(c.y*.62-uTime*.9)+sin((c.x+c.y)*.31+uTime*.7); vec3 k=mix(uFogCol*1.5,vec3(.62,.9,1.)*(uSky*.5+uSunCol*.45),clamp(w*.16+.42,0.,1.)); o=vec4(mix(k,uFogCol,fogAt(d)),.82); return; }
    float a=sin(c.x*.55+uTime*1.1)+sin(c.y*.62-uTime*.9)+sin((c.x+c.y)*.31+uTime*.7);
    float s=h31(vec3(c,floor(uTime*1.6+h31(vec3(c,1.))*4.)));
    vec3 day=uSky*.55+uSunCol*.35; vec3 col=mix(vec3(.2,.56,.83),vec3(.34,.7,.9),clamp(a*.2+.45,0.,1.))*day;
    float near=clamp(1.-d/90.,0.,1.); col+=uSunCol*step(.965,s)*.3*near; float fr=pow(1.-max(V.y,0.),3.); col=mix(col,uFogCol*1.02,fr*.55);
    o=vec4(mix(col,uFogCol,fogAt(d)),mix(.66,.93,fr)); }`,
});

// Himlen: tonad, med en fyrkantig sol och fyrkantiga stjärnor
export const skyMat = mk({
  depthWrite: false, depthTest: false,
  uniforms: { uInv: { value: new T.Matrix4() }, uTop: { value: new T.Vector3() }, uOrb: { value: new T.Vector3() }, uOrbCol: { value: new T.Vector3() } },
  vs: /* glsl */`${COMMON} uniform mat4 uInv; out vec3 vD; void main(){ vec4 a=uInv*vec4(position.xy,1.,1.); vec4 b=uInv*vec4(position.xy,-1.,1.); vD=a.xyz/a.w-b.xyz/b.w; gl_Position=vec4(position.xy,1.,1.); }`,
  fs: /* glsl */`${COMMON} uniform vec3 uTop,uOrb,uOrbCol; in vec3 vD; out vec4 o;
  void main(){ vec3 d=normalize(vD); float h=max(d.y,0.); vec3 c=mix(uFogCol,uTop,pow(clamp(h*1.5,0.,1.),.62));
    vec3 r=normalize(cross(vec3(0.,1.,0.),uOrb)),u=cross(uOrb,r); float k=dot(d,uOrb); vec2 q=vec2(dot(d,r),dot(d,u)); float m=max(abs(q.x),abs(q.y));
    if(k>0.){ c+=uOrbCol*.32*pow(max(0.,1.-m*2.2),3.); if(m<.062) c=mix(uOrbCol,vec3(1.),m<.046?.55:.15); }
    if(uNight>.02&&d.y>0.){ vec3 s=floor(d*90.); float t=h31(s); if(t>.985) c+=vec3(.8,.85,1.)*uNight*fract(t*331.)*clamp(d.y*4.,0.,1.); }
    o=vec4(c,1.); }`,
});

// Figurer, vapen och föremål
export const modelU = { uShade: { value: 1 }, uFlash: { value: 0 }, uTint: { value: new T.Vector4(1, 1, 1, 0) }, uAlpha: { value: 1 } };
const MODEL_VS = /* glsl */`${COMMON} uniform float uShade,uFlash; uniform vec4 uTint; in vec4 color; out vec3 vC; out float vF;
  void main(){ vec4 wp=modelMatrix*vec4(position,1.); vec3 N=normalize(mat3(modelMatrix)*normal);
    float e=step(.99,1.-color.a); vec3 l=lit(N,.45+.55*color.a,.94,uShade,wp.xyz); l=mix(l*1.03,vec3(1.25),e);
    vC=mix(color.rgb*l,uTint.rgb,uTint.a*.75); vC=mix(vC,vec3(1.25,1.2,1.15),uFlash); vec4 mv=viewMatrix*wp; vF=fogAt(length(mv.xyz)); gl_Position=projectionMatrix*mv; }`;
export const modelMat = mk({ uniforms: modelU, vs: MODEL_VS, fs: /* glsl */`${COMMON} in vec3 vC; in float vF; out vec4 o; void main(){ o=vec4(mix(vC,uFogCol,vF),1.); }` });
// Samma sak, men alla kroppsdelar i ett nät: varje hörn vet vilken del det hör till
export const DELAR = 14; const BEN_VS = MODEL_VS.replace('in vec4 color;', `in vec4 color; in float del; uniform mat4 uB[${DELAR}];`).replace('void main(){', 'void main(){ mat4 mm=uB[int(del+.5)];').replaceAll('modelMatrix', 'mm');
export const benU = { ...modelU, uB: { value: new Float32Array(16 * DELAR) } };
export const benMat = mk({ uniforms: benU, vs: BEN_VS, fs: /* glsl */`${COMMON} in vec3 vC; in float vF; out vec4 o; void main(){ o=vec4(mix(vC,uFogCol,vF),1.); }` });
export const ghostMat = mk({ uniforms: modelU, transparent: true, vs: MODEL_VS, fs: /* glsl */`${COMMON} uniform float uAlpha; in vec3 vC; in float vF; out vec4 o; void main(){ o=vec4(mix(vC,uFogCol,vF),uAlpha); }` });

// Moln
export const cloudMat = mk({
  vs: /* glsl */`${COMMON} out vec3 vC; out float vF; void main(){ vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.); vec3 N=normal;
    vC=(uSky*.62+vec3(.2))*(.86+.14*N.y)+uSunCol*max(dot(N,uSun),0.)*.42; float d=length((viewMatrix*wp).xyz); vF=clamp((d-200.)/620.,0.,1.); gl_Position=projectionMatrix*viewMatrix*wp; }`,
  fs: /* glsl */`${COMMON} in vec3 vC; in float vF; out vec4 o; void main(){ o=vec4(mix(vC,uFogCol*1.03,vF*vF),1.); }`,
});

// Gnistor och klossbitar
export const partMat = mk({
  vs: /* glsl */`${COMMON} in vec4 iCol; out vec4 vC; void main(){ vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.); vec3 N=normal; vC=vec4(iCol.rgb*mix(lit(N,1.,1.,1.,wp.xyz),vec3(1.15),iCol.a),1.); gl_Position=projectionMatrix*viewMatrix*wp; }`,
  fs: /* glsl */`precision highp float; in vec4 vC; out vec4 o; void main(){ o=vec4(vC.rgb,1.); }`,
});
// Gnistorna räknas fram av grafikkortet: start, fart, tyngd och tid läggs in en gång, sedan sköter de sig själva
export const gnistMat = mk({
  uniforms: { uPT: { value: 0 } },
  vs: /* glsl */`${COMMON} uniform float uPT; in vec4 iA,iB,iC,iD; out vec3 vC; void main(){ float l=uPT-iA.w; if(l<0.||l>iC.x){ vC=vec3(0.); gl_Position=vec4(2.,2.,2.,1.); return; }
    vec3 p=iA.xyz+iB.xyz*l; p.y-=.5*iB.w*l*l;
    if(iB.w>2.&&p.y<iC.w){ float g=iB.w,t=(iB.y+sqrt(max(0.,iB.y*iB.y+2.*g*max(0.,iA.y-iC.w))))/g,v=max(0.,g*t-iB.y)*.35,u=min(l-t,2.*v/g); p.xz=iA.xz+iB.xz*(t+u*.6); p.y=iC.w+max(0.,v*u-.5*g*u*u); }
    float s=iC.y*min(1.,(1.-l/iC.x)*2.2),a=iC.z+l*5.,b=iC.z*2.+l*4.,ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b); vec3 q=position*s; q=vec3(q.x*cb+q.z*sb,q.y,q.z*cb-q.x*sb); q=vec3(q.x,q.y*ca-q.z*sa,q.y*sa+q.z*ca); p+=q;
    vC=iD.rgb*mix(lit(normal,1.,1.,1.,p),vec3(1.15),iD.w); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  fs: /* glsl */`precision highp float; in vec3 vC; out vec4 o; void main(){ o=vec4(vC,1.); }`,
});
// Text och mätare ute i världen, i bildpunkter kring en punkt
export const skriftMat = mk({
  transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide,
  uniforms: { uAt: { value: null }, uRes: { value: new T.Vector2(1, 1) } },
  vs: /* glsl */`precision highp float; uniform vec2 uRes; in vec4 iP,iR,iU,iK; out vec2 vU; out vec4 vC; void main(){ vec4 c=projectionMatrix*viewMatrix*vec4(iP.xyz,1.); if(c.w<.2){ gl_Position=vec4(2.,2.,2.,1.); return; }
    vec2 q=floor(c.xy/c.w*.5*uRes+.5)+iR.xy+position.xy*iR.zw; vU=mix(iU.xy,iU.zw,position.xy); vC=vec4(iK.rgb,iP.w); gl_Position=vec4(q/uRes*2.,0.,1.); }`,
  fs: /* glsl */`precision highp float; uniform sampler2D uAt; in vec2 vU; in vec4 vC; out vec4 o; void main(){ vec4 t=texture(uAt,vU); if(t.g<.03) discard; o=vec4(mix(vec3(.114,.125,.157),vC.rgb,smoothstep(.25,.75,t.r)),smoothstep(.2,.7,t.g)*vC.a); }`,
});
// Mjuk rund skugga under figurer
export const blobMat = mk({
  transparent: true, depthWrite: false,
  vs: /* glsl */`${COMMON} out vec2 vU; out float vA; void main(){ vU=uv*2.-1.; vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.); vA=instanceMatrix[1][1]; vec4 mv=viewMatrix*wp; mv.xyz*=.994; gl_Position=projectionMatrix*mv; }`,
  fs: /* glsl */`precision highp float; in vec2 vU; in float vA; out vec4 o; void main(){ float d=max(0.,1.-dot(vU,vU)); o=vec4(.05,.08,.14,d*vA*.62); }`,
});
// Varningsmärken på marken: ring (form 0), gata (form 1), kon (form 2)
export const tellMat = mk({
  transparent: true, depthWrite: false, depthTest: false,
  uniforms: { uFill: { value: 0 }, uForm: { value: 0 }, uTCol: { value: new T.Vector3(1, .3, .2) }, uTA: { value: 1 } },
  vs: /* glsl */`${COMMON} out vec2 vU; void main(){ vU=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fs: /* glsl */`precision highp float; uniform float uFill,uForm,uTA; uniform vec3 uTCol; in vec2 vU; out vec4 o;
  void main(){ vec2 q=floor(vU*40.)/40.; float a;
    if(uForm<.5){ float d=length(q); if(d>1.) discard; a=.2+(d<uFill?.26:0.)+(d>.93?.6:0.); }
    else if(uForm<1.5){ float d=max(abs(q.x),abs(q.y)); a=.2+((q.y*.5+.5)<uFill?.26:0.)+(abs(q.x)>.86?.55:0.); }
    else { float d=length(q); if(d>1.||q.y<abs(q.x)*.9) discard; a=.2+(d<uFill?.26:0.)+(d>.93?.6:0.); }
    o=vec4(uTCol,a*uTA); }`,
});
// Krafternas märken: 0 våg, 1 virvel, 2 pöl, 3 hugg, 4 eld, 5 isblomma, 6 blixtljus
export const fxMat = mk({
  transparent: true, depthWrite: false, side: T.DoubleSide,
  uniforms: { uForm: { value: 0 }, uT: { value: 0 }, uFA: { value: 1 }, uArc: { value: 1.2 }, uDir: { value: 1 }, uFCol: { value: new T.Vector3(1, 1, 1) } },
  vs: /* glsl */`${COMMON} out vec2 vU; void main(){ vU=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fs: /* glsl */`${COMMON} uniform float uForm,uT,uFA,uArc,uDir; uniform vec3 uFCol; in vec2 vU; out vec4 o;
  void main(){ float px=uForm>2.5&&uForm<3.5?34.:20.; vec2 q=(floor(vU*px)+.5)/px; float d=length(q),a=0.,g=atan(q.x*uDir,-q.y); vec3 c=uFCol; float inn=min(1.,min(uT*9.,(1.-uT)*7.));
    if(uForm<.5){ float r=mix(.12,1.,1.-pow(1.-uT,2.4)),w=.34*(1.-uT)+.05; if(d>r) discard; a=(smoothstep(r-w,r,d)*.95+.1)*(1.-uT); c=mix(uFCol,vec3(1.),smoothstep(r-.09,r,d)*.6); }
    else if(uForm<1.5){ if(d>1.) discard; float s=sin(g*3.+d*10.+uTime*10.); a=max(1.-smoothstep(.2,.75,d),step(.2,s)*(1.-d)); c=mix(vec3(.03,.01,.08),uFCol,step(.2,s)*smoothstep(.22,.5,d)); c=mix(c,vec3(1.),step(.93,s)*step(.4,d)*.6); a*=inn; }
    else if(uForm<2.5){ float n=.8+.1*sin(g*5.+2.)+.07*sin(g*8.-1.); if(d>n) discard; float b=step(.9,h31(vec3(floor(vU*10.),floor(uTime*2.6)))); a=(.66+b*.3)*inn; c=uFCol*(d>n-.14?.55:.82)*(b>.5?1.55:1.); }
    else if(uForm<3.5){ if(abs(g)>uArc||d>1.||d<.44) discard; float s=g/uArc*.5+.5,e=uT*1.7-s; if(e<0.) discard; float k=(d-.44)/.56; a=smoothstep(0.,.6,k)*exp(-e*2.7)*smoothstep(0.,.12,s)*(1.-uT*uT); c=mix(uFCol,vec3(1.),smoothstep(.72,.9,k)*.75); }
    else if(uForm<4.5){ float n=h31(vec3(floor(vU*10.),floor(uTime*8.))); if(d>.7+n*.3) discard; a=(.35+n*.6)*inn*(1.1-d*.6); c=mix(uFCol*.9,vec3(1.,.93,.5),step(.55,n)*(1.-d)); }
    else if(uForm<5.5){ float s=abs(fract(g/1.0472+.5)-.5)*1.0472,r=min(1.,uT*6.); if(d>r) discard; a=max(step(s*d,.1*(1.15-d))*.95,.36*(1.-d*.5))*min(1.,(1.-uT)*3.); c=mix(uFCol,vec3(1.),step(s*d,.05*(1.1-d))*.8); }
    else { if(d>1.) discard; a=(1.-d)*(1.-d)*(1.-uT)*1.3; }
    if(a<.02) discard; o=vec4(c,min(1.,a)*uFA); }`,
});
// Spåret efter ett blad: u är hur gammal biten är, v går från fäste till spets
export const svepMat = mk({
  transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
  uniforms: { uFCol: { value: new T.Vector3(1, 1, 1) }, uFA: { value: 1 } },
  vs: /* glsl */`${COMMON} out vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fs: /* glsl */`${COMMON} uniform vec3 uFCol; uniform float uFA; in vec2 vU; out vec4 o;
  void main(){ float v=(floor(vU.y*7.)+.5)/7.,u=vU.x,k=smoothstep(.02,.75,v)*(1.-u)*(1.-u*.6); float h=step(.8,v)*(1.-u); vec3 c=mix(uFCol,vec3(1.),h*.85); float a=(k*.8+h*.35)*uFA; if(a<.02) discard; o=vec4(c,min(1.,a)); }`,
});
// Ljuspelare vid byten, varmluft och vattenfall
export const beamMat = mk({
  transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
  uniforms: { uBCol: { value: new T.Vector3(1, .8, .3) }, uBMode: { value: 0 }, uBA: { value: 1 }, uBF: { value: 1 } },
  vs: /* glsl */`${COMMON} out vec2 vU; out float vF; void main(){ vU=uv; vec4 mv=modelViewMatrix*vec4(position,1.); vF=fogAt(length(mv.xyz)); gl_Position=projectionMatrix*mv; }`,
  fs: /* glsl */`${COMMON} uniform vec3 uBCol; uniform float uBMode,uBA,uBF; in vec2 vU; in float vF; out vec4 o;
  void main(){ float a; if(uBMode<.5){ a=pow(1.-vU.y,1.6)*.6; } else { vec2 c=floor(vec2(vU.x*28.,vU.y*46.-uTime*7.)); float r=h31(vec3(c.x,floor((c.y+h31(vec3(c.x,2.,1.))*40.)/5.),4.)); a=step(.82,r)*.34*smoothstep(0.,.08,vU.y)*smoothstep(1.,.7,vU.y)+.035; } o=vec4(uBCol*a*uBA*(1.-vF*uBF),1.); }`,
});
// Ljusväggar, plattor och sköldar i tvillinggrottorna: 0 vägg, 1 platta, 2 sköld, 3 skenet över en platta
export const glodMat = mk({
  transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
  uniforms: { uGC: { value: new T.Vector3(1, 1, 1) }, uGA: { value: 1 }, uGM: { value: 0 } },
  vs: /* glsl */`${COMMON} out vec2 vU; out float vF; void main(){ vU=uv; vec4 mv=modelViewMatrix*vec4(position,1.); vF=fogAt(length(mv.xyz)); gl_Position=projectionMatrix*mv; }`,
  fs: /* glsl */`${COMMON} uniform vec3 uGC; uniform float uGA,uGM; in vec2 vU; in float vF; out vec4 o;
  void main(){ float a,k=max(abs(vU.x-.5),abs(vU.y-.5))*2.; if(uGM<.5){ vec2 c=floor(vU*vec2(39.,21.)); float r=h31(vec3(c.x,floor(c.y-uTime*(3.+4.*h31(vec3(c.x,1.,1.)))),2.)); a=.26+.34*step(.62,r)+.4*smoothstep(.16,0.,vU.y); } else if(uGM<1.5) a=.3+.6*step(.8,k); else if(uGM>2.5){ vec2 c=floor(vU*vec2(9.,14.)); a=.75*pow(1.-vU.y,1.6)*step(.35,h31(vec3(c.x,floor(c.y-uTime*(4.+3.*h31(vec3(c.x,2.,1.)))),3.))); } else { vec2 c=floor(vU*9.); a=.07+.45*step(.88,k)+.16*step(.8,h31(vec3(c,floor(uTime*4.)))); } o=vec4(uGC*a*uGA*(1.-vF),1.); }`,
});
export const fallMat = mk({
  transparent: true, side: T.DoubleSide,
  vs: /* glsl */`${COMMON} out vec2 vU; out float vF; out vec3 vL; void main(){ vU=uv; vec4 wp=modelMatrix*vec4(position,1.); vL=lit(vec3(0.,.6,.8),1.,1.,.8,wp.xyz); vec4 mv=viewMatrix*wp; vF=fogAt(length(mv.xyz)); gl_Position=projectionMatrix*mv; }`,
  fs: /* glsl */`${COMMON} in vec2 vU; in float vF; in vec3 vL; out vec4 o; void main(){ vec2 c=floor(vec2(vU.x*12.,vU.y*34.+uTime*13.)); float r=h31(vec3(c.x,floor(c.y/4.+h31(vec3(c.x,1.,1.))*9.),2.)); vec3 k=mix(vec3(.3,.66,.9),vec3(.86,.96,1.),step(.6,r)*.7+step(vU.y,.08)*.4); o=vec4(mix(k*vL,uFogCol,vF),.88); }`,
});

// Dygnets färger. t: 0–1, 0,5 = mitt på dagen
const K = [ // tid, solljus, himmelsljus, markljus, dis, himmel, natt
  [0, [.22, .28, .5], [.3, .36, .6], [.16, .18, .32], [.12, .17, .34], [.03, .05, .16], 1],
  [.2, [.22, .28, .5], [.3, .36, .6], [.16, .18, .32], [.14, .19, .37], [.04, .06, .18], 1],
  [.27, [.86, .52, .36], [.5, .5, .66], [.34, .28, .34], [.98, .68, .52], [.34, .42, .74], .25],
  [.36, [.92, .82, .62], [.62, .7, .8], [.42, .4, .38], [.76, .87, .96], [.3, .58, .9], 0],
  [.5, [.86, .82, .7], [.64, .72, .82], [.44, .43, .4], [.72, .87, .97], [.27, .57, .91], 0],
  [.64, [.92, .8, .58], [.62, .68, .78], [.43, .4, .37], [.78, .87, .94], [.29, .56, .89], 0],
  [.73, [.96, .5, .3], [.52, .48, .62], [.36, .27, .32], [1, .62, .44], [.38, .38, .7], .2],
  [.8, [.24, .28, .5], [.32, .37, .6], [.17, .18, .32], [.16, .2, .4], [.05, .07, .2], 1],
  [1, [.22, .28, .5], [.3, .36, .6], [.16, .18, .32], [.12, .17, .34], [.03, .05, .16], 1],
];
// Hårdare världar har egen färg på himmel, dis och sol: [himmel, dis, sol, hur mycket]
const VT = [null, null, [[.95, .5, .42], [1, .74, .58], [1.16, .9, .7], .5], [[.12, .7, .66], [.5, .92, .8], [.76, 1, 1.02], .6], [[.2, .1, .42], [.42, .32, .64], [.62, .52, 1], .8], [[.86, .2, .2], [.98, .5, .38], [1.2, .68, .56], .62], [[.84, .66, .1], [1, .88, .46], [1.22, 1.02, .52], .6]]; let vt = null;
export const setVarld = w => { vt = w > 1 ? VT[2 + (w - 2) % 5] : null; };
export function setTime(t) {
  let i = 0; while (i < K.length - 2 && K[i + 1][0] <= t) i++;
  const a = K[i], b = K[i + 1], f = (t - a[0]) / (b[0] - a[0]), m = (u, k) => u.value.set(a[k][0] + (b[k][0] - a[k][0]) * f, a[k][1] + (b[k][1] - a[k][1]) * f, a[k][2] + (b[k][2] - a[k][2]) * f);
  m(U.uSunCol, 1); m(U.uSky, 2); m(U.uGnd, 3); m(U.uFogCol, 4); m(skyMat.uniforms.uTop, 5);
  const n = U.uNight.value = a[6] + (b[6] - a[6]) * f;
  if (vt) { const k = vt[3] * (1 - n * .55), l = 1 - n * .8, z = (u, c, q, s) => { const v = u.value; v.set(v.x + (c[0] * s - v.x) * q, v.y + (c[1] * s - v.y) * q, v.z + (c[2] * s - v.z) * q); }; z(skyMat.uniforms.uTop, vt[0], k, l); z(U.uFogCol, vt[1], k, l); for (const [u, h] of [[U.uSunCol, 1], [U.uSky, .7], [U.uGnd, .7]]) { const v = u.value, c = vt[2], m = i => 1 + (c[i] - 1) * h * (1 - n * .5); v.set(v.x * m(0), v.y * m(1), v.z * m(2)); } }
  // Solskivan rör sig, men ljusets riktning ligger still eftersom skuggorna är inbakade
  const day = t > .22 && t < .78, h = day ? (t - .22) / .56 : ((t + (t < .5 ? 1 : 0)) - .78) / .44, an = h * Math.PI;
  skyMat.uniforms.uOrb.value.set(Math.cos(an) * .9, Math.sin(an) * .8 + .06, .42).normalize();
  skyMat.uniforms.uOrbCol.value.set(...(day ? [1, .9, .62] : [.8, .86, 1]));
  return n;
}
