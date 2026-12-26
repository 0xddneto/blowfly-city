// Servidor de teste com donos de mentira e carteira descartável, só nesta máquina: node test/dev.js
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts';
import { openStore } from '../server/store.js';
import { createApp } from '../server/app.js';
import { fakeChain } from './fake.js';
// w=1 (padrão): 3 BlowFly e 9 Grubz. w=2: vizinho com 1 BlowFly. w=3: só Grubz.
const ws = [0, 0, 0].map(() => privateKeyToAccount(generatePrivateKey())), low = i => ws[i].address.toLowerCase(), w = ws[0], a = w.address.toLowerCase(), grub = {}; for (let i = 1; i <= 9; i++) grub[i * 11] = a; for (let i = 1; i <= 4; i++) { grub[500 + i] = low(1); grub[600 + i] = low(2); }
(await import('../src/pace.js')).setPace(process.env.RITMO || 'demo');
const chain = fakeChain({ fly: { 12: a, 397: a, 610: a, 20: low(1) }, grub }), art = await import('../server/chain.js').then(m => m.createChain({ fly: (0, { address: '0xe9695db6358a25d94fe3d931efbedc96383392f3', first: 1, last: 666 }), grub: {} })); chain.meta = art.meta;
await createApp({ store: openStore(join(mkdtempSync(join(tmpdir(), 'bfdev-')), 'd.db')), chain, origins: ['http://localhost:8191'], wc: '0'.repeat(32), extra: async (r, res, u) => { if (u.pathname === '/dev/piloto') { res.end(readFileSync(new URL('./piloto.js', import.meta.url))); return true; } if (u.pathname === '/dev/teste') { res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end(readFileSync(join(process.env.SAIDA, 'index.html'))); return true; } if (u.pathname !== '/dev/sign') return false; const w = ws[(+u.searchParams.get('w') || 1) - 1]; const m = Buffer.from((u.searchParams.get('m') || '0x').slice(2), 'hex').toString(); res.end(JSON.stringify({ address: w.address, signature: m ? await w.signMessage({ message: m }) : null })); return true; } }).start(8191); console.log('teste em http://localhost:8191');
