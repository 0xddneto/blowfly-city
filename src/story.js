// História da campanha: uma cena antes e outra depois de cada missão.
// Fala: "quem@lugar texto". Quem: letra de CAST, ou B para o chefe do capítulo. Lugar: um prédio da cidade (opcional).
// O Chefão só zumbe. Quem traduz é o Ranço.
import { CHAPTERS } from './campaign.js';
import { PARTE2 } from './camp2.js';
export const CAST = {
  C: { n: 'Chefão', art: ['face', 1] }, R: { n: 'Ranço', art: ['grub', 7] }, G: { n: 'Gorgulho', art: ['grub', 42] }, M: { n: 'Meleca', art: ['grub', 101] },
  V: { n: 'Tia Varejeira', art: ['grub', 733] }, X: { n: 'Doutor Chorume', art: ['grub', 1204] }, I: { n: 'Gorgulhinho', art: ['grub', 2045] },
  F: { n: 'Seu Dedé', art: ['chefe', 12] },
};
const cap = [
  [ // 1. A primeira gosma
    ['R@sede Acorda, Chefão! A cidade nasceu ontem e já está fedendo que é uma beleza.|C@sede Bzz?|R@sede Isso mesmo, é toda sua. Mas dono de cidade tem que voar. Pega aqueles ovos antes que virem omelete.', 'R@sede Voou torto, mas voou. Gostei.|G@college Anotei a trajetória. Parece um rabisco, mas com personalidade.'],
    ['V@burger Ninguém trabalha de barriga vazia, meu filho. Leva essas marmitas quentinhas.|R@burger Não olha o que tem dentro. Eu olhei. Não dormi.', 'V@burger Voltou tudo lambido! Até a embalagem. Principalmente a embalagem.'],
    ['G@lab Chefão, captei um zumbido que não é nosso. É metálico. Mede a ilha metro por metro.|R@lab Drone. Só gente limpa usa drone.', 'G@lab Abri um deles. Tem um selo colado: LIMPEZA TOTAL S.A.|R@lab Nunca ouvi falar. Já não gostei.'],
    ['M@cortico Minha encomenda não chegou! Era meu creme de lama! Minha pele está ficando LISA!|R@cortico Alguém está roubando o correio do esgoto. Pega o ladrão e entrega o resto.', 'M@cortico Meu creme! Voltei a ser áspero. Obrigado, obrigado.|G@cortico O ladrão só levou cartas com endereço. Estranho.'],
    ['R@ferro Três lugares parados e cada um pede um ofício diferente. Médico não aperta parafuso.|M@ferro Eu apertei um uma vez. Era o nariz do meu primo.', 'R@ferro Cidade rodando. Escuta esse barulho horrível. Que orgulho.'],
    ['X@destila O córrego travou, colegas! Sem corrente, a gosma perde o buquê.|G@destila Tem que abrir na ordem da vazão, da nascente até a foz. Senão explode.', 'X@destila Que aroma! Notas de pneu, borracha e segredo.|G@destila Tinha um pano limpo entupindo o cano. Um pano LIMPO, Ranço.'],
    ['R@mall Apareceu isto na parede: DEDETIZAÇÃO SEXTA. TRAGA SEU VIZINHO.|M@mall Sexta é depois de amanhã! Eu tenho planos na sexta!|R@mall Então descobre quem assina isso.', 'G@college A assinatura diz: O Dedetizador, filial 1. Filial, Chefão. Existem outras.'],
    ['R@sede Eles vieram antes de sexta! Nem para respeitar o próprio panfleto!|C@sede BZZZ!|R@sede Você ouviu o Chefão. A Sede não cai.', 'R@sede De pé e mais suja do que antes. Perfeito.|V@sede Tem sopa para os feridos. E para os que fingiram.'],
    ['G@lab Última chance de juntar suprimento. E tem olheiro no céu.|M@lab Eu também estou de olho. Com um só, o outro está com medo.', 'R@sede Amanhã é sexta. Dorme, Chefão. Eu fico de guarda.|M@sede Ele dormiu em cinco segundos.'],
    ['B@sede BOM DIA, MORADORES. Aqui é o seu Dedetizador. Hoje tem desconto de cem por cento em vocês.|R@sede Chefão, cospe nesse homem.|C@sede BZZZZZ!', 'B@sede Isto não acabou! O Delegado vai saber! O GRANDE vai saber!|R@sede O grande o quê? Volta aqui e termina a frase!|G@sede Ele deixou a bomba. Vai ficar linda no terreno da frente.|V@sede Hoje a janta é por minha conta. Ninguém pergunta o que é.'],
  ],
  [ // 2. Cheiro de confusão
    ['R@mall Montaram uma base na Baixada Neon. Polícia sanitária. Farda passada a ferro, Chefão. A FERRO.|G@mall Se acharem os ovos na rua, é multa. Se acharem a gente, é balde.', 'M@mall Escondi o último ovo na boca. Acho que ele nasceu.'],
    ['G@college Um informante fugiu com a nossa lista de moradores. Nome, ofício e cheiro de cada um.|R@college Quem deu essa lista para ele?|G@college Eu... não faço ideia.', 'R@cortico Recuperamos a lista. Mas ela saiu da gaveta com a chave, e chave só tem aqui dentro.'],
    ['G@lab O dossiê da ilha está em pedaços pela cidade. A patrulha tem lanterna. Fique longe da luz.|M@lab Eu sou ótimo em me esconder! Ranço? Ranço, cadê você?', 'R@lab Li o dossiê. Diz que somos "ameaça ao bem-estar". Vou pôr numa moldura.'],
    ['V@burger A delegacia pediu lanche. Vamos entregar com um sorriso.|R@burger E enquanto eles mastigam, você lê o que estiver na mesa.', 'V@burger Comeram tudo e pediram a receita. Falei que o segredo é o amor. É mofo.'],
    ['R@arena A viatura vem pela avenida principal. Cada um no seu posto!|M@arena Meu posto pode ser embaixo da cama?', 'R@arena Bateram na barricada e pediram desculpa. São muito educados. Dá até raiva.'],
    ['G@destila Tem um microfone dentro do córrego. Eles ouvem tudo.|X@destila Então ouviram a minha ópera no banho. Lave com pressão máxima!', 'X@destila Microfone afogado. Últimas palavras dele: "que cheiro é esse".'],
    ['R@ferro São dois fugitivos e cada um corre para um lado.|M@ferro Igual aos meus olhos!', 'G@ferro Os dois tinham o mesmo cartão no bolso. Limpeza Total, de novo.'],
    ['R@sede Noite de sirene. Segura até a troca de turno deles.|V@sede Fiz café. Dá para usar de asfalto se precisar.', 'R@sede Amanheceu e ninguém foi preso. O Meleca foi multado por excesso de brilho.'],
    ['G@college Estão queimando as provas! Se perdermos isso, nunca saberemos quem manda no Delegado.|R@college Voa, Chefão. Rápido e sem fazer amigos.', 'R@college Uma foto meio queimada: cinco homens de uniforme e um sexto, enorme, com o rosto riscado.|G@college O... o Grande.|R@college Como você sabe o nome dele, Gorgulho?|G@college Estava escrito atrás.'],
    ['B@mall Mãos ao alto! Todas elas! Quantas mãos tem uma mosca? Não responda!|C@mall Bzz bzz bzz.|R@mall Ele disse seis. E que todas estão ocupadas.', 'B@mall Eu só cumpria ordens! A Vigilância assina os papéis! Falem com o Fiscal!|R@mall Deixou a viatura capotada de presente. A sirene não desliga nunca mais. Já amo.|M@mall Ranço, atrás da foto não tinha nada escrito. Eu olhei.|R@mall ... Eu também.'],
  ],
  [ // 3. Rango pesado
    ['V@burger Eles querem fechar as minhas cozinhas! Trinta anos sem uma única reclamação de quem sobreviveu!|R@burger Então hoje o balcão não para.', 'V@burger Vendemos tudo! Até o pano de prato. Pediram bis do pano de prato.'],
    ['V@burger O recheio fugiu da panela. De novo. Eu falei para tampar.|M@burger Ele me olhou nos olhos e disse "hoje não".', 'V@burger Peguei. Agora fica quietinho, recheio. Boa sessão para vocês dois na frigideira.'],
    ['R@ferro O óleo da semana vem pela avenida. É gordura que não acaba mais.|G@ferro Óleo usado quarenta vezes. Quase um vinho.', 'R@ferro A carga chegou. A rua ficou escorregando. O Meleca está descendo até agora.'],
    ['V@burger Roubaram a minha receita! Folha por folha!|G@burger Estão com a concorrência, debaixo de vigia.', 'V@burger Está completa? Leia o último ingrediente. Baixinho. Isso. Leve esse segredo para o túmulo.'],
    ['V@burger Cada bancada pede uma mão diferente. Médico corta, soldado bate, engenheiro frita.|M@burger E eu?|V@burger Você prova.', 'M@burger Provei tudo. Não sinto mais a minha metade de trás. Recomendo.'],
    ['X@destila O caldeirão empedrou. Abram pela nascente, com carinho e luvas.|R@destila Desde quando você usa luvas?|X@destila Desde que perdi as antigas dentro do caldo.', 'X@destila Achei as luvas! Estão macias.'],
    ['V@cortico Tem gente levando o meu tempero. Pequeno, rápido e muito salgado.|R@cortico Segue o rastro de sal.', 'G@cortico Os ladrões recebem em dinheiro limpo. Lavado e passado. A Limpeza Total paga todo mundo.'],
    ['R@burger Vistoria surpresa! Eles chegaram com prancheta VOADORA!|M@burger O papel não tem fim, Ranço! A burocracia tem asas!', 'R@burger Nota da vistoria: "indescritível". Vou aceitar como elogio.'],
    ['V@sede Hoje a vila inteira come de graça. Se vão nos fechar, que seja de barriga cheia.|R@sede Tia, isso foi bonito.|V@sede Cala a boca e carrega a panela.', 'V@sede Olha essa gente toda, Ranço. Nenhum prato limpo.|G@sede Tia... o que você faria se levassem alguém da sua família?|V@sede Eu ia buscar, meu filho. E você, o que está escondendo?|G@sede Nada! Belo ensopado.'],
    ['B@burger Este estabelecimento está INTERDITADO. Este prato, interditado. Aquela mosca, interditada!|V@burger Chefão, tire esse homem de cima da minha cozinha.|C@burger BZZZ!', 'B@burger Reprovado! Todos reprovados! O Reitor vai corrigir vocês!|V@burger E esqueceu o carimbo. Vou usar para marcar pão.|R@burger Dedetizador, Delegado, Fiscal. Alguém está subindo os degraus, Chefão. Falta ver a escada.'],
  ],
  [ // 4. Formatura
    ['G@college Bem-vindos à Serra da Gosma. Eu estudei aqui. Fui reprovado por respirar.|R@college O Reitor reprova verme por esporte. Vamos mudar a grade.', 'M@college Assisti à minha primeira aula! Não entendi nada! É assim mesmo?|G@college É exatamente assim.'],
    ['G@college Trabalho em grupo. Só funciona se cada um fizer a sua parte.|R@college Todo grupo tem um que não faz nada.|M@college Presente!', 'R@college Nota máxima. O Meleca apresentou. Ninguém sabe o quê.'],
    ['R@college O gabarito está debaixo das patrulhas. Tecnicamente, isto é pesquisa.|G@college Tecnicamente, é cola.', 'G@college A resposta de todas as questões é "limpar". Que prova horrível.'],
    ['R@arena O professor de educação física corre muito. Mas ele nunca viu você, Chefão.|C@arena Bzz!', 'R@arena Pegou o professor. Ele pediu para repetir o ano com a gente.'],
    ['X@lab Laboratório aberto! O reagente vai pela ordem da vazão. Se ficar roxo, corram.|M@lab E se ficar verde?|X@lab Bebam.', 'X@lab Ficou roxo! Que dia lindo!|R@lab Ele não correu. Ele nunca corre.'],
    ['V@burger Merenda antes do sinal! Estudante com fome vira filósofo.|R@burger E filósofo não paga aluguel.', 'V@burger Um aluno chorou. Disse que lembrava a casa dele. Ele morava num bueiro. Fiquei emocionada.'],
    ['R@college A reitoria mandou esvaziar o centro acadêmico.|M@college Mas é lá que fica o sofá!|R@college Pelo sofá, Chefão.', 'M@college O sofá sobreviveu. Tem coisas vivendo nele que votam na próxima eleição.'],
    ['G@college Dois fiscais fugiram com as notas. Lá também está a minha ficha antiga.|R@college O que tem na sua ficha, Gorgulho?|G@college Só... fotos da família.', 'R@college Achei a ficha. Gorgulho tem um irmão pequeno. Aluno levado pela reitoria. "Transferido para o pote."|M@college Que pote?|R@college Não comenta com ele. Ainda não.'],
    ['G@college Prova final. Tudo o que vocês aprenderam, sem consulta.|M@college Eu não aprendi nada.|G@college Então você está pronto.', 'R@college Passaram todos. Até o sofá.'],
    ['B@college SILÊNCIO! Aqui quem fala sou eu! Minhas bolas voltam, e vocês também vão voltar para o ralo!|R@college Chefão, dá zero para esse aí.', 'B@college Vocês não entendem... os córregos já estão secando. A Draga está ligada!|G@college E os alunos? Onde estão os alunos que você levou?|B@college No pote, com ele. Sempre com ele.|R@college Gorgulho. A gente precisa conversar.|G@college Depois, Ranço. Por favor. Depois.'],
  ],
  [ // 5. Água parada
    ['X@destila Meu córrego! Secou de madrugada! Isto é uma tragédia em três atos!|R@destila É a Draga. Uma máquina que bebe esgoto. Abre as válvulas, Chefão.', 'X@destila Pinga! Está pingando! Nunca um pingo me fez chorar tanto.'],
    ['G@ferro Tem rastro de óleo até a Refinaria Morta. A máquina tem sede e deixa pegadas.|M@ferro Máquina com pé. Hoje eu não durmo.', 'R@ferro O rastro para num portão com a mesma placa: LIMPEZA TOTAL, MATRIZ.'],
    ['R@lab Os planos da Draga estão bem guardados. Vamos entrar no escuro.|M@lab Eu brilho no escuro.|R@lab Você fica.', 'G@lab Li os planos. Ela não joga a gosma fora. Ela GUARDA. Eles secam a ilha para vender o terreno.|R@lab Limpar para vender. Era isso o tempo todo.'],
    ['R@destila A água volta pela comporta sul. Segura a refinaria até encher.|V@destila Trouxe almoço. E uma frigideira, para o caso de visita.', 'V@destila Teve visita. A frigideira precisa de conserto.'],
    ['G@ferro Comporta velha só obedece a ofício certo. É ferrugem com orgulho.|R@ferro Parece alguém que eu conheço.', 'R@ferro Abriu. Rangeu igual a mim de manhã.'],
    ['M@cortico A água parada chocou coisa demais. Tem ovo na lama, no sapato, no MEU sapato.|R@cortico Recolhe tudo antes que comecem a pedir mesada.', 'M@cortico Ficamos com um. Chama Sapatinho.'],
    ['V@burger A equipe da comporta está ilhada. Dois dias sem comer!|R@burger Dois dias?|V@burger Duas horas. Mas estão com cara de dois dias.', 'V@burger Comeram tudo e pediram para ficar ilhados mais um pouco.'],
    ['R@mall Estão vendendo água limpa escondida. Três galões, três fugitivos.|M@mall Água LIMPA? Tem criança nesta ilha!', 'R@mall Galões recuperados. O Doutor já está sujando tudo de volta. Com amor.'],
    ['G@destila Se abrirmos tudo de uma vez, a Draga engasga. Mas eles vão vir com tudo.|R@destila Então que venham.|G@destila Ranço, se alguma coisa der errado... cuida do pessoal.', 'R@destila Pressão no máximo! Ela engasgou! ... Gorgulho? Alguém viu o Gorgulho?|M@destila Ele saiu com uma lanterna. Foi na direção deles.'],
    ['B@destila GLUB. GLUB. ESTA UNIDADE VAI BEBER A SUA CIDADE. TENHA UM DIA LIMPO.|X@destila Devolva o meu córrego, seu aspirador de luxo!|C@destila BZZZZ!', 'X@destila Ela cospiu tudo! Meu bebê voltou! Olha essa espuma!|R@destila Ficou uma garra presa no fundo. Deixa. Combina.|M@sede Ranço, chegou uma carta. É do Gorgulho.|R@sede "Eu dei a lista a eles. Eles têm o meu irmão no pote. Me perdoem." ... Ah, menino.'],
  ],
  [ // 6. Guerra do esgoto
    ['R@sede Vieram todos, e pelo mar. O Dedetizador, o Delegado, o Fiscal, o Reitor e a Draga remendada.|M@sede E o Grande?|R@sede Vem atrás. Quem é grande sempre vem atrás.', 'R@sede A praia é nossa. Agora começa a parte difícil.'],
    ['V@burger Guerra se ganha com rango. Quero fogo em todas as panelas.|R@burger E se acabar o gás?|V@burger Usa a sopa de ontem. Ela já pega fogo sozinha.', 'V@burger Tropa alimentada. Sobrou um prato. É do Gorgulho. Ninguém toca.'],
    ['R@college Tem outros informantes no meio da gente. Assustados, como ele.|M@college E o que a gente faz com eles?|R@college Pega as cartas primeiro. Depois a gente pensa como gente. Como verme.', 'R@college Todos tinham alguém no pote. Todos. Não são traidores. São reféns.|C@college Bzz.|R@college O Chefão disse que vamos buscar cada um.'],
    ['R@arena Cada posto com o seu ofício, e debaixo de fogo. Sem heroísmo!|M@arena Eu posso ser um pouquinho herói?|R@arena Um pouquinho.', 'R@arena O Meleca segurou a trincheira sozinho.|M@arena Eu estava preso! Mas podem contar do outro jeito.'],
    ['X@destila Colegas, chegou a hora. Todo o meu córrego em cima deles.|R@destila Tem certeza, Doutor?|X@destila Ele nasceu para isto.', 'X@destila Que onda! Que cor! Ela levou três caminhões e o meu chapéu. Valeu cada centímetro.'],
    ['R@hospital Achamos o depósito dos potes. Leva comida e traz todos de volta.|V@hospital TODOS, Chefão. Conta duas vezes.', 'I@hospital O senhor é a mosca do meu irmão? Ele disse que o senhor vinha.|R@hospital E cadê ele, pequeno?|I@hospital Ele trocou de lugar comigo.'],
    ['R@arena Chega de defender. Agora quem persegue é a gente.|C@arena BZZ!|M@arena Eu não falo mosca, mas ESSA eu entendi.', 'R@arena Estão recuando para o porto. Pela primeira vez, são eles que correm.'],
    ['R@sede Última noite. Se a Sede cair, não tem amanhã.|V@sede Então não vai cair. Já fiz o café da manhã.', 'M@sede O sol nasceu. Está horrível. Está lindo.|R@sede De pé. Todo mundo de pé.'],
    ['R@mall Portões do porto. Entra sem luz e sai fazendo barulho.|I@mall Meu irmão está lá no fundo. Ele tem medo de escuro. Não conta que eu falei.', 'G@mall Chefão? Você... você veio? Depois de tudo?|R@mall Ele disse que o seu prato está esfriando, Gorgulho. Anda.|G@mall Escutem, eu descobri uma coisa sobre o Grande. A máscara. Ele nunca tira a máscara.'],
    ['B@sede VOCÊS SÃO UMA MANCHA. E eu passei a vida inteira tirando manchas.|G@sede Por que você nunca tira a máscara? Do que você tem vergonha?|B@sede CALEM-SE! LIMPEZA TOTAL!|R@sede Pela ilha, Chefão. Com tudo.|C@sede BZZZZZZZ!', 'M@sede A máscara caiu! Olhem! Olho vermelho, antena...|G@sede Ele é uma mosca. O Grande Dedetizador é uma MOSCA.|B@sede Eu nasci no esgoto. Riram do meu cheiro. Jurei que nunca mais ninguém ia sentir.|C@sede Bzz. Bzz bzz.|R@sede Ele disse... que você cheira a casa.|B@sede ...|V@sede Senta, menino. Tem um prato sobrando.|R@sede E foi assim que a ilha ficou de pé, com um faxineiro novo que não limpa nada.|R@sede A coroa é sua, Chefão. Não lava. Nunca.'],
  ],
  ...PARTE2.map(c => c.m.map(m => [m[3], m[4]])),
];
// Uma fala vira { who, n, art, at, tx }. O chefe do capítulo entra como modelo 3D.
export function scene(i, fim) {
  const c = i / 10 | 0, s = cap[c]?.[i % 10]?.[fim ? 1 : 0]; if (!s) return [];
  return s.split('|').map(l => { const m = /^(\w)(?:@(\w+))? (.*)$/.exec(l), b = m[1] === 'B', p = CAST[m[1]]; return { who: m[1], n: b ? CHAPTERS[c].boss : p.n, art: b ? ['chefe', c] : p.art, at: m[2] || 'sede', tx: m[3] }; });
}
