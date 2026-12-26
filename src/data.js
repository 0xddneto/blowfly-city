// Todas as tabelas de balanceamento do jogo. Mude aqui, não na lógica. Os tempos ficam em pace.js.
import { PACE } from './pace.js';
export const N = 50, T = 2, P = 10, PN = 5;       // tiles por lado, tamanho do tile, tiles por terreno, terrenos por lado
export const RES = {
  grub: { n: '$GRUBZ' }, sucata: { n: 'Sucata' }, gosma: { n: 'Gosma' }, rango: { n: 'Rango' }, muta: { n: 'Mutagênio' }, perola: { n: 'Pérola Tóxica', hid: true }, // só a maré traz
};
// rate = produção por minuto no nível 1. near = bônus de vizinhança (urbanismo com consequência).
export const B = {
  sede:   { n: 'Sede do Chefão', size: 4, max: 1, makes: 'grub', rate: 8, cost: { grub: 25, sucata: 60, gosma: 30 }, glow: '#ff4a2a', d: 'Define o nível máximo da cidade e comanda a tropa.' },
  burger: { n: 'BF Burger', size: 3, max: 3, makes: 'rango', rate: 14, cost: { grub: 10, sucata: 40, gosma: 10 }, glow: '#ff8a2a', near: { t: 'cortico', r: 9, v: .15, d: 'Cortiço por perto' }, d: 'Alimenta os Grubz. Vende mais perto de onde eles moram.' },
  ferro:  { n: 'Ferro-Velho', size: 3, max: 3, makes: 'sucata', rate: 16, cost: { grub: 10, rango: 40, gosma: 10 }, glow: '#ffb02a', d: 'Prensa lixo e devolve Sucata.' },
  destila:{ n: 'Destilaria de Gosma', size: 3, max: 3, makes: 'gosma', rate: 12, cost: { grub: 12, sucata: 50, rango: 20 }, glow: '#a6ff1a', flow: .35, d: 'Puxa gosma do córrego. Precisa de córrego com vazão ao lado.' },
  college:{ n: 'College Fly', size: 3, max: 1, makes: 'grub', rate: 6, cost: { grub: 15, sucata: 50, rango: 40 }, glow: '#ffc04a', d: 'Forma Grubz. Cada nível soma 2% no rendimento de quem trabalha.' },
  hospital:{ n: 'Hospital', size: 3, max: 1, makes: 'muta', rate: 1.5, cost: { grub: 15, sucata: 60, gosma: 30 }, glow: '#4affd0', d: 'Trata intoxicados. Aumenta a vida do Chefão nas missões.' },
  arena:  { n: 'Arena', size: 4, max: 1, makes: 'grub', rate: 9, cost: { grub: 20, sucata: 80, rango: 40 }, glow: '#ff5a1a', d: 'Aumenta o dano do Chefão nas missões.' },
  lab:    { n: 'Laboratório Mutagênico', size: 3, max: 2, makes: 'muta', rate: 3, cost: { grub: 18, sucata: 70, gosma: 50 }, glow: '#c04aff', d: 'Refina Mutagênio, exigido do nível 6 em diante.' },
  cortico:{ n: 'Cortiço dos Grubz', size: 3, max: 4, makes: 'grub', rate: 5, cost: { grub: 10, sucata: 45, rango: 30 }, glow: '#ff6aa0', d: 'Moradia. Abre vagas de trabalho na cidade.' },
  mall:   { n: 'BlowFly Mall', size: 3, max: 1, makes: 'grub', rate: 10, cost: { grub: 18, sucata: 70, gosma: 30 }, glow: '#ff3da0', near: { t: 'deco', r: 5, v: .02, d: 'Cosméticos em volta' }, d: 'Loja da cidade. Rende mais numa rua bem decorada.' },
};
export const MAXL = 10;
const sobe = t => B[t].makes === 'grub' ? PACE.eco.moeda : PACE.eco.prod;
export const rate = (t, L) => B[t].rate * sobe(t) ** (L - 1) / PACE.k; // por minuto
export const cap = (t, L) => Math.round(B[t].rate * sobe(t) ** (L - 1) * 6);
export const buildCost = (t, n) => Object.fromEntries(Object.entries(B[t].cost).map(([r, v]) => [r, Math.round(v * (1 + n * .8) / 5) * 5]));
export function upCost(t, L) {
  const o = {}; for (const [k, v] of Object.entries(B[t].cost)) o[k] = Math.round(v * (1.62 * (k === 'grub' ? PACE.eco.obraM : k === 'sucata' ? PACE.eco.sucata : PACE.eco.obra)) ** (L - 1) / 5) * 5;
  if (L >= 5) o.muta = Math.round(4 * 1.7 ** (L - 5));
  return o;
}
// Pressa custa mais em cidade grande, senão no fim do jogo ela sai de graça.
export const skipCost = (s, L = 1) => Math.ceil(PACE.skip(s) * PACE.eco.pressa ** (L - 1)); // $GRUBZ para concluir agora
// Preço de cada item da loja nesta cidade. Hora Extra custa um pouco mais do que rende em $GRUBZ: vale pelos recursos, não como máquina de moeda.
export const shopCost = (S, it, b) => it.cut ? Math.round(it.c * PACE.eco.pressa ** ((b?.L || 1) - 1)) : PACE.id === 'demo' ? it.c : it.id === 'adubo' ? Math.max(it.c, 6 * S.deco.filter(e => e.crop).length) : it.id === 'hora' ? Math.max(it.c, Math.round(S.b.reduce((a, b) => a + (B[b.t].makes === 'grub' ? rate(b.t, b.L) : 0), 0) * PACE.over / 60 * 1.1)) : it.c;
// Valor de cada recurso em $GRUBZ: as encomendas pagam isto; completar uma obra com $GRUBZ custa 60% a mais.
export const VAL = { sucata: .4, gosma: .5, rango: .42, muta: 4 };
export const completa = (S, c) => { const o = { grub: c.grub || 0 }; let v = 0; for (const [r, n] of Object.entries(c)) if (r !== 'grub') { const tem = Math.min(n, Math.floor(S.res[r] || 0)); if (tem) o[r] = tem; v += (n - tem) * (VAL[r] || 0) * 1.6; } o.grub += Math.ceil(v); return o; };

