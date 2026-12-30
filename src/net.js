// Ponte entre a tela e as regras. Com carteira, o servidor manda. Sem carteira, as mesmas regras rodam aqui, como demonstração.
import { act as realmAct, newDb, seedDemo, crew, vilaSim } from './realm.js';
import { cityAct, mapHash } from './city.js';
import { setPace } from './pace.js';
import { setLook } from './traits.js';
import { fresh, rng } from './state.js';
import * as G from './grid.js';
import { tr, lang } from './lang.js';
import { ajusta } from './ajuste.js';
import * as farto from './farto.js';
const DEMO = 12, KEY = () => 'blowfly-city-reino-demo' + (net.slot === 'pronta' ? '' : '-' + net.slot);
export const net = { mode: 'demo', slot: 'pronta', online: false, me: null, fly: DEMO, wallets: [], skew: 0, inCity: false, dead: false, S: null };
export const hooks = { sync() { }, lost() { } };
// Até 26/12/2026, a demonstração em inglês e espanhol gravava 'bico' traduzido. Aqui a gravação antiga volta ao nome certo.
export const conserta = t => t && t.replace(/"(gig|encargo)"/g, '"bico"');
export const now = () => Date.now() + net.skew;
async function api(path, body) {
  const s = body === undefined ? null : JSON.stringify(body), r = await fetch('/api/' + path, s === null ? {} : { method: 'POST', keepalive: s.length < 6e4, headers: { 'content-type': 'application/json' }, body: s }), j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(tr(j.error) || 'O servidor não respondeu'); e.code = r.status; throw e; } return j;
}
// ---- carteiras do navegador (EIP-6963) e WalletConnect ----
export async function init(changed) {
  addEventListener('eip6963:announceProvider', e => { const { info, provider } = e.detail || {}; if (!info?.uuid || net.wallets.some(w => w.id === info.uuid)) return; net.wallets.push({ id: info.uuid, name: String(info.name).slice(0, 30), icon: /^data:image\/(png|webp|jpeg|svg\+xml)[;,]/.test(info.icon) ? info.icon : '', provider }); changed(); });
  dispatchEvent(new Event('eip6963:requestProvider')); setTimeout(() => { if (!net.wallets.length && window.ethereum) { net.wallets.push({ id: 'antiga', name: 'Carteira do navegador', icon: '', provider: window.ethereum }); changed(); } }, 600);
  if (!location.protocol.startsWith('http')) return; try { const c = await api('config'); net.online = !!c.chain; net.cfg = c; if (c.session) await resume(); changed(); } catch { }
}
// No celular, o caminho mais simples é abrir o jogo dentro do navegador da própria carteira. Exige o endereço público, com HTTPS.
export function deepLinks() { if (location.protocol !== 'https:' || !matchMedia('(pointer:coarse)').matches) return []; const u = location.host + location.pathname, f = encodeURIComponent(location.origin + location.pathname); return [['MetaMask', 'https://metamask.app.link/dapp/' + u], ['Trust Wallet', 'https://link.trustwallet.com/open_url?coin_id=60&url=' + f], ['Base (Coinbase)', 'https://go.cb-w.com/dapp?cb_url=' + f]]; }
let wcLib; const loadWc = () => wcLib ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/wc.js'; s.onload = () => ok(window.BFWC); s.onerror = () => { wcLib = null; no(new Error('O WalletConnect não carregou')); }; document.head.append(s); });
export async function loginWc(show, vivo = () => true) { const provider = await (await loadWc()).connect(net.cfg.wc, show); if (!vivo()) { provider.disconnect?.().catch(() => { }); throw new Error('A conexão foi cancelada.'); } return enter({ provider, name: 'WalletConnect' }); }
const hex = s => '0x' + Array.from(new TextEncoder().encode(s), b => b.toString(16).padStart(2, '0')).join('');
export const login = i => enter(net.wallets[i]);
async function enter(w) {
  const [address] = await w.provider.request({ method: 'eth_requestAccounts' }), { message } = await api('nonce', { address, lang });
  const signature = await w.provider.request({ method: 'personal_sign', params: [hex(message), address] }); await api('login', { message, signature }); if (!w.on) { w.on = 1; w.provider.on?.('accountsChanged', () => net.mode === 'wallet' && logout()); } return resume();
}
let aj = 'null';
function meet(me) { net.me = me; const j = JSON.stringify(me.aj || null); if (j !== aj) { aj = j; ajusta(me.aj); } for (const g of me.grubz) setLook(g.no, g.look); if (net.mode === 'wallet') net.skew = me.now - Date.now(); return me; }
export async function resume() { const r = await api('refresh', {}); net.mode = 'wallet'; ajusta(null); aj = 'null'; setPace(r.me.pace); return meet(r.me); }
export async function logout() { try { await flush(); await api('logout', {}); } catch { } location.reload(); }
export const art = f => api('art/' + f);

