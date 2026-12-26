// Travas da economia: a loja não pode virar máquina de moeda, e quem tem $GRUBZ nunca fica preso por um recurso.
import test from 'node:test';
import assert from 'node:assert/strict';
import { setPace, PACE } from '../src/pace.js';
import { fresh } from '../src/state.js';
import { cityAct } from '../src/city.js';
import { B, VAL, upCost, rate, shopCost, skipCost, completa } from '../src/data.js';
import { comeca } from '../tools/comeco.mjs';
const T = Date.UTC(2027, 0, 4, 9), nova = L => { const S = fresh(true); S.t = T; S.tide.at = T + 9e9; for (const b of S.b) { b.L = L; b.acc = 0; } return S; };
test('Hora Extra nunca rende mais $GRUBZ do que custa, e pressa encarece com o nível', () => {
  setPace('final'); const it = PACE.shop.find(i => i.id === 'hora');
  for (let L = 1; L <= 10; L++) { const S = nova(L), rende = S.b.filter(b => B[b.t].makes === 'grub').reduce((a, b) => a + rate(b.t, b.L) * PACE.over / 60, 0); assert.ok(shopCost(S, it) >= rende, `nível ${L}`); if (L > 1) assert.ok(skipCost(7200, L) > skipCost(7200, L - 1)); }
  setPace('demo');
});
test('completar uma obra cobra só o que falta e não deixa recurso negativo', () => {
  setPace('final'); const S = nova(1), id = S.b[0].id, c = upCost('sede', 1); S.res = { ...S.res, grub: 5000, sucata: c.sucata - 10, gosma: 0 };
  assert.throws(() => cityAct(S, 'up', { id }, T), /Faltam/); const p = completa(S, c); assert.equal(p.grub, c.grub + Math.ceil((10 * VAL.sucata + c.gosma * VAL.gosma) * 1.6));
  cityAct(S, 'up', { id, troca: 1 }, T); assert.equal(S.res.grub, 5000 - p.grub); assert.ok(S.res.sucata >= 0 && S.res.gosma === 0); assert.ok(S.b[0].up);
  const P = nova(1); P.res = { ...P.res, grub: c.grub, sucata: 0, gosma: 0 }; assert.throws(() => cityAct(P, 'up', { id: P.b[0].id, troca: 1 }, T), /Faltam/); assert.equal(P.res.grub, c.grub); setPace('demo');
});
test('o iniciante evolui todo dia na primeira semana, mesmo sem voar', () => {
  for (const tipo of ['normal', 'semvoo']) { setPace('final'); const r = comeca(2, 7, () => { }, tipo), dia = d => r.sess.filter(s => s.d === d).at(-1).upg; for (let d = 2; d <= 7; d++) assert.ok(dia(d) > dia(d - 1), `${tipo}: parou no dia ${d}`); assert.ok(r.sess.at(-1).sede >= 5, tipo); } setPace('demo');
});
