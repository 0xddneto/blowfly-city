import test from 'node:test';
import assert from 'node:assert/strict';
import { rmSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts';
import { openStore } from '../server/store.js';
import { createApp } from '../server/app.js';
import { fakeChain } from './fake.js';
const dir = mkdtempSync(join(tmpdir(), 'bf-')), w1 = privateKeyToAccount(generatePrivateKey()), w2 = privateKeyToAccount(generatePrivateKey()), a = w => w.address.toLowerCase(), own = { fly: { 5: a(w1), 8: a(w2) }, grub: { 77: a(w1) } }, O = 'http://localhost:8199';
let store = openStore(join(dir, 't.db')), app = createApp({ store, chain: fakeChain(own), origins: [O] }); await app.start(8199, '127.0.0.1');
const post = (p, b, o = {}) => fetch('http://127.0.0.1:8199/api/' + p, { method: 'POST', headers: { origin: O, 'content-type': 'application/json', ...(o.c ? { cookie: o.c } : {}), ...o.h }, body: typeof b === 'string' ? b : JSON.stringify(b) });
const login = async w => { const { message } = await (await post('nonce', { address: w.address })).json(), signature = await w.signMessage({ message }), r = await post('login', { message, signature }); return { r, message, signature, c: r.headers.get('set-cookie')?.split(';')[0] }; };
test.after(() => { app.server.closeAllConnections(); app.server.close(); store.close(); rmSync(dir, { recursive: true, force: true }); });
test('login: assinatura certa entra uma vez só', async () => {
  const l = await login(w1); assert.equal(l.r.status, 200); const ck = l.r.headers.get('set-cookie'); assert.match(ck, /HttpOnly/); assert.match(ck, /SameSite=Strict/); assert.equal((await post('login', l)).status, 400);
  const { message } = await (await post('nonce', { address: w1.address })).json(); assert.equal((await post('login', { message, signature: await w2.signMessage({ message }) })).status, 400); assert.equal((await post('login', { message, signature: await w1.signMessage({ message }) })).status, 400);
  const n = await (await post('nonce', { address: w1.address })).json(), forged = n.message.replace(w1.address, w2.address); assert.equal((await post('login', { message: forged, signature: await w2.signMessage({ message: forged }) })).status, 400);
});
test('porta fechada sem sessão, de outra origem ou com dado ruim', async () => {
  for (const p of ['do', 'open', 'play', 'visit', 'refresh']) assert.equal((await post(p, {})).status, 401); assert.equal((await post('do', {}, { c: 'bf=' + 'a'.repeat(43) })).status, 401); assert.equal((await post('nonce', { address: w1.address }, { h: { origin: 'https://golpe.example' } })).status, 403); assert.equal((await post('nonce', '{}', { h: { 'content-type': 'text/plain' } })).status, 415); assert.equal((await post('nonce', '{ruim')).status, 400); assert.equal((await post('nonce', { address: '0x1' })).status, 400); assert.equal((await post('constructor', {})).status, 404);
});
test('cada carteira vê e grava só as suas cidades, e tudo sobrevive ao reinício', async () => {
  const { c } = await login(w1), d = await login(w2); const me = await (await post('refresh', {}, { c })).json(); assert.deepEqual(me.me.flies.map(f => f.id), [5]); assert.deepEqual(me.me.grubz.map(g => g.id), ['G77', 'L5-0', 'L5-1', 'L5-2']);
  const o = await (await post('open', { fly: 5 }, { c })).json(); const id = o.S.b[0].id; assert.equal((await post('open', { fly: 5 }, { c: d.c })).status, 400); assert.equal((await post('play', { fly: 5, ops: [] }, { c: d.c })).status, 400);
  const p = await (await post('play', { fly: 5, h: o.h, bid: '1', ops: [['collect', { id }]], S: { res: { grub: 1e9 } } }, { c })).json(); assert.equal(p.n, 1); assert.ok(p.S.res.grub > 20 && p.S.res.grub < 100); const x = await (await post('play', { fly: 5, ops: [['rich']] }, { c })).json(); assert.ok(x.err);
  assert.equal((await post('do', { op: 'post', args: { id: 'G77', place: 'escolta', ref: 5 } }, { c })).status, 200);
  const w = await fetch('http://127.0.0.1:8199/api/world'), t = await w.text(); assert.ok(!t.includes('sucata') && !t.includes(a(w1))); assert.equal((await fetch('http://127.0.0.1:8199/api/health')).status, 200); const v = await (await post('visit', { fly: 5 }, { c: d.c })).json(); assert.equal(v.S.b.length, 10); assert.deepEqual(v.S.res, {}); // mapa público e visita não mostram saldo
  store.close(); store = openStore(join(dir, 't.db')); assert.equal(store.db.city[5].S.res.grub, p.S.res.grub); assert.ok(store.q.prepare('SELECT count(*) n FROM log').get().n > 0); const bk = store.backup(join(dir, 'copias')), cp = openStore(bk); assert.equal(cp.db.city[5].S.res.grub, p.S.res.grub); cp.close(); assert.equal(store.db.grub.G77.place, 'escolta');
});
