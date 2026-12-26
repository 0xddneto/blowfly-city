// O que cada ofício faz, sozinho e em grupo. Raridade é só visual: ofício e nível decidem.
export const TURNS = 5, CAP = 5, SWARM = 10, EXPED_MAX = 3, LARVA_MAX = 3, INTERNS = 3, GIFTS = 5; // tempos em pace.js
export const level = (xp, larva) => Math.min(larva ? LARVA_MAX : 10, Math.floor((1 + Math.sqrt(1 + 8 * xp / 20)) / 2));
export const nextXp = l => 10 * l * (l + 1);
export const ROLE = [
  { work: ['ferro', 'burger'], es: 'Prêmio do voo +25%', ex: 'Ferro-velho clandestino', r: l => ({ sucata: 60 + 20 * l }) },
  { work: ['arena'], es: 'Dano +25%', ex: 'Assalto ao caminhão-pipa', r: l => ({ grub: 25 + 6 * l }) },
  { work: ['sede', 'mall'], es: 'Dano recebido −25%', ex: 'Escolta de carga', r: l => ({ rango: 60 + 20 * l }) },
  { work: ['hospital', 'cortico'], es: 'Recupera 1 de vida por segundo', ex: 'Coleta de amostras', r: l => ({ muta: 2 + l }) },
  { work: ['destila', 'lab'], es: 'Tempo +20 s', ex: 'Desentupir a refinaria', r: l => ({ gosma: 60 + 20 * l }) },
  { work: ['college'], es: 'Voa 15% mais rápido', ex: 'Mapa da costa', r: () => ({ perola: 1 }) },
];
export const FRONT = {
  frente: { n: 'Linha de frente', j: [1, 2], b: 'arena', d: 'Causa o dano. Aqui os Grubz se cansam.' },
  sabotagem: { n: 'Sabotagem', j: [4, 5], b: 'college', d: 'Abre a guarda: até +60% de dano.' },
  suprimento: { n: 'Suprimento', j: [0], b: 'burger', d: 'Mantém o ritmo: até +60% de dano.' },
  enfermaria: { n: 'Enfermaria', j: [3], b: 'hospital', d: 'Evita que a frente descanse um turno.' },
};
// ---- Guerra Geral: uma por mês, enxame contra enxame ----
// 7 territórios. Seis rendem mais para um ofício; o Centro vale o dobro e aceita todos.
export const TERR = [
  { n: 'Fábrica de Sabão', job: 0, v: 1, x: 0, y: -1 }, { n: 'Quartel Inimigo', job: 1, v: 1, x: 1, y: -1 }, { n: 'Farol Quebrado', job: 2, v: 1, x: 1, y: 0 },
  { n: 'Lazareto', job: 3, v: 1, x: 0, y: 1 }, { n: 'Comporta Velha', job: 4, v: 1, x: -1, y: 1 }, { n: 'Mercado Secreto', job: 5, v: 1, x: -1, y: 0 }, { n: 'Ralo Central', job: null, v: 2, x: 0, y: 0 },
];
export const WCAP = 5, WPT = 100, warPower = (job, lv, t) => (1 + .15 * (lv - 1)) * (TERR[t].job === job ? 1.5 : 1), WRANK = [40, 25, 15];
export const SELOS = { estandarte: 25, colmeia: 60, trofeu: 120 };
export const power = (job, lv, f) => (1 + .08 * (lv - 1)) * (FRONT[f].j.includes(job) ? 1.5 : 1);
// Metade da força na frente e o resto bem dividido vence quem joga todo mundo na frente: sem enfermaria, metade cansa.
export function strike(p) { const q = k => p.frente ? Math.min(1, 2 * p[k] / p.frente) : 0; return { dmg: p.frente * (1 + .6 * q('sabotagem')) * (1 + .6 * q('suprimento')), tired: .5 * (1 - q('enfermaria')) }; }
