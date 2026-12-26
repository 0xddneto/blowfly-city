// O Ralo: 12 descidas de 12 andares embaixo da cidade, e depois o Ralo Sem Fundo.
// Tudo sai de uma semente: o servidor e o navegador montam a mesma porta sem trocar nada além do número dela.
// S.ralo = { i: descida, a: andar, m: mutações, v: cascas, ck: mutações no último abrigo, of: ofertas, n: andares vencidos, rec: recorde do Sem Fundo }
import { rng } from './state.js';
export const ANDARES = 12, FUNDO = 12, CASCAS = 3, ABRIGO = 4, TETO_M = 3;
export const RALOS = [
  { n: 'Ralo da Pia', d: 'Debaixo da cozinha, o eco ainda pede silêncio.', b: ['Quem achar isto: o encanamento é meu, a bagunça também. Assinado, Dona Bicheira, a primeira.', 'Cheguei de carona em um sofá boiando. Não tinha ilha. Tinha uma pia entupida e muita vontade.', 'Desentupi a pia com a mão. Saiu um verme. Ele disse bom dia. Foi assim que começou.'] },
  { n: 'Ralo da Baixada', d: 'O som da rua desce até aqui e volta torto.', b: ['O verme se chamava Primeiro. Pedi um ofício para ele. Ele respondeu: todos.', 'Hoje ergui uma parede com caixote de feira. Caiu. Ergui de novo com chiclete. Ficou.', 'Já somos nove. O Primeiro inventou o almoço. Eu inventei o atraso.'] },
  { n: 'Ralo da Gordura', d: 'As paredes escorregam e o cheiro abraça.', b: ['Abrimos uma chapa. Vendemos um lanche. O freguês voltou com a família e com a mudança.', 'A gordura desce e vira chão. O chão vira bairro. Ninguém me avisou que era tão simples.', 'Pintei uma placa: BF. O Primeiro perguntou o que era. Respondi: Bom Fedor.'] },
  { n: 'Ralo da Escola', d: 'Alguém ainda faz a chamada no escuro.', b: ['As larvas não param de perguntar. Fiz uma escola para elas perguntarem umas às outras.', 'Primeira lição: tudo que cai no ralo vai para algum lugar. Segunda: esse lugar é aqui.', 'O melhor aluno é um menino de olhos vermelhos que odeia o próprio cheiro. Vou conversar com ele amanhã.'] },
  { n: 'Ralo da Refinaria', d: 'Aqui a gosma corre para cima quando ninguém olha.', b: ['Não conversei com o menino. Tinha vazamento. Sempre tem vazamento.', 'O córrego mudou de cor sozinho. O Primeiro provou. Mudou de cor também.', 'O menino foi embora em um barco limpo. Deixou o caderno. Todas as páginas dizem a mesma coisa: sabão.'] },
  { n: 'Ralo do Porto', d: 'O mar bate do lado de fora e quer entrar.', b: ['Procurei o barco por sete marés. O mar devolve tudo, menos quem não quer voltar.', 'Se ele voltar com raiva, a porta fica aberta. Anotei isto em todos os canos.', 'Construí o porto virado para o lado que ele foi. Vai que ele esqueceu o caminho.'] },
  { n: 'Ralo do Sabonete', d: 'Escorregadio, perfumado e muito suspeito.', b: ['Chegou uma caixa de sabonetes pelo correio. Sem remetente. Usei para calçar a mesa.', 'O Primeiro está velho. Ele diz que é só poeira. Verme não junta poeira.', 'Fizemos uma festa sem motivo. O motivo era ele. Todo mundo fingiu que não sabia.'] },
  { n: 'Ralo do Armário', d: 'Roupas penduradas andam quando a luz apaga.', b: ['Ele me pediu para guardar o chapéu dele. Guardei no lugar mais fundo que existe.', 'O Primeiro foi dormir e virou chão. Um chão bom, macio. É em cima dele que fica a praça.', 'Não chorei. Choveu dentro de casa por três dias, mas não chorei.'] },
  { n: 'Ralo do Picadeiro', d: 'A plateia bate palmas. Não há plateia.', b: ['As larvas dele montaram um circo para eu rir. O leão era um rato de peruca. Ri tanto que assustei o leão.', 'Cada larva aprendeu um pedaço do que ele sabia. Juntas, elas sabem tudo. Era esse o plano dele.', 'Agora entendi: uma cidade é um verme muito grande, feito de vermes pequenos.'] },
  { n: 'Ralo do Congelador', d: 'O tempo aqui embaixo ficou preso no gelo.', b: ['Congelei uma cópia de cada cheiro bom, para o caso de alguém querer apagar todos.', 'Ouvi falar de uma mulher que perdeu o nariz. Mandei um pote de sopa. Voltou lavado.', 'Mandei outro. Voltou lavado de novo, mas com um bilhete: obrigada, não senti nada.'] },
  { n: 'Ralo das Nuvens', d: 'Chove para cima. Leve um guarda-chuva virado.', b: ['Minhas asas não abrem mais direito. Desço melhor do que subo. Então vou descer.', 'Antes de ir, escolhi quem fica com a cidade: quem não perguntar quanto vale.', 'Nasceu uma mosquinha na Sede. Não chora, só faz Bzz. Os vermes já obedecem.'] },
  { n: 'Ralo da Fundadora', d: 'No fim do cano tem uma luz acesa.', b: ['Se você leu até aqui, já sabe mais desta cidade do que eu. Ela muda toda vez que durmo.', 'O chapéu do Primeiro está na parede. Pode olhar. Só não pode limpar.', 'O bule está no fogo e a cadeira é sua. Eu continuo descendo, porque ninguém descobriu ainda onde isto acaba. Bzz, Chefão.'] },
  { n: 'Ralo Sem Fundo', d: 'Não acaba. A graça é ver até onde você vai.', b: [] }];
