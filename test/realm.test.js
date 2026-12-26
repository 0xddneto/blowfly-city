import test from 'node:test';
import assert from 'node:assert/strict';
import { newDb, act, openCity, play, world, visit, prune, tick, forces, Rule } from '../src/realm.js';
import { strike, level, SELOS } from '../src/roles.js';
import { mapHash } from '../src/city.js';
import { PACE } from '../src/pace.js';
const TURN = PACE.turn, EXPED_S = PACE.exped;
const T0 = Date.UTC(2027, 0, 5), A = { acc: '0xa', flies: [7, 9], grubz: [1, 2, 3, 4, 5, 6].map(id => ({ id, no: id })) }, Bb = { acc: '0xb', flies: [20], grubz: [{ id: 50, no: 50 }] };
const g = (r, id) => r.me.grubz.find(x => x.id === id), J = o => JSON.parse(JSON.stringify(o));
test('um Grub fica em um lugar só, e um prédio aceita um Grub', () => {
  const db = newDb(); act(db, A, T0, 'post', { id: 'G1', place: 'predio', ref: '7:1' }); let r = act(db, A, T0, 'post', { id: 'G2', place: 'predio', ref: '7:1' }); assert.equal(g(r, 'G1').place, 'ninho'); assert.equal(g(r, 'G2').ref, '7:1');
  r = act(db, A, T0, 'post', { id: 'G2', place: 'escolta', ref: 9 }); assert.equal(g(r, 'G2').place, 'escolta');
  for (const a of [{ id: 'G50', place: 'ninho' }, { id: 'G1', place: 'predio', ref: '20:1' }, { id: 'G1', place: 'x' }, { id: 'G1', place: 'cerco', ref: 'constructor' }, { id: 'L20-0', place: 'ninho' }]) assert.throws(() => act(db, A, T0, 'post', a), Rule);
  for (const op of ['constructor', '__proto__', 'toString']) assert.throws(() => act(db, A, T0, op, {}), Rule); assert.throws(() => act(db, A, T0, 'buy', { t: '__proto__' }), Rule);
});
test('expedição usa o relógio do servidor e paga uma vez', () => {
  const db = newDb(); openCity(db, A, T0, 7); const s0 = J(db.city[7].S.res); act(db, A, T0, 'post', { id: 'G1', place: 'exped', ref: 7 }); assert.throws(() => act(db, A, T0 + 1000, 'claim', { id: 'G1' }), Rule); assert.throws(() => act(db, A, T0 + 1000, 'post', { id: 'G1', place: 'ninho' }), Rule);
  const t = T0 + EXPED_S * 1000, r = act(db, A, t, 'claim', { id: 'G1' }); assert.equal(g(r, 'G1').xp, 10); for (const k in r.gain) assert.equal(db.city[7].S.res[k], (s0[k] || 0) + r.gain[k]); assert.throws(() => act(db, A, t, 'claim', { id: 'G1' }), Rule);
  for (const i of ['G1', 'G2', 'G3']) act(db, A, t, 'post', { id: i, place: 'exped', ref: 7 }); assert.throws(() => act(db, A, t, 'post', { id: 'G4', place: 'exped', ref: 7 }), Rule);
});
test('Cerco: limite por dono, turno, Selos e entrada tardia', () => {
  const db = newDb(); act(db, A, T0, 'swarmNew', { name: '<b>Os Piores</b>' }); const s = db.swarm[1]; assert.equal(s.name, 'bOs Pioresb'); for (const i of [1, 2, 3, 4, 5]) act(db, A, T0, 'post', { id: 'G' + i, place: 'cerco', ref: i < 4 ? 'frente' : 'enfermaria' }); assert.throws(() => act(db, A, T0, 'post', { id: 'G6', place: 'cerco', ref: 'frente' }), Rule);
  const f = forces(db, s); assert.equal(f.used.length, 5); let r = act(db, A, T0 + TURN * 1000, 'me'); assert.ok(Math.abs(r.me.swarm.hp - (s.max - f.dmg)) < 1e-9); assert.equal(g(r, 'G1').xp, 8); assert.equal(r.me.swarm.turn, 2);
  r = act(db, A, T0 + TURN * 1000, 'post', { id: 'G1', place: 'cerco', ref: 'sabotagem' }); assert.ok(forces(db, s).used.includes('G1')); // trocar de frente não tira do turno
  r = act(db, A, T0 + TURN * 9000, 'me'); assert.equal(r.me.grubz.filter(q => q.place === 'cerco').length, 0); assert.ok(r.me.swarm.end > T0 + TURN * 9000);
  act(db, Bb, T0 + TURN * 9000, 'swarmJoin', { code: s.code.toLowerCase() }); assert.equal(act(db, Bb, T0 + TURN * 9000, 'me').me.swarm.wait, true); assert.throws(() => act(db, Bb, T0, 'swarmJoin', { code: s.code }), Rule);
  act(db, A, T0 + TURN * 9000, 'swarmLeave'); assert.equal(s.chief, '0xb'); act(db, Bb, T0 + TURN * 9000, 'swarmLeave'); assert.equal(db.swarm[1], undefined);
});
test('dividir o enxame vence jogar todos na frente, e as fases sobem até travar', () => {
  const all = strike({ frente: 10, sabotagem: 0, suprimento: 0, enfermaria: 0 }), mix = strike({ frente: 5, sabotagem: 2, suprimento: 2, enfermaria: 1 }); assert.ok(mix.dmg * (1 - mix.tired) > all.dmg * (1 - all.tired) * .9, JSON.stringify([all, mix]));
  const run = plan => { const db = newDb(); const w = { ...A, grubz: A.grubz.concat(Array.from({ length: 30 }, (_, i) => ({ id: 100 + i, no: 100 + i }))) }; let r = act(db, w, T0, 'swarmNew', { name: 'Teste' }), t = T0; for (let c = 0; c < 200; c++) { const by = f => r.me.grubz.filter(q => q.place === 'ninho' && f.includes(q.job)); for (const [fr, js, n] of plan) { const have = r.me.grubz.filter(q => q.place === 'cerco' && q.ref === fr).length; for (const q of by(js).slice(0, n - have)) r = act(db, w, t, 'post', { id: q.id, place: 'cerco', ref: fr }); } t += TURN * 1000; r = act(db, w, t, 'me'); } return r.me; };
  const a = run([['frente', [1, 2], 5]]), b = run([['frente', [1, 2], 2], ['sabotagem', [4, 5], 1], ['suprimento', [0], 1], ['enfermaria', [3], 1]]); console.log('só frente: fase', a.swarm.stage, 'vitórias', a.swarm.wins, 'selos', a.selos, '| dividido: fase', b.swarm.stage, 'vitórias', b.swarm.wins, 'selos', b.selos); assert.ok(a.swarm.wins > 0 && b.swarm.wins > 0 && b.swarm.wins >= a.swarm.wins); assert.ok(b.swarm.stage < 40);
});
test('baú: compra com Selos e envia uma vez para uma cidade própria', () => {
  const db = newDb(); act(db, A, T0, 'me'); openCity(db, A, T0, 7); assert.throws(() => act(db, A, T0, 'buy', { t: 'trofeu' }), Rule); db.acc['0xa'] = { selos: SELOS.trofeu, chest: {}, swarm: null }; act(db, A, T0, 'buy', { t: 'trofeu' }); assert.throws(() => act(db, A, T0, 'send', { t: 'trofeu', fly: 20 }), Rule);
  const r = act(db, A, T0, 'send', { t: 'trofeu', fly: 7 }); assert.equal(r.me.selos, 0); assert.equal(db.city[7].S.res.i_trofeu, 1); assert.throws(() => act(db, A, T0, 'send', { t: 'trofeu', fly: 7 }), Rule);
});
test('venda: mapa fica, saldo volta ao inicial, posto cai e nível do Grub segue a NFT', () => {
  const db = newDb(), o = openCity(db, A, T0, 7), S = o.S; S.res.grub = 9999; S.res.i_trono = 1; S.b[0].L = 4; act(db, A, T0, 'post', { id: 'G1', place: 'escolta', ref: 7 }); db.grub.G1.xp = 100;
  prune(db, (k, i) => (k === 'fly' ? i === 7 : i === 1) ? '0xb' : '0xa'); const W = { acc: '0xb', flies: [7], grubz: [{ id: 1, no: 1 }] }, n = openCity(db, W, T0, 7); assert.equal(n.S.res.grub, 120); assert.equal(n.S.res.i_trono, 1); assert.equal(n.S.b[0].L, 4); const r = act(db, W, T0, 'me'); assert.equal(g(r, 'G1').xp, 100); assert.equal(g(r, 'G1').place, 'ninho');
  const L = { ...A, flies: [9] }; assert.throws(() => openCity(db, L, T0, 7), Rule); assert.throws(() => play(db, L, T0, { fly: 7, ops: [] }), Rule);
});
test('lote: o servidor refaz a conta, ignora repetição e corrige quem divergiu', () => {
  const db = newDb(), o = openCity(db, A, T0, 7), id = o.S.b[0].id, g0 = o.S.res.grub, acc = Math.floor(o.S.b[0].acc), h = mapHash(o.S); let r = play(db, A, T0, { fly: 7, ops: [['collect', { id }]], bid: 'a', h }); assert.equal(r.full, undefined); assert.equal(r.S.res.grub, g0 + acc); assert.equal(r.S.road, undefined);
  r = play(db, A, T0, { fly: 7, ops: [['collect', { id }]], bid: 'a', h }); assert.equal(r.S.res.grub, g0 + acc); assert.equal(db.led.length, 1); r = play(db, A, T0, { fly: 7, ops: [['swap', { i: 0 }], ['craft', { t: 'trono' }], ['swap', { i: 1 }]], bid: 'b', h }); assert.equal(r.n, 1); assert.ok(r.err && r.S.road); assert.ok(db.city[7].S.orders[1].at <= T0);
  assert.ok(play(db, A, T0, { fly: 7, ops: [], h: 1 }).full); for (const ops of [[1], [['collect', 5]], 'x', Array(300).fill(['tox'])]) try { const q = play(db, A, T0, { fly: 7, ops }); assert.ok(q.err); } catch (e) { assert.ok(e instanceof Rule); } assert.throws(() => play(db, Bb, T0, { fly: 7, ops: [] }), Rule);
});
test('Grub no prédio conta na produção do servidor só enquanto está lá', () => {
  const mk = p => { const db = newDb(), o = openCity(db, A, T0, 7), b = o.S.b.find(b => b.t === 'ferro'); b.acc = 0; if (p) act(db, A, T0, 'post', { id: 'G1', place: 'predio', ref: '7:' + b.id }); if (p === 2) act(db, A, T0 + 5000, 'post', { id: 'G1', place: 'ninho' }); play(db, A, T0 + 50000, { fly: 7, ops: [] }); return b.acc; }; const [z, um, meio] = [mk(0), mk(1), mk(2)]; assert.ok(um > meio && meio > z);
});
test('visita, presente e estágio', () => {
  const db = newDb(); openCity(db, A, T0, 7); const host = openCity(db, Bb, T0, 20); act(db, Bb, T0, 'post', { id: 'G50', place: 'predio', ref: '20:' + host.S.b[0].id }); assert.throws(() => visit(db, A, T0, 9), Rule); assert.throws(() => visit(db, A, T0, 7), Rule); const v = visit(db, A, T0, 20); assert.deepEqual(v.S.res, {}); assert.equal(v.S.mail, undefined); assert.equal(v.S.grubz.length, 1); assert.ok(v.gift);
  const m = db.city[7].S.res.rango, s = db.city[20].S.res.sucata; act(db, A, T0, 'gift', { fly: 20, at: 7 }); assert.ok(db.city[7].S.res.rango > m); assert.equal(db.city[20].S.res.sucata, s + 60); assert.equal(db.city[20].S.mail.length, 1); assert.throws(() => act(db, A, T0, 'gift', { fly: 20, at: 7 }), /hoje/); assert.equal(visit(db, A, T0, 20).gift, false); act(db, A, T0 + 864e5, 'gift', { fly: 20, at: 7 }); assert.throws(() => act(db, A, T0, 'gift', { fly: 7, at: 7 }), Rule);
  const C = { acc: '0xc', flies: [], grubz: [1, 2, 3, 4].map(i => ({ id: 200 + i, no: 200 + i })) }; for (const i of [201, 202, 203]) act(db, C, T0, 'post', { id: 'G' + i, place: 'estagio', ref: 20 }); assert.throws(() => act(db, C, T0, 'post', { id: 'G204', place: 'estagio', ref: 20 }), Rule); assert.throws(() => act(db, C, T0 + 1, 'claim', { id: 'G201' }), Rule); const r = act(db, C, T0 + EXPED_S * 1000, 'claim', { id: 'G201' }); assert.equal(r.me.selos, 1); assert.equal(g(r, 'G201').xp, 10); assert.equal(db.city[20].S.mail[0].k, 'estagio');
  assert.throws(() => act(db, A, T0, 'post', { id: 'L7-0', place: 'estagio', ref: 20 }), Rule); db.city[20].S.door = 0; act(db, C, T0 + EXPED_S * 1000, 'claim', { id: 'G202' }); assert.throws(() => act(db, C, T0 + EXPED_S * 1000, 'post', { id: 'G204', place: 'estagio', ref: 20 }), /recebendo/);
  const w = world(db, [[7, '0xa'], [9, '0xa'], [20, '0xb']]); assert.deepEqual(w.map(x => x.L), [1, 0, 1]); assert.equal(JSON.stringify(w).includes('res'), false);
});
test('nível: Larva da casa para no 3, NFT no 10', () => { assert.equal(level(0), 1); assert.equal(level(20), 2); assert.equal(level(1e6), 10); assert.equal(level(1e6, true), 3); });
