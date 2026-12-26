// Clima na tela: riscos de chuva ou poeira em volta da câmera, cor da névoa e a Larva Dourada que ela traz.
import * as THREE from 'three';
import { U } from './engine.js';
import { CLIMA } from './extra.js';
import { N } from './data.js';
import * as G from './grid.js';
import { rng } from './state.js';
import { wx } from './ground.js';
import { thing } from './deco2.js';
const DIR = { chuva: [.18, -1, .1, 26, .9], vento: [1, -.12, .5, 17, 1.5], nevoa: [.3, .12, .2, 1.4, .1] }, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export class Weather {
  constructor(w) {
    this.w = w; this.a = 0; this.k = null; this.wind = 0; const n = 1500, p = new Float32Array(n * 6), e = new Float32Array(n * 2), r = rng(9); for (let i = 0; i < n; i++) { const q = [r(), r(), r()]; p.set(q, i * 6); p.set(q, i * 6 + 3); e[i * 2 + 1] = 1; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aE', new THREE.BufferAttribute(e, 1));
    this.u = { uT: U.uT, c: { value: new THREE.Vector3() }, d: { value: new THREE.Vector3(0, -1, 0) }, sp: { value: 1 }, ln: { value: 1 }, col: { value: new THREE.Color() }, a: { value: 0 } };
    this.m = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: this.u, vertexShader: 'attribute float aE;uniform float uT,sp,ln;uniform vec3 c,d;varying float v;void main(){vec3 b=vec3(76.,30.,76.);vec3 p=mod(position*b+d*uT*sp*(.8+.4*position.x)-vec3(c.x,0.,c.z),b)-vec3(38.,0.,38.)+vec3(c.x,0.,c.z);p-=d*ln*aE;v=1.-aE;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', fragmentShader: 'uniform vec3 col;uniform float a;varying float v;void main(){gl_FragColor=vec4(col*a*(.15+v),1.);}' })); this.m.frustumCulled = false; this.m.renderOrder = 9; this.m.visible = false; w.scene.add(this.m);
    this.larva = w.mesh(thing('larva')); this.larva.visible = false; w.scene.add(this.larva); this.vis = null;
  }
  step(dt, t, on) {
    const w = this.w, k = on?.k; if (k && k !== this.k && this.a < .05) this.k = k; this.a = damp(this.a, k && k === this.k ? 1 : 0, 1.1, dt); if (this.a < .004) this.a = 0; const a = this.a, q = this.k; this.wind = q === 'vento' ? a : 0; this.m.visible = a > 0;
    if (a) { const [x, y, z, s, l] = DIR[q], h = CLIMA[q].hex; this.u.d.value.set(x, y, z).normalize(); this.u.sp.value = s; this.u.ln.value = l; this.u.c.value.set(w.rig.x, 0, w.rig.z); this.u.col.value.set(h); this.u.a.value = a * (q === 'chuva' ? .85 : q === 'vento' ? .5 : 1.1);
      U.uFogC.value.lerp(new THREE.Color(h).multiplyScalar(q === 'nevoa' ? .62 : .3), a * (q === 'nevoa' ? .75 : .4)); w.sun.intensity *= 1 - (q === 'chuva' ? .38 : .15) * a;
      if (q === 'chuva' && Math.random() < dt * 40) w.fx.spark(w.rig.x + (Math.random() - .5) * 34, .1, w.rig.z + (Math.random() - .5) * 34, h, 3, 1.6, .1); if (q === 'vento' && Math.random() < dt * 3) w.fx.smoke(w.rig.x + (Math.random() - .5) * 40, .4, w.rig.z + (Math.random() - .5) * 40, .5, '#c88a5a'); if (q === 'nevoa' && Math.random() < dt * 9) w.fx.smoke(w.rig.x + (Math.random() - .5) * 46, .2, w.rig.z + (Math.random() - .5) * 46, .8, '#ff9ad0'); }
    const br = w.breu = damp(w.breu || 0, w.breuTo || 0, 1.4, dt); if (br > .01) { U.uFogC.value.lerp(new THREE.Color(w.breuC || '#2a1a4a'), br * .85); w.sun.intensity *= 1 - .5 * br; }
    U.uFogR.value.x = 46 - 34 * Math.max(q === 'nevoa' ? a : 0, br * .3); U.uFogR.value.z = br * (w.breuR || 0); // z: apagão do Ralo, medido a partir da câmera
    const v = w.S.clima?.v; if (!v) { this.larva.visible = false; this.vis = null; this.at = 0; return; }
    if (this.at !== v) { this.at = v; const l = []; for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) if (G.fitDeco(w.S, 'cogumelo', x, z).ok && Math.hypot(wx(x), wx(z)) < 24) l.push([x, z]); const p = l[Math.floor(rng(v * 77)() * l.length)]; this.vis = p ? [wx(p[0]), wx(p[1])] : null; }
    if (this.vis) { const b = Math.abs(Math.sin(t * 3)); this.larva.visible = true; this.larva.position.set(this.vis[0], b * .3 + G.groundAt(w.S, this.vis[0], this.vis[1]), this.vis[1]); this.larva.scale.set(1, .85 + b * .25, 1); this.larva.rotation.y = Math.sin(t * .8) * 1.2; if (Math.random() < dt * 5) w.fx.spark(this.vis[0], .8, this.vis[1], '#ffe07a', 2, 2, .16); }
  }
}
