// Tutorial inicial: uma trilha para quem tem BlowFly (cidade) e outra para quem só tem Grub (Toca).
// Cada passo olha o que já foi feito (p) e paga r quando o jogador recebe. As contas rodam no servidor.
const n = (k, v = 1) => S => [Math.min(v, S.st[k] || 0), v], any = (...k) => S => [Math.min(1, k.reduce((a, q) => a + (S.st[q] || 0), 0)), 1], free = () => [1, 1];
export const KIT = { grub: 250, sucata: 100, rango: 60 }, KIT_TOCA = 150;
export const BLOW = [
  { id: 'kit', n: 'Esta cidade é sua', d: 'Ela nasceu do seu BlowFly e só você mexe aqui. $GRUBZ paga quase tudo. Comece com este kit.', p: free, r: KIT, b: 'Receber o kit' },
  { id: 'coleta', n: 'Primeira coleta', d: 'Cada prédio produz um recurso. Toque nos balões em cima de 3 prédios.', p: n('collect', 3), r: { grub: 20, sucata: 60 } },
  { id: 'cresce', n: 'Evoluir ou construir?', d: 'A Sede define o nível máximo dos outros prédios. Um prédio novo soma produção na hora. Escolha um agora e faça o outro depois.', p: any('upg', 'build'), r: { grub: 30, gosma: 40 } },
  { id: 'larva', n: 'Dê trabalho a uma Larva', d: 'Toda cidade vem com 3 Larvas da casa. Escolha uma e toque num prédio com ★, o ofício certo dela.', p: n('posto'), r: { grub: 30, rango: 40 } },
  { id: 'voo', n: 'Asas novas', d: 'Voe com o Chefão e vença a primeira missão da campanha: 6 ovos dourados.', p: n('camp'), r: { grub: 50, muta: 4 } },
  { id: 'enfeite', n: 'Deixe com a sua cara', d: 'Coloque um cosmético no Urbanismo. Estilo aumenta a Toxicidade, que libera peças novas.', p: n('deco'), r: { grub: 60, i_jukebox: 1 } },
];
export const GRUB = [
  { id: 'kit', n: 'Bem-vindo à Toca', d: 'Seu Grub não precisa de BlowFly para jogar. Esta casa e este saldo são da sua conta.', p: free, r: { grub: KIT_TOCA }, b: 'Receber o kit' },
  { id: 'cresce', n: 'Treinar ou construir?', d: 'Treinar sobe o nível de um Grub. Construir melhora a Toca para todos eles.', p: any('treino', 'comodo'), r: { grub: 30 } },
  { id: 'bico', n: 'Primeiro bico', d: 'Bico é o que enche a sua Toca de $GRUBZ. Mande um Grub e receba na volta. O primeiro é rapidinho.', p: n('bico'), r: { grub: 30 } },
  { id: 'estagio', n: 'Estágio na cidade grande', d: 'Escolha uma cidade no mapa e mande um Grub trabalhar lá. Você ganha Selos, e o dono da cidade ganha recursos.', p: n('estagio'), r: { grub: 40, selo: 2 } },
];
// O que cada um faz no jogo, para a tela "Como jogar".
export const CAN = {
  blow: ['Manda numa ilha inteira: ruas, córregos, prédios e cosméticos', 'Voa com o Chefão: campanha, contratos do dia e maré', 'Ganha $GRUBZ e recursos da própria cidade', 'Recebe visitas, presentes e estagiários', 'Mistura venenos, monta conjuntos, cria bichos e pesca no píer', 'Cava o subsolo da ilha e constrói lá embaixo', 'Entra num enxame com as 3 Larvas da casa e disputa a Guerra Geral do mês', 'Sobe a trilha gratuita da temporada e troca peças no Mercado'],
  grub: ['Vive a história da Toca, com 18 episódios', 'Tem uma Toca com 3 cômodos para melhorar', 'Enfeita a Toca, dá festas e ergue um Monumento sem nível máximo', 'Treina os vermes: o nível fica na NFT', 'Ganha $GRUBZ em bicos e Selos em estágios', 'Pesca no píer da Toca, com um mar diferente a cada dia', 'Cava embaixo da Toca atrás de $GRUBZ e fósseis', 'Visita as cidades dos donos de BlowFly', 'Entra num enxame, luta no Cerco e na Guerra Geral do mês', 'Sobe a trilha gratuita da temporada e vende peças do baú no Mercado'],
};
// ---- Toca ----
export const COMODO = {
  quarto: { n: 'Dormitório', d: 'Mais Grubz em bico ao mesmo tempo', t: 'cortico', min: 1, f: l => `${l} ${l > 1 ? 'bicos' : 'bico'} por vez` },
  cozinha: { n: 'Cozinha', d: 'Grub de barriga cheia ganha mais no bico', t: 'burger', min: 0, f: l => `+${l * 20}% de $GRUBZ` },
  academia: { n: 'Academia', d: 'Mais experiência e treino até níveis maiores', t: 'arena', min: 0, f: l => `+${l * 2} de experiência, treino até o nível ${trainCap(l)}` },
};
export const CMAX = 5, trainCap = a => Math.min(10, 2 + 2 * a), comodoCost = (k, l) => [80, 200, 450, 900, 1600][l - COMODO[k].min], trainCost = lv => 50 * lv;
export const bicoPay = (lv, c) => Math.round((20 + 5 * lv) * (1 + .2 * c)), internPay = lv => 10 + 2 * lv, xpGain = a => 10 + 2 * a;
export const newToca = () => ({ grub: 0, m: { quarto: 1, cozinha: 0, academia: 0 }, tut: 0, st: {}, kit: 0 });
export const sum = l => l.reduce((o, r) => { for (const k in r) o[k] = (o[k] || 0) + r[k]; return o; }, {});
