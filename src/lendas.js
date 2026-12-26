// Peças lendárias: poucas, numeradas e na medida do jogo. Quantas existem depende de quantas pessoas jogam; o preço depende do que as cidades produzem.
// Sem sorteio, sem dinheiro e sem corrida: o preço começa no dobro, cai todo dia e sobe a cada venda.
import { B, rate } from './data.js';
import { PACE } from './pace.js';
import { bonus, hqLevel } from './grid.js';
const DAY = 864e5;
export const LENDAS = ['ambar', 'dirigivel', 'colosso', 'coracao'];  // uma por mês, em rodízio
export const POR = 25, FATIA = .1, MAX = 51, QUEDA = 20, SOBE = .1;  // 1 por mês a cada 25 jogadores; no total, 10% dos jogadores por modelo e nunca mais de 51 (10% das 510 ilhas)
export const mesDe = now => { const d = new Date(now); return d.getUTCFullYear() * 12 + d.getUTCMonth(); }, daVez = k => LENDAS[k % LENDAS.length];
const ini = k => Date.UTC(Math.floor(k / 12), k % 12, 1), fim = k => Date.UTC(Math.floor(k / 12), k % 12 + 1, 1);
export const teto = j => Math.min(MAX, Math.max(1, Math.floor(j * FATIA))), doMes = j => Math.max(1, Math.ceil(j / POR));
// Jogador ativo: conta com pelo menos uma cidade aberta nos últimos 30 dias. Várias cidades contam como uma pessoa.
export function ativos(db, now) { const s = new Set(); for (const c of Object.values(db.city)) if (c.owner && c.S?.b?.length && now - c.S.t < 30 * DAY) s.add(c.owner); return s.size; }
// $GRUBZ que a cidade produz em um dia do jogo, com os bônus de agora. No demo, um dia são 18 minutos (o mesmo k do ritmo).
export const porDia = S => S.b.filter(b => B[b.t].makes === 'grub').reduce((v, b) => v + rate(b.t, b.L) * bonus(S, b, S.t).k * 18 * PACE.k, 0);
export function base(db, now) {
  const l = Object.values(db.city).filter(c => c.owner && c.S?.road && now - c.S.t < 30 * DAY && hqLevel(c.S) >= PACE.lenda.sede).map(c => porDia(c.S)).sort((a, b) => a - b);
  return Math.max(PACE.lenda.piso, Math.round((l.length ? l[l.length >> 1] : 0) * PACE.lenda.dias / 100) * 100);
}
export const preco = (o, now) => Math.round(o.b * (2 - Math.min(1, Math.floor((now - ini(o.k)) / DAY) / QUEDA)) * (1 + SOBE * o.n) / 100) * 100;
// Situação do mês. O preço-base trava no começo; a quantidade só cresce, junto com os jogadores.
export function mes(db, now, sim) {
  const L = db.meta.l ||= { reg: {} }, k = mesDe(now); let novo = 0; if (L.m?.k !== k) { L.m = { k, b: base(db, now), q: 0, n: 0, acc: [] }; novo = 1; }
  const j = sim || ativos(db, now), t = daVez(k), q = Math.max(L.m.q, doMes(j)), r = L.reg[t] ||= []; if (q !== L.m.q || j !== L.j) { L.m.q = q; L.j = j; novo = 1; }
  return { L, o: L.m, t, r, j, novo, resta: Math.max(0, Math.min(q - L.m.n, teto(j) - r.length)) };
}
// Por que esta cidade não pode comprar agora. null: pode.
export function porque(m, acc, fly, S, p) {
  if (hqLevel(S) < PACE.lenda.sede) return `Exige Sede nível ${PACE.lenda.sede}`; if (m.resta < 1) return 'Esgotada neste mês'; if (m.o.acc.includes(acc)) return 'Você já levou a deste mês'; if (m.r.some(e => e.f === fly)) return 'Esta cidade já tem esta peça';
  return S.res.grub < p ? 'Falta $GRUBZ' : null;
}
export const lendaView = (m, now) => ({ t: m.t, j: m.j, resta: m.resta, q: m.o.q, n: m.o.n, p: preco(m.o, now), b: m.o.b, fim: fim(m.o.k), teto: teto(m.j), reg: Object.fromEntries(LENDAS.map(t => [t, (m.L.reg[t] || []).map(e => ({ f: e.f, s: e.s ? 1 : 0 }))])) });
// Demonstração: 340 jogadores inventados, com algumas peças já vendidas. A tela avisa.
export const SIM = 340;
export function simula(db, now) { if (db.meta.l) return; const L = db.meta.l = { reg: {} }, k = mesDe(now); LENDAS.forEach((t, i) => { const v = t === daVez(k) ? 3 : 8 + i * 3; L.reg[t] = Array.from({ length: v }, (_, n) => ({ f: 31 + (n * 47 + i * 113) % 620, at: now, p: 0, s: 1 })); }); mes(db, now, SIM); L.m.n = 3; }
