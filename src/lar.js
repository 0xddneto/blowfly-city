// Lar: o que comprar na Toca além dos cômodos. Enfeites (uma vez cada), Festa (de tempos em tempos) e o Monumento, que nunca acaba.
import { PACE } from './pace.js';
import { D } from './data.js';
import { fitDeco } from './grid.js';
// Lugar de cada enfeite no terreno: [x, z, lado]. O preço cresce para sempre haver um próximo objetivo.
export const ENFEITES = {
  vagalume: { c: 150, p: [25, 24, 0, 1] }, neon: { c: 200, p: [23, 24, 0, -1] }, sino: { c: 350, p: [20, 25, 0, 1] }, espantalho: { c: 500, p: [29, 26, 0, 1] },
  outdoor: { c: 700, p: [20, 20, 0, 1] }, caixadagua: { c: 900, p: [28, 20, 0, 1] }, bonde: { c: 1200, p: [28, 24, 0, 1] }, costela: { c: 1600, p: [24, 23, 1, 0] },
  aquario: { c: 2200, p: [23, 25, 0, 1] }, letreiro: { c: 3000, p: [26, 20, 0, 1] }, balao: { c: 4000, p: [27, 29, 0, 1] }, montanha: { c: 6000, p: [25, 29, 0, 1] },
};
// Festa: experiência para quem está de folga e Selos, que crescem com os enfeites. Custa mais do que os Selos valem no Mercado.
export const FESTA_XP = 15, festaCada = () => PACE.id === 'demo' ? 3e5 : 864e5, festaCost = n => 60 + 40 * n, festaSelos = t => 1 + Math.floor((t.enf?.length || 0) / 4), festaFalta = (t, now) => Math.max(0, (t.festa || 0) + festaCada() - now);
// Monumento: sem nível máximo. O verme muda de tamanho nos níveis de ETAPA.
export const ETAPA = [1, 3, 6, 10, 15], TITULO = ['Verme de barro', 'Verme de lata', 'Verme de osso', 'Verme de ouro', 'Verme divino'];
export const monuCost = l => Math.round(800 * 1.25 ** l / 50) * 50, etapa = l => ETAPA.filter(e => l >= e).length;
// As cinco etapas existem como peça só para desenhar. Ficam fora das listas do jogo: não se compram, vendem nem ganham na cidade.
ETAPA.forEach((_, i) => Object.defineProperty(D, 'monu' + (i + 1), { value: { n: 'Monumento ao Verme', fit: 'lote', phys: 'mola', e: 0, c: { ['i_monu' + (i + 1)]: 1 }, boss: 1, rank: 0 }, enumerable: false }));
export function poe(S, t) {
  const bota = (id, k, [x, z, a, b]) => { const livre = (x, z) => !S.deco.some(d => d.x === x && d.z === z); let f = livre(x, z) && fitDeco(S, k, x, z, a, b); if (!f?.ok) for (let j = 29; j > 19 && !f?.ok; j--) for (let i = 20; i < 30 && !f?.ok; i++) if (livre(i, j)) { f = fitDeco(S, k, i, j, a, b); if (f.ok) [x, z] = [i, j]; } if (f?.ok) S.deco.push({ id, t: k, x, z, s: f.s }); };
  const l = t?.monu || 0, ks = Object.keys(ENFEITES); if (l) bota(320 + etapa(l), 'monu' + etapa(l), [22, 27, 0, 1]); ks.forEach((k, i) => { if (t?.enf?.includes(k)) bota(300 + i, k, ENFEITES[k].p); }); return S;
}
