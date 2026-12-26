// Chão da ilha: cada tile vira malha a partir dos vizinhos. Editar o grid = refazer só o terreno tocado.
import * as THREE from 'three';
import { Kit, C, mix, hex } from './kit.js';
import { N, T, P, PN, VENOM, BIOME, LH } from './data.js';
import * as G from './grid.js';
import { rng } from './state.js';
import * as pr from './props.js';
export const H = N * T / 2, wx = x => (x + .5) * T - H, SURF = -.5, SEA = -4.2;
const hash = (x, z, s = 0) => { const v = Math.sin(x * 127.1 + z * 311.7 + s * 74.7) * 43758.5; return v - Math.floor(v); };
const sm = (x, z) => { const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; };
const tint = (x, z, dead, bio) => { const p = BIOME[bio].col, a = sm(x * .19 + 40, z * .19 + 40), b = sm(x * .43 + 9, z * .43 + 60); let c = mix(p[0], p[1], a); c = mix(c, p[2], Math.max(0, b - .45) * 1.25); return dead ? mix(c, '#6a6288', .6) : c; };
// Cor do chão num canto de tile: média dos solos vizinhos, encharcada pelo veneno dos córregos perto.
function soil(S, cx, cz, dead) {
  const X = cx * T - H, Z = cz * T - H; let c = [0, 0, 0], n = 0, w = 0, v = [0, 0, 0];
  for (const [a, b] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) if (G.land(S, cx + a, cz + b)) { const q = tint(X, Z, dead, S.bio[G.parcelOf(cx + a, cz + b)]); c = c.map((e, i) => e + q[i]); n++; }
  for (let b = -2; b < 2; b++) for (let a = -2; a < 2; a++) { const e = G.inside(cx + a, cz + b) && S.canal[G.id(cx + a, cz + b)]; if (!e) continue; const k = (a === -2 || a === 1 || b === -2 || b === 1) ? .16 : .5; w += k; v = v.map((u, i) => u + VENOM[e].col[i] * k); }
  c = c.map(e => e / Math.max(1, n)); if (!w) return c; const k = Math.min(.72, w * .62); return c.map((e, i) => e * (1 - k) + (v[i] / w * .30 + .015) * k);
}

export function buildChunk(S, pi, fl = G.flow(S)) {
  const k = new Kit(pi + 11), mi = new Kit(pi + 77), sl = { p: [], u: [], f: [], e: [], c: [] }, px = pi % PN * P, pz = Math.floor(pi / PN) * P, dead = S.parcels[pi] !== 1, bio = S.bio[pi];
  const rd = (x, z) => G.road(S, x, z), cn = (x, z) => G.canal(S, x, z);
  for (let z = pz; z < pz + P; z++) for (let x = px; x < px + P; x++) {
    const r = rd(x, z), c = cn(x, z), X = wx(x), Z = wx(z), h = hash(x, z), b = G.buildingAt(S, x, z), Y = G.alt(S, x, z) * LH;
    k.push(X, Y, Z);
    if (c) canalTile(k, S, x, z, X, Z, sl, fl, r, Y);
    if (r && !c) { const i = k.p.length; roadTile(k, S, x, z, h); const s = G.ramp(S, x, z); if (s >= 0) rampUp(k, i, s, X, Z); }
    if (r && c) bridge(k, S, x, z);
    if (!r && !c) {
      const y = 0, q = 1, k4 = [soil(S, x, z, dead), soil(S, x + 1, z, dead), soil(S, x, z + 1, dead), soil(S, x + 1, z + 1, dead)], gc = (u, w) => { const a = (u + 1) / 2, e = (w + 1) / 2; return k4[0].map((_, i) => (k4[0][i] * (1 - a) + k4[1][i] * a) * (1 - e) + (k4[2][i] * (1 - a) + k4[3][i] * a) * e); };
      for (const [a, b2] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) { const P2 = [[a, b2 + 1], [a + 1, b2 + 1], [a + 1, b2], [a, b2]];
        nmW(k, P2.map(([u, w]) => [u * q, y, w * q]), P2.map(([u, w]) => gc(u, w)), X, Z); }
      if (!b && !G.lotDeco(S, x, z)) { mi.push(X, Y, Z); scatter(k, mi, x, z, dead, bio); if (bio) wild(k, x, z, bio); const e = G.SIDE.map(([a, b]) => G.inside(x + a, z + b) && S.canal[G.id(x + a, z + b)]).find(Boolean); if (e) seep(mi, x, z, e); mi.pop(); }
    }
    G.SIDE.forEach(([a, b2], s) => { const nx = x + a, nz = z + b2, sea = !G.land(S, nx, nz), lv = G.alt(S, x, z) - (sea ? 0 : G.alt(S, nx, nz)); if (!sea && lv <= 0) return; k.push(0, 0, 0, s * Math.PI / 2);
      if (lv > 0 && !(r && G.ramp(S, nx, nz) === (s + 2) % 4)) terrace(k, S, x, z, s, lv, sea, c, r, b); if (sea) { k.push(0, -lv * LH, 0); cliff(k, x, z, s, c); k.pop(); } k.pop(); });
    k.pop();
  }
  if (dead) { k.push(px * T + P - H, 0, pz * T + P - H); ruins(k, pi, S); k.pop(); }
  const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.Float32BufferAttribute(a, n);
  g.setAttribute('position', F(sl.p, 3)); g.setAttribute('uv', F(sl.u, 2)); g.setAttribute('aF', F(sl.f, 4)); g.setAttribute('aE', F(sl.e, 2)); g.setAttribute('aC', F(sl.c, 3)); g.computeBoundingSphere();
  return { geo: k.geo(), tiny: mi.geo(), slime: g };
}
// Chão com cor por vértice e textura em coordenada de mundo: sem emenda entre tiles.
function nmW(k, P4, cols, X, Z) { const s = 1 / 7; k.quad('dirt', '#fff', ...P4, { cols, uv: P4.map(p => [(p[0] + X) * s, (p[2] + Z) * s]) }); }

