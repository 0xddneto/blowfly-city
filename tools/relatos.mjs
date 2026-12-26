// Mostra os relatos guardados pelo servidor próprio: node tools/relatos.mjs [arquivo.db]
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
const q = new DatabaseSync(process.argv[2] || fileURLToPath(new URL('../data/jogo.db', import.meta.url)), { readOnly: true });
const l = q.prepare('SELECT * FROM relato ORDER BY ts DESC LIMIT 200').all(); console.log(`${l.length} relatos`);
for (const r of l) { const b = JSON.parse(r.body); console.log(`\n${new Date(r.ts).toLocaleString('pt-BR')} | ${b.tipo} | ${b.onde} | ${b.tela} | ${b.idioma} | ${b.quali}\n${b.texto}\n${b.nav}`); }
