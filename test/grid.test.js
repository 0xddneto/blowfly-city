import { SELOS } from '../src/roles.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, order, afford, pay } from '../src/state.js';
import * as G from '../src/grid.js';
import { B, D, upCost, rate, MISSIONS, N, PN, VENOM, PARCELS, TEC, tecCost, TMAX, decoUp } from '../src/data.js';
const O = 10; // a ilha inicial começa no tile 10

test('mapa inicial respeita as próprias regras de encaixe', () => {
  const S = fresh();
  for (const b of S.b) { assert.equal(G.whyBuilding(S, b.t, b.x, b.z, b.id), null, b.t); assert.ok(G.linked(G.network(S), b), b.t + ' sem rua'); }
  for (const d of S.deco) { const [a, b] = G.SIDE[d.s], f = G.fitDeco(S, d.t, d.x, d.z, a, b, d.id); assert.ok(f.ok, `${d.t} ${d.x - O},${d.z - O}: ${f.why}`); if (D[d.t].fit !== 'solto') assert.equal(f.s, d.s, `${d.t} ${d.x - O},${d.z - O} lado`); }
  assert.deepEqual(G.prune(S), []);
});
test('córrego inicial tem vazão até a foz e trecho isolado vira brejo', () => {
  const S = fresh(), f = G.flow(S);
  S.canal.forEach((c, i) => c && assert.ok(f.dist[i] >= 0, 'parado em ' + i));
  assert.deepEqual(f.dir(14 + O, 29 + O), [0, 1]); assert.deepEqual(f.dir(29 + O, 18 + O), [1, 0]);
  S.canal[G.id(5 + O, 12 + O)] = 1; assert.equal(G.flow(S).dist[G.id(5 + O, 12 + O)], -1);
});
test('ponte só em cruzamento reto', () => {
  const S = fresh(); S.deco = [];
  assert.equal(G.whyRoad(S, 17 + O, 5 + O), null);
  assert.match(G.whyRoad(S, 17 + O, 19 + O), /reta/);
  S.road[G.id(17 + O, 5 + O)] = 1; assert.match(G.whyRoad(S, 17 + O, 4 + O), /reta|curva/);
});
test('remover a rua devolve o cosmético da calçada e o pórtico', () => {
  const S = fresh(), at = z => S.deco.filter(d => d.x === 11 + O && d.z === z + O).length;
  for (const z of [13, 20]) { const n = at(z); assert.ok(n); S.road[G.id(11 + O, z + O)] = 0; assert.ok(G.prune(S).length >= n); }
});
test('bônus reage ao urbanismo e ao veneno', () => {
  const S = fresh(), d = S.b.find(b => b.t === 'destila'), a = G.bonus(S, d).k;
  S.canal = S.canal.map(c => c ? 2 : 0); assert.ok(G.bonus(S, d).k < a);
  S.canal.fill(0); assert.ok(G.bonus(S, d).list.some(x => x[0] === 'Longe do córrego'));
  S.road.fill(0); assert.ok(G.bonus(S, d).list.some(x => x[0].startsWith('Sem rua')));
});
test('pintar por cima troca o veneno', () => {
  const S = fresh(); assert.equal(G.whyCanal(S, 17 + O, 2 + O, 2), null); assert.match(G.whyCanal(S, 17 + O, 2 + O, 1), /Já/);
});
test('a ilha cresce até os 25 terrenos sem perder a vazão', () => {
  const S = fresh(); S.parcels = S.parcels.map(p => p === 0 ? 1 : p); let n = 0;
  assert.match(G.whyLand(S, 0), /encostar/); assert.ok(G.whyRoad(S, 5, 25).startsWith('Isso é mar'));
  while (S.parcels.includes(-1)) { const i = S.parcels.findIndex((_, i) => !G.whyLand(S, i)); assert.ok(i >= 0); const p = G.landPrice(S).grub; G.raise(S, i, n % 5); n++; assert.ok(G.landPrice(S).grub > p); const f = G.flow(S); S.canal.forEach((c, i) => c && assert.ok(f.dist[i] >= 0, 'parado depois de criar ' + n)); assert.deepEqual(G.prune(S), []); }
  assert.equal(n, 16); assert.equal(G.whyRoad(S, 0, 0), null);
});
test('produção respeita o limite e a Sede trava o nível', () => {
  const S = fresh(); G.produce(S, 1e6, Date.now()); for (const b of S.b) assert.ok(b.acc <= Math.round(rate(b.t, b.L) * 6));
  assert.match(G.whyUpgrade(S, S.b.find(b => b.t === 'burger')), /Sede/);
});
// Jogador guloso: coleta, entrega encomendas e compra a obra liberada mais barata. A economia não pode travar.
test('economia de $GRUBZ leva do nível 1 ao 10 sem travar', () => {
  const S = fresh(true); let t = 0, idle = 0, worst = 0; const log = {}, W = { grub: 1, sucata: .4, gosma: .5, rango: .42, muta: 4 };
  while (S.b.some(b => b.L < 10)) {
    t += 10; assert.ok(t < 3600 * 40, 'passou de 40 h: ' + JSON.stringify(log)); G.produce(S, 10, t * 1000);
    for (const b of S.b) { S.res[B[b.t].makes] += Math.floor(b.acc); b.acc %= 1; }
    const l = S.b.filter(b => !G.whyUpgrade(S, b)).map(b => [b, upCost(b.t, b.L)]); assert.ok(l.length, 'progressão travou');
    l.sort((a, b) => Object.entries(a[1]).reduce((s, [k, v]) => s + W[k] * v, 0) - Object.entries(b[1]).reduce((s, [k, v]) => s + W[k] * v, 0));
    const hit = l.find(([, c]) => afford(S, c)); idle += 10;
    if (hit) { pay(S, hit[1]); hit[0].L++; worst = Math.max(worst, idle); idle = 0; const h = G.hqLevel(S); log[h] ??= Math.round(t / 60); }
    else S.orders = S.orders.map(o => { if (afford(S, o.need) && S.res.grub < l[0][1].grub) { pay(S, o.need); S.res.grub += o.pay; return order(S); } return o; });
  }
  console.log('minutos até cada nível da Sede', log, 'maior espera', worst, 's'); assert.ok(worst < 3600);
});
test('tabelas completas', () => {
  assert.equal(Object.keys(B).length, 10); for (const m of MISSIONS) assert.equal(m.p({ st: {} })[0], 0);
  assert.equal(fresh().road.length, N * N); assert.equal(PARCELS.length, PN * PN); assert.ok(Object.keys(D).length >= 30); assert.equal(VENOM.length, 5);
  for (const b in B) assert.ok(upCost(b, 1).grub > 0); for (const t in D) { assert.ok(D[t].c.grub > 0 || D[t].craft?.grub > 0 || SELOS[t] > 0 || D[t].boss, t); assert.ok(decoUp(t, 1).grub > 0); }
  for (const t in TEC) for (let l = 0; l < TMAX; l++) assert.ok(tecCost(t, l).grub > 0);
});
import { tideStep, repel, take, shore, newTide } from '../src/tide.js';
import { TIDE_LOOT, BEAST } from '../src/data.js';
import { PACE } from '../src/pace.js';
const TIDE = { ...PACE.tide, loot: TIDE_LOOT };
test('maré sobe, deixa achados na costa livre e baixa sozinha', () => {
  const S = fresh(), t0 = 1e6; S.tide = newTide(t0); assert.equal(tideStep(S, t0), null); const a = t0 + TIDE.first * 1000;
  assert.equal(tideStep(S, a), 'sobe'); assert.equal(S.tide.loot.length, TIDE.loot); assert.equal(new Set(S.tide.loot.map(l => l.x + ',' + l.z)).size, TIDE.loot); assert.equal(S.tide.loot.filter(l => l.k === 'perola').length, 2);
  const ok = new Set(shore(S).map(([x, z]) => x + ',' + z)); for (const l of S.tide.loot) assert.ok(ok.has(l.x + ',' + l.z));
  const e = a + TIDE.last * 1000; assert.equal(tideStep(S, e, true), null); assert.equal(tideStep(S, e), 'desce'); assert.equal(S.tide.at, e + TIDE.every * 1000); assert.equal(S.tide.loot.length, TIDE.loot);
});
test('criatura reduz a produção, vitória aumenta e só paga uma vez', () => {
  const S = fresh(), b = S.b[0], t = S.tide.at, k0 = G.bonus(S, b, t).k; tideStep(S, t); assert.ok(G.bonus(S, b, t).k < k0);
  const r = repel(S, t); assert.equal(r.perola, 3); assert.equal(repel(S, t), null); assert.ok(G.bonus(S, b, t).k > k0); assert.equal(tideStep(S, t + 15000), 'desce');
  const l = S.tide.loot[0]; assert.ok(take(S, l.id)); assert.equal(take(S, l.id), null);
  for (const v of [1, 2, 3, 4]) { S.sea = v; S.tide = newTide(0); tideStep(S, 1e9); for (const [q, n] of Object.entries(repel(S, 1e9))) assert.ok(q in S.res && n > 0, BEAST[v].n + ' ' + q); }
});
