// Partitura da trilha. Cada compasso tem 16 passos: '.' continua ou descansa, '+' junta notas. Tom de dó menor, para casar com os efeitos do jogo.
const L = (...l) => l.map(x => x && x.trim().split(/\s+/)), R = s => s.replace(/\|/g, '').split('');
const Cm = [36, 3], Fm = [41, 3], Gm = [43, 3], Ab = [44, 4], Eb = [39, 4], Bb = [46, 4], G = [43, 4]; // baixo e terça
const riff = { 3: [0, 0, 3, 0, 6, 5, 3, 0], 4: [0, 0, 4, 0, 7, 5, 4, 0] };
const baixo = ac => ac.map(([r, t]) => riff[t].flatMap(x => [nome(r + x), '.']));
function nome(m) { return ['c', 'c#', 'd', 'd#', 'e', 'f', 'f#', 'g', 'g#', 'a', 'a#', 'b'][m % 12] + (Math.floor(m / 12) - 1); }
const arpejo = (ac, o = 24) => ac.map(([r, t]) => [0, 7, 12, 12 + t, 7, 12, 12 + t, 19].flatMap(x => [nome(r + x + o), '.']));
const nada = n => Array(n).fill(null);
const LUTA = [Cm, Cm, Ab, G, Cm, Cm, Fm, G, Ab, Bb, Cm, Cm, Fm, G, Cm, G];
const LEAD = L('c5 . . . eb5 . d5 . c5 . . . g4 . . .', 'c5 . eb5 . f#5 . f5 . eb5 . . . c5 . . .', 'ab4 . c5 . eb5 . . . d5 . c5 . ab4 . . .', 'g4 . b4 . d5 . . . f5 . d5 . b4 . . .', 'c5 . . . eb5 . d5 . c5 . . . g4 . . .', 'c5 . eb5 . f#5 . f5 . eb5 . . . c5 . . .', 'f5 . . . ab5 . g5 . f5 . . . c5 . . .', 'd5 . f5 . b5 . . . g5 . . . . . . .');
const METAL = L('ab3 . . c4 . . eb4 . . . . . c4 . . .', 'bb3 . . d4 . . f4 . . . . . d4 . . .', 'c4 . . eb4 . . g4 . . . f4 . eb4 . . .', 'c4 . . . . . . . . . . . . . . .', 'f3 . . ab3 . . c4 . . . . . ab3 . . .', 'g3 . . b3 . . d4 . . . . . f4 . . .', 'eb4 . . d4 . . c4 . . . . . . . . .', 'b3 . . . d4 . . . f4 . . . . . . .');
const guerra = extra => ({
  bpm: 148, compassos: 16, acordes: LUTA, acomp: [['mar', [[4, [24, 'T']], [12, [24, 'T']]], .5]],
  vozes: [['sax', baixo(LUTA), .95], ['mar', [...LEAD, ...nada(8)], .8], ['oca', [...LEAD, ...nada(8)], .55, 0], ['sax', [...nada(8), ...METAL], 1], ['mar', [...nada(8), ...arpejo(LUTA.slice(8))], .55]],
  bateria: [['bumbo', R('x.....x.|x.....o.')], ['caixa', R('....x...|....x..o')], ['prato', R('x.o.x.o.|x.o.x...')], ['aberto', R('........|......x.')], ['freio', R('...o....|..x.....'), 1, 2, 1], ['bigorna', R('x.......|........'), 1, 4], ['explode', R('x.......|........'), 1, 8], ['caixa', R('........|..o.x.xx'), .8, 8, 7]], ...extra,
});
export const CENAS = {
  // Cidade: passeio de verme no brejo. Metade do tempo sem melodia, para não cansar em sessão longa.
  calma: {
    bpm: 96, compassos: 24, gingado: .22, acordes: [Cm, Cm, Ab, G, Cm, Fm, Ab, G, Eb, Bb, Fm, Cm, Eb, Bb, Ab, G, Cm, Cm, Ab, Ab, Fm, Fm, G, G],
    acomp: [['mar', [[0, [0]], [6, [0]], [8, [-5]], [14, [0]]], 1], ['mar', [[4, [24, 'T']], [12, [24, 'T']], [15, [19]]], .42]],
    vozes: [
      ['oca', [...L('g4 . . . eb4 . . c4 . . d4 . eb4 . . .', 'g4 . . ab4 g4 . eb4 . c4 . . . . . . .', 'c5 . . . ab4 . . eb4 . . f4 . ab4 . . .', 'g4 . . . f4 . d4 . b3 . . . . . . .', 'g4 . . . eb4 . . c4 . . d4 . eb4 . . .', 'ab4 . . . f4 . . c4 . . f4 . ab4 . . .', 'c5 . bb4 . ab4 . . . c5 . . . eb5 . . .', 'd5 . . . b4 . . . g4 . . . . . . .'), ...nada(16)], .9, 0, 0],
      ['mar', [...L('g5 . . . eb5 . . c5 . . d5 . eb5 . . .', 'g5 . . ab5 g5 . eb5 . c5 . . . . . . .', 'c6 . . . ab5 . . eb5 . . f5 . ab5 . . .', 'g5 . . . f5 . d5 . b4 . . . . . . .'), ...nada(20)], .6, 0, 1],
      ['mar', [...nada(8), ...L('bb4 . g4 . eb4 . g4 . bb4 . . . g4 . . .', 'd5 . bb4 . f4 . bb4 . d5 . . . f5 . . .', 'c5 . ab4 . f4 . ab4 . c5 . . . ab4 . . .', 'g4 . eb4 . c4 . eb4 . g4 . . . . . . .', 'bb4 . g4 . eb4 . g4 . bb4 . . . g4 . . .', 'd5 . bb4 . f4 . bb4 . d5 . . . f5 . . .', 'eb5 . c5 . ab4 . c5 . eb5 . d5 . c5 . . .', 'b4 . . d5 . . f5 . d5 . b4 . g4 . . .'), ...nada(8)], .72],
      ['sax', [null, ...L('. . . . . . . . . . c3 . . eb3 . c3'), null, ...L('. . . . . . . . g2 . . g2 . . b2 .'), ...nada(4), null, ...L('. . . . . . . . . . f3 . . d3 . bb2'), null, null, null, null, null, ...L('. . . . . . . . g2 . . g2 . . b2 .'), null, ...L('. . . . . . c3 . . eb3 . f#3 f3 . eb3 .'), null, null, null, ...L('. . . . . . f2 . . ab2 . c3 b2 . ab2 .'), null, null], .5],
    ],
    bateria: [['bumbinho', R('x.......|..o.....')], ['aro', R('....x...|....x...'), .8], ['choc1', R('x...x...|x...x...'), .8], ['choc2', R('..x...x.|..x...x.'), .8], ['madeira', R('......x.|...x....'), .7, 2, 1], ['vaca', R('........|......x.'), .7, 4, 3], ['caixinha', R('........|..o.o.xx'), .7, 8, 7], ['flexa', R('........|x.......'), .7, 24, 23]],
  },
  // Subsolo: a mesma cidade, vista de baixo.
  fundo: {
    bpm: 80, compassos: 8, gingado: .15, acordes: [Cm, Cm, Ab, Ab, Fm, Fm, G, G], acomp: [['mar', [[0, [0]], [10, [0]]], .95], ['mar', [[6, ['T']], [12, [19]]], .35]],
    vozes: [['oca', L('. . . . . . . . g4 . . . . . . .', 'f#4 . . . g4 . . . . . . . . . . .', null, '. . . . eb4 . . . c4 . . . . . . .', null, '. . . . . . . . ab4 . . . . . . .', 'g4 . . . . . . . b3 . . . . . . .', null), .6], ['sino', [...L('c3 . . . . . . . . . . . . . . .'), null, null, null, ...L('f3 . . . . . . . . . . . . . . .'), null, ...L('g3 . . . . . . . . . . . . . . .'), null], .6]],
    bateria: [['bumbinho', R('x.......|........'), .8], ['madeira', R('......o.|.....o..'), .7, 2, 0], ['madeira', R('...o....|.......x'), .7, 2, 1], ['freio', R('........|....o...'), .7, 4, 2]],
  },
  luta: guerra(),
  chefe: (g => ({ ...g, bpm: 156, vozes: [...g.vozes, ['sino', [...L('c3 . . . . . . . . . . . . . . .'), null, ...L('ab2 . . . . . . . . . . . . . . .'), ...L('g2 . . . . . . . . . . . . . . .')], .8]], bateria: [...g.bateria, ['bumbo', R('....x...|....x...'), .8], ['bigorna', R('....x...|....x.x.'), .7, 2, 1]] }))(guerra()),
  // Jogos rápidos: a feira da ilha.
  jogo: {
    bpm: 132, compassos: 16, gingado: .18, acordes: [Eb, Cm, Ab, Bb, Eb, Cm, Ab, Bb, Ab, Bb, Gm, Cm, Ab, Bb, Eb, Bb],
    acomp: [['sax', [[0, [0]], [8, [-5]]], .8], ['mar', [[4, [24, 'T']], [12, [24, 'T']], [6, [19]], [14, [19]]], .5]],
    vozes: [['mar', L('eb5 . g5 . bb4 . eb5 . g5 . f5 . eb5 . . .', 'c5 . eb5 . g4 . c5 . eb5 . d5 . c5 . . .', 'ab4 . c5 . eb5 . c5 . ab4 . bb4 . c5 . . .', 'bb4 . d5 . f5 . d5 . bb4 . . . f5 . . .', 'eb5 . g5 . bb4 . eb5 . g5 . f5 . eb5 . . .', 'c5 . eb5 . g4 . c5 . eb5 . d5 . c5 . . .', 'ab4 . bb4 . c5 . d5 . eb5 . f5 . g5 . . .', 'f5 . d5 . bb4 . . . bb4 . . . . . . .', ...nada(8)), .85], ['oca', [...nada(8), ...L('c5 . . . eb5 . . . ab4 . . . c5 . . .', 'd5 . . . f5 . . . bb4 . . . d5 . . .', 'bb4 . . . d5 . . . g4 . . . bb4 . . .', 'c5 . . . g4 . . . eb4 . . . . . . .', 'c5 . . . eb5 . . . ab4 . . . c5 . . .', 'd5 . . . f5 . . . bb4 . . . f5 . . .', 'eb5 . . d5 . . c5 . bb4 . . . g4 . . .', 'bb4 . . . . . . . . . . . . . . .')], .85], ['mar', [...nada(8), ...arpejo([Ab, Bb, Gm, Cm, Ab, Bb, Eb, Bb])], .4]],
    bateria: [['bumbo', R('x.......|x.....o.'), .8], ['palma', R('....x...|....x...')], ['chocalho', R('o.o.x.o.|o.o.x.o.'), .8], ['madeira', R('..x..x..|..x..x..'), .8, 2, 1], ['vaca', R('x.......|........'), 1, 4], ['caixinha', R('........|x.x.xxxx'), 1, 8, 7], ['flexa', R('x.......|........'), .8, 16, 8]],
  },
};
// Toques curtos, que entram na hora e devolvem a música da cena.
export const TOQUES = {
  vitoria: { bpm: 138, passos: 40, vozes: [['sax', L('c4+e3 . . c4+e3 . . c4+e3 . e4+g3 . . . g4+c4 . . .', 'f4+a3 . . f4+a3 . . g4+b3 . c5+e4 . . . . . . .', 'c4+e3 . . . . . . .'), 1], ['mar', L('c5 . . c5 . . c5 . e5 . . . g5 . . .', 'a5 . . a5 . . b5 . c6 . g5 . e5 . c5 .', 'c5+c6 . . . . . . .'), .8], ['oca', L('g4 . . . . . . . c5 . . . e5 . . .', 'f5 . . . . . g5 . g5 . . . . . . .', null), .7], ['mar', L('c2 . . . . . g2 . c3 . . . . . g2 .', 'f2 . . . . . g2 . c2 . . . . . . .', 'c2 . . . . . . .'), 1]], bateria: [['explode', R('x.......|........'), .8, 2], ['bumbo', R('x.....x.|x.....x.')], ['caixa', R('o.oxo.x.|x.o.x.xx'), .8, 3, 0], ['caixa', R('x..x..x.|x.......'), 1, 3, 1], ['palma', R('....x...|x...x...')]] },
  derrota: { bpm: 104, passos: 28, vozes: [['sax', L('eb4 . . d4 . . c#4 . . . c4 . . . . .', 'g2 . . . c2 . . . . . . .'), 1], ['mar', L('eb5 . . d5 . . c#5 . . . c5 . . . . .', 'g2 . . . c2 . . . . . . .'), .6]], bateria: [['flexa', R('........|..x.....'), 1, 2], ['bumbo', R('x...x...'), .9, 2, 1], ['aro', R('x..x..x.|..x.....'), 1, 2]] },
};
