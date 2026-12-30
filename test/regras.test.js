// Brechas de regra fechadas na revisão geral: reembolso, troca de dono, vitória dita pelo navegador e nome que não é texto.
// Cada teste descreve o golpe e confere que ele não rende mais nada.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh } from '../src/state.js';
import * as C from '../src/city.js';
import * as G from '../src/grid.js';
import { D, N, ROAD_COST, VENOM, canalCost, decoUp } from '../src/data.js';
import { PETS } from '../src/extra.js';
import { flight, desafio, CAMP } from '../src/campaign.js';
import { newDb, act, openCity, play, prune } from '../src/realm.js';
import * as sub from '../src/cave.js';
import { JFOL } from '../src/jogos.js';
import { setPace, PACE } from '../src/pace.js';
setPace('final');
const { cityAct, advance, Rule } = C, T = Date.UTC(2027, 0, 5, 12), DIA = 864e5, J = o => JSON.parse(JSON.stringify(o));
const rica = (S = fresh()) => { S.t = T; S.tide.at = T + 9e9; S.res = { grub: 5e4, sucata: 5e4, gosma: 5e4, rango: 5e4, muta: 5e3, perola: 0 }; advance(S, T); return S; };
const abertas = S => { const l = []; for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) if (G.open(S, x, z)) l.push([x, z]); return l; };
// Passa a borracha em tudo o que dá para apagar, várias vezes: peça em cima de rua sai antes da rua.
const arrasa = (S, t, id = 1000) => { const l = abertas(S); for (let p = 0; p < 4; p++) for (let i = 0; i < l.length; i += 200) cityAct(S, 'paint', { k: 'erase', path: l.slice(i, i + 200), id: id++ }, t); };
const ganho = (S, r0) => Object.fromEntries(Object.keys({ ...r0, ...S.res }).map(k => [k, (S.res[k] || 0) - (r0[k] || 0)]).filter(([, v]) => v));
const livre = (S, t, de = 0) => { for (let z = de; z < N; z++) for (let x = 0; x < N; x++) { const c = J(S); try { cityAct(c, 'place', { t, x, z, s: 0 }, T); return [x, z]; } catch { } } throw new Error('sem lugar para ' + t); };

