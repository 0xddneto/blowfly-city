// Personagens: Grubz por semente de traits, o Chefão, os drones e o Dedetizador.
import * as THREE from 'three';
import { Kit, C, mix } from './kit.js';
import * as p from './props.js';
import { TRAITS, traits } from './traits.js';
import { boss2 } from './cast2.js';
import { boss1 } from './cast3.js';
import { cabeca, tracos, pele } from './mosca.js';
import { Passo, CASA, ATRASO } from './passo.js';
function seg(k, col, t, r, y, z, i) { const c = mix(col, '#c84a5a', i % 2 ? .1 : 0); k.sph('flesh', t.padrao === 2 && i % 2 ? mix(col, '#4a2060', .6) : c, r, 0, y, z, { sy: .72, seg: 16, sv: 9, f: (a, b) => 1 + .05 * Math.cos(b * 6) }); k.torus('flesh', mix(col, '#5a1a4a', .4), r * .93, .025, 0, y - r * .42, z, { seg: 16, sv: 4 });
  if (t.padrao === 1) for (let j = 0; j < 3; j++) { const a = k.r() * 6.3; k.sph('flesh', mix(col, '#6a2a7a', .55), r * .26, Math.cos(a) * r * .84, y + .04, z + Math.sin(a) * r * .84, { seg: 7, sv: 5 }); }
  if (t.padrao === 3) for (let j = 0; j < 4; j++) { const a = j * 1.57 + i; k.sph('slime', C.acid, r * .17, Math.cos(a) * r * .92, y, z + Math.sin(a) * r * .92, { em: 2.2, seg: 7, sv: 5 }); } }