// Encaixe de cada cosmético: calcada | lote | margem | leito | solto. phys = comportamento físico.
export const D = {
  poste:   { n: 'Poste Vaga-lume', fit: 'calcada', phys: 'pendulo', e: 3, c: { grub: 4, sucata: 12 } },
  neon:    { n: 'Placa Neon', fit: 'calcada', phys: 'pendulo', e: 5, c: { grub: 8, sucata: 20 } },
  hidrante:{ n: 'Hidrante Vazando', fit: 'calcada', phys: 'mola', e: 3, c: { grub: 4, sucata: 10 } },
  lixeira: { n: 'Lixeira Faminta', fit: 'calcada', phys: 'mola', e: 2, c: { grub: 3, sucata: 8 } },
  banco:   { n: 'Banco de Ossos', fit: 'calcada', phys: 'mola', e: 3, c: { grub: 4, sucata: 10 } },
  semaforo:{ n: 'Semáforo Ciclope', fit: 'calcada', phys: 'pendulo', e: 4, c: { grub: 6, sucata: 16 } },
  olho:    { n: 'Olho Vigia', fit: 'calcada', phys: 'olhar', e: 6, c: { grub: 12, gosma: 15 } },
  bueiro:  { n: 'Bueiro Fumegante', fit: 'pista', phys: 'vapor', e: 4, c: { grub: 6, sucata: 12 } },
  portal:  { n: 'Pórtico da Mosca', fit: 'arco', phys: 'pendulo', e: 14, c: { grub: 35, sucata: 80 } },
  cogumelo:{ n: 'Cogumelo Mutante', fit: 'lote', phys: 'mola', e: 5, c: { grub: 6, gosma: 15 } },
  tentaculo:{ n: 'Árvore-Tentáculo', fit: 'lote', phys: 'mola', e: 6, c: { grub: 8, gosma: 20 } },
  planta:  { n: 'Planta Carnívora', fit: 'lote', phys: 'caca', e: 9, c: { grub: 20, gosma: 30, rango: 20 } },
  privada: { n: 'Privada Chafariz', fit: 'lote', phys: 'jato', e: 8, c: { grub: 16, sucata: 30 } },
  estatua: { n: 'Estátua da Mosca', fit: 'lote', phys: 'mola', e: 12, c: { grub: 30, sucata: 60 } },
  outdoor: { n: 'Outdoor Neon', fit: 'lote', phys: 'mola', e: 8, c: { grub: 14, sucata: 35 } },
  carcaca: { n: 'Carcaça de Fusca', fit: 'lote', phys: 'mola', e: 5, c: { grub: 6, sucata: 18 } },
  caixadagua:{ n: 'Caixa d’Água Tóxica', fit: 'lote', phys: 'mola', e: 7, c: { grub: 10, sucata: 30 } },
  fonte:   { n: 'Chafariz de Gosma', fit: 'lote', phys: 'jato', e: 10, c: { grub: 20, sucata: 40, gosma: 30 } },
  canteiro:{ n: 'Canteiro Tóxico', fit: 'lote', phys: 'mola', e: 1, c: { grub: 5, sucata: 15 }, farm: true },
  cano:    { n: 'Boca de Esgoto', fit: 'margem', phys: 'jato', e: 4, c: { grub: 5, sucata: 15 } },
  roda:    { n: 'Roda de Gosma', fit: 'leito', phys: 'roda', e: 8, c: { grub: 15, sucata: 45 }, flow: true },
  rede:    { n: 'Rede de Catador', fit: 'leito', phys: 'mola', e: 3, c: { grub: 10, sucata: 30 }, flow: true },
  tambor:  { n: 'Tambor Tóxico', fit: 'solto', phys: 'rigido', e: 1, c: { grub: 1, sucata: 5 } },
  pneu:    { n: 'Pneu Velho', fit: 'solto', phys: 'rigido', e: 1, c: { grub: 1, sucata: 4 } },
  caixote: { n: 'Caixote', fit: 'solto', phys: 'rigido', e: 1, c: { grub: 1, sucata: 4 } },
  pato:    { n: 'Pato Mutante', fit: 'solto', phys: 'rigido', e: 3, c: { grub: 9, gosma: 10 } },
  // Segunda leva. Bichos e píer têm regra própria em extra.js.
  montanha:{ n: 'Montanha-russa de Esgoto', fit: 'lote', phys: 'trilho', e: 24, c: { grub: 90, sucata: 160, gosma: 60 }, x: 'O carrinho nunca para' },
  letreiro:{ n: 'Letreiro do Dono', fit: 'lote', phys: 'mola', e: 9, c: { grub: 25, sucata: 40 }, x: 'Você monta a frase' },
  bonde:   { n: 'Ponto do Bonde de Lata', fit: 'calcada', phys: 'mola', e: 16, c: { grub: 60, sucata: 120 }, x: 'Põe um bonde para rodar nas suas ruas' },
  vagalume:{ n: 'Gaiola de Vaga-lumes', fit: 'calcada', phys: 'pendulo', e: 7, c: { grub: 14, sucata: 20, gosma: 10 } },
  sino:    { n: 'Sino de Moscas', fit: 'lote', phys: 'pendulo', e: 11, c: { grub: 28, sucata: 60 }, x: 'Toque para tocar' },
  costela: { n: 'Arco de Costelas', fit: 'leito', phys: 'mola', e: 12, c: { grub: 30, sucata: 50 }, x: 'O lixo passa por dentro' },
  aquario: { n: 'Aquário Mutante', fit: 'lote', phys: 'pulso', e: 17, c: { grub: 50, gosma: 90 } },
  espantalho:{ n: 'Espantalho Dedetizador', fit: 'lote', phys: 'pendulo', e: 10, c: { grub: 22, sucata: 30, rango: 20 } },
  balao:   { n: 'Balão de Olho', fit: 'lote', phys: 'olhar', e: 15, c: { grub: 45, gosma: 50 }, x: 'Vê a rua inteira lá de cima' },
  chefao:  { n: 'Estátua do Chefão', fit: 'lote', phys: 'mola', e: 32, rank: 2, s: 25, craft: { grub: 260, sucata: 300, muta: 6 }, x: 'Ouro falso, orgulho verdadeiro' },
  rato:    { n: 'Toca do Rato', fit: 'lote', phys: 'bicho', e: 6, c: { grub: 60, sucata: 60, rango: 40 }, x: 'Recolhe a produção num raio de 8 casas' },
  barata:  { n: 'Bota da Barata', fit: 'lote', phys: 'bicho', e: 6, c: { grub: 60, sucata: 80, gosma: 20 }, x: 'Raio de 6 casas, com ração para 10 rondas' },
  sapo:    { n: 'Balde do Sapo', fit: 'lote', phys: 'bicho', e: 8, c: { grub: 90, gosma: 100, rango: 40 }, x: 'Raio de 6 casas e traz 15% a mais' },
  pier:    { n: 'Píer de Pesca', fit: 'costa', phys: 'mola', e: 14, c: { grub: 70, sucata: 150 }, x: 'Libera a pesca no mar tóxico' },
  // Peças de Oficina: a receita vira um item na mochila, e a mochila é o "preço" para colocar no mapa.
  jukebox: { n: 'Jukebox de Esgoto', fit: 'calcada', phys: 'batida', e: 12, rank: 1, s: 10, craft: { grub: 60, sucata: 90, rango: 60 }, x: 'Tudo em volta pula no ritmo' },
  geiser:  { n: 'Gêiser de Ácido', fit: 'lote', phys: 'erupcao', e: 16, rank: 1, s: 15, craft: { grub: 80, sucata: 60, gosma: 160 }, x: 'Explode e arremessa objetos soltos' },
  farol:   { n: 'Farol Tóxico', fit: 'lote', phys: 'feixe', e: 20, rank: 2, s: 20, craft: { grub: 130, sucata: 200, gosma: 80 }, x: 'Feixe de luz varre a ilha à noite' },
  kraken:  { n: 'Kraken do Esgoto', fit: 'leito', phys: 'caca', e: 22, rank: 3, s: 25, craft: { grub: 180, gosma: 260, muta: 8 }, x: 'Agarra sozinho o lixo que desce o córrego' },
  reator:  { n: 'Mini-Reator', fit: 'lote', phys: 'pulso', e: 18, rank: 3, s: 30, craft: { grub: 220, sucata: 300, muta: 12 }, x: '+10% de produção nos prédios a até 5 casas' },
  concha:  { n: 'Concha Cantora', fit: 'lote', phys: 'batida', e: 18, rank: 0, s: 15, craft: { grub: 90, gosma: 120, perola: 4 }, x: 'Canta e faz os vizinhos pularem' },
  ancora:  { n: 'Âncora Maldita', fit: 'lote', phys: 'mola', e: 26, rank: 0, s: 20, craft: { grub: 140, sucata: 260, perola: 6 }, x: 'Lembrança de quem encarou a maré' },
  mandibula:{ n: 'Mandíbula da Criatura', fit: 'arco', phys: 'mola', e: 36, rank: 0, s: 30, craft: { grub: 260, sucata: 200, perola: 10 }, x: 'Os carros passam por dentro da boca' },
  estandarte:{ n: 'Estandarte do Enxame', fit: 'calcada', phys: 'pendulo', e: 14, rank: 0, selo: 1, x: 'Só com Selos do Cerco' },
  colmeia: { n: 'Colmeia de Guerra', fit: 'lote', phys: 'pulso', e: 28, rank: 0, selo: 1, x: 'Só com Selos do Cerco' },
  trofeu:  { n: 'Máscara do Dedetizador', fit: 'lote', phys: 'mola', e: 45, rank: 0, selo: 1, x: 'Só com Selos do Cerco' },
  // Prêmios de chefe da campanha: um por capítulo, não se fabrica nem se compra.
  fossil:  { n: 'Avô Fóssil', fit: 'lote', phys: 'pulso', e: 40, rank: 0, boss: 1, x: 'Só com os 6 fósseis do subsolo' },
  bandeira:{ n: 'Bandeirão da Guerra', fit: 'lote', phys: 'pendulo', e: 50, rank: 0, boss: 1, x: 'Só para o enxame que vence a Guerra Geral' },
  // Prêmios de temporada: um por mês, no fim da trilha gratuita (season.js).
  relogio: { n: 'Relógio de Mofo', fit: 'lote', phys: 'pendulo', e: 38, rank: 0, boss: 1, x: 'Só na temporada do Mofo' },
  geladeira:{ n: 'Geladeira Viva', fit: 'lote', phys: 'mola', e: 38, rank: 0, boss: 1, x: 'Só na temporada da Carniça' },
  carrossel:{ n: 'Carrossel de Larvas', fit: 'lote', phys: 'feixe', e: 38, rank: 0, boss: 1, x: 'Só na temporada da Ninhada' },
  // Lendárias (lendas.js): numeradas, uma por mês, na medida dos jogadores e da economia.
  ambar:   { n: 'Mosca no Âmbar', fit: 'lote', phys: 'feixe', e: 100, rank: 0, boss: 1, lenda: 1, x: 'A primeira mosca da ilha, inteira' },
  dirigivel:{ n: 'Dirigível do Fedor', fit: 'lote', phys: 'voo', e: 100, rank: 0, boss: 1, lenda: 1, x: 'Nunca pousou e ninguém sabe quem pilota' },
  colosso: { n: 'Colosso Larval', fit: 'lote', phys: 'mola', e: 100, rank: 0, boss: 1, lenda: 1, x: 'Os Grubz dizem que ele respira de noite' },
  coracao: { n: 'Coração do Esgoto', fit: 'lote', phys: 'pulsa', e: 100, rank: 0, boss: 1, lenda: 1, x: 'É ele que empurra os córregos' },
  bomba:   { n: 'Bomba de Veneno Furada', fit: 'lote', phys: 'jato', e: 30, rank: 0, boss: 1, x: 'Tomada do Dedetizador' },
  viatura: { n: 'Viatura Capotada', fit: 'lote', phys: 'pulso', e: 36, rank: 0, boss: 2, x: 'A sirene nunca mais desligou' },
  multa:   { n: 'Carimbo da Vigilância', fit: 'lote', phys: 'mola', e: 42, rank: 0, boss: 3, x: 'Interditado por você' },
  raquete: { n: 'Raquete do Reitor', fit: 'lote', phys: 'pulso', e: 48, rank: 0, boss: 4, x: 'Ainda dá choque' },
  draga:   { n: 'Garra da Draga', fit: 'leito', phys: 'mola', e: 55, rank: 0, boss: 5, x: 'Presa no seu córrego' },
  coroa:   { n: 'Coroa do Esgoto', fit: 'lote', phys: 'pulso', e: 80, rank: 0, boss: 6, x: 'Só quem venceu a guerra tem' },
  banheira:{ n: 'Banheira do Barão', fit: 'lote', phys: 'jato', e: 58, rank: 0, boss: 7, x: 'Agora só toma banho de gosma' },
  abajur:  { n: 'Abajur da Rainha', fit: 'lote', phys: 'pulso', e: 62, rank: 0, boss: 8, x: 'As traças ainda giram em volta' },
  lona:    { n: 'Lona do Circo', fit: 'lote', phys: 'mola', e: 66, rank: 0, boss: 9, x: 'O espetáculo agora é seu' },
  iglu:    { n: 'Iglu de Geladeira', fit: 'lote', phys: 'mola', e: 70, rank: 0, boss: 10, x: 'Conserva o fedor por séculos' },
  nuvem:   { n: 'Nuvem Engarrafada', fit: 'lote', phys: 'pulso', e: 76, rank: 0, boss: 11, x: 'Chove só dentro do vidro' },
  // Prêmios do Ralo (ralo.js).
  bule:    { n: 'Bule da Fundadora', fit: 'lote', phys: 'jato', e: 60, rank: 0, boss: 13, x: 'Está no fogo desde o primeiro dia' },
  lampiao: { n: 'Lampião das Profundezas', fit: 'lote', phys: 'pendulo', e: 80, rank: 0, boss: 13, x: 'Guarda uma luz e um chapéu' },
  ralodouro:{ n: 'Ralo de Ouro', fit: 'lote', phys: 'pulso', e: 120, rank: 0, boss: 13, x: 'Só para quem chegou ao fim do cano' },
  frasco:  { n: 'Frasco da Madame', fit: 'lote', phys: 'pulso', e: 100, rank: 0, boss: 12, x: 'Todos os cheiros da ilha em um vidro' },
  trono:   { n: 'Trono do Chefão', fit: 'lote', phys: 'mola', e: 40, rank: 4, s: 40, craft: { grub: 400, sucata: 400, gosma: 200, muta: 20 }, x: 'A peça de maior Estilo da Oficina' },
};
for (const [t, d] of Object.entries(D)) if (d.craft || d.selo || d.boss) d.c = { ['i_' + t]: 1 };
export const FIT = {
  calcada: 'Encaixa na calçada, virado para a rua', pista: 'Entra no asfalto de um trecho reto', arco: 'Atravessa a rua por cima, de calçada a calçada', lote: 'Ocupa um terreno livre', margem: 'Fixa na margem do córrego',
  leito: 'Atravessa um trecho reto do córrego', costa: 'Terreno livre na beira do mar, virado para a água', solto: 'Objeto solto: cai, rola e boia',
};
export const PHYS = {
  pendulo: 'Balança com o vento', mola: 'Treme quando tocado', jato: 'Despeja gosma', roda: 'Gira com a vazão', rigido: 'Corpo rígido com colisão',
  olhar: 'Segue quem passa com o olhar', vapor: 'A tampa pula quando um carro passa', caca: 'Dá o bote em quem chega perto', batida: 'Faz os vizinhos pularem', pulsa: 'Bate como um coração', voo: 'Voa em círculos', erupcao: 'Entra em erupção de tempos em tempos', feixe: 'Gira sem parar', pulso: 'Pulsa energia', trilho: 'O carrinho corre pelo trilho', bicho: 'O morador sai para trabalhar sozinho',
};
export const DMAX = 3, DLV = [0, 1, 2, 3.5];                        // nível do cosmético multiplica o Estilo
export const decoUp = (t, L) => ({ grub: Math.round((D[t].e * 5 * L ** 1.6 + 5) * PACE.eco.enfeite), ...(L > 1 ? { muta: 1 + Math.round(D[t].e / 5) } : {}) });
// Venenos: cada tile de córrego guarda o seu. Prédio que produz o mesmo recurso rende mais ao lado.
export const VENOM = [null,
  { n: 'Gosma Verde', hex: '#8dff12', col: [.38, 1.1, .04], res: 'gosma', rank: 0, c: 1 },
  { n: 'Chorume Roxo', hex: '#b050ff', col: [.52, .13, 1.15], res: 'muta', rank: 1, c: 3 },
  { n: 'Ácido Laranja', hex: '#ff8a1a', col: [1.25, .40, .03], res: 'sucata', rank: 2, c: 3 },
  { n: 'Rosa Radioativo', hex: '#ff3da0', col: [1.25, .10, .46], res: 'grub', rank: 3, c: 5 }];
