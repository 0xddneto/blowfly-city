// Ajuste de preços e tempos sem publicar versão nova. O servidor lê valores.json, aplica aqui e manda a mesma tabela ao navegador.
// Cada linha é um caminho e um número: { "pecas.fonte.c.grub": 25 }. Só vale número que já existe, e no máximo 10 vezes maior ou menor.
import { B, D, CROPS, TEC } from './data.js';
import { SKINS } from './extra.js';
import { SELOS } from './roles.js';
import { PACE } from './pace.js';
const RAIZ = { predios: B, pecas: D, canteiros: CROPS, melhorias: TEC, fachadas: SKINS, selos: SELOS, ritmo: PACE };
const PODE = { predios: /^\w+\.(rate|cost\.\w+)$/, pecas: /^\w+\.(e|c\.(grub|sucata|gosma|rango|muta|perola)|craft\.\w+)$/, canteiros: /^\w+\.(s|y\.\w+)$/, melhorias: /^\w+\.c$/, fachadas: /^\w+\.c\.\w+$/, selos: /^\w+$/, ritmo: /^(obra\.\d|over|order|swap|folego|acel|turn|exped|pet|isca|pick|junk|craft|crop|shop\.\d\.(c|cut)|tide\.(every|last|calm)|clima\.(every|last))$/ };
const TEMPO = new Set(['ritmo', 'canteiros']); let feito = [], atual = null;
export const ajustes = () => atual;
export function ajusta(t) { // devolve os caminhos recusados
  for (const [o, k, v] of feito.reverse()) o[k] = v; feito = []; atual = null; const ruim = [], ok = {};
  for (const [c, v] of Object.entries(t && typeof t === 'object' ? t : {})) {
    const p = c.split('.'), r = p.shift(), k = p.at(-1); let o = Object.hasOwn(RAIZ, r) && PODE[r].test(p.join('.')) ? RAIZ[r] : null; for (const q of p.slice(0, -1)) o = o && Object.hasOwn(o, q) ? o[q] : null; const v0 = o && Object.hasOwn(o, k) ? o[k] : null;
    if (typeof v0 !== 'number' || !Number.isFinite(v) || v0 <= 0 || v < v0 / 10 || v > v0 * 10 || !(TEMPO.has(r) || k === 'rate' || Number.isInteger(v))) { ruim.push(c); continue; } feito.push([o, k, v0]); o[k] = v; ok[c] = v;
  } if (feito.length) atual = ok; return ruim;
}
