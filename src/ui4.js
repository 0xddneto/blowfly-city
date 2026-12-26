// Telas do começo: cartão do tutorial, Toca, "Como jogar" e a escolha de jogador na demonstração.
import { ENFEITES, FESTA_XP, festaCost, festaSelos, festaFalta, monuCost, etapa, ETAPA, TITULO, poe } from './lar.js';
import { B, D, RES, upCost, skipCost } from './data.js';
import { BLOW, GRUB, CAN, COMODO, CMAX, KIT, KIT_TOCA, trainCap, comodoCost, trainCost, bicoPay } from './guide.js';
import { JOBS } from './traits.js';
import { PACE } from './pace.js';
import { afford, fresh } from './state.js';
import { tocaSea } from './extra.js';
import * as G from './grid.js';
import { net, now } from './net.js';
import { ico, nf, time, cost } from './ui.js';
import { selo } from './ui2.js';
import { feira } from './ui9.js';
import { contoBox } from './ui10.js';
import { ATOS } from './conto.js';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]), left = t => Math.max(0, (t - now()) / 1000);
const head = (t, s = '') => `<header><h2>${t}${s ? `<small>${s}</small>` : ''}</h2><button class="x" data-a="close" aria-label="Fechar">${ico('x')}</button></header>`;
const prize = ({ selo: n, ...r }) => cost(r) + (n ? selo(n) : ''), $g = v => cost({ grub: v });
export const nft = () => (net.me?.grubz || []).filter(g => !g.larva);
const bicos = () => nft().filter(g => g.place === 'bico');