function grubGeo(t) {
  const col = TRAITS.pele[t.pele][1], tail = new Kit(5), mid = new Kit(6), k = new Kit(7);
  seg(tail, col, t, .24, .2, 0, 0); tail.sph('flesh', mix(col, '#c84a5a', .3), .13, 0, .17, -.22, { seg: 8, sv: 6 }); seg(mid, col, t, .33, .27, 0, 1);
  seg(k, col, t, .42, .33, 0, 2); seg(k, col, t, .41, .62, .02, 3); seg(k, col, t, .385, .9, .07, 4);
  // cabeça
  k.push(0, 1.27, .15); const lip = mix(col, '#d8405a', .35); k.sph('flesh', col, .44, 0, 0, 0, { sy: .95, seg: 20, sv: 13 }); k.sph('flesh', mix(col, '#ff6a7a', .2), .3, 0, -.16, .2, { sx: 1.25, sy: .7, seg: 14, sv: 9 });
  const eye = (x, y, r, z = .33) => { k.sph('flesh', mix(col, '#7a2a6a', .45), r * 1.13, x, y, z - .05, { seg: 14, sv: 9 }); k.sph('plain', '#fff3c4', r, x, y, z, { seg: 14, sv: 10, em: .18, rg: .25 }); k.sph('plain', '#e8303a', r * .5, x, y - .015, z + r * .62, { seg: 10, sv: 7, em: .5 }); k.sph('plain', '#140a18', r * .3, x, y - .015, z + r * .87, { seg: 8, sv: 6 }); k.sph('plain', '#fff', r * .12, x + r * .16, y + r * .2, z + r * 1.0, { em: 1.2, seg: 5, sv: 4 }); };
  const lid = (x, y, r, tilt, amt, z = .33) => k.sph('flesh', mix(col, '#7a3a8a', .3), r * 1.09, x, y, z, { cut: amt, rx: .25, rz: tilt, seg: 14, sv: 6 });
  if (t.olhos === 2) { eye(0, .12, .27, .28); lid(0, .12, .27, 0, .64, .28); } else if (t.olhos === 4) { for (const s of [-1, 1]) { k.box('plain', '#17101f', .34, .24, .1, s * .2, .02, .4, { rg: .12 }); k.box('plain', '#ffb02a', .3, .05, .02, s * .2, .19, .46, { em: .9 }); } k.box('metal', C.yellow, .14, .05, .1, 0, .16, .42); }
  else { for (const s of [-1, 1]) { eye(s * .19, .13, .2); if (t.olhos === 0) lid(s * .19, .13, .2, -s * .1, .52); if (t.olhos === 1) lid(s * .19, .13, .2, s * .5, .54); if (t.olhos === 5) { k.torus('metal', '#3a7ab8', .21, .055, s * .2, .13, .43, { rx: Math.PI / 2, seg: 16, sv: 6 }); } } if (t.olhos === 5) k.torus('plain', '#2a1f36', .44, .045, 0, .13, 0, { seg: 20, sv: 5 }); }
  if (t.boca < 4) { k.sph('plain', '#3a0d20', .19, 0, -.2, .4, { sx: 1.15, sy: t.boca === 2 ? .45 : .6, sz: .5, seg: 12, sv: 7 }); k.torus('flesh', lip, .2, .038, 0, -.2, .45, { rx: 1.45, seg: 16, sv: 5 }); }
  if (t.boca === 0) for (const s of [-1, 1]) k.box('plain', '#fff3cf', .11, .17, .06, s * .06, -.27, .49, { tx: 1.05, em: .15 }); if (t.boca === 1) for (const s of [-1, 1]) k.cyl('plain', '#fff3cf', .05, .005, .24, s * .12, -.24, .48, { seg: 6, em: .2 }); if (t.boca === 2) for (let i = -2; i < 3; i++) k.box('plain', i === 1 ? '#ffc02a' : '#fff3cf', .065, .08, .05, i * .072, -.22, .5 - Math.abs(i) * .02, { em: .2 }); if (t.boca === 3) k.tube('flesh', '#ff4a7a', [[0, -.22, .46], [.03, -.27, .6], [.05, -.44, .62]], w => .075 - w * .02, { seg: 7, soft: .06 }); if (t.boca === 4) { k.torus('flesh', lip, .08, .04, 0, -.2, .47, { rx: 1.5, seg: 12, sv: 5 }); k.sph('plain', '#ff7ac0', .2, 0, -.2, .7, { em: .3, rg: .15, seg: 14, sv: 10 }); }
  k.push(0, .24, -.04, 0, 1, -.12); // chapéu
  [() => { k.sph('plain', C.red, .44, 0, 0, 0, { cut: .5, sy: .82, seg: 18, sv: 6 }); k.box('plain', '#b8241a', .46, .05, .34, 0, .02, -.5, { rx: .25 }); k.sph('plain', C.yellow, .05, 0, .36, 0, { seg: 6, sv: 4 }); k.box('plain', '#fff', .2, .16, .03, 0, .1, .4, { rx: -.4 }); },
  () => { for (let i = 0; i < 7; i++) k.cyl('plain', i % 2 ? '#c04aff' : '#ff3d9a', .1, .01, .42 - Math.abs(i - 3) * .05, 0, .14 - Math.abs(i - 3) * .035, .26 - i * .1, { rx: .5 - i * .28, seg: 6, em: .35 }); },
  () => { k.cyl('plain', '#fffaf0', .36, .42, .26, 0, .06, 0, { seg: 16 }); for (const r of [0, 1.5708]) k.box('plain', C.red, .2, .065, .03, 0, .19, .41, { rz: r, em: .7, y: 0 }); },
  () => { k.sph('plain', C.yellow, .45, 0, .02, 0, { cut: .5, sy: .85, seg: 18, sv: 6, rg: .35 }); k.cyl('plain', C.yellow, .52, .5, .05, 0, .01, .04, { seg: 18 }); k.box('plain', '#ffd86a', .1, .08, .7, 0, .33, 0); k.sph('plain', '#fff6c0', .09, 0, .2, .42, { em: 3, seg: 8, sv: 5 }); },
  () => { k.sph('plain', '#3a2f55', .45, 0, -.02, 0, { cut: .48, sy: 1, seg: 18, sv: 7 }); k.torus('plain', '#594a80', .42, .075, 0, .03, 0, { seg: 18, sv: 6 }); k.sph('plain', C.mag, .1, 0, .45, 0, { seg: 8, sv: 6 }); },
  () => { k.sph('metal', '#5a7a4a', .48, 0, -.03, 0, { cut: .48, sy: .95, seg: 18, sv: 7 }); k.torus('metal', '#3f5a36', .47, .05, 0, .0, 0, { seg: 18, sv: 5 }); k.box('plain', '#fff', .14, .18, .03, .24, .12, .37, { ry: .6, rx: -.3 }); },
  () => { k.cyl('plain', '#241a34', .33, .37, .55, 0, .06, 0, { seg: 16 }); k.cyl('plain', '#241a34', .56, .56, .05, 0, .05, 0, { seg: 18 }); k.cyl('plain', C.acid, .345, .345, .1, 0, .12, 0, { seg: 16, em: .7 }); },
  () => { k.torus('plain', '#ffc83a', .34, .06, 0, .12, 0, { em: .4, rg: .25, seg: 18 }); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; k.cyl('plain', '#ffd85a', .1, .01, .3, Math.cos(a) * .33, .13, Math.sin(a) * .33, { em: .5, seg: 5 }); k.sph('slime', i % 2 ? C.mag : C.acid, .045, Math.cos(a) * .33, .44, Math.sin(a) * .33, { em: 2, seg: 6, sv: 4 }); } },
  () => { k.box('plain', '#ff6a1a', .72, .06, .72, 0, .06, 0); k.cyl('plain', '#ff7a2a', .29, .07, .72, 0, .1, 0, { seg: 14 }); k.cyl('plain', '#fff', .235, .19, .15, 0, .28, 0, { seg: 14, em: .3 }); },
  () => { for (let i = 0; i < 5; i++) k.tube('plain', '#3a2440', [[(i - 2) * .06, .14, 0], [(i - 2) * .1, .28, -.05], [(i - 2) * .18, .33, -.12]], .01, { seg: 4, sv: 4 }); }][t.chapeu](); k.pop(); k.pop();
  [() => { }, () => { k.torus('plain', '#241a34', .4, .07, 0, 1.0, .08, { seg: 18 }); for (let i = 0; i < 10; i++) { const a = i * .628; k.cyl('metal', '#e8e4f0', .045, .005, .16, Math.cos(a) * .45, 1.0, .08 + Math.sin(a) * .45, { rz: -Math.cos(a) * 1.57, rx: Math.sin(a) * 1.57, seg: 5 }); } }, () => { for (let i = 0; i < 15; i++) { const a = i / 14 * 3.4 - .13; k.torus('plain', '#ffc83a', .06, .025, Math.cos(a) * .42, .95 - Math.sin(a) * .16, .08 + Math.sin(a) * .42, { rx: i % 2 ? 1.57 : 0, seg: 8, sv: 4, em: .5, rg: .2 }); } k.sph('plain', '#ffd85a', .11, 0, .7, .5, { sz: .4, em: .7 }); }, () => { k.torus('stripe', '#fff', .4, .1, 0, 1.0, .08, { seg: 18, sv: 7 }); k.box('stripe', '#fff', .2, .46, .08, .2, .5, .45, { rx: .1 }); }, () => { k.push(0, .45, -.45); p.tank(k, 0, 0, 0, .2, .45); k.pop(); }, () => p.eyeball(k, .37, .72, .2, .12, 1.1, '#6aff2a')][t.acessorio]();
  return [tail.geo(), mid.geo(), k.geo()];
}
// Uma malha só com 5 ossos: cauda, meio, frente (o apoio), peito e cara. Cada ponto dobra conforme a altura, então o corpo curva macio entre os anéis.
function junta(g) {
  const at = {}, n = g.map(x => x.attributes.position.count), N = n[0] + n[1] + n[2]; for (const k of ['position', 'normal', 'uv', 'color', 'aMat']) { const w = g[0].attributes[k].itemSize, a = new Float32Array(N * w); let o = 0; for (const x of g) { a.set(x.attributes[k].array, o); o += x.attributes[k].array.length; } at[k] = new THREE.BufferAttribute(a, w); }
  const P = at.position.array, SI = new Uint16Array(N * 4), SW = new Float32Array(N * 4), sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  for (let i = 0; i < N; i++) { const q = i < n[0] ? 0 : i < n[0] + n[1] ? 1 : 2; if (q < 2) { P[i * 3 + 2] += CASA[q]; SI[i * 4] = q; SW[i * 4] = 1; continue; } const y = P[i * 3 + 1], a = sm(.3, .78, y), b = sm(.9, 1.2, y); SI.set([2, 3, 4, 0], i * 4); SW.set([1 - a, a * (1 - b), a * b, 0], i * 4); }
  const r = new THREE.BufferGeometry(); for (const k in at) r.setAttribute(k, at[k]); r.setAttribute('skinIndex', new THREE.BufferAttribute(SI, 4)); r.setAttribute('skinWeight', new THREE.BufferAttribute(SW, 4));
  if (g[0].index) { const I = []; let o = 0; g.forEach((x, q) => { for (const v of x.index.array) I.push(v + o); o += n[q]; }); r.setIndex(I); } return r;
}
// Material próprio (mesmo desenho): alternar malha com e sem osso no mesmo material custa caro no three.js.
const peles = new WeakMap(), sombra = new THREE.MeshDepthMaterial(), pelo = m => { let c = peles.get(m); if (!c) { c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = () => 'grub'; peles.set(m, c); } return c; };
const gc = new Map(), ESFERA = new THREE.Sphere(new THREE.Vector3(0, .8, -.2), 1.7);
export class Grub {
  constructor(no, mat) {
    let g = gc.get(no); if (!g) gc.set(no, g = junta(grubGeo(traits(no)))); this.no = no; this.g = new THREE.Group(); const B = (z, y = 0) => { const b = new THREE.Bone(); b.position.set(0, y, z); return b; };
    this.tail = B(CASA[0]); this.mid = B(CASA[1]); this.head = B(0); this.peito = B(.02, .6); this.cara = B(.08, .45); this.head.add(this.peito); this.peito.add(this.cara);
    const m = this.m = new THREE.SkinnedMesh(g, pelo(mat)); m.add(this.tail, this.mid, this.head); m.updateMatrixWorld(true); m.bind(new THREE.Skeleton([this.tail, this.mid, this.head, this.peito, this.cara])); m.boundingSphere = ESFERA; m.customDepthMaterial = sombra; m.castShadow = m.receiveShadow = true; this.g.add(m);
    this.ph = no % 7; this.pa = new Passo(no * .377); this.mola = { a: 0, va: 0, r: 0, vr: 0 }; this.pose(0, 0);
  }
  // O passo sai de quanto o corpo andou desde o último quadro. vel só quando é o cenário que anda. sp: o quanto se mexe parado.
  pose(t, sp = 1, vel) {
    const G = this.g, e = G.scale.x || 1, ant = this.pa.t, p = this.pa.anda(t, G.position.x, G.position.z, G.rotation.y, e, vel), [A, M, F] = p.p, dt = ant === null ? 0 : Math.max(0, Math.min(.05, t - ant)), v = Math.min(p.v, 7), k = p.corre, an = Math.min(1, p.v / .8), pa = 1 - an, s = Math.sin(t * 1.9 + this.ph), S = Math.sin((p.f - ATRASO[2]) * 6.2832), giro = Math.max(-1, Math.min(1, p.w * .16));
    const arco = p.arco; this.tail.position.set(A.x, A.y, A.z); this.mid.position.set(M.x, Math.max(M.y, arco), M.z); this.head.position.set(F.x, F.y, F.z);
    // Cauda e meio apontam para o anel da frente; o peito torce ao contrário e a cara olha para onde vai.
    this.mid.rotation.y = Math.atan2(F.x - A.x, Math.max(.2, F.z - A.z)); this.tail.rotation.y = Math.atan2(M.x - A.x, Math.max(.12, M.z - A.z)) * .8; this.mid.rotation.x = (A.y - F.y) * .5;
    const q = .03 * S * an * (1 + k) + s * .012 * pa * sp; this.head.scale.set(1 + q, 1 - q * 1.5, 1 + q);
    // A frente vai e volta para apoiar; peito e cara desfazem quase tudo, com atraso de mola, e a cabeça desliza firme.
    const m = this.mola, alvo = .035 * v * an + F.z * -.12, rol = giro * .3; m.va += ((alvo - m.a) * 130 - m.va * 15) * dt; m.a += m.va * dt; m.vr += ((rol - m.vr * .11 - m.r) * 110 - m.vr * 8) * dt; m.r += m.vr * dt;
    this.peito.position.set(-F.x * .5, .6 - F.y * .35, .02 - F.z * .5); this.cara.position.set(-F.x * .38, .45 - F.y * .45, .08 - F.z * .38);
    this.peito.rotation.set(m.a, -this.mid.rotation.y * .35, -m.r * .5 + S * .035 * an); const olha = Math.sin(t * .43 + this.ph * 2) * Math.sin(t * .29 + this.ph) * .5 * pa;
    this.cara.rotation.set(-m.a * .85 + s * .025 * pa * sp, giro * .45 + olha, -m.r * .25 - S * .028 * an + Math.sin(t * 1.1 + this.ph) * .04 * pa);
  }
}
const fgs = new Map(); // corpo do Chefão por BlowFly: a cabeça é a do NFT
export class Fly {
  constructor(mat, s = 1, id = 0, L = 1) {
    let fg = fgs.get(id + ':' + L); if (!fg) { const P = id ? pele(id) : null, k = new Kit(2); k.push(0, .55, .25, 0, .62); id ? cabeca(k, tracos(id), L) : p.flyHead(k, { em: .9 }); k.pop(); k.sph('flesh', P?.s || '#8a6050', .55, 0, -.25, -.05, { sy: 1.05, seg: 16, sv: 11 }); k.sph('flesh', P ? mix(P.s, '#fff', .18) : '#a87866', .42, 0, -.32, .18, { sy: .95, seg: 14, sv: 9 }); for (const s of [-1, 1]) { k.sph('plain', P?.lid || '#7a4ab8', .5, s * .22, -.12, -.12, { sx: .75, seg: 12, sv: 8 }); k.tube('flesh', P?.s || '#7a5348', [[s * .48, .0, .05], [s * .8, -.25, .2], [s * .7, -.42, .55]], w => .11 - w * .04, { seg: 7 }); k.sph('flesh', '#5a3a3a', .11, s * .7, -.42, .58, { seg: 7, sv: 5 }); k.tube('flesh', P?.s || '#7a5348', [[s * .25, -.68, 0], [s * .34, -1, .12], [s * .3, -1.2, -.05]], w => .13 - w * .04, { seg: 7 }); k.box('plain', '#ff3d5a', .22, .13, .36, s * .3, -1.3, .03); } k.torus('plain', C.ink, .5, .06, 0, -.52, 0, { seg: 16, sv: 5 }); k.box('plain', C.yellow, .22, .18, .08, 0, -.6, .5, { em: .6 });
      const w = new Kit(3); w.quad('wing', '#e6fff0', [0, -.1, 0], [2, .1, -.35], [2, .1, -1.5], [0, -.1, -1.1], { uv: [[0, 1], [1, 1], [1, 0], [0, 0]], em: .22 }); fg = [k.geo(), w.geo()]; fgs.set(id + ':' + L, fg); }
    this.g = new THREE.Group(); this.b = new THREE.Mesh(fg[0], mat); this.wl = new THREE.Mesh(fg[1], mat); this.wr = new THREE.Mesh(fg[1], mat); this.wr.scale.x = -1; this.wl.position.set(.22, .15, -.3); this.wr.position.set(-.22, .15, -.3); this.g.add(this.b, this.wl, this.wr); this.g.scale.setScalar(s); this.g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  }
  flap(t) { const a = Math.sin(t * 52) * .75 + .25; this.wl.rotation.z = a; this.wr.rotation.z = -a; }
}
export function droneGeo() { const k = new Kit(9); k.sph('plain', C.yellow, .5, 0, 0, 0, { sy: .7, rg: .3 }); k.torus('hazard', '#fff', .5, .09, 0, 0, 0, { seg: 18 }); k.sph('plain', '#ff2a2a', .2, 0, 0, .42, { em: 3 }); k.cyl('metal', C.steel, .2, .2, .55, 0, -.75, 0, { seg: 10, bot: 1 }); k.cyl('metal', C.ink, .06, .12, .35, 0, -.6, .3, { rx: 1.7, seg: 8, bot: 1 }); for (const [a, b] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) { k.tube('metal', C.ink, [[a * .3, .1, b * .3], [a * .7, .25, b * .7]], .05, { seg: 5, sv: 2 }); k.torus('metal', '#3a3448', .32, .04, a * .75, .3, b * .75, { seg: 14, sv: 4 }); k.box('plain', '#d8f0ff', .6, .02, .06, a * .75, .32, b * .75, { ry: a * b * .8 }); } return k.geo(); }
export const bossGeo = (v = 0) => v > 5 && v < 12 ? boss2(v - 6) : boss1(Math.min(v, 6)); // 12 = Seu Dedé, só retrato
export function eggGeo() { const k = new Kit(1); k.sph('plain', '#ffc83a', .42, 0, 0, 0, { sy: 1.35, em: 1.1, rg: .15, seg: 16, sv: 12 }); for (let i = 0; i < 7; i++) k.sph('slime', C.acid, .1, Math.cos(i * 2.4) * .37, (i - 3) * .12, Math.sin(i * 2.4) * .37, { em: 2, seg: 6, sv: 4 }); return k.geo(); }
export function bagGeo() { const k = new Kit(1); k.box('plank', '#e0a05a', .7, .8, .5, 0, -.4, 0, { tx: 1.08 }); k.box('stripe', '#fff', .74, .25, .54, 0, -.15, 0); k.sph('plain', '#e8963a', .3, 0, .5, 0, { sy: .6 }); return k.geo(); }
