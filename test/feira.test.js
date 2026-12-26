import test from 'node:test';
import assert from 'node:assert/strict';
import { newDb, act, openCity, prune, Rule } from '../src/realm.js';
import { DEG, PASSO, TETO, TEMAS, premio, tema } from '../src/season.js';
import { preco, liquido, vende, valor, ANUNCIOS, COMPRAS } from '../src/market.js';
import { D } from '../src/data.js';
import { setPace } from '../src/pace.js';
const T0 = Date.UTC(2027, 0, 5), DAY = 864e5, A = { acc: '0xaaaaaaaaaaaa', flies: [7], grubz: [] }, E = { acc: '0xbbbbbbbbbbbb', flies: [8], grubz: [] }, G = { acc: '0xcccccccccccc', flies: [], grubz: [{ id: 50, no: 50 }] };
const base = () => { const db = newDb(); openCity(db, A, T0, 7); openCity(db, E, T0, 8); act(db, A, T0, 'me'); act(db, E, T0, 'me'); return db; }, final = f => () => { setPace('final'); try { f(); } finally { setPace('demo'); } };
test('temporada: pontua só o que foi feito depois, com teto por dia', final(() => {
  const db = newDb(); openCity(db, A, T0, 7); db.city[7].S.st.collect = 900; let m = act(db, A, T0, 'me').me; assert.equal(m.temp.pts, 0); db.city[7].S.st.collect += 10; db.city[7].S.st.dia = 1; assert.equal(act(db, A, T0, 'me').me.temp.pts, 35); assert.equal(act(db, A, T0, 'me').me.temp.pts, 35);
  db.city[7].S.st.collect += 1e4; assert.equal(act(db, A, T0, 'me').me.temp.pts, TETO); db.city[7].S.st.dia += 2; assert.equal(act(db, A, T0, 'me').me.temp.pts, TETO); db.city[7].S.st.dia += 2; assert.equal(act(db, A, T0 + DAY, 'me').me.temp.pts, TETO + 50);
}));
test('temporada: prêmio uma vez só, na cidade ou na Toca, e a peça vai ao baú', () => {
  const db = base(), S = db.city[7].S, g0 = S.res.grub; assert.throws(() => act(db, A, T0, 'temp', { at: 7 }), Rule); S.st.dia = 100; const r = act(db, A, T0, 'temp', { at: 7 }), t = tema(r.me.temp.k).t; assert.equal(r.me.temp.pts, DEG * PASSO); assert.equal(S.res.grub - g0, r.temp.grub); assert.equal(r.me.selos, r.temp.selo); assert.equal(r.me.chest[t], 1); assert.throws(() => act(db, A, T0, 'temp', { at: 7 }), Rule);
  act(db, G, T0, 'toca'); act(db, G, T0, 'me'); db.acc[G.acc].toca.st.bico = 50; const q = act(db, G, T0, 'temp', {}); assert.equal(q.me.toca.grub, q.temp.grub); assert.equal(q.onde, 'toca');
});
test('temporada: virou o mês, o que faltava cai sozinho e a trilha zera', () => {
  const db = base(); db.city[7].S.st.dia = 30; act(db, A, T0, 'me'); const r = act(db, A, Date.UTC(2027, 1, 1), 'me').me; assert.equal(r.temp.pts, 0); assert.equal(r.temp.got, 0); assert.ok(r.selos > 0 && r.tfim.r.grub > 0); const s = r.selos; assert.equal(act(db, A, Date.UTC(2027, 1, 1), 'me').me.selos, s);
  for (const q of TEMAS) assert.ok(D[q.t] && !vende(q.t)); for (let i = 1; i <= DEG; i++) assert.ok(Object.keys(premio(i, 5)).length);
});
test('temporada: cidade comprada não traz pontos do antigo dono', () => { const db = base(); db.city[7].S.st.dia = 50; const N = { acc: E.acc, flies: [8, 7], grubz: [] }; openCity(db, N, T0, 7); assert.equal(act(db, N, T0, 'me').me.temp.pts, 0); });
test('mercado: vende, cobra a taxa, entrega a peça e avisa o vendedor', () => {
  const db = base(), a = db.city[7].S, b = db.city[8].S; a.res.i_jukebox = 1; a.res.grub = 0; b.res.grub = 1000; let r = act(db, A, T0, 'anunciar', { t: 'jukebox', f: 1, at: 7 }); const l = r.mk.l[0]; assert.equal(l.p, preco('jukebox', 1)); assert.equal(a.res.i_jukebox, 0); assert.ok(l.eu); assert.throws(() => act(db, A, T0, 'comprar', { id: l.id, p: l.p, at: 7 }), Rule);
  assert.throws(() => act(db, E, T0, 'comprar', { id: l.id, p: 1, at: 8 }), Rule); r = act(db, E, T0, 'comprar', { id: l.id, p: l.p, at: 8 }); assert.equal(b.res.grub, 1000 - l.p); assert.equal(b.res.i_jukebox, 1); assert.equal(a.res.grub, liquido(l.p)); assert.equal(a.mail[0].k, 'venda'); assert.equal(r.mk.l.length, 0); assert.throws(() => act(db, E, T0, 'comprar', { id: l.id, p: l.p, at: 8 }), Rule); assert.ok(!JSON.stringify(r.mk).includes(A.acc));
});
test('mercado: recusa pedidos inválidos, limites e peças exclusivas', () => {
  const db = base(), a = db.city[7].S; for (const t of ['coroa', 'bandeira', 'relogio', 'fossil', 'poste', 'constructor', '__proto__', null, 5]) assert.throws(() => act(db, A, T0, 'anunciar', { t, f: 1, at: 7 }), Rule, String(t)); assert.throws(() => act(db, A, T0, 'anunciar', { t: 'jukebox', f: 1, at: 7 }), Rule); a.res.i_jukebox = 9; for (const f of [3, -1, 1.5, '1', undefined]) assert.throws(() => act(db, A, T0, 'anunciar', { t: 'jukebox', f, at: 7 }), Rule); assert.throws(() => act(db, A, T0, 'anunciar', { t: 'jukebox', f: 1, at: 8 }), Rule); assert.equal(a.res.i_jukebox, 9);
  for (let i = 0; i < ANUNCIOS; i++) act(db, A, T0, 'anunciar', { t: 'jukebox', f: 0, at: 7 }); assert.throws(() => act(db, A, T0, 'anunciar', { t: 'jukebox', f: 0, at: 7 }), Rule); const b = db.city[8].S; b.res.grub = 0; const id = +Object.keys(db.mkt)[0]; assert.throws(() => act(db, E, T0, 'comprar', { id, p: db.mkt[id].p, at: 8 }), Rule); assert.throws(() => act(db, E, T0, 'retirar', { id }), Rule); assert.throws(() => act(db, E, T0, 'comprar', { id: 'constructor', p: undefined, at: 8 }), Rule); act(db, A, T0, 'retirar', { id }); assert.equal(a.res.i_jukebox, 5);
  b.res.grub = 1e5; for (const i of Object.keys(db.mkt)) act(db, E, T0, 'comprar', { id: +i, p: db.mkt[i].p, at: 8 }); for (let i = 0; i < 2; i++) act(db, A, T0, 'anunciar', { t: 'jukebox', f: 0, at: 7 }); let n = 0; for (const i of Object.keys(db.mkt)) try { act(db, E, T0, 'comprar', { id: +i, p: db.mkt[i].p, at: 8 }); n++; } catch (e) { assert.ok(e instanceof Rule); } assert.equal(4 + n, COMPRAS);
});
test('mercado: prazo, venda da cidade e baú de quem só tem Grub', () => {
  const db = base(), a = db.city[7].S; a.res.i_jukebox = 2; act(db, A, T0, 'anunciar', { t: 'jukebox', f: 1, at: 7 }); act(db, A, T0 + 8 * DAY, 'me'); assert.equal(a.res.i_jukebox, 2); act(db, A, T0 + 8 * DAY, 'anunciar', { t: 'jukebox', f: 1, at: 7 }); prune(db, (k, i) => i === 7 ? '0xnovo' : E.acc); assert.equal(a.res.i_jukebox, 2); assert.equal(Object.keys(db.mkt).length, 0);
  act(db, G, T0, 'toca'); db.acc[G.acc].chest.estandarte = 1; const t = T0 + 9 * DAY, r = act(db, G, t, 'anunciar', { t: 'estandarte', f: 1, bau: 1 }); db.city[8].S.res.grub = 999; act(db, E, t, 'comprar', { id: r.mk.l[0].id, p: r.mk.l[0].p, at: 8 }); assert.equal(act(db, G, t, 'me').me.toca.grub, liquido(preco('estandarte', 1))); assert.throws(() => act(db, G, t, 'comprar', { id: 1, p: 1 }), Rule); assert.ok(valor('reator') > valor('jukebox'));
});
test('mercado no servidor: anúncio sobrevive ao reinício, outra carteira compra e o endereço não vaza', async () => {
  const { mkdtempSync, rmSync } = await import('node:fs'), { tmpdir } = await import('node:os'), { join } = await import('node:path'), { generatePrivateKey, privateKeyToAccount } = await import('viem/accounts'), { openStore } = await import('../server/store.js'), { createApp } = await import('../server/app.js'), { fakeChain } = await import('./fake.js');
  const dir = mkdtempSync(join(tmpdir(), 'bfm-')), w = [0, 0].map(() => privateKeyToAccount(generatePrivateKey())), ad = w.map(x => x.address.toLowerCase()), chain = fakeChain({ fly: { 5: ad[0], 8: ad[1] }, grub: {} }), O = 'http://localhost:8198'; let store, app;
  const up = async () => { store = openStore(join(dir, 'm.db')); app = createApp({ store, chain, origins: [O] }); await app.start(8198, '127.0.0.1'); }, down = async () => { app.server.closeAllConnections(); await new Promise(r => app.server.close(r)); store.close(); };
  const post = async (p, b, c) => { const r = await fetch('http://127.0.0.1:8198/api/' + p, { method: 'POST', headers: { origin: O, connection: 'close', 'content-type': 'application/json', ...(c ? { cookie: c } : {}) }, body: JSON.stringify(b) }); return { s: r.status, c: r.headers.get('set-cookie')?.split(';')[0], j: await r.json() }; };
  const login = async x => { const { message } = (await post('nonce', { address: x.address })).j; return (await post('login', { message, signature: await x.signMessage({ message }) })).c; };
  try {
    await up(); let c0 = await login(w[0]), c1 = await login(w[1]); await post('refresh', {}, c0); await post('refresh', {}, c1); await post('open', { fly: 5 }, c0); await post('open', { fly: 8 }, c1); store.db.city[5].S.res.i_jukebox = 1;
    const l = await post('do', { op: 'anunciar', args: { t: 'jukebox', f: 1, at: 5 }, fly: 5 }, c0); assert.equal(l.s, 200, JSON.stringify(l.j)); await down(); await up(); c0 = await login(w[0]); c1 = await login(w[1]); await post('refresh', {}, c0); await post('refresh', {}, c1);
    store.db.city[8].S.res.grub = 900; const m = await post('do', { op: 'mercado', args: {} }, c1), q = m.j.mk.l[0]; assert.equal(m.j.mk.l.length, 1); assert.equal(q.eu, 0); assert.ok(!JSON.stringify(m.j).includes(ad[0])); assert.equal((await post('do', { op: 'comprar', args: { id: q.id, p: q.p, at: 5 } }, c1)).s, 400);
    const b = await post('do', { op: 'comprar', args: { id: q.id, p: q.p, at: 8 }, fly: 8 }, c1); assert.equal(b.s, 200, JSON.stringify(b.j)); await down(); await up(); assert.equal(Object.keys(store.db.mkt).length, 0); assert.equal(store.db.city[8].S.res.i_jukebox, 1); assert.equal(store.db.city[5].S.res.i_jukebox, 0); assert.ok(store.db.acc[ad[0]].temp);
  } finally { await down(); rmSync(dir, { recursive: true, force: true }); }
});
