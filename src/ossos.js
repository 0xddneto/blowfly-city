// Ossos dos chefes e da criatura da maré: a malha continua uma só (uma chamada de desenho) e cada peça marcada no modelo segue um osso rígido.
// Marcar não muda nenhum ponto: o modelo parado é o mesmo de antes, e o retrato do menu usa a mesma malha sem osso.
import * as THREE from 'three';
import { hex } from './kit.js';
const V = THREE.Vector3, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), R = a => (Math.random() - .5) * 2 * a, lim = (x, a, b) => Math.max(a, Math.min(b, x)), volta = x => Math.atan2(Math.sin(x), Math.cos(x));
// ---- no modelo ----
// B: as peças seguintes são do osso "nome". Bg: a peça seguinte (um tubo ou uma grade de "seg" fatias) liga dois ossos, e o peso passa de um ao outro ao longo dela.
export const B = (k, nome = 'corpo') => { (k.os ||= []).push([k.p.length / 3, nome]); };
export const Bg = (k, de, para, seg) => { (k.os ||= []).push([k.p.length / 3, de, para, seg]); };
// Bc: a peça seguinte (um tubo de "seg" fatias) corre por uma cadeia de ossos, um a cada trecho igual do comprimento (pescoço, tentáculo).
export const Bc = (k, nomes, seg) => { (k.os ||= []).push([k.p.length / 3, nomes, seg]); };
// Ficha de um osso: nome, pai, tipo (o jeito de mexer, ver POSE), lugar da junta e os ajustes do tipo. par() faz o esquerdo e o direito; pai com * no fim segue o lado.
export const um = (n, pai, t, x, y, z, ...q) => [[n, pai, t, x, y, z, 0, ...q]];
export const par = (n, pai, t, x, y, z, ...q) => [-1, 1].map(s => [n + s, pai.endsWith('*') ? pai.slice(0, -1) + s : pai, t, s * x, y, z, s, ...q]);
// Junta os ossos na malha: dois atributos a mais (qual osso e quanto) e a lista de ossos em userData.rig. cor = cor do golpe, brasa = cor das rachaduras na fúria.
export function pele(g, k, fichas, cor = '#ff7a2a', brasa = '#ff5a1a') {
  const rig = [{ n: 'corpo', pai: -1, t: 'corpo', x: 0, y: 0, z: 0, s: 0, q: [], f: 0 }], id = n => { const i = rig.findIndex(r => r.n === n); if (i < 0) throw new Error('Osso sem ficha: ' + n); return i; };
  for (const [n, pai, t, x, y, z, s, ...q] of fichas.flat()) { if (!POSE[t]) throw new Error('Tipo de osso desconhecido: ' + t); const p = rig.findIndex(r => r.n === pai); if (p < 0) throw new Error('Osso com pai desconhecido: ' + n); rig.push({ n, pai: p, t, x, y, z, s, q, f: (rig.length - (s > 0 ? 1 : 0)) * 1.7 }); }
  for (const r of rig) { const p = rig[r.pai]; r.rx = r.x - (p ? p.x : 0); r.ry = r.y - (p ? p.y : 0); r.rz = r.z - (p ? p.z : 0); }
  const N = g.attributes.position.count, SI = new Uint16Array(N * 4), SW = new Float32Array(N * 4), os = k.os || [], usados = new Set([0]); for (let i = 0; i < N; i++) SW[i * 4] = 1;
  os.forEach((o, j) => {
    const a = o[0], b = j + 1 < os.length ? os[j + 1][0] : N; if (Array.isArray(o[1])) { const ids = o[1].map(id), nu = o[2] * 6, nv = (b - a) / nu, T = ids.length - 1; ids.forEach(q => usados.add(q)); if (!nv || nv % 1 || T < 1) throw new Error('Faixa de peso que não fecha com a grade: ' + o[1][0]);
      for (let i = a; i < b; i++) { const n = i - a, u = (Math.floor(n / nu) + [0, 1, 0, 0, 1, 1][n % 6]) / nv * T, c = Math.min(T - 1, Math.floor(u)), l = u - c, w = l * l * (3 - 2 * l); SI[i * 4] = ids[c]; SI[i * 4 + 1] = ids[c + 1]; SW[i * 4] = 1 - w; SW[i * 4 + 1] = w; } return; }
    const x = id(o[1]); usados.add(x); if (o.length < 3) { for (let i = a; i < b; i++) SI[i * 4] = x; return; }
    const y = id(o[2]), nu = o[3] * 6, nv = (b - a) / nu; usados.add(y); if (!nv || nv % 1) throw new Error('Faixa de peso que não fecha com a grade: ' + o[1]);
    for (let i = a; i < b; i++) { const n = i - a, l = (Math.floor(n / nu) + [0, 1, 0, 0, 1, 1][n % 6]) / nv, w = l * l * (3 - 2 * l); SI[i * 4] = x; SI[i * 4 + 1] = y; SW[i * 4] = 1 - w; SW[i * 4 + 1] = w; }
  });
  rig.forEach((r, i) => { if (!usados.has(i) && r.t !== 'eixo') throw new Error('Osso sem peça no modelo: ' + r.n); });
  g.setAttribute('skinIndex', new THREE.BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(SW, 4)); Object.assign(g.userData, { rig, cor, brasa }); return g;
}
// ---- fúria: a mesma malha com outra pintura (fuligem e rachaduras em brasa). Divide lugar, normal e ossos com a original: nenhum triângulo a mais. ----
const sorte = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const ruido = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), s = t => t * t * (3 - 2 * t), u = s(x - X), v = s(y - Y), w = s(z - Z), L = (a, b, t) => a + (b - a) * t;
  return L(L(L(sorte(X, Y, Z), sorte(X + 1, Y, Z), u), L(sorte(X, Y + 1, Z), sorte(X + 1, Y + 1, Z), u), v), L(L(sorte(X, Y, Z + 1), sorte(X + 1, Y, Z + 1), u), L(sorte(X, Y + 1, Z + 1), sorte(X + 1, Y + 1, Z + 1), u), v), w); };
