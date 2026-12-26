// Bugs e sugestões: formato do relato, igual no navegador, no servidor próprio e na função do site.
export const TIPOS = ['bug', 'ideia'], MAXT = 1000;
// Freios: por pessoa e no total a cada 10 min, e o máximo guardado. Cheio, recusa o novo: nunca apaga um antigo.
export const POR_PESSOA = 5, POR_JANELA = 200, CHEIO = 10000;
// Uma casa com IPv6 tem bilhões de endereços: vale o bloco /64 inteiro como uma pessoa só.
export function rede(ip) {
  const s = String(ip || '').trim().toLowerCase().split('%')[0], v4 = /^(?:::ffff:)?(\d{1,3}(?:\.\d{1,3}){3})$/.exec(s); if (v4) return v4[1]; if (!s.includes(':')) return s.slice(0, 45);
  const [a, b] = s.split('::'), l = a ? a.split(':') : [], r = b ? b.split(':') : []; const t = b === undefined ? l : [...l, ...Array(Math.max(0, 8 - l.length - r.length)).fill('0'), ...r];
  return t.slice(0, 4).map(x => (parseInt(x, 16) || 0).toString(16)).join(':') + '::/64';
}
const curto = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u200e\u200f\u2028\u2029\u202a-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, n);
// Devolve o relato limpo, só com campos conhecidos, ou null. Nenhum dado pessoal é pedido nem guardado.
export function limpa(b) {
  if (!b || typeof b !== 'object' || !TIPOS.includes(b.tipo) || typeof b.texto !== 'string') return null;
  const texto = b.texto.replace(/\r/g, '').replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u200e\u200f\u2028\u2029\u202a-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, MAXT); if (texto.length < 5) return null;
  return { tipo: b.tipo, texto, onde: curto(b.onde, 40), tela: curto(b.tela, 24), idioma: curto(b.idioma, 5), quali: curto(b.quali, 10), nav: curto(b.nav, 220) };
}