export const VENOM_K = .2, SEA_K = .1, SEA_COST = 200;
export const TIDE_LOOT = 7, TIDE_BAD = -.2, TIDE_GOOD = .25;
export const LOOT = {
  perola: { n: 'Pérola Tóxica', ico: 'perola', r: () => ({ perola: 1 }) }, bau: { n: 'Baú afundado', ico: 'grub', r: L => ({ grub: 10 + 5 * L }) },
  gosmento: { n: 'Bicho gosmento', ico: 'gosma', r: L => ({ gosma: 30 * L, muta: 1 }) }, motor: { n: 'Motor de barco', ico: 'sucata', r: L => ({ sucata: 40 * L }) } };
// A cor do mar decide quem aparece. atk = padrão de ataque.
export const BEAST = [null,
  { n: 'Bocarra do Brejo', skin: '#5f9a3a', res: 'gosma', atk: 'leque', d: 'Cospe em leque. Passe pelos vãos.' },
  { n: 'Moreia Violeta', skin: '#7a4ac0', res: 'muta', atk: 'teleguiado', d: 'As bolhas perseguem você. Faça curvas.' },
  { n: 'Chifrudo do Ácido', skin: '#b0563a', res: 'sucata', atk: 'rajada', d: 'Dispara em sequência. Não pare de voar.' },
  { n: 'Medusa Rosa', skin: '#c04a88', res: 'rango', atk: 'anel', d: 'Solta anéis. Fuja pelo meio ou por fora.' }];