// Qual trilha está valendo agora. Durante a visita, só a do Grub continua.
export function track(S, away, fim) {
  if (fim) return { k: fim, end: 1 }; const t = net.me?.toca, i = S.tut?.i; if (!away) return i < BLOW.length ? { k: 'blow', i, s: BLOW[i], st: BLOW[i].p(S), n: BLOW.length } : null;
  return t && (away.toca || !net.me.flies.length) && t.tut < GRUB.length ? { k: 'grub', i: t.tut, s: GRUB[t.tut], st: GRUB[t.tut].p(t), n: GRUB.length } : null;
}
// Botões do passo, conforme o que já está acontecendo na cidade ou na Toca.
function todo(S, q, away) {
  const b = (a, h, c = 'p') => `<button class="btn ${c}" data-a="${a}">${h}</button>`;
  if (q.k === 'blow') switch (q.s.id) {
    case 'coleta': return b('gshow', 'Mostrar um prédio');
    case 'cresce': { const o = S.b.find(b => b.up); if (o) return `<p><b>${B[o.t].n} em obra:</b> ${time(left(o.up.end))}. Espere, ou acelere com $GRUBZ.</p>` + b('skip:' + o.id, `${ico('raio')}Concluir ${$g(skipCost(left(o.up.end), o.L))}`, 'o'); return b('gup', `Evoluir a Sede ${cost(upCost('sede', 1), S)}`) + b('open:construir', 'Construir um prédio', 'o'); }
    case 'larva': return b('open:grubz', 'Escolher uma Larva'); case 'voo': return b('fly:c0', `${ico('mosca')}Voar agora`); case 'enfeite': return b('gdeco', 'Abrir o Urbanismo');
  } else switch (q.s.id) {
    case 'cresce': return b('open:toca', 'Abrir a Toca');
    case 'bico': { const g = bicos()[0]; if (!g) return b('open:toca', 'Escolher um Grub'); return left(g.end) ? `<p><b>${esc(g.n)} volta em ${time(left(g.end))}.</b></p>` : b('back:' + g.id, `Receber ${$g(bicoPay(g.lv, net.me.toca.m.cozinha))}`); }
    case 'estagio': return away?.f ? b('open:estagio', 'Enviar um Grub') : b('open:mapa', `${ico('mapa')}Escolher uma cidade`);
  } return '';
}
const NEXT = { blow: ['Evolua a Sede para liberar níveis maiores', 'Siga a campanha: são 120 missões', 'Visite vizinhos no arquipélago e deixe presentes', 'Entre num enxame e lute no Cerco'], grub: ['Comece a história da Toca: são 18 episódios', 'Junte para os enfeites, a festa e o monumento da Toca', 'Deixe sempre um Grub em bico', 'Melhore a Academia e treine níveis maiores', 'Faça estágios para juntar Selos', 'Entre num enxame e lute no Cerco'] };
export function card(S, away, fim, T, skip) {
  const q = track(S, away, fim); if (!q) return ['', '']; const pic = `<span class="pic">${q.k === 'blow' ? T('grub', 7) : T('grub', nft()[0]?.no || 42)}</span>`;
  if (q.end) return ['fim', `<div class="gt">${pic}<div><small>Tutorial completo</small><b>Agora é com você</b></div></div><ul>${NEXT[q.k].map(t => `<li>${t}</li>`).join('')}</ul><div class="row"><button class="btn p" data-a="gfim">Continuar jogando</button><button class="btn" data-a="open:ajuda">Como jogar</button></div>`];
  const [a, b] = q.st, ok = a >= b; return [ok ? 'ok' : q.s.id, `<div class="gt">${pic}<div><small>Tutorial: passo ${q.i + 1} de ${q.n}</small><b>${q.s.n}</b></div></div><p class="tx">${q.s.d}</p>${b > 1 ? `<div class="pg" role="progressbar" aria-valuenow="${a}" aria-valuemax="${b}"><i style="width:${a / b * 100}%"></i></div>` : ''}<p class="pz">Prêmio: ${prize(q.s.r)}</p><div class="row">${ok ? `<button class="btn p" data-a="gok">${q.s.b || 'Receber o prêmio'}</button>` : todo(S, q, away)}</div><button class="lk" data-a="gskip">${skip ? 'Toque de novo para pular e receber tudo' : 'Pular o tutorial'}</button>`];
}
// O que comprar além dos cômodos (lar.js).
function larBox(t, l, T) {
  const enf = t.enf || [], n = Object.keys(ENFEITES).length, mv = t.monu || 0, mp = monuCost(mv), e = etapa(mv), falta = Math.ceil(festaFalta(t, now()) / 1000), fp = festaCost(l.length), prox = ETAPA.find(x => x > mv), k = festaSelos(t);
  return `<div><h3>Festa da Toca</h3><div class="mi"><div><b>${falta ? 'Limpando a última festa' : 'Chame a vizinhança'}</b><p class="mu">+${FESTA_XP} de experiência para cada Grub de folga e +${k} ${k > 1 ? 'Selos' : 'Selo'}. Cada 4 enfeites somam 1 Selo.</p></div><button class="btn p" data-a="festa" ${falta || t.grub < fp ? 'disabled' : ''}>${falta ? time(falta) : `Dar a festa ${$g(fp)}`}</button></div></div>
<div><h3>Monumento ao Verme</h3><div class="cards"><div class="card">${T('deco', 'monu' + Math.max(1, e))}<div><b>${mv ? `${TITULO[e - 1]}, nível ${mv}` : 'Ainda não construído'}</b><span class="mu">Não tem nível máximo. Seu enxame vê o título.</span>${prox ? `<span class="fr">No nível ${prox}: ${TITULO[ETAPA.indexOf(prox)]}</span>` : ''}<button class="btn p" data-a="monumento" ${t.grub < mp ? 'disabled' : ''}>${mv ? 'Aumentar' : 'Construir'} ${$g(mp)}</button></div></div></div></div>
<div><h3>Enfeites: ${enf.length} de ${n}</h3><div class="cards">${Object.entries(ENFEITES).map(([q, o]) => `<div class="card">${T('deco', q)}<div><b>${D[q].n}</b>${enf.includes(q) ? '<b class="fr">Na sua Toca</b>' : `<button class="btn p" data-a="enfeitar:${q}" ${t.grub < o.c ? 'disabled' : ''}>Comprar ${$g(o.c)}</button>`}</div></div>`).join('')}</div></div>`;
}
export const PANELS4 = {
  toca(S, u, T) {
    const t = net.me.toca, l = nft(), out = bicos().length, cap = trainCap(t.m.academia); return head('Toca', `Saldo: ${nf(t.grub)} $GRUBZ`) + `<div class="bd">${contoBox()}<div><h3>Seus Grubz: ${out} de ${t.m.quarto} em bico</h3><div style="display:grid;gap:8px">${l.map(g => { const away = ['bico', 'estagio', 'exped'].includes(g.place), c = trainCost(g.lv), top = g.lv >= 10, lim = g.lv >= cap; return `<div class="mi tg"><span class="pic">${T('grub', g.no)}</span><div><b>${esc(g.n)}</b><p class="mu">${JOBS[g.job]}, nível ${g.lv}. ${away ? (left(g.end) ? `${{ bico: 'No bico', estagio: 'No estágio', exped: 'Em expedição' }[g.place]}: volta em ${time(left(g.end))}` : 'Voltou') : { ninho: 'De folga', cerco: 'No Cerco', guerra: 'Na guerra', predio: 'Num prédio', escolta: 'Na escolta' }[g.place]}</p></div><div class="row">${away ? `<button class="btn p" data-a="back:${g.id}" ${left(g.end) ? 'disabled' : ''}>Receber</button>` : g.place !== 'ninho' ? '' : `<button class="btn p" data-a="bico:${g.id}" ${out >= t.m.quarto ? 'disabled' : ''}>Bico ${$g(bicoPay(g.lv, t.m.cozinha))}</button><button class="btn tr" data-a="treinar:${g.id}" ${top || lim || t.grub < c ? 'disabled' : ''}>${top ? 'Nível máximo' : lim ? 'Exige Academia' : `Treinar ${$g(c)}`}</button>`}</div></div>`; }).join('')}</div><p class="mu" style="margin-top:6px">Bico dura ${time(t.st.bico ? PACE.exped : Math.min(45, PACE.exped))} e dá experiência. Treinar sobe um nível na hora.</p></div>
<div><h3>Cômodos</h3><div class="cards">${Object.entries(COMODO).map(([k, c]) => { const v = t.m[k], mx = v >= CMAX, p = mx ? 0 : comodoCost(k, v); return `<div class="card">${T(c.t, Math.max(1, v * 2 - 1))}<div><b>${c.n}${v ? ` ${v}` : ''}</b><span class="mu">${c.d}</span><span>${v ? c.f(v) : 'Ainda não construída'}</span>${mx ? '<b class="fr">Nível máximo</b>' : `<span class="fr">Depois: ${c.f(v + 1)}</span><button class="btn p" data-a="comodo:${k}" ${t.grub < p ? 'disabled' : ''}>${v ? 'Melhorar' : 'Construir'} ${$g(p)}</button>`}</div></div>`; }).join('')}</div></div>
${larBox(t, l, T)}
<div class="row"><button class="btn p" data-a="descer">${ico('pa')}Cavar embaixo da Toca</button><button class="btn o" data-a="open:pesca">Pescar no píer</button><button class="btn" data-a="open:mapa">${ico('mapa')}Estágio: ver cidades</button><button class="btn" data-a="open:enxame">${ico('enxame')}Enxame</button><button class="btn" data-a="open:ajuda">Como jogar</button></div>${feira()}<div class="row">${net.mode !== 'wallet' && net.slot === 'grub' ? '<button class="btn" data-a="again">Recomeçar do zero</button>' : ''}</div><p class="mu">Saldo, cômodos e Selos ficam na sua conta. O nível fica no Grub e vai junto se você vender a NFT. O saldo da Toca não passa para cidades.</p></div>`;
  },
  ajuda() { return head('Como jogar', 'O que cada um pode fazer') + `<div class="bd"><div class="two">${[['blow', 'mosca', 'Dono de BlowFly', `Começa com uma cidade de 10 prédios e ${KIT.grub} $GRUBZ de kit.`, BLOW], ['grub', 'worm', 'Dono de Grub', `Começa com uma Toca e ${KIT_TOCA} $GRUBZ de kit.`, GRUB]].map(([k, i, n, d, l]) => `<div class="mi pl"><b class="gn">${ico(i)} ${n}</b><p>${d}</p><h3>Primeiros passos</h3><ol>${l.map(s => `<li>${s.n}</li>`).join('')}</ol><h3>Pode fazer</h3><ul>${CAN[k].map(c => `<li>${c}</li>`).join('')}</ul></div>`).join('')}</div><p class="mu">Quem tem os dois joga dos dois jeitos: os Grubz trabalham na cidade e continuam com a Toca.</p></div>`; },
};
export const tocaBar = () => `<div><b>Sua Toca</b><small>${nf(net.me.toca.grub)} $GRUBZ e ${nf(net.me.selos)} Selos</small></div><button class="btn p" data-a="open:toca">Cuidar da Toca</button><button class="btn" data-a="open:mapa">Mapa</button><button class="btn" data-a="open:enxame">Enxame</button><button class="btn o" data-a="home">${net.me.flies.length ? 'Voltar à cidade' : 'Sair'}</button>`;
export const pickStart = T => `<h2>Como você quer começar?</h2><div class="pk">${[['blow', T('face', 1), 'Tenho um BlowFly', 'Uma cidade do zero, com tutorial.'], ['grub', T('grub', 42), 'Tenho um Grub', 'Uma Toca para seus vermes, com tutorial.'], ['pronta', T('sede', 5), 'Ver a cidade pronta', 'Tudo liberado para passear.']].map(([k, i, n, d]) => `<button data-a="start:${k}">${i}<b>${n}</b><small>${d}</small></button>`).join('')}</div><div class="gr"><button class="btn" data-a="demo:0">Voltar</button></div>`;

