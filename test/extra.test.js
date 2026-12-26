import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh } from '../src/state.js';
import { cityAct, advance, Rule, light, mapHash } from '../src/city.js';
import { newDb, act } from '../src/realm.js';
import * as X from '../src/extra.js';
import * as G from '../src/grid.js';
import { PACE, setPace } from '../src/pace.js';
import { D, B, N, MISSIONS } from '../src/data.js';
const J = o => JSON.parse(JSON.stringify(o)), T = 1e12, mk = () => { const S = fresh(); S.t = T; S.tide.at = T + 9e8; S.res = { grub: 5e4, sucata: 5e4, gosma: 5e4, rango: 5e4, muta: 5e3, perola: 0 }; advance(S, T); S.clima.at = T + 9e8; return S; };
const free = (S, t) => { const o = []; for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) if (G.fitDeco(S, t, x, z).ok) o.push([x, z]); return o; }, put = (S, t, x, z, now = T) => cityAct(S, 'place', { t, x, z, s: G.fitDeco(S, t, x, z).s }, now);
test('tabelas da segunda leva apontam para coisas que existem', () => {
  for (const s of X.SETS) { assert.equal(s.p.length, 3); for (const p of s.p) assert.ok(D[p], p); } for (const k in X.PETS) assert.ok(D[k]); assert.equal(Object.keys(X.MIX).length, 6); for (const v of [1, 2, 3, 4]) assert.deepEqual(Object.values(X.FISH).filter(f => f.sea === v).map(f => f.r), [0, 1, 2]);
});
test('mistura: aparece onde dois venenos se tocam, rende mais por perto e paga uma vez', () => {
  const S = mk(), i = S.canal.findIndex(Boolean); assert.equal(X.mixes(S).length, 0); assert.throws(() => cityAct(S, 'mix', { k: '12' }, T), Rule);
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) if (S.canal[x + z * N]) S.canal[x + z * N] = z < 20 ? 1 : 2; const m = X.mixes(S); assert.ok(m.length && m.every(q => q.k === '12'));
  const Q = mk(); Q.rank = 8; const j = Q.canal.findIndex(Boolean); cityAct(Q, 'paint', { k: 'canal', v: 3, path: [[j % N, Math.floor(j / N)]], id: 1 }, T); assert.equal(X.mixes(Q)[0]?.k, '13'); assert.equal(Q.st.mix, 1);
  const b = { ...S.b[1], x: Math.floor(m[0].x), z: Math.floor(m[0].z) }; assert.ok(X.extraBonus(S, b, T, X.extras(S)).some(q => q[0].startsWith('Lodo') && q[1] > 0)); assert.equal(X.extraBonus(S, { ...b, x: 48, z: 48 }, T, X.extras(S)).length, 0);
  const g = S.res.grub; cityAct(S, 'mix', { k: '12' }, T); assert.equal(S.res.grub, g + 45); assert.throws(() => cityAct(S, 'mix', { k: '12' }, T), Rule); for (const k of ['__proto__', '99', null]) assert.throws(() => cityAct(S, 'mix', { k }, T), Rule);
});
test('conjunto precisa das três peças perto e soma Toxicidade', () => {
  const S = mk(); S.deco = []; const a = free(S, 'olho').find(a => ['planta', 'tentaculo'].every(t => free(S, t).some(p => Math.hypot(p[0] - a[0], p[1] - a[1]) <= X.SET_R))), at = (t, ok) => free(S, t).find(p => ok(Math.hypot(p[0] - a[0], p[1] - a[1])));
  put(S, 'olho', ...a); put(S, 'planta', ...at('planta', d => d <= X.SET_R)); put(S, 'tentaculo', ...at('tentaculo', d => d > 9)); assert.equal(X.sets(S).length, 0); assert.ok(!JSON.stringify(G.toxicity(S)).includes('Conjuntos'));
  const [x, z] = at('tentaculo', d => d <= X.SET_R); cityAct(S, 'move', { b: false, id: S.deco.at(-1).id, x, z, s: G.fitDeco(S, 'tentaculo', x, z).s }, T); assert.equal(X.sets(S)[0]?.s.id, 'terror'); assert.equal(S.st.set, 1); assert.ok(JSON.stringify(G.toxicity(S)).includes('Conjuntos'));
});
test('fachada muda o visual sem mexer no nível e só é paga uma vez', () => {
  const S = mk(), b = S.b[0], L = b.L, g = S.res.grub; cityAct(S, 'skin', { id: b.id, f: 'osso' }, T); assert.equal(S.res.grub, g - 120); cityAct(S, 'skin', { id: b.id, f: null }, T); cityAct(S, 'skin', { id: b.id, f: 'osso' }, T); assert.equal(S.res.grub, g - 120); assert.equal(b.L, L); assert.equal(b.f, 'osso');
  for (const f of ['x', 'constructor', undefined]) assert.throws(() => cityAct(S, 'skin', { id: b.id, f }, T), Rule); S.res.grub = 1; assert.throws(() => cityAct(S, 'skin', { id: b.id, f: 'neon' }, T), Rule); assert.ok(!b.fs.includes('neon'));
});
test('bicho recolhe, come e para com fome; no máximo três por ilha', () => {
  const S = mk(), b = S.b[1], p = free(S, 'rato').sort((a, c) => Math.hypot(a[0] - b.x, a[1] - b.z) - Math.hypot(c[0] - b.x, c[1] - b.z))[0]; put(S, 'rato', ...p); const d = S.deco.at(-1); assert.equal(d.f, 6); b.acc = 40; const k = B[b.t].makes, r0 = S.res[k];
  const ev = advance(S, T + PACE.pet * 1000 + 1); assert.ok(ev.some(e => e.k === 'pet' && e.at.includes(b.id))); assert.ok(S.res[k] >= r0 + 40); assert.equal(d.f, 5); advance(S, T + 864e5); assert.equal(d.f, 0); assert.ok(d.f >= 0);
  cityAct(S, 'feed', { id: d.id }, T + 864e5); assert.equal(d.f, 6); assert.throws(() => cityAct(S, 'feed', { id: d.id }, T + 864e5), Rule); put(S, 'sapo', ...free(S, 'sapo')[0]); put(S, 'barata', ...free(S, 'barata')[0]); assert.throws(() => put(S, 'rato', ...free(S, 'rato')[0]), Rule);
});
test('clima muda sozinho, a chuva adianta canteiros e a visita paga uma vez', () => {
  const S = mk(); S.clima = { at: T + 1000, n: 0, on: null, v: 0 }; let ev = advance(S, T + 1500); assert.ok(ev.some(e => e.c === 'chuva')); assert.ok(S.clima.on); S.clima = { at: T + 2000, n: 1, on: null, v: 0 }; advance(S, T + 2500); assert.equal(S.clima.on.k, 'nevoa'); assert.ok(S.clima.v);
  const g = S.res.grub; cityAct(S, 'visita', {}, T + 2600); assert.ok(S.res.grub > g); assert.throws(() => cityAct(S, 'visita', {}, T + 2600), Rule);
  const t = Date.now(); advance(S, T + 900 * 864e5); assert.ok(Date.now() - t < 800); assert.ok((S.clima.on?.end ?? S.clima.at) > S.t);
});
test('píer só na beira do mar, pesca gasta isca, e o álbum paga uma vez', () => {
  const S = mk(); assert.throws(() => cityAct(S, 'cast', {}, T), Rule); const f = free(S, 'pier'); assert.ok(f.length > 10); assert.ok(free(S, 'olho').some(([x, z]) => !f.some(p => p[0] === x && p[1] === z))); put(S, 'pier', ...f[0]); assert.throws(() => cityAct(S, 'reel', { q: 3 }, T), Rule);
  let now = T, n = 0; for (let i = 0; i < 6; i++) { cityAct(S, 'cast', {}, now); const r = cityAct(S, 'reel', { q: 3 }, now += 100); if (r.k) { n++; assert.equal(X.FISH[r.k].sea, S.sea); } } assert.ok(n === 6); assert.throws(() => cityAct(S, 'cast', {}, now), Rule); now += PACE.isca * 1000 + 5; cityAct(S, 'cast', {}, now); for (const q of [4, -1, 1.5, '3']) assert.throws(() => cityAct(S, 'reel', { q }, now), Rule); assert.ok(cityAct(S, 'reel', { q: 0 }, now).lost);
  S.pesca.pr = []; S.pesca.al = {}; assert.throws(() => cityAct(S, 'album', { v: 1 }, now), Rule); for (const k in X.FISH) S.pesca.al[k] = 1; cityAct(S, 'album', { v: 1 }, now); assert.throws(() => cityAct(S, 'album', { v: 1 }, now), Rule);
});
test('letreiro só aceita frases da lista, e visitante vê a frase', () => {
  const S = mk(); put(S, 'letreiro', ...free(S, 'letreiro')[0]); const d = S.deco.at(-1), h = mapHash(S); cityAct(S, 'sign', { id: d.id, a: 2, b: 3 }, T); assert.equal(X.letra(d), 'AQUI TEM GOSMA FRESCA'); assert.notEqual(mapHash(S), h); for (const a of ['<b>', 99, -1]) assert.throws(() => cityAct(S, 'sign', { id: d.id, a, b: 0 }, T), Rule);
});
test('comprar terreno que tira o mar do píer devolve o píer', () => {
  const S = mk(); for (let i = 0; i < 25; i++) { if (G.whyLand(S, i)) continue; const Q = J(S); for (const [x, z] of free(S, 'pier')) { const P = J(S); put(P, 'pier', x, z); const g = P.res.sucata; cityAct(P, 'land', { i, bio: 0 }, T); if (!P.deco.some(d => d.t === 'pier')) { assert.ok(P.res.sucata >= g - 1e4); return; } } } assert.fail('nenhum caso encontrado');
});
test('Toca: pesca paga $GRUBZ da Toca, com o mar do dia e sem repetir o puxão', () => {
  const db = newDb(), A = { acc: '0xg', flies: [], grubz: [{ id: 601, no: 601 }] }, t0 = Date.UTC(2027, 0, 5); let r = act(db, A, t0, 'me'); const g = r.me.toca.grub; assert.throws(() => act(db, A, t0, 'pescar', { q: 3 }), Rule); act(db, A, t0, 'pescar', {}); r = act(db, A, t0 + 2000, 'pescar', { q: 3 }); assert.ok(r.peixe > 0); assert.equal(r.me.toca.grub, g + r.peixe); assert.equal(X.FISH[r.k].sea, X.tocaSea(t0)); assert.throws(() => act(db, A, t0 + 2000, 'pescar', { q: 3 }), Rule); for (const q of [9, 'a', null]) { act(db, A, t0 + 3000, 'pescar', {}); assert.throws(() => act(db, A, t0 + 3000, 'pescar', { q }), Rule); } assert.throws(() => act(db, A, t0, 'album', { v: 1 }), Rule);
});
test('cidade salva antes desta versão continua abrindo', () => { const S = mk(); for (const k of ['clima', 'pesca', 'mix']) delete S[k]; for (const b of S.b) { delete b.f; delete b.fs; } advance(S, T + 1000); assert.ok(S.clima && S.pesca && S.mix); light(S); G.bonus(S, S.b[0], T); assert.equal(MISSIONS.length, 31); });
test('ritmo de lançamento: clima, bicho e isca andam no relógio longo', () => {
  setPace('final'); try { const S = mk(); S.clima = X.newClima(T); { const b = S.b[1]; put(S, 'rato', ...free(S, 'rato').sort((p, q) => Math.hypot(p[0] - b.x, p[1] - b.z) - Math.hypot(q[0] - b.x, q[1] - b.z))[0]); } const d = S.deco.at(-1); assert.ok(d.pt - T >= 36e5); S.pesca.n = 0; S.pesca.at = T; const ev = advance(S, T + 864e5); assert.ok(ev.filter(e => e.k === 'clima').length <= 1); assert.ok((S.clima.on?.end ?? S.clima.at) > S.t); assert.equal(S.pesca.n, 6); assert.ok(d.f >= 0 && d.f < 6); const t = Date.now(); advance(S, T + 400 * 864e5); assert.ok(Date.now() - t < 800); } finally { setPace('demo'); }
});
