// Ritmo do jogo. "demo" cabe em uma apresentação; "final" é o jogo aberto ao público. O servidor escolhe (RITMO) e avisa o navegador.
const PROFILES = {
  demo: {
    id: 'demo', k: 1, eco: { prod: 1.5, moeda: 1.5, obra: 1, obraM: 1, sucata: 1, pressa: 1, tec: 1, terra: 1, enfeite: 1 }, lenda: { sede: 5, dias: 1, piso: 2000 }, obra: [6, 9, 13, 18, 25, 34, 45, 60, 80], filas: 0, crop: 1, craft: 1, over: 120, junk: 7, order: 15, swap: 20, folego: 60, acel: 0,
    turn: 120, exped: 60, vila: { ev: 300, dura: 240, cresce: 45, envio: 20 }, tide: { first: 90, every: 240, last: 100, calm: 120 }, clima: { first: 120, every: 150, last: 60 }, pet: 20, isca: 15, pick: 10, war: { every: 600, turn: 60, turns: 5 }, skip: s => Math.max(1, Math.ceil(s / 2)),
    shop: [{ id: 'refri', n: 'Refri Nuclear', d: 'Tira 15 s da obra escolhida', c: 6, cut: 15 }, { id: 'enxame', n: 'Enxame de Obra', d: 'Tira 60 s da obra escolhida', c: 20, cut: 60 }, { id: 'adubo', n: 'Adubo Radioativo', d: 'Amadurece todos os canteiros', c: 12 }, { id: 'hora', n: 'Hora Extra', d: 'Dobra a produção da cidade por 2 min', c: 25 }],
  },
  // k = 80: o estoque que enche em 6 min no demo enche em 8 h aqui, para o jogador voltar 2 ou 3 vezes por dia.
  // lenda: Sede mínima, quantos dias de produção de uma cidade mediana custa a peça lendária, e o preço mínimo (lendas.js).
  // eco: quanto a produção de recursos (prod) e de $GRUBZ (moeda) cresce por nível, e quanto obra em Sucata (sucata), nos outros recursos (obra) e em $GRUBZ (obraM), aceleração (pressa), melhoria e terreno encarecem a mais a cada passo; enfeite multiplica a melhoria de cosmético. Medido com tools/economia.mjs e tools/comeco.mjs.
  final: {
    id: 'final', k: 80, eco: { prod: 1.34, moeda: 1.22, obra: 1.32, obraM: 1.55, sucata: 1.24, pressa: 1.2, tec: 1.5, terra: 1.08, enfeite: 12 }, lenda: { sede: 8, dias: 10, piso: 20000 }, obra: [60, 300, 1200, 3600, 10800, 28800, 57600, 108000, 172800], filas: 2, crop: 100, craft: 100, over: 7200, junk: 560, order: 1500, swap: 900, folego: 7200, acel: 43200,
    turn: 28800, exped: 28800, vila: { ev: 43200, dura: 36000, cresce: 21600, envio: 14400 }, tide: { first: 600, every: 36000, last: 7200, calm: 14400 }, clima: { first: 1800, every: 18000, last: 3600 }, pet: 14400, isca: 1800, pick: 2400, war: { turn: 28800, turns: 21 }, skip: s => Math.max(1, Math.ceil(s / 120)),
    shop: [{ id: 'refri', n: 'Refri Nuclear', d: 'Tira 30 min da obra escolhida', c: 12, cut: 1800 }, { id: 'enxame', n: 'Enxame de Obra', d: 'Tira 2 h da obra escolhida', c: 50, cut: 7200 }, { id: 'adubo', n: 'Adubo Radioativo', d: 'Amadurece todos os canteiros', c: 40 }, { id: 'hora', n: 'Hora Extra', d: 'Dobra a produção da cidade por 2 h', c: 120 }],
  },
};
export const PACE = { ...PROFILES.demo };
export const FOLEGO = 5; // voos com prêmio cheio guardados
export function setPace(id) { if (!Object.hasOwn(PROFILES, id)) throw new Error('Ritmo desconhecido: ' + id); Object.assign(PACE, PROFILES[id]); }