// A Toca em 3D: um terreno só no meio do mar, com um córrego, uma rua e os cômodos já construídos.
export function tocaCity(m, i = 0, t = null) {
  const S = fresh(true), at = (x, z) => z * Math.sqrt(S.road.length) + x; S.tut = undefined; S.parcels.fill(-1); S.parcels[12] = 1; S.road.fill(0); S.canal.fill(0); S.deco = []; S.bio.fill(1); for (let i = 20; i < 30; i++) { S.road[at(i, 24)] = 1; S.canal[at(24, i)] = 1; }
  S.b = tocaRooms(m); let id = 100; for (const [t, x, z, a, b] of [['poste', 21, 24, 0, 1], ['poste', 27, 24, 0, -1], ['banco', 22, 24, 0, 1], ['lixeira', 26, 24, 0, 1], ['cogumelo', 20, 27, 0, 1], ['cogumelo', 29, 20, 0, 1], ['tentaculo', 20, 29, 0, 1], ['fonte', 21, 26, 0, 1], ['cogumelo', 22, 28, 0, 1], ['planta', 23, 26, 0, 1], ['roda', 24, 27, 1, 0], ['cano', 24, 21, 1, 0], ['tambor', 23, 28, 0, 1], ['pneu', 23, 20, 0, 1], ['caixote', 29, 28, 0, 1]]) { const f = G.fitDeco(S, t, x, z, a, b); if (f.ok) S.deco.push({ id: id++, t, x, z, s: f.s }); }
  // Cada capítulo da história deixa uma peça na Toca.
  ATOS.forEach((c, ch) => { if (i < (ch + 1) * 6) return; for (let z = 29; z > 19; z--) for (let x = 29; x > 19; x--) { const q = ch % 2 ? 49 - x : x, f = G.fitDeco(S, c.peca, q, z, 0, 1); if (f.ok) { S.deco.push({ id: 200 + ch, t: c.peca, x: q, z, s: f.s }); return; } } });
  S.sea = tocaSea(now()); S.deco.push({ id: 99, t: 'pier', x: 29, z: 22, s: 1 }); return poe(S, t);
}
export const tocaRooms = m => [['quarto', 20, 21], ['cozinha', 26, 21], ['academia', 25, 25]].filter(([k]) => m[k]).map(([k, x, z], i) => ({ id: { quarto: 1, cozinha: 2, academia: 3 }[k], t: COMODO[k].t, x, z, r: z < 24 ? 0 : 2, L: m[k] * 2 - 1, acc: 0, n: COMODO[k].n, lv: m[k] }));
