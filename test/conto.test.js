import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, rmSync, utimesSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { newDb, act, openCity, play, Rule } from '../src/realm.js';
import { CONTOS, ATOS, TAREFA, cenaToca, contoPay, passo } from '../src/conto.js';
import { GRUB, CMAX } from '../src/guide.js';
import { D, B, upCost } from '../src/data.js';
import { ajusta, ajustes } from '../src/ajuste.js';
import { valores } from '../server/valores.js';
import { PACE, setPace } from '../src/pace.js';
import { tocaCity } from '../src/ui4.js';
import { fresh } from '../src/state.js';
import { cityAct } from '../src/city.js';
const T0 = Date.UTC(2027, 0, 5), G = { acc: '0xcccccccccccc', flies: [], grubz: [{ id: 50, no: 50 }] };
test('história da Toca: 18 episódios, falas curtas nos três idiomas', () => {
  assert.equal(CONTOS.length, 18); const L = ['en', 'es'].map(l => JSON.parse(readFileSync(new URL(`../lang/${l}.json`, import.meta.url)))); for (const c of CONTOS) { assert.ok(TAREFA[c.t]); for (const s of [c.a, c.z]) for (const v of [s, ...L.map(l => l[s])]) for (const q of v.split('|')) assert.ok(q.replace(/^\S+ /, '').length <= 130, q); for (const f of [0, 1]) assert.ok(cenaToca(c.i, f, { n: 'Zé', no: 3 }).every(q => q.n && B[q.at])); } for (const a of ATOS) assert.ok(D[a.peca]);
});
test('história da Toca: só vale o que foi feito depois de começar, paga uma vez e vai até o fim', () => {
  const db = newDb(); assert.throws(() => act(db, G, T0, 'conto', { i: 0 }), Rule); act(db, G, T0, 'guia', { i: 0, skip: 1 }); const t = db.acc[G.acc].toca; assert.equal(t.tut, GRUB.length); t.st.bico = 40; act(db, G, T0, 'conto', { i: 0 }); assert.throws(() => act(db, G, T0, 'conto', { i: 0 }), Rule); assert.throws(() => act(db, G, T0, 'conto', { i: 1 }), Rule); const g0 = t.grub;
  for (const c of CONTOS) { if (c.i) act(db, G, T0, 'conto', { i: c.i }); for (const k of TAREFA[c.t].k.slice(0, 1)) t.st[k] = (t.st[k] || 0) + c.g; const r = act(db, G, T0, 'conto', { i: c.i }); assert.deepEqual(r.premio, contoPay(c.i)); } assert.equal(t.grub - g0, CONTOS.reduce((v, c) => v + contoPay(c.i).grub, 0)); assert.throws(() => act(db, G, T0, 'conto', { i: 18 }), Rule);
});
test('história da Toca: NFT repetida em outra conta não rende prêmio, e casa no máximo não trava', () => {
  const db = newDb(), H = { ...G, acc: '0xdddddddddddd' }; act(db, G, T0, 'guia', { i: 0, skip: 1 }); act(db, H, T0, 'guia', { i: 0, skip: 1 }); const t = db.acc[H.acc].toca; act(db, H, T0, 'conto', { i: 0 }); t.st.bico = 1; assert.deepEqual(act(db, H, T0, 'conto', { i: 0 }).premio, { grub: 0, selo: 0 });
  const m = { m: { quarto: CMAX, cozinha: CMAX, academia: CMAX }, st: {}, conto: { i: 2, b: 0 } }; assert.deepEqual(passo(m, [{ lv: 10 }]), [1, 1]); assert.deepEqual(passo(m, [{ lv: 9 }]), [0, 1]);
});
test('cada capítulo deixa uma peça na Toca', () => { const m = { quarto: 1, cozinha: 1, academia: 1 }, n = i => tocaCity(m, i).deco.filter(d => d.id >= 200 && d.id < 300).map(d => d.t); assert.deepEqual(n(5), []); assert.deepEqual(n(6), ['jukebox']); assert.deepEqual(n(18), ATOS.map(a => a.peca)); });
test('Trono da Lenda: só na Sede e só em BlowFly lendário', () => {
  const S = fresh(); S.no = 9; const s = S.b.find(b => b.t === 'sede'), o = S.b.find(b => b.t !== 'sede'), f = id => cityAct(S, 'skin', { id, f: 'lenda' }, T0); assert.throws(() => f(s.id), /lendário/); S.lenda = 0; assert.throws(() => f(s.id), /lendário/); S.lenda = 1; const g = { ...S.res }; f(s.id); assert.equal(s.f, 'lenda'); assert.deepEqual(S.res, g); assert.throws(() => f(o.id), /lendário/);
});
test('tabela de valores: aplica, recusa o que é perigoso e volta ao original', () => {
  const r0 = B.sede.rate, c0 = D.fonte.c.grub, u0 = upCost('burger', 1).sucata; const bad = ajusta({ 'predios.sede.rate': 9, 'pecas.fonte.c.grub': 25, 'predios.burger.cost.sucata': 80, 'pecas.fonte.c.sucata': 4000, 'predios.sede.size': 9, 'pecas.__proto__.x': 1, 'pecas.constructor.e': 1, 'nada.x': 1, 'pecas.fonte.c.gosma': '5', 'pecas.fonte.e': 1.5, 'pecas.banco.c.grub': 0 });
  assert.equal(B.sede.rate, 9); assert.equal(D.fonte.c.grub, 25); assert.ok(upCost('burger', 1).sucata > u0); assert.equal(bad.length, 8); assert.equal(Object.keys(ajustes()).length, 3); assert.equal(act(newDb(), G, T0, 'me').me.aj['pecas.fonte.c.grub'], 25);
  ajusta({ 'ritmo.isca': 30, 'ritmo.shop.0.c': 9 }); assert.equal(D.fonte.c.grub, c0); assert.equal(PACE.isca, 30); ajusta(null); setPace('demo'); assert.equal(B.sede.rate, r0); assert.equal(PACE.isca, 15); assert.equal(PACE.shop[0].c, 6); assert.equal(ajustes(), null);
});
test('valores.json: relê quando muda e sobrevive a arquivo quebrado', () => {
  const dir = mkdtempSync(join(tmpdir(), 'bfv-')), f = join(dir, 'valores.json'), q = { log() { }, error() { } }, le = valores(f, q), c0 = D.fonte.c.grub; let n = 1e9; const w = s => { writeFileSync(f, s); utimesSync(f, n, n++); };
  try { le(); w('{"_nota":"x","pecas.fonte.c.grub":25}'); assert.ok(le()); assert.equal(D.fonte.c.grub, 25); assert.ok(!le()); w('{quebrado'); le(); assert.equal(D.fonte.c.grub, 25); rmSync(f); le(); assert.equal(D.fonte.c.grub, c0); } finally { ajusta(null); rmSync(dir, { recursive: true, force: true }); }
});
test('no servidor: BlowFly lendário é reconhecido pela NFT e a tabela de valores chega ao navegador', async () => {
  const { generatePrivateKey, privateKeyToAccount } = await import('viem/accounts'), { openStore } = await import('../server/store.js'), { createApp } = await import('../server/app.js'), { fakeChain } = await import('./fake.js');
  const dir = mkdtempSync(join(tmpdir(), 'bfl-')), w = privateKeyToAccount(generatePrivateKey()), a = w.address.toLowerCase(), chain = fakeChain({ fly: { 5: a, 8: a, 9: a }, grub: {} }), O = 'http://localhost:8197', f = join(dir, 'valores.json'); chain.meta = async (k, i) => i === 5 ? { image: null, attrs: [['Body', 'Gold'], ['Special', '1/1']] } : i === 8 ? { image: null, attrs: [['Body', 'Base']] } : null;
  writeFileSync(f, '{"pecas.fonte.c.grub":25}'); const store = openStore(join(dir, 'l.db')), app = createApp({ store, chain, origins: [O], valores: valores(f, { log() { }, error() { } }) }); await app.start(8197, '127.0.0.1');
  const post = async (p, b, c) => { const r = await fetch('http://127.0.0.1:8197/api/' + p, { method: 'POST', headers: { origin: O, connection: 'close', 'content-type': 'application/json', ...(c ? { cookie: c } : {}) }, body: JSON.stringify(b) }); return { s: r.status, c: r.headers.get('set-cookie')?.split(';')[0], j: await r.json() }; };
  try {
    const { message } = (await post('nonce', { address: w.address })).j, c = (await post('login', { message, signature: await w.signMessage({ message }) })).c; const me = await post('refresh', {}, c); assert.equal(me.j.me.aj['pecas.fonte.c.grub'], 25);
    for (const i of [5, 8, 9]) await post('open', { fly: i }, c); await new Promise(r => setTimeout(r, 50)); assert.deepEqual([5, 8, 9].map(i => store.db.city[i].S.lenda), [1, 0, undefined]);
    const skin = async i => { const o = (await post('open', { fly: i }, c)).j; return (await post('play', { fly: i, h: o.h, bid: 'b' + i, ops: [['skin', { id: o.S.b.find(b => b.t === 'sede').id, f: 'lenda' }]] }, c)).j; }; assert.ok(!(await skin(5)).err); assert.match((await skin(8)).err, /lendário/); assert.match((await skin(9)).err, /lendário/);
  } finally { ajusta(null); app.server.closeAllConnections(); await new Promise(r => app.server.close(r)); store.close(); rmSync(dir, { recursive: true, force: true }); }
});