// Solo escolhido quando o terreno sobe do mar.
export const BIOME = [
  { n: 'Cidade', col: ['#c08a5a', '#8fb03a', '#b05ab8'] },
  { n: 'Lixão', res: 'sucata', col: ['#a8764a', '#7d6d66', '#c8682f'], d: 'Montes de sucata' },
  { n: 'Pântano', res: 'gosma', col: ['#5f8a34', '#7fa82c', '#2f6a5a'], d: 'Lama e poças acesas' },
  { n: 'Bosque Fúngico', res: 'rango', col: ['#a04f92', '#cf62a0', '#5b4bab'], d: 'Cogumelos gigantes' },
  { n: 'Cratera', res: 'muta', col: ['#5c4a70', '#8c3d44', '#e0702a'], d: 'Rocha rachada e quente' }];
export const BIOME_K = .2;
// Upgrades permanentes da ilha, pagos em $GRUBZ.
export const TEC = {
  esteira: { n: 'Esteira de Produção', d: '+5% em toda a produção por nível', c: 60 },
  silo:    { n: 'Estômago Extra', d: '+25% de estoque nos prédios por nível', c: 40 },
  obra:    { n: 'Grubz de Capacete', d: 'Obras 8% mais rápidas por nível', c: 50 },
  horta:   { n: 'Adubo Vivo', d: 'Canteiros 10% mais rápidos por nível', c: 35 },
  ima:     { n: 'Ímã de Lixo', d: 'Lixo do córrego vale 30% mais por nível', c: 35 },
  ferrao:  { n: 'Ferrão Duplo', d: '+10% de dano do Chefão por nível', c: 45 },
};
export const TMAX = 5, tecCost = (t, l) => ({ grub: Math.round(TEC[t].c * (2.1 * PACE.eco.tec) ** l / 5) * 5, ...(l > 1 ? { muta: 3 * 2 ** (l - 2) } : {}) });
// Toxicidade da ilha: soma de tudo o que o dono constrói. Cada marco paga $GRUBZ e libera conteúdo.
export const TOX = [[0, 'Poça'], [350, 'Brejo'], [500, 'Valão'], [700, 'Pântano'], [950, 'Chorume'], [1300, 'Zona Morta'], [1800, 'Radioativa'], [2500, 'Mutante'], [3400, 'Apocalipse']];
export const toxPay = r => ({ grub: Math.round(50 * 1.7 ** r / 10) * 10, muta: 2 + r * 3 });
export const CROPS = {
  cogu: { n: 'Cogumelo-Pus', s: 20, y: { rango: 25 }, col: '#ff5a8a' },
  olho: { n: 'Olhomelo', s: 60, y: { rango: 40, gosma: 40 }, col: '#ffd23a' },
  tent: { n: 'Milho-Tentáculo', s: 150, y: { gosma: 60, muta: 5 }, col: '#a05aff' },
};
export const ROAD_COST = { grub: 1, sucata: 3 };
export const LH = 1, AMAX = 4, ALT_COST = { grub: 1, sucata: 4 };       // altura de um degrau, degraus por quadra e preço de cada degrau
export const canalCost = v => ({ grub: VENOM[v].c, sucata: 4 });
export const PARCEL_COST = { grub: 90, sucata: 250, gosma: 120 };   // limpar ruína
const land5 = v => Math.round(v / 5) * 5;
export const landCost = k => ({ grub: land5(200 * (1.35 * PACE.eco.terra) ** k), sucata: land5(300 * 1.3 ** k), gosma: land5(150 * 1.3 ** k) }); // k = terrenos já criados
export const PARCELS = ['Recife de Pneus', 'Ponta do Osso', 'Banco de Chorume', 'Costa Larval', 'Ilhota do Zumbido',
  'Praia de Latas', 'Beco do Ranço', 'Serra da Gosma', 'Refinaria Morta', 'Cais da Ferrugem',
  'Enseada do Vômito', 'Vila Larva', 'Centro', 'Baixada Neon', 'Mirante do Fedor',
  'Mangue Azedo', 'Aterro Velho', 'Orla do Esgoto', 'Porto Podre', 'Farol Afogado',
  'Barra do Pus', 'Península Oca', 'Foz Maldita', 'Delta do Lodo', 'Fim do Mundo'];

