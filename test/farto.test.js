import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, afford, pay } from '../src/state.js';
import { cidade, conta, CHEIO } from '../src/farto.js';
test('recursos sem limite: enche, resiste a gastos e guarda o saldo antigo uma vez só', () => {
  const S = fresh(), r = { ...S.res }; cidade(S, true); assert.ok(afford(S, { grub: 1e6, sucata: 1e6, muta: 1e6, perola: 99 })); pay(S, { grub: 5e5 }); cidade(S, true); assert.equal(S.res.grub, CHEIO); assert.deepEqual(S.antes, r);
  const V = JSON.parse(JSON.stringify(S)); cidade(V, false); assert.deepEqual(V.res, r); assert.ok(!V.antes); cidade(V, false); assert.deepEqual(V.res, r);
});
test('recursos sem limite: peças da mochila ficam, e quem começou zerado volta com o bastante para jogar', () => {
  const S = fresh(true); S.res.i_pato = 2; cidade(S, true); cidade(S, false); assert.equal(S.res.i_pato, 2); assert.ok(S.res.grub >= 900 && S.res.sucata >= 1400);
});
test('conta: Selos e Toca enchem e voltam', () => {
  const a = { selos: 7, toca: { grub: 1234 } }; conta(a, true); conta(a, true); assert.equal(a.selos, CHEIO); assert.equal(a.toca.grub, CHEIO); conta(a, false); assert.deepEqual(a, { selos: 7, toca: { grub: 1234 } });
  const z = { selos: 0, toca: null }; conta(z, true); conta(z, false); assert.equal(z.selos, 0); conta(undefined, true);
});
test('fôlego dos voos e dos jogos também fica cheio', () => { const S = fresh(); S.folego = { n: 0, at: 1 }; cidade(S, true); assert.ok(S.folego.n >= 5); const a = { selos: 0, jf: { n: 0, at: 1 } }; conta(a, true); assert.ok(a.jf.n >= 5); });
