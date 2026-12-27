// Tutorial inicial: uma trilha para quem tem BlowFly (cidade) e outra para quem só tem Grub (Toca).
// Cada passo olha o que já foi feito (p) e paga r quando termina. As contas rodam no servidor. O que a pessoa vê em cada passo está em passeio.js.
const n = (k, v = 1) => S => [Math.min(v, S.st[k] || 0), v], any = (...k) => S => [Math.min(1, k.reduce((a, q) => a + (S.st[q] || 0), 0)), 1], free = () => [1, 1];
export const KIT = { grub: 250, sucata: 100, rango: 60 }, KIT_TOCA = 150;
export const BLOW = [
  { id: 'kit', n: 'Esta cidade é sua', p: free, r: KIT },
  { id: 'coleta', n: 'Primeira coleta', p: n('collect', 3), r: { grub: 20, sucata: 60 } },
  { id: 'cresce', n: 'Evolua a Sede', p: n('upg'), r: { grub: 30, gosma: 40 } },
  { id: 'larva', n: 'Dê trabalho a uma Larva', p: n('posto'), r: { grub: 30, rango: 40 } },
  { id: 'voo', n: 'Asas novas', p: n('camp'), r: { grub: 50, muta: 4 } },
  { id: 'enfeite', n: 'Deixe com a sua cara', p: n('deco'), r: { grub: 60, i_jukebox: 1 } },
  { id: 'cava', n: 'Desça ao subsolo', p: n('cava', 3), r: { grub: 40, gosma: 60 } },
  { id: 'jogo', n: 'Jogue com o Chefão', p: n('jogo'), r: { grub: 40, muta: 2 } },
  { id: 'vila', n: 'Conheça a Vila dos Grubz', p: free, r: { grub: 40 } },
];
export const GRUB = [
  { id: 'kit', n: 'Bem-vindo à Toca', p: free, r: { grub: KIT_TOCA } },
  { id: 'cresce', n: 'Treine um Grub', p: any('treino', 'comodo'), r: { grub: 30 } },
  { id: 'bico', n: 'Primeiro bico', p: n('bico'), r: { grub: 30 } },
  { id: 'estagio', n: 'Estágio na cidade grande', p: n('estagio'), r: { grub: 40, selo: 2 } },
  { id: 'cava', n: 'Cave embaixo da Toca', p: n('cava', 3), r: { grub: 30 } },
  { id: 'jogo', n: 'Jogue com o seu Grub', p: n('jogo'), r: { grub: 40 } },
  { id: 'vila', n: 'Ajude a sua ilha', p: any('roca', 'turno', 'evento'), r: { grub: 40, selo: 1 } },
];
// O que cada um faz no jogo, para a tela "Como jogar".
export const CAN = {
  blow: ['Manda numa ilha inteira: só o dono constrói ruas, córregos, prédios e cosméticos', 'Recebe até 7 Grubz, que moram na ilha e ajudam a cidade a crescer', 'Joga 4 jogos só do Chefão e 2 em dupla com os Grubz', 'Voa com o Chefão: campanha, contratos do dia e maré', 'Ganha $GRUBZ e recursos da própria cidade', 'Recebe visitas, presentes e estagiários', 'Mistura venenos, monta conjuntos, cria bichos e pesca no píer', 'Cava o subsolo da ilha e constrói lá embaixo', 'Entra num enxame com as 3 Larvas da casa e disputa a Guerra Geral do mês', 'Sobe a trilha gratuita da temporada e troca peças no Mercado'],
  grub: ['Mora na ilha de um BlowFly, com até 7 Grubz por ilha', 'Joga 4 jogos só do Grub e 4 em grupo', 'Planta na roça própria e na roça coletiva da ilha', 'Luta em eventos que pedem 2 ou 3 Grubz, ou Grubz e o Chefão', 'Apressa as obras do dono e faz turnos para a cidade', 'Vive a história da Toca, com 18 episódios', 'Tem uma Toca com 3 cômodos para melhorar', 'Enfeita a Toca, dá festas e ergue um Monumento sem nível máximo', 'Treina os vermes: o nível fica na NFT', 'Ganha $GRUBZ em bicos e Selos em estágios', 'Pesca no píer da Toca, com um mar diferente a cada dia', 'Cava embaixo da Toca atrás de $GRUBZ e fósseis', 'Visita as cidades dos donos de BlowFly', 'Entra num enxame, luta no Cerco e na Guerra Geral do mês', 'Sobe a trilha gratuita da temporada e vende peças do baú no Mercado'],
};
// ---- Toca ----
export const COMODO = {
  quarto: { n: 'Dormitório', d: 'Mais Grubz em bico ao mesmo tempo', t: 'cortico', min: 1, f: l => l > 1 ? `${l} bicos por vez` : `${l} bico por vez` },
  cozinha: { n: 'Cozinha', d: 'Grub de barriga cheia ganha mais no bico', t: 'burger', min: 0, f: l => `+${l * 20}% de $GRUBZ` },
  academia: { n: 'Academia', d: 'Mais experiência e treino até níveis maiores', t: 'arena', min: 0, f: l => `+${l * 2} de experiência, treino até o nível ${trainCap(l)}` },
};
export const CMAX = 5, trainCap = a => Math.min(10, 2 + 2 * a), comodoCost = (k, l) => [80, 200, 450, 900, 1600][l - COMODO[k].min], trainCost = lv => 50 * lv;
export const bicoPay = (lv, c) => Math.round((20 + 5 * lv) * (1 + .2 * c)), internPay = lv => 10 + 2 * lv, xpGain = a => 10 + 2 * a;
export const newToca = () => ({ grub: 0, m: { quarto: 1, cozinha: 0, academia: 0 }, tut: 0, st: {}, kit: 0 });
export const sum = l => l.reduce((o, r) => { for (const k in r) o[k] = (o[k] || 0) + r[k]; return o; }, {});
