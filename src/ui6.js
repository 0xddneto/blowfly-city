// Cenas da campanha: a câmera vai até o prédio, a cidade continua viva e a conversa passa embaixo.
import { largo } from './tela.js';
import { CHAPTERS, CAMP } from './campaign.js';
import { scene } from './story.js';
import { B } from './data.js';
import { bPos } from './world.js';
import { sfx } from './audio.js';
import { $, ico } from './ui.js';
const head = (t, s = '') => `<header><h2>${t}${s ? `<small>${s}</small>` : ''}</h2><button class="x" data-a="close" aria-label="Fechar">${ico('x')}</button></header>`;
const VOZ = { E: 380, U: 240, T: 120, P: 600, Z: 170, C: 90, R: 150, G: 330, M: 430, V: 260, X: 210, I: 560, B: 110, F: 130 }; let on = null;
export const cena = {
  get on() { return !!on; },
  // Passa as falas em ordem. A promessa termina quando a última é lida ou quando a cena é pulada.
  play(w, S, lines, T, title) { if (!lines.length) return Promise.resolve(); return new Promise(ok => { on = { w, S, lines, T, title, i: -1, n: 0, ok, at: null }; document.body.classList.add('cena'); $('cena').hidden = false; cena.next(); }); },
  next() {
    if (!on) return; const l = on.lines[on.i]; if (l && on.n < l.tx.length) { on.n = l.tx.length; return text(); } // primeiro toque completa a fala
    if (++on.i >= on.lines.length) return cena.end(); const q = on.lines[on.i]; on.n = matchMedia('(prefers-reduced-motion:reduce)').matches ? q.tx.length : 0;
    if (q.at !== on.at) { on.at = q.at; const { w, S } = on, b = S.b.filter(b => b.t === q.at).sort((a, c) => c.L - a.L)[0] || S.b.find(b => b.t === 'sede') || S.b[0]; if (b) { const [x, z] = bPos(b), r = w.rig, s = B[b.t].size, wide = largo(760); r.fp = .5; r.td = (wide ? 19 : 26) + s * 3 + b.L * 1.3; r.tx = x + Math.sin(r.yaw) * (wide ? 3 : 5); r.tz = z + Math.cos(r.yaw) * (wide ? 3 : 5); if (w.bs.get(b.id)) w.bs.get(b.id).v = 2; } }
    const last = on.i === on.lines.length - 1; $('cena').innerHTML = `<div class="tt">${on.title}</div><div class="fa ${q.who === 'B' || q.vil ? 'vil' : ''}"><span class="pt">${on.T(...q.art)}</span><div><b>${q.n}</b><p aria-hidden="true"></p><p class="sr" aria-live="polite">${q.tx}</p></div><div class="bt"><button class="btn p" data-a="fala">${last ? 'Pronto' : 'Continuar'}</button>${last ? '' : '<button class="lk" data-a="pula">Pular cena</button>'}</div></div>`; text(); $('cena').querySelector('.btn').focus({ preventScroll: true });
  },
  step(dt) { if (!on) return; on.w.rig.tyaw += dt * .035; const l = on.lines[on.i]; if (!l || on.n >= l.tx.length) return; const a = on.n | 0; on.n = Math.min(l.tx.length, on.n + dt * 46); if ((on.n | 0) !== a) { if ((a % 4) === 0) sfx.fala(VOZ[l.who] || 200); text(); } },
  end() { if (!on) return; const o = on; on = null; document.body.classList.remove('cena'); $('cena').hidden = true; o.w.rig.fp = undefined; o.ok(); },
};
function text() { const p = $('cena').querySelector('p'), l = on.lines[on.i]; if (p) p.textContent = l.tx.slice(0, on.n | 0); }
export const titulo = i => { if (typeof i === 'string') return i; const m = CAMP[i]; return `Capítulo ${m.ch + 1}: ${CHAPTERS[m.ch].n}<b>${m.n}</b>`; };
export { scene };
export const PANELS6 = {
  historia(S, u) {
    const c = Math.min(u.ch ?? 0, CHAPTERS.length - 1), n = S.camp.length; return head('História', `${n} de ${CAMP.length} cenas vividas`) + `<div class="bd"><div class="tabs">${CHAPTERS.map((q, i) => `<button class="tab ${i === c ? 'on' : ''}" data-a="ch:${i}" aria-label="Capítulo ${i + 1}">${i + 1}</button>`).join('')}</div><div class="sg"><h3>Capítulo ${c + 1}: ${CHAPTERS[c].n}</h3><p>${n > c * 10 ? CHAPTERS[c].d : 'Este capítulo ainda não começou.'}</p></div>${CAMP.slice(c * 10, c * 10 + 10).map(m => m.i < n ? `<div class="mi"><div><b>${m.i + 1}. ${m.n}</b><p class="mu">${scene(m.i, 1)[0].tx}</p></div><button class="btn p" data-a="rever:${m.i}">Rever</button></div>` : `<div class="mi ok"><b>${m.i + 1}. ???</b><span class="mu">Vença a missão</span></div>`).join('')}<button class="btn w" data-a="open:voo">Voltar às missões</button></div>`;
  },
};
