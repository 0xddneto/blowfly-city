import { ROLE } from './roles.js';
import { extras, extraBonus, SET_TOX, SKIN_E } from './extra.js';
import { PACE } from './pace.js';
import { traits } from './traits.js';
// Regras do mapa. Funções puras sobre o estado: servem para o cliente, para os testes e para um servidor.
import { N, P, PN, B, D, DLV, VENOM, VENOM_K, SEA_K, BIOME, BIOME_K, TOX, landCost, rate, cap, LH, AMAX, BEAST, TIDE_BAD, TIDE_GOOD } from './data.js';
export const SIDE = [[0, 1], [1, 0], [0, -1], [-1, 0]];
export const id = (x, z) => z * N + x;
export const inside = (x, z) => x >= 0 && z >= 0 && x < N && z < N;
export const parcelOf = (x, z) => Math.floor(z / P) * PN + Math.floor(x / P);
// Terreno: -1 mar, 0 ruína (existe, mas bloqueada), 1 do jogador.
export const land = (S, x, z) => inside(x, z) && S.parcels[parcelOf(x, z)] >= 0;
export const open = (S, x, z) => inside(x, z) && S.parcels[parcelOf(x, z)] === 1;
export const road = (S, x, z) => inside(x, z) && !!S.road[id(x, z)];
export const canal = (S, x, z) => inside(x, z) && !!S.canal[id(x, z)];
export const covers = (b, x, z) => { const s = B[b.t].size; return x >= b.x && z >= b.z && x < b.x + s && z < b.z + s; };
export const buildingAt = (S, x, z) => S.b.find(b => covers(b, x, z));
export const lotDeco = (S, x, z) => S.deco.find(d => d.x === x && d.z === z && (D[d.t].fit === 'lote' || D[d.t].fit === 'costa'));
export const mask = (f, S, x, z) => SIDE.reduce((m, [a, b], i) => m | (f(S, x + a, z + b) ? 1 << i : 0), 0);
const straight = m => m === 5 || m === 10 || m === 1 || m === 2 || m === 4 || m === 8 || m === 0;

