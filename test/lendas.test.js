// Peças lendárias: quantidade na medida dos jogadores, preço na medida da produção, sem duplicata nem furo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { newDb, act, openCity, prune, Rule } from '../src/realm.js';
import { mes, preco, base, ativos, teto, doMes, daVez, mesDe, LENDAS, MAX } from '../src/lendas.js';
import { vende } from '../src/market.js';
import { D } from '../src/data.js';
import { PACE, setPace } from '../src/pace.js';
const T0 = Date.UTC(2027, 2, 1), DAY = 864e5, W = i => ({ acc: '0x' + String(i).padStart(12, 'a'), flies: [i], grubz: [] });
const mundo = n => { const db = newDb(); for (let i = 1; i <= n; i++) { openCity(db, W(i), T0, i); const S = db.city[i].S; S.b.find(b => b.t === 'sede').L = 8; S.res.grub = 1e7; } return db; }, final = f => () => { setPace('final'); try { f(); } finally { setPace('demo'); } };
const compra = (db, i, t) => { const p = act(db, W(i), t, 'lendas').le.p; return act(db, W(i), t, 'lenda', { p, at: i }); };
test('lendárias: quantidade segue os jogadores ativos e tem teto', final(() => {
  for (const [j, q, t] of [[0, 1, 1], [1, 1, 1], [25, 1, 2], [26, 2, 2], [100, 4, 10], [510, 21, 51], [5000, 200, MAX]]) { assert.equal(doMes(j), q); assert.equal(teto(j), t); }
  const db = mundo(30); assert.equal(ativos(db, T0), 30); assert.equal(ativos(db, T0 + 31 * DAY), 0); assert.equal(mes(db, T0).o.q, 2); db.city[2].owner = db.city[1].owner; assert.equal(ativos(db, T0), 29);
}));
test('lendárias: esgota no limite, numera e não repete conta nem cidade', final(() => {
  const db = mundo(60), t = daVez(mesDe(T0)), g = db.city[1].S.res.grub, r = compra(db, 1, T0); assert.equal(r.no, 1); assert.equal(r.levou, t); assert.equal(db.city[1].S.res['i_' + t], 1); assert.equal(db.city[1].S.leg[t], 1); assert.equal(g - db.city[1].S.res.grub, r.pago); assert.throws(() => compra(db, 1, T0), /já levou/);
  compra(db, 2, T0); compra(db, 3, T0); assert.throws(() => compra(db, 4, T0), /Esgotada/); assert.equal(db.meta.l.reg[t].length, 3); // 60 jogadores: 3 no mês
  let k = T0 + 40 * DAY; for (const i of [1, 2, 3, 4]) db.city[i].S.t = k; assert.notEqual(act(db, W(4), k, 'lendas').le.t, t); assert.equal(compra(db, 1, k).no, 1);
}));
test('lendárias: a mesma cidade não leva o modelo de novo, nem vendida', final(() => {
  const db = mundo(60), t = daVez(mesDe(T0)); compra(db, 1, T0); prune(db, (k, i) => i === 1 ? '0xnovo' : W(i).acc); const N = { acc: '0xnovo', flies: [1], grubz: [] }; openCity(db, N, T0, 1); assert.equal(db.city[1].S.res['i_' + t], 1); assert.equal(db.city[1].S.leg[t], 1); db.city[1].S.res.grub = 1e7;
  assert.throws(() => act(db, N, T0, 'lenda', { p: 1e9, at: 1 }), /já tem/);
}));
test('lendárias: preço nasce da produção, cai com os dias e sobe com a venda', final(() => {
  const db = mundo(60), pobre = base(db, T0); for (let i = 1; i <= 60; i++) for (const b of db.city[i].S.b) b.L = 10; assert.ok(base(db, T0) > pobre * 1.5); const m = mes(db, T0), p0 = preco(m.o, T0); assert.equal(p0, 2 * m.o.b); assert.equal(preco(m.o, T0 + 25 * DAY), m.o.b); assert.ok(preco(m.o, T0 + 10 * DAY) < p0);
  compra(db, 1, T0); assert.throws(() => act(db, W(2), T0, 'lenda', { p: p0, at: 2 }), /subiu/); assert.equal(act(db, W(2), T0, 'lendas').le.p, Math.round(p0 * 1.1 / 100) * 100); for (const p of ['x', null, NaN, 1.5, undefined]) assert.throws(() => act(db, W(2), T0, 'lenda', { p, at: 2 }), Rule);
  for (let i = 1; i <= 60; i++) for (const b of db.city[i].S.b) b.L = 1; assert.equal(mes(db, T0 + DAY).o.b, m.o.b); assert.equal(base(newDb(), T0), PACE.lenda.piso);
}));
test('lendárias: recusa sem Sede, sem saldo, sem cidade e fora do Mercado', final(() => {
  const db = mundo(30); db.city[1].S.b.find(b => b.t === 'sede').L = 7; assert.throws(() => compra(db, 1, T0), /Exige Sede/); db.city[2].S.res.grub = 10; assert.throws(() => compra(db, 2, T0), /Falta/); assert.throws(() => act(db, W(3), T0, 'lenda', { p: 1e9, at: 4 }), Rule); assert.equal(db.meta.l.m.n, 0);
  for (const t of LENDAS) assert.ok(D[t].lenda && D[t].boss && !D[t].craft && !vende(t)); assert.ok(!JSON.stringify(act(db, W(5), T0, 'lendas').le).includes('0x')); assert.ok(db.dirty.has('meta:l'));
}));
test('lendárias: a demonstração inventa jogadores e deixa comprar', () => {
  const db = newDb(), who = { acc: 'demo', flies: [12], grubz: [] }; openCity(db, who, T0, 12); db.city[12].S.b.find(b => b.t === 'sede').L = 5; db.city[12].S.res.grub = 1e6; const l = act(db, who, T0, 'lendas').le; assert.ok(l.j > 300 && l.resta > 0 && l.reg[l.t].every(e => e.s)); assert.equal(act(db, who, T0, 'lenda', { p: l.p, at: 12 }).no, l.reg[l.t].length + 1);
});
