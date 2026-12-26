// Muita gente ao mesmo tempo: 60 carteiras descartáveis no mesmo servidor, com pedidos disputando a mesma coisa.
import test from 'node:test';
import assert from 'node:assert/strict';
import { rmSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts';
import { openStore } from '../server/store.js';
import { createApp } from '../server/app.js';
import { PACE, setPace } from '../src/pace.js';
import { TURNS } from '../src/roles.js';
import { fakeChain } from './fake.js';
setPace('demo'); PACE.turn = 1; // turnos de 1 s para o Cerco inteiro caber no teste
const N = 60, dir = mkdtempSync(join(tmpdir(), 'bfc-')), own = { fly: {}, grub: {} }, P = Array.from({ length: N }, (_, i) => { const w = privateKeyToAccount(generatePrivateKey()), a = w.address.toLowerCase(); own.fly[i + 1] = a; for (let g = 0; g < 3; g++) own.grub[1 + i * 3 + g] = a; return { i, w, a, f: i + 1, g: [0, 1, 2].map(g => 'G' + (1 + i * 3 + g)) }; });
const O = 'http://localhost:8196', T = []; let store = openStore(join(dir, 'c.db')), app = createApp({ store, chain: fakeChain(own), origins: [O], proxies: 1 }); await app.start(8196, '127.0.0.1');
const post = async (p, rota, b = {}) => { const t = performance.now(), r = await fetch('http://127.0.0.1:8196/api/' + rota, { method: 'POST', headers: { origin: O, 'content-type': 'application/json', 'x-forwarded-for': '10.0.0.' + p.i, ...(p.c ? { cookie: p.c } : {}) }, body: JSON.stringify(b) }), j = await r.json(); T.push(performance.now() - t); return { s: r.status, j, h: r.headers }; };
const todos = f => Promise.all(P.map(f)), ok = l => l.filter(r => r.s === 200).length, db = () => store.db;
test.after(() => { app.server.closeAllConnections(); app.server.close(); store.close(); rmSync(dir, { recursive: true, force: true }); });
test('60 pessoas entram, abrem a cidade e jogam juntas', async () => {
  const l = await todos(async p => { const { j } = await post(p, 'nonce', { address: p.a }), r = await post(p, 'login', { message: j.message, signature: await p.w.signMessage({ message: j.message }) }); p.c = r.h.get('set-cookie')?.split(';')[0]; return r; }); assert.equal(ok(l), N);
  assert.equal(ok(await todos(p => post(p, 'open', { fly: p.f }))), N); const id = db().city[1].S.b[0].id; T.length = 0;
  for (let r = 0; r < 8; r++) { const o = await todos(p => post(p, 'play', { fly: p.f, bid: 'b' + r, ops: [['collect', { id }]] })); assert.equal(ok(o), N); }
  // O mesmo lote enviado cinco vezes ao mesmo tempo roda uma vez só.
  const rep = await Promise.all([1, 2, 3, 4, 5].map(() => post(P[0], 'play', { fly: 1, bid: 'x', ops: [['fly', { k: 'ovos' }]] }))); assert.equal(ok(rep), 5); assert.equal(rep.filter(r => r.j.err).length, 0);
  assert.equal(ok(await todos(p => post(p, 'open', { fly: p.f % N + 1 }))), 0, 'ninguém abre a cidade do outro'); assert.equal(ok(await todos(p => post(p, 'visit', { fly: p.f % N + 1 }))), N);
});
test('Mercado: 40 compradores disputam a mesma peça e só um leva', async () => {
  const V = P[0], S = f => db().city[f].S; S(1).res.i_antena = 0; const { D } = await import('../src/data.js'), t = Object.keys(D).find(k => D[k].craft); S(1).res['i_' + t] = 5; for (const p of P) { S(p.f).res.grub = 5000; (db().dirty ||= new Set()).add('city:' + p.f); }
  for (let n = 0; n < 5; n++) assert.equal((await post(V, 'do', { op: 'anunciar', args: { t, f: 1, at: 1 } })).s, 200); const l = Object.values(db().mkt), soma = () => P.reduce((s, p) => s + (S(p.f).res['i_' + t] || 0), 0) + Object.values(db().mkt).filter(q => q.t === t).length, g = () => P.reduce((s, p) => s + S(p.f).res.grub, 0); assert.equal(soma(), 5); const g0 = g();
  const r = await Promise.all(P.slice(1, 41).map(p => post(p, 'do', { op: 'comprar', args: { id: l[0].id, p: l[0].p, at: p.f } }))); assert.equal(ok(r), 1); assert.equal(soma(), 5); assert.ok(g() < g0 && g() > g0 - l[0].p, 'só a taxa some');
  const m = await Promise.all([...P.slice(41, 51).map(p => post(p, 'do', { op: 'comprar', args: { id: l[1].id, p: l[1].p, at: p.f } })), post(V, 'do', { op: 'retirar', args: { id: l[1].id } })]); assert.equal(ok(m), 1, 'retirar e comprar ao mesmo tempo: um dos dois vale'); assert.equal(soma(), 5);
});
test('Cerco inteiro: enxame enche em 10, luta até o fim e paga os Selos', async () => {
  const C = [0, 10, 20].map(i => P[i]); assert.equal(ok(await Promise.all(C.map((p, i) => post(p, 'do', { op: 'swarmNew', args: { name: 'Carga ' + 'ABC'[i] } })))), 3); const sw = p => Object.values(db().swarm).find(s => s.members.some(m => m.a === p.a));
  const j = await Promise.all(P.filter(p => p.i % 10 || p.i > 20).slice(0, 20).map(p => post(p, 'do', { op: 'swarmJoin', args: { code: sw(C[0]).code } }))); assert.equal(ok(j), 9); assert.equal(sw(C[0]).members.length, 10);
  const M = P.filter(p => sw(p)?.id === sw(C[0]).id), fr = ['frente', 'sabotagem', 'suprimento']; const c0 = sw(C[0]).cyc; 
  const luta = () => Promise.all(M.flatMap(p => p.g.map((id, k) => db().grub[id]?.place === 'cerco' ? null : post(p, 'do', { op: 'post', args: { id, place: 'cerco', ref: fr[k] } })))); await luta(); const fim = Date.now() + 40000, S0 = sw(C[0]).score;
  while (Date.now() < fim && sw(C[0]).cyc < c0 + 3) { await new Promise(r => setTimeout(r, 350)); await luta(); await todos(p => post(p, 'refresh')); } const s = sw(C[0]);
  assert.ok(s.cyc >= c0 + 2, 'o Cerco não chegou ao fim'); assert.ok(s.score > S0); assert.ok(s.log.some(l => l.k === 'vitoria' || l.k === 'derrota')); for (const p of M) assert.ok(db().acc[p.a].selos > 0, 'membro sem Selos'); for (const p of P) if (!sw(p)) assert.ok(!(db().acc[p.a]?.selos > 0)); console.log(`Cerco: ${s.wins} vitórias em ${s.cyc - c0} rodadas, até ${TURNS} turnos cada`);
});
test('tudo sobrevive ao reinício e o servidor responde rápido', () => {
  const v = JSON.stringify(db().city[7].S.res), m = Object.keys(db().mkt).length; store.flush(); store.close(); store = openStore(join(dir, 'c.db')); assert.equal(JSON.stringify(db().city[7].S.res), v); assert.equal(Object.keys(db().mkt).length, m);
  T.sort((a, b) => a - b); const q = x => Math.round(T[Math.floor(T.length * x)]); console.log(`${T.length} pedidos com ${N} pessoas: metade em até ${q(.5)} ms, 95% em até ${q(.95)} ms, pior ${q(.999)} ms`); assert.ok(q(.95) < 1500);
});