// ---- cidade: responde na hora e envia em lotes ----
const Q = []; let busy = null, tmr = 0, fails = 0, pend = null;
export async function openCity(f) { const r = await api('open', { fly: f }); Q.length = 0; pend = null; net.fly = f; return r; }
export function act(op, args) {
  const S = net.S, demo = net.mode !== 'wallet'; if (demo) farto.cidade(S); const r = cityAct(S, op, args, now()); if (demo) farto.cidade(S); if (net.mode === 'wallet' && net.inCity) { Q.push([op, args || {}]); clearTimeout(tmr); tmr = setTimeout(() => flush().catch(() => { }), 350); } return r;
}
export async function flush() {
  if (net.mode !== 'wallet' || !net.inCity || net.dead) return; if (busy) { await busy.catch(() => { }); return Q.length ? flush() : undefined; }
  pend ||= { bid: crypto.getRandomValues(new Uint32Array(3)).join('-'), n: Math.min(150, Q.length) }; const n = pend.n; // se o envio falhar, o mesmo lote sai de novo com o mesmo número
  busy = api('play', { fly: net.fly, ops: Q.slice(0, n), bid: n ? pend.bid : undefined, h: n === Q.length ? mapHash(net.S) : null }).then(r => { Q.splice(0, n); pend = null; fails = 0; if (r.err) Q.length = 0; if (!Q.length) hooks.sync(r.S, !!r.full, tr(r.err)); })
    .catch(e => { if (e.code === 401 || e.code === 400) { net.dead = true; hooks.lost(e.message + '. Recarregue a página.'); } else if (++fails === 3) hooks.lost('Sem conexão com o servidor. O jogo tenta de novo sozinho.'); throw e; }).finally(() => { busy = null; });
  await busy; if (Q.length) return flush();
}
export async function leaveCity() { await flush(); net.inCity = false; }

// ---- Reino ----
let db, who; export function demo(S, cast, slot = 'pronta') {
  farto.cidade(S); ajusta(null); aj = 'null'; setPace('demo'); net.mode = 'demo'; net.slot = slot; net.fly = slot === 'grub' ? 0 : DEMO; net.inCity = false; net.home = null; net.skew = 0; net.S = S; db = null; who = { acc: 'demo', flies: net.fly ? [DEMO] : [], grubz: cast.map(g => ({ id: g.no, no: g.no, n: g.n })) }; try { db = JSON.parse(conserta(localStorage.getItem(KEY()))); } catch { }
  if (!db?.acc) { db = newDb(); for (const g of cast) if (g.job) db.grub['G' + g.no] = { acc: 'demo', xp: 0, place: 'predio', ref: DEMO + ':' + g.job, end: 0 }; seedDemo(db, who, Date.now()); }
  db.ilha ||= {}; const livres = who.grubz.map(g => 'G' + g.id).filter(id => !db.grub[id]?.mora).sort((a, b) => !db.grub[a]?.place - !db.grub[b]?.place); // até 5 em casa; o resto mora em ilhas vizinhas, também simuladas
  livres.forEach((id, i) => { const r = db.grub[id] ||= { acc: 'demo', xp: 0, place: 'ninho', ref: null, end: 0 }, em = net.fly && i < 5 ? DEMO : casas()[net.fly ? i < 9 ? 0 : 1 : 0]; r.mora = em; r.viu = Date.now(); if (em !== DEMO && ['predio', 'escolta', 'exped'].includes(r.place)) Object.assign(r, { place: 'ninho', ref: null, end: 0 }); }); net.me = local(S, 'me').me;
}
export const demoReset = () => { try { localStorage.removeItem(KEY()); } catch { } };
function local(S, op, args) {
  const f = op === 'gift' ? +args.fly : args?.place === 'estagio' ? +args.ref : 0; if (net.fly) db.city[DEMO] = { owner: 'demo', S }; if (f && f !== net.fly) db.city[f] = { owner: 'vizinho', S: { res: {}, b: [] } };
  const t = Date.now(), lares = new Set(who.grubz.map(g => db.grub['G' + g.id]?.mora).filter(Boolean)); if (op === 'morar' && +args.f !== net.fly && simIds().includes(+args.f)) lares.add(+args.f); for (const h of lares) if (h !== net.fly) { db.city[h] = { owner: 'vizinho', S: { res: {}, b: [] } }; const I = db.ilha[h]; if (!I?.obs) db.ilha[h] = { xp: 0, roca: { n: 1, e: 0, q: {}, tot: {}, ate: 0 }, ev: null, log: [], ...I, obs: vizinha(h).b.map(b => [b.id, b.t, b.L]) }; else for (const o of I.obs) if (I.lv?.[o[0]]) o[2] = I.lv[o[0]]; } if (net.fly) lares.add(net.fly);
  const cheio = () => { if (net.fly) farto.cidade(S); farto.conta(db.acc.demo); };
  try { cheio(); for (const h of lares) vilaSim(db, who, h, t); const r = realmAct(db, who, Date.now(), op, args), a = db.acc.demo; if (farto.FARTO && a && r.me?.toca) a.toca ||= r.me.toca; cheio(); if (r.me && a) { r.me.selos = a.selos; if (r.me.toca) r.me.toca.grub = a.toca?.grub ?? r.me.toca.grub; } return r; } finally { db.city = {}; delete db.dirty; try { localStorage.setItem(KEY(), JSON.stringify(db)); } catch { } }
}
export async function call(op, args) {
  if (net.mode !== 'wallet') { const r = local(net.home || net.S, op, args); net.me = r.me; return r; }
  if (net.inCity) await flush(); const r = await api('do', { op, args: { ...args, at: net.fly }, fly: net.inCity ? net.fly : undefined }); meet(r.me); if (r.city && net.inCity && !Q.length) hooks.sync(r.city, false); return r;
}
export function apply(S) { S.hive = net.me.swarm?.wins || 0; S.grubz = crew(net.me.grubz, net.fly); const v = net.me.vila?.[net.fly]; S.vila = v?.lv || 0; S.vizi = v ? gente(v) : []; }
// Moradores de outras contas, no formato que a cidade desenha.
export const gente = v => v.gente.filter(g => !g.eu && g.place === 'ninho').map(g => ({ id: 'v' + g.id, no: g.no, n: g.n, role: 0, job: 0, here: true, vizi: 1 }));