function roadTile(k, S, x, z, h) {
  const rd = (a, b) => G.road(S, x + a, z + b), m = G.mask(G.road, S, x, z), X = wx(x), Z = wx(z), s = 1 / 6, col = h > .9 ? '#57506c' : '#655d7c';
  k.quad('asph', col, [-1, -.03, 1], [1, -.03, 1], [1, -.03, -1], [-1, -.03, -1], { cols: [0, 1, 2, 3].map(i => mix('#6d6390', '#8d80ac', hash(x + (i % 3 ? 1 : 0), z + (i < 2 ? 1 : 0), 3))), uv: [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => [(X + a) * s, (Z + b) * s]) });
  for (let q = 0; q < 4; q++) {
    k.push(0, 0, 0, q * Math.PI / 2); const [a, b] = G.SIDE[q], [ra, rb] = G.SIDE[(q + 1) % 4];
    if (!rd(a, b)) { k.box('conc', '#e2d4dc', 2, .16, .42, 0, -.05, .79, { j: 0 }); k.box('plain', '#fff0d0', 2, .17, .07, 0, -.05, .57, { j: 0 }); }
    else if (rd(ra, rb) && !rd(a + ra, b + rb)) k.box('conc', '#e2d4dc', .42, .16, .42, .79, -.05, .79, { j: 0 });
    // faixa de pedestre na chegada de um cruzamento
    if (rd(a, b) && bits(G.mask(G.road, S, x + a, z + b)) > 2 && bits(m) === 2 && !G.canal(S, x + a, z + b)) for (let i = -2; i < 3; i++) flat(k, '#f1e6cd', i * .24, .66, .13, .5);
    else if (rd(a, b) && (m === 5 || m === 10)) flat(k, '#ffc93a', 0, .5, .08, .5);
    k.pop();
  }
  if (h < .1) { k.disc('metal', '#6d6880', .3, .1, -.015, .1, 12); k.torus('metal', '#3a3448', .3, .035, .1, -.02, .1, { seg: 14, sv: 5 }); k.disc('slime', C.slime, .1, .1, 0, .1, 8, { em: 1.2 }); }
  else if (h > .93) k.sph('slime', '#7de81a', .34, .15, -.05, -.1, { sy: .14, em: .55, f: a => 1 + .25 * Math.sin(a * 3 + h * 9), sv: 4 });
}
// Rampa: o tile de rua já pronto é inclinado inteiro, com as normais junto, e ganha as duas laterais.
function rampUp(k, i, s, X, Z) {
  const [a, b] = G.SIDE[s], q = LH / 2; for (; i < k.p.length; i += 3) { k.p[i + 1] += ((k.p[i] - X) * a + (k.p[i + 2] - Z) * b + 1) * q; const y = k.n[i + 1], nx = k.n[i] - a * q * y, nz = k.n[i + 2] - b * q * y, l = Math.hypot(nx, y, nz) || 1; k.n[i] = nx / l; k.n[i + 1] = y / l; k.n[i + 2] = nz / l; }
  for (const v of [-1, 1]) { const vx = b * v, vz = -a * v, e = u => [a * u + vx * 1.01, b * u + vz * 1.01], A = e(-1), B = e(1), P4 = [[A[0], -.05, A[1]], [B[0], -.05, B[1]], [B[0], LH + .1, B[1]], [A[0], .1, A[1]]]; k.quad('brick', '#8d7f98', ...(v < 0 ? P4 : [P4[1], P4[0], P4[3], P4[2]])); }
}
// Paredão entre dois degraus. Lote vira rocha em camadas; rua, prédio e córrego ganham muro de arrimo.
function terrace(k, S, x, z, s, lv, sea, c, r, b) {
  const h = hash(x, z, s + 40), H_ = lv * LH, [a, b2] = G.SIDE[s], [ra, rb] = G.SIDE[(s + 1) % 4], down = c && (sea ? s < 2 : G.canal(S, x + a, z + b2));
  if (down) { // o córrego despenca aqui: muro só até a lâmina, com as duas ombreiras
    const f = sea ? H_ : H_ + 1; k.box('brick', '#8d5a74', 2, f - .1, .3, 0, SURF - f, .84, { j: 0 });
    for (const [e, u, w] of [[-1, -ra, -rb], [1, ra, rb]]) if (!G.canal(S, x + u, z + w)) k.box('conc', mix('#9d92ab', '#c9b8a8', h), .34, H_ + .12, .4, e * .87, -H_, .88, { j: .02 }); return; }
  if (c || r || b) { k.box('brick', c ? '#8d5a74' : '#a07f96', 2.02, H_ - .05, .3, 0, -H_, .87, { j: 0 }); k.box('conc', '#d6c6cf', 2.04, .14, .36, 0, -.18, .89, { j: .015 }); if (lv > 1) k.box('conc', '#8b7f95', 2.04, .1, .34, 0, -H_ / 2, .89, { j: .015 });
    if (b && lv === 1 && b.r === s && !sea && (x === b.x + 1 && s % 2 === 0 || z === b.z + 1 && s % 2)) for (let i = 0; i < 3; i++) k.box('conc', i % 2 ? '#c9b8c4' : '#e2d4dc', 1.3, LH * (3 - i) / 4, .15, 0, -H_, 1.08 + i * .14, { j: .01 }); // escada até a rua
    if (h > .72) { const u = h * 2 - 1.7; k.cyl('metal', C.rust, .17, .17, .26, u, -H_ * .45, .96, { rx: Math.PI / 2, seg: 9 }); k.tube('slime', C.slime, [[u, -H_ * .45, 1.16], [u, -H_ * .6, 1.24], [u, -H_ + .04, 1.22]], w => .07 + .03 * Math.sin(w * 9), { em: 1, seg: 5, sv: 8 }); } return; }
  for (let i = 0; i < lv * 2; i++) { const y = -(i + 1) * LH / 2, t = i / (lv * 2), w0 = .7 + hash(x, z, i + s) * .6; for (const [w, u] of [[w0, -1 + w0 / 2], [2 - w0, w0 / 2]]) k.box('dirt', mix(mix('#9a5f52', '#5a4478', t), '#c08a4a', hash(x + u, z, i + 30 + s) * .45), w + .04, LH / 2 + .03, .42, u, y, .8 + hash(x, z + u, i + 9) * .1, { j: .035 }); }
  if (h > .6) { const u = (h - .8) * 3.6; k.tube('slime', h > .85 ? '#c06aff' : C.slime, [[u, .04, .85], [u, .02, 1.05], [u + .04, -H_ * .5, 1.12], [u, -H_ * (.6 + h * .3), 1.12]], w => .11 * (1 - w * .55) + .02 * Math.sin(w * 11), { em: 1, seg: 6, sv: 9 }); }
  else if (h < .2) pr.mushroom(k, h * 6 - .6, -H_ * .55, 1.05, .34, h < .1 ? '#ff5a8a' : '#ffb02a', .4);
}
const bits = m => (m & 1) + (m >> 1 & 1) + (m >> 2 & 1) + (m >> 3 & 1);
const flat = (k, c, x, z, w, d) => k.quad('conc', c, [x - w / 2, -.018, z + d / 2], [x + w / 2, -.018, z + d / 2], [x + w / 2, -.018, z - d / 2], [x - w / 2, -.018, z - d / 2]);