const FOGO = [1, .82, .3];
export function brasa(g) {
  let f = g.userData.furia; if (f) return f; f = g.userData.furia = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv', 'skinIndex', 'skinWeight']) if (g.attributes[k]) f.setAttribute(k, g.attributes[k]);
  const P = g.attributes.position.array, C = g.attributes.color.array.slice(), M = g.attributes.aMat.array.slice(), q = hex(g.userData.brasa || '#ff5a1a');
  for (let i = 0; i < P.length / 3; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], n = ruido(x * .62 + 7, y * .62 + 3, z * .62 + 5) * .8 + ruido(x * 1.9, y * 1.9, z * 1.9) * .2, em = M[i * 4 + 1];
    if (em > .3) { M[i * 4 + 1] = em * 1.5 + .7; for (let j = 0; j < 3; j++) C[i * 3 + j] += (q[j] - C[i * 3 + j]) * .3; continue; } // o que já brilhava (olhos, luzes, gosma) brilha mais
    // Zonas largas de calor, que a malha consegue desenhar: da cor do corpo ao queimado (quase preto) e daí à brasa. Passar pelo preto evita a mistura de cores (azul com vermelho dava rosa).
    const d = Math.abs(n - .5), queima = lim((d - .05) / .13, 0, 1), w = lim(1 - d / .075, 0, 1), acesa = w * w * (3 - 2 * w), suja = .55 + .45 * lim((n - .2) / .5, 0, 1);
    // A brasa fica escura na tinta e acende pelo brilho: clara demais, a soma com a luz do sol estoura e o vermelho vira salmão.
    for (let j = 0; j < 3; j++) C[i * 3 + j] = C[i * 3 + j] * suja * (.12 + .88 * queima) + (q[j] + (FOGO[j] - q[j]) * acesa * acesa * .2) * acesa * .85; M[i * 4 + 1] = Math.max(em, acesa * 1.3);
  }
  f.setAttribute('color', new THREE.BufferAttribute(C, 3)); f.setAttribute('aMat', new THREE.BufferAttribute(M, 4)); f.boundingSphere = g.boundingSphere; f.boundingBox = g.boundingBox; f.userData = g.userData; return f;
}
// Material próprio para malha com osso (mesmo desenho e o mesmo programa do Grub): alternar malha com e sem osso no mesmo material custa caro no three.js.
const peles = new WeakMap(), sombra = new THREE.MeshDepthMaterial();
export const pelo = m => { let c = peles.get(m); if (!c) { c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = () => 'grub'; peles.set(m, c); } return c; };
// ---- o jeito de mexer de cada tipo de osso ----
// b = osso (já no lugar de descanso), r = ficha, o = memória do osso, c = o boneco, com os sinais do combate:
// A antecipação (0 a 1), K coice do disparo (mola), F fúria, G rugido, U mira para o alto, W golpe aberto, C encolhe para a investida, D investida, hx hz hr tranco do tiro levado, h piscada do acerto, lx lz velocidade no próprio eixo.
// Sinais do giro: x positivo abaixa o que aponta para a frente e leva para trás o que pende; y positivo leva para o lado direito o que aponta para a frente.
const pende = (o, c, g, k = 55, at = 4.5) => { o.va += ((c.lz * .05 * g - o.a) * k - o.va * at) * c.dt; o.a = lim(o.a + o.va * c.dt, -1.2, 1.2); o.vb += ((-c.lx * .05 * g - o.b) * k - o.vb * at) * c.dt; o.b = lim(o.b + o.vb * c.dt, -1.2, 1.2); };
const POSE = {
  corpo() { }, eixo() { }, // eixo: osso sem peça própria, só para girar os filhos
  cab(b, r, o, c) { const a = r.q[0] ?? 1, t = c.t; b.rotation.set(a * (-.22 * c.A - .5 * c.U + .3 * c.K + .2 * c.F - .5 * c.G + .2 * c.C + .25 * c.D + c.hz * .45 + Math.sin(t * 1.7 + r.f) * .035), a * (Math.sin(t * .9 + r.f) * .07 * (1 - c.A) + c.hx * .5), a * (Math.sin(t * 1.3 + r.f) * .04 + c.hr * .6 + c.F * Math.sin(t * 31) * .018)); b.position.y += .06 * c.A - .07 * c.K; },
  // Braço da arma: recua e levanta na antecipação, estoca no disparo e volta com o coice.
  arma(b, r, o, c) { const a = r.q[0] ?? 1, t = c.t, s = r.s || 1; b.rotation.set(a * (-.5 * c.A * (1 - c.W * .5) - 1.05 * c.U + .28 * c.K + .35 * c.D - .25 * c.G + c.hz * .3 + Math.sin(t * 1.5 + r.f) * .04), a * s * (.45 * c.W * c.A + .5 * c.G + .1 * c.F), s * (c.hr * .3 + c.F * Math.sin(t * 37 + r.f) * .015)); b.position.z += a * (-.22 * c.A + .5 * c.K); },
  braco(b, r, o, c) { const a = r.q[0] ?? 1, t = c.t, s = r.s || 1; b.rotation.set(a * (-.3 * c.A - 1.1 * c.U + .3 * c.K + .3 * c.C + .55 * c.D - .4 * c.G + c.hz * .4 + Math.sin(t * 1.2 + r.f) * .05), a * s * (.3 * c.A * (.4 + c.W) + .7 * c.G + .15 * c.F), a * s * (Math.sin(t * 1.4 + r.f) * .06 + .12 * c.A - c.h * .25)); },
  // Braço de bater (cassetete, carimbo): sobe alto antes e desce com força.
  clava(b, r, o, c) { const a = r.q[0] ?? 1, t = c.t, s = r.s || 1; b.rotation.set(a * (-.85 * c.A - .9 * c.U + .8 * c.K - .6 * c.G + .4 * c.D + c.hz * .3 + Math.sin(t * 1.3 + r.f) * .05), a * s * (.25 * c.W * c.A + .3 * c.G), s * (Math.sin(t * 1.1 + r.f) * .04 + c.F * Math.sin(t * 33) * .02)); },
  // Gira sem parar em volta de um eixo (0 = x, 1 = y, 2 = z); acelera antes do golpe e na fúria.
  gira(b, r, o, c) { o.g += c.dt * (r.q[1] ?? 6) * (r.s || 1) * (1 + 2.4 * c.A + 1.3 * c.F + 3 * c.G + 2 * Math.abs(c.K) + 3 * c.D); b.rotation['xyz'[r.q[0] ?? 1]] = o.g; },
  // Pendurado: balança atrasado em relação ao corpo. Ganho negativo para o que fica em pé (antena, haste).
  pend(b, r, o, c) { const g = r.q[0] ?? 1, t = c.t; pende(o, c, g); b.rotation.set(o.a + g * (Math.sin(t * 1.9 + r.f) * .05 + .12 * c.G), 0, o.b + g * Math.cos(t * 1.6 + r.f) * .05); },
  // Asa: bate em volta do eixo de pé. q = abertura, batidas por segundo e a abertura a mais na fúria (asa amarrada que se solta).
  asa(b, r, o, c) { const [amp = .3, fr = 5, af = 0] = r.q, s = r.s || 1, A = amp + af * c.F; b.rotation.y = -s * (Math.sin(c.t * fr * (1 + .5 * c.A + .5 * c.F + c.G) + r.f) * A * (1 + .6 * c.A + c.G) + (.35 * c.A - .7 * c.D + .5 * c.G - .3 * c.C) * Math.min(1, A * 3)); },
  // Dentes que batem: abrem antes do golpe e batem de frio, de raiva ou de susto.
  bate(b, r, o, c) { b.position.y += r.q[0] * (.16 * c.A + .14 * c.G - .1 * Math.max(0, c.K) + Math.abs(Math.sin(c.t * 23)) * .04 * (.2 + .8 * c.F + c.h)); },
  // Incha antes do golpe e murcha no disparo.
  pulsa(b, r, o, c) { const [amp = 1, fase = 0] = r.q; b.scale.setScalar(lim(1 + amp * (.32 * c.A - .45 * Math.max(0, c.K) + .3 * c.G + .05 * Math.sin(c.t * 3 + r.f + fase) + .07 * c.F * Math.sin(c.t * 11 + r.f + fase)), .12, 3)); },
  some(b, r, o, c) { b.scale.setScalar(Math.max(.001, 1 - c.F * 1.6)); }, // amarra que arrebenta na fúria
  perna(b, r, o, c) { const a = r.q[0] ?? 1, s = r.s || 1, t = c.t; b.rotation.set(a * (lim(c.lz * .045, -.4, .4) - .4 * c.C - .18 * c.A + .22 * c.K + .7 * c.D + c.hz * .5 + Math.sin(t * 2.3 + r.f + s) * .07), 0, a * (lim(-c.lx * .045, -.4, .4) + s * (.25 * c.G + .08 * c.F) + Math.cos(t * 1.9 + r.f) * .04 + c.hr * .4)); },
  // Coisas que rodam em volta do corpo (bolhas, bolas, papéis): o anel aperta antes do golpe e abre depois.
  flut(b, r, o, c) { const [vel = .6, bob = .15] = r.q; o.g += c.dt * vel * (1 + 1.6 * c.A + c.F + 2.5 * c.G + 2 * c.D); b.rotation.y = o.g; b.position.y += Math.sin(c.t * 1.3 + r.f) * bob; b.scale.setScalar(lim(1 - .16 * c.A + .3 * Math.max(0, c.K) + .2 * c.G, .5, 1.6)); },
  // Chapéu: pula da cabeça no coice e no tiro levado, e entorta.
  chapeu(b, r, o, c) { const g = r.q[0] ?? 1; o.va += (-o.a * 110 - o.va * 6.5) * c.dt; o.a += o.va * c.dt; o.vb += ((-c.lx * .03 - o.b) * 70 - o.vb * 5) * c.dt; o.b += o.vb * c.dt; b.position.y += Math.abs(o.a) * g; b.rotation.set(-.08 * c.A + .14 * c.K - .15 * c.G, 0, lim(o.b, -.5, .5) + Math.sin(c.t * 1.5 + r.f) * .02); },
  olho(b, r, o, c) { const g = r.q[0] ?? 0; pende(o, c, g); const k = 1 + .16 * c.F + .12 * c.A + .15 * c.G; b.rotation.set(o.a, 0, o.b); b.scale.set(k, k * (1 - .55 * c.h), k); },
  sobr(b, r, o, c) { b.rotation.z = (r.s || 1) * (.22 * c.A + .3 * c.F + .35 * c.G - .3 * c.h); b.position.y += .06 * c.h - .03 * c.F; },
  // Bocais em leque: abrem mais e tombam para a frente antes do golpe.
  leque(b, r, o, c) { const i = r.q[0]; b.rotation.set(.26 * c.A - .3 * Math.max(0, c.K) + .1 * c.F + .2 * c.D, 0, -i * (.1 * c.A + .07 * c.F + .14 * c.G + Math.sin(c.t * 1.1 + i) * .012)); b.scale.setScalar(1 + .05 * c.A + .08 * c.G); },
  capa(b, r, o, c) { pende(o, c, 1.4, 30, 3.5); b.rotation.set(lim(o.a, -.5, 1.2) + .1 * Math.sin(c.t * 2.2) + .06 * Math.sin(c.t * 3.7 + 1) + .9 * c.D + .45 * c.G + .12 * c.F - .25 * c.A, 0, lim(o.b, -.6, .6) + Math.sin(c.t * 1.7) * .06); },
  bigode(b, r, o, c) { b.rotation.z = (r.s || 1) * (Math.sin(c.t * 5 + r.f) * .05 + .3 * c.A - .45 * Math.max(0, c.K) + .2 * c.F * Math.sin(c.t * 13) + .3 * c.G); },
  vai(b, r, o, c) { b.position.z += (r.q[0] ?? 1) * (-.35 * c.A + .5 * c.K); }, // êmbolo: recua carregando e estoca no disparo
};
const LARGO = { bolha: 1, anel: 1, parede: 1 }, golpes = atk => atk === 'tudo' ? ['leque', 'rajada', 'anel', 'teleguiado'] : atk.split('+');
// O boneco de um chefe: a malha com ossos e o que ela faz a cada quadro. Lê o combate (cd, vida, rajada, investida) e não muda nada nele.
export class Titere {
  constructor(g, mat) {
    const rig = this.rig = g.userData.rig; if (!rig) throw new Error('Chefe sem ossos'); this.g0 = g; const m = this.m = new THREE.SkinnedMesh(g, pelo(mat)), b = this.b = rig.map(() => new THREE.Bone());
    rig.forEach((r, i) => { b[i].position.set(r.rx, r.ry, r.rz); (r.pai < 0 ? m : b[r.pai]).add(b[i]); }); m.updateMatrixWorld(true); m.bind(new THREE.Skeleton(b));
    // Fora da tela ele não é desenhado, como antes: a esfera é a do modelo parado com folga para os gestos. Na morte os pedaços voam longe e o corte é desligado (ver cai).
    m.boundingSphere = g.boundingSphere.clone(); m.boundingSphere.radius *= 1.8; m.customDepthMaterial = sombra; m.castShadow = m.receiveShadow = true; this.cor = hex(g.userData.cor).map(x => x * 1.8); this.fogo = hex(g.userData.brasa).map(x => x * 2);
  }
  // Volta ao descanso (a malha é guardada e serve de novo na próxima luta com o mesmo chefe).
  zera() { this.m.frustumCulled = true;
    const m = this.m, b = this.b; m.removeFromParent(); for (const c of [...m.children]) if (!c.isBone) { m.remove(c); c.geometry?.dispose(); c.material?.dispose(); }
    this.rig.forEach((r, i) => { (r.pai < 0 ? m : b[r.pai]).add(b[i]); b[i].position.set(r.rx, r.ry, r.rz); b[i].rotation.set(0, 0, 0); b[i].scale.setScalar(1); }); m.geometry = this.g0; m.visible = true; m.rotation.set(0, 0, 0); m.scale.setScalar(1);
    Object.assign(this, { t: 0, dt: 0, A: 0, K: 0, kv: 0, F: 0, G: 0, rg: 0, U: 0, W: 0, C: 0, D: 0, hx: 0, hz: 0, hr: 0, vx: 0, vz: 0, vr: 0, h: 0, lx: 0, lz: 0, sy: 0, roda: 0, fu: 0, vi0: undefined, hp0: undefined, n0: {}, q: null, tq: 0 });
    this.o = this.rig.map(() => ({ a: 0, va: 0, b: 0, vb: 0, g: 0 })); return this;
  }
  // Disparo: coice no corpo e em tudo que pende. i = força (1 golpe inteiro, menos para cada tiro de rajada).
  golpe(i, f, e) {
    this.kv += 13 * i; this.rig.forEach((r, j) => { const o = this.o[j]; if (r.t === 'chapeu') { o.va += 1.7 * i; o.vb += R(2.5) * i; } else if (r.t === 'pend' || r.t === 'capa' || r.t === 'olho') { o.va -= 3.5 * i; o.vb += R(2) * i; } });
    if (i < .5) return; const p = this.boca(f, e), fx = f.w.fx; fx.clarao(p.x, p.y, p.z, this.cor, 2.2 + 1.6 * i, .13);
    for (let n = 0; n < 10 * i; n++) fx.glows.add({ x: p.x, y: p.y, z: p.z, vx: R(7), vy: R(7), vz: R(7), g: 4, s: .1 + Math.random() * .1, l: .25 + Math.random() * .2, c: this.cor });
  }
  dor(i) { this.vz -= 8.5 * i; this.vx += R(5) * i; this.vr += R(6) * i; this.h = 1; this.rig.forEach((r, j) => { const o = this.o[j]; if (r.t === 'chapeu') { o.va += 1.1 * i; o.vb += R(3) * i; } else if (r.t === 'pend' || r.t === 'capa' || r.t === 'olho') { o.va += R(4) * i; o.vb += R(4) * i; } }); }
  // De onde os tiros saem: o mesmo ponto que o voo usa.
  boca(f, e) { const p = e.m.position, n = f.p.clone().sub(p).normalize(); return p.clone().addScaledVector(n, 2.8 * e.sc); }
  // Um quadro de vida. Devolve 'furia' no instante em que a vida cai da metade.
  vive(f, e, dt) {
    const c = this, m = this.m, t = c.t = f.t, fx = f.w.fx, p = m.position, sc = e.sc; dt = c.dt = Math.min(dt, .05); let aviso;
    const todos = golpes(f.atk), prox = todos[((e.vi ?? -1) + 1) % todos.length], inv = e.dash !== undefined, enc = inv && e.dash < 0;
    if (e.vi !== c.vi0) { c.vi0 = e.vi; if (!inv) c.golpe(e.es > 0 || e.ch > 0 ? .35 : 1, f, e); } // bossFire troca vi a cada golpe
    for (const k of ['q', 'ch']) { const n = e[k] || 0; if (n < (c.n0[k] || 0)) c.golpe(k === 'q' ? .55 : .25, f, e); c.n0[k] = n; }
    if (c.hp0 !== undefined && e.hp < c.hp0) c.dor(.6); c.hp0 = e.hp;
    if (e.hp < e.max / 2 && !c.fu) { c.fu = 1; c.rg = 1.15; m.geometry = brasa(c.g0); aviso = 'furia'; fx.onda(p.x, p.y, p.z, c.fogo, 6, .5); fx.clarao(p.x, p.y, p.z, c.fogo, 7, .25); for (let i = 0; i < 46; i++) fx.glows.add({ x: p.x + R(sc), y: p.y + R(sc), z: p.z + R(sc), vx: R(12), vy: R(9) + 3, vz: R(12), g: 7, s: .14 + Math.random() * .16, l: .5 + Math.random() * .6, c: c.fogo }); for (let i = 0; i < 7; i++) fx.smoke(p.x + R(2 * sc), p.y + R(2 * sc), p.z + R(1.5 * sc), .5, '#2c2028'); }
    // sinais
    const livre = e.cd > 0 && e.cd < .6 && !inv && !(e.es > 0) && !(e.ch > 0) && !(e.q > 0), av = livre ? (1 - e.cd / .6) * (prox === 'investida' ? .5 : 1) : 0;
    c.A = damp(c.A, av, av > c.A ? 12 : 16, dt); if (livre) c.W = damp(c.W, LARGO[prox] ? 1 : 0, 10, dt); c.U = damp(c.U, e.ch > 0 || (livre && prox === 'chuva') ? 1 : 0, 9, dt);
    c.C = damp(c.C, enc ? Math.min(1, (e.dash + .9) / .55) : 0, enc ? 14 : 20, dt); c.D = damp(c.D, inv && !enc ? 1 : 0, 18, dt);
    c.kv += (-c.K * 150 - c.kv * 11) * dt; c.K += c.kv * dt; for (const [x, v] of [['hx', 'vx'], ['hz', 'vz'], ['hr', 'vr']]) { c[v] += (-c[x] * 120 - c[v] * 10) * dt; c[x] = lim(c[x] + c[v] * dt, -.6, .6); } c.h = Math.max(0, c.h - dt * 7);
    c.F = damp(c.F, c.fu, 3, dt); c.rg = Math.max(0, c.rg - dt); c.G = c.rg > 0 ? Math.sin(Math.min(1, (1.15 - c.rg) / 1.15) * Math.PI) ** .7 : 0;
    const vel = inv && e.dv ? e.dv : e.v, cy = Math.cos(m.rotation.y), sy = Math.sin(m.rotation.y); c.lx = lim(vel.x * cy - vel.z * sy, -12, 12); c.lz = lim(vel.x * sy + vel.z * cy, -12, 12);
    // Espiral: o corpo roda junto com os tiros, com a arma apontada para onde eles saem. Depois desenrola pelo caminho mais curto.
    if (e.es > 0) { c.roda = 1; c.sy += volta(e.ea - m.rotation.y - c.sy) * Math.min(1, dt * 14); } else if (c.roda) { c.sy = damp(volta(c.sy), 0, 6, dt); if (Math.abs(c.sy) < .01) c.sy = c.roda = 0; }
    // corpo: o voo já pôs lugar e rumo; aqui sai o tremor aleatório do acerto e entra a pose
    m.rotation.z = Math.sin(t * 2 + e.a) * .06 + (enc ? Math.sin(t * 60) * .14 : 0); m.scale.setScalar(sc); const b0 = c.b[0], resp = Math.sin(t * 2.1 + e.a);
    b0.position.set(c.hx * .8, resp * .1 + .3 * c.G - .25 * c.C - .08 * c.A, c.hz * .9 - .4 * c.A - .9 * c.C + .5 * c.K + .5 * c.D);
    b0.rotation.set(-.16 * c.A - .32 * c.C + .1 * c.K + .38 * c.D + c.hz * .3 - .38 * c.G + .1 * c.F, (prox === 'espiral' ? -.7 * c.A : 0) + c.sy, c.hr * .5 - c.hx * .25 + c.F * Math.sin(t * 29) * .012 + c.C * Math.sin(t * 55) * .05);
    const alto = 1 - .06 * c.A - .12 * c.C + .08 * c.K + .1 * c.G - .05 * c.h + .014 * resp, largo = 1 + .04 * c.A + .08 * c.C - .03 * c.K + .06 * c.G + .07 * c.h - .008 * resp; b0.scale.set(largo, alto, largo + .1 * c.D);
    for (let i = 1; i < c.b.length; i++) { const b = c.b[i], r = c.rig[i]; b.position.set(r.rx, r.ry, r.rz); b.rotation.set(0, 0, 0); b.scale.setScalar(1); POSE[r.t](b, r, c.o[i], c); }
    // Antes do golpe a carga converge para a boca do tiro; na fúria o corpo solta fumaça e fagulha.
    if (livre && c.A > .1) { const o = c.boca(f, e), n = dt * 70 * c.A; for (let i = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0); i > 0; i--) { const x = R(1), y = R(1), z = R(1), l = (1.1 + Math.random() * 1.3) / (Math.hypot(x, y, z) || 1); fx.glows.add({ x: o.x + x * l, y: o.y + y * l, z: o.z + z * l, vx: -x * l * 5 + e.v.x, vy: -y * l * 5 + e.v.y, vz: -z * l * 5 + e.v.z, s: .1 + Math.random() * .12, l: .2, c: c.cor }); } }
    if (c.fu) { if (Math.random() < dt * 7) fx.smoke(p.x + R(1.5 * sc), p.y + R(1.5 * sc), p.z + R(1.2 * sc), .34, '#3a2a30'); if (Math.random() < dt * 16) fx.glows.add({ x: p.x + R(1.8 * sc), y: p.y + R(2 * sc), z: p.z + R(1.5 * sc), vx: R(1.5), vy: 1 + Math.random() * 2.5, vz: R(1.5), g: 3, s: .09 + Math.random() * .1, l: .5 + Math.random() * .5, c: c.fogo }); }
    return aviso;
  }
  // Morte: cada osso vira um pedaço solto, que voa, quica no chão e some; o corpo cai queimando e estoura. chao(x, z) = altura do terreno.
  cai(f, e, dt, chao) {
    const m = this.m, b = this.b, fx = f.w.fx, sc = e.sc, P = m.position; dt = Math.min(dt, .05);
    if (!this.q) {
      f.w.scene.add(m); f.tmp.push(m); m.frustumCulled = false; m.rotation.x = m.rotation.z = 0; m.scale.setScalar(sc); m.geometry = brasa(this.g0); m.updateMatrixWorld(true); const cy = Math.cos(m.rotation.y), sy = Math.sin(m.rotation.y), v0 = new V((e.v.x * cy - e.v.z * sy) / sc, e.v.y / sc, (e.v.x * sy + e.v.z * cy) / sc).multiplyScalar(.5);
      this.q = b.map((o, i) => { if (i) m.attach(o); const q = o.position, L = Math.hypot(q.x, q.y, q.z) || 1, v = i ? 3 + Math.random() * 4 : 0; return { v: new V(q.x / L * v + R(1.2), i ? 2 + Math.random() * 4.5 + q.y / L * 2 : 1.2, q.z / L * v + R(1.2)).add(v0), w: [R(i ? 9 : 1.4), R(i ? 9 : .6), R(i ? 9 : 1.4)], n: 0, e: o.scale.x }; }); this.tq = 0;
    }
    const T = this.tq += dt, cy = Math.cos(m.rotation.y), sy = Math.sin(m.rotation.y), mundo = q => [P.x + (q.x * cy + q.z * sy) * sc, P.y + q.y * sc, P.z + (-q.x * sy + q.z * cy) * sc], some = Math.max(.001, 1 - Math.max(0, T - 1.02) / .3);
    b.forEach((o, i) => {
      const q = this.q[i]; if (q.fim) return; if (q.g) { o.scale.setScalar(Math.max(.001, q.e * some)); return; } const r = o.position; q.v.y -= 19 / sc * dt; r.addScaledVector(q.v, dt); o.rotation.x += q.w[0] * dt; o.rotation.y += q.w[1] * dt; o.rotation.z += q.w[2] * dt; const [x, y, z] = mundo(r), piso = chao(x, z) + (i ? .25 : 1.2);
      if (!i) { // o corpo: rastro de fogo e fumaça, e a explosão final no chão (ou no ar, se o tempo acabar)
        if (Math.random() < dt * 40) fx.smoke(x + R(sc), y + R(sc), z + R(sc), .45, '#2c2028'); if (Math.random() < dt * 50) fx.glows.add({ x: x + R(sc), y: y + R(sc), z: z + R(sc), vx: R(2), vy: 2 + Math.random() * 3, vz: R(2), g: 2, s: .14 + Math.random() * .16, l: .35 + Math.random() * .3, c: this.fogo });
        if (y < piso || T > 1.02) { q.fim = 1; o.scale.setScalar(.001); fx.boom(x, y, z, { s: 2.3 }); const C3 = [this.cor.map(v => v / 1.8), [.14, .12, .16], this.fogo.map(v => v / 2)];
          for (let n = 0; n < 12; n++) f.dest.push({ g: n % 3 === 2 ? 'porca' : 'caco', p: new V(x + R(sc), y + R(.5 * sc), z + R(sc)), v: new V(R(7), 2 + Math.random() * 6, R(7)), r: new THREE.Euler(R(3), R(3), R(3)), w: [R(11), R(11), R(11)], s: sc * (1.4 + Math.random() * 1.6), l: 1.2 + Math.random() * .8, c: C3[n % 3] }); if (f.dest.length > 90) f.dest.splice(0, f.dest.length - 90); }
        return;
      }
      if (y < piso && q.v.y < 0) { r.y += (piso - y) / sc; q.n++; fx.spark(x, piso, z, '#ffb02a', 5, 3, .16); fx.smoke(x, piso, z, .22, '#5a4a58'); if (q.n > 2 || q.v.y > -1.2) { q.v.set(0, 0, 0); q.w = [0, 0, 0]; q.g = 1; } else { q.v.y *= -.4; q.v.x *= .55; q.v.z *= .55; q.w = q.w.map(v => v * .45); } }
      else if (!q.g && Math.random() < dt * 9) fx.smoke(x, y, z, .16, '#4a3a48'); o.scale.setScalar(Math.max(.001, q.e * some));
    }); if (T > 1.36) m.visible = false;
  }
}
// Malha com os ossos no lugar de descanso, para quem cuida da própria animação (a criatura da maré). o = { nome: osso }.
export function ossada(g, mat) { const rig = g.userData.rig; if (!rig) throw new Error('Chefe sem ossos'); const m = new THREE.SkinnedMesh(g, pelo(mat)), b = rig.map(() => new THREE.Bone()), o = {}; rig.forEach((r, i) => { b[i].position.set(r.rx, r.ry, r.rz); (r.pai < 0 ? m : b[r.pai]).add(b[i]); o[r.n] = b[i]; }); m.updateMatrixWorld(true); m.bind(new THREE.Skeleton(b)); m.frustumCulled = false; m.customDepthMaterial = sombra; m.receiveShadow = true; return { m, b, o, rig }; }
// Um boneco por malha, guardado: a luta seguinte com o mesmo chefe usa o mesmo.
const feitos = new WeakMap();
export function titere(g, mat) { let t = feitos.get(g); if (t && t.m.material !== pelo(mat)) t = null; if (!t) feitos.set(g, t = new Titere(g, mat)); return t.zera(); }
