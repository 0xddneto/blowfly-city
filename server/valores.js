// Lê a tabela de ajustes quando o arquivo muda. Arquivo com erro não derruba o jogo: ficam valendo os últimos valores bons.
import { readFileSync, statSync } from 'node:fs';
import { ajusta } from '../src/ajuste.js';
export function valores(file, log = console) {
  let v = null; return () => { let m = 0; try { m = statSync(file).mtimeMs; } catch { } if (m === v) return false; v = m; if (!m) { ajusta(null); return true; }
    try { const bad = ajusta(Object.fromEntries(Object.entries(JSON.parse(readFileSync(file, 'utf8'))).filter(([k]) => k[0] !== '_'))); log.log('Tabela de valores aplicada.' + (bad.length ? ' Linhas recusadas: ' + bad.join(', ') : '')); } catch (e) { log.error('valores.json com erro, nada mudou:', e.message); } return true; };
}
