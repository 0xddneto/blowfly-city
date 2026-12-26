import test from 'node:test';
import assert from 'node:assert/strict';
import { rmSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openStore } from '../server/store.js';
import { createApp } from '../server/app.js';
import { fakeChain } from './fake.js';
import { limpa, rede, MAXT, POR_JANELA, CHEIO } from '../src/relato.js';
import { POST, guarda } from '../api/relato.js';
const R = { tipo: 'bug', texto: 'A mosca atravessou o prédio', onde: 'fly', tela: '800x360', idioma: 'pt', quali: 'leve', nav: 'Teste' };
test('relato: guarda só campos conhecidos e corta excesso', () => {
  const r = limpa({ ...R, texto: ' ' + 'x'.repeat(3000), senha: 'nao', nav: 'n'.repeat(999) }); assert.equal(r.texto.length, MAXT); assert.equal(r.nav.length, 220); assert.ok(!('senha' in r));
  for (const b of [null, 'x', {}, { ...R, tipo: 'outro' }, { ...R, texto: 'oi' }, { ...R, texto: { a: 1 } }]) assert.equal(limpa(b), null); assert.equal(limpa({ ...R, texto: 'linha 1\nlinha\u001b[2J 2' }).texto, 'linha 1\nlinha [2J 2'); assert.equal(limpa({ ...R, texto: 'abc\u009b31mdef', nav: 'x\u009dy' }).texto, 'abc 31mdef'); assert.equal(limpa({ ...R, nav: 'x\u009dy' }).nav, 'x y');
});
test('servidor próprio: grava sem login, barra outra origem e enxurrada', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'bfr-')), O = 'http://localhost:8194', store = openStore(join(dir, 'r.db')), app = createApp({ store, chain: fakeChain({ fly: {}, grub: {} }), origins: [O] }); await app.start(8194, '127.0.0.1');
  const vai = (b, o = O) => fetch('http://127.0.0.1:8194/api/relato', { method: 'POST', headers: { origin: o, 'content-type': 'application/json' }, body: JSON.stringify(b) }).then(r => r.status);
  try { assert.equal(await vai(R, 'https://golpe.example'), 403); assert.equal(await vai({ tipo: 'bug' }), 400); for (let i = 0; i < 5; i++) assert.equal(await vai(R), 200); assert.equal(await vai(R), 429); const l = store.q.prepare('SELECT * FROM relato').all(); assert.equal(l.length, 5); assert.deepEqual(JSON.parse(l[0].body), R); }
  finally { app.server.closeAllConnections(); app.server.close(); store.close(); rmSync(dir, { recursive: true, force: true }); }
});
test('site publicado: avisa sem banco, recusa outra origem e texto inválido', async () => {
  const antes = process.env.DATABASE_URL; delete process.env.DATABASE_URL;
  const vai = (b, o = 'https://jogo.example') => POST(new Request('https://jogo.example/api/relato', { method: 'POST', headers: { origin: o, host: 'jogo.example', 'content-type': 'application/json', 'x-forwarded-for': '1.2.3.4' }, body: JSON.stringify(b) })).then(r => r.status);
  try { assert.equal(await vai(R), 503); assert.equal(await vai(R, 'https://golpe.example'), 403); assert.equal(await vai({}), 400); } finally { if (antes) process.env.DATABASE_URL = antes; }
});
test('site publicado: grava, limita por pessoa e no total, e recusa com o banco cheio', async () => {
  // Banco de mentira: entende só os comandos da função. As mesmas regras foram conferidas em um Postgres de verdade.
  const db = { k: {}, l: [], len: 0 }, q = async (t, v) => t.includes('INTO relato_freio') ? [{ n: db.k[v[0]] = (db.k[v[0]] || 0) + 1 }] : t.startsWith('INSERT INTO relato ') ? (db.len || db.l.length) < v[7] ? [{ id: db.l.push(v) }] : [] : [];
  for (let i = 0; i < 5; i++) assert.equal(await guarda(q, 'a', R), true); assert.equal(await guarda(q, 'a', R), false); assert.equal(db.l.length, 5); assert.equal(db.l[0][1], R.texto);
  db.k = { janela: POR_JANELA }; assert.equal(await guarda(q, 'b', R), false); db.k = {}; db.len = CHEIO; assert.equal(await guarda(q, 'c', R), false); assert.equal(db.l.length, 5);
});
test('freio: trocar de endereço dentro do mesmo bloco IPv6 não engana', () => {
  assert.equal(rede('2001:db8:1:2::1'), rede('2001:db8:1:2:ffff:1:2:3')); assert.notEqual(rede('2001:db8:1:2::1'), rede('2001:db8:1:3::1')); assert.equal(rede('::ffff:1.2.3.4'), '1.2.3.4'); assert.equal(rede('::1'), '0:0:0:0::/64');
});
test('servidor cheio recusa o relato novo e mantém os antigos', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'bfr-')), O = 'http://localhost:8192', store = openStore(join(dir, 'r.db')), app = createApp({ store, chain: fakeChain({ fly: {}, grub: {} }), origins: [O] }); store.q.exec(`WITH RECURSIVE c(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM c WHERE i<${CHEIO}) INSERT INTO relato(ts,body) SELECT 1,'{}' FROM c`); await app.start(8192, '127.0.0.1');
  try { const r = await fetch('http://127.0.0.1:8192/api/relato', { method: 'POST', headers: { origin: O, 'content-type': 'application/json' }, body: JSON.stringify(R) }); assert.equal(r.status, 429); const l = store.q.prepare('SELECT min(id) a, count(*) n FROM relato').get(); assert.equal(l.a, 1); assert.equal(l.n, CHEIO); }
  finally { app.server.closeAllConnections(); app.server.close(); store.close(); rmSync(dir, { recursive: true, force: true }); }
});
