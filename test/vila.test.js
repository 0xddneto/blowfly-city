import test from 'node:test';
import assert from 'node:assert/strict';
import { act, newDb, openCity, play, prune, crew } from '../src/realm.js';
import { VAGAS, META, evAgora, EVENTOS, ROCA_PAGA, nivel, xpNivel } from '../src/vila.js';
import { JOGOS, NIVEIS } from '../src/jogos.js';
import { GRUBZ, BLOWFLY } from '../src/collections.js';
import { setPace, PACE } from '../src/pace.js';
setPace('final'); const T = Date.UTC(2027, 0, 5);
const dono = { acc: '0xdono', flies: [12], grubz: [] }, G = (acc, ...ids) => ({ acc, flies: [], grubz: ids.map(i => ({ id: i, no: i })) });
const ilha = () => { const db = newDb(); openCity(db, dono, T, 12); return db; };
test('a conta fecha: as vagas cabem a coleção inteira de Grubz', () => { assert.equal(GRUBZ.supply, 3333); assert.equal(BLOWFLY.supply, 510); assert.ok(VAGAS * 510 >= 3333 && (VAGAS - 1) * 510 < 3333); });
test('a ilha aceita sete Grubz, e o oitavo fica sem vaga', () => {
  const db = ilha(), A = G('0xa', 1, 2, 3, 4, 5), B = G('0xb', 6, 7, 8); act(db, A, T, 'me'); const r = act(db, B, T, 'me'); assert.deepEqual(r.me.grubz.map(g => g.mora), [12, 12, 0]); assert.throws(() => act(db, B, T, 'morar', { id: 'G8', f: 12 }), /já tem 7/);
  const t = T + 15 * 864e5; act(db, B, t, 'morar', { id: 'G8', f: 12 }); assert.equal(Object.values(db.grub).filter(g => g.mora === 12).length, VAGAS); // quem sumiu há 14 dias cede a vaga
});
test('porta fechada não recebe morador novo, mas o dono sempre entra', () => {
  const db = ilha(); db.city[12].S.door = 0; assert.equal(act(db, G('0xa', 1), T, 'me').me.grubz[0].mora, 0); assert.throws(() => act(db, G('0xa', 1), T, 'morar', { id: 'G1', f: 12 }), /fechada/); const D = { ...dono, grubz: [{ id: 9, no: 9 }] }; assert.equal(act(db, D, T, 'me').me.grubz.find(g => g.id === 'G9').mora, 12);
});
test('morador não constrói nem muda nada: só o dono do BlowFly', () => { const db = ilha(), A = G('0xa', 1); act(db, A, T, 'me'); const antes = JSON.stringify(db.city[12].S.b); for (const o of [['up', { id: 1 }], ['road', { x: 1, z: 1 }]]) assert.throws(() => play(db, A, T, { fly: 12, ops: [o] }), /não está na sua carteira/); assert.equal(JSON.stringify(db.city[12].S.b), antes); });
test('só o dono dispensa, e só quem está de folga', () => { const db = ilha(), A = G('0xa', 1); act(db, A, T, 'me'); assert.throws(() => act(db, A, T, 'dispensar', { id: 'G1', f: 12 }), /Só o dono/); act(db, A, T, 'post', { id: 'G1', place: 'turno' }); assert.throws(() => act(db, dono, T, 'dispensar', { id: 'G1', f: 12 }), /trabalhando/); act(db, A, T + PACE.exped * 1000, 'claim', { id: 'G1' }); act(db, dono, T + PACE.exped * 1000, 'dispensar', { id: 'G1', f: 12 }); assert.equal(db.grub.G1.mora, 0); });
test('turno: o achado inteiro fica na ilha e o Grub recebe na Toca', () => { const db = ilha(), A = G('0xa', 1); act(db, A, T, 'me'); const r0 = { ...db.city[12].S.res }; act(db, A, T, 'post', { id: 'G1', place: 'turno' }); assert.throws(() => act(db, A, T + 1000, 'claim', { id: 'G1' }), /não voltou/); const r = act(db, A, T + PACE.exped * 1000, 'claim', { id: 'G1' }); assert.ok(r.toca > 0); for (const k in r.leva) assert.ok(db.city[12].S.res[k] >= r0[k] + r.leva[k]); assert.equal(r.me.vila[12].xp, 5); });
test('roça coletiva: um Grub sozinho não fecha etapa, dois fecham e dividem o prêmio', () => {
  const db = ilha(), A = G('0xa', 1), B = G('0xb', 2); let t = T; act(db, A, t, 'me'); act(db, B, t, 'me'); const manda = (W, id) => { act(db, W, t, 'ajudar', { id, k: 'roca' }); }; const passa = () => t += PACE.vila.envio * 1000;
  manda(A, 'G1'); assert.throws(() => manda(A, 'G1'), /descansando/); passa(); manda(A, 'G1'); passa(); assert.throws(() => manda(A, 'G1'), /vez de outro/); assert.equal(db.ilha[12].roca.e, 0); assert.ok(META > 20);
  manda(B, 'G2'); passa(); manda(B, 'G2'); assert.equal(db.ilha[12].roca.e, 1); for (let k = 0; k < 2; k++) { passa(); manda(A, 'G1'); manda(B, 'G2'); } assert.equal(db.ilha[12].roca.e, 2); assert.throws(() => { passa(); manda(A, 'G1'); }); t = db.ilha[12].roca.ate + 1; const a0 = db.acc['0xa'].toca.grub;
  for (let k = 0; k < 2; k++) { passa(); manda(A, 'G1'); manda(B, 'G2'); } assert.equal(db.ilha[12].roca.n, 2); assert.equal(db.acc['0xa'].toca.grub - a0, ROCA_PAGA / 2); assert.equal(db.acc['0xb'].selos, 1);
});
test('a Rainha do Sabão só cai com dois Grubz e o Chefão', () => {
  const db = ilha(), A = G('0xa', 1, 2); let t = T; while (evAgora(12, t).k !== 'praga' || !evAgora(12, t).on) t += PACE.vila.ev * 1000; act(db, A, t, 'me');
  const joga = (W, id) => { db.acc[W.acc] ||= { selos: 0, chest: {}, swarm: null }; act(db, W, t, 'jogo', { k: 'praga', n: 1, id, fly: 12 }); t += 20000; return act(db, W, t, 'jogou', { s: 3, at: 12 }); };
  joga(A, 'G1'); assert.equal(db.ilha[12].ev.ok, 0); joga(A, 'G2'); assert.equal(db.ilha[12].ev.ok, 0); const p0 = db.city[12].S.res.perola || 0; joga(dono); assert.equal(db.ilha[12].ev.ok, 1); assert.equal(db.city[12].S.res.perola, p0 + 1); assert.ok(db.acc['0xa'].selos >= 4);
});
test('cada evento exige mais de um Grub', () => { for (const k in EVENTOS) assert.ok(EVENTOS[k].t * (EVENTOS[k].min - 1) < EVENTOS[k].g, k); });
test('jogos: espécie, nível, tempo e fôlego são conferidos', () => {
  const db = ilha(), A = G('0xa', 1); act(db, A, T, 'me'); assert.throws(() => act(db, A, T, 'jogo', { k: 'argolas', n: 1, id: 'G1' }), /do BlowFly/); assert.throws(() => act(db, dono, T, 'jogo', { k: 'sumo', n: 1, fly: 12 }), /dos Grubz/); assert.throws(() => act(db, A, T, 'jogo', { k: 'sumo', n: 2, id: 'G1' }), /nível anterior/); assert.throws(() => act(db, A, T, 'jogo', { k: '__proto__', n: 1, id: 'G1' }), /inválido/); assert.throws(() => act(db, A, T, 'jogo', { k: 'sumo', n: 1, id: 'G2' }), /carteira/);
  let t = T; const um = (n, s, d = 20000) => { act(db, A, t, 'jogo', { k: 'sumo', n, id: 'G1' }); t += d; return act(db, A, t, 'jogou', { s }); }; assert.throws(() => um(1, 3, 2000), /rápida/); assert.throws(() => act(db, A, t, 'jogou', { s: 3 }), /Nenhuma/); const a = um(1, 3), b = um(1, 3); assert.ok(a.v > b.v); for (let i = 0; i < 5; i++) um(1, 3); assert.equal(um(1, 3).v, 0); assert.ok(um(2, 1).v > 0);
  assert.equal(Object.values(JOGOS).filter(j => j.q === 'grub').length, 4); assert.equal(Object.values(JOGOS).filter(j => j.q === 'blow').length, 4); assert.equal(NIVEIS, 10);
});
test('horta própria do Grub dá lucro e respeita o tempo', () => { const db = ilha(), A = G('0xa', 1); act(db, A, T, 'toca'); db.acc['0xa'].toca.grub = 100; act(db, A, T, 'plantar', { i: 0, c: 'olho' }); assert.throws(() => act(db, A, T, 'plantar', { i: 0, c: 'olho' }), /plantado/); assert.throws(() => act(db, A, T + 1000, 'colher'), /maduro/); assert.throws(() => act(db, A, T, 'plantar', { i: 1, c: 'constructor' }), /inválida/); act(db, A, T + 1e8, 'colher'); assert.equal(db.acc['0xa'].toca.grub, 112); });
test('morador apressa a obra do dono uma vez por obra', () => { const db = ilha(), A = G('0xa', 1); act(db, A, T, 'me'); const b = db.city[12].S.b[0]; b.up = { end: T + 1e6, total: 1e6 }; act(db, A, T, 'apressar', { id: 'G1', b: b.id }); assert.equal(b.up.end, T + 95e4); assert.throws(() => act(db, A, T, 'apressar', { id: 'G1', b: b.id }), /já ajudou/); });
test('Grub vendido perde a vaga e o trabalho', () => { const db = ilha(), A = G('0xa', 1); act(db, A, T, 'me'); prune(db, (k, i) => k === 'fly' ? '0xdono' : '0xnovo'); assert.equal(db.grub.G1.mora, 0); });
test('vila sobe até o nível 10 e dá no máximo 10%', () => { for (let l = 1; l <= 10; l++) { assert.equal(nivel(xpNivel(l)), l); assert.equal(nivel(xpNivel(l) - 1), l - 1); } assert.equal(nivel(1e9), 10); });
