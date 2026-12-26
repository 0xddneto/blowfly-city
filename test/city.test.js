import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh } from '../src/state.js';
import { cityAct, advance, mapHash, light, cropLeft, Rule, JUNK } from '../src/city.js';
import { setPace, PACE } from '../src/pace.js';
import { CAMP, campTime, daily, flight, whyCamp } from '../src/campaign.js';
import { MISSIONS, D } from '../src/data.js';
import * as G from '../src/grid.js';
const J = o => JSON.parse(JSON.stringify(o)), mk = () => { const S = fresh(); S.t = 1e12; S.tide.at = 1e12 + 9e4; S.res = { grub: 5e4, sucata: 5e4, gosma: 5e4, rango: 5e4, muta: 5e3, perola: 0 }; return S; }, T = 1e12;
const LAND = [...Array(25).keys()].find(i => !G.whyLand(fresh(), i));
const F = (() => { const S = fresh(), o = []; for (let z = 0; z < 50; z++) for (let x = 0; x < 49; x++) if ([x, x + 1].every(q => G.fitDeco(S, 'trono', q, z).ok && !G.whyRoad(S, q, z))) o.push([x, z]); return o; })(), [X, Z] = F[0], [X2, Z2] = F.at(-1);
test('navegador e servidor chegam à mesma cidade com relógios um pouco diferentes', () => {
  const a = mk(), b = J(a), id = a.b[1].id, ops = [['collect', { id }], ['paint', { k: 'road', path: [[X, Z], [X + 1, Z]], id: 1 }], ['place', { t: 'pato', x: X2, z: Z2, s: 0 }], ['place', { t: 'pneu', x: X2, z: Z2, s: 0 }], ['undo'], ['craft', { t: 'jukebox' }], ['land', { i: LAND, bio: 2 }]];
  ops.forEach(([o, x], i) => { cityAct(a, o, x, T + i * 100); cityAct(b, o, J(x || {}), T + i * 100 + 180); }); assert.equal(mapHash(a), mapHash(b)); for (const k in a.res) assert.ok(Math.abs(a.res[k] - b.res[k]) <= 2, k); assert.ok(!('road' in light(a)));
});
test('ação recusada não muda nada', () => {
  const S = mk(); advance(S, T); const bad = [['collect', { id: 999 }], ['up', { id: 'x' }], ['skip', { id: S.b[0].id }], ['buy', { i: '__proto__' }], ['buy', { i: 'refri' }], ['build', { t: 'sede', x: 10, z: 10 }], ['build', { t: 'constructor', x: 1, z: 1 }], ['build', { t: 'lab', x: 1.5, z: 1 }], ['place', { t: 'trono', x: X2, z: Z2, s: 0 }], ['place', { t: 'poste', x: X2, z: Z2, s: 9 }], ['paint', { k: 'road', path: 'x', id: 1 }], ['paint', { k: 'canal', v: 9, path: [], id: 1 }], ['paint', { k: 'road', path: [[-1, 0]], id: 1 }], ['undo'], ['parcel', { i: 0 }], ['land', { i: 0, bio: 0 }], ['land', { i: '7', bio: 0 }], ['sea', { v: 9 }], ['tox'], ['craft', { t: 'pato' }], ['craft', { t: 'bomba' }], ['tec', { t: 'toString' }], ['order', { i: 9 }], ['order', { i: 'length' }], ['claim'], ['loot', { id: 1 }], ['fly', { k: 'c5' }], ['fly', { k: 'mare' }], ['fly', { k: 'constructor' }], ['won', {}], ['nada'], ['__proto__'], ['collect', null], ['harvest', { id: S.b[0].id }], ['dup', { id: S.deco.find(d => d.t === 'canteiro').id }], ['tideHour', { h: 3 }]];
  S.rank = 0; S.orders.forEach(o => o.need = { sucata: 1e9 }); if (G.toxRank(G.toxicity(S).v) > 0) bad.splice(bad.findIndex(b => b[0] === 'tox'), 1);
  for (const [o, a] of bad) { const was = JSON.stringify(S); assert.throws(() => cityAct(S, o, a, T), Rule, o + JSON.stringify(a)); assert.equal(JSON.stringify(S), was, o); }
});
test('obra termina na hora certa, a produção para e volta, e ausência longa é rápida', () => {
  const S = mk(), b = S.b.find(b => b.t === 'ferro'); b.acc = 0; cityAct(S, 'up', { id: b.id }, T); const L = b.L, end = b.up.end; advance(S, end - 1); assert.equal(b.L, L); assert.equal(b.acc, 0); const ev = advance(S, end + 5000); assert.equal(b.L, L + 1); assert.deepEqual(ev[0], { k: 'obra', id: b.id }); assert.ok(b.acc > 0);
  const c = S.b[0], t = Date.now(); advance(S, T + 400 * 864e5); assert.ok(Date.now() - t < 500); assert.equal(c.acc, G.capOf(S, c)); assert.ok(S.tide.at > S.t || S.tide.on);
});
test('desfazer não devolve o que já foi gasto nem repete colheita', () => {
  const S = mk(); S.res.i_trono = 1; cityAct(S, 'place', { t: 'trono', x: X2, z: Z2, s: 0 }, T); assert.equal(S.res.i_trono, 0); cityAct(S, 'undo', {}, T); assert.equal(S.res.i_trono, 1);
  cityAct(S, 'paint', { k: 'road', path: [[X, Z]], id: 1 }, T); cityAct(S, 'paint', { k: 'erase', path: [[X, Z]], id: 2 }, T); S.res.sucata = 0; assert.throws(() => cityAct(S, 'undo', {}, T), /gastou/);
  const d = S.deco.find(d => d.t === 'canteiro'); d.at = 0; cityAct(S, 'harvest', { id: d.id }, T); assert.ok(cropLeft(S, d, T) > 0); assert.throws(() => cityAct(S, 'undo', {}, T), Rule);
});
test('lixo do córrego tem limite por tempo', () => { const S = mk(); advance(S, T); let n = 0; for (let i = 0; i < 50; i++) if (cityAct(S, 'junk', {}, T).gain) n++; assert.equal(n, 3); advance(S, T + 36e5); n = 0; for (let i = 0; i < 50; i++) if (cityAct(S, 'junk', { auto: 1 }, T + 36e5).gain) n++; assert.equal(n, JUNK); });
test('voo: tempo mínimo, um prêmio por voo, fôlego e chefe', () => {
  const S = mk(); cityAct(S, 'fly', { k: 'ovos' }, T); assert.throws(() => cityAct(S, 'won', { stars: 3 }, T + 3000), /rápido/); const w = cityAct(S, 'won', { stars: 3 }, T + 30000); assert.ok(w.gain.gosma > 0 && !w.low); assert.throws(() => cityAct(S, 'won', { stars: 3 }, T + 30000), Rule);
  let t = T + 30000, low = 0; for (let i = 0; i < 8; i++) { cityAct(S, 'fly', { k: 'ovos' }, t); t += 13000; low += cityAct(S, 'won', { stars: 1 }, t).low; } assert.ok(low > 0);
  for (let i = 0; i < 10; i++) { cityAct(S, 'fly', { k: 'c' + i }, t); t += 60000; const r = cityAct(S, 'won', { stars: 2 }, t); assert.equal(r.first, true); if (i === 9) assert.equal(r.gain.i_bomba, 1); } cityAct(S, 'fly', { k: 'c9' }, t); assert.equal(cityAct(S, 'won', { stars: 3 }, t + 60000).gain.i_bomba, undefined); assert.equal(S.camp[9], 3); assert.equal(S.res.i_bomba, 1);
});
test('campanha: 120 missões com nome único, atos válidos e chefe no fim', () => {
  assert.equal(CAMP.length, 120); assert.equal(new Set(CAMP.map(m => m.n)).size, 120); for (const m of CAMP) { assert.ok(flight('c' + m.i).time > 30); assert.equal(m.acts.at(-1).k === 'ch', m.j === 9); assert.ok(m.acts.every(a => a.g > 0)); } console.log('campanha, no limite de tempo:', (CAMP.reduce((a, m) => a + campTime(m), 0) / 3600).toFixed(1), 'h'); assert.ok(whyCamp(mk(), 11)); for (const p of ['bomba', 'viatura', 'multa', 'raquete', 'draga', 'coroa', 'banheira', 'abajur', 'lona', 'iglu', 'nuvem', 'frasco']) assert.ok(D[p].boss);
});
test('ritmo final: equipes de obra, teto de aceleração, maré na hora do dono e estoque em 8 h', () => {
  setPace('final'); try {
    const S = mk(); S.tide.at = T + 6e5; S.b.forEach(b => { b.acc = 0; }); const up = S.b.filter(b => !G.whyUpgrade(S, b)); assert.ok(up.length >= 3); cityAct(S, 'up', { id: up[0].id }, T); cityAct(S, 'up', { id: up[1].id }, T); assert.throws(() => cityAct(S, 'up', { id: up[2].id }, T), /equipes/);
    const b = S.b.find(b => !b.up); advance(S, T + 3600e3); assert.ok(b.acc < G.capOf(S, b) * .4 && b.acc > 0); up[0].up = { end: S.t + 50 * 36e5, total: 1e9 }; assert.throws(() => cityAct(S, 'skip', { id: up[0].id }, S.t), /12 h/);
    advance(S, T + 864e5); cityAct(S, 'tideHour', { h: 5 }, S.tide.on ? (advance(S, S.tide.on.end), S.t) : S.t); assert.equal(new Date(S.tide.at).getUTCHours() % 12, 5); const h = S.tide.at; advance(S, h + 1000); assert.ok(S.tide.on); advance(S, S.tide.on.end + 1000); assert.equal(S.tide.at, h + 432e5);
  } finally { setPace('demo'); }
});
test('guia: toda missão tem contador que alguma ação alimenta', () => { for (const m of MISSIONS) assert.equal(m.p({ st: {} })[0], 0); });
test('contratos do dia pagam uma vez, e o Pesadelo só abre no fim da campanha', () => {
  const S = mk(), d = Math.floor(T / 864e5), id = daily(d)[2].id; assert.deepEqual(daily(d), daily(d)); assert.notDeepEqual(daily(d), daily(d + 1)); for (let i = 0; i < 400; i++) for (const m of daily(i)) assert.ok(flight(m.id).time > 40 && new Set(m.acts.map(a => a.k)).size === m.acts.length); assert.throws(() => cityAct(S, 'fly', { k: daily(d + 1)[0].id }, T), Rule);
  cityAct(S, 'fly', { k: id }, T); assert.equal(cityAct(S, 'won', { stars: 3 }, T + 60000).gain.perola, 1); assert.throws(() => cityAct(S, 'fly', { k: id }, T + 70000), /cumprido/); assert.throws(() => cityAct(S, 'fly', { k: 'p0' }, T + 70000), /capítulos/);
  S.camp = Array(60).fill(1); cityAct(S, 'fly', { k: 'p0' }, T + 70000); assert.ok(cityAct(S, 'won', { stars: 1 }, T + 100000).gain.perola); assert.equal(S.pes.length, 1); assert.equal(S.camp.length, 60);
});
