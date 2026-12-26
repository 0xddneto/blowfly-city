// Contos da Toca: o episódio da vez, o que falta fazer e a lista para rever.
import { net } from './net.js';
import { ico, cost } from './ui.js';
import { selo } from './ui2.js';
import { D } from './data.js';
import { GRUB } from './guide.js';
import { ATOS, CONTOS, TAREFA, contoPay, novo, passo } from './conto.js';
const head = (t, s = '') => `<header><h2>${t}${s ? `<small>${s}</small>` : ''}</h2><button class="x" data-a="close" aria-label="Fechar">${ico('x')}</button></header>`;
const eles = () => net.me.grubz.filter(g => !g.larva);
export const contoAt = () => net.me?.toca?.conto || novo();
export const contoPronto = () => { const t = net.me?.toca; if (!t || t.tut < GRUB.length) return false; const o = contoAt(), [a, b] = passo(t, eles()); return !!CONTOS[o.i] && o.b !== null && a >= b; };
export function contoBox(lista) {
  const t = net.me.toca; if (t.tut < GRUB.length) return ''; const o = contoAt(), c = CONTOS[o.i], bt = lista ? '' : '<button class="btn" data-a="open:contos">Todos os episódios</button>'; if (!c) return `<div class="sg"><h3>A Toca é nossa</h3><p>Você terminou a história da Toca.</p><div class="row">${bt}</div></div>`;
  const [a, b] = passo(t, eles()), q = TAREFA[c.t], p = contoPay(c.i);
  return `<div class="sg"><h3>História: ${c.n}</h3><p class="mu">Episódio ${c.i + 1} de ${CONTOS.length}. Prêmio: ${cost({ grub: p.grub })} ${selo(p.selo)}</p>${o.b === null ? '' : `<p>${q.d(c.g)}: ${a} de ${b}</p><div class="pg"><i style="width:${a / b * 100}%"></i></div>`}<div class="row" style="margin-top:8px">${o.b === null ? `<button class="btn p" data-a="conto">Começar episódio</button>` : a >= b ? `<button class="btn p" data-a="conto">Ver o final e receber</button>` : `<button class="btn p" data-a="${q.a}">Ir fazer</button>`}${bt}</div></div>`;
}
export const PANELS10 = {
  contos(S, u) {
    const o = contoAt(), ch = Math.min(u.at ?? Math.min(2, o.i / 6 | 0), 2), A = ATOS[ch]; return head('História da Toca', `${o.i} de ${CONTOS.length} episódios`) + `<div class="bd">${contoBox(1)}<div class="tabs">${ATOS.map((q, i) => `<button class="tab ${i === ch ? 'on' : ''}" data-a="ato:${i}" aria-label="Capítulo ${i + 1}">${i + 1}</button>`).join('')}</div><div class="sg"><h3>Capítulo ${ch + 1}: ${A.n}</h3><p>${o.i >= ch * 6 ? A.d : 'Este capítulo ainda não começou.'}</p><p class="mu">No fim, a Toca ganha: ${D[A.peca].n}.</p></div>${CONTOS.slice(ch * 6, ch * 6 + 6).map(c => c.i < o.i ? `<div class="mi"><b>${c.i + 1}. ${c.n}</b><button class="btn p" data-a="recontar:${c.i}">Rever</button></div>` : c.i === o.i ? `<div class="mi cur"><b>${c.i + 1}. ${c.n}</b><span class="mu">Episódio atual</span></div>` : `<div class="mi ok"><b>${c.i + 1}. ???</b></div>`).join('')}<button class="btn w" data-a="open:toca">Voltar à Toca</button></div>`;
  },
};
