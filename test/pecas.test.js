// Monta toda peça 3D do catálogo: pega nome trocado, forma apagada e número quebrado antes de chegar à tela.
import test from 'node:test';
import assert from 'node:assert/strict';
import { B, D } from '../src/data.js';
import { FISH } from '../src/extra.js';
import { deco } from '../src/deco.js';
import { fishGeo } from '../src/deco2.js';
import { building } from '../src/buildings.js';
import { bossGeo } from '../src/cast.js';
const boa = (g, n) => { const a = g.attributes.position.array; assert.ok(a.length > 30, n + ' vazia'); assert.ok(a.every(Number.isFinite), n + ' com número quebrado'); };
test('todo enfeite monta', () => { for (const t in D) { const c = deco(t); boa(c.geo, t); if (c.swing) boa(c.swing, t + ' (parte móvel)'); } });
test('todo prédio monta nos dez níveis', () => { for (const t in B) for (let L = 1; L <= 10; L++) boa(building(t, L).geo, `${t} ${L}`); });
test('os 13 peixes têm corpo próprio', () => { const v = new Set(); for (const t in FISH) { const g = fishGeo(t); boa(g, t); v.add(g.attributes.position.count); } assert.equal(v.size, 13); });
test('os 12 chefes e o Seu Dedé montam', () => { for (let i = 0; i < 13; i++) boa(bossGeo(i), 'chefe ' + i); });
