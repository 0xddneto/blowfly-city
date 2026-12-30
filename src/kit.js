// Construtor de malhas: tudo que existe na cidade sai daqui como uma geometria só.
import * as THREE from 'three';
import { L, WORDS } from './tex.js';
import { rng } from './state.js';
const cc = new Map();
export const hex = h => { if (Array.isArray(h)) return h; let c = cc.get(h); if (!c) { const q = new THREE.Color(h); cc.set(h, c = [q.r, q.g, q.b]); } return c; };
export const mix = (a, b, t) => { a = hex(a); b = hex(b); return a.map((v, i) => v + (b[i] - v) * t); };
export const C = { ink: '#1a1322', plum: '#56346a', violet: '#8443c9', rust: '#c2592b', brick: '#b8482f', teal: '#2f9088', tealD: '#1f5a62', cream: '#f0dca8', yellow: '#ffc02a', red: '#e53a2c', acid: '#b4ff1a', mag: '#ff3d9a', steel: '#8296a0', dark: '#3a3448', wood: '#a06a3f', bone: '#efe6cc', slime: '#8dff12', orange: '#ff8a2a', cyan: '#35e0d0' };
const SC = { 0: 3, 1: 2.2, 2: 2, 3: 2, 4: 4, 5: 6, 6: 2.4, 7: 7, 8: 3, 9: 2, 11: 1.4, 12: 1.5, 14: 1 };
const RG = { slime: .12, eye: .15, flesh: .45, metal: .55, plain: .7, win: .4 };
const v = new THREE.Vector3(), nm = new THREE.Matrix3(), q = new THREE.Quaternion(), e = new THREE.Euler(), pv = new THREE.Vector3(), sv = new THREE.Vector3();

