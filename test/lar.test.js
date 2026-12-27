// Gastos da Toca: enfeites, festa e monumento.
import test from 'node:test';
import assert from 'node:assert/strict';
import { newDb, act, Rule } from '../src/realm.js';
import { ENFEITES, ETAPA, festaCost, festaSelos, festaCada, monuCost, etapa } from '../src/lar.js';
import { tocaCity } from '../src/ui4.js';
import { D } from '../src/data.js';
import { valor } from '../src/market.js';
import { deco } from '../src/deco.js';
const T0 = Date.UTC(2027, 0, 5), V = { acc: '0xv', flies: [], grubz: [{ id: 1, no: 1 }, { id: 2, no: 2 }] };
const nova = g => { const db = newDb(); act(db, V, T0, 'toca'); const t = db.acc[V.acc].toca; t.grub = g; return [db, t]; };
test('enfeite: paga uma vez, não repete e não aceita peça de fora da lista', () => {
  const [db, t] = nova(200); act(db, V, T0, 'enfeitar', { t: 'vagalume' }); assert.equal(t.grub, 50); for (const k of ['vagalume', 'neon', 'coroa', '__proto__', 'monu5', null]) assert.throws(() => act(db, V, T0, 'enfeitar', { t: k }), Rule); assert.equal(t.grub, 50);
});
test('festa: cobra pelo número de Grubz, espera o prazo, dá experiência só a quem está de folga', () => {
  const [db, t] = nova(5000); act(db, V, T0, 'post', { id: 'G1', place: 'bico' }); const r = act(db, V, T0, 'festa'); assert.equal(t.grub, 5000 - festaCost(2)); assert.equal(r.n, 1); assert.equal(r.me.selos, 1); assert.equal(r.me.grubz.find(g => g.id === 'G2').xp, 15); assert.equal(r.me.grubz.find(g => g.id === 'G1').xp, 0);
  assert.throws(() => act(db, V, T0 + festaCada() - 1, 'festa'), Rule); act(db, V, T0 + festaCada(), 'festa');
  assert.ok(festaCost(1) > festaSelos({ enf: Object.keys(ENFEITES) }) * valor('estandarte') / 25 * 1.5, 'a festa viraria máquina de moeda');
});
test('monumento: sempre fica mais caro, não tem fim e o clique repetido não cobra de novo', () => {
  const [db, t] = nova(1e6); for (let l = 0; l < 18; l++) act(db, V, T0, 'monumento', { l }); assert.equal(t.monu, 18); const g = t.grub; assert.throws(() => act(db, V, T0, 'monumento', { l: 17 }), Rule); assert.equal(t.grub, g); for (let l = 0; l < 40; l++) assert.ok(monuCost(l + 1) > monuCost(l)); assert.equal(etapa(18), 5); assert.equal(etapa(0), 0);
});
test('tudo cabe na Toca, com ou sem as peças da história, e as cinco etapas têm modelo', () => {
  for (const m of [{ quarto: 1, cozinha: 0, academia: 0 }, { quarto: 5, cozinha: 5, academia: 5 }]) for (const i of [0, 18]) { const S = tocaCity(m, i, { enf: Object.keys(ENFEITES), monu: 15 }), l = S.deco.filter(d => d.id >= 300 && d.id < 400); assert.equal(S.deco.filter(d => d.t === 'canteiro' && d.id >= 400).length, 4); assert.equal(l.length, Object.keys(ENFEITES).length + 1); const p = S.deco.map(d => d.t === 'pier' ? 'p' : d.x + ',' + d.z); assert.equal(new Set(p).size, p.length, 'peça em cima de peça'); }
  for (let i = 1; i <= ETAPA.length; i++) { assert.ok(deco('monu' + i).geo); assert.ok(!Object.keys(D).includes('monu' + i)); }
});
