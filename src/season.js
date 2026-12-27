// Temporada: uma por mês, de graça e igual para todos. Pontos vêm do que a pessoa já faz na cidade e na Toca.
// Os contadores (st) só crescem. A conta guarda quanto já viu de cada um e pontua a diferença, então nada precisa avisar a temporada.
import { PACE } from './pace.js';
export const DEG = 20, PASSO = 100, TETO = 150; // degraus, pontos por degrau e teto por dia: 14 dias cheios fecham a trilha
export const teto = () => PACE.id === 'demo' ? DEG * PASSO : TETO;
export const TEMAS = [{ n: 'Mês do Mofo', t: 'relogio' }, { n: 'Mês da Carniça', t: 'geladeira' }, { n: 'Mês da Ninhada', t: 'carrossel' }];
export const PTS = { dia: ['Contrato do dia', 25], camp: ['Missão da campanha', 15], ralo: ['Andar do Ralo', 10], mare: ['Criatura espantada', 15], exped: ['Expedição recebida', 8], craft: ['Peça fabricada', 8], order: ['Encomenda entregue', 5], upg: ['Prédio evoluído', 5], cerco: ['Grub enviado ao Cerco', 5], loot: ['Achado da maré', 3], peixe: ['Peixe', 3], harvest: ['Canteiro colhido', 2], collect: ['Produção coletada', 1], cava: ['Casa cavada', 1], jogo: ['Jogo vencido', 4] };
export const PTS_TOCA = { evento: ['Ajuda em evento da ilha', 8], roca: ['Ajuda na Roça Coletiva', 5], turno: ['Turno na ilha', 8], jogo: ['Jogo vencido', 4], estagio: ['Estágio', 12], bico: ['Bico', 8], treino: ['Treino', 5], peixe: ['Peixe', 3], cava: ['Casa cavada', 1] };
const mon = now => { const d = new Date(now); return d.getUTCFullYear() * 12 + d.getUTCMonth(); };
export const tema = k => TEMAS[k % TEMAS.length], fimDe = k => Date.UTC(Math.floor(k / 12), k % 12 + 1, 1);
export const premio = (i, k) => i === DEG ? { ['i_' + tema(k).t]: 1, selo: 10 } : i % 5 === 0 ? { selo: 3 + i / 5 * 2 } : { grub: 20 + 4 * i }; // i de 1 a 20
const soma = (st, P, b) => { let v = 0; for (const k in P) { v += Math.max(0, (st[k] || 0) - (b[k] || 0)) * P[k][1]; b[k] = st[k] || 0; } return v; };
// Atualiza os pontos. `fontes`: [[chave, contadores, tabela]] do que a conta tem agora. Devolve a temporada que acabou, se mudou o mês.
export function conta(a, now, fontes) {
  const k = mon(now), d = Math.floor(now / 864e5); let old = null; if (a.temp && a.temp.k !== k) old = a.temp;
  const t = old || !a.temp ? { k, pts: 0, d, dp: 0, got: 0, base: old?.base || {} } : a.temp; if (t.d !== d) { t.d = d; t.dp = 0; }
  let v = 0; for (const [f, st, P] of fontes) { if (t.base[f]) v += soma(st, P, t.base[f]); else soma(st, P, t.base[f] = {}); } // fonte nova (cidade comprada) entra do zero
  for (const f in t.base) if (!fontes.some(q => q[0] === f)) delete t.base[f];
  v = Math.min(v, Math.max(0, teto() - t.dp), DEG * PASSO - t.pts); t.dp += v; t.pts += v; a.temp = t; return old;
}
export const degrau = t => Math.min(DEG, Math.floor(t.pts / PASSO));
// Tudo o que falta receber, somado. Marca como recebido.
export function recebe(t) { const o = {}; for (let i = t.got + 1; i <= degrau(t); i++) { const r = premio(i, t.k); for (const q in r) o[q] = (o[q] || 0) + r[q]; } t.got = degrau(t); return o; }
export const tempView = t => t ? { k: t.k, pts: t.pts, dp: t.dp, got: t.got, fim: fimDe(t.k), teto: teto() } : null;