// ---- Relevo: cada tile tem de 0 a AMAX degraus. Quem é mais alto ganha um paredão; rua vira rampa; córrego vira cascata ----
export const alt = (S, x, z) => S.alt && inside(x, z) ? S.alt[id(x, z)] : 0;
export const alts = S => S.alt ??= Array(N * N).fill(0);
const HIGH = 'A rua só sobe um degrau por quadra', slope = (S, x, z) => {
  const h = alt(S, x, z); let s = -1; for (let i = 0; i < 4; i++) { const a = x + SIDE[i][0], b = z + SIDE[i][1]; if (!road(S, a, b)) continue; const d = alt(S, a, b) - h; if (d > 1 || d < -1) return { why: HIGH, s: -1 }; if (d === 1) { if (s >= 0) return { why: 'A rampa precisa de um lado baixo', s: -1 }; s = i; } }
  if (s < 0) return { why: null, s }; if (canal(S, x, z)) return { why: 'A ponte não pode ser rampa', s: -1 }; return straight(mask(road, S, x, z)) ? { why: null, s } : { why: 'A rampa precisa de um trecho reto de rua', s: -1 };
};
// Lado para onde a rampa sobe, ou -1. A rampa fica sempre no tile de baixo.
export const ramp = (S, x, z) => !S.alt || !road(S, x, z) ? -1 : slope(S, x, z).s;
const steep = (S, l) => { for (const [x, z] of l) for (const [a, b] of [[0, 0], ...SIDE]) if (road(S, x + a, z + b)) { const w = slope(S, x + a, z + b).why; if (w) return w; } return null; };
// Experimenta uma mudança, confere as rampas em volta e devolve tudo como estava.
const trial = (S, f, x, z, v) => { if (!S.alt) return null; const i = id(x, z), o = S[f][i]; S[f][i] = v; const w = steep(S, [[x, z]]); S[f][i] = o; return w; };
export const lotOf = (S, x, z) => { const b = buildingAt(S, x, z); if (!b) return [[x, z]]; const o = [], s = B[b.t].size; for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) o.push([b.x + i, b.z + j]); return o; };
export function whyAlt(S, lot, h) {
  for (const [x, z] of lot) { if (!land(S, x, z)) return 'Isso é mar: crie o terreno no painel Ilha'; if (!open(S, x, z)) return 'Terreno bloqueado'; }
  if (h > AMAX) return 'Altura máxima'; if (h < 0) return 'Já está no nível mais baixo';
  const A = alts(S), was = lot.map(([x, z]) => A[id(x, z)]); for (const [x, z] of lot) A[id(x, z)] = h; const w = steep(S, lot); lot.forEach(([x, z], i) => { A[id(x, z)] = was[i]; }); return w;
}
// Altura do chão num ponto do mundo, já contando a inclinação da rampa.
export function groundAt(S, X, Z) {
  if (!S?.alt) return 0; const T = 2, x = Math.floor((X + N) / T), z = Math.floor((Z + N) / T), h = alt(S, x, z) * LH, s = ramp(S, x, z); if (s < 0) return h;
  const u = SIDE[s][0] * (X + N - (x + .5) * T) + SIDE[s][1] * (Z + N - (z + .5) * T); return h + (u + 1) / 2 * LH;
}
// Quedas dentro da ilha: onde um córrego com vazão despenca para outro mais baixo.
export function cascades(S, fl = flow(S)) {
  const o = []; if (S.alt) for (let i = 0; i < N * N; i++) if (S.canal[i] && fl.dist[i] > 0 && S.alt[i]) { const x = i % N, z = i / N | 0; SIDE.forEach(([a, b], s) => { if (!canal(S, x + a, z + b)) return; const h = S.alt[i] - alt(S, x + a, z + b); if (h > 0) o.push({ x, z, s, h }); }); } return o;
}
// Rua e córrego só se cruzam em trecho reto: é isso que garante que toda ponte encaixa.
function crossing(rm, cm) {
  if (!straight(rm) || !straight(cm)) return false;
  return !(rm & 5 && cm & 5) && !(rm & 10 && cm & 10);
}
export function whyRoad(S, x, z) {
  if (!land(S, x, z)) return 'Isso é mar: crie o terreno no painel Ilha';
  if (!open(S, x, z)) return 'Terreno bloqueado';
  if (road(S, x, z)) return 'Já tem rua aqui';
  if (buildingAt(S, x, z)) return 'Tem um prédio aqui';
  if (lotDeco(S, x, z)) return 'Tem um cosmético aqui';
  if (canal(S, x, z)) {
    if (S.deco.some(d => d.x === x && d.z === z && D[d.t].fit === 'leito')) return 'Tem um equipamento no córrego';
    if (!crossing(mask(road, S, x, z), mask(canal, S, x, z))) return 'A ponte precisa cruzar o córrego em linha reta';
  }
  for (const [a, b] of SIDE) if (road(S, x + a, z + b) && canal(S, x + a, z + b) &&
    !crossing(mask(road, S, x + a, z + b) | bit(-a, -b), mask(canal, S, x + a, z + b))) return 'Uma ponte vizinha não aceita curva';
  return trial(S, 'road', x, z, 1);
}
const bit = (a, b) => 1 << SIDE.findIndex(([p, q]) => p === a && q === b);
export function whyCanal(S, x, z, v) { // com v, pintar por cima troca o veneno
  if (!land(S, x, z)) return 'Isso é mar: crie o terreno no painel Ilha';
  if (!open(S, x, z)) return 'Terreno bloqueado';
  if (canal(S, x, z)) return v && S.canal[id(x, z)] !== v ? null : 'Já tem córrego aqui';
  if (buildingAt(S, x, z)) return 'Tem um prédio aqui';
  if (lotDeco(S, x, z)) return 'Tem um cosmético aqui';
  if (road(S, x, z) && !crossing(mask(road, S, x, z), mask(canal, S, x, z))) return 'O córrego só passa sob trecho reto de rua';
  for (const [a, b] of SIDE) if (road(S, x + a, z + b) && canal(S, x + a, z + b) &&
    !crossing(mask(road, S, x + a, z + b), mask(canal, S, x + a, z + b) | bit(-a, -b))) return 'Uma ponte vizinha não aceita curva';
  return trial(S, 'canal', x, z, 1);
}
export function whyBuilding(S, t, x, z, ignore) {
  const s = B[t].size;
  for (let j = z; j < z + s; j++) for (let i = x; i < x + s; i++) {
    if (!land(S, i, j)) return 'Isso é mar: crie o terreno no painel Ilha';
    if (!open(S, i, j)) return 'Terreno bloqueado';
    if (road(S, i, j)) return 'Em cima da rua';
    if (canal(S, i, j)) return 'Em cima do córrego';
    const o = buildingAt(S, i, j); if (o && o.id !== ignore) return 'Já tem prédio aqui';
    if (lotDeco(S, i, j)) return 'Tem um cosmético aqui';
    if (alt(S, i, j) !== alt(S, x, z)) return 'Aqui tem degrau. Use Nivelar, na aba Relevo';
  }
  return null;
}
// Lado para onde a fachada olha: a rua mais próxima vence; na dúvida, a frente do mapa.
export function facing(S, t, x, z) {
  const s = B[t].size, hit = [0, 0, 0, 0];
  for (let i = 0; i < s; i++) {
    hit[0] += road(S, x + i, z + s); hit[1] += road(S, x + s, z + i); hit[2] += road(S, x + i, z - 1); hit[3] += road(S, x - 1, z + i);
  }
  const m = Math.max(...hit); return m ? hit.indexOf(m) : 0;
}
// Encaixe do cosmético. fx,fz em -1..1 dizem em que canto do tile está o cursor.
export function fitDeco(S, t, x, z, fx = 0, fz = 0, ignore) {
  const d = D[t], bad = why => ({ ok: false, why, x, z, s: 0 });
  if (!land(S, x, z)) return bad('Isso é mar: crie o terreno no painel Ilha');
  if (!open(S, x, z)) return bad('Terreno bloqueado');
  if (buildingAt(S, x, z)) return bad('Tem um prédio aqui');
  const taken = s => S.deco.some(o => o.id !== ignore && o.x === x && o.z === z && o.s === s && D[o.t].fit === d.fit);
  const near = SIDE.map(([a, b], s) => [a * fx + b * fz, s]).sort((p, q) => q[0] - p[0]).map(p => p[1]);
  const r = road(S, x, z), c = canal(S, x, z), here = f => S.deco.some(o => o.id !== ignore && o.x === x && o.z === z && D[o.t].fit === f);
  if (d.fit === 'pista' || d.fit === 'arco') {
    const m = mask(road, S, x, z);
    if (!r || c) return bad(d.fit === 'arco' ? 'Precisa atravessar uma rua' : 'Precisa do asfalto');
    if (m !== 5 && m !== 10) return bad('Só encaixa em trecho reto de rua');
    if (d.fit === 'pista' && ramp(S, x, z) >= 0) return bad('Só encaixa em rua plana'); if (here(d.fit)) return bad('Trecho ocupado');
    if (d.fit === 'arco' && here('calcada')) return bad('Tire o cosmético da calçada antes');
    return { ok: true, x, z, s: m === 5 ? 0 : 1 };
  }
  if (d.fit === 'solto') return { ok: true, x, z, s: 0 };
  if (d.fit === 'calcada') {
    if (!r || c) return bad('Precisa de uma calçada');
    if (here('arco')) return bad('O pórtico já ocupa esta calçada');
    const free = near.filter(s => !road(S, x + SIDE[s][0], z + SIDE[s][1]));
    if (!free.length) return bad('Cruzamento não tem calçada');
    const s = free.find(s => !taken(s)); return s === undefined ? bad('Calçada ocupada') : { ok: true, x, z, s };
  }
  if (d.fit === 'margem') {
    if (!c || r) return bad('Precisa da margem de um córrego');
    const free = near.filter(s => !canal(S, x + SIDE[s][0], z + SIDE[s][1]) && land(S, x + SIDE[s][0], z + SIDE[s][1]) && alt(S, x + SIDE[s][0], z + SIDE[s][1]) <= alt(S, x, z));
    const s = free.find(s => !taken(s)); return s === undefined ? bad('Sem margem livre') : { ok: true, x, z, s };
  }
  if (d.fit === 'leito') {
    const m = mask(canal, S, x, z);
    if (!c || r) return bad('Precisa ficar dentro do córrego');
    if (!(m === 5 || m === 10)) return bad('Só encaixa em trecho reto');
    if (S.deco.some(o => o.id !== ignore && o.x === x && o.z === z && D[o.t].fit === 'leito')) return bad('Trecho ocupado');
    return { ok: true, x, z, s: m === 5 ? 0 : 1 };
  }
  if (r) return bad('Em cima da rua');
  if (c) return bad('Em cima do córrego');
  const beira = near.filter(s => !land(S, x + SIDE[s][0], z + SIDE[s][1])); if (d.fit === 'costa' && !beira.length) return bad('Precisa ficar na beira do mar');
  const o = lotDeco(S, x, z); if (o && o.id !== ignore) return bad('Lote ocupado');
  return { ok: true, x, z, s: d.fit === 'costa' ? beira[0] : 0 };
}
// Depois de editar rua ou córrego, o que perdeu o apoio volta para o bolso do jogador.
export function prune(S) {
  const gone = [];
  S.deco = S.deco.filter(d => {
    const f = D[d.t].fit; let ok = true;
    if (f === 'calcada') ok = road(S, d.x, d.z) && !canal(S, d.x, d.z) && !road(S, d.x + SIDE[d.s][0], d.z + SIDE[d.s][1]);
    if (f === 'margem') ok = canal(S, d.x, d.z) && !road(S, d.x, d.z) && !canal(S, d.x + SIDE[d.s][0], d.z + SIDE[d.s][1]) && alt(S, d.x + SIDE[d.s][0], d.z + SIDE[d.s][1]) <= alt(S, d.x, d.z);
    if (f === 'leito') ok = canal(S, d.x, d.z) && !road(S, d.x, d.z) && mask(canal, S, d.x, d.z) === (d.s ? 10 : 5);
    if (f === 'pista' || f === 'arco') ok = road(S, d.x, d.z) && !canal(S, d.x, d.z) && mask(road, S, d.x, d.z) === (d.s ? 10 : 5) && (f === 'arco' || ramp(S, d.x, d.z) < 0);
    if (f === 'costa') ok = !land(S, d.x + SIDE[d.s][0], d.z + SIDE[d.s][1]);
    if (!ok) gone.push(d); return ok;
  });
  return gone;
}
// Vazão. A gosma nunca sobe: um trecho só corre se o caminho até o mar for reto ou descer.
// O terreno cai para a frente: tile de córrego com mar em +x ou +z é foz. Com mar em -x ou -z, é nascente.
export const mouth = (S, x, z) => !land(S, x, z + 1) ? 0 : !land(S, x + 1, z) ? 1 : -1;
export const source = (S, x, z) => !land(S, x, z - 1) || !land(S, x - 1, z);
export function flow(S) {
  const dist = new Int16Array(N * N).fill(-1), q = [];
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) if (canal(S, x, z) && mouth(S, x, z) >= 0) { dist[id(x, z)] = 0; q.push([x, z]); }
  for (let h = 0; h < q.length; h++) { const [x, z] = q[h];
    for (const [a, b] of SIDE) if (canal(S, x + a, z + b) && dist[id(x + a, z + b)] < 0 && alt(S, x + a, z + b) >= alt(S, x, z)) { dist[id(x + a, z + b)] = dist[id(x, z)] + 1; q.push([x + a, z + b]); } }
  const dir = (x, z) => {
    const d = dist[id(x, z)]; if (d < 0) return [0, 0];
    if (d === 0) return SIDE[mouth(S, x, z)];
    return SIDE.find(([a, b]) => canal(S, x + a, z + b) && dist[id(x + a, z + b)] === d - 1 && alt(S, x + a, z + b) <= alt(S, x, z));
  };
  return { dist, dir };
}
const rim = (b) => { const s = B[b.t].size, o = []; for (let i = 0; i < s; i++) o.push([b.x + i, b.z + s], [b.x + s, b.z + i], [b.x + i, b.z - 1], [b.x - 1, b.z + i]); return o; };
// Ruas ligadas à Sede. Prédio fora dessa malha trabalha pela metade.
export function network(S) {
  const on = new Uint8Array(N * N), hq = S.b.find(b => b.t === 'sede'), q = hq ? rim(hq).filter(([x, z]) => road(S, x, z)) : [];
  q.forEach(([x, z]) => on[id(x, z)] = 1);
  for (let h = 0; h < q.length; h++) for (const [a, b] of SIDE) { const x = q[h][0] + a, z = q[h][1] + b; if (road(S, x, z) && !on[id(x, z)]) { on[id(x, z)] = 1; q.push([x, z]); } }
  return on;
}
// Com S, a rua também precisa estar no máximo um degrau acima ou abaixo da porta.
export const linked = (net, b, S) => b.t === 'sede' || rim(b).some(([x, z]) => inside(x, z) && net[id(x, z)] && (!S || Math.abs(alt(S, x, z) - alt(S, b.x, b.z)) < 2));
export const style = S => Math.round(S.deco.reduce((a, d) => a + D[d.t].e * DLV[d.L || 1], 0) + S.b.filter(b => b.f).length * SKIN_E);
// Terreno novo sai do mar encostado em outro que já é seu.
export function whyLand(S, pi) {
  if (S.parcels[pi] !== -1) return 'Já é terra';
  const x = pi % PN, z = Math.floor(pi / PN);
  return SIDE.some(([a, b]) => x + a >= 0 && z + b >= 0 && x + a < PN && z + b < PN && S.parcels[(z + b) * PN + x + a] === 1) ? null : 'Precisa encostar num terreno seu';
}
export const landPrice = S => landCost(S.parcels.filter(p => p >= 0).length - 9);
// A correnteza cava o terreno novo: córrego que terminava ali segue reto até a outra borda, e a vazão não quebra.
export function raise(S, pi, bio = 0) {
  S.parcels[pi] = 1; S.bio[pi] = bio; let n = 0; const px = pi % PN * P, pz = Math.floor(pi / PN) * P, add = [];
  SIDE.forEach(([a, b]) => { for (let i = 0; i < P; i++) {
    let x = a > 0 ? px + P - 1 : a < 0 ? px : px + i, z = b > 0 ? pz + P - 1 : b < 0 ? pz : pz + i; const v = inside(x + a, z + b) && S.canal[id(x + a, z + b)];
    if (v) for (let k = 0, h = alt(S, x + a, z + b); k < P; k++, x -= a, z -= b) add.push([id(x, z), v, h]);
  } });
  for (const [i, v, h] of add) if (!S.canal[i]) { S.canal[i] = v; if (h) S.alt[i] = h; n++; }
  return n;
}
export const tec = (S, t) => S.tec?.[t] || 0;
export const capOf = (S, b) => Math.round(cap(b.t, b.L) * (1 + .25 * tec(S, 'silo')));
export function toxicity(S, fl = flow(S)) {
  const canals = S.canal.reduce((a, c, i) => a + (c ? fl.dist[i] >= 0 ? 1 : .5 : 0), 0), lv = S.b.reduce((a, b) => a + b.L, 0), own = S.parcels.filter(p => p === 1).length;
  const list = [['Estilo dos cosméticos', style(S)], ['Córregos', Math.round(canals)], ['Níveis dos prédios', lv * 4], ['Terrenos', own * 15]], ns = extras(S).sets.length; if (ns) list.push(['Conjuntos ativos', ns * SET_TOX]);
  const ca = cascades(S, fl).reduce((a, c) => a + c.h, 0); if (ca) list.push(['Cascatas', Math.min(60, ca * 4)]);
  return { list, v: list.reduce((a, x) => a + x[1], 0) };
}
export const toxRank = v => TOX.reduce((r, [min], i) => v >= min ? i : r, 0);
// Multiplicadores com o motivo de cada um: a interface mostra a conta aberta.
export function bonus(S, b, now = Date.now(), net = network(S), fl = flow(S), ex = extras(S)) {
  const o = [], d = B[b.t], s = d.size;
  if (!linked(net, b, S)) o.push(['Sem rua até a Sede', -.5]);
  if (d.flow) {
    const wet = rim(b).filter(([x, z]) => canal(S, x, z));
    if (wet.some(([x, z]) => fl.dist[id(x, z)] >= 0)) o.push(['Córrego com vazão', d.flow]);
    else o.push(wet.length ? ['Brejo sem vazão', .1] : ['Longe do córrego', -.4]);
  }
  if (d.near) {
    const cx = b.x + s / 2, cz = b.z + s / 2, hit = d.near.t === 'deco'
      ? S.deco.filter(e => Math.hypot(e.x + .5 - cx, e.z + .5 - cz) <= d.near.r).length
      : S.b.filter(e => e.t === d.near.t && Math.hypot(e.x + 1.5 - cx, e.z + 1.5 - cz) <= d.near.r).length;
    if (hit) o.push([d.near.d, Math.min(.4, hit * d.near.v)]);
  }
  const vs = new Set(rim(b).filter(([x, z]) => inside(x, z)).map(([x, z]) => S.canal[id(x, z)]).filter(Boolean));
  for (const v of vs) if (VENOM[v].res === d.makes) o.push([`${VENOM[v].n} ao lado`, VENOM_K]);
  if (VENOM[S.sea || 1].res === d.makes) o.push([`Mar de ${VENOM[S.sea || 1].n}`, SEA_K]);
  const bi = BIOME[S.bio?.[parcelOf(b.x + 1, b.z + 1)] || 0]; if (bi.res === d.makes) o.push([`Solo: ${bi.n}`, BIOME_K]);
  const re = S.deco.filter(e => e.t === 'reator' && Math.hypot(e.x + .5 - b.x - s / 2, e.z + .5 - b.z - s / 2) <= 5 + s / 2).length; if (re) o.push(['Mini-Reator', Math.min(.2, re * .1)]);
  if (tec(S, 'esteira')) o.push(['Esteira de Produção', tec(S, 'esteira') * .05]);
  o.push(...extraBonus(S, b, now, ex));
  const g = S.grubz.find(g => g.job === b.id);
  if (g) { const lv = g.lv || 1, ok = ROLE[g.role ?? traits(g.no).job].work.includes(b.t); o.push([ok ? 'Grub no ofício certo' : 'Grub trabalhando', (ok ? .3 : .2) + .02 * (lv - 1) + .02 * (S.b.find(e => e.t === 'college')?.L || 0)]); }
  if (S.hive) o.push(['Colmeia do enxame', Math.min(.1, S.hive * .01)]);
  if (S.vila) o.push(['Vila dos Grubz', Math.min(.1, S.vila * .01)]);
  const e = style(S); if (e) o.push(['Estilo do distrito', Math.min(.6, e / 900)]);
  if (S.overtime > now) o.push(['Hora Extra', 1]);
  if (S.tide?.on && !S.tide.on.won && now < S.tide.on.end) o.push([`${BEAST[S.tide.on.v].n} na costa`, TIDE_BAD]);
  if (S.tide?.calm > now) o.push(['Mar vencido', TIDE_GOOD]);
  return { list: o, k: Math.max(.1, 1 + o.reduce((a, x) => a + x[1], 0)) };
}
export function produce(S, dt, now) {
  const net = network(S), fl = flow(S), ex = extras(S);
  for (const b of S.b) if (!b.up) b.acc = Math.min(capOf(S, b), b.acc + rate(b.t, b.L) / 60 * bonus(S, b, now, net, fl, ex).k * dt);
}
export const hqLevel = S => S.b.find(b => b.t === 'sede')?.L || 1;
export function whyUpgrade(S, b) {
  if (b.L >= 10) return 'Nível máximo';
  if (b.up) return 'Em obra';
  if (PACE.filas && S.b.filter(o => o.up).length >= PACE.filas + (hqLevel(S) > 5)) return hqLevel(S) > 5 ? 'As 3 equipes de obra estão ocupadas' : 'As 2 equipes de obra estão ocupadas';
  if (b.t !== 'sede' && b.L >= hqLevel(S)) return `Exige Sede nível ${b.L + 1}`;
  if (b.t === 'sede') { const k = S.b.filter(o => o.t !== 'sede' && o.L >= b.L - 1).length; if (k < 3) return `Exige 3 prédios no nível ${b.L - 1} (${k}/3)`; }
  return null;
}
