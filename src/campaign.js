import { PACE } from './pace.js';
import { rng } from './state.js';
import { PARTE2 } from './camp2.js';
import { porta, ANDARES } from './ralo.js';
// Campanha: 12 capítulos com 10 missões. Os capítulos 7 a 12 ficam em camp2.js. Cada missão é uma sequência de atos, e cada ato é um dos catorze tipos de fase.
// Ato: duas letras do tipo e a meta. Ex.: 'ov8' = pegar 8 ovos.
export const ACT = {
  ov: { n: 'Coleta', d: g => `Pegue ${g} ovos dourados`, hud: 'Ovos', t: g => 15 + 6 * g },
  en: { n: 'Entrega', d: g => `Entregue ${g} encomendas`, hud: 'Entregas', t: g => 12 + 18 * g },
  dr: { n: 'Combate', d: g => `Derrube ${g} drones`, hud: 'Drones', t: g => 25 + 13 * g },
  pe: { n: 'Perseguição', d: g => `Alcance e derrube ${g} em fuga`, hud: 'Fugitivos', t: g => 20 + 34 * g },
  fu: { n: 'Furtividade', d: g => `Pegue ${g} dossiês sem cruzar a luz das patrulhas`, hud: 'Dossiês', t: g => 25 + 16 * g },
  de: { n: 'Defesa', d: g => `Proteja o prédio de ${g} drones`, hud: 'Drones', t: g => 40 + 12 * g },
  va: { n: 'Válvulas', d: g => `Abra ${g} válvulas, da nascente até a foz`, hud: 'Válvulas', t: g => 25 + 14 * g },
  tr: { n: 'Tropa', d: g => `Leve o ofício certo a ${g} pontos`, hud: 'Pontos', t: g => 20 + 17 * g },
  an: { n: 'Corrida', d: g => `Passe por ${g} argolas em ordem`, hud: 'Argolas', t: g => 18 + 5 * g },
  es: { n: 'Espuma', d: g => `Dissolva ${g} montes de espuma. Eles crescem de novo`, hud: 'Espuma', t: g => 25 + 10 * g },
  bo: { n: 'Bombas', d: g => `Jogue ${g} bombas no mar antes do pavio acabar`, hud: 'Bombas', t: g => 20 + 20 * g },
  co: { n: 'Comboio', d: g => `Escolte o comboio até ${g} paradas`, hud: 'Paradas', t: g => 35 + 22 * g },
  to: { n: 'Sentinelas', d: g => `Derrube ${g} sentinelas sobre os prédios`, hud: 'Sentinelas', t: g => 25 + 15 * g },
  ch: { n: 'Chefe', d: () => 'Derrube o chefe', hud: 'Chefe', t: () => 240 },
};
export const CHAPTERS = [
  { n: 'A primeira gosma', sede: 1, boss: 'O Dedetizador', prize: 'bomba', atk: 'leque', d: 'A cidade nasceu ontem e já tem gente querendo limpar.', m: [
    ['Asas novas', 'Ranço jura que você sabe voar. Prove.', 'ov6'], ['Café da manhã', 'Ninguém trabalha de barriga vazia.', 'en2 ov4'], ['Zumbido suspeito', 'Tem drone medindo a sua ilha.', 'ov5 dr2'], ['O carteiro sumiu', 'Alguém roubou a correspondência do esgoto.', 'pe1 en2'], ['Primeiro turno', 'Três pontos parados, três ofícios diferentes.', 'tr3'],
    ['Cano entupido', 'O córrego parou. Reabra na ordem da vazão.', 'va4 ov4'], ['Panfleto amarelo', 'DEDETIZAÇÃO SEXTA. Descubra quem assina.', 'fu3 dr2'], ['A Sede não cai', 'Eles vieram antes de sexta.', 'de5'], ['Véspera', 'Recolha o que puder e tire os olheiros do céu.', 'ov6 dr4'], ['O Dedetizador', 'Sexta chegou.', 'dr4 ch1']] },
  { n: 'Cheiro de confusão', sede: 3, boss: 'Delegado Naftalina', prize: 'viatura', atk: 'rajada', d: 'A polícia sanitária montou base na Baixada Neon.', m: [
    ['Batida policial', 'Tire os ovos da rua antes da vistoria.', 'ov8 dr3'], ['Placa fria', 'Um informante foge com a sua lista de moradores.', 'pe1 dr3'], ['Sem deixar rastro', 'O dossiê da sua ilha está espalhado pela cidade.', 'fu4'], ['Lanche da delegacia', 'Entregue sorrindo. Leia tudo na mesa.', 'en2 fu3'], ['Barricada', 'A viatura vem pela avenida.', 'tr3 de5'],
    ['Escuta no cano', 'O microfone está na água. Lave.', 'va5 fu3'], ['Dupla de fuga', 'São dois, e cada um corre para um lado.', 'pe2'], ['Noite de sirene', 'Segure até a troca de turno.', 'de7 dr3'], ['Queima de arquivo', 'Pegue a prova antes deles.', 'fu4 pe1 ov5'], ['Delegado Naftalina', 'Ele cheira a armário e atira em rajada.', 'fu3 dr4 ch1']] },
  { n: 'Rango pesado', sede: 5, boss: 'Fiscal da Vigilância', prize: 'multa', atk: 'anel', d: 'A Vigilância quer fechar todas as cozinhas da Vila Larva.', m: [
    ['Hora do pico', 'O balcão está cheio e a chapa também.', 'en4'], ['Ingrediente vivo', 'O recheio fugiu da panela.', 'pe2 en2'], ['Comboio de gordura', 'Proteja a cozinha enquanto o óleo chega.', 'de7 en2'], ['Receita secreta', 'A concorrência anotou tudo. Pegue as folhas.', 'fu5 ov4'], ['Cozinha de guerra', 'Cada bancada pede uma mão diferente.', 'tr4 en2'],
    ['Caldo grosso', 'Abra o caldeirão pela nascente.', 'va5 en2'], ['Ladrão de tempero', 'Rápido, leve e muito salgado.', 'pe2 dr3'], ['Vistoria surpresa', 'Esconda os ovos e derrube a prancheta voadora.', 'ov9 dr4'], ['Banquete', 'A vila inteira vem comer.', 'en3 tr3 de5'], ['Fiscal da Vigilância', 'Ele carimba o céu com anéis.', 'de6 dr3 ch1']] },
  { n: 'Formatura', sede: 6, boss: 'Reitor Raquete', prize: 'raquete', atk: 'teleguiado', d: 'Na Serra da Gosma, o Reitor reprova verme por esporte.', m: [
    ['Aula inaugural', 'Três alunos, três ofícios, um prédio pegando fogo.', 'tr4 dr3'], ['Trabalho em grupo', 'Só funciona se cada um fizer a sua parte.', 'tr5'], ['Cola proibida', 'O gabarito está debaixo das patrulhas.', 'fu5 tr3'], ['Educação física', 'O professor corre muito. Você voa.', 'pe2 ov8'], ['Laboratório aberto', 'Reagente vai pela ordem da vazão.', 'va6 tr3'],
    ['Merenda', 'Leve antes do sinal.', 'en4 ov5'], ['Centro acadêmico', 'A reitoria mandou esvaziar. Não esvazie.', 'de8 tr3'], ['Recuperação', 'Dois fiscais de prova fugiram com as notas.', 'pe2 fu3'], ['Prova final', 'Tudo o que você aprendeu, sem consulta.', 'tr4 va4 dr5'], ['Reitor Raquete', 'As bolas dele voltam atrás de você.', 'tr3 dr5 ch1']] },
  { n: 'Água parada', sede: 8, boss: 'A Draga', prize: 'draga', atk: 'leque', d: 'Uma máquina bebe os córregos na Refinaria Morta.', m: [
    ['Nível baixo', 'O córrego secou de madrugada.', 'va6 dr4'], ['Sede de máquina', 'Siga o rastro de óleo.', 'pe2 va5'], ['Mergulho cego', 'Os planos da Draga estão bem vigiados.', 'fu6 dr3'], ['Comporta sul', 'Segure a refinaria enquanto a água volta.', 'va5 de7'], ['Turno da ferrugem', 'Só ofício certo destrava comporta velha.', 'tr5 va4'],
    ['Ovos na lama', 'A água parada chocou coisa demais.', 'ov12 dr4'], ['Ração de emergência', 'A equipe da comporta está ilhada.', 'en4 de5'], ['Contrabando de água', 'Três galões, três fugitivos.', 'pe3'], ['Pressão máxima', 'Abra tudo, defenda tudo.', 'va7 de8'], ['A Draga', 'Ela cospe tudo o que bebeu.', 'va5 dr5 ch1']] },
  { n: 'Guerra do esgoto', sede: 9, boss: 'O Grande Dedetizador', prize: 'coroa', atk: 'tudo', d: 'Porto Podre. Os cinco voltaram, e o maior veio junto.', m: [
    ['Desembarque', 'Eles chegaram pelo mar.', 'dr6 de6'], ['Linha de suprimento', 'Guerra se ganha com rango.', 'en4 dr4'], ['Quinta coluna', 'Há traidores entre os vermes.', 'fu6 pe2'], ['Trincheira', 'Cada posto com o seu ofício, sob fogo.', 'tr5 de6'], ['Inundação', 'Use o próprio córrego como arma.', 'va7 dr5'],
    ['Resgate', 'Leve comida e traga todos de volta.', 'en3 tr4 ov6'], ['Contra-ataque', 'Agora quem persegue é você.', 'pe3 dr5'], ['Última noite', 'Se a Sede cair, acabou.', 'de12'], ['Portões do porto', 'Entre sem luz, saia com barulho.', 'fu5 va5 dr6'], ['O Grande Dedetizador', 'Ele sabe todos os golpes dos outros.', 'dr5 de6 ch1']] },
  ...PARTE2,
];
export const CAMP = CHAPTERS.flatMap((c, k) => c.m.map(([n, d, a], j) => ({ i: k * 10 + j, ch: k, j, n, d, acts: a.split(' ').map(x => ({ k: x.slice(0, 2), g: +x.slice(2) })) })));
// Desafio opcional de cada missão da campanha. Vale uma vez, na dificuldade normal.
export const DES = {
  ileso: { n: 'Casca grossa', d: 'Termine sem perder mais de 30% da vida', ok: f => f.lost <= f.max * .3 },
  rapido: { n: 'Relâmpago', d: 'Termine com 60% do tempo sobrando', ok: f => f.left >= f.time * .6 },
  rasante: { n: 'Rasante', d: 'Fique no máximo 6 s acima de 10 m', ok: f => f.alto <= 6 },
  mira: { n: 'Boa mira', d: 'Acerte 60% das cuspidas', ok: f => f.tiros < 12 || f.certos >= f.tiros * .6 },
  quieto: { n: 'Sombra', d: 'Não dispare nenhum alerta', ok: f => !f.visto },
};
export function desafio(i) { const m = CAMP[i], t = k => m.acts.some(a => a.k === k), l = ['rapido']; if (t('fu')) l.push('quieto', 'quieto'); if (!t('ch')) l.push('ileso'); if (!t('ch') && !t('to')) l.push('rasante'); if (['dr', 'de', 'ch', 'to', 'pe', 'co'].some(t)) l.push('mira'); return l[i * 7 % l.length]; }
export const PART = 60; // missões da parte 1: abre o Pesadelo e freia os prêmios
export const actTime = a => ACT[a.k].t(a.g);
// Força de cada chefe: vida e golpe, um número por capítulo. Medido com medir() de test/piloto.js.
export const FORCA = {
  n: { vida: [.78, .78, .78, .78, .78, .78, .54, .44, .54, .54, .5, .49], golpe: [.5, .52, .38, .56, .6, .62, .64, .6, .68, .7, .65, .68] },
  p: { vida: [1.4, 1.4, 1.3, 1.35, 1.3, 1.1, .92, .7, .83, .66, .7, .66], golpe: [1, 1, .66, .82, .82, .7, .74, .56, .66, .5, .5, .46] }, // Pesadelo
};
const ESCUDO = 100; // segundos a mais para os chefes com escudo, do capítulo 7 em diante
export const campTime = m => m.acts.reduce((s, a) => s + actTime(a), 0) + (m.ch > 5 && m.j === 9 ? ESCUDO : 0);
// Prêmio cresce 6% por missão. Chefe paga o dobro e solta a peça do capítulo.
export function campPay(i) { const k = 1.06 ** Math.min(i, PART - 1) * 1.01 ** Math.max(0, i - PART + 1) * (i % 10 === 9 ? 2 : 1), r = v => Math.round(v * k / 5) * 5; return { grub: r(50), [['gosma', 'sucata', 'rango'][i % 3]]: r(110), muta: 2 + Math.floor(Math.min(i, PART + (i - PART) / 4) / 3), ...((i % 10 === 9 && i > PART) ? { perola: 3 } : {}), ...(i % 10 === 9 ? { ['i_' + CHAPTERS[i / 10 | 0].prize]: 1 } : {}) }; }
// Prêmio do desafio. Os dez de um capítulo dão 3 pérolas a mais.
export const desPay = i => ({ grub: Math.max(20, Math.round(campPay(i).grub * .04) * 5), muta: 3 + (i / 10 | 0) });
// hard: Pesadelo, a campanha inteira de novo, com inimigos mais fortes e menos tempo. Abre quando a campanha termina.
export function whyCamp(S, i, hard) { const m = CAMP[i]; if (!m) return 'Missão inválida'; const c = S.camp?.length || 0; if (hard && c < PART) return 'Termine os 6 primeiros capítulos'; if (hard && i >= c) return 'Vença esta missão no normal primeiro'; const n = (hard ? S.pes : S.camp)?.length || 0; if (i > n) return 'Termine a missão anterior'; const L = S.b.find(b => b.t === 'sede')?.L || 1, q = CHAPTERS[m.ch].sede; return L < q ? `Exige Sede nível ${q}` : null; }
// Três contratos por dia, iguais para todo mundo, sorteados pela data. O terceiro sempre termina em chefe.
const DN = ['Turno da madrugada', 'Serviço sujo', 'Recado do Ranço', 'Vazamento na avenida', 'Denúncia anônima', 'Hora do rango', 'Limpa na Baixada', 'Bico de sexta', 'Ronda da Serra', 'Plantão do porto'], BASE = { ov: 8, en: 3, dr: 5, pe: 1, fu: 4, de: 6, va: 5, tr: 4, an: 10, es: 5, bo: 3, co: 2, to: 4 };
export function daily(day) {
  const r = rng(day * 97 + 5), used = [], pool = Object.keys(BASE); return [0, 1, 2].map(j => { const l = [...pool], acts = []; for (let i = 0; i < (j ? 3 : 2); i++) { const k = l.splice(Math.floor(r() * l.length), 1)[0]; acts.push({ k, g: Math.round(BASE[k] * (1 + r() * .5 + j * .15)) }); } if (j === 2) acts[2] = { k: 'ch', g: 1 }; let n; do n = DN[Math.floor(r() * DN.length)]; while (used.includes(n)); used.push(n); return { n, acts, id: `d${day}_${j}` }; });
}
export const dailyPay = (L, j) => { const k = Math.min(1.3, PACE.eco.moeda - .02) ** (L - 1) * (1 + j * .35), v = x => Math.round(x * k / 5) * 5; return { grub: v(45), [['gosma', 'sucata', 'rango'][j]]: v(120), muta: 2 + L, ...(j === 2 ? { perola: 1 } : {}) }; };
// Voos avulsos. min = segundos abaixo dos quais o servidor não acredita na vitória.
export const FLY = {
  ovos: { n: 'Ovos na avenida', d: '12 ovos em 75 s', acts: [{ k: 'ov', g: 12 }], time: 75, min: 12, pay: () => ({ grub: 15, gosma: 60 }) },
  entrega: { n: 'Entrega expressa', d: '4 lanches em 80 s', acts: [{ k: 'en', g: 4 }], time: 80, min: 15, pay: () => ({ grub: 15, rango: 90 }) },
  chefe: { n: 'O Dedetizador', d: '6 drones e um chefe', acts: [{ k: 'dr', g: 6 }, { k: 'ch', g: 1 }], time: 240, min: 20, pay: () => ({ grub: 60, muta: 15, sucata: 200 }) },
  mare: { n: 'Maré tóxica', d: 'Atire com a boca aberta: dano em dobro', acts: [{ k: 'ma', g: 1 }], time: 150, min: 10 },
};
export function flight(k) {
  if (Object.hasOwn(FLY, k)) return { ...FLY[k], id: k }; let q = /^([cp])(\d{1,3})$/.exec(k); const m = q && CAMP[q[2]];
  if (m) { const hard = q[1] === 'p'; return { n: m.n, d: m.d, acts: m.acts, time: Math.round(campTime(m) * (hard ? .9 : 1)), min: 4 * m.acts.length, id: k, camp: m.i, hard, ...(hard ? {} : { des: desafio(m.i) }) }; }
  q = /^r(\d{1,2})_(\d{1,3})_([01])$/.exec(k); if (q && +q[1] <= 12 && (+q[1] === 12 || +q[2] < ANDARES)) { const o = porta(+q[1], +q[2], +q[3]), t = campTime({ acts: o.acts }) + (o.i > 5 && o.a === ANDARES - 1 ? ESCUDO : 0); return { n: 'O Ralo', d: 'Descida', acts: o.acts, time: Math.round(t * (o.lei === 'pressa' ? .8 : 1)), min: 4 * o.acts.length, id: k, ralo: o }; }
  q = /^d(\d{1,6})_([0-2])$/.exec(k); if (!q) return null; const o = daily(+q[1])[q[2]]; return { n: o.n, d: 'Contrato do dia', acts: o.acts, time: campTime(o), min: 4 * o.acts.length, id: k, day: +q[1], j: +q[2] };
}