export const PRECO = { 3: 'bule', 7: 'lampiao', 11: 'ralodouro' }; // peça no fim da 4ª, da 8ª e da 12ª descida
export const LEIS = {
  breu: { n: 'Apagão', d: 'Quase não se enxerga' }, vento: { n: 'Ventania', d: 'O vento empurra e muda de lado' }, vidro: { n: 'Casca de vidro', d: 'Você causa e recebe 50% mais dano' }, ninhada: { n: 'Ninhada', d: 'Cada drone derrubado solta dois menores' },
  ima: { n: 'Cano magnético', d: 'Os tiros inimigos fazem curva na sua direção' }, bolhao: { n: 'Gosma pesada', d: 'Tiros inimigos lentos e enormes' }, pressa: { n: 'Descarga', d: '20% menos tempo, 40% mais prêmio' }, bussola: { n: 'Sem bússola', d: 'A seta só aparece de perto' } };
// Mutações: valem até o fim da descida e sobem até o nível 3.
export const MUTA = {
  ferrao: { n: 'Ferrão duplo', d: '+20% de dano' }, casca: { n: 'Casca grossa', d: '+25% de vida' }, asa: { n: 'Asa extra', d: '+10% de velocidade' }, bico: { n: 'Bico nervoso', d: 'Cospe 20% mais rápido' }, leque: { n: 'Cuspe em leque', d: 'Mais duas gosmas por cuspida, com um terço do dano' }, vampiro: { n: 'Sede de óleo', d: 'Cada inimigo derrubado cura 4 de vida' },
  ima: { n: 'Pata grudenta', d: 'Puxa itens de mais longe' }, bolha: { n: 'Bolha protetora', d: 'Segura um golpe e volta em 15 s' }, relogio: { n: 'Relógio de barro', d: '+15% de tempo' }, furia: { n: 'Fúria', d: '+40% de dano com menos de 40% da vida' }, aura: { n: 'Fedor de ataque', d: 'Fere quem chega perto' }, lento: { n: 'Gosma colante', d: 'O alvo atingido fica 22% mais lento' } };
