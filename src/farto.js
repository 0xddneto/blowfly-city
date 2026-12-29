// Recursos sem limite na demonstração, para quem está experimentando o jogo. Com carteira, o servidor manda e nada disto vale.
// PARA DESLIGAR: troque FARTO para false, gere e publique. O saldo que cada pessoa tinha antes volta sozinho.
import { RES } from './data.js';
import { JFOL } from './jogos.js';
import { FOLEGO } from './pace.js';
export const FARTO = true, CHEIO = 9999999;
const BASE = { grub: 900, sucata: 1400, gosma: 900, rango: 700, muta: 40, perola: 0 }; // na volta, ninguém fica com menos que isto
export function cidade(S, on = FARTO) {
  if (!S?.res) return; if (on) { S.antes ||= Object.fromEntries(Object.keys(RES).map(k => [k, S.res[k] || 0])); for (const k in RES) S.res[k] = CHEIO; if (S.folego) S.folego.n = Math.max(S.folego.n, FOLEGO); }
  else if (S.antes) { for (const k in RES) S.res[k] = Math.max(S.antes[k] || 0, BASE[k] || 0); delete S.antes; }
}
// Conta da demonstração: Selos e o $GRUBZ da Toca.
export function conta(a, on = FARTO) {
  if (!a) return; const t = a.toca;
  if (on) { a.antes ??= a.selos || 0; a.selos = CHEIO; if (a.jf) a.jf.n = Math.max(a.jf.n, JFOL); if (t) { t.antes ??= t.grub || 0; t.grub = CHEIO; } }
  else { if (a.antes != null) { a.selos = a.antes; delete a.antes; } if (t?.antes != null) { t.grub = Math.max(t.antes, 300); delete t.antes; } }
}