// ---------- 1. desfazer e demolir ----------
test('demolir a cidade que veio pronta não vira saldo', () => {
  const S = fresh(true); S.t = T; S.tide.at = T + 9e9; advance(S, T); const r0 = { ...S.res }, antes = [S.road, S.canal].map(a => a.filter(Boolean).length); assert.ok(antes[0] > 100 && antes[1] > 40 && S.deco.length > 30);
  assert.ok(S.deco.every(d => !Object.keys(D[d.t].c).some(k => k.startsWith('i_'))), 'no servidor, nenhuma peça inicial custa peça de mochila');
  arrasa(S, T); assert.equal(S.road.filter(Boolean).length, 0); assert.ok(S.canal.filter(Boolean).length < antes[1] / 4, 'só sobra o córrego fora do terreno aberto'); assert.equal(S.deco.length, 0); assert.deepEqual(ganho(S, r0), {}, 'apagar o que não foi pago não devolve nada');
});
test('o que foi pago volta uma vez, pelo preço pago: rua nova, rua refeita no lugar da inicial e evolução de peça inicial', () => {
  const S = rica(), r0 = { ...S.res }, i0 = S.road.findIndex(Boolean), kit = [i0 % N, Math.floor(i0 / N)];
  const nova = (() => { for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) if (!G.whyRoad(S, x, z)) return [x, z]; })();
  cityAct(S, 'paint', { k: 'road', path: [nova], id: 1 }, T); assert.deepEqual(ganho(S, r0), { grub: -ROAD_COST.grub, sucata: -ROAD_COST.sucata }); cityAct(S, 'paint', { k: 'erase', path: [nova], id: 2 }, T); assert.deepEqual(ganho(S, r0), {});
  // rua inicial: apagar não rende; refeita no mesmo lugar, foi paga e devolve uma vez
  const sem = J(S); cityAct(sem, 'paint', { k: 'erase', path: [kit], id: 3 }, T); assert.equal(sem.road[i0], 0); assert.ok(Object.values(ganho(sem, r0)).every(v => v <= 0), 'rua inicial não devolve');
  cityAct(S, 'paint', { k: 'erase', path: [kit], id: 3 }, T); const r1 = { ...S.res };
  if (!G.whyRoad(S, ...kit)) { cityAct(S, 'paint', { k: 'road', path: [kit], id: 4 }, T); cityAct(S, 'paint', { k: 'erase', path: [kit], id: 5 }, T); assert.deepEqual(ganho(S, r1), {}, 'paga e devolvida: conta zerada'); cityAct(S, 'undo', {}, T); cityAct(S, 'undo', {}, T); assert.deepEqual(ganho(S, r1), {}); }
  // desfazer a borracha na rua inicial e apagar de novo continua sem render
  const U = rica(), u0 = { ...U.res }; cityAct(U, 'paint', { k: 'erase', path: [kit], id: 1 }, T); cityAct(U, 'undo', {}, T); assert.equal(U.road[i0], 1); cityAct(U, 'paint', { k: 'erase', path: [kit], id: 2 }, T); assert.ok(Object.values(ganho(U, u0)).every(v => v <= 0), 'desfazer não transforma rua inicial em rua paga');
  // peça inicial evoluída: volta só a evolução
  const E = rica(), d = E.deco.find(d => !D[d.t].farm && !PETS[d.t] && Object.keys(D[d.t].c).length && !Object.keys(D[d.t].c).some(k => k.startsWith('i_'))), e0 = { ...E.res }; cityAct(E, 'dup', { id: d.id }, T); const pago = decoUp(d.t, 1);
  assert.deepEqual(ganho(E, e0), Object.fromEntries(Object.entries(pago).map(([k, v]) => [k, -v])), 'a evolução foi cobrada'); cityAct(E, 'paint', { k: 'erase', path: [[d.x, d.z]], id: 9 }, T); assert.ok(!E.deco.some(q => q.id === d.id));
  assert.deepEqual(ganho(E, e0), {}, 'volta a evolução paga e nada do preço da peça inicial');
});
test('córrego inicial: o veneno pago em cima dele volta, o córrego em si não; córrego comprado volta inteiro', () => {
  const S = rica(); S.rank = 3; const r0 = { ...S.res }, kit = (() => { for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) if (S.canal[G.id(x, z)] === 1 && G.open(S, x, z) && !G.whyCanal(S, x, z, 2) && !G.lotDeco(S, x, z) && !S.deco.some(d => d.x === x && d.z === z)) return [x, z]; })(); assert.ok(kit, 'há córrego inicial em terreno aberto');
  cityAct(S, 'paint', { k: 'canal', v: 2, path: [kit], id: 1 }, T); assert.deepEqual(ganho(S, r0), { grub: -VENOM[2].c }, 'trocar o veneno cobra só o veneno'); cityAct(S, 'paint', { k: 'erase', path: [kit], id: 2 }, T); assert.equal(S.canal[G.id(...kit)], 0);
  assert.deepEqual(ganho(S, r0), {}, 'antes: apagar devolvia também a Sucata de um córrego que nunca foi comprado');
  // desfazer a borracha e o veneno, e repetir: a conta continua fechando
  cityAct(S, 'undo', {}, T); assert.equal(S.canal[G.id(...kit)], 2); assert.deepEqual(ganho(S, r0), { grub: -VENOM[2].c }); cityAct(S, 'undo', {}, T); assert.equal(S.canal[G.id(...kit)], 1); assert.deepEqual(ganho(S, r0), {});
  cityAct(S, 'paint', { k: 'erase', path: [kit], id: 3 }, T); assert.deepEqual(ganho(S, r0), {}, 'sem veneno pago, não volta nada');
  // comprado no mesmo lugar: agora é de quem pagou e volta inteiro, uma vez
  if (!G.whyCanal(S, ...kit, 3)) { cityAct(S, 'paint', { k: 'canal', v: 3, path: [kit], id: 4 }, T); assert.deepEqual(ganho(S, r0), Object.fromEntries(Object.entries(canalCost(3)).map(([k, v]) => [k, -v]))); cityAct(S, 'paint', { k: 'erase', path: [kit], id: 5 }, T); assert.deepEqual(ganho(S, r0), {}); cityAct(S, 'paint', { k: 'erase', path: [kit], id: 6 }, T); assert.deepEqual(ganho(S, r0), {}); }
});
test('ração do bicho: desfazer, apagar e pôr de novo não enchem o pote de graça', () => {
  const S = rica(), perto = (() => { for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) { const c = J(S); try { const d = cityAct(c, 'place', { t: 'rato', x, z, s: 0 }, T).d; if (c.b.some(b => Math.hypot(b.x - x, b.z - z) < 4) && d) return [x, z]; } catch { } } })();
  cityAct(S, 'place', { t: 'rato', x: perto[0], z: perto[1], s: 0 }, T); const id = S.deco.at(-1).id, pet = () => S.deco.find(d => d.id === id), cheio = PETS.rato.max; assert.equal(pet().f, cheio);
  const p2 = livre(S, 'pneu', perto[1] + 3); let t = T + 1000; cityAct(S, 'place', { t: 'pneu', x: p2[0], z: p2[1], s: 0 }, t); // a foto para desfazer é tirada aqui, com o pote cheio
  t += PACE.pet * 1000 * 4 + 5000; advance(S, t); const comeu = pet().f; assert.ok(comeu < cheio, 'o bicho comeu');
  cityAct(S, 'undo', {}, t); assert.equal(pet().f, comeu, 'desfazer outra coisa não devolve a ração comida');
  // apagar o bicho devolve o preço dele; o próximo rato chega com o pote como estava
  const r0 = { ...S.res }; cityAct(S, 'paint', { k: 'erase', path: [perto], id: 50 }, t); assert.ok(!pet()); assert.deepEqual(ganho(S, r0), D.rato.c); cityAct(S, 'place', { t: 'rato', x: perto[0], z: perto[1], s: 0 }, t); assert.equal(S.deco.at(-1).f, comeu, 'tirar e pôr de novo não enche o pote');
  // mesmo número de traço em duas horas diferentes: a foto antiga não ressuscita o pote cheio
  const V = rica(); cityAct(V, 'place', { t: 'rato', x: perto[0], z: perto[1], s: 0 }, T); const vid = V.deco.at(-1).id, rua = (() => { for (let z = perto[1] + 4; z < N; z++) for (let x = 0; x < N; x++) if (!G.whyRoad(V, x, z)) return [x, z]; })();
  cityAct(V, 'paint', { k: 'road', path: [rua], id: 7 }, T + 1000); let tv = T + 1000 + PACE.pet * 1000 * 4 + 5000; advance(V, tv); const f1 = V.deco.find(d => d.id === vid).f; assert.ok(f1 < cheio);
  cityAct(V, 'paint', { k: 'erase', path: [perto], id: 7 }, tv); cityAct(V, 'undo', {}, tv); assert.equal(V.deco.find(d => d.id === vid).f, f1, 'bicho que volta com o desfazer volta com o pote que tinha');
  // comida comprada continua valendo
  cityAct(V, 'feed', { id: vid }, tv); assert.equal(V.deco.find(d => d.id === vid).f, cheio);
});
test('cidade que troca de dono: o novo não desfaz nem vende de volta o que o antigo pagou', () => {
  const db = newDb(), A = { acc: '0xaaa', flies: [5], grubz: [] }, B = { acc: '0xbbb', flies: [5], grubz: [] }; openCity(db, A, T, 5); const S = db.city[5].S; S.res.grub = 5e4; S.res.sucata = 5e4;
  const cel = []; for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) if (!G.whyRoad(S, x, z)) cel.push([x, z]); const p = play(db, A, T + 10, { fly: 5, ops: [['paint', { k: 'road', path: cel.slice(0, 150), id: 1 }]] }); assert.ok(!p.err); assert.ok(5e4 - db.city[5].S.res.sucata >= 300, 'o dono antigo gastou nas ruas');
  prune(db, () => '0xbbb'); assert.equal(db.city[5].owner, null); openCity(db, B, T + 20, 5); const r0 = { ...db.city[5].S.res }; assert.equal(r0.grub, 120); assert.equal(r0.sucata, 280);
  const u = play(db, B, T + 30, { fly: 5, ops: [['undo']] }); assert.ok(u.err, 'antes: o dono novo desfazia a obra do antigo e recebia o que ele gastou'); assert.match(u.err, /Nada para desfazer/); assert.deepEqual(ganho(db.city[5].S, r0), {});
  const l = abertas(db.city[5].S), ops = []; for (let q = 0; q < 3; q++) for (let i = 0; i < l.length; i += 200) ops.push(['paint', { k: 'erase', path: l.slice(i, i + 200), id: 100 + ops.length }]); for (let i = 0; i < ops.length; i += 100) { const r = play(db, B, T + 40 + i, { fly: 5, ops: ops.slice(i, i + 100) }); assert.ok(!r.err, r.err); }
  assert.equal(db.city[5].S.road.filter(Boolean).length, 0); assert.deepEqual(ganho(db.city[5].S, r0), {}, 'demolir a cidade comprada não rende saldo');
  // o que o dono novo mesmo pagar, ele recebe de volta
  const S2 = db.city[5].S, livreRua = (() => { for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) if (!G.whyRoad(S2, x, z)) return [x, z]; })(); play(db, B, T + 900, { fly: 5, ops: [['paint', { k: 'road', path: [livreRua], id: 900 }], ['paint', { k: 'erase', path: [livreRua], id: 901 }]] }); assert.deepEqual(ganho(S2, r0), {});
  // e a peça de mochila continua sendo peça: quem herda um enfeite fabricado pode guardar de volta
  const db2 = newDb(); openCity(db2, A, T, 5); const Q = db2.city[5].S; Q.res.i_jukebox = 1; const onde = livre(Q, 'jukebox'); play(db2, A, T + 10, { fly: 5, ops: [['place', { t: 'jukebox', x: onde[0], z: onde[1], s: 0 }]] }); assert.ok(!Q.res.i_jukebox);
  prune(db2, () => '0xbbb'); openCity(db2, B, T + 20, 5); play(db2, B, T + 30, { fly: 5, ops: [['paint', { k: 'erase', path: [onde], id: 5 }]] }); assert.equal(db2.city[5].S.res.i_jukebox, 1);
});

