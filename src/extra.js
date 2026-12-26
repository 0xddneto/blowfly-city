// Segunda leva da ilha: misturas de veneno, conjuntos, fachadas, bichos, clima e pesca. Tabelas e regras puras.
import { N, B, D, VENOM } from './data.js';
import { PACE } from './pace.js';
import { rng } from './state.js';
const near = (x, z, b, r) => Math.hypot(x - b.x - B[b.t].size / 2, z - b.z - B[b.t].size / 2) <= r + B[b.t].size / 2;

// ---- Misturas: onde dois córregos de venenos diferentes se tocam nasce um quinto veneno ----
export const MIX = {
  12: { n: 'Lodo Elétrico', hex: '#5affd0', res: 'muta', d: 'Estala quando alguém passa.' }, 13: { n: 'Azedume', hex: '#d8ff2a', res: 'gosma', d: 'Cheira a limão que nunca foi limão.' },
  14: { n: 'Suco de Neon', hex: '#ff9ae0', res: 'rango', d: 'O Burger jura que é só corante.' }, 23: { n: 'Ferrugem Líquida', hex: '#ff5a3a', res: 'sucata', d: 'Come metal e devolve em dobro.' },
  24: { n: 'Sonho Ruim', hex: '#8a5aff', res: 'grub', d: 'Quem dorme perto acorda rico.' }, 34: { n: 'Lava Doce', hex: '#ffd04a', res: 'grub', d: 'Grossa, quente e muito vendida.' },
};
export const MIX_K = .1, MIX_RES = .15, MIX_R = 2.5, mixPay = n => ({ grub: 30 + 15 * n, muta: 3 });
export function mixes(S) {
  const o = [], c = S.canal; for (let i = 0; i < N * N; i++) if (c[i]) { const x = i % N, z = i / N | 0; for (const [a, b] of [[1, 0], [0, 1]]) { if (x + a >= N || z + b >= N) continue; const v = c[i + a + b * N]; if (v && v !== c[i]) o.push({ x: x + .5 + a / 2, z: z + .5 + b / 2, k: '' + Math.min(v, c[i]) + Math.max(v, c[i]) }); } } return o;
}
// ---- Conjuntos: três peças do mesmo tema, a até 5 tiles da primeira ----
export const SETS = [
  { id: 'terror', n: 'Rua do Terror', p: ['olho', 'planta', 'tentaculo'], res: 'muta', hex: '#c04aff' }, { id: 'baile', n: 'Baile do Esgoto', p: ['jukebox', 'neon', 'semaforo'], res: 'grub', hex: '#ff4ac0' },
  { id: 'banho', n: 'Banho Tóxico', p: ['fonte', 'privada', 'hidrante'], res: 'gosma', hex: '#8dff12' }, { id: 'desmanche', n: 'Desmanche Chique', p: ['carcaca', 'outdoor', 'pneu'], res: 'sucata', hex: '#ff8a2a' },
  { id: 'parque', n: 'Parquinho Podre', p: ['montanha', 'balao', 'pato'], res: 'rango', hex: '#ffd04a' }, { id: 'roca', n: 'Roça do Fim do Mundo', p: ['espantalho', 'canteiro', 'vagalume'], res: 'rango', hex: '#d8ff5a' },
  { id: 'fundo', n: 'Fundo do Mar', p: ['aquario', 'concha', 'ancora'], res: 'grub', hex: '#35e0d0' }, { id: 'praca', n: 'Praça do Trono', p: ['trono', 'chefao', 'portal'], res: 'grub', hex: '#ffc04a' },
];
export const SET_K = .15, SET_R = 5, SET_AREA = 8, SET_TOX = 25;
export function sets(S) {
  const by = {}; for (const d of S.deco) (by[d.t] ||= []).push(d); const o = [];
  for (const s of SETS) { if (!s.p.every(t => by[t])) continue; for (const a of by[s.p[0]]) { const g = [a]; for (const t of s.p.slice(1)) { const q = by[t].find(d => Math.hypot(d.x - a.x, d.z - a.z) <= SET_R); if (!q) break; g.push(q); } if (g.length === 3) { o.push({ s, ids: g.map(d => d.id), x: g.reduce((v, d) => v + d.x + .5, 0) / 3, z: g.reduce((v, d) => v + d.z + .5, 0) / 3 }); break; } } } return o;
}
export const extras = S => ({ mix: mixes(S), sets: sets(S) });
// Entradas para a conta aberta da produção.
export function extraBonus(S, b, now, ex) {
  const o = [], mk = B[b.t].makes, ms = ex.mix.filter(m => near(m.x, m.z, b, MIX_R)); if (ms.length) { const m = ms.find(m => MIX[m.k].res === mk) || ms[0]; o.push([MIX[m.k].n + ' por perto', MIX_K + (MIX[m.k].res === mk ? MIX_RES : 0)]); }
  for (const e of ex.sets) if (e.s.res === mk && near(e.x, e.z, b, SET_AREA)) o.push(['Conjunto: ' + e.s.n, SET_K]);
  const w = S.clima?.on; if (w && now < w.end && CLIMA[w.k].res === mk) o.push([CLIMA[w.k].n, CLIMA_K]); return o;
}
// ---- Fachadas: tema novo sem perder o nível ----
export const SKINS = {
  osso: { n: 'Ossário', c: { grub: 120, sucata: 150 }, col: '#efe0c0', col2: '#b89a80' }, doce: { n: 'Doceria Podre', c: { grub: 140, rango: 200 }, col: '#ff7ac0', col2: '#5ad8c8' },
  neon: { n: 'Noturno', c: { grub: 220, muta: 6 }, col: '#3a2a78', col2: '#1f4a8a' }, ouro: { n: 'Luxo do Lixo', c: { grub: 400, perola: 2 }, col: '#ffc03a', col2: '#8a2a4a' },
  lenda: { n: 'Trono da Lenda', c: {}, col: '#5a2aa8', col2: '#c8921e' }, // só a Sede dos BlowFly com o trait Special
};
export const SKIN_E = 12; // Estilo de cada fachada em uso
// ---- Bichos: a casinha é um cosmético, e o bicho recolhe produção em volta ----
export const PETS = { rato: { n: 'Rato', r: 8, max: 6, k: 1 }, barata: { n: 'Barata', r: 6, max: 10, k: 1 }, sapo: { n: 'Sapo', r: 6, max: 6, k: 1.15 } };
export const PET_MAX = 3, petFood = (S, L) => ({ rango: 20 * L }), petR = d => PETS[d.t].r + (d.L || 1) - 1;
export const petHas = (S, d) => S.b.some(b => near(d.x + .5, d.z + .5, b, petR(d)));
export function petRun(S, d, now) { // uma ronda: gasta uma ração e leva o que houver
  d.pt = now + PACE.pet * 1000; const p = PETS[d.t], g = {}, at = []; for (const b of S.b) if (!b.up && near(d.x + .5, d.z + .5, b, petR(d))) { const v = Math.floor(b.acc); if (v < 1) continue; b.acc -= v; const k = B[b.t].makes; g[k] = (g[k] || 0) + Math.floor(v * p.k); at.push(b.id); }
  if (!at.length) return null; d.f--; for (const k in g) S.res[k] = (S.res[k] || 0) + g[k]; return { gain: g, at };
}
// ---- Clima ----
export const CLIMA = {
  chuva: { n: 'Chuva ácida', res: 'gosma', hex: '#a6ff3a', d: 'Canteiros pulam 40% do tempo e o córrego enche de lixo.' },
  nevoa: { n: 'Névoa rosa', res: 'rango', hex: '#ff8ad0', d: 'Atrai uma Larva Dourada. Toque nela antes que o tempo mude.' },
  vento: { n: 'Vento de ferrugem', res: 'sucata', hex: '#ff9a4a', d: 'Tudo o que é pendurado balança, e sobra Sucata no ar.' },
};
export const CLIMA_K = .2, newClima = now => ({ at: now + PACE.clima.first * 1000, n: 0, on: null, v: 0 }), climaKind = n => ['chuva', 'nevoa', 'vento'][(n + Math.floor(n / 3)) % 3];
export function climaStep(S, now) {
  const c = S.clima; if (c.on && now >= c.on.end) { c.on = null; c.at = now + PACE.clima.every * 1000; return { k: 'limpo' }; } if (c.on || now < c.at) return null;
  const k = climaKind(c.n++); c.on = { k, end: now + PACE.clima.last * 1000 }; c.v = k === 'nevoa' ? c.n : 0; return { k: 'clima', c: k };
}
export function climaSkip(S, now) { const c = S.clima, L = PACE.clima.last * 1000; if (c.on || c.at + L > now) return; if (PACE.id === 'demo') { c.at = now + 15000; return; } const p = L + PACE.clima.every * 1000, n = Math.ceil((now - c.at - L + 1) / p); c.at += n * p; c.n += n; }
export const visitaPay = L => ({ grub: 15 + 6 * L, muta: 2 });
// ---- Pesca: a mesma regra serve à cidade e à Toca. P é o estojo de quem pesca ----
export const FISH = {
  bagre: { n: 'Bagre de Bota', sea: 1, r: 0, col: '#6a9a3a' }, girino: { n: 'Girinão', sea: 1, r: 1, col: '#8dff12' }, jacare: { n: 'Jacaré de Bolso', sea: 1, r: 2, col: '#3aa04a' },
  lula: { n: 'Lula de Garagem', sea: 2, r: 0, col: '#9a5ae0' }, enguia: { n: 'Enguia de Tomada', sea: 2, r: 1, col: '#5a4aff' }, polvo: { n: 'Polvo Sindicalista', sea: 2, r: 2, col: '#d04ae0' },
  lata: { n: 'Sardinha com Lata', sea: 3, r: 0, col: '#c8a070' }, baiacu: { n: 'Baiacu Azedo', sea: 3, r: 1, col: '#ffb02a' }, serra: { n: 'Peixe-Serrote', sea: 3, r: 2, col: '#ff6a2a' },
  camarao: { n: 'Camarão Rosa-Choque', sea: 4, r: 0, col: '#ff8ab8' }, agua: { n: 'Água-Morta', sea: 4, r: 1, col: '#ff5ae0' }, sereia: { n: 'Sereio', sea: 4, r: 2, col: '#ff3da0' },
  chefe: { n: 'Tubarão Dedetizado', sea: 0, r: 3, col: '#ffe02a' },
};
export const RAR = ['Comum', 'Raro', 'Lendário', 'De maré alta'], ISCAS = 6;
export const newPesca = now => ({ n: ISCAS, at: now, c: 0, al: {}, pr: [], on: null });
export const iscas = (P, now) => { const ms = PACE.isca * 1000; if (P.n >= ISCAS) { P.at = now; return P.n; } const k = Math.floor((now - P.at) / ms); if (k > 0) { P.n = Math.min(ISCAS, P.n + k); P.at = P.n >= ISCAS ? now : P.at + k * ms; } return P.n; };
export function castP(P, now, sea, high) { if (iscas(P, now) < 1) return 'Acabou a isca. Ela volta com o tempo'; P.n--; const r = rng(++P.c * 9973 + sea * 31)(), l = Object.keys(FISH).filter(k => FISH[k].sea === sea); P.on = { k: high && r > .8 ? 'chefe' : l[r < .6 ? 0 : r < .9 ? 1 : 2], at: now }; return null; }
// q: quantas vezes o jogador acertou o puxão (0 a 3). Com 0 o peixe foge; lendário pede 2.
export function reelP(P, now, q) { const o = P.on; P.on = null; if (!o || now - o.at > 12e4 || q < [1, 1, 2, 2][FISH[o.k].r]) return null; const first = !P.al[o.k]; P.al[o.k] = (P.al[o.k] || 0) + 1; return { k: o.k, first }; }
export const trio = (P, v) => Object.keys(FISH).filter(k => FISH[k].sea === v).every(k => P.al[k]);
export function fishPay(k, L, first, q) { const f = FISH[k], g = f.r === 0 ? { [VENOM[f.sea].res]: VENOM[f.sea].res === 'muta' ? 1 + Math.floor(L / 2) : VENOM[f.sea].res === 'grub' ? 3 + L : 15 * L } : f.r === 1 ? { grub: 8 + 2 * L, rango: 10 * L } : f.r === 2 ? { grub: 20 + 4 * L, perola: 1 } : { grub: 40 + 6 * L, perola: 2 }; if (q === 3) g.grub = (g.grub || 0) + 2; if (first) g.grub = (g.grub || 0) + 15; return g; }
export const fishToca = (k, first, q) => [4, 10, 25, 40][FISH[k].r] + (first ? 10 : 0) + (q === 3 ? 1 : 0), TRIO = { grub: 120, perola: 2 }, TRIO_TOCA = 80, tocaSea = now => Math.floor(now / 864e5) % 4 + 1;
// ---- Letreiro: frases montadas de uma lista, porque visitantes leem ----
export const LETRA = [['BEM-VINDO', 'CUIDADO', 'AQUI TEM', 'SÓ ENTRA', 'VIVA', 'PROIBIDO', 'VENDE-SE', 'REINO DO'], ['CHORUME', 'FEDOR', 'MOSCA BRAVA', 'GOSMA FRESCA', 'RANÇO', 'BANHO', 'LARVA FELIZ', 'ESGOTO', 'CHEFÃO', 'PERFUME']];
export const letra = d => LETRA[0][d.tx?.[0] ?? 0] + ' ' + LETRA[1][d.tx?.[1] ?? 0];
