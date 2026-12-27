import test from 'node:test';
import assert from 'node:assert/strict';
import { newDb, act, openCity, play, visit, Rule } from '../src/realm.js';
import { BLOW, GRUB, KIT, KIT_TOCA, bicoPay, comodoCost, trainCost, sum } from '../src/guide.js';
import { upCost, buildCost, B } from '../src/data.js';
import * as G from '../src/grid.js';
import { flight } from '../src/campaign.js';
import { whyDig } from '../src/cave.js';
import { PACE, setPace } from '../src/pace.js';
const casa = (C, now) => { for (let i = 0; i < 144; i++) if (!whyDig(C, 0, i % 12, i / 12 | 0, now)) return { f: 0, x: i % 12, z: i / 12 | 0 }; };
const T0 = Date.UTC(2027, 0, 5), A = { acc: '0xa', flies: [7], grubz: [] }, V = { acc: '0xv', flies: [], grubz: [{ id: 1, no: 1 }, { id: 2, no: 2 }] };
for (const pace of ['demo', 'final']) test(`BlowFly, ritmo ${pace}: a trilha inteira fecha, e só construir não basta`, () => {
  setPace(pace); try {
    const db = newDb(); let now = T0; const S = openCity(db, A, now, 7).S, go = (op, a = {}) => { const r = play(db, A, now, { fly: 7, ops: [[op, a]] }); if (r.err) throw new Rule(r.err); }, next = () => go('guia', { i: S.tut.i });
    assert.equal(S.res.grub, 0); next(); assert.equal(S.res.grub, KIT.grub); assert.throws(next, Rule); assert.throws(() => go('guia', { i: 0 }), Rule);
    for (const b of S.b.slice(0, 3)) go('collect', { id: b.id }); next(); assert.equal(BLOW[S.tut.i].id, 'cresce');
    for (const c of [upCost('sede', 1), buildCost('burger', 1)]) for (const k in c) assert.ok(S.res[k] >= c[k], `falta ${k}`); // o kit cobre os dois
    let p; for (let z = 10; z < 40 && !p; z++) for (let x = 10; x < 40 && !p; x++) if (!G.whyBuilding(S, 'burger', x, z)) p = { x, z }; go('build', { t: 'burger', ...p }); assert.throws(next, Rule); go('up', { id: S.b[0].id }); assert.throws(next, Rule); go('skip', { id: S.b[0].id }); next(); // o kit paga evoluir e acelerar
    act(db, A, now, 'post', { id: 'L7-0', place: 'predio', ref: '7:' + S.b[1].id }); next(); go('fly', { k: 'c0' }); now += (flight('c0').min + 5) * 1000; go('won', { stars: 2 }); next();
    let d; for (let z = 10; z < 40 && !d; z++) for (let x = 10; x < 40 && !d; x++) { const f = G.fitDeco(S, 'cogumelo', x, z, 0, 1); if (f.ok) d = { t: 'cogumelo', x, z, s: f.s }; } go('place', d); next();
    assert.throws(next, Rule); go('cavar', casa(S.sub, now)); assert.throws(next, Rule); for (let i = 0; i < 2; i++) go('cavar', casa(S.sub, now)); next(); // o kit já deixa a Sede no nível que abre o subsolo
    act(db, A, now, 'jogo', { k: 'argolas', n: 1, fly: 7 }); now += 20000; act(db, A, now, 'jogou', { s: 3, at: 7 }); next(); next(); assert.equal(S.tut.i, BLOW.length); assert.equal(S.res.i_jukebox, 1); assert.throws(() => go('guia', { i: BLOW.length }), Rule);
  } finally { setPace('demo'); }
});
test('pular paga o que faltava, uma vez só, e cidade vendida não ganha kit de novo', () => {
  const db = newDb(), S = openCity(db, A, T0, 7).S, r = play(db, A, T0, { fly: 7, ops: [['guia', { i: 0, skip: 1 }]] }); assert.ok(!r.err); assert.equal(S.res.grub, sum(BLOW.map(s => s.r)).grub); assert.ok(play(db, A, T0, { fly: 7, ops: [['guia', { i: 0, skip: 1 }]] }).err);
  const N = openCity(db, { acc: '0xb', flies: [7], grubz: [] }, T0, 7).S; assert.equal(N.res.grub, 120); assert.equal(N.tut.i, BLOW.length);
});
test('Grub sem BlowFly: Toca, treino, cômodo, bico e estágio', () => {
  const db = newDb(); openCity(db, A, T0, 7); let r = act(db, V, T0, 'guia', { i: 0 }); assert.equal(r.me.toca.grub, KIT_TOCA); assert.throws(() => act(db, V, T0, 'guia', { i: 0 }), Rule); assert.throws(() => act(db, V, T0, 'guia', { i: 1 }), Rule);
  assert.ok(KIT_TOCA >= comodoCost('cozinha', 0) + trainCost(1)); r = act(db, V, T0, 'treinar', { id: 'G1' }); assert.equal(r.me.grubz[0].lv, 2); assert.throws(() => act(db, V, T0, 'treinar', { id: 'G1' }), /Academia/); r = act(db, V, T0, 'comodo', { k: 'cozinha' }); assert.equal(r.me.toca.grub, KIT_TOCA - 130); assert.throws(() => act(db, V, T0, 'comodo', { k: 'academia' }), Rule); assert.throws(() => act(db, V, T0, 'comodo', { k: '__proto__' }), Rule);
  act(db, V, T0, 'guia', { i: 1 }); act(db, V, T0, 'post', { id: 'G1', place: 'bico' }); assert.throws(() => act(db, V, T0, 'post', { id: 'G2', place: 'bico' }), Rule); assert.throws(() => act(db, V, T0 + 1000, 'claim', { id: 'G1' }), Rule); assert.throws(() => act(db, V, T0, 'treinar', { id: 'G1' }), Rule);
  const t = T0 + 46000; r = act(db, V, t, 'claim', { id: 'G1' }); assert.equal(r.toca, bicoPay(2, 1)); assert.throws(() => act(db, V, t, 'claim', { id: 'G1' }), Rule); act(db, V, t, 'guia', { i: 2 }); act(db, V, t, 'post', { id: 'G2', place: 'estagio', ref: 7 }); r = act(db, V, t, 'guia', { i: 3 }); assert.ok(!r.end); assert.equal(r.me.selos, 2);
  assert.throws(() => act(db, V, t, 'guia', { i: 4 }), Rule); act(db, V, t, 'descer'); for (let i = 0; i < 3; i++) act(db, V, t, 'cavar', casa(act(db, V, t, 'me').me.toca.sub, t)); act(db, V, t, 'guia', { i: 4 });
  act(db, V, t, 'jogo', { k: 'corrida', n: 1, id: 'G1' }); act(db, V, t + 20000, 'jogou', { s: 2 }); act(db, V, t + 20000, 'guia', { i: 5 }); assert.throws(() => act(db, V, t + 20000, 'guia', { i: 6 }), Rule);
  act(db, V, t + 20000, 'post', { id: 'G1', place: 'turno' }); const u = t + 20000 + PACE.exped * 1000 + 1000; act(db, V, u, 'claim', { id: 'G1' }); r = act(db, V, u, 'guia', { i: 6 }); assert.equal(r.end, true); assert.throws(() => act(db, V, u, 'guia', { i: 7 }), Rule);
  assert.ok(!('tut' in visit(db, V, t, 7).S)); assert.throws(() => act(db, A, t, 'comodo', { k: 'cozinha' }), Rule);
});
test('o kit do Grub é um por NFT, mesmo trocando de carteira', () => {
  const db = newDb(), one = acc => ({ acc, flies: [], grubz: [{ id: 9, no: 9 }] }); act(db, one('0x1'), T0, 'guia', { i: 0 }); const r = act(db, one('0x2'), T0, 'guia', { i: 0, skip: 1 }); assert.equal(r.usado, 1); assert.equal(r.me.toca.grub, 0); assert.equal(r.me.selos, 0);
});
// O passeio aponta para a tela real. Cada etapa das regras precisa ter o que mostrar, e cada tela citada precisa existir.
test('passeio: toda etapa tem batidas, e as telas citadas existem', async () => {
  globalThis.matchMedia ||= () => ({ matches: false }); const { roteiro } = await import('../src/passeio.js'), { readFileSync, readdirSync } = await import('node:fs');
  const src = readdirSync('src').filter(f => /^ui\d*\.js$/.test(f)).map(f => readFileSync('src/' + f, 'utf8')).join('\n'), P = roteiro({ S: { b: [], st: {} }, u: {} });
  for (const [k, l] of [['blow', BLOW], ['grub', GRUB]]) { assert.deepEqual(Object.keys(P[k]), l.map(s => s.id)); for (const s of l) for (const b of P[k][s.id]) { assert.ok(b.n && (b.d || b.x)); assert.ok(b.b || b.ok, b.n + ': não tem como avançar'); assert.ok(b.b || b.alvo || b.toca, b.n + ': não aponta para nada'); if (b.tela) assert.match(src, new RegExp('\\n  ' + b.tela[0] + '\\('), b.tela[0]); } }
});
