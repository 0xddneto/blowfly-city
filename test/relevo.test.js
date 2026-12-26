import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh } from '../src/state.js';
import { cityAct, mapHash, light, undoCount, Rule } from '../src/city.js';
import { AMAX, ALT_COST, B, N, D } from '../src/data.js';
import * as G from '../src/grid.js';
import { Physics } from '../src/physics.js';
const T = 1e12, O = 10, J = o => JSON.parse(JSON.stringify(o)), R = { grub: 1e6, sucata: 1e6, gosma: 1e6, rango: 1e6, muta: 1e5, perola: 0 };
const mk = () => { const S = fresh(); S.t = T; S.tide.at = T + 9e6; S.res = { ...R }; S.deco = []; G.alts(S); return S; };
// Cidade vazia, só terra do jogador, para desenhar cada caso.
const flat = () => { const S = mk(); S.b = []; S.road.fill(0); S.canal.fill(0); S.parcels = S.parcels.map(p => p >= 0 ? 1 : p); return S; };
const go = (S, m, path, h, id = 1) => cityAct(S, 'relevo', { m, path, h, id }, T);
const line = (S, k, x0, z0, x1, z1) => { for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) S[k][G.id(x, z)] = 1; };
// O que precisa valer sempre, seja qual for a edição.
function sane(S) {
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) { const h = G.alt(S, x, z); assert.ok(Number.isInteger(h) && h >= 0 && h <= AMAX); if (!G.open(S, x, z)) assert.equal(h, 0);
    if (G.road(S, x, z)) { let up = 0; for (const [a, b] of G.SIDE) if (G.road(S, x + a, z + b)) { const d = G.alt(S, x + a, z + b) - h; assert.ok(Math.abs(d) <= 1, 'degrau de rua'); up += d === 1; } assert.ok(up <= 1); if (up) assert.ok(!G.canal(S, x, z) && G.ramp(S, x, z) >= 0); } }
  for (const b of S.b) for (const [x, z] of G.lotOf(S, b.x, b.z)) assert.equal(G.alt(S, x, z), G.alt(S, b.x, b.z), 'prédio torto');
  const f = G.flow(S); for (let i = 0; i < N * N; i++) if (f.dist[i] > 0) { const x = i % N, z = i / N | 0, [a, b] = f.dir(x, z); assert.ok(G.alt(S, x + a, z + b) <= G.alt(S, x, z), 'gosma subindo'); }
}
test('sobe, desce, nivela, cobra por degrau e respeita os limites', () => {
  const S = flat(), p = [[20, 20], [21, 20]]; const g = S.res.grub, s = S.res.sucata; assert.equal(go(S, 'up', p).ch.length, 2); assert.equal(G.alt(S, 20, 20), 1); assert.equal(g - S.res.grub, 2 * ALT_COST.grub); assert.equal(s - S.res.sucata, 2 * ALT_COST.sucata);
  for (let i = 0; i < 9; i++) go(S, 'up', p, 0, i + 2); assert.equal(G.alt(S, 20, 20), AMAX); assert.match(go(S, 'up', p).why, /máxima/); go(S, 'flat', [[20, 20], [21, 20], [22, 20]], 2, 20); assert.deepEqual([20, 21, 22].map(x => G.alt(S, x, 20)), [2, 2, 2]); go(S, 'down', [[22, 20]], 0, 21); assert.equal(G.alt(S, 22, 20), 1); assert.match(go(S, 'down', [[25, 25]]).why, /mais baixo/); assert.match(go(S, 'up', [[2, 2]]).why, /mar/); sane(S);
  for (const a of [{ m: 'x', path: [], id: 1 }, { m: 'up', path: [[1.5, 0]], id: 1 }, { m: 'flat', h: 9, path: [], id: 1 }, { m: 'up', path: 'a', id: 1 }, { m: 'up', path: Array(201).fill([20, 20]), id: 1 }]) assert.throws(() => cityAct(S, 'relevo', a, T), Rule);
  S.res.sucata = 3; const r = go(S, 'up', [[25, 25]]); assert.match(r.why, /Faltam/); assert.equal(G.alt(S, 25, 25), 0); S.parcels[G.parcelOf(20, 20)] = 0; assert.match(go(S, 'down', p).why, /bloqueado/);
});
test('rua vira rampa no tile de baixo e recusa degrau, curva e vale', () => {
  const S = flat(); line(S, 'road', 15, 20, 25, 20); go(S, 'up', [[20, 20]]); assert.equal(G.ramp(S, 19, 20), 1); assert.equal(G.ramp(S, 21, 20), 3); assert.equal(G.ramp(S, 20, 20), -1); sane(S);
  assert.match(go(S, 'up', [[20, 20]], 0, 2).why, /um degrau/); assert.match(go(S, 'up', [[22, 20]], 0, 3).why, /lado baixo/); assert.equal(go(S, 'up', [[21, 20], [22, 20]], 0, 4).ch.length, 2); sane(S);
  // O chão desenhado e pisado é contínuo ao longo da rua.
  let w = G.groundAt(S, 15 * 2 - N + .01, 20 * 2 + 1 - N); for (let X = 15 * 2 - N; X < 26 * 2 - N; X += .05) { const y = G.groundAt(S, X, 20 * 2 + 1 - N); assert.ok(Math.abs(y - w) < .06, 'salto na rua'); w = y; }
  const C = flat(); line(C, 'road', 15, 20, 20, 20); line(C, 'road', 20, 20, 20, 25); assert.match(go(C, 'up', [[19, 20]]).why, /reto/); assert.equal(go(C, 'up', [[20, 20]], 0, 2).ch.length, 1); sane(C); assert.match(G.whyRoad(C, 19, 21) || '', /reto|um degrau|^$/);
  const K = flat(); go(K, 'up', [[20, 20]]); go(K, 'up', [[20, 20]], 0, 2); line(K, 'road', 18, 20, 18, 20); assert.equal(G.whyRoad(K, 19, 20), null); K.road[G.id(19, 20)] = 1; assert.match(G.whyRoad(K, 20, 20), /um degrau/);
});
test('ponte não vira rampa e bueiro não fica em ladeira', () => {
  const S = flat(); line(S, 'road', 15, 20, 25, 20); line(S, 'canal', 20, 10, 20, 39); assert.match(go(S, 'up', [[21, 20]]).why, /ponte/); assert.equal(go(S, 'up', [[20, 20]], 0, 2).ch.length, 1); assert.equal(G.ramp(S, 19, 20), 1); sane(S);
  const Q = flat(); line(Q, 'road', 15, 20, 25, 20); cityAct(Q, 'place', { t: 'bueiro', x: 19, z: 20, s: 1 }, T); assert.equal(go(Q, 'up', [[20, 20]], 0, 5).gone, 1); assert.equal(Q.deco.length, 0); assert.match(G.fitDeco(Q, 'bueiro', 19, 20).why, /plana/); assert.ok(G.fitDeco(Q, 'poste', 19, 20, 0, 1).ok);
});
test('gosma não sobe, cascata conta e margem perde o apoio com paredão', () => {
  const S = flat(); line(S, 'canal', 20, 10, 20, 39); assert.ok(G.flow(S).dist[G.id(20, 10)] > 0); go(S, 'up', Array.from({ length: 5 }, (_, i) => [20, 10 + i])); let f = G.flow(S); assert.ok(f.dist[G.id(20, 10)] > 0); assert.deepEqual(G.cascades(S), [{ x: 20, z: 14, s: 0, h: 1 }]); assert.equal(S.st.cascata, 1); assert.ok(G.toxicity(S).list.some(l => l[0] === 'Cascatas')); sane(S);
  go(S, 'up', [[20, 25]], 0, 2); f = G.flow(S); assert.equal(f.dist[G.id(20, 24)], -1); assert.ok(f.dist[G.id(20, 25)] > 0); assert.equal(G.cascades(S).length, 2); sane(S);
  cityAct(S, 'place', { t: 'cano', x: 20, z: 30, s: 1 }, T); assert.equal(go(S, 'up', [[21, 30]], 0, 9).gone, 1);
});
test('prédio sobe com o lote inteiro e só assenta em chão plano', () => {
  const S = flat(); const b = cityAct(S, 'build', { t: 'burger', x: 20, z: 20 }, T).b; assert.equal(go(S, 'up', [[21, 21], [20, 20]]).ch.length, 9); assert.equal(G.alt(S, 22, 22), 1); sane(S); assert.match(G.whyBuilding(S, 'burger', 18, 24) || 'ok', /ok/); go(S, 'up', [[26, 26]], 0, 3); assert.match(G.whyBuilding(S, 'burger', 25, 25), /degrau/); assert.equal(G.whyBuilding(S, 'burger', 20, 20, b.id), null);
  const M = mk(), net = G.network(M), q = M.b.find(b => b.t === 'burger'); assert.ok(G.linked(net, q, M)); go(M, 'up', [[q.x, q.z]]); assert.ok(G.linked(G.network(M), q, M)); go(M, 'up', [[q.x, q.z]], 0, 2); assert.ok(!G.linked(G.network(M), q, M));
});
test('desfazer devolve chão, peças e dinheiro; mapa e assinatura incluem o relevo', () => {
  const S = mk(), was = J(S), h = mapHash(S); const i = [...Array(N * N).keys()].find(i => G.open(S, i % N, i / N | 0) && !S.road[i] && !S.canal[i] && !G.buildingAt(S, i % N, i / N | 0)), p = [i % N, i / N | 0]; go(S, 'up', [p], 0, 7); go(S, 'up', [[p[0], p[1]]], 0, 8); assert.notEqual(mapHash(S), h); assert.ok(!('alt' in light(S))); cityAct(S, 'undo', {}, T); cityAct(S, 'undo', {}, T); assert.equal(mapHash(S), h); assert.deepEqual(S.alt, was.alt); assert.equal(S.res.sucata, was.res.sucata);
  delete S.alt; cityAct(S, 'door', { v: 1 }, T); assert.equal(S.alt.length, N * N); assert.equal(mapHash(S), h);
});
test('terreno novo encostado em córrego alto mantém a vazão', () => {
  const S = flat(); line(S, 'canal', 20, 10, 20, 39); for (let n = 0; n < 2; n++) go(S, 'up', Array.from({ length: 30 }, (_, i) => [20, 10 + i]), 0, n + 1); const back = G.parcelOf(20, 5), front = G.parcelOf(20, 45); for (const i of [back, front]) if (!G.whyLand(S, i)) cityAct(S, 'land', { i, bio: 0 }, T); const f = G.flow(S); assert.ok(f.dist[G.id(20, 5)] > 0); assert.ok(f.dist[G.id(20, 20)] > 0); sane(S);
});
test('traços ao acaso na cidade cheia nunca quebram rua, prédio nem córrego, e a física acompanha', () => {
  const S = fresh(); S.t = T; S.tide.at = T + 9e8; S.res = { ...R }; const r = (q => () => (q = q * 16807 % 2147483647) / 2147483647)(77); let n = 0; const ph = new Physics(); ph.rebuild(S); ph.add(1, 'pato', 0, 1, 0); const t0 = Date.now();
  for (let i = 0; i < 260; i++) { const x = O + Math.floor(r() * 30), z = O + Math.floor(r() * 30), w = 1 + Math.floor(r() * 5), path = []; for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) path.push([Math.min(N - 1, x + a), Math.min(N - 1, z + b)]); n += go(S, ['up', 'up', 'down', 'flat'][Math.floor(r() * 4)], path, Math.floor(r() * 5), i + 1).ch.length; if (i % 20 === 0) sane(S); if (i % 40 === 0 && undoCount(S)) cityAct(S, 'undo', {}, T); }
  sane(S); assert.ok(n > 500); assert.ok(Date.now() - t0 < 6000); for (const d of S.deco) if (D[d.t].fit === 'pista') assert.ok(G.ramp(S, d.x, d.z) < 0); ph.rebuild(S); for (let i = 0; i < 120; i++) ph.step(1 / 60, () => { });
});
test('relevo pelo servidor: mesma assinatura dos dois lados e cidade antiga sem relevo abre', async () => {
  const { newDb, openCity, play } = await import('../src/realm.js'); const db = newDb(), A = { acc: '0xa', flies: [7], grubz: [] }; const o = openCity(db, A, T, 7), C = J(o.S); delete db.city[7].S.alt; assert.equal(openCity(db, A, T, 7).h, o.h);
  db.city[7].S.res = { ...R }; C.res = { ...R }; C.t = db.city[7].S.t; const i = [...Array(N * N).keys()].find(i => G.open(C, i % N, i / N | 0) && !C.road[i] && !C.canal[i] && !G.buildingAt(C, i % N, i / N | 0)), a = { m: 'up', path: [[i % N, i / N | 0]], id: 1 }; cityAct(C, 'relevo', a, T);
  const r = play(db, A, T, { fly: 7, bid: '1', ops: [['relevo', a]], h: mapHash(C) }); assert.equal(r.err ?? null, null); assert.ok(!r.full, 'assinaturas iguais'); assert.ok(!('alt' in r.S)); assert.equal(db.city[7].S.alt[i], 1); const x = play(db, A, T, { fly: 7, bid: '2', ops: [['relevo', { m: 'up', path: [[99, 0]], id: 2 }]] }); assert.ok(x.err && x.full && x.S.alt);
});
