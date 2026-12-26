// Bugs e sugestões: formato do relato, igual no navegador, no servidor próprio e na função do site.
export const TIPOS = ['bug', 'ideia'], MAXT = 1000;
const curto = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f\u2028\u2029\u202a-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, n);
// Devolve o relato limpo, só com campos conhecidos, ou null. Nenhum dado pessoal é pedido nem guardado.
export function limpa(b) {
  if (!b || typeof b !== 'object' || !TIPOS.includes(b.tipo) || typeof b.texto !== 'string') return null;
  const texto = b.texto.replace(/\r/g, '').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, MAXT); if (texto.length < 5) return null;
  return { tipo: b.tipo, texto, onde: curto(b.onde, 40), tela: curto(b.tela, 24), idioma: curto(b.idioma, 5), quali: curto(b.quali, 10), nav: curto(b.nav, 220) };
}
