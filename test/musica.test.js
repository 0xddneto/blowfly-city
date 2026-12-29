import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CENAS, TOQUES } from '../src/partitura.js';
const sons = JSON.parse(readFileSync('assets/musica/sons.json', 'utf8')), INS = { mar: 1, sax: 1, oca: 1, sino: 1 };
test('partitura: todo compasso fecha, toda nota e todo som existem', () => {
  for (const [k, C] of [...Object.entries(CENAS), ...Object.entries(TOQUES)]) {
    const n = C.compassos || Math.ceil(C.passos / 16); if (C.acordes) assert.equal(n % C.acordes.length, 0, k);
    for (const [i, l] of C.vozes) { assert.ok(INS[i], i); assert.equal(n % l.length, 0, `${k} ${i}: ${l.length} compassos`); l.forEach((c, j) => { if (!c) return; if (C.compassos) assert.equal(c.length, 16, `${k} ${i} compasso ${j + 1}: ${c.length}`); for (const x of c) if (x !== '.') for (const y of x.split('+')) assert.match(y, /^[a-g][#b]?\d$/, `${k}: ${x}`); }); }
    for (const [s, l] of C.bateria) { assert.ok(sons[s], s); assert.ok(l.length === 16 || !C.compassos, `${k} ${s}: ${l.length}`); for (const x of l) assert.match(x, /[xo.]/); }
  }
});
test('trilha: sem página e sem rede, o jogo segue', async () => { const t = await import('../src/trilha.js'); globalThis.document ??= { hidden: false }; for (let i = 0; i < 5; i++) { t.cena('calma'); await new Promise(r => setTimeout(r, 20)); } t.toque('vitoria'); t.mudaMudo(true); assert.equal(t.temMusica(), true); assert.equal(t.trocaMusica(), false); });
