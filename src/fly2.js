// Fases da parte 2 da campanha: corrida, espuma, bombas, comboio e sentinelas. E os golpes novos dos chefes.
// Cada tipo tem begin (monta), step (regra), goal (para onde a seta aponta) e bar (barra no alto). f é o voo (fly.js).
import * as THREE from 'three';
import { Kit, C } from './kit.js';
import { wx } from './ground.js';
import { gy } from './world.js';
import { sfx } from './audio.js';
const V = THREE.Vector3, R = a => (Math.random() - .5) * 2 * a, any = l => l[Math.floor(Math.random() * l.length)], mk = f => { const k = new Kit(5); f(k); return k.geo(); }, comRot = (rot, f) => { const g = mk(f); g.userData.rot = rot; return g; }; // rot: hélices que giram no voo (ver droneGeo)
const ring = on => mk(k => { k.torus(on ? 'slime' : 'metal', on ? '#ffb02a' : '#6a5a88', 2.5, on ? .22 : .13, 0, 0, 0, { rx: 1.57, em: on ? 2.6 : 0, seg: 30 }); for (let i = 0; i < 8; i++) { const a = i * .785; k.sph('slime', on ? '#fff27a' : '#8a7aa8', on ? .3 : .18, Math.cos(a) * 2.5, Math.sin(a) * 2.5, 0, { em: on ? 3 : .3, seg: 8, sv: 6 }); } });
let geo; const A = () => geo ||= {
  r0: ring(0), r1: ring(1),
  foam: mk(k => { const L = [[0, .5, 0, .95], [.8, .35, .2, .62], [-.75, .4, .3, .68], [.1, .35, .85, .6], [-.2, .4, -.8, .66], [.35, 1.2, .1, .55], [-.35, 1.1, -.15, .48], [.05, 1.6, 0, .3]]; L.forEach(([x, y, z, r], i) => k.sph('plain', ['#fff4fb', '#ffd9ee', '#e6dcff'][i % 3], r, x, y, z, { em: .35, rg: .2, seg: 14, sv: 10 })); for (let i = 0; i < 9; i++) k.sph('slime', ['#ff9ad8', '#b8a0ff', '#9ae8ff'][i % 3], .12 + i % 3 * .05, Math.cos(i * 2.4) * 1.1, .4 + i * .15, Math.sin(i * 2.4) * 1.1, { em: 1.2, seg: 8, sv: 6 }); }),
  bomb: mk(k => { k.sph('metal', '#2c2438', .72, 0, .72, 0, { seg: 18, rg: .25 }); k.torus('hazard', '#fff', .73, .09, 0, .72, 0, { rx: 1.57, seg: 22 }); k.cyl('metal', C.steel, .2, .2, .2, 0, 1.38, 0, { seg: 10 }); k.tube('plank', '#e0c08a', [[0, 1.55, 0], [.15, 1.85, 0], [.42, 1.95, .1]], .045, { seg: 5 }); k.sph('slime', '#ff7a2a', .16, .44, 1.97, .1, { em: 4, seg: 8, sv: 6 }); for (const s of [-1, 1]) { k.sph('plain', '#fff', .17, s * .24, .86, .6, { em: .4 }); k.sph('plain', '#ff2a2a', .09, s * .24, .86, .74, { em: 2 }); } }),
  cart: mk(k => { k.box('plank', '#a06a3f', 1.5, .28, 2.5, 0, .5, 0); for (const x of [-.78, .78]) for (const z of [-.8, .8]) { k.cyl('plain', C.ink, .42, .42, .2, x - .1, .42, z, { rz: -1.57, seg: 14 }); k.cyl('metal', '#ffb02a', .16, .16, .24, x - .12, .42, z, { rz: -1.57, seg: 8 }); } for (const [x, z, c] of [[-.36, -.6, C.slime], [.36, -.6, '#ff8a2a'], [0, .1, '#c04aff']]) { k.cyl('metal', '#6a5a88', .36, .36, .9, x, .78, z, { seg: 14, bulge: .06 }); k.sph('slime', c, .34, x, 1.68, z, { sy: .5, em: 2, seg: 12, sv: 7 }); } k.box('stripe', '#fff', 1.3, .5, .1, 0, .8, 1.2); k.cyl('plank', '#6a4030', .05, .05, 2.2, -.6, .7, -1.1, { seg: 6 }); k.quad('flag', '#8dff12', [-.6, 2.2, -1.1], [.5, 2.2, -1.1], [.5, 2.9, -1.1], [-.6, 2.9, -1.1]); k.quad('flag', '#8dff12', [.5, 2.2, -1.12], [-.6, 2.2, -1.12], [-.6, 2.9, -1.12], [.5, 2.9, -1.12]); }),
  tower: comRot([[-1.15, -.06, 0, .44, 0, 0, -1], [1.15, -.06, 0, .44, 0, 0, 1]], k => { k.cyl('metal', '#4a4058', .95, .75, .3, 0, -.5, 0, { seg: 16, bot: 1 }); k.torus('hazard', '#fff', .95, .13, 0, -.35, 0, { seg: 22 }); k.sph('metal', '#e8e0f4', .7, 0, .1, 0, { rg: .25, seg: 16 }); k.sph('plain', '#ff2a4a', .3, 0, .2, .55, { em: 3 }); for (const s of [-1, 1]) { k.cyl('metal', C.steel, .16, .2, 1.1, s * .5, .05, .3, { rx: 1.57, seg: 10, bot: 1 }); k.torus('metal', '#3a3448', .5, .06, s * 1.15, -.1, 0, { seg: 16 }); k.cyl('metal', C.ink, .07, .05, .12, s * 1.15, -.2, 0, { seg: 6 }); k.box('metal', '#3a3448', .1, .04, .98, s * 1.15, -.14, 0); } k.cyl('metal', C.ink, .04, .04, .8, 0, .75, 0, { seg: 5 }); k.sph('slime', '#c08aff', .13, 0, 1.6, 0, { em: 3.4 }); }),
  mark: mk(k => { k.torus('slime', '#ff5a7a', 1.1, .09, 0, .12, 0, { em: 3, seg: 22 }); k.torus('slime', '#ff5a7a', .45, .07, 0, .12, 0, { em: 3, seg: 14 }); }) };
