// Partículas em 2 desenhos só: tinta (fumaça, fogo, gota, poça, onda) e brilho (faísca, clarão). O tipo de cada uma vai num atributo.
import * as THREE from 'three';
import { U, NOISE } from './engine.js';
const FUMO = 0, GOTA = 1, POCA = 2, ONDA = 3, FOGO = 4, CLARAO = 1;
const VERT = `attribute vec4 iA,iC,iB;attribute vec2 iD;varying vec4 vC;varying vec2 q;varying float vu,vt,vs;varying vec2 vl;
void main(){vl=vec2(-.6,.75);vC=iC;q=position.xy;vu=fract(iB.w);vt=floor(iB.w+.001);vs=iD.x;
#ifdef TINTA
if(vt>1.5&&vt<3.5){vec3 w=vec3(iA.x+position.x*iA.w,iA.y,iA.z-position.y*iA.w);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);return;}
bool risco=vt>.5&&vt<1.5;
#else
bool risco=vt<.5;
#endif
vec4 m=viewMatrix*vec4(iA.xyz,1.);vec2 o=position.xy*iA.w;
if(risco){vec2 v=(viewMatrix*vec4(iB.xyz,0.)).xy;float l=length(v);vec2 d=l>.05?v/l:vec2(0.,1.);o=mat2(d.y,-d.x,d.x,d.y)*(o*vec2(1.-min(l*ESTREITA,.45),1.+min(l*ESTICA,2.2)));}
else{float a=vs+vu*GIRO;q=mat2(cos(a),sin(a),-sin(a),cos(a))*q;vl=mat2(cos(a),sin(a),-sin(a),cos(a))*vec2(-.6,.75);}
m.xy+=o;gl_Position=projectionMatrix*m;}`;
const TINTA = `varying vec4 vC;varying vec2 q;varying float vu,vt,vs;varying vec2 vl;${NOISE}
void main(){float a=atan(q.y,q.x),r=length(q),al=vC.a;vec3 k=vC.rgb,c;
if(vt>.5&&vt<1.5){ // gota: cabeça gorda, rabo fino
vec2 g=vec2(q.x/mix(.38,1.,smoothstep(-1.,.35,q.y)),q.y);r=length(g);if(r>.9)discard;c=mix(k*.5,k*1.15,smoothstep(-.15,.05,g.y*.7-g.x*.6+.15));c=mix(c,k*.14,smoothstep(.70,.80,r)*.8);c+=smoothstep(.2,.12,length(g-vec2(-.28,.32)))*.9;}
else if(vt>1.5&&vt<2.5){ // poça: braços que escorrem e secam
float R=.62+.16*sin(a*5.+vs)+.11*sin(a*8.-vs*2.)+.05*sin(a*13.+vs*3.);if(r>R||vn(q*3.2+vs)<smoothstep(.55,1.,vu)*1.05)discard;float e=r/R;c=mix(k*.95,k*.6,smoothstep(.45,.85,e));c=mix(c,k*.14,smoothstep(.84,.92,e)*.8);c+=smoothstep(.13,.07,length(q-vec2(-.2,.2)))*.6;}
else if(vt>2.5&&vt<3.5){ // onda de choque em traços de pincel
float w=.30*(1.-vu)+.02,d=abs(r-.8)/w;if(d>1.||vn(vec2(a*3.2+vs,r*3.))<vu*1.15-.1)discard;c=k*mix(1.25,.75,d);al*=1.-vu*vu;}
else{ // fumaça e fogo: nuvem de quadrinho que se desfaz em buracos
r+=.09*sin(a*5.+vs)+.05*sin(a*9.-vs*2.);if(.92<r)discard;float n=fbm(q*1.7+vs);if(n<smoothstep(.45,1.,vu)*.85)discard;
float l=smoothstep(-.1,.0,dot(q,vl)-.05+.16*sin(a*4.+vs)+(n-.45)*.5);c=mix(k*.52,k*1.1,l);
if(vt>3.5){float h=1.-smoothstep(.12,.85,vu+r*.2);c=mix(c,mix(vec3(1.25,.30,.04),vec3(2.3,1.75,.65),smoothstep(.35,1.,h+(n-.5)*.7)),smoothstep(0.,.35,h));}
c=mix(c,k*.16,smoothstep(.80,.86,r)*.7);}
gl_FragColor=vec4(c,al);}`;
const BRILHO = `varying vec4 vC;varying vec2 q;varying float vu,vt,vs;
void main(){float r=length(q),a=pow(max(0.,1.-r),2.2);if(vt>.5){float t=atan(q.y,q.x);a=a*1.1+pow(max(0.,1.-r),1.5)*pow(abs(cos(t*4.+vs)),14.)*.9;}gl_FragColor=vec4(vC.rgb*a*vC.a*2.4,1.);}`;
class Pool {
  constructor(n, add) {
    this.n = n; this.i = 0; this.esp = 0; this.d = Array.from({ length: n }, () => ({ l: 0 })); const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.at = ['iA', 'iC', 'iB', 'iD'].map(k => { const w = k === 'iD' ? 2 : 4, b = new THREE.InstancedBufferAttribute(new Float32Array(n * w), w); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); return b; }); g.instanceCount = 0;
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, defines: add ? { ESTREITA: '.035', ESTICA: '.16', GIRO: '0.' } : { TINTA: 1, ESTREITA: '.03', ESTICA: '.11', GIRO: '.7' }, vertexShader: VERT, fragmentShader: add ? BRILHO : TINTA })); this.m.frustumCulled = false; this.m.renderOrder = add ? 8 : 7;
  }
  // at: atraso em segundos antes de aparecer.
  add(o) { this.d[this.i] = o; o.t = -(o.at || 0) - this.esp; o.k ||= 0; o.sd = Math.random() * 6.28; this.i = (this.i + 1) % this.n; }
  step(dt, pinga) {
    let k = 0; const [a, c, b, d] = this.at, A = a.array, Q = c.array, B = b.array, D = d.array;
    for (const p of this.d) {
      if (!(p.l > 0) || (p.t += dt) > p.l) { p.l = 0; continue; } if (p.t < 0) continue; const u = p.t / p.l; p.vy -= (p.g || 0) * dt; if (p.ar) { const f = Math.exp(-p.ar * dt); p.vx *= f; p.vy *= f; p.vz *= f; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.floor !== undefined && p.y < p.floor) { p.y = p.floor; if (p.pinga) { p.l = 0; pinga(p); continue; } p.vy *= -.35; p.vx *= .6; p.vz *= .6; }
      const s = p.s * (p.gr ? p.k === POCA || p.k === ONDA ? .25 + (p.gr - .25) * (1 - (1 - u) ** 4) : .4 + u * p.gr : 1 - u * .6), i = k * 4, al = (p.a ?? 1) * (p.k ? 1 : u < .12 ? u / .12 : 1 - Math.max(0, u - .55) / .45);
      A[i] = p.x; A[i + 1] = p.y; A[i + 2] = p.z; A[i + 3] = s; Q[i] = p.c[0]; Q[i + 1] = p.c[1]; Q[i + 2] = p.c[2]; Q[i + 3] = al; B[i] = p.vx; B[i + 1] = p.vy; B[i + 2] = p.vz; B[i + 3] = p.k + Math.min(.995, u); D[k * 2] = p.sd; k++;
    }
    this.m.geometry.instanceCount = k; for (const q of this.at) { q.clearUpdateRanges(); q.addUpdateRange(0, k * q.itemSize); q.needsUpdate = k > 0; }
  }
}
const col = new THREE.Color(), rgb = h => { if (Array.isArray(h)) return h; col.set(h); return [col.r, col.g, col.b]; }, R = (a = 1) => (Math.random() - .5) * 2 * a, verde = c => c[1] > c[0] * 1.25 && c[1] > c[2] * 2;
export class FX {
  constructor(scene) { this.puffs = new Pool(640, false); this.glows = new Pool(700, true); scene.add(this.puffs.m, this.glows.m); this.t = 0; this.pinga = p => { if (Math.random() < p.pinga) this.poca(p.x, p.floor, p.z, p.c, p.s * 4.2); }; }
  // Quem chama pensa no chão em zero. up() leva o efeito para cima do relevo.
  up(x, y, z) { const g = this.gy?.(x, z) || 0; return g > 0 ? Math.max(y, g + Math.min(y, .4)) : y; }
  smoke(x, y, z, s, c) { y = this.up(x, y, z); this.puffs.add({ x: x + R(.1), y, z: z + R(.1), vx: .35 + R(.15), vy: .75 + Math.random() * .4, vz: -.15 + R(.1), s, gr: 1.5, l: 3.2 + Math.random(), c: rgb(c), a: .8 }); }
  poca(x, y, z, c, s = .6, l = 1.3) { this.puffs.add({ k: POCA, x, y: y + .07 + Math.random() * .03, z, vx: 0, vy: 0, vz: 0, s, gr: 1, l: l * (.8 + Math.random() * .5), c: rgb(c), a: .95 }); }
  onda(x, y, z, c, s = 2, l = .42) { this.puffs.add({ k: ONDA, x, y: y + .12, z, vx: 0, vy: 0, vz: 0, s, gr: 1, l, c: rgb(c), a: .8 }); }
  clarao(x, y, z, c, s = 2, l = .16) { this.glows.add({ k: CLARAO, x, y, z, vx: 0, vy: 0, vz: 0, s, l, c: rgb(c) }); }
  gosma(x, y, z, c, n = 8, sp = 4, s = .16, floor = .02) { const q = rgb(c); for (let i = 0; i < n; i++) this.puffs.add({ k: GOTA, x, y, z, vx: R(sp * .8), vy: sp * (.35 + Math.random() * .85), vz: R(sp * .8), g: 11, floor, pinga: .8, s: s * (.6 + Math.random() * .9), l: 2.2, c: q }); }
  burst(x, y, z, c = '#d8c8b0', n = 14, sp = 3, s = .5) {
    y = this.up(x, y, z); const q = rgb(c); for (let i = 0; i < n; i++) { const a = i / n * 6.28; this.puffs.add({ x, y: y + .2, z, vx: Math.cos(a) * sp * (.8 + Math.random() * .7), vy: 1 + Math.random() * 1.5, vz: Math.sin(a) * sp * (.8 + Math.random() * .7), g: 1, ar: 1.4, s: s * (.7 + Math.random() * .6), gr: 1, l: .7 + Math.random() * .4, c: q }); }
    if (n >= 12) this.onda(x, y - .1, z, q, sp * .55 + s); if (n >= 9 && verde(q)) this.gosma(x, y + .3, z, q, Math.min(9, n >> 1), sp * 1.1 + 1, .13 + s * .08, this.up(x, .02, z));
  }
  spark(x, y, z, c = '#b4ff1a', n = 18, sp = 5, s = .22, floor) {
    y = this.up(x, y, z); const agua = floor !== undefined, ch = this.up(x, floor ?? .05, z), q = rgb(c), gota = n > 5 && (agua || verde(q)) ? Math.min(12, Math.ceil(n / 4)) : 0; for (let i = 0; i < n - gota; i++) this.glows.add({ x, y, z, vx: R(sp), vy: Math.random() * sp * 1.1, vz: R(sp), g: 9, floor: ch, s: s * (.6 + Math.random()), l: .6 + Math.random() * .7, c: q });
    if (gota) this.gosma(x, y, z, q, gota, sp * .9, s * .75, ch); if (n >= 14) this.clarao(x, y, z, q, s * 4 + sp * .12);
  }
  // Líquido escorrendo ou espirrando. floor -1 é poeira de luz do subsolo: só brilho.
  jet(x, y, z, dx, dz, up = 1.6, c = [.35, 1, .05], floor = -.48) { y = this.up(x, y, z); const ch = this.up(x, floor, z), o = { x, y, z, vx: dx + R(.35), vy: up + R(.3), vz: dz + R(.35), g: 6, floor: ch, l: .9, c: rgb(c) }; if (floor > -1 && Math.random() < .55) this.puffs.add({ ...o, k: GOTA, s: .12 + Math.random() * .06, l: 1.6, g: 8, pinga: .35 }); else this.glows.add({ ...o, s: .13 }); }
  // Explosão: clarão, bola de fogo, fumaça que sobe depois, onda no chão, faíscas e respingo.
  boom(x, y, z, o = {}) {
    const { s = 1, c = '#a893b4', f = '#ffb02a', g = '#8dff12' } = o, q = rgb(c), n = Math.round(6 + 3 * s), ch = this.up(x, .05, z); y = this.up(x, y, z); this.puffs.esp = this.glows.esp = o.at || 0; this.clarao(x, y, z, f, 3.4 * s, .2);
    for (let i = 0; i < n; i++) { const a = i / n * 6.28 + R(.3), v = 5 * s * (.5 + Math.random() * .7); this.puffs.add({ k: FOGO, x, y, z, vx: Math.cos(a) * v, vy: R(1.6 * s) + 1.2, vz: Math.sin(a) * v, ar: 2.6, g: -1.5, s: s * (.55 + Math.random() * .4), gr: 1.1, l: .75 + Math.random() * .4, c: q }); }
    for (let i = 0; i < 2 + 2 * s; i++) this.puffs.add({ x: x + R(.6 * s), y: y + R(.3), z: z + R(.6 * s), vx: .3 + R(.6), vy: 1.4 + Math.random(), vz: R(.6), s: s * (.5 + Math.random() * .4), gr: 1.4, l: 1.5 + Math.random() * .8, at: .22 + Math.random() * .25, c: q, a: .8 });
    for (let i = 0; i < 16 * s; i++) this.glows.add({ x, y, z, vx: R(9 * Math.sqrt(s)), vy: R(5) + 4, vz: R(9 * Math.sqrt(s)), g: 12, floor: ch, s: .16 + Math.random() * .14, l: .5 + Math.random() * .6, c: rgb(f) });
    if (y - ch < 3 * s) this.onda(x, ch, z, '#ffe8c0', 3.4 * s, .5); if (g) this.gosma(x, y, z, g, Math.round(6 * s), 6, .17, ch); this.puffs.esp = this.glows.esp = 0;
  }
  mote(cx, cz) { this.glows.add({ x: cx + R(24), y: .5 + Math.random() * 6, z: cz + R(24), vx: R(.4), vy: .15 + R(.2), vz: R(.4), s: .11, l: 4 + Math.random() * 3, c: Math.random() < .6 ? [.6, 1, .1] : [1, .5, .15], a: .8 }); }
  step(dt) { this.puffs.step(dt, this.pinga); this.glows.step(dt, this.pinga); }
}
