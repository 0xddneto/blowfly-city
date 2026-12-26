import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh } from '../src/state.js';
import { advance, cityAct, Rule } from '../src/city.js';
import { CAMP, CHAPTERS, ACT, PART, campPay, desafio, desPay, DES, flight, whyCamp } from '../src/campaign.js';
import { GOLPES, NOVOS, rota } from '../src/fly2.js';
import { D } from '../src/data.js';
import { readFileSync } from 'node:fs';
const T = Date.UTC(2027, 0, 5), mk = () => { const S = fresh(); S.t = T; S.no = 12; advance(S, T); return S; };
test('parte 2: atos e golpes existem, chefes têm prêmio próprio e as falas cabem nos três idiomas', () => {
  const old = ['tudo', 'leque', 'rajada', 'anel', 'teleguiado']; for (const c of CHAPTERS) { assert.ok(D[c.prize].boss); for (const a of c.atk.split('+')) assert.ok(GOLPES[a] || old.includes(a), a); } assert.equal(new Set(CHAPTERS.map(c => c.prize)).size, 12);
  for (const m of CAMP) for (const a of m.acts) assert.ok(ACT[a.k], a.k); for (const k in NOVOS) assert.ok(CAMP.filter(m => m.acts.some(a => a.k === k)).length >= 7, k);
  for (const l of ['en', 'es']) { const X = JSON.parse(readFileSync(new URL(`../lang/${l}.json`, import.meta.url))); for (const c of CHAPTERS.slice(6)) for (const m of c.m) for (const s of [m[3], m[4]]) { assert.ok(X[s], s); const w = t => t.split('|').map(q => q.split(' ')[0]).join(); assert.equal(w(X[s]), w(s)); for (const q of X[s].split('|')) assert.ok(q.replace(/^\S+ /, '').length <= 130, q); } }
});
test('prêmio da campanha sobe sempre, mas sem estourar a economia', () => { for (let i = PART; i < 119; i++) if (i % 10 < 8) assert.ok(campPay(i + 1).grub >= campPay(i).grub); assert.ok(campPay(119).grub < campPay(59).grub * 2); });
test('missão 61 pede a 60, e o Pesadelo só vai até onde a campanha normal chegou', () => {
  const S = mk(); S.b.find(b => b.t === 'sede').L = 10; S.camp = Array(59).fill(1); assert.ok(whyCamp(S, 60)); S.camp.push(1); assert.equal(whyCamp(S, 60), null); assert.equal(flight('c119').camp, 119); assert.equal(flight('c120'), null); S.pes = Array(60).fill(1); assert.match(whyCamp(S, 60, true), /normal/); S.camp.push(1); assert.equal(whyCamp(S, 60, true), null);
});
test('desafio: paga uma vez, não vale no Pesadelo, e os dez do capítulo dão pérolas', () => {
  const S = mk(); let t = T; const go = (k, med) => { cityAct(S, 'fly', { k }, t); t += 60000; return cityAct(S, 'won', { stars: 1, med }, t); }; assert.equal(go('c0').des, 0); const a = S.res.muta || 0; let r = go('c0', 1); assert.equal(r.des, 1); assert.ok(S.res.muta >= a + desPay(0).muta); assert.equal(go('c0', 1).des, 0); for (let i = 1; i < 9; i++) assert.equal(go('c' + i, 1).des, 1); const p = S.res.perola || 0; r = go('c9', 1); assert.equal(r.des, 2); assert.equal(S.res.perola, p + 3);
  S.camp = Array(60).fill(1); assert.equal(go('p0', 1).des, 0); assert.equal(go('ovos', 1).des, 0); for (const m of CAMP) assert.ok(DES[desafio(m.i)]); assert.equal(flight('p3').des, undefined);
});
test('comboio: a rota segue por ruas vizinhas e tem uma parada por trecho', () => {
  const S = mk(), N = Math.sqrt(S.road.length), R = S.road.flatMap((v, i) => v ? [[i % N, i / N | 0]] : []); for (let s = 1; s < 60; s++) { let q = s; const r = rota(R, 3, () => (q = q * 16807 % 2147483647) / 2147483647); assert.equal(r.stop.length, 3); r.pts.forEach((p, i) => i && assert.equal(Math.abs(p[0] - r.pts[i - 1][0]) + Math.abs(p[1] - r.pts[i - 1][1]), 1)); } assert.equal(rota([], 3), null);
});
