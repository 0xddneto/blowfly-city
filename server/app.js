// API do jogo: login por assinatura, contas, cidades e ações coletivas.
import { GIFS } from '../src/chat.js';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { randomBytes, createHash } from 'node:crypto';
import { isAddress, getAddress } from 'viem';
import { createSiweMessage, parseSiweMessage, validateSiweMessage } from 'viem/siwe';
import { act, openCity, play, snapCity, world, visit, prune, tick, Rule } from '../src/realm.js';
import { PACE } from '../src/pace.js';
import { look } from '../src/traits.js';
import { limpa, rede, POR_PESSOA, POR_JANELA, CHEIO } from '../src/relato.js';
import { CHAIN, GRUBZ } from '../src/collections.js';
// Frase que a carteira mostra no login, no idioma da tela.
const HI = { pt: 'Entrar no BlowFly City. Esta assinatura não move NFTs nem gasta nada.', en: 'Sign in to BlowFly City. This signature does not move NFTs or spend anything.', es: 'Entrar a BlowFly City. Esta firma no mueve NFT ni gasta nada.' };
// Arquivos de instalação no celular: só estes nomes, nunca um caminho vindo de fora.
const WEB = Object.assign(Object.create(null), { '/manifest.webmanifest': 'application/manifest+json', '/sw.js': 'text/javascript; charset=utf-8', '/icone-180.png': 'image/png', '/icone-192.png': 'image/png', '/icone-512.png': 'image/png', '/icone-borda.png': 'image/png' });
Object.assign(WEB, { '/musica.js': 'text/javascript; charset=utf-8', '/sons.json': 'application/json' });
for (const g of GIFS) WEB[`/gifs/${g}.gif`] = 'image/gif';
const page = new URL('../dist/index.html', import.meta.url), wcFile = new URL('../dist/wc.js', import.meta.url), hash = t => createHash('sha256').update(t).digest('hex');
// proxies: quantos servidores confiáveis ficam na frente (Caddy = 1). wc: Project ID do WalletConnect, opcional.
export function createApp({ store, chain, origins, extra = null, proxies = 0, wc = '', valores = null }) {
  let map = { at: 0, l: [] }; const boot = Date.now();
  const nonces = new Map(), hits = new Map(), freio = new Map(), allowed = new Set(origins), hosts = new Set(origins.map(o => new URL(o).host)), { db, q } = store;
  const S = { add: q.prepare('INSERT INTO session VALUES(?,?,?)'), get: q.prepare('SELECT acc FROM session WHERE token=? AND exp>?'), del: q.prepare('DELETE FROM session WHERE token=?'), old: q.prepare('DELETE FROM session WHERE exp<?') };
  const rel = { add: q.prepare('INSERT INTO relato(ts,body) VALUES(?,?)'), conta: q.prepare('SELECT count(*) n FROM relato'), n: 0, exp: 0 };
  const lenda = async f => { const c = db.city[f]; if (!c?.S || c.S.lenda !== undefined) return; const m = await chain.meta('fly', f); if (!m || !db.city[f]?.S) return; db.city[f].S.lenda = m.attrs.some(a => a[0] === 'Special') ? 1 : 0; (db.dirty ||= new Set()).add('city:' + f); store.flush(); }; // trait lido uma vez; se a rede falhar, tenta na próxima abertura
  const sweep = async () => { valores?.(); try { await chain.refresh(); prune(db, chain.owner); } catch (e) { console.error('Rede:', e.message); } S.old.run(Date.now()); tick(db, Date.now()); store.flush(); for (const [k, v] of nonces) if (v.exp < Date.now()) nonces.delete(k); hits.clear(); };
  const who = async acc => { const h = chain.held(acc), grubz = await Promise.all(h.grubz.map(async id => { const v = GRUBZ.jobTrait && JOB.indexOf(jobs.get(id)); return { id, no: id, job: v >= 0 ? v : undefined, look: looks.get(id) }; })); return { acc, flies: h.flies, grubz }; };
  const JOB = ['Operário', 'Soldado', 'Guarda', 'Médico', 'Engenheiro', 'Espião'], jobs = new Map(), looks = new Map();
  const learn = async acc => { await Promise.all(chain.held(acc).grubz.slice(0, 60).filter(i => !looks.has(i)).map(async i => { const m = await chain.meta('grub', i); if (!m) return; const v = m.attrs.find(a => a[0] === GRUBZ.jobTrait)?.[1]; if (v) jobs.set(i, v); looks.set(i, look(m.attrs, GRUBZ.traitMap)); })); };
  const cookie = r => /(?:^|;\s*)bf=([\w-]{43})/.exec(r.headers.cookie || '')?.[1], me = r => { const t = cookie(r); return t ? S.get.get(hash(t), Date.now())?.acc : null; };
  const body = r => new Promise((ok, no) => { let n = 0; const l = []; r.on('data', d => { n += d.length; if (n > 4e5) { no(new Rule('Dados grandes demais')); r.destroy(); } else l.push(d); }); r.on('end', () => { try { ok(JSON.parse(Buffer.concat(l).toString() || '{}')); } catch { no(new Rule('Dados inválidos')); } }); r.on('error', no); });
  const api = {
    'GET /api/health': () => ({ ok: chain.ready(), up: Math.round((Date.now() - boot) / 1000), chainAge: chain.at.fly ? Math.round((Date.now() - chain.at.fly) / 1000) : null }),
    'GET /api/world': () => { if (Date.now() - map.at > 15000) map = { at: Date.now(), l: world(db, chain.all()) }; return { isles: map.l }; },
    'GET /api/config': r => ({ session: !!me(r), pace: PACE.id, wc: wc || null, chain: CHAIN, grubz: !!GRUBZ.address, ready: chain.ready() }),
    'POST /api/nonce': (r, b) => { if (typeof b.address !== 'string' || !isAddress(b.address)) throw new Rule('Endereço inválido'); if (nonces.size > 20000) throw new Rule('Tente de novo em instantes'); const origin = r.headers.origin, u = new URL(origin), nonce = randomBytes(16).toString('hex'), now = new Date(), exp = new Date(+now + 300000);
      const message = createSiweMessage({ domain: u.host, address: getAddress(b.address), statement: (Object.hasOwn(HI, b.lang) ? HI[b.lang] : HI.pt), uri: origin, version: '1', chainId: CHAIN.id, nonce, issuedAt: now, expirationTime: exp }); nonces.set(nonce, { exp: +exp, message }); return { message }; },
    'POST /api/login': async (r, b, res) => {
      const m = parseSiweMessage(String(b.message || '')), n = nonces.get(m.nonce); nonces.delete(m.nonce); // cada código vale uma tentativa
      if (!n || n.exp < Date.now() || n.message !== b.message || !hosts.has(m.domain) || !validateSiweMessage({ message: m, domain: new URL(r.headers.origin).host }) || !/^0x[0-9a-f]{2,8192}$/i.test(b.signature || '')) throw new Rule('Login vencido. Tente de novo.');
      if (!await chain.client.verifyMessage({ address: m.address, message: b.message, signature: b.signature })) throw new Rule('Assinatura inválida'); if (!chain.ready()) throw new Rule('A leitura das NFTs ainda não terminou. Tente em um minuto.');
      const t = randomBytes(32).toString('base64url'); S.add.run(hash(t), m.address.toLowerCase(), Date.now() + 7 * 864e5); res.setHeader('set-cookie', `bf=${t}; HttpOnly; SameSite=Strict; Path=/; Max-Age=604800${r.headers.origin.startsWith('https') ? '; Secure' : ''}`); learn(m.address.toLowerCase()); return { ok: 1 }; },
    // Bugs e sugestões: qualquer pessoa manda, sem login. O endereço fica só na memória, por 10 min, para barrar enxurrada.
    'POST /api/relato': (r, b, res, acc, ip) => { const o = limpa(b); if (!o) throw new Rule('Escreva um pouco mais'); const t = Date.now(), muito = () => { throw Object.assign(new Rule('Muitos relatos seguidos. Espere alguns minutos.'), { code: 429 }); }, c = rede(ip); if (rel.exp < t) { rel.n = 0; rel.exp = t + 6e5; freio.clear(); } const n = (freio.get(c) || 0) + 1; if (n > POR_PESSOA || rel.n >= POR_JANELA || rel.conta.get().n >= CHEIO) muito(); freio.set(c, n); rel.n++; rel.add.run(t, JSON.stringify(o)); return { ok: 1 }; },
    'POST /api/logout': (r, b, res) => { const t = cookie(r); if (t) S.del.run(hash(t)); res.setHeader('set-cookie', 'bf=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'); return { ok: 1 }; },
    'POST /api/do': async (r, b, res, acc) => { const w = await who(acc), out = act(db, w, Date.now(), String(b.op), b.args); return b.fly && w.flies.includes(+b.fly) ? { ...out, city: snapCity(db, w, Date.now(), b.fly) } : out; },
    'POST /api/play': async (r, b, res, acc) => play(db, await who(acc), Date.now(), b), 'POST /api/visit': async (r, b, res, acc) => visit(db, await who(acc), Date.now(), b.fly),
    'POST /api/refresh': async (r, b, res, acc) => { if (Date.now() - chain.at.fly > 30000) { await chain.refresh(); prune(db, chain.owner); } await learn(acc); return act(db, await who(acc), Date.now(), 'me'); },
    'POST /api/open': async (r, b, res, acc) => { const o = openCity(db, await who(acc), Date.now(), b.fly); if (chain.meta) lenda(+b.fly).catch(() => { }); return o; },
  };
  const server = createServer(async (r, res) => {
    const send = (c, o) => { res.writeHead(c, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(JSON.stringify(o)); }, url = new URL(r.url, 'http://x'), k = r.method + ' ' + url.pathname; res.setHeader('x-content-type-options', 'nosniff'); res.setHeader('x-frame-options', 'DENY'); res.setHeader('referrer-policy', 'no-referrer');
    try {
      if (extra && await extra(r, res, url)) return;
      if (k === 'GET /') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'content-security-policy': `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data: blob: https://gateway.pinata.cloud https://*.mypinata.cloud; connect-src 'self'${wc ? ' wss://relay.walletconnect.com wss://relay.walletconnect.org https://*.walletconnect.com https://*.walletconnect.org' : ''}; frame-ancestors 'none'; base-uri 'none'; form-action 'none'`, ...(r.headers['x-forwarded-proto'] === 'https' ? { 'strict-transport-security': 'max-age=31536000' } : {}) }); return res.end(readFileSync(page)); }
      if (r.method === 'GET' && WEB[url.pathname]) { res.writeHead(200, { 'content-type': WEB[url.pathname], 'cache-control': 'no-cache' }); return res.end(readFileSync(new URL('../dist' + url.pathname, import.meta.url))); }
      if (k === 'GET /wc.js' && wc) { res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-cache' }); return res.end(readFileSync(wcFile)); }
      // Só o último endereço posto pelo nosso próprio proxy vale: os anteriores podem ser inventados por quem chama.
      const ip = proxies ? (r.headers['x-forwarded-for'] || '').split(',').at(-proxies)?.trim() || r.socket.remoteAddress : r.socket.remoteAddress, n = (hits.get(ip) || 0) + 1; hits.set(ip, n); if (n > 900) return send(429, { error: 'Muitas ações. Espere um pouco.' });
      const mt = /^\/api\/art\/(\d{1,4})$/.exec(url.pathname); if (mt && r.method === 'GET') { const i = +mt[1]; return chain.owner('fly', i) ? send(200, await chain.meta('fly', i) || {}) : send(404, { error: 'Não existe' }); }
      if (!Object.hasOwn(api, k)) return send(404, { error: 'Não existe' }); let b = {}, acc = null;
      if (r.method === 'POST') { if (!allowed.has(r.headers.origin)) return send(403, { error: 'Origem recusada' }); if (!/^application\/json/.test(r.headers['content-type'] || '')) return send(415, { error: 'Formato recusado' }); b = await body(r); if (!b || typeof b !== 'object') throw new Rule('Dados inválidos'); if (/\/(do|refresh|open|play|visit)$/.test(url.pathname) && !(acc = me(r))) return send(401, { error: 'Conecte a carteira' }); }
      const out = await api[k](r, b, res, acc, ip); store.flush(); send(200, out);
    } catch (e) { if (!(e instanceof Rule)) console.error(e); if (!res.headersSent) send(e instanceof Rule ? e.code || 400 : 500, { error: e instanceof Rule ? e.message : 'Algo falhou no servidor' }); }
  });
  return { server, sweep, start(port, host = '127.0.0.1') { const iv = setInterval(sweep, 60000); iv.unref(); sweep(); return new Promise(ok => server.listen(port, host, () => ok(server))); }, async stop() { await new Promise(ok => { server.close(ok); server.closeIdleConnections(); setTimeout(() => server.closeAllConnections(), 3000).unref(); }); store.flush(); store.close(); } };
}
