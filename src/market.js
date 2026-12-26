// Mercado: peças de Oficina e do Cerco trocadas entre donos, só em $GRUBZ. Três preços fixos por peça, para ninguém pagar absurdo nem esconder repasse de saldo.
import { D } from './data.js';
import { SELOS } from './roles.js';
import { PACE } from './pace.js';
const VAL = { grub: 1, sucata: .4, gosma: .5, rango: .42, muta: 4, perola: 15 }, SELO_V = 6;
export const TAXA = .1, ANUNCIOS = 5, COMPRAS = 5, FAIXA = [.75, 1, 1.5], FN = ['Barato', 'Justo', 'Caro'];
export const vende = t => typeof t === 'string' && Object.hasOwn(D, t) && !!(D[t].craft || Object.hasOwn(SELOS, t)); // troféus, prêmios de guerra e peças de temporada não se vendem
export const valor = t => Object.hasOwn(SELOS, t) ? SELOS[t] * SELO_V : Object.entries(D[t].craft).reduce((v, [k, n]) => v + VAL[k] * n, 0);
export const preco = (t, f) => Math.round(valor(t) * FAIXA[f] / 5) * 5, liquido = p => Math.floor(p * (1 - TAXA));
export const prazo = () => PACE.id === 'demo' ? 6e5 : 7 * 864e5;