// ---- arquipélago ----
// Sem carteira, os vizinhos são inventados a partir do número, e a tela avisa.
const simIds = () => { const r = rng(510), a = Array.from({ length: 666 }, (_, i) => i + 1).filter(i => i !== DEMO); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return [DEMO, ...a.slice(0, 509)].sort((x, y) => x - y); };
const simIsle = f => { const r = rng(f * 71), on = r() < .7, L = on ? 1 + Math.floor(r() ** 1.6 * 10) : 0; return { f, o: on ? 'Simulação' : '', L, r: on ? Math.min(8, Math.floor(L * .8 + r() * 2)) : 0, e: on ? Math.round(L * 60 + r() * 400) : 0, sea: 1 + f % 4, door: 1, sw: on && r() < .02 ? 'Enxame de Teste' : '' }; };
export async function world() {
  if (net.mode === 'wallet') return (await api('world')).isles; const S = net.home || net.S; return simIds().map(f => f === net.fly ? { f, o: 'Você', L: G.hqLevel(S), r: S.rank, e: G.style(S), sea: S.sea, door: 1, sw: 'Enxame de Teste' } : simIsle(f));
}
// Duas ilhas simuladas, de nível médio, onde moram os Grubz da demonstração.
let cs; const casas = () => cs ||= simIds().filter(f => f !== DEMO && simIsle(f).L >= 5 && simIsle(f).L <= 7).slice(0, 2);
function vizinha(f) {
  const i = simIsle(f), r = rng(f), S = fresh(i.L < 3), up = db?.ilha?.[f]?.lv || {}; S.no = f; S.sea = i.sea; S.rank = i.r; S.bio = S.bio.map(() => f % 5); S.res = {}; S.canal = S.canal.map(c => c && i.r >= 2 ? 1 + f % 4 : c); for (const b of S.b) b.L = up[b.id] || (b.t === 'sede' ? i.L : Math.max(1, Math.min(i.L, Math.round(i.L * (.5 + r() * .5))))); S.sorte = r; return S;
}
// Ilha onde os Grubz da conta moram, para desenhar a Toca dentro dela.
export async function ilha(f) { if (f === net.fly && (net.home || net.S)?.parcels) { const { sub: _, tut: _t, ...S } = net.home || net.S; return structuredClone({ ...S, grubz: [], vizi: [] }); } if (net.mode === 'wallet') return (await api('visit', { fly: f })).S; const S = vizinha(f); delete S.sorte; delete S.no; return S; }
export async function visit(f) {
  if (net.mode === 'wallet') return api('visit', { fly: f }); const i = (await world()).find(i => i.f === f); if (!i?.L) throw new Error('Ninguém abriu esta cidade ainda'); const S = vizinha(f), r = S.sorte, d = Math.floor(Date.now() / 864e5), g = db.acc.demo?.gift, v = net.me.vila?.[f]; delete S.sorte; delete S.no;
  S.grubz = v ? gente(v) : Array.from({ length: 6 }, (_, k) => ({ no: 1 + Math.floor(r() * 3332), id: 'x' + k, n: 'Morador', role: 0, job: 0, here: true })); return { owner: 'Simulação', gift: !(g?.d === d && g.l.includes(f)), S };
}