function bridge(k, S, x, z) {
  const m = G.mask(G.road, S, x, z), ew = m & 10 ? 1 : 0; k.push(0, 0, 0, ew * Math.PI / 2);
  k.box('asph', '#6a6282', 2, .2, 2, 0, -.22, 0, { j: 0, bot: 1 }); flat(k, '#ffc93a', 0, 0, .08, .6);
  for (const s of [-1, 1]) {
    k.box('hazard', '#fff', .16, .26, 2.06, s * .94, -.24, 0, { j: 0 });
    for (const t of [-.85, 0, .85]) k.box('metal', C.rust, .12, .5, .12, s * .92, 0, t);
    k.box('metal', '#e2703a', .1, .1, 2, s * .92, .42, 0); k.box('metal', C.rust, .06, .06, 2, s * .92, .2, 0);
  }
  k.pop();
}
function canalTile(k, S, x, z, X, Z, sl, fl, covered, Y) {
  const cn = (a, b) => G.canal(S, x + a, z + b), h = hash(x, z, 5), hexV = VENOM[S.canal[G.id(x, z)]].hex;
  G.SIDE.forEach(([a, b], q) => {
    const [ra, rb] = G.SIDE[(q + 1) % 4]; k.push(0, 0, 0, q * Math.PI / 2);
    const out = !G.land(S, x + a, z + b), inlet = out && q > 1;
    if ((!cn(a, b) && !out) || inlet) {
      k.quad('brick', '#8d5a74', [-1, -1.5, .76], [1, -1.5, .76], [1, .08, .76], [-1, .08, .76]); // parede vista de dentro
      if (!covered) { for (let i = 0; i < 3; i++) k.box('conc', mix('#9d92ab', '#c9b8a8', hash(x * 3 + i, z, q)), .64, .2, .34, -.66 + i * .66, -.06, .87, { j: .025 }); }
      if (!covered && h > .55) k.tube('slime', hexV, [[h - .5, .12, .74], [h - .5, .0, .69], [h - .48, -.3, .7]], w => .06 + .03 * Math.sin(w * 3), { em: .8, seg: 5, sv: 6 });
      if (inlet) { k.cyl('metal', C.rust, .62, .62, .5, 0, -.35, .9, { rx: -Math.PI / 2, open: 1, seg: 14 }); k.torus('metal', '#e2703a', .62, .1, 0, -.35, .5, { rx: Math.PI / 2 }); }
    } else if (cn(ra, rb) && !cn(a + ra, b + rb)) k.box('conc', '#ab9eb0', .3, 1.6, .3, .86, -1.48, .86);
    k.pop();
  });
  const D = fl.dir(x, z), still = fl.dist[G.id(x, z)] < 0 ? 1 : 0, sub = 4;
  const dirAt = (u, w) => { const nx = x + Math.floor(u * .5), nz = z + Math.floor(w * .5); let a = 0, b = 0, c = 0; for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const tx = nx + i, tz = nz + j; if (G.canal(S, tx, tz)) { const d = fl.dir(tx, tz); a += d[0]; b += d[1]; c++; } } return c ? [a / c, b / c] : D; };
  const colAt = (u, w) => { const nx = x + Math.floor(u * .5), nz = z + Math.floor(w * .5), c = [0, 0, 0]; let n = 0; for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const tx = nx + i, tz = nz + j; if (cn(tx - x, tz - z)) { const v = VENOM[S.canal[G.id(tx, tz)]].col; for (let q = 0; q < 3; q++) c[q] += v[q]; n++; } } return n ? c.map(e => e / n) : VENOM[S.canal[G.id(x, z)]].col; };
  const edge = (u, w) => { let e = 0; G.SIDE.forEach(([a, b], q) => { if (!cn(a, b) && G.land(S, x + a, z + b)) e = Math.max(e, 1 - Math.max(0, .8 - (a * u + b * w)) / .9); }); return e; };
  for (let j = 0; j < sub; j++) for (let i = 0; i < sub; i++) for (const [a, b] of [[0, 1], [1, 1], [1, 0], [0, 1], [1, 0], [0, 0]]) {
    const u = (i + a) / sub * 2 - 1, w = (j + b) / sub * 2 - 1, d = dirAt(u, w);
    sl.p.push(X + u, Y + SURF, Z + w); sl.u.push(X + u, Z + w); sl.f.push(d[0], d[1], 0, still); sl.e.push(edge(u, w), 0); sl.c.push(...colAt(u, w));
  }
  // Cascata: um córrego mais baixo ao lado recebe a queda.
  G.SIDE.forEach(([a, b], q) => { const lv = cn(a, b) ? (G.alt(S, x, z) - G.alt(S, x + a, z + b)) * LH : 0; if (lv <= 0) return; const [ra, rb] = G.SIDE[(q + 1) % 4], col = VENOM[S.canal[G.id(x, z)]].col, el = cn(-ra, -rb) ? 1 : .76, er = cn(ra, rb) ? 1 : .76, rows = 5 + lv * 2, pt = (u, t) => { const w = -el + (el + er) * u, o = .98 + Math.sqrt(t) * (.34 + lv * .07) + Math.sin(u * 9) * .03 * t; return [X + a * o + ra * w, Y + SURF + .015 - t * t * lv, Z + b * o + rb * w]; };
    for (let j = 0; j < rows; j++) for (let i = 0; i < 4; i++) for (const [e, d] of [[0, 1], [1, 1], [1, 0], [0, 1], [1, 0], [0, 0]]) { const u = (i + e) / 4, t = (j + d) / rows; sl.p.push(...pt(u, t)); sl.u.push(X + Z + u * 2, t * lv * 1.6); sl.f.push(0, 2.2, 0, still); sl.e.push(t > .85 ? .95 : Math.abs(u * 2 - 1) * .86, t * .6 + .001); sl.c.push(...col); } });
  // Foz: a gosma despenca da borda da ilha.
  if (fl.dist[G.id(x, z)] === 0) { const q = G.mouth(S, x, z), rows = 9, R = q ? (p => [X + p[2], p[1], Z - p[0]]) : (p => [X + p[0], p[1], Z + p[2]]);
    const pt = (u, t) => [(u * 2 - 1) * (.88 + t * .5), Y + SURF - t * t * (Y + SURF - SEA + .5), 1 + Math.sqrt(t) * 1.75 + Math.sin(u * 9) * .08];
    for (let j = 0; j < rows; j++) for (let i = 0; i < 6; i++) for (const [a, b] of [[0, 1], [1, 1], [1, 0], [0, 1], [1, 0], [0, 0]]) { const u = (i + a) / 6, t = (j + b) / rows; sl.p.push(...R(pt(u, t))); sl.u.push(X + Z + u * 2, t * 4.5); sl.f.push(0, 2.4, 0, 0); sl.e.push(Math.abs(u * 2 - 1) * .9, t + .001); sl.c.push(...VENOM[S.canal[G.id(x, z)]].col); } }
}
function cliff(k, x, z, s, c) {
  const h = hash(x, z, s + 20), w = c && s < 2;
  if (!w) k.box('conc', mix('#8b7f95', '#b3a08c', h), 2.02, .34, .5, 0, -.26, 1.05, { j: .03 });
  let y = w ? -1.2 : -.25;
  for (let i = 0; i < 4; i++) { const hh = 1.15 + hash(x, z, i) * .4, d = w ? .3 + i * .1 : .8 + hash(x, z, i + 7) * .9 + i * .28; k.box('dirt', mix(mix('#7a4a52', '#4d3a6b', i / 3), '#8a6a3c', hash(x, z, i + 30) * .4), 2.16, hh, d + 1, 0, y - hh, .6 + d / 2 - .5, { tz: .86, j: .13 }); y -= hh * .82; }
  if (!w && h > .78) { k.cyl('metal', C.rust, .3, .3, 1.2, .2, -1.6, 1.0, { rx: Math.PI / 2, seg: 10, open: 1 }); k.torus('metal', '#e2703a', .3, .07, .2, -1.6, 2.2, { rx: Math.PI / 2, sv: 6 }); k.tube('slime', C.slime, [[.2, -1.7, 1.9], [.2, -1.8, 2.3], [.2, -3, 2.45], [.2, SEA - .2, 2.6]], w => .15 + w * .12 + .03 * Math.sin(w * 14), { em: 1.1, sv: 18 }); k.sph('slime', C.acid, .55, .2, SEA + .12, 2.6, { sy: .12, em: 1.3, sv: 3, cut: .5, f: a => 1 + .25 * Math.sin(a * 5) }); }
  else if (h < .16) pr.mushroom(k, .3, -1.6, 1.6, .7, '#ff5a8a', .5);
}
// k = o que se vê de longe; m = miudeza, escondida quando a câmera se afasta
function scatter(k, m, x, z, dead, bio) {
  const r = rng(x * 97 + z * 1313);
  for (let i = 0; i < 2 + r() * 3; i++) { const u = r() * 1.7 - .85, w = r() * 1.7 - .85, h = .25 + r() * .4, c = dead ? mix('#6a6480', '#8a7a5a', r()) : mix('#c8f03a', r() < .3 ? '#ff6ac0' : '#4ad07a', r()); for (const a of [0, 1.57]) m.card('leaf', c, .5, h, u, -.01, w, { ry: a + r(), soft: .35 }); }
  for (let i = 0; i < r() * 4; i++) m.sph('dirt', mix('#8b7f95', '#6b5a4a', r()), .06 + r() * .12, r() * 1.8 - .9, .02, r() * 1.8 - .9, { seg: 6, sv: 4, sy: .7 });
  if (r() < .14) k.sph('slime', '#8dff12', .3 + r() * .35, 0, -.02, 0, { sy: .09, em: .8, sv: 4, f: a => 1 + .3 * Math.sin(a * 3 + x) });
  const q = r(); if (bio) return; // cada lote vazio ganha uma pequena história
  if (q < .16) { const c = mix(['#4fd06a', '#b8f03a', '#e05ac8', '#ff8a4a'][Math.floor(r() * 4)], '#7a3aa0', r() * .15); for (let i = 0; i < 3; i++) k.sph('flesh', mix(c, '#fff060', i * .07), .3 + r() * .22, r() - .5, .12 + r() * .12, r() - .5, { sy: .85, seg: 8, sv: 5, soft: .15 }); for (let i = 0; i < 4; i++) k.sph('slime', '#f0ff6a', .06, r() - .5, .5 + r() * .15, r() - .5, { em: 1.2, seg: 4, sv: 3 }); }
  else if (q < .22) { k.push(0, 0, 0, r() * 6); pr.pipe(k, [[-.8, -.1, 0], [-.5, .35, 0], [.4, .35, .1], [.75, -.1, .1]], .14, r() < .5 ? C.rust : '#3a9a8a'); pr.drip(k, 0, .25, .1, .28, .07); k.pop(); }
  else if (q < .27) { k.push(0, 0, 0, r() * 6); k.sph('plain', C.bone, .26, 0, .16, 0, { sy: .85, seg: 10, sv: 7 }); for (const s of [-.1, .1]) k.sph('plain', C.ink, .075, s, .18, .2, { seg: 6, sv: 4 }); k.box('plain', C.bone, .22, .12, .14, 0, 0, .16); k.tube('plain', C.bone, [[.3, .05, .2], [.55, .08, .3], [.8, .05, .2]], .04, { seg: 5 }); k.pop(); }
  else if (q < .33) { k.push(0, 0, 0, r() * 6); for (let i = -2; i < 3; i++) k.box('plank', mix('#c58a4e', '#6a8a7a', r()), .24, .5 + r() * .35, .06, i * .34, -.02, 0, { rz: (r() - .5) * .3 }); k.box('plank', '#8a5a35', 1.7, .1, .05, 0, .28, .05, { rz: .05 }); k.pop(); }
  else if (q < .37) { pr.tire(k, 0, 0, 0, 1); pr.tire(k, .06, .26, .04, .95); pr.mushroom(k, 0, .3, 0, .4, '#ffa02a', .5); }
  else if (q < .47) for (let i = 0; i < 5; i++) { const u = r() * 1.6 - .8, w = r() * 1.6 - .8; m.tube('flesh', '#5ac04a', [[u, 0, w], [u + .04, .2, w], [u, .38, w]], .025, { seg: 4, sv: 3, soft: .3 }); m.sph('plain', ['#ff5ab0', '#ffd23a', '#c06aff'][i % 3], .11, u, .4, w, { sy: .6, em: .5, seg: 7, sv: 4, soft: .3 }); }
  if (r() < .12) pr.mushroom(k, r() - .5, 0, r() - .5, .35, r() < .5 ? '#ff5a8a' : '#ffb02a', .4);
}
// Margem contaminada: poça, bolha e raiz na cor do veneno do córrego ao lado.
function seep(k, x, z, v) {
  const r = rng(x * 53 + z * 911), c = VENOM[v].hex;
  for (let i = 0; i < 2; i++) if (r() < .62) k.sph('slime', c, .22 + r() * .34, r() * 1.5 - .75, -.02, r() * 1.5 - .75, { sy: .1, em: .9, seg: 9, sv: 3, cut: .5, f: a => 1 + .3 * Math.sin(a * 3 + x + i) });
  if (r() < .4) { const u = r() * 1.3 - .65, w = r() * 1.3 - .65; for (let i = 0; i < 3; i++) k.sph('slime', mix(c, '#ffffff', .25), .07 + r() * .1, u + r() * .3, .03, w + r() * .3, { em: 1.1, seg: 6, sv: 4 }); }
}
// O que cresce em cada solo criado pelo dono.
function wild(k, x, z, bio) {
  const r = rng(x * 31 + z * 577 + bio); if (r() > .42) return; const u = r() * .9 - .45, w = r() * .9 - .45;
  if (bio === 1) { if (r() < .5) pr.scrap(k, u, 0, w, .45 + r() * .3, r); else { pr.tire(k, u, 0, w, .8); if (r() < .5) pr.crate(k, -u, 0, -w, .6, r() * 3); } }
  if (bio === 2) { k.sph('slime', '#a6ff2a', .55 + r() * .3, u, -.02, w, { sy: .07, em: .9, seg: 11, sv: 3, cut: .5, f: a => 1 + .25 * Math.sin(a * 3 + x) }); for (let i = 0; i < 6; i++) { const a = r() * 6.28, q = .5 + r() * .3; k.tube('flesh', i % 2 ? '#5a8a2a' : '#7ab03a', [[u + Math.cos(a) * q, 0, w + Math.sin(a) * q], [u + Math.cos(a) * q, .5, w + Math.sin(a) * q], [u + Math.cos(a) * q * 1.2, .95 + r() * .4, w + Math.sin(a) * q]], .03, { seg: 4, sv: 3, soft: .3 }); if (i % 2) k.cyl('plain', '#8a4a2a', .06, .06, .26, u + Math.cos(a) * q, .55, w + Math.sin(a) * q, { seg: 6 }); } }
  if (bio === 3) { pr.mushroom(k, u, 0, w, .9 + r() * 1.1, ['#ff4a92', '#b05aff', '#ffa02a', '#5ad8ff'][Math.floor(r() * 4)], .6); pr.mushroom(k, -u * 1.3, 0, -w * 1.2, .4 + r() * .3, '#ff8ac0', .6); }
  if (bio === 4) { for (let i = 0; i < 3; i++) k.box('conc', mix('#5a4660', '#8a4a4a', r()), .4 + r() * .4, .3 + r() * .7, .4 + r() * .3, u + r() * .8 - .4, -.05, w + r() * .8 - .4, { tx: .4, tz: .5, j: .1, ry: r() * 3 }); k.tube('slime', '#ff7a1a', [[u - .8, .01, w - .3], [u - .2, .02, w + .1], [u + .3, .01, w - .1], [u + .8, .01, w + .4]], .06, { em: 1.8, seg: 4, sv: 6 }); }
}
function ruins(k, pi, S) {
  const r = rng(pi * 7 + 3);
  for (let i = 0; i < 16; i++) { const x = r() * 17 - 8.5, z = r() * 17 - 8.5, gx = Math.round(x), t = r(), ry = r() * 6;
    const tx = Math.round(pi % PN * P + P / 2 - .5 + gx / T), tz = Math.round(Math.floor(pi / PN) * P + P / 2 - .5 + z / T); if ([-1, 0, 1].some(d => G.canal(S, tx + d, tz) || G.road(S, tx + d, tz) || G.road(S, tx, tz + d))) continue;
    k.push(gx, 0, z, ry); if (t < .3) { k.box('brick', '#76525f', 2.4, 1 + r() * 2.4, .4, 0, 0, 0, { tx: .5, lx: .5, j: .12 }); k.box('brick', '#6a4a5a', 1.2, .5, 1, .8, 0, .7, { j: .15 }); } else if (t < .55) pr.scrap(k, 0, 0, 0, 1.1, r); else if (t < .75) pr.deadTree(k, 0, 0, 0, 1 + r()); else if (t < .88) pr.car(k, 0, 0, 0, '#7a6a86', true); else { k.cyl('metal', '#8a7a86', .7, .7, 2.6, 0, .6, 0, { rz: 1.5 }); k.sph('slime', C.slime, .8, 1.3, 0, 0, { sy: .15, em: .9 }); } k.pop(); }
  // cerca de interdição
  for (let s = 0; s < 4; s++) { k.push(0, 0, 0, s * Math.PI / 2); for (let i = -9; i <= 9; i += 3) { k.box('metal', '#8296a0', .12, 1.1, .12, i, 0, 9.75, { lx: (r() - .5) * .2 }); } for (const y of [.55, .85]) k.box('hazard', '#fff', 19, .14, .05, 0, y, 9.77, { j: .02 }); k.pop(); }
}
// Refinaria no horizonte: silhuetas grandes engolidas pela névoa.
export function skyline() {
  const k = new Kit(99), r = k.r;
  for (let i = 0; i < 46; i++) {
    const a = i / 46 * 6.283 + r() * .1, R = 100 + r() * 52, x = Math.cos(a) * R, z = Math.sin(a) * R, t = r(), h = 9 + r() * 24; k.push(x, SEA - .5, z, -a + 1.57 + (r() - .5));
    k.sph('dirt', '#4a3a5e', 9 + r() * 6, 0, -.5, 0, { sy: .24, cut: .5, seg: 9, sv: 4 });
    if (t < .3) { k.cyl('conc', '#8d7f98', 4.4, 2.7, h * .75, 0, 1, 0, { bulge: -.8, seg: 16, open: 1 }); k.torus('hazard', '#fff', 2.75, .22, 0, 1 + h * .75, 0); k.smoke.push([...k.at(0, h * .75 + 2, 0), 4, '#8fae7a']); }
    else if (t < .62) { for (let j = 0; j < 3; j++) { const q = h * (.5 + r() * .6); k.box(r() < .5 ? 'brick' : 'conc', mix('#7a4a6a', '#3f7a84', r()), 4 + r() * 2, q, 4, j * 4.4 - 4.4, 0, r() * 4, { tx: .88, tz: .88, lx: r() - .5 }); for (let y = 2.5; y < q - 2; y += 2.2) for (const u of [-1, 0, 1]) if (r() < .55) k.card('win', r() < .3 ? '#b6ff3a' : '#ffb84a', .7, 1.1, j * 4.4 - 4.4 + u * 1.2, y, 6.1, { em: 2 }); } }
    else if (t < .85) { k.sph('metal', '#8c6a8a', 4.2, 0, 4.6, 0); for (const s of [-3, 3]) k.cyl('metal', C.steel, .25, .25, 5, s, 0, 0); k.tube('metal', C.rust, [[4, 5, 0], [8, 6, 0], [9, 1, 0]], .5); k.box('metal', '#a0583a', 1.3, h, 1.3, 6, 0, 3, { tx: .5, tz: .5 }); k.smoke.push([...k.at(6, h + 1, 3), 2.4, '#b38aa0']); }
    else { k.tube('metal', '#5f4a78', [[-7, 0, 0], [-6, h, 0], [0, h + 4, 0], [6, h, 0], [7, 0, 0]], .8); k.sph('slime', C.slime, 2, 0, h + 2, 0, { em: 1.5 }); k.tube('slime', C.slime, [[0, h + 2, 0], [0, h * .5, 0], [0, 0, 0]], .5, { em: 1.2 }); }
    k.pop();
  }
  return k;
}
