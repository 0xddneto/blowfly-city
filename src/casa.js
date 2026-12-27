// A Toca dentro da ilha do BlowFly: o terreno do Grub encosta num canto livre do mapa da cidade onde ele mora.
// Nada aqui é gravado. A cidade continua sendo do dono; o terreno da Toca só existe na tela de quem mora nela.
import { N, PN, P, T, D } from './data.js';
import * as G from './grid.js';
import { H } from './ground.js';
export const TB = 9000, TD = 5e6; // prédio e peça da Toca ganham número alto para não bater com os da cidade
const sea = (S, x, z) => x < 0 || z < 0 || x >= PN || z >= PN || S.parcels[z * PN + x] === -1;
export function junta(C, t) {
  let best = -1, bs = -1; for (let i = 0; i < PN * PN; i++) { const x = i % PN, z = i / PN | 0; if (C.parcels[i] !== -1 || !G.SIDE.some(([a, b]) => x + a >= 0 && z + b >= 0 && x + a < PN && z + b < PN && C.parcels[(z + b) * PN + x + a] === 1)) continue; const s = (sea(C, x + 1, z) ? 4 : 0) + (sea(C, x, z + 1) ? 3 : 0) - Math.hypot(x - 2, z - 2); if (s > bs || best < 0) { bs = s; best = i; } }
  if (best < 0) return null; const dx = (best % PN - 2) * P, dz = ((best / PN | 0) - 2) * P; C.parcels[best] = 1; C.bio[best] = 1;
  for (let z = 20; z < 30; z++) for (let x = 20; x < 30; x++) { const a = z * N + x, b = (z + dz) * N + x + dx; C.road[b] = t.road[a]; C.canal[b] = t.canal[a]; for (const k of ['alt', 'h', 'rel']) if (C[k]?.length === N * N) C[k][b] = 0; }
  C.deco = C.deco.filter(d => !(D[d.t].fit === 'costa' && !G.fitDeco(C, d.t, d.x, d.z, 0, 0, d.id).ok)); C.toca = { p: best, dx, dz, x: dx * T, z: dz * T }; mobilia(C, t); C.sea = t.sea; return C;
}
export const comodos = (o, l) => l.map(b => ({ ...b, id: b.id + TB, x: b.x + o.dx, z: b.z + o.dz }));
// Refaz o que é da Toca: cômodos, enfeites e roça. O píer procura a beira livre do terreno.
export function mobilia(C, t) {
  const o = C.toca; C.b = [...C.b.filter(b => b.id < TB), ...comodos(o, t.b)]; C.deco = C.deco.filter(d => d.id < TD);
  for (const d of t.deco) { const q = { ...d, id: d.id + TD, x: d.x + o.dx, z: d.z + o.dz }; if (d.t !== 'pier') { C.deco.push(q); continue; } let f = G.fitDeco(C, 'pier', q.x, q.z); for (let i = 0; i < 100 && !f.ok; i++) { const x = o.dx + 20 + i % 10, z = o.dz + 20 + (i / 10 | 0); f = G.fitDeco(C, 'pier', x, z); if (f.ok) Object.assign(q, { x, z }); } if (f.ok) C.deco.push({ ...q, s: f.s }); }
}
// Onde a balsa da roça coletiva flutua: encostada no terreno que tiver mar livre do lado, longe do píer.
export function balsa(S) {
  const l = []; for (let i = 0; i < PN * PN; i++) { if (S.parcels[i] !== 1) continue; const x = i % PN, z = i / PN | 0; for (const [a, b] of G.SIDE) if (sea(S, x + a, z + b)) for (const o of [0, -3, 3]) { const tx = x * P + 5 + a * 9 + (b ? o : 0), tz = z * P + 5 + b * 9 + (a ? o : 0), cx = tx * T - H, cz = tz * T - H; let jato = 0; for (let i = -3; i <= 3; i++) { const bx = (a ? x * P + (a > 0 ? P - 1 : 0) : tx + i) | 0, bz = (b ? z * P + (b > 0 ? P - 1 : 0) : tz + i) | 0; if (S.canal[bz * N + bx]) jato = 1; } const pr = S.deco.some(d => d.t === 'pier' && Math.hypot(d.x * T - H - cx, d.z * T - H - cz) < 13); l.push([(S.toca?.p === i ? -40 : 0) + (pr ? 60 : 0) + (jato ? 25 : 0) + Math.abs(o) * .1 + (b > 0 ? 0 : a > 0 ? 4 : 14) + Math.hypot(cx, cz) * .2, cx, cz]); } } l.sort((a, b) => a[0] - b[0]); return l[0] && [l[0][1], l[0][2]];
}
