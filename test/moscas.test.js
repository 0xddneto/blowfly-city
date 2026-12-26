// A cabeça da Sede é a do NFT dono da ilha: todas montam, em todos os níveis, e cada uma é diferente.
import test from 'node:test'; import assert from 'node:assert/strict';
import { MOSCAS, UNICAS } from '../src/moscas.js'; import { cabeca, tracos } from '../src/mosca.js'; import { Kit } from '../src/kit.js'; import { building } from '../src/buildings.js';
const ids = Array.from({ length: 667 }, (_, i) => i).filter(i => UNICAS[i] || MOSCAS.slice(i * 5, i * 5 + 5)[0] !== '-'), faz = (id, L) => { const k = new Kit(3); cabeca(k, tracos(id), L); return k; };
test('são 510 BlowFly, 27 deles peças únicas, com traços conhecidos', () => { assert.equal(ids.length, 510); assert.equal(Object.keys(UNICAS).length, 27); for (const i of ids) if (!UNICAS[i]) assert.match(MOSCAS.slice(i * 5, i * 5 + 5), /^[bgtrao][rhcval][scpubomd][-tfhspaecmk][-op]$/, '#' + i); assert.deepEqual(tracos(12), { b: 'b', e: 'r', m: 'p', h: 'a', o: '-' }); });
test('toda cabeça monta sem ponto quebrado no nível 1 e no 10', () => { for (const i of ids) for (const L of [1, 10]) { const k = faz(i, L); assert.ok(k.p.every(Number.isFinite) && k.n.every(Number.isFinite), `#${i} nível ${L}`); assert.ok(k.p.length / 9 < 60000, `#${i} nível ${L}: ${k.p.length / 9} triângulos`); } });
test('a cabeça muta em cada nível, e a pintura da fachada não encosta nela', () => {
  for (const i of [12, 610, 471, 420]) { let n = 0; for (let L = 1; L <= 10; L++) { const q = faz(i, L).p.length; assert.ok(q > n, `#${i} nível ${L}`); n = q; } }
  const a = building('sede', 6, '', 12), b = building('sede', 6, 'neon', 12), c = building('sede', 6, '', 610), cor = g => g.geo.attributes.color.array.slice(a.cab[0] * 3, a.cab[1] * 3); assert.deepEqual(cor(a), cor(b)); assert.notEqual(a.geo, c.geo); assert.equal(building('sede', 6, '', 12), a); assert.equal(building('burger', 3, '', 12), building('burger', 3));
});
