// Idiomas. O código continua em português: na montagem, cada frase que vai para a tela vira $L(número, valores).
// Uma frase é o trecho entre duas tags HTML. Os valores entram como {0}, {1}, para cada idioma usar a ordem que quiser.
import { parse } from './vendor/acorn.mjs';
const ATT = /\b(title|aria-label|placeholder|alt)="([^"]*)"/g, PH = /\u0001(\d+)\u0001/g;
// Divide um texto com HTML em partes: { raw } fica como está, { key, args } é frase.
export function split(s) {
  const out = [], raw = t => { if (t) out.push({ raw: t }); };
  const text = t => { const [, a, m, b] = /^(\s*)([\s\S]*?)(\s*)$/.exec(t); let c = m, l = '', r = ''; const w = /^<b>([\s\S]*)<\/b>$/.exec(c); if (w && !/<\/?b>/.test(w[1])) { l = '<b>'; r = '</b>'; c = w[1]; } else { if (/^<\/b>/.test(c)) { l = '</b>'; c = c.slice(4); } if (/<b>$/.test(c)) { r = '<b>'; c = c.slice(0, -3); } if (/^<b>/.test(c) && !/<\/b>/.test(c)) { l += '<b>'; c = c.slice(3); } if (/<\/b>$/.test(c) && !/<b>/.test(c)) { r = '</b>' + r; c = c.slice(0, -4); } }
    const args = [], key = c.replace(PH, (_, n) => `{${args.push(+n) - 1}}`); raw(a + l); if (c) out.push({ key, args, src: c }); raw(r + b); };
  const tag = t => { let i = 0; for (const m of t.matchAll(ATT)) { const p = m.index + m[1].length + 2; raw(t.slice(i, p)); const args = [], key = m[2].replace(PH, (_, n) => `{${args.push(+n) - 1}}`); if (key) out.push({ key, args, src: m[2] }); i = p + m[2].length; } raw(t.slice(i)); };
  let i = 0; for (const m of s.matchAll(/<(?!\/?b>)\/?[a-zA-Z][^>]*>?/g)) { if (m.index > i) text(s.slice(i, m.index)); tag(m[0]); i = m.index + m[0].length; } if (i < s.length) text(s.slice(i)); return out;
}
// Percorre o código e devolve [{ start, end, s, ex }] de cada texto ou modelo, com os textos aninhados dentro de ex.
export function scan(code) {
  const ast = parse(code, { ecmaVersion: 'latest', sourceType: 'module' }), hits = [];
  const walk = (n, p, k, into) => {
    if (!n || typeof n.type !== 'string') return;
    if (/^(Import|ExportAll)/.test(n.type) && n.type !== 'ImportExpression') return;
    if (n.type === 'Literal') { if (typeof n.value === 'string' && !(p?.type === 'Property' && k === 'key' && !p.computed) && !(p?.type === 'ExportNamedDeclaration')) into.push({ start: n.start, end: n.end, s: n.value, ex: [] }); return; }
    if (n.type === 'TemplateLiteral' && p?.type !== 'TaggedTemplateExpression') { const ex = n.expressions.map(e => { const h = []; walk(e, n, 'e', h); h.sort((a, b) => a.start - b.start); return { start: e.start, end: e.end, h }; }); into.push({ start: n.start, end: n.end, s: n.quasis.map((q, i) => q.value.cooked + (i < ex.length ? `\u0001${i}\u0001` : '')).join(''), ex }); return; }
    for (const key in n) { const v = n[key]; if (Array.isArray(v)) v.forEach(c => walk(c, n, key, into)); else if (v && typeof v === 'object' && key !== 'regex') walk(v, n, key, into); }
  };
  walk(ast, null, '', hits); return hits.sort((a, b) => a.start - b.start);
}
export function keys(code) { const o = [], go = h => { for (const t of h) { for (const p of split(t.s)) if (p.key) o.push(p.key); t.ex.forEach(e => go(e.h)); } }; go(scan(code)); return o; }
const esc = s => s.replace(/[\\`]|\$(?=\{)/g, '\\$&');
export function transform(code, id) {
  const gen = (a, b, hits) => { let o = '', i = a; for (const h of hits) { o += code.slice(i, h.start) + one(h); i = h.end; } return o + code.slice(i, b); };
  const one = h => { const ps = split(h.s), E = n => { const e = h.ex[n]; return gen(e.start, e.end, e.h); }; if (!ps.some(p => p.key && id(p.key) !== undefined)) return h.ex.length ? '`' + esc(h.s).replace(PH, (_, n) => '${' + E(+n) + '}') + '`' : code.slice(h.start, h.end);
    const call = p => `$L(${[id(p.key), ...p.args.map(n => `(${E(n)})`)].join()})`; if (ps.length === 1) return ' ' + call(ps[0]); return ' `' + ps.map(p => p.key && id(p.key) !== undefined ? '${' + call(p) + '}' : esc(p.raw ?? p.src).replace(PH, (_, n) => '${' + E(+n) + '}')).join('') + '`'; };
  return gen(0, code.length, scan(code));
}
// ---- dicionário ----
import { readFileSync, readdirSync } from 'node:fs';
const J = f => JSON.parse(readFileSync(new URL('../lang/' + f + '.json', import.meta.url), 'utf8'));
export const DIC = { en: J('en'), es: J('es') };
export const KEYS = [...new Set(Object.values(DIC).flatMap(Object.keys))], ID = new Map(KEYS.map((k, i) => [k, i])), id = k => ID.get(k);
// Fica igual em todos os idiomas de propósito: nomes próprios, marcas, nomes de trait da NFT e termos do navegador.
const SAME = new Set(['NFC', 'GIF', 'Emojis', 'fj box', 'Cascudo', 'Biduca', 'Remela', 'Tripa', 'Casquinha', 'Grude', 'Bagaço', 'YXZ', 'MacIntel', 'btn ins', 'btn p', 'btn p w', 'btn w', 'tab', 'enter', 'shift', 'COLLEGE FLY', 'HOSPITAL', 'ARENA', 'LAB', 'MALL', 'Ethereum', 'Ofício', 'Pele', 'Skin', 'Body', 'Padrão', 'Pattern', 'Cabeça', 'Chapéu', 'Hat', 'Headwear', 'Olhos', 'Eyes', 'Boca', 'Mouth', 'Acessório', 'Accessory', 'BLOWFLY', 'RANÇO', '.hp i', 'Gorgulho', 'Meleca', 'Pururuca', 'INPUT', 'Enter', 'POST', 'MetaMask', 'Trust Wallet', 'Base (Coinbase)', 'WalletConnect', 'Ritmo desconhecido:', 'Zoinho', 'Pelanca', 'Mucilon', 'Grub #{0}', 'NFKC', 'Ranço', 'Fuligem', 'Xepa', 'Bolor', 'Catarro', 'Bituca', 'Rebarba', 'Mofo', 'MOTEL', 'NFD', 'BlowFly #{0}', '{0} ×', 'BlowFly', '{0}. BlowFly #{1}', 'BlowFly #{0}. {1}', 'BlowFly City']);
const isText = k => { const t = k.replace(/\{\d+\}/g, '').replace(/<[^>]*>|&\w+;/g, ''); if (!/[a-zà-ú]{2}/i.test(t) || /[;{}]\s*$|gl_|vec\d|^#|px |\d(px|em|deg)|url\(|^[MLmZ\d .,-]+$|^M\d/.test(t)) return false; return /[À-ú]/.test(t) || /[a-z] [a-z]/i.test(t) || /^[^a-z]*[A-Z][a-z]/.test(t) || /^[A-Z ]{3,}$/.test(t); };
export const sources = () => readdirSync(new URL('../src/', import.meta.url)).filter(f => f.endsWith('.js') && f !== 'lang.js').map(f => [f, readFileSync(new URL('../src/' + f, import.meta.url), 'utf8')]);
export function missing() { const o = []; for (const [f, c] of sources()) for (const k of new Set(keys(c))) if (isText(k) && !ID.has(k) && !SAME.has(k)) o.push(f + ': ' + k); return o; }
// Código que vai antes do jogo: escolhe o idioma e responde por $L (frase da tela), $TR (mensagem do servidor) e $NOME (nome guardado no save).
function boot(D) {
  let k; try { k = localStorage.getItem('blowfly-idioma'); } catch { } if (!Object.hasOwn(D, k)) k = (navigator.languages || [navigator.language]).map(l => String(l).slice(0, 2).toLowerCase()).find(l => Object.hasOwn(D, l)) || 'en';
  const P = D.pt, X = D[k], W = window, put = (s, a) => s.includes('{') ? s.replace(/\{(\d+)(?:\?([^|}]*)\|([^}]*))?\}/g, (m, i, y, n) => y === undefined ? a[i] : a[i] ? y : n) : s;
  W.$LANG = k; W.$L = (i, ...a) => put(X[i], a);
  let ex, rx; const map = L => new Map(L.map((s, i) => [s, i])), all = {};
  W.$TR = s => { if (k === 'pt' || typeof s !== 'string') return s; ex ||= map(P); if (ex.has(s)) return put(X[ex.get(s)], []); rx ||= P.map((p, i) => [p, i]).filter(([p]) => /\{\d/.test(p) && p.replace(/\{\d+\}/g, '').length > 7).sort((a, b) => b[0].length - a[0].length).map(([p, i]) => [new RegExp('^' + p.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\d+\}/g, '(.*?)') + '$', 's'), i]); for (const [r, i] of rx) { const m = r.exec(s); if (m) return put(X[i], m.slice(1).map(W.$TR)); } return s; };
  W.$NOME = (s, L) => { ex ||= map(P); for (const n of L) { const i = ex.get(n); if (i !== undefined && (all[i] ||= Object.values(D).map(d => d[i])).includes(s)) return X[i]; } return s; };
  document.documentElement.lang = k === 'pt' ? 'pt-BR' : k; for (const e of document.querySelectorAll('[data-t]')) if (e.dataset.t) e.setAttribute(e.dataset.t, W.$TR(e.getAttribute(e.dataset.t))); else e.textContent = W.$TR(e.textContent);
}
export const banner = () => `(${boot})(${JSON.stringify({ pt: KEYS, en: KEYS.map(k => DIC.en[k] ?? k), es: KEYS.map(k => DIC.es[k] ?? k) })});`;
export const plugin = { name: 'idiomas', setup(b) { b.onLoad({ filter: /[\\/]src[\\/][^\\/]+\.js$/ }, a => { const c = readFileSync(a.path, 'utf8'); return { contents: /[\\/]lang\.js$/.test(a.path) ? c : transform(c, id), loader: 'js' }; }); } };
