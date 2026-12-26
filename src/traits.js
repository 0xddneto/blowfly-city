// Traits e ofício de cada Grub, a partir do número. Sem desenho: o servidor também usa.
import { rng } from './state.js';
export const TRAITS = {
  pele: [['Creme', '#f6e2a4'], ['Chiclete', '#ff8fb8'], ['Menta', '#8fe0a0'], ['Tangerina', '#ff9a3a'], ['Violeta', '#a878e8'], ['Limão', '#b8e83a'], ['Ferrugem', '#d8704a'], ['Azul-esgoto', '#5ab8d8'], ['Osso', '#efe6d0'], ['Dourado', '#ffc83a']],
  padrao: ['Liso', 'Manchas', 'Listras', 'Radioativo'],
  chapeu: ['Boné virado', 'Moicano', 'Touca médica', 'Capacete de obra', 'Gorro', 'Elmo de guerra', 'Cartola', 'Coroa', 'Cone de trânsito', 'Careca'],
  olhos: ['Sonolento', 'Raivoso', 'Ciclope', 'Arregalado', 'Óculos escuros', 'Óculos de solda'],
  boca: ['Dentuço', 'Presas', 'Sorriso', 'Língua de fora', 'Bola de chiclete'],
  acessorio: ['Nenhum', 'Coleira de espinhos', 'Corrente de ouro', 'Cachecol', 'Mochila tóxica', 'Verruga-olho'],
};
export const JOBS = ['Operário', 'Soldado', 'Guarda', 'Médico', 'Engenheiro', 'Espião'];
export const COMBOS = Object.values(TRAITS).reduce((a, t) => a * t.length, 1);
// Visual vindo dos metadados da NFT. O que não vier, ou não tiver peça 3D, continua saindo do número.
const looks = new Map(), plain = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export function look(attrs, map) {
  const o = {}; for (const k in map.nomes) { const names = map.nomes[k].map(plain), a = attrs.find(x => names.includes(plain(x[0]))); if (!a) continue; const tr = map.valores?.[k] || {}, v = plain(tr[a[1]] ?? a[1]), i = TRAITS[k].findIndex(t => plain(Array.isArray(t) ? t[0] : t) === v); if (i >= 0) o[k] = i; } return o;
}
export const setLook = (no, o) => { if (o && Object.keys(o).length) looks.set(no, o); };
export function traits(no) {
  const r = rng(no * 9176 + 11), pick = (n, e = 1) => Math.min(n - 1, Math.floor(Math.pow(r(), e) * n));
  const t = { pele: pick(10, 1.25), padrao: pick(4, 1.3), chapeu: pick(10), olhos: pick(6), boca: pick(5), acessorio: pick(6), job: pick(6), ...looks.get(no) };
  const s = (t.pele > 7) * 2 + (t.padrao === 3) * 2 + (t.chapeu === 7) * 2 + (t.olhos === 2) + (t.acessorio > 3) + (t.pele === 9);
  t.rar = ['Comum', 'Comum', 'Raro', 'Épico', 'Épico', 'Lendário'][Math.min(5, s)]; return t;
}
export const traitList = t => [['Raridade', t.rar], ['Pele', TRAITS.pele[t.pele][0]], ['Padrão', TRAITS.padrao[t.padrao]], ['Cabeça', TRAITS.chapeu[t.chapeu]], ['Olhos', TRAITS.olhos[t.olhos]], ['Boca', TRAITS.boca[t.boca]], ['Acessório', TRAITS.acessorio[t.acessorio]]];
