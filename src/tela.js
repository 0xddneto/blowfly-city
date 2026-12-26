// Celular: tela deitada, tela cheia e instalação. No Android a tela vira sozinha; no iPhone o navegador não deixa, então pedimos para a pessoa girar.
import { ico } from './ui.js';
const doc = globalThis.document, H = doc?.documentElement, mq = q => matchMedia(q).matches;
const cheiaFn = () => H.requestFullscreen || H.webkitRequestFullscreen, estaCheia = () => doc.fullscreenElement || doc.webkitFullscreenElement;
export const iphone = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const fone = () => mq('(pointer:coarse)') && Math.min(screen.width, screen.height) < 600;
// Mesma conta do estilo "celular deitado": largura folgada e altura curta.
export const largo = n => innerWidth > Math.min(n, innerHeight);
const instalado = () => mq('(display-mode:standalone)') || mq('(display-mode:fullscreen)') && !estaCheia() || navigator.standalone === true;
let convite = null, aviso = '', feito = false;
export const podeInstalar = () => location.protocol === 'https:' && !feito && !instalado() && (!!convite || fone());
export const botaoInstalar = c => podeInstalar() ? `<button class="${c}" data-a="instalar">${ico('baixa')}Instalar o jogo</button>` : '';
// Tem de rodar dentro do toque da pessoa. Se o aparelho recusar, o jogo segue igual.
export async function deita() {
  if (!fone() || instalado() && !cheiaFn()) return false;
  try { if (!estaCheia() && !instalado()) await cheiaFn()?.call(H, { navigationUI: 'hide' }); } catch { }
  if (H.classList.contains('empe')) return false; // a pessoa escolheu jogar em pé
  try { await screen.orientation.lock('landscape'); return true; } catch { return false; }
}
export async function alterna() { H.classList.remove('empe'); if (estaCheia()) return (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc); return deita(); }
const vira = () => doc.getElementById('vira');
function desenha() {
  const e = vira(), pe = fone() && innerHeight > innerWidth; H.classList.toggle('fone', fone()); if (pe) aviso ||= H.classList.contains('empe') ? '' : 'gira'; else if (aviso === 'gira' || aviso === 'mao') aviso = ''; e.hidden = !aviso; if (!aviso) return;
  const passo = (n, t) => `<li><i>${n}</i><span>${t}</span></li>`;
  e.innerHTML = aviso === 'casa' ? `<div class="cx"><h2>Instale o jogo</h2><ol>${iphone() ? passo(1, 'Toque no botão Compartilhar do navegador') + passo(2, 'Escolha Adicionar à Tela de Início') + passo(3, 'Abra o jogo pelo ícone novo') : passo(1, 'Abra o menu do navegador') + passo(2, 'Escolha Instalar app ou Adicionar à tela inicial') + passo(3, 'Abra o jogo pelo ícone novo')}</ol><p>O progresso da demonstração pode não passar para o jogo instalado.</p><button class="btn p" data-a="vfecha">Entendi</button></div>`
    : `<div class="cx"><div class="tel" aria-hidden="true"><b></b></div><h2>Vire o celular</h2><p>${aviso === 'mao' ? 'Este navegador não vira a tela sozinho. Libere a rotação do aparelho e gire o celular.' : 'BlowFly City foi feito para jogar com a tela deitada.'}</p>${aviso !== 'mao' && !iphone() && screen.orientation?.lock ? '<button class="go" data-a="vira">Virar a tela</button>' : '<p class="mu">Se a tela não acompanhar, desligue a trava de rotação do aparelho.</p>'}<button class="lk" data-a="empe">Jogar em pé</button></div>`;
}
export const acoes = {
  cheia: () => { alterna(); },
  vira: async () => { if (!await deita()) { aviso = 'mao'; desenha(); } },
  empe: () => { aviso = ''; H.classList.add('empe'); desenha(); },
  vfecha: () => { aviso = ''; desenha(); },
  instalar: async () => { if (!convite) { aviso = 'casa'; return desenha(); } const c = convite; convite = null; c.prompt(); const r = await c.userChoice.catch(() => 0); if (r?.outcome === 'accepted') feito = true; muda(); },
};
let muda = () => { };
export function liga(f) {
  muda = f; desenha(); for (const t of ['resize', 'orientationchange']) addEventListener(t, desenha);
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; f(); }); addEventListener('appinstalled', () => { feito = true; convite = null; f(); });
  if (location.protocol === 'https:') navigator.serviceWorker?.register('sw.js').catch(() => { });
}
