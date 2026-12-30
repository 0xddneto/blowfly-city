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
// ---- Formas do combate do voo: casco, aleta e cor por ponto ----
const EIXO = { x: [[0, 0, 1], [0, 1, 0]], y: [[1, 0, 0], [0, 0, 1]], z: [[-1, 0, 0], [0, 1, 0]] }, cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
// Casco: um corte em superelipse (n = 2 é oval; maior, vai ficando quadrado de canto redondo) que muda de tamanho ao longo de uma espinha.
// est: [x, y, z, raio a, raio b, n, torção]. Entre duas estações a passagem é reta (quina de chapa dobrada) ou macia (liso).
// eixo: para onde a espinha corre. de/ate: abre a casca, como num colete. AB: os dois eixos do corte, quando a peça é inclinada.
function casco(k, l, col, est, o = {}) {
  const [A, B] = o.AB || EIXO[o.eixo || 'z'], N = est.length - 1, a0 = o.de ?? 0, a1 = o.ate ?? 6.2832, pw = (c, e) => Math.sign(c) * Math.abs(c) ** e;
  return k.grid(l, col, o.seg || 10, o.sv || N, (u, w) => {
    const t = Math.min(N - 1e-6, Math.max(0, w * N)), i = Math.floor(t), g = t - i, a = est[i], b = est[i + 1], z = est[i - 1] || a, d = est[i + 2] || b;
    const V = o.liso ? j => cr(z[j] ?? 0, a[j] ?? 0, b[j] ?? 0, d[j] ?? 0, g) : j => (a[j] ?? 0) + ((b[j] ?? 0) - (a[j] ?? 0)) * g, e = 2 / ((a[5] || 2) + ((b[5] || 2) - (a[5] || 2)) * g), an = a0 + (a1 - a0) * u, tw = V(6);
    let ca = pw(Math.cos(an), e) * Math.max(.004, V(3)), sa = pw(Math.sin(an), e) * Math.max(.004, V(4)); if (tw) { const c = Math.cos(tw), s = Math.sin(tw), q = ca * c - sa * s; sa = ca * s + sa * c; ca = q; }
    return [V(0) + A[0] * ca + B[0] * sa, V(1) + A[1] * ca + B[1] * sa, V(2) + A[2] * ca + B[2] * sa]; }, { ur: 2, vr: 1, ...o });
}
// Aleta: lâmina fina de p0 a p1, com a corda afinando (c0 para c1) e a ponta arredondada. Serve de asa, leme e escudo.
function aleta(k, l, col, p0, p1, c0, c1, esp = .02, o = {}) {
  const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], D = o.corda || [0, 0, 1], n = [d[1] * D[2] - d[2] * D[1], d[2] * D[0] - d[0] * D[2], d[0] * D[1] - d[1] * D[0]], m = Math.hypot(...n) || 1, q = o.rec || 0;
  return casco(k, l, col, [[...p0, c0, esp], [...p1, c1, esp * .65], [p1[0] + d[0] * .07 + D[0] * q, p1[1] + d[1] * .07 + D[1] * q, p1[2] + d[2] * .07 + D[2] * q, c1 * .4, esp * .25]], { AB: [D, n.map(v => v / m)], seg: 6, ...o });
}
// Cor por ponto depois da peça pronta: fn(x, y, z) devolve um fator (ou três) para sombra de barriga, friso e desgaste.
const pinta = (k, i0, fn) => { for (let i = i0; i < k.p.length; i += 3) { const f = fn(k.p[i], k.p[i + 1], k.p[i + 2]); if (typeof f === 'number') { k.c[i] *= f; k.c[i + 1] *= f; k.c[i + 2] *= f; } else { k.c[i] *= f[0]; k.c[i + 1] *= f[1]; k.c[i + 2] *= f[2]; } } };
// Ponto na superfície de um casco em pé (eixo y), para costurar peças por cima dele.
const naCasca = (E, an, y, off = 0) => { let i = 0; while (i < E.length - 2 && y < E[i + 1][1]) i++; const a = E[i], b = E[i + 1], t = Math.min(1, Math.max(0, (y - a[1]) / (b[1] - a[1]))), L = j => a[j] + (b[j] - a[j]) * t; return [Math.cos(an) * (L(3) + off), y, L(2) + Math.sin(an) * (L(4) + off)]; };

