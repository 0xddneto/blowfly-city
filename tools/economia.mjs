// Simula a cidade no ritmo final, com as regras do servidor, para ver se sobra ou falta $GRUBZ: node tools/economia.mjs [dias]
// Perfis: leve (1 visita por dia), normal (3) e intenso (5). Mostra de onde a moeda vem, para onde vai e em que dia cada marco chega.
import { setPace, PACE } from '../src/pace.js';
import { fresh } from '../src/state.js';
import { cityAct } from '../src/city.js';
import * as G from '../src/grid.js';
import { B, TEC, TMAX, MISSIONS, upCost, tecCost, D } from '../src/data.js';
import { CAMP, whyCamp, flight } from '../src/campaign.js';
import { ROLE } from '../src/roles.js';
import { BLOW } from '../src/guide.js';
setPace('final');
const DIAS = +process.argv[2] || 90, H = 36e5, T0 = Date.UTC(2027, 0, 4, 9);
export function joga(vis, dias = DIAS) {
  let t = T0; const S = fresh(true); S.t = t; S.tide.at = t + 6e5; S.no = 12; const ent = {}, sai = {}, marco = {}, sal = [], prod = [];
  const go = (op, a, k = op) => { const g0 = S.res.grub; try { const r = cityAct(S, op, a, t), v = S.res.grub - g0; if (v > 0) ent[k] = (ent[k] || 0) + v; if (v < 0) sai[k] = (sai[k] || 0) - v; return r; } catch { S.res.grub = S.res.grub; return null; } };
  const vence = (k, tag) => { if (!go('fly', { k }, tag)) return 0; t += Math.max(flight(k).min + 2, flight(k).time * .5) * 1000; return go('won', { stars: 2 }, tag); };
  while (S.tut && S.tut.i < BLOW.length) if (!go('guia', { i: S.tut.i, skip: 1 }, 'tutorial')) break;
  for (let d = 0; d < dias; d++) {
    for (let v = 0; v < vis; v++) {
      t = T0 + d * 24 * H + Math.round(v * 14 / Math.max(1, vis - 1 || 1)) * H;
      for (const b of S.b) go('collect', { id: b.id }, 'produção'); for (const c of S.deco.filter(q => q.crop)) go('harvest', { id: c.id }); for (let i = 0; i < 9; i++) go('junk', {}, 'lixo'); while (go('claim', {}, 'guia da ilha')); while (go('tox', {}, 'toxicidade'));
      if (v < 3) { const r = ROLE[[1, 3, 0][v]].r(3); for (const k in r) { S.res[k] += r[k]; if (k === 'grub') ent.expedição = (ent.expedição || 0) + r[k]; } }
      for (let i = 0; i < 3; i++) go('order', { i }, 'encomendas');
      if (v < 3) vence(`d${Math.floor(t / 864e5)}_${v}`, 'contratos'); for (let i = 0; i < (vis > 1 ? 2 : 1); i++) { const n = S.camp.length; if (n < CAMP.length && !whyCamp(S, n, false)) vence('c' + n, 'campanha'); }
      // Gasta na ordem: obra mais barata, melhoria da ilha, terreno.
      for (const b of [...S.b].sort((x, y) => (x.t !== 'sede') - (y.t !== 'sede') || x.L - y.L)) if (!G.whyUpgrade(S, b)) go('up', { id: b.id }, 'obras'); // sem obra na fila, sobra para o resto
      const falta = S.b.filter(b => b.L < 10 && !b.up && !G.whyUpgrade(S, b)).map(b => upCost(b.t, b.L).grub).sort((a, b) => a - b)[0] || 0;
      for (const k of Object.keys(TEC).sort((a, b) => G.tec(S, a) - G.tec(S, b))) { const l = G.tec(S, k); if (l < TMAX && S.res.grub - tecCost(k, l).grub > falta * 2) go('tec', { t: k }, 'melhorias'); }
      const p = S.parcels.findIndex(q => q === 0); if (p >= 0 && S.res.grub > 90 + falta * 2) go('parcel', { i: p }, 'terrenos'); const m = S.parcels.findIndex((q, i) => q === -1 && !G.whyLand(S, i)); if (m >= 0 && S.res.grub - G.landPrice(S).grub > falta * 2) go('land', { i: m, bio: 0 }, 'terrenos');
      for (const e of S.deco) if (!e.crop && D[e.t].e && S.res.grub > 4000 + falta * 3 && (e.L || 1) < 3) go('dup', { id: e.id }, 'cosméticos');
      const hq = G.hqLevel(S); for (const n of [5, 8, 10]) if (hq >= n) marco['Sede ' + n] ??= d + 1; if (S.b.every(b => b.L === 10)) marco['Tudo 10'] ??= d + 1; if (Object.keys(TEC).every(k => G.tec(S, k) >= TMAX)) marco['Melhorias'] ??= d + 1; if (S.parcels.every(q => q === 1)) marco['25 terrenos'] ??= d + 1; if (S.camp.length === 120) marco['Campanha'] ??= d + 1;
    } sal.push(Math.round(S.res.grub)); prod.push(Math.round(Object.values(ent).reduce((a, b) => a + b, 0)));
  } return { S, ent, sai, marco, sal, prod };
}
const top = o => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${Math.round(v).toLocaleString('pt-BR')}`).join(', ');
if (process.argv[1]?.endsWith('economia.mjs')) for (const [n, v] of [['leve', 1], ['normal', 3], ['intenso', 5]]) { const r = joga(v), em = l => [7, 14, 30, 45, 60, 90].filter(d => d <= DIAS).map(d => `dia ${d}: ${l[d - 1].toLocaleString('pt-BR')}`).join(' | '); console.log(`\n== ${n} ==\nmarcos: ${Object.entries(r.marco).map(([k, d]) => `${k} no dia ${d}`).join(', ')}\nsaldo: ${em(r.sal)}\nentrou até: ${em(r.prod)}\nentra: ${top(r.ent)}\nsai: ${top(r.sai)}\noutros recursos: ${top(Object.fromEntries(Object.entries(r.S.res).filter(([k]) => !k.startsWith('i_') && k !== 'grub')))}`); }
