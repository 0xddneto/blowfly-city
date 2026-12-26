// Dez prédios × dez níveis. t vai de 0 (barraco) a 1 (mutação total).
import { Kit, C, mix } from './kit.js';
import { B } from './data.js';
import * as p from './props.js';
import { dress } from './deco2.js';
import { SINAL } from './sinais.js';
import { cabeca, tracos, pele } from './mosca.js';
let dono = 0, cab = null; // de quem é a Sede em construção, e quais vértices são da cabeça
const ACC = { sede: '#7a2f8f', burger: '#8f2f9a', ferro: '#5a8a2a', destila: '#2f8a4a', college: '#5a3a9a', hospital: '#2f9a8a', arena: '#8a3a7a', lab: '#5a2fae', cortico: '#a03a8a', mall: '#3a4aae' };

// Corpo em andares empilhados e levemente tortos, com janelas nos quatro lados.
function body(k, o) {
  let y = o.y ?? .2, w = o.w, d = o.d; const fh = o.fh || 1.35, sh = o.shrink ?? .92;
  for (let i = 0; i < o.floors; i++) {
    const top = i === o.floors - 1, col = o.cols ? o.cols[i % o.cols.length] : o.col;
    k.push(i ? (k.r() - .5) * .14 : 0, y, i ? (k.r() - .5) * .1 : 0, i ? (k.r() - .5) * .07 : 0);
    k.box((o.layers || [o.layer])[i % (o.layers || [0]).length], col, w, fh, d, 0, 0, 0, { tx: .965, tz: .965 });
    k.box(o.trimL || 'plank', o.trim || C.tealD, w + .16, .14, d + .16, 0, fh - .08, 0);
    for (const s of [-1, 1]) for (const q of [-1, 1]) k.box('conc', mix(o.trim || C.tealD, '#fff', .25), .16, fh, .16, s * w * .485, 0, q * d * .485, { tx: .9 });
    for (let s = 0; s < 4; s++) { const L = s % 2 ? d : w, D = (s % 2 ? w : d) / 2, n = Math.max(1, Math.round(L / 1.15)); if (o.skip?.(i, s)) continue; k.push(0, 0, 0, s * Math.PI / 2);
      for (let j = 0; j < n; j++) { if (i === 0 && s === 0 && o.door && Math.abs(j - (n - 1) / 2) < .6) continue; const x = (j - (n - 1) / 2) * L / n * .95; if (k.r() < .12) { k.box('plank', '#8a5a35', .7, .16, .08, x, fh * .4, D * .98, { rz: .3 }); k.box('plank', '#a06a3f', .7, .16, .08, x, fh * .55, D * .98, { rz: -.2 }); } else p.win(k, x, fh * .3, D * .975, .52, fh * .46, { frame: o.frame, col: k.r() < (o.t || 0) * .5 ? '#c8ff5a' : o.winCol, awn: k.r() < .3 ? o.awn : 0 }); } k.pop(); }
    k.pop(); y += fh; if (!top) { w *= sh; d *= sh; }
  }
  return { y, w, d };
}
function gable(k, col, w, h, d, y, l = 'shingle') { k.box(l, col, w + .5, h, d + .5, 0, y, 0, { tx: .04, j: .04 }); k.box('metal', C.ink, .18, .12, d + .6, 0, y + h - .05, 0); }