const fgs = new Map(); // corpo do Chefão por BlowFly: a cabeça é a do NFT
// Kit que monta as mesmas peças com menos gomos: a cabeça do NFT sai com o mesmo desenho e pesa menos. f = 1 não muda nada.
class KitLeve extends Kit {
  constructor(seed, f = 1) { super(seed); this.f = f; }
  menos(n, piso) { return this.f >= 1 || n <= piso ? n : Math.max(piso, Math.round(n * this.f)); }
  grid(l, col, nu, nv, f, o) { return super.grid(l, col, this.menos(nu, 3), this.menos(nv, nv > 8 ? 3 : nv > 2 ? 2 : 1), f, o); }
  disc(l, col, r, x, y, z, seg = 12, o, s) { return super.disc(l, col, r, x, y, z, this.menos(seg, 3), o, s); }
}
// Corpo do Chefão: tórax de ombro largo dentro do colete com a caveira nas costas, cinto com frascos de gosma,
// abdômen listrado e lustroso de varejeira, braços, pernas e tênis. Tudo numa malha só, junto com a cabeça.
function corpoMosca(k, P) {
  const pe = P?.s || '#8a6050', clara = P ? mix(P.s, '#fff', .18) : '#a87866', escura = mix(pe, '#000', .38), col = P ? mix(P.lid, P.st, .5) : '#7a4ab8', deb = P ? mix(P.st, '#fff', .35) : '#c8a8f0', TEN = '#ff3d5a', SOLA = '#fff6e6';
  const T = [[0, .14, 0, .2, .2], [0, .04, -.02, .42, .37], [0, -.2, -.04, .54, .49], [0, -.42, -.05, .49, .45], [0, -.6, -.06, .39, .37]], VE = [[0, .12, 0, .27, .26], [0, .04, -.02, .47, .42], [0, -.2, -.04, .585, .535], [0, -.42, -.05, .535, .495], [0, -.5, -.055, .5, .47]], A0 = 2.07, A1 = 7.354;
  let i0 = k.p.length; casco(k, 'flesh', pe, T, { eixo: 'y', seg: 14, sv: 8, liso: 1 }); pinta(k, i0, (x, y, z) => .8 + .2 * Math.min(1, Math.max(0, (z + .3) / .6))); // as costas ficam na sombra
  k.sph('flesh', clara, .36, 0, -.3, .2, { sy: 1.05, sz: .75, seg: 10, sv: 6 }); // barriga clara
  // colete aberto na frente, com debrum na barra e nas duas lapelas
  i0 = k.p.length; casco(k, 'plain', col, VE, { eixo: 'y', seg: 14, sv: 8, liso: 1, de: A0, ate: A1, rg: .55 }); pinta(k, i0, (x, y) => y > -.02 ? 1.18 : y < -.4 ? .82 : 1);
  k.tube('plain', deb, Array.from({ length: 9 }, (_, i) => naCasca(VE, A0 + (A1 - A0) * i / 8, -.5, .012)), .028, { seg: 4, sv: 16 });
  for (const a of [A0, A1]) k.tube('plain', deb, VE.map(e => naCasca(VE, a, e[1], .008)), .026, { seg: 4, sv: 8 });
  k.grid('flag', '#ffd04a', 5, 4, (u, w) => naCasca(VE, 4.7124 + (.5 - u) * 1.3, -.03 - w * .42, .03), { em: .3 }); // caveira de mosca bordada nas costas
  // cinto, fivela e dois frascos de gosma presos atrás
  casco(k, 'plain', C.ink, [[0, -.5, -.057, .47, .445], [0, -.56, -.06, .5, .47], [0, -.63, -.062, .43, .41]], { eixo: 'y', seg: 14, sv: 2, rg: .4 });
  k.box('plain', C.yellow, .2, .16, .05, 0, -.64, .4, { em: .6 }); k.box('plain', C.ink, .1, .08, .06, 0, -.6, .4);
  for (const s of [-1, 1]) { k.cyl('slime', C.acid, .05, .05, .16, s * .17, -.67, -.5, { seg: 6, em: 2.2 }); k.cyl('metal', C.dark, .058, .058, .035, s * .17, -.51, -.5, { seg: 6 }); }
  // abdômen: sai para trás e para baixo, em gomos, com listra clara
  i0 = k.p.length; casco(k, 'flesh', mix(pe, '#000', .18), [[0, -.58, -.06, .4, .38], [0, -.76, -.15, .41, .41], [0, -.96, -.28, .32, .33], [0, -1.12, -.4, .17, .18], [0, -1.2, -.46, .03, .03]], { eixo: 'y', seg: 12, sv: 8, liso: 1, rg: .22 });
  pinta(k, i0, (x, y) => Math.sin((-.58 - y) / .62 * 15) > .35 ? [2.1, 1.95, 1.7] : .8);
  for (let i = 0; i < 5; i++) { const a = i * 1.257; k.cyl('plain', C.ink, .014, .002, .17, Math.cos(a) * .05, -1.17, -.44 + Math.sin(a) * .05, { seg: 4, open: 1, rx: 2.5 + Math.sin(a) * .35, rz: Math.cos(a) * .35 }); } // cerdas da ponta
  for (const s of [-1, 1]) {
    k.sph('flesh', escura, .12, s * .2, .1, -.36, { seg: 8, sv: 5 }); // raiz da asa
    k.tube('flesh', clara, [[s * .26, -.04, -.42], [s * .4, -.06, -.56], [s * .5, -.02, -.66]], .02, { seg: 4, sv: 4 }); k.sph('flesh', clara, .05, s * .5, -.02, -.66, { seg: 6, sv: 4 }); // balancim
    k.tube('flesh', pe, [[s * .46, -.02, .02], [s * .76, -.28, .12], [s * .66, -.44, .5]], w => .11 - w * .035, { seg: 6, sv: 8 }); k.sph('flesh', escura, .115, s * .66, -.45, .54, { seg: 7, sv: 5 }); k.torus('plain', deb, .085, .03, s * .665, -.435, .44, { rx: 1.35, seg: 8, sv: 3 }); // braço, punho e munhequeira
    k.tube('flesh', pe, [[s * .2, -.74, .04], [s * .31, -1.02, .2], [s * .27, -1.3, .0]], w => .125 - w * .045, { seg: 6, sv: 8 }); k.torus('plain', '#fff', .085, .03, s * .27, -1.27, .01, { seg: 8, sv: 3 }); // perna e meia
    k.push(s * .27, -1.33, 0, s * .12, 1, .45); // tênis de ponta caída: sola, cabedal, biqueira e faixa
    k.box('plain', SOLA, .2, .05, .44, 0, -.1, .1, { tx: .92, tz: .96, bot: 1 });
    casco(k, 'plain', TEN, [[0, -.02, -.12, .05, .05], [0, 0, -.08, .09, .075], [0, .01, .04, .1, .085], [0, -.01, .2, .1, .06], [0, -.03, .31, .07, .035], [0, -.035, .33, .02, .015]], { seg: 8, sv: 5, rg: .4 });
    k.sph('plain', '#fff', .075, 0, -.04, .27, { sy: .55, seg: 6, sv: 3, cut: .35 }); k.box('plain', '#fff', .21, .02, .1, 0, .055, .1); k.pop();
  }
}
// Asa: membrana abaulada, ponta virada para cima, com o recorte de nervuras da textura e a longarina escura na borda da frente.
function asaGeo() {
  const w = new Kit(3), S = (u, v) => [u * 2, -.1 + .2 * u + .09 * Math.sin(v * 3.1416) * (1 - u * .5) + .16 * u * u, -(1 - v) * (1.1 + .4 * u) - v * .35 * u];
  w.grid('wing', '#e6fff0', 8, 4, S, { em: .22 });
  w.tube('plain', '#2a2238', [[.04, .57], [.39, .71], [.7, .68], [.9, .53]].map(([u, v]) => { const q = S(u, v); return [q[0], q[1] + .012, q[2]]; }), t => .04 - t * .028, { seg: 4, sv: 6 });
  return w.geo(true);
}
export class Fly {
  // leve: no voo a mosca inteira cabe em 12 mil triângulos. A cabeça do NFT é montada com menos gomos e o desenho é o mesmo.
  // Sem NFT (as moscas soltas da cidade) ela nunca passa do peso que tinha antes.
  constructor(mat, s = 1, id = 0, L = 1, leve = false) {
    const teto = id ? leve ? 12000 : 0 : 5900, ch = id + ':' + L + ':' + teto; let fg = fgs.get(ch);
    if (!fg) {
      const P = id ? pele(id) : null, asa = asaGeo(), c = new Kit(2), cabe = f => { const k = new KitLeve(2, f); k.push(0, .55, .25, 0, .62); id ? cabeca(k, tracos(id), L) : p.flyHead(k, { em: .9 }); k.pop(); k.f = 1; return k; };
      corpoMosca(c, P); const resto = teto - c.p.length / 9 - 2 * asa.index.count / 3, n = q => q.p.length / 9; let k;
      if (!teto) k = cabe(1);
      else {
        // Duas provas leves dizem como o peso cresce com os gomos (parte fixa mais parte que vai com o quadrado); daí sai o maior fator que cabe.
        // Montar a cabeça cheia só para medir custava mais de um segundo na largada do voo.
        const a = cabe(.35), b = cabe(.6), na = n(a), nb = n(b), c1 = (nb - na) / (.36 - .1225), c0 = na - c1 * .1225; if (na > resto) throw new Error(`Mosca ${id} nível ${L}: a cabeça não coube em ${resto} triângulos`);
        let f = c1 > 0 ? Math.min(1, Math.sqrt(Math.max(.1225, (resto * .98 - c0) / c1))) : 1; k = nb <= resto ? b : a;
        for (let i = 0; i < 6 && f > (nb <= resto ? .6 : .35); i++, f *= .94) { const q = cabe(f); if (n(q) <= resto) { k = q; break; } }
      }
      for (const a of 'pnucm') { const de = c[a], para = k[a]; for (let i = 0; i < de.length; i++) para.push(de[i]); }
      fg = [k.geo(true), asa]; fgs.set(ch, fg);
    }
    this.g = new THREE.Group(); this.b = new THREE.Mesh(fg[0], mat); this.wl = new THREE.Mesh(fg[1], mat); this.wr = new THREE.Mesh(fg[1], mat); this.wr.scale.x = -1; this.wl.position.set(.22, .15, -.3); this.wr.position.set(-.22, .15, -.3); this.g.add(this.b, this.wl, this.wr); this.g.scale.setScalar(s); this.g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  }
  // Batida em oito: sobe e desce, torce a asa na virada e varre um pouco para a frente e para trás.
  flap(t) { const f = t * 52, a = Math.sin(f) * .75 + .25, tw = Math.cos(f) * .3, sw = Math.sin(f + .6) * .12; this.wl.rotation.set(tw, sw, a); this.wr.rotation.set(tw, -sw, -a); }
}
// ---- Drones da dedetizadora ----
const D = { am: C.yellow, am2: '#e08a12', aco: '#6b7480', esc: C.dark, tin: C.ink, olho: '#ff2a2a', vio: '#c08aff' }, _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _Y = new THREE.Vector3(0, 1, 0);
// Hélice de raio 1 com o eixo para cima: cubo, calota e três pás torcidas que amarelam na ponta.
function rotor(k) {
  k.cyl('metal', D.tin, .15, .11, .12, 0, -.05, 0, { seg: 6, bot: 1 }); k.sph('plain', D.am, .11, 0, .07, 0, { cut: .5, sy: 1.3, seg: 6, sv: 3 });
  for (let i = 0; i < 3; i++) { k.push(0, .02, 0, i * 2.0944); casco(k, 'plain', '#dfe8f2', [[.08, 0, 0, .05, .014, 2, .5], [.36, .01, -.03, .15, .014, 2, .3], [.72, .02, -.07, .13, .011, 2, .16], [.97, .025, -.11, .05, .007, 2, .08]], { eixo: 'x', seg: 4, sv: 4, rg: .35, col2: D.am }); k.pop(); }
}
// Olho vermelho da dedetizadora: aro escuro, lente acesa e um brilho. Olha para +z.
function olho(k, x, y, z, r, rx = 0) { k.push(x, y, z, 0, 1, rx); k.torus('metal', D.tin, r * 1.1, r * .32, 0, 0, 0, { rx: 1.5708, seg: 10, sv: 3 }); k.sph('plain', D.olho, r, 0, 0, -r * .2, { sz: .75, em: 3, seg: 9, sv: 5 }); k.sph('plain', '#fff', r * .2, r * .32, r * .34, r * .45, { em: 4, seg: 5, sv: 3 }); k.pop(); }
// Cada papel se lê pela silhueta. R recebe as hélices: [x, y, z, raio, inclinação x, inclinação z, sentido].
const DRONE = {
  // Caça: dardo chato de asa enflechada para a frente, hélice dentro de um aro em cada ponta, cauda em V e o tanque de veneno na barriga.
  caca(k, R) {
    const i0 = k.p.length; casco(k, 'plain', D.am, [[0, .02, .6, .02, .02, 2], [0, .02, .52, .2, .15, 2.6], [0, .03, .28, .29, .19, 3], [0, .03, -.14, .32, .2, 3], [0, .05, -.52, .22, .15, 2.6], [0, .08, -.86, .07, .06, 2], [0, .08, -.94, .012, .012, 2]], { seg: 12, sv: 6, rg: .3 });
    pinta(k, i0, (x, y, z) => y < -.03 ? .5 : z < -.5 ? .86 : 1);
    casco(k, 'hazard', '#fff', [[0, .03, .1, .305, .196, 3], [0, .03, -.1, .326, .206, 3]], { seg: 12, ur: 4, vr: .35 }); casco(k, 'metal', D.tin, [[0, .04, -.3, .3, .19, 3], [0, .045, -.34, .29, .185, 3]], { seg: 12 });
    olho(k, 0, .05, .5, .17, -.12);
    for (const s of [-1, 1]) {
      k.box('metal', D.tin, .26, .05, .2, s * .13, .2, .4, { rz: -s * .42, rx: .3, tx: .8 }); k.box('metal', D.tin, .07, .11, .26, s * .3, 0, .22, { ry: s * .2, tz: .6 }); // sobrancelha brava e entrada de ar
      aleta(k, 'plain', D.am2, [s * .22, .05, -.22], [s * .72, .12, .16], .26, .13, .035); aleta(k, 'hazard', '#fff', [s * .56, .1, .04], [s * .72, .125, .16], .165, .135, .04, { ur: 2 });
      k.torus('metal', D.esc, .27, .04, s * .88, .15, .22, { seg: 14, sv: 4 }); k.cyl('metal', D.aco, .06, .04, .1, s * .88, .06, .22, { seg: 6 }); k.box('metal', D.esc, .5, .03, .05, s * .88, .1, .22, { ry: .5 * s }); R.push([s * .88, .17, .22, .235, 0, 0, s]);
      aleta(k, 'plain', D.am, [s * .06, .1, -.7], [s * .3, .44, -.92], .15, .07, .022); aleta(k, 'hazard', '#fff', [s * .23, .36, -.87], [s * .3, .44, -.92], .09, .07, .026, { ur: 2 });
      k.cyl('metal', D.tin, .03, .04, .36, s * .08, -.1, .26, { rx: 1.5708, seg: 6 }); k.sph('slime', C.acid, .045, s * .08, -.1, .63, { em: 2.5, seg: 5, sv: 3 });
    }
    k.cyl('slime', C.acid, .1, .1, .4, 0, -.21, -.36, { rx: 1.5708, seg: 9, em: 1.5, bot: 1 }); for (const z of [-.38, -.2, 0]) k.cyl('metal', D.aco, .118, .118, .045, 0, -.21, z, { rx: 1.5708, seg: 9, bot: 1 }); // tanque de veneno com cintas
    k.tube('metal', D.tin, [[0, .2, -.3], [0, .42, -.42], [0, .5, -.6]], .014, { seg: 4, sv: 4 }); k.sph('plain', D.olho, .04, 0, .5, -.6, { em: 3, seg: 5, sv: 3 });
  },
  // Fugitivo: fuso comprido de asa reta e fina, hélice de empurrar dentro de um aro na cauda, máscara de ladrão e o saco roubado pendurado.
  fuga(k, R) {
    const CR = '#efe4cf', i0 = k.p.length; casco(k, 'plain', CR, [[0, 0, .84, .02, .02], [0, 0, .78, .12, .11], [0, .02, .4, .19, .17], [0, .03, -.1, .2, .19], [0, .02, -.5, .13, .13], [0, 0, -.76, .07, .07]], { seg: 10, sv: 10, liso: 1, rg: .35 });
    pinta(k, i0, (x, y, z) => z < -.4 ? [.42, .16, .9] : y < -.05 ? .62 : 1);
    casco(k, 'metal', D.tin, [[0, .005, .74, .145, .13], [0, .015, .56, .178, .162]], { seg: 10 }); olho(k, 0, .02, .76, .1, -.08);
    for (const s of [-1, 1]) { const j = k.p.length; aleta(k, 'plain', CR, [s * .16, .1, .05], [s * .95, .2, -.02], .13, .06, .025); pinta(k, j, x => Math.abs(x) > .6 ? [.42, .16, .9] : 1); aleta(k, 'plain', '#8443c9', [s * .95, .2, -.03], [s * 1.0, .4, -.08], .06, .035, .02, { corda: [0, 0, 1] }); }
    k.torus('metal', D.esc, .34, .04, 0, 0, -.84, { rx: 1.5708, seg: 16, sv: 4 }); for (let i = 0; i < 3; i++) { k.push(0, 0, -.8, 0, 1, 0, 1.0472 + i * 2.0944); k.box('metal', D.esc, .04, .34, .07, 0, .03, 0); k.pop(); } R.push([0, 0, -.86, .3, 1.5708, 0, 1]);
    aleta(k, 'plain', '#8443c9', [0, .36, -.84], [0, .62, -.98], .1, .05, .02); aleta(k, 'plain', '#8443c9', [0, -.36, -.84], [0, -.52, -.94], .08, .04, .02); k.sph('plain', C.mag, .05, 0, .66, -1, { em: 3, seg: 5, sv: 3 });
    // o saco da correspondência roubada, com duas cartas saindo
    for (const s of [-1, 1]) k.tube('plank', '#6a4030', [[s * .07, -.13, .06], [s * .03, -.3, .03]], .014, { seg: 4, sv: 2 });
    casco(k, 'plain', '#b9864a', [[0, -.29, .02, .04, .04], [0, -.35, .02, .09, .08], [0, -.5, .03, .2, .17], [0, -.64, .02, .19, .17], [0, -.72, .02, .07, .07]], { eixo: 'y', seg: 8, sv: 6, liso: 1 });
    k.torus('plain', C.red, .085, .022, 0, -.35, .02, { seg: 8, sv: 3 }); k.box('plain', '#fff8e8', .2, .16, .014, .06, -.36, .04, { rz: .4, ry: .4, em: .3 }); k.box('plain', '#ffe9a0', .17, .14, .014, -.06, -.35, 0, { rz: -.35, ry: -.5, em: .3 });
  },
  // Patrulha: helicóptero do holofote. Hélice grande em cima, disco com luz de sirene, a campânula da luz embaixo, patins e cauda com hélice de leme.
  ronda(k, R) {
    const i0 = k.p.length; casco(k, 'plain', D.am, [[0, .3, 0, .1, .1], [0, .25, 0, .3, .3], [0, .1, 0, .6, .56], [0, 0, 0, .66, .6], [0, -.1, 0, .46, .42], [0, -.16, 0, .26, .26]], { eixo: 'y', seg: 14, sv: 5, rg: .3 }); pinta(k, i0, (x, y) => y < -.02 ? .5 : 1);
    casco(k, 'hazard', '#fff', [[0, .05, 0, .652, .598], [0, -.03, 0, .668, .608]], { eixo: 'y', seg: 14, ur: 6, vr: .3 });
    casco(k, 'metal', D.esc, [[0, -.14, 0, .17, .17], [0, -.3, 0, .2, .2], [0, -.46, 0, .33, .33], [0, -.5, 0, .35, .35]], { eixo: 'y', seg: 12 }); k.cyl('plain', '#fff2a0', .31, .31, .02, 0, -.5, 0, { seg: 12, em: 3.2, bot: 1 });
    olho(k, 0, .08, .57, .12); k.sph('plain', '#3a9aff', .08, -.28, .2, .12, { em: 2.6, seg: 6, sv: 3, cut: .4 }); k.sph('plain', D.olho, .08, .28, .2, .12, { em: 2.6, seg: 6, sv: 3, cut: .4 });
    k.cyl('metal', D.tin, .05, .04, .28, 0, .3, 0, { seg: 6 }); R.push([0, .6, 0, .78, 0, 0, 1]);
    casco(k, 'plain', D.am, [[0, .06, -.5, .1, .09], [0, .1, -.85, .05, .05], [0, .14, -1.14, .035, .035]], { seg: 8 }); aleta(k, 'hazard', '#fff', [0, .14, -1.08], [0, .42, -1.2], .09, .05, .02, { ur: 2 }); R.push([.06, .14, -1.12, .2, 0, -1.5708, 1]);
    for (const s of [-1, 1]) k.tube('metal', D.tin, [[s * .32, -.1, .28], [s * .42, -.3, .36], [s * .42, -.32, -.3], [s * .32, -.1, -.26]], .022, { seg: 4, sv: 8, tension: .1 });
  },
  // Guarda: bloco blindado entre dois escudos altos de chapa sextavada, com três garras em volta do projetor que alimenta o escudo do chefe.
  guarda(k, R) {
    casco(k, 'metal', '#57506a', [[0, 0, .34, .2, .2, 4], [0, 0, .26, .34, .34, 4], [0, 0, -.28, .36, .36, 4], [0, 0, -.42, .22, .22, 4]], { seg: 12, sv: 3, rg: .4 }); casco(k, 'hazard', '#fff', [[0, 0, .02, .366, .366, 4], [0, 0, -.14, .37, .37, 4]], { seg: 12, ur: 4, vr: .3 });
    k.sph('metal', D.tin, .2, 0, 0, .33, { sz: .45, seg: 10, sv: 5 }); k.sph('slime', D.vio, .14, 0, 0, .44, { em: 3.2, seg: 8, sv: 5 });
    for (let i = 0; i < 3; i++) { const a = 1.5708 + i * 2.0944, c = Math.cos(a), s = Math.sin(a); k.tube('metal', D.am, [[c * .3, s * .3, .2], [c * .42, s * .42, .5], [c * .2, s * .2, .76]], t => .06 - t * .045, { seg: 5, sv: 6 }); }
    for (const s of [-1, 1]) {
      k.push(s * .62, 0, .04, s * .22); for (const v of [0, Math.PI]) { k.box('plain', D.am, .1, .52, .66, 0, 0, 0, { rx: v, tz: .55, tx: .8, rg: .35 }); k.box('metal', D.tin, .13, .5, .6, 0, 0, 0, { rx: v, tz: .5, tx: .1 }); }
      k.box('hazard', '#fff', .115, .16, .665, 0, -.08, 0, { face: 1 }); for (const z of [-.2, .2]) k.sph('metal', D.aco, .04, s * .06, .3, z, { seg: 5, sv: 3 }); k.pop();
      k.cyl('metal', D.tin, .045, .035, .22, s * .62, .5, .04, { seg: 5 }); R.push([s * .62, .76, .04, .36, 0, 0, s]);
    }
    k.cyl('metal', D.tin, .03, .02, .42, 0, .34, -.1, { seg: 5 }); k.sph('slime', D.vio, .07, 0, .8, -.1, { em: 3.4, seg: 6, sv: 4 }); k.box('metal', D.esc, .42, .3, .2, 0, -.15, -.52, { tx: .8, bot: 1 }); for (const s of [-1, 1]) k.sph('plain', D.olho, .05, s * .12, 0, -.63, { em: 2.4, seg: 5, sv: 3 });
  },
  // Filhote: um olho com uma hélice só, duas aletas e antenas. Nasce em dupla quando a lei da ninhada vale.
  mini(k, R) {
    const i0 = k.p.length; k.sph('plain', D.am, .34, 0, 0, 0, { sy: .85, sz: 1.05, seg: 10, sv: 6, rg: .3 }); pinta(k, i0, (x, y) => y < -.1 ? .55 : 1); olho(k, 0, 0, .3, .19);
    k.cyl('metal', D.tin, .04, .035, .22, 0, .26, 0, { seg: 5 }); R.push([0, .5, 0, .52, 0, 0, 1]);
    for (const s of [-1, 1]) { aleta(k, 'hazard', '#fff', [s * .26, -.05, -.1], [s * .52, -.2, -.3], .11, .05, .022, { ur: 2 }); k.tube('metal', D.tin, [[s * .12, -.26, .1], [s * .17, -.44, .16]], .02, { seg: 4, sv: 2 }); }
  },
};
// tipo: caca, fuga, ronda, guarda ou mini. solto: as hélices saem à parte (userData.rot) para girar no voo e a malha ganha índice.
// Sem isso as pás vêm paradas dentro da malha, para quem só mostra o modelo.
export function droneGeo(tipo = 'caca', solto = false) {
  const k = new Kit(9), R = []; if (!DRONE[tipo]) throw new Error('Drone desconhecido: ' + tipo); DRONE[tipo](k, R);
  if (!solto) for (const [i, [x, y, z, r, rx, rz]] of R.entries()) { k.push(x, y, z, 0, r, rx, rz); k.push(0, 0, 0, .5 + i * .7); rotor(k); k.pop(); k.pop(); }
  const g = k.geo(solto); g.userData.rot = solto ? R : []; return g;
}
// Onde está uma hélice dentro do drone, já girada: r é a linha de userData.rot.
export function rotorMatriz(M, r, ang) { _q.setFromEuler(_e.set(r[4] || 0, 0, r[5] || 0, 'YXZ')).multiply(_q2.setFromAxisAngle(_Y, ang * (r[6] || 1))); return M.compose(_p.set(r[0], r[1], r[2]), _q, _s.setScalar(r[3])); }
// Peças miúdas do voo, todas com índice e de cor clara: a cor final vem por peça, e hélices, tiros e destroços saem num desenho só.
export function miudos() {
  const mk = f => { const k = new Kit(6); f(k); return k.geo(true); };
  return { rotor: mk(rotor),
    // cuspe: gota comprida de cabeça gorda, rabo que afina e duas gotinhas atrás. Aponta para +z, que é para onde ele vai.
    cuspe: mk(k => { const i0 = k.p.length; casco(k, 'slime', '#fff', [[0, 0, .36, .02, .02], [0, 0, .27, .14, .14], [0, 0, .08, .21, .2], [0, 0, -.14, .17, .16], [0, .012, -.4, .09, .08], [0, .03, -.66, .05, .045], [0, .012, -.9, .014, .014]], { seg: 7, sv: 8, liso: 1, em: 2.4 }); pinta(k, i0, (x, y, z) => z < -.25 ? .7 : 1); k.sph('slime', '#fff', .07, .03, .02, -1.08, { em: 2.4, seg: 5, sv: 3 }); k.sph('slime', '#fff', .045, -.025, -.01, -1.3, { em: 2.4, seg: 5, sv: 3 }); }),
    // gás: nuvem de veneno em gomos, a do meio mais acesa
    gas: mk(k => [[0, 0, 0, .21], [.16, .07, .06, .14], [-.14, .1, -.05, .135], [.02, -.13, .12, .13], [-.04, .04, -.18, .125]].forEach(([x, y, z, r], i) => k.sph('slime', i ? '#ffe2cc' : '#fff', r, x, y, z, { em: i ? 1.8 : 2.7, seg: i ? 5 : 7, sv: i ? 3 : 5, f: a => 1 + .1 * Math.sin(a * 3 + i) }))),
    // dardo: ferrão de quatro faces com três aletas. É o tiro de chefe e de sentinela.
    dardo: mk(k => { casco(k, 'plain', '#fff', [[0, 0, .62, .014, .014], [0, 0, .24, .15, .15], [0, 0, -.16, .08, .08], [0, 0, -.56, .014, .014]], { seg: 4, sv: 3, em: 2.8 }); for (let i = 0; i < 3; i++) { const a = i * 2.0944 + .5, c = Math.cos(a), s = Math.sin(a); k.quad('plain', '#fff', [c * .04, s * .04, -.1], [c * .27, s * .27, -.52], [c * .22, s * .22, -.68], [c * .04, s * .04, -.44], { em: 1.5 }); } }),
    // bolha: esfera lustrosa com o reflexo e duas bolhinhas de carona
    bolha: mk(k => { k.sph('plain', '#fff', .24, 0, 0, 0, { em: .85, rg: .1, seg: 10, sv: 7 }); k.sph('plain', '#fff', .07, -.09, .11, .17, { sz: .5, em: 3.2, seg: 5, sv: 3 }); k.sph('plain', '#fff', .08, .24, -.14, -.05, { em: .85, rg: .1, seg: 6, sv: 4 }); k.sph('plain', '#fff', .055, -.2, -.2, .1, { em: .85, rg: .1, seg: 5, sv: 3 }); }),
    // destroços: caco de chapa dobrada e porca
    caco: mk(k => { k.box('plain', '#fff', .34, .045, .26, 0, 0, 0, { tx: .62, tz: .78, lx: .05, bot: 1, rg: .35 }); k.box('plain', '#fff', .2, .04, .2, .17, .02, 0, { rz: .7, tx: .7, bot: 1, rg: .35 }); }),
    porca: mk(k => k.torus('metal', '#fff', .09, .04, 0, 0, 0, { seg: 6, sv: 3 })) };
}
export const bossGeo = (v = 0) => v > 5 && v < 12 ? boss2(v - 6) : boss1(Math.min(v, 6)); // 12 = Seu Dedé, só retrato
export function eggGeo() { const k = new Kit(1); k.sph('plain', '#ffc83a', .42, 0, 0, 0, { sy: 1.35, em: 1.1, rg: .15, seg: 16, sv: 12 }); for (let i = 0; i < 7; i++) k.sph('slime', C.acid, .1, Math.cos(i * 2.4) * .37, (i - 3) * .12, Math.sin(i * 2.4) * .37, { em: 2, seg: 6, sv: 4 }); return k.geo(); }
export function bagGeo() { const k = new Kit(1); k.box('plank', '#e0a05a', .7, .8, .5, 0, -.4, 0, { tx: 1.08 }); k.box('stripe', '#fff', .74, .25, .54, 0, -.15, 0); k.sph('plain', '#e8963a', .3, 0, .5, 0, { sy: .6 }); return k.geo(); }
