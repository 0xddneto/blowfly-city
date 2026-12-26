// Renderizador: material único, luz falsa por mapa, tinta, bloom e acabamento de filme.
import * as THREE from 'three';
import { buildTextures } from './tex.js';
export const W = 128;                                           // lado dos mapas de luz e de veneno, em unidades
export const LW = 192;                                          // lado do mapa de distância até a costa
export const U = {
  uTex: { value: null }, uT: { value: 0 }, uGlow: { value: null }, uHgt: { value: null }, uGlowK: { value: 1 }, uNight: { value: 0 },
  uTox: { value: null }, uLand: { value: null }, uSea: { value: new THREE.Vector3(.38, 1.1, .04) },
  uFogC: { value: new THREE.Color('#2f5a66') }, uFogR: { value: new THREE.Vector3(46, 178, 0) }, uRim: { value: new THREE.Color('#7affd0') }, uCam: { value: new THREE.Vector3() },
};
export const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.28+vn(p*4.3+3.)*.17;}`;
export const FOG = `
vec3 cityFog(vec3 c,vec3 w){float r=length(w.xz);float f=smoothstep(uFogR.x,uFogR.y,r);f=max(f*.96,smoothstep(1.,-5.,w.y)*.35*smoothstep(40.,60.,r));if(uFogR.z>.01)f=max(f,uFogR.z*smoothstep(11.,34.,distance(w,cameraPosition)));return mix(c,uFogC,f);}`;
const FOGU = 'uniform vec3 uFogC;uniform vec3 uFogR;';

export function cityMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, metalness: 0, roughness: 1 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 aMat;varying vec4 vMat;varying vec2 vTx;varying vec3 vWP;uniform float uT;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vMat=aMat;vTx=uv;
if(aMat.w>0.){vec3 o=(modelMatrix*vec4(0,0,0,1)).xyz;float a=aMat.w*max(position.y,.15);float ph=o.x*.7+o.z*.9+position.y*.8;transformed.x+=sin(uT*1.7+ph)*a*.09;transformed.z+=cos(uT*1.3+ph*1.3)*a*.09;}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
vec4 wp4=vec4(transformed,1.);
#ifdef USE_INSTANCING
wp4=instanceMatrix*wp4;
#endif
vWP=(modelMatrix*wp4).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
precision highp sampler2DArray;
varying vec4 vMat;varying vec2 vTx;varying vec3 vWP;uniform sampler2DArray uTex;uniform sampler2D uGlow,uHgt;uniform float uT,uGlowK,uNight;uniform vec3 uRim;${FOGU}${NOISE}${FOG}`)
      .replace('#include <map_fragment>', `
int ly=int(vMat.x+.5);vec4 tx=texture(uTex,vec3(vTx,float(ly)));float em=vMat.y;
if(tx.a<.5)discard;
if(ly==8){float a=fbm(vec2(vWP.x+vWP.z,vWP.y*1.4+uT*.35)*1.7+vWP.xz*.6);float b=smoothstep(.5,.56,a)-smoothstep(.62,.68,a)*.7;diffuseColor.rgb*=.55+.8*b+.3*a;em*=.6+b*.9;}
else diffuseColor.rgb*=tx.rgb;
if(ly==10)em*=mix(.55,1.5,uNight)*(.8+.2*step(.2,h21(floor(vWP.xz*.7)+floor(uT*.25))));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vMat.z;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=ly==2?.25:0.;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(ly==16)normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*em;')
      .replace('#include <opaque_fragment>', `
vec3 gl=texture2D(uGlow,vWP.xz/${W}.+.5).rgb;
outgoingLight+=gl*gl*(diffuseColor.rgb+.04)*exp(-max(vWP.y-texture2D(uHgt,vWP.xz/100.+.5).r*255.,0.)*.42)*uGlowK;
float fr=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.);
outgoingLight+=uRim*fr*(diffuseColor.rgb*.6+.03)*(ly==8||ly==14?1.6:.55)*smoothstep(-.2,.6,normal.y+.3);
outgoingLight=min(cityFog(outgoingLight,vWP),vec3(14.));
#include <opaque_fragment>`);
  };
  return m;
}
// Gosma líquida: córregos, quedas e mar usam o mesmo shader. A cor vem do veneno de cada tile (aC) ou do mar (uSea).
export function slimeMaterial(sea = false) {
  return new THREE.ShaderMaterial({
    uniforms: { uT: U.uT, uFogC: U.uFogC, uFogR: U.uFogR, uNight: U.uNight, uTox: U.uTox, uLand: U.uLand, uSea: U.uSea }, side: THREE.DoubleSide,
    vertexShader: `attribute vec4 aF;attribute vec2 aE;attribute vec3 aC;varying vec4 vF;varying vec2 vE;varying vec3 vW,vC;varying vec2 vU;uniform float uT;
void main(){vF=aF;vE=aE;vC=aC;vU=uv;vec3 p=position;${sea ? 'p.y+=sin(p.x*.22+uT*.7)*.16+cos(p.z*.19-uT*.6)*.16;' : 'p.y+=sin(p.x*2.1+p.z*1.7+uT*2.)*.025*(1.-aE.x);'}vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `precision highp float;varying vec4 vF;varying vec2 vE;varying vec3 vW,vC;varying vec2 vU;uniform float uT,uNight;uniform sampler2D uTox,uLand;uniform vec3 uSea;${FOGU}${NOISE}${FOG}
float look(vec2 p,vec2 fl){float a=fract(uT*.45),b=fract(uT*.45+.5);p*=1.3;float x=fbm(p-fl*a*1.5),y=fbm(p-fl*b*1.5+17.);return mix(x,y,abs(a-.5)*2.);}
// Bolha: um anel que cresce e some, uma por célula, em tempos diferentes.
float bubble(vec2 p,float rate,float dens){vec2 c=floor(p);float k=h21(c+3.),t=uT*rate+k*9.,s=floor(t),f=fract(t);if(h21(c+s*1.7)>dens)return 0.;vec2 o=.5+(vec2(h21(c+s),h21(c+s+7.))-.5)*.4;float d=length(fract(p)-o),r=.05+.24*f;return smoothstep(.055,.02,abs(d-r))*(1.-f)+smoothstep(r,r-.05,d)*.35*(1.-f);}
void main(){
${sea ? `float d=texture2D(uLand,vW.xz/${LW}.+.5).r*24.;vec3 pl=texture2D(uTox,vW.xz/${W}.+.5).rgb;
vec2 p=vW.xz*.15;float n=fbm(p+vec2(uT*.05,uT*.03)),m=fbm(p*2.5-vec2(uT*.07,0.)+n*2.4),k=fbm(p*.55+9.-uT*.012);
float near=exp(-d*.085),far=1.-smoothstep(60.,120.,length(vW.xz));
vec3 A=uSea*.05+vec3(.022,.018,.050),B=uSea*.27+vec3(.0,.03,.04),L=uSea*1.25+.10;
vec3 c=mix(A,B,smoothstep(.34,.76,n)*(.30+.70*near));
vec3 oil=.5+.5*cos(6.283*(m*1.9+n+vec3(0.,.33,.67)));c=mix(c,oil*vec3(.30,.09,.42)+uSea*.05,smoothstep(.50,.64,k)*.62);
float vein=smoothstep(.465,.50,m)-smoothstep(.525,.56,m);c+=L*vein*(.20+.65*near)*smoothstep(.30,.60,n)*(.35+.65*far);
c+=pl*1.15*(.45+.75*smoothstep(.35,.62,m));
float scum=smoothstep(.60,.64,fbm(p*3.1+4.-uT*.02))*smoothstep(.44,.6,n);c=mix(c,uSea*.22+vec3(.10,.09,.04),scum*.7);
c+=L*(bubble(vW.xz*.42,.33,.20)+bubble(vW.xz*.23+5.,.21,.16))*(.35+.65*near)*far;
float w=sin(d*1.35-uT*1.5+m*7.)*.5+.5;float foam=max(smoothstep(.70,.80,w)*smoothstep(9.,0.,d)*step(.02,d),smoothstep(1.5,.5,d+(m-.5)*1.6));
c=mix(c,L*1.05+vec3(.12),foam*.82);c*=mix(1.,.66,uNight);`
      : `float still=vF.w;vec2 fl=vF.xy*(1.-still*.93);float n=look(vU,fl);float m=look(vU*2.3+5.,fl*1.6);
float band=smoothstep(.45,.47,n)-smoothstep(.53,.55,n);float hi=smoothstep(.60,.63,m);
vec3 a=vC*.15+vec3(.0,.012,.02),b=vC*.98,h=mix(vC*2.1,vec3(1.7,1.8,1.),.28);
vec3 c=mix(a,b,smoothstep(.33,.66,n));c=mix(c,b*1.35,band*.55);c=mix(c,h,hi*.75);
float crust=smoothstep(.50,.54,look(vU*1.1+31.,vec2(.05)))*still;c=mix(c,a*.62+vec3(.05,.035,.03),crust*.82);c+=b*still*(1.-crust)*.35;
float edge=smoothstep(.70,.86,vE.x+(m-.5)*.35);c=mix(c,h*.85,edge*.8);
if(vE.y<=0.)c+=h*(bubble(vU*1.15,.55,.22+.38*still)+bubble(vU*2.1+9.,.8,.12+.30*still))*.75;
c*=mix(.95,1.35,uNight)*(vE.y>0.?mix(1.15,.8,vE.y):1.);`}
gl_FragColor=vec4(min(cityFog(c,vW),vec3(10.)),1.);}`,
  });
}
// Vapor tóxico: nasce só em cima de córrego e poça, na cor do veneno de baixo.
export function mist() {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W, W).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { uT: U.uT, uTox: U.uTox }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 vW;void main(){vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}',
    fragmentShader: `varying vec3 vW;uniform float uT;uniform sampler2D uTox;${NOISE}void main(){vec3 g=texture2D(uTox,vW.xz/${W}.+.5).rgb;float l=max(g.r,max(g.g,g.b));if(l<.03)discard;float n=fbm(vW.xz*.32+vec2(uT*.09,-uT*.05));gl_FragColor=vec4(g/l*.95+.12,smoothstep(.40,.78,n)*min(1.,l*1.5)*.27);}` }));
  m.position.y = .75; m.renderOrder = 5; return m;
}
export function sky() {
  const m = new THREE.Mesh(new THREE.SphereGeometry(330, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uFogC: U.uFogC, uT: U.uT, uNight: U.uNight },
    vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 vD;uniform vec3 uFogC;uniform float uT,uNight;${NOISE}void main(){vec3 d=normalize(vD);float h=d.y;
vec3 day=mix(vec3(1.25,.52,.20),vec3(.42,.16,.48),smoothstep(.0,.30,h));day=mix(day,vec3(.06,.16,.30),smoothstep(.22,.75,h));
vec3 ngt=mix(vec3(.10,.36,.30),vec3(.12,.05,.26),smoothstep(0.,.35,h));ngt=mix(ngt,vec3(.01,.015,.06),smoothstep(.3,.8,h));
vec3 c=mix(day,ngt,uNight);float an=atan(d.z,d.x);vec2 p=vec2(an*3.,h*9.);
float n=fbm(p+vec2(uT*.012,0.)),e=fbm(p*1.7+3.+vec2(uT*.02,0.));/* emenda atrás do ângulo 180: mistura com o outro lado */if(an>2.4){vec2 q=p-vec2(18.849556,0.);float w=smoothstep(2.4,3.14,an);n=mix(n,fbm(q+vec2(uT*.012,0.)),w);e=mix(e,fbm(q*1.7+3.+vec2(uT*.02,0.)),w);}float cl=smoothstep(.50,.53,n)*smoothstep(.62,.1,h);c=mix(c,mix(vec3(1.5,.78,.42),vec3(.22,.5,.40),uNight),cl*.55);c=mix(c,mix(vec3(.50,.18,.38),vec3(.08,.10,.22),uNight),smoothstep(.55,.58,n)*smoothstep(.6,.1,h)*.7*step(.35,e));
vec3 s=normalize(vec3(-.75,.26,-.62));float a=dot(d,s);float disc=smoothstep(.9880,.9886,a);c+=mix(vec3(1.4,.5,.15),vec3(.35,.9,.2),uNight)*pow(max(a,0.),14.)*.6;c=mix(c,mix(vec3(3.,1.9,.7),vec3(1.1,2.0,.6),uNight)*(1.-.25*step(.55,fbm(d.xy*16.))),disc);
c+=uNight*step(.9975,h21(floor(p*42.)))*smoothstep(.1,.4,h)*1.4;
c=mix(uFogC,c,smoothstep(-.02,.13,h));gl_FragColor=vec4(c,1.);}` }));
  m.renderOrder = -10; m.frustumCulled = false; return m;
}