// ---------- 3. vitória dita pelo navegador ----------
const voa = (S, k, seg, a = { stars: 1 }, t0 = T) => { cityAct(S, 'fly', { k }, t0); return cityAct(S, 'won', a, t0 + seg * 1000); };
test('voo: o tempo mínimo acompanha o prazo, sem recusar quem voa bem', () => {
  const S = rica(); for (const b of S.b) b.L = 10; S.camp = Array(59).fill(1); const f = flight('c59'), min = C.voaMin ? C.voaMin(f) : f.min; assert.ok(f.time > 400 && f.min === 12);
  cityAct(S, 'fly', { k: 'c59' }, T); assert.throws(() => cityAct(S, 'won', { stars: 3 }, T + 13000), /rápido/, 'chefe de 442 s vencido em 13 s'); assert.ok(S.fly, 'a recusa não fecha o voo'); assert.ok(cityAct(S, 'won', { stars: 1 }, T + (min + 1) * 1000).first);
  // Medido com o piloto automático (cidade nível 10, sem dano, mutações cheias): estes foram os voos mais rápidos em relação ao prazo. Nenhum pode ser recusado.
  for (const [k, s] of [['r0_7_1', 20], ['r6_8_0', 24], ['r2_7_1', 28], ['c16', 6], ['c7', 7], ['c26', 11], ['c6', 9], ['c57', 16], ['c9', 29], ['ovos', 19], ['chefe', 72]]) assert.ok((C.voaMin ? C.voaMin(flight(k)) : flight(k).min) <= s, `${k} em ${s} s é possível`);
});
test('voo repetido: depois do teto do dia não paga mais, e volta a pagar no dia seguinte', () => {
  const S = rica(), TETO = C.REPETE ?? 40; let t = T, pagos = 0, n = 0; assert.ok(TETO >= 10 && TETO <= 200);
  for (; n < TETO + 6; n++) { const r = voa(S, 'ovos', 20, { stars: 3 }, t); t += 25000; if (Object.keys(r.gain).length) pagos++; else assert.ok(r.low); } assert.equal(pagos, TETO, 'só os primeiros do dia pagam'); assert.ok(t < T + DIA / 2);
  const r0 = { ...S.res }; voa(S, 'ovos', 20, { stars: 3 }, t); assert.deepEqual(ganho(S, r0), {}); assert.ok(Object.keys(voa(S, 'ovos', 20, { stars: 3 }, T + DIA).gain).length > 0, 'dia novo');
  // missão da campanha repetida entra no mesmo teto; a primeira vez de cada missão paga sempre
  const Q = rica(); Q.rep = { d: Math.floor(T / DIA), n: TETO }; assert.ok(voa(Q, 'c0', 30).first); const q0 = { ...Q.res }; const rep = voa(Q, 'c0', 30, { stars: 1 }, T + 60000); assert.equal(rep.first, false); assert.deepEqual(ganho(Q, q0), {});
  // andar do Ralo que já pagou nesta descida (caiu e desceu de novo) também
  const R = rica(); R.camp = Array(10).fill(1); const k0 = `r0_0_0`, a = voa(R, k0, 30); assert.ok(a.gain.grub > 0); R.ralo.a = 0; R.ralo.of = null; R.rep = { d: Math.floor(T / DIA), n: TETO }; const b = voa(R, k0, 30, { stars: 1 }, T + 60000); assert.ok(!b.gain.grub, 'o mesmo andar, depois do teto, não paga de novo');
  // demonstração sem carteira (saldo de mentira): sem teto
  const M = rica(); M.antes = { grub: 1 }; M.rep = { d: Math.floor(T / DIA), n: TETO * 3 }; assert.ok(Object.keys(voa(M, 'ovos', 20).gain).length > 0);
});
test('estrela e medalha que dependem do relógio são conferidas pelo servidor', () => {
  const S = rica(), f = flight('c0'); assert.equal(voa(S, 'c0', Math.floor(f.time * .7) + 80, { stars: 3 }).gain.perola, 1); assert.equal(S.camp[0], 3, 'dentro do tempo, 3 estrelas valem');
  const L = rica(), tarde = Math.ceil(f.time * .7) + 95; assert.ok(tarde < f.time + 90); const r = voa(L, 'c0', tarde, { stars: 3 }); assert.equal(L.camp[0], 2, 'sobrou menos de 30% do prazo: a 3ª estrela não vale'); assert.ok(!r.gain.perola);
  const i = CAMP.findIndex(m => desafio(m.i) === 'rapido'), g = flight('c' + i), M = rica(); for (const b of M.b) b.L = 10; M.camp = Array(i).fill(1); assert.ok(i >= 0);
  assert.equal(voa(M, 'c' + i, Math.ceil(g.time * .4) + 95, { stars: 1, med: 1 }).des, 0, 'Relâmpago pede 60% do prazo sobrando'); assert.ok(voa(M, 'c' + i, Math.floor(g.time * .4) + 60, { stars: 1, med: 1 }, T + 36e5).des >= 1);
});
test('jogo rápido repetido sem fôlego e sem estrela nova não rende experiência nem ponto de temporada', () => {
  const db = newDb(), A = { acc: '0xjog', flies: [], grubz: [{ id: 1, no: 1 }] }; let t = T; const um = () => { act(db, A, t, 'jogo', { k: 'sumo', n: 1, id: 'G1' }); t += 20000; return act(db, A, t, 'jogou', { s: 3 }); };
  for (let i = 0; i < JFOL; i++) assert.equal(um().low, false); const xp = db.grub.G1.xp, st = db.acc['0xjog'].toca.st.jogo, grub = db.acc['0xjog'].toca.grub; assert.equal(xp, 3 * 3 * JFOL); assert.equal(st, JFOL);
  for (let i = 0; i < 30; i++) { const r = um(); assert.equal(r.low, true); assert.equal(r.v, 0); } assert.equal(db.grub.G1.xp, xp, 'sem fôlego, repetir não dá experiência'); assert.equal(db.acc['0xjog'].toca.st.jogo, st); assert.equal(db.acc['0xjog'].toca.grub, grub);
});

