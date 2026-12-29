// Liga a música ao jogo. O motor (musica.js) e os sons (sons.json) só são baixados depois da entrada.
const VOL = .6, CHAVE = 'bf-musica'; let M = null, pede = null, mudo = false, quer = true, falhas = 0, ultima = '';
try { quer = localStorage.getItem(CHAVE) !== '0'; } catch { }
const baixa = async () => {
  const r = await fetch('/sons.json'); if (!r.ok) throw new Error('sons'); const p = await r.json();
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/musica.js'; s.onload = ok; s.onerror = () => { s.remove(); no(new Error('musica')); }; document.head.append(s); });
  await window.BFMUS.liga(p); M = window.BFMUS; ajusta();
  document.addEventListener('visibilitychange', ajusta); addEventListener('pointerdown', () => { if (toca()) M.pausa(false); }, { passive: true, capture: true }); // o iPhone só libera o som dentro de um toque
};
const toca = () => quer && !mudo && !document.hidden;
function ajusta() { if (!M) return; if (toca()) { M.pausa(false); M.volume(VOL, .8); } else { M.volume(0, .05); M.pausa(true); } }
// Sem rede ou sem suporte a som, o jogo segue sem música: três tentativas e pronto.
function carrega() { if (M || pede || !toca() || falhas > 2) return; pede = baixa().catch(() => { falhas++; }).finally(() => { pede = null; }); }
export const cena = k => { if (k !== '') carrega(); if (M && k !== ultima) { ultima = k; M.cena(k); } };
export const toque = k => { if (M && toca()) M.toque(k); };
export const mudaMudo = m => { mudo = m; ajusta(); };
export const temMusica = () => quer;
export const trocaMusica = () => { quer = !quer; try { localStorage.setItem(CHAVE, quer ? '1' : '0'); } catch { } ajusta(); return quer; };
