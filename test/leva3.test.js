import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh } from '../src/state.js';
import { cityAct, advance, Rule } from '../src/city.js';
import * as c from '../src/cave.js';
import { newDb, act, visit, openCity } from '../src/realm.js';
import { scene, CAST } from '../src/story.js';
import { CAMP } from '../src/campaign.js';
import { B, D } from '../src/data.js';
import { PACE } from '../src/pace.js';
const T0 = Date.UTC(2027, 0, 5);
test('história: toda missão tem cena antes e depois, com fala curta e lugar que existe', () => {
  for (const m of CAMP) for (const f of [0, 1]) { const l = scene(m.i, f); assert.ok(l.length >= 1 && l.length <= 12, `missão ${m.i}`); for (const q of l) { assert.ok(q.n && q.tx.length > 2 && q.tx.length <= 130); assert.ok(B[q.at], q.at); assert.ok(q.who === 'B' || CAST[q.who]); } }
  assert.deepEqual(scene(120, 0), []);
});
test('subsolo: todo mapa tem 2 fósseis alcançáveis por andar, veios e passagem', () => {
  for (let s = 1; s < 400; s++) for (const f of [0, 1, 2]) { const m = c.floorMap(s, f), n = v => m.filter(q => q === v).length; assert.equal(n(c.FOSSIL), 1); assert.equal(n(c.FOSSIL + 1), 1); assert.equal(n(c.PASSAGEM), f < 2 ? 1 : 0); assert.ok(n(c.VEIO) >= 8 && n(c.LAGO) >= 3 && n(c.BAU) >= 2); }
});
const city = () => { const S = fresh(); S.t = T0; S.no = 12; advance(S, T0); return S; };
// Cava tudo que alcança, esperando as picaretas voltarem.
const cavar = (S, f, now) => { for (let g = 0; g < 200; g++) { let hit = 0; for (let z = 11; z >= 0; z--) for (let x = 0; x < 12; x++) if (c.reach(S.sub, f, x, z) && c.kind(S.sub, f, x, z) !== c.LAGO) { now += 2 * PACE.pick * 1000; cityAct(S, 'cavar', { f, x, z }, now); hit = 1; } if (!hit) break; } return now; };
test('subsolo da cidade: cavar gasta picareta, abre andares e acha os 6 fósseis', () => {
  const S = city(); assert.ok(S.sub); assert.throws(() => cityAct(S, 'cavar', { f: 0, x: 0, z: 0 }, T0), Rule); assert.throws(() => cityAct(S, 'cavar', { f: 1, x: 5, z: 9 }, T0), Rule); assert.throws(() => cityAct(S, 'cavar', { f: 'x', x: 5, z: 9 }, T0), Rule); assert.throws(() => cityAct(S, 'fossil', {}, T0), Rule);
  const s0 = S.res.sucata, n0 = S.sub.n; cityAct(S, 'cavar', { f: 0, x: 5, z: 9 }, T0); assert.ok(S.res.sucata > s0 && S.sub.n < n0); assert.throws(() => cityAct(S, 'cavar', { f: 0, x: 5, z: 9 }, T0), Rule);
  let now = T0; for (const f of [0, 1, 2]) now = cavar(S, f, now); assert.equal(S.sub.fo.length, 6); assert.equal(c.tiles(S.sub) >= c.TOTAL - 6, true); cityAct(S, 'fossil', {}, now); assert.equal(S.res.i_fossil, 1); assert.throws(() => cityAct(S, 'fossil', {}, now), Rule); assert.ok(D.fossil);
});
test('picaretas voltam com o tempo e nunca passam do limite', () => { const C = c.newCave(T0, 9); C.n = 0; assert.equal(c.picks(C, T0 + PACE.pick * 2500), 2); assert.equal(c.picks(C, T0 + PACE.pick * 3000), 3); assert.equal(c.picks(C, T0 + 1e9), c.PICKS); });
test('construções: lugar certo, estoque com teto, lanterna não vale para trás', () => {
  const S = city(); let now = cavar(S, 0, T0); for (const k in S.res) S.res[k] = 1e6; const C = S.sub, find = (k) => { for (let z = 0; z < 12; z++) for (let x = 0; x < 12; x++) if (!c.whyBuild(C, 0, k, x, z)) return { f: 0, k, x, z }; }; const v = find('broca'); assert.equal(c.kind(C, 0, v.x, v.z), c.VEIO); assert.ok(find('alambique'));
  assert.throws(() => cityAct(S, 'erguer', { f: 0, k: 'broca', x: 5, z: 11 }, now), Rule); assert.throws(() => cityAct(S, 'erguer', { f: 0, k: 'constructor', x: 5, z: 5 }, now), Rule);
  const { s } = cityAct(S, 'erguer', v, now), mx = c.full(C, s); assert.equal(c.ready(C, s, now), 0); assert.equal(c.ready(C, s, now + 1e12), mx); now += c.FILL() * 500; const half = c.ready(C, s, now); assert.ok(Math.abs(half - mx / 2) <= 1);
  let L; for (let a = -2; a <= 2 && !L; a++) for (let b = -2; b <= 2 && !L; b++) if (!c.whyBuild(C, 0, 'lanterna', v.x + a, v.z + b)) L = { f: 0, k: 'lanterna', x: v.x + a, z: v.z + b }; const r0 = S.res.sucata; cityAct(S, 'erguer', L, now); assert.equal(Math.round(S.res.sucata - r0), half); assert.ok(c.full(C, s) > mx);
  now += 1e9; const g = cityAct(S, 'subcol', {}, now).gain; assert.equal(g.sucata, c.full(C, s)); assert.deepEqual(cityAct(S, 'subcol', {}, now).gain, {}); cityAct(S, 'submais', { id: s.id }, now); assert.equal(s.L, 2); cityAct(S, 'subtira', { id: s.id }, now); assert.equal(C.st.length, 1);
});
test('subsolo da Toca paga em $GRUBZ e não aparece na visita', () => {
  const A = { acc: '0xa', flies: [], grubz: [{ id: 3, no: 3 }] }, Bb = { acc: '0xb', flies: [7], grubz: [] }, db = newDb(); act(db, A, T0, 'descer'); const r = act(db, A, T0, 'cavar', { f: 0, x: 5, z: 9 }); assert.ok(r.achado > 0); assert.equal(r.me.toca.grub, r.achado); assert.throws(() => act(db, A, T0, 'cavar', { f: 0, x: 0, z: 0 }), Rule); assert.throws(() => act(db, A, T0, 'fossil'), Rule); assert.throws(() => act(db, Bb, T0, 'cavar', { f: 0, x: 5, z: 9 }), Rule);
  openCity(db, Bb, T0, 7); db.city[7].S.sub = c.newCave(T0, 1); assert.equal(visit(db, A, T0, 7).S.sub, undefined);
});
import { nextWar, warTick, need } from '../src/war.js';
import { setPace } from '../src/pace.js';
import { prune, tick } from '../src/realm.js';
const who = (a, n) => ({ acc: a, flies: [], grubz: Array.from({ length: 6 }, (_, i) => ({ id: n + i, no: n + i })) });
function dupla() { const db = newDb(), A = who('0xa', 100), E = who('0xe', 200); act(db, A, T0, 'swarmNew', { name: 'Alfa' }); act(db, E, T0, 'swarmNew', { name: 'Beta' }); return { db, A, E, at: db.meta.w.at }; }
test('Guerra Geral: data mensal no ritmo final', () => {
  setPace('final'); try { assert.equal(nextWar(Date.UTC(2027, 0, 5)), Date.UTC(2027, 0, 22)); assert.equal(nextWar(Date.UTC(2027, 0, 22)), Date.UTC(2027, 1, 22)); assert.equal(nextWar(Date.UTC(2027, 11, 25)), Date.UTC(2028, 0, 22)); assert.equal(PACE.war.turn * PACE.war.turns, 7 * 86400); } finally { setPace('demo'); }
});
test('Guerra Geral: pontos fechados por turno, limite por dono, prêmio e volta para casa', () => {
  const { db, A, E, at } = dupla(); assert.throws(() => act(db, A, T0, 'post', { id: 'G100', place: 'guerra', ref: 0 }), Rule); assert.ok(act(db, A, at, 'me').me.war.on);
  for (const r of [7, -1, 'constructor', '1.5', null]) if (r !== null) assert.throws(() => act(db, A, at, 'post', { id: 'G100', place: 'guerra', ref: r }), Rule);
  for (let i = 0; i < 5; i++) act(db, A, at, 'post', { id: 'G' + (100 + i), place: 'guerra', ref: i }); assert.throws(() => act(db, A, at, 'post', { id: 'G105', place: 'guerra', ref: 6 }), Rule); act(db, A, at, 'post', { id: 'G100', place: 'guerra', ref: 6 }); // trocar de lugar pode
  act(db, E, at, 'post', { id: 'G200', place: 'guerra', ref: 6 }); let r = act(db, E, at, 'me'); assert.ok(r.me.war.p[6] > 0); assert.ok(!JSON.stringify(r.me.war).includes('0xa'), 'não vaza endereço nem plano rival'); assert.equal(r.me.war.last, null);
  r = act(db, A, at + PACE.war.turn * 1000, 'me'); const w = r.me.war; assert.equal(w.turn, 2); assert.equal(Object.values(w.last[6].s).reduce((a, b) => a + b, 0), 200); assert.equal(w.sw[0].n, 'Alfa'); const xp = r.me.grubz[0].xp; assert.equal(xp, 6);
  r = act(db, A, at + PACE.war.turn * PACE.war.turns * 1000, 'me'); assert.equal(r.me.war.on, 0); assert.equal(r.me.war.res.pos, 1); assert.equal(r.me.selos, PACE.war.turns + 40); assert.equal(r.me.chest.bandeira, 1); assert.ok(r.me.grubz.every(g => g.place === 'ninho')); assert.equal(act(db, E, at + PACE.war.turn * PACE.war.turns * 1000, 'me').me.selos, PACE.war.turns + 25); assert.ok(r.me.war.at > at);
});
test('Guerra Geral: enxame pequeno compete, atrasado espera, saída e venda liberam', () => {
  const { db, A, E, at } = dupla(), C = who('0xc', 300); act(db, A, at, 'me'); act(db, C, at, 'swarmJoin', { code: db.swarm[2].code }); assert.throws(() => act(db, C, at, 'post', { id: 'G300', place: 'guerra', ref: 0 }), Rule);
  act(db, A, at, 'post', { id: 'G100', place: 'guerra', ref: 0 }); act(db, A, at, 'swarmLeave'); assert.equal(db.grub.G100.place, 'ninho'); act(db, E, at, 'post', { id: 'G200', place: 'guerra', ref: 0 }); prune(db, () => '0xoutro'); assert.equal(db.grub.G200.place, 'ninho');
  const d2 = newDb(); act(d2, A, T0, 'swarmNew', { name: 'Sozinho' }); const t = d2.meta.w.at; act(d2, A, t, 'me'); assert.equal(d2.meta.w.on, 0); assert.equal(d2.meta.w.few, 1);
});
test('Guerra Geral: servidor parado por muito tempo não trava nem paga à toa', () => { const { db, A, at } = dupla(); const t0 = Date.now(); tick(db, at + 1e11); assert.ok(Date.now() - t0 < 2000); assert.equal(act(db, A, at + 1e11, 'me').me.selos, 0); assert.ok(need() >= 1); });
import { play } from '../src/realm.js';
import { mapHash } from '../src/city.js';
test('subsolo por carteira: o servidor refaz a escavação e barra pedido inválido', () => {
  const E = { acc: '0xd', flies: [7], grubz: [] }, db = newDb(); openCity(db, E, T0, 7); const S = db.city[7].S; S.b.find(b => b.t === 'sede').L = 3;
  assert.ok(play(db, E, T0, { fly: 7, ops: [] }).S.sub); const copia = structuredClone(S), t = T0 + 500; cityAct(copia, 'cavar', { f: 0, x: 5, z: 9 }, t);
  let r = play(db, E, t, { fly: 7, ops: [['cavar', { f: 0, x: 5, z: 9 }]], bid: 'c', h: mapHash(copia) }); assert.equal(r.err, undefined); assert.equal(r.S.sub.n, copia.sub.n); assert.deepEqual(r.S.sub.f, copia.sub.f); assert.equal(r.S.res.sucata, copia.res.sucata);
  r = play(db, E, t, { fly: 7, ops: [['cavar', { f: 0, x: 5, z: 9 }]], bid: 'd', h: null }); assert.ok(r.err); r = play(db, E, t, { fly: 7, ops: [['fossil', {}]], bid: 'e', h: null }); assert.ok(r.err);
});