export class Kit {
  constructor(seed = 1) { this.p = []; this.n = []; this.u = []; this.c = []; this.m = []; this.r = rng(seed); this.M = new THREE.Matrix4(); this.st = []; this.smoke = []; this.lights = []; }
  push(x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) { this.st.push(this.M.clone()); this.M.multiply(new THREE.Matrix4().compose(pv.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz, 'YXZ')), sv.setScalar(s))); return this; }
  pop() { this.M = this.st.pop(); return this; }
  at(x, y, z) { return v.set(x, y, z).applyMatrix4(this.M).toArray(); }
  vert(a, n, u, c, m) { v.set(...a).applyMatrix4(this.M); this.p.push(v.x, v.y, v.z); v.set(...n).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); this.u.push(u[0], u[1]); this.c.push(c[0], c[1], c[2]); this.m.push(m[0], m[1], m[2], m[3]); }
  mat(l, o) { return [L[l], o.em || 0, o.rg ?? RG[l] ?? .85, o.soft || 0]; }
  quad(l, col, a, b, c, d, o = {}) { // anti-horário visto de fora
    nm.getNormalMatrix(this.M); const C_ = hex(col), m = this.mat(l, o);
    const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ad = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    const n = [ab[1] * ad[2] - ab[2] * ad[1], ab[2] * ad[0] - ab[0] * ad[2], ab[0] * ad[1] - ab[1] * ad[0]];
    const s = 1 / (SC[L[l]] || 1), X = Math.abs(n[0]), Y = Math.abs(n[1]), Z = Math.abs(n[2]);
    const uv = o.uv ? null : Y > X && Y > Z ? p => [p[0] * s, p[2] * s] : X > Z ? p => [p[2] * s, p[1] * s] : p => [p[0] * s, p[1] * s];
    const U = o.uv || [uv(a), uv(b), uv(c), uv(d)], cs = o.cols || [C_, C_, C_, C_];
    for (const i of [0, 1, 2, 0, 2, 3]) this.vert([a, b, c, d][i], n, U[i], cs[i], m);
    return this;
  }
  // y é a base. tx/tz afinam o topo, lx inclina: é o que tira a cara de "caixa".
  box(l, col, w, h, d, x = 0, y = 0, z = 0, o = {}) {
    const rot = o.ry || o.rx || o.rz; if (rot) { this.push(x, y, z, o.ry, 1, o.rx, o.rz); x = y = z = 0; }
    const tx = o.tx ?? 1, tz = o.tz ?? 1, lx = o.lx || 0, lz = o.lz || 0, j = o.j ?? Math.min(w, h, d) * .03, r = () => (this.r() - .5) * 2 * j;
    const P = []; for (const Y of [0, 1]) for (const [a, b] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) P.push([x + a * w / 2 * (Y ? tx : 1) + (Y ? lx : 0) + r(), y + Y * h, z + b * d / 2 * (Y ? tz : 1) + (Y ? lz : 0) + r()]);
    const full = o.face ? [[0, 0], [1, 0], [1, 1], [0, 1]] : null, F = (a, b, c, d, u) => this.quad(l, col, P[a], P[b], P[c], P[d], u && full ? { ...o, uv: full } : o);
    F(0, 1, 5, 4, 1); F(1, 2, 6, 5, 1); F(2, 3, 7, 6, 1); F(3, 0, 4, 7, 1); F(4, 5, 6, 7); if (o.bot) F(3, 2, 1, 0);
    if (rot) this.pop(); return this;
  }
  grid(l, col, nu, nv, f, o = {}) {
    nm.getNormalMatrix(this.M); const c0 = hex(col), c1 = o.col2 ? hex(o.col2) : c0, m = this.mat(l, o), G = [], s = 1 / (SC[L[l]] || 1);
    for (let j = 0; j <= nv; j++) { G.push([]); for (let i = 0; i <= nu; i++) G[j].push(f(i / nu, j / nv)); }
    const E = 1e-3, N = (u, w) => { const a = f(u + E, w), b = f(u - E, w), c = f(u, Math.min(1, w + E)), d = f(u, Math.max(0, w - E)); const du = a.map((p, i) => p - b[i]), dv = c.map((p, i) => p - d[i]); return [dv[1] * du[2] - dv[2] * du[1], dv[2] * du[0] - dv[0] * du[2], dv[0] * du[1] - dv[1] * du[0]]; };
    const NN = G.map((row, j) => row.map((_, i) => N(i / nu, j / nv)));
    const ur = (o.ur || 1) * (l === 'eye' ? 1 : s), vr = (o.vr || 1) * (l === 'eye' ? 1 : s);
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]]) {
      const w = (j + b) / nv, k = o.col2 ? w : 0; this.vert(G[j + b][i + a], NN[j + b][i + a], [(i + a) / nu * ur, w * vr], k ? c0.map((p, t) => p + (c1[t] - p) * k) : c0, m); }
    return this;
  }
  cyl(l, col, r0, r1, h, x = 0, y = 0, z = 0, o = {}) {
    const rot = o.rx || o.rz || o.ry; if (rot) { this.push(x, y, z, o.ry, 1, o.rx, o.rz); x = y = z = 0; }
    const R = Math.max(r0, .001), Q = Math.max(r1, .001), seg = o.seg || 12, bulge = o.bulge || 0;
    this.grid(l, col, seg, bulge ? 5 : 1, (u, w) => { const a = u * 6.2832, rr = R + (Q - R) * w + Math.sin(w * Math.PI) * bulge; return [x + Math.cos(a) * rr, y + h * w, z + Math.sin(a) * rr]; }, { ...o, ur: o.ur || Math.max(1, Math.round(6.28 * R / 2)) * 2, vr: o.vr || h });
    if (!o.open) { this.disc(l, o.top || col, Q, x, y + h, z, seg, o); if (o.bot) this.disc(l, col, R, x, y, z, seg, o, -1); }
    if (rot) this.pop(); return this;
  }
  disc(l, col, r, x, y, z, seg = 12, o = {}, s = 1) { nm.getNormalMatrix(this.M); const c = hex(col), m = this.mat(l, { ...o, em: o.topEm ?? o.em }), P = i => { const a = i / seg * 6.2832; return [x + Math.cos(a) * r, y, z + Math.sin(a) * r]; }, k = 1 / (SC[L[l]] || 1);
    for (let i = 0; i < seg; i++) for (const p of s > 0 ? [[x, y, z], P(i + 1), P(i)] : [[x, y, z], P(i), P(i + 1)]) this.vert(p, [0, s, 0], [p[0] * k, p[2] * k], c, m); return this; }
  // cut 0..1: de onde a esfera começa (0 = inteira, .5 = cúpula)
  sph(l, col, r, x = 0, y = 0, z = 0, o = {}) {
    const rot = o.rx || o.rz || o.ry; if (rot) { this.push(x, y, z, o.ry, 1, o.rx, o.rz); x = y = z = 0; }
    const a0 = -1.55 + 3.1 * (o.cut || 0), a1 = 1.55, sx = o.sx || 1, sy = o.sy || 1, sz = o.sz || 1;
    this.grid(l, col, o.seg || 14, o.sv || 9, (u, w) => { const a = u * 6.2832, b = a0 + (a1 - a0) * w, k = o.f ? o.f(a, w) : 1; return [x + Math.cos(a) * Math.cos(b) * r * sx * k, y + Math.sin(b) * r * sy * k, z + Math.sin(a) * Math.cos(b) * r * sz * k]; }, { ur: l === 'eye' ? 3 : 4, vr: l === 'eye' ? 1.5 : 2, ...o });
    if (rot) this.pop(); return this;
  }
  torus(l, col, R, r, x = 0, y = 0, z = 0, o = {}) {
    const rot = o.rx || o.rz || o.ry; if (rot) { this.push(x, y, z, o.ry, 1, o.rx, o.rz); x = y = z = 0; }
    this.grid(l, col, o.seg || 20, o.sv || 8, (u, w) => { const a = u * 6.2832 * (o.arc || 1), b = w * 6.2832; return [x + (R + r * Math.cos(b)) * Math.cos(a), y + r * Math.sin(b), z + (R + r * Math.cos(b)) * Math.sin(a)]; }, { ur: 4, ...o });
    if (rot) this.pop(); return this;
  }
  tube(l, col, pts, r, o = {}) {
    const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', o.tension ?? .5), rf = typeof r === 'function' ? r : () => r, A = new THREE.Vector3(), Tn = new THREE.Vector3(), X = new THREE.Vector3(), Z = new THREE.Vector3(), up = new THREE.Vector3(.13, .21, .97);
    this.grid(l, col, o.seg || 7, o.sv || pts.length * 4, (u, w) => { w = Math.min(1, Math.max(0, w)); cv.getPoint(w, A); cv.getTangent(w, Tn); X.crossVectors(Tn, up).normalize(); Z.crossVectors(X, Tn); const a = u * 6.2832, k = Math.max(.002, rf(w)); return [0, 1, 2].map(i => A.getComponent(i) + (X.getComponent(i) * Math.cos(a) + Z.getComponent(i) * Math.sin(a)) * k); }, { ur: 2, vr: pts.length, ...o }); return this;
  }
  card(l, col, w, h, x, y, z, o = {}) { this.push(x, y, z, o.ry || 0, 1, o.rx || 0, o.rz || 0); this.quad(l, col, [-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0], { ...o, uv: [[.01, .99], [.99, .99], [.99, .03], [.01, .03]] }); return this.pop(); }
  // Letreiro: caixa escura com moldura e a palavra acesa.
  sign(word, col, w, x, y, z, ry = 0, o = {}) {
    const i = WORDS.indexOf(word), h = w * .25; this.push(x, y, z, ry, 1, o.rx || 0, o.rz || 0);
    this.box('metal', C.ink, w + .12, h + .12, .14, 0, -.06, -.08);
    const v0 = (i % 4) / 4, U = [[0, v0 + .25], [1, v0 + .25], [1, v0], [0, v0]];
    this.quad('sign' + (i >> 2), col, [-w / 2, 0, .02], [w / 2, 0, .02], [w / 2, h, .02], [-w / 2, h, .02], { em: o.em ?? 2.2, uv: U });
    if (o.back) this.quad('sign' + (i >> 2), col, [w / 2, 0, -.18], [-w / 2, 0, -.18], [-w / 2, h, -.18], [w / 2, h, -.18], { em: o.em ?? 2.2, uv: U });
    return this.pop();
  }
  // junta = true: pontos iguais em tudo (lugar, normal, textura, cor e material) viram um só, e a malha sai com índice.
  // Só para quem pede: há código na cidade que emenda os atributos de duas malhas e conta com três pontos por triângulo.
  geo(junta = false) {
    const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.BufferAttribute(new Float32Array(a), n);
    if (junta) return this.soldada(g);
    g.setAttribute('position', F(this.p, 3)); g.setAttribute('normal', F(this.n, 3)); g.setAttribute('uv', F(this.u, 2)); g.setAttribute('color', F(this.c, 3)); g.setAttribute('aMat', F(this.m, 4));
    g.computeBoundingSphere(); g.computeBoundingBox(); return g;
  }
  soldada(g) {
    const S = [[this.p, 3], [this.n, 3], [this.u, 2], [this.c, 3], [this.m, 4]], W = 15, N = this.p.length / 3, a = new Float32Array(N * W); let o = 0;
    for (const [l, w] of S) { for (let i = 0; i < N; i++) for (let j = 0; j < w; j++) a[i * W + o + j] = l[i * w + j]; o += w; }
    // Compara os bits de cada número: só solda o que é idêntico, então a imagem não muda.
    const u = new Uint32Array(a.buffer), mapa = new Map(), de = [], ind = new Uint32Array(N), igual = (x, y) => { for (let j = 0; j < W; j++) if (u[x * W + j] !== u[y * W + j]) return false; return true; };
    for (let i = 0; i < N; i++) { let h = 2166136261; for (let j = 0; j < W; j++) h = Math.imul(h ^ u[i * W + j], 16777619); h >>>= 0; let c = mapa.get(h); while (c !== undefined && !igual(de[c], i)) { h = (h + 1) >>> 0; c = mapa.get(h); } if (c === undefined) { c = de.length; de.push(i); mapa.set(h, c); } ind[i] = c; }
    const n = de.length; o = 0; for (const [nome, w] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3], ['aMat', 4]]) { const b = new Float32Array(n * w); for (let i = 0; i < n; i++) for (let j = 0; j < w; j++) b[i * w + j] = a[de[i] * W + o + j]; g.setAttribute(nome, new THREE.BufferAttribute(b, w)); o += w; }
    g.setIndex(new THREE.BufferAttribute(n > 65535 ? ind : Uint16Array.from(ind), 1)); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
  }
}