const BASE = { ov: 8, en: 3, dr: 5, pe: 1, fu: 4, de: 5, va: 5, tr: 4, an: 11, es: 5, bo: 3, co: 2, to: 4 }, BONUS = ['grub', 'muta', 'res', 'vida'];
export const novo = () => ({ i: 0, a: 0, m: {}, v: CASCAS, ck: {}, of: null, n: 0, rec: 0 });
export const chefe = a => a % ABRIGO === ABRIGO - 1;
// Uma porta: atos, lei, bônus e o eco do chefe, quando o andar tem um.
export function porta(i, a, p) {
  const r = rng(i * 7919 + a * 131 + 17), pool = Object.keys(BASE).filter(k => i > 3 || !['bo', 'co', 'to'].includes(k)).filter(k => i > 1 || !['an', 'es'].includes(k)), mix = l => { for (let j = l.length - 1; j > 0; j--) { const q = Math.floor(r() * (j + 1)); [l[j], l[q]] = [l[q], l[j]]; } return l; };
  const ks = mix(pool), ls = mix(Object.keys(LEIS)), bs = mix([...BONUS]), n = i < 2 && a < 4 ? 3 : 4, k = .9 + Math.min(i, 12) * .05 + Math.min(a, 30) * .02, w = chefe(a), acts = [];
  for (let j = 0; j < (w ? n - 1 : n); j++) { const t = ks[(p * n + j) % ks.length]; acts.push({ k: t, g: Math.max(1, Math.round(BASE[t] * k * (t === 'pe' ? 1.3 : 1))) }); } if (w) acts.push({ k: 'ch', g: 1 });
  const T = Math.max(3, Math.min(i, 11)) + 1, bv = i < FUNDO && a === ANDARES - 1 ? i : Math.floor(r() * T); return { acts, lei: i + a < 2 ? null : ls[p], bonus: bs[p], ...(w ? { bv } : {}), i, a, p };
}
export const chave = (R, p) => `r${R.i}_${R.a}_${p}`;
export const pressao = (i, a) => i < FUNDO ? 1 + i * .55 + a * .07 : 7.6 + a * .12; // força dos inimigos
// Dureza de cada andar. As mutações se acumulam durante a descida, então o golpe e a quantidade de inimigos sobem junto com o andar.
// golpe: dano nas fases comuns. cerco: inimigos a mais ao mesmo tempo. ritmo: intervalo entre reforços e tiros. vida e eco: vida e golpe do eco do chefe.
export const ECO = { vida: [.64, .8, .95, .95, 1, 1, .95, .78, .9, .8, .7, .62], golpe: [.65, .85, 1.1, .95, 1.1, 1.1, 1.05, .76, 1, .88, .8, .72] };
// O Sem Fundo tem conta própria: entra leve, porque se começa sem mutação nenhuma, e nunca para de subir.
export function dureza(i, a, lei) { const f = Math.min(a, ANDARES), k = .9 + f * .018, z = { vento: .8, vidro: .82 }[lei] || 1; if (i >= FUNDO) return { golpe: 1 + a * .12 + Math.max(0, a - 20) * .12, cerco: 1 + Math.min(7, Math.floor(a / 5)), ritmo: Math.max(.4, .85 - a * .02), vida: .46 + a * .016, eco: (.5 + a * .025) * z }; return { golpe: (i > 0 && i < 6 ? 2.2 : i > 8 ? 1.5 : 1.8) + f * .16, cerco: 2 + Math.floor(f / 4) + (i > 5 ? 1 : 0), ritmo: Math.max(.4, .7 - f * .03), vida: ECO.vida[i] * k, eco: ECO.golpe[i] * k * z }; }
export function whyRalo(S, i, a) { const R = S.ralo || novo(), q = Math.min(i + 1, FUNDO); if (i !== R.i || a !== R.a) return 'Esta porta já fechou'; if (R.of) return 'Escolha uma mutação antes'; return (S.camp?.length || 0) < q * 10 ? `Termine o capítulo ${q} da campanha` : null; }
export function raloPay(o) { const k = 1.1 ** Math.min(o.i, 12) * (chefe(o.a) ? 1.8 : 1) * (o.lei === 'pressa' ? 1.4 : 1), v = (x, b) => Math.round(x * k * (o.bonus === b ? 1.6 : 1) / 5) * 5; return { grub: v(35, 'grub'), [['gosma', 'sucata', 'rango'][o.a % 3]]: v(80, 'res'), muta: 1 + Math.floor(o.i / 2) + (o.bonus === 'muta' ? 5 : 0), ...(chefe(o.a) ? { perola: 1 } : {}) }; }
export function ofertas(R) { const r = rng(R.i * 53 + R.a * 977 + R.n * 13 + 5), l = Object.keys(MUTA).filter(k => (R.m[k] || 0) < TETO_M), o = []; while (o.length < 3 && l.length) o.push(l.splice(Math.floor(r() * l.length), 1)[0]); return o.length ? o : null; }
// Venceu o andar. Devolve o que veio além do prêmio comum: { fim, peca, vida }.
export function desce(R, o) {
  const e = {}; R.n++; if (o.bonus === 'vida' && R.v < 5) { R.v++; e.vida = 1; } R.a++; if (R.i === FUNDO) R.rec = Math.max(R.rec, R.a);
  if (R.i < FUNDO && R.a >= ANDARES) { e.fim = R.i; if (PRECO[R.i]) e.peca = PRECO[R.i]; R.i++; R.a = 0; R.m = {}; R.ck = {}; R.v = CASCAS; R.of = null; } else R.of = ofertas(R); return e;
}
export function escolhe(R, id) { if (!R.of?.includes(id)) return false; R.m[id] = (R.m[id] || 0) + 1; R.of = null; if (R.a % ABRIGO === 0) R.ck = { ...R.m }; return true; }
// Perdeu uma casca. Sem nenhuma, volta ao último abrigo com o que tinha lá.
export function cai(R) { if (--R.v > 0) return false; R.a -= R.a % ABRIGO; R.m = { ...R.ck }; R.v = CASCAS; R.of = null; return true; }
export const bilhetes = R => Math.min(FUNDO * 3, R.i * 3 + (R.i < FUNDO ? Math.floor(R.a / ABRIGO) : 0));
