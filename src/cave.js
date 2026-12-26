// Subsolo: três andares de 12 por 12 embaixo da ilha e da Toca. A regra é uma só; muda apenas o que cada um recebe.
// O mapa nasce da semente, então guardar um andar custa 144 letras: 1 é cavado, 0 é terra.
import { rng } from './state.js';
import { PACE } from './pace.js';
export const CN = 12, PICKS = 8, SEDE_SUB = 3, STMAX = 3, PERFLOOR = 6;
export const ANDAR = [
  { n: 'Raízes', d: 'Terra fofa e raiz que bebe gosma.' },
  { n: 'Cristal', d: 'Pedra dura. Cada andar mais fundo rende mais.' },
  { n: 'Osso', d: 'Alguém muito grande morou aqui.' },
];
export const TERRA = 0, PEDRA = 1, VEIO = 2, LAGO = 3, BAU = 4, FOSSIL = 5, PASSAGEM = 7;
export const FOSSEIS = [['Dente de Barata-Rei', 'O avô dela roeu esta ilha.'], ['Asa Petrificada', 'A primeira BlowFly do esgoto.'], ['Ovo de Cristal', 'Nunca chocou. Ainda está morno.'], ['Garra da Draga Velha', 'Eles já tentaram limpar tudo uma vez.'], ['Mandíbula do Kraken', 'Falta um dente. Você já achou.'], ['Crânio do Primeiro Grub', 'Nível desconhecido. Ofício: tudo.']];
// Construções do subsolo. y: estoque cheio no nível 1. Enche no mesmo ritmo dos prédios da superfície.
export const SUB = {
  fungario: { n: 'Fungário', d: 'Cultiva Mutagênio no escuro.', onde: 'Qualquer chão cavado', res: 'muta', y: 5, c: { sucata: 160, gosma: 120 } },
  broca: { n: 'Broca', d: 'Rói o veio e devolve Sucata.', onde: 'Só em cima de um veio cavado', res: 'sucata', y: 110, c: { sucata: 220, grub: 25 } },
  alambique: { n: 'Alambique', d: 'Destila o lago subterrâneo.', onde: 'Só ao lado de um lago', res: 'gosma', y: 95, c: { sucata: 170, rango: 90 } },
  lanterna: { n: 'Cogumelo-lanterna', d: 'As construções a até 2 casas rendem 15% a mais. Soma até 3.', onde: 'Qualquer chão cavado', res: null, y: 0, c: { gosma: 90, muta: 4 } },
};
const at = (x, z) => z * CN + x, ok = (x, z) => x >= 0 && z >= 0 && x < CN && z < CN, DIR = [[1, 0], [-1, 0], [0, 1], [0, -1]], START = [at(5, 10), at(6, 10), at(5, 11), at(6, 11)], cache = new Map();
export function floorMap(seed, f) {
  const key = seed + ':' + f; let m = cache.get(key); if (m) return m;
  for (let t = 0; ; t++) {
    const r = rng(seed * 101 + f * 7919 + t * 31337), i = n => Math.floor(r() * n); m = new Uint8Array(CN * CN); for (let a = 0; a < m.length; a++) if (r() < .16 + f * .09) m[a] = PEDRA;
    const put = (v, n, z0, z1) => { for (let g = 0; n > 0 && g < 400; g++) { const x = i(CN), z = z0 + i(z1 - z0), a = at(x, z); if (m[a] > PEDRA || START.includes(a) || z > 8 && x > 3 && x < 8) continue; m[a] = v; n--; } };
    m[at(2 + i(8), 0)] = f < 2 ? PASSAGEM : BAU; put(FOSSIL, 1, 1, 5); put(FOSSIL + 1, 1, 4, 9);
    for (const [a, b] of [[1, 5], [6, 9]]) { let x = 1 + i(CN - 2), z = a + i(b - a); for (let n = 0, g = 0; n < 4 && g < 60; g++) { const q = at(x, z); if (ok(x, z) && m[q] <= PEDRA && !(z > 8 && x > 3 && x < 8)) { m[q] = LAGO; n++; } const d = DIR[i(4)]; if (ok(x + d[0], z + d[1])) { x += d[0]; z += d[1]; } } }
    put(VEIO, 9 + f, 0, CN); put(BAU, 3, 0, CN); for (const a of START) m[a] = TERRA;
    const seen = new Set([START[0]]), q = [START[0]]; while (q.length) { const c = q.pop(); for (const [dx, dz] of DIR) { const x = c % CN + dx, z = (c / CN | 0) + dz, a = at(x, z); if (ok(x, z) && m[a] !== LAGO && !seen.has(a)) { seen.add(a); q.push(a); } } } // nada pode ficar preso atrás de um lago
    if (m.every((v, a) => v === LAGO || seen.has(a))) break;
  }
  cache.set(key, m); return m;
}
const blank = () => Array.from({ length: CN * CN }, (_, a) => START.includes(a) ? 1 : 0).join('');
export const newCave = (now, seed) => ({ seed, n: PICKS, at: now, f: [blank()], st: [], fo: [], uid: 1 });
export const open = (C, f, x, z) => ok(x, z) && C.f[f]?.[at(x, z)] === '1';
export const kind = (C, f, x, z) => floorMap(C.seed, f)[at(x, z)];
export const reach = (C, f, x, z) => ok(x, z) && !open(C, f, x, z) && DIR.some(([a, b]) => open(C, f, x + a, z + b));
export const nearLake = (C, f, x, z) => DIR.some(([a, b]) => ok(x + a, z + b) && kind(C, f, x + a, z + b) === LAGO);
export const stAt = (C, f, x, z) => C.st.find(s => s.f === f && s.x === x && s.z === z);
export function picks(C, now) { const ms = PACE.pick * 1000; if (C.n >= PICKS) { C.at = now; return C.n; } const k = Math.floor((now - C.at) / ms); if (k > 0) { C.n = Math.min(PICKS, C.n + k); C.at = C.n >= PICKS ? now : C.at + k * ms; } return C.n; }
export const digCost = v => v === PEDRA || v === PASSAGEM ? 2 : 1;
export function whyDig(C, f, x, z, now) { if (!Number.isInteger(f) || !C.f[f]) return 'Este andar ainda está fechado'; if (!ok(x, z)) return 'Fora do mapa'; if (open(C, f, x, z)) return 'Já está cavado'; const v = kind(C, f, x, z); if (v === LAGO) return 'Isso é um lago. Construa um Alambique ao lado dele'; if (!reach(C, f, x, z)) return 'Cave a partir de um túnel aberto'; if (picks(C, now) < digCost(v)) return `Faltam picaretas. ${digCost(v) > 1 ? 'Pedra gasta 2. ' : ''}Elas voltam sozinhas`; return ''; }
// Cava e diz o que havia ali. Quem chama escolhe o pagamento.
export function dig(C, f, x, z, now) { const v = kind(C, f, x, z), a = at(x, z); picks(C, now); C.n -= digCost(v); C.f[f] = C.f[f].slice(0, a) + '1' + C.f[f].slice(a + 1); const o = { v }; if (v === PASSAGEM && !C.f[f + 1]) { C.f[f + 1] = blank(); o.desce = f + 1; } if (v === FOSSIL || v === FOSSIL + 1) { o.fossil = f * 2 + v - FOSSIL; if (!C.fo.includes(o.fossil)) C.fo.push(o.fossil); } return o; }
export const digPay = (v, f) => ({ [TERRA]: { sucata: 6 + 4 * f }, [PEDRA]: { sucata: 18 + 8 * f }, [VEIO]: { sucata: 30 + 15 * f, grub: 3 }, [BAU]: { grub: 40 + 30 * f, muta: 2 }, [PASSAGEM]: { grub: 60 + 40 * f } })[v] || { grub: 20, muta: 3 };
export const digToca = (v, f) => ({ [TERRA]: 1, [PEDRA]: 3, [VEIO]: 5 + f, [BAU]: 25 + 10 * f, [PASSAGEM]: 30 + 10 * f })[v] ?? 15;
export const FOSSIL_TOCA = 150;
// ---- construções ----
export function whyBuild(C, f, k, x, z) { if (!open(C, f, x, z)) return 'Cave este lugar antes'; if (START.includes(at(x, z))) return 'Deixe a entrada livre'; if (kind(C, f, x, z) === PASSAGEM) return 'Deixe a passagem livre'; if (stAt(C, f, x, z)) return 'Já tem uma construção aqui'; if (C.st.filter(s => s.f === f).length >= PERFLOOR) return `Máximo de ${PERFLOOR} construções por andar`; if (k === 'broca' && kind(C, f, x, z) !== VEIO) return SUB.broca.onde; if (k === 'alambique' && !nearLake(C, f, x, z)) return SUB.alambique.onde; return ''; }
export const subUp = (k, L) => ({ ...Object.fromEntries(Object.entries(SUB[k].c).map(([r, v]) => [r, Math.round(v * 2.1 ** L)])), grub: Math.round(40 * 2.2 ** (L - 1)) });
export const boost = (C, s) => 1 + .15 * Math.min(3, C.st.filter(q => q.k === 'lanterna' && q.f === s.f && Math.max(Math.abs(q.x - s.x), Math.abs(q.z - s.z)) <= 2).length);
export const full = (C, s) => Math.round(SUB[s.k].y * [1, 1.9, 3][s.L - 1] * (1 + .25 * s.f) * boost(C, s));
export const FILL = () => 360 * PACE.k; // segundos até encher
export const ready = (C, s, now) => SUB[s.k].res ? Math.floor(full(C, s) * Math.min(1, Math.max(0, now - s.t) / 1000 / FILL())) : 0;
export const tiles = C => C.f.reduce((a, s) => a + s.split('1').length - 1 - START.length, 0), TOTAL = 3 * (CN * CN - 8 - START.length);
