import { PACE } from './pace.js';
import { N, PN, B, D, VAL } from './data.js';
import { id, flow, facing, hqLevel, toxicity, toxRank } from './grid.js';
import { newTide } from './tide.js';
let KEY = 'blowfly-city-demo-v2'; export const setSlot = s => { KEY = 'blowfly-city-demo-v2' + (s === 'pronta' ? '' : '-' + s); };
const O = 10; // O: a ilha inicial fica no miolo do mapa, com um anel de mar em volta
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

export function fresh(small = false) {
  const S = {
    v: 2, uid: 1, t: Date.now(), res: { grub: 900, sucata: 1400, gosma: 900, rango: 700, muta: 40, perola: 0 },
    road: Array(N * N).fill(0), canal: Array(N * N).fill(0), parcels: Array(PN * PN).fill(-1), bio: Array(PN * PN).fill(0), sea: 1, seas: [1], tec: {}, craft: null, orders: [], on: 0, rank: 0,
    b: [], deco: [], grubz: [], st: {}, mi: 0, overtime: 0, xp: 0, tide: newTide(Date.now()),
  };
  [0, 1, 0, 1, 1, 1, 0, 1, 1].forEach((v, i) => S.parcels[(Math.floor(i / 3) + 1) * PN + i % 3 + 1] = v);
  const line = (a, x0, z0, x1, z1) => { for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) a[id(x + O, z + O)] = 1; };
  line(S.road, 11, 0, 11, 28); line(S.road, 18, 0, 18, 28); line(S.road, 0, 10, 29, 10); line(S.road, 0, 17, 29, 17);
  line(S.road, 11, 24, 29, 24); line(S.road, 11, 28, 29, 28);
  line(S.canal, 17, 0, 17, 19); line(S.canal, 14, 19, 17, 19); line(S.canal, 14, 19, 14, 29);
  line(S.canal, 23, 0, 23, 18); line(S.canal, 23, 18, 29, 18);
  const L = small ? () => 1 : t => ({ sede: 5, burger: 5, ferro: 2, destila: 4, college: 3, hospital: 2, arena: 3, lab: 4, cortico: 3, mall: 4 })[t];
  for (const [t, x, z] of [['sede', 13, 13], ['burger', 19, 14], ['ferro', 7, 14], ['destila', 14, 7], ['college', 25, 14], ['hospital', 25, 21], ['arena', 19, 20], ['lab', 2, 14], ['cortico', 19, 25], ['mall', 15, 21]])
    S.b.push({ id: S.uid++, t, x: x + O, z: z + O, r: facing(S, t, x + O, z + O), L: L(t), acc: B[t].rate * 3 });
  const deco = (t, x, z, s = 0, o) => S.deco.push({ id: S.uid++, t, x: x + O, z: z + O, s, ...o });
  for (const z of [2, 6, 13, 21, 26]) { deco('poste', 11, z, 3); deco('poste', 18, z, 1); }
  for (const x of [1, 5, 9, 14, 21, 27]) { deco('poste', x, 10, 2); if (x < 14) deco('poste', x, 17, 0); }
  for (const x of [13, 16, 21, 26]) deco('poste', x, 28, 0);
  deco('neon', 20, 24, 0); deco('neon', 18, 15, 1); deco('neon', 11, 15, 3); deco('neon', 26, 17, 2); deco('semaforo', 11, 9, 1); deco('semaforo', 19, 17, 0);
  deco('hidrante', 12, 17, 0); deco('hidrante', 25, 10, 0); deco('hidrante', 27, 24, 0); deco('lixeira', 21, 17, 2); deco('lixeira', 8, 17, 2); deco('lixeira', 11, 22, 1); deco('banco', 26, 24, 0); deco('banco', 3, 17, 2); deco('banco', 20, 28, 2);
  for (const [x, z] of [[12, 12], [10, 12], [24, 12], [29, 12], [12, 8], [22, 19], [6, 11], [16, 26], [28, 26], [15, 27], [0, 13], [28, 20], [12, 2]]) deco('cogumelo', x, z);
  for (const [x, z] of [[9, 11], [29, 16], [13, 26], [16, 3], [0, 19], [24, 20], [29, 25]]) deco('tentaculo', x, z);
  deco('estatua', 14, 11); deco('fonte', 12, 15); deco('outdoor', 22, 12); deco('outdoor', 5, 12); deco('carcaca', 3, 12); deco('carcaca', 28, 19); deco('caixadagua', 28, 12); deco('caixadagua', 13, 4); deco('caixadagua', 24, 27);
  for (const [x, z] of [[12, 20], [13, 20], [12, 21], [13, 21], [12, 22], [13, 22]]) deco('canteiro', x, z, 0, { crop: ['cogu', 'olho', 'tent'][(x + z) % 3], at: Date.now() - 30000 });
  deco('cano', 17, 3, 3); deco('cano', 17, 12, 1); deco('cano', 23, 13, 3); deco('cano', 14, 22, 1); deco('cano', 26, 18, 2);
  deco('roda', 17, 6, 0); deco('roda', 23, 15, 0); deco('rede', 14, 26, 0);
  deco('portal', 11, 20, 0); deco('portal', 24, 10, 1); for (const [x, z, q] of [[18, 11, 0], [11, 3, 0], [7, 10, 1], [23, 28, 1], [18, 22, 0]]) deco('bueiro', x, z, q); deco('olho', 13, 24, 0); deco('olho', 6, 17, 2); deco('olho', 18, 9, 1); deco('planta', 10, 18); deco('planta', 20, 12); deco('privada', 9, 12); deco('geiser', 2, 18); deco('jukebox', 22, 24, 2); deco('farol', 29, 29); deco('pato', 13, 25);
  const r = rng(7);
  for (const [x, z] of [[10, 15], [10, 14], [6, 14], [6, 16], [16, 11], [13, 9], [20, 13], [22, 25], [23, 26], [16, 25], [24, 23], [5, 18], [28, 22], [13, 6]]) deco(['tambor', 'pneu', 'caixote', 'tambor'][Math.floor(r() * 4)], x, z);
  const sede = S.b[0].id, burger = S.b[1].id, dest = S.b[3].id;
  // Elenco de demonstração. A semente (no) decide todas as traits.
  [['Ranço', 7, burger], ['Gorgulho', 42, sede], ['Meleca', 101], ['Fuligem', 256, dest], ['Xepa', 388], ['Bolor', 512], ['Pururuca', 733], ['Chorume', 1204], ['Catarro', 1877], ['Bituca', 2045], ['Rebarba', 2611], ['Mofo', 3102]]
    .forEach(([n, no, job]) => S.grubz.push({ n, no, job: job || 0 }));
  if (small) { S.deco = S.deco.filter((d, i) => i % 3 === 0 || D[d.t].farm); S.deco = S.deco.filter(d => !D[d.t].craft); S.tut = { i: 0 }; S.res = { grub: 0, sucata: 280, gosma: 160, rango: 180, muta: 5, perola: 0 }; }
  S.canal0 = S.canal.reduce((a, b) => a + !!b, 0); S.camp = [];
  S.rank = toxRank(toxicity(S).v); while (S.orders.length < 3) S.orders.push(order(S));
  return S;
}
// Encomendas: troca justa e visível de recurso por $GRUBZ. A lista é determinística, sem sorteio pago.
const WHO = ['Tia Varejeira', 'Doutor Chorume', 'Sindicato dos Vermes', 'Zé Bueiro', 'Madame Larva', 'Bar do Escorpião', 'Capitão Pus', 'Creche Ninhada'];
export function order(S) {
  const r = rng(++S.on * 7919), L = hqLevel(S), ks = ['sucata', 'gosma', 'rango'], a = Math.floor(r() * 3), need = {}, k = (PACE.eco.moeda - .08) ** (L - 1);
  need[ks[a]] = Math.round((40 + r() * 50) * k / 5) * 5; if (r() < .6) need[ks[(a + 1) % 3]] = Math.round((25 + r() * 35) * k / 5) * 5; if (L > 3 && r() < .3) need.muta = Math.round(2 + r() * 2 * L);
  return { w: WHO[S.on % WHO.length], need, pay: Math.round(Object.entries(need).reduce((v, [i, n]) => v + VAL[i] * n, 0)), at: 0 };
}
export function load() {
  try { const S = JSON.parse(localStorage.getItem(KEY)); if (S?.v === 2) {
    S.away = Math.max(0, (Date.now() - S.t) / 1000); S.t = Math.min(S.t, Date.now()); S.res.perola ??= 0; S.tide ??= newTide(Date.now()); return S; } } catch { } // o tempo fora é calculado por advance, em city.js
  return null;
}
export const save = S => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } };
export const wipe = () => { try { localStorage.removeItem(KEY); } catch { } };
export const afford = (S, c) => Object.entries(c).every(([k, v]) => (S.res[k] || 0) >= v);
export const pay = (S, c, sign = -1) => { for (const [k, v] of Object.entries(c)) S.res[k] = Math.max(0, (S.res[k] || 0) + sign * v); };
export { flow };