// Escudo do chefe: casca de favos acesos. No polo não há ângulo: atan(0,0) é inválido, e o brilho espalhava isso num quadrado preto. Uma onda sobe pelos favos, a borda brilha mais e k acende tudo quando um tiro bate.
const aura = () => new THREE.Mesh(new THREE.SphereGeometry(3.7, 30, 20), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: 2, uniforms: { t: { value: 0 }, k: { value: 0 } },
  vertexShader: 'varying vec3 n,v,o;void main(){o=normalize(position);n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',
  fragmentShader: `varying vec3 n,v,o;uniform float t,k;
float favo(vec2 p){vec2 s=vec2(1.,1.7320508),a=mod(p,s)-s*.5,b=mod(p-s*.5,s)-s*.5,g=abs(dot(a,a)<dot(b,b)?a:b);return max(dot(g,s*.5),g.x);}
void main(){float fr=pow(max(0.,1.-abs(dot(n,v))),2.2),d=favo(vec2((dot(o.xz,o.xz)<1e-6?0.:atan(o.x,o.z))*2.8648,asin(clamp(o.y,-1.,1.))*2.8648)),polo=1.-smoothstep(.7,.95,abs(o.y));
float fio=smoothstep(.4,.49,d)*polo,miolo=(1.-smoothstep(.0,.4,d))*polo,onda=.5+.5*sin(o.y*8.-t*3.5);
gl_FragColor=vec4(vec3(.8,.45,1.5)*(fr*1.5+.07+fio*(.22+.5*onda)*(.45+fr)+miolo*.05*onda)+vec3(1.2,.9,1.6)*k*(fio*.9+.16),1.);}` }));
// Enxame: hélices, tiros e destroços saem num desenho só (um lote), em vez de uma malha por peça.
// O material é o da cidade, com a posição no mundo corrigida para lote: a neblina e o brilho do chão contam com ela.
const _a = new V(), _b = new V(), _c = new V(), lotes = new WeakMap(), VWP = 'vWP=(modelMatrix*wp4).xyz;', cor_ = new THREE.Color();
const matLote = m => { let c = lotes.get(m); if (!c) { c = m.clone(); c.onBeforeCompile = s => { m.onBeforeCompile(s); if (!s.vertexShader.includes(VWP)) throw new Error('Enxame: o material da cidade mudou e o lote ficou sem a posição no mundo'); s.vertexShader = s.vertexShader.replace(VWP, '#ifdef USE_BATCHING\nwp4=batchingMatrix*wp4;\n#endif\n' + VWP); }; c.customProgramCacheKey = () => 'lote'; lotes.set(m, c); } return c; };
export class Enxame {
  // pecas: { nome: malha com índice }, todas com os mesmos atributos (ver miudos em cast.js)
  constructor(mat, pecas, max = 256) {
    let nv = 0, ni = 0; for (const k in pecas) { nv += pecas[k].attributes.position.count; ni += pecas[k].index.count; }
    const b = this.b = new THREE.BatchedMesh(max, nv, ni, matLote(mat)); b.sortObjects = false; b.frustumCulled = false; b.castShadow = b.receiveShadow = false; b.visible = false;
    this.id = {}; for (const k in pecas) this.id[k] = b.addGeometry(pecas[k]); this.max = this.n = this.ant = 0; this.cresce(max);
  }
  cresce(max) { const b = this.b; if (max > b.maxInstanceCount) b.setInstanceCount(max); for (let i = this.max; i < max; i++) { b.addInstance(0); b.setVisibleAt(i, false); } this.max = max; }
  ini() { this.n = 0; }
  // nome da peça, matriz no mundo e a cor [r, g, b] que multiplica a da peça
  poe(nome, M, c) { const g = this.id[nome]; if (g === undefined) throw new Error('Enxame: peça desconhecida: ' + nome); if (this.n >= this.max) this.cresce(this.max * 2); const b = this.b, i = this.n++; b.setGeometryIdAt(i, g); b.setMatrixAt(i, M); b.setColorAt(i, c ? cor_.setRGB(c[0], c[1], c[2]) : cor_.setRGB(1, 1, 1)); b.setVisibleAt(i, true); }
  fim() { const b = this.b; for (let i = this.n; i < this.ant; i++) b.setVisibleAt(i, false); this.ant = this.n; b.visible = this.n > 0; }
  some() { this.b.removeFromParent(); this.b.dispose(); }
}
const near = (f, o, r) => Math.hypot(f.p.x - o.x, f.p.z - o.z) < r, solta = (f, m) => { f.w.scene.remove(m); f.tmp = f.tmp.filter(q => q !== m); };
const drone = (f, x, z, at) => { const a = Math.random() * 6.28, e = f.foe(f.geo.dr.caca, x + Math.cos(a) * 20, 8 + Math.random() * 5, z + Math.sin(a) * 20, f.dhp(), 0); if (at) e.at = at; };
// Caminho do comboio pelas ruas: uma busca em largura por trecho, com cada parada longe da anterior.
export function rota(roads, g, rnd = Math.random) {
  const S = new Map(roads.map(t => [t[0] + ',' + t[1], t])); if (S.size < 12) return null; let at = roads[Math.floor(rnd() * roads.length)], best = 0;
  const flood = t => { const d = new Map([[t[0] + ',' + t[1], null]]), q = [t]; for (let i = 0; i < q.length; i++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (q[i][0] + a) + ',' + (q[i][1] + b); if (S.has(k) && !d.has(k)) { d.set(k, q[i]); q.push(S.get(k)); } } return [d, q]; };
  for (let i = 0; i < 6; i++) { const t = roads[Math.floor(rnd() * roads.length)], n = flood(t)[1].length; if (n > best) { best = n; at = t; } } if (best < 12) return null;
  const pts = [at], stop = []; let ant = at; for (let i = 0; i < g; i++) { const [d, q] = flood(at), len = t => { let n = 0; for (let c = t; c; c = d.get(c[0] + ',' + c[1])) n++; return n; }, ok = q.filter(t => { const n = len(t); return n > 9 && n < 20 && !(t[0] === ant[0] && t[1] === ant[1]); }), to = ok.length ? ok[Math.floor(rnd() * ok.length)] : q.at(-1), l = []; for (let c = to; c; c = d.get(c[0] + ',' + c[1])) l.unshift(c); pts.push(...l.slice(1)); stop.push(pts.length - 1); ant = at; at = to; }
  return { pts, stop };
}
export const NOVOS = {
  an: {
    begin(f, g) { const l = f.spots(g).sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0])); f.rg = l.map(([x, z], i) => { const q = l[(i + 1) % l.length], m = f.prop(i ? A().r0 : A().r1, x, 3.6 + (i * 5 % 4) * 1.3, z); m.rotation.y = Math.atan2(q[0] - x, q[1] - z); return m; }); },
    step(f) { const m = f.rg[f.n]; if (!m) return; m.scale.setScalar(1 + Math.sin(f.t * 6) * .05); if (m.position.distanceTo(f.p) > 3.1) return; f.w.fx.spark(m.position.x, m.position.y, m.position.z, '#ffd04a', 34, 8, .3); sfx.coin(); solta(f, m); f.n++; const q = f.rg[f.n]; if (q) q.geometry = A().r1; },
    goal: f => f.rg[f.n]?.position,
  },
  es: {
    begin(f, g) { for (const [x, z] of f.spots(g)) Object.assign(f.foe(A().foam, x, gy(x, z) + .1, z, f.dhp(), 0), { fixo: 1, cnt: 1, rad: 1.7, esp: 1, calma: 9 }); },
    // Espuma cresce de novo se for deixada pela metade, solta bolhas e arde em quem encosta.
    foe(f, e, dt) { e.calma = e.hit > 0 ? 0 : (e.calma || 0) + dt; if (e.calma > 2.5) e.hp = Math.min(e.max, e.hp + e.max * .05 * dt); const s = .65 + e.hp / e.max * .75; e.m.scale.set(s * (1 + Math.sin(f.t * 3 + e.a) * .04), s * (1 + Math.sin(f.t * 4 + e.a) * .06), s); e.m.rotation.y = e.a * .2; const d = e.m.position.distanceTo(f.p); if (d < 1.6) f.hurt(6); if (e.cd < 0 && d < 17) { e.cd = 4.8 + Math.random() * 2; bolha(f, e.m.position.clone().add(new V(0, 1.6, 0)), f.p.clone().sub(e.m.position).normalize(), 7); f.shots.at(-1).d = .5; } },
  },
  bo: {
    begin(f) { f.nova = () => { const [x, z] = any(f.spots(9)); f.bb = { m: f.prop(A().bomb, x, .05, z), x, z, t: 1 }; }; f.nova(); f.sp2 = 6; },
    step(f, dt) {
      const b = f.bb, lim = f.w.R + 1.5; b.t -= dt / (f.hk > 1 ? 20 : 25); b.m.scale.setScalar(1 + Math.max(0, Math.sin(f.t * (6 + (1 - b.t) * 22))) * .12); if ((f.sp2 -= dt) < 0) { f.sp2 = 8; if (f.foes.length < 2) drone(f, f.p.x, f.p.z); }
      if (!b.on && near(f, b, 2.6) && f.p.y - gy(f.p.x, f.p.z) < 5) { b.on = 1; solta(f, b.m); b.m.position.set(0, -2.9, .2); f.f.g.add(b.m); sfx.squish(); f.say = 'Peguei! Leve para o mar.'; f.sayT = 2; }
      const some = () => { if (b.on) f.f.g.remove(b.m); else solta(f, b.m); };
      if (b.on && Math.max(Math.abs(f.p.x), Math.abs(f.p.z)) > lim) { some(); f.n++; sfx.gush(); f.w.fx.spark(f.p.x, .4, f.p.z, '#8dff12', 60, 11, .34); f.shake = .5; if (f.n < f.act.g) f.nova(); return; }
      if (b.t <= 0) { const q = b.on ? f.p : b.m.position; some(); sfx.boom(); f.shake = 1; f.w.fx.boom(q.x, q.y, q.z, { s: 2 }); f.w.ph.blast(q.x, q.z, 9, 9); if (b.on || near(f, b, 9)) f.hurt(b.on ? 34 : 16); f.say = 'Estourou! Tem outra armada.'; f.sayT = 2.2; f.nova(); }
    },
    clear(f) { if (f.bb?.on) f.f.g.remove(f.bb.m); f.bb = null; },
    goal: f => { const b = f.bb; if (!b) return null; if (!b.on) return new V(b.x, 1.6 + gy(b.x, b.z), b.z); const d = f.w.R + 5, p = f.p; return Math.abs(p.x) > Math.abs(p.z) ? new V(Math.sign(p.x || 1) * d, 2, p.z) : new V(p.x, 2, Math.sign(p.z || 1) * d); },
    bar: f => f.bb && ['Pavio', Math.max(0, f.bb.t), 0],
  },
  co: {
    begin(f, g) { const r = rota(f.w.roads, g), s = r ? null : f.spots(g + 1); const P = r ? r.pts.map(t => [wx(t[0]), wx(t[1])]) : s, m = f.prop(A().cart, P[0][0], .05, P[0][1]), hp = 90 + g * 30 + f.pw * 8; f.ct = { m, P, stop: r ? r.stop : s.map((_, i) => i).slice(1), i: 0, x: P[0][0], z: P[0][1], h: 2, hp, max: hp }; f.sp2 = 3; },
    step(f, dt) {
      const c = f.ct, q = c.P[c.i + 1], go = q && near(f, c, 15); if (go) { const dx = q[0] - c.x, dz = q[1] - c.z, d = Math.hypot(dx, dz), s = Math.min(d, 3.3 * dt); if (d > .01) { c.x += dx / d * s; c.z += dz / d * s; c.m.rotation.y += Math.atan2(Math.sin(Math.atan2(dx, dz) - c.m.rotation.y), Math.cos(Math.atan2(dx, dz) - c.m.rotation.y)) * Math.min(1, dt * 5); } if (d - s < .05) { c.i++; if (c.stop.includes(c.i)) { f.n++; sfx.coin(); f.w.fx.spark(c.x, 2, c.z, '#ffd04a', 34, 7); c.hp = Math.min(c.max, c.hp + c.max * .12); } } } else if (f.sayT <= 0 && q) { f.say = 'O comboio só anda com você por perto.'; f.sayT = 2; }
      c.m.position.set(c.x, gy(c.x, c.z) + .05 + (go ? Math.abs(Math.sin(f.t * 9)) * .06 : 0), c.z); if ((f.sp2 -= dt) < 0) { f.sp2 = 3.4; if (f.foes.length < 4 + (f.pw > 6)) drone(f, c.x, c.z, Math.random() < .65 ? c : null); }
      for (const s of f.shots) if (!s.mine && s.l > 0 && Math.hypot(s.m.position.x - c.x, s.m.position.y - c.m.position.y - 1.2, s.m.position.z - c.z) < 1.7) { s.l = 0; c.hp -= 5; f.w.fx.spark(c.x, 1.6, c.z, '#ff7a3a', 10, 4); }
      if (c.hp <= 0) { sfx.boom(); f.why = 'O comboio foi destruído. Tente de novo.'; f.stop(false); }
    },
    clear(f) { f.ct = null; }, goal: f => f.ct && new V(f.ct.x, 2.4 + gy(f.ct.x, f.ct.z), f.ct.z), bar: f => f.ct && ['Comboio', Math.max(0, f.ct.hp / f.ct.max), 1],
  },
  to: {
    begin(f, g) { const l = [...f.w.bs.values()].sort(() => Math.random() - .5).slice(0, g).map(o => [o.x, Math.min(16, o.y0 + o.c.h + 1.8), o.z]); for (const [x, z] of f.spots(Math.max(0, g - l.length))) l.push([x, 9, z]); for (const [x, y, z] of l) Object.assign(f.foe(A().tower, x, y, z, f.dhp() * 1.8, 0), { fixo: 1, cnt: 1, rad: 1.5, y0: y, sc: 1.15 }); },
    // Sentinela: parada no ar, gira para o Chefão e atira em sequência de três.
    foe(f, e, dt) { const m = e.m, d = f.p.clone().sub(m.position); m.position.y = e.y0 + Math.sin(f.t * 1.6 + e.a) * .25; m.rotation.set(0, Math.atan2(d.x, d.z), e.hit > 0 ? R(.2) : 0); m.scale.setScalar(e.sc * (e.hit > 0 ? 1.08 : 1)); if (e.cd < 0 && d.length() < 27) { e.q = 3; e.qt = 0; e.cd = 3.2 + Math.random(); } if (e.q > 0 && (e.qt -= dt) < 0) { e.q--; e.qt = .22; const n = f.p.clone().addScaledVector(f.v, .3).sub(m.position).normalize(); f.shot(m.position.clone().addScaledVector(n, 1.7), n, 17, false, 'dardo'); f.shots.at(-1).d = .7; } },
  },
};
export const fixo = (f, e, dt) => NOVOS[e.esp ? 'es' : 'to'].foe(f, e, dt);
// ---- golpes ----
function bolha(f, o, n, sp) { f.shot(o, n, sp, false, 'bolha'); const s = f.shots.at(-1); s.m.scale.setScalar(2.1); Object.assign(s, { l: 5, r: .55, c: [1, .55, .95] }); }
export const GOLPES = {
  bolha(f, e, o, n, rage) { const m = rage ? 12 : 8; for (let i = 0; i < m; i++) bolha(f, o, n.clone().applyAxisAngle(new V(0, 1, 0), i / m * 6.283), 7.5); return .4; },
  espiral(f, e, o, n, rage) { e.es = rage ? 36 : 26; e.et = 0; e.ea = Math.atan2(n.x, n.z) + .5; return 1.9; },
  investida(f, e) { e.dash = -.9; e.dv = e.dp = null; e.da = 0; f.say = 'Investida! Saia da frente!'; f.sayT = 1; return 1.45; },
  parede(f, e, o, n, rage) { const s = new V(-n.z, 0, n.x).normalize(), gap = Math.floor(Math.random() * 7) - 3; for (let i = -6; i < 7; i++) for (let j = 0; j < 4; j++) { if (Math.abs(i - gap) < 2) continue; f.shot(o.clone().addScaledVector(s, i * 1.35).add(new V(0, j * 1.35 - 2.6, 0)), n, rage ? 12 : 9.5, false, 'dardo'); Object.assign(f.shots.at(-1), { l: 4, c: [.4, .9, 1.4] }); } return .9; },
  chuva(f, e, o, n, rage) { e.ch = rage ? 16 : 11; e.ct = 0; return 1.6; },
};
export function chefeStep(f, e, dt) {
  if (e.es > 0 && (e.et -= dt) < 0) { e.et = .07; e.es--; e.ea += .42; const o = e.m.position, y = (f.p.y - o.y) / Math.max(6, Math.hypot(f.p.x - o.x, f.p.z - o.z)); for (const a of [e.ea, e.ea + Math.PI]) { const n = new V(Math.sin(a), y, Math.cos(a)).normalize(); f.shot(o.clone().addScaledVector(n, 3), n, 11, false, 'dardo'); Object.assign(f.shots.at(-1), { l: 3.6, d: .7, c: [1.3, .5, 1] }); } }
  if (e.dash !== undefined) { e.dash += dt; if (e.dash < 0) { e.m.rotation.z = Math.sin(f.t * 60) * .2; if (e.dash > -.3 && !e.dp) { e.dp = f.p.clone().addScaledVector(f.v, .25); const m = f.prop(A().mark, e.dp.x, .05, e.dp.z); m.scale.setScalar(2); (f.mk ||= []).push([m, .8]); } } // trava a mira antes de sair: quem muda de rumo escapa
    else { const q = e.m.position; if (!e.dv) { e.dv = (e.dp || f.p.clone()).clone().sub(q).setLength(34); sfx.roar(); f.w.fx.clarao(q.x, q.y, q.z, '#ffd0f0', 6, .2); f.w.fx.onda(q.x, q.y, q.z, '#ffc8e8', 5, .4); } q.addScaledVector(e.dv, dt); q.y = Math.max(3, q.y); if (Math.random() < dt * 45) f.w.fx.smoke(q.x, q.y, q.z, .4, '#ffc8e8');
      // Riscos de velocidade: o brilho estica para onde anda. Saem num anel em volta do chefe e abrem para fora, para riscar a tela também quando ele vem de frente.
      const d = _a.copy(e.dv).normalize(), u = _b.set(d.z, 0, -d.x); if (u.lengthSq() < 1e-4) u.set(1, 0, 0); u.normalize(); const v = _c.crossVectors(d, u), qt = dt * 150;
      for (let i = Math.floor(qt) + (Math.random() < qt % 1 ? 1 : 0); i > 0; i--) { const a = Math.random() * 6.283, c = Math.cos(a), sn = Math.sin(a), r = 2.2 + Math.random() * 1.8, ao = R(2.5), x = u.x * c + v.x * sn, y = u.y * c + v.y * sn, z = u.z * c + v.z * sn;
        f.w.fx.glows.add({ x: q.x + x * r + d.x * ao, y: q.y + y * r + d.y * ao, z: q.z + z * r + d.z * ao, vx: x * 11 - e.dv.x * .3, vy: y * 11 - e.dv.y * .3, vz: z * 11 - e.dv.z * .3, s: .22 + Math.random() * .2, l: .2 + Math.random() * .12, c: [1.5, .8, 1.25] }); } if (!e.da && e.m.position.distanceTo(f.p) < 3.3 && f.inv <= 0) { e.da = 1; f.hurt(f.hk > 1 ? 10 : 7); f.v.addScaledVector(e.dv, .5); } if (e.dash > .8) { e.dash = undefined; e.v.set(0, 0, 0); } } }
  if (e.ch > 0 && (e.ct -= dt) < 0) { e.ct = .13; e.ch--; const x = f.p.x + f.v.x * .9 + R(5), z = f.p.z + f.v.z * .9 + R(5), m = f.prop(A().mark, x, .05, z); (f.mk ||= []).push([m, 1.35]); f.shot(new V(x, 24, z), new V(0, -1, 0), 18, false, 'dardo'); const s = f.shots.at(-1); s.m.scale.setScalar(1.7); Object.assign(s, { r: .4, c: [.7, 1.3, .3] }); }
  if (f.mk) f.mk = f.mk.filter(q => (q[1] -= dt) > 0 || (solta(f, q[0]), false));
  // Escudo: em dois terços e um terço da vida, o chefe só volta a levar dano quando os três guardas caem.
  if (f.camp && f.ch > 5 && (!f.ralo || f.ralo.a % 12 === 11)) { if (e.esc) { const u = e.esc.material.uniforms; u.t.value = f.t; u.k.value = Math.max(0, u.k.value - dt * 5); if (!f.foes.some(q => q.gd && !q.dead)) { e.m.remove(e.esc); e.esc.geometry.dispose(); e.esc.material.dispose(); e.esc = null; e.cd = 2; sfx.up(); f.say = 'O escudo caiu. Agora!'; f.sayT = 2; } } else if (e.hp > 0 && e.hp < e.max * (e.fz ?? .66)) { e.fz = (e.fz ?? .66) - .33; if (e.fz < 0) e.fz = -1; e.esc = aura(); e.m.add(e.esc); sfx.siren(); f.say = 'Escudo ligado: derrube os 3 guardas'; f.sayT = 3; for (let i = 0; i < 3; i++) { const a = i * 2.1, g = f.foe(f.geo.dr.guarda, e.m.position.x + Math.cos(a) * 6, e.m.position.y + 2, e.m.position.z + Math.sin(a) * 6, f.dhp() * 1.3, 0); g.gd = 1; g.sc = 1.5; } } }
  // Por último, a pose do boneco: antecipação, coice, tranco do tiro levado e a fúria com a vida pela metade.
  if (e.tit?.vive(f, e, dt) === 'furia') { sfx.roar(); f.shake = Math.max(f.shake, .7); f.say = `${f.nm} entrou em fúria!`; f.sayT = 2.2; }
}
