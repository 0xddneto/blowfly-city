// Janela de bugs e sugestões. Se o envio falhar, o relato fica neste aparelho e sai sozinho na próxima abertura.
import { ico } from './ui.js';
import { limpa, MAXT } from './relato.js';
const K = 'blowfly-relatos', $ = i => document.getElementById(i), fila = () => { try { const l = JSON.parse(localStorage.getItem(K)); return Array.isArray(l) ? l : []; } catch { return []; } }, grava = l => { try { l.length ? localStorage.setItem(K, JSON.stringify(l.slice(-10))) : localStorage.removeItem(K); return true; } catch { return false; } };
let tipo = 'bug', texto = '', fase = '', erro = '', ctx = () => ({}), volta = null;
export const botaoRelatar = c => `<button class="${c}" data-a="relatar">${ico('inseto')}Bugs e sugestões</button>`;
const envia = async r => { const x = await fetch('/api/relato', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(r) }); if (x.ok) return 'ok'; return x.status === 400 || x.status === 415 ? 'ruim' : x.status === 429 ? 'cheio' : 'depois'; };
const guarda = () => { const e = $('rt'); if (e) texto = e.value; };
function desenha() {
  const e = $('rel'); e.hidden = !fase; if (!fase) return;
  e.innerHTML = `<div class="cx">${fase === 'ok' || fase === 'depois' ? `<h2>${fase === 'ok' ? 'Recebido!' : 'Relato guardado'}</h2><p>${fase === 'ok' ? 'Obrigado por ajudar a melhorar a ilha.' : 'Não deu para enviar agora. Ele ficou neste aparelho e sai sozinho quando você abrir o jogo de novo.'}</p><button class="btn p w" data-a="rfecha">Voltar ao jogo</button>`
    : `<header><h2>Bugs e sugestões</h2><button class="x" data-a="rfecha" aria-label="Fechar">${ico('x')}</button></header><div class="row"><button class="btn ${tipo === 'bug' ? 'p' : ''}" data-a="rtipo:bug" aria-pressed="${tipo === 'bug'}">Achei um bug</button><button class="btn ${tipo === 'ideia' ? 'p' : ''}" data-a="rtipo:ideia" aria-pressed="${tipo === 'ideia'}">Tenho uma ideia</button></div><textarea id="rt" maxlength="${MAXT}" rows="4" aria-label="Seu relato" placeholder="${tipo === 'bug' ? 'O que aconteceu e o que você estava fazendo?' : 'O que deixaria o jogo melhor?'}"></textarea>${erro ? `<p class="no" role="alert">${erro}</p>` : ''}<button class="btn p w" data-a="renvia" ${fase === 'indo' ? 'disabled' : ''}>${fase === 'indo' ? 'Enviando' : 'Enviar'}</button><p class="mu">Sem login. Vão junto só a tela do jogo, o idioma, o tamanho da tela e o navegador. Não escreva dados pessoais.</p>`}</div>`;
  const t = $('rt'); if (t) t.value = texto;
}
export const relatos = {
  relatar: () => { volta = document.activeElement; document.exitPointerLock?.(); fase = 'escreve'; erro = ''; desenha(); $('rt').focus(); },
  rfecha: () => { guarda(); fase = ''; desenha(); volta?.focus?.(); },
  rtipo: t => { guarda(); tipo = t; erro = ''; desenha(); $('rt').focus(); },
  renvia: async () => {
    if (fase === 'indo') return; guarda(); const r = limpa({ tipo, texto, ...ctx(), idioma: document.documentElement.lang, tela: `${innerWidth}x${innerHeight} @${devicePixelRatio}`, nav: navigator.userAgent }); if (!r) { erro = 'Escreva pelo menos 5 letras.'; return desenha(); }
    fase = 'indo'; erro = ''; desenha(); const s = await envia(r).catch(() => 'depois'); if (s === 'ok' || s === 'depois' && grava([...fila(), r])) { texto = ''; fase = fase ? s : ''; } else { fase = fase && 'escreve'; erro = s === 'cheio' ? 'Muitos relatos seguidos. Espere alguns minutos.' : 'Não deu para enviar. Tente de novo.'; } desenha();
  },
};
export async function ligaRelatos(f) { ctx = f; for (const r of fila()) { const s = await envia(r).catch(() => 'depois'); if (s === 'depois' || s === 'cheio') return; grava(fila().slice(1)); } }
