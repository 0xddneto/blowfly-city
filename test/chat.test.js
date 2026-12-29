import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { newDb, act, openCity, Rule } from '../src/realm.js';
import { CHAT, GIFS, limpaFala, temLink } from '../src/chat.js';
import { PACE } from '../src/pace.js';
const T0 = Date.UTC(2027, 0, 5), A = { acc: '0xa', flies: [7], grubz: [] }, V = { acc: '0xv', flies: [], grubz: [{ id: 1, no: 1 }, { id: 2, no: 2 }] }, W = { acc: '0xw', flies: [], grubz: [{ id: 3, no: 3 }] };
const ilha = () => { const db = newDb(); openCity(db, A, T0, 7); act(db, V, T0, 'morar', { id: 'G1', f: 7 }); act(db, W, T0, 'morar', { id: 'G3', f: 7 }); return db; };
const diz = (db, q, t, x, id, k = 't') => act(db, q, t, 'dizer', { f: 7, k, x, id }).chat;
test('chat: só moradores e o dono entram, e ninguém fala por Grub alheio', () => {
  const db = ilha(), N = { acc: '0xn', flies: [], grubz: [{ id: 9, no: 9 }] }; openCity(db, { acc: '0xc', flies: [8], grubz: [] }, T0, 8); act(db, N, T0, 'morar', { id: 'G9', f: 8 }); act(db, V, T0, 'morar', { id: 'G2', f: 8 }); for (const op of ['chat', 'dizer', 'apagar', 'calar', 'trancar', 'denunciar']) assert.throws(() => act(db, N, T0, op, { f: 7, x: 'oi', id: 'G9', i: 1, h: 1 }), /só de quem mora/);
  assert.throws(() => diz(db, V, T0, 'oi', 'G3'), Rule); assert.throws(() => diz(db, V, T0, 'oi', 'G2'), Rule); assert.throws(() => diz(db, V, T0, 'oi'), Rule); for (const f of ['__proto__', 9, null, 'x']) assert.throws(() => act(db, V, T0, 'chat', { f }), Rule);
  diz(db, V, T0, 'oi', 'G1'); const c = diz(db, A, T0, 'opa'); assert.deepEqual(c.m.map(m => [m.q, m.eu, m.x]), [['G1', 0, 'oi'], ['C7', 1, 'opa']]); assert.ok(!JSON.stringify(c).includes('0xv')); // o endereço da conta nunca sai
});
test('chat: quem se muda ou vende perde a conversa, e quem chega não lê o passado', () => {
  const db = ilha(); diz(db, V, T0, 'segredo', 'G1'); act(db, V, T0 + 5, 'morar', { id: 'G2', f: 7 }); assert.equal(act(db, V, T0 + 5, 'chat', { f: 7 }).chat.m.length, 1);
  const X = { acc: '0xx', flies: [], grubz: [{ id: 4, no: 4 }] }; act(db, X, T0 + 10, 'morar', { id: 'G4', f: 7 }); assert.equal(act(db, X, T0 + 10, 'chat', { f: 7 }).chat.m.length, 0); assert.throws(() => act(db, X, T0 + 10, 'denunciar', { f: 7, i: 1 }), Rule);
  assert.throws(() => act(db, { ...V, grubz: [] }, T0 + 10, 'chat', { f: 7 }), Rule); const B = { acc: '0xb', flies: [7], grubz: [] }; openCity(db, B, T0 + 20, 7); assert.equal(act(db, B, T0 + 20, 'chat', { f: 7 }).chat.m.length, 0); assert.throws(() => act(db, A, T0 + 20, 'chat', { f: 7 }), Rule);
});
test('chat: o dono modera, o morador só apaga o que é dele e denuncia', () => {
  const db = ilha(); diz(db, V, T0, 'chato', 'G1'); assert.throws(() => act(db, W, T0, 'apagar', { f: 7, i: 1 }), Rule); assert.throws(() => act(db, W, T0, 'calar', { f: 7, i: 1, h: 1 }), Rule); assert.throws(() => act(db, W, T0, 'trancar', { f: 7, v: 1 }), Rule);
  act(db, W, T0, 'denunciar', { f: 7, i: 1 }); act(db, W, T0, 'denunciar', { f: 7, i: 1 }); assert.equal(act(db, A, T0, 'chat', { f: 7 }).chat.m[0].d, 1); assert.equal(act(db, V, T0, 'chat', { f: 7 }).chat.m[0].d, 0);
  let c = act(db, A, T0, 'calar', { f: 7, i: 1, h: 1 }).chat; assert.equal(c.mudos[0].q, 'G1'); act(db, V, T0, 'morar', { id: 'G2', f: 7 }); assert.throws(() => diz(db, V, T0 + 1, 'e agora?', 'G2'), /silenciou/); act(db, A, T0, 'calar', { f: 7, q: 'G1', h: 0 }); diz(db, V, T0 + 2, 'voltei', 'G1');
  act(db, A, T0, 'calar', { f: 7, i: 1, h: 1 }); diz(db, V, T0 + 36e5 + 1, 'passou', 'G1'); act(db, A, T0, 'apagar', { f: 7, i: 1 }); assert.ok(!act(db, A, T0, 'chat', { f: 7 }).chat.m.some(m => m.x === 'chato'));
  act(db, A, T0, 'trancar', { f: 7, v: 1 }); assert.throws(() => diz(db, W, T0, 'oi', 'G3'), /só o Chefão/); diz(db, A, T0, 'aviso'); c = act(db, W, T0, 'chat', { f: 7 }).chat; assert.equal(c.so, 1); assert.throws(() => act(db, A, T0, 'calar', { f: 7, i: c.m.at(-1).i, h: 1 }), Rule);
});
test('chat: texto limpo, sem link, sem enxurrada, com limite de tamanho', () => {
  const db = ilha(); assert.equal(limpaFala('  oi\n\u202eola\u200b  '), 'oi ola'); assert.equal([...limpaFala('😀'.repeat(300))].length, CHAT.MAX); assert.equal(limpaFala({}), ''); assert.equal(limpaFala('👨‍👩‍👧'), '👨‍👩‍👧');
  for (const x of ['https://a.b', 'entra em golpe.xyz', 'www.a', 'GOLPE . com', '0x' + 'a'.repeat(40), 'x.com/abc', 'ｇｏｌｐｅ．ｃｏｍ']) assert.ok(temLink(x), x); for (const x of ['Oi. Tudo bem?', 'nota 9.5', 'ok...combinado', 'fui.', 'R$ 3.500']) assert.ok(!temLink(x), x);
  assert.throws(() => diz(db, V, T0, '   ', 'G1'), Rule); assert.throws(() => diz(db, V, T0, 'veja golpe.xyz', 'G1'), Rule); assert.throws(() => diz(db, V, T0, '../x', 'G1', 'g'), Rule); diz(db, V, T0, 'danca', 'G1', 'g');
  for (let i = 1; i < CHAT.VEZES; i++) diz(db, V, T0, 'a' + i, 'G1'); assert.throws(() => diz(db, V, T0, 'mais', 'G1'), /Calma/); for (let i = 0; i < 100; i++) diz(db, V, T0 + 11000 * (i + 1), 'n' + i, 'G1'); assert.equal(db.chat[7].m.length, CHAT.GUARDA);
});
test('chat: todo GIF da lista existe e é leve', () => { for (const g of GIFS) { const f = `assets/gifs/${g}.gif`; assert.ok(existsSync(f), g); const b = readFileSync(f); assert.equal(b.subarray(0, 4).toString(), 'GIF8'); assert.ok(b.length < 2e5, g); } });
test('tutorial não espera: primeiro bico, estágio e turno voltam em 3 segundos, e só os primeiros', () => {
  const db = ilha(), O = { acc: '0xo', flies: [], grubz: [{ id: 5, no: 5 }] }; act(db, O, T0, 'guia', { i: 0 }); let t = T0; for (const a of [{ place: 'bico' }, { place: 'estagio', ref: 7 }]) { act(db, O, t, 'post', { id: 'G5', ...a }); act(db, O, t += 3000, 'claim', { id: 'G5' }); act(db, O, t, 'post', { id: 'G5', ...a }); assert.throws(() => act(db, O, t + 3000, 'claim', { id: 'G5' }), Rule); act(db, O, t += PACE.exped * 1000, 'claim', { id: 'G5' }); }
  act(db, O, t, 'morar', { id: 'G5', f: 7 }); act(db, O, t, 'post', { id: 'G5', place: 'turno' }); act(db, O, t + 3000, 'claim', { id: 'G5' });
});
test('chat: o servidor entrega os GIFs, e a conversa sobrevive a reiniciar', async () => {
  const { mkdtempSync, rmSync } = await import('node:fs'), { tmpdir } = await import('node:os'), { join } = await import('node:path'), { openStore } = await import('../server/store.js'), { createApp } = await import('../server/app.js'), { fakeChain } = await import('./fake.js');
  const dir = mkdtempSync(join(tmpdir(), 'bfch-')), f = join(dir, 'c.db'), O = 'http://localhost:8193'; let store = openStore(f); const app = createApp({ store, chain: fakeChain({ fly: {}, grub: {} }), origins: [O] }); await app.start(8193, '127.0.0.1');
  try { const r = await fetch(O + '/gifs/oi.gif'); assert.equal(r.status, 200); assert.equal(r.headers.get('content-type'), 'image/gif'); await r.arrayBuffer(); for (const p of ['/gifs/nada.gif', '/gifs/..%2f..%2fpackage.json']) { const e = await fetch(O + p); assert.equal(e.status, 404, p); await e.text(); } } finally { app.server.closeAllConnections(); await new Promise(r => app.server.close(r)); }
  openCity(store.db, A, T0, 7); act(store.db, A, T0, 'dizer', { f: 7, k: 't', x: 'guardado' }); store.flush(); store.close(); store = openStore(f); assert.equal(act(store.db, A, T0, 'chat', { f: 7 }).chat.m[0].x, 'guardado'); store.close(); rmSync(dir, { recursive: true, force: true });
});
test('chat: apagar não devolve a vez nem livra o autor, e link disfarçado é barrado', () => {
  const db = ilha(); for (let i = 0; i < CHAT.VEZES; i++) { const c = diz(db, V, T0, 'spam', 'G1'); act(db, V, T0, 'apagar', { f: 7, i: c.m.at(-1).i }); } assert.throws(() => diz(db, V, T0, 'mais', 'G1'), /Calma/);
  for (const q of [V, W]) assert.equal(act(db, q, T0, 'chat', { f: 7 }).chat.m.length, 0); assert.throws(() => act(db, W, T0, 'denunciar', { f: 7, i: 1 }), Rule); const m = act(db, A, T0, 'chat', { f: 7 }).chat.m; assert.equal(m.length, CHAT.VEZES); assert.equal(m[0].ap, 1);
  act(db, A, T0, 'calar', { f: 7, i: m[0].i, h: 1 }); assert.throws(() => diz(db, V, T0 + 20000, 'voltei', 'G1'), /silenciou/); act(db, A, T0, 'apagar', { f: 7, i: m[0].i }); assert.equal(act(db, A, T0, 'chat', { f: 7 }).chat.m.length, CHAT.VEZES - 1);
  for (const z of ['\u200d', '\u3164', '\ufe0f']) assert.ok(temLink(`entra golpe.com${z}agora`)); assert.equal(limpaFala('a\u3164b'), 'a b');
  for (const z of ['\u200c', '\u200d', '\ufe0f', '\u2060', '\u034f']) assert.ok(temLink(`golpe${z}.${z}c${z}om`), z.codePointAt(0).toString(16));
});