// Laje com vida: mureta, dutos, claraboia, antena parabólica e poça. Só nos prédios de teto reto.
function laje(k, b, o = {}) {
  const X = b.w / 2, Z = b.d / 2, y = b.y, c = o.c || '#cbbfc8'; k.push(0, y, 0);
  for (let i = 0; i < 4; i++) { const a = i % 2 ? Z : X, d = i % 2 ? X : Z; k.push(0, 0, 0, i * Math.PI / 2); k.box('conc', c, a * 2 + .12, .22, .14, 0, -.02, d - .03); k.box('plain', o.t || mix(c, '#000', .3), a * 2 + .2, .06, .2, 0, .19, d - .03); k.pop(); }
  for (const [t, x, z, s] of o.p || []) { k.push(x * X, 0, z * Z, 0, s || 1);
    if (t === 'duto') { k.tube('metal', '#a8a2b4', [[-.45, .05, 0], [-.45, .32, 0], [.35, .32, 0], [.5, .3, .22]], .11, { seg: 8, sv: 14, tension: .15 }); k.torus('metal', '#6d6880', .12, .025, -.05, .32, 0, { rz: 1.57, seg: 9, sv: 4 }); k.cyl('plain', C.ink, .09, .09, .02, .52, .3, .3, { rx: 1.57, seg: 8 }); }
    if (t === 'claraboia') { k.box('metal', C.ink, .7, .14, .5, 0, 0, 0); for (const q of [-1, 1]) k.quad('win', '#ffe9a0', q > 0 ? [-.32, .14, .22] : [.32, .14, -.22], q > 0 ? [.32, .14, .22] : [-.32, .14, -.22], q > 0 ? [.32, .36, 0] : [-.32, .36, 0], q > 0 ? [-.32, .36, 0] : [.32, .36, 0], { em: 1.1 }); k.box('metal', C.ink, .7, .04, .05, 0, .34, 0); }
    if (t === 'prato') { k.box('metal', '#6d6880', .07, .4, .07, 0, 0, 0); k.push(0, .5, 0, .6, 1, -.8); k.sph('metal', '#e8e0ee', .3, 0, .1, 0, { cut: .62, sy: .8, seg: 12, sv: 4, rx: Math.PI }); k.cyl('metal', C.ink, .015, .015, .3, 0, -.08, 0, { seg: 5 }); k.sph('plain', C.red, .045, 0, .24, 0, { em: 2.4, seg: 6, sv: 4 }); k.pop(); }
    if (t === 'ventilador') { k.cyl('metal', '#8a8096', .22, .2, .2, 0, 0, 0, { seg: 10 }); k.sph('metal', '#c9c3cf', .24, 0, .2, 0, { cut: .5, sy: .8, seg: 10, sv: 4 }); for (let i = 0; i < 8; i++) k.box('plain', C.ink, .025, .13, .02, Math.cos(i * .785) * .235, .2, Math.sin(i * .785) * .235, { ry: -i * .785 }); }
    if (t === 'poca') k.sph('slime', C.slime, .3, 0, .015, 0, { sy: .06, em: .9, seg: 12, sv: 4, f: a => .85 + .16 * Math.sin(a * 3) });
    if (t === 'varal') { for (const q of [-.6, .6]) k.box('plank', '#8a5a35', .06, .75, .06, q, 0, 0); k.tube('plain', '#fff', [[-.6, .7, 0], [0, .6, 0], [.6, .7, 0]], .01, { seg: 4, sv: 6 }); [['#ff5a8a', -.35], ['#fff0d0', 0], ['#5ad0e0', .34]].forEach(([h, u], i) => k.quad('plain', h, [u - .12, .26 + i * .04, .02], [u + .12, .26, .02], [u + .13, .62, 0], [u - .13, .62, 0], { soft: .16 })); [['#ff5a8a', -.35], ['#fff0d0', 0], ['#5ad0e0', .34]].forEach(([h, u], i) => k.quad('plain', h, [u + .12, .26, .01], [u - .12, .26 + i * .04, .01], [u - .13, .62, -.01], [u + .13, .62, -.01], { soft: .16 })); }
    k.pop(); } k.pop();
}
// Mutação cumulativa. Todo prédio passa por aqui: é o fio visual que une os dez.
function toxify(k, L, w, d, h, o = {}) {
  const W = w / 2, D = d / 2, r = k.r, sl = o.slime || C.slime;
  // q = corpo de verdade: centro, largura na base e no topo. Sem isso a gosma e o néon seguem o lote e flutuam longe da parede. q.R = corpo redondo.
  const q = { x: 0, z: 0, w, d, ...o.box }; q.tw ??= q.w; q.td ??= q.d; const X = q.w / 2, Z = q.d / 2, TX = q.tw / 2, TZ = q.td / 2, at = y => [X + (TX - X) * Math.min(1, y / h), Z + (TZ - Z) * Math.min(1, y / h)];
  if (L >= 2) { p.barrel(k, W + .35, .2, D * .5, .8); if (L >= 4) p.barrel(k, W + .4, .2, D * .5 - .7, .7, C.orange); }
  if (L >= 3) { if (!q.R) p.pipe(k, [[q.x + X + .05, .3, q.z - Z * .5], [q.x + X + .3, .8, q.z - Z * .5], [q.x + X + .25, h * .8, q.z - Z * .5], [q.x + TX * .7, h + .15, q.z - Z * .5]], .12, C.rust); if (L >= 6 && !q.R) p.pipe(k, [[q.x - X - .05, .5, q.z + Z * .3], [q.x - X - .3, .9, q.z + Z * .3], [q.x - X - .27, h * .9, q.z + Z * .1], [q.x - TX * .5, h + .2, q.z + Z * .1]], .15, '#4a9a8a'); }
  if (L >= 4) { const n = 3 + (L - 4) * 3; for (let i = 0; i < n; i++) { const s = Math.floor(r() * 4), u = (r() - .5) * 1.8, a = u * 3.5, x = q.R ? Math.cos(a) * q.r * 1.04 : s % 2 ? (s === 1 ? 1 : -1) * TX * 1.04 : u * TX * .9, z = q.R ? Math.sin(a) * q.r * 1.04 : s % 2 ? u * TZ * .9 : (s ? -1 : 1) * TZ * 1.04; p.drip(k, q.x + x, h, q.z + z, .3 + r() * (.3 + L * .11), .08 + L * .006, sl); } }
  if (L >= 5) { const n = L - 4; for (let i = 0; i < Math.min(3, n); i++) p.tank(k, -W - .1 + (i % 2) * .1, .2, -D * .7 + i * 1.05, .33 + L * .015, .5 + L * .1, i % 2 ? '#c04aff' : sl); }
  if (L >= 6) for (let i = 0; i < L - 3; i++) { const a = r() * 6.3; p.mushroom(k, Math.cos(a) * (W + .35), .18, Math.sin(a) * (D + .35), .35 + r() * .1 * (L - 4), r() < .5 ? '#ff4a9a' : '#ffa02a', .5); }
  if (L >= 7 && q.R) { k.torus('plain', C.acid, q.R + .04, .045, q.x, q.ny, q.z, { em: 3, seg: 40, sv: 5 }); k.torus('plain', C.mag, q.R + .03, .03, q.x, q.ny + .16, q.z, { em: 3, seg: 40, sv: 5 }); }
  if (L >= 7 && !q.R) { const [a, b] = at(h * .52); for (let i = 0; i < 4; i++) { k.push(q.x, 0, q.z, i * Math.PI / 2); k.box('plain', i % 2 ? C.mag : C.acid, (i % 2 ? b : a) * 2 + .16, .07, .07, 0, h * .52, (i % 2 ? a : b) + .07, { em: 3 }); k.pop(); } }
  if (L >= 8) { p.tentacle(k, W * .9, .2, D * .9, .6, 1.4 + (L - 8) * .5, .26); p.tentacle(k, -W * .95, .2, D * .8, -.7, 1.1 + (L - 8) * .45, .22, '#7a4ae0'); if (L > 8) p.tentacle(k, q.R ? q.x + q.R * .95 : q.x + at(h * .5)[0] * .95, h * .5, q.z - Z * .3, 1.5, 1.7, .22, '#e04a9a'); }
  if (L >= 9) for (let i = 0; i < 3 + (L - 9) * 3; i++) { const s = i % 4, u = (r() - .5) * 1.3, y = h * (.3 + r() * .55), [a, b] = q.R ? [Math.sqrt(Math.max(.1, q.R ** 2 - (y - q.cy) ** 2)), 0] : at(y); k.push(q.x, 0, q.z, s * Math.PI / 2 + (q.R ? u : 0)); p.eyeball(k, q.R ? 0 : u * (s % 2 ? b : a), y, q.R ? a : (s % 2 ? a : b) * .99, .2 + r() * .14, 0, i % 2 ? '#ff3a2a' : '#7aff2a'); k.pop(); }
  if (L >= 9 && !o.halo) { const a = q.R ? q.r : TX * .97, b = q.R ? q.r : TZ * .97, y = h + .02, n = 26; k.tube('slime', sl, Array.from({ length: n + 1 }, (_, i) => { const u = i / n * 6.283, c = Math.cos(u), s = Math.sin(u), m = q.R ? 1 : 1 / Math.max(Math.abs(c), Math.abs(s)); return [q.x + c * m * a, y + .07 * Math.sin(u * 7), q.z + s * m * b]; }), w => .17 + .06 * Math.sin(w * 61) + (L - 9) * .05, { em: .75, sv: 90, seg: 8 }); for (let i = 0; i < (L - 8) * 5; i++) { const u = r() * 6.3; k.sph('slime', sl, .09 + r() * .14, q.x + Math.cos(u) * a * 1.05, y + .2 + r() * .5, q.z + Math.sin(u) * b * 1.05, { em: 1, seg: 8, sv: 6, rg: .1 }); } }
  if (L >= 10 && o.halo) { k.torus('slime', sl, W * 1.05, .1, 0, h + 1.1, 0, { em: 2.6, seg: 34, rx: .12 }); k.torus('plain', C.mag, W * 1.3, .05, 0, h + 1.5, 0, { em: 3, seg: 34, rx: -.16 }); }
}
const F = {
  sede(k, L, t) {
    const w = 3.2 + t * 2.1, n = 1 + Math.floor(L / 2.4), c = mix('#38907f', ACC.sede, t * .75);
    const b = body(k, { layers: ['metal', 'brick'], cols: [c, mix(C.brick, ACC.sede, t * .4)], w, d: w * .92, floors: n, fh: 1.55, trim: mix('#c2592b', '#4a2a6a', t), door: 1, t, awn: C.yellow, shrink: .86 });
    if (L > 3) for (const s of [-1, 1]) { k.push(s * (w / 2 + .15), 0, -.3); const h = 1.8 + L * .33; k.cyl('brick', mix(C.brick, ACC.sede, t * .5), .78, .62, h, 0, .15, 0); k.cyl('shingle', mix('#e0862a', '#8a3ac0', t), .95, .04, 1.1 + t, 0, h + .1, 0, { open: 1 }); p.win(k, 0, h * .55, .66, .4, .6, { col: '#ffd08a' }); if (L > 6) k.sph('slime', C.slime, .2, 0, h + 1.3 + t, 0, { em: 2 }); k.pop(); }
    k.box('metal', C.ink, 1.75, 1.6, .3, 0, .15, w * .46); k.box('metal', '#8a7f96', 1.45, 1.35, .3, 0, .18, w * .46 + .06); k.box('hazard', '#fff', 1.8, .26, .36, 0, 1.6, w * .46 + .04);
    k.sign('SEDE', C.yellow, 1.5 + t * .4, 0, 1.98, w * .46 + .22);
    const s = .62 + t * .85, hy = 2.5 + s * .95 + (n > 1 ? (n - 1) * .55 : .34); // a cabeça do BlowFly dono da ilha cresce e muta com o prédio
    k.push(0, hy, w * .44 - (n > 1 ? .25 : 0), 0, s); cab = [k.p.length / 3]; k.cyl('flesh', pele(dono).s, .62, .5, 1.5, 0, -2.15, -.3, { seg: 14 }); cabeca(k, tracos(dono), L); cab[1] = k.p.length / 3; k.pop();
    for (const q of [-1, 1]) { k.push(q * s * .55, hy + s * .3, w * .3 - .3, 0, 1, -.25, q * .42); k.quad('wing', '#d8ffe6', [0, 0, 0], [q * 2.5 * s, 0, -.25], [q * 2.5 * s, 1.75 * s, -.25], [0, 1.75 * s, 0], { uv: [[0, 1], [1, 1], [1, 0], [0, 0]], em: .15 + t * .5, soft: .06 }); k.pop(); }
    p.flag(k, -b.w * .42, b.y, -b.d * .4, 1.5 + t, C.red); if (L > 2) p.flag(k, b.w * .42, b.y, -b.d * .4, 1.8 + t, C.yellow);
    if (L > 4) p.chimney(k, b.w * .28, b.y - .1, -b.d * .1, 1.3 + t, .3); if (L > 6) p.antenna(k, -b.w * .1, b.y, -b.d * .3, 1.8);
    return [w, w * .92, b.y, { tw: b.w, td: b.d }];
  },
  burger(k, L, t) {
    const w = 2.9 + t * 1.3, n = 1 + (L > 4) + (L > 8), c = mix('#f04a32', ACC.burger, t * .6);
    const b = body(k, { layer: 'plain', col: c, w, d: w * .82, floors: n, fh: 1.3, trim: '#ffe6b0', trimL: 'plain', door: 1, t, frame: '#fff0d0', winCol: '#ffd890' });
    k.box('plain', '#ffe6b0', w + .04, .22, w * .82 + .04, 0, .55, 0); k.push(0, 1.28, w * .41); k.box('stripe', '#fff', w + .3, .07, .8, 0, 0, .3, { rx: .42 }); k.pop(); k.push(w * .5, 1.28, 0, Math.PI / 2); k.box('stripe', '#fff', w * .8, .07, .7, 0, 0, .25, { rx: .42 }); k.pop();
    p.door(k, 0, .2, w * .41, .75, 1, '#ffb02a');
    laje(k, b, { c: '#ffe6b0', t: '#e0483a', p: [['duto', -.55, .62, .9], ['ventilador', .72, .6], ['poca', .55, -.7], ...(L < 4 ? [['ventilador', .7, -.55, .8]] : [])] }); const s = .55 + t * 1.0, y = b.y + .1; k.push(0, y, 0, .2, s); // o hambúrguer apodrece e ganha dentes
    k.cyl('plain', '#d98a3a', 1.15, 1.25, .42, 0, 0, 0, { seg: 20 }); k.cyl('flesh', mix('#6a3322', '#4a7a1a', t * .7), 1.32, 1.32, .34, 0, .42, 0, { seg: 20, bulge: .06 }); k.quad('plain', mix('#ffc02a', C.acid, t), [-1.25, .8, 1.25], [1.25, .8, 1.25], [1.25, .8, -1.25], [-1.25, .8, -1.25], { em: .3 + t });
    for (let i = 0; i < 9; i++) p.drip(k, Math.cos(i * .7) * 1.28, .78, Math.sin(i * .7) * 1.28, .25 + k.r() * .4, .11, L > 4 ? C.slime : '#ffc02a'); k.torus('plain', '#6ad02a', 1.2, .16, 0, .88, 0, { seg: 26, sv: 6 }); k.torus('plain', '#f0403a', 1.05, .13, 0, 1.02, 0, { seg: 20, sv: 5 });
    k.sph('plain', mix('#e8963a', '#b05ac0', t * .55), 1.32, 0, 1.0, 0, { sy: .78, cut: .5, seg: 22, sv: 8, rg: .4 }); for (let i = 0; i < 22; i++) { const a = i * 2.4, q = .25 + (i % 6) * .15; k.sph('plain', '#fff0c8', .075, Math.cos(a) * q * 1.25, 1.0 + 1.03 * Math.sqrt(1 - q * q), Math.sin(a) * q * 1.25, { sy: .6, seg: 5, sv: 3 }); }
    if (L > 5) { p.eyeball(k, -.5, 1.45, 1.0, .34); p.eyeball(k, .5, 1.5, .98, .28); for (let i = -4; i < 5; i++) k.cyl('plain', '#fff2cf', .1, .01, .3, i * .24, .98, 1.22 - Math.abs(i) * .09, { rx: Math.PI, seg: 5 }); } k.pop();
    k.box('metal', C.steel, .14, 2.6 + t, .14, -w * .62, .1, w * .5); k.sign('BF BURGER', '#ffe04a', 1.6 + t * .5, -w * .55, 2.4 + t, w * .5, .3, { back: 1 }); if (L > 3) p.chimney(k, w * .33, b.y - .1, -w * .28, .9 + t, .2); if (L > 1) p.ac(k, -w * .3, b.y, -w * .25);
    return [w, w * .82, b.y, { tw: b.w, td: b.d }];
  },
  ferro(k, L, t) {
    const c = mix('#d8742a', ACC.ferro, t * .6), h = 1.4 + t * 1.8; k.push(-.75, 0, -.7);
    const b = body(k, { layer: 'metal', col: c, w: 2.3 + t * .7, d: 2.2 + t * .5, floors: 1 + (L > 3) + (L > 7), fh: 1.45, trim: '#5a6872', trimL: 'metal', door: 1, t, awn: '#2f9088' }); p.door(k, 0, .2, (2.2 + t * .5) / 2, 1.1, 1.1, '#ffb02a'); gable(k, mix('#4a7a80', '#6a3a8a', t), b.w, .8, b.d, b.y, 'metal'); k.sign('FERRO-VELHO', C.orange, 1.9, 0, 1.75, (2.2 + t * .5) / 2 + .15); k.pop();
    for (let i = 0; i < 2 + L * .5; i++) p.scrap(k, 1.5 - (i % 3) * .5, .15 + Math.floor(i / 3) * .6, -1.5 + (i % 4) * .75, .62 + t * .25);
    const n = Math.floor(L * .8); for (let i = 0; i < n; i++) { k.push(-1.7 + (i % 2) * 1.05, .18 + Math.floor(i / 2) * .52, 1.55, k.r() * .3); k.box('metal', ['#e53a2c', '#2f9088', '#ffb02a', '#7a5ac0'][i % 4], .92, .5, .85, 0, 0, 0, { j: .08 }); k.box('plain', C.ink, .3, .1, .05, 0, .2, .43); k.pop(); }
    k.push(1.35, .15, -.2, -.5); const H = 2.2 + L * .32; for (const [a, q] of [[-.25, -.25], [.25, -.25], [.25, .25], [-.25, .25]]) k.box('metal', C.yellow, .1, H, .1, a, 0, q); for (let y = .4; y < H; y += .55) { k.box('metal', '#c8891a', .56, .06, .56, 0, y, 0); } k.box('metal', C.yellow, .8, .6, .8, 0, H, 0); p.win(k, 0, H + .15, .4, .4, .32); const J = 2 + t; k.box('metal', C.yellow, .16, .16, J, 0, H + .6, J / 2 - .3, { rx: -.12 }); k.box('metal', C.ink, .04, 1.1 + t * .6, .04, 0, H - .5 - t * .4, J - .5); k.cyl('metal', C.red, .42, .5, .22, 0, H - .75 - t * .4, J - .5); if (L > 5) p.car(k, 0, H - 1.65 - t * .4, J - .5, '#8a5ac0', true); k.pop();
    return [4.4, 4.1, b.y, { x: -.75, z: -.7, w: 2.3 + t * .7, d: 2.2 + t * .5, tw: b.w + .5, td: b.d + .5 }];
  },
  destila(k, L, t) {
    const c = mix('#a0583a', ACC.destila, t * .7); k.push(-.8, 0, -.7); const b = body(k, { layer: 'brick', col: c, w: 2.2 + t * .7, d: 2.3 + t * .4, floors: 1 + (L > 2) + (L > 6), fh: 1.4, trim: '#3a4a5a', door: 1, t, winCol: '#d0ff7a', frame: '#3a4a3a' }); p.door(k, 0, .2, (2.3 + t * .4) / 2, .8, 1.1, '#3a9a5a'); k.sign('GOSMA', C.acid, 1.6, 0, 1.7, (2.3 + t * .4) / 2 + .12); p.chimney(k, .5, b.y - .1, -.5, 1.4 + t * 1.6, .28, C.brick, C.acid); if (L > 5) p.chimney(k, -.5, b.y - .1, -.4, .9 + t * 1.4, .24, '#7a4a8a', '#d08aff'); k.pop();
    const n = 1 + Math.floor(L / 3); for (let i = 0; i < n; i++) p.tank(k, 1.35, .18, -1.5 + i * 1.05, .42, 1.1 + t * 1.2 + (i % 2) * .4);
    const r = .55 + t * .6; k.push(.7, .2, 1.45); k.cyl('metal', '#e08a3a', r * .8, r, .3, 0, 0, 0); k.sph('metal', mix('#e07a3a', '#c04aa0', t * .5), r, 0, r + .15, 0, { rg: .3, sy: 1.05, seg: 18 }); k.torus('metal', '#ffd08a', r, .06, 0, r + .15, 0); k.tube('metal', '#ffb06a', [[0, r * 2.1, 0], [0, r * 2.1 + .8, 0], [-.6, r * 2.1 + .9, -.2], [-1.2, r * 1.6, -.5], [-1.4, .6, -.6]], w => .2 - w * .1, { rg: .3 }); k.quad('slime', C.slime, [-.18, r * .8, r + .02], [.18, r * .8, r + .02], [.18, r * 1.5, r * .97], [-.18, r * 1.5, r * .97], { em: 2 }); k.pop();
    p.pipe(k, [[1.35, 1.6 + t, -1.4], [1.35, 2.1 + t, -1.4], [.2, 2.2 + t, -1.1], [-.3, 1.8, -.8]], .14, C.rust); if (L > 3) for (let i = 0; i < 3; i++) p.barrel(k, -1.6 + i * .7, .2, 1.65, .75, i % 2 ? '#3a9a5a' : C.yellow);
    return [4.2, 4, b.y, { x: -.8, z: -.7, w: 2.2 + t * .7, d: 2.3 + t * .4, tw: b.w, td: b.d }];
  },
  college(k, L, t) {
    const w = 3.1 + t * 1.2, c = mix('#c85a3a', ACC.college, t * .6), b = body(k, { layer: 'brick', col: c, w, d: 2.5 + t * .6, floors: 1 + (L > 3) + (L > 7), fh: 1.5, trim: '#f0dcb0', trimL: 'conc', door: 1, t, shrink: .97, frame: '#f0dcb0' }), D = (2.5 + t * .6) / 2, rc = mix('#2f9088', '#6a3ac0', t);
    gable(k, rc, b.w, .9 + t * .4, b.d, b.y); p.door(k, 0, .2, D, .9, 1.1, '#6a3a2a'); for (let i = 0; i < 4; i++) k.cyl('conc', '#fff0d0', .15, .12, 1.5, -.95 + i * .63, .25, D + .62, { seg: 9 }); k.box('conc', '#e8d8b8', 2.5, .2, .95, 0, 1.72, D + .4); k.box('conc', '#f6e6c4', 2.5, .55, .8, 0, 1.9, D + .4, { tx: .06 }); for (let i = 0; i < 3; i++) k.box('conc', '#cbbfc8', 2.5 - i * .2, .1, 1.1 - i * .2, 0, .15 + i * .08, D + .6);
    k.sign('COLLEGE FLY', '#ffe04a', 1.9, 0, 2.5, D + .35); const H = b.y + .6 + t * 1.9; k.box('brick', mix(c, '#fff', .1), 1.15, H, 1.15, 0, .2, -.2, { tx: .92, tz: .92 });
    for (let s = 0; s < 4; s++) { k.push(0, H - .6, -.2, s * Math.PI / 2); k.cyl('plain', '#fff3cc', .4, .4, .08, 0, .35, .53, { rx: Math.PI / 2, em: .9, seg: 16 }); k.torus('metal', C.ink, .4, .06, 0, .35, .6, { rx: Math.PI / 2, sv: 5 }); k.box('plain', C.ink, .06, .3, .04, 0, .35, .64); k.box('plain', C.ink, .06, .22, .04, 0, .35, .64, { rz: 1.9 }); k.pop(); }
    const s = .75 + t * .6; k.push(0, H + .2, -.2, .3, s, .06, .1); k.cyl('plain', '#2c2440', .75, .62, .5, 0, 0, 0); k.box('plain', '#392f55', 2.2, .13, 2.2, 0, .48, 0, { ry: .78 }); k.sph('plain', C.yellow, .12, 0, .66, 0, { em: .5 }); k.tube('plain', C.yellow, [[0, .66, 0], [.7, .68, .6], [.95, .6, .85], [1.0, .1, .9]], .05, { em: .5, soft: .1 }); k.cyl('plain', C.yellow, .06, .15, .45, 1.0, -.3, .9, { em: .5, soft: .1 }); k.pop();
    if (L > 4) for (const q of [-1, 1]) p.flag(k, q * w * .5, .2, D + .4, 2.5, q > 0 ? '#7a4ae0' : C.yellow, .9); return [w, 2.5 + t * .6, b.y, { tw: b.w + .4, td: b.d + .4 }];
  },
  hospital(k, L, t) {
    const w = 3 + t * 1.1, c = mix('#e6efe2', ACC.hospital, t * .45), b = body(k, { layer: 'plain', col: c, w, d: 2.7 + t * .8, floors: 1 + (L > 2) + (L > 5) + (L > 8), fh: 1.3, trim: '#2fb0a0', trimL: 'plain', door: 1, t, winCol: '#b0ffe6', frame: '#2f7f7a', shrink: .95 }), D = (2.7 + t * .8) / 2;
    p.door(k, 0, .2, D, 1.1, 1.05, '#40c8b0'); k.box('metal', '#2fb0a0', 1.8, .1, .9, 0, 1.4, D + .3, { rx: .15 }); k.sign('HOSPITAL', '#ff4a4a', 1.9, 0, 1.6, D + .2); laje(k, b, { c: '#e6efe2', t: '#2fb0a0', p: [['ventilador', -.72, -.62], ['duto', .5, -.68, .85], ['poca', -.7, .1], ...(L < 4 ? [['claraboia', -.62, .62, .75]] : [])] }); const s = .7 + t * .5; k.box('plain', '#fff6e0', 2.1 * s, .14, 2.1 * s, 0, b.y, 0); for (const r of [0, 1.5708]) k.box('plain', '#ff3030', 1.8 * s, .1, .58 * s, 0, b.y + .12, 0, { ry: r, em: .9 });
    k.push(b.w * .28, b.y, -b.d * .42); k.box('metal', C.steel, .1, .5 + t, .1, 0, 0, 0); for (const r of [0, 1.5708]) k.box('plain', '#ff3a3a', 1.0 * s, .3 * s, .2, 0, .9 + t, 0, { rz: r, ry: 0, em: 2.2 }); k.pop();
    k.push(-w * .5 - .1, .16, D + .25, .5, .95); k.box('plain', '#fff2dc', .95, .85, 1.7, 0, .25, -.15); k.box('plain', '#fff2dc', .9, .5, .6, 0, .25, .9, { tz: .7 }); k.box('plain', '#ff3a3a', .98, .16, 1.72, 0, .6, -.15); k.sph('plain', '#ff3030', .13, 0, 1.15, .4, { em: 3 }); k.box('plain', '#8ae0ff', .8, .28, .05, 0, .72, .98, { rx: -.4, em: .5 }); for (const a of [-.45, .45]) for (const q of [-.5, .75]) k.cyl('plain', C.ink, .22, .22, .14, a - .07, .24, q, { rz: -1.57, seg: 9, bot: 1 }); k.pop();
    if (L > 3) p.tank(k, -b.w * .3, b.y, b.d * .28, .32, .7, '#4affd0'); p.ac(k, b.w * .3, b.y, b.d * .3, .9); return [w, 2.7 + t * .8, b.y, { tw: b.w, td: b.d }];
  },
  arena(k, L, t) {
    const R = 2.5 + t * .75, H = 1 + t * 2, n = 18, c = mix('#c2592b', ACC.arena, t * .6);
    k.cyl('dirt', '#ffa050', R - .5, R - .5, .12, 0, .15, 0, { seg: 26 }); k.torus('plain', '#ffe0a0', R * .4, .06, 0, .28, 0, { seg: 24, sv: 4 }); if (L > 6) k.cyl('slime', C.slime, R * .28, R * .28, .06, 0, .25, 0, { em: 1.2, seg: 18 });
    for (let i = 0; i < n; i++) { const a = (i + .5) / n * 6.283, front = i === 4 || i === 5 || i === 3; k.push(Math.cos(a) * R, .15, Math.sin(a) * R, -a + Math.PI / 2); const hh = front ? H * .55 : H * (1 + (i % 3) * .1);
      if (!front) { k.box(i % 2 ? 'metal' : 'plank', i % 3 ? c : mix('#5a7a80', ACC.arena, t * .5), R * .36, hh, .26, 0, 0, 0, { j: .05 }); for (let q = 0; q < 1 + Math.floor(L / 3); q++) k.box('plank', q % 2 ? '#a06a3f' : '#c58a4e', R * .33, .16, .4, 0, .25 + q * .38, -.3 - (2 - q) * .16); if (i % 2) for (let q = 0; q < 2; q++) k.sph('plain', ['#ffd23a', '#ff6aa0', '#8adf3a', '#5ad0e0'][(i + q) % 4], .16, q * .5 - .25, .62 + Math.floor(L / 3) * .3, -.32, { sy: 1.4, seg: 7, sv: 5 }); }
      k.cyl('metal', '#d8cfc0', .1, .01, .55 + t * .7, R * .17, hh, 0, { rx: .2, seg: 6, open: 1 }); k.pop(); }
    for (const s of [-1, 1]) { k.box('brick', '#9a4a5a', .55, H + .8, .55, s * 1.0, .15, R - .12, { tx: .85 }); p.eyeball(k, s * 1.0, H + 1.2, R - .1, .32); } k.box('hazard', '#fff', 2.5, .3, .4, 0, H + .65, R - .12); k.sign('ARENA', '#ff6a2a', 1.8 + t * .4, 0, H + 1.0, R + .1);
    for (let i = 0; i < Math.min(4, 1 + L / 2); i++) { const a = [2.4, .75, 3.9, 5.5][i]; p.flag(k, Math.cos(a) * R, H * .9, Math.sin(a) * R, 1.7 + t, i % 2 ? C.yellow : C.red, 1.1); }
    if (L > 3) for (const a of [-.6, 3.74]) { k.push(Math.cos(a) * (R + .15), .1, Math.sin(a) * (R + .15), -a - 1.57); k.box('metal', C.steel, .14, H + 2.2, .14, 0, 0, 0); k.box('metal', C.ink, 1.1, .55, .2, 0, H + 2, .05, { rx: .4 }); for (const x of [-.3, .3]) k.sph('plain', '#fff0b0', .2, x, H + 2.3, .28, { sz: .4, em: 5, seg: 8, sv: 5 }); k.pop(); }
    if (L > 7) for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; k.tube('metal', '#6d6880', [[Math.cos(a) * R, H, Math.sin(a) * R], [Math.cos(a) * R * .7, H + 1.7, Math.sin(a) * R * .7], [0, H + 2.4, 0]], .07, { seg: 5 }); }
    return [R * 1.9, R * 1.9, H + .3, { R: R + .14, r: R, ny: H * .62, cy: H * .5 }];
  },
  lab(k, L, t) {
    const w = 2.7 + t * .9, c = mix('#8a8aa8', ACC.lab, .2 + t * .6), b = body(k, { layer: 'metal', col: c, w, d: w * .95, floors: 1 + (L > 4) + (L > 8), fh: 1.45, trim: '#4a3a7a', trimL: 'metal', door: 1, t, winCol: '#e0a0ff', frame: '#3a2a5a' }); p.door(k, 0, .2, w * .475, .9, 1.1, '#7a4ae0'); k.sign('LAB', '#d06aff', 1.35, 0, 1.6, w * .475 + .12);
    const r = 1 + t * .5; k.cyl('metal', '#5a4a80', r * 1.12, r * 1.05, .3, 0, b.y, 0, { seg: 20 }); k.push(0, b.y + .28, 0); k.sph('metal', mix('#b8c0d0', '#8a4ae0', t * .6), r, 0, 0, 0, { cut: .5, seg: 20, rg: .35 }); k.box('slime', '#d06aff', .34, r * 1.3, .3, 0, .1, r * .5, { rx: -.62, em: 2 }); k.cyl('metal', '#4a3a6a', .2, .3, 1.2 + t, 0, r * .55, r * .4, { rx: .75, seg: 12 }); k.sph('plain', '#e0a0ff', .26, 0, r * .55 + (1.2 + t) * .73, r * .4 + (1.2 + t) * .68, { em: 3, seg: 9, sv: 6 }); k.pop();
    k.push(w * .5 + .25, .15, .9); const H = 1.4 + L * .25; k.cyl('metal', C.steel, .4, .16, H, 0, 0, 0, { seg: 10 }); for (let y = .3; y < H; y += .3) k.torus('metal', '#ff9a4a', .42 - y / H * .2, .06, 0, y, 0, { seg: 12, sv: 5 }); k.sph('plain', '#c8a0ff', .3 + t * .15, 0, H + .25, 0, { em: 2.6 }); k.pop();
    if (L > 2) { k.push(-w * .5 - .2, .15, .8); k.cyl('metal', C.steel, .45, .45, .25, 0, 0, 0); k.cyl('slime', '#5ad8ff', .38, .38, 1 + t * .5, 0, .25, 0, { em: .45 }); k.sph('flesh', '#ff8ab8', .3, 0, .85 + t * .3, .16, { sx: 1.1, em: .6, f: (a, q) => 1 + .1 * Math.sin(a * 6) * Math.cos(q * 5) }); k.cyl('metal', C.steel, .45, .3, .2, 0, 1.25 + t * .5, 0); k.pop(); }
    if (L > 5) p.antenna(k, -b.w * .35, b.y, -b.d * .35, 2); return [w, w * .95, b.y, { tw: b.w, td: b.d }];
  },
  cortico(k, L, t) {
    // Uma maçã podre gigante vira prédio: os Grubz moram nos buracos.
    const s = 1 + t * .95, c = mix('#e8483a', ACC.cortico, t * .65), y = .15; k.push(-.1, y, -.35, .3, s); k.sph('plain', c, 1.45, 0, 1.3, 0, { rg: .35, seg: 24, sv: 16, sy: .95, f: (a, b) => 1 - .16 * Math.pow(Math.max(0, Math.sin(b)), 6) + .04 * Math.sin(a * 5) * Math.cos(b), col2: mix('#ffb03a', '#a0e02a', t) });
    k.tube('plank', '#6a4030', [[0, 2.4, 0], [.1, 2.9, 0], [.35, 3.3, .1]], w => .13 - w * .05); k.push(.2, 2.75, 0, .4, 1, 0, -.4); k.quad('wing', '#7ae03a', [0, 0, 0], [1.3, 0, 0], [1.3, .8, .2], [0, .8, .2], { uv: [[0, 1], [1, 1], [1, 0], [0, 0]], soft: .12 }); k.pop();
    k.sph('flesh', '#f6e0a0', .72, .95, 1.7, .75, { seg: 12, sv: 9 });
    const n = 3 + Math.floor(L * .8); for (let i = 0; i < n; i++) { const a = 1.57 + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * .62, h = [1.2, 1.85, .75][i % 3], R = Math.sqrt(Math.max(.2, 2.1 - ((h - 1.3) / .95) ** 2)); k.push(Math.cos(a) * R, h, Math.sin(a) * R, -a + 1.57); k.torus('flesh', '#c8783a', .24, .075, 0, 0, 0, { rx: 1.57, sv: 6, seg: 12 }); k.cyl('plain', i % 3 ? '#ffc05a' : '#c8ff5a', .23, .23, .03, 0, 0, -.02, { rx: 1.57, em: 1.8, seg: 10 }); if (i % 2) { k.sph('flesh', ['#f5e2a8', '#ff9ab8', '#9ae08a'][i % 3], .17, 0, -.03, .1, { sy: 1.1, seg: 9 }); for (const q of [-.07, .07]) { k.sph('plain', '#fff', .06, q, .04, .25, { seg: 6, sv: 4, em: .4 }); k.sph('plain', C.ink, .03, q, .03, .3, { seg: 5, sv: 3 }); } } k.pop(); } k.pop();
    const m = Math.floor(L / 2.5); for (let i = 0; i <= m; i++) { k.push([1.55, -1.75, 1.6, -1.6, 0][i], .15, [1.35, 1.35, -1.4, -1.6, 1.9][i], k.r() * .4 - .2, .85); const hh = 1 + (i % 2) * .5; k.box(i % 2 ? 'metal' : 'plank', ['#3fa89a', '#d8743a', '#8a5ac0', '#c0a03a'][i % 4], 1.15, hh, 1.1, 0, 0, 0); gable(k, ['#e07a3a', '#5a4a90', '#3a8a7a'][i % 3], 1.0, .5, 1.0, hh, 'metal'); p.door(k, 0, .05, .55, .45, .7, '#ffc02a'); k.pop(); }
    k.sign('CORTIÇO', '#ff6ad0', 1.7, 0, .35, 1.75 + t * 1.05, 0, { rx: -.1 }); if (L > 3) p.pipe(k, [[1.6, .4, 1.2], [1.9, 1, .3], [1.5, 1.7 + t, .2]], .1, '#4a9a8a'); return [3 * s, 2.9 * s, 2.55 * s, { x: -.1, z: -.35, R: 1.45 * s, r: .8 * s, ny: .15 + 1.55 * s, cy: .15 + 1.3 * s }];
  },
  mall(k, L, t) {
    const w = 3.3 + t * 1.0, c = mix('#3fa0b8', ACC.mall, t * .7), b = body(k, { layers: ['plain', 'metal'], cols: [c, mix('#f0569a', '#5a2fae', t)], w, d: 2.8 + t * .7, floors: 1 + (L > 2) + (L > 5) + (L > 8), fh: 1.3, trim: '#ffd84a', trimL: 'plain', t, door: 1, winCol: '#ffc0f0', frame: '#3a2a6a', awn: '#ff5aa0', shrink: .9 }), D = (2.8 + t * .7) / 2;
    k.box('plain', '#ffd0f0', 1.5, 1.05, .1, 0, .2, D + .02, { em: 1.1 }); for (const x of [-.78, 0, .78]) k.box('metal', C.ink, .1, 1.1, .16, x, .2, D + .03); k.box('stripe', '#ffd0ff', w + .2, .08, .8, 0, 1.25, D + .28, { rx: .35 }); k.sign('MALL', '#ff5ad0', 1.9 + t * .3, 0, 1.55, D + .22); if (L > 3) k.sign('ZZZ 24H', '#5affe0', 1.4, w * .5 + .1, 2, .2, Math.PI / 2);
    laje(k, b, { c: '#ffd84a', t: '#ff5aa0', p: [['prato', -.72, -.5, 1.1], ['claraboia', .66, .58, .85], ['ventilador', .74, -.6], ['varal', -.55, .68, .8], ['poca', .1, -.72]] }); const s = .6 + t * .75; k.push(0, b.y, -.1, .35, s); k.box('plain', '#ffb02a', 1.5, 1.7, .95, 0, .05, 0, { tx: 1.12, tz: 1.1 }); k.box('plain', C.ink, 1.58, .06, 1.0, 0, 1.74, 0); for (const z of [-.4, .4]) k.torus('plain', '#e53a2c', .4, .07, 0, 1.75, z, { rx: Math.PI / 2, seg: 16, sv: 6 }); k.push(0, .85, .5, 0, .42); p.flyHead(k, { em: 1 }); k.pop(); if (L > 4) { p.mushroom(k, -.4, 1.7, 0, .7); k.sph('slime', C.slime, .6, .2, 1.72, 0, { sy: .4, em: 1 }); } k.pop();
    for (const q of [-1, 1]) { k.push(q * w * .42, .15, D + .75, q * -.3, .8); for (const x of [-.45, .45]) k.box('plank', '#a06a3f', .08, 1.2, .08, x, 0, 0); k.box('plank', '#c58a4e', 1.1, .5, .5, 0, 0, 0); k.box('stripe', q > 0 ? '#fff' : '#ffe04a', 1.25, .06, .9, 0, 1.2, .05, { rx: .2 }); for (let i = 0; i < 4; i++) k.sph(i % 2 ? 'slime' : 'plain', ['#8dff12', '#ff5a8a', '#c04aff', '#ffb02a'][i], .13, i * .26 - .4, .58, .1, { em: .7, seg: 7, sv: 5 }); k.pop(); } return [w, 2.8 + t * .7, b.y, { tw: b.w, td: b.d }];
  },
};
const cache = new Map();
export function building(t, L, f, n = 0) {
  const key = t + L + (f ? '-' + f : '') + (t === 'sede' ? '#' + n : ''); let c = cache.get(key); if (c) return c; if (f) { c = dress(building(t, L, '', n), f, L); cache.set(key, c); return c; }
  const k = new Kit(t.length * 31 + L * 7 + t.charCodeAt(0)), S = B[t].size * 2, q = (L - 1) / 9; dono = n; cab = null;
  // Praça do lote: encosta na calçada de todos os lados.
  k.box('conc', mix('#a89ab0', '#6a5a80', q), S - .06, .2, S - .06, 0, -.04, 0, { j: 0 }); k.box('conc', mix('#cdbfc8', '#8a7aa8', q), S - .7, .06, S - .7, 0, .15, 0, { j: .02 });
  if (L > 3) for (let i = 0; i < L - 2; i++) k.sph('slime', C.slime, .2 + k.r() * .35, (k.r() - .5) * (S - .9), .2, (k.r() < .5 ? 1 : -1) * (S / 2 - .4 - k.r() * .3), { sy: .08, em: .9, sv: 4, f: a => 1 + .3 * Math.sin(a * 3 + i) });
  const z = 1.3 - q * .2; k.push(0, .2 - .2 * z, 0, 0, z); const [w, d, h, box] = F[t](k, L, q); toxify(k, L, w, d, h, { halo: t === 'sede', box }); if (L > 6) SINAL[t](k, L, q, { w, d, h, tw: box?.tw ?? w, td: box?.td ?? d });
  k.pop(); const geo = k.geo(); c = { geo, smoke: k.smoke, h: geo.boundingBox.max.y, S, cab }; cache.set(key, c); return c;
}
// Obra: andaime que sobe com o progresso.
export function scaffold(size) {
  const k = new Kit(5), S = size * 2 - .5; for (let i = 0; i < 4; i++) { k.push(0, 0, 0, i * Math.PI / 2); for (let j = -2; j <= 2; j++) k.box('metal', C.yellow, .09, 4.4, .09, j * S / 4, 0, S / 2, { lx: .05 }); for (let y = 1; y < 5; y += 1.1) { k.box('plank', '#c58a4e', S, .08, .4, 0, y, S / 2); k.box('metal', C.orange, S, .05, .05, 0, y + .45, S / 2 + .2); } k.box('hazard', '#fff', S, .3, .06, 0, .35, S / 2 + .22); k.card('stripe', '#9fd0c0', S * .5, 1.8, S * .15, 1.7, S / 2 + .16, { soft: .08 }); k.pop(); } return k.geo();
}
