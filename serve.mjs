// Servidor do jogo. As variáveis estão explicadas em .env.exemplo.
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { isAddress } from 'viem';
import { BLOWFLY, GRUBZ } from './src/collections.js';
import { setPace, PACE } from './src/pace.js';
import { createChain } from './server/chain.js';
import { openStore } from './server/store.js';
import { createApp } from './server/app.js';
import { valores } from './server/valores.js';
const E = process.env, port = +(E.PORT || 8190); if (E.GRUBZ_CONTRACT) { if (!isAddress(E.GRUBZ_CONTRACT)) throw new Error('GRUBZ_CONTRACT inválido'); GRUBZ.address = E.GRUBZ_CONTRACT; } if (E.RITMO) setPace(E.RITMO);
if (E.WC_PROJECT_ID && !/^[0-9a-f]{32}$/i.test(E.WC_PROJECT_ID)) throw new Error('WC_PROJECT_ID inválido');
const dir = E.DATA_DIR || fileURLToPath(new URL('data/', import.meta.url)); mkdirSync(dir, { recursive: true });
const tabela = valores(E.VALORES || join(dir, 'valores.json')); tabela();
const store = openStore(E.DB_FILE || join(dir, 'jogo.db')), app = createApp({ store, chain: createChain({ fly: BLOWFLY, grub: GRUBZ }), origins: (E.ORIGINS || `http://localhost:${port},http://127.0.0.1:${port}`).split(','), proxies: +(E.PROXIES || 0), wc: E.WC_PROJECT_ID || '', valores: tabela });
await app.start(port, E.HOST || '127.0.0.1'); console.log(`BlowFly City em http://localhost:${port}, ritmo ${PACE.id}`);
// Cópia de segurança: uma ao ligar e outra a cada 12 h.
const bk = () => { try { store.backup(join(dir, 'copias')); } catch (e) { console.error('Cópia de segurança falhou:', e.message); } }; bk(); setInterval(bk, 432e5).unref();
let end = 0; for (const s of ['SIGINT', 'SIGTERM']) process.on(s, async () => { if (end++) return; await app.stop(); process.exit(0); });
