// Passeio guiado: escurece a tela, recorta uma coisa de cada vez e só avança quando a pessoa toca nela.
// O prêmio de cada etapa continua nas regras do jogo (guide.js). Aqui fica só o que aparece na tela, por isso recarregar volta ao começo da etapa.
import { BLOW, GRUB, KIT, KIT_TOCA } from './guide.js';
import { ico, nf } from './ui.js';
import { net } from './net.js';
const $ = i => document.getElementById(i), TOQUE = matchMedia('(pointer:coarse)');
const lista = l => `<ul class="rc">${l.map(([i, n, d]) => `<li>${ico(i)}<span><b>${n}</b> ${d}</span></li>`).join('')}</ul>`;
// Uma batida: n título, d texto, x extra, b botão de avançar. alvo: elemento da tela. chao: ponto do mapa, com toca() no toque.
// ok(): já aconteceu, segue sozinho. tela: painel que precisa estar aberto e como abrir. pre(): roda uma vez na entrada.
export const roteiro = c => {
  const S = () => c.S, sede = () => S().b.find(b => b.t === 'sede'), at = b => () => c.predio(typeof b === 'function' ? b() : b), sala = k => S().b.find(b => b.id === { quarto: 1, cozinha: 2, academia: 3 }[k] + (S().toca ? 9000 : 0));
  const mostra = (p, n, d, x) => ({ n, d, x, b: 'Continuar', tela: [p, () => c.A.open(p)], alvo: '#panel', ic: p });
  const st = k => S().st[k] || 0, tc = () => net.me.toca, cheio = () => S().b.filter(b => b.acc >= 1 && !b.up).sort((a, b) => b.acc - a.acc)[0];
  const livre = () => net.me.grubz.some(g => !g.larva && g.place === 'ninho');
  const ajudei = () => { const s = tc().st; return s.roca || s.turno || s.evento; };
  const fundo = n => [
    { n: 'Cave 3 casas', d: 'Toque no ponto marcado. Só dá para cavar ao lado de um túnel aberto, e as picaretas voltam com o tempo.', conta: () => [Math.min(3, n()), 3], ok: () => n() >= 3, chave: n, chao: () => c.rocha(), toca: () => c.cava(), sub: 1 },
    { n: 'Três andares para explorar', d: 'As abas trocam de andar. Aqui também ficam os fósseis e, na cidade, as máquinas que produzem embaixo da terra.', b: 'Continuar', sub: 1, alvo: '#sub' },
    { n: 'De volta para cima', d: 'Toque em Voltar para cima. Você volta aqui quando quiser, pelo botão Subsolo.', ok: () => c.mode === 'city', sub: 1, alvo: '#sub [data-a="subir"]' },
  ];
  return {
    blow: {
      kit: [
        { n: 'Bem-vindo à BlowFly City', d: 'Esta ilha nasceu do seu BlowFly. Aqui você coleta, constrói, polui e voa. Vou mostrar tudo, uma coisa de cada vez.', b: 'Vamos lá', pre: () => c.olha(null, 78) },
        { n: 'Esta é a sua Sede', d: 'É a cabeça do seu BlowFly. A cada nível ela fica mais tóxica e libera níveis maiores para os outros prédios.', b: 'Continuar', pre: () => c.olha(sede(), 40), chao: at(sede) },
        { n: 'Estes são os seus recursos', x: lista([['grub', '$GRUBZ', 'pagam quase tudo e aceleram o tempo'], ['sucata', 'Sucata', 'ergue prédios'], ['gosma', 'Gosma', 'alimenta córregos e obras'], ['rango', 'Rango', 'paga obras e encomendas'], ['muta', 'Mutagênio', 'é raro, para as peças fortes']]), b: 'Continuar', alvo: '#res' },
        { n: 'Um kit para começar', d: 'Pegue: é seu. Ele já paga a primeira evolução.', kit: KIT, b: 'Receber o kit', alvo: '#res' },
      ],
      coleta: [{ n: 'Colete a produção', d: 'Os prédios trabalham sozinhos, até com o jogo fechado. Toque no balão para recolher.', folga: 190, conta: () => [Math.min(3, st('collect')), 3], ok: () => st('collect') >= 3, chave: () => cheio()?.id, pre: () => cheio() && c.olha(cheio(), 34), alvo: () => cheio() && document.querySelector(`#labels [data-a="get:${cheio().id}"]`), chao: () => cheio() && c.predio(cheio()), toca: () => c.coleta(cheio()) }],
      cresce: [
        { n: 'Agora evolua a Sede', d: 'Toque nela para abrir.', ok: () => st('upg') || sede().up || c.panel === 'predio' && c.u.id === sede().id, pre: () => { c.close(); c.olha(sede(), 36); }, chao: at(sede), toca: () => c.abre(sede()) },
        { n: 'Toque em Evoluir', d: 'Aqui você vê o preço, o tempo da obra e quanto a produção sobe.', ok: () => st('upg') || sede().up, tela: ['predio', () => c.abre(sede())], alvo: () => document.querySelector('#panel [data-a^="up:"]:not(:disabled)')?.parentNode },
        { n: 'Acelere a obra', d: 'Obra leva tempo de verdade. Com $GRUBZ, ela termina na hora. Toque em Concluir.', ok: () => st('upg'), tela: ['predio', () => c.abre(sede())], alvo: '#panel [data-a^="skip:"]' },
        { n: 'Sua Sede mutou!', d: 'Todo prédio vai até o nível 10, e cada nível muda o visual. Com pressa, $GRUBZ termina qualquer obra na hora.', b: 'Continuar', pre: () => { c.close(); c.olha(sede(), 30); }, chao: at(sede) },
      ],
      larva: [
        { n: 'Conheça a sua tropa', d: 'Toque em Grubz. Toda cidade vem com 3 Larvas da casa, e os seus NFTs Grubz também aparecem aqui.', ok: () => st('posto') || c.panel === 'grubz', pre: () => c.close(), alvo: '#dock [data-a="open:grubz"]' },
        { n: 'Dê trabalho a uma Larva', d: 'Quem trabalha aumenta a produção. A estrela marca o prédio certo para o ofício dela.', ok: () => st('posto'), tela: ['grubz', () => c.A.open('grubz')], alvo: () => document.querySelector('#panel .btn.ok') || document.querySelector('#panel [data-a^="post:predio"]') },
      ],
      voo: [
        { n: 'Hora de voar', d: 'Toque em Voar para assumir o Chefão.', ok: () => st('camp') || c.panel === 'voo', pre: () => c.close(), alvo: '#dock .fly' },
        { n: 'Primeira missão', d: TOQUE.matches ? 'Pegue 6 ovos dourados. O direcional leva para a frente, para trás e para os lados. Arraste a tela para guiar a mosca.' : 'Pegue 6 ovos dourados. Segure W e guie a mosca com o mouse. A e D são manobras laterais, e o clique cospe gosma.', ok: () => st('camp'), tela: ['voo', () => { c.u.ch = 0; c.A.open('voo'); }], alvo: '#panel [data-a="fly:c0"]' },
      ],
      enfeite: [
        { n: 'Desenhe a sua cidade', d: 'Toque em Urbanismo.', ok: () => st('deco') || c.mode === 'edit', pre: () => c.close(), alvo: '#dock [data-a="urban"]' },
        { n: 'Tudo pode mudar', d: 'Aqui você muda ruas, córregos e relevo, troca prédios de lugar e coloca cosméticos.', b: 'Continuar', ok: () => st('deco'), alvo: '#bar', edita: 1 },
        { n: 'Coloque um cogumelo', d: 'Toque no ponto marcado. Cada peça só cabe onde faz sentido: esta vai na terra.', ok: () => st('deco'), pre: () => c.semeia(), chao: () => c.vaga && c.ponto(c.vaga), toca: () => c.planta(), edita: 1 },
        { n: 'Ficou ótimo', d: 'Peças somam Estilo, que aumenta a Toxicidade e libera peças novas. Toque em Pronto.', ok: () => c.mode === 'city', alvo: '#bar [data-a="done"]', edita: 1 },
        mostra('construir', 'Construir', 'Prédios novos somam produção. Escolha um e toque num terreno livre.'),
        mostra('ilha', 'Ilha', 'Compre terrenos sobre o mar, troque a cor da água e suba a Toxicidade.'),
        mostra('oficina', 'Oficina', 'Fabrique cosméticos raros e melhore a cidade inteira.'),
        mostra('loja', 'Loja', 'Use $GRUBZ para acelerar obras, amadurecer canteiros e dobrar a produção.'),
        mostra('missoes', 'Missões', 'Encomendas trocam recurso por $GRUBZ. O guia da cidade paga a cada meta.'),
        mostra('mochila', 'Mochila', 'Peças ganhas ou fabricadas esperam aqui até você colocar no mapa.'),
        mostra('enxame', 'Enxame', 'Junte-se a outros donos para lutar no Cerco e na Guerra Geral do mês.'),
        mostra('mare', 'Maré tóxica', 'De tempos em tempos o mar sobe e traz uma criatura. Vença no voo para ganhar pérolas.'),
        { ...mostra('mapa', 'Arquipélago', 'Cada BlowFly tem uma ilha. Visite os vizinhos e deixe presentes: os dois ganham.'), pre: () => { } },
        mostra('temporada', 'Temporada e Mercado', 'Jogar já sobe a temporada, que é grátis. Ela, o Mercado e as peças lendárias ficam na Loja.'),
      ],
      cava: [
        { n: 'Evolua a Sede', d: 'O subsolo abre com a Sede no nível 2. Toque em Evoluir ou em Concluir.', ok: () => S().sub || st('cava') >= 3, tela: ['predio', () => c.abre(sede())], alvo: () => document.querySelector('#panel [data-a^="skip:"], #panel [data-a^="up:"]') },
        { n: 'Existe outro mapa embaixo', d: 'Toque em Subsolo. É aqui que ficam os túneis, os fósseis e as máquinas.', ok: () => c.mode === 'sub' || st('cava') >= 3, pre: () => c.close(), alvo: '#dock [data-a="descer"]' },
        ...fundo(() => st('cava')),
      ],
      jogo: [
        { n: 'Jogos do Chefão', d: 'Toque em Jogos. Tem os que são só seus e os que você joga com os Grubz.', ok: () => st('jogo') || c.panel === 'jogos', pre: () => { c.close(); c.u.jp = 'blow'; }, alvo: '#dock [data-a="open:jogos"]' },
        { n: 'Argolas no Cano', d: 'Voe por dentro do cano e atravesse as argolas. São 10 níveis em cada jogo.', ok: () => st('jogo'), tela: ['jogos', () => { c.u.jp = 'blow'; c.A.open('jogos'); }], alvo: '#panel [data-a^="jogar:argolas"]' },
      ],
      vila: [
        { n: 'Quem mora na sua ilha', d: 'Toque em Vila. Cada ilha recebe até 7 Grubz, seus ou de outras pessoas.', ok: () => c.panel === 'vila', pre: () => c.close(), alvo: '#dock [data-a="open:vila"]' },
        { ...mostra('vila', 'Roça coletiva', 'Os Grubz plantam, regam e colhem juntos. A cidade fica com parte da safra.'), alvo: '#panel [data-v="roca"]' },
        { ...mostra('vila', 'Evento em grupo', 'Uns pedem 2 ou 3 Grubz. Outros só acabam com os Grubz e o Chefão juntos.'), alvo: '#panel [data-v="evento"]' },
        { n: 'Chat da ilha', d: 'Toque no balão de conversa. Só quem mora na ilha entra, e você é o moderador.', ok: () => c.panel === 'chat', pre: () => c.close(), alvo: '#side [data-a="open:chat"]' },
        { ...mostra('chat', 'Converse com a ilha', 'Mande texto, emoji ou GIF. Toque numa mensagem para apagar ou silenciar quem escreveu.'), alvo: '#panel .cx' },
        mostra('turma', 'Minha turma', 'Tem mais de um NFT na carteira? Aqui você troca de personagem na hora e recebe de todos de uma vez.'),
        { n: 'E ainda tem mais', x: lista([['casa', 'Só você constrói', 'Grubz ajudam, mas não mudam o mapa'], ['onda', 'Pesca', 'começa quando você coloca um píer'], ['mosca', 'Campanha', 'são 120 missões, com 12 chefes'], ['estrela', 'Guia da cidade', 'toque em Ir fazer e ele leva você até a meta']]), b: 'Jogar sozinho', pre: () => c.close() },
      ],
    },
    grub: {
      kit: [
        { n: 'Bem-vindo à Toca', d: 'Seu Grub não precisa de BlowFly para jogar. A casa dele é sua e fica na ilha de um BlowFly. Vou mostrar tudo, uma coisa de cada vez.', b: 'Vamos lá', pre: () => c.olha(null, 52) },
        { n: 'Este é o Dormitório', d: 'Ele define quantos Grubz trabalham fora ao mesmo tempo. A Toca ainda ganha Cozinha e Academia.', b: 'Continuar', pre: () => c.olha(sala('quarto'), 30), chao: at(() => sala('quarto')) },
        { n: 'Um kit para começar', d: '$GRUBZ paga tudo na Toca. Selos vêm dos estágios e compram peças raras.', kit: { grub: KIT_TOCA }, b: 'Receber o kit', alvo: '#vis' },
      ],
      cresce: [
        { n: 'Abra a sua Toca', d: 'Toque em Cuidar da Toca. É daqui que você manda nos Grubz.', ok: () => tc().st.treino || c.panel === 'toca', pre: () => c.close(), alvo: '#vis [data-a="open:toca"]' },
        { n: 'Treine um Grub', d: 'O nível sobe na hora e fica gravado no Grub. Nível maior ganha mais no bico.', ok: () => tc().st.treino, tela: ['toca', () => c.A.open('toca')], alvo: '#panel [data-a^="treinar:"]:not(:disabled)' },
        { n: 'Construa a Cozinha', d: 'Grub de barriga cheia ganha 20% a mais em cada bico.', ok: () => tc().m.cozinha || tc().grub < 80, tela: ['toca', () => c.A.open('toca')], alvo: '#panel [data-a="comodo:cozinha"]' },
        { n: 'A Toca cresceu!', d: 'Cada cômodo vai até o nível 5 e muda de cara no caminho.', b: 'Continuar', pre: () => { c.close(); c.olha(sala('cozinha') || sala('quarto'), 28); }, chao: at(() => sala('cozinha') || sala('quarto')) },
      ],
      bico: [
        { n: 'Mande um Grub no bico', d: 'Bico é o que enche a Toca de $GRUBZ. O primeiro é rapidinho.', ok: () => tc().st.bico || c.fora('bico'), tela: ['toca', () => c.A.open('toca')], alvo: '#panel [data-a^="bico:"]:not(:disabled)' },
        { n: 'Enquanto ele trabalha', d: 'Dê festas, compre enfeites e erga o Monumento ao Verme, que não tem nível máximo.', b: 'Continuar', ok: () => tc().st.bico, tela: ['toca', () => c.A.open('toca')], alvo: () => { const e = document.querySelector('#panel [data-a="monumento"]'); return e?.closest('.card'); } },
        { ...mostra('pesca', 'Pesca', 'No píer da Toca, o mar muda a cada dia. Toque na hora certa para puxar o peixe.'), ok: () => tc().st.bico },
        { ...mostra('enxame', 'Enxame', 'Seus Grubz lutam no Cerco e na Guerra Geral ao lado de outros jogadores.'), ok: () => tc().st.bico },
        { ...mostra('temporada', 'Temporada', 'Jogar já faz você subir de degrau. A trilha é grátis e tem prêmio em todos.'), ok: () => tc().st.bico },
        { n: 'Receba o pagamento', d: 'Quando o tempo acabar, toque em Receber.', ok: () => tc().st.bico, tela: ['toca', () => c.A.open('toca')], alvo: () => { const e = document.querySelector('#panel [data-a^="back:"]'); return e?.disabled ? e.closest('.mi') : e; } },
      ],
      estagio: [
        { n: 'Conheça o arquipélago', d: 'Toque em Mapa. Cada ponto é a cidade de um dono de BlowFly.', ok: () => tc().st.estagio || c.away?.f || c.panel === 'mapa', pre: () => c.close(), alvo: '#vis [data-a="open:mapa"]' },
        { n: 'Visite uma cidade', d: 'Já escolhi uma para você. Toque em Visitar.', ok: () => tc().st.estagio || c.away?.f, tela: ['mapa', () => c.A.open('mapa')], sempre: () => c.vizinho(), alvo: '#panel [data-a^="visit:"]' },
        { n: 'Peça um estágio', d: 'Aqui seus Grubz trabalham para o dono da cidade. Toque em Estágio.', ok: () => tc().st.estagio || c.panel === 'estagio', pre: () => c.close(), alvo: '#vis [data-a="open:estagio"]' },
        { n: 'Envie um Grub', d: 'Você ganha Selos e experiência, e o dono da cidade ganha recursos.', ok: () => tc().st.estagio, tela: ['estagio', () => c.A.open('estagio')], alvo: '#panel [data-a^="estagio:"]:not(:disabled)' },
        { n: 'De volta para casa', d: 'Toque em Voltar à Toca. O pagamento do estágio espera lá.', ok: () => c.away?.toca || net.me.flies.length, pre: () => c.close(), alvo: '#vis [data-a="home"]' },
      ],
      cava: [
        { n: 'Receba o estágio', d: 'Seu Grub já voltou. Toque em Receber para ele ficar livre.', ok: livre, tela: ['toca', () => c.A.open('toca')], alvo: () => { const e = document.querySelector('#panel [data-a^="back:"]'); return e?.disabled ? e.closest('.mi') : e; } },
        { n: 'Existe outro mapa embaixo', d: 'Toque em Subsolo. Embaixo da Toca tem $GRUBZ, baús e fósseis.', ok: () => c.mode === 'sub' || (tc().st.cava || 0) >= 3, pre: () => c.close(), alvo: '#vis [data-a="descer"]' },
        ...fundo(() => tc().st.cava || 0),
      ],
      jogo: [
        { n: 'Jogos do Grub', d: 'Toque em Jogos. Tem os que são só do Grub e os que ele joga com a ilha toda.', ok: () => tc().st.jogo || c.panel === 'jogos', pre: () => c.close(), alvo: '#vis [data-a="open:jogos"]' },
        { n: 'Escorregador do Esgoto', d: 'Desça o cano, desvie e pule. São 10 níveis em cada jogo.', ok: () => tc().st.jogo, tela: ['jogos', () => c.A.open('jogos')], alvo: '#panel [data-a^="jogar:corrida"]' },
      ],
      vila: [
        { n: 'Você mora numa ilha', d: 'Toque em Vila. A cidade é de um dono de BlowFly, e até 7 Grubz moram nela.', ok: () => ajudei() || c.panel === 'vila', pre: () => c.close(), alvo: '#vis [data-a="open:vila"]' },
        { ...mostra('vila', 'Evento em grupo', 'Uns pedem 2 ou 3 Grubz. Outros só acabam com os Grubz e o Chefão juntos.'), alvo: '#panel [data-v="evento"]', ok: ajudei },
        { n: 'Ajude na roça coletiva', d: 'Ninguém fecha a safra sozinho. Toque em Mandar um Grub.', ok: ajudei, tela: ['vila', () => c.A.open('vila')], alvo: () => document.querySelector('#panel [data-a^="ajudar:"][data-a$=",roca"]:not(:disabled)') || document.querySelector('#panel [data-a^="turno:"]') },
        { n: 'Chat da ilha', d: 'Toque no balão de conversa. Só quem mora na ilha entra, e o dono do BlowFly é o moderador.', ok: () => c.panel === 'chat', pre: () => c.close(), alvo: '#side [data-a="open:chat"]' },
        { ...mostra('chat', 'Converse com a ilha', 'Mande texto, emoji ou GIF. Se algo incomodar, toque na mensagem para denunciar ao dono da ilha.'), alvo: '#panel .cx' },
        mostra('turma', 'Minha turma', 'Tem mais de um NFT na carteira? Aqui você troca de personagem na hora e recebe de todos de uma vez.'),
        { n: 'E ainda tem mais', x: lista([['rango', 'Minha roça', 'quatro canteiros só seus, na Toca'], ['raio', 'Obras', 'apresse as construções do dono e ganhe $GRUBZ'], ['worm', 'Turno na ilha', 'o Grub trabalha para a cidade'], ['estrela', 'História da Toca', 'toque em Ir fazer e ela leva você até a tarefa']]), b: 'Jogar sozinho', pre: () => c.close() },
      ],
    },
  };
};
let P = null, k = '', j = 0, i0 = -1, chave = null, c = null, alvo = null, livre = true, some = 0, calma = 0, modo = '', gh = '', pago = '', pulo = 0, pausa = false;
const total = { blow: BLOW, grub: GRUB };
const passos = t => total[t].map(s => P[t][s.id].length), conta = (t, i) => passos(t).slice(0, i).reduce((a, b) => a + b, 0);
export const batida = () => k ? { k, j, q: at() } : null;
// Nas telas do jogo, o cartão mostra o mesmo desenho do botão que abre aquela tela.
const icone = p => { const e = document.querySelector(`#dock [data-a="open:${p}"] svg, #side [data-a="open:${p}"] svg, #tide[data-a="open:${p}"] svg`); return e && `<span class="pic bt">${e.outerHTML}</span>`; };
const at = () => P[k.split(':')[0]][k.split(':')[1]][j];
export function inicia(ctx) {
  c = ctx; P = roteiro(c);
  // Fora do recorte, nada responde: é isso que garante que a pessoa veja cada parte antes de seguir.
  const barra = e => {
    if (livre || e.target.closest?.('#guia,#toast,#furo,#rel')) return; const q = at(), dentro = alvo?.contains(e.target);
    if (dentro && (!q.b || e.type === 'wheel' || e.type === 'pointerdown')) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.type === 'click') { const g = $('guia'); g.classList.remove('nao'); void g.offsetWidth; g.classList.add('nao'); }
  };
  for (const t of ['pointerdown', 'click', 'dblclick']) addEventListener(t, barra, true); addEventListener('wheel', barra, { capture: true, passive: false });
  addEventListener('keydown', e => { if (!livre && !e.target.closest?.('#rel') && !['tab', 'enter', ' ', 'shift'].includes(e.key.toLowerCase())) { e.stopImmediatePropagation(); } }, true);
  $('furo').addEventListener('click', () => { const q = k && at(); if (q?.toca) q.toca(); passeio(); });
}
export const avanca = () => { if (k && at()?.b) { j++; chave = null; passeio(); } };
export const pular = () => { if (pulo) { pulo = 0; return c.premio(1); } pulo = 1; setTimeout(() => { pulo = 0; passeio(); }, 4000); passeio(); };
function apaga() { if (k || !livre) { k = ''; alvo = null; livre = true; $('furo').hidden = true; } }
// Escolhe a batida da vez. Roda a cada 250 ms e depois de cada ação.
export function passeio() {
  const g = $('guia'), q = c.track(); if (c.mode !== modo) { modo = c.mode; calma = performance.now(); }
  const on = q && !q.end && (modo === 'city' || modo === 'edit' || modo === 'sub'); document.body.classList.toggle('tut', !!q); if (!on) { apaga(); if (!q?.end && gh) { gh = ''; g.hidden = true; } return on; }
  const t = q.k + ':' + q.s.id, l = P[q.k][q.s.id]; if (pausa = c.panel === 'turma' && l[t === k ? j : 0]?.tela?.[0] !== 'turma') { livre = true; alvo = null; chave = null; $('furo').hidden = true; g.hidden = true; gh = ''; return; } // trocar de personagem nunca fica preso no tutorial
  if (t !== k || q.i !== i0) { k = t; i0 = q.i; j = 0; chave = null; pago = ''; }
  while (j < l.length && l[j].ok?.()) { j++; chave = null; }
  if (j >= l.length) { livre = true; alvo = null; $('furo').hidden = true; g.hidden = true; gh = ''; if (q.st[0] < q.st[1]) { j = 0; return; } if (pago !== t && performance.now() - calma > (q.s.id === 'voo' ? 2200 : 500)) { pago = t; setTimeout(() => { if (pago === t) pago = ''; }, 5000); c.premio(); } return; }
  const b = l[j], ch = j + ':' + (b.chave?.() ?? ''); if (!b.edita && modo === 'edit') c.A.done(); if (b.edita && modo !== 'edit') c.A.urban(); if (b.sub && modo === 'city') c.A.descer(); if (!b.sub && modo === 'sub') c.A.subir();
  document.body.classList.toggle('giro', b.alvo === '#panel');
  if (ch !== chave) { chave = ch; some = performance.now(); if (b.pre) b.pre(); else if (!b.tela && !b.edita && c.panel) c.close(); rola = 1; }
  if (b.tela && c.panel !== b.tela[0]) { b.tela[1](); rola = 1; } b.sempre?.();
  const n = conta(q.k, q.i) + j + 1, N = conta(q.k, total[q.k].length), m = b.conta?.();
  const h = `<div class="gt">${b.ic && icone(b.ic) || `<span class="pic">${c.rosto(q.k)}</span>`}<div><small>${n} de ${N}</small><b>${b.n}</b></div></div>${b.d ? `<p class="tx">${b.d}</p>` : ''}${b.x || ''}${m ? `<div class="pg" role="progressbar" aria-valuenow="${m[0]}" aria-valuemax="${m[1]}"><i style="width:${m[0] / m[1] * 100}%"></i></div>` : ''}${b.kit ? `<p class="kt">${Object.entries(b.kit).map(([r, v]) => `<span class="co">${ico(r)}${nf(v)}</span>`).join('')}</p>` : ''}${b.b ? `<button class="btn p w" data-a="gnext">${b.b}</button>` : ''}<div class="pt2"><i style="width:${n / N * 100}%"></i></div>${n < N ? `<button class="lk" data-a="gskip">${pulo ? 'Toque de novo para pular e receber tudo' : 'Pular o tutorial'}</button>` : ''}${net.me.flies.length + net.me.grubz.filter(g => !g.larva).length > 1 && c.mode === 'city' ? '<button class="lk" data-a="open:turma">Trocar de personagem</button>' : ''}`;
  g.hidden = false; g.classList.remove('fim'); if (h !== gh) { const nova = h.slice(0, 200) !== gh.slice(0, 200); g.innerHTML = gh = h; if (nova) { g.classList.remove('nw'); void g.offsetWidth; g.classList.add('nw'); } } mira();
}
let rola = 0, rf = '', cw = 0, ce = 0;
// Cola o recorte no alvo e procura um canto livre para o cartão. Roda em todo quadro, porque a câmera se mexe.
export function mira() {
  if (!k || pausa || !['city', 'edit', 'sub'].includes(c.mode)) return; const b = at(); if (!b) return; const f = $('furo'), g = $('guia'), W = innerWidth, H = innerHeight; let r = null, e = typeof b.alvo === 'function' ? b.alvo() : b.alvo && document.querySelector(b.alvo);
  if (e && !e.offsetParent && getComputedStyle(e).position !== 'fixed') e = null;
  if (e) { if (rola) { rola = 0; if (e.closest('.bd') || e.closest('#dock,#bar')) e.scrollIntoView({ block: 'center', inline: 'center' }); } const q = e.getBoundingClientRect(); if (q.width) r = [q.left - 6, q.top - 6, q.width + 12, q.height + 12]; }
  const mapa = !r && b.chao?.(); if (mapa) r = mapa; alvo = r && !mapa ? e : null; if (r) some = performance.now();
  // Se o alvo não aparecer em 4 s, a tela destrava: melhor uma pessoa solta do que presa.
  livre = !r && !b.b && performance.now() - some > 4000; f.hidden = livre; f.classList.toggle('nada', !r); f.classList.toggle('map', !!(mapa && b.toca)); f.classList.toggle('olha', !!b.b);
  if (r) { r = [Math.max(4, r[0]), Math.max(4, r[1]), 0, 0].map((v, i) => i < 2 ? v : i === 2 ? Math.min(W - 4, r[0] + r[2]) - Math.max(4, r[0]) : Math.min(H - 4, r[1] + r[3]) - Math.max(4, r[1])); }
  const [x, y, w, h] = r || [W / 2, H / 2, 0, 0]; f.style.cssText = `left:${x}px;top:${y}px;width:${Math.max(0, w)}px;height:${Math.max(0, h)}px`; f.classList.toggle('alto', y < 90);
  cw = g.offsetWidth; ce = g.offsetHeight; const id = [Math.round(x / 6), Math.round(y / 6), Math.round(w / 6), Math.round(h / 6), cw, ce, W, H].join(); if (id === rf) return; rf = id;
  const m = 18, s = f.classList.contains('olha') ? 0 : 46, cx = x + w / 2 - cw / 2, cy = y + h / 2 - ce / 2, fg = b.folga || 0, l = r ? [[x + w + m, cy], [x - cw - m, cy], [cx, y - ce - m - s], [cx, y + h + m + fg + (y < 90 ? s : 0)], [m, m], [W - cw - m, m], [m, H - ce - m], [W - cw - m, H - ce - m], [W / 2 - cw / 2, m], [W / 2 - cw / 2, H - ce - m]] : [[W / 2 - cw / 2, H * .5 - ce / 2]];
  let best = null, bs = 1e18; l.forEach(([a, d], i) => { a = Math.max(8, Math.min(W - cw - 8, a)); d = Math.max(8, Math.min(H - ce - 8, d)); const ov = Math.max(0, Math.min(a + cw, x + w + 8) - Math.max(a, x - 8)) * Math.max(0, Math.min(d + ce, y + h + 8 + fg) - Math.max(d, y - 8)), v = ov * 10 + Math.hypot(a + cw / 2 - x - w / 2, d + ce / 2 - y - h / 2) + i * 3; if (v < bs) { bs = v; best = [a, d]; } });
  g.style.left = best[0] + 'px'; g.style.top = best[1] + 'px';
}
