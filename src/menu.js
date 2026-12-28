// Conteúdo dos menus. Atualiza só o que mudou, sem trocar a área que rola: trocar o elemento debaixo do dedo cancela o gesto.
const el = () => document.getElementById('panel');
let velho = null, qual = null, dedo = 0, rolou = -1e9, rol = null, pega = null;
const nos = h => { const t = document.createElement('template'); t.innerHTML = h; return t.content; };

// v: como o jogo desenhou da última vez. n: como deve ficar. a: o que está na tela, que pode ter arte carregada ou texto digitado.
function muda(a, v, n) {
  if (v.isEqualNode(n)) return;
  if (v.nodeName !== n.nodeName || a.nodeName !== n.nodeName) return a.replaceWith(n.cloneNode(true));
  if (n.nodeType !== 1) { a.nodeValue = n.nodeValue; return; }
  for (const { name } of [...v.attributes]) if (!n.hasAttribute(name)) { a.removeAttribute(name); if (name === 'checked' || name === 'selected') a[name] = false; }
  for (const { name, value } of n.attributes) if (v.getAttribute(name) !== value) { a.setAttribute(name, value); if (name === 'value') a.value = value; if (name === 'checked' || name === 'selected') a[name] = true; }
  filhos(a, v, n);
}
function filhos(a, v, n, sobra = 0) {
  const A = [...a.childNodes], V = [...v.childNodes], N = [...n.childNodes];
  if (A.length - sobra !== V.length) { A.slice(0, A.length - sobra).forEach(e => e.remove()); a.prepend(...N.map(e => e.cloneNode(true))); return; }
  N.forEach((e, i) => { if (i < V.length) muda(A[i], V[i], e); else a.insertBefore(e.cloneNode(true), A[V.length] || null); });
  A.slice(N.length, V.length).forEach(e => e.remove());
}

// Dedo na tela ou lista ainda deslizando: atualização automática espera.
export const mexendo = () => dedo > 0 || performance.now() - rolou < 160;
export const digita = () => !!document.activeElement?.matches?.('#panel :is(input,select,textarea)');
export function pinta(p, html) {
  const e = el(), n = nos(html);
  if (p === qual && velho && rol?.parentNode === e) filhos(e, velho, n, 1);
  else { e.replaceChildren(n.cloneNode(true)); e.append(rol); }
  velho = n; qual = p; e.querySelectorAll('.pisca').forEach(b => b.classList.remove('pisca')); barra();
}
export const esquece = () => { qual = null; dedo = 0; };

// Barra lateral larga o bastante para o dedo. No computador fica a do navegador.
function barra() {
  const b = el().querySelector('.bd'); if (!b || !rol) return; const h = b.clientHeight, t = b.scrollHeight; rol.hidden = t <= h + 2; if (rol.hidden) return;
  const k = Math.max(44, h * h / t); rol.style.top = b.offsetTop + 'px'; rol.style.height = h + 'px'; rol.firstChild.style.height = k + 'px'; rol.firstChild.style.transform = `translateY(${b.scrollTop / (t - h) * (h - k)}px)`;
}
export function ligaMenu() {
  const e = el(); rol = document.createElement('i'); rol.className = 'rol'; rol.setAttribute('aria-hidden', 'true'); rol.append(document.createElement('b'));
  const conta = q => { dedo = q.touches.length; }, op = { passive: true };
  e.addEventListener('touchstart', q => { conta(q); for (const t of ['touchend', 'touchcancel']) q.target.addEventListener(t, conta, { once: true, passive: true }); }, op);
  for (const t of ['touchend', 'touchcancel']) addEventListener(t, conta, op);
  e.addEventListener('scroll', q => { rolou = performance.now(); if (q.target.classList?.contains('bd')) barra(); }, { capture: true, passive: true });
  e.addEventListener('click', () => { rolou = -1e9; dedo = 0; }, true); // toque num botão responde na hora
  addEventListener('resize', barra);
  rol.onpointerdown = q => { const b = e.querySelector('.bd'), r = rol.firstChild.getBoundingClientRect(); if (!b) return; q.preventDefault(); rol.setPointerCapture(q.pointerId); pega = q.clientY >= r.top && q.clientY <= r.bottom ? q.clientY - r.top : r.height / 2; leva(q); };
  const leva = q => { if (pega === null) return; const b = e.querySelector('.bd'), r = rol.getBoundingClientRect(), k = rol.firstChild.offsetHeight; if (b) b.scrollTop = (q.clientY - pega - r.top) / Math.max(1, r.height - k) * (b.scrollHeight - b.clientHeight); };
  rol.onpointermove = leva; rol.onpointerup = rol.onpointercancel = rol.onlostpointercapture = () => { pega = null; };
}
