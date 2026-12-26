// Partículas instanciadas: fumaça de quadrinho (opaca) e brilho (aditivo).
import * as THREE from 'three';
import { U } from './engine.js';
class Pool {
  constructor(n, add) {
    this.n = n; this.i = 0; this.d = Array.from({ length: n }, () => ({ l: 0 })); const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.c = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('iA', this.a); g.setAttribute('iC', this.c); g.instanceCount = 0;
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { uFogC: U.uFogC },
      vertexShader: 'attribute vec4 iA,iC;varying vec4 vC;varying vec2 q;varying float s;void main(){vC=iC;q=position.xy;s=iA.x*3.1+iA.z;vec4 m=viewMatrix*vec4(iA.xyz,1.);m.xy+=position.xy*iA.w;gl_Position=projectionMatrix*m;}',
      fragmentShader: add ? 'varying vec4 vC;varying vec2 q;void main(){float r=length(q);float a=pow(max(0.,1.-r),2.2);gl_FragColor=vec4(vC.rgb*a*vC.a*2.4,1.);}'
        : 'varying vec4 vC;varying vec2 q;varying float s;void main(){float a=atan(q.y,q.x),r=length(q)+.09*sin(a*5.+s)+.05*sin(a*9.-s*2.);if(r>.92)discard;float l=smoothstep(-.1,.0,dot(q,vec2(-.6,.75))-.05+.1*sin(a*4.+s));vec3 c=mix(vC.rgb*.52,vC.rgb*1.1,l);c=mix(c,vC.rgb*.16,smoothstep(.80,.86,r)*.7);gl_FragColor=vec4(c,vC.a);}' })); this.m.frustumCulled = false; this.m.renderOrder = add ? 8 : 7;
  }
  add(o) { this.d[this.i] = o; o.t = 0; this.i = (this.i + 1) % this.n; }
  step(dt) { let k = 0; const A = this.a.array, Q = this.c.array; for (const p of this.d) { if (!(p.l > 0) || (p.t += dt) > p.l) { p.l = 0; continue; } const u = p.t / p.l; p.vy -= (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.floor !== undefined && p.y < p.floor) { p.y = p.floor; p.vy *= -.35; p.vx *= .6; p.vz *= .6; } const s = p.s * (p.gr ? .4 + u * p.gr : 1 - u * .6); A.set([p.x, p.y, p.z, s], k * 4); Q.set([p.c[0], p.c[1], p.c[2], (p.a ?? 1) * (u < .12 ? u / .12 : 1 - Math.max(0, u - .55) / .45)], k * 4); k++; } this.m.geometry.instanceCount = k; this.a.needsUpdate = this.c.needsUpdate = true; }
}
const col = new THREE.Color(), rgb = h => { if (Array.isArray(h)) return h; col.set(h); return [col.r, col.g, col.b]; }, R = (a = 1) => (Math.random() - .5) * 2 * a;
export class FX {
  constructor(scene) { this.puffs = new Pool(520, false); this.glows = new Pool(700, true); scene.add(this.puffs.m, this.glows.m); this.t = 0; }
  // Quem chama pensa no chão em zero. up() leva o efeito para cima do relevo.
  up(x, y, z) { const g = this.gy?.(x, z) || 0; return g > 0 ? Math.max(y, g + Math.min(y, .4)) : y; }
  smoke(x, y, z, s, c) { y = this.up(x, y, z); this.puffs.add({ x: x + R(.1), y, z: z + R(.1), vx: .35 + R(.15), vy: .75 + Math.random() * .4, vz: -.15 + R(.1), s, gr: 1.5, l: 3.2 + Math.random(), c: rgb(c), a: .8 }); }
  burst(x, y, z, c = '#d8c8b0', n = 14, sp = 3, s = .5) { y = this.up(x, y, z); const q = rgb(c); for (let i = 0; i < n; i++) { const a = i / n * 6.28; this.puffs.add({ x, y: y + .2, z, vx: Math.cos(a) * sp * (.6 + Math.random() * .5), vy: 1 + Math.random() * 1.5, vz: Math.sin(a) * sp * (.6 + Math.random() * .5), g: 1, s: s * (.7 + Math.random() * .6), gr: 1, l: .7 + Math.random() * .4, c: q }); } }
  spark(x, y, z, c = '#b4ff1a', n = 18, sp = 5, s = .22, floor = .05) { y = this.up(x, y, z); floor = this.up(x, floor, z); const q = rgb(c); for (let i = 0; i < n; i++) this.glows.add({ x, y, z, vx: R(sp), vy: Math.random() * sp * 1.1, vz: R(sp), g: 9, floor, s: s * (.6 + Math.random()), l: .6 + Math.random() * .7, c: q }); }
  jet(x, y, z, dx, dz, up = 1.6, c = [.35, 1, .05], floor = -.48) { y = this.up(x, y, z); floor = this.up(x, floor, z); this.glows.add({ x, y, z, vx: dx + R(.35), vy: up + R(.3), vz: dz + R(.35), g: 6, floor, s: .13, l: .9, c: rgb(c) }); }
  mote(cx, cz) { this.glows.add({ x: cx + R(24), y: .5 + Math.random() * 6, z: cz + R(24), vx: R(.4), vy: .15 + R(.2), vz: R(.4), s: .11, l: 4 + Math.random() * 3, c: Math.random() < .6 ? [.6, 1, .1] : [1, .5, .15], a: .8 }); }
  step(dt) { this.puffs.step(dt); this.glows.step(dt); }
}
