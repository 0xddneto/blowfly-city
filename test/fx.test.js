import test from 'node:test';
import assert from 'node:assert/strict';
import { FX } from '../src/fx.js';
const cena = { add() { } }, vivas = p => p.m.geometry.instanceCount;
test('efeitos: explosão com atraso, gota que vira poça e tudo termina', () => {
  const f = new FX(cena); f.boom(0, 2, 0, { s: 2.6 }); f.boom(3, 2, 0, { at: .3 }); f.gosma(0, 1, 0, '#8dff12', 40, 4); f.step(1 / 60); const cedo = vivas(f.puffs); let poca = 0, max = 0; assert.equal(f.puffs.esp + f.glows.esp, 0);
  for (let i = 0; i < 60 * 7; i++) { f.step(1 / 60); max = Math.max(max, vivas(f.puffs)); const n = vivas(f.puffs), B = f.puffs.at[2].array; for (let k = 0; k < n; k++) if (Math.floor(B[k * 4 + 3]) === 2) poca++; for (const a of f.puffs.at) for (let k = 0; k < n * a.itemSize; k++) if (!Number.isFinite(a.array[k])) throw new Error('valor inválido'); }
  assert.ok(poca > 0); assert.ok(max > cedo && max <= 640); assert.equal(vivas(f.puffs) + vivas(f.glows), 0);
});
test('efeitos: muitos de uma vez não passam do limite', () => { const f = new FX(cena); for (let i = 0; i < 80; i++) { f.boom(i, 1, 0, { s: 2 }); f.spark(i, 1, 0, '#8dff12', 60, 9); f.jet(0, 1, 0, 0, 0); } f.step(.016); assert.ok(vivas(f.puffs) <= 640 && vivas(f.glows) <= 700); });
