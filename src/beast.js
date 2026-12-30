// Criatura da maré: uma malha só, com ossos. O pescoço é feito de gomos, com escudos na barriga, placas e espinhos no dorso e escamas
// dos lados; queixo, língua, pálpebras, olhos, barbatanas e tentáculos têm osso próprio, então ela respira, arma o bote e cospe.
import * as THREE from 'three';
import { Kit, C, mix } from './kit.js';
import * as p from './props.js';
import { VENOM, BEAST } from './data.js';
import { B, Bg, Bc, um, par, pele, ossada } from './ossos.js';
const cache = new Map(), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), R = a => (Math.random() - .5) * 2 * a, V = THREE.Vector3;
// ---- pescoço: a linha do meio, da nuca ao fundo do mar. 42 fileiras em gomos de 6; as 30 de cima ficam no trecho que sai da água. ----
const NC = new THREE.CatmullRomCurve3([[0, .35, -1], [0, -.7, -2.5], [0, -2.3, -3.25], [0, -4.1, -3.2], [0, -6.3, -2.4], [0, -9.2, -1.2], [0, -13, 0]].map(q => new V(...q))), NR = 42, NG = 6, NA = .45, EX = new V(1, 0, 0), ESC = 1.15;
const nu = w => { w = lim(w) * NR; return w < 30 ? w / 30 * NA : NA + (w - 30) / 12 * (1 - NA); };
// Ponto na pele do pescoço: w = fileira (0 na nuca, 1 no fundo), a = volta (0 no lado direito, 1,57 na barriga, -1,57 no dorso). liso ignora o vinco entre os gomos: é onde as placas se apoiam.
const np = (w, a, kf = 1, liso) => { const u = nu(w), A = NC.getPointAt(u), T = NC.getTangentAt(u), F = new V().crossVectors(T, EX).normalize(), r = (1.38 + .85 * u) * (liso ? 1.02 : .9 + .12 * Math.abs(Math.sin(Math.PI * (lim(w) * NR / NG + .5))) ** .55) * kf, c = Math.cos(a) * r, s = Math.sin(a) * r; return [A.x + c + F.x * s, A.y + F.y * s, A.z + F.z * s]; };
const meio = w => NC.getPointAt(nu(w)).toArray();
// Placa deitada na pele: sai rente no começo (k0) e levanta no fim (k1), como telha. A volta corre de a1 para a0 para a face olhar para fora.
const placa = (k, l, col, w0, w1, a0, a1, k0, k1, n, m, o) => k.grid(l, col, n, m, (u, w) => np(w0 + (w1 - w0) * lim(w), a1 + (a0 - a1) * lim(u), 1 + (k0 + (k1 - k0) * lim(w) - 1) * (.25 + .75 * Math.sqrt(Math.sin(lim(u) * Math.PI))), true), o);
// Escama: larga em cima, em bico e levantada embaixo.
const escama = (k, col, wc, a, hw, hh, o) => k.grid('plain', col, 2, 2, (u, w) => { u = lim(u); w = lim(w); return np(wc + (w - .35) * hh, a + (.5 - u) * 2 * hw * (1 - .62 * w * w), 1.012 + (.07 * Math.sin(u * Math.PI) + .02) * (.3 + .7 * w), true); }, o);
const TP = [[0, 0, 0], [0, .35, .3], [.08, .76, .27], [.05, .98, .08], [-.03, 1, -.08], [-.09, .88, -.1], [-.07, .82, -.01]], BR = [[3.5, 1.7, 1.57], [-3.45, 1.8, -.53], [-2.3, -5.6, -2.4]].map(([x, z, ry], i) => ({ x, z, ry, len: (3.8 + i) / ESC })); // o terceiro fica atrás e de lado: no meio das costas ele nascia dentro do pescoço
function geo(v) {
  let g = cache.get(v); if (g) return g; const sk = BEAST[v].skin, sl = VENOM[v].hex, k = new Kit(v * 9), dk = mix(sk, '#1a1030', .4), barriga = mix(sk, '#f4e8b4', .58), F = [], d = 1 / NR;
  // pescoço: a pele é um tubo que passa por oito ossos; cada gomo leva as próprias placas
  Bc(k, [0, 1, 2, 3, 4, 5, 6, 7].map(c => 'p' + c), 14); k.grid('flesh', sk, 14, NR, (u, w) => np(w, -u * 6.2832), { col2: dk, ur: 2, vr: 7 });
  for (let c = 1; c <= 5; c++) { const m = c * NG * d; B(k, 'p' + c);
    for (const h of [-3, 0]) placa(k, 'plain', barriga, m + h * d, m + (h + 3.45) * d, .72, 2.42, 1.025, 1.085, 6, 1, { col2: mix(barriga, sk, .55), rg: .36 });
    placa(k, 'plain', mix(dk, C.bone, .12), m - 2.5 * d, m + 3.3 * d, -2.07, -1.07, 1.03, 1.17, 4, 2, { col2: mix(dk, C.bone, .5), rg: .5 });
    const u = nu(m + 1.6 * d), T = NC.getTangentAt(u), Fz = new V().crossVectors(T, EX).normalize(), dir = Fz.multiplyScalar(-.75).addScaledVector(T, -.66), P = np(m + 1.6 * d, -1.5708, 1.1, true); k.cyl('plain', C.bone, .29 - c * .014, .01, 1.1 - c * .05, ...P, { rx: Math.atan2(dir.z, dir.y), seg: 6 });
    for (const s of [-1, 1]) { [[-1.5, -.5], [-1.5, 0], [-1.5, .5], [1.2, -.25], [1.2, .25]].forEach(([r, a], n) => escama(k, n % 2 ? mix(sk, '#fff', .14) : mix(sk, dk, .3), m + r * d, s > 0 ? a - .25 : Math.PI - a + .25, .24, 3 * d, { col2: mix(sk, dk, .55), rg: .3 })); k.sph('slime', sl, .22, ...np(m + 3 * d, s > 0 ? .56 : Math.PI - .56, .95, true), { em: 2.2, seg: 5, sv: 3 }); } }
  // cabeça
  B(k, 'cab'); k.sph('flesh', sk, 2, 0, .7, -.3, { sy: .82, sz: 1.2, seg: 20, sv: 13, f: (q, w) => 1 + .05 * Math.sin(q * 6 + w * 9) }); k.sph('flesh', mix(sk, '#fff', .12), 1.5, 0, .45, 1.5, { sy: .55, sz: 1.35, seg: 18, sv: 11 }); k.sph('flesh', '#5a1030', 1.45, 0, -.05, .9, { sy: .42, sz: 1.5, seg: 14, sv: 8 });
  const teeth = (y, up, n) => { for (let i = 0; i < n; i++) { const q = -1.45 + 2.9 * i / (n - 1), big = i % 3 === 1 ? 1.35 : 1; k.cyl('plain', C.bone, .17 * big, .01, .72 * big, Math.sin(q) * 1.32, y, 1.55 + Math.cos(q) * 1.75, { seg: 5, rx: up ? 0 : Math.PI, rz: (up ? -1 : 1) * Math.sin(q) * .12 }); } };
  teeth(.22, 0, 11); for (let i = 0; i < 2; i++) k.cyl('plain', C.bone, .3 - i * .02, .01, 1.1 - i * .07, 0, 2.1 - i * 1.15, -1.1 - i * .95, { rx: -.8 - i * .12, seg: 6 });
  if (v !== 4) for (const [y, z, r] of [[2.1, .9, .42], [1.72, 1.62, .36], [1.2, 2.35, .32], [1.06, 2.85, .25]]) k.sph('plain', mix(sk, dk, .35), r, 0, y - r * .12, z, { sy: .42, sz: 1.25, seg: 6, sv: 3, cut: .5, rg: .35 });
  for (const s of [-1, 1]) { const r = .62; B(k, 'cab'); k.sph('flesh', dk, .7, s * 1.18, 2.12, .55, { sy: .42, seg: 10, sv: 5, rz: -s * .35 }); k.sph('plain', '#1a0a18', .13, s * .4, .95, 3.25, { seg: 6, sv: 4 });
    k.push(s * 1.15, 1.75, .75, s * .35); k.sph('flesh', '#d85a8a', r * 1.12, 0, 0, -r * .22, { seg: 10, sv: 7 }); k.sph('plain', '#fff2cf', r, 0, 0, 0, { seg: 12, sv: 8, em: .25 });
    B(k, 'olho' + s); k.sph('plain', sl, r * .56, 0, 0, r * .55, { seg: 9, sv: 5, em: .9 }); k.sph('plain', '#120a18', r * .36, 0, 0, r * .86, { sx: .42, sy: 1.2, seg: 7, sv: 4 }); k.sph('plain', '#fff', r * .11, r * .16, r * .2, r * 1.1, { seg: 5, sv: 3, em: 1 });
    B(k, 'palp' + s); k.sph('flesh', mix(sk, dk, .6), r * 1.1, 0, 0, 0, { cut: .5, seg: 10, sv: 4 }); k.pop();
    // barbatana: três raios de osso e a membrana entre eles
    B(k, 'barb' + s); const H = [[s * 1.6, 1.1, -.6], [s * 1.6, .25, -.75], [s * 1.6, -.6, -.9]], Tt = [[s * 3.25, 2.45, -1.65], [s * 3.9, .85, -2.1], [s * 3.4, -.75, -1.95]], cm = mix(sl, '#fff', .3);
    k.quad('wing', cm, H[0], H[1], Tt[1], Tt[0], { uv: [[0, 1], [0, .5], [1, .5], [1, 1]], em: .5 }); k.quad('wing', cm, H[1], H[2], Tt[2], Tt[1], { uv: [[0, .5], [0, 0], [1, 0], [1, .5]], em: .5 });
    for (let i = 0; i < 3; i++) k.tube('plain', C.bone, [H[i], [0, 1, 2].map(j => (H[i][j] + Tt[i][j]) / 2 + (j === 1 ? .12 : 0)), [0, 1, 2].map(j => H[i][j] + (Tt[i][j] - H[i][j]) * 1.04)], w => .13 * (1 - w * .75), { seg: 5, sv: 3 }); }
  B(k, 'cab'); p.drip(k, .7, .1, 2.6, 1, .13, sl); p.drip(k, -.9, .1, 2.2, .7, .1, sl);
  B(k, 'goela'); k.sph('slime', sl, .8, 0, -.62, 1.5, { em: 2.6, seg: 9, sv: 6 });
  if (v === 1) [[0, 2.2, -.5, 1.5], [-.9, 2.1, -1.3, 1], [1, 1.9, -1.5, 1.1]].forEach(([x, y, z, s], n) => { B(k, 'cog' + n); p.mushroom(k, x, y, z, s, '#ffa02a', .8); F.push(um('cog' + n, 'cab', 'eixo', x, y, z)); });
  if (v === 2) { for (let i = 0; i < 6; i++) { Bg(k, 'cab', 'big' + (i < 3 ? -1 : 1), 6); k.tube('flesh', '#c04ad8', [[(i - 2.5) * .5, .1, 2.9], [(i - 2.5) * .7, -.8, 3.4], [(i - 2.5) * .8, -1.9, 3]], w => .17 * (1 - w * .8), { seg: 6 }); } F.push(par('big', 'cab', 'eixo', .75, .1, 2.9)); }
  if (v === 3) { B(k, 'cab'); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) k.tube('plain', '#3a2a30', [[s * (1 + i * .3), 1.9 - i * .5, -.6 - i * .5], [s * (2 + i * .4), 2.8 - i * .3, -.9], [s * (1.9 + i * .5), 4 - i * .8, -.4]], w => .36 * (1 - w * .92), { seg: 8, col2: '#ff8a1a' }); }
  if (v === 4) [[0, 2.45, .5, .55], [-.55, 2.6, -.5, .35], [.6, 2.55, -.55, .4], [0, 1.45, 2, .32]].forEach(([x, y, z, r], n) => { B(k, 'ex' + n); p.eyeball(k, x, y, z, r, x * .4, '#ffe02a'); F.push(um('ex' + n, 'cab', 'eixo', x, y, z)); });
  // queixo, língua e o escudo claro debaixo dele
  B(k, 'queixo'); k.push(0, .1, -.3); k.sph('flesh', dk, 1.45, 0, -.35, 1.75, { sy: .42, sz: 1.5, seg: 18, sv: 9 }); k.sph('plain', barriga, 1.5, 0, -.35, 1.75, { sy: .43, sz: 1.5, cut: .62, rx: Math.PI, seg: 12, sv: 3, rg: .36, col2: mix(barriga, sk, .5) }); teeth(-.1, 1, 9); p.drip(k, 0, -.6, 3.3, 1.1, .14, sl);
  B(k, 'lingua'); k.sph('flesh', '#ff5a8a', .8, 0, .1, 1.6, { sy: .3, sz: 1.7, seg: 12, sv: 7 }); k.pop();
  // tentáculos: cada um corre por quatro ossos
  const TC = new THREE.CatmullRomCurve3(TP.map(q => new V(...q)));
  BR.forEach((b, i) => { const r = .44, n = j => 't' + i + j; k.push(b.x, -5.74, b.z, b.ry); Bc(k, [0, 1, 2, 3].map(n), 8); k.tube('flesh', mix(sk, sl, .25), TP.map(q => q.map(x => x * b.len)), w => r * (1 - w * .82) + .015, { soft: .28, seg: 8, sv: 15, em: .08, col2: '#ff6ab8' });
    for (let s = 1; s < 7; s++) { const w = s / 8, q = .3 + w * .55; B(k, n(q > .52 ? 1 : 0)); k.sph('flesh', '#ffc0dc', r * (.42 - w * .25), b.len * .07 * w, b.len * q, b.len * (.3 - (q - .5) * .1) + r * (1 - w) * .7, { seg: 5, sv: 3, soft: .28 }); }
    for (let j = 0; j < 4; j++) F.push(um(n(j), j ? n(j - 1) : 'bracos', 'eixo', ...k.at(...TC.getPoint(j ? (j - .5) / 3 : 0).multiplyScalar(b.len).toArray()))); k.pop(); });
  const O = [um('p7', 'corpo', 'eixo', ...meio(1))]; for (let c = 6; c >= 0; c--) O.push(um('p' + c, 'p' + (c + 1), 'eixo', ...meio((c * NG + 3) * d)));
  O.push(um('cab', 'p0', 'eixo', 0, .2, -.9), um('queixo', 'cab', 'eixo', 0, .1, -.3), um('lingua', 'queixo', 'eixo', 0, .2, .1), um('goela', 'cab', 'eixo', 0, -.62, 1.5), par('olho', 'cab', 'eixo', 1.15, 1.75, .75), par('palp', 'cab', 'eixo', 1.15, 1.75, .75), par('barb', 'cab', 'eixo', 1.6, .25, -.75), um('bracos', 'corpo', 'eixo', 0, 0, 0));
  cache.set(v, g = pele(k.geo(), k, [...O, ...F], sl, sl)); return g;
}
const EY = new V(0, 1, 0), q1 = new THREE.Quaternion(), v1 = new V(), v2 = new V();
export class Beast {
  constructor(w, v) {
    this.w = w; this.v = v; const s = ossada(geo(v), w.mat); this.m = s.m; this.o = s.o; this.m.scale.setScalar(ESC); this.m.boundingSphere = new THREE.Sphere(new V(0, -5.5, -1), 11); this.m.frustumCulled = true; /* fora da tela ela não é desenhada; a esfera cobre o pescoço inteiro, os tentáculos e o bote */ this.g = new THREE.Object3D(); w.scene.add(this.m);
    // eixos de dobra: a pálpebra gira no eixo do próprio olho e o tentáculo no próprio plano
    this.ep = [-1, 1].map(s => new V(Math.cos(.35), 0, -s * Math.sin(.35))); this.et = BR.map(b => new V(Math.cos(b.ry), 0, -Math.sin(b.ry))); this.lz = this.o.lingua.position.z;
    this.up = 0; this.open = 0; this.hit = 0; this.yaw = 0; this.arma = 0; this.bote = 0; this.bt = 0; this.coice = 0; this.dor = 0; this.afl = 0; this.lado = 1; this.mov = 0; this.fase = 0; this.pt = 2; this.raiva = 0; this.falta = 9; this.jato = 0; this.jf = 1; this.rugiu = 0; this.far();
  }
  // No mapa ela surge atrás da ilha, de frente para a câmera inicial.
  far() { let r = 12; while (!this.w.sea.free(-r * .74, -r * .67, 6.5) && r < 80) r += 1; this.x = -r * .74; this.z = -r * .67; this.yaw = Math.atan2(-this.x, -this.z); }
  // Boca no mundo: onde fica e para onde aponta.
  boca() { const c = this.o.cab, m = c.localToWorld(v1.set(0, -.75, 4.2)).clone(), d = c.localToWorld(v2.set(0, -.75, 5.2)).sub(m).normalize(); return [m, d]; }
  // O cuspe: clarão e veneno na boca, tranco na cabeça, e o jato segue por um instante. f = força (1 no ataque cheio, menos em cada tiro da rajada).
  // O pescoço já vem esticado: no voo ele dá o bote um pouco antes (falta = tempo até o tiro), para o veneno sair de onde a boca está.
  cospe(f = 1) {
    this.bote = .3; this.coice = 1; this.jato = .15; this.jf = f; const fx = this.w.fx, c = VENOM[this.v].hex, [m, d] = this.boca(), ch = this.w.sy; fx.clarao(m.x, m.y, m.z, c, 2.6 + 1.6 * f, .2); fx.gosma(m.x, m.y, m.z, c, Math.round(4 + 8 * f), 4.5, .17, ch); this.borrifo(m, d, 5 + 9 * f, 7, 11);
    for (let i = 0; i < 4 + 7 * f; i++) { const s = 6 + Math.random() * 6; fx.jet(m.x, m.y, m.z, d.x * s + R(1.7), d.z * s + R(1.7), 1 + d.y * s + Math.random() * 2.6, c, ch); }
  }
  // Borrifo de veneno aceso, em cone, na direção da boca. Os pontos nascem espalhados: somados no mesmo lugar eles estouram a cor e o verde vira laranja.
  borrifo(m, d, n, v0, v1) { const fx = this.w.fx, c = VENOM[this.v].col; for (let i = 0; i < n; i++) { const s = v0 + Math.random() * v1, a = Math.random() * 1.6; fx.glows.add({ x: m.x + d.x * a + R(.45), y: m.y + d.y * a + R(.4), z: m.z + d.z * a + R(.45), vx: d.x * s + R(2.4), vy: d.y * s + R(2), vz: d.z * s + R(2.4), g: 3, s: .16 + Math.random() * .22, l: .3 + Math.random() * .25, c, a: .5 }); } }
  // to = para onde olha; up/open = alvos de altura e de boca.
  step(dt, t, to, up, open) {
    const w = this.w, o = this.o, y0 = this.up, quer = open > .5; this.up = damp(this.up, up, up ? 2.2 : 3.4, dt); this.open = damp(this.open, open, 11, dt);
    if (this.hit >= 1 && this.dor < .4) { this.dor = 1; this.lado = Math.random() < .5 ? -1 : 1; } this.afl = damp(this.afl, this.hit > .2 ? 1 : 0, 9, dt); this.dor = Math.max(0, this.dor - dt * 4.5); this.hit = Math.max(0, this.hit - dt * 6);
    if (to) { const a = Math.atan2(to[0] - this.x, to[1] - this.z) - this.yaw; this.yaw += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 4); }
    // arma = quanto ela já recolheu o pescoço para o bote; bt = o bote em si; mov = subindo (+) ou mergulhando (-)
    this.arma = damp(this.arma, quer ? 1 : 0, quer ? 4.5 : 7, dt); this.bote = Math.max(0, this.bote - dt); if (quer && (this.fl ? this.falta < .13 : this.arma > .93)) this.bote = Math.max(this.bote, .1); this.bt = damp(this.bt, this.bote > 0 ? 1 : 0, this.bote > 0 ? 26 : 4.5, dt); this.coice = Math.max(0, this.coice - dt * 7); this.mov = damp(this.mov, lim((this.up - y0) / Math.max(dt, .001) * .8, -1, 1), 7, dt);
    const car = this.arma * (1 - this.bt), mov = this.mov, dor = this.dor, zan = this.raiva ? 1 : 0, resp = this.fase += dt * (zan ? 3.4 : 1.7), S = []; let sx = 0, sz = 0;
    // pescoço: onda lenta de um gomo para o outro, recolhe para trás ao armar e estica no bote; a respiração incha os gomos em sequência
    for (let c = 7; c >= 0; c--) { const b = o['p' + c], f = c > 5 ? .35 : 1, rx = (Math.sin(t * .9 - c * .6) * .04 - car * (c > 1 ? .062 : -.04) + this.bt * (c ? .055 : 0) - this.afl * .035 - mov * (mov < 0 ? .07 : .045)) * f, rz = (Math.sin(t * .7 - c * .55 + 1.3) * .035 + this.lado * dor * .04) * f;
      b.rotation.set(rx, Math.sin(t * .5 - c * .4) * .02 * f, rz); sx += rx; sz += rz; S[c] = 1 + .034 * Math.sin(resp - c * .75) + car * .05 + dor * .02; b.scale.setScalar(S[c] / (c < 7 ? S[c + 1] : 1)); }
    // cabeça: desfaz boa parte da inclinação do pescoço (o olhar fica no alvo), levanta para abrir a boca e leva o tranco do tiro
    o.cab.rotation.set(-sx * .75 - this.open * .2 - car * .12 + this.bt * .14 - this.coice * .1 - this.afl * .1 - dor * .12 + Math.sin(t * 1.1) * .04 - mov * .3, Math.sin(t * .45) * .07 * (1 - this.arma) + this.lado * dor * .16, -sz * .75 + Math.sin(t * .9) * .05 + this.lado * dor * .2); o.cab.scale.setScalar((1 + this.hit * .04) / S[0]);
    o.queixo.rotation.x = .06 + this.open * .82 + this.coice * .12 + Math.sin(resp) * .025 + zan * .06 + dor * .1; o.lingua.rotation.x = -this.open * .22 + Math.sin(t * 11) * .07 * this.open; o.lingua.position.z = this.lz + this.open * .3;
    o.goela.scale.setScalar(Math.max(.1, zan * .3, car * (1 + Math.sin(t * 34) * .07)));
    // olhos: passeiam quando ela está à toa, fixam no alvo ao armar; piscam, apertam com raiva e fecham na pancada
    this.pt -= dt; if (this.pt < 0) this.pt = 2.4 + Math.random() * 3; const pk = this.pt < .16 ? Math.sin(this.pt / .16 * Math.PI) : 0, solto = 1 - this.arma, ox = Math.sin(t * .63) * .22 * solto + this.lado * dor * .3, oy = Math.sin(t * .41 + 2) * .12 * solto, ab = -.85 + car * .3 + zan * .3 + this.afl * .2, fe = Math.max(pk, lim(dor * 1.6), lim(-mov * 1.4 - .3));
    [-1, 1].forEach((s, i) => { o['olho' + s].rotation.set(oy, ox - s * car * .1, 0); o['palp' + s].quaternion.setFromAxisAngle(this.ep[i], ab + (.78 - ab) * fe); o['barb' + s].rotation.set(0, -s * (Math.sin(resp + s) * .12 + car * .55 + this.bt * .5 + zan * .22 - Math.max(0, -mov) * .7 + dor * Math.sin(t * 45) * .25), Math.sin(resp * .5 + s) * .05); });
    // tentáculos: ondulam, levantam ao armar, batem no bote e encolhem na pancada; saem da água antes da cabeça
    o.bracos.position.y = 5.83 * (1 - this.up); this.et.forEach((e, i) => { for (let j = 0; j < 4; j++) { const b = o['t' + i + j]; b.quaternion.setFromAxisAngle(e, Math.sin(t * 1.3 - j * .9 + i * 2.1) * (.06 + j * .04) + (j ? -car * .16 + this.bt * .3 - dor * .14 + Math.max(0, -mov) * .2 : 0)); if (!j) b.quaternion.premultiply(q1.setFromAxisAngle(EY, Math.sin(t * .5 + i * 2.1) * .14 + this.lado * dor * .1)); } });
    if (this.v === 1) for (let n = 0; n < 3; n++) o['cog' + n].rotation.set(Math.sin(t * 2.3 + n * 2) * .05 + this.coice * .2 - mov * .2, 0, Math.sin(t * 1.9 + n) * .05 + this.lado * dor * .25);
    if (this.v === 2) for (const s of [-1, 1]) o['big' + s].rotation.set(Math.sin(t * 1.6 + s) * .12 - this.open * .5 - this.coice * .3, 0, Math.sin(t * 1.2 + s * 2) * .1 + this.lado * dor * .2);
    if (this.v === 4) for (let n = 0; n < 4; n++) o['ex' + n].rotation.set(Math.sin(t * .7 + n * 1.9) * .25, Math.sin(t * .9 + n * 2.7) * .3 + this.lado * dor * .3, 0);
    this.m.position.set(this.x, w.sy - 8 + this.up * 13.2 + Math.sin(t * 1.4) * .35 * this.up, this.z); this.m.rotation.y = this.yaw + Math.sin(this.hit * 20) * .04; this.m.visible = this.up > .03; this.m.updateMatrixWorld(true); o.cab.localToWorld(this.g.position.set(0, -.2, .9)); this.g.rotation.y = this.yaw;
    const c = VENOM[this.v].hex;
    // Na cidade ninguém manda cuspir: ela mesma solta o bote quando termina de armar, e o rugido segue em jato enquanto a boca está aberta.
    if (!this.fl) { if (quer && this.bt > .85 && !this.rugiu) { this.rugiu = 1; this.cospe(1); } if (!quer) this.rugiu = 0; }
    if (this.jato > 0) { this.jato -= dt; const [m, d] = this.boca(), s = 7 + Math.random() * 6; this.borrifo(m, d, 1 + this.jf, 8, 10); if (Math.random() < .6) w.fx.jet(m.x, m.y, m.z, d.x * s + R(1.4), d.z * s + R(1.4), 1 + d.y * s + Math.random() * 2, c, w.sy); }
    if (this.open > .55 && this.up > .6 && Math.random() < dt * (this.fl ? 9 : this.rugiu ? 38 : 0)) { const [m, d] = this.boca(), s = this.fl ? 2 : 5 + Math.random() * 5; w.fx.jet(m.x, m.y, m.z, d.x * s + R(1.2), d.z * s + R(1.2), .6 + d.y * s + Math.random() * 1.6, c, w.sy); if (!this.fl) { this.borrifo(m, d, 1, 5, 7); if (Math.random() < .07) w.fx.smoke(m.x + d.x * 2.6, m.y + d.y * 2.6, m.z + d.z * 2.6, .4, c); } }
    if (Math.abs(this.up - y0) > dt * .12) { for (let i = 0; i < 3; i++) { const a = Math.random() * 6.28; w.fx.jet(this.x + Math.cos(a) * 2.6, w.sy + .3, this.z + Math.sin(a) * 2.6, Math.cos(a) * 2, Math.sin(a) * 2, 4.5, c, w.sy); } if (w.fr % 4 === 0) w.fx.burst(this.x, w.sy, this.z, mix(c, '#dfe8c0', .5), 7, 4, .9); }
  }
  splash() { const w = this.w, c = VENOM[this.v].hex; w.fx.spark(this.x, w.sy + .5, this.z, c, 60, 11, .34, w.sy); w.fx.burst(this.x, w.sy, this.z, mix(c, '#dfe8c0', .5), 24, 7, 1.2); }
  remove() { this.w.scene.remove(this.m); this.m.skeleton.dispose(); }
}
const lg = {}; export const lootGeo = (t, v) => lg[t + v] ||= (() => { const k = new Kit(5), sl = VENOM[v].hex;
  if (t === 'perola') { k.sph('plain', '#8a7aa8', .62, 0, .06, 0, { sy: .4, seg: 12, sv: 6, f: a => 1 + .08 * Math.sin(a * 9) }); k.push(0, .16, -.45, 0, 1, -.9); k.sph('plain', '#a890c8', .62, 0, .1, .42, { sy: .35, seg: 12, sv: 6, f: a => 1 + .08 * Math.sin(a * 9) }); k.pop(); k.sph('slime', '#e8d0ff', .27, 0, .38, .1, { em: 2.6, seg: 12, sv: 8 }); }
  if (t === 'bau') { k.box('plank', '#8a5a35', .95, .42, .62, 0, 0, 0); k.box('plank', '#a8683a', .95, .3, .62, 0, .5, -.2, { rx: -.6 }); for (const x of [-.36, .36]) k.box('metal', '#ffb02a', .1, .45, .66, x, 0, 0); for (let i = 0; i < 6; i++) k.cyl('plain', '#b9ff2a', .13, .13, .05, (i % 3 - 1) * .24, .42 + (i > 2 ? .05 : 0), i > 2 ? .1 : -.1, { em: 1.4, seg: 10, rx: .3 }); }
  if (t === 'gosmento') { k.sph('slime', sl, .55, 0, .1, 0, { sy: .7, em: 1.1, seg: 12, sv: 7, f: a => 1 + .12 * Math.sin(a * 4) }); p.eyeball(k, .12, .42, .34, .2, .2, '#ff2a4a'); k.tube('plain', C.bone, [[-.5, .2, 0], [0, .62, -.1], [.5, .25, -.1]], .07); }
  if (t === 'motor') { k.box('metal', C.rust, .8, .4, .5, 0, .05, 0); for (const x of [-.25, 0, .25]) k.cyl('metal', C.steel, .1, .1, .3, x, .42, 0, { seg: 8 }); k.torus('metal', C.ink, .2, .06, .45, .25, 0, { rz: 1.57, seg: 12, sv: 5 }); k.sph('slime', sl, .3, -.2, .5, .1, { sy: .4, em: .9 }); } return k.geo(); })();
