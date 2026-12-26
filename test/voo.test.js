import test from 'node:test';
import assert from 'node:assert/strict';
import { Flight } from '../src/fly.js';
const f = o => Object.assign(Object.create(Flight.prototype), { yaw: 0, pit: 0, olha: 0 }, o);
test('voo: o mouse vira a mosca para o lado certo e não deixa dar cambalhota', () => {
  const a = f(); a.look(.5, 0); assert.ok(a.frente().x < 0, 'mouse para a direita vira à direita de quem olha de trás'); a.look(0, -9); assert.equal(a.pit, 1.1); a.look(0, 9); assert.equal(a.pit, -1.2);
  const d = f({ yaw: .7, pit: .4 }).frente(); assert.ok(Math.abs(d.length() - 1) < 1e-9 && d.y > 0);
});