const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); tri.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
const cam0 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const pass = (fs, uni) => { const m = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: uni, depthTest: false, depthWrite: false }); const o = new THREE.Mesh(tri, m); o.frustumCulled = false; const s = new THREE.Scene(); s.add(o); return { u: uni, m, go(r, to) { r.setRenderTarget(to); r.render(s, cam0); } }; };
export class Post {
  constructor(r, samples = 4) {
    this.r = r; const T = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o });
    this.main = T({ depthBuffer: true, samples }); this.main.depthTexture = new THREE.DepthTexture(4, 4, THREE.FloatType);
    this.half = T(); this.dn = [T(), T(), T(), T(), T()]; this.up = [T(), T(), T(), T()];
    this.down = pass(`varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);vec3 s=texture2D(t,v+o*px).rgb;if(any(isnan(s))||any(isinf(s)))s=vec3(0.);if(th>0.){float l=max(s.r,max(s.g,s.b));s*=smoothstep(th,th*2.2,l);s=min(s,vec3(6.));}c+=s;}gl_FragColor=vec4(c*.25,1.);}`, { t: { value: null }, px: { value: new THREE.Vector2() }, th: { value: 0 } });
    this.ups = pass(`varying vec2 v;uniform sampler2D t,b;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){float w=(2.-abs(float(x)))*(2.-abs(float(y)))/16.;c+=texture2D(t,v+vec2(x,y)*px).rgb*w;}gl_FragColor=vec4(c*.85+texture2D(b,v).rgb,1.);}`, { t: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() } });
    this.fin = pass(`precision highp float;varying vec2 v;uniform sampler2D tC,tD,tB,tH,tQ;uniform vec2 px;uniform float n,f,th,foc,dof,ink,t,dpr,night,flat_,hurt;
float raw(vec2 u){return texture2D(tD,u).r;}
void main(){
 float d0=raw(v);float z=n*f/(f-d0*(f-n)),k=z*z*(f-n)/(n*f),pw=2.*z*th*px.y;
 vec2 o=px*ink;
 float a=abs(raw(v+vec2(o.x,0.))+raw(v-vec2(o.x,0.))-2.*d0),b=abs(raw(v+vec2(0.,o.y))+raw(v-vec2(0.,o.y))-2.*d0),c1=abs(raw(v+o*.75)+raw(v-o*.75)-2.*d0),c2=abs(raw(v+vec2(o.x,-o.y)*.75)+raw(v-vec2(o.x,-o.y)*.75)-2.*d0);
 float e=max(max(a,b),max(c1,c2))*k/(pw*ink);
 float far=smoothstep(foc*1.35,foc*2.4,z);
 float line=max(smoothstep(1.3,2.9,e)*.42*smoothstep(.09,.035,pw),smoothstep(6.,13.,e)*.92)*(1.-far);
 float ns=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),occ=0.;
 if(far<1.)for(int i=0;i<4;i++){float an=(float(i)+ns)*.7854,r=1.1*(.3+.7*fract(float(i)*.618+ns*.5));vec2 q=vec2(cos(an),sin(an))*min(r/pw,46.)*px;float x=-(raw(v+q)+raw(v-q)-2.*d0)*k/r;occ+=smoothstep(.12,.9,x)*smoothstep(3.4,1.4,x);}
 float ao=1.-occ/4.*.72*(1.-far);
 vec3 c=texture2D(tC,v).rgb;if(any(isnan(c))||any(isinf(c)))c=vec3(0.);
 float coc=clamp(abs(z-foc)/foc*dof-.08,0.,1.);vec3 bl=mix(texture2D(tH,v).rgb,texture2D(tQ,v).rgb,smoothstep(.3,.9,coc));c=mix(c,bl,smoothstep(0.,.35,coc));line*=1.-coc*.8;
 c*=mix(vec3(.40,.22,.56),vec3(1.),ao);
 float lum0=dot(c,vec3(.25,.6,.15));
 c=mix(c,vec3(.022,.010,.038),line*(1.-smoothstep(1.4,4.,lum0)*.7));
 c+=texture2D(tB,v).rgb*mix(.20,.30,night);
 c*=1.34;c=c*(1.+c/9.)/(1.+c*.80);
 float l=dot(c,vec3(.22,.66,.12));
 c=mix(vec3(l),c,1.32);
 c=mix(c,c*vec3(.88,.92,1.18),(1.-smoothstep(0.,.35,l))*.6);c*=mix(vec3(1.),vec3(1.05,1.,.93),smoothstep(.3,.8,l));
 c=max(c,0.);c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.42);
 vec2 g=mat2(.7071,-.7071,.7071,.7071)*gl_FragCoord.xy/(3.4*dpr);float dt=length(fract(g)-.5);
 c*=1.-(1.-smoothstep(.12,.40,l))*smoothstep(.34,.22,dt)*.085*(1.-coc)*(1.-flat_);
 vec2 w=v-.5;c*=1.-dot(w,w)*.55*(1.-flat_);c=mix(c,vec3(.8,.02,.08),hurt*dot(w,w)*2.);
 c+=(fract(sin(dot(gl_FragCoord.xy+t*61.,vec2(12.98,78.23)))*43758.5)-.5)*.028*(1.-flat_);
 gl_FragColor=vec4(c,1.);}`, { tC: { value: null }, tD: { value: null }, tB: { value: null }, tH: { value: null }, tQ: { value: null }, px: { value: new THREE.Vector2() }, n: { value: 1 }, f: { value: 1 }, th: { value: 1 }, foc: { value: 60 }, dof: { value: 1 }, ink: { value: 1.3 }, t: { value: 0 }, dpr: { value: 1 }, night: U.uNight, flat_: { value: 0 }, hurt: { value: 0 } });
  }
  size(w, h, dpr = 1) { this.w = w; this.h = h; this.main.setSize(w, h); let a = w >> 1, b = h >> 1; this.half.setSize(a, b); this.dn.forEach((t, i) => { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); t.setSize(a, b); this.up[i]?.setSize(a, b); }); this.fin.u.dpr.value = dpr; this.fin.u.ink.value = Math.max(1, 1.25 * dpr); }
  samples(n) { if (this.main.samples !== n) { this.main.samples = n; this.main.dispose(); } }
  blit(p, src, to, th = 0) { p.u.t.value = src.texture; p.u.px.value.set(.5 / src.width * 1.6, .5 / src.height * 1.6); if (p.u.th) p.u.th.value = th; p.go(this.r, to); }
  render(scene, cam, to = null) {
    const r = this.r; r.setRenderTarget(this.main); r.clear(); r.render(scene, cam);
    this.blit(this.down, this.main, this.half); this.blit(this.down, this.half, this.dn[0], 1.15);
    for (let i = 1; i < 5; i++) this.blit(this.down, this.dn[i - 1], this.dn[i]);
    let s = this.dn[4]; for (let i = 3; i >= 0; i--) { this.ups.u.b.value = this.dn[i].texture; this.ups.u.t.value = s.texture; this.ups.u.px.value.set(1 / s.width, 1 / s.height); this.ups.go(r, this.up[i]); s = this.up[i]; }
    this.blit(this.down, this.half, this.dn[1]); // cópia desfocada para a profundidade de campo
    const u = this.fin.u; u.tC.value = this.main.texture; u.tD.value = this.main.depthTexture; u.tB.value = this.up[0].texture; u.tH.value = this.half.texture; u.tQ.value = this.dn[1].texture; u.px.value.set(1 / this.w, 1 / this.h);
    u.n.value = cam.near; u.f.value = cam.far; u.th.value = Math.tan(cam.fov * Math.PI / 360); u.t.value = U.uT.value % 10; this.fin.go(r, to);
  }
}
export function initShared() {
  U.uTex.value = buildTextures(); const mk = n => { const c = document.createElement('canvas'); c.width = c.height = n; const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return [c.getContext('2d'), t]; };
  const [glow, a] = mk(512), [tox, b] = mk(256); U.uGlow.value = a; U.uTox.value = b;
  const l = new THREE.DataTexture(new Uint8Array(LW * LW * 4), LW, LW); l.minFilter = l.magFilter = THREE.LinearFilter; U.uLand.value = l; U.uHgt.value = new THREE.DataTexture(new Uint8Array(2500 * 4), 50, 50); U.uHgt.value.needsUpdate = true; return { glow, tox };
}
// Altura do chão por tile: a luz falsa acompanha o relevo em vez de ficar presa no nível do mar.
export function paintHgt(a) { const t = U.uHgt.value, d = t.image.data; for (let i = 0; i < 2500; i++) d[i * 4] = a?.[i] || 0; t.needsUpdate = true; }
// Distância de cada ponto até a costa, em até 24 unidades. rects = terrenos existentes [x0, z0, x1, z1].
export function paintLand(rects) {
  const t = U.uLand.value, a = t.image.data; for (let j = 0; j < LW; j++) for (let i = 0; i < LW; i++) { const x = i + .5 - LW / 2, z = j + .5 - LW / 2; let d = 24; for (const r of rects) { const dx = Math.max(r[0] - x, 0, x - r[2]), dz = Math.max(r[1] - z, 0, z - r[3]); if (dx < d && dz < d) d = Math.min(d, Math.hypot(dx, dz)); } a[(j * LW + i) * 4] = d / 24 * 255; a[(j * LW + i) * 4 + 3] = 255; } t.needsUpdate = true;
}