// ---------- 6. dado que não é texto nem número ----------
test('nome vindo do navegador tem de ser texto: lista não passa por nome válido', () => {
  const S = rica(), n0 = S.b.length, vago = (() => { for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) if (!G.whyBuilding(S, 'burger', x, z)) return [x, z]; })(); assert.ok(vago);
  assert.throws(() => cityAct(S, 'build', { t: ['burger'], x: vago[0], z: vago[1] }, T), /Prédio inválido/, 'antes: furava o limite de prédios e pagava o preço do primeiro'); assert.equal(S.b.length, n0);
  const p = livre(S, 'pneu'); for (const [op, a, m] of [['place', { t: ['pneu'], x: p[0], z: p[1], s: 0 }, /Peça inválida/], ['craft', { t: ['jukebox'] }, /Receita inválida/], ['tec', { t: [Object.keys(S.tec)[0] || 'obra'] }, /Upgrade inválido/], ['skin', { id: S.b[0].id, f: ['neon'] }, /Fachada inválida/], ['mix', { k: ['x'] }, /Mistura inválida/]]) assert.throws(() => cityAct(S, op, a, T), m, op);
  assert.ok(S.deco.every(d => typeof d.t === 'string') && S.b.every(b => typeof b.t === 'string'));
  // subsolo: a broca só vai sobre veio. Com o nome em lista, a conferência do lugar era pulada.
  const Q = rica(); Q.sub = sub.newCave(T, 77); const Cv = Q.sub; let feito = null;
  for (let z = 0; z < sub.CN && !feito; z++) for (let x = 0; x < sub.CN && !feito; x++) { if (sub.whyDig(Cv, 0, x, z, T)) continue; cityAct(Q, 'cavar', { f: 0, x, z }, T); if (sub.whyBuild(Cv, 0, 'broca', x, z) === sub.SUB.broca.onde) feito = [x, z]; else { z = -1; break; } if (Cv.n < 2) break; }
  if (feito) { assert.throws(() => cityAct(Q, 'erguer', { f: 0, k: 'broca', x: feito[0], z: feito[1] }, T), Rule); assert.throws(() => cityAct(Q, 'erguer', { f: 0, k: ['broca'], x: feito[0], z: feito[1] }, T), /Construção inválida/); assert.equal(Cv.st.length, 0); }
  else assert.throws(() => cityAct(Q, 'erguer', { f: 0, k: ['broca'], x: 0, z: 0 }, T), /Construção inválida/);
});
test('Reino: frente do Cerco, casa cavada na Toca e dados da ação conferidos antes de usar', () => {
  const db = newDb(), A = { acc: '0xa', flies: [7], grubz: [{ id: 1, no: 1 }, { id: 2, no: 2 }] }; act(db, A, T, 'swarmNew', { name: 'Zumbido' });
  assert.throws(() => act(db, A, T, 'post', { id: 'G1', place: 'cerco', ref: ['frente'] }), /Frente inválida/, 'antes: a lista ficava gravada, somava força e nunca cansava'); assert.ok(!db.grub.G1 || db.grub.G1.place !== 'cerco');
  act(db, A, T, 'post', { id: 'G1', place: 'cerco', ref: 'frente' }); assert.equal(db.grub.G1.ref, 'frente');
  for (const a of [{ f: 0, x: 1.5, z: 2 }, { f: '0', x: 1, z: 1 }, { f: 0, x: -1, z: 0 }, { f: 0, x: sub.CN, z: 0 }, { f: 0, x: [3], z: 3 }, { f: 3, x: 1, z: 1 }, {}]) assert.throws(() => act(db, A, T, 'cavar', a), /Lugar inválido/, JSON.stringify(a));
  for (const a of ['texto', 7, [1, 2], true]) assert.throws(() => act(db, A, T, 'me', a), /Dados inválidos/, JSON.stringify(a)); assert.ok(act(db, A, T, 'me', null).me); assert.ok(act(db, A, T, 'me').me);
  for (const [op, a] of [['comodo', { k: ['quarto'] }], ['buy', { t: ['x'] }], ['ajudar', { id: 'G1', k: ['roca'] }]]) assert.throws(() => act(db, A, T, op, a), Rule, op);
});
