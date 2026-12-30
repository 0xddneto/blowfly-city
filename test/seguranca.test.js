// Segurança do servidor fechada na revisão geral: posse com validade, freios de login e de gravação, e os cabeçalhos da página.
// O servidor de teste fica atrás de "um proxy" (proxies: 1), então cada pedido diz de que endereço de rede veio.
import test from 'node:test';
import assert from 'node:assert/strict';
import { rmSync, mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts';
import { openStore } from '../server/store.js';
import * as A from '../server/app.js';
import * as CH from '../server/chain.js';
import { fakeChain } from './fake.js';
const PORTA = 8195, O = 'http://localhost:' + PORTA, U = 'http://127.0.0.1:' + PORTA, dir = mkdtempSync(join(tmpdir(), 'bfs-')), nova = () => privateKeyToAccount(generatePrivateKey()), a = w => w.address.toLowerCase();
const w1 = nova(), w2 = nova(), w3 = nova(), own = { fly: { 5: a(w1), 9: a(w1), 30: a(w3) }, grub: { 77: a(w1) } }, rede = fakeChain(own), LIM = A.LIM || { rede: [900], conta: [600], codigo: [20], entrada: [20] }, CODIGOS = A.CODIGOS || 3, SESSOES = A.SESSOES || 8;
// Página de mentira no lugar do site montado: um script de dentro, um de fora e uma tentativa de injeção. O teste não depende de dist/.
const DENTRO = 'window.jogo = 1;\nconsole.log("ok");', HTML = `<!doctype html><html><head><meta charset="utf-8"><style>b{color:red}</style></head><body><script src="/musica.js"></script><script>${DENTRO}</script></body></html>`;
writeFileSync(join(dir, 'index.html'), HTML); writeFileSync(join(dir, 'musica.js'), '1'); writeFileSync(join(dir, 'sons.json'), '{}');
const store = openStore(join(dir, 's.db')), app = A.createApp({ store, chain: rede, origins: [O], proxies: 1, dist: pathToFileURL(dir + '/') }); await app.start(PORTA, '127.0.0.1');
let ipn = 0; const ip = () => `10.${++ipn >> 8 & 255}.${ipn & 255}.7`; // um endereço de rede novo a cada chamada
const post = (p, b, o = {}) => fetch(U + '/api/' + p, { method: 'POST', headers: { origin: O, 'content-type': 'application/json', 'x-forwarded-for': o.ip || ip(), ...(o.c ? { cookie: o.c } : {}) }, body: JSON.stringify(b) });
const codigo = async (w, o) => (await (await post('nonce', { address: w.address }, o)).json()).message, entra = async (w, message, o) => post('login', { message, signature: await w.signMessage({ message }) }, o);
const login = async w => { const r = await entra(w, await codigo(w)); assert.equal(r.status, 200); return r.headers.get('set-cookie').split(';')[0]; };
const calado = async f => { const e = console.error; console.error = () => { }; try { return await f(); } finally { console.error = e; } }; // a queda da rede é esperada nestes testes: não suja a saída
test.after(() => { app.server.closeAllConnections(); app.server.close(); store.close(); rmSync(dir, { recursive: true, force: true }); });

// ---------- 2. índice de donos com validade ----------
test('posse vencida: com a leitura da rede atrasada, ninguém joga nem entra, e volta sozinho quando a rede volta', async () => {
  const c = await login(w1); assert.equal((await post('open', { fly: 5 }, { c })).status, 200);
  rede.o.lido = Date.now() - rede.o.vale - 1000; // a última leitura boa passou da validade
  for (const [p, b] of [['do', { op: 'me' }], ['play', { fly: 5, ops: [] }], ['open', { fly: 5 }], ['visit', { fly: 5 }]]) { const r = await post(p, b, { c }); assert.equal(r.status, 503, p); assert.match((await r.json()).error, /atrasada/); }
  const h = await (await fetch(U + '/api/health')).json(); assert.equal(h.ok, false, 'o monitor vê que o servidor não está servindo');
  const m = await codigo(w2); assert.equal((await entra(w2, m)).status, 503);
  rede.o.lido = Date.now(); assert.equal((await post('do', { op: 'me' }, { c })).status, 200); assert.equal((await (await fetch(U + '/api/health')).json()).ok, true);
});
test('rede fora do ar não derruba quem já está jogando enquanto a leitura vale', async () => {
  const c = await login(w1); rede.o.lido = Date.now(); rede.o.cai = true;
  try { const r = await calado(() => post('refresh', {}, { c })); assert.equal(r.status, 200, 'antes: erro 500 em toda entrada'); assert.deepEqual((await r.json()).me.flies.map(f => f.id), [5, 9]); assert.equal((await post('play', { fly: 5, ops: [] }, { c })).status, 200); }
  finally { rede.o.cai = false; rede.o.lido = null; }
});
test('cidade só troca de mãos depois de o contrato confirmar o dono na hora', async () => {
  const c1 = await login(w1), c2 = await login(w2); assert.equal((await post('open', { fly: 9 }, { c: c1 })).status, 200); store.db.city[9].S.res.grub = 4321; const antes = rede.o.confirmadas || 0;
  assert.equal((await post('open', { fly: 9 }, { c: c1 })).status, 200); assert.equal(rede.o.confirmadas || 0, antes, 'o dono de sempre abre sem consulta extra');
  // O índice diz que a 9 é da carteira 2, mas no contrato ela já saiu de lá (comprou, esperou a leitura e vendeu em seguida).
  own.fly[9] = a(w2); rede.o.real = { fly: { ...own.fly, 9: a(w3) }, grub: own.grub };
  try {
    const r = await post('open', { fly: 9 }, { c: c2 }); assert.equal(r.status, 400); assert.match((await r.json()).error, /não está na sua carteira/); assert.equal(store.db.city[9].owner, a(w1)); assert.equal(store.db.city[9].S.res.grub, 4321, 'a cidade não foi zerada');
    rede.o.cai = true; assert.equal((await calado(() => post('open', { fly: 9 }, { c: c2 }))).status, 503, 'sem conseguir perguntar ao contrato, a troca espera'); rede.o.cai = false; assert.equal(store.db.city[9].owner, a(w1));
    rede.o.real = null; assert.equal((await post('open', { fly: 9 }, { c: c2 })).status, 200); assert.equal(store.db.city[9].owner, a(w2)); assert.ok(rede.o.confirmadas > antes); assert.equal(store.db.city[9].S.res.grub, 120, 'dono novo começa com o saldo inicial');
  } finally { rede.o.cai = false; rede.o.real = null; own.fly[9] = a(w1); }
});
test('leitor da rede: a leitura tem prazo, falha não renova, e a consulta ao vivo corrige o índice', async () => {
  const D1 = '0x' + '1'.repeat(40), D2 = '0x' + '2'.repeat(40), dono = { 1: D1, 2: D1, 3: D2 }; let cai = false, lidas = 0;
  const client = { multicall: async ({ contracts }) => { if (cai) throw new Error('fora do ar'); lidas++; return contracts.map(c => ({ status: 'success', result: dono[Number(c.args[0])] })); }, readContract: async ({ functionName, args }) => { if (cai) throw new Error('fora do ar'); return functionName === 'totalSupply' ? 3n : dono[Number(args[0])]; } };
  const ch = CH.createChain({ fly: { address: '0x' + 'f'.repeat(40), first: 1, last: 3 }, grub: { address: null, first: 1, last: 3 } }, client, 600000);
  assert.equal(typeof ch.valid, 'function', 'o leitor diz se a leitura ainda vale'); assert.equal(ch.valid(), false, 'antes da primeira leitura não vale'); await ch.refresh(); assert.equal(lidas, 1); const t = ch.at.fly; assert.ok(ch.valid(t + 599000)); assert.equal(ch.valid(t + 601000), false, 'depois do prazo a leitura vence');
  cai = true; await assert.rejects(ch.refresh()); assert.equal(ch.at.fly, t, 'leitura que falhou não renova o prazo'); assert.equal(ch.owner('fly', 3), D2, 'e não apaga o que se sabia'); cai = false;
  dono[3] = D1; assert.equal(await ch.confirma('fly', 3, D2), false); assert.equal(ch.owner('fly', 3), D1, 'a consulta ao vivo já corrige o índice'); assert.deepEqual(ch.held(D1).flies, [1, 2, 3]); assert.ok(CH.VALIDADE >= 120000, 'validade nunca menor que 2 min, mesmo com variável errada');
});

// ---------- 4. freios ----------
test('código de login: poucos por endereço de rede, poucos abertos por carteira, e um só uso', async () => {
  const meu = '2001:db8:7:9::5'; for (let i = 0; i < LIM.codigo[0]; i++) assert.equal((await post('nonce', { address: nova().address }, { ip: meu })).status, 200); const r = await post('nonce', { address: w1.address }, { ip: meu }); assert.equal(r.status, 429, 'antes: sem limite, dava para encher a memória e travar o login de todos'); assert.match((await r.json()).error, /Muitas ações/);
  assert.equal((await post('nonce', { address: w1.address }, { ip: '2001:db8:7:9:aaaa:bbbb:cccc:1' })).status, 429, 'em IPv6, trocar o fim do endereço não escapa: a conta é do bloco /64 da casa'); assert.equal((await post('nonce', { address: w1.address }, { ip: '2001:db8:7:a::5' })).status, 200, 'o bloco vizinho segue normal'); assert.equal((await post('nonce', { address: w1.address })).status, 200);
  // cada carteira tem no máximo CODIGOS códigos abertos: o mais antigo sai
  const v = nova(), l = [], casa = { ip: '10.250.0.9' }; for (let i = 0; i < CODIGOS + 1; i++) l.push(await codigo(v, casa)); assert.equal((await entra(v, l[0])).status, 400, 'o código mais antigo deixou de valer'); const ok = await entra(v, l.at(-1)); assert.equal(ok.status, 200); assert.equal((await entra(v, l.at(-1))).status, 400, 'código usado não vale de novo');
  // pedir códigos para a carteira dos outros não derruba o código de ninguém além dessa carteira
  const vitima = nova(), mv = await codigo(vitima); for (let i = 0; i < 40; i++) await codigo(nova()); assert.equal((await entra(vitima, mv)).status, 200);
  // nem pedir códigos em nome da carteira da vítima, de outro endereço de rede: o limite é por carteira E por rede, então cada um só derruba os próprios códigos
  const alvo = nova(), ma = await codigo(alvo, { ip: '10.251.0.1' }); for (let i = 0; i < CODIGOS + 2; i++) await codigo(alvo, { ip: '10.252.0.1' }); assert.equal((await entra(alvo, ma)).status, 200, 'um estranho pedindo códigos para a carteira dos outros travava o login dela');
});
test('lista de códigos cheia não fecha a porta: sai o mais antigo e quem chega entra', async () => {
  const d2 = mkdtempSync(join(tmpdir(), 'bfs2-')), s2 = openStore(join(d2, 's.db')), O2 = 'http://localhost:8189', ap = A.createApp({ store: s2, chain: fakeChain(own), origins: [O2], proxies: 1, dist: pathToFileURL(dir + '/'), abertos: 5 }); await ap.start(8189, '127.0.0.1');
  const p2 = (p, b) => fetch('http://127.0.0.1:8189/api/' + p, { method: 'POST', headers: { origin: O2, 'content-type': 'application/json', 'x-forwarded-for': ip() }, body: JSON.stringify(b) });
  try {
    for (let i = 0; i < 12; i++) assert.equal((await p2('nonce', { address: nova().address })).status, 200, 'enxurrada de pedidos: nenhum é recusado por lista cheia');
    const v = nova(), r = await p2('nonce', { address: v.address }); assert.equal(r.status, 200, 'antes: "Tente de novo em instantes" para todo mundo até os códigos vencerem'); const { message } = await r.json(); assert.equal((await p2('login', { message, signature: await v.signMessage({ message }) })).status, 200);
  } finally { ap.server.closeAllConnections(); ap.server.close(); s2.close(); rmSync(d2, { recursive: true, force: true }); }
});
test('tentativa de login: poucas por endereço de rede', async () => {
  const meu = '172.20.1.1'; for (let i = 0; i < LIM.entrada[0]; i++) assert.equal((await post('login', { message: 'x', signature: '0x00' }, { ip: meu })).status, 400); assert.equal((await post('login', { message: 'x', signature: '0x00' }, { ip: meu })).status, 429, 'antes: tentativa sem fim');
  const v = nova(); assert.equal((await entra(v, await codigo(v))).status, 200, 'quem está em outra rede entra normalmente');
});
test('sessões: cada carteira guarda só as mais novas', async () => {
  const v = nova(), l = []; for (let i = 0; i < SESSOES + 3; i++) { l.push(await login(v)); await new Promise(r => setTimeout(r, 3)); } const n = store.q.prepare('SELECT count(*) n FROM session WHERE acc=?').get(a(v)).n; assert.equal(n, SESSOES, 'antes: uma linha nova a cada login, para sempre');
  assert.equal((await post('do', { op: 'me' }, { c: l[0] })).status, 401, 'a sessão mais antiga saiu'); assert.equal((await post('do', { op: 'me' }, { c: l.at(-1) })).status, 200);
});
test('gravação: o limite é da carteira, venha o pedido de onde vier', async () => {
  const v = nova(), c = await login(v), n = LIM.conta[0], l = []; for (let i = 0; i < n; i += 50) l.push(...await Promise.all(Array.from({ length: Math.min(50, n - i) }, () => post('do', { op: 'me' }, { c }).then(r => r.status))));
  assert.ok(l.every(s => s === 200), 'dentro do limite passa tudo'); const r = await post('do', { op: 'me' }, { c }); assert.equal(r.status, 429, 'antes: trocando de endereço de rede não havia limite por carteira'); assert.match((await r.json()).error, /Muitas ações/);
  const d = await login(w3); assert.equal((await post('do', { op: 'me' }, { c: d })).status, 200, 'a carteira ao lado não é afetada');
});

// ---------- 5. cabeçalhos ----------
const regra = h => Object.fromEntries(h.split(';').map(s => s.trim().split(/\s+/)).map(([k, ...v]) => [k, v]));
test('página do jogo: só roda o script que o servidor montou, e nada carrega de fora', async () => {
  const r = await fetch(U + '/'), h = r.headers, p = regra(h.get('content-security-policy')), marca = `'sha256-${createHash('sha256').update(DENTRO).digest('base64')}'`; assert.equal(await r.text(), HTML);
  assert.ok(p['script-src'].includes(marca), 'a impressão digital do script de dentro vai no cabeçalho: com ela o navegador ignora unsafe-inline e recusa script ou onclick injetado'); assert.ok(p['script-src'].includes("'self'") && !p['script-src'].some(v => /^https?:|^\*$/.test(v)), 'nenhum script de outro site');
  assert.deepEqual(p['default-src'], ["'self'"]); assert.deepEqual(p['frame-ancestors'], ["'none'"]); assert.deepEqual(p['base-uri'], ["'none'"]); assert.deepEqual(p['form-action'], ["'none'"]); assert.deepEqual(p['object-src'], ["'none'"]);
  assert.ok(p['worker-src'].includes('blob:'), 'o relógio do som nasce em memória'); assert.ok(p['img-src'].includes("'self'"), 'os ícones do próprio site'); assert.deepEqual(p['font-src'], ['data:']); assert.deepEqual(p['connect-src'], ["'self'"], 'sem WalletConnect configurado, nenhuma conexão para fora'); assert.deepEqual(p['frame-src'], ["'none'"]);
  assert.equal(h.get('x-content-type-options'), 'nosniff'); assert.equal(h.get('x-frame-options'), 'DENY'); assert.equal(h.get('referrer-policy'), 'no-referrer'); assert.match(h.get('permissions-policy'), /camera=\(\)/); assert.equal(h.get('cache-control'), 'no-store');
  // a página muda no disco (publicação nova): a impressão digital acompanha, sem reiniciar o servidor
  const outro = 'window.jogo = 2;'; writeFileSync(join(dir, 'index.html'), HTML.replace(DENTRO, outro)); const p2 = regra((await fetch(U + '/')).headers.get('content-security-policy')); assert.ok(p2['script-src'].includes(`'sha256-${createHash('sha256').update(outro).digest('base64')}'`)); assert.ok(!p2['script-src'].includes(marca)); writeFileSync(join(dir, 'index.html'), HTML);
});
test('resposta da API e arquivos do site saem com os cabeçalhos de proteção', async () => {
  for (const r of [await fetch(U + '/api/world'), await fetch(U + '/api/nao-existe'), await post('do', {})]) { const h = r.headers; assert.match(h.get('content-security-policy'), /default-src 'none'/, 'resposta da API aberta direto no navegador não roda nada'); assert.match(h.get('content-security-policy'), /frame-ancestors 'none'/); assert.equal(h.get('x-content-type-options'), 'nosniff'); assert.equal(h.get('cache-control'), 'no-store'); assert.equal(h.get('cross-origin-resource-policy'), 'same-origin'); }
  const m = await fetch(U + '/musica.js'); assert.equal(m.status, 200); assert.equal(m.headers.get('x-content-type-options'), 'nosniff'); assert.match(m.headers.get('content-type'), /javascript/);
  for (const p of ['/index.html', '/s.db', '/../s.db', '/%2e%2e/s.db', '/musica.js/../s.db']) assert.equal((await fetch(U + p)).status, 404, 'só os nomes da lista são servidos: ' + p);
  assert.equal((await fetch(U + '/api/world', { headers: { 'x-forwarded-proto': 'https' } })).headers.get('strict-transport-security'), 'max-age=31536000');
});
test('regra da página: com WalletConnect entram só os endereços dele, e a versão da Vercel usa a mesma regra', () => {
  assert.equal(typeof A.csp, 'function'); assert.equal(typeof A.digitais, 'function');
  assert.deepEqual(A.digitais('<script src="a.js"></script><SCRIPT type="module">a\r\nb</SCRIPT ><script\n defer src=b.js></script><script></script>'), [createHash('sha256').update('a\nb').digest('base64'), createHash('sha256').update('').digest('base64')], 'só os scripts escritos dentro da página, com a quebra de linha como o navegador lê');
  const com = regra(A.csp(true, ['abc'])), sem = regra(A.csp(false)); assert.ok(com['script-src'].includes("'sha256-abc'")); assert.ok(com['connect-src'].includes('wss://relay.walletconnect.org') && com['connect-src'].includes('https://*.walletconnect.com')); assert.ok(com['frame-src'].includes('https://verify.walletconnect.org')); assert.deepEqual(sem['connect-src'], ["'self'"]);
  for (const p of [com, sem]) for (const [k, v] of Object.entries(p)) assert.ok(!v.includes('*') && !v.includes('https:') && !v.includes('http:') && (k === 'script-src' || k === 'style-src' || !v.includes("'unsafe-inline'")) && !v.includes("'unsafe-eval'"), 'sem curinga solto nem eval: ' + k);
  const V = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')), todos = V.headers.find(h => h.source === '/(.*)'), h = Object.fromEntries(todos.headers.map(x => [x.key.toLowerCase(), x.value]));
  assert.equal(h['content-security-policy'], A.csp(true), 'o site estático não sabe a impressão digital de cada publicação; o resto é igual ao do servidor do jogo'); assert.equal(h['x-content-type-options'], 'nosniff'); assert.match(h['referrer-policy'], /^(no-referrer|strict-origin-when-cross-origin)$/); assert.equal(h['x-frame-options'], 'DENY'); assert.deepEqual(regra(h['content-security-policy'])['frame-ancestors'], ["'none'"]);
});

// ---------- mensagens ----------
test('toda mensagem de erro que o servidor manda para a tela tem inglês e espanhol', () => {
  const src = readFileSync(new URL('../server/app.js', import.meta.url), 'utf8'), msgs = new Set([...src.matchAll(/new Rule\('([^']+)'\)/g), ...src.matchAll(/error: '([^']+)'/g)].map(m => m[1])); assert.ok(msgs.size >= 12 && msgs.has('A leitura das NFTs está atrasada. Tente em um minuto.'));
  for (const l of ['en', 'es']) { const d = JSON.parse(readFileSync(new URL(`../lang/${l}.json`, import.meta.url), 'utf8')); for (const m of msgs) assert.ok(typeof d[m] === 'string' && d[m].trim(), `${l}: falta traduzir "${m}"`); }
});