const n = (k, v) => Object.assign(S => [Math.min(S.st[k] || 0, v), v], { k }); // k: o que a missão conta, para o simulador saber o que fazer
export const MISSIONS = [
  { n: 'Primeiro salário', d: 'Colete a produção de 3 prédios.', p: n('collect', 3), r: { grub: 20, sucata: 60 } },
  { n: 'Horta do lixo', d: 'Colha 2 canteiros tóxicos.', p: n('harvest', 2), r: { rango: 60, gosma: 30 } },
  { n: 'Puxadinho', d: 'Evolua qualquer prédio.', p: n('upg', 1), r: { grub: 25, sucata: 80 } },
  { n: 'Pressa de mosca', d: 'Acelere uma obra com $GRUBZ.', p: n('speed', 1), r: { sucata: 100 } },
  { n: 'Ovos na avenida', d: 'Voe com o Chefão e pegue os ovos dourados.', fly: 'ovos', p: n('ovos', 1), r: { grub: 40, muta: 4 } },
  { n: 'Dono da terra', d: 'No Urbanismo, mude um prédio de lugar.', p: n('move', 1), r: { sucata: 80 } },
  { n: 'Asfalto quente', d: 'Desenhe 4 trechos de rua.', p: n('road', 4), r: { sucata: 60, rango: 40 } },
  { n: 'Engenharia do esgoto', d: 'Abra 4 trechos de córrego com vazão.', p: n('canal', 4), r: { gosma: 120 } },
  { n: 'Rua com cara de rua', d: 'Coloque 5 cosméticos.', p: n('deco', 5), r: { grub: 40, sucata: 120 } },
  { n: 'Entrega expressa', d: 'Leve 4 lanches antes que esfriem.', fly: 'entrega', p: n('entrega', 1), r: { grub: 50, rango: 120 } },
  { n: 'Lote novo', d: 'Construa um prédio num terreno livre.', p: n('build', 1), r: { sucata: 150, gosma: 80 } },
  { n: 'Expansão', d: 'Limpe um terreno bloqueado.', p: n('parcel', 1), r: { grub: 90, muta: 10 } },
  { n: 'Encomenda no capricho', d: 'Entregue 2 encomendas do quadro.', p: n('order', 2), r: { grub: 60, muta: 5 } },
  { n: 'Peça única', d: 'Fabrique um item na Oficina.', p: n('craft', 1), r: { grub: 80, sucata: 200 } },
  { n: 'Veneno da casa', d: 'Pinte 6 trechos de córrego com outro veneno.', p: n('venom', 6), r: { grub: 90, gosma: 200 } },
  { n: 'Terra à vista', d: 'Erga um terreno novo do mar tóxico.', p: n('land', 1), r: { grub: 200, muta: 15 } },
  { n: 'Maré de sorte', d: 'Recolha 3 achados que a maré deixar na costa.', p: n('loot', 3), r: { grub: 60, perola: 1 } },
  { n: 'Monstro na costa', d: 'Na maré alta, voe e espante a criatura.', p: n('mare', 1), r: { grub: 150, perola: 2 } },
  { n: 'O Dedetizador', d: 'Derrube os drones e o chefe da dedetização.', fly: 'chefe', p: n('chefe', 1), r: { grub: 150, muta: 30 } },
  { n: 'Cada verme no seu lugar', d: 'Ponha 3 Grubz para trabalhar ou escoltar.', p: n('posto', 3), r: { grub: 80, rango: 150 } },
  { n: 'Saída de campo', d: 'Receba 2 expedições.', p: n('exped', 2), r: { grub: 100, muta: 6 } },
  { n: 'Um por todos', d: 'Mande 3 Grubz ao Cerco com o enxame.', p: n('cerco', 3), r: { grub: 150, perola: 2 } },
  { n: 'Dois venenos, um estouro', d: 'Faça dois córregos de venenos diferentes se encontrarem.', p: n('mix', 1), r: { grub: 100, muta: 6 } },
  { n: 'Tudo combinando', d: 'Junte as 3 peças de um conjunto. Veja a lista no Caderno.', p: n('set', 1), r: { grub: 100, sucata: 200 } },
  { n: 'Bicho de esgoto', d: 'Coloque a casa de um bicho perto dos prédios.', p: n('pet', 1), r: { grub: 80, rango: 200 } },
  { n: 'Linha na água', d: 'Construa um píer e pesque 3 peixes.', p: n('peixe', 3), r: { grub: 100, perola: 1 } },
  { n: 'De cara nova', d: 'Vista um prédio com outra fachada.', p: n('fachada', 1), r: { grub: 120, muta: 8 } },
  { n: 'Embaixo do tapete', d: 'Desça ao subsolo pelo painel da Ilha e cave 10 casas.', p: n('cava', 10), r: { grub: 80, muta: 4 } },
  { n: 'Negócio subterrâneo', d: 'Erga 2 construções no subsolo.', p: n('sub', 2), r: { grub: 100, perola: 1 } },
  { n: 'Morro do lixo', d: 'No Urbanismo, abra Relevo e suba 9 degraus de terreno.', p: n('alt', 9), r: { grub: 60, sucata: 150 } },
  { n: 'Queda livre', d: 'Suba um trecho de córrego e faça uma cascata com vazão.', p: n('cascata', 1), r: { grub: 100, gosma: 200 } },
];
